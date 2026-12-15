// Object painters B (12 kinds): sun cloud bird fish cat dog flower mushroom teapot cup book key.
const INK = '#2b2135';
function ink(ctx, r) { ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.4, r * 0.09); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function circ(ctx, x, y, r, fill, stroke = true) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (stroke) ctx.stroke();
}
function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, 7); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
}
function rect(ctx, x, y, w, h, fill) { ctx.beginPath(); ctx.rect(x, y, w, h); ctx.fillStyle = fill; ctx.fill(); ctx.stroke(); }
function poly(ctx, pts, fill) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
}
function eye(ctx, x, y, r) { circ(ctx, x, y, r, INK, false); circ(ctx, x + r * 0.35, y - r * 0.35, r * 0.38, '#fff', false); }

export const SHAPES_B = {
  sun(ctx, o) { const r = o.r; ink(ctx, r);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4;
      poly(ctx, [[Math.cos(a - 0.16) * r * 0.62, Math.sin(a - 0.16) * r * 0.62],
        [Math.cos(a) * r * 1.02, Math.sin(a) * r * 1.02],
        [Math.cos(a + 0.16) * r * 0.62, Math.sin(a + 0.16) * r * 0.62]], o.color2); }
    circ(ctx, 0, 0, r * 0.66, o.color);
    eye(ctx, -r * 0.22, -r * 0.08, r * 0.08); eye(ctx, r * 0.22, -r * 0.08, r * 0.08);
    ctx.beginPath(); ctx.arc(0, r * 0.1, r * 0.26, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.07); ctx.stroke();
    circ(ctx, -r * 0.42, r * 0.16, r * 0.11, 'rgba(239,100,97,0.55)', false);
    circ(ctx, r * 0.42, r * 0.16, r * 0.11, 'rgba(239,100,97,0.55)', false);
  },
  cloud(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.beginPath();
    ctx.arc(-r * 0.45, r * 0.18, r * 0.42, Math.PI * 0.5, Math.PI * 1.55);
    ctx.arc(-r * 0.12, -r * 0.22, r * 0.5, Math.PI * 0.95, Math.PI * 1.95);
    ctx.arc(r * 0.42, -r * 0.05, r * 0.44, Math.PI * 1.35, Math.PI * 0.45);
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill(); ctx.stroke();
    eye(ctx, -r * 0.18, r * 0.12, r * 0.07); eye(ctx, r * 0.22, r * 0.12, r * 0.07);
    ctx.beginPath(); ctx.arc(r * 0.02, r * 0.24, r * 0.15, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.07); ctx.stroke();
    circ(ctx, -r * 0.42, r * 0.3, r * 0.1, o.color2, false);
    circ(ctx, r * 0.46, r * 0.3, r * 0.1, o.color2, false);
  },
  bird(ctx, o) { const r = o.r; ink(ctx, r);
    poly(ctx, [[-r * 0.55, r * 0.15], [-r * 1.05, -r * 0.25], [-r * 0.95, r * 0.42]], o.color2); // tail left
    ell(ctx, -r * 0.05, r * 0.18, r * 0.72, r * 0.55, o.color, -0.25);
    circ(ctx, r * 0.52, -r * 0.42, r * 0.42, o.color); // head right
    poly(ctx, [[r * 0.86, -r * 0.5], [r * 1.22, -r * 0.34], [r * 0.84, -r * 0.2]], '#f2a541'); // beak
    ell(ctx, -r * 0.18, r * 0.14, r * 0.44, r * 0.28, o.color2, -0.5); // wing
    ell(ctx, r * 0.18, r * 0.42, r * 0.42, r * 0.3, '#fff8e6', -0.2); // belly
    eye(ctx, r * 0.6, -r * 0.5, r * 0.09);
    ctx.strokeStyle = '#c97b2d'; ctx.lineWidth = Math.max(2.4, r * 0.08);
    ctx.beginPath(); ctx.moveTo(-r * 0.05, r * 0.72); ctx.lineTo(-r * 0.05, r * 0.98);
    ctx.moveTo(r * 0.28, r * 0.7); ctx.lineTo(r * 0.28, r * 0.98); ctx.stroke();
  },
  fish(ctx, o) { const r = o.r; ink(ctx, r);
    poly(ctx, [[-r * 0.55, 0], [-r * 1.05, -r * 0.52], [-r * 1.05, r * 0.52]], o.color2); // tail
    ctx.beginPath(); ctx.moveTo(-r * 0.62, 0);
    ctx.quadraticCurveTo(0, -r * 0.78, r * 0.92, 0);
    ctx.quadraticCurveTo(0, r * 0.78, -r * 0.62, 0);
    ctx.fillStyle = o.color; ctx.fill(); ctx.stroke();
    poly(ctx, [[-r * 0.1, -r * 0.52], [r * 0.22, -r * 0.92], [r * 0.42, -r * 0.42]], o.color2); // fin
    ctx.beginPath(); ctx.arc(r * 0.42, 0, r * 0.42, -1.1, 1.1);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.07); ctx.stroke(); // gill
    eye(ctx, r * 0.62, -r * 0.16, r * 0.1);
    ctx.beginPath(); ctx.arc(r * 0.8, r * 0.14, r * 0.12, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  },
  cat(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.beginPath(); ctx.moveTo(r * 0.55, r * 0.75);
    ctx.bezierCurveTo(r * 1.15, r * 0.7, r * 1.1, -r * 0.1, r * 0.78, -r * 0.28); // tail right
    ctx.strokeStyle = o.color; ctx.lineWidth = r * 0.24; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.06);
    ell(ctx, 0, r * 0.42, r * 0.58, r * 0.52, o.color); // sitting body
    ell(ctx, 0, r * 0.58, r * 0.32, r * 0.34, '#fff8e6'); // belly
    poly(ctx, [[-r * 0.48, -r * 0.62], [-r * 0.42, -r * 1.05], [-r * 0.08, -r * 0.8]], o.color); // ears
    poly(ctx, [[r * 0.48, -r * 0.62], [r * 0.42, -r * 1.05], [r * 0.08, -r * 0.8]], o.color);
    poly(ctx, [[-r * 0.4, -r * 0.72], [-r * 0.38, -r * 0.94], [-r * 0.16, -r * 0.78]], '#ffb3c1');
    poly(ctx, [[r * 0.4, -r * 0.72], [r * 0.38, -r * 0.94], [r * 0.16, -r * 0.78]], '#ffb3c1');
    circ(ctx, 0, -r * 0.42, r * 0.52, o.color); // head
    circ(ctx, r * 0.3, -r * 0.72, r * 0.2, o.color2, false); // patch (asym)
    eye(ctx, -r * 0.2, -r * 0.46, r * 0.09); eye(ctx, r * 0.2, -r * 0.46, r * 0.09);
    poly(ctx, [[-r * 0.08, -r * 0.28], [r * 0.08, -r * 0.28], [0, -r * 0.17]], '#ef6461'); // nose
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, r * 0.05);
    for (const s of [-1, 1]) for (const dy of [-0.3, -0.18]) {
      ctx.beginPath(); ctx.moveTo(s * r * 0.3, r * dy); ctx.lineTo(s * r * 0.72, r * (dy - 0.04)); ctx.stroke(); }
    ell(ctx, -r * 0.34, r * 0.92, r * 0.24, r * 0.13, o.color); // paws
    ell(ctx, r * 0.34, r * 0.92, r * 0.24, r * 0.13, o.color);
  },
  dog(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.beginPath(); ctx.moveTo(-r * 0.7, r * 0.3);
    ctx.quadraticCurveTo(-r * 1.15, r * 0.05, -r * 1.0, -r * 0.42); // tail left up
    ctx.strokeStyle = o.color; ctx.lineWidth = r * 0.22; ctx.stroke();
    ell(ctx, -r * 0.08, r * 0.38, r * 0.74, r * 0.5, o.color); // body
    rect(ctx, -r * 0.62, r * 0.68, r * 0.24, r * 0.34, o.color); // legs
    rect(ctx, r * 0.3, r * 0.68, r * 0.24, r * 0.34, o.color);
    circ(ctx, r * 0.58, -r * 0.28, r * 0.48, o.color); // head right
    ell(ctx, r * 0.34, -r * 0.42, r * 0.2, r * 0.44, o.color2, 0.35); // floppy ear
    ell(ctx, r * 0.88, -r * 0.08, r * 0.3, r * 0.24, '#fff8e6'); // muzzle
    circ(ctx, r * 1.08, -r * 0.18, r * 0.11, INK, false); // nose
    eye(ctx, r * 0.62, -r * 0.42, r * 0.09);
    circ(ctx, -r * 0.3, r * 0.22, r * 0.24, o.color2, false); // spot
    ctx.beginPath(); ctx.arc(r * 0.42, r * 0.02, r * 0.3, 0.2, 1.5); // collar arc
    ctx.strokeStyle = '#ef6461'; ctx.lineWidth = r * 0.13; ctx.stroke();
  },
  flower(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.beginPath(); ctx.moveTo(0, r * 0.1); ctx.quadraticCurveTo(r * 0.06, r * 0.6, 0, r * 1.0);
    ctx.strokeStyle = '#3e9b4f'; ctx.lineWidth = r * 0.14; ctx.stroke();
    ell(ctx, -r * 0.34, r * 0.62, r * 0.34, r * 0.16, '#57b96a', -0.6); // leaves
    ell(ctx, r * 0.34, r * 0.78, r * 0.34, r * 0.16, '#57b96a', 0.6);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2;
      ell(ctx, Math.cos(a) * r * 0.48, -r * 0.32 + Math.sin(a) * r * 0.48, r * 0.34, r * 0.24, o.color, a); }
    circ(ctx, 0, -r * 0.32, r * 0.34, o.color2);
    eye(ctx, -r * 0.12, -r * 0.38, r * 0.06); eye(ctx, r * 0.12, -r * 0.38, r * 0.06);
    ctx.beginPath(); ctx.arc(0, -r * 0.28, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.06); ctx.stroke();
  },
  mushroom(ctx, o) { const r = o.r; ink(ctx, r);
    poly(ctx, [[-r * 0.34, r * 0.95], [-r * 0.26, r * 0.1], [r * 0.26, r * 0.1], [r * 0.34, r * 0.95]], '#fff3d6');
    ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.95, Math.PI, 0);
    ctx.quadraticCurveTo(0, r * 0.34, -r * 0.95, r * 0.12);
    ctx.fillStyle = o.color; ctx.fill(); ctx.stroke();
    circ(ctx, -r * 0.42, -r * 0.34, r * 0.17, o.color2, false);
    circ(ctx, r * 0.3, -r * 0.52, r * 0.14, o.color2, false);
    circ(ctx, r * 0.55, -r * 0.08, r * 0.11, o.color2, false);
    circ(ctx, -r * 0.05, -r * 0.68, r * 0.12, o.color2, false);
    eye(ctx, -r * 0.13, r * 0.52, r * 0.07); eye(ctx, r * 0.13, r * 0.52, r * 0.07);
    ctx.beginPath(); ctx.arc(0, r * 0.62, r * 0.13, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.06); ctx.stroke();
  },
  teapot(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.beginPath(); ctx.arc(r * 0.62, r * 0.12, r * 0.34, -1.25, 1.25); // handle right
    ctx.strokeStyle = o.color2; ctx.lineWidth = r * 0.17; ctx.stroke();
    poly(ctx, [[-r * 0.52, -r * 0.05], [-r * 1.05, -r * 0.48], [-r * 0.92, -r * 0.66], [-r * 0.38, -r * 0.34]], o.color); // spout left
    ell(ctx, 0, r * 0.22, r * 0.68, r * 0.56, o.color); // body
    ell(ctx, 0, -r * 0.32, r * 0.4, r * 0.18, o.color2); // lid
    circ(ctx, 0, -r * 0.52, r * 0.13, o.color2); // knob
    circ(ctx, -r * 0.2, r * 0.28, r * 0.13, o.color2, false);
    circ(ctx, r * 0.24, r * 0.44, r * 0.1, o.color2, false);
    rect(ctx, -r * 0.42, r * 0.74, r * 0.84, r * 0.13, o.color2); // foot
  },
  cup(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.strokeStyle = 'rgba(120,120,160,0.75)'; ctx.lineWidth = Math.max(2.4, r * 0.08);
    for (const dx of [-0.24, 0.18]) { ctx.beginPath(); ctx.moveTo(r * dx, -r * 0.52);
      ctx.bezierCurveTo(r * (dx - 0.16), -r * 0.74, r * (dx + 0.16), -r * 0.86, r * dx, -r * 1.05); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(r * 0.66, r * 0.12, r * 0.3, -1.3, 1.3);
    ctx.strokeStyle = o.color2; ctx.lineWidth = r * 0.16; ctx.stroke(); // handle
    poly(ctx, [[-r * 0.66, -r * 0.42], [r * 0.66, -r * 0.42], [r * 0.5, r * 0.66], [-r * 0.5, r * 0.66]], o.color);
    ell(ctx, 0, -r * 0.42, r * 0.66, r * 0.15, '#8a5a33'); // tea surface
    ell(ctx, 0, r * 0.82, r * 0.82, r * 0.16, o.color2); // saucer
    circ(ctx, 0, r * 0.12, r * 0.17, o.color2, false);
  },
  book(ctx, o) { const r = o.r; ink(ctx, r);
    rect(ctx, -r * 0.62, -r * 0.85, r * 1.24, r * 1.7, o.color);
    rect(ctx, -r * 0.62, -r * 0.85, r * 0.22, r * 1.7, o.color2); // spine
    rect(ctx, -r * 0.22, -r * 0.6, r * 0.66, r * 0.5, '#fff8e6'); // title plate
    circ(ctx, r * 0.11, -r * 0.35, r * 0.14, o.color2, false);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.06);
    for (const y of [0.18, 0.42, 0.66]) { ctx.beginPath();
      ctx.moveTo(-r * 0.2, r * y); ctx.lineTo(r * 0.44, r * y); ctx.stroke(); }
    poly(ctx, [[r * 0.3, r * 0.85], [r * 0.3, r * 0.42], [r * 0.48, r * 0.56], [r * 0.66, r * 0.42], [r * 0.66, r * 0.85]], '#ef6461');
  },
  key(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.save(); ctx.rotate(-0.6);
    circ(ctx, -r * 0.55, 0, r * 0.42, o.color);
    circ(ctx, -r * 0.55, 0, r * 0.2, '#fff8e6');
    rect(ctx, -r * 0.2, -r * 0.13, r * 1.15, r * 0.26, o.color);
    rect(ctx, r * 0.52, r * 0.1, r * 0.2, r * 0.42, o.color2); // teeth
    rect(ctx, r * 0.82, r * 0.1, r * 0.2, r * 0.58, o.color2);
    circ(ctx, -r * 0.55, -r * 0.55, r * 0.1, o.color2);
    ctx.restore();
  },
};
