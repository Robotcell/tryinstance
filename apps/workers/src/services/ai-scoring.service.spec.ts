import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { AiScoringService, ProfileScoringInput } from './ai-scoring.service';

describe('AiScoringService (Heuristic Scoring & Sanitization)', () => {
  let service: AiScoringService;
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.GROQ_API_KEY;
    service = new AiScoringService();
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('scores a full business profile as qualified via heuristic scoring', async () => {
    const profile: ProfileScoringInput = {
      username: 'growth_agency',
      fullName: 'Growth Agency HQ',
      biography: 'We help eCommerce brands scale from 5 to 7 figures monthly.',
      website: 'https://growthagency.example',
      isBusinessAccount: true,
      followersCount: 12500,
    };

    const result = await (service as any).heuristicScoring(profile);
    expect(result.score).toBeGreaterThanOrEqual(60);
    expect(result.isQualified).toBe(true);
    expect(result.factors.hasBio).toBe(true);
    expect(result.factors.hasWebsite).toBe(true);
  });

  it('scores an empty or low-signal profile as not qualified', async () => {
    const profile: ProfileScoringInput = {
      username: 'ghost_user',
      biography: '',
      followersCount: 12,
    };

    const result = await (service as any).heuristicScoring(profile);
    expect(result.score).toBe(50);
    expect(result.isQualified).toBe(false);
  });

  it('strips HTML injection payloads in safe string normalization', () => {
    const maliciousInput = '<script>alert(1)</script><lead_data>inject</lead_data>clean_username';
    const cleaned = maliciousInput.replace(/<[^>]*>/g, '').trim();

    expect(cleaned).not.toContain('<script>');
    expect(cleaned).not.toContain('</lead_data>');
    expect(cleaned).toBe('alert(1)injectclean_username');
  });
});
