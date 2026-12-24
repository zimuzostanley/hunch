// The finance book. Chapters live in ./finance/; this file joins them and tidies the wording.
import ch1 from './finance/ch01.js'; import ch2 from './finance/ch02.js'; import ch3 from './finance/ch03.js'; import ch4 from './finance/ch04.js'; import ch5 from './finance/ch05.js'; import ch6 from './finance/ch06.js';
import ch7 from './finance/ch07.js'; import ch8 from './finance/ch08.js'; import ch9 from './finance/ch09.js'; import ch10 from './finance/ch10.js'; import ch11 from './finance/ch11.js';

/** Prices read £2.50 rather than £2.5, and "an £8m cap" rather than "a £8m cap". */
const tidy = (v) => (typeof v === 'string' ? v.replace(/£([\d,]+\.\d)(?![\dkm])/g, '£$10').replace(/\b([Aa]) (?=£(?:8|1[18](?!\d)))/g, '$1n ') : Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tidy(x)])) : v);
const chapters = [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10, ch11];
for (const c of chapters) for (const s of c.skills) s.rungs = s.rungs.map(([rating, seconds, make]) => [rating, seconds, (r) => { const q = make(r); if (!q) return q; const { data, ...rest } = q; return data === undefined ? tidy(rest) : { ...tidy(rest), data }; }]);

export default { id: 'finance', name: 'Finance', chapters };
