// Juice: particle bursts and floating score text, drawn in panel coordinates.
export class Bursts {
  constructor() { this.items = []; }
  add(x, y, color = '#f2cf7e') {
    const parts = [];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
      const sp = 90 + Math.random() * 190;
      parts.push({ vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, r: 3 + Math.random() * 5 });
    }
    this.items.push({ x, y, color, parts, born: performance.now() });
  }
  draw(ctx) {
    const now = performance.now();
    this.items = this.items.filter((b) => now - b.born < 750);
    for (const b of this.items) {
      const dt = (now - b.born) / 1000, fade = 1 - dt / 0.75;
      for (const p of b.parts) {
        ctx.save(); ctx.globalAlpha = Math.max(0, fade);
        ctx.beginPath();
        ctx.arc(b.x + p.vx * dt, b.y + p.vy * dt + 260 * dt * dt, p.r * fade + 0.5, 0, 7);
        ctx.fillStyle = b.color; ctx.fill(); ctx.restore();
      }
      ctx.save(); ctx.globalAlpha = fade * 0.8;
      ctx.beginPath(); ctx.arc(b.x, b.y, 18 + dt * 130, 0, 7);
      ctx.strokeStyle = b.color; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    }
  }
}

export class FloatTexts {
  constructor() { this.items = []; }
  add(x, y, text, color = '#0d7a6e', size = 34) { this.items.push({ x, y, text, color, size, born: performance.now() }); }
  draw(ctx) {
    const now = performance.now();
    this.items = this.items.filter((f) => now - f.born < 1100);
    for (const f of this.items) {
      const dt = (now - f.born) / 1000, fade = 1 - dt / 1.1;
      ctx.save(); ctx.globalAlpha = Math.max(0, fade);
      ctx.font = `900 ${f.size || 34}px Georgia, serif`; ctx.textAlign = 'center';
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,248,230,0.95)';
      const y = f.y - dt * 74;
      ctx.strokeText(f.text, f.x, y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, y);
      ctx.restore();
    }
  }
}
