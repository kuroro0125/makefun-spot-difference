// save.js — saved progression with localStorage and in-memory fallback.

export const SAVE_KEY = 'twinframe-save-v1';

let memoryFallback = null;

function storage() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
  } catch (e) {
    /* storage unavailable (node, privacy mode) */
  }
  return null;
}

/** A fresh save object with every field at its starting value. */
export function defaultSave() {
  return {
    unlocked: 1,
    stars: {},
    best: {},
    album: [],
    achievements: [],
    totalScore: 0,
    clears: 0,
    finds: 0,
    bestCombo: 0,
    dailyDone: '',
    dailyBest: 0,
    freeClears: 0,
    settings: { muted: false, zoom: false }, // zoom lens is opt-in (Z / HUD toggle)
  };
}

function normalise(raw) {
  const base = defaultSave();
  if (!raw || typeof raw !== 'object') return base;
  const merged = { ...base, ...raw };
  merged.stars = raw.stars && typeof raw.stars === 'object' ? raw.stars : {};
  merged.best = raw.best && typeof raw.best === 'object' ? raw.best : {};
  merged.album = Array.isArray(raw.album) ? raw.album : [];
  merged.achievements = Array.isArray(raw.achievements) ? raw.achievements : [];
  merged.settings = { ...base.settings, ...(raw.settings || {}) };
  if (!(merged.unlocked >= 1)) merged.unlocked = 1;
  return merged;
}

/** Load the save, falling back to defaults on any problem. */
export function loadSave() {
  const store = storage();
  if (!store) return normalise(memoryFallback);
  try {
    const text = store.getItem(SAVE_KEY);
    if (!text) return defaultSave();
    return normalise(JSON.parse(text));
  } catch (e) {
    return defaultSave();
  }
}

/** Persist the save; never throws. Returns the normalised save. */
export function storeSave(s) {
  const clean = normalise(s);
  memoryFallback = clean;
  const store = storage();
  if (store) {
    try {
      store.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch (e) {
      /* keep the in-memory copy */
    }
  }
  return clean;
}
