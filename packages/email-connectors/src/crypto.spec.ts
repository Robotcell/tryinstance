import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { encryptApiKey, decryptApiKey, maskApiKey } from './crypto';

describe('email-connectors crypto', () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env.NEXTAUTH_SECRET = 'test-email-secret-32-chars-minimum';
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('encrypts and decrypts an API key round-trip', () => {
    const raw = 'pk_live_klaviyo_1234567890abcdef';
    const encrypted = encryptApiKey(raw);
    expect(encrypted).not.toBe(raw);
    expect(encrypted.split(':')).toHaveLength(3);
    expect(decryptApiKey(encrypted)).toBe(raw);
  });

  it('handles empty strings', () => {
    expect(encryptApiKey('')).toBe('');
    expect(decryptApiKey('')).toBe('');
    expect(maskApiKey('')).toBe('');
  });

  it('throws when no encryption secret is configured', () => {
    delete process.env.NEXTAUTH_SECRET;
    delete process.env.AUTH_SECRET;
    delete process.env.AI_VAULT_SECRET;
    delete process.env.ENCRYPTION_KEY;
    expect(() => encryptApiKey('abc')).toThrow(/Missing encryption secret/);
  });

  it('returns empty string on corrupted ciphertext or wrong key instead of leaking ciphertext', () => {
    const encrypted = encryptApiKey('secret-key-123');
    process.env.NEXTAUTH_SECRET = 'different-secret';
    expect(decryptApiKey(encrypted)).toBe('');
    expect(decryptApiKey('deadbeef:deadbeef:deadbeef')).toBe('');
  });

  it('masks short and long API keys', () => {
    expect(maskApiKey('12345678')).toBe('••••••••');
    expect(maskApiKey('pk_live_123456')).toBe('pk_l••••••••3456');
  });
});
