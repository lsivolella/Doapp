import { createContext } from 'react';

import type { ThemeName, ThemeTokens } from './themes';

export interface ThemeContextValue {
    themeName: ThemeName;
    tokens: ThemeTokens;
    setTheme: (theme: ThemeName) => void;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
