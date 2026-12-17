import { useEffect } from 'react';
import { useData } from '../context/DataContext';

const DEFAULTS = {
  ivory: '#F7F3EA',
  linen: '#E8E0D2',
  ink: '#11100E',
  muted: '#6A6259',
  accent: '#6B1724',
};

const hexToRgb = (hex) => {
  const cleaned = (hex || '').replace('#', '');
  if (cleaned.length !== 6) return null;
  const n = parseInt(cleaned, 16);
  if (Number.isNaN(n)) return null;
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};

const applyTheme = (theme) => {
  const root = document.documentElement;
  Object.entries(theme).forEach(([key, hex]) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return;
    root.style.setProperty(`--color-${key}`, hex);
    root.style.setProperty(`--rgb-${key}`, rgb);
  });
};

const ThemeProvider = ({ children }) => {
  const { config } = useData();

  useEffect(() => {
    applyTheme({ ...DEFAULTS, ...(config?.theme || {}) });
  }, [config?.theme]);

  return children;
};

export default ThemeProvider;
export { DEFAULTS as THEME_DEFAULTS };
