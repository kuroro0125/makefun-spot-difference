// selftest.js — pure-logic verification of data shapes and scene fairness.

import { THEMES, THEME_BY_ID } from '../data/themes.js';
import { STAGES } from '../data/stages.js';
import { KINDS, KIND_BY_ID } from '../data/kinds.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { makeRng, hashSeed } from './rng.js';
import { rgbDist, contrastVs, farColor } from './color.js';
import { generateScene, sceneStats } from './scene.js';
import { findPoints, clearBonus, starsFor, rankFor } from './scoring.js';
import { defaultSave, loadSave, storeSave, SAVE_KEY } from './save.js';
import { dailySeed, dailyThemeId, dailyParams } from './daily.js';

const ALLOWED_PATTERNS = new Set([
  'plain|checker', 'checker|plain', 'plain|cross', 'cross|plain',
  'stripes|dots', 'dots|stripes', 'stripes|checker', 'checker|stripes',
  'dots|cross', 'cross|dots', 'checker|speckle', 'speckle|checker',
  'cross|speckle', 'speckle|cross', 'stripes|speckle', 'speckle|stripes',
]);

function stageScenes() {
  const scenes = [];
  for (const stage of STAGES) {
    for (let s = 0; s < 6; s++) {
      scenes.push({
        stage,
        scene: generateScene({
          themeId: stage.themeId,
          seed: `selftest-${stage.id}-${s}`,
          diffCount: stage.diffs,
          density: stage.density,
        }),
      });
    }
  }
  return scenes;
}

/** Run every self-test; returns [{name, ok, detail}]. Pure, node-safe. */
export function runSelfTests() {
  const results = [];
  const check = (name, ok, detail) => results.push({ name, ok: !!ok, detail: String(detail) });

  // RNG
  const a = makeRng('twinframe');
  const b = makeRng('twinframe');
  const seqA = Array.from({ length: 8 }, () => a.next());
  const seqB = Array.from({ length: 8 }, () => b.next());
  check('rng determinism', seqA.every((v, i) => v === seqB[i]), seqA[0].toFixed(4));
  const r = makeRng(42);
  let inRange = true;
  for (let i = 0; i < 500; i++) {
    const v = r.int(3, 7);
    if (v < 3 || v > 7) inRange = false;
  }
  check('rng int range + hashSeed stable',
    inRange && hashSeed('x') === hashSeed('x') && hashSeed('x') !== hashSeed('y'), 'int 3..7');

  // Data counts and references
  check('data counts: 16 themes, 14 stages, 36 kinds, 14 achievements',
    THEMES.length === 16 && STAGES.length === 14 && KINDS.length === 36 &&
    ACHIEVEMENTS.length === 14,
    `${THEMES.length}/${STAGES.length}/${KINDS.length}/${ACHIEVEMENTS.length}`);
  check('every theme kind exists in KIND_BY_ID',
    THEMES.every((t) => t.kinds.every((k) => KIND_BY_ID[k])),
    `${THEMES.length} themes`);
  check('every stage themeId exists',
    STAGES.every((s) => THEME_BY_ID[s.themeId]), `${STAGES.length} stages`);
  check('themes have 8+ colours and 12+ kinds',
    THEMES.every((t) => t.colors.length >= 8 && t.kinds.length >= 12), 'all themes');

  // Scene determinism
  const params = { themeId: THEMES[0].id, seed: 'det-1', diffCount: 6, density: 26 };
  const s1 = generateScene(params);
  const s2 = generateScene(params);
  check('scene determinism (same seed, same diffs)',
    JSON.stringify(s1.diffs) === JSON.stringify(s2.diffs) &&
    JSON.stringify(s1.left) === JSON.stringify(s2.left),
    sceneStats(s1).types.join(','));

  // Fairness sweep: every stage x 6 seeds
  const scenes = stageScenes();
  let exact = true;
  let discs = true;
  let inside = true;
  let counts = true;
  let colorOk = true;
  let sizeOk = true;
  let movedOk = true;
  let patternOk = true;
  let mirrorOk = true;
  let countOk = true;
  let missingOk = true;
  let shapeOk = true;
  let noOverlap = true;
  const seenTypes = new Set();
  let colorSeen = 0;
  let sizeSeen = 0;
  let movedSeen = 0;
  let patternSeen = 0;
  let mirrorSeen = 0;
  let countSeen = 0;

  for (const { stage, scene } of scenes) {
    if (scene.diffs.length !== stage.diffs) exact = false;
    const theme = THEME_BY_ID[stage.themeId];
    const leftById = new Map(scene.left.map((o) => [o.id, o]));
    const rightById = new Map(scene.right.map((o) => [o.id, o]));
    const missing = scene.diffs.filter((d) => d.type === 'missing').length;
    const added = scene.diffs.filter((d) => d.type === 'count').length;
    if (scene.right.length !== scene.left.length - missing + added) counts = false;

    for (let i = 0; i < scene.diffs.length; i++) {
      const d = scene.diffs[i];
      seenTypes.add(d.type);
      if (d.x < 25 || d.x > 775 || d.y < 25 || d.y > 575) inside = false;
      for (let j = i + 1; j < scene.diffs.length; j++) {
        const e = scene.diffs[j];
        const dd = Math.hypot(d.x - e.x, d.y - e.y);
        if (dd < d.hitR + e.hitR - 0.001) discs = false;
      }
      const lo = leftById.get(d.objId);
      const ro = rightById.get(d.objId);
      if (d.type === 'color') {
        colorSeen++;
        if (!lo || !ro || rgbDist(lo.color, ro.color) < 90) colorOk = false;
      } else if (d.type === 'size') {
        sizeSeen++;
        if (!lo || !ro) sizeOk = false;
        else {
          const ratio = ro.r / lo.r;
          if (ratio < 1.35 && ratio > 0.7) sizeOk = false;
        }
      } else if (d.type === 'moved') {
        movedSeen++;
        if (!lo || !ro || Math.hypot(ro.x - lo.x, ro.y - lo.y) < 34) movedOk = false;
      } else if (d.type === 'pattern') {
        patternSeen++;
        if (!lo || !ro || !ALLOWED_PATTERNS.has(`${lo.pattern}|${ro.pattern}`)) patternOk = false;
      } else if (d.type === 'mirror') {
        mirrorSeen++;
        if (!lo || !ro || !KIND_BY_ID[lo.kind].asym || lo.flip === ro.flip) mirrorOk = false;
      } else if (d.type === 'count') {
        countSeen++;
        if (lo || !ro) countOk = false;
        else if (contrastVs(ro.color, theme.palette.sky) < 90 ||
                 contrastVs(ro.color, theme.palette.ground) < 90) countOk = false;
      } else if (d.type === 'missing') {
        if (!lo || ro) missingOk = false;
      } else if (d.type === 'shape') {
        if (!lo || !ro || lo.kind === ro.kind) shapeOk = false;
      }
    }

    for (let i = 0; i < scene.left.length; i++) {
      for (let j = i + 1; j < scene.left.length; j++) {
        const p = scene.left[i];
        const q = scene.left[j];
        if (Math.hypot(p.x - q.x, p.y - q.y) < p.r + q.r - 0.001) noOverlap = false;
      }
    }
  }

  check('exact diffCount for every stage x 6 seeds', exact, `${scenes.length} scenes`);
  check('hit discs pairwise non-overlapping', discs, `${scenes.length} scenes`);
  check('diffs inside panel margin', inside, 'x 25..775, y 25..575');
  check('left/right counts match missing+count diffs', counts, `${scenes.length} scenes`);
  check('colour diffs distance >= 90', colorOk && colorSeen > 0, `${colorSeen} colour diffs`);
  check('size ratio >= 1.35 or <= 0.7', sizeOk && sizeSeen > 0, `${sizeSeen} size diffs`);
  check('moved displacement >= 34', movedOk && movedSeen > 0, `${movedSeen} moved diffs`);
  check('pattern transitions in allowed set', patternOk && patternSeen > 0, `${patternSeen} pattern diffs`);
  check('mirror hosts are asymmetric kinds', mirrorOk && mirrorSeen > 0, `${mirrorSeen} mirror diffs`);
  check('count satellite contrast >= 90 vs sky and ground', countOk && countSeen > 0, `${countSeen} count diffs`);
  check('missing diffs exist only on left', missingOk, 'all scenes');
  check('shape diffs change kind', shapeOk, 'all scenes');
  check('left-panel objects never overlap', noOverlap, `${scenes.length} scenes`);
  check('diff type variety across stages', seenTypes.size >= 6, [...seenTypes].join(','));

  // Colour helpers
  const far = farColor(makeRng('c'), ['#ff0000', '#00ff00', '#0000ff', '#ffff00'], '#ff0000', 90);
  check('farColor honours min distance', rgbDist(far, '#ff0000') >= 90, far);

  // Scoring
  check('scoring monotonic in combo',
    findPoints(0, 0.5) < findPoints(1, 0.5) && findPoints(1, 0.5) < findPoints(4, 0.5) &&
    findPoints(2, 0) < findPoints(2, 1),
    `${findPoints(0, 0.5)} < ${findPoints(4, 0.5)}`);
  check('clear bonus rewards speed and care',
    clearBonus(60, 0, 0) > clearBonus(10, 0, 0) &&
    clearBonus(60, 0, 0) > clearBonus(60, 3, 2) && clearBonus(0, 9, 9) >= 0,
    `${clearBonus(60, 0, 0)} vs ${clearBonus(10, 3, 2)}`);
  const starValues = [
    starsFor({ mistakes: 0, timeLeftFrac: 0.9, hintsUsed: 0 }),
    starsFor({ mistakes: 1, timeLeftFrac: 0.3, hintsUsed: 1 }),
    starsFor({ mistakes: 5, timeLeftFrac: 0.01, hintsUsed: 3 }),
  ];
  check('stars within 1..3 and ordered',
    starValues.every((v) => v >= 1 && v <= 3) && starValues[0] === 3 && starValues[2] === 1,
    starValues.join(','));
  check('rankFor picks highest earned rank',
    rankFor(0, [{ minScore: 0, title: 'A' }, { minScore: 100, title: 'B' }]) === 'A' &&
    rankFor(150, [{ minScore: 0, title: 'A' }, { minScore: 100, title: 'B' }]) === 'B',
    'A/B');

  // Save
  const dflt = defaultSave();
  check('save default shape',
    SAVE_KEY === 'twinframe-save-v1' && dflt.unlocked === 1 &&
    Array.isArray(dflt.album) && Array.isArray(dflt.achievements) &&
    dflt.settings.muted === false && dflt.settings.zoom === false,
    SAVE_KEY);
  const stored = storeSave({ ...defaultSave(), totalScore: 777 });
  const loaded = loadSave();
  check('save round-trip (node-safe fallback)',
    stored.totalScore === 777 && loaded.totalScore === 777, `totalScore ${loaded.totalScore}`);

  // Daily
  const day = new Date(2026, 11, 15);
  const dp = dailyParams(day);
  check('daily seed/theme/params',
    dailySeed(day) === 'daily-2026-12-15' && !!THEME_BY_ID[dailyThemeId(day)] &&
    dp.diffCount === 6 && dp.density === 26 && dp.seed === 'daily-2026-12-15',
    `${dp.seed} ${dp.themeId}`);

  return results;
}
