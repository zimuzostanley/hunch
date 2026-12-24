// node test/coverage.mjs <book>...   Fails if any section of a source book isn't matched to a skill or lesson.
//
// coverage/<book>.json:
//   { "sources": ["pure-mathematics-curriculum/books/linear-algebra/src/parts/*.tex"],
//     "sections": { "21-determinants.tex > What it measures": { "skills": ["determinant"], "lessons": ["21"] },
//                   "00-preface.tex > How to read this": { "skip": "about the book, nothing to learn" } } }
// `--list <book>` prints every section key, to start from.
import { existsSync, globSync, readFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = '/mnt/agent/tmp/hunch-books', here = (p) => new URL(`../${p}`, import.meta.url);
const list = process.argv.includes('--list'), ids = process.argv.slice(2).filter((a) => a !== '--list');

/** The text inside the braces that open at i. */
function braces(s, i) { let depth = 0; for (let j = i; j < s.length; j++) { if (s[j] === '\\') { j++; continue; } if (s[j] === '{') depth++; if (s[j] === '}' && --depth === 0) return s.slice(i + 1, j); } return s.slice(i + 1, i + 80); }
function sections(file) {
  const name = path.basename(file), text = readFileSync(file, 'utf8'), out = [];
  if (file.endsWith('.tex')) for (const m of text.matchAll(/^[ \t]*\\(?:section|subsection)\*?(?:\[[^\]]*\])?(?=\{)/gm)) out.push(braces(text, m.index + m[0].length));
  else { let code = false; for (const line of text.split('\n')) { if (/^\s*```/.test(line)) code = !code; const m = !code && line.match(/^#{1,3} (.+)/); if (m) out.push(m[1]); } }
  const seen = {};
  return out.map((t) => t.replace(/\s+/g, ' ').trim()).filter((t) => !/^(exercises|further reading|references|answers)$/i.test(t)).map((t) => { seen[t] = (seen[t] ?? 0) + 1; return `${name} > ${t}${seen[t] > 1 ? ` (${seen[t]})` : ''}`; });
}

for (const id of ids) {
  const file = here(`coverage/${id}.json`), fail = [];
  if (!existsSync(file)) { console.log(`${id}\n  FAIL no coverage/${id}.json`); process.exitCode = 1; continue; }
  const map = JSON.parse(readFileSync(file, 'utf8')), files = map.sources.flatMap((g) => { const f = globSync(g, { cwd: ROOT }).sort(); if (!f.length) fail.push(`no files match ${g}`); return f.map((x) => path.join(ROOT, x)); }), all = files.flatMap(sections);
  if (list) { console.log(all.join('\n')); continue; }
  const book = (await import(here(`site/books/${id}.js`))).default, films = (await import(here(`site/lessons/${id}.js`))).default;
  const skills = new Map(book.chapters.flatMap((c) => c.skills.map((k) => [k.id, k]))), usedSkills = new Set(), usedFilms = new Set(); let skipped = 0;
  for (const key of all) {
    const c = map.sections?.[key];
    if (!c) { fail.push(`not covered: ${key}`); continue; }
    if (c.skip) { skipped++; if (c.skip.length < 15) fail.push(`skip needs a real reason: ${key}`); if (/not (yet )?(taught|covered|reached|done)|not been (taught|covered|reached)|\btodo\b|ran out|deep pass/i.test(c.skip)) fail.push(`skipped but not taught: ${key}`); continue; }
    if (!c.skills?.length && !c.lessons?.length) fail.push(`nothing listed: ${key}`);
    for (const s of c.skills ?? []) { usedSkills.add(s); if (!skills.has(s)) fail.push(`no skill ${s}: ${key}`); }
    for (const n of c.lessons ?? []) { usedFilms.add(String(n)); if (!films[n]) fail.push(`no lesson ${n}: ${key}`); }
  }
  for (const key of Object.keys(map.sections ?? {})) if (!all.includes(key)) fail.push(`not in the source: ${key}`);
  for (const s of skills.keys()) if (!usedSkills.has(s)) fail.push(`skill ${s} is matched to no section`);
  for (const n of Object.keys(films)) if (!usedFilms.has(n)) fail.push(`lesson ${n} is matched to no section`);
  const rungs = [...skills.values()].reduce((a, k) => a + k.rungs.length, 0);
  console.log(`${id}: ${all.length} sections, ${skipped} skipped, ${skills.size} skills, ${rungs} rungs, ${Object.keys(films).length} lessons`);
  for (const f of fail.slice(0, 40)) console.log(`  FAIL ${f}`);
  if (fail.length > 40) console.log(`  FAIL and ${fail.length - 40} more`);
  if (fail.length) process.exitCode = 1;
}
