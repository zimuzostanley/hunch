// node test/book.mjs <id>...   Format, TeX and variety. Used by npm test for every book.
import katex from 'katex';
import { readdirSync } from 'node:fs';
import { seeded } from '../site/books/kit.js';
const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(new URL('../site/books/', import.meta.url)).filter((f) => f.endsWith('.js') && !['kit.js', 'index.js'].includes(f)).map((f) => f.slice(0, -3));
const KINDS = { num: ['answer'], nums: ['fields'], text: ['answer'], pick: ['options', 'right'], order: ['claim', 'lines'], flaw: ['claim', 'lines', 'bad', 'because', 'right'] };
const SHOWS = ['matrix', 'code', 'table', 'graph', 'plot'];
let failed = 0;
for (const id of ids) {
  const book = (await import(`../site/books/${id}.js`)).default, bad = new Map(), kinds = {}; let skills = 0, rungs = 0, hard = 0; const seenIds = new Set();
  const say = (where, what) => { const k = `${where}: ${what}`; bad.set(k, (bad.get(k) ?? 0) + 1); };
  if (book.id !== id || !book.name) say('book', 'id or name');
  for (const ch of book.chapters) for (const s of ch.skills) {
    skills++; if (seenIds.has(s.id) || !/^[a-z0-9-]+$/.test(s.id)) say(s.id, 'id repeated or not lower-case-with-dashes'); seenIds.add(s.id);
    if (!s.name || s.name.length > 44) say(s.id, 'name missing or over 44 characters'); if (!ch.title || !Number.isFinite(ch.n)) say(s.id, 'chapter needs n and title');
    s.rungs.forEach(([rating, secs, make], at) => {
      const w = `ch${ch.n} ${s.id}[${at}]`, seen = new Set(), t0 = process.cpuUsage().user; rungs++; if (rating >= 1900) hard++;
      if (!(rating >= 800 && rating <= 2600) || !(secs >= 5 && secs <= 900)) say(w, 'rating or seconds out of range'); if (at && rating <= s.rungs[at - 1][0]) say(w, 'rungs must rise');
      for (let i = 0; i < 400; i++) {
        const r = seeded(i * 7919 + at + 1); let q = null, n = 0; try { while (!q && n++ < 5000) q = make(r); } catch (e) { say(w, `threw ${e.message}`); break; }
        if (!q) { say(w, 'null 5,000 times running'); break; }
        kinds[q.kind] = (kinds[q.kind] ?? 0) + 1;
        if (!KINDS[q.kind]) { say(w, `unknown kind ${q.kind}`); break; } for (const f of KINDS[q.kind]) if (q[f] === undefined) say(w, `missing ${f}`);
        const { data, ...shown } = q, all = JSON.stringify(shown); seen.add(JSON.stringify([q.ask, q.show, q.claim, q.lines, q.fields?.map((f) => f.label)]));
        if (/\bNaN\b|undefined|Infinity|\bnull\b/.test(all)) say(w, `NaN, null or undefined in ${all.slice(0, 120)}`); if (/—/.test(all)) say(w, 'em dash');
        if (typeof q.ask !== 'string' || q.ask.length > 340) say(w, 'ask missing or over 340 characters'); if (!Array.isArray(q.steps) || !q.steps.length || q.steps.length > 6 || q.steps.some((x) => typeof x !== 'string' || x.length > 320)) say(w, 'steps: 1 to 6 strings, each under 320');
        if (q.kind === 'num' && !Number.isFinite(q.answer)) say(w, 'answer is not a number'); if (q.kind === 'num' && !q.near && Math.abs(q.answer * 1000 - Math.round(q.answer * 1000)) > 1e-6) say(w, `answer ${q.answer} needs near`);
        if (q.kind === 'nums' && (q.fields.length < 2 || q.fields.length > 4 || q.fields.some((f) => !f.label || !Number.isFinite(f.answer) || (!f.near && Math.abs(f.answer * 1000 - Math.round(f.answer * 1000)) > 1e-6)))) say(w, 'fields: 2 to 4, labelled, finite, near when inexact');
        if (q.kind === 'text' && (typeof q.answer !== 'string' || !q.answer || q.answer.length > 40 || !q.hint)) say(w, 'text: a string up to 40 characters, and a hint');
        if (q.kind === 'pick' && (q.options.length < 3 || new Set(q.options).size !== q.options.length || !q.options[q.right])) say(w, 'pick: options must differ, with one right');
        if (q.kind === 'order' && (q.lines.length < 3 || q.lines.length > 6 || new Set(q.lines).size !== q.lines.length)) say(w, 'order: 3 to 6 different lines');
        if (q.kind === 'order' && q.needs && (q.needs.length !== q.lines.length || q.needs.some((n, i) => n.some((j) => !(j >= 0 && j < i))) || q.needs.every((n) => !n.length))) say(w, 'order: needs must list earlier lines for each line');
        if (q.kind === 'flaw' && (q.lines.length < 3 || q.lines.length > 6 || q.bad < -1 || q.bad >= q.lines.length || new Set(q.because).size !== 3 || (q.bad >= 0) !== (q.right >= 0))) say(w, 'flaw is malformed');
        if (q.show) { const k = Object.keys(q.show); if (k.length !== 1 || !SHOWS.includes(k[0])) say(w, 'show must have exactly one known key'); if (q.show.code && (q.show.code.split('\n').length > 16 || q.show.code.split('\n').some((l) => l.length > 46))) say(w, 'code too long or too wide'); if (q.show.graph) { const n = new Set(q.show.graph.nodes.map((x) => x.id)); if (q.show.graph.nodes.some((x) => !(x.x >= 0 && x.x <= 1 && x.y >= 0 && x.y <= 1)) || q.show.graph.edges.some(([a, b]) => !n.has(a) || !n.has(b))) say(w, 'graph nodes or edges'); } }
        if (i < 60) for (const t of [q.ask, q.say, q.claim, ...(q.steps ?? []), ...(q.options ?? []), ...(q.lines ?? []), ...(q.because ?? []), ...(q.fields ?? []).map((f) => f.label), ...(q.show?.table ? [q.show.table.head, ...q.show.table.rows].flat().map(String) : [])]) { if (typeof t !== 'string') continue; const p = t.split('$'); if (p.length % 2 === 0) { say(w, `odd number of dollar signs: ${t.slice(0, 80)}`); continue; } p.forEach((x, j) => { if (j % 2) try { katex.renderToString(x, { throwOnError: true, strict: 'error' }); } catch (e) { say(w, `TeX: ${e.message.slice(0, 120)}`); } else if (/\\[a-z]|\^\{|_\{/.test(x)) say(w, `TeX outside dollar signs: ${x.slice(0, 80)}`); }); }
      }
      if (seen.size && seen.size < 340) say(w, `only ${seen.size} different problems in 400`); const ms = (process.cpuUsage().user - t0) / 1000 / 400; if (ms > 25) say(w, `slow: ${ms.toFixed(0)} ms each`);
    });
  }
  const total = Object.values(kinds).reduce((a, b) => a + b, 0) || 1;
  console.log(`${id}: ${book.chapters.length} chapters, ${skills} skills, ${rungs} rungs (${hard} at 1900+), ${Object.entries(kinds).map(([k, n]) => `${k} ${Math.round((100 * n) / total)}%`).join(', ')}`);
  for (const [k, n] of bad) console.log(`  FAIL ${k}${n > 1 ? ` (${n} times)` : ''}`); if (bad.size) failed = 1;
}
process.exitCode = failed;
