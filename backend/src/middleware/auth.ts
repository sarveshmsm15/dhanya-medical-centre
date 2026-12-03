import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db/database.js';
import { getJwtSecret } from '../utils/security.js';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST' | 'PATIENT';

export interface AuthUser {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

interface JwtPayload {
  sub: number;
  role: UserRole;
  iat: number;
  exp: number;
}

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.dhanya_token;
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] }) as unknown as JwtPayload;
    // Always verify user existence, active status, and authoritative role from DB
    const user = db
      .prepare('SELECT id, email, full_name, role, is_active FROM users WHERE id = ?')
      .get(decoded.sub) as (AuthUser & { is_active: number }) | undefined;

    if (!user || !user.is_active) {
      res.status(401).json({ error: 'Session invalid or account disabled' });
      return;
    }

    req.user = {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session' });
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    next();
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] }) as unknown as JwtPayload;
    const user = db
      .prepare('SELECT id, email, full_name, role, is_active FROM users WHERE id = ?')
      .get(decoded.sub) as (AuthUser & { is_active: number }) | undefined;

    if (user && user.is_active) {
      req.user = {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      };
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({ error: 'Forbidden: insufficient permissions' });
      return;
    }
    next();
  };
}
