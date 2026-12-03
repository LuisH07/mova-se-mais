import { TextStyle, ViewStyle } from 'react-native';

export const COLORS = {
  // Identidade MOVA-SE+
  primary: '#0F766E',
  primaryDark: '#115E59',
  primaryLight: '#CCFBF1',
  primarySurface: '#F0FDFA',

  // Destaque motivacional (pontos / recompensas)
  accent: '#EA580C',
  accentLight: '#FFEDD5',
  gold: '#D97706',
  goldLight: '#FEF3C7',

  // ERP Neutros
  bg: '#F4F6F8',
  surface: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  white: '#FFFFFF',

  // Status
  success: '#15803D',
  successBg: '#DCFCE7',
  warning: '#B45309',
  warningBg: '#FEF3C7',
  danger: '#B91C1C',
  dangerBg: '#FEE2E2',
  info: '#1D4ED8',
  infoBg: '#DBEAFE',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
} as const;

export const ICON_SIZE = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

export const TYPOGRAPHY: Record<string, TextStyle> = {
  display: { fontSize: 28, fontWeight: '800', lineHeight: 34, color: COLORS.text },
  h1: { fontSize: 22, fontWeight: '800', lineHeight: 28, color: COLORS.text },
  h2: { fontSize: 17, fontWeight: '700', lineHeight: 22, color: COLORS.text },
  h3: { fontSize: 15, fontWeight: '700', lineHeight: 20, color: COLORS.text },
  body: { fontSize: 14, fontWeight: '400', lineHeight: 20, color: COLORS.text },
  bodyMedium: { fontSize: 14, fontWeight: '600', lineHeight: 20, color: COLORS.text },
  caption: { fontSize: 12, fontWeight: '500', lineHeight: 16, color: COLORS.textSecondary },
  overline: { fontSize: 11, fontWeight: '700', lineHeight: 14, color: COLORS.textMuted },
};

export const SHADOWS: Record<'sm' | 'md', ViewStyle> = {
  sm: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
};
