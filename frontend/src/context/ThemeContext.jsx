import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export const VALID_THEMES = ['jiraiya', 'blue', 'botanical', 'pink', 'cherry', 'lavender', 'green', 'polo', 'matcha', 'christmas'];

export const THEME_OPTIONS = [
  { id: 'blue', dotColor: '#253B73', swatch: '#253B73', labelKey: 'theme_blue_label', labelVi: 'Xanh dương (Gốc)', labelEn: 'Blue (Original)' },
  { id: 'botanical', dotColor: '#8DB9F0', swatch: '#8DB9F0', labelKey: 'theme_botanical_label', labelVi: 'Xanh trời · Đào nhạt', labelEn: 'Sky Blue · Soft Peach' },
  { id: 'pink', dotColor: '#EC4899', swatch: '#EC4899', labelKey: 'theme_pink_label', labelVi: 'Hồng · Hoa anh đào', labelEn: 'Pink · Sakura Petals' },
  { id: 'cherry', dotColor: '#0B3048', swatch: '#0B3048', labelKey: 'theme_cherry_label', labelVi: 'Xanh đêm · Chanh neon', labelEn: 'Deep Navy · Electric Lime' },
  { id: 'lavender', dotColor: '#8B5CF6', swatch: '#8B5CF6', labelKey: 'theme_lavender_label', labelVi: 'Tím · Aurora', labelEn: 'Lavender · Aurora' },
  { id: 'green', dotColor: '#0F766E', swatch: 'linear-gradient(135deg, #0F766E 0%, #10B981 55%, #D4AF37 100%)', labelKey: 'theme_green_label', labelVi: '🎋 Thanh Ngọc · Kiếm Khí', labelEn: '🎋 Jade Mist · Bamboo Qi' },
  { id: 'polo', dotColor: '#641E2A', swatch: '#641E2A', labelKey: 'theme_polo_label', labelVi: 'Đỏ đô · Gold', labelEn: 'Polo · Gold Sheen' },
  { id: 'matcha', dotColor: '#7A9255', swatch: '#7A9255', labelKey: 'theme_matcha_label', labelVi: 'Trà xanh · Matcha', labelEn: 'Matcha · Tea Leaves' },
  { id: 'christmas', dotColor: '#B91C1C', swatch: 'linear-gradient(135deg, #B91C1C 0%, #B91C1C 48%, #14532D 52%, #14532D 100%)', labelKey: 'theme_christmas_label', labelVi: '🎄 Giáng sinh · Tuyết & Đèn', labelEn: '🎄 Christmas · Snow & Lights' }
];

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => localStorage.getItem('teamflow_theme') || 'blue');
  const [ambientEnabled, setAmbientState] = useState(() => localStorage.getItem('jiraiya_ambient_effects') !== 'off');
  const [xianxiaLevel, setXianxiaLevel] = useState(0);

  useEffect(() => {
    const normalized = VALID_THEMES.includes(theme) ? theme : 'blue';
    document.documentElement.setAttribute('data-theme', normalized);
    localStorage.setItem('teamflow_theme', normalized);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-ambient-effects', ambientEnabled ? 'on' : 'off');
    localStorage.setItem('jiraiya_ambient_effects', ambientEnabled ? 'on' : 'off');
  }, [ambientEnabled]);

  const setTheme = useCallback((nextTheme) => {
    setThemeState(VALID_THEMES.includes(nextTheme) ? nextTheme : 'blue');
  }, []);

  const toggleAmbient = useCallback(() => {
    setAmbientState((prev) => !prev);
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        ambientEnabled,
        setAmbientEnabled: setAmbientState,
        toggleAmbient,
        xianxiaLevel,
        setXianxiaLevel,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
