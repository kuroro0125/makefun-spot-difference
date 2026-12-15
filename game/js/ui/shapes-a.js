// Object painters A (12 kinds): tree pine house lamp bench boat buoy umbrella balloon kite star moon.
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
function line(ctx, pts, color, w) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke();
}

export const SHAPES_A = {
  tree(ctx, o) { const r = o.r; ink(ctx, r);
    rect(ctx, -r * 0.13, r * 0.25, r * 0.26, r * 0.75, '#8a5a33');
    circ(ctx, -r * 0.45, -r * 0.05, r * 0.48, o.color);
    circ(ctx, r * 0.45, -r * 0.05, r * 0.48, o.color);
    circ(ctx, 0, -r * 0.48, r * 0.56, o.color);
    circ(ctx, -r * 0.3, -r * 0.35, r * 0.11, o.color2, false);
    circ(ctx, r * 0.35, -r * 0.12, r * 0.11, o.color2, false);
    circ(ctx, 0, -r * 0.68, r * 0.1, o.color2, false);
  },
  pine(ctx, o) { const r = o.r; ink(ctx, r);
    rect(ctx, -r * 0.12, r * 0.55, r * 0.24, r * 0.45, '#7c4a26');
    poly(ctx, [[0, -r * 0.15], [-r * 0.75, r * 0.68], [r * 0.75, r * 0.68]], o.color);
    poly(ctx, [[0, -r * 0.62], [-r * 0.6, r * 0.3], [r * 0.6, r * 0.3]], o.color);
    poly(ctx, [[0, -r * 1.05], [-r * 0.44, -r * 0.18], [r * 0.44, -r * 0.18]], o.color);
    circ(ctx, 0, -r * 1.05, r * 0.1, o.color2);
  },
  house(ctx, o) { const r = o.r; ink(ctx, r);
    rect(ctx, r * 0.42, -r * 0.78, r * 0.24, r * 0.42, '#b08968'); // chimney (asym)
    rect(ctx, -r * 0.72, -r * 0.12, r * 1.44, r * 1.05, o.color2);
    poly(ctx, [[-r * 0.92, -r * 0.1], [0, -r * 0.95], [r * 0.92, -r * 0.1]], o.color);
    rect(ctx, -r * 0.52, r * 0.32, r * 0.38, r * 0.61, o.color); // door left (asym)
    circ(ctx, -r * 0.24, r * 0.62, r * 0.05, '#ffe9ad', false);
    rect(ctx, r * 0.18, r * 0.08, r * 0.42, r * 0.42, '#bfe8ff'); // window
    line(ctx, [[r * 0.39, r * 0.08], [r * 0.39, r * 0.5]], INK, Math.max(2, r * 0.06));
    line(ctx, [[r * 0.18, r * 0.29], [r * 0.6, r * 0.29]], INK, Math.max(2, r * 0.06));
  },
  lamp(ctx, o) { const r = o.r; ink(ctx, r);
    circ(ctx, 0, -r * 0.42, r * 0.62, 'rgba(255,233,173,0.4)', false); // glow
    rect(ctx, -r * 0.07, -r * 0.1, r * 0.14, r * 0.95, '#4a3a5e');
    poly(ctx, [[-r * 0.42, r * 0.98], [-r * 0.2, r * 0.8], [r * 0.2, r * 0.8], [r * 0.42, r * 0.98]], '#4a3a5e');
    poly(ctx, [[-r * 0.34, -r * 0.72], [r * 0.34, -r * 0.72], [r * 0.52, -r * 0.05], [-r * 0.52, -r * 0.05]], o.color);
    circ(ctx, 0, -r * 0.38, r * 0.2, '#fff3b0');
    circ(ctx, r * 0.34, -r * 0.78, r * 0.1, o.color2); // finial knob offset (asym)
    line(ctx, [[r * 0.3, -r * 0.05], [r * 0.42, r * 0.34]], INK, Math.max(2, r * 0.06)); // pull cord
    circ(ctx, r * 0.44, r * 0.4, r * 0.08, o.color2);
  },
  bench(ctx, o) { const r = o.r; ink(ctx, r);
    rect(ctx, -r * 0.95, -r * 0.55, r * 1.9, r * 0.2, o.color);
    rect(ctx, -r * 0.95, -r * 0.22, r * 1.9, r * 0.2, o.color);
    rect(ctx, -r * 1.0, r * 0.22, r * 2.0, r * 0.22, o.color2);
    rect(ctx, -r * 0.85, -r * 0.55, r * 0.16, r * 1.5, '#4a3a5e');
    rect(ctx, r * 0.69, -r * 0.55, r * 0.16, r * 1.5, '#4a3a5e');
  },
  boat(ctx, o) { const r = o.r; ink(ctx, r);
    line(ctx, [[-r * 0.1, r * 0.35], [-r * 0.1, -r * 1.0]], '#7c4a26', Math.max(3, r * 0.1));
    poly(ctx, [[-r * 0.02, -r * 0.98], [-r * 0.02, r * 0.2], [r * 0.78, r * 0.2]], o.color2); // big sail right
    poly(ctx, [[-r * 0.2, -r * 0.8], [-r * 0.2, r * 0.2], [-r * 0.72, r * 0.2]], o.color); // small sail
    poly(ctx, [[-r * 1.0, r * 0.32], [r * 1.0, r * 0.32], [r * 0.68, r * 0.92], [-r * 0.62, r * 0.92]], o.color);
    line(ctx, [[-r * 0.88, r * 0.56], [r * 0.88, r * 0.56]], o.color2, Math.max(3, r * 0.12));
    poly(ctx, [[-r * 0.1, -r * 1.02], [r * 0.34, -r * 0.92], [-r * 0.1, -r * 0.8]], '#ef6461');
  },
  buoy(ctx, o) { const r = o.r; ink(ctx, r);
    circ(ctx, 0, 0, r * 0.85, o.color);
    circ(ctx, 0, 0, r * 0.42, '#fff8e6');
    for (const a of [0.6, 2.2, 3.8, 5.3]) {
      ctx.save(); ctx.rotate(a); rect(ctx, -r * 0.16, -r * 0.88, r * 0.32, r * 0.42, o.color2); ctx.restore();
    }
    circ(ctx, 0, 0, r * 0.42, '#fff8e6');
    circ(ctx, 0, 0, r * 0.18, o.color2);
  },
  umbrella(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.98, Math.PI, 0);
    for (let i = 0; i < 4; i++) { const x = r * 0.98 - (i + 0.5) * r * 0.49;
      ctx.arc(x, r * 0.08, r * 0.245, 0, Math.PI, false); }
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill(); ctx.stroke();
    poly(ctx, [[0, -r * 0.9], [-r * 0.34, r * 0.08], [r * 0.34, r * 0.08]], o.color2);
    line(ctx, [[0, -r * 0.9], [0, -r * 1.08]], INK, Math.max(2.5, r * 0.08));
    ctx.beginPath(); ctx.moveTo(0, r * 0.08); ctx.lineTo(0, r * 0.82);
    ctx.arc(r * 0.18, r * 0.82, r * 0.18, Math.PI, 0, true);
    ctx.strokeStyle = '#7c4a26'; ctx.lineWidth = Math.max(3, r * 0.1); ctx.stroke();
  },
  balloon(ctx, o) { const r = o.r; ink(ctx, r);
    ell(ctx, 0, -r * 0.32, r * 0.68, r * 0.82, o.color);
    ell(ctx, -r * 0.26, -r * 0.62, r * 0.17, r * 0.3, 'rgba(255,255,255,0.55)', -0.4);
    poly(ctx, [[-r * 0.13, r * 0.52], [r * 0.13, r * 0.52], [0, r * 0.34]], o.color2);
    ctx.beginPath(); ctx.moveTo(0, r * 0.52);
    ctx.bezierCurveTo(r * 0.3, r * 0.72, -r * 0.3, r * 0.86, 0, r * 1.08);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.06); ctx.stroke();
  },
  kite(ctx, o) { const r = o.r; ink(ctx, r);
    poly(ctx, [[0, -r * 1.0], [r * 0.62, -r * 0.18], [0, r * 0.72], [-r * 0.62, -r * 0.18]], o.color);
    poly(ctx, [[0, -r * 1.0], [r * 0.62, -r * 0.18], [0, -r * 0.18]], o.color2);
    poly(ctx, [[0, r * 0.72], [-r * 0.62, -r * 0.18], [0, -r * 0.18]], o.color2);
    ctx.beginPath(); ctx.moveTo(0, r * 0.72);
    ctx.bezierCurveTo(r * 0.42, r * 0.95, -r * 0.3, r * 1.05, r * 0.12, r * 1.28);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.06); ctx.stroke();
    for (const [x, y] of [[r * 0.22, r * 0.92], [-r * 0.08, r * 1.08]])
      poly(ctx, [[x - r * 0.16, y], [x + r * 0.16, y], [x, y + r * 0.2]], o.color2);
  },
  star(ctx, o) { const r = o.r; ink(ctx, r);
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.48 : r * 0.98;
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad]); }
    poly(ctx, pts, o.color);
    circ(ctx, -r * 0.16, -r * 0.05, r * 0.07, INK, false);
    circ(ctx, r * 0.16, -r * 0.05, r * 0.07, INK, false);
    ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.18, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.07); ctx.stroke();
  },
  moon(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.92, -1.17, 1.17, true); // outer limb, the long way round the left
    ctx.quadraticCurveTo(-r * 0.3, 0, Math.cos(-1.17) * r * 0.92, Math.sin(-1.17) * r * 0.92);
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-r * 0.38, -r * 0.12, r * 0.16, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    circ(ctx, -r * 0.52, r * 0.28, r * 0.13, o.color2, false);
    poly(ctx, [[r * 0.62, r * 0.42], [r * 0.72, r * 0.68], [r * 0.98, r * 0.72], [r * 0.76, r * 0.84],
      [r * 0.8, r * 1.05], [r * 0.62, r * 0.92], [r * 0.44, r * 1.05], [r * 0.48, r * 0.84],
      [r * 0.28, r * 0.72], [r * 0.52, r * 0.68]], o.color2);
  },
};
