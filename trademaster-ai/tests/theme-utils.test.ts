import { describe, expect, it } from 'vitest';
import { computeThemeTokens, isHexLight } from '../lib/theme-utils';

describe('Theme & Custom Background Color Engine', () => {
  it('detects light vs dark hex luminance accurately', () => {
    expect(isHexLight('#FFFFFF')).toBe(true);
    expect(isHexLight('#F4F6FA')).toBe(true);
    expect(isHexLight('#0B0F17')).toBe(false);
    expect(isHexLight('#130E1C')).toBe(false);
  });

  it('derives dark-text tokens on light custom backgrounds and light-text tokens on dark backgrounds', () => {
    const lightTokens = computeThemeTokens('dark', '#FBF8F1');
    expect(lightTokens.isLight).toBe(true);
    expect(lightTokens.textStrong).toBe('#0F172A');

    const darkTokens = computeThemeTokens('light', '#0A1124');
    expect(darkTokens.isLight).toBe(false);
    expect(darkTokens.textStrong).toBe('#F9FAFB');
  });
});
