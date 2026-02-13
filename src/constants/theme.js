export const COLORS = {
  // Primary palette — deep forest dark theme
  background: '#0D1117',
  surface: '#161B22',
  surfaceElevated: '#1C2430',
  surfaceHover: '#21262D',

  // Accent — warm amber / golden hour
  accent: '#F0A500',
  accentLight: '#FFD166',
  accentDark: '#C47E00',
  accentGlow: 'rgba(240, 165, 0, 0.2)',

  // Greens — nature
  green: '#3FB950',
  greenMuted: '#238636',
  greenDim: '#1A3A2A',

  // Text
  textPrimary: '#F0F6FC',
  textSecondary: '#8B949E',
  textMuted: '#484F58',
  textAccent: '#F0A500',

  // Status
  success: '#3FB950',
  warning: '#D29922',
  danger: '#F85149',
  info: '#58A6FF',

  // Borders
  border: '#30363D',
  borderLight: '#21262D',

  // Gradients (used as arrays for LinearGradient)
  gradientDark: ['#0D1117', '#161B22'],
  gradientAccent: ['#F0A500', '#C47E00'],
  gradientCard: ['#1C2430', '#161B22'],
  gradientHero: ['rgba(13,17,23,0)', 'rgba(13,17,23,0.95)'],
};

export const FONTS = {
  // Use system fonts as fallback; these are loaded via expo-font in a real build
  display: 'Georgia',       // Swap to 'PlayfairDisplay-Bold' with expo-font
  displayItalic: 'Georgia', // Swap to 'PlayfairDisplay-Italic'
  body: 'System',           // Swap to 'IBMPlexSans-Regular'
  bodyMedium: 'System',
  bodySemiBold: 'System',
  mono: 'Courier',          // Swap to 'IBMPlexMono-Regular'
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const RADIUS = {
  sm: 6,
  md: 12,
  lg: 20,
  xl: 32,
  full: 9999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  accent: {
    shadowColor: '#F0A500',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 4,
  },
};

export const ANIMAL_CATEGORIES = [
  { id: 'mammal', label: 'Mammals', icon: '🦁', color: '#C47E00' },
  { id: 'bird', label: 'Birds', icon: '🦅', color: '#58A6FF' },
  { id: 'reptile', label: 'Reptiles', icon: '🦎', color: '#3FB950' },
  { id: 'amphibian', label: 'Amphibians', icon: '🐸', color: '#7EE787' },
  { id: 'fish', label: 'Fish', icon: '🐠', color: '#79C0FF' },
  { id: 'insect', label: 'Insects', icon: '🦋', color: '#D2A8FF' },
  { id: 'marine', label: 'Marine Life', icon: '🐋', color: '#1F6FEB' },
  { id: 'other', label: 'Other', icon: '🐾', color: '#8B949E' },
];

export const CONSERVATION_STATUS = [
  { id: 'LC', label: 'Least Concern', color: '#3FB950' },
  { id: 'NT', label: 'Near Threatened', color: '#7EE787' },
  { id: 'VU', label: 'Vulnerable', color: '#D29922' },
  { id: 'EN', label: 'Endangered', color: '#F0A500' },
  { id: 'CR', label: 'Critically Endangered', color: '#F85149' },
  { id: 'EW', label: 'Extinct in Wild', color: '#A371F7' },
  { id: 'EX', label: 'Extinct', color: '#6E7681' },
  { id: 'DD', label: 'Data Deficient', color: '#8B949E' },
];
