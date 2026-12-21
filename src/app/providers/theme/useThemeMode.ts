import { useContext } from 'react';
import { ThemeModeContext } from './themeContext';

export function useThemeMode() {
  const context = useContext(ThemeModeContext);
  if (!context) throw new Error('useThemeMode must be used inside ThemeProvider');
  return context;
}
