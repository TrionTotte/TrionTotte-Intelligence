// app/lib/governance/auditLog.ts

import { getDb } from '../db/db'

/* ================================
   TYPES
================================ */

export type AuditLogEntry = {
  id?: string
  action: string
  level?: 'info' | 'warning' | 'critical'
  timestamp?: number
  patientId?: string
  userId?: string
  entity?: string
  summary?: any
  reason?: string
  [key: string]: any
}

export type AuditEvent = {
  id: string
  type: string
  message: string
  timestamp: number
  deviceId?: string
  teamId?: string
  patientId?: string
  userId?: string
  metadata?: Record<string, any>
}

/* ================================
   CORE LOGGER
================================ */

export async function logAudit(
  type: string,
  message: string,
  metadata?: Record<string, any>
) {
  try {
    // Prevent SSR / build crashes
    if (typeof window === 'undefined') return

    const db = await getDb()

    const event: AuditEvent = {
      id: crypto.randomUUID(),
      type,
      message,
      timestamp: Date.now(),
      metadata,
    }

    await db.put('audit_log', event)
  } catch (err) {
    console.error('Audit log failed', err)
  }
}

/* ================================
   ADMIN COMPATIBILITY LAYER
================================ */

async function loadAll(): Promise<AuditEvent[]> {
  try {
    const db = await getDb()
    const all = await db.getAll('audit_log')
    return (all || []).sort((a, b) => b.timestamp - a.timestamp)
  } catch (err) {
    console.error('Failed to load audit logs', err)
    return []
  }
}

export const auditLog = {
  async list(): Promise<AuditEvent[]> {
    return loadAll()
  },

  async record(
    type: string,
    message: string,
    metadata?: Record<string, any>
  ) {
    return logAudit(type, message, metadata)
  }
}
