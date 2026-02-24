// app/lib/backup/crypto.ts
// Purpose: Device-bound AES-GCM encryption for offline backup & restore

'use client'

/* ------------------------------------------------------------------
   CONFIG
------------------------------------------------------------------- */

const ALGO = 'AES-GCM'
const KEY_LENGTH = 256
const IV_LENGTH = 12 // recommended for AES-GCM
const TEXT_ENCODER = new TextEncoder()
const TEXT_DECODER = new TextDecoder()

/* ------------------------------------------------------------------
   DEVICE-BOUND KEY DERIVATION
------------------------------------------------------------------- */

/**
 * Derives a stable encryption key from:
 * - deviceId (mandatory)
 * - optional orgId
 *
 * This ensures:
 * - backups are useless outside authorised devices
 * - future backend validation is possible
 */
async function deriveKeyMaterial(
  deviceId: string,
  orgId?: string
): Promise<CryptoKey> {
  const salt = TEXT_ENCODER.encode(`triontotte:${orgId ?? 'global'}`)

  const baseKey = await crypto.subtle.importKey(
    'raw',
    TEXT_ENCODER.encode(deviceId),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  )

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 250_000, // strong, still fast on tablets
      hash: 'SHA-256',
    },
    baseKey,
    {
      name: ALGO,
      length: KEY_LENGTH,
    },
    false,
    ['encrypt', 'decrypt']
  )
}

/* ------------------------------------------------------------------
   ENCRYPT
------------------------------------------------------------------- */

export async function encryptPayload(
  payload: unknown,
  deviceId: string,
  orgId?: string
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH))
  const key = await deriveKeyMaterial(deviceId, orgId)

  const encoded = TEXT_ENCODER.encode(JSON.stringify(payload))

  const encrypted = await crypto.subtle.encrypt(
    {
      name: ALGO,
      iv,
    },
    key,
    encoded
  )

  // Combine IV + ciphertext
  const combined = new Uint8Array(iv.length + encrypted.byteLength)
  combined.set(iv, 0)
  combined.set(new Uint8Array(encrypted), iv.length)

  return btoa(String.fromCharCode(...combined))
}

/* ------------------------------------------------------------------
   DECRYPT
------------------------------------------------------------------- */

export async function decryptPayload<T>(
  encryptedBase64: string,
  deviceId: string,
  orgId?: string
): Promise<T> {
  const raw = Uint8Array.from(atob(encryptedBase64), c => c.charCodeAt(0))

  const iv = raw.slice(0, IV_LENGTH)
  const ciphertext = raw.slice(IV_LENGTH)

  const key = await deriveKeyMaterial(deviceId, orgId)

  const decrypted = await crypto.subtle.decrypt(
    {
      name: ALGO,
      iv,
    },
    key,
    ciphertext
  )

  const decoded = TEXT_DECODER.decode(decrypted)
  return JSON.parse(decoded) as T
}

/* ------------------------------------------------------------------
   CHECKSUM (TAMPER DETECTION)
------------------------------------------------------------------- */

export async function sha256Checksum(
  data: string
): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(
    'SHA-256',
    TEXT_ENCODER.encode(data)
  )

  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}
