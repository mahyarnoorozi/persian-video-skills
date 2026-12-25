// Output-pixel coordinates throughout. Browser-side helpers; no framework dependency.
export const family = 'VideoQA Vazirmatn';
const urls = {
  400: new URL('./fonts/Vazirmatn-Regular.ttf', import.meta.url),
  700: new URL('./fonts/Vazirmatn-Bold.ttf', import.meta.url),
  900: new URL('./fonts/Vazirmatn-Black.ttf', import.meta.url),
};
const faces = new Map();
export async function loadFa(weights = [400, 700, 900]) {
  for (const weight of weights) {
    if (!Object.hasOwn(urls, weight)) throw Error(`Unavailable weight ${weight}`);
    if (!faces.has(+weight)) {
      const face = new FontFace(family, `url("${urls[weight].href}")`, {weight: String(weight)});
      await face.load();
      document.fonts.add(face);
      faces.set(+weight, face);
    }
    const used = await document.fonts.load(`${weight} 48px "${family}"`, 'گچ‌پژوهی، یک ۱۲۳٫۴٪');
    if (!used.includes(faces.get(+weight))) throw Error(`Unmatched font face ${weight}`);
  }
  await document.fonts.ready;
}

// Apply only to editable display copy. For verbatim quotations preserve the source.
export function faCopy(s) {
  return s.normalize('NFC').replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[0-9٠-٩]/g, ch => '۰۱۲۳۴۵۶۷۸۹'[ch.charCodeAt(0) & 15])
    .replace(/(\p{Nd})\.(?=\p{Nd})/gu, '$1٫').replace(/(\p{Nd}),(?=\p{Nd})/gu, '$1٬')
    .replace(/%/g, '٪').replace(/\?/g, '؟').replace(/;/g, '؛').replace(/,/g, '،');
}

// [x, y, width, height]. Insets are conservative defaults, not platform guarantees.
export const isBox = b => Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0;
export const contains = ([x,y,w,h], [a,b,u,v]) => a >= x-1e-6 && b >= y-1e-6 && a+u <= x+w+1e-6 && b+v <= y+h+1e-6;
export const hits = ([x,y,w,h], [a,b,u,v], gap = 0) => x < a+u+gap && a < x+w+gap && y < b+v+gap && b < y+h+gap;
export const roles = {title: [56,84,2], caption: [42,58,2], label: [34,46,1], metric: [46,82,1], source: [30,36,1]};
export function zones(width, height, insets) {
  if (![width,height].every(n => Number.isInteger(n) && n > 0)) throw Error('Missing output dimensions');
  const portrait = height > width, square = height === width;
  const margins = insets ?? (portrait ? [.08,.10,.12,.18] : square ? [.07,.08,.07,.12] : [.06,.06,.06,.09])
    .map((r,i) => Math.ceil(r * (i % 2 ? height : width)));
  if (!Array.isArray(margins) || margins.length !== 4 || !margins.every(n => Number.isFinite(n) && n > 0)) throw Error('Invalid insets: left, top, right, bottom (px)');
  const [x,y,r,b] = margins, w = width-x-r, h = height-y-b;
  const scale = Math.min(width,height)/1080, gap = Math.ceil(18*scale);
  const ch = Math.ceil(204*scale), th = Math.ceil(232*scale);
  if (h < ch+th+3*gap || w < 250*scale) throw Error('Insufficient safe area');
  const range = role => {
    if (!Object.hasOwn(roles,role)) throw Error(`Unknown role: ${role}`);
    const [lo,hi,lines] = roles[role];
    return [Math.ceil(lo*scale),Math.max(Math.ceil(lo*scale),Math.floor(hi*scale)),lines];
  };
  return {scale, gap, range, safe:[x,y,w,h], title:[x,y,w,th],
    subject:[x,y+th+gap,w,h-th-ch-2*gap], caption:[x,y+h-ch,w,ch]};
}
export const zoneFor = (z, role) => role === 'caption' ? z.caption : role === 'title' ? z.title : z.safe;
export function chooseSlot(candidates, bounds, occupied, gap) {
  if (!isBox(bounds) || !occupied.every(isBox) || !Number.isFinite(gap) || gap < 0) throw Error('Invalid obstacle or gap');
  return candidates.find(b => isBox(b) && contains(bounds,b) && !occupied.some(o => hits(o,b,gap))) ?? null;
}
export function transformed([x,y,w,h], m) {
  const pts = [[x,y],[x+w,y],[x,y+h],[x+w,y+h]];
  const xs = pts.map(([u,v]) => m.a*u + m.c*v + m.e);
  const ys = pts.map(([u,v]) => m.b*u + m.d*v + m.f);
  const l = Math.min(...xs), t = Math.min(...ys);
  return [l,t,Math.max(...xs)-l,Math.max(...ys)-t];
}

// localPoint is a THREE.Vector3 relative to the actual animated object.
// Reject out-of-frustum points. Test scene occlusion separately, before placing leaders.
export function project(object, localPoint, camera, width, height) {
  object.updateWorldMatrix(true,false);
  camera.updateWorldMatrix(true,false);
  const p = object.localToWorld(localPoint.clone()).applyMatrix4(camera.matrixWorldInverse);
  if (camera.isPerspectiveCamera && p.z >= 0) return null;
  p.applyMatrix4(camera.projectionMatrix);
  if (![p.x,p.y,p.z].every(v => Number.isFinite(v) && Math.abs(v) <= 1)) return null;
  return [(p.x+1)*width/2,(1-p.y)*height/2];
}

// Unicode coverage shared by the three bundled 33.003 faces, from fc-query.
const cmap = '20-7e a0-17f 18f 192 1a0-1a1 1af-1b0 1f0 1fa-1ff 218-21b 237 259 2bc 2c6-2c7 2c9 2d8-2dd 2f3 300-301 303 309 30f 323 60c-60d 610-612 615 61b 61f 621-63a 63d 640-658 65a-65b 660-671 674 679 67c 67e 681 685-686 688-689 691 693 695-696 698 69a 6a0-6a1 6a4 6a9-6ad 6af 6b5 6ba 6bc-6be 6c0-6c3 6c6-6d0 6d2-6d5 6dc-6de 6e9 6f0-6f9 762-763 2000-2015 2017-201e 2020-2022 2025-2027 202a-2030 2032-2033 2039-203a 203c 2044 2074 207f 20a3-20a4 20a6-20ac 20b1 20b9-20ba 20bc-20bd 2105 2113 2116 2122 2126 212e 215b-215e 2202 2206 220e-220f 2211-2212 2215 221a 221e 222b 2248 2260 2264-2265 25ca 25cc fb01-fb04 fb50-fb51 fb56-fb59 fb66-fb6d fb7a-fb7d fb88-fb95 fb9e-fb9f fba5 fba7-fbb1 fbbf-fbc0 fbd3-fbdc fbde-fbdf fbe2-fbe3 fbe8-fbe9 fbfc-fbff fd3e-fd3f fdf2 fdfc fe70-fe74 fe76-fefc feff fffc-fffd'
  .split(' ').map(pair => pair.split('-').map(n => parseInt(n,16)));
export function assertCoverage(s) {
  for (const ch of s) {
    if (/[\u2066-\u2069\n]/u.test(ch)) continue;
    const n = ch.codePointAt(0);
    if (n === 0xfffd || !cmap.some(([a,b=a]) => n>=a && n<=b)) throw Error(`Unsupported glyph U+${n.toString(16)}: ${ch}`);
  }
}
function variants(text, count) {
  const manual = text.split('\n');
  if (manual.length > count || manual.some(s => !s.trim())) throw Error('Invalid explicit line break');
  const out = [manual];
  if (count > 1 && manual.length === 1) {
    let depth = 0;
    for (let i=1; i<text.length-1; ++i) {
      if (/[\u2066-\u2068]/.test(text[i-1])) depth++;
      if (text[i-1] === '\u2069') depth--;
      if (text[i] !== ' ' || depth) continue;
      const a = text.slice(0,i), b = text.slice(i+1);
      if (!a.trim() || !b.trim() || /[«(\[‌]$/u.test(a) || /^[‌،؛؟!.:»\])٪]/u.test(b)) continue;
      if (/\p{Nd}$/u.test(a) && /^(?:کیلومتر|متر|درصد|میلیون|میلیارد|هزار|تومان|ریال|سال|ثانیه|کیلوگرم|ساعت|دقیقه)(?: |$)/u.test(b)) continue;
      out.push([a,b]);
    }
  }
  return out;
}
function setup(ctx,weight,px,dir='rtl') {
  if(!['rtl','ltr'].includes(dir))throw Error('Invalid writing direction');
  const face=faces.get(weight);
  if (face?.status !== 'loaded' || !document.fonts.has(face)) throw Error(`Call await loadFa() for ${weight}`);
  ctx.font = `${weight} ${px}px "${family}"`;
  ctx.direction = dir; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing='0px'; ctx.wordSpacing='0px'; ctx.lineJoin='round';
}

// Try complete shaped lines, never individual characters. Center by ink, not baseline.
export function fitFa(ctx, cue, slot, z, options={}) {
  const {id,text,role}=cue, [lo,hi,maxLines] = z.range(role);
  const {weight=700, max=hi, min=lo, outline=0, pad=Math.ceil(6*z.scale), align='center'}=options;
  if (!isBox(slot) || !Number.isInteger(max) || !Number.isInteger(min) || max>hi || min<lo || min>max ||
      ![outline,pad].every(n=>Number.isFinite(n)&&n>=0) || !['right','center'].includes(align)) throw Error(`Invalid slot or type range: ${id}`);
  assertCoverage(text);
  const [x,y,w,h]=slot, inset=pad+outline/2;
  const linesets=variants(text,maxLines);
  ctx.save();
  try {
    for (let px=max; px>=min; --px) {
      setup(ctx,weight,px,options.dir);
      const gap=Math.ceil(px*.28)+outline;
      const measure=s=>{
        const m=ctx.measureText(s);
        const l=Math.max(m.actualBoundingBoxLeft,m.width/2), r=Math.max(m.actualBoundingBoxRight,m.width/2);
        const a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent;
        if (!(l+r>0 && a+d>0)) throw Error(`No real ink metrics: ${id}`);
        return {s,l,r,a,d,w:l+r,h:a+d};
      };
      const proposals=[];
      for (const strings of linesets) {
        const lines=strings.map(measure), widths=lines.map(m=>m.w);
        const bw=Math.max(...widths)+2*inset, bh=lines.reduce((n,m)=>n+m.h,0)+(lines.length-1)*gap+2*inset;
        if (bw<=w && bh<=h) proposals.push({lines,bw,bh,score:Math.max(...widths)-Math.min(...widths)});
        if (proposals.length && lines.length===1) break;
      }
      if (!proposals.length) continue;
      const {lines,bw,bh}=proposals.sort((a,b)=>a.score-b.score)[0];
      const left=align==='center'? x+(w-bw)/2 : x+w-bw, top=y+(h-bh)/2;
      let pen=top+inset;
      const runs=lines.map(m=>{
        const bx=align==='center'?x+(w-m.w)/2+m.l:x+w-inset-m.r;
        const run=[m.s,bx,pen+m.a]; pen+=m.h+gap; return run;
      });
      return {id,text,role,px,weight,outline,runs,dir:options.dir??'rtl',box:[left,top,bw,bh],slot};
    }
  } finally {ctx.restore();}
  throw Error(`${id}: no fit; reflow, move the label or split the cue at an aligned boundary`);
}

// Use on an output-resolution Canvas. Include outer cards/chips in footprint.
export function drawFa(ctx, fit, {fill='#fff',stroke='#101621',footprint=fit.box}={}) {
  if (!isBox(footprint) || !contains(footprint,fit.box)) throw Error(`Clipped card: ${fit.id}`);
  ctx.save();
  try {
    setup(ctx,fit.weight,fit.px,fit.dir);
    if (!(ctx.globalAlpha>0)) throw Error(`Invisible text: ${fit.id}`);
    ctx.fillStyle=fill; ctx.strokeStyle=stroke; ctx.lineWidth=fit.outline || 1;
    for (const run of fit.runs) {
      if (fit.outline) ctx.strokeText(...run);
      ctx.fillText(...run);
    }
    const m=ctx.getTransform();
    if (m.a*m.d-m.b*m.c<=0) throw Error(`Mirrored/collapsed text: ${fit.id}`);
    const largest = Math.sqrt((m.a*m.a+m.b*m.b+m.c*m.c+m.d*m.d+Math.hypot(m.a*m.a+m.b*m.b-m.c*m.c-m.d*m.d,2*(m.a*m.c+m.b*m.d)))/2);
    return {id:fit.id,text:fit.text,role:fit.role,dir:ctx.direction,font:family,weight:fit.weight,
      px:fit.px,lines:fit.runs.length,method:'canvas',box:transformed(footprint,m),ink:transformed(fit.box,m),
      slot:transformed(fit.slot,m),scale:largest,minScale:(m.a*m.d-m.b*m.c)/largest};
  } finally {ctx.restore();}
}

// A plain, untransformed DOM text wrapper (one cue/face) or a single SVG <text>.
// For perspective, animated scale or stroke, supply actual scale bounds and padding.
export function measureElement(el, cue, slot, {pad=0, card, scale=1, minScale=scale}={}) {
  const style=getComputedStyle(el), isSVG=el instanceof SVGTextElement;
  const name=style.fontFamily.split(',')[0].trim().replace(/^['"]|['"]$/g,'');
  const px=parseFloat(style.fontSize), weight=Number(style.fontWeight);
  if (!el.isConnected || el.getClientRects().length===0 || el.textContent!==cue.text || style.visibility!=='visible' ||
      Number(style.opacity)<=0 || !Number.isFinite(pad) || pad<0) throw Error(`Invisible/altered element: ${cue.id}`);
  let ink,lines;
  if (isSVG) {
    const r=el.getBBox();
    ink=transformed([r.x,r.y,r.width,r.height],el.getScreenCTM());
    lines=1; // use one cue per SVG baseline or measure line groups explicitly
  } else {
    const range=document.createRange(); range.selectNodeContents(el);
    const rect=range.getBoundingClientRect();
    ink=[rect.x,rect.y,rect.width,rect.height];
    lines=new Set([...range.getClientRects()].filter(b=>b.width>0).map(r=>Math.round(r.top))).size;
    if (el.scrollWidth>el.clientWidth+1 || el.scrollHeight>el.clientHeight+1) throw Error(`Overflow: ${cue.id}`);
  }
  ink=[ink[0]-pad,ink[1]-pad,ink[2]+pad*2,ink[3]+pad*2];
  return {id:cue.id,text:el.textContent,role:cue.role,method:isSVG?'svg':'dom',dir:style.direction,
    font:name,weight,px,scale,minScale,lines,ink,slot,box:card??ink};
}
