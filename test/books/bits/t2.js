// Chapter 2, checked from the words of each question.
import { assert, bitsOf, grab, hexes, ints, pow, runC } from './kit.js';
/** Long addition on strings of hex digits, by table lookup. */
const H = '0123456789abcdef', add = (a, b) => { const [x, y] = [a, b].map((v) => v.toString(16).padStart(20, '0')); let c = 0, out = ''; for (let i = 19; i >= 0; i--) { const s = H.indexOf(x[i]) + H.indexOf(y[i]) + c; out = H[s % 16] + out; c = s > 15 ? 1 : 0; } return BigInt(`0x${out}`); };
const sum = (q) => { const [a, b] = hexes(q.ask); return add(a, b); }, gap = (a, b) => { let d = 0n; for (let u = pow(60); u; u /= 2n) if (add(b, d + u) <= a) d += u; return d; };
const B = BigInt;
export default {
  'add-hex': [sum, sum, sum, (q) => { const [a, b, c] = hexes(q.ask); return add(add(a, b), c); }],
  'subtract-hex': [(q) => gap(...hexes(q.ask)), (q) => gap(...hexes(q.ask)), (q) => { const [b, a] = hexes(q.ask); return gap(a, b); }, (q) => gap(...hexes(q.ask))],
  'binary-addition': [
    (q) => { const [a, b] = grab(q.ask, /^([01]+) \+ ([01]+),/).map((x) => B(`0b${x}`)); return add(a, b); },
    (q) => { const n = hexes(q.ask)[0], [x, y] = [bitsOf(n, 40), bitsOf(n + 1n, 40)]; return x.filter((b, i) => b !== y[i]).length; },
    (q) => { const [a, b] = grab(q.ask, /holds ([01 ]+)\. Add ([01 ]+)\./).map((x) => B(`0b${x.replace(/ /g, '')}`)); return [(a + b) % 256n, (a + b) / 256n]; },
    (q) => { const [a, b] = hexes(q.ask); let n = 0; for (let i = 1; i < 12; i++) if (a % pow(i) + b % pow(i) >= pow(i)) n++; return n; },
  ],
  'powers-scale': [
    (q) => hexes(q.ask)[0] * B(grab(q.ask, /× (\d+)$/)[0]),
    (q) => { const o = hexes(q.ask)[0]; let k = 0n; while (k * 8n < o) k++; assert.equal(k * 8n, o); return k; },
    (q) => { const n = hexes(q.ask)[0], m = B(grab(q.ask, /by (\d+)\./)[0]); return [n / m, n % m]; },
    (q) => { const n = hexes(q.ask)[0]; let v = 0n; for (let i = 0; i < Number(grab(q.ask, /× (\d+)$/)[0]); i++) v = add(v, n); return v; },
    (q) => { const [k, i] = grab(q.ask, /each element is (\d+) bytes.*element (\d+),/); let p = hexes(q.ask)[0]; for (let j = 0; j < Number(i); j++) p = add(p, B(k)); return p; },
    (q) => { const [a, x] = hexes(q.ask), k = B(grab(q.ask, /records of (\d+) bytes/)[0]); let i = 0, p = a; while (p + k <= x) { p += k; i++; } return [i, x - p]; },
  ],
  alignment: [
    (q) => { const a = hexes(q.ask)[0]; let n = 1n; while (a % (2n * n) === 0n) n *= 2n; return n; },
    (q) => { let a = hexes(q.ask)[0]; const [d, n] = grab(q.ask, /(up|down) to a multiple of (\d+)/); while (a % B(n)) a += d === 'up' ? 1n : -1n; return a; },
    (q) => { let a = hexes(q.ask)[0], n = 0; const m = B(grab(q.ask, /multiple of (\d+)/)[0]); while (a % m) { a++; n++; } return n; },
    (q) => runC(q.show.code).y,
    (q) => { let p = hexes(q.ask)[0], at; for (const s of grab(q.ask, /alignment: (.*)\. At what/)[0].split('; ')) { const [n, m] = ints(s); while (p % B(m)) p++; at = p; p += B(n); } return at; },
  ],
};
