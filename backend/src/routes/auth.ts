import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { logAudit } from '../services/audit.js';
import { getJwtSecret, sanitizeText } from '../utils/security.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

const registerSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(120),
  phone: z.string().min(8).max(20),
});

const loginSchema = z.object({
  email: z.string().email().max(160),
  password: z.string().min(1).max(128),
  portal: z.enum(['public', 'admin']).optional(),
});

function setSessionCookie(res: any, token: string) {
  res.cookie('dhanya_token', token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });
}

authRouter.post('/register', authLimiter, (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid registration details', details: parsed.error.flatten().fieldErrors });
    return;
  }

  const email = sanitizeText(parsed.data.email).toLowerCase();
  const fullName = sanitizeText(parsed.data.fullName);
  const phone = sanitizeText(parsed.data.phone);

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' });
    return;
  }

  const hash = bcrypt.hashSync(parsed.data.password, 12);
  // Role is strictly enforced server-side as PATIENT
  const info = db
    .prepare('INSERT INTO users (email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?)')
    .run(email, hash, fullName, phone, 'PATIENT');

  const userId = Number(info.lastInsertRowid);
  const token = jwt.sign({ sub: userId, role: 'PATIENT' }, getJwtSecret(), { expiresIn: '8h' });
  setSessionCookie(res, token);

  logAudit({
    user: { id: userId, email, full_name: fullName, role: 'PATIENT' },
    action: 'PATIENT_REGISTER',
    resourceType: 'user',
    resourceId: userId,
    ipAddress: req.ip,
  });

  res.status(201).json({
    user: { id: userId, email, full_name: fullName, role: 'PATIENT' },
    token,
  });
});

authRouter.post('/login', authLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid email or password format' });
    return;
  }

  const email = sanitizeText(parsed.data.email).toLowerCase();
  const user = db
    .prepare(
      'SELECT id, email, password_hash, full_name, role, is_active, failed_login_attempts, locked_until FROM users WHERE email = ?'
    )
    .get(email) as
    | {
        id: number;
        email: string;
        password_hash: string;
        full_name: string;
        role: 'SUPER_ADMIN' | 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST' | 'PATIENT';
        is_active: number;
        failed_login_attempts: number;
        locked_until: string | null;
      }
    | undefined;

  if (!user || !user.is_active) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    res.status(423).json({ error: 'Account temporarily locked due to multiple failed login attempts. Try again later.' });
    return;
  }

  if (parsed.data.portal === 'admin' && user.role === 'PATIENT') {
    res.status(403).json({ error: 'Access denied: staff or administrator privileges required' });
    return;
  }

  const valid = bcrypt.compareSync(parsed.data.password, user.password_hash);
  if (!valid) {
    const attempts = user.failed_login_attempts + 1;
    const lockedUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
    db.prepare('UPDATE users SET failed_login_attempts = ?, locked_until = ? WHERE id = ?').run(
      attempts,
      lockedUntil,
      user.id
    );
    logAudit({
      user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role },
      action: 'LOGIN_FAILED',
      resourceType: 'auth',
      resourceId: user.id,
      ipAddress: req.ip,
    });
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  db.prepare('UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE id = ?').run(user.id);

  const token = jwt.sign({ sub: user.id, role: user.role }, getJwtSecret(), { expiresIn: '8h' });
  setSessionCookie(res, token);

  logAudit({
    user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role },
    action: 'LOGIN_SUCCESS',
    resourceType: 'auth',
    resourceId: user.id,
    ipAddress: req.ip,
  });

  res.json({
    user: { id: user.id, email: user.email, full_name: user.full_name, role: user.role },
    token,
  });
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('dhanya_token', { path: '/' });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

authRouter.post('/change-password', requireAuth, (req, res) => {
  const schema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'New password must be at least 8 characters' });
    return;
  }

  const row = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user!.id) as { password_hash: string };
  if (!bcrypt.compareSync(parsed.data.currentPassword, row.password_hash)) {
    res.status(400).json({ error: 'Current password is incorrect' });
    return;
  }

  const newHash = bcrypt.hashSync(parsed.data.newPassword, 12);
  db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(newHash, req.user!.id);

  logAudit({
    user: req.user,
    action: 'PASSWORD_CHANGED',
    resourceType: 'user',
    resourceId: req.user!.id,
    ipAddress: req.ip,
  });

  res.json({ ok: true });
});
