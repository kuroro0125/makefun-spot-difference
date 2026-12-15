// Menu screens as DOM: title menu, stage map, collection album + achievements, help, result card.
import { THEMES, THEME_BY_ID } from '../data/themes.js';
import { STAGES, CHAPTERS } from '../data/stages.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { HOW_TO, TITLE_TAGLINE } from '../data/lines.js';
import { ALBUM_NOTES, RANKS } from '../data/album.js';
import { rankFor } from '../systems/scoring.js';
import { dailySeed } from '../systems/daily.js';
import { generateScene } from '../systems/scene.js';
import { drawPanel } from './panel.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g,
  (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const starsHtml = (n) => '★★★'.slice(0, n) + `<span class="off">${'★★★'.slice(n)}</span>`;
function el(html) { const d = document.createElement('div'); d.innerHTML = html; return d; }
function wire(root, cb) {
  root.querySelectorAll('[data-act]').forEach((b) =>
    b.addEventListener('click', () => { const fn = cb[b.dataset.act]; if (fn) fn(b.dataset.id); }));
  return root;
}

export function brandHtml() {
  return `<div class="brand"><h1>TWINFRAME <span class="amp">ATELIER</span></h1>
    <p>${esc(TITLE_TAGLINE)}</p></div>`;
}

export function titleMenu(save, cb) {
  const rank = rankFor(save.totalScore || 0, RANKS);
  const nextStage = STAGES.find((s) => s.n === Math.min(save.unlocked || 1, STAGES.length)) || STAGES[0];
  const dailyDone = save.dailyDone === dailySeed();
  const root = el(`<div class="card">
    <div class="rank-line"><div class="rank"><span class="menu-glyph">✦</span> ${esc(rank)}</div>
      <div class="tot">Total score ${(save.totalScore || 0).toLocaleString()} ·
        ${save.clears || 0} paintings restored · album ${(save.album || []).length}/${THEMES.length}</div></div>
    <div class="menu-col">
      <button class="btn coral" data-act="onPlay"><span class="menu-glyph">▸</span> Continue — Stage ${nextStage.n}: ${esc(nextStage.title)}</button>
      <button class="btn" data-act="onStages"><span class="menu-glyph">▦</span> Gallery Stages (14)</button>
      <button class="btn brass" data-act="onDaily"><span class="menu-glyph">◷</span> Daily Twin ${dailyDone ? '✓ done today' : ''}</button>
      <button class="btn" data-act="onFree"><span class="menu-glyph">❀</span> Free Easel — endless practice</button>
      <button class="btn brass" data-act="onAlbum"><span class="menu-glyph">▤</span> Collection Album &amp; Achievements</button>
      <button class="btn ghost" style="color:var(--ink);border-color:var(--brass)" data-act="onHelp"><span class="menu-glyph">?</span> How to Play</button>
    </div>
    <p class="foot-note" style="color:var(--muted)">16 painted themes · 8 kinds of difference · find them before the bell</p>
  </div>`);
  return wire(root, cb);
}

export function stageMap(save, cb) {
  const chapters = (CHAPTERS && CHAPTERS.length)
    ? CHAPTERS : [{ name: 'The Gallery', stageNs: STAGES.map((s) => s.n) }];
  let html = `<div class="screen-head"><h2>GALLERY STAGES</h2>
    <p>Restore each twin painting to unlock the next room. Stars reward a gentle hand.</p></div>`;
  for (const ch of chapters) {
    html += `<div class="chapter">${esc(ch.name)}</div><div class="stage-grid">`;
    for (const n of ch.stageNs) {
      const s = STAGES.find((x) => x.n === n);
      if (!s) continue;
      const theme = THEME_BY_ID[s.themeId];
      const locked = s.n > (save.unlocked || 1);
      const stars = (save.stars || {})[s.id] || 0;
      const best = (save.best || {})[s.id];
      html += `<button class="stage-card" data-act="onStage" data-id="${esc(s.id)}" ${locked ? 'disabled' : ''}
        style="background:linear-gradient(165deg,${theme ? theme.palette.sky : '#fff3d6'},#fff3d6 72%)">
        <span class="num">${s.n}</span>
        <h3>${locked ? 'Locked — ' : ''}${esc(s.title)}</h3>
        <div class="theme">${theme ? esc(theme.name) : ''} — ${theme ? esc(theme.sub) : ''}</div>
        <div class="meta"><span>${s.diffs} differences</span><span>${s.timeSec}s</span><span>hints ${s.hints}</span></div>
        <div class="stars">${starsHtml(stars)}</div>
        ${best ? `<div class="best">Best ${best.toLocaleString()}</div>` : locked ? '<div class="best">Clear the previous stage</div>' : '<div class="best">Not yet restored</div>'}
      </button>`;
    }
    html += '</div>';
  }
  html += `<div class="row-btns"><button class="btn ghost" data-act="onMap">← Back to Atelier</button></div>`;
  return wire(el(html), cb);
}

export function albumScreen(save, cb) {
  const owned = new Set(save.album || []);
  const starsByTheme = {};
  for (const s of STAGES) {
    const st = (save.stars || {})[s.id] || 0;
    if (st > (starsByTheme[s.themeId] || 0)) starsByTheme[s.themeId] = st;
  }
  let html = `<div class="screen-head album-head"><h2>COLLECTION ALBUM</h2>
    <p>${owned.size} of ${THEMES.length} twin paintings restored and framed — each card shows the painting itself.</p></div>
    <div class="album-grid">`;
  for (const theme of THEMES) {
    const has = owned.has(theme.id);
    const stars = starsByTheme[theme.id] || 0;
    const status = !has ? 'Not yet restored'
      : stars > 0 ? 'Restored' : 'Restored · no stage stars';
    html += `<div class="album-card${has ? '' : ' locked'}">
      <div class="thumb-wrap">
        <canvas class="album-thumb${has ? '' : ' silhouetted'}" width="360" height="270"
          data-thumb="${esc(theme.id)}" aria-label="${has ? esc(theme.name) : 'unrestored painting'} thumbnail"></canvas>
        ${has ? '' : '<span class="thumb-q">?</span>'}
      </div>
      <div class="body"><h3>${has ? esc(theme.name) : '???'}</h3>
        <div class="album-meta">${has && stars > 0 ? `<span class="stars">${starsHtml(stars)}</span>` : ''}
          <span class="album-status${has ? ' done' : ''}">${status}</span></div>
        <p class="note">${has ? esc(ALBUM_NOTES[theme.id] || theme.mood || '') : 'Restore this painting to reveal it.'}</p>
      </div></div>`;
  }
  const got = new Set(save.achievements || []);
  html += `</div><div class="chapter">Achievements — ${got.size}/${ACHIEVEMENTS.length}</div><div class="ach-list">`;
  for (const a of ACHIEVEMENTS) {
    const has = got.has(a.id);
    html += `<div class="ach${has ? '' : ' locked'}"><div class="glyph">${has ? esc(a.glyph) : '?'}</div>
      <div><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></div></div>`;
  }
  html += `</div><div class="row-btns"><button class="btn ghost" data-act="onMap">← Back to Atelier</button></div>`;
  const root = wire(el(html), cb);
  // Real miniature paintings: one seeded scene per theme, drawn with the same
  // panel painter as the game (locked cards are silhouetted via CSS filter).
  root.querySelectorAll('canvas[data-thumb]').forEach((cv) => {
    const theme = THEME_BY_ID[cv.dataset.thumb];
    if (!theme) return;
    const scene = generateScene({ themeId: theme.id, seed: `album-${theme.id}`,
      diffCount: 3, density: 20 });
    const ctx = cv.getContext('2d');
    ctx.save();
    ctx.scale(cv.width / 800, cv.height / 600);
    drawPanel(ctx, scene, theme, 'left',
      { found: new Set(), hintDiffId: null, hintUntil: 0, wrongMarks: [], hover: null }, 0);
    ctx.restore();
  });
  return root;
}

export function helpScreen(cb) {
  const keys = [['Click / tap', 'mark a difference on either panel'], ['H', 'hint'],
    ['Z', 'zoom lens'], ['M', 'mute'], ['Esc', 'pause']];
  const root = el(`<div class="screen-head"><h2>HOW TO PLAY</h2>
      <p>Every painting in the atelier exists as a pair of near-identical twins.</p></div>
    <div class="card help-card"><ul>
      ${HOW_TO.map((line) => `<li>${esc(line)}</li>`).join('')}
    </ul>
    <div class="keys">${keys.map(([k, v]) => `<span><kbd>${esc(k)}</kbd> ${esc(v)}</span>`).join('')}</div>
    <p style="font-style:italic;color:var(--muted)">Differences hide as a changed colour, a missing or extra
      object, something moved, resized, reshaped, re-patterned, or mirrored. A wrong tap costs a heart and
      five seconds — look twice, tap once.</p></div>
    <div class="row-btns"><button class="btn ghost" data-act="onMap">← Back to Atelier</button></div>`);
  return wire(root, cb);
}

export function pauseScreen(cb) {
  const root = el(`<div class="overlay pause-overlay"><div class="card result-card pause-card">
    <h2>PAUSED</h2>
    <p class="line">The gallery bell is holding its breath — the timer is stopped.</p>
    <div class="menu-col">
      <button class="btn coral" data-act="onResume">▸ Resume</button>
      <button class="btn brass" data-act="onRestart">↻ Restart this painting</button>
      <button class="btn" data-act="onQuit">← Quit to Atelier</button>
    </div></div></div>`);
  return wire(root, cb);
}

export function resultScreen(result, cb) {
  const r = result;
  const foundList = (r.foundLabels || []).length
    ? `<ul class="found-list">${r.foundLabels.map((l) => `<li>✓ ${esc(l)}</li>`).join('')}</ul>` : '';
  const missedList = (!r.cleared && (r.missedLabels || []).length)
    ? `<p class="missed-head">Missed — ringed in coral on both paintings:</p>
       <ul class="found-list missed-list">${r.missedLabels.map((l) => `<li>missed: ${esc(l)}</li>`).join('')}</ul>` : '';
  const title = r.cleared ? '✦ RESTORED!'
    : r.reason === 'lives' ? 'OUT OF HEARTS' : 'TIME UP — THE BELL RANG';
  const root = el(`<div class="overlay${r.cleared ? '' : ' fail-overlay'}"><div class="card result-card">
    <h2>${title}</h2>
    <p class="line">${esc(r.line || '')}</p>
    ${r.cleared ? `<div class="result-stars">${starsHtml(r.stars || 1)}</div>` : ''}
    <div class="breakdown">
      <div><span>Differences found</span><b>${r.foundCount}/${r.total}</b></div>
      <div><span>Finding score</span><b>${(r.findScore || 0).toLocaleString()}</b></div>
      ${r.cleared ? `<div><span>Restoration bonus</span><b>+${(r.bonus || 0).toLocaleString()}</b></div>` : ''}
      <div><span>Mistakes</span><b>${r.mistakes || 0}</b></div>
      <div><span>Best combo</span><b>×${Math.max(1, r.bestCombo || 0)}</b></div>
      <div class="total"><span>Total</span><b>${(r.score || 0).toLocaleString()}</b></div>
    </div>
    ${foundList}
    ${missedList}
    <div class="row-btns">
      ${r.cleared && r.hasNext ? '<button class="btn coral" data-act="onNext">Next painting ▸</button>' : ''}
      <button class="btn" data-act="onRetry">${r.cleared ? '↻ Replay' : '↻ Try again'}</button>
      <button class="btn brass" data-act="onStages">▦ Stages</button>
      <button class="btn ghost" style="color:var(--ink);border-color:var(--brass)" data-act="onMap">Atelier</button>
    </div></div></div>`);
  return wire(root, cb);
}
