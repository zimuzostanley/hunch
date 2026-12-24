// node tools/search.mjs: writes site/search.json, the index behind the search box.
// It holds the name of every skill, lesson, chapter and subject, and for each word the lessons that say it and the skills whose problems use it.
import { writeFileSync } from 'node:fs';
import { addBook, skills, subjects } from '../site/core.js';
import { lessons, load, loadLessons } from '../site/books/index.js';
import { COMMON, FILLER, plain, stem, wordsOf } from '../site/words.js';
import { GROUPS } from '../site/map.js';
import { ALIASES, KNOWN_AS } from './aliases.mjs';

const DRAWS = 3; // problems looked at per level
await Promise.all([load(addBook), loadLessons()]);

/** The same problems every time, so the file only changes when a book does. */
const seeded = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const strings = (x) => (typeof x === 'string' ? (/^[TF]{2,}$/.test(x) ? [] : [x]) : Array.isArray(x) ? x.flatMap(strings) : []);
function problems(k) {
  const out = [];
  k.rungs.forEach(([, , make], at) => { const r = seeded(at + 1); for (let got = 0, i = 0; got < DRAWS && i < 600; i++) { const q = make(r, []); if (!q) continue; got++; out.push(...strings([q.ask, q.say, q.options, q.lines, q.steps, q.fields?.map((f) => f.label), q.cards])); } });
  return out.join(' \n ');
}

// ---------- What can be found
const subs = GROUPS.flatMap((g) => g[1]).filter((s) => Object.values(skills).some((k) => k.subject === s)), chapters = [], chapterAt = new Map();
const bookOf = (k) => (k.id.includes('/') ? k.id.split('/')[0] : k.subject);
const chapterOf = (k) => { if (!k.chapter) return -1; const key = `${bookOf(k)}/${k.n}`; if (!chapterAt.has(key)) { chapterAt.set(key, chapters.length); chapters.push([k.chapter, subs.indexOf(k.subject)]); } return chapterAt.get(key); };
const all = Object.values(skills); all.forEach(chapterOf);
const films = Object.keys(lessons).filter((key) => chapterAt.has(key.split('.')[0])), filmAt = new Map(films.map((key, i) => [key, i]));

// ---------- Words
const table = new Map(); // stem -> { forms, named, said, asked }, each a map from a place to how often
const entry = (w) => { const s = stem(w); let e = table.get(s); if (!e) table.set(s, (e = { forms: new Set(), named: new Map(), known: new Map(), said: new Map(), asked: new Map() })); e.forms.add(w); return e; };
const phrases = ALIASES.map((set) => set.map((p) => wordsOf(p).map(stem)));
/** Text that says "singular value decomposition" can be found by "SVD", and the other way round. */
function also(list) {
  const line = ` ${list.map(stem).join(' ')} `, more = [];
  phrases.forEach((set, i) => { const has = set.map((p) => line.includes(` ${p.join(' ')} `)); if (has.includes(true)) set.forEach((_, j) => { if (!has[j]) more.push(ALIASES[i][j]); }); });
  return more;
}
const known = [], aka = []; // [place in the row of names, what else it is called]: written by hand, and from the lists of names for the same thing
// How a word is written in the middle of a sentence: Frobenius, TCP.
const written = new Map();
function casing(text) { for (const m of plain(text).matchAll(/(?<=[\p{L}\p{N},;)] )[\p{L}\p{N}]+/gu)) { const low = m[0].toLowerCase(); let e = written.get(low); if (!e) written.set(low, (e = new Map())); e.set(m[0], (e.get(m[0]) ?? 0) + 1); } }
const usual = (w) => { const e = [...(written.get(w) ?? [])].sort((a, b) => b[1] - a[1]); return e.length && e[0][0] !== w && e[0][1] > 0.6 * e.reduce((a, x) => a + x[1], 0) ? e[0][0] : null; };
function note(field, place, text, sure = field === 'named') { const list = wordsOf(text), more = also(list); if (field !== 'named') more.push(...(String(text).match(/[A-Za-z]+(?:[-_][A-Za-z]+)+/g) ?? []).map((x) => x.replace(/[-_]/g, ''))); if (field === 'said' || field === 'asked') casing(text); if (field === 'named' && more.length) { aka.push([place, more.join(', ')]); for (const x of more) note('known', place, x, true); } for (const w of field === 'named' ? list : [...list, ...more.flatMap(wordsOf)]) if (field === 'named' || field === 'known' || (!COMMON.has(w) && !/^\d+$/.test(w) && w.length > 1)) { const m = entry(w)[field]; m.set(place, field === 'known' ? Math.max(m.get(place) ?? 1, sure ? 2 : 1) : (m.get(place) ?? 0) + 1); } }

// Names share one row of places: skills, then lessons, then chapters, then subjects.
const S = all.length, L = films.length, C = chapters.length;
all.forEach((k, i) => { note('named', i, k.name); note('known', i, k.id.split('/').at(-1).replaceAll('-', ' ')); note('asked', i, problems(k)); });
films.forEach((key, i) => { note('named', S + i, lessons[key].title); note('said', i, lessons[key].beats.map((b) => b.say ?? '').join(' \n ')); });
chapters.forEach(([title], i) => note('named', S + L + i, title.replace(/^\d+\. /, '')));
subs.forEach((s, i) => note('named', S + L + C + i, subjects[s]));
const placeOf = (name) => { const [kind, key] = name.includes(':') ? name.split(':') : ['skill', name], at = { skill: () => all.findIndex((k) => k.id === key), lesson: () => S + films.indexOf(key), chapter: () => S + L + (chapterAt.get(key) ?? NaN), subject: () => S + L + C + subs.indexOf(key) }[kind](); if (!(at >= { skill: 0, lesson: S, chapter: S + L, subject: S + L + C }[kind])) throw new Error(`tools/aliases.mjs names ${name}, which isn't there`); return at; };
for (const [name, text] of Object.entries(KNOWN_AS)) { const p = placeOf(name), at = known.find((x) => x[0] === p); if (at) at[1] += `, ${text}`; else known.push([p, text]); for (const x of text.split(', ')) note('known', p, x, true); }

// A word used nearly everywhere, or only once in passing by a single problem, tells nobody anything.
const stems = [...table.keys()].sort(), often = (m, n) => m.size > n * 0.2;
const everywhere = new Set(FILLER.map(stem)); for (const [s, e] of table) { if (often(e.said, L)) { e.said.clear(); everywhere.add(s); } if (often(e.asked, S)) { e.asked.clear(); everywhere.add(s); } }
const kept = stems.filter((s) => { const e = table.get(s); return e.named.size || e.known.size || e.said.size || e.asked.size; });
/** Places in order, each as the step from the one before, times three, plus how often: once, a few times, many times. */
const packed = (m) => { let last = -1; return [...m].sort((a, b) => a[0] - b[0]).map(([p, n]) => { const x = (p - last - 1) * 3 + (n > 5 ? 2 : n > 1 ? 1 : 0); last = p; return x; }); };
const words = kept.flatMap((s, i) => [...table.get(s).forms].map((w) => [w, i])).sort((a, b) => (a[0] < b[0] ? -1 : 1));
const index = {
  subjects: subs.map((s) => [s, subjects[s]]), chapters,
  lessons: films.map((key) => [key, lessons[key].title, chapterAt.get(key.split('.')[0])]),
  skills: all.map((k) => [k.id, k.name, chapterOf(k), subs.indexOf(k.subject), filmAt.get(`${bookOf(k)}/${k.film}`) ?? -1, k.rungs.map((x) => x[0])]),
  known_as: known, aka, written: Object.fromEntries(words.flatMap(([w]) => (usual(w) ? [[w, usual(w)]] : []))),
  everywhere: kept.flatMap((s, i) => (everywhere.has(s) || COMMON.has(s) ? [i] : [])),
  words: words.map((w) => w[0]).join(' '), stems: words.map((w) => w[1]),
  ...Object.fromEntries(['named', 'known', 'said', 'asked'].map((f) => [f, kept.map((s) => packed(table.get(s)[f]))])),
};
const text = JSON.stringify(index); writeFileSync(new URL('../site/search.json', import.meta.url), text);
console.log(`${S} skills, ${L} of ${Object.keys(lessons).length} lessons, ${C} chapters, ${subs.length} subjects, ${words.length} words, ${Math.round(text.length / 1024)} KB`);
