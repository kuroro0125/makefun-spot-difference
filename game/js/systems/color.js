// color.js — hex colour parsing, distance, and far-colour selection.

/** Parse '#rrggbb' (or '#rgb') into {r,g,b} 0..255. Invalid input -> black. */
export function hexToRgb(hex) {
  if (typeof hex !== 'string') return { r: 0, g: 0, b: 0 };
  let s = hex.trim().replace(/^#/, '');
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(s)) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(s.slice(0, 2), 16),
    g: parseInt(s.slice(2, 4), 16),
    b: parseInt(s.slice(4, 6), 16),
  };
}

/** Euclidean distance between two hex colours in RGB space (0..~441). */
export function rgbDist(a, b) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const dr = ca.r - cb.r;
  const dg = ca.g - cb.g;
  const db = ca.b - cb.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/** Contrast of a colour against a background hex (same RGB distance). */
export function contrastVs(hex, bgHex) {
  return rgbDist(hex, bgHex);
}

/**
 * Pick a colour from `colors` at least `minDist` from `fromHex` when one
 * exists (random among those that qualify); otherwise the farthest colour.
 */
export function farColor(rng, colors, fromHex, minDist) {
  const pool = (colors || []).filter((c) => typeof c === 'string');
  if (pool.length === 0) return fromHex;
  const scored = pool.map((c) => ({ c, d: rgbDist(c, fromHex) }));
  const far = scored.filter((s) => s.d >= minDist);
  if (far.length > 0) {
    return far[Math.floor(rng.next() * far.length)].c;
  }
  scored.sort((a, b) => b.d - a.d);
  return scored[0].c;
}

/** Convert HSL (h 0..360, s/l 0..1) to a '#rrggbb' string. */
export function hslToHex(h, s, l) {
  const hh = ((h % 360) + 360) % 360 / 360;
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const to255 = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255);
  const parts = [channel(hh + 1 / 3), channel(hh), channel(hh - 1 / 3)]
    .map((v) => to255(v).toString(16).padStart(2, '0'));
  return '#' + parts.join('');
}

/** A pool of vivid synthetic colours, used only when a palette is too close. */
export function vividPool() {
  const out = [];
  for (let h = 0; h < 360; h += 15) {
    out.push(hslToHex(h, 0.85, 0.5));
    out.push(hslToHex(h, 0.9, 0.32));
    out.push(hslToHex(h, 0.85, 0.68));
  }
  out.push('#111111', '#f8f8f8');
  return out;
}

/** Rough human colour name for diff labels. */
export function colorName(hex) {
  const { r, g, b } = hexToRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max < 45) return 'black';
  if (min > 215) return 'white';
  if (max - min < 28) return max > 150 ? 'silver' : 'grey';
  let h;
  if (max === r) h = ((g - b) / (max - min)) % 6;
  else if (max === g) h = (b - r) / (max - min) + 2;
  else h = (r - g) / (max - min) + 4;
  h *= 60;
  if (h < 0) h += 360;
  if (h < 15 || h >= 345) return 'red';
  if (h < 45) return 'orange';
  if (h < 70) return 'yellow';
  if (h < 160) return 'green';
  if (h < 195) return 'teal';
  if (h < 255) return 'blue';
  if (h < 290) return 'purple';
  return 'pink';
}
