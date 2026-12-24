import { PIX, clamp, during, fix, mix, range, to } from './kit.js';

export default {
  '4.1': {
    title: 'A profit of £100k and £50k less in the bank',
    beats: [
      { say: 'TinyCloud takes £1,000k in subscriptions. Hosting and card fees cost £200k, which leaves £800k of gross profit.' },
      { say: 'Salaries and rent take £450k in cash. Engineers also get £150k in new shares. A quarter of a £400k server rack is charged: £100k.', move: 3.6 },
      { say: 'That leaves an operating profit of £100k. But two of those costs used no cash: the shares and the wear on the rack.' },
      { say: 'Put them back, and operations brought in £350k. Then the whole rack was paid for at once: £400k. The bank is down £50k.', move: 3.6 },
      { say: 'The shares were not free. A million shares became 1,015,000, so a founder with 10% now has 9.85%.' },
      { say: 'Next year there is no new rack. Profit is still £100k, but the bank is up £350k. Profit spreads the rack over four years. Cash felt it once.' },
      { say: 'Choose how much of the pay is in shares, and how much is spent on servers. Which moves profit, and which moves the bank?' },
    ],
    controls: [{ id: 's', label: 'pay in shares, £k', min: 0, max: 300, step: 50, value: 300 }, { id: 'c', label: 'servers bought, £k', min: 0, max: 600, step: 100, value: 200 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), sbc = mix(150, v.s, last), rack = mix(400 * (1 - at(5)), v.c, last), dep = mix(100, v.c / 4, last), pay = 600 - sbc, K = 0.16, base = 196, Y = (x) => base - x * K, X = (i) => 22 + i * 41;
      const gross = 800, afterPay = gross - pay, afterShares = afterPay - sbc, profit = afterShares - dep, ocf = profit + sbc + dep, bank = ocf - rack;
      const cols = [['sales', 0, 1000, 'blue', at(0)], ['hosting', 1000, gross, 'red', during(at(0), 0.4, 1)], ['pay', gross, afterPay, 'red', during(at(1), 0, 0.4)], ['shares', afterPay, afterShares, 'pink', during(at(1), 0.3, 0.7)], ['wear', afterShares, profit, 'pink', during(at(1), 0.6, 1)], ['profit', 0, profit, 'yellow', at(2)], ['no cash', profit, ocf, 'green', during(at(3), 0, 0.4)], ['rack', ocf, bank, 'red', during(at(3), 0.4, 0.8)], ['bank', 0, bank, bank < 0 ? 'red' : 'green', during(at(3), 0.7, 1)]];
      g.line([[14, base], [392, base]], { c: 'soft', w: 1.5 });
      cols.forEach(([name, a, b, c, o], i) => {
        const top = Math.min(Y(a), Y(b)), h = Math.abs(Y(a) - Y(b)), d = b - a, total = i === 0 || i === 5 || i === 8, lab = total ? fix(b) : Math.abs(d) < 0.5 ? '0' : `${d < 0 ? '−' : '+'}${fix(Math.abs(d))}`;
        g.rect(X(i), top, 34, h, { c, fill: 0.75, w: 0, o }); g.text(lab, [X(i) + 17, total && b < 0 ? top + h + 10 : top - 9], { size: 12, bold: true, o }); g.text(name, [X(i) + 17, 284], { size: 11, c: 'soft', o });
      });
      const shares = 1000 + sbc / 10; g.text(`shares 1,000k → ${fix(shares)}k`, [388, 16], { size: 13, bold: true, align: 'right', c: 'pink', o: at(4) }); g.text(`a 10% stake → ${fix(10000 / shares, 2)}%`, [388, 34], { size: 13, bold: true, align: 'right', c: 'pink', o: at(4) });
      g.text('year 2: no new rack', [306, 60], { size: 13, bold: true, c: 'yellow', o: at(5) * (1 - last) });
    },
  },
  '4.2': {
    title: 'Fixed costs, and the line that has to cross them',
    beats: [
      { say: 'An AI lab sells answers. Each £1 of revenue costs 40p to serve, so 60p is left. Across all its revenue, that is the gross profit line.' },
      { say: 'Training the next model and running the firm cost £3.36bn a year, whatever the revenue.' },
      { say: 'At £3.2bn of revenue the gross profit is £1.92bn. The gap up to the fixed bill is the loss: £1.44bn.' },
      { say: 'Move along the line. The loss shrinks by 60p for every extra pound of revenue, and is gone at £5.6bn.', move: 3.6 },
      { say: 'Past that point, 60p of every new pound is profit. Fixed costs are why profit can grow much faster than sales.', move: 3.4 },
      { say: 'Now a startup that pays out £28 for every £20 it takes in. Its line slopes down, and more revenue only means a bigger loss.', move: 3.4 },
      { say: 'Set the margin and the fixed costs. Where is break-even, and when is there none at all?' },
    ],
    controls: [{ id: 'm', label: 'left from each £1, pence', min: -40, max: 80, step: 10, value: 40 }, { id: 'f', label: 'fixed costs, £bn', min: 1, max: 5, step: 0.5, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), gm = mix(mix(0.6, -0.4, at(5)), v.m / 100, last), F = mix(3.36, v.f, last), R = mix(mix(mix(3.2, 5.6, at(3)), 7.5, at(4)), 4, last), X = to(0, 8, 50, 370), Y = to(-3.5, 5, 266, 22), res = gm * R - F, xe = gm > 0 ? Math.min(8, 4.6 / gm) : 8;
      [2, 4, 6, 8].forEach((t) => { g.line([[X(t), Y(-3.5)], [X(t), Y(5)]], { c: 'soft', w: 1, o: 0.25 }); g.text(`£${t}bn`, [X(t), 282], { size: 12, c: 'soft' }); });
      g.line([[X(0), Y(-3.5)], [X(0), Y(5)]], { c: 'soft', w: 1.5 }); g.line([[X(0), Y(0)], [X(8), Y(0)]], { c: 'soft', w: 1.5 }); [[-2, '−£2bn'], [0, '£0'], [2, '£2bn'], [4, '£4bn']].forEach(([t, s]) => g.text(s, [44, Y(t)], { size: 11, c: 'soft', align: 'right' }));
      g.line([[X(0), Y(0)], [X(xe), Y(gm * xe)]], { c: 'blue', w: 3, upto: at(0) }); g.text('gross profit', gm < 0.15 ? [X(3), Y(gm * 3) + 18] : [X(xe) - 4, Y(gm * xe) - 10], { size: 12, bold: true, c: 'blue', align: 'right', o: during(at(0), 0.6, 1) });
      g.line([[X(0), Y(F)], [X(8), Y(F)]], { c: 'red', w: 3, upto: at(1) }); g.text(`fixed costs £${fix(F, 2)}bn`, [56, Y(F) - 10], { size: 12, bold: true, c: 'red', align: 'left', o: at(1) });
      g.line([[X(R), Y(gm * R)], [X(R), Y(F)]], { c: res < 0 ? 'pink' : 'green', w: 6, o: at(2) }); g.dot([X(R), Y(gm * R)], { c: 'blue', o: at(2) });
      g.text(`at £${fix(R, 1)}bn: ${res < -0.005 ? 'loss' : 'profit'} £${fix(Math.abs(res), 2)}bn`, [58, 238], { size: 14, bold: true, align: 'left', c: res < -0.005 ? 'pink' : 'green', o: at(2) });
      const be = gm > 0 ? F / gm : Infinity; if (be <= 8) g.dot([X(be), Y(F)], { c: 'yellow', o: at(3) });
      g.text(gm <= 0 ? 'no break-even at any revenue' : `break-even at £${fix(be, 1)}bn`, [58, 258], { size: 14, bold: true, align: 'left', c: 'yellow', o: at(3) });
    },
  },
  '4.3': {
    title: 'A contract on its way to becoming revenue',
    beats: [
      { say: 'A bank signs up for three years of a service at £10k a month. That is a booking of £360k. Nothing has been billed or earned.' },
      { say: 'It is invoiced a year at a time, in advance. The first £120k is billed for work not yet done. That is deferred revenue.' },
      { say: 'Each month of service delivered turns £10k of it into revenue.', move: 3.4 },
      { say: 'After twelve months all £120k is earned. The second invoice goes out, and another year moves from backlog into deferred revenue.' },
      { say: 'Everything not yet earned is still owed to the customer: deferred revenue plus the unbilled backlog. Together they are the remaining obligations.' },
      { say: 'Revenue says what was delivered. The remaining obligations say what is already signed for the years ahead.' },
      { say: 'Move through the months. When does each of the three piles change, and by how much?' },
    ],
    controls: [{ id: 't', label: 'months delivered', min: 0, max: 36, step: 1, value: 29 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), t = mix(7 * at(2) + 5 * at(3) + 5 * at(5), v.t, last), years = at(1) <= 0 ? 0 : Math.min(3, Math.floor(t / 12 + 1e-9) + 1), rev = 10 * t, def = 120 * years * at(1) - rev, back = 360 - 120 * years * at(1);
      range(0, 35).forEach((i) => {
        const x = 58 + (i % 12) * 26, y = 54 + Math.floor(i / 12) * 34, earned = clamp(t - i, 0, 1);
        g.rect(x, y, 22, 24, { c: 'soft', fill: 0.08, w: 1, o: at(0) }); if (i < 12 * years) g.rect(x, y, 22, 24, { c: 'blue', fill: 0.75, w: 0, o: i < 12 ? at(1) : 1 }); if (earned > 0) g.rect(x, y, 22, 24, { c: 'green', fill: 0.9, w: 0, o: earned });
      });
      [1, 2, 3].forEach((n) => g.text(`year ${n}`, [30, 66 + (n - 1) * 34], { size: 12, c: 'soft', o: at(0) })); g.text('booked £360k', [200, 26], { size: 15, bold: true, o: at(0) });
      g.text(`earned £${fix(rev)}k`, [84, 186], { size: 14, bold: true, c: 'green', o: at(2) }); g.text(`deferred £${fix(def)}k`, [204, 186], { size: 14, bold: true, c: 'blue', o: at(1) }); g.text(`backlog £${fix(back)}k`, [326, 186], { size: 14, bold: true, c: 'soft', o: at(0) });
      g.line([[150, 202], [150, 210], [378, 210], [378, 202]], { c: 'yellow', w: 2, o: at(4) }); g.text(`still owed £${fix(def + back)}k`, [264, 228], { size: 15, bold: true, c: 'yellow', o: at(4) });
    },
  },
  '4.4': {
    title: 'The same price on a smaller profit',
    beats: [
      { say: 'A broker asks £3,750k for a firm. “It earns £750k, so that is only 5 times earnings.” Cut the price into pieces the size of the earnings.' },
      { say: 'He added back £90k of “one-off” repairs and bad debts. They have come round in each of the last three years. Take them out.' },
      { say: 'The £750k counts the owner’s own pay as profit. But he ran the firm, and a manager to replace him costs £190k. That leaves £470k, and the price is 8 times it.' },
      { say: 'Vans and tools wear out and cost £80k a year to replace. What the buyer can really take out is £390k. The price is 9.6 times that.' },
      { say: 'The price never changed. The multiple depends entirely on which earnings it is a multiple of.' },
      { say: 'Set the manager’s pay and the price. What multiple of the real cash flow would you be paying?' },
    ],
    controls: [{ id: 'm', label: 'manager, £k', min: 100, max: 250, step: 10, value: 150 }, { id: 'p', label: 'price, £k', min: 2000, max: 4500, step: 250, value: 3000 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(5), mg = mix(190, v.m, last), price = mix(3750, v.p, last), cuts = [[90, at(1), 'repairs'], [mg, at(2), 'manager'], [80, at(3), 'vans']], K = 0.4, x0 = 50, y = 58, KP = 0.075, py = 150;
      let right = 750, earn = 750; g.text('claimed earnings £750k', [x0, 40], { size: 13, c: 'soft', align: 'left', o: at(0) });
      cuts.forEach(([amt, o, name]) => { const a = right - amt, mid = x0 + (a + amt / 2) * K; g.rect(x0 + a * K, y, amt * K, 36, { c: 'red', fill: 0.3, w: 1, o }); g.text(`−${fix(amt)}`, [mid, y + 18], { size: 12, bold: true, o }); g.text(name, [mid, y + 48], { size: 11, c: 'soft', o }); right = a; earn -= amt * o; });
      g.rect(x0, y, earn * K, 36, { c: 'yellow', fill: 0.75, w: 0, o: at(0) }); g.text(`£${fix(earn)}k`, [x0 + (earn * K) / 2, y + 18], { size: 14, bold: true, o: at(0) });
      g.text(`price £${fix(price)}k`, [x0, py - 12], { size: 13, c: 'soft', align: 'left', o: at(0) }); g.rect(x0, py, price * KP, 34, { c: 'blue', fill: 0.6, w: 0, o: at(0) });
      for (let i = 1; i * earn < price - 1; i++) g.line([[x0 + i * earn * KP, py], [x0 + i * earn * KP, py + 34]], { c: 'ink', w: 2, o: during(at(0), 0.4, 1) });
      g.text(`${fix(price / earn, 1)}× earnings`, [200, 216], { size: 20, bold: true, c: 'yellow', o: during(at(0), 0.4, 1) });
      const ghost = at(4) * (1 - last); for (let i = 1; i < 5; i++) g.line([[x0 + i * 750 * KP, py - 6], [x0 + i * 750 * KP, py + 40]], { c: 'pink', w: 2, dash: true, o: ghost }); g.text('claimed: 5.0×', [200, 246], { size: 14, bold: true, c: 'pink', o: ghost });
    },
  },
  '4.5': {
    title: 'What one group of customers still pays',
    beats: [
      { say: 'A group of customers pays a firm £100k a year. Follow this same group for one year.' },
      { say: 'Some cancel, worth £10k, and some move to a cheaper plan, worth £5k. Of the £100k, £85k is left. That is gross retention: 85%.' },
      { say: 'Gross retention counts only what was lost. So it can never pass 100%.' },
      { say: 'Others in the group pay for more, worth £20k. The group now pays £105k. Net retention counts losses and upgrades: 105%.' },
      { say: 'New customers bring £30k as well. They were not in the group, so they count in neither figure.' },
      { say: 'Above 100%, the group grows with nobody new. Below it, new customers must first fill the hole.' },
      { say: 'Repeat it each year and it compounds. At 105% for three years, multiply by 1.05 three times: £100k becomes £116k.', move: 3.4 },
      { say: 'Set the losses and the upgrades. Can net retention pass 100% while gross retention is poor?' },
    ],
    controls: [{ id: 'l', label: 'lost, £k', min: 0, max: 50, step: 5, value: 40 }, { id: 'u', label: 'upgrades, £k', min: 0, max: 60, step: 5, value: 50 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(7), lost = mix(15, v.l, last), up = mix(20, v.u, last), kept = 100 - lost, net = kept + up, x0 = 24, K = 1.82, y1 = 34, y2 = 96, h = 32, X = (a) => x0 + a * K;
      g.text('start of the year', [x0, y1 - 12], { size: 13, c: 'soft', align: 'left', o: at(0) }); g.rect(x0, y1, 100 * K * at(0), h, { c: 'blue', fill: 0.5, w: 0, o: at(0) }); g.text('£100k', [X(50), y1 + h / 2], { size: 14, bold: true, o: at(0) });
      g.text('a year later', [x0, y2 - 12], { size: 13, c: 'soft', align: 'left', o: at(1) }); g.rect(x0, y2, kept * K, h, { c: 'blue', fill: 0.75, w: 0, o: at(1) }); g.text(`kept ${fix(kept)}`, [X(kept / 2), y2 + h / 2], { size: 14, bold: true, o: at(1) });
      const seen = at(1) * (1 - at(3)), gone = (kept + lost * during(at(1), 0.2, 1)); g.rect(X(kept), y2, (gone - kept) * K, h, { c: 'red', fill: 0.35, w: 1.5, o: seen }); if (seen > 0) g.text(`−${fix(lost)}`, [X(100 - lost / 2), y2 + h / 2], { size: 11.5, bold: true, c: 'red', o: seen });
      g.rect(X(kept), y2, up * K * at(3), h, { c: 'green', fill: 0.75, w: 0, o: at(3) }); if (up > 12) g.text(`+${fix(up)}`, [X(kept + up / 2), y2 + h / 2], { size: 13, bold: true, o: during(at(3), 0.5, 1) }); const fresh = at(4) * (1 - at(6)); g.rect(X(net) + 14, y2, 30 * K, h, { c: 'soft', fill: 0.25, w: 1.5, dash: true, o: fresh }); g.text('new 30', [X(net + 15) + 14, y2 + h / 2], { size: 13, bold: true, c: 'soft', o: fresh });
      [[y1 - 4, y2 - 1], [y2 + h + 1, y2 + h + 12]].forEach(([a, b]) => g.line([[X(100), a], [X(100), b]], { c: 'ink', w: 2, dash: true, upto: at(2), o: at(2) })); g.text('100%', [X(100) + 6, y1 + h / 2], { size: 13, bold: true, align: 'left', o: at(2) });
      const over = at(5) * (1 - at(6)); if (net > 100) g.line([[X(100), y2 + h + 6], [X(mix(100, net, at(5))), y2 + h + 6]], { c: 'yellow', w: 5, o: over }); g.text('+5 with nobody new', [X(100) + 16, y2 + h + 10], { size: 13, bold: true, c: 'yellow', align: 'left', o: over });
      g.text(`gross retention ${fix(kept)}%`, [x0, 160], { size: 15, bold: true, c: 'blue', align: 'left', o: at(1) }); g.text(`net retention ${fix(net)}%`, [376, 160], { size: 15, bold: true, c: net >= 100 ? 'green' : 'red', align: 'right', o: at(3) });
      const base = 272, n = net / 100, KK = 62 / Math.max(100, 100 * n ** 3); g.line([[60, base], [340, base]], { c: 'soft', w: 1.5, o: at(6) }); range(0, 3).forEach((i) => { const o = during(at(6), i * 0.2, i * 0.2 + 0.4), z = 100 * n ** i, x = 74 + i * 68; g.rect(x, base - z * KK, 44, z * KK * 1, { c: 'green', fill: 0.6, w: 0, o }); g.text(`£${fix(z)}k`, [x + 22, base - z * KK - 9], { size: 13, bold: true, o }); g.text(i ? `year ${i}` : 'start', [x + 22, base + 13], { size: 12, c: 'soft', o }); });
    },
  },
};
