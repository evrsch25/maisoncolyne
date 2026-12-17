import { useEffect } from 'react';
import { useData } from '../context/DataContext';

const DEFAULTS = {
  ivory: '#FFFFFF',
  linen: '#F5F5F5',
  ink: '#0A0A0A',
  muted: '#6B6B6B',
  accent: '#A68A5B',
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
    if (key === 'bordeaux') return;
    const rgb = hexToRgb(hex);
    if (!rgb) return;
    root.style.setProperty(`--color-${key}`, hex);
    root.style.setProperty(`--rgb-${key}`, rgb);
  });
};

const ThemeProvider = ({ children }) => {
  const { config } = useData();

  useEffect(() => {
    const incoming = { ...(config?.theme || {}) };
    delete incoming.bordeaux;
    // Toujours garantir l'accent bronze si absent en BDD
    if (!incoming.accent) incoming.accent = DEFAULTS.accent;
    applyTheme({ ...DEFAULTS, ...incoming });
  }, [config?.theme]);

  return children;
};

export default ThemeProvider;
export { DEFAULTS as THEME_DEFAULTS };
