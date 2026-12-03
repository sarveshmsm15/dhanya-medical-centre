import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import { ensureDbReady, initializeDatabase } from './db/database.js';
import { ensureSeeded } from './db/seedData.js';
import { authRouter } from './routes/auth.js';
import { publicRouter } from './routes/public.js';
import { patientRouter } from './routes/patient.js';
import { adminRouter } from './routes/admin.js';

let bootPromise: Promise<void> | null = null;
export async function bootBackend(): Promise<void> {
  if (!bootPromise) {
    bootPromise = (async () => {
      await ensureDbReady();
      initializeDatabase();
      ensureSeeded();
    })();
  }
  await bootPromise;
}

export const app = express();
const port = Number(process.env.PORT || 4000);
const isProd = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: isProd ? undefined : false,
  })
);

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ||
  'http://localhost:5173,http://localhost:5174,https://sarveshmsm15.github.io,https://serverdhanya.netlify.app'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) {
        cb(null, true);
      } else {
        cb(new Error('CORS policy: origin not allowed'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(cookieParser(process.env.COOKIE_SECRET || 'dev-cookie-secret'));

// Serve uploaded gallery images safely (no directory listing)
const staticUploadDir =
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
    ? '/tmp/uploads'
    : path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(staticUploadDir, { index: false }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'dhanya-medical-centre-api' });
});

app.use('/api/auth', authRouter);
app.use('/api/public', publicRouter);
app.use('/api/patient', patientRouter);
app.use('/api/admin', adminRouter);

// Global error handler — never expose internal stack traces to clients
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const status = err?.status || 500;
  const message =
    status < 500 && err?.message ? err.message : 'An unexpected server error occurred. Please try again.';
  res.status(status).json({ error: message });
});

if (!process.env.NETLIFY && !process.env.AWS_LAMBDA_FUNCTION_NAME) {
  bootBackend().then(() => {
    app.listen(port, () => {
      if (!isProd) {
        console.log(`Dhanya Medical Centre API running on http://localhost:${port}`);
      }
    });
  });
}
