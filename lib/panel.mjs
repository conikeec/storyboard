// Compose one storyboard panel from a beat: shot grammar, characters, props.
import { pencil, sheet, INK, MUTE, PAPER } from './draw.mjs';

export const PW = 400, PH = 240, WW = 820;

export function wrap(t, max) {
  const words = String(t || '').split(/\s+/).filter(Boolean), out = [];
  let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > max) { if (cur) out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) out.push(cur);
  return out;
}

export function kit(seed) {
  const P = pencil(seed);
  const { pen, box, ln, ell, arc, hatch, rectD, wash, text, dot, dots3 } = P;

  const f = (n) => (Math.round(n * 10) / 10).toString();
  // Straight-edged ink shape (manga hair and frames need sharp points, not pencil curves).
  const poly = (pts, { fill = 'none', w = 1.3, c = INK, smooth = false } = {}) => {
    let d = 'M' + f(pts[0][0]) + ',' + f(pts[0][1]);
    if (smooth) { for (let i = 1; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; d += ' Q' + f(p[0]) + ',' + f(p[1]) + ' ' + f((p[0] + q[0]) / 2) + ',' + f((p[1] + q[1]) / 2); } }
    else for (let i = 1; i < pts.length; i++) d += ' L' + f(pts[i][0]) + ',' + f(pts[i][1]);
    return '<path d="' + d + ' Z" fill="' + fill + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="miter" stroke-miterlimit="6"/>';
  };
  const HAIR = {
    engineer: (x, y, s) => [[-17, 8], [-19, -6], [-23, -12], [-15, -17], [-16, -26], [-6, -23], [-1, -31], [5, -23], [15, -27], [14, -17], [22, -12], [18, -4], [18, 8], [14, -2], [12, 3], [9, -5], [5, 2], [2, -6], [-2, 3], [-5, -6], [-9, 2], [-12, -4], [-14, 2]].map(([a, b]) => [x + a * s, y + b * s]),
    leader: (x, y, s) => [[-17, 7], [-18, -10], [-12, -21], [0, -25], [11, -22], [18, -11], [17, 9], [14, -1], [12, 2], [7, -7], [-3, -4], [-10, 4], [-11, -5], [-14, 3]].map(([a, b]) => [x + a * s, y + b * s]),
    executive: (x, y, s) => [[-16, 2], [-17, -10], [-10, -21], [2, -24], [12, -21], [17, -10], [16, 2], [14, -6], [6, -10], [-2, -8], [-4, -12], [-10, -8], [-14, -4]].map(([a, b]) => [x + a * s, y + b * s]),
  };
  // the white highlight band across inked hair
  const shine = (x, y, s) => '<path d="M' + f(x - 9 * s) + ',' + f(y + 2 * s) + ' Q' + f(x - 5 * s) + ',' + f(y - 2 * s) + ' ' + f(x - 1 * s) + ',' + f(y - 1 * s) + ' M' + f(x + 2 * s) + ',' + f(y - 1.5 * s) + ' Q' + f(x + 5 * s) + ',' + f(y - 2 * s) + ' ' + f(x + 8 * s) + ',' + f(y) + '" fill="none" stroke="#ffffff" stroke-width="' + (1.5 * Math.max(s, 0.6)).toFixed(2) + '" stroke-linecap="round"/>';
  // Katakana sound effect, outlined in white so it sits on any tone, with a small English gloss.
  const JP = "'Hiragino Sans','Hiragino Kaku Gothic ProN','Yu Gothic','Noto Sans JP','Noto Sans CJK JP',sans-serif";
  const sfx = (x, y, jp, en = '', { size = 30, rot = -8, vertical = false, invert = false } = {}) =>
    '<g transform="rotate(' + rot + ' ' + f(x) + ' ' + f(y) + ')" aria-hidden="true">' +
    (vertical ? [...jp] : [jp]).map((ch, i) => '<text x="' + f(x) + '" y="' + f(y + i * size * 1.02) + '" text-anchor="middle" font-family="' + JP + '" font-size="' + size + '" font-weight="900" fill="' + (invert ? '#ffffff' : INK) + '" stroke="' + (invert ? INK : '#ffffff') + '" stroke-width="' + (size * 0.17).toFixed(1) + '" stroke-linejoin="round" paint-order="stroke" letter-spacing="1">' + P.esc(ch) + '</text>').join('') +
    (en ? '<text x="' + f(x) + '" y="' + f(vertical ? y + size * (jp.length + 0.6) : y + size * 0.5) + '" text-anchor="middle" font-family="Outfit, ui-sans-serif, sans-serif" font-size="9.5" font-style="italic" font-weight="600" fill="' + INK + '" stroke="#ffffff" stroke-width="2.6" paint-order="stroke">' + P.esc(en) + '</text>' : '') + '</g>';
  const sweat = (x, y, r = 1) => '<path d="M' + f(x) + ',' + f(y) + ' C' + f(x + 4.5 * r) + ',' + f(y + 6 * r) + ' ' + f(x + 5 * r) + ',' + f(y + 11 * r) + ' ' + f(x) + ',' + f(y + 12 * r) + ' C' + f(x - 5 * r) + ',' + f(y + 11 * r) + ' ' + f(x - 4.5 * r) + ',' + f(y + 6 * r) + ' ' + f(x) + ',' + f(y) + ' Z" fill="#ffffff" stroke="' + INK + '" stroke-width="1.4"/>';
  const sparkle = (x, y, r = 7) => poly([[x, y - r], [x + r * 0.22, y - r * 0.22], [x + r, y], [x + r * 0.22, y + r * 0.22], [x, y + r], [x - r * 0.22, y + r * 0.22], [x - r, y], [x - r * 0.22, y - r * 0.22]], { fill: INK, w: 0.8 });

  // A character drawn as a storyboard bust. role marks: engineer (headphones),
  // leader (lanyard and badge), executive (lapels and tie), agent (a terminal with a status eye).
  const bust = (x, base, s, role, { back = false, label = '' } = {}) => {
    if (role === 'agent') return agentFig(x, base, s, label);
    const hy = base - 74 * s;
    let g = '';
    const lw = (v) => (v * Math.max(s, 0.55)).toFixed(2);
    const sh = [[x - 46 * s, base], [x - 42 * s, base - 26 * s], [x - 26 * s, base - 40 * s], [x - 9 * s, base - 45 * s], [x - 7 * s, base - 54 * s]];
    const sh2 = sh.map(([a, b]) => [2 * x - a, b]).reverse();
    g += pen(sh.concat(sh2), { w: 1.4, fill: PAPER });
    g += ln(x - 5 * s, hy + 15 * s, x - 6 * s, base - 50 * s, { w: 1.1, passes: 1 }) + ln(x + 5 * s, hy + 15 * s, x + 6 * s, base - 50 * s, { w: 1.1, passes: 1 });
    if (back) {
      g += poly([[x - 17 * s, hy + 14 * s], [x - 19 * s, hy - 4 * s], [x - 12 * s, hy - 19 * s], [x, hy - 23 * s], [x + 12 * s, hy - 19 * s], [x + 19 * s, hy - 4 * s], [x + 17 * s, hy + 14 * s], [x + 11 * s, hy + 10 * s], [x + 6 * s, hy + 19 * s], [x + 1 * s, hy + 11 * s], [x - 5 * s, hy + 19 * s], [x - 9 * s, hy + 10 * s]], { fill: INK, w: lw(1.3) });
      g += shine(x, hy - 12 * s, s);
    } else {
      // manga face: round brow, tapering to a pointed chin
      g += poly([[x - 15 * s, hy - 6 * s], [x - 15 * s, hy + 5 * s], [x - 13 * s, hy + 11 * s], [x - 9 * s, hy + 16 * s], [x - 3 * s, hy + 20 * s], [x, hy + 21 * s], [x + 3 * s, hy + 20 * s], [x + 9 * s, hy + 16 * s], [x + 13 * s, hy + 11 * s], [x + 15 * s, hy + 5 * s], [x + 15 * s, hy - 6 * s], [x + 10 * s, hy - 17 * s], [x, hy - 20 * s], [x - 10 * s, hy - 17 * s]], { fill: PAPER, w: lw(1.3), smooth: true });
      g += poly(HAIR[role] ? HAIR[role](x, hy, s) : HAIR.engineer(x, hy, s), { fill: INK, w: lw(1.2) });
      g += shine(x, hy - 15 * s, s);
      if (role === 'executive') {
        // the glint: opaque lenses, no eyes, two white glare strokes
        for (const sx of [-1, 1]) {
          const ex = x + sx * 6.6 * s, ey = hy + 5 * s;
          g += '<rect x="' + (ex - 5.6 * s).toFixed(1) + '" y="' + (ey - 4.4 * s).toFixed(1) + '" width="' + (11.2 * s).toFixed(1) + '" height="' + (8.4 * s).toFixed(1) + '" rx="' + (2 * s).toFixed(1) + '" fill="#ffffff" stroke="' + INK + '" stroke-width="' + lw(1.5) + '"/>';
          g += '<path d="M' + (ex - 3 * s).toFixed(1) + ',' + (ey + 3 * s).toFixed(1) + ' L' + (ex + 1 * s).toFixed(1) + ',' + (ey - 3.4 * s).toFixed(1) + ' M' + (ex + 0.4 * s).toFixed(1) + ',' + (ey + 3.2 * s).toFixed(1) + ' L' + (ex + 2.8 * s).toFixed(1) + ',' + (ey - 0.6 * s).toFixed(1) + '" stroke="' + INK + '" stroke-opacity="0.45" stroke-width="' + lw(0.8) + '" stroke-linecap="round"/>';
        }
        g += ln(x - 1 * s, hy + 4 * s, x + 1 * s, hy + 4 * s, { w: 1, passes: 1 });
      } else {
        for (const sx of [-1, 1]) {
          const ex = x + sx * 6.4 * s, ey = hy + 5.5 * s;
          g += '<path d="M' + (ex - 4.2 * s).toFixed(1) + ',' + (ey - 2.6 * s).toFixed(1) + ' Q' + ex.toFixed(1) + ',' + (ey - 6 * s).toFixed(1) + ' ' + (ex + 4.2 * s).toFixed(1) + ',' + (ey - 2.8 * s).toFixed(1) + '" fill="none" stroke="' + INK + '" stroke-width="' + lw(2) + '" stroke-linecap="round"/>';
          g += '<ellipse cx="' + ex.toFixed(1) + '" cy="' + (ey + 0.4 * s).toFixed(1) + '" rx="' + (2.9 * s).toFixed(1) + '" ry="' + (3.9 * s).toFixed(1) + '" fill="' + INK + '"/>';
          g += '<circle cx="' + (ex - 1.1 * s).toFixed(1) + '" cy="' + (ey - 1.2 * s).toFixed(1) + '" r="' + (1.15 * s).toFixed(1) + '" fill="#ffffff"/><circle cx="' + (ex + 1.1 * s).toFixed(1) + '" cy="' + (ey + 2 * s).toFixed(1) + '" r="' + (0.55 * s).toFixed(1) + '" fill="#ffffff"/>';
        }
      }
      g += '<path d="M' + (x + 0.6 * s).toFixed(1) + ',' + (hy + 10 * s).toFixed(1) + ' l' + (-1.2 * s).toFixed(1) + ',' + (1.8 * s).toFixed(1) + '" stroke="' + INK + '" stroke-width="' + lw(0.9) + '" stroke-linecap="round"/>';
      g += '<path d="M' + (x - 2.6 * s).toFixed(1) + ',' + (hy + 15 * s).toFixed(1) + ' Q' + x.toFixed(1) + ',' + (hy + 16.2 * s).toFixed(1) + ' ' + (x + 2.6 * s).toFixed(1) + ',' + (hy + 15 * s).toFixed(1) + '" fill="none" stroke="' + INK + '" stroke-width="' + lw(1) + '" stroke-linecap="round"/>';
    }
    if (role === 'engineer') {
      const band = 'M' + f(x - 20 * s) + ',' + f(hy - 1 * s) + ' Q' + f(x - 19 * s) + ',' + f(hy - 24 * s) + ' ' + f(x) + ',' + f(hy - 24 * s) + ' Q' + f(x + 19 * s) + ',' + f(hy - 24 * s) + ' ' + f(x + 20 * s) + ',' + f(hy - 1 * s);
      g += '<path d="' + band + '" fill="none" stroke="' + INK + '" stroke-width="' + (3.4 * Math.max(s, 0.55)).toFixed(1) + '" stroke-linecap="round"/><path d="' + band + '" fill="none" stroke="#ffffff" stroke-width="' + (0.9 * Math.max(s, 0.55)).toFixed(1) + '" stroke-linecap="round"/>';
      g += box(x - 21 * s, hy - 4 * s, 6 * s, 12 * s, { w: 1.1, passes: 1, fill: INK }) + box(x + 15 * s, hy - 4 * s, 6 * s, 12 * s, { w: 1.1, passes: 1, fill: INK });
    }
    if (role === 'leader') {
      g += pen([[x - 10 * s, base - 46 * s], [x, base - 24 * s], [x + 10 * s, base - 46 * s]], { w: 1, passes: 1 });
      g += box(x - 6 * s, base - 24 * s, 12 * s, 15 * s, { w: 1, passes: 1, fill: PAPER }) + ln(x - 3 * s, base - 18 * s, x + 3 * s, base - 18 * s, { w: 0.8, passes: 1 });
    }
    if (role === 'executive') {
      g += pen([[x - 9 * s, base - 46 * s], [x - 3 * s, base - 18 * s], [x - 16 * s, base]], { w: 1.1, passes: 1 });
      g += pen([[x + 9 * s, base - 46 * s], [x + 3 * s, base - 18 * s], [x + 16 * s, base]], { w: 1.1, passes: 1 });
      g += pen([[x, base - 44 * s], [x - 3 * s, base - 34 * s], [x, base - 12 * s], [x + 3 * s, base - 34 * s], [x, base - 44 * s]], { w: 0.9, passes: 1, fill: INK });
    }
    if (label) g += text(x, base + 14, label, { size: 11.5 });
    return g;
  };

  const agentFig = (x, base, s, label) => {
    let g = '';
    const w = 64 * s, h = 46 * s, y = base - 70 * s;
    g += box(x - w / 2, y, w, h, { w: 1.4, fill: PAPER });
    g += ln(x - w / 2, y + 9 * s, x + w / 2, y + 9 * s, { w: 0.8, passes: 1 });
    g += text(x - w / 2 + 8 * s, y + 30 * s, '>_', { a: 'start', size: 13 * s, c: INK, font: 'ui-monospace, Menlo, monospace' });
    g += dot(x + w / 2 - 10 * s, y + 25 * s, 4 * s);
    g += ln(x + w / 2 - 14 * s, y, x + w / 2 - 6 * s, y - 14 * s, { w: 1.2, passes: 1 }) + '<circle cx="' + f(x + w / 2 - 6 * s) + '" cy="' + f(y - 16 * s) + '" r="' + f(3 * s) + '" fill="' + INK + '"/>' + sparkle(x + w / 2 + 4 * s, y - 22 * s, 5 * s);
    g += ln(x, y + h, x, base - 10 * s, { w: 1.2, passes: 1 }) + ln(x - 16 * s, base - 10 * s, x + 16 * s, base - 10 * s, { w: 1.2, passes: 1 });
    if (label) g += text(x, base + 14, label, { size: 11.5 });
    return g;
  };

  // A screen with a status line and a few lines of content.
  const screen = (x, y, w, h, lines = [], { status = '', title = '', size = 11.5 } = {}) => {
    let g = box(x, y, w, h, { w: 2, fill: '#ffffff' });
    g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="16" fill="' + INK + '"/>';
    if (title) g += text(x + 8, y + 12, title, { a: 'start', size: 10.5, c: '#ffffff' });
    if (status === 'working') g += [0, 1, 2].map((i) => '<circle cx="' + (x + w - 30 + i * 8) + '" cy="' + (y + 8) + '" r="2.3" fill="#fff"/>').join('');
    if (status === 'blocked' || status === 'error' || status === 'done') g += '<circle cx="' + (x + w - 12) + '" cy="' + (y + 8) + '" r="4" fill="#fff"/>';
    const max = Math.max(10, Math.floor((w - 16) / (size * 0.56)));
    let yy = y + 18 + size * 1.5;
    for (const l of lines) for (const seg of wrap(l, max)) { if (yy > y + h - 6) break; g += text(x + 9, yy, seg, { a: 'start', size, c: INK }); yy += size * 1.45; }
    return g;
  };
  const phone = (x, y, s, lines = [], opts = {}) => {
    let g = box(x, y, 66 * s, 116 * s, { w: 1.3, fill: PAPER }) + ln(x + 26 * s, y + 108 * s, x + 40 * s, y + 108 * s, { w: 0.8, passes: 1 });
    g += screen(x + 6 * s, y + 10 * s, 54 * s, 90 * s, lines, opts).replace(/font-size="11.5"/g, 'font-size="10"');
    return g;
  };
  const laptop = (x, y, w, lines, opts) => screen(x, y, w, w * 0.62, lines, opts) + pen([[x - 12, y + w * 0.62 + 6], [x + w + 12, y + w * 0.62 + 6], [x + w + 4, y + w * 0.62], [x - 4, y + w * 0.62], [x - 12, y + w * 0.62 + 6]], { w: 1, passes: 1 });
  const board = (x, y, w, h, cols = [], { title = '' } = {}) => {
    let g = box(x, y, w, h, { w: 1.3, fill: PAPER });
    if (title) g += text(x + 8, y + 14, title, { a: 'start', size: 10.5 });
    const n = Math.max(cols.length, 1), cw = (w - 16) / n;
    cols.forEach((c, i) => {
      const cx = x + 8 + i * cw;
      g += text(cx + cw / 2, y + 32, c.name, { size: 10.5, c: INK });
      for (let k = 0; k < (c.cards || 0); k++) {
        const cy = y + 40 + k * 20; if (cy + 15 > y + h) break;
        g += box(cx + 4, cy, cw - 10, 15, { w: 0.9, passes: 1, fill: PAPER });
        if ((c.flag || []).includes(k)) g += dot(cx + cw - 14, cy + 7.5, 3);
      }
    });
    return g;
  };
  const doc = (x, y, w, h, lines = [], { title = '', size = 11.5 } = {}) => {
    let g = pen([[x, y], [x + w - 14, y], [x + w, y + 14], [x + w, y + h], [x, y + h], [x, y]], { w: 1.3, fill: PAPER }) + pen([[x + w - 14, y], [x + w - 14, y + 14], [x + w, y + 14]], { w: 0.9, passes: 1 });
    if (title) g += text(x + 12, y + 24, title, { a: 'start', size: size + 1, c: INK, weight: 600 });
    let yy = y + (title ? 30 + size * 2 : 24); const max = Math.max(10, Math.floor((w - 34) / (size * 0.56)));
    for (const l of lines) wrap(l, max).forEach((seg, i) => { if (yy > y + h - 6) return; if (!i) g += pen([[x + 12, yy - 4], [x + 16, yy], [x + 22, yy - 8]], { w: 1, passes: 1 }); g += text(x + 30, yy, seg, { a: 'start', size, c: INK }); yy += size * 1.5; });
    return g;
  };
  const card = (x, y, w, h, question, options = [], { size = 12 } = {}) => {
    let g = box(x, y, w, h, { w: 1.4, fill: PAPER });
    let yy = y + 12 + size * 1.3; for (const seg of wrap(question, Math.floor((w - 24) / (size * 0.56)))) { g += text(x + 12, yy, seg, { a: 'start', size, c: INK, weight: 600 }); yy += size * 1.35; }
    const n = Math.max(options.length, 1), gap = 10, ow = (w - 20 - gap * (n - 1)) / n, osz = Math.max(10.5, size - 2), oh = osz * 4.2, oy = y + h - oh - 10;
    options.forEach((o, i) => {
      const ox = x + 10 + i * (ow + gap);
      g += box(ox, oy, ow, oh, { w: 1, passes: 1, fill: PAPER });
      const segs = wrap(o, Math.floor((ow - 12) / (osz * 0.56))).slice(0, 3);
      let y2 = oy + oh / 2 - (segs.length - 1) * osz * 0.65 + osz * 0.35;
      for (const seg of segs) { g += text(ox + ow / 2, y2, seg, { size: osz, c: INK }); y2 += osz * 1.3; }
    });
    return g;
  };
  // Manga balloon: an ellipse with a pointed tail, lettered in caps.
  const bubble = (x, y, t, { tail = 'left', max = 24 } = {}) => {
    const lines = wrap(String(t).toUpperCase(), max).slice(0, 3);
    const w = Math.min(Math.max(...lines.map((l) => l.length)) * 7.1 + 16, 214), h = lines.length * 13.5 + 8;
    const cx = x + w / 2, cy = y + h / 2, rx = w / 2 + 10, ry = h / 2 + 8;
    const bx = cx + (tail === 'left' ? -1 : 1) * rx * 0.42, by = cy + ry * 0.7;
    const tip = [cx + (tail === 'left' ? -1 : 1) * rx * 0.78, cy + ry + 14];
    let g = '<ellipse cx="' + f(cx) + '" cy="' + f(cy) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" fill="#ffffff" stroke="' + INK + '" stroke-width="2.2"/>';
    g += '<path d="M' + f(bx - 7) + ',' + f(by) + ' L' + f(tip[0]) + ',' + f(tip[1]) + ' L' + f(bx + 7) + ',' + f(by) + '" fill="#ffffff" stroke="' + INK + '" stroke-width="2.2" stroke-linejoin="miter"/>';
    g += '<path d="M' + f(bx - 5.6) + ',' + f(by - 1.5) + ' L' + f(bx + 5.6) + ',' + f(by - 1.5) + ' L' + f(bx) + ',' + f(by + 4) + ' Z" fill="#ffffff"/>';
    const y0 = cy - (lines.length - 1) * 6.75 + 4;
    lines.forEach((l, i) => { g += text(cx, y0 + i * 13.5, l, { size: 11, c: INK, weight: 700 }); });
    return g;
  };
  const trail = (x, y, labels = []) => {
    let g = ''; labels.forEach((l, i) => {
      const xx = x + i * 92; g += doc(xx, y, 70, 54, [], {}) + text(xx + 35, y + 72, l, { size: 11, c: INK });
      if (i) g += ln(xx - 22, y + 27, xx, y + 27, { w: 1, passes: 1 });
    }); return g;
  };
  const clock = (x, y, r = 14) => ell(x, y, r, r, { w: 1.1 }) + ln(x, y, x, y - r * 0.6, { w: 1, passes: 1 }) + ln(x, y, x + r * 0.45, y + r * 0.2, { w: 1, passes: 1 });
  return { ...P, poly, bust, screen, phone, laptop, board, doc, card, bubble, trail, clock, sfx, sweat, sparkle, shine };
}

// Draw the prop a beat names. prop: { kind, title, lines, status, options, cols }
function drawProp(K, prop, x, y, w, h, size) {
  if (!prop) return '';
  const lines = prop.lines || [];
  prop = size ? { ...prop, size } : prop;
  switch (prop.kind) {
    case 'phone': return K.phone(x + w / 2 - 33 * (h / 120), y, h / 120, lines, prop);
    case 'laptop': return K.laptop(x, y, w, lines, prop);
    case 'board': return K.board(x, y, w, h, prop.cols || [], prop);
    case 'doc': return K.doc(x, y, w, h, lines, prop);
    case 'card': return K.card(x, y, w, h, prop.title || '', prop.options || [], prop);
    case 'trail': return K.trail(x + 10, y + 30, lines);
    case 'clock': return K.clock(x + w / 2, y + h / 2, Math.min(w, h) / 3);
    default: return K.screen(x, y, w, h, lines, prop);
  }
}

// The sound a beat makes, in katakana with an English gloss. beat.sfx overrides: { jp, en } or false.
export function soundFor(beat) {
  if (beat.sfx === false) return null;
  if (beat.sfx) return typeof beat.sfx === 'string' ? [beat.sfx, ''] : [beat.sfx.jp, beat.sfx.en || ''];
  const p = beat.prop || {}, sh = beat.shot || 'wide';
  if (p.kind === 'phone') return ['ブルッ', 'bzzt'];
  if (p.status === 'blocked' || p.status === 'error') return ['ピコン!', 'ping'];
  if (sh === 'over') return ['カタカタ', 'tap tap'];
  if (sh === 'insert' && p.kind === 'card') return ['ゴゴゴ', 'rumble'];
  if (sh === 'insert') return ['ドン', 'dun'];
  if (sh === 'two') return ['キッ', 'resolve'];
  if (sh === 'wide' && p.kind === 'trail') return ['シーン', 'quiet'];
  if (sh === 'wide') return ['ザワ ザワ', 'murmur'];
  return ['スッ', 'swish'];
}

// Slanted manga gutters: each panel gets a slightly different cut, fixed by its scene number.
function frameFor(beat, W, H) {
  const n = Math.abs(parseInt(beat.scene, 10) || 0) % 5, t = 2.5;
  const cut = [[0, 0, 0, 0], [0, 12, 0, 0], [0, 0, 12, 0], [10, 0, 0, 0], [0, 0, 0, 10]][n];
  return [[t, t + cut[0]], [W - t, t + cut[1]], [W - t, H - t - cut[2]], [t, H - t - cut[3]]];
}

// shot: wide | close | insert | over | two
export function drawPanel(beat, cast, { id, seed = 7, portrait = false, width = 0, frame = true } = {}) {
  const K = kit(seed);
  if (portrait) {
    const c = (beat.characters || []).map((x) => cast[x]).filter(Boolean)[0];
    return sheet(id, 100, 100, c ? c.name : 'portrait', c ? c.name + ', ' + (c.role || '') : '', c ? K.bust(50, 104, 0.88, c.role || 'other') : '', { cls: 'sb-portrait' });
  }
  const who = (beat.characters || []).map((c) => cast[c]).filter(Boolean);
  const role = (c) => c.role || 'other';
  const shot = beat.shot || 'wide';
  let g = '';
  const W = width || (shot === 'wide' ? WW : PW);
  if (shot === 'wide') {
    g += K.tone(0, 0, W, 92, { gap: 6, r: 1.15 }) + K.ln(0, 92, W, 92, { w: 1.6, passes: 1 });
    const n = who.length || 1;
    // characters on the left two-thirds, the prop on the right, like an establishing shot
    if (W >= 600) {
      g += drawProp(K, beat.prop, W - 330, 22, 290, 160, 12);
      const span = W - 380, step = span / (n + 1);
      who.forEach((c, i) => { g += K.bust(20 + step * (i + 1), 196, 0.74, role(c), { label: c.name }); });
    } else {
      g += drawProp(K, beat.prop, W / 2 - 90, 18, 180, 110);
      const step = W / (n + 1);
      who.forEach((c, i) => { g += K.bust(step * (i + 1), 200, 0.6, role(c), { label: c.name }); });
    }
  } else if (shot === 'close') {
    const c = who[0];
    g += K.focus(92, 150, PW, PH, { n: 54, inner: 0.5 }) + '<ellipse cx="92" cy="170" rx="120" ry="140" fill="#ffffff"/>';
    if (c) g += K.bust(92, 236, 1.22, role(c));
    g += drawProp(K, beat.prop, 190, 70, 190, 150);
    if (beat.line) g += K.bubble(162, 16, beat.line, { tail: 'left', max: 22 });
    if (c && ((beat.prop || {}).kind === 'phone' || (beat.prop || {}).status === 'blocked')) g += K.sweat(122, 116, 1.15) + K.sweat(133, 132, 0.7);
  } else if (shot === 'over') {
    const c = who[0];
    g += K.tone(0, 0, PW, PH, { gap: 7, r: 0.9, o: 0.6 });
    g += drawProp(K, beat.prop, 150, 24, 230, 150);
    if (c) g += K.bust(92, 262, 1.35, role(c), { back: true });
    if (beat.line) g += K.bubble(200, 186, beat.line, { tail: 'left', max: 30 });
  } else if (shot === 'two') {
    const [a, b] = who;
    g += K.tone(0, 150, PW, 90, { gap: 6, r: 1 });
    if (a) g += K.bust(70, 236, 0.95, role(a), { label: a.name });
    if (b) g += K.bust(330, 236, 0.95, role(b), { label: b.name });
    g += drawProp(K, beat.prop, 135, 78, 130, 128, 11);
    if (beat.line) g += K.bubble(96, 14, beat.line, { tail: 'left', max: 30 });
  } else { // insert
    if ((beat.prop || {}).kind === 'card') {
      // beta: a black ground with white speed lines, for the moment that weighs the most
      g += '<rect width="' + PW + '" height="' + PH + '" fill="' + INK + '"/>' + K.focus(PW / 2, PH / 2, PW, PH, { n: 80, inner: 0.7 }).replace(/stroke="#111111"/g, 'stroke="#ffffff"');
    } else g += K.focus(PW / 2, PH / 2, PW, PH, { n: 72, inner: 0.78 });
    g += drawProp(K, beat.prop, 40, 16, 320, 208, 14);
  }
  if (beat.prop && (beat.prop.status === 'blocked' || beat.prop.status === 'error') && shot !== 'close') g += K.burst(shot === 'insert' ? 362 : W - 40, shot === 'insert' ? 40 : 36, 24);
  if (shot === 'wide' && (beat.prop || {}).kind === 'trail') g += K.sparkle(W - 352, 40, 8) + K.sparkle(W - 60, 30, 6) + K.sparkle(W - 200, 152, 5);
  const fx = soundFor(beat);
  if (fx) {
    const beta = shot === 'insert' && (beat.prop || {}).kind === 'card';
    if (beta) g += K.sfx(21, 44, fx[0], '', { size: 26, rot: 0, vertical: true, invert: true });
    else {
      const at = { close: [60, 54, 30, -10], over: [76, 52, 30, -8], insert: [72, 184, 34, -12], two: [356, 62, 28, 8], wide: W >= 600 ? [150, 56, 30, -6] : [70, 48, 26, -8] }[shot] || [60, 50, 28, -8];
      g += K.sfx(at[0], at[1], fx[0], fx[1], { size: at[2], rot: at[3] });
    }
  }
  const title = 'Scene ' + beat.scene + ': ' + (beat.slug || '');
  const desc = [beat.action, beat.line ? 'Line: ' + beat.line : ''].filter(Boolean).join(' ');
  const sid = id || 'sb' + seed;
  if (!frame) return sheet(sid, W, PH, title, desc, g, { cls: 'sb-sketch' });
  const pts = frameFor(beat, W, PH), pp = pts.map((p) => p.join(',')).join(' ');
  const body = '<clipPath id="' + sid + '-clip"><polygon points="' + pp + '"/></clipPath><g clip-path="url(#' + sid + '-clip)"><polygon points="' + pp + '" fill="#ffffff"/>' + g + '</g>';
  return sheet(sid, W, PH, title, desc, body, { cls: 'sb-sketch', after: '<polygon points="' + pp + '" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linejoin="miter"/>' });
}
