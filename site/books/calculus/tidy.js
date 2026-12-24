// Writes a fraction over 1 as the plain number, and says a thing once where that would leave it twice.
const OVER1 = /(\\times |\\cdot |\\arctan )?\\frac\{((?:[^{}]|\{[^{}]*\})*)\}\{1\}/g;
const plain = (t) => t.replace(OVER1, (_, op = '', a) => op + (op && /.[+-]|^-/.test(a) ? `(${a})` : a))
  .replace(/(^|[$ ])(-?[\d.]+) = \2(?=[$ ,]|$)/g, '$1$2').replace(/\$([A-Za-z] = -?[\d.]+)\$ and \$\1\$/g, '$$$1$$').replace(/([A-Za-z] = -?[\d.]+)\$(?: and|, so|, which gives) \$\1\$/g, '$1$$');

export const tidy = (q) => (q ? { ...q, ask: plain(q.ask), steps: q.steps.map(plain), ...(q.lines ? { lines: q.lines.map(plain) } : {}) } : q);
