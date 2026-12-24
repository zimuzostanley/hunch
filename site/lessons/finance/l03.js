import { PIX, during, fix, gbp, mix, range, to } from './kit.js';

const npv = (f, r) => f.reduce((s, x, t) => s + x / (1 + r / 100) ** t, 0);
export default {
  '3.1': {
    title: 'One project has a value at every rate',
    beats: [
      { say: 'A server costs £100k today and saves £40k in each of the next three years. Is it worth buying?' },
      { say: 'If money costs 8% a year, each saving shrinks before it counts. Together they are worth £103k, so the gain is £3k.' },
      { say: 'If money costs 12%, the same savings are worth only £96k. The same project now loses £4k.' },
      { say: 'Plot the value against the rate. It falls all the way and crosses zero once, at 9.7%. That crossing is the internal rate of return.', move: 3.6 },
      { say: 'A mine costs £100m, pays £230m after a year, then costs £132m to clean up. Its curve rises and falls, and crosses zero twice.', move: 3.6 },
      { say: 'It gains only between 10% and 20%. “Does the return beat the cost of money?” has no answer here. The value at your own rate still does.' },
      { say: 'Change the clean-up cost. Where do the two crossings go, and can they disappear?' },
    ],
    controls: [{ id: 'c', label: 'clean-up cost, £m', min: 131, max: 134, step: 0.25, value: 131 }],
    draw(g, at, v) {
      g.view(PIX, true); const m = at(4), mine = m > 0.5, C = mix(132, v.c, at(6)), rate = mix(8, 12, at(2)), X = to(0, 30, 60, 380), y0 = 208;
      const flows = mine ? [-100, 230, -C] : [-100, 40, 40, 40], K = mine ? 0.2 : 0.42, base = mine ? 70 : 58, o = mine ? during(m, 0.5, 1) : 1 - during(m, 0, 0.5), cut = mine ? 0 : at(1);
      g.line([[36, base], [250, base]], { c: 'soft', w: 1.5, o });
      flows.forEach((f, t) => {
        const x = 62 + t * 56, d = f / (1 + (cut * rate) / 100) ** t, h = Math.abs(d) * K, seen = o * (mine ? 1 : during(at(0), t * 0.15, t * 0.15 + 0.4));
        if (f > 0 && cut > 0) g.rect(x - 16, base - f * K, 32, f * K, { c: 'soft', fill: 0.1, w: 1, o: seen * 0.8 });
        g.rect(x - 16, f > 0 ? base - h : base, 32, h, { c: f > 0 ? 'green' : 'red', fill: 0.75, w: 0, o: seen });
        g.text(`${f > 0 ? '+' : '−'}${fix(Math.abs(d), cut > 0 && t ? 1 : Math.abs(d) % 1 ? 2 : 0)}`, [x, f > 0 ? base - f * K - 9 : base + h + 10], { size: 12, bold: true, o: seen });
        g.text(t ? `year ${t}` : 'today', [x, f > 0 ? base + 10 : base - 9], { size: 12, c: 'soft', o: seen });
      });
      const val = npv(flows, mine ? 12 : rate);
      g.text(`at ${fix(mine ? 12 : rate)}%: ${gbp(val, mine ? 2 : 1)}${mine ? 'm' : 'k'}`, [388, 24], { size: 15, bold: true, align: 'right', c: val > 0 ? 'green' : 'red', o: o * (mine ? at(5) : at(1)) });
      const P3 = at(3); g.line([[X(0), 274], [X(30), 274]], { c: 'soft', w: 1.5, o: P3 }); [0, 10, 20, 30].forEach((r) => { g.line([[X(r), 271], [X(r), 277]], { c: 'soft', w: 1, o: P3 }); g.text(`${r}%`, [X(r), 286], { size: 12, c: 'soft', o: P3 }); });
      g.line([[X(0), y0], [X(30), y0]], { c: 'ink', w: 1, dash: true, o: P3 }); g.text('0', [48, y0], { size: 12, c: 'soft', o: P3 }); g.text('value', [40, 152], { size: 12, c: 'soft', o: P3 });
      const curve = (f, k) => range(0, 120).map((i) => [X(i / 4), y0 - npv(f, i / 4) * k]).filter(([, y]) => y > 138 && y < 272);
      g.line(curve([-100, 40, 40, 40], 2.2), { c: 'blue', w: 3, upto: P3, o: 1 - m });
      g.dot([X(8), y0 - npv([-100, 40, 40, 40], 8) * 2.2], { c: 'green', o: P3 * (1 - m) }); g.dot([X(12), y0 - npv([-100, 40, 40, 40], 12) * 2.2], { c: 'red', o: P3 * (1 - m) });
      g.dot([X(9.7), y0], { c: 'yellow', o: during(P3, 0.7, 1) * (1 - m) }); g.text('9.7%', [X(9.7) + 26, y0 - 13], { size: 14, bold: true, c: 'yellow', o: during(P3, 0.7, 1) * (1 - m) });
      const disc = 230 * 230 - 400 * C, roots = disc >= 0 ? [(230 - Math.sqrt(disc)) / 2 - 100, (230 + Math.sqrt(disc)) / 2 - 100] : [], late = during(m, 0.8, 1);
      g.line(curve([-100, 230, -C], 55), { c: 'blue', w: 3, upto: during(m, 0.3, 1), o: m });
      if (roots.length) g.rect(X(roots[0]), y0 - 3, X(roots[1]) - X(roots[0]), 6, { c: 'green', fill: 0.8, w: 0, o: at(5) });
      roots.forEach((r) => g.dot([X(r), y0], { c: 'yellow', o: late }));
      g.text(roots.length ? `zero at ${fix(roots[0], 1)}% and ${fix(roots[1], 1)}%` : 'never reaches zero: it loses at every rate', [220, 133], { size: 14, bold: true, c: 'yellow', o: late });
    },
  },
  '3.2': {
    title: 'What a business costs is not what its shares cost',
    beats: [
      { say: 'You buy a rental house. The seller wants £100k for it.' },
      { say: 'The house comes with a £300k mortgage, which is now yours to repay. So far it has cost you £400k.' },
      { say: 'In the wall safe is £20k in cash, now yours. That comes straight back, so the house itself cost £380k.' },
      { say: 'A company works the same way. Shares £500m, debt £40m, cash £150m: the business itself costs £390m. That is its enterprise value.', move: 3.4 },
      { say: 'Firm B looks small, because all its shares cost only £100m. But it owes £400m, so buying its business costs £500m.' },
      { say: 'B earns £50m before interest, and that belongs to lenders and owners together. Set it against the whole £500m: 10 times, not 2.' },
      { say: 'B’s lenders want 5% a year and its owners want 15%. Of every £1 in the business, 80p is debt and 20p is shares.' },
      { say: 'Blend the two in those parts: 0.8 × 5% + 0.2 × 15% = 7%. This is the weighted average cost of capital, the rate for cash that belongs to both.' },
      { say: 'Swap some of B’s debt for shares. Which of the two ratios moves, and which stays where it is?' },
    ],
    controls: [{ id: 'd', label: 'firm B debt, £m', min: 0, max: 450, step: 50, value: 250 }],
    draw(g, at, v) {
      g.view(PIX, true); const base = 266, house = 1 - at(3), d = mix(400, v.d, at(8));
      const stack = (x, w, K, sh, debt, cash, o, [n1, n2, n3, n4], t1, t2) => {
        const hs = sh * K, hd = debt * K * t1, hc = cash * K * t2, top = base - hs - hd, ev = sh + debt * t1 - cash * t2, X2 = x + w + 14, he = ev * K;
        g.rect(x, base - hs, w, hs, { c: 'yellow', fill: 0.7, w: 0, o }); if (hs > 17) g.text(`${n1} ${fix(sh)}`, [x + w / 2, base - hs / 2], { size: 12, bold: true, o });
        g.rect(x, top, w, hd, { c: 'red', fill: 0.7, w: 0, o: o * t1 }); if (hd > 17) g.text(`${n2} ${fix(debt)}`, [x + w / 2, top + hd / 2], { size: 12, bold: true, o: o * t1 }); else if (debt) g.text(`${n2} ${fix(debt)}`, [x + w / 2, top - 9], { size: 12, bold: true, o: o * t1 });
        g.rect(X2, base - he, w, he, { c: 'blue', fill: 0.7, w: 0, o: o * t2 }); g.text(`${n4} ${fix(ev)}`, [X2 + w / 2, base - he / 2], { size: 12, bold: true, o: o * t2 });
        if (cash) g.rect(X2, base - he - hc, w, hc, { c: 'green', fill: 0.35, w: 1, o: o * t2 }); if (hc > 17) g.text(`${n3} ${fix(cash)}`, [X2 + w / 2, base - he - hc / 2], { size: 12, bold: true, o: o * t2 }); else if (cash) g.text(`${n3} ${fix(cash)}`, [X2 + w + 6, base - he - hc / 2], { size: 12, bold: true, align: 'left', o: o * t2 });
      };
      g.line([[20, base], [380, base]], { c: 'soft', w: 1.5 });
      stack(84, 92, 0.45, 100, 300, 20, house * at(0), ['seller', 'mortgage', 'cash', 'house'], at(1), at(2));
      g.text(`cost so far £${fix(100 + 300 * at(1) - 20 * at(2))}k`, [200, 24], { size: 15, bold: true, o: house * at(0) });
      stack(24, 78, 0.36, 500, 40, 150, at(3), ['shares', 'debt', 'cash', 'business'], 1, 1); g.text('Firm A', [109, 281], { size: 14, bold: true, o: at(3) });
      const blend = at(6) * (1 - at(8)), mid = 293; stack(208, 78, 0.36, 500 - d, d, 0, at(4), ['shares', 'debt', 'cash', 'business'], 1, 1); g.text('Firm B', [mid, 281], { size: 14, bold: true, o: at(4) });
      g.text('business ÷ 50 = 10×', [mid, 16], { size: 14, bold: true, c: 'blue', o: at(5) * (1 - blend) }); g.text(`shares ÷ 50 = ${fix((500 - d) / 50, (500 - d) % 50 ? 1 : 0)}×`, [mid, 36], { size: 14, bold: true, c: 'yellow', o: at(5) * (1 - blend) });
      g.text('debt: 80p at 5%', [mid, 16], { size: 14, bold: true, c: 'red', o: blend }); g.text('shares: 20p at 15%', [mid, 36], { size: 14, bold: true, c: 'yellow', o: blend }); g.text('blend: 4% + 3% = 7%', [mid, 58], { size: 15, bold: true, c: 'green', o: at(7) * (1 - at(8)) });
    },
  },
  '3.3': {
    title: 'Growth is only worth what it earns',
    beats: [
      { say: 'Two firms will each earn £100m next year, and investors want 10% from both. Paying it all out for ever, each is worth £1,000m.' },
      { say: 'Both decide to grow 5% a year. Growth is bought by holding profit back. Firm A earns 25% on new capital, so it must hold back 20.' },
      { say: 'Firm B earns only 8% on new capital. To grow by the same 5%, it has to hold back 62.5.' },
      { say: 'A pays out 80, growing 5% a year: worth £1,600m. B pays out 37.5, growing 5%: worth £750m. Same profit, same growth.' },
      { say: 'Plot value, as a multiple of profit, against growth. A climbs and B sinks. A firm earning exactly 10% stays flat.', move: 3.6 },
      { say: 'So 16 times profit can be a fair price and 7.5 times can be the right price too. The multiple sums up return, growth and the rate.' },
      { say: 'Set the return on new capital and the growth. When does growing faster make the firm worth less?' },
    ],
    controls: [{ id: 'k', label: 'return on new capital, %', min: 8, max: 30, step: 1, value: 15 }, { id: 'g', label: 'growth, %', min: 0, max: 6, step: 0.5, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), kA = mix(25, v.k, last), gA = mix(5, v.g, last), grown = at(3), X = to(0, 7, 60, 370), Y = to(0, 30, 272, 134), pe = (k, gr) => (1 - gr / k) / (0.1 - gr / 100);
      const row = (y, name, k, gr, held, o) => {
        const keep = ((100 * gr) / k) * held, pay = 100 - keep, K = 1.6, val = pay / (0.1 - (gr * grown) / 100);
        g.text(name, [48, y + 12], { size: 15, bold: true, o }); g.rect(70, y, pay * K, 24, { c: 'green', fill: 0.7, w: 0, o }); g.rect(70 + pay * K, y, keep * K, 24, { c: 'red', fill: 0.7, w: 0, o });
        if (pay * K > 56) g.text(`pays ${fix(pay, pay % 1 ? 1 : 0)}`, [70 + (pay * K) / 2, y + 12], { size: 12, bold: true, o }); if (keep * K > 26) g.text(fix(keep, keep % 1 ? 1 : 0), [70 + pay * K + (keep * K) / 2, y + 12], { size: 12, bold: true, o });
        g.text(`£${fix(val)}m`, [388, y + 12], { size: 15, bold: true, align: 'right', c: 'yellow', o: o * Math.min(1, 1 - at(1) + grown) }); return val;
      };
      const vA = row(26, 'A', kA, gA, at(1), at(0)), vB = row(76, 'B', 8, 5, at(2), during(at(0), 0.3, 1) * (1 - last));
      g.text(last > 0.5 ? `new capital earns ${fix(kA)}%, growth ${fix(gA, 1)}%` : 'new capital earns 25%', [70, 16], { size: 12, c: 'soft', align: 'left', o: at(1) }); g.text('new capital earns 8%', [70, 66], { size: 12, c: 'soft', align: 'left', o: at(2) * (1 - last) });
      g.text(`${fix(vA / 100, 1)}× profit`, [388, 58], { size: 13, align: 'right', o: at(5) }); g.text(`${fix(vB / 100, 1)}× profit`, [388, 108], { size: 13, align: 'right', o: at(5) * (1 - last) });
      const P4 = at(4), curve = (k) => range(0, 70).map((i) => [X(i / 10), Y(pe(k, i / 10))]);
      g.line([[X(0), 272], [X(7), 272]], { c: 'soft', w: 1.5, o: P4 }); g.line([[X(0), 272], [X(0), 134]], { c: 'soft', w: 1.5, o: P4 }); [0, 2, 4, 6].forEach((t) => g.text(`${t}%`, [X(t), 284], { size: 12, c: 'soft', o: P4 })); g.text('growth', [388, 284], { size: 12, c: 'soft', align: 'right', o: P4 });
      [10, 20].forEach((t) => g.text(`${t}×`, [42, Y(t)], { size: 12, c: 'soft', o: P4 }));
      g.line(curve(10), { c: 'soft', w: 2, dash: true, upto: P4, o: P4 }); g.text('earns 10%', [384, Y(10) - 10], { size: 12, bold: true, c: 'soft', align: 'right', o: during(P4, 0.6, 1) * (1 - last) });
      g.line(curve(8), { c: 'pink', w: 3, upto: P4, o: P4 * (1 - last) }); g.text('earns 8%', [336, Y(pe(8, 7)) + 6], { size: 12, bold: true, c: 'pink', align: 'right', o: during(P4, 0.6, 1) * (1 - last) });
      g.line(curve(kA), { c: 'blue', w: 3, upto: P4, o: P4 }); g.text(`earns ${fix(kA)}%`, [384, Y(pe(kA, 7)) - 11], { size: 12, bold: true, c: 'blue', align: 'right', o: during(P4, 0.6, 1) });
      g.dot([X(5), Y(16)], { c: 'blue', o: at(5) * (1 - last) }); g.dot([X(5), Y(7.5)], { c: 'pink', o: at(5) * (1 - last) }); g.dot([X(gA), Y(pe(kA, gA))], { c: 'yellow', o: last });
    },
  },
  '3.4': {
    title: 'How long money takes to double',
    beats: [
      { say: 'Put £100 away at 8% a year. Each year multiplies it by 1.08, so after one year it is £108.' },
      { say: 'The next year’s 8% is paid on £108, not on £100. Interest earns interest, and the curve bends upwards.', move: 3.4 },
      { say: 'Coming back in time undoes the steps. £200 in nine years is worth £100 today: divide by 1.08 nine times.' },
      { say: 'So at 8% money doubles in nine years. There is a quick rule for this: divide 72 by the rate. 72 ÷ 8 = 9.' },
      { say: 'Nine more years double it again, to £400. Count doublings, and multiply by the nine years.' },
      { say: 'Interest can be added more often. At 8% once a year, £1 becomes 1.0800. In twelve monthly steps it becomes 1.0830.' },
      { say: 'Added at every instant it becomes $e^{0.08}$ = 1.0833. That is as far as it goes. It is called continuous compounding.' },
      { say: 'Change the rate. How close does 72 over the rate come to the true doubling time?' },
    ],
    controls: [{ id: 'r', label: 'rate, % a year', min: 4, max: 15, step: 1, value: 12 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(7), rate = mix(8, v.r, last), q = 1 + rate / 100, X = to(0, 20, 48, 380), Y = to(0, 460, 254, 34), end = mix(at(0), 20, at(1)), f = (t) => 100 * q ** t, dbl = Math.log(2) / Math.log(q);
      g.line([[X(0), 254], [X(20), 254]], { c: 'soft', w: 1.5 }); [0, 5, 10, 15, 20].forEach((t) => g.text(t ? String(t) : 'today', [X(t), 269], { size: 12, c: 'soft' })); g.text('years', [380, 287], { size: 12, c: 'soft', align: 'right' }); [100, 200, 300, 400].forEach((y) => { g.line([[X(0), Y(y)], [X(20), Y(y)]], { c: 'soft', w: 1, o: y === 400 ? 0.25 * (1 - at(5)) : 0.25 }); g.text(`£${y}`, [42, Y(y)], { size: 12, c: 'soft', align: 'right' }); });
      const pts = range(0, 100).map((i) => (i * end) / 100).filter((t) => f(t) <= 455); g.line(pts.map((t) => [X(t), Y(f(t))]), { c: 'yellow', w: 3.5 }); g.dot([X(0), Y(100)], { c: 'yellow' }); g.dot([X(1), Y(108)], { c: 'yellow', r: 4, o: during(at(0), 0.8, 1) * (1 - at(1)) }); g.text('£108', [X(1) + 10, Y(108) - 14], { size: 14, bold: true, align: 'left', o: during(at(0), 0.6, 1) * (1 - at(1)) });
      const back = at(2), T = mix(9, dbl, last), o = Math.max(back, last); if (T <= 20) { g.dot([X(T), Y(200)], { c: 'green', o }); g.line([[X(T), Y(200)], [X(T), 254]], { c: 'green', w: 2, dash: true, o }); g.arrow([X(T), Y(200)], [X(0), Y(200)], { c: 'green', w: 2, upto: back, o: back * (1 - at(3)) }); g.text('÷ 1.08, nine times', [X(4.4), Y(200) - 13], { size: 13, bold: true, c: 'green', o: back * (1 - at(3)) }); }
      g.text(last > 0 ? `72 ÷ ${fix(rate)} = ${fix(72 / rate, 1)}` : '72 ÷ 8 = 9 years', [58, 20], { size: 15, bold: true, c: 'green', align: 'left', o: at(3) }); g.text(`doubles in ${fix(dbl, 1)} years`, [380, 20], { size: 15, bold: true, align: 'right', o: last });
      const two = at(4) * (1 - last); g.dot([X(18), Y(f(18))], { c: 'pink', o: two }); g.line([[X(18), Y(f(18))], [X(18), 254]], { c: 'pink', w: 2, dash: true, o: two }); g.line([[X(9), 244], [X(mix(9, 18, at(4))), 244]], { c: 'pink', w: 4, o: two }); g.text('+9', [X(13.5), 232], { size: 13, bold: true, c: 'pink', o: two });
      [['once a year', q, at(5)], ['every month', (1 + rate / 1200) ** 12, during(at(5), 0.5, 1)], ['every instant', Math.exp(rate / 100), at(6)]].forEach(([n, x, a], i) => { g.text(n, [54, 48 + i * 19], { size: 13, c: 'blue', align: 'left', o: a }); g.text(x.toFixed(4), [180, 48 + i * 19], { size: 13, bold: true, c: 'blue', align: 'right', o: a }); });
    },
  },
};
