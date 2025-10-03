import { useColorScheme } from 'react-native';
import { DefaultTheme, DarkTheme, Theme } from '@react-navigation/native';
import { useExpenseStore } from '../store/useExpenseStore';
import { Colors } from './colors';

export type ThemeMode = 'light' | 'dark' | 'system';

function normalizeMode(mode: any): ThemeMode {
  return mode === 'light' || mode === 'dark' || mode === 'system' ? mode : 'system';
}

export function useResolvedTheme() {
  const system = useColorScheme(); 
  const raw = useExpenseStore((s) => s?.settings?.themeMode); 
  const mode = normalizeMode(raw);

  const effective: 'light' | 'dark' =
    mode === 'system'
      ? (system === 'dark' ? 'dark' : 'light') 
      : mode;

  const palette = Colors[effective] ?? Colors.light;

  const navTheme: Theme =
    effective === 'light'
      ? {
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            background: palette.bg,
            card: palette.card,
            text: palette.text,
            border: palette.border,
            primary: palette.primary,
          },
        }
      : {
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            background: palette.bg,
            card: palette.card,
            text: palette.text,
            border: palette.border,
            primary: palette.primary,
          },
        };

  return { mode: effective, palette, navTheme };
}

export function useAppColors() {
  const { mode, palette } = useResolvedTheme();
  return { mode, c: palette };
}

export { Colors };