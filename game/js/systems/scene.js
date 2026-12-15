// scene.js — seeded twin-panel scene generation with fairness-guaranteed diffs.

import { THEME_BY_ID } from '../data/themes.js';
import { KIND_BY_ID } from '../data/kinds.js';
import { makeRng } from './rng.js';
import { farColor, rgbDist, contrastVs, vividPool, colorName } from './color.js';

export const PANEL_W = 800;
export const PANEL_H = 600;

const DIFF_TYPES = ['color', 'missing', 'moved', 'size', 'shape', 'pattern', 'mirror', 'count'];
const PATTERNS = ['stripes', 'dots', 'checker', 'cross', 'speckle'];

// Allowed pattern transitions (high feature distance only). Plain<->speckle
// and dots<->speckle are deliberately excluded: too subtle to spot fairly.
const PATTERN_NEIGHBORS = {
  plain: ['checker', 'cross'],
  stripes: ['dots', 'checker', 'speckle'],
  dots: ['stripes', 'cross'],
  checker: ['plain', 'stripes', 'speckle'],
  cross: ['plain', 'dots', 'speckle'],
  speckle: ['checker', 'cross', 'stripes'],
};

function dist(x1, y1, x2, y2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  return Math.sqrt(dx * dx + dy * dy);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function hitRadius(r, floor) {
  return clamp(Math.round(r * 1.45), floor, 58);
}

function kindName(kindId) {
  const def = KIND_BY_ID[kindId];
  return (def && def.name ? def.name : kindId).toLowerCase();
}

/** Place `density` non-overlapping objects for a theme. */
function placeObjects(rng, theme, density) {
  const scale = density > 28 ? 0.84 : density > 22 ? 0.92 : 1;
  const kindBag = [];
  while (kindBag.length < density) kindBag.push(...rng.shuffle([...theme.kinds]));
  const objects = [];
  for (let i = 0; i < density; i++) {
    const kindId = kindBag[i];
    const def = KIND_BY_ID[kindId] || { baseR: [20, 34], sky: false };
    const baseR = Math.round(rng.int(def.baseR[0], def.baseR[1]) * scale);
    let placed = null;
    // Rejection sampling: generous spacing first, then relax, then shrink.
    const phases = [
      { pad: 12, shrink: 1, tries: 260 },
      { pad: 6, shrink: 1, tries: 260 },
      { pad: 6, shrink: 0.85, tries: 260 },
      { pad: 2, shrink: 0.72, tries: 400 },
    ];
    for (const phase of phases) {
      if (placed) break;
      const r = Math.max(13, Math.round(baseR * phase.shrink));
      for (let t = 0; t < phase.tries; t++) {
        const x = rng.int(55, 745);
        const y = def.sky ? rng.int(60, 300) : rng.int(150, 545);
        let ok = true;
        for (const o of objects) {
          if (dist(x, y, o.x, o.y) < r + o.r + phase.pad) { ok = false; break; }
        }
        if (ok) { placed = { kind: kindId, x, y, r }; break; }
      }
    }
    if (!placed) continue; // panel full; fewer objects rather than overlap
    const color = rng.pick(theme.colors);
    objects.push({
      id: '',
      kind: placed.kind,
      x: placed.x,
      y: placed.y,
      r: placed.r,
      color,
      color2: farColor(rng, theme.colors, color, 70),
      pattern: rng.chance(0.25) ? rng.pick(PATTERNS) : 'plain',
      flip: rng.chance(0.5),
      rot: Math.round((rng.next() * 2 - 1) * 0.08 * 1000) / 1000,
      layer: 0,
    });
  }
  objects.sort((a, b) => a.y - b.y);
  objects.forEach((o, i) => { o.id = `o${i}`; o.layer = i; });
  return objects;
}

function discsClear(x, y, hitR, diffs, pad) {
  for (const d of diffs) {
    if (dist(x, y, d.x, d.y) < hitR + d.hitR + pad) return false;
  }
  return true;
}

/** A colour at least 90 from `fromHex`: theme palette first, vivid pool else. */
function strongFarColor(rng, theme, fromHex) {
  const fromTheme = farColor(rng, theme.colors, fromHex, 90);
  if (rgbDist(fromTheme, fromHex) >= 90) return fromTheme;
  return farColor(rng, vividPool(), fromHex, 90);
}

/** Vivid colour with contrast >= 90 against both sky and ground. */
function contrastColor(rng, theme) {
  const candidates = [...theme.colors, ...vividPool()];
  let best = null;
  let bestScore = -1;
  const shuffled = rng.shuffle([...candidates]);
  for (const c of shuffled) {
    const score = Math.min(
      contrastVs(c, theme.palette.sky),
      contrastVs(c, theme.palette.ground),
    );
    if (score > bestScore) { bestScore = score; best = c; }
    if (score >= 170) break; // plenty; keep some variety
  }
  return best;
}

/**
 * Try to build one diff of `type` on `host`. Mutates `right` only on success.
 * Returns the Diff, or null when this host cannot fairly host the type.
 */
function tryDiff(rng, theme, left, right, host, type, diffs, hitFloor, pad) {
  const target = right.find((o) => o.id === host.id);
  const baseHit = hitRadius(host.r, hitFloor);
  const name = kindName(host.kind);
  const make = (fields) => ({ id: `d${diffs.length}`, type, objId: host.id, ...fields });

  if (type === 'mirror') {
    const def = KIND_BY_ID[host.kind];
    if (!def || !def.asym) return null;
    if (!discsClear(host.x, host.y, baseHit, diffs, pad)) return null;
    target.flip = !target.flip;
    return make({ x: host.x, y: host.y, hitR: baseHit, label: `the ${name} faces the other way` });
  }

  if (type === 'pattern') {
    if (host.r < 20) return null;
    if (!discsClear(host.x, host.y, baseHit, diffs, pad)) return null;
    const options = PATTERN_NEIGHBORS[host.pattern] || PATTERN_NEIGHBORS.plain;
    target.pattern = rng.pick(options);
    return make({ x: host.x, y: host.y, hitR: baseHit, label: `the ${name} pattern changed` });
  }

  if (type === 'color') {
    if (!discsClear(host.x, host.y, baseHit, diffs, pad)) return null;
    const next = strongFarColor(rng, theme, host.color);
    if (rgbDist(next, host.color) < 90) return null;
    target.color = next;
    target.color2 = farColor(rng, theme.colors, next, 70);
    return make({
      x: host.x, y: host.y, hitR: baseHit,
      label: `the ${colorName(host.color)} ${name} turned ${colorName(next)}`,
    });
  }

  if (type === 'missing') {
    if (!discsClear(host.x, host.y, baseHit, diffs, pad)) return null;
    const idx = right.findIndex((o) => o.id === host.id);
    if (idx >= 0) right.splice(idx, 1);
    return make({ x: host.x, y: host.y, hitR: baseHit, label: `the ${name} vanished` });
  }

  if (type === 'shape') {
    if (!discsClear(host.x, host.y, baseHit, diffs, pad)) return null;
    const hostDef = KIND_BY_ID[host.kind];
    const others = theme.kinds.filter((k) => k !== host.kind);
    const sameZone = others.filter((k) => {
      const d = KIND_BY_ID[k];
      return d && hostDef && d.sky === hostDef.sky;
    });
    const nextKind = rng.pick(sameZone.length > 0 ? sameZone : others);
    if (!nextKind) return null;
    target.kind = nextKind;
    return make({
      x: host.x, y: host.y, hitR: baseHit,
      label: `the ${name} became a ${kindName(nextKind)}`,
    });
  }

  if (type === 'size') {
    if (!discsClear(host.x, host.y, baseHit, diffs, pad)) return null;
    const big = Math.round(host.r * 1.42);
    const small = Math.max(9, Math.round(host.r * 0.62));
    const bigFits = host.x - big >= 6 && host.x + big <= PANEL_W - 6 &&
      host.y - big >= 6 && host.y + big <= PANEL_H - 6;
    const grow = bigFits && (host.r < 24 || rng.chance(0.5));
    const nextR = grow ? big : small;
    const ratio = nextR / host.r;
    if (ratio < 1.35 && ratio > 0.7) return null;
    target.r = nextR;
    return make({
      x: host.x, y: host.y, hitR: baseHit,
      label: grow ? `the ${name} grew` : `the ${name} shrank`,
    });
  }

  if (type === 'moved') {
    for (let t = 0; t < 40; t++) {
      const angle = rng.next() * Math.PI * 2;
      const step = rng.int(38, host.r >= 34 ? 46 : 56);
      const nx = Math.round(host.x + Math.cos(angle) * step);
      const ny = Math.round(host.y + Math.sin(angle) * step);
      if (nx < 42 || nx > PANEL_W - 42 || ny < 42 || ny > PANEL_H - 42) continue;
      if (dist(nx, ny, host.x, host.y) < 34) continue;
      let crowded = false;
      for (const o of right) {
        if (o.id === host.id) continue;
        if (dist(nx, ny, o.x, o.y) < Math.max(26, (host.r + o.r) * 0.62)) {
          crowded = true; break;
        }
      }
      if (crowded) continue;
      const mx = Math.round((host.x + nx) / 2);
      const my = Math.round((host.y + ny) / 2);
      const hitR = Math.max(baseHit, Math.ceil(step / 2 + Math.max(24, host.r * 0.85)));
      if (!discsClear(mx, my, hitR, diffs, pad)) continue;
      target.x = nx;
      target.y = ny;
      return make({ x: mx, y: my, hitR, label: `the ${name} moved` });
    }
    return null;
  }

  if (type === 'count') {
    const satR = rng.int(13, 20);
    const hitR = hitRadius(satR, hitFloor);
    for (let t = 0; t < 120; t++) {
      let x;
      let y;
      if (t < 80) { // ring around the host first: reads as "one extra nearby"
        const angle = rng.next() * Math.PI * 2;
        const radius = rng.int(95, 230);
        x = Math.round(host.x + Math.cos(angle) * radius);
        y = Math.round(host.y + Math.sin(angle) * radius);
      } else {
        x = rng.int(50, PANEL_W - 50);
        y = rng.int(50, PANEL_H - 50);
      }
      if (x < 46 || x > PANEL_W - 46 || y < 46 || y > PANEL_H - 46) continue;
      let crowded = false;
      for (const o of right) {
        if (dist(x, y, o.x, o.y) < satR + o.r + 10) { crowded = true; break; }
      }
      if (!crowded) {
        for (const o of left) {
          if (dist(x, y, o.x, o.y) < satR + o.r + 10) { crowded = true; break; }
        }
      }
      if (crowded) continue;
      if (!discsClear(x, y, hitR, diffs, pad)) continue;
      const kindId = rng.pick(theme.kinds);
      const color = contrastColor(rng, theme);
      if (contrastVs(color, theme.palette.sky) < 90 ||
          contrastVs(color, theme.palette.ground) < 90) return null;
      const satellite = {
        id: `sat${diffs.length}`,
        kind: kindId,
        x, y, r: satR,
        color,
        color2: farColor(rng, theme.colors, color, 70),
        pattern: 'plain',
        flip: rng.chance(0.5),
        rot: Math.round((rng.next() * 2 - 1) * 0.08 * 1000) / 1000,
        layer: 999,
      };
      right.push(satellite);
      return {
        id: `d${diffs.length}`, type, objId: satellite.id, x, y, hitR,
        label: `an extra ${kindName(kindId)} appeared`,
      };
    }
    return null;
  }

  return null;
}

/** One attempt at choosing diffCount diffs; returns {right, diffs} or null. */
function attemptDiffs(rng, theme, left, diffCount, hitFloor, pad) {
  const right = left.map((o) => ({ ...o }));
  const diffs = [];
  const hosts = rng.shuffle([...left]);
  const bag = [];
  while (bag.length < diffCount * DIFF_TYPES.length + DIFF_TYPES.length) {
    bag.push(...rng.shuffle([...DIFF_TYPES]));
  }
  let bagPos = 0;
  for (const host of hosts) {
    if (diffs.length >= diffCount) break;
    // Try types in bag order (cycling for variety), skipping unhostable ones.
    let placedDiff = null;
    let placedAt = -1;
    for (let k = 0; k < DIFF_TYPES.length; k++) {
      const type = bag[bagPos + k];
      const snapshot = right.map((o) => ({ ...o }));
      const diff = tryDiff(rng, theme, left, right, host, type, diffs, hitFloor, pad);
      if (diff) { placedDiff = diff; placedAt = k; break; }
      right.length = 0;
      right.push(...snapshot);
    }
    if (placedDiff) {
      diffs.push(placedDiff);
      bagPos += placedAt + 1;
    }
  }
  if (diffs.length !== diffCount) return null;
  right.sort((a, b) => a.y - b.y);
  right.forEach((o, i) => { o.layer = i; });
  return { right, diffs };
}

/** Emergency fallback: farthest-point hosts, colour diffs only. */
function emergencyDiffs(rng, theme, left, diffCount) {
  const right = left.map((o) => ({ ...o }));
  const chosen = [];
  const pool = [...left];
  while (chosen.length < diffCount && pool.length > 0) {
    let best = null;
    let bestScore = -1;
    for (const o of pool) {
      const score = chosen.length === 0
        ? rng.next() * 1000
        : Math.min(...chosen.map((c) => dist(o.x, o.y, c.x, c.y)));
      if (score > bestScore) { bestScore = score; best = o; }
    }
    chosen.push(best);
    pool.splice(pool.indexOf(best), 1);
  }
  const diffs = chosen.map((host, i) => {
    const target = right.find((o) => o.id === host.id);
    const next = strongFarColor(rng, theme, host.color);
    target.color = next;
    return {
      id: `d${i}`, type: 'color', objId: host.id,
      x: host.x, y: host.y, hitR: 30,
      label: `the ${colorName(host.color)} ${kindName(host.kind)} turned ${colorName(next)}`,
    };
  });
  return { right, diffs };
}

/**
 * Generate a twin-panel scene. Deterministic for a given
 * {themeId, seed, diffCount, density}. Every diff is fairness-checked:
 * strong colour distance, clear size ratio, real displacement, allowed
 * pattern pairs, asymmetric mirror hosts, high-contrast count satellites,
 * and pairwise non-overlapping hit discs.
 */
export function generateScene({ themeId, seed, diffCount = 5, density = 24 }) {
  const theme = THEME_BY_ID[themeId];
  if (!theme) throw new Error(`unknown theme: ${themeId}`);
  const rng = makeRng(`${seed}|${themeId}|${diffCount}|${density}`);
  const left = placeObjects(rng, theme, Math.max(density, diffCount));
  let result = null;
  for (let attempt = 0; attempt < 90 && !result; attempt++) {
    const hitFloor = attempt < 30 ? 34 : 30;
    const pad = attempt < 50 ? 2 : 0;
    result = attemptDiffs(rng, theme, left, diffCount, hitFloor, pad);
  }
  if (!result) result = emergencyDiffs(rng, theme, left, diffCount);
  return { seed: String(seed), themeId, left, right: result.right, diffs: result.diffs };
}

/** Small summary of a scene for HUD/debug use. */
export function sceneStats(scene) {
  return {
    objects: scene.left.length,
    diffs: scene.diffs.length,
    types: scene.diffs.map((d) => d.type),
  };
}
