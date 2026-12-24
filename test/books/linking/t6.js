// Chapter 6, worked out again from the wording and the pictures. The loader's breadth-first walk is written here as a queue of lists.
import { assert, grab, hexes, leAt, lines, plain, rows, strAt, unxxd } from './kit.js';
const entries = (q) => { const { mem, all, first } = unxxd(q.show.code), out = []; for (let a = first; a < first + BigInt(all.length); a += 16n) out.push([leAt(mem, a, 8), leAt(mem, a + 8n, 8)]); return out; };
const graph = (q) => Object.fromEntries(rows(q).map(([f, list]) => [f, plain(list) === '(none)' ? [] : plain(list).split(', ')]));
/** The order in which names are asked for: a queue of lists, each library's list joining the queue when the library is found. */
const asking = (G, gone = []) => { const found = new Set(['app']), queue = [G.app], asked = []; while (queue.length) for (const l of queue.shift()) { if (found.has(l)) continue; asked.push(l); if (gone.includes(l)) return { asked, failed: l }; found.add(l); queue.push(G[l]); } return { asked, failed: '' }; };
const parts = (v) => v.split('.').map(Number), older = (a, b) => { const x = parts(a), y = parts(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] ?? 0) - (y[i] ?? 0); if (d) return d < 0; } return false; };
const highest = (vs) => vs.reduce((m, v) => (older(m, v) ? v : m));
const BREAKS = /now takes three|was removed from a struct that programs|exported function was deleted|now returns a pointer|public struct were put in another order/;
export default {
  'dynamic-tags': [
    (q) => { const [name] = grab(q.ask, /value of (\w+)\?/), [tag] = grab(q.ask, new RegExp(`(\\d+) ${name}[,.]`)), hit = entries(q).filter(([t]) => t === BigInt(tag)); assert.equal(hit.length, 1); return hit[0][1]; },
    (q) => { const E = entries(q), stop = E.findIndex(([t]) => t === 0n); assert.ok(stop > 0); return [E.slice(0, stop).filter(([t]) => t === 1n).length, stop + 1]; },
    (q) => { const [bias] = hexes(q.ask), R = rows(q); assert.match(R[0][1], /^DYNAMIC/); assert.equal(q.fields[1].label, R[1][1].replace('DT_', '')); return [bias + BigInt(R[0][2]), bias + BigInt(R[1][2])]; },
    (q) => { const V = Object.fromEntries(rows(q).map(([k, v]) => [k, parseInt(v, 10)])); return q.fields.map((f) => (/rela\.dyn/.test(f.label) ? V.RELASZ / V.RELAENT : /slot/.test(f.label) ? V.PLTRELSZ / 24 : /init_array/.test(f.label) ? V.INIT_ARRAYSZ / 8 : assert.fail(f.label))); },
    (q) => { const unit = { SYMENT: 0, RELAENT: 0, RELASZ: 24, PLTRELSZ: 24, INIT_ARRAYSZ: 8, FINI_ARRAYSZ: 8 }, off = rows(q).filter(([k, v]) => k in unit && (unit[k] ? parseInt(v, 10) % unit[k] !== 0 : parseInt(v, 10) !== 24)); assert.equal(off.length, 1); return off[0][0]; },
  ],
  'needed-names': [
    (q) => { const { mem } = unxxd(q.show.code), offs = hexes(q.ask), k = ['first', 'second', 'third'].findIndex((w) => new RegExp(`the ${w} one`).test(q.ask)); assert.equal(offs.length, 3); assert.equal(mem.get(offs[k] - 1n), 0, 'a name starts after a zero byte'); return strAt(mem, offs[k]); },
    (q) => { const args = [...plain(q.claim).matchAll(/-l(\w+)/g)].map((m) => `lib${m[1]}.so`), want = [...args.filter((a, i) => args.indexOf(a) === i), 'libc.so.6']; assert.deepEqual(q.lines.map((l) => l.replace(/^NEEDED\s+/, '')), want); return true; },
    (q) => { const G = graph(q), { asked } = asking(G); assert.ok(asked.length > G.app.length && asked.length < Object.keys(G).length - 1); return [G.app.length, asked.length]; },
    (q) => { const G = graph(q), gone = grab(q.ask, /(lib\w+\.so) and (lib\w+\.so) have been deleted/), { failed } = asking(G, gone); assert.ok(failed); return failed; },
  ],
  sonames: [
    (q) => { const c = plain(q.show.code), so = c.match(/soname: \[(.+?)\]/), [arg] = grab(c, /main\.o (.+)$/); return so ? so[1] : arg.startsWith('./') ? arg : `lib${arg.match(/-l(\w+)/)[1]}.so`; },
    (q) => { const [want] = grab(q.ask, /DT_NEEDED says (lib[\w.]+)\./), L = lines(q).slice(1), link = Object.fromEntries(L.filter((l) => l.includes(' -> ')).map((l) => l.split(' -> '))), files = L.filter((l) => !l.includes(' -> ')); let at = want; for (let i = 0; i < 4 && link[at]; i++) at = link[at];
      return files.includes(at) ? at : 'none'; },
    (q) => { const keep = /under the same soname/.test(q.ask); assert.equal(keep, !/has to be called/.test(q.ask)); return (o) => BREAKS.test(o) !== keep; },
  ],
  'symbol-versions': [
    (q) => highest([...plain(q.show.code).matchAll(/GLIBC_([\d.]+)/g)].map((m) => m[1])),
    (q) => { const c = plain(q.show.code), [f] = grab(q.ask, /does (\w+) carry/), [n] = grab(c, new RegExp(`^\\s+(\\d+)\\s+${f}$`, 'm')), { mem } = unxxd(c), idx = leAt(mem, 2 * Number(n), 2); assert.ok(idx >= 2n); return grab(c, new RegExp(`^\\s+${idx}\\s+(GLIBC_[\\d.]+)$`, 'm'))[0]; },
    (q) => { const a = plain(q.ask), c = plain(q.show.code), ret = (k) => Number(grab(a, new RegExp(`labelled \\w+_${k} returns (\\d+)`))[0]), [dflt] = grab(c, /@@\w+_(\d)/); return [ret(1), ret(dflt)]; },
    (q) => { const need = highest([...plain(q.ask).matchAll(/GLIBC_([\d.]+\d)/g)].map((m) => m[1])); return rows(q).filter(([, v]) => !older(v, need)).length; },
  ],
};
