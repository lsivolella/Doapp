export const themeNames = ['light'] as const;

export type ThemeName = (typeof themeNames)[number];

export type ColorScheme = 'light' | 'dark';

export interface ThemeTokens {
    background: string;
    surface: string;
    border: string;
    foreground: string;
    muted: string;
    accent: string;
    accentForeground: string;
    highlight: string;
    surfaceSoft: string;
    line: string;
    faint: string;
    accentSoft: string;
    sage: string;
    sageSoft: string;
    navy: string;
    navySoft: string;
    highlightSoft: string;
    danger: string;
    dangerSoft: string;
    fontDisplay: string;
    fontLabel: string;
    fontMono: string;
}

export interface ThemeDefinition {
    colorScheme: ColorScheme;
    tokens: ThemeTokens;
}

const palette = {
    cream: '#F7F5F0',
    white: '#FFFFFF',
    forest: '#2C3531',
    graphite: '#5B6560',
    silver: '#A9B2AD',
    mist: '#E6E8E4',
    sand: '#EFEBE3',

    sage: '#7C9A89',
    orange: '#D96B43',
    navy: '#244360',
    amber: '#F2A539',

    orangeSoft: '#FBE7DE',
    sageSoft: '#E4ECE7',
    navySoft: '#E1E8EF',
    amberSoft: '#FDF0D9',

    danger: '#B3261E',
    dangerSoft: '#F9E1DF',
} as const;

const fonts = {
    display: '"League Spartan Variable", "Inter Variable", system-ui, Arial, sans-serif',
    label: '"Inter Variable", system-ui, Arial, sans-serif',
    mono: '"DM Mono", ui-monospace, monospace',
} as const;

export const themes = {
    [themeNames[0]]: {
        colorScheme: 'light',
        tokens: {
            background: palette.cream,
            surface: palette.white,
            border: palette.forest,
            foreground: palette.forest,
            muted: palette.graphite,
            accent: palette.orange,
            accentForeground: palette.forest,
            highlight: palette.amber,
            surfaceSoft: palette.sand,
            line: palette.mist,
            faint: palette.silver,
            accentSoft: palette.orangeSoft,
            sage: palette.sage,
            sageSoft: palette.sageSoft,
            navy: palette.navy,
            navySoft: palette.navySoft,
            highlightSoft: palette.amberSoft,
            danger: palette.danger,
            dangerSoft: palette.dangerSoft,
            fontDisplay: fonts.display,
            fontLabel: fonts.label,
            fontMono: fonts.mono,
        },
    },
} satisfies Record<ThemeName, ThemeDefinition>;

export const defaultTheme = themeNames[0];

export function isThemeName(value: unknown): value is ThemeName {
    return typeof value === 'string' && Object.hasOwn(themes, value);
}
