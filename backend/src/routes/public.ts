import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db/database.js';
import { optionalAuth } from '../middleware/auth.js';
import { dispatchNotification } from '../services/notifications.js';
import { generateBookingRef, generateTimeSlots, sanitizeText } from '../utils/security.js';

export const publicRouter = Router();

const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please try again shortly.' },
});

publicRouter.get('/hospital', (_req, res) => {
  const rows = db.prepare('SELECT key, value_json FROM hospital_content').all() as Array<{
    key: string;
    value_json: string;
  }>;
  const content: Record<string, unknown> = {};
  for (const r of rows) {
    content[r.key] = JSON.parse(r.value_json);
  }
  const gallery = db
    .prepare('SELECT id, title, category, image_url, caption FROM gallery_images ORDER BY sort_order ASC, id DESC')
    .all();

  res.json({ ...content, gallery });
});

publicRouter.get('/departments', (_req, res) => {
  const rows = db
    .prepare(
      'SELECT id, slug, name, subtitle, description, services_json, is_emergency_capable FROM departments WHERE is_active = 1 ORDER BY sort_order ASC'
    )
    .all() as Array<any>;

  res.json(
    rows.map((d) => ({
      ...d,
      services: JSON.parse(d.services_json || '[]'),
      is_emergency_capable: Boolean(d.is_emergency_capable),
    }))
  );
});

publicRouter.get('/doctors', (req, res) => {
  const departmentId = req.query.departmentId ? Number(req.query.departmentId) : null;
  const sql = `
    SELECT d.id, d.department_id, dep.name as department_name, d.name, d.qualification,
           d.specialization, d.experience_years, d.bio, d.photo_url, d.consultation_days_json,
           d.slot_duration_mins, d.start_time, d.end_time, d.is_available
    FROM doctors d
    JOIN departments dep ON dep.id = d.department_id
    WHERE d.is_available = 1 AND dep.is_active = 1
    ${departmentId ? 'AND d.department_id = ?' : ''}
    ORDER BY d.id ASC
  `;
  const rows = (departmentId ? db.prepare(sql).all(departmentId) : db.prepare(sql).all()) as Array<any>;
  res.json(
    rows.map((doc) => ({
      ...doc,
      consultation_days: JSON.parse(doc.consultation_days_json || '[]'),
    }))
  );
});

publicRouter.get('/doctors/:id/slots', (req, res) => {
  const doctorId = Number(req.params.id);
  const dateStr = String(req.query.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    res.status(400).json({ error: 'Valid date (YYYY-MM-DD) is required' });
    return;
  }

  const doctor = db
    .prepare('SELECT id, start_time, end_time, slot_duration_mins, consultation_days_json, is_available FROM doctors WHERE id = ?')
    .get(doctorId) as any;
  if (!doctor || !doctor.is_available) {
    res.status(404).json({ error: 'Doctor not found or unavailable' });
    return;
  }

  const dateObj = new Date(`${dateStr}T00:00:00`);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayName = dayNames[dateObj.getDay()];
  const allowedDays: string[] = JSON.parse(doctor.consultation_days_json || '[]');
  if (!allowedDays.includes(dayName)) {
    res.json({ available: false, slots: [], message: `Doctor is not scheduled on ${dayName}` });
    return;
  }

  const allSlots = generateTimeSlots(doctor.start_time, doctor.end_time, doctor.slot_duration_mins);
  const booked = db
    .prepare(
      "SELECT time_slot FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND status IN ('PENDING', 'APPROVED', 'RESCHEDULED')"
    )
    .all(doctorId, dateStr) as Array<{ time_slot: string }>;
  const bookedSet = new Set(booked.map((b) => b.time_slot));

  res.json({
    available: true,
    slots: allSlots.map((slot) => ({ time: slot, isBooked: bookedSet.has(slot) })),
  });
});

const appointmentSchema = z.object({
  departmentId: z.number().int().positive(),
  doctorId: z.number().int().positive(),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeSlot: z.string().min(3).max(20),
  fullName: z.string().min(2).max(120),
  age: z.number().int().min(0).max(130),
  gender: z.enum(['Male', 'Female', 'Other']),
  phone: z.string().min(8).max(20),
  email: z.string().email().max(160),
  reason: z.string().min(3).max(1000),
});

publicRouter.post('/appointments', bookingLimiter, optionalAuth, async (req, res) => {
  const parsed = appointmentSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please check all appointment fields', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const data = parsed.data;
  const fullName = sanitizeText(data.fullName);
  const phone = sanitizeText(data.phone);
  const email = sanitizeText(data.email).toLowerCase();
  const reason = sanitizeText(data.reason);
  const timeSlot = sanitizeText(data.timeSlot);

  const doctor = db
    .prepare('SELECT id, name, department_id, is_available FROM doctors WHERE id = ? AND department_id = ?')
    .get(data.doctorId, data.departmentId) as { id: number; name: string; department_id: number; is_available: number } | undefined;

  if (!doctor || !doctor.is_available) {
    res.status(400).json({ error: 'Selected doctor is not available in this department' });
    return;
  }

  const slotConflict = db
    .prepare(
      "SELECT id FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND time_slot = ? AND status IN ('PENDING', 'APPROVED', 'RESCHEDULED')"
    )
    .get(data.doctorId, data.appointmentDate, timeSlot);

  if (slotConflict) {
    res.status(409).json({ error: 'This time slot was just booked. Please select another slot.' });
    return;
  }

  const bookingRef = generateBookingRef();

  const createTx = db.transaction(() => {
    const patientInfo = db
      .prepare('INSERT INTO patients (user_id, full_name, age, gender, phone, email) VALUES (?, ?, ?, ?, ?, ?)')
      .run(req.user?.id ?? null, fullName, data.age, data.gender, phone, email);
    const patientId = Number(patientInfo.lastInsertRowid);

    const apptInfo = db
      .prepare(`
        INSERT INTO appointments (booking_ref, patient_id, department_id, doctor_id, appointment_date, time_slot, reason, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING')
      `)
      .run(bookingRef, patientId, data.departmentId, data.doctorId, data.appointmentDate, timeSlot, reason);
    const appointmentId = Number(apptInfo.lastInsertRowid);

    db.prepare(`
      INSERT INTO appointment_history (appointment_id, previous_status, new_status, changed_by_user_id, note)
      VALUES (?, NULL, 'PENDING', ?, 'Appointment request submitted via public portal')
    `).run(appointmentId, req.user?.id ?? null);

    return appointmentId;
  });

  const appointmentId = createTx();

  await dispatchNotification({
    recipientType: 'PATIENT',
    recipientEmail: email,
    recipientPhone: phone,
    subject: `Appointment Request Received — ${bookingRef} | Dhanya Medical Centre`,
    message: `Dear ${fullName}, your appointment request with ${doctor.name} on ${data.appointmentDate} at ${timeSlot} has been received. Booking Reference: ${bookingRef}. Status: PENDING.`,
    relatedAppointmentId: appointmentId,
  });

  await dispatchNotification({
    recipientType: 'ADMIN',
    recipientEmail: 'dhanyamedicalcentre@gmail.com',
    subject: `New Appointment Request: ${bookingRef}`,
    message: `New booking from ${fullName} (${phone}) with ${doctor.name} on ${data.appointmentDate} at ${timeSlot}.`,
    relatedAppointmentId: appointmentId,
  });

  res.status(201).json({
    bookingRef,
    status: 'PENDING',
    appointmentDate: data.appointmentDate,
    timeSlot,
    doctorName: doctor.name,
  });
});

publicRouter.post('/appointments/status', bookingLimiter, (req, res) => {
  const schema = z.object({
    bookingRef: z.string().min(6).max(30),
    contact: z.string().min(5).max(160),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Booking reference and registered phone or email are required' });
    return;
  }

  const ref = sanitizeText(parsed.data.bookingRef).toUpperCase();
  const contact = sanitizeText(parsed.data.contact).toLowerCase();

  const row = db
    .prepare(`
      SELECT a.id, a.booking_ref, a.appointment_date, a.time_slot, a.status, a.reason, a.updated_at,
             p.full_name, p.email, p.phone,
             d.name as doctor_name, d.qualification as doctor_qualification,
             dep.name as department_name
      FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      JOIN doctors d ON d.id = a.doctor_id
      JOIN departments dep ON dep.id = a.department_id
      WHERE a.booking_ref = ?
    `)
    .get(ref) as any;

  if (!row) {
    res.status(404).json({ error: 'No matching appointment found' });
    return;
  }

  const emailMatch = row.email.toLowerCase() === contact;
  const phoneDigits = row.phone.replace(/\D/g, '').slice(-10);
  const inputDigits = contact.replace(/\D/g, '').slice(-10);
  const phoneMatch = inputDigits.length >= 8 && phoneDigits === inputDigits;

  if (!emailMatch && !phoneMatch) {
    res.status(404).json({ error: 'No matching appointment found' });
    return;
  }

  const history = db
    .prepare('SELECT new_status as status, note, created_at FROM appointment_history WHERE appointment_id = ? ORDER BY id ASC')
    .all(row.id);

  // Mask patient name partially for privacy in public lookup
  const maskedName = row.full_name.replace(/\b(\w{2})\w+/g, '$1***');

  res.json({
    bookingRef: row.booking_ref,
    patientName: maskedName,
    department: row.department_name,
    doctor: `${row.doctor_name} (${row.doctor_qualification})`,
    appointmentDate: row.appointment_date,
    timeSlot: row.time_slot,
    status: row.status,
    updatedAt: row.updated_at,
    history,
  });
});

publicRouter.post('/contact', bookingLimiter, (req, res) => {
  const schema = z.object({
    name: z.string().min(2).max(120),
    email: z.string().email().max(160),
    phone: z.string().min(8).max(20),
    subject: z.string().min(2).max(160),
    message: z.string().min(5).max(2000),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please complete all contact fields properly' });
    return;
  }

  db.prepare('INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)').run(
    sanitizeText(parsed.data.name),
    sanitizeText(parsed.data.email).toLowerCase(),
    sanitizeText(parsed.data.phone),
    sanitizeText(parsed.data.subject),
    sanitizeText(parsed.data.message)
  );

  res.status(201).json({ ok: true, message: 'Thank you. Our Vellore front desk will contact you shortly.' });
});
