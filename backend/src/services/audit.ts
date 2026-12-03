import { db } from '../db/database.js';
import type { AuthUser } from '../middleware/auth.js';

export function logAudit(params: {
  user?: AuthUser | null;
  action: string;
  resourceType: string;
  resourceId?: string | number | bigint | null;
  details?: Record<string, unknown>;
  ipAddress?: string;
}): void {
  try {
    db.prepare(`
      INSERT INTO audit_logs (user_id, user_email, user_role, action, resource_type, resource_id, details_json, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      params.user?.id ?? null,
      params.user?.email ?? null,
      params.user?.role ?? null,
      params.action,
      params.resourceType,
      params.resourceId != null ? String(params.resourceId) : null,
      params.details ? JSON.stringify(params.details) : null,
      params.ipAddress ?? null
    );
  } catch {
    // Audit logging must not crash main request flow
  }
}
