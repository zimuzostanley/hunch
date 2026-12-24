// A small model of C++ types: integers by width, and declarators read from the name outwards. LP64.
import { int, pick, range } from './lib.js';
export const INT = { 'signed char': [8, 1], 'unsigned char': [8, 0], short: [16, 1], 'unsigned short': [16, 0], int: [32, 1], unsigned: [32, 0], long: [64, 1], 'unsigned long': [64, 0], bool: [1, 0], char: [8, 1], 'long long': [64, 1], 'unsigned long long': [64, 0], std_size: [64, 0] };
/** The value v takes when stored in type t (a BigInt in and out). */
export const fit = (v, t) => { if (t === 'bool') return v ? 1n : 0n; const [w, s] = INT[t], m = 1n << BigInt(w), x = ((BigInt(v) % m) + m) % m; return s && x >= m / 2n ? x - m : x; };
const RANK = { bool: 0, char: 1, 'signed char': 1, 'unsigned char': 1, short: 2, 'unsigned short': 2, int: 3, unsigned: 3, long: 4, 'unsigned long': 4, 'long long': 5, 'unsigned long long': 5 };
export const promote = (t) => (RANK[t] < 3 ? 'int' : t);
const UN = { int: 'unsigned', long: 'unsigned long', 'long long': 'unsigned long long' };
/** The common type of two arithmetic types: the usual arithmetic conversions. */
export const common = (a, b) => { for (const f of ['long double', 'double', 'float']) if (a === f || b === f) return f; a = promote(a); b = promote(b); if (a === b) return a; const [sa, sb] = [INT[a][1], INT[b][1]]; if (sa === sb) return RANK[a] > RANK[b] ? a : b; const [u, s] = sa ? [b, a] : [a, b]; if (RANK[u] >= RANK[s]) return u; return INT[s][0] > INT[u][0] ? s : UN[s]; };
/** Type of an integer literal, by its spelling. */
export const literalType = (s) => { const [, body, suf] = s.toLowerCase().replace(/'/g, '').match(/^(0x[\da-f]+|0b[01]+|\d+)([ul]*)$/), dec = /^[1-9]/.test(body), v = BigInt(/^0\d/.test(body) ? `0o${body.slice(1)}` : body), u = suf.includes('u'), l = suf.includes('l'), T = (l ? ['long', 'unsigned long'] : ['int', 'unsigned', 'long', 'unsigned long']).filter((t) => (u ? !INT[t][1] : dec ? INT[t][1] : true)); return [T.find((t) => fit(v, t) === v), v]; };

// ---------- Declarators. A type is [ops, base]; ops stand in the order in which one reads from the name: ['arr', 3], ['ptr'], ['cptr'], ['ref'], ['fn', 'int'].
export const SIZE = { char: 1, bool: 1, short: 2, int: 4, float: 4, long: 8, double: 8, unsigned: 4 };
export const declare = ([ops, base], name = '') => { let s = name, was = ''; for (const [k, n] of ops) { if (k === 'ptr') s = `*${s}`; else if (k === 'cptr') s = `*const ${s}`.trimEnd(); else if (k === 'ref') s = `&${s}`; else { if (/ptr|ref/.test(was)) s = `(${s})`; s += k === 'arr' ? `[${n}]` : `(${n})`; } was = k; } return `${base} ${s}`.trimEnd(); };
/** The type written without a name, as in decltype or a template argument. */
export const spell = (t) => declare(t, '').replace(/ (?=\[|\()/, ' ').replace(/\*const$/, '*const');
export const english = ([ops, base]) => { let s = '', many = false; const an = (w) => (/^[aeiou]/.test(w) ? 'an' : 'a'); ops.forEach(([k, n], i) => { const one = i ? !many : true, W = { ptr: 'pointer', cptr: 'const pointer', ref: 'reference', arr: 'array', fn: 'function' }[k]; s += one ? `${an(W)} ${W}` : `${W}s`; if (k === 'arr') { s += ` of ${n} `; many = true; } else if (k === 'fn') { s += `${n === 'void' || n === '' ? '' : ` taking ${n === 'int' ? 'an int' : `a ${n}`}`} returning `; many = false; } else { s += ' to '; many = false; } }); return s + (many ? `${base}s` : `${an(base)} ${base}`); };
export const sizeOf = ([ops, base]) => { if (!ops.length) return SIZE[base.replace(/const /, '')]; const [[k, n], ...rest] = ops; return k === 'arr' ? n * sizeOf([rest, base]) : k === 'ref' ? sizeOf([rest, base]) : 8; };
/** A random legal declarator with n parts. */
export const randomType = (r, n, bases = ['int', 'char', 'double', 'short'], ref = 0.2, fn = 0.35) => { for (;;) { const ops = []; for (let i = 0; i < n; i++) { const was = ops.at(-1)?.[0], can = [['ptr'], ['ptr'], ...(was !== 'fn' && !(was === 'arr' && ops.filter((o) => o[0] === 'arr').length > 1) ? [['arr', int(r, 2, 9)]] : []), ...(was !== 'fn' && was !== 'arr' && r() < fn ? [['fn', pick(r, ['int', 'char', 'double'])]] : []), ...(i === 0 && r() < ref ? [['ref']] : [])]; ops.push(pick(r, can)); } if (ops[0][0] === 'fn' || ops.at(-1)[0] === 'ref') continue; return [ops, pick(r, bases)]; } };
export const shuffleOps = (r, [ops, base]) => { const o = [...ops], i = int(r, 0, o.length - 2); [o[i], o[i + 1]] = [o[i + 1], o[i]]; return [o, base]; };
export const legal = ([ops]) => ops.every(([k], i) => { const n = ops[i + 1]?.[0]; return !(i && k === 'ref') && !(k === 'fn' && (n === 'fn' || n === 'arr')) && !(k === 'arr' && (n === 'fn' || n === 'ref')); });
export { range };
