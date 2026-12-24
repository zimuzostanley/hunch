// The third pass: what an independent review found missing. Each g*.js covers one chapter, or a few, and exports
// { n: chapter, skills: [new skills], rungs: { 'skill-id': [more rungs] }, lessons: { 'skill-id': '4.3' } }, or a list of these.
// `fill` puts them into the chapters, and tells every order problem which other orders are right (needs.js), and names ideas as the book does (names.js). New rungs go in by rating, so no two rungs of a skill may share one.
import g02 from './g02.js'; import g04 from './g04.js'; import g08 from './g08.js'; import g09 from './g09.js'; import g10 from './g10.js'; import g16 from './g16.js'; import g20 from './g20.js'; import g25 from './g25.js'; import g28 from './g28.js'; import g29 from './g29.js'; import g30 from './g30.js'; import g32 from './g32.js'; import g35 from './g35.js'; import g41 from './g41.js';
import needs, { withNeeds } from './needs.js'; import names, { withName } from './names.js'; import { tidy } from './tidy.js';

export default [g02, g04, g08, g09, g10, g16, g20, g25, g28, g29, g30, g32, g35, g41].flat();

/** Older skills whose best lesson came with this pass. */
const lessons = { 'trig-equations': '4.4', 'where-smooth': '10.2', 'rules-from-data': '11.2', 'power-forms': '18.2', 'newton-trouble': '19.2', 'moving-limits': '21.2', 'trig-integrals': '24.3', 'length-work': '26.3', 'lengths-and-chances': '26.4', 'design-a-rule': '27.2', 'phase-portraits': '39.4', 'closing-in': '41.3', 'archimedes-nesting': '41.2', 'sup-inf': '41.1' };

export function fill(chapters, gaps) {
  for (const g of gaps) {
    const ch = chapters.find((c) => c.n === g.n), of = (id) => { const s = ch.skills.find((k) => k.id === id); if (!s) throw new Error(`no skill ${id} in chapter ${g.n}`); return s; };
    ch.skills.push(...(g.skills ?? []));
    for (const [id, more] of Object.entries(g.rungs ?? {})) { const s = of(id); s.rungs = [...s.rungs, ...more].sort((a, b) => a[0] - b[0]); if (new Set(s.rungs.map((x) => x[0])).size < s.rungs.length) throw new Error(`${id} has two rungs with one rating`); }
    for (const [id, lesson] of Object.entries(g.lessons ?? {})) of(id).lesson = lesson;
  }
  for (const s of chapters.flatMap((c) => c.skills)) {
    for (const k of [...Object.keys(needs[s.id] ?? {}), ...Object.keys(names[s.id] ?? {})]) if (!s.rungs.some(([rating]) => rating === Number(k))) throw new Error(`${s.id} has no rung ${k}`);
    s.lesson = lessons[s.id] ?? s.lesson; s.rungs = s.rungs.map(([rating, secs, make]) => [rating, secs, (r) => tidy(withName(names[s.id]?.[rating], withNeeds(needs[s.id]?.[rating], make(r))))]);
  }
}
