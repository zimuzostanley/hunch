// Chapter 8, worked out again from the wording and the pictures.
import { assert, grab, H, hexes, lines, plain, rows } from './kit.js';
const RANK = [/relocates itself/, /finds the \.dynamic/, /maps the libraries/, /applies the relocations/, /RELRO ranges/, /runs the initialisers/, /jumps to AT_ENTRY/];
const rising = (q) => { const at = q.lines.map((l) => { const i = RANK.findIndex((re) => re.test(l)); assert.ok(i >= 0, l); return i; }); assert.deepEqual(at, at.slice().sort((a, b) => a - b)); return true; };
/** Breadth first from the table of who asks for whom, preloads right after the program. */
const bfs = (q, pre) => { const G = Object.fromEntries(rows(q).map(([f, asks]) => [f, asks === 'nothing' ? [] : asks.split(', ')])), seen = new Set(['app', ...pre]), queue = ['app', ...pre], out = [...pre]; while (queue.length) { const f = queue.shift(); for (const d of G[f]) if (!seen.has(d)) { seen.add(d); queue.push(d); out.push(d); } } return { G, out }; };
const preOf = (t) => { const m = plain(t).match(/LD_PRELOAD=(lib\w+\.so)/); return m ? [m[1]] : []; };
const NTH = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
const tidy = (p) => { const out = []; for (const s of p.split('/').filter(Boolean)) if (s === '..') out.pop(); else out.push(s); return `/${out.join('/')}`; };
const DEBUG = [[/directories each library/, 'libs'], [/symbol was taken/, 'bindings'], [/how many relocations/, 'statistics'], [/order the objects were relocated/, 'reloc'], [/list of objects each lookup/, 'scopes'], [/symbol versions/, 'versions'], [/which file asked/, 'files']];
const pageDown = (x) => x - (x % 0x1000n), pageUp = (x) => pageDown(x + 0xfffn);
export default {
  'loader-steps': [
    rising,
    (q) => { const c = plain(q.show.code), main = /main started/.test(c); return /cannot execute/.test(c) ? (o) => /kernel could not start/.test(o) : /cannot open shared/.test(c) ? (o) => /mapping the libraries/.test(o) : /symbol lookup error/.test(c) ? (o) => (main ? /main was already running/ : /applying the relocations/).test(o) : /Segmentation fault/.test(c) ? (o) => (main ? /main was already running/ : /running the initialisers/).test(o) : assert.fail(c); },
    (q) => { const [, v, base] = hexes(q.ask); return base + v; },
  ],
  'load-order': [
    (q) => { const { out } = bfs(q, preOf(q.ask)), [which] = grab(q.ask, /loader map (\w+)\?/); return which === 'last' ? out[out.length - 1] : out[NTH.indexOf(which)]; },
    (q) => { const { out } = bfs(q, preOf(q.claim)); assert.deepEqual(q.lines, out); return true; },
    (q) => { const { G, out } = bfs(q, []); return [['app', ...out].reduce((n, f) => n + G[f].length, 0), out.length]; },
  ],
  'search-path': [
    (q) => { const L = lines(q), val = (k) => { const v = L.find((l) => l.startsWith(k)).slice(k.length).trim(); return /^\(not set\)$|^no entry$/.test(v) ? '' : v; }, at = L.findIndex((l) => l.startsWith('copies of')), copies = L.slice(at + 1).map((l) => l.trim()), [lib] = grab(L[at], /copies of (\S+):/), rp = val('RPATH of app'), run = val('RUNPATH of app'), env = val('LD_LIBRARY_PATH'), suid = val('app is setuid') === 'yes', cache = val('ld.so.cache');
      const tries = []; if (rp && !run) tries.push(`${rp}/${lib}`); if (env && !suid) tries.push(`${env}/${lib}`); if (run) tries.push(`${run}/${lib}`); let hit = tries.find((p) => copies.includes(p)); if (!hit && cache) hit = cache; hit ??= [`/lib/${lib}`, `/usr/lib/${lib}`].find((p) => copies.includes(p)); return hit ?? ((o) => /^none of them/.test(o)); },
    (q) => { const [tag, d0] = grab(q.claim, /DT_(RPATH|RUNPATH) = (\S+) and/), [d1, d2] = grab(q.claim, /LD_LIBRARY_PATH=([^:\s]+):([^:\s]+)\. /); assert.deepEqual(q.lines.slice(0, 3), tag === 'RPATH' ? [d0, d1, d2] : [d1, d2, d0]); assert.match(q.lines[3], /cache/); assert.match(q.lines[4], /default/); assert.equal(q.lines.length, 5); return true; },
    (q) => { const L = lines(q), [tag, dir] = grab(L[0], /^app\s+(RPATH|RUNPATH) (\S+)$/), own = (L[1].match(/RUNPATH (\S+)$/) ?? [])[1], env = (L[2].match(/^LD_LIBRARY_PATH\s+(\/\S+)$/) ?? [])[1]; assert.match(L[3], new RegExp(`^${dir} holds:`));
      return !own && tag === 'RPATH' ? (o) => /RPATH of app/.test(o) : env === dir ? (o) => /LD_LIBRARY_PATH/.test(o) : own === dir ? (o) => /through the RUNPATH of lib/.test(o) : (o) => /not found/.test(o); },
    (q) => { const L = q.show.code.split('\n'), dir = L[1].slice(0, L[1].lastIndexOf('/')), m = q.show.code.match(/\[\$ORIGIN([^\]]*)\]/); assert.ok(m); return tidy(dir + m[1]); },
  ],
  'ld-debug': [
    (q) => { const last = lines(q).filter((l) => /^ search /.test(l)).pop(), re = /RPATH from/.test(last) && !/RUNPATH/.test(last) ? /DT_RPATH/ : /RUNPATH from/.test(last) ? /DT_RUNPATH/ : /LD_LIBRARY_PATH/.test(last) ? /^LD_LIBRARY_PATH/ : /search cache/.test(last) ? /cache/ : /system search path/.test(last) ? /default/ : assert.fail(last); assert.match(lines(q).pop(), /trying file=/); return (o) => re.test(o); },
    (q) => { const c = q.show.code, [bias] = grab(c, /mmap\(NULL[^=]*= (0x[0-9a-f]+)/), [w] = grab(c, /mmap\((0x[0-9a-f]+), 0x[0-9a-f]+, R\|W,/); return [BigInt(bias), BigInt(w) - BigInt(bias)]; },
    (q) => { const k = DEBUG.find(([re]) => re.test(plain(q.ask))) ?? assert.fail(q.ask); return `LD_DEBUG=${k[1]}`; },
  ],
  'startup-relocs': [
    (q) => { const R = rows(q), get = (re) => R.find(([k]) => re.test(k))[1], type = get(/^type/), app = BigInt(get(/^app is loaded at/)), lib = BigInt(R.find(([k]) => /is loaded at$/.test(k) && !/^app /.test(k))[1]), sym = BigInt(get(/, in lib/)), file = BigInt(get(/^slot holds/));
      return /RELATIVE/.test(type) ? app + file : /GLOB_DAT/.test(type) ? lib + sym : get(/^binding/) === 'now' ? lib + sym : app + file; },
    (q) => { const R = rows(q), g = R.reduce((n, x) => n + Number(x[2]), 0); return [g, g + R.reduce((n, x) => n + Number(x[3]), 0)]; },
    (q) => { const chain = [...plain(q.claim).split('. Every')[0].matchAll(/lib\w+\.so/g)].map((m) => m[0]), want = ['libc.so.6']; for (let i = chain.length - 1; i >= 0; i--) want.push(chain[i]); want.push('app'); assert.deepEqual(q.lines, want); return true; },
    (q) => { const found = []; let last = null, room = 0n; for (const w of lines(q).map(H)) { if (w % 2n === 0n) { found.push(w); last = w; room = 0n; } else { for (let bit = 1n; bit <= 63n; bit++) if (w & (1n << bit)) found.push(last + room + 8n * bit); room += 8n * 63n; } } return [found.length, found.reduce((a, b) => (a > b ? a : b))]; },
  ],
  'relro-seal': [
    (q) => { const R = Object.fromEntries(rows(q)), [, base] = hexes(q.ask), va = BigInt(R.VirtAddr), end = va + BigInt(R.MemSiz); return [base + pageDown(va), pageUp(end) - pageDown(va)]; },
    (q) => { const a = plain(q.ask), build = /norelro/.test(a) ? 'none' : /-z now/.test(a) ? 'full' : 'partial', open = new Set(['.data', '.bss', '.got.plt', ...(build === 'none' ? ['.init_array', '.fini_array', '.dynamic', '.got'] : [])]); assert.ok(build !== 'full' || !rows(q).some(([s]) => s === '.got.plt')); return rows(q).filter(([s]) => open.has(s)).length; },
    (q) => { const [X] = hexes(q.ask), R = rows(q).map(([t, a, s, f]) => ({ t, a: BigInt(a), end: BigInt(a) + BigInt(s), f })), load = R.filter((x) => x.t === 'LOAD' && x.a <= X && X < x.end), relro = R.find((x) => x.t === 'GNU_RELRO'); assert.equal(load.length, 1);
      return load[0].f === 'R E' ? 'r-xp' : load[0].f === 'R' ? 'r--p' : relro.a <= X && X < relro.end ? 'r--p' : 'rw-p'; },
  ],
  'address-space': [
    (q) => { const [X] = hexes(q.ask), hit = rows(q).filter(([a, b]) => H(a) <= X && X < H(b)); assert.equal(hit.length, 1); const [, , p, f] = hit[0];
      const re = f === '[heap]' ? /^the heap$/ : f === '[stack]' ? /^the stack$/ : f === 'app' ? (p === 'r-xp' ? /^the code of app$/ : /^the variables of app$/) : f === '' ? /start as zero/ : p === 'r-xp' ? /^the code of lib/ : p === 'r--p' ? /^read-only data of lib/ : /start with a value/; return (o) => re.test(o); },
    (q) => { const [fv] = hexes(q.ask), zero = rows(q).find((x) => /^0+$/.test(x[2])); return H(zero[0]) + fv; },
    (q) => { const [crash] = hexes(q.ask), [from, off] = grab(q.ask, /from ([0-9a-f]+) with r-xp and offset ([0-9a-f]+)/), at = crash - (H(from) - H(off)), syms = lines(q).map((l) => { const [a, , n] = l.split(' '); return [H(a), n]; }).filter(([a]) => a <= at).sort((x, y) => (x[0] < y[0] ? 1 : -1)); return syms[0][1]; },
  ],
};
