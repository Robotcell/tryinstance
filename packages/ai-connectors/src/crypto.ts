import * as crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 16;
const TAG_LENGTH = 16;

function getEncryptionKey(): Buffer {
  const secret =
    process.env.NEXTAUTH_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.AI_VAULT_SECRET;
  if (!secret) {
    throw new Error(
      'Missing encryption secret: NEXTAUTH_SECRET, AUTH_SECRET, or AI_VAULT_SECRET must be defined in environment'
    );
  }
  return crypto.createHash('sha256').update(secret).digest();
}

/**
 * Encrypts an API key using AES-256-GCM.
 * Output format: iv:tag:encrypted in hex.
 */
export function encryptApiKey(plainText: string): string {
  if (!plainText) return '';
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, getEncryptionKey(), iv);
  let encrypted = cipher.update(plainText, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts an API key encrypted with encryptApiKey.
 */
export function decryptApiKey(cipherText: string): string {
  if (!cipherText) return '';
  // If not in iv:tag:encrypted format (e.g. unencrypted mock or legacy), return as-is
  const parts = cipherText.split(':');
  if (parts.length !== 3) {
    return cipherText;
  }
  try {
    const [ivHex, tagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, 'hex');
    const tag = Buffer.from(tagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, getEncryptionKey(), iv);
    decipher.setAuthTag(tag);
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err: any) {
    console.error(`[crypto] Failed to decrypt API key: ${err?.message || err}`);
    return '';
  }
}

/**
 * Masks an API key for safe UI rendering (e.g. sk-ant-••••••••••••••••••••••••9F2x)
 */
export function maskApiKey(apiKey: string): string {
  if (!apiKey) return '';
  if (apiKey.length <= 8) {
    return '••••••••';
  }
  const prefix = apiKey.slice(0, 4);
  const suffix = apiKey.slice(-4);
  return `${prefix}${'•'.repeat(Math.max(12, apiKey.length - 8))}${suffix}`;
}
