export const Colors = {
    // Primary palette — romantic warm tones
    primary: '#E8567F',
    primaryDark: '#C9325A',
    primaryLight: '#F7A8C0',
    primarySoft: '#FDE8EF',

    // Accent
    accent: '#7C3AED',
    accentLight: '#C4B5FD',
    accentSoft: '#EDE9FE',

    // Warm neutrals
    gold: '#F59E0B',
    goldLight: '#FDE68A',
    coral: '#FB7185',

    // Backgrounds
    background: '#FFF5F7',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFBFC',
    card: '#FFFFFF',

    // Text
    text: '#1F1126',
    textSecondary: '#6B5876',
    textMuted: '#A093AD',
    textOnPrimary: '#FFFFFF',

    // Borders & Dividers
    border: '#F0E4EA',
    borderLight: '#FAF0F3',

    // State
    success: '#10B981',
    successLight: '#D1FAE5',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    error: '#EF4444',
    errorLight: '#FEE2E2',

    // Shadows
    shadow: 'rgba(31, 17, 38, 0.08)',
    shadowDark: 'rgba(31, 17, 38, 0.16)',

    // Gradients (as start/end arrays)
    gradientPrimary: ['#E8567F', '#C9325A'],
    gradientHero: ['#E8567F', '#7C3AED'],
    gradientSunset: ['#FB7185', '#F59E0B'],
};

export const Spacing = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    huge: 48,
};

export const BorderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    full: 100,
};

export const FontSize = {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    hero: 36,
};

export const FontWeight = {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
};
