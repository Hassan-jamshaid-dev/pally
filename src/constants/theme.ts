/** Brand palette from the Pally logo: dark green bandana, light green glow, yellow accents, cream. */
export const colors = {
  teal: '#1E4A46',
  tealDark: '#142E2C',
  coral: '#F5A91F',
  coralDark: '#B8503A',
  peach: '#F8E4A8',
  peachSoft: '#FBF0C9',
  green: '#A5BF9A',
  sage: '#B7CDB0',
  sageDeep: '#7FA078',
  greenSoft: '#E3EEDF',
  cream: '#FCF6E0',
  card: '#FFFBF2',
  white: '#FFFFFF',
  text: '#142E2C',
  muted: '#4A635C',
  yellow: '#F5A91F',
  lightGreen: '#A5BF9A',
};

export const contrastColors = {
  ...colors,
  teal: '#0A1F1D',
  tealDark: '#000000',
  coralDark: '#8A2A14',
  cream: '#FFFFFF',
  card: '#FFFFFF',
  text: '#000000',
  muted: '#1A1A1A',
  greenSoft: '#EDEDED',
};

export const type = {
  body: 22,
  title: 34,
  hero: 40,
  button: 26,
};

export const TEXT_SCALE = { standard: 1, large: 1.15, xl: 1.3 } as const;

export const MIN_TARGET = 64;
