import {mulberry,poly} from '../references/lib.js';
function highlighter(ctx, x, y, w, h, seed = 3, color = 'rgba(250, 214, 25, 0.86)') {
  const r = mulberry(seed);
  ctx.save();
  ctx.fillStyle = color;
  const pts = [];
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    pts.push([x + u * w + (r() - 0.5) * 10, y + Math.sin(u * 5 + seed) * 5 + (r() - 0.5) * 5]);
  }
  for (let i = n; i >= 0; i--) {
    const u = i / n;
    pts.push([x + u * w + (r()) * 26 * (u > 0.92 ? 3 : 1) + (r() - 0.5) * 10, y + h + Math.sin(u * 4 + seed) * 6 + (r() - 0.5) * 6]);
  }
  poly(ctx, pts); ctx.fill();
  // marker streaks
  ctx.globalAlpha = 0.16; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 12, y + 14 + i * (h - 26) / 4); ctx.lineTo(x + w - 20, y + 12 + i * (h - 26) / 4); ctx.stroke(); }
  ctx.restore();
}

function tornPaper(ctx, x, y, w, h, seed = 5, fill = '#FBF5E6') {
  const r = mulberry(seed);
  const pts = [];
  const amp = 7;
  for (let i = 0; i <= 24; i++) pts.push([x + (i / 24) * w, y + (r() - 0.5) * amp]);
  for (let i = 0; i <= 12; i++) pts.push([x + w + (r() - 0.5) * amp, y + (i / 12) * h]);
  for (let i = 24; i >= 0; i--) pts.push([x + (i / 24) * w, y + h + (r() - 0.5) * amp]);
  for (let i = 12; i >= 0; i--) pts.push([x + (r() - 0.5) * amp, y + (i / 12) * h]);
  poly(ctx, pts);
  ctx.save(); ctx.shadowColor = 'rgba(10,14,18,0.45)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 14; ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  return pts;
}

function tape(ctx, cx, cy, w, h, rot) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = 'rgba(243, 216, 120, 0.82)'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(160,130,50,0.4)'; ctx.lineWidth = 2; ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

export {highlighter,tornPaper,tape};
