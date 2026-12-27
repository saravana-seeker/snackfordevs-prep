export const colors = {
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  accent: '#2563EB',
  accentSoft: '#EFF6FF',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  codeBg: '#0F172A',
  codeText: '#E2E8F0',
  white: '#FFFFFF',
  status: {
    mastered: '#16A34A',
    masteredSoft: '#DCFCE7',
    review: '#D97706',
    reviewSoft: '#FEF3C7',
  },
  categories: {
    js: {
      bg: '#FEF3C7',
      text: '#92400E',
      label: 'JavaScript',
    },
    react: {
      bg: '#DBEAFE',
      text: '#1E40AF',
      label: 'React',
    },
    rn: {
      bg: '#EDE9FE',
      text: '#5B21B6',
      label: 'React Native',
    },
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radii = {
  card: 16,
  button: 12,
  pill: 999,
} as const;

export const typography = {
  screenTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    lineHeight: 30,
    color: colors.textPrimary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  cardQuestion: {
    fontSize: 20,
    fontWeight: '700' as const,
    lineHeight: 28,
    color: colors.textPrimary,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  bodyBold: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 18,
    color: colors.textMuted,
  },
  badge: {
    fontSize: 12,
    fontWeight: '600' as const,
    lineHeight: 16,
  },
  mono: {
    fontFamily: 'monospace',
    fontSize: 13,
    lineHeight: 19,
    color: colors.codeText,
  },
} as const;
