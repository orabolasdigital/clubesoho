import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export interface ThemeConfig {
  preset: string;
  colors: {
    primary: string;
    secondary: string;
    backgroundPrimary: string;
    backgroundSecondary: string;
    textPrimary: string;
    textSecondary: string;
    lines: string;
  };
  fonts: {
    h1: { family: string; weight: string; style: string };
    h2: { family: string; weight: string; style: string };
    h3: { family: string; weight: string; style: string };
    body: { family: string; weight: string; style: string };
    heading?: string; // keeping these for backwards compatibility if needed
  };
  buttons: {
    primary: { shape: string; radius: string; fill: string; outlineThickness: string; outlineColor: string; border: string; bg: string; text: string; hoverBg: string; hoverText: string; };
    secondary: { shape: string; radius: string; fill: string; outlineThickness: string; outlineColor: string; border: string; bg: string; text: string; hoverBg: string; hoverText: string; };
  };
  icons?: {
    style: 'outline' | 'solid' | '3d' | 'emoji';
  };
  boxes?: {
    radius: string;
    fillType: 'solid' | 'translucent' | 'gradient';
    fillColor: string;
    borderThickness: string;
    borderColor: string;
  };
  panels?: {
    theme: 'dark' | 'light';
  };
  animations: {
    transition: 'none' | 'horizontal' | 'vertical' | 'crossfade' | 'out-in';
  };
  background: {
    type: 'color' | 'image' | 'video' | 'dark' | 'light';
    value: string;
  };
}

export const DEFAULT_THEME: ThemeConfig = {
  preset: 'clube-soho-neon-fire-pink',
  colors: {
    primary: '#EC222C',
    secondary: '#C81143',
    backgroundPrimary: '#050507',
    backgroundSecondary: '#0c070b',
    textPrimary: '#ffffff',
    textSecondary: '#e0d6df',
    lines: '#C81143',
  },
  fonts: {
    h1: { family: "'Montserrat', sans-serif", weight: '900', style: 'normal' },
    h2: { family: "'Montserrat', sans-serif", weight: '900', style: 'normal' },
    h3: { family: "'Barlow Condensed', sans-serif", weight: '700', style: 'italic' },
    body: { family: "'Plus Jakarta Sans', sans-serif", weight: '400', style: 'normal' },
    heading: "'Barlow Condensed', sans-serif",
  },
  buttons: {
    primary: {
      shape: 'rounded',
      radius: '10px',
      fill: 'gradient',
      outlineThickness: '0px',
      outlineColor: '#EC222C',
      border: 'none',
      bg: '#EC222C',
      text: '#ffffff',
      hoverBg: '#C81143',
      hoverText: '#ffffff',
    },
    secondary: {
      shape: 'rounded',
      radius: '10px',
      fill: 'outline',
      outlineThickness: '1.5px',
      outlineColor: '#C81143',
      border: '1.5px solid transparent',
      bg: 'transparent',
      text: '#ffffff',
      hoverBg: '#EC222C',
      hoverText: '#ffffff',
    },
  },
  icons: {
    style: 'outline'
  },
  boxes: {
    radius: '16px',
    fillType: 'gradient',
    fillColor: '#0c070b',
    borderThickness: '1.5px',
    borderColor: '#C81143'
  },
  panels: {
    theme: 'dark'
  },
  animations: {
    transition: 'none',
  },
  background: {
    type: 'dark',
    value: '#050507',
  }
};

export const CLUBE_SOHO_OFFICIAL_PRESET = {
  id: 'clube_soho_neon_fire_pink',
  name: 'Clube Soho (Neon Vermelho Fogo & Rosa Queimado)',
  description: 'Identidade oficial Clube Soho com degradê neon Vermelho Fogo (#EC222C) e Rosa Pink Queimado (#C81143 / #9E1644), toques de Roxo (#49286E) e Laranja Chama (#F69315), fundo escuro e botões quadrados com bordas levemente arredondadas.',
  theme: DEFAULT_THEME,
};

const THEME_STORAGE_KEY = 'clube_soho_theme_soho_v3';

const sanitizeButtonRadius = (btn?: Partial<ThemeConfig['buttons']['primary']>, fallback = DEFAULT_THEME.buttons.primary) => {
  const merged = { ...fallback, ...(btn || {}) };
  if (!merged.radius || merged.radius === '9999px' || merged.shape === 'pill') {
    merged.shape = 'rounded';
    merged.radius = '10px';
  }
  return merged;
};

const isLegacyOrangeTheme = (data?: Partial<ThemeConfig> | null): boolean => {
  if (!data) return false;
  const primary = (data.colors?.primary || '').toLowerCase();
  const secondary = (data.colors?.secondary || '').toLowerCase();
  const h1Font = (data.fonts?.h1?.family || '').toLowerCase();
  return (
    data.preset === 'orange-black-straight-line' ||
    data.preset === 'blue-red-neon-varsity' ||
    data.preset === 'blue-red-varsity-dark' ||
    data.preset === 'blue-red-varsity-outline' ||
    secondary === '#1c1a8f' ||
    primary === '#d10a0a' ||
    primary.includes('4d00') ||
    h1Font.includes('varsity') ||
    h1Font.includes('graduate') ||
    h1Font.includes('alfa slab') ||
    h1Font.includes('alumni sans')
  );
};

const ThemeContext = createContext<{theme: ThemeConfig; loading: boolean}>({
  theme: DEFAULT_THEME,
  loading: true,
});

const getStoredTheme = (): ThemeConfig => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (isLegacyOrangeTheme(parsed)) return DEFAULT_THEME;
      return {
        ...DEFAULT_THEME,
        ...parsed,
        colors: { ...DEFAULT_THEME.colors, ...parsed.colors },
        fonts: { ...DEFAULT_THEME.fonts, ...parsed.fonts },
        buttons: {
          primary: sanitizeButtonRadius(parsed.buttons?.primary, DEFAULT_THEME.buttons.primary),
          secondary: sanitizeButtonRadius(parsed.buttons?.secondary, DEFAULT_THEME.buttons.secondary),
        },
        boxes: parsed.boxes ? { ...DEFAULT_THEME.boxes, ...parsed.boxes } : DEFAULT_THEME.boxes,
        background: parsed.background ? { ...DEFAULT_THEME.background, ...parsed.background } : DEFAULT_THEME.background,
      };
    }
  } catch (e) {
    console.error("Error reading stored theme from localStorage:", e);
  }
  return DEFAULT_THEME;
};

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeConfig>(getStoredTheme);
  const [loading, setLoading] = useState(() => {
    try {
      return !localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      return true;
    }
  });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'layout_config'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as Partial<ThemeConfig>;
        if (!isLegacyOrangeTheme(data)) {
          const mergedTheme = {
            ...DEFAULT_THEME,
            ...data,
            fonts: { ...DEFAULT_THEME.fonts, ...data.fonts },
            buttons: {
              primary: sanitizeButtonRadius(data.buttons?.primary, DEFAULT_THEME.buttons.primary),
              secondary: sanitizeButtonRadius(data.buttons?.secondary, DEFAULT_THEME.buttons.secondary),
            },
            colors: { ...DEFAULT_THEME.colors, ...data.colors },
            boxes: data.boxes ? { ...DEFAULT_THEME.boxes, ...data.boxes } : DEFAULT_THEME.boxes,
          };
          setTheme(mergedTheme);
          try {
            localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(mergedTheme));
          } catch (e) {
            console.error("Error saving theme to localStorage:", e);
          }
        }
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching theme:", error);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    // Paleta oficial Clube Soho: Vermelho Fogo (#EC222C) + Rosa Pink Queimado (#C81143 / #9E1644) + Roxo (#49286E) + Laranja Chama (#F69315)
    root.style.setProperty('--primary-red', theme.colors.primary || '#EC222C');
    root.style.setProperty('--primary-glow', '#EC222C');
    root.style.setProperty('--neon-red', '#EC222C');
    root.style.setProperty('--neon-red-dark', '#9E1644');
    root.style.setProperty('--neon-red-bright', '#EC222C');
    root.style.setProperty('--neon-red-text', '#EC222C');
    root.style.setProperty('--neon-pink', '#C81143');
    root.style.setProperty('--neon-magenta', '#9E1644');
    root.style.setProperty('--neon-purple', '#49286E');
    root.style.setProperty('--neon-orange', '#F69315');
    root.style.setProperty('--neon-blue', '#9E1644');
    root.style.setProperty('--neon-blue-bright', '#C81143');
    root.style.setProperty('--neon-blue-title', '#EC222C');
    root.style.setProperty('--surface-navy', '#0c070b');

    root.style.setProperty('--bg-dark', theme.colors.backgroundPrimary);
    root.style.setProperty('--text-light', theme.colors.textPrimary);
    root.style.setProperty('--text-muted', theme.colors.textSecondary);
    root.style.setProperty('--text-gray', theme.colors.textSecondary);

    root.style.setProperty('--theme-color-primary', theme.colors.primary);
    root.style.setProperty('--theme-color-secondary', theme.colors.secondary);
    root.style.setProperty('--theme-bg-primary', theme.colors.backgroundPrimary);
    root.style.setProperty('--theme-bg-secondary', theme.colors.backgroundSecondary);
    root.style.setProperty('--theme-text-primary', theme.colors.textPrimary);
    root.style.setProperty('--theme-text-secondary', theme.colors.textSecondary);
    root.style.setProperty('--theme-color-lines', theme.colors.lines);

    // Apply typography: Montserrat Black (display), Barlow Condensed (subtitles/highlights), Plus Jakarta Sans (body)
    const displayFont = theme.fonts.h1?.family || "'Montserrat', sans-serif";
    const headingFont = theme.fonts.heading || "'Barlow Condensed', sans-serif";
    const bodyFont = theme.fonts.body?.family || "'Plus Jakarta Sans', sans-serif";
    root.style.setProperty('--font-alfa', displayFont);
    root.style.setProperty('--theme-font-heading', headingFont);
    root.style.setProperty('--theme-font-body', bodyFont);
    root.style.setProperty('--font-oswald', headingFont);
    root.style.setProperty('--font-barlow', bodyFont);
    root.style.setProperty('--theme-font-h1', theme.fonts?.h1?.family || displayFont);
    root.style.setProperty('--theme-font-h2', theme.fonts?.h2?.family || displayFont);
    root.style.setProperty('--theme-font-h3', theme.fonts?.h3?.family || headingFont);

    // Load Google Fonts dynamically (Montserrat Black, Barlow Condensed, Plus Jakarta Sans)
    try {
      const linkId = 'dynamic-google-fonts';
      let link = document.getElementById(linkId) as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.id = linkId;
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
      link.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,500;0,600;0,700;0,800;1,600;1,700;1,800&family=Montserrat:ital,wght@0,700;0,800;0,900;1,800;1,900&family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400;1,600&display=swap';
    } catch (e) {
      console.error('Error loading dynamic fonts', e);
    }

    // Background type mapping
    root.style.setProperty('--theme-bg-type', theme.background.type);
    root.style.setProperty('--theme-bg-value', theme.background.value);

    // Apply Box styling
    if (theme.boxes) {
      root.style.setProperty('--theme-box-radius', theme.boxes.radius || '16px');
      root.style.setProperty('--theme-box-bg', theme.boxes.fillColor || '#0c070b');
      root.style.setProperty('--theme-box-border', theme.boxes.borderThickness === '0px' ? 'none' : `${theme.boxes.borderThickness} solid transparent`);
    }

    // Apply Button styling (square buttons with softly rounded corners)
    if (theme.buttons) {
      if (theme.buttons.primary) {
        const primaryRadius = theme.buttons.primary.radius && theme.buttons.primary.radius !== '9999px' ? theme.buttons.primary.radius : '10px';
        root.style.setProperty('--theme-btn-primary-radius', primaryRadius);
        root.style.setProperty('--theme-btn-primary-border', theme.buttons.primary.border || 'none');
        root.style.setProperty('--theme-btn-primary-bg', theme.buttons.primary.bg || theme.colors.primary);
        root.style.setProperty('--theme-btn-primary-text', theme.buttons.primary.text || '#ffffff');
        root.style.setProperty('--theme-btn-primary-hover-bg', theme.buttons.primary.hoverBg || '#C81143');
        root.style.setProperty('--theme-btn-primary-hover-text', theme.buttons.primary.hoverText || '#ffffff');
      }
      if (theme.buttons.secondary) {
        const secondaryRadius = theme.buttons.secondary.radius && theme.buttons.secondary.radius !== '9999px' ? theme.buttons.secondary.radius : '10px';
        root.style.setProperty('--theme-btn-secondary-radius', secondaryRadius);
        root.style.setProperty('--theme-btn-secondary-border', theme.buttons.secondary.border || '1.5px solid transparent');
        root.style.setProperty('--theme-btn-secondary-bg', theme.buttons.secondary.bg || 'transparent');
        root.style.setProperty('--theme-btn-secondary-text', theme.buttons.secondary.text || '#ffffff');
        root.style.setProperty('--theme-btn-secondary-hover-bg', theme.buttons.secondary.hoverBg || theme.colors.primary);
        root.style.setProperty('--theme-btn-secondary-hover-text', theme.buttons.secondary.hoverText || '#ffffff');
      }
    }

  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, loading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useThemeConfig = () => useContext(ThemeContext);
