// themes.js — merges the two theme halves into the full 16-theme catalogue.
import { THEMES_A } from './themes-a.js';
import { THEMES_B } from './themes-b.js';

export const THEMES = [...THEMES_A, ...THEMES_B];
export const THEME_BY_ID = Object.fromEntries(THEMES.map((t) => [t.id, t]));
