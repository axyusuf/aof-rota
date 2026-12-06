import { createContext, useContext, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { useAppStore } from '@/store';

import { courseAccents, palettes, type CourseAccent, type Palette, type ThemeName } from './tokens';

interface ThemeValue {
  name: ThemeName;
  colors: Palette;
  accent: (key: CourseAccent) => string;
}

const ThemeContext = createContext<ThemeValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const mode = useAppStore((s) => s.themeMode);
  const name: ThemeName = mode === 'system' ? (system === 'light' ? 'light' : 'dark') : mode;
  const value: ThemeValue = {
    name,
    colors: palettes[name],
    accent: (key) => (courseAccents[key] ?? courseAccents.indigo)[name],
  };
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside ThemeProvider');
  return value;
}
