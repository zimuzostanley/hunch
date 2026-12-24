import { assert, grab, hex, hexes, layered, little, rows, undump, which } from './kit.js';
const DMA = [[/^Read the image header/], [/^Check that the image fits/], [/^Write the request/], [/^Make the request visible/], [/doorbell/], [/^The controller writes/], [/^Read the status/], [/no error/, /^After the transfer, drop any cached copy/], [/^Check the signature/], [/^Jump/]];
const reg = (t) => [...t.matchAll(/<(0x\w+) (0x\w+)>/g)].map((m) => [Number(m[1]), Number(m[2])]);
const ent = (q) => { const { at, bytes } = undump(q.show.code); return { at, bytes, first: little(bytes.slice(0, 8)), last: little(bytes.slice(8, 16)) }; };
export default {
  'device-registers': [(q) => { const [[a, k]] = reg(q.show.code); return [k, a + k]; },
    (q) => { const sc = Number(grab(q.ask, /#size-cells = (\d)/)[0]), c = hexes(grab(q.show.code, /reg = <(.+)>/)[0]); assert.equal(c.length, 2 + sc); let len = 0n; for (const x of c.slice(2)) len = len * 4294967296n + x; return [len / 1048576n, c[0] * 4294967296n + c[1] + len]; },
    (q) => { const x = hex(q.ask)[0], R = reg(q.show.code), i = R.findIndex(([a, k]) => x >= a && x < a + k); return [i, x - R[i][0]]; },
    (q) => { const [r, , o] = hex(q.ask), R = [...q.show.code.matchAll(/<(0x\w+) (0x\w+) (0x\w+)>/g)].map((m) => m.slice(1).map(Number)), hit = R.filter(([c, , k]) => r >= c && r < c + k); assert.equal(hit.length, 1); return r - hit[0][0] + hit[0][1] + o; }],
  'storage-time': [(q) => { const [l, w, mb, bw] = grab(q.ask, /\((\d+) ms\), waits (\d+) ms .* receives ([\d.]+) MB at (\d+) MB/).map(Number); return l + w + Math.round((mb * 1000) / bw * 1000) / 1000; },
    (q) => { const [a, b, bw] = grab(q.ask, /read (\d+) MB and write (\d+) MB. .*carry (\d+) MB/).map(Number); return [((a + b) * 1000) / bw, (Math.max(a, b) * 1000) / bw]; },
    (q) => { const [lat, tx, k] = grab(q.ask, /has (\d+) µs of waiting and then (\d+) µs.* makes (\d+) reads/).map(Number), dep = /first one tells/.test(q.ask) ? 1 : Number(grab(q.ask, /the first (\d+) each/)[0]); let t = 0; for (let i = 0; i < dep; i++) t += lat + tx; const ready = t + lat; let free = t; for (let i = dep; i < k; i++) free = Math.max(free, ready) + tx; return free; },
    (q) => { const [s1, b1, s2, b2] = grab(q.ask, /starts in (\d+) ms and moves (\d+) MB per second. Link B takes (\d+) ms to start and moves (\d+) MB/).map(Number), mb = q.answer; assert.ok(Math.abs(s1 + (mb * 1000) / b1 - s2 - (mb * 1000) / b2) < 0.02, 'the links do not finish together'); return mb; }],
  'units-and-blocks': [(q) => { const [bs, a, b] = grab(q.ask, /blocks of (\d+) bytes.*blocks (\d+) to (\d+)/).map(Number); return [bs * a, ((b - a + 1) * bs) / 1024]; },
    (q) => { const f = Number(grab(q.ask, /starts at block (\d+)/)[0]), at = f * 4096 + hex(q.ask)[0]; return [Math.floor(at / 4096), at % 4096]; },
    (q) => { const [s, l] = grab(q.ask, /setting is (\d), and the slot is (\w)/), T = Object.fromEntries(rows(q)); return `${T[`boot unit ${s === '1' ? 'A' : 'B'}`]} ${T[`partition loader_${l}`]}`; },
    (q) => { const [k, u] = grab(q.ask, /in block (\d+) of (.+)\?/), d = rows(q).find((x) => x[0] === u)[1], in2 = (re) => { const m = d.match(re); return m && +k >= +m[1] && +k <= +(m[2] ?? m[1]); }; return in2(/GPT header at (\d+)/) ? 'the GPT header' : in2(/entries in (\d+) to (\d+)/) ? 'partition entries' : in2(/loader in (\d+) to (\d+)/) ? 'part of a loader' : 'none of these'; }],
  'gpt-entry': [(q) => { const e = ent(q); assert.equal(e.at, hex(q.ask).at(-1) + 32); const k = e.last + 1n - e.first; return [k, k * 4n]; },
    (q) => { const { bytes } = undump(q.show.code); return new TextDecoder('utf-16le').decode(new Uint8Array(bytes.slice(24))).replace(/\0.*$/, ''); },
    (q) => { const [lba, e, bs, i] = grab(q.ask, /start at block (\d+), and each entry is (\d+) bytes. The unit has blocks of (\d+) bytes.*does entry (\d+)/).map(Number), at = lba * bs + e * i; return [Math.floor(at / bs), at % bs]; },
    (q) => { const e = ent(q), o = hexes(grab(q.ask, /that byte (0x\w+)/)[0])[0], x = e.first * 4096n + o; assert.ok(x < (e.last + 1n) * 4096n); return x; }],
  'dma-read': [layered(DMA), (q) => { const room = grab(q.ask, /has (\d+) KiB/)[0] * 1024; return which(q, ([b, l]) => b * 4096 <= room && l <= b * 4096); },
    (q) => { const room = grab(q.ask, /its (\d+) KiB/)[0] * 1024, got = Number(BigInt.asUintN(32, hexes(q.ask)[0] * 4096n)); return [got / 1024, got <= room ? 1 : 0]; },
    (q) => { const w = hex(q.ask)[0], [done, ram, core, sig] = rows(q).map((r) => r[1]); if (done === 'no') return 'The controller never carried out the request'; if (Number(ram) !== w) return 'The controller wrote the blocks somewhere else'; if (Number(core) !== w) return 'The core is reading an old cached copy of the buffer'; return sig === 'no' ? 'The right bytes arrived, but the signature is not theirs' : 'Nothing is wrong: the image can be entered'; }],
};
