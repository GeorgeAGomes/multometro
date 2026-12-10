// Fonte de verdade dos tokens visuais. Documentação: docs/DESIGN_SYSTEM.md
// Telas de referência: https://claude.ai/artifact/SBLT4MBnM6x8sJuRyLrL4z
import type { TextStyle, ViewStyle } from 'react-native';

const lightPalette = {
  pink: '#ff5fa2',
  pinkDeep: '#b3135f',
  pinkSoft: '#ffe4ef',
  plum: '#2a1420',
  scanner: '#140a10',
  onPlumMuted: '#f3e3ea',
  bg: '#faf6f7',
  surface: '#ffffff',
  field: '#fdfbfc',
  sunken: '#f2ecee',
  line: '#e8dfe3',
  ink: '#22161c',
  muted: '#665a60',
  green: '#1f6b45',
  greenSoft: '#e2f3e8',
  red: '#a3281f',
  redSoft: '#fbe4e1',
  amber: '#7a4a00',
  amberSoft: '#fdf0d8',
};

export type Palette = typeof lightPalette;

// O tema escuro ainda não foi definido. Quando for, entra aqui como
// `dark: darkPalette`, com os mesmos nomes.
export const palettes = { light: lightPalette } as const;
export type ColorScheme = keyof typeof palettes;

function semanticColors(p: Palette) {
  return {
    bg: {
      screen: p.bg,
      surface: p.surface,
      field: p.field,
      sunken: p.sunken,
      brand: p.plum,
      accent: p.pink,
      highlight: p.pinkSoft,
      scanner: p.scanner,
      scrim: `${p.plum}38`,
    },
    text: {
      primary: p.ink,
      secondary: p.muted,
      onScanner: p.surface,
      onBrand: p.pink,
      onBrandMuted: p.onPlumMuted,
      onAccent: p.ink,
      link: p.pinkDeep,
      danger: p.red,
    },
    border: { default: p.line, selected: p.pinkDeep },
    status: {
      positive: { fg: p.green, bg: p.greenSoft },
      negative: { fg: p.red, bg: p.redSoft },
      warning: { fg: p.amber, bg: p.amberSoft },
      neutral: { fg: p.muted, bg: p.sunken },
      brand: { fg: p.pinkDeep, bg: p.pinkSoft },
    },
    qr: { background: '#ffffff', foreground: '#000000' },
  };
}

export const colors = {
  light: semanticColors(lightPalette),
} as const;
export type SemanticColors = ReturnType<typeof semanticColors>;

export const space = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32 } as const;

export const radius = { sm: 12, md: 16, lg: 24, pill: 999 } as const;

export const layout = {
  screenPadding: space.lg,
  maxContentWidth: 500,
  inviteQrCardWidth: 250,
  inviteScannerFrameSize: 250,
  inviteScannerMinHeight: 360,
  sheetMaxHeight: '85%',
  minTouch: 44,
  controlHeight: 48,
  iconSize: 20,
  brandIconSize: 36,
  listIconSize: 40,
  listRowHeight: 64,
  selectedBorderWidth: 2,
  emptyIconTile: 56,
  emptyIconSize: 28,
  avatarSize: 42,
  compactAvatarSize: 28,
} as const;

export const type = {
  display: { fontSize: 36, lineHeight: 39, fontWeight: '800', letterSpacing: -1.2 },
  title1: { fontSize: 34, lineHeight: 38, fontWeight: '800', letterSpacing: -1.2 },
  title2: { fontSize: 24, lineHeight: 28, fontWeight: '800', letterSpacing: -0.9 },
  title3: { fontSize: 19, lineHeight: 24, fontWeight: '800', letterSpacing: -0.3 },
  headline: { fontSize: 16, lineHeight: 22, fontWeight: '700' },
  button: { fontSize: 16, lineHeight: 22, fontWeight: '800' },
  body: { fontSize: 16, lineHeight: 22, fontWeight: '400' },
  callout: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '700' },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  inviteCode: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: 2 },
  count: { fontSize: 28, lineHeight: 32, fontWeight: '800', letterSpacing: -0.8, fontVariant: ['tabular-nums'] },
} as const satisfies Record<string, TextStyle>;

export const elevation = {
  floating: {
    shadowColor: '#22161c',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
} as const satisfies Record<string, ViewStyle>;

export const motion = { duration: 200, sheetBackdropDuration: 160, pressedOpacity: 0.75, disabledOpacity: 0.5 } as const;

export function makeTheme(scheme: ColorScheme = 'light') {
  return { scheme, palette: palettes[scheme], colors: colors[scheme], space, radius, layout, type, elevation, motion };
}
export type Theme = ReturnType<typeof makeTheme>;
