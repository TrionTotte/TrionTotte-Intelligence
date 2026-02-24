import { openDB } from 'idb'

/* ===============================
   MASTER DB CONFIG
=============================== */

export const DB_NAME = 'triontotte-bfr'
export const DB_VERSION = 31   // 🔴 bump version when adding store

export const STORES = {
  ATHLETES: 'athletes',
  TEAMS: 'teams',
  LICENSE: 'license',
  ORG: 'org',
  PATIENTS: 'patients',
  AUDIT: 'audit_log',   // ✅ ADD THIS
} as const

/* ===============================
   MASTER DB INIT
=============================== */

export async function getDb() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {

      if (!db.objectStoreNames.contains(STORES.ATHLETES)) {
        db.createObjectStore(STORES.ATHLETES, { keyPath: 'id' })
      }

      if (!db.objectStoreNames.contains(STORES.TEAMS)) {
        db.createObjectStore(STORES.TEAMS, { keyPath: 'id' })
      }

      if (!db.objectStoreNames.contains(STORES.PATIENTS)) {
        db.createObjectStore(STORES.PATIENTS, { keyPath: 'id' })
      }

      if (!db.objectStoreNames.contains(STORES.LICENSE)) {
        db.createObjectStore(STORES.LICENSE, { keyPath: 'id' })
      }

      if (!db.objectStoreNames.contains(STORES.ORG)) {
        db.createObjectStore(STORES.ORG, { keyPath: 'id' })
      }

      // ✅ NEW: Governance audit trail
      if (!db.objectStoreNames.contains(STORES.AUDIT)) {
        db.createObjectStore(STORES.AUDIT, { keyPath: 'id' })
      }
    },
  })
}
