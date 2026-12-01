import { describe, it, expect, beforeEach } from 'vitest';
import { encryptApiKey, decryptApiKey, maskApiKey } from './crypto';

describe('crypto (AI Vault Key Encryption)', () => {
  beforeEach(() => {
    process.env.AI_VAULT_SECRET = 'test_secret_for_vitest_runner_32b!';
  });

  it('encrypts and decrypts an API key losslessly', () => {
    const rawKey = 'sk-ant-api03-abcdef1234567890ghijklmn';
    const encrypted = encryptApiKey(rawKey);

    expect(encrypted).not.toBe(rawKey);
    expect(encrypted.split(':')).toHaveLength(3);

    const decrypted = decryptApiKey(encrypted);
    expect(decrypted).toBe(rawKey);
  });

  it('returns empty string when given empty or falsy input', () => {
    expect(encryptApiKey('')).toBe('');
    expect(decryptApiKey('')).toBe('');
    expect(maskApiKey('')).toBe('');
  });

  it('returns unencrypted string as fallback for legacy unencrypted keys', () => {
    const legacyPlainKey = 'sk-plain-legacy-unencrypted-key';
    const result = decryptApiKey(legacyPlainKey);
    expect(result).toBe(legacyPlainKey);
  });

  it('safely masks API keys preserving prefix and suffix', () => {
    const key = 'sk-ant-1234567890abcdef';
    const masked = maskApiKey(key);

    expect(masked.startsWith('sk-a')).toBe(true);
    expect(masked.endsWith('cdef')).toBe(true);
    expect(masked).toContain('••••');
  });

  it('masks short keys with default 8 bullets', () => {
    expect(maskApiKey('short')).toBe('••••••••');
  });

  it('throws an error if all encryption secrets are missing in the environment', () => {
    const prevVault = process.env.AI_VAULT_SECRET;
    const prevNext = process.env.NEXTAUTH_SECRET;
    const prevAuth = process.env.AUTH_SECRET;
    delete process.env.AI_VAULT_SECRET;
    delete process.env.NEXTAUTH_SECRET;
    delete process.env.AUTH_SECRET;

    expect(() => encryptApiKey('sk-test')).toThrow('Missing encryption secret');

    process.env.AI_VAULT_SECRET = prevVault;
    if (prevNext) process.env.NEXTAUTH_SECRET = prevNext;
    if (prevAuth) process.env.AUTH_SECRET = prevAuth;
  });

  it('returns empty string when decryption fails due to invalid key or tampered ciphertext', () => {
    const corruptedCiphertext = '00112233445566778899aabbccddeeff:00112233445566778899aabbccddeeff:1234abcd';
    expect(decryptApiKey(corruptedCiphertext)).toBe('');
  });
});
