export interface ThemeColorPreset {
  id: string;
  nameEn: string;
  nameMr: string;
  mode: 'dark' | 'light';
  hex: string;
}

export const THEME_PRESETS: ThemeColorPreset[] = [
  { id: 'obsidian', nameEn: 'TradingView Dark', nameMr: 'गडद स्लेट', mode: 'dark', hex: '#0B0F17' },
  { id: 'midnight', nameEn: 'Midnight Navy', nameMr: 'मिडनाईट निळा', mode: 'dark', hex: '#0A1124' },
  { id: 'forest', nameEn: 'Deep Pine', nameMr: 'गडद हिरवा', mode: 'dark', hex: '#0A1512' },
  { id: 'plum', nameEn: 'Charcoal Plum', nameMr: 'गडद जांभळा', mode: 'dark', hex: '#140F1F' },
  { id: 'pearl', nameEn: 'Crisp Light', nameMr: 'स्वच्छ पांढरा', mode: 'light', hex: '#F4F6FA' },
  { id: 'ivory', nameEn: 'Warm Paper', nameMr: 'उबदार कागद', mode: 'light', hex: '#FBF8F1' },
  { id: 'sky', nameEn: 'Cool Ice', nameMr: 'थंड निळसर', mode: 'light', hex: '#EEF4FB' },
  { id: 'sage', nameEn: 'Soft Sage', nameMr: 'सौम्य हिरवा', mode: 'light', hex: '#EFF6F2' },
];

function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function toHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [clampByte(r), clampByte(g), clampByte(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

function shiftColor(hex: string, amount: number): string {
  const rgb = parseHex(hex);
  if (!rgb) return hex;
  return toHex(rgb.r + amount, rgb.g + amount, rgb.b + amount);
}

export function isHexLight(hex: string): boolean {
  const rgb = parseHex(hex);
  if (!rgb) return false;
  // Relative luminance (sRGB approximation)
  const lum = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
  return lum > 0.54;
}

export interface ComputedThemeTokens {
  isLight: boolean;
  canvas: string;
  surface: string;
  surface2: string;
  sidebar: string;
  border: string;
  text: string;
  textStrong: string;
  muted: string;
  hoverBg: string;
}

export function computeThemeTokens(
  themeMode: 'dark' | 'light',
  customBgColor: string | null
): ComputedThemeTokens {
  const baseHex =
    customBgColor && parseHex(customBgColor)
      ? customBgColor
      : themeMode === 'light'
        ? '#F4F6FA'
        : '#0B0F17';

  const light = isHexLight(baseHex);

  if (light) {
    return {
      isLight: true,
      canvas: baseHex,
      surface: shiftColor(baseHex, 10),
      surface2: shiftColor(baseHex, -9),
      sidebar: shiftColor(baseHex, 6),
      border: shiftColor(baseHex, -30),
      text: '#1E293B',
      textStrong: '#0F172A',
      muted: '#475569',
      hoverBg: shiftColor(baseHex, -14),
    };
  }

  return {
    isLight: false,
    canvas: baseHex,
    surface: shiftColor(baseHex, 10),
    surface2: shiftColor(baseHex, -4),
    sidebar: shiftColor(baseHex, 5),
    border: shiftColor(baseHex, 24),
    text: '#E5E7EB',
    textStrong: '#F9FAFB',
    muted: '#9CA3AF',
    hoverBg: shiftColor(baseHex, 18),
  };
}
