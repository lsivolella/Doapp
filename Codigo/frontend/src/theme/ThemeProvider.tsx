import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react';

import { ThemeContext, type ThemeContextValue } from './ThemeContext';
import { defaultTheme, themes, type ThemeName } from './themes';

interface ThemeProviderProps {
    children: ReactNode;
}

function toCssVariable(token: string): string {
    return `--theme-${token.replace(/[A-Z]/g, (match) => `-${match.toLowerCase()}`)}`;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
    const [themeName, setThemeName] = useState<ThemeName>(defaultTheme);
    const { colorScheme, tokens } = themes[themeName];

    useLayoutEffect(() => {
        const root = document.documentElement;

        for (const [token, value] of Object.entries(tokens)) {
            root.style.setProperty(toCssVariable(token), value);
        }

        root.style.colorScheme = colorScheme;
        root.dataset.theme = themeName;
    }, [colorScheme, themeName, tokens]);

    const value = useMemo<ThemeContextValue>(
        () => ({ themeName, tokens, setTheme: setThemeName }),
        [themeName, tokens]
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
