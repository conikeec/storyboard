#!/usr/bin/env node
// storyboard: render, check, and start storyboards for agentic products.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { renderPage, renderBoard } from '../lib/render.mjs';
import { check, narratives } from '../lib/check.mjs';
import { skeleton } from '../lib/method.mjs';

const [cmd, file, ...rest] = process.argv.slice(2);
const flag = (n, d) => { const i = rest.indexOf('--' + n); return i < 0 ? d : rest[i + 1]; };
const load = (f) => JSON.parse(readFileSync(resolve(f), 'utf8'));
const out = (p, s) => { mkdirSync(dirname(resolve(p)), { recursive: true }); writeFileSync(resolve(p), s); console.log(resolve(p)); };
const usage = 'usage: storyboard <render|board|check|read|new> <spec.json|"product"> [--out file] [--cols n]';

switch (cmd) {
  case 'render': out(flag('out', file.replace(/\.json$/, '') + '.html'), renderPage(load(file))); break;
  case 'board': out(flag('out', file.replace(/\.json$/, '') + '.board.html'), renderBoard(load(file), { cols: Number(flag('cols', 3)), seed: Number(flag('seed', 100)) })); break;
  case 'check': { const r = check(load(file)); console.log(JSON.stringify(r, null, 2)); process.exitCode = r.gaps.length ? 1 : 0; break; }
  case 'read': console.log(JSON.stringify(narratives(load(file)), null, 2)); break;
  case 'new': out(flag('out', 'storyboard.json'), JSON.stringify(skeleton(file || 'My agentic product'), null, 2) + '\n'); break;
  default: console.error(usage); process.exitCode = 2;
}
