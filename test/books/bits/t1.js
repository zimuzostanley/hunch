// Chapter 1, checked from the words of each question.
import { assert, bitsOf, fromBits, grab, hexes, ints, lit, pow, runC } from './kit.js';
/** A numeral's value by counting digits up from the left, in any base. */
const worth = (s, b) => { let v = 0n; for (const c of s.replace(/ /g, '').toLowerCase()) { const d = '0123456789abcdef'.indexOf(c); assert.ok(d >= 0 && d < b, `${c} in base ${b}`); let t = 0n; for (let i = 0; i < b; i++) t += v; v = t + BigInt(d); } return v; };
const prefixed = (s) => worth(s.slice(2), { b: 2, o: 8, x: 16 }[s[1]]);
const binHex = (q) => worth(grab(q.ask, /^([01 ]+) in hex/)[0], 2), units = { KiB: 1024n, MiB: 1048576n, GiB: 1073741824n, TiB: 1099511627776n };
const mode = (s) => { let v = 0n; [...s].forEach((c, i) => { if ('rwxst'.includes(c)) v += pow(8 - i); if ('sS'.includes(c)) v += i === 2 ? 2048n : 1024n; if ('tT'.includes(c)) v += 512n; }); return v; };
const maps = (q) => grab(q.show.code, /^([0-9a-f]+)-([0-9a-f]+)/).map((x) => BigInt(`0x${x}`)), two = (q) => grab(q.ask, /^(\S+) and (\S+) in/);
/** Works out 2^a × 2^b, 2^a + 2^b + 2^c and so on. */
const powers = (t) => { const s = t.replace(/\$/g, ''), e = [...s.matchAll(/2\^\{(\d+)\}/g)].map((m) => pow(m[1])); if (s.includes('\\times')) return e[0] * e[1]; if (s.includes('\\div')) return e[0] / e[1]; if (s.includes('-')) return e[0] - (e[1] ?? 1n); return e.reduce((a, b) => a + b, 0n); };
const count = (v) => { let n = 0; while (v > 1n) { assert.equal(v % 2n, 0n); v /= 2n; n++; } return n; };
export default {
  'place-value': [
    (q) => prefixed(grab(q.ask, /What is (\S+) in/)[0]),
    (q) => { const [a, s] = grab(q.ask, /^(\S+) ([+-]) 1$/); return prefixed(a) + (s === '+' ? 1n : -1n); },
    (q) => { const [n, d] = grab(q.ask, /In 0x(\w+), how much is the digit (\w)/), i = n.indexOf(d); assert.equal(n.lastIndexOf(d), i); return worth(n, 16) - worth(`${n.slice(0, i)}0${n.slice(i + 1)}`, 16); },
    (q) => { const [s, v] = grab(q.ask, /digits (\d+) are worth (\d+)/), ok = []; for (let b = 2; b < 200; b++) if ([...s].every((c) => Number(c) < b) && [...s].reduce((t, c) => t * b + Number(c), 0) === Number(v)) ok.push(b); assert.equal(ok.length, 1); return ok[0]; },
    (q) => runC(q.show.code).printed,
  ],
  'sixteen-nibbles': [
    (q) => worth(grab(q.ask, /Write 0x(\w+) in/)[0], 16), binHex,
    (q) => grab(q.ask, /decimal: (.*)\.$/)[0].split(', ').reduce((t, c) => t + Number(worth(c, 16)), 0),
    (q) => fromBits(bitsOf(hexes(q.ask)[0], 12).reverse()),
  ],
  'binary-hex': [binHex, (q) => hexes(q.ask)[0], (q) => worth(q.show.code, 2), (q) => `0x${worth(grab(q.ask, /is ([01]+) in/)[0], 2).toString(16).toUpperCase()}`, (q) => worth(q.show.code.replace('\n', ''), 2)],
  octal: [(q) => worth(grab(q.ask, /Octal (\d+)/)[0], 8), (q) => hexes(q.ask)[0]],
  'unix-permissions': [
    (q) => mode(q.show.code.slice(1, 10)), (q) => mode(q.show.code.slice(1, 10)),
    (q) => { const [m, o, g, u, k] = grab(q.ask, /mode (\d{4}), owner uid (\d+) and group gid (\d+)\. A user with uid (\d+) and gid (\d+)/), s = Number(m[0]); assert.ok(Number(m[3]) % 2, 'others may run it'); return [s >= 4 ? o : u, [2, 3, 6, 7].includes(s) ? g : k]; },
    (q) => { if (/umask/.test(q.ask)) { const [a, u] = grab(q.ask, /mode 0(\d+)\. The umask is 0(\d+)/).map((x) => bitsOf(worth(x, 8), 9)); return fromBits(a.map((x, i) => x && !u[i])); }
      const [a, ops] = grab(q.ask, /mode 0(\d+)\. .*chmod (\S+)\?/), b = bitsOf(worth(a, 8), 9); for (const o of ops.split(',')) for (const c of o.slice(2)) b['ogu'.indexOf(o[0]) * 3 + 'xwr'.indexOf(c)] = o[1] === '+' ? 1 : 0; return fromBits(b); },
  ],
  'powers-of-two': [
    (q) => { if (/^0x\w+ × 0x/.test(q.ask)) { const [a, b] = hexes(q.ask); return a * b; } return /what power/.test(q.ask) ? count(hexes(q.ask)[0]) : powers(q.ask); }, (q) => powers(q.ask),
    (q) => { if (/^How many bytes/.test(q.ask)) { const [n, u] = grab(q.ask, /is (\d+) (\w+)\?/); return BigInt(n) * units[u]; } const [n, u, m, v] = grab(q.ask, /blocks of (\d+) (\w+) fit in (\d+) (\w+)\?/), all = BigInt(m) * units[v], one = BigInt(n) * units[u]; assert.equal(all % one, 0n); return /Answer in hex/.test(q.ask) ? all / one : count(all / one); },
    (q) => powers(q.ask),
    (q) => { const [k, a] = grab(q.ask, /is (\d+) \\times 2\^\{(\d+)\}/), v = Number(k) * Number(pow(a)), size = { thousand: 1e3, million: 1e6, billion: 1e9, trillion: 1e12, hundred: 1e2 }, off = (o) => { const [x, u] = grab(o, /about ([\d.]+) (\w+)/); return Math.abs(Math.log(Number(x) * size[u] / v)); }, best = [...q.options].sort((x, y) => off(x) - off(y)); assert.ok(off(best[0]) < 0.12 && off(best[1]) > 0.5, best.join()); return best[0]; },
  ],
  'hex-to-decimal': [two, (q) => hexes(q.ask)[0], (q) => hexes(q.ask)[0], (q) => hexes(q.ask)[0], (q) => { const [h, d] = grab(q.ask, /apart are (\S+) and decimal (\d+)\?/); return Math.abs(parseInt(h, 16) - Number(d)); }],
  'decimal-to-hex': [two, ...Array(4).fill((q) => lit(grab(q.ask, /^Decimal (\d+) in/)[0]))],
  'address-ranges': [
    (q) => { const [a, b] = maps(q); return b - a; }, (q) => { const [a, b] = maps(q); let n = 0; for (let p = a; p < b; p += 4096n) n++; return n; },
    (q) => { const [n, a] = hexes(q.ask); let last = a; for (let i = 1n; i < n; i++) last++; return last; },
    (q) => { const [a, b] = maps(q); return (b - a + 1n) / 1048576n; },
    (q) => { const [n, a] = hexes(q.ask), seen = new Set(); for (let i = 0n; i < n; i++) seen.add((a + i) / 4096n); return seen.size; },
  ],
};
