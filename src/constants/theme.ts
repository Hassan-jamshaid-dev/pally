/** Brand palette from the Pally mockup: cream, deep forest teal, sage hills. */
export const colors = {
  teal: '#1B3A42',
  tealMid: '#2A5560',
  tealDark: '#102830',
  coral: '#E8A06A',
  coralDark: '#C45E3A',
  peach: '#E8C9A8',
  peachSoft: '#F7E8D8',
  sand: '#DCC9A8',
  green: '#9AAD8C',
  sage: '#8FA382',
  sageDeep: '#6B8560',
  sageLight: '#C8D0B8',
  forest: '#5F7D6A',
  greenSoft: '#E6EBE0',
  cream: '#F8F4EC',
  creamDeep: '#EDE6DA',
  card: '#FFFCF7',
  white: '#FFFFFF',
  text: '#1A2E34',
  muted: '#5A6F76',
  yellow: '#E8B84A',
  lightGreen: '#B8C8A8',
  overlay: 'rgba(27, 58, 66, 0.06)',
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
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  float: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 7 },
    elevation: 6,
  },
} as const;

export const motion = {
  fast: 180,
  normal: 240,
  slow: 320,
  spring: { damping: 20, stiffness: 200, mass: 0.9 },
  softSpring: { damping: 24, stiffness: 150, mass: 1 },
} as const;

export const TEXT_SCALE = { standard: 1, large: 1.15, xl: 1.3 } as const;

export const MIN_TARGET = 64;
