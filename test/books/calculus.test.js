// Checks the calculus book's answers a second way, reading the TeX, tables and pictures shown to the player and
// working numerically: quadrature, ODE stepping, truncated power series, differences and brute-force search.
// The checks live in ./calculus/: kit.js holds the tools, v1.js and d*.js the checks, and each run-*.js covers a block
// of chapters. This file runs those blocks side by side, one process each, and passes when they all do.
// To run one block alone: node test/books/calculus/run-a.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';

const dir = new URL('./calculus/', import.meta.url), parts = readdirSync(dir).filter((f) => /^run-.*\.js$/.test(f)).sort();
const runs = parts.map((f) => new Promise((done) => {
  const p = spawn(process.execPath, ['--test', '--test-reporter=tap', new URL(f, dir).pathname], { env: { ...process.env, HUNCH_CALCULUS: '1', NODE_TEST_CONTEXT: undefined } }); let out = '';
  p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; }); p.on('close', (code) => done({ code, out }));
}));
parts.forEach((f, i) => test(f, async () => {
  const { code, out } = await runs[i], tests = Number(out.match(/^# tests (\d+)/m)?.[1] ?? 0);
  assert.ok(code === 0 && tests > 0, `${f} failed (${tests} tests)\n${out.split('\n').filter((l) => /^not ok|^\s+(error|message|code):|^\s{4,}\S/.test(l)).slice(0, 60).join('\n')}`);
}));
