import { LET, assert, bitsOf, fromBits, grab, hex, hexes, little, rows, which } from './kit.js';
const strips = (q) => q.show.code.split('\n').slice(1).map((l) => new Set([...l.slice(8)].flatMap((c, i) => (c === '+' ? [i] : []))));
const common = (S) => [...Array(40).keys()].filter((i) => S.every((s) => s.has(i)));
/** Steps up and down that stay good; below zero, how far outside. */
const room = (s, x) => Math.min(x - Math.min(...s), Math.max(...s) - x);
const LINES = [/^host reset/, /^link up/, /^read \d+ blocks OK/, /^image accepted/, /^entered memory/, /^read training/, /^memory test pass/];
/** Each claim against the seven lines, written out by hand: 1 proved when that line is the last, 0 not proved, x doubtful and so never to be asked. */
export const CLAIMS = [
  [/^The storage controller on the chip answered/, '1111111'], [/^The storage device answered/, '0111111'], [/^A link to the storage device worked/, '0111111'], [/right boot unit/, '000xxxx'], [/without reporting an error$/, '0011111'],
  [/right program$/, '000xxxx'], [/^The image passed every check/, '0001111'], [/first instruction ran/, '0000111'], [/^The next program was started/, '0000111'], [/^Main memory works/, '00000xx'],
  [/^The chosen setting read/, '0000011'], [/room to spare/, '0000000'], [/^Main memory held the test data/, '0000001'], [/^Every address/, '0000000'],
];
export const lastLine = (q) => { const l = grab(q.ask, /"\[\d+\] (.+)"/)[0], k = LINES.findIndex((re) => re.test(l)); assert.ok(k >= 0); return k; };
export default {
  'dram-row': [(q) => { const [c, b] = grab(q.ask, /bits 0 to (\d+) the column, bits \d+ to (\d+) the bank/).map((x) => +x + 1), w = bitsOf(hexes(q.ask)[0], 40); return [fromBits(w.slice(b)), fromBits(w.slice(c, b)), fromBits(w.slice(0, c))]; },
    (q) => { const [ms, k, t] = grab(q.ask, /within (\d+) ms, and (\d+) commands.*busy for (\d+) ns/).map(Number), p = (100 * k * t) / (ms * 1000000); assert.ok(Math.abs(p - q.answer) < 0.0051, `${p}`); return q.answer; },
    (q) => { const open = new Map(); let k = 0; for (const a of hex(q.show.code)) { const bank = Math.floor(a / 4096) % 4, row = Math.floor(a / 16384); if (open.get(bank) !== row) k++; open.set(bank, row); } return k; },
    (q) => { const [rcd, rp, cl] = grab(q.ask, /takes (\d+) ns, and closing .* takes (\d+) ns. A read .* takes (\d+) ns/).map(Number), open = new Map(); let t = 0; for (const [, b, w] of rows(q)) { if (open.has(b) && open.get(b) !== w) { t += rp; open.delete(b); } if (!open.has(b)) { t += rcd; open.set(b, w); } t += cl; } return t; }],
  'read-window': [(q) => { const c = common(strips(q)); return [c[0], c.at(-1), (c[0] + c.at(-1)) / 2]; },
    (q) => { const S = strips(q), s = Number(grab(q.ask, /chose setting (\d+)/)[0]), all = (x) => Math.min(...S.map((w) => room(w, x))); return [all(s), Math.max(...Array.from({ length: 22 }, (_, x) => all(x)))]; },
    (q) => { const S = strips(q), mid = Number(grab(q.ask, /cold window, (\d+),/)[0]), all = Array.from({ length: 28 }, (_, x) => Math.min(...S.map((w) => room(w, x)))), best = Math.max(...all); assert.equal(all.filter((x) => x === best).length, 1); return [all.indexOf(best), best, room(S[1], mid)]; },
    (q) => { const S = strips(q), D = Number(grab(q.ask, /delay of 0 to (\d)/)[0]); let best = 0; for (let k = 0; k < (D + 1) ** 3; k++) { const d = [k % (D + 1), Math.floor(k / (D + 1)) % (D + 1), Math.floor(k / (D + 1) ** 2)]; best = Math.max(best, common(S.map((s, i) => new Set([...s].map((x) => x + d[i])))).length); } return [common(S).length, best]; }],
  relocation: [(q) => { const [a, r, b] = hexes(q.ask); return r + b - a; },
    (q) => { const [a, b] = hexes(q.ask), p = little(grab(q.show.code, /: (.+)$/)[0].split(' ').map((x) => parseInt(x, 16))); let v = p - a + b; const out = []; for (let i = 0; i < 8; i++) { out.push((v % 256n).toString(16).padStart(2, '0')); v /= 256n; } return out.join(' '); },
    (q) => { const d = hex(q.ask)[0]; return which(q, ([c]) => (/^ldr/.test(c) ? false : /^adrp/.test(c) ? d % 4096 === 0 : true)); }],
  'last-proof': [(q) => { const k = lastLine(q); return which(q, ([s]) => { const c = CLAIMS.find((x) => x[0].test(s)); assert.ok(c, s); assert.notEqual(c[1][k], 'x', `doubtful: ${s}`); return c[1][k] === '1'; }); },
    (q) => { const k = Number(grab(q.ask, /at least (\d) good/)[0]); return rows(q).filter(([, a, b, s]) => s - a < k || b - s < k).length; },
    (q) => { const [c, w, ref] = grab(q.ask, /this board: (\d+) cold, (\d+) warm. On a reference board: (\d+) cold/).map(Number), want = /never shown one/.test(q.ask) ? /console/ : c < w ? (assert.ok(ref < w, 'the other board never fails'), /supply longer/) : ref > 0 ? /solder joints/ : /settings in the image/; return LET[rows(q).findIndex((r) => want.test(r[1]))]; }],
};
