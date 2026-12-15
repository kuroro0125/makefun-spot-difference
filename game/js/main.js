// Twinframe Atelier orchestration: screens, play loop, scoring, saves, achievements, ?shot= scenes.
import { THEMES, THEME_BY_ID } from './data/themes.js';
import { STAGES, STAGE_BY_ID } from './data/stages.js';
import { ACHIEVEMENTS } from './data/achievements.js';
import { CLEAR_LINES, FAIL_LINES, FIND_LINES, HINT_LINES } from './data/lines.js';
import { generateScene } from './systems/scene.js';
import { findPoints, clearBonus, starsFor } from './systems/scoring.js';
import { loadSave, storeSave, defaultSave } from './systems/save.js';
import { dailyParams, dailySeed } from './systems/daily.js';
import { runSelfTests } from './systems/selftest.js';
import { drawPanel } from './ui/panel.js';
import { renderHud } from './ui/hud.js';
import { brandHtml, titleMenu, stageMap, albumScreen, helpScreen, resultScreen, pauseScreen } from './ui/screens.js';
import { drawTitleScene } from './ui/title.js';
import { Bursts, FloatTexts } from './ui/effects.js';
import { audio } from './ui/audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seedParam = params.get('seed');
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

let save = loadSave();
if (!save.settings) save.settings = { muted: false, zoom: false };
audio.setMuted(!!save.settings.muted);

let screenToken = 0;
let G = null; // active play session
const toastsEl = document.createElement('div');
toastsEl.className = 'toasts';
document.body.appendChild(toastsEl);

function toast(text, gold = false) {
  const t = document.createElement('div');
  t.className = 'toast' + (gold ? ' gold' : '');
  t.textContent = text;
  toastsEl.appendChild(t);
  setTimeout(() => t.remove(), 2800);
  while (toastsEl.children.length > 3) toastsEl.firstChild.remove();
}
function persist() { if (!shot) storeSave(save); }
function shotReady() {
  if (shot) requestAnimationFrame(() => requestAnimationFrame(() => { document.title = 'shot-ready'; }));
}
const menuCb = {
  onPlay: () => { audio.unlock(); audio.click();
    const s = STAGES.find((x) => x.n === Math.min(save.unlocked || 1, STAGES.length)) || STAGES[0];
    startStage(s); },
  onStages: () => { audio.click(); showStages(); },
  onDaily: () => { audio.unlock(); audio.click(); startDaily(); },
  onFree: () => { audio.unlock(); audio.click(); startFree(); },
  onAlbum: () => { audio.click(); showAlbum(); },
  onHelp: () => { audio.click(); showHelp(); },
  onStage: (id) => { audio.unlock(); audio.click(); const s = STAGE_BY_ID[id]; if (s) startStage(s); },
  onMap: () => { audio.click(); showTitle(); },
};

/* ---------------- menu screens ---------------- */
function showTitle() {
  const token = ++screenToken; G = null;
  audio.bgmStop(); // BGM belongs to play only — quitting always silences it
  app.innerHTML = `${brandHtml()}
    <div class="title-layout">
      <div class="title-canvas-wrap"><canvas id="titleCanvas" width="960" height="560"></canvas></div>
      <div class="title-side" id="titleSide"></div>
    </div>
    <p class="foot-note">A spot-the-difference gallery · click either painting to mark a difference</p>`;
  document.getElementById('titleSide').appendChild(titleMenu(save, menuCb));
  const ctx = document.getElementById('titleCanvas').getContext('2d');
  const loop = (t) => {
    if (token !== screenToken) return;
    drawTitleScene(ctx, 960, 560, t, shot === 'title' ? 2600 : 0);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  shotReady();
}
function showStages() {
  ++screenToken; G = null;
  audio.bgmStop();
  app.innerHTML = brandHtml();
  app.appendChild(stageMap(save, menuCb));
  shotReady();
}
function showAlbum() {
  ++screenToken; G = null;
  audio.bgmStop();
  app.innerHTML = brandHtml();
  app.appendChild(albumScreen(save, menuCb));
  shotReady();
}
function showHelp() {
  ++screenToken; G = null;
  audio.bgmStop();
  app.innerHTML = brandHtml();
  app.appendChild(helpScreen(menuCb));
  shotReady();
}

/* ---------------- play ---------------- */
function startStage(stage) {
  startPlay({ mode: 'stage', stage, themeId: stage.themeId,
    seed: seedParam || `${stage.id}-${Date.now().toString(36)}`,
    diffCount: stage.diffs, density: stage.density, timeSec: stage.timeSec,
    hints: stage.hints, kicker: `Stage ${stage.n} of ${STAGES.length}`,
    title: stage.title, brief: stage.brief });
}
function startDaily() {
  const p = dailyParams();
  const theme = THEME_BY_ID[p.themeId];
  startPlay({ mode: 'daily', themeId: p.themeId, seed: seedParam || p.seed,
    diffCount: p.diffCount, density: p.density, timeSec: p.timeSec, hints: p.hints,
    kicker: 'Daily Twin', title: theme ? theme.name : 'Daily Twin',
    brief: 'One fresh pair of twins every day — same for every restorer.' });
}
function startFree() {
  const theme = pick(THEMES);
  startPlay({ mode: 'free', themeId: theme.id,
    seed: seedParam || `free-${Date.now().toString(36)}`,
    diffCount: 5, density: 24, timeSec: 120, hints: 3,
    kicker: 'Free Easel', title: theme.name,
    brief: 'Practice at your own easel — a new painting every time.' });
}

function startPlay(cfg) {
  const token = ++screenToken;
  const theme = THEME_BY_ID[cfg.themeId] || THEMES[0];
  const scene = generateScene({ themeId: theme.id, seed: cfg.seed,
    diffCount: cfg.diffCount, density: cfg.density });
  const found = new Set();
  const missed = new Set();
  const mkState = () => ({ found, missed, pulses: [], hintDiffId: null, hintUntil: 0, wrongMarks: [], hover: null });
  G = { cfg, theme, scene, found, missed, paused: false, pausedAt: 0, pauseEl: null,
    timerFlashUntil: 0, states: { left: mkState(), right: mkState() },
    bursts: { left: new Bursts(), right: new Bursts() },
    floats: { left: new FloatTexts(), right: new FloatTexts() },
    score: 0, findScore: 0, combo: 0, bestCombo: 0, comboUntil: 0,
    lives: 5, maxLives: 5, mistakes: 0, hints: cfg.hints, hintsUsed: 0,
    timeLeft: cfg.timeSec, timeTotal: cfg.timeSec, over: false,
    zoom: !!save.settings.zoom, lastTickSec: -1, hudSig: '' };

  app.innerHTML = `${brandHtml()}
    <div class="hud" id="hud"></div>
    <p class="brief-line">${cfg.brief ? `<b>${cfg.title}.</b> ${cfg.brief}` : ''}</p>
    <div class="play-wrap" id="playWrap">
      <div class="twin-row" id="twinRow">
        ${['left', 'right'].map((side) => `
        <div class="frame"><div class="frame-inner"><div class="zoom-box" data-side="${side}">
          <canvas width="800" height="600" data-side="${side}"></canvas>
        </div></div>
        <div class="nameplate">${side === 'left' ? '✦ The Original' : '✦ The Twin'} — ${theme.name}</div></div>`).join('')}
      </div>
      <div class="vs-badge">VS</div>
    </div>
    <p class="foot-note">Click a difference on either painting · wrong taps cost ♥ and 5s · H hint · Z zoom · M mute · Esc pause</p>`;

  const hudEl = document.getElementById('hud');
  const canvases = {};
  app.querySelectorAll('canvas[data-side]').forEach((cv) => {
    const side = cv.dataset.side;
    canvases[side] = cv;
    cv.addEventListener('pointerdown', (e) => onTap(side, cv, e));
    cv.addEventListener('pointermove', (e) => onHover(side, cv, e));
    cv.addEventListener('pointerleave', () => {
      G.states[side].hover = null;
      cv.closest('.zoom-box').classList.remove('zoomed');
    });
  });
  G.canvases = canvases;
  G.hudEl = hudEl;
  updateHud(true);
  audio.bgmStart();

  let last = performance.now();
  const loop = (t) => {
    if (token !== screenToken || !G) return;
    const dt = Math.min(0.1, (t - last) / 1000); last = t;
    if (!G.over && !G.paused && !shot && !document.hidden) {
      G.timeLeft -= dt;
      if (G.combo > 0 && performance.now() > G.comboUntil) G.combo = 0;
      const sec = Math.ceil(G.timeLeft);
      if (sec <= 5 && sec > 0 && sec !== G.lastTickSec) { G.lastTickSec = sec; audio.tick(); }
      if (G.timeLeft <= 0) { G.timeLeft = 0; finish(false, 'time'); }
      updateHud();
    }
    for (const side of ['left', 'right']) {
      const ctx = canvases[side].getContext('2d');
      drawPanel(ctx, G.scene, G.theme, side, G.states[side], t);
      G.bursts[side].draw(ctx);
      G.floats[side].draw(ctx);
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  shotReady();
}

function comboFrac() {
  if (!G || G.combo <= 0) return 0;
  const now = G.paused ? G.pausedAt : performance.now();
  return Math.max(0, Math.min(1, (G.comboUntil - now) / 4000));
}
function updateHud(force = false) {
  if (!G || !G.hudEl) return;
  const flash = performance.now() < G.timerFlashUntil;
  const sig = [G.found.size, G.score, G.combo, G.lives, G.hints,
    Math.round(G.timeLeft * 4), G.zoom, audio.isMuted(),
    Math.round(comboFrac() * 20), flash].join('|');
  if (!force && sig === G.hudSig) return;
  G.hudSig = sig;
  renderHud(G.hudEl, {
    kicker: G.cfg.kicker, title: G.cfg.title, themeName: `${G.theme.name} — ${G.theme.sub}`,
    found: G.found.size, total: G.scene.diffs.length,
    timeLeft: G.timeLeft, timeTotal: G.timeTotal,
    lives: G.lives, maxLives: G.maxLives, score: G.score, combo: G.combo,
    comboFrac: comboFrac(), timerFlash: flash,
    hints: G.hints, zoom: G.zoom, muted: audio.isMuted(),
  }, { hint: useHint, zoom: toggleZoom, mute: toggleMute, menu: () => { audio.click(); openPause(); } });
}

function toScene(cv, e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * 800, y: (e.clientY - r.top) / r.height * 600,
    px: (e.clientX - r.left) / r.width * 100, py: (e.clientY - r.top) / r.height * 100 };
}
function onHover(side, cv, e) {
  if (!G || G.over || G.paused) return;
  const p = toScene(cv, e);
  G.states[side].hover = { x: p.x, y: p.y };
  const box = cv.closest('.zoom-box');
  if (G.zoom) { cv.style.transformOrigin = `${p.px}% ${p.py}%`; box.classList.add('zoomed'); }
  else box.classList.remove('zoomed');
}
function onTap(side, cv, e) {
  if (!G || G.over || G.paused) return;
  audio.unlock();
  const p = toScene(cv, e);
  // Re-tapping an already-found difference is never a mistake: just pulse its ring.
  const already = G.scene.diffs.find((x) => G.found.has(x.id) &&
    Math.hypot(x.x - p.x, x.y - p.y) <= x.hitR);
  if (already) {
    const now = performance.now();
    for (const s of ['left', 'right'])
      G.states[s].pulses.push({ x: already.x, y: already.y, rad: already.hitR,
        born: now, until: now + 650 });
    G.floats[side].add(already.x, Math.max(40, already.y - already.hitR - 6),
      'Already found', '#0d7a6e', 25);
    audio.click();
    return;
  }
  const d = G.scene.diffs.find((x) => !G.found.has(x.id) &&
    Math.hypot(x.x - p.x, x.y - p.y) <= x.hitR);
  if (d) {
    G.found.add(d.id);
    const pts = findPoints(G.combo, Math.max(0, G.timeLeft / G.timeTotal));
    G.score += pts;
    G.findScore += pts;
    G.combo += 1;
    G.bestCombo = Math.max(G.bestCombo, G.combo);
    G.comboUntil = performance.now() + 4000;
    for (const s of ['left', 'right']) {
      G.bursts[s].add(d.x, d.y, s === side ? '#f2cf7e' : '#7ed9c3');
      G.floats[s].add(d.x, Math.max(46, d.y - d.hitR), `+${pts}`);
    }
    audio.find(G.combo - 1);
    if (G.found.size % 2 === 0 && G.found.size < G.scene.diffs.length) toast(pick(FIND_LINES));
    updateHud(true);
    if (G.found.size >= G.scene.diffs.length) setTimeout(() => finish(true), 700);
  } else {
    G.mistakes += 1;
    G.lives -= 1;
    G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.combo = 0;
    G.timerFlashUntil = performance.now() + 950;
    G.floats[side].add(p.x, Math.max(40, p.y - 34), '−5s', '#c22e2a', 32);
    G.states[side].wrongMarks.push({ x: p.x, y: p.y, until: performance.now() + 900 });
    const row = document.getElementById('twinRow');
    if (row) { row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); }
    audio.wrong();
    toast(G.lives > 0 ? `Not a difference — ♥ ${G.lives} left, −5s` : 'No hearts left!');
    updateHud(true);
    if (G.lives <= 0) setTimeout(() => finish(false, 'lives'), 500);
    else if (G.timeLeft <= 0) finish(false, 'time');
  }
}
function useHint() {
  if (!G || G.over || G.paused || G.hints <= 0) return;
  const left = G.scene.diffs.filter((d) => !G.found.has(d.id));
  if (!left.length) return;
  const d = pick(left);
  G.hints -= 1; G.hintsUsed += 1;
  G.score = Math.max(0, G.score - 30);
  for (const s of ['left', 'right']) {
    G.states[s].hintDiffId = d.id;
    G.states[s].hintUntil = performance.now() + 1600;
  }
  audio.hint();
  toast(`${pick(HINT_LINES)} (−30)`);
  updateHud(true);
}
function toggleZoom() {
  if (!G) return;
  G.zoom = !G.zoom;
  save.settings.zoom = G.zoom; persist();
  if (!G.zoom) app.querySelectorAll('.zoom-box').forEach((b) => b.classList.remove('zoomed'));
  audio.click(); updateHud(true);
}
function toggleMute() {
  const m = !audio.isMuted();
  audio.setMuted(m);
  save.settings.muted = m; persist();
  updateHud(true);
}

function restartCurrent(cfg) {
  if (cfg.mode === 'stage') startStage(cfg.stage);
  else if (cfg.mode === 'daily') startDaily();
  else startFree();
}
function openPause() {
  if (!G || G.over || G.paused) return;
  G.paused = true;
  G.pausedAt = performance.now();
  audio.bgmStop();
  G.pauseEl = pauseScreen({
    onResume: () => { audio.click(); closePause(); },
    onRestart: () => { audio.click(); const cfg = G.cfg; audio.bgmStop(); restartCurrent(cfg); },
    onQuit: () => { audio.click(); audio.bgmStop(); showTitle(); },
  });
  app.appendChild(G.pauseEl);
}
function closePause() {
  if (!G || !G.paused) return;
  const shift = performance.now() - G.pausedAt;
  // Freeze every play clock across the pause, not just the bell timer.
  G.comboUntil += shift;
  G.timerFlashUntil += shift;
  for (const s of ['left', 'right']) {
    if (G.states[s].hintUntil) G.states[s].hintUntil += shift;
    for (const m of G.states[s].wrongMarks) m.until += shift;
    for (const p of G.states[s].pulses) { p.born += shift; p.until += shift; }
  }
  G.paused = false;
  if (G.pauseEl) { G.pauseEl.remove(); G.pauseEl = null; }
  audio.bgmStart();
  updateHud(true);
}

function checkAchievements(cleared) {
  const got = new Set(save.achievements || []);
  const stagesCleared = Object.keys(save.stars || {}).length;
  const anyThreeStars = Object.values(save.stars || {}).some((v) => v >= 3);
  const tests = [ // ordered: first matching rule decides
    [/first/, () => save.clears >= 1],
    [/steady|perfect|flawless|gentle/, () => cleared && G.mistakes === 0],
    [/unaided|no.?hint/, () => cleared && G.hintsUsed === 0],
    [/lightning/, () => (save.bestCombo || 0) >= 8],
    [/combo|quick/, () => (save.bestCombo || 0) >= 5],
    [/bell|speed|swift/, () => cleared && G.timeLeft / G.timeTotal > 0.5],
    [/whole|all.?stages/, () => stagesCleared >= STAGES.length],
    [/half.*gallery|seven/, () => stagesCleared >= 7],
    [/complete.*album/, () => (save.album || []).length >= THEMES.length],
    [/half.*album|collect/, () => (save.album || []).length >= 8],
    [/gilded|frame/, () => anyThreeStars],
    [/daily/, () => cleared && G.cfg.mode === 'daily'],
    [/free|easel/, () => (save.freeClears || 0) >= 5], // matches 'Clear 5 Free Easel paintings.'
    [/hundred|lies|find|eye/, () => (save.finds || 0) >= 100],
    [/score|rich|points/, () => (save.totalScore || 0) >= 5000],
  ];
  for (const a of ACHIEVEMENTS) {
    if (got.has(a.id)) continue;
    const key = `${a.id} ${a.name}`.toLowerCase();
    const rule = tests.find(([re]) => re.test(key));
    const hit = rule && rule[1]();
    if (hit) { got.add(a.id); toast(`✦ Achievement: ${a.name}`, true); }
  }
  save.achievements = [...got];
}

function finish(cleared, reason = '') {
  if (!G || G.over) return;
  G.over = true;
  G.paused = false;
  if (G.pauseEl) { G.pauseEl.remove(); G.pauseEl = null; }
  if (!cleared) // reveal: every unfound difference gets a coral ring on both panels
    for (const d of G.scene.diffs) if (!G.found.has(d.id)) G.missed.add(d.id);
  const timeLeftFrac = Math.max(0, G.timeLeft / G.timeTotal);
  let bonus = 0, stars = 0;
  if (cleared) {
    bonus = clearBonus(Math.max(0, Math.round(G.timeLeft)), G.mistakes, G.hintsUsed);
    G.score += bonus;
    stars = starsFor({ mistakes: G.mistakes, timeLeftFrac, hintsUsed: G.hintsUsed });
    audio.clear();
  } else audio.fail();
  audio.bgmStop();
  updateHud(true);

  if (!shot) {
    save.totalScore = (save.totalScore || 0) + G.score;
    save.finds = (save.finds || 0) + G.found.size;
    save.bestCombo = Math.max(save.bestCombo || 0, G.bestCombo);
    if (cleared) {
      save.clears = (save.clears || 0) + 1;
      if (!save.album.includes(G.theme.id)) save.album.push(G.theme.id);
      if (G.cfg.mode === 'stage') {
        const s = G.cfg.stage;
        save.stars[s.id] = Math.max(save.stars[s.id] || 0, stars);
        save.best[s.id] = Math.max(save.best[s.id] || 0, G.score);
        save.unlocked = Math.max(save.unlocked || 1, Math.min(STAGES.length, s.n + 1));
      } else if (G.cfg.mode === 'daily') {
        save.dailyDone = dailySeed();
        save.dailyBest = Math.max(save.dailyBest || 0, G.score);
      } else if (G.cfg.mode === 'free') save.freeClears = (save.freeClears || 0) + 1;
    }
    checkAchievements(cleared);
    persist();
  }

  const stage = G.cfg.stage;
  const next = stage ? STAGES.find((s) => s.n === stage.n + 1) : null;
  const result = {
    cleared, reason, stars, score: G.score, findScore: G.findScore, bonus,
    mistakes: G.mistakes, bestCombo: G.bestCombo,
    foundCount: G.found.size, total: G.scene.diffs.length,
    foundLabels: G.scene.diffs.filter((d) => G.found.has(d.id)).map((d) => d.label),
    missedLabels: G.scene.diffs.filter((d) => G.missed.has(d.id)).map((d) => d.label),
    line: cleared ? pick(CLEAR_LINES)
      : (reason === 'lives' ? 'Out of hearts — the twins keep their secrets a little longer.'
        : pick(FAIL_LINES)),
    hasNext: !!next,
  };
  const cfg = G.cfg;
  app.appendChild(resultScreen(result, {
    onNext: () => { audio.click(); if (next) startStage(next); },
    onRetry: () => { audio.click(); restartCurrent(cfg); },
    onStages: () => { audio.click(); showStages(); },
    onMap: () => { audio.click(); showTitle(); },
  }));
}

document.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'z') toggleZoom();
  else if (k === 'm') { if (G) toggleMute(); else { audio.setMuted(!audio.isMuted()); save.settings.muted = audio.isMuted(); persist(); } }
  else if (k === 'escape' && G && !G.over) { if (G.paused) closePause(); else openPause(); }
});

/* ---------------- ?shot= scenes + ?selftest=1 ---------------- */
function prefillSave() {
  const s = defaultSave();
  s.unlocked = 9; s.clears = 8; s.finds = 64; s.bestCombo = 6;
  s.totalScore = 12480; s.dailyBest = 980; s.freeClears = 3;
  s.album = THEMES.slice(0, 8).map((t) => t.id);
  s.achievements = ACHIEVEMENTS.slice(0, 8).map((a) => a.id);
  STAGES.slice(0, 8).forEach((st, i) => {
    s.stars[st.id] = [3, 3, 2, 3, 2, 3, 2, 1][i];
    s.best[st.id] = 1450 - i * 90;
  });
  return s;
}
function bootShot() {
  save = prefillSave();
  if (shot === 'title') showTitle();
  else if (shot === 'stages') showStages();
  else if (shot === 'album') showAlbum();
  else if (shot === 'clear') {
    const stage = STAGES[4];
    startPlay({ mode: 'stage', stage, themeId: stage.themeId, seed: 'shot-clear',
      diffCount: stage.diffs, density: stage.density, timeSec: stage.timeSec,
      hints: stage.hints, kicker: `Stage ${stage.n} of ${STAGES.length}`,
      title: stage.title, brief: stage.brief });
    G.scene.diffs.forEach((d) => G.found.add(d.id));
    G.findScore = 1080; G.score = 1080; G.combo = 5; G.bestCombo = 5;
    G.timeLeft = G.timeTotal * 0.58; G.lives = 5;
    finish(true);
    shotReady();
  } else { // play (default cover shot)
    const stage = STAGES[5];
    startPlay({ mode: 'stage', stage, themeId: stage.themeId, seed: seedParam || 'shot-play',
      diffCount: 6, density: Math.max(stage.density, 24), timeSec: stage.timeSec,
      hints: 2, kicker: `Stage ${stage.n} of ${STAGES.length}`,
      title: stage.title, brief: stage.brief });
    G.scene.diffs.slice(0, 3).forEach((d) => G.found.add(d.id));
    G.score = 1250; G.findScore = 1250; G.combo = 3; G.bestCombo = 3;
    G.comboUntil = performance.now() + 2600; // combo decay bar part-drained in the shot
    G.timeLeft = G.timeTotal * 0.62; G.lives = 4;
    updateHud(true);
    shotReady();
  }
}
function bootSelfTest() {
  ++screenToken;
  const results = runSelfTests();
  const passed = results.filter((r) => r.ok).length;
  app.innerHTML = `${brandHtml()}<div class="card selftest">
    <b>Self-tests: ${passed}/${results.length} passed</b>\n${results.map((r) =>
      `<span class="${r.ok ? 'ok' : 'bad'}">${r.ok ? 'PASS' : 'FAIL'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}</span>`).join('\n')}
  </div>`;
  document.title = 'selftest-done';
}

if (params.get('selftest')) bootSelfTest();
else if (shot) bootShot();
else showTitle();
