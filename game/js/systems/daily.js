// daily.js — the Daily Twin: a date-seeded stage that rotates themes.

import { THEMES } from '../data/themes.js';

function pad(n) {
  return String(n).padStart(2, '0');
}

/** Seed string for a date, e.g. 'daily-2026-12-15' (local calendar day). */
export function dailySeed(date = new Date()) {
  return `daily-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Theme id for the day, rotating through all themes by day number. */
export function dailyThemeId(date = new Date()) {
  const dayNumber = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000,
  );
  const idx = ((dayNumber % THEMES.length) + THEMES.length) % THEMES.length;
  return THEMES[idx].id;
}

/** Full scene parameters for the Daily Twin. */
export function dailyParams(date = new Date()) {
  return {
    themeId: dailyThemeId(date),
    seed: dailySeed(date),
    diffCount: 6,
    density: 26,
    timeSec: 120,
    hints: 2,
  };
}
