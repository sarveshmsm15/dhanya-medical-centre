import { Router } from 'express';
import { db } from '../db/database.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

export const patientRouter = Router();

patientRouter.use(requireAuth, requireRole('PATIENT'));

patientRouter.get('/appointments', (req, res) => {
  const rows = db
    .prepare(`
      SELECT a.id, a.booking_ref, a.appointment_date, a.time_slot, a.reason, a.status, a.created_at, a.updated_at,
             d.name as doctor_name, d.qualification, dep.name as department_name
      FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      JOIN doctors d ON d.id = a.doctor_id
      JOIN departments dep ON dep.id = a.department_id
      WHERE p.user_id = ? OR lower(p.email) = lower(?)
      ORDER BY a.appointment_date DESC, a.id DESC
    `)
    .all(req.user!.id, req.user!.email);

  res.json(rows);
});

patientRouter.patch('/appointments/:id/cancel', (req, res) => {
  const apptId = Number(req.params.id);
  const appt = db
    .prepare(`
      SELECT a.id, a.status, p.user_id, p.email
      FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      WHERE a.id = ?
    `)
    .get(apptId) as any;

  if (!appt || (appt.user_id !== req.user!.id && appt.email.toLowerCase() !== req.user!.email.toLowerCase())) {
    res.status(404).json({ error: 'Appointment not found' });
    return;
  }

  if (!['PENDING', 'APPROVED', 'RESCHEDULED'].includes(appt.status)) {
    res.status(400).json({ error: 'Only upcoming appointments can be cancelled' });
    return;
  }

  db.transaction(() => {
    db.prepare("UPDATE appointments SET status = 'CANCELLED', updated_at = datetime('now') WHERE id = ?").run(apptId);
    db.prepare(`
      INSERT INTO appointment_history (appointment_id, previous_status, new_status, changed_by_user_id, note)
      VALUES (?, ?, 'CANCELLED', ?, 'Cancelled by patient')
    `).run(apptId, appt.status, req.user!.id);
  })();

  res.json({ ok: true, status: 'CANCELLED' });
});
