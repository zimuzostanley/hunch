// Writes a fraction over 1 as the plain number, and says a thing once where that would leave it twice.
const OVER1 = /(\\times |\\cdot |\\arctan )?\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{1\}/g;
const plain = (t) => t.replace(OVER1, (_, op = '', a) => op + (op && /.[+-]|^-/.test(a) ? `(${a})` : a))
  .replace(/(^|[$ ])(-?[\d.]+) = \2(?=[$ ,]|$)/g, '$1$2').replace(/\$([A-Za-z] = -?[\d.]+)\$ and \$\1\$/g, '$$$1$$').replace(/([A-Za-z] = -?[\d.]+)\$(?: and|, so|, which gives) \$\1\$/g, '$1$$');

/** A true minus sign in a cell such as (4, -4). At the front of a cell the page sees to it. */
const cell = (x) => (typeof x === 'string' && !x.includes('$') ? x.replace(/(?<=[(,|] ?)-(?=\d)/g, '−') : x), rows = (q) => (q.show?.table ? { show: { table: { ...q.show.table, rows: q.show.table.rows.map((r) => r.map(cell)) } } } : {});

export const tidy = (q) => (q ? { ...q, ask: plain(q.ask), steps: q.steps.map(plain), ...rows(q), ...(q.lines ? { lines: q.lines.map(plain) } : {}) } : q);
