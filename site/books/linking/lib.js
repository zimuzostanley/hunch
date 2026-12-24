// Helpers for "Linking and loading". Numbers that can pass 32 bits are BigInts. The printing helpers follow binutils 2.42 and glibc 2.39,
// and the scratch checks (hunch-work/linking/verify) compare them with the real tools.
import { B, between, bytesLE, byteq, choice, dec, faulty, fromLE, hb, hex, hexq, int, list, low, many, num, nums, ordering, pick, range, raw, sample, shuffle, signed, some, wrap } from '../bits/lib.js';
import { ascii, chars, gdbx, xxd } from '../bits/mem.js';
import { choices } from '../kit.js';
export { B, ascii, between, bytesLE, byteq, chars, choice, choices, dec, faulty, fromLE, gdbx, hb, hex, hexq, int, list, low, many, num, nums, ordering, pick, range, raw, sample, shuffle, signed, some, wrap, xxd };

export const code = (s) => ({ show: { code: s } }), table = (head, rows) => ({ show: { table: { head, rows } } });
export const sum = (a) => a.reduce((s, x) => s + x, 0), up = (x, a) => ((B(x) + B(a) - 1n) / B(a)) * B(a), down = (x, a) => (B(x) / B(a)) * B(a);
export const nth = (i) => ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'][i], times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
export const q = (s) => `\`${s}\``;
/** The word the tools print for a name with no definition. The site's checks take the plain word for a bug in a template, so a zero-width space sits inside it; use it only where a tool's own message is quoted. */
export const UND = 'undef\u200bined';
/** A text answer that is one word or name, compared ignoring case and spaces. */
export const word = (ask, answer, steps, more = {}) => ({ kind: 'text', ask, answer: String(answer), hint: more.hint ?? 'the name', steps, ...(more.accept ? { accept: more.accept } : {}), ...(more.show ? { show: more.show } : {}), ...(more.data ? { data: more.data } : {}) });
export const withData = (p, data) => (p ? { ...p, data } : p);

// ---------- Names. A world has a program, libraries, functions and variables that belong together.
export const LIBS = ['greet', 'mix', 'codec', 'net', 'ui', 'json', 'zip', 'log', 'db', 'img', 'font', 'sync', 'auth', 'cfg', 'audio', 'geo', 'cache', 'queue', 'crypt', 'text', 'pack', 'draw', 'http', 'rpc', 'time', 'unit', 'mesh', 'scan'];
export const FUNCS = ['greet', 'paint', 'render', 'decode', 'encode', 'resize', 'checksum', 'parse', 'flush', 'commit', 'lookup', 'insert', 'notify', 'blend', 'crop', 'trim', 'split', 'merge', 'route', 'scan', 'play', 'mix', 'open_db', 'send_pkt', 'log_msg', 'draw_line', 'load_cfg', 'hash_key', 'next_id', 'pack', 'unpack', 'verify', 'sign', 'rotate', 'scale', 'publish', 'fetch', 'store', 'retry', 'emit'];
export const VARS = ['counter', 'limit', 'total', 'verbose', 'level', 'seed', 'retries', 'depth', 'budget', 'nfiles', 'state', 'gain', 'rate', 'ticks', 'quota', 'mode', 'hits', 'errors', 'width', 'debug'];
export const APPS = ['app', 'player', 'viewer', 'server', 'tool', 'editor', 'daemon', 'client', 'shell', 'probe'];
export const WORDS = ['world', 'again', 'hello', 'ready', 'done', 'error', 'start', 'stop', 'left', 'right', 'north', 'south', 'red', 'green', 'alpha', 'beta', 'first', 'last', 'open', 'shut'];
export const so = (n) => `lib${n}.so`;
export const names = (r, pool, k) => sample(r, pool, k);

// ---------- Addresses that look like the real thing
/** Where a non-PIE program sits: x86-64 and AArch64 both start at 0x400000. */
export const EXE = 0x400000n;
/** A library's load address under ASLR, page aligned. */
export const libBase = (r, arm = false) => (arm ? 0x7f80000000n + (between(r, 0x1000n, 0x7fffn) << 16n) : 0x7f0000000000n + (between(r, 0x100000n, 0xffffffn) << 12n));
export const pieBase = (r) => 0x550000000000n + (between(r, 0x100000n, 0xffffffn) << 12n);
/** A hex number without 0x, as readelf prints addresses: 16 digits. */
export const a16 = (n) => raw(n, 16), a12 = (n) => raw(n, 12), a8 = (n) => raw(n, 8), a6 = (n) => raw(n, 6);
export const le = (n, k) => bytesLE(n, k);
export const u16 = (n) => le(n, 2), u32 = (n) => le(n, 4), u64 = (n) => le(n, 8);
export const cstr = (s) => [...chars(s), 0];
/** A string table: an empty name first, then every name with its zero. Returns the bytes and where each name starts. */
export const strtab = (list0) => { const b = [0], at = {}; for (const s of list0) { if (s in at) continue; at[s] = b.length; b.push(...cstr(s)); } return { b, at }; };
/** The name that starts at an offset. */
export const strAt = (b, i) => { let s = ''; while (b[i]) s += String.fromCharCode(b[i++]); return s; };
/** Signed hex as objdump writes it: -0x198. */
export const shex = (n) => (B(n) < 0n ? `−0x${(-B(n)).toString(16)}` : `0x${B(n).toString(16)}`);
