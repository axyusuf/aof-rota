/**
 * AÖF ROTA design tokens.
 * Dark palette comes straight from the product brief; light palette is derived from it
 * (same hues, contrast flipped). Every screen reads colors through `useTheme()`.
 */

export type ThemeName = 'dark' | 'light';

export interface Palette {
  background: string;
  backgroundElevated: string;
  card: string;
  cardPressed: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryPressed: string;
  primaryMuted: string;
  onPrimary: string;
  secondary: string;
  secondaryMuted: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  success: string;
  successMuted: string;
  danger: string;
  dangerMuted: string;
  warning: string;
  warningMuted: string;
  overlay: string;
  skeleton: string;
}

export const palettes: Record<ThemeName, Palette> = {
  dark: {
    background: '#0B1020',
    backgroundElevated: '#111A2E',
    card: '#17233B',
    cardPressed: '#1C2A46',
    border: '#22304D',
    borderStrong: '#2E3F63',
    primary: '#6375FF',
    primaryPressed: '#5263EC',
    primaryMuted: 'rgba(99, 117, 255, 0.16)',
    onPrimary: '#FFFFFF',
    secondary: '#38D9C5',
    secondaryMuted: 'rgba(56, 217, 197, 0.14)',
    text: '#FFFFFF',
    textSecondary: '#9AA8C7',
    textTertiary: '#6B7896',
    success: '#3DD68C',
    successMuted: 'rgba(61, 214, 140, 0.14)',
    danger: '#FF6B7A',
    dangerMuted: 'rgba(255, 107, 122, 0.14)',
    warning: '#FFB547',
    warningMuted: 'rgba(255, 181, 71, 0.14)',
    overlay: 'rgba(5, 8, 18, 0.72)',
    skeleton: '#1E2B47',
  },
  light: {
    background: '#F3F5FB',
    backgroundElevated: '#FFFFFF',
    card: '#FFFFFF',
    cardPressed: '#EEF1F9',
    border: '#E1E6F2',
    borderStrong: '#C9D1E5',
    primary: '#4F5FF0',
    primaryPressed: '#4250D6',
    primaryMuted: 'rgba(79, 95, 240, 0.10)',
    onPrimary: '#FFFFFF',
    secondary: '#0E9F8C',
    secondaryMuted: 'rgba(14, 159, 140, 0.10)',
    text: '#0B1020',
    textSecondary: '#55627F',
    textTertiary: '#8591AB',
    success: '#12A066',
    successMuted: 'rgba(18, 160, 102, 0.10)',
    danger: '#E0435A',
    dangerMuted: 'rgba(224, 67, 90, 0.10)',
    warning: '#C77A00',
    warningMuted: 'rgba(199, 122, 0, 0.10)',
    overlay: 'rgba(11, 16, 32, 0.45)',
    skeleton: '#E4E8F3',
  },
};

export type ColorName = keyof Palette;

export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const layout = {
  screenPadding: 20,
  minTouchTarget: 44,
  maxContentWidth: 560,
} as const;

export const fonts = {
  display: 'BricolageGrotesque_700Bold',
  displaySemi: 'BricolageGrotesque_600SemiBold',
  body: 'PlusJakartaSans_400Regular',
  bodyMedium: 'PlusJakartaSans_500Medium',
  bodySemi: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',
  mono: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const;

/**
 * Type scale. Line heights stay >= 1.12 x size so Turkish capitals (İ, Ğ, Ş) are never clipped
 * when `numberOfLines` turns on overflow hidden.
 */
export const typeScale = {
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 38, letterSpacing: -0.6 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 23 },
  subheading: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 21 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.bodySemi, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18 },
  micro: { fontFamily: fonts.bodySemi, fontSize: 11, lineHeight: 15, letterSpacing: 0.4 },
  mono: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 18 },
  monoLarge: { fontFamily: fonts.monoBold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
} as const;

export type TypeVariant = keyof typeof typeScale;

/**
 * Accent swatches a course can use; keys are stored, hex values resolved per theme.
 * Both modes pass the dataviz palette validator (lightness band, CVD, contrast vs card surface).
 */
export const courseAccents = {
  indigo: { dark: '#6375FF', light: '#4F5FF0' },
  teal: { dark: '#1FAE9D', light: '#0E9F8C' },
  amber: { dark: '#D4871C', light: '#C77A00' },
  rose: { dark: '#F0679A', light: '#D6336C' },
  sky: { dark: '#3A9EDD', light: '#1C7ED6' },
  lime: { dark: '#72AC3D', light: '#5C940D' },
} as const;

export type CourseAccent = keyof typeof courseAccents;
export const courseAccentKeys = Object.keys(courseAccents) as CourseAccent[];

/** Ordinal ramp (one hue, dim -> strong) for Leitner boxes 1-5; validated per mode. */
export const boxRamp: Record<ThemeName, string[]> = {
  dark: ['#1E5E57', '#22857A', '#2AAE9F', '#38D9C5', '#8BEDE0'],
  light: ['#62C2B5', '#3AAD9F', '#1C9487', '#11786D', '#0A5A52'],
};
