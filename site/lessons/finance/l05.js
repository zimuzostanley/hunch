import { PIX, during, fix, mix, range, to } from './kit.js';

const pc = (x, d = 1) => `${fix(x, d).replace(/\.0+$/, '')}%`;
/** A row of coloured parts: [amount, colour, label, opacity], drawn left to right on the scale K. */
const strip = (g, x0, y, h, K, parts, o = 1) => { let x = x0; for (const [amt, c, lab, po = 1] of parts) { const w = amt * K; if (w > 0.3) { g.rect(x + 0.75, y, Math.max(0.1, w - 1.5), h, { c, fill: 0.75, w: 0, o: o * po }); const say = lab && [lab, lab.split(' ').at(-1)].find((s) => w > s.length * 6.2 + 8); if (say) g.text(say, [x + w / 2, y + h / 2], { size: w > say.length * 7 + 10 ? 13 : 11, bold: true, o: o * po }); } x += w; } return x; };

export default {
  '5.1': {
    title: 'Does the bank run dry before the customers arrive?',
    beats: [
      { say: 'A startup has £1.8m in the bank and loses £120k a month. Divide one by the other: the money lasts 15 months.' },
      { say: 'But customers bring in a little more each month. If gross profit grows 6% a month, each month loses less than the last, and the line bends.', move: 3.6 },
      { say: 'In month 15 gross profit covers the bills and the bank stops falling, with £0.75m to spare. That is break-even.' },
      { say: 'No new investor was needed on the way. A company that gets there on the money it has is called default alive.' },
      { say: 'The same company growing 2.5% a month: the bank is empty in month 18, and break-even is not due until month 37. It is default dead.', move: 3.6 },
      { say: 'To get through, it would have to burn £2.5m, not £1.05m. The cash needed is a fixed amount divided by the growth rate.', move: 3.4 },
      { say: 'Set the growth and the monthly bills. What is the slowest growth that still gets through?' },
    ],
    controls: [{ id: 'g', label: 'growth, % a month', min: 2, max: 10, step: 0.5, value: 4, format: (x) => x.toFixed(1) }, { id: 'e', label: 'bills, £k a month', min: 120, max: 240, step: 10, value: 200 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), X = to(0, 40, 52, 388), Y = to(-1, 2.2, 262, 40), G0 = 0.08;
      const cash = (gr, E) => (t) => 1.8 - E * t + (G0 / gr) * (Math.exp(gr * t) - 1), end = (gr, E) => Math.log(E / G0) / gr;
      const draw = (gr, E, c, upto, o) => { const f = cash(gr, E), pts = range(0, 160).map((i) => [i / 4, f(i / 4)]), stop = pts.findIndex(([t, y]) => y < -1 || (y > 1.95 && t > 1)); g.line((stop < 0 ? pts : pts.slice(0, stop)).map(([t, y]) => [X(t), Y(y)]), { c, w: 3, upto, o }); };
      [0, 10, 20, 30, 40].forEach((t) => g.text(t ? `${t}` : 'month 0', [X(t) + (t ? 0 : 6), 278], { size: 12, c: 'soft' })); [-1, 0, 1, 2].forEach((y) => { g.line([[X(0), Y(y)], [X(40), Y(y)]], { c: y ? 'soft' : 'ink', w: y ? 1 : 1.5, o: y ? 0.3 : 0.8 }); g.text(y ? `${y < 0 ? '−' : ''}£${Math.abs(y)}m` : '£0', [46, Y(y)], { size: 12, c: 'soft', align: 'right' }); });
      g.line([[X(0), Y(1.8)], [X(15), Y(0)]], { c: 'soft', w: 2, dash: true, upto: at(0), o: 1 - 0.5 * at(1) - 0.5 * last }); g.text('15 months', [X(15) + 4, Y(0) - 12], { size: 13, c: 'soft', align: 'left', o: during(at(0), 0.7, 1) * (1 - at(1)) });
      draw(0.06, 0.2, 'green', at(1), (1 - 0.6 * at(4)) * (1 - last)); const t1 = end(0.06, 0.2); g.dot([X(t1), Y(cash(0.06, 0.2)(t1))], { c: 'yellow', o: at(2) * (1 - last) });
      g.text('break-even: £0.75m left', [158, Y(0.746) + 18], { size: 13, bold: true, c: 'yellow', align: 'left', o: at(2) * (1 - during(at(4), 0, 0.4)) });
      const back = mix(0, t1, at(3)); g.line([[X(0), Y(0)], [X(back), Y(0)]], { c: 'green', w: 6, o: at(3) * (1 - at(4)) }); g.text('default alive', [X(t1) + 60, Y(0) - 14], { size: 14, bold: true, c: 'green', o: at(3) * (1 - during(at(4), 0, 0.4)) });
      draw(0.025, 0.2, 'red', at(4), 1 - last); g.dot([X(18.25), Y(0)], { c: 'red', o: during(at(4), 0.5, 0.8) * (1 - last) }); g.text('empty in month 18', [X(18.25) + 8, Y(0) - 13], { size: 13, bold: true, c: 'red', align: 'left', o: during(at(4), 0.6, 1) * (1 - last) });
      const t2 = end(0.025, 0.2), y2 = cash(0.025, 0.2)(t2), arrow = at(5) * (1 - last); g.arrow([X(t2), Y(1.8)], [X(t2), Y(y2)], { c: 'red', upto: at(5), o: arrow }); g.text('£2.5m', [X(t2) - 6, Y(0.7)], { size: 14, bold: true, c: 'red', align: 'right', o: arrow }); g.arrow([X(t1), Y(1.8)], [X(t1), Y(0.746)], { c: 'green', upto: at(5), o: arrow }); g.text('£1.05m', [X(t1) + 6, Y(1.35)], { size: 14, bold: true, c: 'green', align: 'left', o: arrow });
      if (last > 0) {
        const gr = v.g / 100, E = v.e / 1000, te = end(gr, E), low = cash(gr, E)(te), ok = low >= 0; draw(gr, E, ok ? 'green' : 'red', 1, last); if (te <= 40 && low > -1) g.dot([X(te), Y(low)], { c: 'yellow', o: last });
        g.text(`break-even in month ${fix(te, 1)}, after burning £${fix(1.8 - low, 2)}m`, [220, 16], { size: 14, bold: true, c: 'yellow', o: last }); g.text(ok ? 'default alive' : 'default dead', [384, 244], { size: 15, bold: true, c: ok ? 'green' : 'red', align: 'right', o: last });
      }
    },
  },
  '5.2': {
    title: 'One holding, two percentages',
    beats: [
      { say: 'A company’s charter lets it create up to 10 million shares. So far that is only a ceiling: ten million empty places.' },
      { say: 'Two founders buy 4 million each, at the smallest price the charter allows, a hundredth of a penny. That costs £400 each. These 8 million are issued.', move: 3.4 },
      { say: 'Votes are counted over the issued shares. One founder has 4 of the 8 million: 50%.' },
      { say: 'The board sets aside 1 million for staff options. Some are promised to an engineer, and the rest wait for people not yet hired.' },
      { say: 'Investors count all of it, promised or not. This total is called fully diluted, and there the founder has 4 of 9 million: 44.4%.' },
      { say: 'The last million belongs to nobody. Raise the ceiling to 12 million, and neither percentage moves.' },
      { say: 'Issue new shares to an investor and change the pool. What happens to the founder’s count, and what to the two percentages?' },
    ],
    controls: [{ id: 'n', label: 'issued to an investor, m', min: 0, max: 4, step: 0.5, value: 2, format: (x) => x.toFixed(1) }, { id: 'p', label: 'staff pool, m', min: 0, max: 2, step: 0.25, value: 1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), K = 25.5, x0 = 20, y = 108, h = 56, X = (n) => x0 + n * K, inv = v.n * last, pool = mix(1, v.p, last), ceil = 10 + 2 * at(5) + 2 * last;
      g.rect(x0, y - 5, ceil * K, h + 10, { c: 'soft', fill: 0.06, w: 2, o: 1 }); range(1, Math.floor(ceil + 1e-6) - (ceil % 1 < 1e-6 ? 1 : 0)).forEach((i) => g.line([[X(i), y - 5], [X(i), y + h + 5]], { c: 'soft', w: 1, o: 0.35 * (i <= 10 ? during(at(0), 0.05 * i, 0.4 + 0.05 * i) : 1) }));
      g.text(`the ceiling: ${fix(ceil)} million`, [X(ceil), y + h + 22], { size: 13, c: 'soft', align: 'right', o: during(at(0), 0.4, 1) });
      const a = during(at(1), 0, 0.5), b = during(at(1), 0.5, 1); g.rect(x0, y, 4 * K * a, h, { c: 'blue', fill: 0.8, w: 0 }); g.rect(X(4), y, 4 * K * b, h, { c: 'blue', fill: 0.45, w: 0 }); g.text('founder', [X(2), y + 19], { size: 13, bold: true, o: a }); g.text('4m', [X(2), y + 38], { size: 13, bold: true, o: a }); g.text('co-founder', [X(6), y + 19], { size: 13, bold: true, o: b }); g.text('4m', [X(6), y + 38], { size: 13, bold: true, o: b });
      g.rect(X(8), y, inv * K, h, { c: 'yellow', fill: 0.75, w: 0, o: last }); if (inv > 1.9) g.text('investor', [X(8 + inv / 2), y + h / 2], { size: inv > 2.3 ? 13 : 11, bold: true, o: last });
      const px = 8 + inv; g.rect(X(px), y, pool * K * at(3), h, { c: 'green', fill: 0.75, w: 0, o: at(3) }); if (pool > 0.2) g.text('pool', [X(px + pool / 2), y - 16], { size: 13, bold: true, c: 'green', o: at(3) });
      const brace = (n, yy, c, o, t) => { g.line([[x0, yy - 7], [x0, yy], [X(n), yy], [X(n), yy - 7]], { c, w: 2, o }); g.text(t, [x0, yy + 15], { size: 14, bold: true, c, align: 'left', o }); };
      const top = (n, yy, c, o, t) => { g.line([[x0, yy + 7], [x0, yy], [X(n), yy], [X(n), yy + 7]], { c, w: 2, o }); g.text(t, [x0, yy - 13], { size: 14, bold: true, c, align: 'left', o }); };
      const iss = 8 + inv, fd = iss + pool; top(iss, 66, 'blue', at(2), `votes: 4 of ${fix(iss, 2).replace(/\.?0+$/, '')} million = ${pc(400 / iss)}`); brace(fd, 216, 'green', at(4), `fully diluted: 4 of ${fix(fd, 2).replace(/\.?0+$/, '')} million = ${pc(400 / fd)}`);
      g.text('nobody’s', [X(9 + (ceil - 9) / 2), y + h / 2], { size: 12, c: 'soft', o: during(at(5), 0.4, 1) * (1 - last) });
      g.text('£400 each', [X(4), y - 20], { size: 13, c: 'blue', o: at(1) * (1 - at(2)) });
    },
  },
  '5.3': {
    title: 'Who pays for the option pool?',
    beats: [
      { say: 'Two founders hold 8 million shares. A fund puts in £2m at £8m pre-money. That is £1 a share, and 20% for the fund.' },
      { say: 'Then a line appears in the contract. The £8m must include a pool for staff, 15% of the company after the round.' },
      { say: 'The fund’s £2m still buys 20%. So all 15% is cut from the founders, who are left with 65%.', move: 3.4 },
      { say: 'And 65% of a £10m company is £6.5m, not £8m. Over their 8 million shares that is £0.81 each. The headline said £1.' },
      { say: 'Suppose the pool is made after the round instead. Now everybody shrinks by 15%: the founders to 68%, the fund to 17%.', move: 3.4 },
      { say: 'The difference is 3% of the company. It is the fund’s part of the pool, and one phrase in the contract hands it to the founders to pay.' },
      { say: 'Set the headline value and the pool. Can a higher headline leave the founders’ shares worth less?' },
    ],
    controls: [{ id: 'v', label: 'headline pre-money, £m', min: 6, max: 14, step: 1, value: 10 }, { id: 'p', label: 'pool, %', min: 0, max: 30, step: 1, value: 20 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), V = mix(8, v.v, last), th = mix(0.15, v.p / 100, last), post = V + 2, al = 2 / post, x0 = 24, K = 352, h = 40;
      const y1 = 48, y2 = 126, y3 = 216;
      g.text('no pool', [x0, y1 - 14], { size: 13, c: 'soft', align: 'left', o: at(0) }); strip(g, x0, y1, h, K, [[(1 - al) * at(0), 'blue', `founders ${pc(100 * (1 - al))}`], [al * at(0), 'yellow', `fund ${pc(100 * al)}`]]); g.text(`£${fix(V / 8, 2)} a share`, [376, y1 - 14], { size: 13, bold: true, align: 'right', o: at(0) });
      const cut = th * at(2), wait = th * (1 - at(2)) * at(1);
      if (at(1) > 0) {
        g.text('pool inside the pre-money', [x0, y2 - 14], { size: 13, c: 'soft', align: 'left', o: at(1) }); strip(g, x0, y2, h, K, [[1 - al - cut, 'blue', `founders ${pc(100 * (1 - al - cut))}`], [cut, 'green', at(2) > 0.9 ? pc(100 * th) : ''], [al, 'yellow', `fund ${pc(100 * al)}`]], at(1));
        if (wait > 0.001) g.rect(x0 + (1 - al - th) * K, y2 - 2, th * K, h + 4, { c: 'green', fill: 0.12, w: 2, dash: true, o: at(1) * (1 - at(2)) });
        const eff = V - th * post; g.text(`founders’ shares: £${fix(eff, 2).replace(/0$/, '')}m, or £${fix(eff / 8, 2)} each`, [x0, y2 + h + 15], { size: 14, bold: true, c: 'blue', align: 'left', o: at(3) });
      }
      const s = 1 - th * at(4); if (at(4) > 0) { g.text('pool made after the round', [x0, y3 - 14], { size: 13, c: 'soft', align: 'left', o: at(4) }); strip(g, x0, y3, h, K, [[(1 - al) * s, 'blue', `founders ${pc(100 * (1 - al) * s)}`], [1 - s, 'green', at(4) > 0.9 ? pc(100 * th) : ''], [al * s, 'yellow', `fund ${pc(100 * al * s)}`]], at(4)); }
      const a = 1 - al - th, b = (1 - al) * (1 - th), o5 = at(5); g.line([[x0 + a * K, y3 - 5], [x0 + a * K, y3 + h + 8]], { c: 'red', w: 2, dash: true, o: o5 * (1 - last) }); g.line([[x0 + a * K, y3 + h + 8], [x0 + b * K, y3 + h + 8]], { c: 'red', w: 5, o: o5 }); g.text(`${pc(100 * (b - a))} of the company, moved onto the founders`, [Math.max(178, Math.min(236, x0 + ((a + b) / 2) * K)), y3 + h + 24], { size: 13, bold: true, c: 'red', o: o5 });
    },
  },
  '5.4': {
    title: 'A cap, a discount, and whichever is cheaper',
    beats: [
      { say: 'An early investor pays £500k now for shares to be counted later, when a new fund agrees a price. That contract is a SAFE. Across is the price the fund will pay.' },
      { say: 'Reward for coming early, first kind: a discount. The early investor pays 80% of the fund’s price, whatever that is.' },
      { say: 'Second kind: a cap. The investor pays as if the company were worth at most £8m. Over 10 million shares, that is £0.80 at most.' },
      { say: 'A contract with both gives whichever price is lower. If the fund pays £0.90, the discount wins: £0.72, and 694 thousand shares.', move: 3.4 },
      { say: 'If the fund pays £2, the discount would give £1.60. The cap gives £0.80, and 625 thousand shares.', move: 3.4 },
      { say: 'They cross at a price of £1. The discount is for a modest next round, and the cap is for a spectacular one.' },
      { say: 'Move the cap, the discount and the fund’s price. When does the cap stop mattering?' },
    ],
    controls: [{ id: 'c', label: 'cap, £m', min: 4, max: 16, step: 1, value: 12 }, { id: 'd', label: 'discount, %', min: 0, max: 40, step: 5, value: 20 }, { id: 'p', label: 'fund’s price, £', min: 0.5, max: 2.5, step: 0.1, value: 1.8, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), cap = mix(0.8, v.c / 10, last), k = mix(0.8, 1 - v.d / 100, last), p = mix(mix(0.9, 2, at(4)), v.p, last), X = to(0, 2.5, 48, 384), Y = to(0, 2, 256, 44), conv = Math.min(cap, k * p), cross = cap / k;
      [0.5, 1, 1.5, 2, 2.5].forEach((t) => g.text(`£${t.toFixed(2)}`, [X(t) - (t === 2.5 ? 8 : 0), 272], { size: 12, c: 'soft' })); [0, 0.5, 1, 1.5, 2].forEach((t) => { g.line([[X(0), Y(t)], [X(2.5), Y(t)]], { c: 'soft', w: 1, o: t ? 0.25 : 1 }); g.text(`£${t.toFixed(2)}`, [42, Y(t)], { size: 11, c: 'soft', align: 'right' }); }); g.text('what the new fund pays a share', [384, 289], { size: 12, c: 'soft', align: 'right' });
      const line = (m, max) => [[X(0), Y(0)], [X(Math.min(2.5, max / m)), Y(Math.min(2.5 * m, max))]];
      g.line(line(1, 2), { c: 'soft', w: 2, dash: true, upto: at(0) }); g.text('full price', [X(1.5) - 8, Y(1.5) - 12], { size: 13, c: 'soft', align: 'right', o: at(0) });
      g.line(line(k, 2), { c: 'green', w: 2.5, upto: at(1), o: 1 - 0.45 * at(3) }); g.text(`discount: ${fix(100 * (1 - k))}% less`, [54, 32], { size: 13, bold: true, c: 'green', align: 'left', o: at(1) });
      g.line([[X(0), Y(cap)], [X(2.5), Y(cap)]], { c: 'red', w: 2.5, upto: at(2), o: 1 - 0.45 * at(3) }); g.text(`cap £${fix(cap, 2)}`, [X(0) + 6, Y(cap) - 11], { size: 13, bold: true, c: 'red', align: 'left', o: at(2) });
      g.line([[X(0), Y(0)], [X(Math.min(cross, 2.5)), Y(Math.min(cap, 2.5 * k))], [X(2.5), Y(Math.min(cap, 2.5 * k))]], { c: 'yellow', w: 5, o: 0.9 * at(3) });
      g.line([[X(p), Y(0)], [X(p), Y(conv)]], { c: 'ink', w: 2, dash: true, o: at(3) }); g.dot([X(p), Y(conv)], { c: 'ink', r: 6, o: at(3) });
      if (cross <= 2.5) g.dot([X(cross), Y(cap)], { c: 'pink', o: at(5), r: 7 }); g.text(cross <= 2.5 ? `they cross at £${fix(cross, 2)}` : 'no crossing in this range', [384, 32], { size: 13, bold: true, c: 'pink', align: 'right', o: at(5) });
      g.text(`pays £${fix(conv, 2)}: ${fix(500 / conv)}k shares`, [54, 14], { size: 14, bold: true, c: 'yellow', align: 'left', o: at(3) });
    },
  },
  '5.5': {
    title: 'Sold before a single share is issued',
    beats: [
      { say: 'Two founders own all 8 million shares. They sign a post-money SAFE: £500k now, with a cap of £5m. Post-money means the £500k is counted inside the £5m, so it fixes 10% of the company before the next round.' },
      { say: 'A second SAFE brings £1.5m at a cap of £10m, which fixes 15%. The first keeps its full 10%.' },
      { say: 'So both slices came from the founders. They are down to 75%, though not one new share exists yet.' },
      { say: 'Now a priced round, and shares must be counted. The founders’ 8 million have to be 75% of the total, so the total is 10.67 million.' },
      { say: 'The new fund buys 20%, and a staff pool takes 10%. Everyone who was there before is scaled by 0.7.', move: 3.6 },
      { say: 'The founders end with 52.5%. The company is worth £25m over 15.24 million shares, so a share costs the fund £1.64.' },
      { say: 'Set the second SAFE and the pool. How much can be signed away before the founders fall below half?' },
    ],
    controls: [{ id: 'w', label: 'second SAFE, %', min: 0, max: 30, step: 1, value: 20 }, { id: 'p', label: 'staff pool, %', min: 0, max: 20, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), w1 = 0.1 * at(0), w2 = mix(0.15 * at(1), v.w / 100, last), f = 1 - w1 - w2, th = mix(0.1, v.p / 100, last) * at(4), al = 0.2 * at(4), s = 1 - al - th, x0 = 24, K = 352, h = 52, y1 = 58, y2 = 176;
      g.text('before the round', [x0, y1 - 16], { size: 13, c: 'soft', align: 'left' }); strip(g, x0, y1, h, K, [[f, 'blue', `founders ${pc(100 * f)}`], [w1, 'pink', w1 > 0.09 ? '10%' : ''], [w2, 'red', at(1) > 0.9 || last ? pc(100 * w2) : '']]);
      const m1 = x0 + (f + w1) * K; g.text('SAFE 1', [m1 - 4, y1 - 14], { size: 12, bold: true, c: 'pink', align: 'right', o: at(0) }); if (w2 > 0.12) g.text('SAFE 2', [m1 + 4, y1 - 14], { size: 12, bold: true, c: 'red', align: 'left', o: at(1) });
      g.line([[x0 + f * K, y1 + h + 6], [x0 + K, y1 + h + 6]], { c: 'yellow', w: 4, o: at(2) * (1 - during(at(3), 0, 0.5)) }); g.text(`${pc(100 * (w1 + w2))} already promised`, [376, y1 + h + 20], { size: 13, bold: true, c: 'yellow', align: 'right', o: at(2) * (1 - during(at(3), 0, 0.5)) });
      const pre = 8 / f; g.text('8m shares', [x0 + 4, y1 + h + 15], { size: 13, bold: true, c: 'blue', align: 'left', o: at(3) }); g.text(`${fix(pre, 2)}m in all`, [376, y1 + h + 15], { size: 13, bold: true, align: 'right', o: during(at(3), 0.4, 1) });
      if (at(4) > 0) {
        const o = during(at(4), 0, 0.3); g.text('after the round', [x0, y2 - 14], { size: 13, c: 'soft', align: 'left', o });
        [f, f + w1, 1].forEach((q) => g.line([[x0 + q * K, y1 + h + 26], [x0 + q * s * K, y2 - 3]], { c: 'soft', w: 1, dash: true, o: 0.7 * o }));
        strip(g, x0, y2, h, K, [[f * s, 'blue', `founders ${pc(100 * f * s)}`], [w1 * s, 'pink', ''], [w2 * s, 'red', ''], [th, 'green', ''], [al, 'yellow', at(4) > 0.9 ? '20%' : '']], o);
        const lab = (a, b, t, c, yy) => b - a > 0.012 && g.text(t, [x0 + ((a + b) / 2) * K, yy], { size: 12, bold: true, c, o: during(at(4), 0.7, 1) }); const a1 = f * s, a2 = a1 + w1 * s, a3 = a2 + w2 * s; lab(a1, a2, pc(100 * w1 * s), 'pink', y2 + h + 11); lab(a2, a3, pc(100 * w2 * s), 'red', y2 + h + 26); lab(a3, a3 + th, `pool ${pc(100 * th)}`, 'green', y2 + h + 11); lab(1 - al, 1, 'fund', 'yellow', y2 - 12);
      }
      const tot = pre / Math.max(0.01, s); g.text(`£25m / ${fix(tot, 2)}m shares = £${fix(25 / tot, 2)} a share`, [x0, 282], { size: 14, bold: true, align: 'left', o: at(5) }); g.text(f * s < 0.5 ? 'below half' : 'above half', [376, 282], { size: 14, bold: true, c: f * s < 0.5 ? 'red' : 'blue', align: 'right', o: last });
    },
  },
};
