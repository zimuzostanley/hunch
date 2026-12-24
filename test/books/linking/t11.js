// Chapter 11, worked out again from the wording and the tables: the order of constructors by walking the graph, whole outputs by hand.
import { assert, grab, lines, plain, rows } from './kit.js';
const X = (s) => BigInt(plain(String(s)).trim().replace(/^(?!0x)/, '0x'));
const rising = (list, res) => { const s = list.map((l) => res.findIndex((re) => re.test(l))); assert.ok(s.every((x) => x >= 0), list.join(' | ')); assert.deepEqual(s, [...s].sort((a, b) => a - b)); assert.equal(new Set(s).size, s.length); return true; };
const NTH = { first: 0, second: 1, third: 2, fourth: 3, fifth: 4, sixth: 5, seventh: 6 };
/** Constructors: from the end of the load list, each object after what it asks for. */
const order = (G, load) => { const out = []; const put = (o) => { if (out.includes(o) || put.busy.has(o)) return; put.busy.add(o); for (const d of G[o] ?? []) put(d); out.push(o); }; put.busy = new Set(); for (const o of [...load].reverse()) put(o); return out; };
const graph = (q) => Object.fromEntries(rows(q).map((x) => [x[0], x[1] === 'nothing' ? [] : x[1].split(', ')]));
const STAGE = [/^the kernel maps/, /^the loader maps/, /^the constructors of/, /^main runs/, /^the atexit handlers/, /^the kernel frees/];
const EVENT = [[/are mapped into memory|put on the new stack/, /^in the kernel, during execve/], [/found on disk|relocations of|made read-only/, /^in the loader/], [/marked as a constructor|\.init_array/, /^while the constructors/], [/which main of/, /^while main runs/], [/registered with atexit are called|\.fini_array|stdout buffer/, /^during exit/], [/given back|exit status/, /^in the kernel, after/]];
const MOMENT = [/the loader runs its first instruction/, /a constructor of \S+ runs/, /the first line of main runs/, /registered with atexit runs/, /a destructor of \S+ runs/];
const THING = [[/^\w+ is mapped$/, 0], [/^argv is on the stack/, 0], [/^lib\w+\.so is mapped/, 1], [/RELRO range/, 1], [/C library is set up/, 1], [/constructors of \w+ itself/, 2], [/main has been called/, 2], [/main has returned/, 3], [/every atexit handler/, 4], [/kernel has closed/, 9]];
const TRACE = [/^execve/, /^openat/, /^mprotect/, /^write\(1, "constructor/, /^write\(1, "main calls/, /^write\(1, "an atexit/, /^exit_group/];
const said = (a, re) => { const m = a.match(re); return m ? m[1].split(', then ') : []; };
const whole = (q) => { const a = plain(q.ask), R = rows(q), G = Object.fromEntries(R.map((x) => [x[0], x[1] === 'nothing' ? [] : x[1].split(', ')])), mark = Object.fromEntries(R.map((x) => [x[0], [x[2], x[3]].map((s) => (s === 'nothing' ? '' : s))])), init = order(G, R.map((x) => x[0]));
  const hs = said(a, /with atexit (?:a handler that prints|handlers that print) (\d(?:, then \d)*)/), qs = said(a, /with at_quick_exit (?:a handler that prints|handlers that print) (\d(?:, then \d)*)/), up = `${init.map((o) => mark[o][0]).join('')}M`;
  assert.ok(hs.length >= 1, a); assert.equal(init.at(-1), 'app');
  if (/calls quick_exit/.test(a)) { assert.ok(qs.length >= 1); return up + [...qs].reverse().join(''); }
  if (/calls _exit|calls abort|through a pointer/.test(a)) return up; assert.match(a, /then returns\.|calls exit\(2\)/);
  return up + [...hs].reverse().join('') + [...init].reverse().map((o) => mark[o][1]).join(''); };
export default {
  'life-stages': [
    (q) => rising(q.lines, STAGE),
    (q) => { const a = plain(q.ask), e = EVENT.filter(([re]) => re.test(a)); assert.equal(e.length, 1, a); return (o) => e[0][1].test(o); },
    (q) => { const a = plain(q.ask), m = MOMENT.findIndex((re) => re.test(a)); assert.ok(m >= 0, a); return rows(q).filter(([t]) => { const th = THING.filter(([re]) => re.test(plain(t))); assert.equal(th.length, 1, t); return th[0][1] <= m; }).length; },
    (q) => rising(q.lines, TRACE),
  ],
  'ctor-order': [
    (q) => { const load = grab(plain(q.claim), /in this order: (.*)\.$/)[0].split(', '); assert.deepEqual(q.lines, order(graph(q), load)); return true; },
    (q) => { const files = grab(plain(q.claim), /gcc -o app (\S+) (\S+)/), list = rows(q).map(([f, name, how], i) => ({ name, f: files.indexOf(f), p: Number((how.match(/\((\d+)\)/) ?? [0, 1e9])[1]), i })); assert.ok(list.every((c) => c.f >= 0));
      assert.deepEqual(q.lines, list.sort((a, b) => a.p - b.p || a.f - b.f || a.i - b.i).map((c) => c.name)); return true; },
    (q) => { const R = rows(q), at = X(R[0][1]), nn = Number(R[1][1].split(' ')[0]) / 8; return [nn, at + 8n * BigInt(nn - 1)]; },
    (q) => { const a = plain(q.ask), load = grab(a, /the loader maps: (.*?)\. Whose/)[0].split(', '), init = order(graph(q), ['app', ...load]).filter((o) => o !== 'app'), k = /run last/.test(a) ? init.length - 1 : NTH[grab(a, /run (\w+)\?$/)[0]]; return init[k]; },
    (q) => { const L = lines(q), cut = L.indexOf(''), bytes = L.slice(0, cut).flatMap((l) => l.split(': ')[1].split('  ')[0].replaceAll(' ', '').match(/../g)), k = NTH[grab(plain(q.ask), /is called (\w+)\?/)[0]]; let a = 0n; for (let j = 7; j >= 0; j--) a = (a << 8n) | BigInt(parseInt(bytes[8 * k + j], 16));
      const hit = L.slice(cut + 1).map((l) => l.split(' ')).find(([ad]) => BigInt(`0x${ad}`) === a); assert.ok(hit); return hit[2]; },
    (q) => { const a = plain(q.ask), c = q.show.code, files = [...c.matchAll(/^\/\/ (\w+)\.cc$/gm)].map((m) => m[1]), link = grab(a, /g\+\+ -o app (\w+)\.o (\w+)\.o/), used = grab(a, /calls a method of (\w+)\./)[0]; assert.equal(files.length, 2);
      return /static /.test(c) || link.indexOf(files[0]) < link.indexOf(files[1]) ? 'none' : used; },
  ],
  'exit-order': [
    (q) => { assert.deepEqual(q.lines, [...plain(q.claim).matchAll(/atexit\((\w+)\)/g)].map((m) => m[1]).reverse()); return true; },
    (q) => whole(q),
    (q) => whole(q),
    (q) => { const c = q.show.code, parts = [...c.matchAll(/printf\("(.*?)"\);/g)].map((m) => m[1]), full = parts.filter((p) => p.endsWith('\\n')).reduce((s, p) => s + p.length - 1, 0), rest = parts.filter((p) => !p.endsWith('\\n')).reduce((s, p) => s + p.length, 0), file = /> out\.txt/.test(plain(q.ask));
      return /return 0;/.test(c) ? full + rest : file ? 0 : full; },
    (q) => { const L = lines(q), gs = L[0].replace(/^T |;$/g, '').split(', '), s = grab(L[1], /static T (\w+);/)[0], ev = [...gs.map((g) => `the destructor of ${g} runs`), ...L.slice(3, -2).map((l) => (l.trim() === 'use();' ? `the destructor of ${s} runs` : `${grab(l, /atexit\((\w+)\)/)[0]} runs`))];
      assert.deepEqual(q.lines, ev.reverse()); return true; },
  ],
};
