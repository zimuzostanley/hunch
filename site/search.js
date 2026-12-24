// The search itself. It knows nothing about the page: load() takes the index, find() takes what was typed and gives back places in order.
import { stem, wordsOf } from './words.js';

// What a word is worth, by where it was found: in a name, in another name for the same thing, said in a lesson or used in a problem
// (once, a few times, many times). A skill also gets part of what its chapter, its subject and its lesson are worth.
const NAMED = 10, KNOWN = 9, TOPIC = 6, SAID = [2, 3.5, 5], ASKED = [1.2, 2, 3], FROM = { lesson: 0.45, said: 0.8, chapter: 0.4, subject: 0.3 };
// How sure it is that a typed word means a word in the index. LONGER: it only begins one, though it is a word itself.
const EXACT = 1, SAME = 1, BEGINS = 0.8, LONGER = 0.45, TYPO = 0.45;
// Words found nearly everywhere count for little, and a place needs this much of what was typed, unless that leaves only a few.
const DULL = 0.05, ENOUGH = 0.6, FAINT = 2, FEW = 8;
// A chapter or a subject by that name is a better first answer than one of its skills.
const KIND = { skill: 0.5, lesson: 0, chapter: 4, subject: 7 };
export const NAME = 1, LESSON = 2, PROBLEM = 3, AROUND = 4, OTHER_NAME = 5;

/** Letters to change, add, drop or swap to get from a to b, or more than max. */
export function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let two = [], one = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i]; let least = i;
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1]; let d = Math.min(row[j - 1] + 1, one[j] + 1, one[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, two[j - 2] + 1);
      row.push(d); if (d < least) least = d;
    }
    if (least > max) return max + 1; two = one; one = row;
  }
  return one[b.length];
}

/** Makes a search over an index written by tools/search.mjs. */
export function load(index) {
  const { subjects, chapters, lessons, skills, stems } = index, words = index.words.split(' '), everywhere = new Set(index.everywhere);
  const S = skills.length, L = lessons.length, C = chapters.length, chapterAt = S + L, subjectAt = S + L + C, all = subjectAt + subjects.length;
  /** Where a place stands in the order to learn things, which settles ties. */
  const order = Float64Array.from({ length: all }, (_, p) => { const [sub, chapter, kind] = p < S ? [skills[p][3], skills[p][2], 3] : p < chapterAt ? [chapters[lessons[p - S][2]][1], lessons[p - S][2], 2] : p < subjectAt ? [chapters[p - chapterAt][1], p - chapterAt, 1] : [p - subjectAt, -1, 0]; return sub * 1e9 + (chapter + 1) * 1e6 + kind * 1e5 + (p % 1e5); });
  const place = (p) => (p < S ? ['skill', p] : p < chapterAt ? ['lesson', p - S] : p < subjectAt ? ['chapter', p - chapterAt] : ['subject', p - subjectAt]);

  // Everything below is worked out when it's first needed, so that the index is ready the moment it lands.
  const kept = (make) => { const got = new Map(); return (x) => { let v = got.get(x); if (v === undefined) got.set(x, (v = make(x))); return v; }; };
  const row = (text) => wordsOf(text).map(stem), title = (p) => { const [kind, at] = place(p); return kind === 'skill' ? skills[at][1] : kind === 'lesson' ? lessons[at][1] : kind === 'chapter' ? chapters[at][0].replace(/^\d+\. /, '') : subjects[at][1]; };
  /** The other names of a place, as [{ text, row, same }]: those written for it, and those that only say a part of its title in other words (same). */
  const called = new Map(index.known_as), aka = new Map(index.aka), calls = kept((p) => [[called, false], [aka, true]].flatMap(([list, same]) => (list.get(p)?.split(', ') ?? []).map((text) => ({ text, row: row(text), same }))));
  /** Every name of a place as a row of stems: its title, for a skill its id, then the other names it goes by. */
  const names = kept((p) => [row(title(p)), ...(p < S ? [row(skills[p][0].split('/').at(-1).replaceAll('-', ' '))] : []), ...calls(p).map((c) => c.row)]);
  const firstOf = []; stems.forEach((s, i) => { firstOf[s] ??= i; });
  const stemOf = kept((s) => stem(words[firstOf[s]])), dullStems = new Set(index.everywhere.map(stemOf));

  /** The first word not before w. */
  const from = (w) => { let lo = 0, hi = words.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (words[mid] < w) lo = mid + 1; else hi = mid; } return lo; };
  /** The letters in a word, one bit each. A letter of the typed word that the other lacks costs a change, which rules most words out at once. */
  const letters = (w) => { let m = 0; for (let i = 0; i < w.length; i++) m |= 1 << (w.charCodeAt(i) % 31); return m; }, bits = (x) => { let n = 0; for (; x; x &= x - 1) n++; return n; };
  let masks = null;

  /** Which stems a typed word may mean, and how surely. The last word may still be half typed. */
  function meanings(w, open) {
    const out = new Map(), put = (s, sure) => { if (!(out.get(s) >= sure)) out.set(s, sure); }, at = from(w), root = stem(w);
    if (words[at] === w) put(stems[at], EXACT);
    for (let i = from(root); i < words.length && words[i].startsWith(root); i++) if (stem(words[i]) === root) put(stems[i], SAME);
    const whole = out.size > 0;
    if (w.length > 1 && !/^\d+$/.test(w) && (open || !whole)) for (let i = at; i < words.length && words[i].startsWith(w); i++) put(stems[i], (whole ? LONGER : BEGINS) * (0.6 + (0.4 * w.length) / words[i].length));
    if (out.size || w.length < (open ? 4 : 5)) return out;
    masks ??= Int32Array.from(words, letters); const max = w.length > 8 ? 2 : 1, mine = letters(w), near = []; let least = max + 0.5;
    for (let i = 0; i < words.length; i++) {
      const x = words[i]; if (x.length < 4 || x.length < w.length - max || (!open && x.length > w.length + max) || bits(mine & ~masks[i]) > max) continue;
      if (w.length < 5 && x[0] !== w[0]) continue; // four letters are too few to doubt the first
      // Half a word may be the start of a longer one, a little less surely.
      const d = Math.min(w.length > 4 ? distance(w, x, max) : 9, open && x.length > w.length ? distance(w, x.slice(0, w.length), max) + 0.5 : 9);
      if (d <= least) { least = d; near.push([d, i]); }
    }
    for (const [d, i] of near) if (d === least) put(stems[i], TYPO);
    return out;
  }
  const each = (list, f) => { let p = -1; for (const x of list) { p += Math.floor(x / 3) + 1; f(p, x % 3); } };
  const rare = (list, n) => Math.log(1 + n / (list.length + 1)) / Math.log(1 + n);

  /** What one typed word is worth at every place, and where that comes from. */
  function weigh(meant) {
    const worth = new Float32Array(all), where = new Uint8Array(all), said = new Float32Array(L), raise = (p, x, from) => { if (x > worth[p]) { worth[p] = x; where[p] = from; } };
    for (const [s, sure] of meant) {
      const named = index.named[s], known = index.known[s], told = index.said[s], asked = index.asked[s];
      each(named, (p) => raise(p, NAMED * sure * (0.5 + 0.5 * rare(named, all)), NAME));
      each(known, (p, k) => raise(p, (k ? KNOWN : TOPIC) * sure * (0.5 + 0.5 * rare(known, all)), OTHER_NAME));
      each(told, (p, k) => { said[p] = Math.max(said[p], SAID[k] * sure * (0.3 + 0.7 * rare(told, L))); });
      each(asked, (p, k) => raise(p, ASKED[k] * sure * (0.3 + 0.7 * rare(asked, S)), PROBLEM));
    }
    for (let c = 0; c < C; c++) raise(chapterAt + c, worth[subjectAt + chapters[c][1]] * FROM.subject, AROUND);
    for (let l = 0; l < L; l++) { raise(S + l, said[l], LESSON); raise(S + l, worth[chapterAt + lessons[l][2]] * FROM.chapter, AROUND); }
    for (let k = 0; k < S; k++) { const [, , c, s, l] = skills[k]; if (l >= 0) raise(k, Math.max(said[l] * FROM.said, where[S + l] === NAME ? worth[S + l] * FROM.lesson : 0), LESSON); raise(k, c >= 0 ? worth[chapterAt + c] * FROM.chapter : worth[subjectAt + s] * FROM.subject, AROUND); }
    let n = 0; for (let p = 0; p < all; p++) if (worth[p] > 0) n++;
    const dull = [...meant].some(([s, sure]) => sure >= SAME && everywhere.has(s));
    return { worth, where, dull, tells: dull || !n ? DULL : 0.4 + 0.6 * (1 - Math.log(n) / Math.log(all)) };
  }

  /** How well the names of a place fit the words it was found by: side by side, at the start, and little else in the name. */
  function fit(p, parts, kind) {
    let best = 0; const list = names(p), own = list.length - calls(p).length;
    list.forEach((name, i) => {
      const is = (word, part) => word !== undefined && part.means.has(word);
      const at = (list) => name.findIndex((_, j) => list.every((part, n) => is(name[j + n], part))), leads = (j) => j >= 0 && name.slice(0, j).every((w) => dullStems.has(w));
      const sharp = parts.filter((x) => !x.dull), all = at(parts), some = all >= 0 ? all : at(sharp);
      const x = 4 + (all >= 0 ? 4 + KIND[kind] : some >= 0 ? 2 + KIND[kind] / 2 : 0) + (leads(some) ? 2 : 0) + (6 * Math.min((all >= 0 ? parts : sharp).length, name.length)) / (i >= own && calls(p)[i - own].same ? Math.max(name.length, list[0].length) : name.length);
      best = Math.max(best, i === 0 ? x : x * (i === 1 && p < S ? 0.85 : 0.95));
    });
    return best;
  }

  const has = (list, p) => { let at = -1; for (const x of list) { at += Math.floor(x / 3) + 1; if (at >= p) return at === p; } return false; };
  /** The reason a place was found, when its name, chapter and subject don't show it: { by: 'name' | 'topic' | 'lesson' | 'questions', words }. */
  function why(p, sharp) {
    const [kind, at] = place(p), chapter = kind === 'skill' ? skills[at][2] : kind === 'lesson' ? lessons[at][2] : -1, sub = kind === 'skill' ? skills[at][3] : kind === 'lesson' ? chapters[chapter][1] : kind === 'chapter' ? chapters[at][1] : -1;
    const seen = [names(p)[0], chapter >= 0 ? names(chapterAt + chapter)[0] : [], sub >= 0 ? names(subjectAt + sub)[0] : []].flat(), out = {}, film = kind === 'lesson' ? at : kind === 'skill' ? skills[at][4] : -1;
    for (const part of sharp) {
      if (seen.some((w) => part.means.has(w))) continue;
      const other = calls(p).find((c) => c.row.some((w) => part.means.has(w))); if (other) { (out.name ??= new Set()).add(other.text); continue; }
      const hit = (test) => { const got = part.meant.filter(([s]) => test(s)).sort((a, b) => b[1] - a[1])[0]; return got && shown(part.typed, got[0]); };
      for (const [by, test] of [['topic', (s) => has(index.known[s], p)], ['lesson', (s) => film >= 0 && (has(index.said[s], film) || has(index.named[s], S + film))], ['questions', (s) => kind === 'skill' && has(index.asked[s], p)]]) { const word = hit(test); if (word) { (out[by] ??= new Set()).add(word); break; } }
    }
    const by = ['name', 'topic', 'lesson', 'questions'].find((x) => out[x]); return by ? { by, words: [...out[by]].join(by !== 'name' && out[by].size === sharp.length ? ' ' : ', ') } : null;
  }
  /** A word of this stem as people write it, the typed one if it is one. */
  const shown = (typed, s) => { let i = from(typed); if (words[i] !== typed || stems[i] !== s) i = firstOf[s]; return index.written[words[i]] ?? words[i]; };

  const weighed = new Map();
  /** One typed word: what it may mean and what it's worth. Kept, since a longer query changes only its last word at each letter. */
  function part(w, open, before, after) {
    const key = [w, open, before, after].join(' '); if (weighed.has(key)) return weighed.get(key);
    const meant = meanings(w, open);
    // "quick sort" may be written quicksort.
    for (const joined of [before && before + w, after && w + after]) { const at = from(joined); if (joined.length > 3 && words[at] === joined) meant.set(stems[at], EXACT); }
    if (weighed.size > 40) weighed.clear();
    const out = { ...weigh(meant), typed: w, meant: [...meant], means: new Set([...meant.keys()].map(stemOf)) }; weighed.set(key, out); return out;
  }

  /** The places for what was typed, best first, with what is needed to show them. */
  function find(typed) {
    const list = wordsOf(typed); if (!list.length) return { hits: [], words: 0, whole: true, says: () => false, why: () => null };
    const open = /[\p{L}\p{N}+]$/u.test(typed), parts = [];
    for (let i = 0; i < list.length; i++) parts.push({ ...part(list[i], open && i === list.length - 1, list[i - 1] ?? '', list[i + 1] ?? '') });
    if (parts.every((x) => x.dull)) for (const x of parts) x.dull = false;
    const sharp = parts.filter((x) => !x.dull), total = parts.reduce((a, x) => a + x.tells, 0);
    const gather = (enough) => {
      const hits = [];
      for (let p = 0; p < all; p++) {
        let has = 0, sum = 0;
        for (const x of parts) { const v = x.worth[p]; if (v > 0) { has += x.tells; sum += x.dull ? v * 0.2 : v; } }
        if (!has || has < enough) continue;
        const here = parts.filter((x) => x.dull || x.worth[p] > 0), byName = here.some((x) => !x.dull) && here.every((x) => x.dull || x.where[p] === NAME || x.where[p] === OTHER_NAME);
        hits.push({ p, score: (sum + (byName ? fit(p, here, place(p)[0]) : 0)) * (has / total) ** 2 });
      }
      return hits;
    };
    let hits = gather(total * ENOUGH); if (hits.length < FEW && sharp.length > 1) hits = gather(0).filter((x) => x.score >= FAINT);
    hits.sort((a, b) => Math.round(b.score) - Math.round(a.score) || order[a.p] - order[b.p]);
    const every = (p) => sharp.every((x) => x.worth[p] > 0);
    return { hits: hits.map(({ p, score }) => { const [kind, at] = place(p); return { kind, at, p, score }; }), words: sharp.length, whole: hits.some((x) => every(x.p)), says: (word) => wordsOf(word).some((w) => parts.some((x) => !x.dull && x.means.has(stem(w)))), why: (p) => why(p, sharp) };
  }

  const count = (list, by, n) => { const out = new Uint16Array(n); for (const x of list) if (x[by] >= 0) out[x[by]]++; return out; }, skillsIn = count(skills, 2, C), lessonsIn = count(lessons, 2, C), skillsOf = count(skills, 3, subjects.length);
  /** What a result is called and where it stands. */
  function about({ kind, at }) {
    if (kind === 'skill') { const [id, name, c, sub, , rungs] = skills[at]; return { id, title: name, sub: subjects[sub][0], subject: subjects[sub][1], chapter: c >= 0 ? chapters[c][0] : null, rungs }; }
    if (kind === 'lesson') { const [key, title, c] = lessons[at], sub = subjects[chapters[c][1]]; return { key, title, sub: sub[0], subject: sub[1], chapter: chapters[c][0] }; }
    if (kind === 'chapter') { const [title, sub] = chapters[at]; return { title, n: parseInt(title, 10), sub: subjects[sub][0], subject: subjects[sub][1], skills: skillsIn[at], lessons: lessonsIn[at] }; }
    return { title: subjects[at][1], sub: subjects[at][0], skills: skillsOf[at] };
  }
  return { find, about };
}
