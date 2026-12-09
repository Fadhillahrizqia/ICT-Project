
import 'server-only'
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
} from 'node:crypto'

function getEncryptionKey(): Buffer {
  const secret = process.env.ENCRYPTION_KEY

  if (!secret) {
    throw new Error('ENCRYPTION_KEY belum diatur di .env.local')
  }

  const key = Buffer.from(secret, 'base64')

  if (key.length !== 32) {
    throw new Error('ENCRYPTION_KEY harus berukuran 32 byte')
  }

  return key
}

export function encryptText(text: string): string {
  const iv = randomBytes(12)

  const cipher = createCipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    iv
  )

  const encrypted = Buffer.concat([
    cipher.update(text, 'utf8'),
    cipher.final(),
  ])

  const authTag = cipher.getAuthTag()

  const payload = Buffer.concat([
    iv,
    authTag,
    encrypted,
  ])

  // Format PostgreSQL BYTEA
  return `\\x${payload.toString('hex')}`
}

export function decryptText(data: string): string {
  if (!data || !data.startsWith('\\x')) {
    throw new Error('Format data terenkripsi tidak valid')
  }

  const payload = Buffer.from(data.slice(2), 'hex')

  if (payload.length < 28) {
    throw new Error('Data terenkripsi tidak lengkap')
  }

  const iv = payload.subarray(0, 12)
  const authTag = payload.subarray(12, 28)
  const encrypted = payload.subarray(28)

  const decipher = createDecipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    iv
  )

  decipher.setAuthTag(authTag)

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ])

  return decrypted.toString('utf8')
}
