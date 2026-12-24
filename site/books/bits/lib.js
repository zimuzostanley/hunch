// Helpers for "Binary, hex and memory". Anything that can pass 32 bits is a BigInt: JavaScript's own bit operators are signed and 32-bit.
import { choices, int, mod, nonzero, pick, sample, shuffle } from '../kit.js';
export { choices, int, mod, nonzero, pick, sample, shuffle };
export const B = BigInt, range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));

// ---------- Writing numbers down
/** 0x9FF, for the short numbers worked in the head. */
export const hex = (n, w = 0) => `0x${B(n).toString(16).toUpperCase().padStart(w, '0')}`;
/** 0x7f3a1000, for addresses and whatever a tool prints. */
export const low = (n, w = 0) => `0x${B(n).toString(16).padStart(w, '0')}`;
export const raw = (n, w = 0) => B(n).toString(16).padStart(w, '0');
export const D = (n) => Number(n).toString(16).toUpperCase();
export const bits = (n, w = 0) => B(n).toString(2).padStart(w, '0');
/** Spaces every k digits, counted from the right. */
export const group = (s, k = 4) => { const out = []; for (let i = s.length; i > 0; i -= k) out.unshift(s.slice(Math.max(0, i - k), i)); return out.join(' '); };
export const bin = (n, w = 0) => group(bits(n, w));
export const oct = (n) => B(n).toString(8);
/** A decimal with a real minus sign. */
export const dec = (n) => String(n).replace('-', '−');
export const list = (a, and = 'and') => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${and} ${a.at(-1)}`);
export const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
/** Digits of a hex number, highest first. */
export const digs = (n, w = 0) => [...raw(n, w)].map((c) => parseInt(c, 16));

// ---------- Two's complement, any width
export const wrap = (n, w) => BigInt.asUintN(w, B(n)), signed = (n, w) => BigInt.asIntN(w, B(n));
export const popcount = (n) => [...B(n).toString(2)].filter((c) => c === '1').length;
export const bytesLE = (n, k) => range(k, (i) => Number((wrap(n, 64) >> B(8 * i)) & 255n));
export const fromLE = (b) => b.reduceRight((a, x) => (a << 8n) | B(x), 0n);
export const hb = (b) => b.map((x) => raw(x, 2)).join(' ');

// ---------- Random numbers
/** A BigInt from lo to hi, both included. */
export const between = (r, lo, hi) => { lo = B(lo); hi = B(hi); const span = hi - lo + 1n; let x = 0n; for (let i = 0; i < 5; i++) x = (x << 16n) | B(int(r, 0, 65535)); return lo + (x % span); };
export const word = (r, w) => between(r, 1n << B(w - 1), (1n << B(w)) - 1n);
/** Chooses among makers with weights: some(r, [[3, f], [1, g]]). */
export const some = (r, opts) => { let t = r() * opts.reduce((a, o) => a + o[0], 0); for (const [w, f] of opts) if ((t -= w) < 0) return f(); return opts.at(-1)[1](); };
export const heap = (r) => 0x550000000000n + (between(r, 0x1000000n, 0xfffffffn) << 12n), lib = (r) => 0x7f0000000000n + (between(r, 0x1000000n, 0xfffffffn) << 12n);

// ---------- Problems
export const num = (ask, answer, steps, more = {}) => ({ kind: 'num', ask, answer: Number(answer), steps, ...more });
export const nums = (ask, fields, steps, more = {}) => ({ kind: 'nums', ask, fields: fields.map(([label, answer, base]) => ({ label, answer: Number(answer), ...(base ? { base } : {}) })), steps, ...more });
export const hexq = (ask, n, steps, more = {}) => ({ kind: 'text', ask, base: 16, answer: (more.low ? low : hex)(n), hint: more.hint ?? 'in hex', steps, ...(more.show ? { show: more.show } : {}) });
export const binq = (ask, n, steps, more = {}) => ({ kind: 'text', ask, base: 2, answer: `0b${bits(n, more.w ?? 0)}`, hint: more.hint ?? 'in binary', steps, ...(more.show ? { show: more.show } : {}) });
export const octq = (ask, n, steps, more = {}) => ({ kind: 'text', ask, base: 8, answer: `0o${oct(n)}`, hint: more.hint ?? 'in octal', steps, ...(more.show ? { show: more.show } : {}) });
export const byteq = (ask, b, steps, more = {}) => ({ kind: 'text', ask, base: 16, bytes: true, answer: hb(b), hint: more.hint ?? `${many(b.length, 'byte')}, in memory order`, steps, ...(more.show ? { show: more.show } : {}) });
export const choice = (r, ask, right, wrongs, steps, more = {}) => { const c = choices(r, right, wrongs); return c && { kind: 'pick', ask, ...c, steps, ...more }; };

/** A proof with ways to spoil it. p = { claim, lines, needs?, faults: [[line, spoiled text, why it fails, what is true]], decoys?, tip }. */
export const ordering = (p) => ({ kind: 'order', ask: 'Put the steps of this argument in order.', claim: p.claim, lines: p.lines, ...(p.needs ? { needs: p.needs } : {}), steps: [...(p.why ?? []), p.tip] });
export const faulty = (r, p, sound = 0.15) => {
  const ask = 'Find the first line that does not follow, or say that every line is right.';
  if (r() < sound) return { kind: 'flaw', ask, claim: p.claim, lines: p.lines, bad: -1, because: sample(r, p.faults.map((f) => f[2]), 3), right: -1, steps: ['Every line follows from the ones before it.', p.tip] };
  const f = pick(r, p.faults), others = p.faults.filter((x) => x !== f).map((x) => x[2]), because = shuffle(r, [f[2], ...sample(r, [...new Set(others)], 2)]);
  return { kind: 'flaw', ask, claim: p.claim, lines: p.lines.map((l, i) => (i === f[0] ? f[1] : l)), bad: f[0], because, right: because.indexOf(f[2]), steps: [`Line ${f[0] + 1} fails. ${f[2]}.`, f[3], p.tip] };
};

// ---------- Saying how it's done
/** How a quick person remembers each nibble. */
export const NIB = ['0000', '0001', '0010', '0011', '0100', '0101', '0110', '0111', '1000', '1001', '1010', '1011', '1100', '1101', '1110', '1111'];
export const HOOK = ['nothing on', '1', '2', '2 + 1', '4', '4 + 1, the mirror of A', '4 + 2', '8 less 1, so three ones', '8', '8 + 1', '8 + 2', '8 + 2 + 1, A with the last bit on', '8 + 4, twelve', '8 + 4 + 1, C with the last bit on', 'F with the last bit off', 'all four on'];
export const nibbles = (n, w = 0) => digs(n, w).map((d) => `${D(d)} is ${NIB[d]}`).join(', ');
/** A byte to decimal the short way. */
export const byteWay = (n) => {
  const [a, b] = [n >> 4, n & 15], h = hex(n, 2);
  if (n >= 0xf0) return `${h} is ${256 - n} below 0x100, and 256 − ${256 - n} = ${n}.`;
  if (n !== 128 && Math.abs(n - 128) <= 6) return `${h} is ${Math.abs(n - 128)} ${n > 128 ? 'above' : 'below'} 0x80, which is 128: that makes ${n}.`;
  if (n !== 100 && Math.abs(n - 100) <= 4) return `${h} is ${Math.abs(n - 100)} ${n > 100 ? 'above' : 'below'} 0x64, which is 100: that makes ${n}.`;
  return a === 0 ? `${h} is the single digit ${D(b)}, which is ${n}.` : `${a > 9 ? `${D(a)} is ${a}, and ` : ''}${a} × 16 = ${a * 16}. ${b ? `Add ${b > 9 ? `${D(b)}, which is ${b},` : b} to get ${n}.` : 'The low digit adds nothing.'}`;
};
/** Decimal to hex, up to a byte. */
export const toByte = (n) => (n >= 0xf0 && n < 256 ? `${n} is ${256 - n} below 256, so it is 0x100 − ${256 - n} = ${hex(n)}.` : `16 goes into ${n} ${n >> 4 === 1 ? 'once' : `${n >> 4} times`}, with ${n & 15} left. The digits are ${D(n >> 4)} and ${D(n & 15)}: ${hex(n)}.`);
/** Adding two hex numbers column by column, from the right. */
export function columns(a, b) {
  const x = digs(a).reverse(), y = digs(b).reverse(), out = []; let c = 0;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if (i >= y.length && !c) break;
    const p = x[i] ?? 0, q = y[i] ?? 0, s = p + q + c, parts = [...(i < x.length ? [D(p)] : []), ...(i < y.length ? [D(q)] : []), ...(c ? ['1'] : [])];
    out.push(`${parts.join(' + ')} = ${s > 15 ? `0x1${D(s - 16)}, write ${D(s - 16)} carry 1` : D(s)}`); c = s > 15 ? 1 : 0;
  }
  return out.map((s, i) => (i ? s : `Right to left: ${s}`)).join('; ') + '.';
}
/** Taking b from a by counting up: the stops on the way. */
export function countUp(a, b) {
  a = B(a); b = B(b); const hops = []; let at = b;
  for (let u = 16n; at < a; u *= 16n) { const next = (at / u + 1n) * u; if (at % u && next <= a) { hops.push([next - at, next]); at = next; } else if (next > a || u > a) break; }
  if (at < a) hops.push([a - at, a]);
  return hops;
}
export const climb = (a, b, f = low) => { const hops = countUp(a, b); return `Count up from ${f(b)}: ${hops.map(([d, to]) => `${f(d)} to ${f(to)}`).join(', then ')}.`; };
