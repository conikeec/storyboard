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

  // A character drawn as a storyboard bust. role marks: engineer (headphones),
  // leader (lanyard and badge), executive (lapels and tie), agent (a terminal with a status eye).
  const bust = (x, base, s, role, { back = false, label = '' } = {}) => {
    if (role === 'agent') return agentFig(x, base, s, label);
    const hy = base - 74 * s;
    let g = '';
    const sh = [[x - 46 * s, base], [x - 42 * s, base - 26 * s], [x - 26 * s, base - 40 * s], [x - 9 * s, base - 45 * s], [x - 7 * s, base - 54 * s]];
    const sh2 = sh.map(([a, b]) => [2 * x - a, b]).reverse();
    g += pen(sh.concat(sh2), { w: 1.4, fill: PAPER });
    g += ell(x, hy, 15 * s, 18 * s, { w: 1.3, fill: PAPER });
    if (back) {
      g += ell(x, hy, 15 * s, 18 * s, { w: 1.2, passes: 1, fill: INK });
    } else {
      g += ell(x - 5.5 * s, hy + 1 * s, 2.2 * s, 3 * s, { w: 1, passes: 1, fill: INK }) + ell(x + 5.5 * s, hy + 1 * s, 2.2 * s, 3 * s, { w: 1, passes: 1, fill: INK });
      g += ln(x - 4 * s, hy + 8 * s, x + 4 * s, hy + 8 * s, { w: 0.9, passes: 1 });
      g += pen([[x - 16 * s, hy + 2 * s], [x - 15 * s, hy - 12 * s], [x - 6 * s, hy - 20 * s], [x + 8 * s, hy - 19 * s], [x + 16 * s, hy - 9 * s], [x + 16 * s, hy + 3 * s], [x + 11 * s, hy - 7 * s], [x + 2 * s, hy - 9 * s], [x - 4 * s, hy - 5 * s], [x - 10 * s, hy - 8 * s], [x - 16 * s, hy + 2 * s]], { w: 1.2, passes: 1, fill: INK, rough: 0.2 });
    }
    if (role === 'engineer') {
      g += arc(x, hy - 2 * s, 19 * s, 21 * s, Math.PI * 1.05, Math.PI * 1.95, { w: 1.6 });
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
  const bubble = (x, y, t, { tail = 'left', max = 24 } = {}) => {
    const lines = wrap(t, max).slice(0, 3), w = Math.min(Math.max(...lines.map((l) => l.length)) * 6.6 + 22, 200), h = lines.length * 15 + 14;
    let g = pen([[x + 8, y], [x + w - 8, y], [x + w, y + 8], [x + w, y + h - 8], [x + w - 8, y + h], [x + 30, y + h],
      ...(tail === 'left' ? [[x + 12, y + h + 12], [x + 20, y + h]] : [[x + w - 12, y + h + 12], [x + w - 24, y + h]]), [x + 8, y + h], [x, y + h - 8], [x, y + 8], [x + 8, y]], { w: 2.2, passes: 1, fill: '#ffffff' });
    lines.forEach((l, i) => { g += text(x + w / 2, y + 18 + i * 15, l, { size: 12, c: INK, weight: 600 }); });
    return g;
  };
  const trail = (x, y, labels = []) => {
    let g = ''; labels.forEach((l, i) => {
      const xx = x + i * 92; g += doc(xx, y, 70, 54, [], {}) + text(xx + 35, y + 72, l, { size: 11, c: INK });
      if (i) g += ln(xx - 22, y + 27, xx, y + 27, { w: 1, passes: 1 });
    }); return g;
  };
  const clock = (x, y, r = 14) => ell(x, y, r, r, { w: 1.1 }) + ln(x, y, x, y - r * 0.6, { w: 1, passes: 1 }) + ln(x, y, x + r * 0.45, y + r * 0.2, { w: 1, passes: 1 });
  return { ...P, bust, screen, phone, laptop, board, doc, card, bubble, trail, clock };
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

// shot: wide | close | insert | over | two
export function drawPanel(beat, cast, { id, seed = 7, portrait = false, width = 0 } = {}) {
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
    if (beat.line) g += K.bubble(156, 10, beat.line, { tail: 'left' });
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
    if (beat.line) g += K.bubble(100, 6, beat.line, { tail: 'left', max: 32 });
  } else { // insert
    g += K.focus(PW / 2, PH / 2, PW, PH, { n: 72, inner: 0.78 });
    g += drawProp(K, beat.prop, 40, 16, 320, 208, 14);
  }
  if (beat.prop && (beat.prop.status === 'blocked' || beat.prop.status === 'error') && shot !== 'close') g += K.burst(shot === 'insert' ? 362 : W - 40, shot === 'insert' ? 40 : 36, 24);
  const title = 'Scene ' + beat.scene + ': ' + (beat.slug || '');
  const desc = [beat.action, beat.line ? 'Line: ' + beat.line : ''].filter(Boolean).join(' ');
  return sheet(id || 'sb' + seed, W, PH, title, desc, g, { cls: 'sb-sketch' });
}
