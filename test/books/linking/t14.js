// Chapter 14, worked out again from the wording and the tables of each question.
import { assert, grab, plain, rows } from './kit.js';
const one = (table, a) => { const hit = table.filter(([re]) => re.test(a)); assert.equal(hit.length, 1, a); return hit[0][1]; };
const zOf = (a) => { const [relro, bind] = grab(a, /-z (relro|norelro) -z (now|lazy)/); return { relro: relro === 'relro', now: bind === 'now' }; };
const head = (q) => { const R = Object.fromEntries(rows(q)), get = (k) => R[Object.keys(R).find((x) => x.endsWith(k)) ?? assert.fail(`no row ${k}`)]; return { pie: get('Type') === 'DYN', relro: Object.keys(R).some((k) => k.endsWith('GNU_RELRO')) && get('GNU_RELRO') === 'present', now: Object.keys(R).some((k) => k.endsWith('(FLAGS)')) && get('(FLAGS)') === 'BIND_NOW', exec: /E/.test(get('GNU_STACK').replace('flags ', '')) }; };
const RANK = (now) => [[/^the linker gives/, 0], [/^the kernel maps/, 1], [/^the loader maps/, 2], ...(now ? [[/^the loader looks \w+ up and writes/, 3], [/read-only, call slots included$/, 4], [/^main starts$/, 5], [/jumps through the sealed slot$/, 6]] : [[/the call slots are left out$/, 3], [/^main starts$/, 4], [/lands in the loader/, 5], [/which is still writable$/, 6]])];
const KIND = (a, f) => (/section \.text/.test(a) ? /^machine code/ : /section \.rodata/.test(a) ? /^constants/ : /section \.(data|bss)/.test(a) ? /own variables/ : /the call slots/.test(a) ? (f.relro && f.now ? /read-only once start-up is over$/ : /^addresses of code.*writable for the whole run$/) : /section \.(init|fini)_array/.test(a) ? (f.relro ? /read-only once start-up is over$/ : /^addresses of code.*writable for the whole run$/) : assert.fail(a));
const CLASS = (relro, now) => (relro ? (now ? /^full RELRO/ : /^partial RELRO/) : now ? /^no RELRO, bound before main/ : /^no RELRO, lazy binding/);
const FAULT = (p, f) => (/^\.(text|rodata)$/.test(p) ? true : /^\.(dynamic|init_array|fini_array)$/.test(p) ? f.relro : p === 'a call slot' ? f.relro && f.now : /^(\.data|\.bss|the stack|a block from malloc)$/.test(p) ? false : assert.fail(p));
const SEES = [[/^a write to \.\w+ after start-up: ends the program with a fault$/, ['relro', true]], [/^a write to \.\w+ after start-up: goes through$/, ['relro', false]], [/never called: is looked up before main$/, ['now', true]], [/never called: is never looked up$/, ['now', false]], [/no longer has: is reported before main$/, ['now', true]], [/no longer has: is reported at its first call$/, ['now', false]], [/imported functions: all happen before main$/, ['now', true]], [/imported functions: happen one by one, at first calls$/, ['now', false]]];
const noteOf = (t) => one([[/^present, no flags$/, 'ok'], [/^no such section$/, 'bare'], [/^present, flag X$/, 'x']], t);
export default {
  'table-kinds': [
    (q) => { const a = plain(q.ask), re = KIND(a, zOf(a)); return (o) => re.test(o); },
    (q) => { const rank = RANK(/-z now/.test(plain(q.ask))), at = q.lines.map((l) => one(rank, plain(l))); assert.equal(at.length, 5); at.forEach((x, i) => assert.ok(i === 0 || x > at[i - 1], q.lines.join(' / '))); return true; },
    (q) => { const R = rows(q), size = Number(grab(R[0][1], /size (0x[0-9a-f]+)/)[0]), relro = /^ends at/.test(R[1][1]); assert.equal(relro, /-z relro/.test(plain(q.ask))); if (relro) assert.equal(BigInt(grab(R[1][1], /ends at (0x[0-9a-f]+)/)[0]) - BigInt(grab(R[0][1], /at (0x[0-9a-f]+)/)[0]), 24n); return [(size - 24) / 8, BigInt(relro ? size - 24 : size)]; },
  ],
  'relro-levels': [
    (q) => { const h = head(q), re = CLASS(h.relro, h.now); return (o) => re.test(o); },
    (q) => { const f = zOf(plain(q.ask)); return rows(q).filter(([p]) => FAULT(p, f)).length; },
    (q) => { const f = Object.fromEntries(rows(q).map(([a, b]) => one(SEES, `${a}: ${b}`))); assert.equal(Object.keys(f).length, 2); return (o) => o === `-Wl,-z,${f.relro ? 'relro' : 'norelro'} -Wl,-z,${f.now ? 'now' : 'lazy'}`; },
    (q) => { const a = plain(q.ask), [funcs, vars] = grab(a, /imports (\d+) functions and (\d+) variable/).map(Number), each = Number(grab(a, /about (\d+) microsecond/)[0]), called = Number(grab(a, /calls (\d+) of the functions/)[0]); return [vars * each, (vars + funcs) * each, (vars + called) * each]; },
  ],
  'stack-flag': [
    (q) => { const h = head(q); return (o) => (h.pie ? /^the program gets a new load address/ : /^the program sits at the same addresses/).test(o) && (h.exec ? /stack can be run/ : /stack cannot be run/).test(o); },
    (q) => { const bad = rows(q).filter(([, , n]) => noteOf(n) !== 'ok'); assert.equal(bad.length, 1); return bad[0][0]; },
    (q) => { const a = plain(q.ask), flag = /with -z execstack/.test(a) ? 'exec' : /with -z noexecstack/.test(a) ? 'no' : /with no -z option/.test(a) ? '' : assert.fail(a), bare = rows(q).filter(([, n]) => noteOf(n) !== 'ok').length; return flag === 'exec' ? [1, 0] : flag === 'no' ? [0, 0] : [bare ? 1 : 0, bare ? 1 : 0]; },
    (q) => { const R = rows(q); assert.match(plain(q.ask), /with no -z option/); return [R.some(([, n]) => noteOf(n) !== 'ok') ? 1 : 0, R.every(([, , m]) => one([[/^yes$/, true], [/^no$/, false]], m)) ? 1 : 0]; },
  ],
  'audit-build': [
    (q) => { const h = head(q); return [h.pie ? 1 : 0, h.relro ? (h.now ? 2 : 1) : 0, h.exec ? 1 : 0]; },
    (q) => { const h = head(q); return (o) => o === `gcc ${h.pie ? '-fpie -pie' : '-fno-pie -no-pie'} -Wl,-z,${h.relro ? 'relro' : 'norelro'},-z,${h.now ? 'now' : 'lazy'},-z,${h.exec ? 'execstack' : 'noexecstack'}`; },
    (q) => { const R = Object.fromEntries(rows(q).map(([k, ...v]) => [k, v])), called = Number(grab(q.ask, /calls (\d+) of the imported/)[0]); return [0, 1].flatMap((i) => { const now = /-z now/.test(R['linked with'][i]) || /^LD_BIND_NOW=1 /.test(R['started as'][i]); if (!/-pie/.test(R['linked with'][i].replace('-no-pie', ''))) assert.equal(R.RELATIVE[i], '0'); return [Number(R.GLOB_DAT[i]) + (now ? Number(R.JUMP_SLOT[i]) : 0), now ? 0 : called]; }); },
  ],
};
