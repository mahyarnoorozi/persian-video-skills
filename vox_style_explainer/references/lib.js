export const W = 1080, H = 1920;

export const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
export const fa = (s) => String(s).replace(/\d/g, (d) => FA_DIGITS[+d]).replace(/%/g, '٪');

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w = W, h = H, parent) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h; c.className = 'layer';
  (parent || document.getElementById('app')).appendChild(c);
  return c;
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function poly(ctx, pts, close = true) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}

export function text(ctx, str, x, y, o = {}) {
  const { size = 60, weight = 700, font = 'Vazirmatn', fill = '#fff', stroke = null, lw = 0, align = 'center', base = 'middle', dir = 'rtl', alpha = 1, shadow = null, ls = 0 } = o;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px "${font}", sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = base; ctx.direction = dir;
  if (ls) { try { ctx.letterSpacing = ls + 'px'; } catch {} }
  if (shadow) { ctx.shadowColor = shadow.color; ctx.shadowBlur = shadow.blur; ctx.shadowOffsetY = shadow.y || 0; ctx.shadowOffsetX = shadow.x || 0; }
  if (stroke) { ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(str, x, y); }
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function grain(ctx, w, h, alpha = 0.08, seed = 7) {
  const r = mulberry(seed);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * 255 * alpha * 2;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

export function vignette(ctx, w, h, strength = 0.5, inner = 0.45, color = '0,0,0') {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * inner * 0.6, w / 2, h / 2, Math.hypot(w, h) * 0.62);
  g.addColorStop(0, `rgba(${color},0)`);
  g.addColorStop(0.65, `rgba(${color},${strength * 0.35})`);
  g.addColorStop(1, `rgba(${color},${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

// wobbly marker line (hand-drawn)
export function wobbleLine(ctx, x1, y1, x2, y2, o = {}) {
  const { amp = 3, seg = 26, color = '#1c1c1c', lw = 9, r = Math.random, passes = 2, alpha = 1 } = o;
  ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  for (let p = 0; p < passes; p++) {
    ctx.globalAlpha = alpha * (p === 0 ? 1 : 0.6);
    ctx.lineWidth = lw * (p === 0 ? 1 : 0.7);
    ctx.beginPath();
    const n = Math.max(2, Math.ceil(len / seg));
    for (let i = 0; i <= n; i++) {
      const u = i / n, off = (i === 0 || i === n) ? 0 : (r() - 0.5) * 2 * amp;
      const x = x1 + dx * u + nx * off, y = y1 + dy * u + ny * off;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function wobblePath(ctx, pts, o = {}) {
  const { amp = 3, color = '#1c1c1c', lw = 9, r = Math.random, passes = 2, close = false, alpha = 1, seg = 24 } = o;
  ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const P = close ? [...pts, pts[0]] : pts;
  for (let p = 0; p < passes; p++) {
    ctx.globalAlpha = alpha * (p === 0 ? 1 : 0.55);
    ctx.lineWidth = lw * (p === 0 ? 1 : 0.65);
    ctx.beginPath();
    let first = true;
    for (let k = 0; k < P.length - 1; k++) {
      const [x1, y1] = P[k], [x2, y2] = P[k + 1];
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const n = Math.max(1, Math.round(len / seg));
      for (let i = 0; i <= n; i++) {
        if (i === 0 && k > 0) continue;
        const u = i / n, off = (r() - 0.5) * 2 * amp;
        const x = x1 + dx * u + nx * off, y = y1 + dy * u + ny * off;
        if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function wobbleCircle(ctx, cx, cy, rx, ry, o = {}) {
  const { amp = 3, n = 28, r = Math.random, color = '#1c1c1c', lw = 9, passes = 2, alpha = 1, fill = null, rotate = 0 } = o;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rotate;
    const k = 1 + ((r() - 0.5) * 2 * amp) / Math.max(rx, ry);
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  if (fill) { ctx.save(); ctx.fillStyle = fill; poly(ctx, pts); ctx.fill(); ctx.restore(); }
  wobblePath(ctx, pts, { amp, color, lw, r, passes, close: true, alpha, seg: 22 });
}

export function markerArrow(ctx, x1, y1, x2, y2, o = {}) {
  const { color = '#1c1c1c', lw = 8, head = 28, amp = 3, r = Math.random } = o;
  wobbleLine(ctx, x1, y1, x2, y2, { color, lw, amp, r, passes: 1 });
  const a = Math.atan2(y2 - y1, x2 - x1);
  for (const s of [-1, 1]) {
    const ax = x2 - Math.cos(a + s * 0.5) * head, ay = y2 - Math.sin(a + s * 0.5) * head;
    wobbleLine(ctx, x2, y2, ax, ay, { color, lw, amp: amp * 0.6, r, passes: 1 });
  }
}

// radial shading used by meme-face heads
export function radialShade(ctx, cx, cy, rx, ry, base, edge) {
  ctx.save();
  const g = ctx.createRadialGradient(cx - rx * 0.25, cy - ry * 0.3, rx * 0.1, cx, cy, rx * 1.15);
  g.addColorStop(0, base); g.addColorStop(0.72, base); g.addColorStop(1, edge);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export async function loadFonts() {
  if (!document.fonts) return;
  const want = ['700 40px Vazirmatn', '900 40px Vazirmatn', '400 40px Vazirmatn', '700 40px "B612 Mono"', '400 40px "B612 Mono"'];
  for (const f of want) { try { await document.fonts.load(f, 'گنج 123'); } catch {} }
  await document.fonts.ready;
}
