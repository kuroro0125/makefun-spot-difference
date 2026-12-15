// Merged object painter: shadow, flip/rotation, kind silhouette, pattern overlay clipped to the body.
import { SHAPES_A } from './shapes-a.js';
import { SHAPES_B } from './shapes-b.js';
import { SHAPES_C } from './shapes-c.js';
import { KIND_BY_ID } from '../data/kinds.js';

export const SHAPES = { ...SHAPES_A, ...SHAPES_B, ...SHAPES_C };

function patternOverlay(ctx, o) {
  if (!o.pattern || o.pattern === 'plain') return;
  const r = o.r;
  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, 7); ctx.clip();
  ctx.globalAlpha = 0.55; ctx.fillStyle = o.color2; ctx.strokeStyle = o.color2;
  if (o.pattern === 'stripes') {
    for (let y = -r; y < r; y += r * 0.34) ctx.fillRect(-r, y, r * 2, r * 0.17);
  } else if (o.pattern === 'dots') {
    for (let y = -r * 0.75; y <= r * 0.8; y += r * 0.42)
      for (let x = -r * 0.75; x <= r * 0.8; x += r * 0.42) {
        ctx.beginPath(); ctx.arc(x + ((Math.round(y / (r * 0.42)) % 2) ? r * 0.21 : 0), y, r * 0.11, 0, 7); ctx.fill();
      }
  } else if (o.pattern === 'checker') {
    const s = r * 0.36;
    for (let i = -3; i < 3; i++) for (let j = -3; j < 3; j++)
      if ((i + j) % 2 === 0) ctx.fillRect(i * s, j * s, s, s);
  } else if (o.pattern === 'cross') {
    ctx.lineWidth = r * 0.2;
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r);
    ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
  } else if (o.pattern === 'speckle') {
    let s = 1234567; // fixed speckle so both panels match pixel-for-pixel
    const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 26; i++) {
      ctx.beginPath(); ctx.arc((rnd() * 2 - 1) * r * 0.85, (rnd() * 2 - 1) * r * 0.85, r * (0.05 + rnd() * 0.06), 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawObject(ctx, o, t = 0) {
  ctx.save();
  // Grounding shadow: firm contact ellipse under grounded objects, only a faint
  // drifting shade under sky kinds (balloons, kites, birds...) so they still float.
  const isSky = !!(KIND_BY_ID[o.kind] && KIND_BY_ID[o.kind].sky);
  if (isSky) {
    ctx.beginPath(); ctx.ellipse(o.x + o.r * 0.35, o.y + o.r * 1.5, o.r * 0.62, o.r * 0.13, 0, 0, 7);
    ctx.fillStyle = 'rgba(35,18,50,0.10)'; ctx.fill();
  } else {
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.r * 1.0, o.r * 1.02, o.r * 0.24, 0, 0, 7);
    ctx.fillStyle = 'rgba(35,18,50,0.20)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.r * 0.98, o.r * 0.68, o.r * 0.15, 0, 0, 7);
    ctx.fillStyle = 'rgba(35,18,50,0.26)'; ctx.fill();
  }
  ctx.translate(o.x, o.y);
  ctx.scale(1.08, 1.08); // slightly larger painted objects; hit areas and fairness floors unchanged
  if (o.flip) ctx.scale(-1, 1);
  if (o.rot) ctx.rotate(o.rot);
  const fn = SHAPES[o.kind];
  if (fn) fn(ctx, o);
  else { // unknown kind fallback: a readable blob, never invisible
    ctx.beginPath(); ctx.arc(0, 0, o.r * 0.85, 0, 7);
    ctx.fillStyle = o.color; ctx.fill();
    ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 3; ctx.stroke();
  }
  patternOverlay(ctx, o);
  ctx.restore();
}
