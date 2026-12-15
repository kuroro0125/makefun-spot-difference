// One twin panel: painted background, layered objects, found rings, hint pulse, wrong marks.
import { drawBackground } from './backgrounds.js';
import { drawObject } from './shapes.js';

export function drawRing(ctx, x, y, rad, t = 0) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, rad, 0, 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 9; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rad, 0, 7);
  ctx.strokeStyle = '#e9a13b'; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rad * 0.9, 0, 7);
  ctx.strokeStyle = 'rgba(21,154,140,0.85)'; ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t / 40; ctx.stroke(); ctx.setLineDash([]);
  // check badge at upper right of the ring
  const bx = x + rad * 0.74, by = y - rad * 0.74;
  ctx.beginPath(); ctx.arc(bx, by, 15, 0, 7);
  ctx.fillStyle = '#159a8c'; ctx.fill();
  ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 7, by); ctx.lineTo(bx - 2, by + 6); ctx.lineTo(bx + 8, by - 7);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.restore();
}

// Coral dashed ring for a difference missed on failure — deliberately unlike the gold found ring.
export function drawMissedRing(ctx, x, y, rad, t = 0) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, rad, 0, 7);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, rad, 0, 7);
  ctx.strokeStyle = '#e04a45'; ctx.lineWidth = 6;
  ctx.setLineDash([13, 8]); ctx.lineDashOffset = t / 45; ctx.stroke(); ctx.setLineDash([]);
  const bx = x + rad * 0.74, by = y - rad * 0.74;
  ctx.beginPath(); ctx.arc(bx, by, 15, 0, 7);
  ctx.fillStyle = '#e04a45'; ctx.fill();
  ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = '900 21px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('!', bx, by + 1);
  ctx.restore();
}

export function drawPanel(ctx, scene, theme, side, state, t = 0) {
  const W = 800, H = 600;
  ctx.clearRect(0, 0, W, H);
  drawBackground(ctx, theme, W, H, t);
  const objs = [...(side === 'left' ? scene.left : scene.right)]
    .sort((a, b) => (a.layer - b.layer) || (a.y - b.y));
  for (const o of objs) drawObject(ctx, o, t);

  const now = performance.now();
  // hint pulse: expanding sonar rings on one unfound difference
  if (state.hintDiffId && now < state.hintUntil) {
    const d = scene.diffs.find((x) => x.id === state.hintDiffId);
    if (d) {
      const phase = (now % 700) / 700;
      for (const k of [0, 0.5]) {
        const p = (phase + k) % 1;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.hitR * (0.45 + p * 0.85), 0, 7);
        ctx.strokeStyle = `rgba(239,100,97,${0.9 - p * 0.8})`; ctx.lineWidth = 6 - p * 3; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(d.x, d.y, 7, 0, 7); ctx.fillStyle = '#ef6461'; ctx.fill();
    }
  }
  // found rings on BOTH panels at the same centre
  for (const d of scene.diffs)
    if (state.found.has(d.id)) drawRing(ctx, d.x, d.y, d.hitR * 0.82, t);
  // failure reveal: unfound differences ringed in coral on BOTH panels
  if (state.missed)
    for (const d of scene.diffs)
      if (state.missed.has(d.id)) drawMissedRing(ctx, d.x, d.y, d.hitR * 0.82, t);
  // gentle pulse when an already-found difference is tapped again (never a penalty)
  for (const p of state.pulses || []) {
    const age = now - p.born, span = Math.max(1, p.until - p.born);
    if (age < 0 || age > span) continue;
    const f = age / span;
    ctx.save(); ctx.globalAlpha = 1 - f;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.rad * (0.82 + f * 0.45), 0, 7);
    ctx.strokeStyle = '#159a8c'; ctx.lineWidth = 6 - f * 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y, p.rad * (0.6 + f * 0.3), 0, 7);
    ctx.strokeStyle = 'rgba(255,248,230,0.9)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }

  // wrong-click X marks, fading
  for (const m of state.wrongMarks || []) {
    const left = m.until - now;
    if (left <= 0) continue;
    ctx.save(); ctx.globalAlpha = Math.min(1, left / 500);
    ctx.strokeStyle = '#e04a45'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(m.x - 17, m.y - 17); ctx.lineTo(m.x + 17, m.y + 17);
    ctx.moveTo(m.x + 17, m.y - 17); ctx.lineTo(m.x - 17, m.y + 17);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(m.x, m.y, 26, 0, 7);
    ctx.strokeStyle = 'rgba(224,74,69,0.6)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  // hover magnifier reticle
  if (state.hover) {
    ctx.beginPath(); ctx.arc(state.hover.x, state.hover.y, 30, 0, 7);
    ctx.strokeStyle = 'rgba(255,248,230,0.75)'; ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
  }
  // inner frame shadow so the painting sits in its brass frame
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(20,8,30,0.28)'); g.addColorStop(0.06, 'rgba(20,8,30,0)');
  g.addColorStop(0.94, 'rgba(20,8,30,0)'); g.addColorStop(1, 'rgba(20,8,30,0.3)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(60,35,5,0.55)'; ctx.lineWidth = 4; ctx.strokeRect(2, 2, W - 4, H - 4);
}
