// Pencil drawing primitives for storyboard panels.
// Deterministic: the same seed draws the same lines, so boards diff cleanly.

export const INK = '#111111';
export const MUTE = '#2f2e2b';
export const PAPER = '#fdfdfc';
export const WASH = '#111111';

export function pencil(seed = 1) {
  let S = seed | 0;
  const rnd = () => {
    S = (S + 1831565813) | 0;
    let t = Math.imul(S ^ (S >>> 15), 1 | S);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const jr = (a) => (rnd() * 2 - 1) * a;
  const f1 = (n) => (Math.round(n * 10) / 10).toString();
  let clipN = 0;

  const pathD = (p) => {
    let d = 'M' + f1(p[0][0]) + ',' + f1(p[0][1]);
    for (let i = 1; i < p.length - 1; i++) {
      const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
      d += ' Q' + f1(p[i][0]) + ',' + f1(p[i][1]) + ' ' + f1(mx) + ',' + f1(my);
    }
    const l = p[p.length - 1];
    return d + ' L' + f1(l[0]) + ',' + f1(l[1]);
  };
  const subdiv = (pts, rough) => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(1, Math.round(L / 12));
      const nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
      for (let k = 0; k < n; k++) { const t = k / n; out.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, nx, ny]); }
    }
    const l = pts[pts.length - 1]; out.push([l[0], l[1], 0, 0]);
    let w = 0;
    return out.map(([x, y, nx, ny]) => { w = w * 0.7 + jr(rough); return [x + nx * w, y + ny * w]; });
  };

  const pen = (pts, { w = 1.7, o = 0.97, passes = 2, rough = 0.55, c = INK, fill = 'none' } = {}) => {
    let s = '';
    for (let k = 0; k < passes; k++) {
      let p = pts.map((q) => [q[0] + jr(k ? 1.1 : 0.5), q[1] + jr(k ? 1.1 : 0.5)]);
      if (p.length >= 2) {
        const a = p[0], b = p[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = 1 + rnd() * 3;
        p[0] = [a[0] - (b[0] - a[0]) / L * e, a[1] - (b[1] - a[1]) / L * e];
        const z = p[p.length - 1], y = p[p.length - 2], L2 = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1, e2 = 1 + rnd() * 3;
        p[p.length - 1] = [z[0] + (z[0] - y[0]) / L2 * e2, z[1] + (z[1] - y[1]) / L2 * e2];
      }
      s += '<path d="' + pathD(subdiv(p, rough)) + '" fill="' + (k === 0 ? fill : 'none') + '" stroke="' + c + '" stroke-width="' + (k ? w * 0.6 : w).toFixed(2) + '" stroke-opacity="' + (k ? o * 0.5 : o).toFixed(2) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    return s;
  };
  const box = (x, y, w, h, o = {}) => pen([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], o);
  const ln = (x1, y1, x2, y2, o) => pen([[x1, y1], [x2, y2]], o);
  const ell = (cx, cy, rx, ry, o = {}, a0 = rnd() * 6.28, sweep = 6.6) => {
    const pts = [];
    for (let i = 0; i <= 36; i++) { const a = a0 + sweep * i / 36, r = 1 + jr(0.025); pts.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); }
    return pen(pts, { passes: 2, rough: 0.25, ...o });
  };
  const arc = (cx, cy, rx, ry, a0, a1, o = {}) => {
    const pts = []; for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    return pen(pts, { rough: 0.3, ...o });
  };
  const arrow = (pts, o = {}) => {
    const a = pts[pts.length - 2], b = pts[pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = 7;
    return pen(pts, { w: 1, passes: 1, ...o }) + pen([[b[0] - h * Math.cos(ang - 0.45), b[1] - h * Math.sin(ang - 0.45)], b, [b[0] - h * Math.cos(ang + 0.45), b[1] - h * Math.sin(ang + 0.45)]], { w: 1, passes: 1 });
  };
  const hatch = (shapeD, bx, by, bw, bh, { ang = 45, gap = 5, o = 0.6, w = 0.9 } = {}) => {
    const id = 'hc' + seed + '-' + (++clipN);
    let s = '<clipPath id="' + id + '"><path d="' + shapeD + '"/></clipPath><g clip-path="url(#' + id + ')">';
    const r = ang * Math.PI / 180, cx = bx + bw / 2, cy = by + bh / 2, R = Math.hypot(bw, bh) / 2 + 6;
    const dx = Math.cos(r), dy = Math.sin(r), px = -dy, py = dx;
    for (let t = -R; t <= R; t += gap + jr(gap * 0.25)) {
      const x0 = cx + px * t, y0 = cy + py * t;
      s += pen([[x0 - dx * R, y0 - dy * R], [x0 + dx * R, y0 + dy * R]], { passes: 1, w: w + jr(0.15), o: o + jr(0.08), rough: 0.35 });
    }
    return s + '</g>';
  };
  const rectD = (x, y, w, h) => 'M' + x + ',' + y + ' H' + (x + w) + ' V' + (y + h) + ' H' + x + ' Z';
  const wash = (x, y, w, h, o = 0.13) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + WASH + '" fill-opacity="' + o + '"/>';
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const text = (x, y, t, { a = 'middle', size = 13, c = MUTE, weight = 400, font = 'Outfit, ui-sans-serif, system-ui, sans-serif' } = {}) =>
    '<text x="' + x + '" y="' + y + '" text-anchor="' + a + '" font-family="' + font + '" font-size="' + size + '" font-weight="' + weight + '" fill="' + c + '" letter-spacing="0.2">' + esc(t) + '</text>';
  // Manga screentone: a halftone dot pattern clipped to a rectangle.
  let toneN = 0;
  const tone = (x, y, w, h, { gap = 5, r = 1.1, o = 0.85 } = {}) => {
    const id = 'tn' + seed + '-' + (++toneN);
    return '<pattern id="' + id + '" width="' + gap + '" height="' + gap + '" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="' + gap / 2 + '" cy="' + gap / 2 + '" r="' + r + '" fill="' + INK + '" fill-opacity="' + o + '"/></pattern><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + id + ')"/>';
  };
  // Focus lines: ink strokes from the frame edge toward a point, leaving the middle clear.
  const focus = (cx, cy, W, H, { n = 46, inner = 0.55 } = {}) => {
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + jr(0.05), R = Math.hypot(W, H);
      const x0 = cx + Math.cos(a) * R, y0 = cy + Math.sin(a) * R;
      const k = inner + rnd() * 0.18, x1 = cx + Math.cos(a) * R * k * 0.5, y1 = cy + Math.sin(a) * R * k * 0.5;
      s += '<path d="M' + f1(x0) + ',' + f1(y0) + ' L' + f1(x1) + ',' + f1(y1) + '" stroke="' + INK + '" stroke-width="' + (0.6 + rnd() * 1.4).toFixed(2) + '" stroke-opacity="0.8" stroke-linecap="round"/>';
    }
    return s;
  };
  // A jagged burst, for the moment something needs a person.
  const burst = (cx, cy, r, label = '!') => {
    const pts = []; for (let i = 0; i <= 22; i++) { const a = (i / 22) * Math.PI * 2, rr = i % 2 ? r * 0.62 : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    return pen(pts, { w: 2, passes: 1, fill: '#ffffff', rough: 0.2 }) + text(cx, cy + r * 0.32, label, { size: r * 0.95, c: INK, weight: 800 });
  };
  const dot = (x, y, r = 4) => ell(x, y, r, r, { w: 0.9, passes: 1, fill: WASH });
  const dots3 = (x, y) => [0, 1, 2].map((i) => ell(x + i * 8, y, 2.2, 2.2, { w: 0.9, passes: 1, fill: WASH })).join('');

  return { rnd, jr, pen, box, ln, ell, arc, arrow, hatch, rectD, wash, text, esc, dot, dots3, tone, focus, burst };
}

// Wrap a drawing in an SVG with the pencil filter. ids must be unique per page.
export function sheet(id, W, H, title, desc, body, { cls = 'sb-sketch', after = '' } = {}) {
  const e = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return '<svg class="' + cls + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="' + id + '-t ' + id + '-d" xmlns="http://www.w3.org/2000/svg">' +
    '<title id="' + id + '-t">' + e(title) + '</title><desc id="' + id + '-d">' + e(desc) + '</desc>' +
    '<defs><filter id="' + id + '-pencil" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.2" xChannelSelector="R" yChannelSelector="G"/></filter></defs>' +
    '<g filter="url(#' + id + '-pencil)">' + body + '</g>' + after + '</svg>';
}
