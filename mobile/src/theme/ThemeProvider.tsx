import { createContext, useContext, type PropsWithChildren } from 'react';
import { makeTheme, type Theme } from './tokens';

const ThemeContext = createContext<Theme | null>(null);
const lightTheme = makeTheme();

export function ThemeProvider({ children }: PropsWithChildren) {
  return <ThemeContext.Provider value={lightTheme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used within ThemeProvider.');
  }
  return theme;
}
