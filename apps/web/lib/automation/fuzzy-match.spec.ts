import { describe, it, expect } from 'vitest';
import { levenshteinDistance, isFuzzyKeywordMatch } from './fuzzy-match';

describe('web fuzzy-match helpers', () => {
  it('computes Levenshtein distance accurately', () => {
    expect(levenshteinDistance('', 'abc')).toBe(3);
    expect(levenshteinDistance('price', 'price')).toBe(0);
    expect(levenshteinDistance('price', 'prcie')).toBe(2);
  });

  it('matches exact, substring, and typo keywords respecting sensitivity', () => {
    expect(isFuzzyKeywordMatch('Send me the LINK please', ['link']).isMatch).toBe(true);
    expect(isFuzzyKeywordMatch('pric?', ['price'], { sensitivity: 'normal' }).isMatch).toBe(true);
    expect(isFuzzyKeywordMatch('pric?', ['price'], { exactOnly: true }).isMatch).toBe(false);
    expect(isFuzzyKeywordMatch('', ['price']).isMatch).toBe(false);
  });
});
