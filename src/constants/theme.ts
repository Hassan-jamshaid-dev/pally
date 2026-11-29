/** Brand palette from the Pally mockup: cream, deep teal, sage waves, soft peach. */
export const colors = {
  teal: '#1D3D47',
  tealMid: '#2F5A66',
  tealDark: '#122C34',
  coral: '#E8A06A',
  coralDark: '#C45E3A',
  peach: '#F0C4A0',
  peachSoft: '#FBE8D8',
  sand: '#E8D5B8',
  green: '#A8B59B',
  sage: '#A8B59B',
  sageDeep: '#7A9170',
  sageLight: '#D5D9C4',
  forest: '#6B8F7A',
  greenSoft: '#E8EBE0',
  cream: '#F9F6F0',
  creamDeep: '#EFE8DC',
  card: '#FFFCF7',
  white: '#FFFFFF',
  text: '#1A2E34',
  muted: '#5E737A',
  yellow: '#E8B84A',
  lightGreen: '#C5D0B8',
  overlay: 'rgba(29, 61, 71, 0.06)',
  shadow: '#0F2430',
};

export const contrastColors = {
  ...colors,
  teal: '#0A1F1D',
  tealMid: '#0A1F1D',
  tealDark: '#000000',
  coralDark: '#8A2A14',
  cream: '#FFFFFF',
  creamDeep: '#F2F2F2',
  card: '#FFFFFF',
  text: '#000000',
  muted: '#1A1A1A',
  greenSoft: '#EDEDED',
  overlay: 'rgba(0,0,0,0.08)',
};

export const type = {
  caption: 15,
  body: 19,
  bodyLg: 21,
  title: 28,
  display: 34,
  hero: 38,
  button: 22,
};

export const space = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  xxl: 36,
};

export const radius = {
  sm: 16,
  md: 22,
  lg: 28,
  xl: 36,
  pill: 999,
};

export const shadow = {
  soft: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.09,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  float: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 7,
  },
} as const;

export const motion = {
  fast: 180,
  normal: 260,
  slow: 360,
  spring: { damping: 18, stiffness: 220, mass: 0.85 },
  softSpring: { damping: 22, stiffness: 160, mass: 1 },
} as const;

export const TEXT_SCALE = { standard: 1, large: 1.15, xl: 1.3 } as const;

export const MIN_TARGET = 64;
