import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { z } from 'zod';
import { db } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { logAudit } from '../services/audit.js';
import { dispatchNotification } from '../services/notifications.js';
import { sanitizeText } from '../utils/security.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'RECEPTIONIST'));

const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
const uploadDir = isServerless ? '/tmp/uploads' : path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, and WebP images up to 5MB are allowed'));
    }
  },
});

adminRouter.get('/overview', (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const counts = db
    .prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending,
        SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved,
        SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) as rejected,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN status = 'RESCHEDULED' THEN 1 ELSE 0 END) as rescheduled,
        SUM(CASE WHEN appointment_date = ? THEN 1 ELSE 0 END) as today,
        SUM(CASE WHEN appointment_date >= ? AND status IN ('PENDING', 'APPROVED', 'RESCHEDULED') THEN 1 ELSE 0 END) as upcoming
      FROM appointments
    `)
    .get(today, today) as Record<string, number>;

  const patientCount = (db.prepare('SELECT COUNT(*) as count FROM patients').get() as { count: number }).count;
  const doctorCount = (db.prepare('SELECT COUNT(*) as count FROM doctors WHERE is_available = 1').get() as { count: number }).count;

  const byDepartment = db
    .prepare(`
      SELECT dep.name as department, COUNT(a.id) as count
      FROM departments dep
      LEFT JOIN appointments a ON a.department_id = dep.id
      GROUP BY dep.id, dep.name
      ORDER BY count DESC
    `)
    .all();

  const recentNotifications = db
    .prepare("SELECT * FROM notifications WHERE recipient_type = 'ADMIN' ORDER BY id DESC LIMIT 10")
    .all();

  res.json({
    appointments: counts,
    patients: patientCount,
    doctors: doctorCount,
    byDepartment,
    recentNotifications,
  });
});

adminRouter.get('/appointments', (req, res) => {
  const status = req.query.status ? String(req.query.status) : null;
  const departmentId = req.query.departmentId ? Number(req.query.departmentId) : null;
  const search = req.query.search ? `%${String(req.query.search).trim()}%` : null;

  const conditions: string[] = [];
  const params: any[] = [];

  if (status && status !== 'ALL') {
    conditions.push('a.status = ?');
    params.push(status);
  }
  if (departmentId) {
    conditions.push('a.department_id = ?');
    params.push(departmentId);
  }
  if (search) {
    conditions.push('(a.booking_ref LIKE ? OR p.full_name LIKE ? OR p.phone LIKE ? OR p.email LIKE ?)');
    params.push(search, search, search, search);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db
    .prepare(`
      SELECT a.*, p.full_name as patient_name, p.age as patient_age, p.gender as patient_gender,
             p.phone as patient_phone, p.email as patient_email,
             d.name as doctor_name, d.qualification as doctor_qualification,
             dep.name as department_name
      FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      JOIN doctors d ON d.id = a.doctor_id
      JOIN departments dep ON dep.id = a.department_id
      ${where}
      ORDER BY a.appointment_date DESC, a.id DESC
    `)
    .all(...params);

  res.json(rows);
});

adminRouter.get('/appointments/:id/history', (req, res) => {
  const rows = db
    .prepare(`
      SELECT h.*, u.full_name as changed_by_name, u.role as changed_by_role
      FROM appointment_history h
      LEFT JOIN users u ON u.id = h.changed_by_user_id
      WHERE h.appointment_id = ?
      ORDER BY h.id ASC
    `)
    .all(Number(req.params.id));
  res.json(rows);
});

adminRouter.patch('/appointments/:id', async (req, res) => {
  const apptId = Number(req.params.id);
  const schema = z.object({
    status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED']).optional(),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    timeSlot: z.string().min(3).max(20).optional(),
    doctorId: z.number().int().positive().optional(),
    adminNotes: z.string().max(1000).optional(),
    historyNote: z.string().max(500).optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid appointment update payload' });
    return;
  }

  const existing = db
    .prepare(`
      SELECT a.*, p.full_name, p.email, p.phone, d.name as doctor_name
      FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      JOIN doctors d ON d.id = a.doctor_id
      WHERE a.id = ?
    `)
    .get(apptId) as any;

  if (!existing) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }

  const newStatus = parsed.data.status ?? existing.status;
  const newDate = parsed.data.appointmentDate ?? existing.appointment_date;
  const newSlot = parsed.data.timeSlot ? sanitizeText(parsed.data.timeSlot) : existing.time_slot;
  const newDoctorId = parsed.data.doctorId ?? existing.doctor_id;
  const newNotes = parsed.data.adminNotes !== undefined ? sanitizeText(parsed.data.adminNotes) : existing.admin_notes;

  db.transaction(() => {
    db.prepare(`
      UPDATE appointments
      SET status = ?, appointment_date = ?, time_slot = ?, doctor_id = ?, admin_notes = ?, updated_at = datetime('now')
      WHERE id = ?
    `).run(newStatus, newDate, newSlot, newDoctorId, newNotes, apptId);

    db.prepare(`
      INSERT INTO appointment_history (appointment_id, previous_status, new_status, changed_by_user_id, note)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      apptId,
      existing.status,
      newStatus,
      req.user!.id,
      sanitizeText(parsed.data.historyNote || `Updated by ${req.user!.full_name}`)
    );
  })();

  logAudit({
    user: req.user,
    action: 'APPOINTMENT_UPDATED',
    resourceType: 'appointment',
    resourceId: apptId,
    details: { previousStatus: existing.status, newStatus, newDate, newSlot, newDoctorId },
    ipAddress: req.ip,
  });

  if (newStatus !== existing.status || newDate !== existing.appointment_date || newSlot !== existing.time_slot) {
    const doc = db.prepare('SELECT name FROM doctors WHERE id = ?').get(newDoctorId) as { name: string } | undefined;
    await dispatchNotification({
      recipientType: 'PATIENT',
      recipientEmail: existing.email,
      recipientPhone: existing.phone,
      subject: `Appointment ${newStatus} — ${existing.booking_ref} | Dhanya Medical Centre`,
      message: `Dear ${existing.full_name}, your appointment (${existing.booking_ref}) with ${doc?.name || existing.doctor_name} is now ${newStatus} for ${newDate} at ${newSlot}.`,
      relatedAppointmentId: apptId,
    });
  }

  res.json({ ok: true, status: newStatus });
});

adminRouter.post('/appointments/:id/remind', async (req, res) => {
  const apptId = Number(req.params.id);
  const appt = db
    .prepare(`
      SELECT a.*, p.full_name, p.email, p.phone, d.name as doctor_name
      FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      JOIN doctors d ON d.id = a.doctor_id
      WHERE a.id = ?
    `)
    .get(apptId) as any;

  if (!appt) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }

  await dispatchNotification({
    recipientType: 'PATIENT',
    recipientEmail: appt.email,
    recipientPhone: appt.phone,
    subject: `Appointment Reminder — ${appt.booking_ref} | Dhanya Medical Centre`,
    message: `Reminder: Dear ${appt.full_name}, you have an appointment with ${appt.doctor_name} on ${appt.appointment_date} at ${appt.time_slot} at Dhanya Medical Centre, Velapadi, Vellore.`,
    relatedAppointmentId: apptId,
  });

  logAudit({
    user: req.user,
    action: 'APPOINTMENT_REMINDER_SENT',
    resourceType: 'appointment',
    resourceId: apptId,
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.get('/patients', (req, res) => {
  const search = req.query.search ? `%${String(req.query.search).trim()}%` : null;
  const rows = search
    ? db
        .prepare(
          'SELECT id, full_name, age, gender, phone, email, address, created_at FROM patients WHERE full_name LIKE ? OR phone LIKE ? OR email LIKE ? ORDER BY id DESC'
        )
        .all(search, search, search)
    : db.prepare('SELECT id, full_name, age, gender, phone, email, address, created_at FROM patients ORDER BY id DESC').all();
  res.json(rows);
});

adminRouter.get('/patients/:id', (req, res) => {
  const id = Number(req.params.id);
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(id);
  if (!patient) {
    res.status(404).json({ error: 'Patient not found' });
    return;
  }
  const appointments = db
    .prepare(`
      SELECT a.*, d.name as doctor_name, dep.name as department_name
      FROM appointments a
      JOIN doctors d ON d.id = a.doctor_id
      JOIN departments dep ON dep.id = a.department_id
      WHERE a.patient_id = ?
      ORDER BY a.appointment_date DESC
    `)
    .all(id);
  res.json({ patient, appointments });
});

adminRouter.patch('/patients/:id', (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({
    phone: z.string().min(8).max(20).optional(),
    email: z.string().email().max(160).optional(),
    address: z.string().max(400).optional(),
    medicalNotes: z.string().max(2000).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid patient update payload' });
    return;
  }

  const existing = db.prepare('SELECT * FROM patients WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Patient not found' });
    return;
  }

  db.prepare(`
    UPDATE patients
    SET phone = ?, email = ?, address = ?, medical_notes = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    parsed.data.phone ? sanitizeText(parsed.data.phone) : existing.phone,
    parsed.data.email ? sanitizeText(parsed.data.email).toLowerCase() : existing.email,
    parsed.data.address !== undefined ? sanitizeText(parsed.data.address) : existing.address,
    parsed.data.medicalNotes !== undefined ? sanitizeText(parsed.data.medicalNotes) : existing.medical_notes,
    id
  );

  logAudit({
    user: req.user,
    action: 'PATIENT_UPDATED',
    resourceType: 'patient',
    resourceId: id,
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});

adminRouter.post('/patients/:id/remind', async (req, res) => {
  const id = Number(req.params.id);
  const patient = db.prepare('SELECT id, full_name, email, phone FROM patients WHERE id = ?').get(id) as any;
  if (!patient) {
    res.status(404).json({ error: 'Patient not found' });
    return;
  }

  const customMessage = sanitizeText(
    String(
      req.body?.message ||
        `Hello ${patient.full_name}, it is time for your routine body & wellness checkup at Dhanya Medical Centre, Velapadi, Vellore. Book your appointment online or call +91 98943 99326.`
    )
  );

  await dispatchNotification({
    recipientType: 'PATIENT',
    recipientEmail: patient.email,
    recipientPhone: patient.phone,
    subject: 'Health Checkup & Appointment Reminder | Dhanya Medical Centre, Vellore',
    message: customMessage,
  });

  logAudit({
    user: req.user,
    action: 'PATIENT_HEALTH_REMINDER_SENT',
    resourceType: 'patient',
    resourceId: id,
    details: { message: customMessage },
    ipAddress: req.ip,
  });

  res.json({ ok: true, message: customMessage });
});

// Doctors CRUD
adminRouter.get('/doctors', (_req, res) => {
  const rows = db
    .prepare(`
      SELECT d.*, dep.name as department_name
      FROM doctors d
      JOIN departments dep ON dep.id = d.department_id
      ORDER BY d.id ASC
    `)
    .all() as any[];
  res.json(rows.map((r) => ({ ...r, consultation_days: JSON.parse(r.consultation_days_json || '[]') })));
});

const doctorSchema = z.object({
  departmentId: z.number().int().positive(),
  name: z.string().min(2).max(120),
  qualification: z.string().min(2).max(160),
  specialization: z.string().min(2).max(200),
  experienceYears: z.number().int().min(0).max(70),
  bio: z.string().max(1000).optional(),
  consultationDays: z.array(z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])).min(1),
  slotDurationMins: z.number().int().min(5).max(120),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  isAvailable: z.boolean().optional(),
});

adminRouter.post('/doctors', requireRole('SUPER_ADMIN', 'ADMIN'), (req, res) => {
  const parsed = doctorSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid doctor data', details: parsed.error.flatten().fieldErrors });
    return;
  }
  const d = parsed.data;
  const info = db
    .prepare(`
      INSERT INTO doctors (department_id, name, qualification, specialization, experience_years, bio, consultation_days_json, slot_duration_mins, start_time, end_time, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      d.departmentId,
      sanitizeText(d.name),
      sanitizeText(d.qualification),
      sanitizeText(d.specialization),
      d.experienceYears,
      d.bio ? sanitizeText(d.bio) : null,
      JSON.stringify(d.consultationDays),
      d.slotDurationMins,
      d.startTime,
      d.endTime,
      d.isAvailable === false ? 0 : 1
    );

  logAudit({ user: req.user, action: 'DOCTOR_CREATED', resourceType: 'doctor', resourceId: info.lastInsertRowid, ipAddress: req.ip });
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

adminRouter.patch('/doctors/:id', requireRole('SUPER_ADMIN', 'ADMIN'), (req, res) => {
  const id = Number(req.params.id);
  const parsed = doctorSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid doctor update' });
    return;
  }
  const existing = db.prepare('SELECT * FROM doctors WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Doctor not found' });
    return;
  }
  const d = parsed.data;
  db.prepare(`
    UPDATE doctors
    SET department_id = ?, name = ?, qualification = ?, specialization = ?, experience_years = ?, bio = ?,
        consultation_days_json = ?, slot_duration_mins = ?, start_time = ?, end_time = ?, is_available = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.departmentId ?? existing.department_id,
    d.name ? sanitizeText(d.name) : existing.name,
    d.qualification ? sanitizeText(d.qualification) : existing.qualification,
    d.specialization ? sanitizeText(d.specialization) : existing.specialization,
    d.experienceYears ?? existing.experience_years,
    d.bio !== undefined ? sanitizeText(d.bio) : existing.bio,
    d.consultationDays ? JSON.stringify(d.consultationDays) : existing.consultation_days_json,
    d.slotDurationMins ?? existing.slot_duration_mins,
    d.startTime ?? existing.start_time,
    d.endTime ?? existing.end_time,
    d.isAvailable !== undefined ? (d.isAvailable ? 1 : 0) : existing.is_available,
    id
  );

  logAudit({ user: req.user, action: 'DOCTOR_UPDATED', resourceType: 'doctor', resourceId: id, ipAddress: req.ip });
  res.json({ ok: true });
});

// Departments CRUD
adminRouter.get('/departments', (_req, res) => {
  const rows = db.prepare('SELECT * FROM departments ORDER BY sort_order ASC, id ASC').all() as any[];
  res.json(rows.map((r) => ({ ...r, services: JSON.parse(r.services_json || '[]') })));
});

const deptSchema = z.object({
  name: z.string().min(2).max(120),
  subtitle: z.string().max(200).optional(),
  description: z.string().min(5).max(1500),
  services: z.array(z.string().max(120)).optional(),
  isEmergencyCapable: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

adminRouter.post('/departments', requireRole('SUPER_ADMIN', 'ADMIN'), (req, res) => {
  const parsed = deptSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid department payload' });
    return;
  }
  const d = parsed.data;
  const slug = sanitizeText(d.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const info = db
    .prepare(
      'INSERT INTO departments (slug, name, subtitle, description, services_json, is_emergency_capable, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(
      `${slug}-${Date.now().toString().slice(-4)}`,
      sanitizeText(d.name),
      d.subtitle ? sanitizeText(d.subtitle) : null,
      sanitizeText(d.description),
      JSON.stringify((d.services || []).map(sanitizeText)),
      d.isEmergencyCapable ? 1 : 0,
      d.isActive === false ? 0 : 1
    );
  logAudit({ user: req.user, action: 'DEPARTMENT_CREATED', resourceType: 'department', resourceId: info.lastInsertRowid, ipAddress: req.ip });
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

adminRouter.patch('/departments/:id', requireRole('SUPER_ADMIN', 'ADMIN'), (req, res) => {
  const id = Number(req.params.id);
  const parsed = deptSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid department update' });
    return;
  }
  const existing = db.prepare('SELECT * FROM departments WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'Department not found' });
    return;
  }
  const d = parsed.data;
  db.prepare(`
    UPDATE departments
    SET name = ?, subtitle = ?, description = ?, services_json = ?, is_emergency_capable = ?, is_active = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    d.name ? sanitizeText(d.name) : existing.name,
    d.subtitle !== undefined ? sanitizeText(d.subtitle) : existing.subtitle,
    d.description ? sanitizeText(d.description) : existing.description,
    d.services ? JSON.stringify(d.services.map(sanitizeText)) : existing.services_json,
    d.isEmergencyCapable !== undefined ? (d.isEmergencyCapable ? 1 : 0) : existing.is_emergency_capable,
    d.isActive !== undefined ? (d.isActive ? 1 : 0) : existing.is_active,
    id
  );
  logAudit({ user: req.user, action: 'DEPARTMENT_UPDATED', resourceType: 'department', resourceId: id, ipAddress: req.ip });
  res.json({ ok: true });
});

// Content & Emergency Management
adminRouter.get('/content', (_req, res) => {
  const rows = db.prepare('SELECT key, value_json, updated_at FROM hospital_content').all() as any[];
  const out: Record<string, unknown> = {};
  for (const r of rows) {
    out[r.key] = JSON.parse(r.value_json);
  }
  res.json(out);
});

adminRouter.put('/content/:key', requireRole('SUPER_ADMIN', 'ADMIN'), (req, res) => {
  const key = sanitizeText(String(req.params.key));
  if (!['hospital_info', 'emergency_banner', 'testimonials'].includes(key)) {
    res.status(400).json({ error: 'Unsupported content key' });
    return;
  }
  db.prepare(`
    INSERT INTO hospital_content (key, value_json, updated_by, updated_at)
    VALUES (?, ?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_by = excluded.updated_by, updated_at = datetime('now')
  `).run(key, JSON.stringify(req.body), req.user!.id);

  logAudit({ user: req.user, action: 'CONTENT_UPDATED', resourceType: 'content', resourceId: key, ipAddress: req.ip });
  res.json({ ok: true });
});

// Gallery Upload & Management
adminRouter.get('/gallery', (_req, res) => {
  res.json(db.prepare('SELECT * FROM gallery_images ORDER BY sort_order ASC, id DESC').all());
});

adminRouter.post('/gallery', requireRole('SUPER_ADMIN', 'ADMIN'), upload.single('image'), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: 'Image file is required' });
    return;
  }
  const title = sanitizeText(String(req.body.title || 'Hospital Facility'));
  const category = sanitizeText(String(req.body.category || 'Facility'));
  const caption = sanitizeText(String(req.body.caption || ''));
  const imageUrl = `/uploads/${req.file.filename}`;

  const info = db
    .prepare('INSERT INTO gallery_images (title, category, image_url, caption, uploaded_by) VALUES (?, ?, ?, ?, ?)')
    .run(title, category, imageUrl, caption, req.user!.id);

  logAudit({ user: req.user, action: 'GALLERY_UPLOADED', resourceType: 'gallery', resourceId: info.lastInsertRowid, ipAddress: req.ip });
  res.status(201).json({ id: Number(info.lastInsertRowid), imageUrl });
});

adminRouter.delete('/gallery/:id', requireRole('SUPER_ADMIN', 'ADMIN'), (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT image_url FROM gallery_images WHERE id = ?').get(id) as { image_url: string } | undefined;
  if (!row) {
    res.status(404).json({ error: 'Image not found' });
    return;
  }
  db.prepare('DELETE FROM gallery_images WHERE id = ?').run(id);
  const filePath = path.join(uploadDir, path.basename(row.image_url));
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
  logAudit({ user: req.user, action: 'GALLERY_DELETED', resourceType: 'gallery', resourceId: id, ipAddress: req.ip });
  res.json({ ok: true });
});

// Reports & CSV Export
adminRouter.get('/reports', (req, res) => {
  const range = String(req.query.range || 'monthly');
  let days = 30;
  if (range === 'daily') days = 1;
  if (range === 'weekly') days = 7;

  const rows = db
    .prepare(`
      SELECT a.booking_ref, a.appointment_date, a.time_slot, a.status, a.created_at,
             p.full_name as patient_name, p.phone as patient_phone,
             d.name as doctor_name, dep.name as department_name
      FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      JOIN doctors d ON d.id = a.doctor_id
      JOIN departments dep ON dep.id = a.department_id
      WHERE date(a.created_at) >= date('now', ?)
      ORDER BY a.appointment_date DESC
    `)
    .all(`-${days} days`);

  res.json({ range, count: rows.length, rows });
});

adminRouter.get('/reports/export', (req, res) => {
  const rows = db
    .prepare(`
      SELECT a.booking_ref, a.appointment_date, a.time_slot, a.status,
             p.full_name as patient_name, p.age, p.gender, p.phone, p.email,
             d.name as doctor_name, dep.name as department_name
      FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      JOIN doctors d ON d.id = a.doctor_id
      JOIN departments dep ON dep.id = a.department_id
      ORDER BY a.appointment_date DESC
    `)
    .all() as any[];

  const header = 'BookingRef,Date,TimeSlot,Status,PatientName,Age,Gender,Phone,Email,Doctor,Department';
  const escapeCsv = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = rows.map((r) =>
    [
      r.booking_ref,
      r.appointment_date,
      r.time_slot,
      r.status,
      r.patient_name,
      r.age,
      r.gender,
      r.phone,
      r.email,
      r.doctor_name,
      r.department_name,
    ]
      .map(escapeCsv)
      .join(',')
  );

  logAudit({ user: req.user, action: 'REPORT_EXPORTED_CSV', resourceType: 'report', ipAddress: req.ip });
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="dhanya-appointments-report.csv"');
  res.send([header, ...lines].join('\n'));
});

// Staff / Admin User Management (SUPER_ADMIN only)
adminRouter.get('/users', requireRole('SUPER_ADMIN'), (_req, res) => {
  res.json(db.prepare('SELECT id, email, full_name, phone, role, is_active, created_at FROM users ORDER BY id ASC').all());
});

adminRouter.post('/users', requireRole('SUPER_ADMIN'), (req, res) => {
  const schema = z.object({
    email: z.string().email().max(160),
    password: z.string().min(8).max(128),
    fullName: z.string().min(2).max(120),
    phone: z.string().max(20).optional(),
    role: z.enum(['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'RECEPTIONIST']),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid staff user payload' });
    return;
  }
  const email = sanitizeText(parsed.data.email).toLowerCase();
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    res.status(409).json({ error: 'Email already exists' });
    return;
  }
  const hash = bcrypt.hashSync(parsed.data.password, 12);
  const info = db
    .prepare('INSERT INTO users (email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?)')
    .run(email, hash, sanitizeText(parsed.data.fullName), parsed.data.phone ? sanitizeText(parsed.data.phone) : null, parsed.data.role);

  logAudit({
    user: req.user,
    action: 'STAFF_USER_CREATED',
    resourceType: 'user',
    resourceId: info.lastInsertRowid,
    details: { role: parsed.data.role },
    ipAddress: req.ip,
  });
  res.status(201).json({ id: Number(info.lastInsertRowid) });
});

adminRouter.patch('/users/:id', requireRole('SUPER_ADMIN'), (req, res) => {
  const id = Number(req.params.id);
  const schema = z.object({
    role: z.enum(['SUPER_ADMIN', 'ADMIN', 'DOCTOR', 'RECEPTIONIST', 'PATIENT']).optional(),
    isActive: z.boolean().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid user update' });
    return;
  }
  const existing = db.prepare('SELECT role, is_active FROM users WHERE id = ?').get(id) as any;
  if (!existing) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  db.prepare("UPDATE users SET role = ?, is_active = ?, updated_at = datetime('now') WHERE id = ?").run(
    parsed.data.role ?? existing.role,
    parsed.data.isActive !== undefined ? (parsed.data.isActive ? 1 : 0) : existing.is_active,
    id
  );
  logAudit({ user: req.user, action: 'STAFF_USER_UPDATED', resourceType: 'user', resourceId: id, ipAddress: req.ip });
  res.json({ ok: true });
});

adminRouter.get('/audit-logs', (_req, res) => {
  res.json(db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 200').all());
});

adminRouter.get('/notifications', (_req, res) => {
  res.json(db.prepare('SELECT * FROM notifications ORDER BY id DESC LIMIT 100').all());
});

adminRouter.get('/contact-messages', (_req, res) => {
  res.json(db.prepare('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 100').all());
});

adminRouter.get('/backup', requireRole('SUPER_ADMIN'), (req, res) => {
  const snapshot = {
    exportedAt: new Date().toISOString(),
    departments: db.prepare('SELECT * FROM departments').all(),
    doctors: db.prepare('SELECT * FROM doctors').all(),
    patients: db.prepare('SELECT * FROM patients').all(),
    appointments: db.prepare('SELECT * FROM appointments').all(),
    hospital_content: db.prepare('SELECT * FROM hospital_content').all(),
    gallery_images: db.prepare('SELECT * FROM gallery_images').all(),
  };
  logAudit({ user: req.user, action: 'DATABASE_BACKUP_EXPORTED', resourceType: 'system', ipAddress: req.ip });
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename="dhanya-hospital-backup.json"');
  res.json(snapshot);
});
