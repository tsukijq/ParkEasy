// Clean Transit Design System — Light Edition
// Lighter blue accent, airy surfaces, 8px rhythm, tabular figures for prices
// Font: System default (SF Pro on iOS, Roboto on Android — both geometric sans-serifs)

export const colors = {
  // Core palette — lighter, more vibrant
  primary: '#3B82F6',
  primaryMuted: 'rgba(59, 130, 246, 0.06)',
  primaryBorder: 'rgba(59, 130, 246, 0.22)',
  background: '#FAFBFD',
  surface: '#FFFFFF',
  surfaceAlt: '#F4F6F9',
  textPrimary: '#1E293B',
  textSecondary: '#64748B',
  textTertiary: '#A0AEC0',
  border: '#E8ECF2',
  borderStrong: '#D1D9E4',
  buttonText: '#FFFFFF',

  // Secondary action (cool gray — for outlines, cancel, secondary)
  secondary: '#64748B',
  secondaryMuted: 'rgba(100, 116, 139, 0.06)',

  // Status colors (softer, pastel-leaning)
  success: '#22C55E',
  successLight: '#ECFDF5',
  warning: '#F59E0B',
  warningLight: '#FFFBEB',
  error: '#EF4444',
  errorLight: '#FEF2F2',
  info: '#3B82F6',
  infoLight: '#EFF6FF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const typography = {
  h1: { fontSize: 24, fontWeight: '700', letterSpacing: -0.3 },
  h2: { fontSize: 18, fontWeight: '700', letterSpacing: -0.2 },
  label: { fontSize: 14, fontWeight: '500' },
  labelBold: { fontSize: 14, fontWeight: '600' },
  body: { fontSize: 14, fontWeight: '400', lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '400' },
  captionBold: { fontSize: 12, fontWeight: '600' },
  button: { fontSize: 15, fontWeight: '600' },
  buttonSm: { fontSize: 13, fontWeight: '600' },
  price: { fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },
  priceLg: { fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'] },
  numeric: { fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
};

// Thin border style helpers (use instead of shadows for most cards)
export const borders = {
  card: { borderWidth: 1, borderColor: colors.border },
  cardActive: { borderWidth: 1.5, borderColor: colors.primary },
  input: { borderWidth: 1, borderColor: colors.border },
  inputFocus: { borderWidth: 1.5, borderColor: colors.primary },
};

// Minimal shadow — only for floating elements (nav bar, toast, modals)
export const shadows = {
  float: {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 4,
  },
  subtle: {
    shadowColor: '#1E293B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 2,
  },
};
