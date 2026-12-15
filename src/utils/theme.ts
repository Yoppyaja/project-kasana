import type { AppSettings } from '../types';

const accents = {
  navy: { navy: '#142D50', navyLight: '#1F426B' },
  slate: { navy: '#26364D', navyLight: '#3A4D68' },
};

export const applyDisplayPreferences = (settings: AppSettings) => {
  const root = document.documentElement;
  root.classList.toggle('compact', settings.display.compactMode);
  const accent = accents[settings.display.accent] ?? accents.navy;
  root.style.setProperty('--color-navy', accent.navy);
  root.style.setProperty('--color-navy-light', accent.navyLight);
};
