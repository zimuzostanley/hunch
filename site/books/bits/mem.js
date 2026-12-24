// Memory as the real tools print it. Every line here is compared with the tool itself in the scratch checks.
import { B, bytesLE, int, low, pick, range, raw } from './lib.js';
export const ascii = (b) => b.map((x) => (x > 31 && x < 127 ? String.fromCharCode(x) : '.')).join('');
export const chars = (s) => [...new TextEncoder().encode(s)];
const rows = (b, k) => range(Math.ceil(b.length / k), (i) => b.slice(i * k, i * k + k));
/** xxd -c 8, with -o at, and -g for the group size. */
export const xxd = (b, { at = 0n, cols = 8, g = 2 } = {}) => rows(b, cols).map((row, i) => { const w = Math.ceil(cols / g) * (2 * g + 1), h = row.map((x, j) => raw(x, 2) + (j % g === g - 1 ? ' ' : '')).join(''); return `${raw(B(at) + B(i * cols), 8)}: ${h.padEnd(w)} ${ascii(row)}`; }).join('\n');
/** xxd -e -c 8: every group is one little-endian number. */
export const xxde = (b, { at = 0n, cols = 8, g = 4 } = {}) => rows(b, cols).map((row, i) => `${raw(B(at) + B(i * cols), 8)}: ${range(cols / g, (j) => row.slice(j * g, j * g + g).reverse().map((x) => raw(x, 2)).join('').padStart(2 * g)).join(' ')}   ${ascii(row)}`).join('\n');
/** hexdump with no options: little-endian pairs. One line only, without the blanks it leaves at the end. */
export const hexdump = (b) => `0000000 ${range(b.length / 2, (i) => raw(b[2 * i] | b[2 * i + 1] << 8, 4)).join(' ')}\n${raw(b.length, 7)}`;
/** od -A x -t x4 (or x2). */
export const od = (b, g = 4) => `${rows(b, 16).map((row, i) => `${raw(16 * i, 6)} ${range(row.length / g, (j) => row.slice(j * g, j * g + g).reverse().map((x) => raw(x, 2)).join('')).join(' ')}`).join('\n')}\n${raw(b.length, 6)}`;
/** gdb's x/gx, x/2wx and so on for one line. gdb puts tabs between the columns; here they are already spaces. */
export const gdbx = (at, vals, size) => { let s = `${low(at)}:`; for (const v of vals) { s += ' '.repeat(8 - (s.length % 8)); s += low(v, 2 * size); } return s; };

/** A piece of memory that starts at base: write things into it, then print it. */
export function image(r, base, n) {
  const b = noise(r, n), at = (a) => { const i = Number(B(a) - B(base)); if (i < 0 || i >= n) throw new Error('outside the image'); return i; };
  const m = { b, base: B(base), end: B(base) + B(n), u: (a, v, k) => { put(b, at(a), bytesLE(v, k)); return m; }, str: (a, s) => { put(b, at(a), [...chars(s), 0]); return m; }, get: (a, k) => b.slice(at(a), at(a) + k), num: (a, k) => m.get(a, k).reduceRight((t, x) => (t << 8n) | B(x), 0n), dump: () => xxd(b, { at: base }) };
  return m;
}
export const WORDS = ['main', 'read', 'open', 'data', 'code', 'size', 'name', 'port', 'time', 'user', 'root', 'path', 'mode', 'lock', 'page', 'heap', 'task', 'node', 'next', 'list', 'fork', 'exec', 'wait', 'kill', 'pipe', 'file', 'swap', 'core', 'dump', 'init', 'boot', 'zero', 'host', 'mask', 'byte', 'word', 'load', 'jump', 'call', 'push', 'line', 'text', 'free', 'text', 'type', 'dead', 'java', 'libc', 'bash', 'echo', 'grep', 'sort', 'head', 'tail', 'less', 'make', 'test', 'link', 'copy', 'move', 'seek', 'sync', 'bind', 'send', 'recv', 'poll', 'chat', 'ring', 'tree', 'hash', 'heap', 'edge', 'loop', 'left', 'right', 'stack', 'queue', 'array', 'table', 'index', 'count', 'total', 'mount', 'shell', 'error', 'debug', 'trace', 'alloc', 'cache', 'flags', 'owner', 'group', 'clock', 'timer', 'event', 'input', 'print', 'field', 'value', 'block', 'inode', 'super', 'proxy', 'agent', 'match', 'parse', 'token', 'build', 'batch'];
export const wordOf = (r, n = 0) => { const a = n ? WORDS.filter((w) => w.length === n) : WORDS; return pick(r, a); };
export const byte = (r) => int(r, 1, 255);
/** Bytes that look like memory: small numbers, zeros and noise. */
export const noise = (r, n) => { const out = []; while (out.length < n) { const k = int(r, 0, 3); if (k === 0) out.push(...bytesLE(int(r, 1, 0xfff), 4)); else if (k === 1) out.push(...chars(wordOf(r)), 0); else out.push(...range(4, () => int(r, 0, 255))); } return out.slice(0, n); };
export const put = (b, at, src) => { src.forEach((x, i) => { b[at + i] = x; }); return b; };
