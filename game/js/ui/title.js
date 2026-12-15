// Live title demo: a mini twin pair on the gallery wall, rings appearing one by one in a loop.
import { generateScene } from '../systems/scene.js';
import { THEME_BY_ID, THEMES } from '../data/themes.js';
import { drawPanel } from './panel.js';

let cache = null;
function demo() {
  if (cache) return cache;
  const theme = THEME_BY_ID['festival-night'] || THEMES[3] || THEMES[0];
  const scene = generateScene({ themeId: theme.id, seed: 'title-demo-twin', diffCount: 5, density: 22 });
  cache = { theme, scene };
  return cache;
}

export function drawTitleScene(ctx, w, h, t = 0, demoOffsetMs = 0) {
  const { theme, scene } = demo();
  // gallery wall
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#4a2c66'); g.addColorStop(0.75, '#37204d'); g.addColorStop(1, '#241631');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,231,184,0.1)';
  for (let x = 30; x < w; x += 90) ctx.fillRect(x, 0, 3, h * 0.82);
  ctx.fillStyle = '#1c0f2c'; ctx.fillRect(0, h * 0.82, w, h * 0.18); // floor
  ctx.fillStyle = 'rgba(242,207,126,0.5)'; ctx.fillRect(0, h * 0.82, w, 3);
  // spotlight cones
  for (const cx of [w * 0.27, w * 0.73]) {
    const sg = ctx.createLinearGradient(0, 0, 0, h * 0.8);
    sg.addColorStop(0, 'rgba(255,240,190,0.34)'); sg.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = sg; ctx.beginPath();
    ctx.moveTo(cx - 16, 0); ctx.lineTo(cx + 16, 0);
    ctx.lineTo(cx + w * 0.21, h * 0.8); ctx.lineTo(cx - w * 0.21, h * 0.8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2cf7e'; ctx.beginPath(); ctx.arc(cx, 8, 9, 0, 7); ctx.fill();
  }
  // rings appear one by one, hold, then reset (9s loop); shot mode passes an
  // offset so the still screenshot already shows 2–3 rings placed
  const cycle = ((t + demoOffsetMs) % 9000) / 9000;
  const shown = Math.min(scene.diffs.length, Math.floor(cycle * (scene.diffs.length + 2.2)));
  const found = new Set(scene.diffs.slice(0, shown).map((d) => d.id));
  const state = { found, hintDiffId: null, hintUntil: 0, wrongMarks: [], hover: null };
  const pw = w * 0.44, ph = pw * 0.75, py = h * 0.13;
  for (const [i, side] of ['left', 'right'].entries()) {
    const px = w * 0.045 + i * (pw + w * 0.05);
    // brass frame
    const fg = ctx.createLinearGradient(px, py, px + pw, py + ph);
    fg.addColorStop(0, '#8a5a1d'); fg.addColorStop(0.5, '#f2cf7e'); fg.addColorStop(1, '#7c4f16');
    ctx.fillStyle = fg; ctx.fillRect(px - 11, py - 11, pw + 22, ph + 22);
    ctx.save();
    ctx.translate(px, py); ctx.scale(pw / 800, ph / 600);
    drawPanel(ctx, scene, theme, side, state, t);
    ctx.restore();
    // nameplate
    ctx.fillStyle = '#e9c46a';
    const nw = pw * 0.52;
    ctx.fillRect(px + (pw - nw) / 2, py + ph + 18, nw, 22);
    ctx.fillStyle = '#4a2f08'; ctx.font = '800 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(i === 0 ? 'THE ORIGINAL' : 'THE TWIN', px + pw / 2, py + ph + 34);
  }
  // sparkles drifting up
  ctx.fillStyle = '#ffe9ad';
  for (let i = 0; i < 22; i++) {
    const x = ((i * 173) % w) + Math.sin(t / 700 + i) * 8;
    const y = h - ((t / 26 + i * 61) % h);
    const r = 1.6 + (i % 3);
    ctx.save(); ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t / 500 + i * 2));
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2.4); ctx.quadraticCurveTo(x, y, x + r * 2.4, y);
    ctx.quadraticCurveTo(x, y, x, y + r * 2.4); ctx.quadraticCurveTo(x, y, x - r * 2.4, y);
    ctx.quadraticCurveTo(x, y, x, y - r * 2.4); ctx.fill(); ctx.restore();
  }
  // caption
  ctx.fillStyle = '#fff3d6'; ctx.font = 'italic 700 21px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(`${shown} of ${scene.diffs.length} differences spotted… can you find them all?`,
    w / 2, h - 18);
}
