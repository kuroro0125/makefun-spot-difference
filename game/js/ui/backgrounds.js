// Painted panel backdrops: one deterministic scene per theme.bg kind, from the theme palette.
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function lcg(seed) { let s = seed || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function grad(ctx, w, h, top, bottom, split = 1) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top); g.addColorStop(Math.min(1, split), bottom);
  if (split < 1) g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
function hill(ctx, w, y, amp, color, rnd, phase) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 600);
  for (let x = 0; x <= w; x += 40) ctx.lineTo(x, y + Math.sin(x / 150 + phase) * amp + (rnd() - 0.5) * 8);
  ctx.lineTo(w, 600); ctx.closePath(); ctx.fill();
}
function disc(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function stars(ctx, w, h, rnd, n, color = '#fff7d6') {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h * 0.62, r = 1 + rnd() * 2.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
}
function clouds(ctx, rnd, w, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) { const x = 60 + rnd() * (w - 120), y = 42 + rnd() * 110, s = 26 + rnd() * 30;
    ctx.beginPath(); ctx.arc(x, y, s * 0.55, 0, 7); ctx.arc(x + s * 0.6, y + 6, s * 0.42, 0, 7);
    ctx.arc(x - s * 0.6, y + 8, s * 0.4, 0, 7); ctx.fill(); }
}
function texture(ctx, w, h, rnd, color) {
  ctx.strokeStyle = color; ctx.globalAlpha = 0.1; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = rnd() * w, y = rnd() * h, len = 24 + rnd() * 60;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y + (rnd() - 0.5) * 10); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function vignette(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.42, w / 2, h / 2, h * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,14,40,0.28)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

// --- foreground/midground dressing: identical on both panels (same seeded rnd),
// muted so painted objects still pop; grounds the scene instead of floating icons.
function tufts(ctx, rnd, w, y0, y1, n, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.globalAlpha = 0.55;
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = y0 + rnd() * (y1 - y0), s = 7 + rnd() * 9;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x - s * 0.5, y - s, x - s * 0.8, y - s * 1.25);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - s * 1.1, x + s * 0.15, y - s * 1.5);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s * 0.5, y - s, x + s * 0.85, y - s * 1.2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function speckles(ctx, rnd, w, y0, y1, n, color, rMax = 4) {
  ctx.fillStyle = color; ctx.globalAlpha = 0.5;
  for (let i = 0; i < n; i++) {
    ctx.beginPath();
    ctx.ellipse(rnd() * w, y0 + rnd() * (y1 - y0), 2 + rnd() * rMax, 1.4 + rnd() * rMax * 0.55, 0, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function treeLine(ctx, rnd, w, y, color, n = 16) {
  ctx.fillStyle = color; ctx.globalAlpha = 0.5;
  for (let i = 0; i < n; i++) {
    const x = (i + rnd() * 0.7) * (w / n), s = 20 + rnd() * 26;
    ctx.beginPath(); ctx.arc(x, y - s * 0.55, s * 0.62, 0, 7); ctx.fill();
    ctx.fillRect(x - 3, y - s * 0.45, 6, s * 0.5);
  }
  ctx.globalAlpha = 1;
}
function foregroundBand(ctx, w, h, color) {
  ctx.fillStyle = color; ctx.globalAlpha = 0.34;
  ctx.beginPath(); ctx.moveTo(0, h);
  ctx.quadraticCurveTo(w * 0.3, h - 58, w * 0.58, h - 34);
  ctx.quadraticCurveTo(w * 0.85, h - 14, w, h - 40);
  ctx.lineTo(w, h); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
}
function stalls(ctx, rnd, w, theme) {
  // festival market row along the bottom: striped awnings + counters, kept dusky
  for (let i = 0; i < 4; i++) {
    const x = 18 + i * 198, y = 508, sw = 168;
    ctx.fillStyle = 'rgba(38,20,58,0.82)'; ctx.fillRect(x, y + 34, sw, 62);
    ctx.fillStyle = 'rgba(255,231,184,0.20)'; ctx.fillRect(x + 8, y + 44, sw - 16, 26);
    for (let sIdx = 0; sIdx < 6; sIdx++) {
      ctx.fillStyle = sIdx % 2 ? 'rgba(255,243,214,0.75)' : theme.colors[(i + sIdx) % theme.colors.length] + 'bb';
      ctx.beginPath();
      ctx.moveTo(x - 6 + sIdx * (sw + 12) / 6, y + 36);
      ctx.lineTo(x - 6 + (sIdx + 1) * (sw + 12) / 6, y + 36);
      ctx.lineTo(x + 12 + (sIdx + 1) * (sw - 24) / 6, y);
      ctx.lineTo(x + 12 + sIdx * (sw - 24) / 6, y);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffe9ad';
    for (let lIdx = 0; lIdx < 5; lIdx++) disc(ctx, x + 18 + lIdx * 34, y + 57, 3.2, 'rgba(255,233,173,0.9)');
  }
  speckles(ctx, rnd, w, 560, 596, 42, '#ffe9ad', 2.6); // confetti on the plaza
}

export function drawBackground(ctx, theme, w = 800, h = 600, t = 0) {
  const p = theme.palette, rnd = lcg(hash(theme.id + theme.bg));
  const dark = theme.bg === 'night' || theme.bg === 'festival';
  grad(ctx, w, h, p.sky, p.sky2, 0.68);
  switch (theme.bg) {
    case 'hills': case 'garden': case 'mountain': {
      disc(ctx, 672, 92, 46, '#fff3b0'); disc(ctx, 672, 92, 60, 'rgba(255,240,170,0.35)');
      clouds(ctx, rnd, w, 'rgba(255,255,255,0.75)');
      if (theme.bg === 'mountain') {
        ctx.fillStyle = p.ground2; ctx.beginPath();
        ctx.moveTo(0, 430); ctx.lineTo(180, 190); ctx.lineTo(330, 400); ctx.lineTo(500, 150);
        ctx.lineTo(650, 380); ctx.lineTo(800, 230); ctx.lineTo(800, 600); ctx.lineTo(0, 600); ctx.fill();
        ctx.fillStyle = '#ffffff';
        for (const [x, y] of [[180, 190], [500, 150]]) { ctx.beginPath();
          ctx.moveTo(x - 34, y + 44); ctx.lineTo(x, y); ctx.lineTo(x + 34, y + 44);
          ctx.lineTo(x + 12, y + 32); ctx.lineTo(x, y + 46); ctx.lineTo(x - 14, y + 30); ctx.fill(); }
      }
      hill(ctx, w, 400, 34, p.ground2, rnd, 1.2);
      hill(ctx, w, 478, 26, p.ground, rnd, 4.1);
      if (theme.bg === 'garden') { // flower beds + path
        ctx.fillStyle = 'rgba(255,243,214,0.85)'; ctx.beginPath();
        ctx.moveTo(355, 600); ctx.lineTo(395, 470); ctx.lineTo(425, 470); ctx.lineTo(480, 600); ctx.fill();
        for (let i = 0; i < 70; i++) disc(ctx, rnd() * w, 470 + rnd() * 120, 3 + rnd() * 4,
          theme.colors[i % theme.colors.length]);
      }
      treeLine(ctx, rnd, w, 452, p.ink);
      foregroundBand(ctx, w, h, p.ground2);
      tufts(ctx, rnd, w, 500, 592, 44, p.ink);
      speckles(ctx, rnd, w, 492, 594, 36, '#fff3d6', 3.4);
      break;
    }
    case 'sea': case 'harbor': {
      disc(ctx, 110, 88, 42, '#fff3b0'); clouds(ctx, rnd, w, 'rgba(255,255,255,0.8)');
      ctx.fillStyle = p.ground; ctx.fillRect(0, 360, w, 240);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 26; i++) { const y = 385 + rnd() * 195, x = rnd() * w, len = 26 + rnd() * 55;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len / 2, y - 7, x + len, y); ctx.stroke(); }
      ctx.fillStyle = p.ground2; ctx.beginPath(); // sand / shore strip
      ctx.moveTo(0, 600); ctx.quadraticCurveTo(400, 520, 800, 585); ctx.lineTo(800, 600); ctx.fill();
      if (theme.bg === 'harbor') { // pier planks
        ctx.fillStyle = '#8a5a33'; ctx.fillRect(0, 452, w, 26);
        ctx.fillStyle = '#6e4525';
        for (let x = 18; x < w; x += 64) ctx.fillRect(x, 452, 12, 92);
        ctx.strokeStyle = 'rgba(60,35,10,0.5)'; ctx.lineWidth = 2;
        for (let x = 0; x < w; x += 46) { ctx.beginPath(); ctx.moveTo(x, 452); ctx.lineTo(x, 478); ctx.stroke(); }
        // crates + barrels waiting on the pier
        for (const cx of [66, 118, 648, 706]) {
          ctx.fillStyle = '#7a4c22'; ctx.fillRect(cx, 416, 38, 36);
          ctx.strokeStyle = 'rgba(50,28,8,0.65)'; ctx.lineWidth = 3; ctx.strokeRect(cx, 416, 38, 36);
          ctx.beginPath(); ctx.moveTo(cx, 416); ctx.lineTo(cx + 38, 452);
          ctx.moveTo(cx + 38, 416); ctx.lineTo(cx, 452); ctx.stroke();
        }
        for (const bx of [176, 596]) {
          ctx.fillStyle = '#93592a'; ctx.beginPath(); ctx.ellipse(bx, 434, 17, 20, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = 'rgba(50,28,8,0.6)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(bx, 424, 16, 5, 0, 0, 7); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(bx, 444, 16, 5, 0, 0, 7); ctx.stroke();
        }
      }
      // foam waterline + distant sails + foreground shore speckle
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = 0; x <= w; x += 40) ctx.lineTo(x, 362 + Math.sin(x / 55) * 4);
      ctx.stroke();
      for (const [sx, ss] of [[210, 1], [560, 0.75], [688, 0.55]]) {
        ctx.fillStyle = 'rgba(255,248,230,0.85)';
        ctx.beginPath(); ctx.moveTo(sx, 348); ctx.lineTo(sx, 348 - 44 * ss); ctx.lineTo(sx + 30 * ss, 348); ctx.fill();
        ctx.fillStyle = 'rgba(90,50,25,0.8)'; ctx.fillRect(sx - 16 * ss, 348, 52 * ss, 7);
      }
      speckles(ctx, rnd, w, 536, 594, 40, '#ffffff', 3);
      tufts(ctx, rnd, w, 556, 596, 12, p.ink);
      break;
    }
    case 'city': {
      disc(ctx, 690, 84, 38, '#ffe9ad'); clouds(ctx, rnd, w, 'rgba(255,255,255,0.55)');
      for (const [base, col, minH, maxH] of [[470, p.ground2, 150, 300], [540, p.ground, 90, 210]]) {
        let x = -10; ctx.fillStyle = col;
        while (x < w) { const bw = 62 + rnd() * 70, bh = minH + rnd() * (maxH - minH);
          ctx.fillRect(x, base - bh, bw, bh + 130);
          ctx.fillStyle = 'rgba(255,233,173,0.9)';
          for (let wy = base - bh + 16; wy < base - 14; wy += 30)
            for (let wx = x + 10; wx < x + bw - 12; wx += 24)
              if (rnd() > 0.45) ctx.fillRect(wx, wy, 11, 15);
          ctx.fillStyle = col; x += bw + 6; }
      }
      ctx.fillStyle = p.ink; ctx.globalAlpha = 0.35; ctx.fillRect(0, 540, w, 60); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ffe9ad'; ctx.lineWidth = 5; ctx.setLineDash([34, 26]);
      ctx.beginPath(); ctx.moveTo(0, 572); ctx.lineTo(w, 572); ctx.stroke(); ctx.setLineDash([]);
      // street lamps + crosswalk + sidewalk edge in the foreground
      ctx.fillStyle = 'rgba(255,243,214,0.55)';
      for (let x = 36; x < w; x += 86) ctx.fillRect(x, 548, 44, 9);
      for (const lx of [92, 400, 708]) {
        ctx.strokeStyle = 'rgba(30,20,45,0.85)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(lx, 556); ctx.lineTo(lx, 448);
        ctx.quadraticCurveTo(lx, 428, lx + 34, 428); ctx.stroke();
        disc(ctx, lx + 40, 434, 17, 'rgba(255,233,173,0.4)');
        disc(ctx, lx + 40, 434, 9, '#ffe9ad');
      }
      speckles(ctx, rnd, w, 520, 594, 26, '#ffffff', 2.6);
      break;
    }
    case 'forest': {
      disc(ctx, 120, 84, 40, '#fff3b0');
      hill(ctx, w, 420, 30, p.ground2, rnd, 2);
      for (let i = 0; i < 15; i++) { const x = rnd() * w, y = 300 + rnd() * 90, s = 44 + rnd() * 40;
        ctx.fillStyle = i % 2 ? p.ground2 : p.accent;
        ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x - s * 0.42, y); ctx.lineTo(x + s * 0.42, y); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x, y - s * 0.72); ctx.lineTo(x - s * 0.5, y + s * 0.34);
        ctx.lineTo(x + s * 0.5, y + s * 0.34); ctx.fill(); }
      hill(ctx, w, 500, 20, p.ground, rnd, 5);
      // sun shafts, fallen log, fern foreground
      ctx.fillStyle = 'rgba(255,240,170,0.13)';
      for (const sx of [150, 360, 580]) {
        ctx.beginPath(); ctx.moveTo(sx, 60); ctx.lineTo(sx + 54, 60);
        ctx.lineTo(sx + 190, 600); ctx.lineTo(sx + 70, 600); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(96,58,28,0.85)';
      ctx.beginPath(); ctx.ellipse(618, 562, 118, 19, -0.05, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(214,178,128,0.9)';
      ctx.beginPath(); ctx.ellipse(508, 558, 17, 15, 0, 0, 7); ctx.fill();
      foregroundBand(ctx, w, h, p.ink);
      tufts(ctx, rnd, w, 502, 594, 58, p.ink);
      speckles(ctx, rnd, w, 506, 594, 30, '#ffe9ad', 3);
      break;
    }
    case 'desert': {
      disc(ctx, 640, 104, 54, '#ffd166'); disc(ctx, 640, 104, 76, 'rgba(255,209,102,0.3)');
      hill(ctx, w, 380, 46, p.ground2, rnd, 0.6);
      hill(ctx, w, 480, 34, p.ground, rnd, 3.4);
      ctx.strokeStyle = 'rgba(160,95,30,0.45)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const y = 440 + rnd() * 140;
        ctx.beginPath(); ctx.moveTo(rnd() * 500, y); ctx.quadraticCurveTo(420, y - 16, 560 + rnd() * 220, y); ctx.stroke(); }
      // distant mesas, scattered rocks, dry foreground tufts
      ctx.fillStyle = p.ground2; ctx.globalAlpha = 0.55;
      ctx.fillRect(36, 292, 190, 92); ctx.fillRect(566, 268, 220, 116);
      ctx.globalAlpha = 1;
      for (let i = 0; i < 12; i++) {
        const rx = rnd() * w, ry = 500 + rnd() * 82, rs = 8 + rnd() * 16;
        ctx.fillStyle = 'rgba(146,92,52,0.75)';
        ctx.beginPath(); ctx.ellipse(rx, ry, rs, rs * 0.55, 0, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,231,184,0.5)';
        ctx.beginPath(); ctx.ellipse(rx - rs * 0.25, ry - rs * 0.22, rs * 0.5, rs * 0.24, 0, 0, 7); ctx.fill();
      }
      foregroundBand(ctx, w, h, p.ground2);
      tufts(ctx, rnd, w, 522, 594, 26, '#8a5a1d');
      speckles(ctx, rnd, w, 496, 594, 34, '#fff3d6', 2.8);
      break;
    }
    case 'snow': {
      disc(ctx, 118, 86, 38, '#fff7d6'); clouds(ctx, rnd, w, 'rgba(255,255,255,0.85)');
      hill(ctx, w, 400, 30, p.ground2, rnd, 1.8);
      hill(ctx, w, 492, 22, p.ground, rnd, 4.6);
      stars(ctx, w, h, rnd, 90, 'rgba(255,255,255,0.95)');
      treeLine(ctx, rnd, w, 468, p.ink, 13);
      // snow drifts + a trail of footprints in the foreground
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (const [dx, dr] of [[110, 150], [420, 190], [700, 160]]) {
        ctx.beginPath(); ctx.ellipse(dx, 606, dr, 42, 0, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(140,170,210,0.55)';
      for (let i = 0; i < 9; i++) {
        ctx.beginPath();
        ctx.ellipse(150 + i * 62, 548 + (i % 2) * 17 + Math.sin(i) * 6, 11, 5.5, 0.5, 0, 7);
        ctx.fill();
      }
      speckles(ctx, rnd, w, 500, 594, 30, '#ffffff', 2.4);
      break;
    }
    case 'night': {
      stars(ctx, w, h, rnd, 130);
      disc(ctx, 668, 96, 44, '#fff3c4'); disc(ctx, 648, 84, 38, p.sky); // crescent bite
      hill(ctx, w, 430, 32, p.ground2, rnd, 2.4);
      hill(ctx, w, 510, 20, p.ground, rnd, 0.4);
      for (let i = 0; i < 26; i++) disc(ctx, rnd() * w, 420 + rnd() * 160, 2.4, '#ffe9ad'); // fireflies
      treeLine(ctx, rnd, w, 492, '#12081f', 15);
      // picket fence across the midground
      ctx.fillStyle = 'rgba(18,8,31,0.8)';
      ctx.fillRect(0, 522, w, 7); ctx.fillRect(0, 546, w, 7);
      for (let x = 12; x < w; x += 44) {
        ctx.beginPath(); ctx.moveTo(x, 562); ctx.lineTo(x, 510); ctx.lineTo(x + 7, 500);
        ctx.lineTo(x + 14, 510); ctx.lineTo(x + 14, 562); ctx.closePath(); ctx.fill();
      }
      foregroundBand(ctx, w, h, '#12081f');
      tufts(ctx, rnd, w, 548, 596, 30, '#0d0518');
      break;
    }
    case 'room': {
      grad(ctx, w, h, p.sky, p.sky2, 0.72);
      // wallpaper dots
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let y = 26; y < 430; y += 46) for (let x = 24 + ((y / 46) % 2) * 23; x < w; x += 46)
        { ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); }
      // window with curtains
      ctx.fillStyle = '#bfe8ff'; ctx.fillRect(548, 52, 196, 240);
      disc(ctx, 692, 108, 27, '#fff3b0');
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath(); ctx.arc(600, 230, 24, 0, 7); ctx.arc(632, 238, 18, 0, 7); ctx.arc(570, 240, 16, 0, 7); ctx.fill();
      ctx.strokeStyle = '#7c4f16'; ctx.lineWidth = 10; ctx.strokeRect(548, 52, 196, 240);
      ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(646, 52); ctx.lineTo(646, 292);
      ctx.moveTo(548, 172); ctx.lineTo(744, 172); ctx.stroke();
      ctx.fillStyle = p.accent;
      ctx.beginPath(); ctx.moveTo(532, 40); ctx.quadraticCurveTo(578, 170, 540, 308); ctx.lineTo(586, 308);
      ctx.quadraticCurveTo(572, 170, 584, 40); ctx.fill();
      ctx.beginPath(); ctx.moveTo(760, 40); ctx.quadraticCurveTo(716, 170, 754, 308); ctx.lineTo(708, 308);
      ctx.quadraticCurveTo(722, 170, 710, 40); ctx.fill();
      // picture frame on wall
      ctx.fillStyle = '#8a5a1d'; ctx.fillRect(64, 70, 150, 112);
      ctx.fillStyle = '#cfe8c8'; ctx.fillRect(76, 82, 126, 88);
      disc(ctx, 112, 112, 16, '#ffd166');
      ctx.fillStyle = '#5da85d'; ctx.beginPath(); ctx.moveTo(76, 170);
      ctx.quadraticCurveTo(140, 118, 202, 170); ctx.closePath(); ctx.fill();
      // floor boards + rug
      ctx.fillStyle = p.ground; ctx.fillRect(0, 432, w, 168);
      ctx.strokeStyle = 'rgba(90,50,15,0.45)'; ctx.lineWidth = 3;
      for (let y = 462; y < 600; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.fillStyle = p.accent; ctx.beginPath(); ctx.ellipse(400, 532, 255, 52, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,243,214,0.75)'; ctx.beginPath(); ctx.ellipse(400, 532, 205, 38, 0, 0, 7); ctx.fill();
      ctx.fillStyle = p.accent; ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.ellipse(400, 532, 150, 26, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      // wall shelf with books + jars, baseboard, potted plant on the floor
      ctx.fillStyle = '#7c4f16'; ctx.fillRect(252, 196, 218, 12);
      ctx.fillRect(272, 208, 10, 26); ctx.fillRect(436, 208, 10, 26);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = theme.colors[i % theme.colors.length];
        const bh = 40 + (i % 3) * 9;
        ctx.fillRect(264 + i * 21, 196 - bh, 16, bh);
      }
      for (const jx of [442, 462]) {
        ctx.fillStyle = 'rgba(255,248,230,0.85)';
        ctx.beginPath(); ctx.ellipse(jx, 178, 9, 15, 0, 0, 7); ctx.fill();
        ctx.fillStyle = p.accent; ctx.fillRect(jx - 7, 160, 14, 6);
      }
      ctx.fillStyle = 'rgba(90,50,15,0.65)'; ctx.fillRect(0, 420, w, 13);
      ctx.fillStyle = '#b5563c';
      ctx.beginPath(); ctx.moveTo(84, 540); ctx.lineTo(150, 540); ctx.lineTo(140, 592); ctx.lineTo(94, 592);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
        ctx.beginPath(); ctx.moveTo(117, 542);
        ctx.quadraticCurveTo(117 + Math.sin(a) * 44, 500, 117 + Math.sin(a) * 66, 462 + Math.abs(a) * 34);
        ctx.stroke();
      }
      speckles(ctx, rnd, w, 452, 594, 18, '#5a320f', 2.4);
      break;
    }
    case 'festival': {
      stars(ctx, w, h, rnd, 80);
      disc(ctx, 104, 84, 36, '#fff3c4'); disc(ctx, 90, 74, 31, p.sky);
      hill(ctx, w, 500, 18, p.ground, rnd, 1);
      // bunting strings with lanterns
      for (let row = 0; row < 3; row++) {
        const y0 = 54 + row * 74;
        ctx.strokeStyle = 'rgba(255,243,214,0.8)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-10, y0); ctx.quadraticCurveTo(400, y0 + 88, 810, y0 - 8); ctx.stroke();
        for (let i = 0; i < 11; i++) {
          const u = (i + 0.5) / 11, x = -10 + u * 820;
          const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (y0 + 88) + u * u * (y0 - 8);
          const col = theme.colors[(i + row * 3) % theme.colors.length];
          if ((i + row) % 2) { disc(ctx, x, y + 17, 13, col); disc(ctx, x, y + 17, 19, col + '44');
            ctx.fillStyle = '#ffe9ad'; ctx.fillRect(x - 4, y + 2, 8, 5); }
          else { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 13, y + 2);
            ctx.lineTo(x + 13, y + 2); ctx.lineTo(x, y + 30); ctx.fill(); }
        }
      }
      // ferris-wheel silhouette behind the stalls + plaza ground
      ctx.strokeStyle = 'rgba(255,231,184,0.30)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(668, 300, 118, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(668, 300, 84, 0, 7); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(668, 300);
        ctx.lineTo(668 + Math.cos(a) * 118, 300 + Math.sin(a) * 118); ctx.stroke();
        disc(ctx, 668 + Math.cos(a) * 118, 300 + Math.sin(a) * 118, 11,
          theme.colors[i % theme.colors.length] + '88');
      }
      ctx.beginPath(); ctx.moveTo(668, 300); ctx.lineTo(612, 512);
      ctx.moveTo(668, 300); ctx.lineTo(724, 512); ctx.stroke();
      ctx.fillStyle = 'rgba(24,12,40,0.55)'; ctx.fillRect(0, 500, w, 100);
      stalls(ctx, rnd, w, theme);
      break;
    }
    default: hill(ctx, w, 470, 26, p.ground, rnd, 2);
  }
  texture(ctx, w, h, rnd, dark ? '#ffffff' : p.ink);
  vignette(ctx, w, h);
}
