import nodemailer from 'nodemailer';
import { db } from '../db/database.js';

interface NotificationPayload {
  recipientType: 'PATIENT' | 'ADMIN';
  recipientEmail?: string | null;
  recipientPhone?: string | null;
  subject: string;
  message: string;
  relatedAppointmentId?: number | null;
}

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    return null;
  }
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user, pass },
  });
}

export async function dispatchNotification(payload: NotificationPayload): Promise<void> {
  const insert = db.prepare(`
    INSERT INTO notifications (recipient_type, recipient_email, recipient_phone, channel, subject, message, status, related_appointment_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // 1. Email channel
  if (payload.recipientEmail) {
    let status: 'QUEUED' | 'SENT' | 'FAILED' = 'QUEUED';
    const transporter = createTransporter();
    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.SMTP_FROM || 'Dhanya Medical Centre <no-reply@dhanyamedicalcentre.in>',
          to: payload.recipientEmail,
          subject: payload.subject,
          text: payload.message,
        });
        status = 'SENT';
      } catch {
        status = 'FAILED';
      }
    }
    insert.run(
      payload.recipientType,
      payload.recipientEmail,
      payload.recipientPhone ?? null,
      'EMAIL',
      payload.subject,
      payload.message,
      status,
      payload.relatedAppointmentId ?? null
    );
  }

  // 2. Optional SMS/WhatsApp Webhook channel
  if (payload.recipientPhone && process.env.NOTIFICATION_WEBHOOK_URL) {
    let status: 'QUEUED' | 'SENT' | 'FAILED' = 'QUEUED';
    try {
      const resp = await fetch(process.env.NOTIFICATION_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.NOTIFICATION_WEBHOOK_SECRET
            ? { 'X-Webhook-Secret': process.env.NOTIFICATION_WEBHOOK_SECRET }
            : {}),
        },
        body: JSON.stringify({
          to: payload.recipientPhone,
          subject: payload.subject,
          message: payload.message,
          appointmentId: payload.relatedAppointmentId ?? null,
        }),
      });
      status = resp.ok ? 'SENT' : 'FAILED';
    } catch {
      status = 'FAILED';
    }
    insert.run(
      payload.recipientType,
      payload.recipientEmail ?? null,
      payload.recipientPhone,
      'WHATSAPP',
      payload.subject,
      payload.message,
      status,
      payload.relatedAppointmentId ?? null
    );
  }

  // 3. In-app admin notification record
  if (payload.recipientType === 'ADMIN') {
    insert.run(
      'ADMIN',
      payload.recipientEmail ?? null,
      payload.recipientPhone ?? null,
      'IN_APP',
      payload.subject,
      payload.message,
      'SENT',
      payload.relatedAppointmentId ?? null
    );
  }
}
