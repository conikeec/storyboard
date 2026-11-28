#!/usr/bin/env node
// storyboard MCP server: the storyboard method, its questions, the essays behind it,
// and tools that check and render storyboards. stdio, newline-delimited JSON-RPC, no dependencies.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { MOVEMENTS, RULES, QUESTIONS, AUDIENCE, LENSES, SHOT_GRAMMAR, methodText, skeleton, boardMap } from '../lib/method.mjs';
import { check, narratives } from '../lib/check.mjs';
import { renderPage, renderBoard } from '../lib/render.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const EXAMPLE = join(ROOT, 'examples', 'auth-migration.storyboard.json');
const SPEC_DOC = readFileSync(join(ROOT, 'references', 'spec.md'), 'utf8');
const VERSION = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version;

const INSTRUCTIONS = [
  'storyboard helps design agentic products the way directors design films: before anything is built.',
  'Reach for it whenever someone is designing, reviewing or naming an interaction between people and agents: a new agent feature, an approval flow, a status view, a report, an escalation, a handoff between engineers, leaders and executives. Use it even when you think you know the answer.',
  'Run the method in six movements: scatter the primitives, cast the characters, set the situations, find where they meet, board the beats, read it back. Call storyboard_method once at the start, then question_bank for the movement you are in.',
  'Ask the person one question at a time and wait for the answer. Never answer for them. Voice every character: ask them to answer as the engineer, the leader, the executive, and the agent.',
  'Ground design claims in the essays. Call design_lenses to find the lens for the current movement, and read_lens to read the essay itself before quoting it. Link every lens you lean on.',
  'Keep the storyboard as JSON (see the spec resource). After each movement, call check_storyboard and turn its gaps into your next questions. When the board has beats, call render_storyboard and give the person the file path so they can open it, watch it as each character, and reason with each beat.',
  'Show the board as well as describing it. When you summarize, quote the beats by scene number.',
].join('\n\n');

const S = { type: 'object' };
const TOOLS = [
  { name: 'storyboard_method', description: 'The storyboard method: six movements, the shot grammar, and the rules for asking. Call once at the start of a design session.', inputSchema: { ...S, properties: {} } },
  { name: 'question_bank', description: 'Socratic questions for one movement, optionally for one audience (engineer, leader, executive, agent). Ask them one at a time.', inputSchema: { ...S, properties: { movement: { type: 'string', enum: MOVEMENTS.map((m) => m.id) }, audience: { type: 'string', enum: Object.keys(AUDIENCE) } }, required: ['movement'] } },
  { name: 'design_lenses', description: 'The essays of the series Situations, not screens, each distilled into a principle and questions, with the movement it serves. Optionally filter by movement.', inputSchema: { ...S, properties: { movement: { type: 'string' } } } },
  { name: 'read_lens', description: 'Read one essay of the series in full, as text, from chetanconikee.com. Use it before quoting a lens.', inputSchema: { ...S, properties: { slug: { type: 'string', enum: LENSES.map((l) => l.slug) } }, required: ['slug'] } },
  { name: 'new_storyboard', description: 'A blank storyboard spec for a product, with the engineer, leader, executive and agent already cast.', inputSchema: { ...S, properties: { product: { type: 'string' } }, required: ['product'] } },
  { name: 'check_storyboard', description: 'Read a storyboard spec and return its gaps as questions, the board map, and the narratives by character and by situation.', inputSchema: { ...S, properties: { spec: { type: 'object' }, path: { type: 'string', description: 'Path to a spec JSON file, instead of spec.' } } } },
  { name: 'render_storyboard', description: 'Render a storyboard spec as a self-contained HTML page: the table, the cast, situations, meeting points, the drawn board with character lenses, narratives, decisions and open questions. Returns the file path.', inputSchema: { ...S, properties: { spec: { type: 'object' }, path: { type: 'string' }, out: { type: 'string', description: 'Where to write the HTML. Defaults beside the spec, or the temp directory.' }, board_only: { type: 'boolean' }, cols: { type: 'number' } } } },
];

const RESOURCES = [
  { uri: 'storyboard://method', name: 'The storyboard method', mimeType: 'text/markdown' },
  { uri: 'storyboard://spec', name: 'Storyboard spec format', mimeType: 'text/markdown' },
  { uri: 'storyboard://example', name: 'Example: the auth migration', mimeType: 'application/json' },
  ...LENSES.map((l) => ({ uri: 'lens://' + l.slug, name: 'Part ' + l.part + ': ' + l.title, mimeType: 'text/plain', description: l.principle })),
];

const PROMPTS = [{ name: 'storyboard', description: 'Run a storyboard session for an agentic product.', arguments: [{ name: 'product', description: 'What you are building', required: true }] }];

const txt = (t) => ({ content: [{ type: 'text', text: typeof t === 'string' ? t : JSON.stringify(t, null, 2) }] });
const loadSpec = (a) => a.spec || (a.path ? JSON.parse(readFileSync(resolve(a.path), 'utf8')) : null);

async function fetchLens(slug) {
  const l = LENSES.find((x) => x.slug === slug);
  if (!l) throw new Error('unknown lens: ' + slug);
  const r = await fetch(l.url, { headers: { 'user-agent': 'storyboard-mcp/' + VERSION } });
  if (!r.ok) throw new Error('could not fetch ' + l.url + ': HTTP ' + r.status);
  const html = await r.text();
  const body = (html.match(/<article[\s\S]*?<\/article>/) || [html])[0]
    .replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
    .replace(/<\/(p|h2|h3|li|figcaption|blockquote)>/g, '\n\n').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&rsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"')
    .replace(/\n{3,}/g, '\n\n').trim();
  return 'Part ' + l.part + ': ' + l.title + '\n' + l.url + '\n\n' + body;
}

async function callTool(name, a = {}) {
  switch (name) {
    case 'storyboard_method': return txt(methodText());
    case 'question_bank': {
      const m = MOVEMENTS.find((x) => x.id === a.movement);
      if (!m) throw new Error('movement must be one of ' + MOVEMENTS.map((x) => x.id).join(', '));
      return txt({ movement: m.name, aim: m.aim, done_when: m.done, ask_one_at_a_time: QUESTIONS[m.id], for_audience: a.audience ? AUDIENCE[a.audience] : undefined, lenses: LENSES.filter((l) => l.movement === m.id || l.movement === 'all').map((l) => ({ title: l.title, url: l.url, principle: l.principle })) });
    }
    case 'design_lenses': return txt(LENSES.filter((l) => !a.movement || l.movement === a.movement || l.movement === 'all'));
    case 'read_lens': return txt(await fetchLens(a.slug));
    case 'new_storyboard': return txt(skeleton(a.product || 'My agentic product'));
    case 'check_storyboard': {
      const spec = loadSpec(a); if (!spec) throw new Error('pass spec or path');
      const r = check(spec);
      return txt({ board_map: boardMap(spec), gaps: r.gaps, stats: r.stats, narratives: narratives(spec) });
    }
    case 'render_storyboard': {
      const spec = loadSpec(a); if (!spec) throw new Error('pass spec or path');
      const html = a.board_only ? renderBoard(spec, { cols: a.cols || 3 }) : renderPage(spec);
      const name = (spec.title || 'storyboard').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'storyboard';
      const out = resolve(a.out || (a.path ? a.path.replace(/\.json$/, '') + '.html' : join(tmpdir(), name + '.storyboard.html')));
      mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html);
      const r = check(spec);
      return txt({ path: out, open: 'file://' + out, open_questions: r.gaps.length, board_map: boardMap(spec) });
    }
  }
  throw new Error('unknown tool: ' + name);
}

async function readResource(uri) {
  if (uri === 'storyboard://method') return methodText();
  if (uri === 'storyboard://spec') return SPEC_DOC;
  if (uri === 'storyboard://example') return readFileSync(EXAMPLE, 'utf8');
  if (uri.startsWith('lens://')) return fetchLens(uri.slice(7));
  throw new Error('unknown resource: ' + uri);
}

function promptText(product) {
  return 'We are going to storyboard ' + (product || 'an agentic product') + ' before building it. Use the storyboard tools. Call storyboard_method, then work through the six movements with me, one question at a time, starting with the primitives. Voice every character. Keep the spec as JSON, check it after each movement, and render the board when we have beats.';
}

async function handle(msg) {
  const { id, method, params = {} } = msg;
  switch (method) {
    case 'initialize': return { protocolVersion: params.protocolVersion || '2025-06-18', capabilities: { tools: {}, resources: {}, prompts: {} }, serverInfo: { name: 'storyboard', version: VERSION }, instructions: INSTRUCTIONS };
    case 'ping': return {};
    case 'tools/list': return { tools: TOOLS };
    case 'tools/call': return callTool(params.name, params.arguments || {});
    case 'resources/list': return { resources: RESOURCES };
    case 'resources/read': { const t = await readResource(params.uri); return { contents: [{ uri: params.uri, mimeType: (RESOURCES.find((r) => r.uri === params.uri) || {}).mimeType || 'text/plain', text: t }] }; }
    case 'prompts/list': return { prompts: PROMPTS };
    case 'prompts/get': return { description: PROMPTS[0].description, messages: [{ role: 'user', content: { type: 'text', text: promptText((params.arguments || {}).product) } }] };
  }
  const e = new Error('method not found: ' + method); e.code = -32601; throw e;
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  buf += chunk;
  let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
    if (!line) continue;
    let msg; try { msg = JSON.parse(line); } catch { continue; }
    if (msg.id === undefined || msg.id === null) continue; // notifications
    handle(msg).then(
      (result) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result }) + '\n'),
      (err) => {
        if (msg.method === 'tools/call') process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { isError: true, content: [{ type: 'text', text: String(err.message || err) }] } }) + '\n');
        else process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, error: { code: err.code || -32603, message: String(err.message || err) } }) + '\n');
      });
  }
});
