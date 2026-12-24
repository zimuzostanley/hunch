import { flat, ONES, watch } from './lib.js';

// Writes a fraction over 1 as the plain number, and says a thing once where that would leave it twice. A number counts as said
// twice only when it is the whole of a side: in "8 - 4 = 4" the first 4 is the end of a longer side, so nothing goes.
const heard = (t, s) => { watch.seen?.(t, s); return s; };
const ones = (t) => t.replace(/\$[^$]*\$/g, (m) => ONES.reduce((s, [a, b]) => s.replace(a, b), m));
const plain = (t) => heard(t, ones(flat(t)).replace(/(^|\$|= )(-?[\d.]+) = \2(?=[$,]| =|$)/g, '$1$2').replace(/\$([A-Za-z] = -?[\d.]+)\$(?: and|, so|, which gives) \$\1\$/g, '$$$1$$'));
const said = (t) => heard(t, ones(t));

/** A true minus sign in a cell such as (4, -4). At the front of a cell the page sees to it. */
const cell = (x) => (typeof x === 'string' && !x.includes('$') ? x.replace(/(?<=[(,|] ?)-(?=\d)/g, '−') : x), rows = (q) => (q.show?.table ? { show: { table: { ...q.show.table, rows: q.show.table.rows.map((r) => r.map(cell)) } } } : {});

export const tidy = (q) => (q ? { ...q, ask: plain(q.ask), steps: q.steps.map(plain), ...rows(q), ...(q.lines ? { lines: q.lines.map(plain) } : {}), ...(q.claim ? { claim: said(q.claim) } : {}), ...(q.kind === 'pick' ? { options: q.options.map(said) } : {}), ...(q.because ? { because: q.because.map(said) } : {}) } : q);
