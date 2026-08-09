// EliteRide Design Tokens — extracted from Stitch project 1517687507546372570
// Light mode only

export const Colors = {
  // Core semantic colors
  primary: '#000000',
  onPrimary: '#ffffff',
  primaryContainer: '#131b2e',
  onPrimaryContainer: '#7c839b',
  primaryFixed: '#dae2fd',
  primaryFixedDim: '#bec6e0',
  onPrimaryFixed: '#131b2e',
  onPrimaryFixedVariant: '#3f465c',
  inversePrimary: '#bec6e0',

  secondary: '#505f76',
  onSecondary: '#ffffff',
  secondaryContainer: '#d0e1fb',
  onSecondaryContainer: '#54647a',
  secondaryFixed: '#d3e4fe',
  secondaryFixedDim: '#b7c8e1',
  onSecondaryFixed: '#0b1c30',
  onSecondaryFixedVariant: '#38485d',

  tertiary: '#000000',
  onTertiary: '#ffffff',
  tertiaryContainer: '#271901',
  onTertiaryContainer: '#98805d',
  tertiaryFixed: '#fcdeb5',
  tertiaryFixedDim: '#dec29a',
  onTertiaryFixed: '#271901',
  onTertiaryFixedVariant: '#574425',

  error: '#ba1a1a',
  onError: '#ffffff',
  errorContainer: '#ffdad6',
  onErrorContainer: '#93000a',

  // Surface
  background: '#fcf8fa',
  onBackground: '#1b1b1d',
  surface: '#fcf8fa',
  onSurface: '#1b1b1d',
  surfaceBright: '#fcf8fa',
  surfaceDim: '#dcd9db',
  surfaceVariant: '#e4e2e4',
  onSurfaceVariant: '#45464d',
  surfaceContainer: '#f0edef',
  surfaceContainerLow: '#f6f3f5',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerHigh: '#eae7e9',
  surfaceContainerHighest: '#e4e2e4',
  surfaceTint: '#565e74',

  outline: '#76777d',
  outlineVariant: '#c6c6cd',
  inverseSurface: '#303032',
  inverseOnSurface: '#f3f0f2',

  // Custom brand accents
  accent: '#4f6ef7',        // Electric blue for active states
  accentLight: '#eef1fe',   // Accent tint
  success: '#1a7f4b',       // Green for success states
  successContainer: '#dcfce7',
  warning: '#b45309',
  warningContainer: '#fef3c7',

  // Map overlay
  mapOverlay: 'rgba(252, 248, 250, 0.9)',
  mapOverlayTransparent: 'rgba(252, 248, 250, 0)',

  // Transparency utilities
  shadow: 'rgba(15, 23, 42, 0.08)',
  shadowMd: 'rgba(15, 23, 42, 0.12)',
  shadowLg: 'rgba(15, 23, 42, 0.16)',
  primaryOverlay5: 'rgba(0, 0, 0, 0.05)',
  primaryOverlay10: 'rgba(0, 0, 0, 0.10)',
  white: '#ffffff',
  black: '#000000',
  transparent: 'transparent',
};

export const Fonts = {
  hanken: 'HankenGrotesk',
  inter: 'Inter',
};

export const FontSize = {
  displayLg: 57,
  headlineLg: 32,
  headlineLgMobile: 28,
  titleLg: 22,
  titleMd: 16,
  bodyLg: 16,
  bodyMd: 14,
  labelLg: 14,
  labelMd: 12,
  labelSm: 11,
};

export const LineHeight = {
  displayLg: 64,
  headlineLg: 40,
  headlineLgMobile: 36,
  titleLg: 28,
  titleMd: 24,
  bodyLg: 24,
  bodyMd: 20,
  labelLg: 20,
  labelMd: 16,
  labelSm: 16,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semiBold: '600' as const,
  bold: '700' as const,
};

export const Spacing = {
  xs: 4,       // stack-sm
  sm: 8,       // unit
  md: 12,      // stack-md
  lg: 16,      // container-margin-mobile / gutter
  xl: 24,      // stack-lg / container-margin-desktop
  xxl: 32,
  xxxl: 48,
};

export const BorderRadius = {
  xs: 4,       // DEFAULT
  sm: 8,       // lg
  md: 12,      // xl
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const Shadow = {
  sm: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  topBar: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
};
