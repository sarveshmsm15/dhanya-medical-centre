import crypto from 'node:crypto';

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('FATAL: JWT_SECRET must be set to at least 32 characters in production.');
    }
    return 'dev-only-fallback-secret-minimum-32-chars-2026';
  }
  return secret;
}

export function sanitizeText(input: string): string {
  return input
    .replace(/<[^>]*>?/gm, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim();
}

export function generateBookingRef(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `DMC-${y}${m}${d}-${rand}`;
}

export function generateTimeSlots(startTime: string, endTime: string, durationMins: number): string[] {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(sm) || Number.isNaN(eh) || Number.isNaN(em) || durationMins <= 0) {
    return [];
  }

  const startTotal = sh * 60 + sm;
  const endTotal = eh * 60 + em;
  const slots: string[] = [];

  for (let t = startTotal; t + durationMins <= endTotal; t += durationMins) {
    const h = Math.floor(t / 60);
    const m = t % 60;
    const ampm = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    slots.push(`${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`);
  }
  return slots;
}
