// Object painters C (12 kinds): flag snail car tent cactus snowman pumpkin guitar hat clock castle train.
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

export const SHAPES_C = {
  flag(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.beginPath(); ctx.moveTo(-r * 0.62, -r * 1.0); ctx.lineTo(-r * 0.62, r * 1.0);
    ctx.strokeStyle = '#7c4a26'; ctx.lineWidth = r * 0.13; ctx.stroke();
    circ(ctx, -r * 0.62, -r * 1.05, r * 0.11, '#f2cf7e');
    ctx.beginPath(); ctx.moveTo(-r * 0.56, -r * 0.95);
    ctx.quadraticCurveTo(r * 0.1, -r * 1.12, r * 0.85, -r * 0.82);
    ctx.quadraticCurveTo(r * 0.15, -r * 0.6, r * 0.85, -r * 0.34);
    ctx.quadraticCurveTo(r * 0.1, -r * 0.52, -r * 0.56, -r * 0.34);
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.4, r * 0.09); ctx.stroke();
    circ(ctx, r * 0.08, -r * 0.66, r * 0.19, o.color2, false);
    poly(ctx, [[-r * 0.88, r * 1.0], [-r * 0.36, r * 1.0], [-r * 0.5, r * 0.78], [-r * 0.74, r * 0.78]], '#8a5a33');
  },
  snail(ctx, o) { const r = o.r; ink(ctx, r);
    ell(ctx, r * 0.08, r * 0.62, r * 0.92, r * 0.3, o.color2); // foot body
    ctx.beginPath(); ctx.moveTo(r * 0.72, r * 0.55);
    ctx.quadraticCurveTo(r * 0.98, r * 0.1, r * 0.86, -r * 0.34); // head stalk right
    ctx.strokeStyle = o.color2; ctx.lineWidth = r * 0.3; ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.07);
    for (const [dx, dy] of [[0.72, -0.62], [0.98, -0.52]]) {
      ctx.beginPath(); ctx.moveTo(r * 0.86, -r * 0.34); ctx.lineTo(r * dx, r * dy); ctx.stroke();
      circ(ctx, r * dx, r * dy, r * 0.1, o.color2); eye(ctx, r * dx, r * dy, r * 0.05);
    }
    circ(ctx, -r * 0.28, -r * 0.08, r * 0.66, o.color); // shell
    ctx.beginPath(); ctx.arc(-r * 0.28, -r * 0.08, r * 0.44, 0.4, 5.6);
    ctx.strokeStyle = o.color2; ctx.lineWidth = r * 0.14; ctx.stroke();
    ctx.beginPath(); ctx.arc(-r * 0.28, -r * 0.08, r * 0.22, 2.2, 8.2); ctx.stroke();
    circ(ctx, -r * 0.28, -r * 0.08, r * 0.09, o.color2, false);
  },
  car(ctx, o) { const r = o.r; ink(ctx, r);
    poly(ctx, [[-r * 0.55, -r * 0.18], [-r * 0.3, -r * 0.72], [r * 0.42, -r * 0.72], [r * 0.72, -r * 0.18]], o.color);
    rect(ctx, -r * 0.3, -r * 0.62, r * 0.42, r * 0.4, '#bfe8ff');
    rect(ctx, r * 0.2, -r * 0.62, r * 0.34, r * 0.4, '#bfe8ff');
    ctx.beginPath(); // rounded body, nose right
    ctx.moveTo(-r * 1.02, r * 0.52); ctx.lineTo(-r * 1.02, -r * 0.05);
    ctx.quadraticCurveTo(-r * 1.02, -r * 0.24, -r * 0.8, -r * 0.24);
    ctx.lineTo(r * 0.66, -r * 0.24);
    ctx.quadraticCurveTo(r * 1.08, -r * 0.1, r * 1.08, r * 0.3);
    ctx.lineTo(r * 1.08, r * 0.52); ctx.closePath();
    ctx.fillStyle = o.color; ctx.fill(); ctx.stroke();
    rect(ctx, -r * 1.02, r * 0.28, r * 2.1, r * 0.16, o.color2); // stripe
    circ(ctx, r * 0.98, r * 0.05, r * 0.1, '#ffe9ad'); // headlight
    for (const x of [-0.62, 0.62]) { circ(ctx, r * x, r * 0.58, r * 0.27, '#33304a');
      circ(ctx, r * x, r * 0.58, r * 0.12, '#e8e4f2', false); }
  },
  tent(ctx, o) { const r = o.r; ink(ctx, r);
    poly(ctx, [[0, -r * 0.85], [-r * 1.0, r * 0.85], [r * 1.0, r * 0.85]], o.color);
    poly(ctx, [[0, -r * 0.85], [r * 1.0, r * 0.85], [r * 0.3, r * 0.85]], o.color2);
    poly(ctx, [[0, -r * 0.28], [-r * 0.4, r * 0.85], [r * 0.4, r * 0.85]], '#3a2a4d'); // door
    poly(ctx, [[0, -r * 0.28], [0, r * 0.85], [r * 0.4, r * 0.85]], o.color2);
    poly(ctx, [[0, -r * 0.85], [r * 0.42, -r * 0.72], [0, -r * 0.58]], '#ef6461'); // pennant
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.06);
    ctx.beginPath(); ctx.moveTo(0, -r * 0.85); ctx.lineTo(0, -r * 1.02); ctx.stroke();
  },
  cactus(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.1); ctx.lineTo(-r * 0.68, r * 0.1);
    ctx.lineTo(-r * 0.68, -r * 0.42); ctx.strokeStyle = o.color; ctx.lineWidth = r * 0.34; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.3, r * 0.34); ctx.lineTo(r * 0.68, r * 0.34);
    ctx.lineTo(r * 0.68, -r * 0.12); ctx.stroke();
    ell(ctx, 0, -r * 0.05, r * 0.36, r * 0.92, o.color); // trunk
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = Math.max(2, r * 0.06);
    for (const dx of [-0.16, 0.16]) { ctx.beginPath();
      ctx.moveTo(r * dx, -r * 0.78); ctx.lineTo(r * dx, r * 0.6); ctx.stroke(); }
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5;
      ell(ctx, Math.cos(a) * r * 0.17, -r * 0.98 + Math.sin(a) * r * 0.17, r * 0.14, r * 0.1, o.color2, a); }
    circ(ctx, 0, -r * 0.98, r * 0.1, '#ffe9ad', false); // flower on top
    poly(ctx, [[-r * 0.5, r * 0.78], [r * 0.5, r * 0.78], [r * 0.38, r * 1.05], [-r * 0.38, r * 1.05]], '#c96f3b');
  },
  snowman(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.strokeStyle = '#7c4a26'; ctx.lineWidth = r * 0.11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.42, r * 0.05); ctx.lineTo(-r * 0.95, -r * 0.38);
    ctx.moveTo(-r * 0.78, -r * 0.24); ctx.lineTo(-r * 0.92, -r * 0.02); ctx.stroke(); // stick arm
    ctx.beginPath(); ctx.moveTo(r * 0.42, r * 0.05); ctx.lineTo(r * 0.95, -r * 0.3); ctx.stroke();
    circ(ctx, 0, r * 0.52, r * 0.55, '#ffffff');
    circ(ctx, 0, -r * 0.28, r * 0.42, '#ffffff');
    rect(ctx, -r * 0.52, -r * 0.78, r * 1.04, r * 0.14, o.color); // hat brim
    rect(ctx, -r * 0.34, -r * 1.18, r * 0.68, r * 0.44, o.color);
    rect(ctx, -r * 0.34, -r * 0.86, r * 0.68, r * 0.13, o.color2);
    eye(ctx, -r * 0.16, -r * 0.4, r * 0.07); eye(ctx, r * 0.16, -r * 0.4, r * 0.07);
    poly(ctx, [[0, -r * 0.3], [r * 0.5, -r * 0.2], [0, -r * 0.12]], '#f28c28'); // carrot
    ctx.beginPath(); ctx.arc(-r * 0.05, -r * 0.16, r * 0.2, 0.3 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.06); ctx.stroke();
    rect(ctx, -r * 0.4, r * 0.02, r * 0.8, r * 0.2, o.color2); // scarf
    rect(ctx, r * 0.18, r * 0.18, r * 0.2, r * 0.42, o.color2);
    circ(ctx, 0, r * 0.48, r * 0.07, INK, false); circ(ctx, 0, r * 0.72, r * 0.07, INK, false);
  },
  pumpkin(ctx, o) { const r = o.r; ink(ctx, r);
    ell(ctx, 0, r * 0.08, r * 0.92, r * 0.78, o.color);
    ctx.strokeStyle = 'rgba(120,50,0,0.5)'; ctx.lineWidth = Math.max(2.4, r * 0.08);
    for (const s of [-0.55, -0.28, 0.28, 0.55]) { ctx.beginPath();
      ctx.ellipse(0, r * 0.08, Math.abs(s) * r * 1.5, r * 0.76, 0, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -r * 0.66);
    ctx.quadraticCurveTo(r * 0.14, -r * 0.95, r * 0.36, -r * 1.0);
    ctx.strokeStyle = '#3e7d3a'; ctx.lineWidth = r * 0.17; ctx.stroke(); // stem
    poly(ctx, [[-r * 0.48, -r * 0.18], [-r * 0.2, -r * 0.18], [-r * 0.34, r * 0.08]], INK); // eyes
    poly(ctx, [[r * 0.2, -r * 0.18], [r * 0.48, -r * 0.18], [r * 0.34, r * 0.08]], INK);
    ctx.beginPath(); ctx.moveTo(-r * 0.52, r * 0.32);
    ctx.quadraticCurveTo(0, r * 0.72, r * 0.52, r * 0.32);
    ctx.quadraticCurveTo(r * 0.26, r * 0.44, r * 0.13, r * 0.36);
    ctx.quadraticCurveTo(0, r * 0.5, -r * 0.13, r * 0.36);
    ctx.quadraticCurveTo(-r * 0.26, r * 0.44, -r * 0.52, r * 0.32);
    ctx.fillStyle = INK; ctx.fill(); // grin
    circ(ctx, -r * 0.62, r * 0.22, r * 0.1, o.color2, false);
    circ(ctx, r * 0.62, r * 0.22, r * 0.1, o.color2, false);
  },
  guitar(ctx, o) { const r = o.r; ink(ctx, r);
    ctx.save(); ctx.rotate(0.65);
    rect(ctx, -r * 0.11, -r * 1.25, r * 0.22, r * 0.85, '#7c4a26'); // neck
    rect(ctx, -r * 0.16, -r * 1.42, r * 0.32, r * 0.24, o.color2); // head
    circ(ctx, 0, r * 0.48, r * 0.62, o.color); // lower bout
    circ(ctx, 0, -r * 0.08, r * 0.46, o.color); // upper bout
    circ(ctx, 0, r * 0.14, r * 0.22, '#3a2410'); // sound hole
    rect(ctx, -r * 0.3, r * 0.62, r * 0.6, r * 0.13, o.color2); // bridge
    ctx.strokeStyle = 'rgba(255,248,230,0.85)'; ctx.lineWidth = Math.max(1.6, r * 0.045);
    for (const dx of [-0.07, 0, 0.07]) { ctx.beginPath();
      ctx.moveTo(r * dx, -r * 1.3); ctx.lineTo(r * dx, r * 0.68); ctx.stroke(); }
    ctx.restore();
  },
  hat(ctx, o) { const r = o.r; ink(ctx, r);
    ell(ctx, 0, r * 0.52, r * 1.0, r * 0.26, o.color); // brim
    ctx.beginPath(); ctx.moveTo(-r * 0.58, r * 0.5);
    ctx.quadraticCurveTo(-r * 0.62, -r * 0.55, -r * 0.2, -r * 0.72);
    ctx.quadraticCurveTo(r * 0.5, -r * 0.92, r * 0.6, -r * 0.3);
    ctx.quadraticCurveTo(r * 0.64, r * 0.1, r * 0.58, r * 0.5);
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill(); ctx.stroke(); // crown, tilted top
    ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.28);
    ctx.quadraticCurveTo(0, r * 0.46, r * 0.6, r * 0.28);
    ctx.lineTo(r * 0.58, r * 0.52); ctx.quadraticCurveTo(0, r * 0.68, -r * 0.58, r * 0.52);
    ctx.closePath(); ctx.fillStyle = o.color2; ctx.fill(); ctx.stroke(); // band
    circ(ctx, r * 0.42, r * 0.4, r * 0.13, '#ffe9ad'); // buckle
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5;
      ell(ctx, -r * 0.52 + Math.cos(a) * r * 0.13, r * 0.18 + Math.sin(a) * r * 0.13, r * 0.11, r * 0.08, o.color2, a); }
    circ(ctx, -r * 0.52, r * 0.18, r * 0.07, '#ffe9ad', false); // flower
  },
  clock(ctx, o) { const r = o.r; ink(ctx, r);
    circ(ctx, -r * 0.52, -r * 0.72, r * 0.24, o.color2); // bells
    circ(ctx, r * 0.52, -r * 0.72, r * 0.24, o.color2);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(3, r * 0.1); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-r * 0.42, r * 0.72); ctx.lineTo(-r * 0.62, r * 1.02);
    ctx.moveTo(r * 0.42, r * 0.72); ctx.lineTo(r * 0.62, r * 1.02); ctx.stroke(); // legs
    circ(ctx, 0, 0, r * 0.86, o.color);
    circ(ctx, 0, 0, r * 0.68, '#fff8e6');
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6;
      circ(ctx, Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, i % 3 ? r * 0.035 : r * 0.06, INK, false); }
    ctx.strokeStyle = INK; ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(3.4, r * 0.11);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-r * 0.3, -r * 0.34); ctx.stroke(); // hour hand
    ctx.lineWidth = Math.max(2.6, r * 0.08);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.42, -r * 0.3); ctx.stroke(); // minute hand
    circ(ctx, 0, 0, r * 0.09, o.color2);
  },
  castle(ctx, o) { const r = o.r; ink(ctx, r);
    rect(ctx, -r * 0.95, -r * 0.45, r * 0.5, r * 1.35, o.color); // left tower
    rect(ctx, r * 0.45, -r * 0.45, r * 0.5, r * 1.35, o.color); // right tower
    rect(ctx, -r * 0.5, -r * 0.1, r * 1.0, r * 1.0, o.color2); // keep
    for (const x of [-0.95, -0.68, 0.45, 0.72]) rect(ctx, r * x, -r * 0.68, r * 0.23, r * 0.26, o.color);
    for (const x of [-0.5, -0.14, 0.22]) rect(ctx, r * x, -r * 0.34, r * 0.26, r * 0.26, o.color2);
    poly(ctx, [[-r * 0.7, -r * 0.68], [0, -r * 1.12], [r * 0.7, -r * 0.68]], o.color); // keep roof
    ctx.beginPath(); ctx.moveTo(0, -r * 1.12); ctx.lineTo(0, -r * 1.34);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.4, r * 0.07); ctx.stroke();
    poly(ctx, [[0, -r * 1.34], [r * 0.44, -r * 1.24], [0, -r * 1.12]], '#ef6461');
    ctx.beginPath(); ctx.moveTo(-r * 0.24, r * 0.9); ctx.lineTo(-r * 0.24, r * 0.42);
    ctx.arc(0, r * 0.42, r * 0.24, Math.PI, 0); ctx.lineTo(r * 0.24, r * 0.9); ctx.closePath();
    ctx.fillStyle = '#3a2a4d'; ctx.fill(); ctx.stroke(); // gate
    rect(ctx, -r * 0.82, -r * 0.16, r * 0.24, r * 0.34, '#ffe9ad'); // windows
    rect(ctx, r * 0.58, -r * 0.16, r * 0.24, r * 0.34, '#ffe9ad');
    circ(ctx, 0, r * 0.02, r * 0.13, '#ffe9ad');
  },
  train(ctx, o) { const r = o.r; ink(ctx, r);
    rect(ctx, -r * 1.05, -r * 0.78, r * 0.62, r * 1.05, o.color2); // cab left
    rect(ctx, -r * 0.94, -r * 0.64, r * 0.4, r * 0.42, '#bfe8ff');
    rect(ctx, -r * 0.48, -r * 0.34, r * 1.3, r * 0.62, o.color); // boiler
    poly(ctx, [[r * 0.52, -r * 0.34], [r * 0.78, -r * 0.78], [r * 0.98, -r * 0.78], [r * 0.86, -r * 0.34]], o.color2); // chimney
    circ(ctx, r * 0.88, -r * 0.94, r * 0.17, 'rgba(255,255,255,0.85)', false); // steam
    circ(ctx, r * 1.08, -r * 1.08, r * 0.13, 'rgba(255,255,255,0.7)', false);
    circ(ctx, r * 0.05, -r * 0.44, r * 0.17, o.color2); // dome
    rect(ctx, -r * 1.08, r * 0.26, r * 2.2, r * 0.2, o.color2); // running board
    poly(ctx, [[r * 0.86, r * 0.46], [r * 1.22, r * 0.86], [r * 0.7, r * 0.86]], o.color2); // cowcatcher
    circ(ctx, -r * 0.72, r * 0.62, r * 0.3, '#33304a');
    circ(ctx, r * 0.42, r * 0.68, r * 0.24, '#33304a');
    circ(ctx, -r * 0.72, r * 0.62, r * 0.12, '#e8e4f2', false);
    circ(ctx, r * 0.42, r * 0.68, r * 0.1, '#e8e4f2', false);
    circ(ctx, r * 0.86, -r * 0.05, r * 0.1, '#ffe9ad'); // lamp
  },
};
