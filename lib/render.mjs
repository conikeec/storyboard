// Render a storyboard spec as one self-contained HTML page, or as an embeddable board.
import { drawPanel } from './panel.mjs';
import { check, narratives, index, GOALS, SHOTS } from './check.mjs';

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = (xs) => (xs || []).filter(Boolean);
const SERIES = 'https://chetanconikee.com/';

export const CSS = `
.sb{--ink:#111111;--mute:#3d3c39;--paper:#ffffff;--desk:#f2f0ea;--tape:#ffffff;--rule:#cfccc4;--accent:#af3029;
  --type:"Courier Prime","Courier New",ui-monospace,Menlo,monospace;--sans:Outfit,ui-sans-serif,system-ui,sans-serif;--serif:"Iowan Old Style",Palatino,Georgia,serif;color:var(--ink)}
.sb *{box-sizing:border-box}
.sb-board{display:grid;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr));gap:26px 22px}
.sb-panel{transition:opacity .25s ease;min-width:0}.sb-panel.wide{grid-column:span 2}.sb-panel.wide .sb-frame svg{aspect-ratio:auto}
.sb-frame{background:var(--paper);border:3.5px solid var(--ink);box-shadow:none}
.sb-frame svg{display:block;width:100%;height:auto}
.sb .sb-cap{font-family:var(--type);font-size:13px;line-height:1.45;background:var(--tape);border:2px solid var(--ink);padding:7px 10px;margin:-14px 0 0 12px;position:relative;width:fit-content;max-width:calc(100% - 24px)}
.sb .sb-cap b{font-weight:700;letter-spacing:.02em}
.sb .sb-meta{font-family:var(--sans);font-size:13px;line-height:1.5;margin:8px 2px 0;color:var(--ink)}
.sb-meta .k{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);margin-right:6px}
.sb-meta div{margin:2px 0}
.sb-chip{display:inline-block;border:1px solid var(--rule);border-radius:3px;padding:0 6px;margin:1px 3px 1px 0;font-size:12px;background:var(--paper)}
.sb-chip.meet{border-color:var(--ink)}
.sb .sb-wants{list-style:none;margin:6px 0 0;padding:0}
.sb .sb-wants li{font-family:var(--sans);font-size:13px;line-height:1.45;padding:2px 0 2px 10px;border-left:2px solid var(--rule);margin:3px 0}
.sb-wants li b{font-weight:600}
.sb .sb-panel details{margin:8px 2px 0;font-family:var(--sans);font-size:13px;line-height:1.5}
.sb-panel summary{cursor:pointer;color:var(--accent);font-size:12.5px;letter-spacing:.02em}
.sb .sb-panel details p{margin:6px 0;font-size:13px;line-height:1.5}
.sb-panel details .k{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);display:block}
@media (max-width:720px){.sb-board{grid-template-columns:1fr}}
`;

const PAGE_CSS = `
html{background:var(--desk)}body.sb{margin:0;background:var(--desk);font-family:var(--serif)}
.sb-wrap{max-width:1320px;margin:0 auto;padding:40px 28px 80px}
.sb-kicker{font-family:var(--type);font-size:13px;letter-spacing:.2em;color:var(--mute)}
.sb h1{font-family:var(--serif);font-weight:400;font-size:44px;margin:6px 0 8px;letter-spacing:-.01em}
.sb-premise{font-size:19px;line-height:1.5;max-width:780px;margin:0 0 6px}
.sb-product{font-family:var(--sans);color:var(--mute);font-size:14px;margin:0 0 16px}
.sb-stats{font-family:var(--type);font-size:13px;color:var(--mute)}
.sb-lens{position:sticky;top:0;z-index:5;background:rgba(244,242,236,.94);backdrop-filter:blur(6px);border-bottom:1px solid var(--rule);margin:22px -28px 0;padding:10px 28px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:var(--sans);font-size:13px}
.sb-lens .lab{color:var(--mute);letter-spacing:.1em;text-transform:uppercase;font-size:11px;margin-right:4px}
.sb-lens button{font:inherit;border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:4px 11px;border-radius:999px;cursor:pointer}
.sb-lens button[aria-pressed=true]{background:var(--ink);color:var(--paper)}
.sb-lens .sp{flex:1}
.sb section{margin-top:54px}
.sb h2{font-family:var(--serif);font-weight:400;font-size:28px;margin:0 0 4px}
.sb h2 .n{font-family:var(--type);font-size:14px;color:var(--mute);margin-right:10px;vertical-align:middle}
.sb-lede{font-size:16px;color:var(--mute);margin:0 0 22px;max-width:760px;line-height:1.5}
.sb-table{display:flex;flex-wrap:wrap;gap:18px 16px;padding:22px;background:#efece5;border:1px solid var(--rule)}
.sb-card{background:var(--paper);border:1.3px solid var(--ink);padding:10px 12px 9px;width:200px;font-family:var(--sans);box-shadow:2px 3px 0 rgba(43,42,40,.08)}
.sb-card .kind{font-family:var(--type);font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--mute)}
.sb-card h3{font-family:var(--serif);font-weight:400;font-size:19px;margin:2px 0 4px}
.sb-card p{font-size:13px;line-height:1.4;margin:0 0 6px}
.sb-card .used{font-family:var(--type);font-size:11.5px;color:var(--mute)}
.sb-card.unused{border-style:dashed}
.sb-cast{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:18px}
.sb-person{background:var(--paper);border:1.3px solid var(--ink);padding:14px 16px;font-family:var(--sans);font-size:13.5px;line-height:1.45}
.sb-person header{display:flex;gap:12px;align-items:center;margin-bottom:8px}
.sb-person header svg{width:74px;height:74px;flex:none}
.sb-person h3{font-family:var(--serif);font-weight:400;font-size:22px;margin:0}
.sb-person .role{font-family:var(--type);font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
.sb-person dl{margin:0}.sb-person dt{font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);margin-top:7px}.sb-person dd{margin:1px 0 0}
.sb-sits{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.sb-sit{border-top:2px solid var(--ink);padding-top:8px;font-family:var(--sans);font-size:13.5px;line-height:1.45}
.sb-sit .slug{font-family:var(--type);font-size:12px;color:var(--mute)}
.sb-sit h3{font-family:var(--serif);font-weight:400;font-size:20px;margin:2px 0 6px}
.sb-sit .choice{font-family:var(--serif);font-style:italic;font-size:16px}
.sb-meet table{border-collapse:collapse;font-family:var(--sans);font-size:13.5px;width:100%;background:var(--paper)}
.sb-meet th,.sb-meet td{border-bottom:1px solid var(--rule);padding:9px 10px;text-align:left;vertical-align:top}
.sb-meet th{font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--mute);font-weight:500}
.sb-meet td.dot{text-align:center;font-size:18px}
.sb-meet .pt{font-family:var(--serif);font-size:17px}
.sb-reads{display:grid;grid-template-columns:1fr 1fr;gap:28px}
.sb-read h3{font-family:var(--serif);font-weight:400;font-size:20px;margin:16px 0 4px}
.sb-read p{font-size:15.5px;line-height:1.55;margin:3px 0}
.sb-read .role{font-family:var(--type);font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute)}
.sb-dec{font-size:16px;line-height:1.55}.sb-dec li{margin:6px 0}.sb-dec .sc{font-family:var(--type);font-size:12.5px;color:var(--mute);margin-right:6px}
.sb-open li{font-size:16px;line-height:1.5;margin:8px 0}.sb-open .why{display:block;font-family:var(--sans);font-size:13px;color:var(--mute)}
.sb-foot{margin-top:60px;font-family:var(--sans);font-size:13px;color:var(--mute)}
.sb-foot a{color:var(--ink)}
@media (max-width:900px){.sb-reads{grid-template-columns:1fr}}
@media print{.sb-lens{display:none}html,body.sb{background:#fff}.sb-panel{break-inside:avoid}}
`;

function panelHTML(b, I, i, seed) {
  const chars = list(b.characters);
  const meet = b.meets_at && I.meet[b.meets_at];
  const prims = list(b.primitives).map((p) => '<span class="sb-chip">' + esc((I.prim[p] || {}).name || p) + '</span>').join('');
  const who = chars.map((c) => esc((I.cast[c] || {}).name || c)).join(', ');
  const wants = Object.entries(b.wants || {}).map(([c, w]) => '<li data-char="' + esc(c) + '"><b>' + esc((I.cast[c] || {}).name || c) + '</b> wants: ' + esc(w) + '</li>').join('');
  const sit = I.sit[b.situation];
  return '<article class="sb-panel' + (b.shot === 'wide' ? ' wide' : '') + '" id="sc-' + esc(b.scene) + '" data-chars="' + esc(chars.join(' ')) + '">' +
    '<div class="sb-frame">' + drawPanel(b, I.cast, { id: 'p' + seed + '-' + i, seed: seed + i }) + '</div>' +
    '<p class="sb-cap"><b>Sc. ' + esc(b.scene) + '&nbsp; ' + esc(b.slug || '') + '</b> ' + esc(b.action || '') + (b.line ? ' &ldquo;' + esc(b.line) + '&rdquo;' : '') + '</p>' +
    '<div class="sb-meta">' +
      (sit ? '<div><span class="k">Situation</span>' + esc(sit.name) + (sit.choice ? ': <i>' + esc(sit.choice) + '</i>' : '') + '</div>' : '') +
      '<div><span class="k">In frame</span>' + who + '</div>' +
      (prims ? '<div><span class="k">In play</span>' + prims + '</div>' : '') +
      (meet ? '<div><span class="k">Meet at</span><span class="sb-chip meet">' + esc(meet.name) + '</span></div>' : '') +
    '</div>' +
    (wants ? '<ul class="sb-wants">' + wants + '</ul>' : '') +
    ((b.ask || b.risk || b.decision) ? '<details><summary>Reason with this beat</summary>' +
      (b.ask ? '<p><span class="k">Ask</span>' + esc(b.ask) + '</p>' : '') +
      (b.risk ? '<p><span class="k">Risk</span>' + esc(b.risk) + '</p>' : '') +
      (b.decision ? '<p><span class="k">Decided</span>' + esc(b.decision) + '</p>' : '') +
      (b.shot && SHOTS[b.shot] ? '<p><span class="k">Shot</span>' + esc(SHOTS[b.shot]) + '</p>' : '') +
    '</details>' : '') +
  '</article>';
}

// The board alone, for embedding in a page that has its own styles.
export function renderBoard(spec, { cols = 3, seed = 100, css = true } = {}) {
  const I = index(spec);
  return (css ? '<style>' + CSS + '</style>' : '') + '<div class="sb"><div class="sb-board" style="--cols:' + cols + '">' +
    list(spec.beats).map((b, i) => panelHTML(b, I, i, seed)).join('') + '</div></div>';
}

// The whole storyboard: table, cast, situations, meeting points, board, narratives, decisions, open questions.
export function renderPage(spec, { seed = 100 } = {}) {
  const I = index(spec), { gaps, stats } = check(spec), N = narratives(spec), beats = list(spec.beats);
  const used = (pid) => beats.filter((b) => list(b.primitives).includes(pid)).map((b) => b.scene);
  const castList = list(spec.characters);
  const lensCSS = castList.map((c) =>
    'body[data-lens="' + c.id + '"] .sb-panel:not([data-chars~="' + c.id + '"]){opacity:.22}' +
    'body[data-lens="' + c.id + '"] .sb-wants li:not([data-char="' + c.id + '"]){display:none}' +
    'body[data-lens="' + c.id + '"] .sb-read-char:not([data-char="' + c.id + '"]){opacity:.3}').join('');
  const kinds = { noun: 'thing', verb: 'move', signal: 'signal', gate: 'gate' };
  const table = list(spec.primitives).map((p, i) => {
    const u = used(p.id), rot = ((i * 37) % 7 - 3) * 0.6;
    return '<div class="sb-card' + (u.length ? '' : ' unused') + '" style="transform:rotate(' + rot + 'deg)"><div class="kind">' + esc(kinds[p.kind] || p.kind || 'primitive') + '</div><h3>' + esc(p.name) + '</h3><p>' + esc(p.what || '') + '</p><div class="used">' + (u.length ? 'in Sc. ' + u.join(', ') : 'on no beat yet') + '</div></div>';
  }).join('');
  const cast = castList.map((c, i) => {
    const appears = beats.filter((b) => list(b.characters).includes(c.id)).map((b) => b.scene);
    const wants = GOALS.filter(([k]) => c.wants && c.wants[k]).map(([k, label]) => '<dt>' + label + '</dt><dd>' + esc(c.wants[k]) + '</dd>').join('');
    const pic = drawPanel({ characters: [c.id] }, { [c.id]: c }, { id: 'pt' + i, seed: 900 + i, portrait: true });
    return '<div class="sb-person"><header>' + pic + '<div><div class="role">' + esc(c.role || '') + '</div><h3>' + esc(c.name) + '</h3></div></header><dl>' + wants +
      (c.fears ? '<dt>Afraid of</dt><dd>' + esc(c.fears) + '</dd>' : '') + (c.stops_checking_when ? '<dt>Stops checking when</dt><dd>' + esc(c.stops_checking_when) + '</dd>' : '') +
      '<dt>On the board</dt><dd>' + (appears.length ? 'Sc. ' + appears.join(', ') : 'nowhere yet') + '</dd></dl></div>';
  }).join('');
  const sits = list(spec.situations).map((s) => '<div class="sb-sit"><div class="slug">' + esc(s.when || '') + '</div><h3>' + esc(s.name) + '</h3>' + (s.on_the_table ? '<div>' + esc(s.on_the_table) + '</div>' : '') + (s.choice ? '<div class="choice">' + esc(s.choice) + '</div>' : '') + '</div>').join('');
  const meet = '<table><thead><tr><th>Meeting point</th>' + castList.map((c) => '<th>' + esc(c.name) + '</th>').join('') + '<th>Why they look there</th><th>Must show</th></tr></thead><tbody>' +
    list(spec.schelling_points).map((m) => '<tr><td class="pt">' + esc(m.name) + '</td>' + castList.map((c) => '<td class="dot">' + (list(m.characters).includes(c.id) ? '&#9679;' : '') + '</td>').join('') +
      '<td>' + esc(m.why_there || '') + '</td><td>' + list(m.must_show).map(esc).join('<br>') + '</td></tr>').join('') + '</tbody></table>';
  const reads = '<div class="sb-reads"><div class="sb-read"><h2 style="font-size:22px">By character</h2>' +
    N.byCharacter.map((c) => '<div class="sb-read-char" data-char="' + esc(c.id) + '"><h3>' + esc(c.name) + ' <span class="role">' + esc(c.role || '') + '</span></h3>' + (c.lines.length ? c.lines.map((l) => '<p>' + esc(l) + '</p>').join('') : '<p><i>Not on the board yet.</i></p>') + '</div>').join('') +
    '</div><div class="sb-read"><h2 style="font-size:22px">By situation</h2>' +
    N.bySituation.map((s) => '<div><h3>' + esc(s.name) + ' <span class="role">' + esc(s.when || '') + '</span></h3>' + (s.choice ? '<p><i>' + esc(s.choice) + '</i></p>' : '') + s.lines.map((l) => '<p>' + esc(l) + '</p>').join('') + '</div>').join('') + '</div></div>';
  const decisions = '<ol class="sb-dec">' + N.decisions.map((d) => '<li><span class="sc">Sc. ' + esc(d.scene) + '</span>' + esc(d.decision) + '</li>').join('') + '</ol>';
  const open = gaps.length ? '<ol class="sb-open">' + gaps.map((g) => '<li>' + esc(g.question) + '<span class="why">' + esc(g.where) + ' &middot; ' + esc(g.why) + '</span></li>').join('') + '</ol>' : '<p class="sb-lede">None. Every character appears, every primitive is used, every meeting point is reached, and every beat decides something.</p>';
  const lensButtons = '<button aria-pressed="true" data-lens="">Everyone</button>' + castList.map((c) => '<button aria-pressed="false" data-lens="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('');
  const script = '<script>(function(){var b=document.body,bs=document.querySelectorAll(".sb-lens [data-lens]");bs.forEach(function(x){x.addEventListener("click",function(){b.dataset.lens=x.dataset.lens;bs.forEach(function(y){y.setAttribute("aria-pressed",String(y===x))})})});var r=document.getElementById("sb-reason");r&&r.addEventListener("click",function(){var on=r.getAttribute("aria-pressed")!=="true";r.setAttribute("aria-pressed",String(on));document.querySelectorAll(".sb-panel details").forEach(function(d){d.open=on})})})();</scr' + 'ipt>';
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(spec.title || 'Storyboard') + '</title><style>' + CSS + PAGE_CSS + lensCSS + '</style></head>' +
    '<body class="sb" data-lens=""><div class="sb-wrap">' +
    '<div class="sb-kicker">STORYBOARD</div><h1>' + esc(spec.title || 'Untitled') + '</h1>' +
    (spec.premise ? '<p class="sb-premise">' + esc(spec.premise) + '</p>' : '') + (spec.product ? '<p class="sb-product">' + esc(spec.product) + '</p>' : '') +
    '<div class="sb-stats">' + stats.primitives + ' primitives &middot; ' + stats.characters + ' characters &middot; ' + stats.situations + ' situations &middot; ' + stats.schelling_points + ' meeting points &middot; ' + stats.beats + ' beats &middot; ' + stats.gaps + ' open questions</div>' +
    '<nav class="sb-lens" aria-label="Watch the board as"><span class="lab">Watch as</span>' + lensButtons + '<span class="sp"></span><button id="sb-reason" aria-pressed="false">Show all reasoning</button></nav>' +
    '<section id="table"><h2><span class="n">01</span>On the table</h2><p class="sb-lede">Every primitive, scattered before any screen exists. A dashed card is on no beat yet: find who needs it, or take it off the table.</p><div class="sb-table">' + table + '</div></section>' +
    '<section id="cast"><h2><span class="n">02</span>The cast</h2><p class="sb-lede">Each person carries four wants. The agent carries one.</p><div class="sb-cast">' + cast + '</div></section>' +
    '<section id="situations"><h2><span class="n">03</span>Situations</h2><p class="sb-lede">Moments that hold a choice, with what is on the table when they arrive.</p><div class="sb-sits">' + sits + '</div></section>' +
    '<section id="meet" class="sb-meet"><h2><span class="n">04</span>Where they meet</h2><p class="sb-lede">Places each character would look for the others without being told. Design the meeting there.</p>' + meet + '</section>' +
    '<section id="board"><h2><span class="n">05</span>The board</h2><p class="sb-lede">Read across for the story. Pick a character above to watch it through their eyes. Open a beat to reason with it.</p>' + renderBoard(spec, { cols: 3, seed, css: false }) + '</section>' +
    '<section id="read"><h2><span class="n">06</span>Read it back</h2><p class="sb-lede">The same board, told from each character and from each situation. Where a story stalls, the design does too.</p>' + reads + '</section>' +
    '<section id="decided"><h2><span class="n">07</span>What the board decided</h2>' + decisions + '</section>' +
    '<section id="open"><h2><span class="n">08</span>Open questions</h2>' + open + '</section>' +
    '<footer class="sb-foot">Drawn with storyboard. The method comes from the essay series <a href="' + SERIES + '">Situations, not screens</a>.</footer>' +
    '</div>' + script + '</body></html>';
}
