import { clamp, during, mix } from './stage.js';
import { seeded } from '../books/kit.js';
import { UK_2026_27 as U, rulesOf } from '../books/finance/uk-tax-2026-27.js';

// ---------- Shared by the lessons
const PIX = [0, 400, 300, 0], range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), total = (xs) => xs.reduce((a, b) => a + b, 0);
const fix = (x, d = 0) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, (m, _g, i, s) => (s.indexOf('.') >= 0 && i > s.indexOf('.') ? '' : ',')).replace('-', '−');
/** Pounds, with the minus sign in front. */
const gbp = (x, d = 0) => `${x < 0 && Math.abs(x) >= 0.5 * 10 ** -d ? '−' : ''}£${fix(Math.abs(x), d)}`;
/** A scale from [a, b] to [p, q]. */
const to = (a, b, p, q) => (x) => p + ((x - a) / (b - a)) * (q - p);
/** Goes through a list of states: steps[i] is how far the move from state i to i + 1 has got. */
const through = (states, steps) => steps.reduce((s, t, i) => mix(s, states[i + 1], t), states[0]);
/** Out and back again: the last beat swings a control to show what it does. */
const swing = (t) => Math.sin(Math.PI * t ** 1.5) ** 2;
const normals = (seed, n) => { const r = seeded(seed); return range(1, n).map(() => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())); };

// ---------- 9
const WALKS = range(0, 39).map((k) => { let s = 0; return [0, ...normals(300 + k, 96).map((z) => (s += z))]; });
// ---------- 10
const LEDGER = [['A', 250], ['B', 90], ['C', 140], ['D', 320], ['E', 200]], BANKED = [3, 0, 4, 2, 1];
// ---------- 11
const BANDS = [0, U.allowance, U.higherFrom, U.taperFrom, U.topFrom].map((a, i, all) => [a, all[i + 1] ?? 160000, rulesOf(U).taxRate(a) / 100]), taxOn = (y) => total(BANDS.map(([a, b, r]) => r * clamp(y - a, 0, b - a)));

const first = {
  1: {
    title: 'Why the two sides of a ledger never part',
    beats: [
      { say: 'A new café. On the left is what it has, and on the right is where that came from. The owner puts in £10k.' },
      { say: 'It borrows £6k. More cash on the left, and a debt on the right. Both columns grow by the same amount.' },
      { say: 'It buys an oven for £8k. Cash turns into equipment. The left changes inside, and its height doesn’t move.', move: 3.4 },
      { say: 'Customers pay £5k. The cash is new, and nobody lent it, so it belongs to the owner.' },
      { say: 'Wages take £3k of cash. The owner’s part shrinks by the same £3k. What’s left of the £5k is profit.' },
      { say: 'Every event touches two places, so the tops never part: assets = liabilities + equity.' },
      { say: 'Change the amounts. Can any of them push one top above the other?' },
    ],
    controls: [{ id: 'l', label: 'borrowed, £k', min: 0, max: 10, step: 1, value: 6 }, { id: 'o', label: 'oven, £k', min: 0, max: 10, step: 1, value: 8 }, { id: 'w', label: 'wages, £k', min: 0, max: 5, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const own = 10 * at(0), loan = (v.l + 4 * swing(at(6))) * at(1), oven = v.o * at(2), sales = 5 * at(3), wages = v.w * at(4), cash = own + loan - oven + sales - wages, eq = own + sales - wages, K = 8.6, base = 258, H = own + loan + sales - wages;
      const block = (x, y, h, c, name) => { const t = h * K; g.rect(x, base - y * K - t, 92, t, { c, fill: 0.6, w: 0 }); if (t > 17) g.text(`${name} ${fix(h, 0)}`, [x + 46, base - y * K - t / 2], { size: 14, bold: true }); };
      block(76, 0, oven, 'blue', 'oven'); block(76, oven, cash, 'green', 'cash'); block(232, 0, loan, 'red', 'loan'); block(232, loan, eq, 'yellow', 'owner');
      g.line([[40, base], [360, base]], { c: 'soft', w: 1.5 }); g.text('what it has', [122, 276], { size: 13, c: 'soft' }); g.text('where it came from', [278, 276], { size: 13, c: 'soft' }); g.text('£ thousand', [200, 292], { size: 12, c: 'soft', o: 0 });
      const y = base - H * K, o = at(5); g.line([[60, y], [340, y]], { c: 'ink', w: 3, dash: true, o: Math.max(o, 0.35 * at(1)) }); g.text(`${fix(H)} = ${fix(loan)} + ${fix(eq)}`, [200, y - 16], { size: 16, bold: true, o });
      const pulse = (i) => 4 * at(i) * (1 - at(i)), note = (i, s, c) => g.text(s, [200, 20], { size: 15, c, bold: true, o: Math.min(1, pulse(i) * 2) }); note(1, '+6 and +6', 'red'); note(2, '−8 and +8, both on the left', 'blue'); note(3, '+5 and +5', 'green'); note(4, '−3 and −3', 'yellow');
    },
  },
  2: {
    title: 'How a profitable company runs out of money',
    beats: [
      { say: 'It costs £8 to make something that sells for £10. So every sale makes £2 of profit.' },
      { say: 'Sales grow 20% a month, and the profit adds up nicely over a year.' },
      { say: 'But the £8 goes out now, and the customer’s £10 comes in two months later.', move: 3.6 },
      { say: 'Now add up the money that has really moved. The bank balance sinks lower every month.', move: 3.6 },
      { say: 'The gap between the two lines isn’t lost. It’s exactly what customers still owe: the last two months of sales.' },
      { say: 'Grow faster, at 30% a month. More profit, and a much deeper hole.', move: 3.6 },
      { say: 'Change the growth and the wait. Is there a growth rate that ends the year with money in the bank?' },
    ],
    controls: [{ id: 'g', label: 'growth, % a month', min: 0, max: 40, step: 1, value: 20 }, { id: 'd', label: 'wait, months', min: 0, max: 3, step: 1, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true); const G = (at(6) > 0 ? mix(30, v.g, at(6)) : mix(20, 30, at(5))) / 100, d = at(6) > 0 ? v.d : 2, sale = (t) => (t >= 1 ? 10 * (1 + G) ** (t - 1) : 0), sum = (n) => total(range(1, n).map(sale)), profit = (n) => 0.2 * sum(n), cash = (n) => sum(n - d) - 0.8 * sum(n);
      const X = (t) => 46 + t * 27.5, pts = range(0, 12), hi = Math.max(...pts.map(profit), 20), lo = Math.min(...pts.map(cash), -20), Y = to(lo, hi, 250, 62), early = 1 - during(at(1), 0, 0.4);
      g.rect(120, 90, 160, 110, { c: 'red', fill: 0.55, w: 0, o: during(at(0), 0, 0.5) * early }); g.rect(120, 62, 160, 28, { c: 'yellow', fill: 0.8, w: 0, o: during(at(0), 0.4, 0.9) * early }); g.text('£8 to make', [200, 145], { bold: true, size: 15, o: at(0) * early }); g.text('£2 profit', [200, 76], { bold: true, c: 'back', size: 15, o: during(at(0), 0.4, 0.9) * early }); g.text('sells for £10', [200, 218], { size: 14, o: at(0) * early });
      const o = at(1); g.line([[X(0), Y(0)], [X(12), Y(0)]], { c: 'soft', w: 1.5, o }); [3, 6, 9, 12].forEach((t) => g.text(String(t), [X(t), 266], { size: 12, c: 'soft', o })); g.text('month', [X(0), 266], { size: 12, c: 'soft', o });
      if (at(4) > 0) g.poly([...pts.map((t) => [X(t), Y(profit(t))]), ...[...pts].reverse().map((t) => [X(t), Y(cash(t))])], { c: 'blue', fill: 0.3, w: 0, o: at(4) });
      const flow = at(2) * (1 - at(3)), k = 5, B = (q) => q * 2.1, m = 175; if (flow > 0) { g.rect(X(k) - 11, m, 22, B(0.8 * sale(k)), { c: 'red', fill: 0.85, w: 0, o: flow }); g.text('−£8', [X(k), m + B(0.8 * sale(k)) + 12], { size: 13, c: 'red', bold: true, o: flow }); const t = during(at(2), 0.3, 1); g.rect(X(mix(k, k + 2, t)) - 11, m - B(sale(k)), 22, B(sale(k)), { c: 'green', fill: 0.85, w: 0, o: flow * during(at(2), 0.2, 0.4) }); g.arrow([X(k) + 14, m - B(sale(k)) - 8], [X(k + 2), m - B(sale(k)) - 8], { c: 'green', w: 2, o: flow, upto: t }); g.text('+£10', [X(k + 2) + 34, m - 14], { size: 13, c: 'green', bold: true, o: flow * t }); }
      g.line(pts.map((t) => [X(t), Y(profit(t))]), { c: 'yellow', w: 3.5, upto: at(1), o: 1 - 0.7 * flow }); g.line(pts.map((t) => [X(t), Y(cash(t))]), { c: 'green', w: 3.5, upto: at(3) });
      g.text(`profit so far £${fix(profit(12))}k`, [46, 20], { size: 14, c: 'yellow', bold: true, align: 'left', o }); g.text(`in the bank ${gbp(cash(12))}k`, [46, 42], { size: 14, c: 'green', bold: true, align: 'left', o: at(3) }); g.text(`still owed £${fix(profit(12) - cash(12))}k`, [382, 20], { size: 14, c: 'blue', bold: true, align: 'right', o: at(4) }); g.text(`growth ${fix(100 * G)}%`, [382, 288], { size: 13, align: 'right', o: at(5) });
    },
  },
  3: {
    title: 'What next year’s money is worth today',
    beats: [
      { say: 'Someone will pay you £100 a year from now. What is that promise worth today, if money can earn 10%?' },
      { say: '£90.91 today would grow into exactly £100. So that’s what it’s worth: divide by 1.1.' },
      { say: '£100 every year for ten years. Each year further away, divide by 1.1 once more.', move: 3.6 },
      { say: 'Lay what’s left end to end. Ten payments of £100 are worth £614 today, not £1,000.', move: 3.6 },
      { say: 'Let the payments go on for ever. The pieces shrink so fast that the total stops at $\\frac{100}{0.10}$ = £1,000.', move: 3.6 },
      { say: 'If each payment is 3% larger than the last, they shrink more slowly: $\\frac{100}{0.10 - 0.03}$ = £1,429.', move: 3.4 },
      { say: 'Bring the growth close to the interest rate. What happens to a value that rests on both?' },
    ],
    controls: [{ id: 'r', label: 'interest, %', min: 5, max: 15, step: 0.5, value: 10 }, { id: 'g', label: 'growth, %', min: 0, max: 4, step: 0.5, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const r = at(6) > 0 ? mix(0.1, v.r / 100, at(6)) : 0.1, gr = at(6) > 0 ? Math.min(r - 0.01, mix(0.03, v.g / 100, at(6)) + (at(6) < 1 ? 0.04 * swing(at(6)) : 0)) : 0.03 * at(5), pay = (n) => 100 * (1 + gr) ** (n - 1), pv = (n) => pay(n) / (1 + r) ** n, whole = 100 / (r - gr), base = 176, K = 0.95, X = (n) => 46 + n * 32.5;
      const first = during(at(2), 0, 0.3), now = at(1), lie = at(3), scale = at(4) + at(5) > 0 ? mix(340 / 1100, 340 / Math.max(1100, whole * 1.08), Math.max(at(5), at(6))) : 340 / 1100, row = 236; let run = 0;
      g.line([[26, base], [386, base]], { c: 'soft', w: 1.5, o: 1 }); range(0, 10).forEach((n) => g.text(n ? String(n) : 'now', [X(n), base + 14], { size: 12, c: 'soft', o: n < 2 ? 1 : first }));
      const many = Math.min(700, Math.ceil(Math.log(0.002) / Math.log((1 + gr) / (1 + r)))); range(1, many).forEach((n) => {
        const late = n > 10, seen = n === 1 ? at(0) : late ? 0 : during(at(2), n * 0.03, n * 0.03 + 0.2), cut = n === 1 ? now : during(at(2), 0.3 + n * 0.04, 0.6 + n * 0.04), h = mix(pay(n), pv(n), cut) * K, w = pv(n) * scale, x = 30 + run; run += w;
        if (!late) { g.rect(X(n) - 12, base - pay(n) * K, 24, pay(n) * K, { c: 'soft', fill: 0.12, w: 1, o: seen * 0.8 }); g.rect(X(n) - 12, base - h, 24, h, { c: 'blue', fill: 0.75, w: 0, o: seen }); const [bx, by, bw, bh] = mix([X(n) - 12, base - pv(n) * K, 24, pv(n) * K], [x, row, w, 24], during(lie, n * 0.03, 0.65 + n * 0.035)); g.rect(bx + 0.4, by, bw - 0.8, bh, { c: 'yellow', fill: 0.85, w: 0, o: lie > 0 ? 1 : 0 }); }
        else { const o = during(at(4), Math.min(0.75, (n - 11) * 0.02), Math.min(1, (n - 11) * 0.02 + 0.25)); g.rect(x + 0.2, row, Math.max(0.1, w - 0.4), 24, { c: 'green', fill: 0.85, w: 0, o }); }
      });
      g.text('£100', [X(1) + 10, base - 107], { size: 13, c: 'soft', o: at(0) * (1 - first) }); const slid = X(1 - during(now, 0.45, 1)); g.rect(slid - 12, base - pv(1) * K, 24, pv(1) * K, { c: 'yellow', fill: 0.85, w: 0, o: during(now, 0.4, 0.5) * (1 - first) }); g.text('£90.91', [X(0) - 4, base - 100], { size: 13, c: 'yellow', bold: true, o: now * (1 - first) }); g.text('÷ 1.1 each year', [386, 16], { size: 14, align: 'right', o: at(2) * (1 - at(5)) }); g.text(`grows ${fix(100 * gr, 1)}%, ÷ ${(1 + r).toFixed(3).replace(/0+$/, '')} a year`, [386, 16], { size: 14, align: 'right', o: at(5) });
      const ten = total(range(1, 10).map(pv)); g.line([[30, row + 26], [382, row + 26]], { c: 'soft', w: 1.5, o: lie }); const step = whole > 2500 ? 2000 : 500; range(0, Math.floor(352 / scale / step)).forEach((k) => { g.line([[30 + k * step * scale, row + 23], [30 + k * step * scale, row + 29]], { c: 'soft', w: 1, o: lie }); g.text(`£${fix(k * step)}`, [Math.max(30, 30 + k * step * scale), row + 40], { size: 12, c: 'soft', o: lie, align: k ? 'center' : 'left' }); });
      g.text(`ten years £${fix(ten)}`, [30, 218], { size: 14, c: 'yellow', bold: true, align: 'left', o: lie }); g.text(`for ever £${fix(whole)}`, [386, 218], { size: 14, c: 'green', bold: true, align: 'right', o: at(4) });
    },
  },
  4: {
    title: 'The layers inside recurring revenue',
    beats: [
      { say: 'In its first year a company signs up customers worth £100k a year. Next year, how much of that is still there?' },
      { say: '80% stays, so the first layer gets thinner. A new £100k goes on top.' },
      { say: 'Every year adds one layer and thins all the others. The headline shows only the total height.', move: 4 },
      { say: 'Sales are the same every year, yet growth slows. The red part is what leaves, and it grows with the company.' },
      { say: 'It flattens out where a year’s losses equal a year’s sales: $\\frac{100}{1 - 0.8}$ = £500k.' },
      { say: 'Now let the customers who stay spend more, so each layer comes back at 110%. Old layers grow on their own.', move: 3.8 },
      { say: 'Change how much of last year’s revenue comes back. Where does the curve stop bending down?' },
    ],
    controls: [{ id: 'k', label: 'comes back, %', min: 50, max: 125, step: 1, value: 110 }],
    draw(g, at, v) {
      g.view(PIX, true); const k = (at(6) > 0 ? mix(110, v.k, during(at(6), 0.5, 1)) - 30 * swing(at(6)) * (at(6) < 1 ? 1 : 0) : mix(80, 110, at(5))) / 100, N = 9, base = 256, X = (n) => 30 + n * 39, sum = (n) => total(range(0, n).map((i) => 100 * k ** i)), top = Math.max(520, sum(N - 1) * 1.02), K = 205 / top, cols = ['blue', 'green', 'pink'];
      g.line([[24, base], [386, base]], { c: 'soft', w: 1.5 });
      range(0, N - 1).forEach((n) => { const o = n === 0 ? at(0) : n === 1 ? at(1) : during(at(2), (n - 2) * 0.12, (n - 2) * 0.12 + 0.28); let y = base; range(0, n).forEach((j) => { const h = 100 * k ** (n - j) * K; g.rect(X(n), y - h * o, 31, h * o, { c: cols[j % 3], fill: j === n ? 0.9 : 0.5, w: 0, o }); g.line([[X(n), y - h * o], [X(n) + 31, y - h * o]], { c: 'back', w: 1.5, o }); y -= h * o; }); if (n > 0 && k < 1) { const lost = sum(n - 1) * (1 - k) * K; g.rect(X(n), y - lost, 31, lost, { c: 'red', fill: 0.35, w: 1.5, o: at(3) * (1 - at(5)) }); } g.text(String(n + 1), [X(n) + 15.5, base + 14], { size: 12, c: 'soft', o }); });
      g.text('year', [386, 290], { size: 12, c: 'soft', align: 'right', o: at(1) }); g.text(`£${fix(sum(0) * at(0))}k`, [X(0) + 15.5, base - 100 * K - 12], { size: 13, bold: true, o: at(0) * (1 - during(at(3), 0, 0.5)) });
      const cap = base - (100 / (1 - Math.min(k, 0.99))) * K, lim = at(4) * (1 - during(at(5), 0, 0.3)); g.line([[24, base - 500 * K], [386, base - 500 * K]], { c: 'yellow', w: 2, dash: true, o: lim }); g.text('£500k', [30, base - 500 * K + 14], { size: 13, c: 'yellow', align: 'left', bold: true, o: lim }); if (at(6) === 1 && k < 0.99 && cap > 20) { g.line([[24, cap], [386, cap]], { c: 'yellow', w: 2, dash: true }); }
      g.text(`year 9: £${fix(sum(N - 1))}k`, [30, 18], { size: 14, bold: true, align: 'left', o: at(2) }); g.text(`${fix(100 * k)}% comes back`, [386, 18], { size: 14, align: 'right', o: at(1) }); g.text('left this year', [160, 290], { size: 13, c: 'red', o: at(3) * (1 - at(5)) }); g.text(k < 0.995 ? `levels off at £${fix(100 / (1 - k))}k` : 'never levels off', [30, 290], { size: 13, c: 'yellow', align: 'left', o: at(6) });
    },
  },
  5: {
    title: 'What dilution does and doesn’t take away',
    beats: [
      { say: 'Two founders own all 10 million shares of their company. An investor offers £2m.' },
      { say: 'They agree the company is worth £8m before the money. That makes each share worth £0.80.' },
      { say: 'Nobody hands over a share. The company makes 2.5 million new ones, and the investor buys those.', move: 3.4 },
      { say: 'Squeeze the longer row back to full width and you see percentages. The founders fell from 100% to 80%.', move: 3.6 },
      { say: 'But of what? 80% of a company now worth £10m is still £8m. A fair price takes nothing from them.' },
      { say: 'Now the investor wants a pool for staff: 10% of the final company, counted inside the £8m. The price drops to £0.70.', move: 3.6 },
      { say: 'Change the money and the pool. Who pays for the pool, the founders or the investor?' },
    ],
    controls: [{ id: 'm', label: 'money in, £m', min: 0.5, max: 8, step: 0.5, value: 2, format: (x) => x.toFixed(1) }, { id: 'p', label: 'pool, %', min: 0, max: 25, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const pre = 8, m = mix(2, v.m, at(6)) + (at(6) < 1 ? 4 * swing(at(6)) : 0), pool = at(6) > 0 ? mix(0.1, v.p / 100, at(6)) : 0.1 * at(5), inn = at(2), post = pre + m, inv = m / post, found = 1 - inv - pool, price = (pre - pool * post) / 10, shares = 10 / found, W = 344, sq = at(3);
      const wide = [W * 0.7, W * 0.7 / found].map((x, i) => (i ? mix(x, W, sq) : x)), full = inn > 0 ? wide[1] : wide[0], fw = inn > 0 ? full * found : wide[0], pw = full * pool, iw = full * inv, x = 28, y = 78, h = 62, slide = mix(60, 0, inn);
      g.rect(x, y, fw, h, { c: 'blue', fill: 0.65, w: 0, o: at(0) }); range(1, 9).forEach((i) => g.line([[x + (fw * i) / 10, y], [x + (fw * i) / 10, y + h]], { c: 'back', w: 1.5, o: at(0) })); g.rect(x + fw, y, pw, h, { c: 'green', fill: 0.75, w: 0, o: at(5) }); if (inn > 0) g.rect(x + fw + pw + slide, y, iw, h, { c: 'yellow', fill: 0.8, w: 0, o: inn });
      const mid = x + fw / 2, im = x + fw + pw + iw / 2; g.text('founders', [mid, y - 14], { size: 13, c: 'blue', bold: true, o: at(0) }); g.text('investor', [Math.min(im, 372 - 26), y - 14], { size: 13, c: 'yellow', bold: true, o: inn }); if (pw > 24) g.text('pool', [x + fw + pw / 2, y - 14 - (iw + pw < 110 ? 17 : 0)], { size: 13, c: 'green', bold: true, o: at(5) });
      const pct = at(3), sh = 1 - pct; g.text('10m shares', [mid, y + h + 16], { size: 13, o: at(0) * sh }); g.text('2.5m', [im, y + h + 16], { size: 13, o: inn * sh }); g.text(`${fix(100 * found, 1).replace('.0', '')}%`, [mid, y + h + 16], { size: 15, bold: true, o: pct }); g.text(`${fix(100 * inv, 1).replace('.0', '')}%`, [im, y + h + 16], { size: 15, bold: true, o: pct }); if (pw > 24) g.text(`${fix(100 * pool)}%`, [x + fw + pw / 2, y + h + 16], { size: 15, bold: true, o: at(5) });
      g.text(`one share ${gbp(price, 2)}`, [28, 24], { size: 15, bold: true, align: 'left', o: at(1) }); g.text(`${fix(shares, 1)}m shares in all`, [372, 24], { size: 13, c: 'soft', align: 'right', o: inn });
      const V = to(0, 16, 28, 372), o = at(4); [['before', pre, 0, 196], ['after', post, 1, 232]].forEach(([t, w, k, yy]) => { const f = k ? found * post : pre; g.rect(28, yy, V(f) - 28, 24, { c: 'blue', fill: 0.65, w: 0, o }); if (k) { g.rect(V(f), yy, V(f + pool * post) - V(f), 24, { c: 'green', fill: 0.75, w: 0, o }); g.rect(V(f + pool * post), yy, V(post) - V(f + pool * post), 24, { c: 'yellow', fill: 0.8, w: 0, o }); } g.text(`£${fix(f, 1).replace('.0', '')}m`, [36, yy + 12], { size: 13, bold: true, align: 'left', o }); g.text(`${t}: £${fix(w, 1).replace('.0', '')}m`, [V(w) + 8, yy + 12], { size: 12, c: 'soft', align: V(w) > 290 ? 'left' : 'left', o: V(w) > 300 ? 0 : o }); }); g.text('what the founders’ part is worth', [28, 274], { size: 13, c: 'blue', align: 'left', o });
    },
  },
  6: {
    title: 'Who gets paid when a company is sold',
    beats: [
      { say: 'An investor paid £10m for 25%, with a promise: get the £10m back first, or take 25%, whichever is more.' },
      { say: 'Sold for up to £10m, the investor takes everything. The founders of a £10m company go home with nothing.' },
      { say: 'Above that, every extra pound goes to the founders. The investor has the £10m and stays flat.' },
      { say: 'At £40m a quarter is worth £10m too. Past that point, the investor does better by sharing.' },
      { say: 'So between £10m and £40m the two want different things. A higher price does nothing for the investor.' },
      { say: 'Some deals say “participating”: £10m first, and then 25% of the rest as well. The flat part is gone.', move: 3.6 },
      { say: 'Slide the sale price through all three zones. How much can participating cost the founders, and from what price on?' },
    ],
    controls: [{ id: 'e', label: 'sale price, £m', min: 0, max: 80, step: 1, value: 30 }, { id: 'i', label: 'paid in, £m', min: 2, max: 20, step: 1, value: 10 }, { id: 'k', label: 'participating', min: 0, max: 1, step: 1, value: 0, format: (x) => (x ? 'yes' : 'no') }],
    draw(g, at, v) {
      g.view(PIX, true); const I = v.i, a = 0.25, part = at(6) > 0 ? mix(1, v.k, during(at(6), 0, 0.5)) : at(5), X = to(0, 80, 38, 300), Y = to(0, 60, 252, 40), plain = (E) => Math.max(Math.min(E, I), a * E), both = (E) => Math.min(E, I) + a * Math.max(0, E - I), pay = (E) => mix(plain(E), both(E), part), knee = I / a;
      g.line([[38, 252], [300, 252]], { c: 'soft', w: 1.5 }); g.line([[38, 252], [38, 36]], { c: 'soft', w: 1.5 }); [20, 40, 60, 80].forEach((t) => g.text(String(t), [X(t), 267], { size: 12, c: 'soft' })); [20, 40, 60].forEach((t) => g.text(String(t), [31, Y(t)], { size: 12, c: 'soft', align: 'right' })); g.text('sold for, £m', [300, 285], { size: 12, c: 'soft', align: 'right' }); g.text('paid out, £m', [16, 18], { size: 12, c: 'soft', align: 'left' });
      g.rect(X(I), 40, X(Math.min(80, knee)) - X(I), 212, { c: 'pink', fill: 0.13, w: 0, o: at(4) * (1 - part) }); g.text('investor doesn’t care', [X((I + Math.min(80, knee)) / 2), 52], { size: 12, c: 'pink', o: at(4) * (1 - at(5)) });
      const reach = at(3) > 0 ? mix(40, 80, at(3)) : at(2) > 0 ? mix(10, 40, at(2)) : 10 * at(1), seg = (f, col, dash, o = 1) => { const xs = [...new Set([0, Math.min(I, reach), Math.min(knee, reach), reach])].sort((p, q) => p - q); g.line(xs.map((E) => [X(E), Y(f(E))]).filter((p) => p[1] > 30), { c: col, w: 3.5, dash, o }); };
      if (at(5) > 0) seg(plain, 'yellow', true, 0.45); seg((E) => E - pay(E), 'blue'); seg(pay, 'yellow');
      const E = at(6) > 0 ? mix(30, v.e, at(6)) : at(5) > 0 ? 30 : at(4) > 0 ? mix(60, mix(12, 30, during(at(4), 0.5, 1)), during(at(4), 0, 0.5)) : at(3) > 0 ? mix(28, 60, at(3)) : at(2) > 0 ? mix(10, 28, at(2)) : 10 * at(1), P = pay(E), F = E - P, bx = 328, K = 2.55, b = 252;
      g.line([[X(E), 252], [X(E), 66]], { c: 'ink', w: 1.5, dash: true, o: at(1) }); g.dot([X(E), Y(P)], { c: 'yellow', o: at(1) }); g.dot([X(E), Y(F)], { c: 'blue', o: at(1) });
      g.rect(bx, b - P * K, 44, P * K, { c: 'yellow', fill: 0.8, w: 0, o: at(1) }); g.rect(bx, b - (P + F) * K, 44, F * K, { c: 'blue', fill: 0.65, w: 0, o: at(1) }); g.line([[bx - 6, b], [bx + 50, b]], { c: 'soft', w: 1.5 }); if (P * K > 16) g.text(fix(P, 1).replace('.0', ''), [bx + 22, b - (P * K) / 2], { size: 13, bold: true, c: 'back', o: at(1) }); if (F * K > 16) g.text(fix(F, 1).replace('.0', ''), [bx + 22, b - (P + F / 2) * K], { size: 13, bold: true, o: at(1) }); g.text(`£${fix(E)}m`, [bx + 22, b + 15], { size: 13, bold: true, o: at(1) });
      g.text('investor', [140, 18], { size: 14, c: 'yellow', bold: true, o: at(0) }); g.text('founders', [212, 18], { size: 14, c: 'blue', bold: true, o: at(0) }); g.text('paid 10 for 25%', [170, 140], { size: 15, o: at(0) * (1 - at(1)) });
    },
  },
  7: {
    title: 'The line a mobile money agent lives on',
    beats: [
      { say: 'An agent has £500 of notes in a drawer and £500 of e-money on a phone. One dot shows both.' },
      { say: 'A customer hands over £200 in notes to put on their phone. The drawer fills and the e-money drops.' },
      { say: 'The next one takes out £400 in notes. Now it runs the other way.' },
      { say: 'Every deal slides the dot along one line, because the total is always £1,000. The agent only swaps one kind for the other.' },
      { say: 'On payday everyone wants notes. The dot runs to the edge, and the next customer is turned away.', move: 3.6 },
      { say: 'The £1,000 is still all there, only in the wrong form. A trip to the bank slides the dot back to the middle.', move: 3.4 },
      { say: 'Set the start and the flow. Where should the agent start the day if most customers want notes?' },
    ],
    controls: [{ id: 'c', label: 'notes at opening, £', min: 0, max: 1000, step: 50, value: 500 }, { id: 'f', label: 'net notes in, £ an hour', min: -200, max: 200, step: 10, value: -70, format: (x) => String(x).replace('-', '−') }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 1000, 58, 262), Y = to(0, 1000, 248, 44), P = (c) => [X(c), Y(1000 - c)], c = mix(through([500, 700, 300, 0, 500], [at(1), at(2), at(4), at(5)]), v.c, at(6)), stuck = at(4) * (1 - at(5));
      g.line([[58, 248], [276, 248]], { c: 'soft', w: 1.5 }); g.line([[58, 248], [58, 32]], { c: 'soft', w: 1.5 }); [500, 1000].forEach((t) => { g.text(String(t), [X(t), 263], { size: 12, c: 'soft' }); g.text(String(t), [51, Y(t)], { size: 12, c: 'soft', align: 'right' }); }); g.text('notes, £', [276, 282], { size: 13, c: 'green', align: 'right' }); g.text('e-money, £', [14, 18], { size: 13, c: 'blue', align: 'left' });
      g.line([P(0), P(1000)], { c: 'yellow', w: 3, o: at(3), upto: 1 }); g.text('total £1,000', [X(640), Y(520)], { size: 13, c: 'yellow', align: 'left', o: at(3) });
      g.arrow(P(500), P(mix(500, 700, at(1))), { c: 'soft', w: 2, o: at(1) * (1 - during(at(2), 0, 0.4)) }); g.arrow(P(700), P(mix(700, 300, at(2))), { c: 'soft', w: 2, o: at(2) * (1 - at(3)) });
      const p = P(c); g.line([p, [p[0], 248]], { c: 'blue', w: 2, dash: true, o: at(0) }); g.line([p, [58, p[1]]], { c: 'green', w: 2, dash: true, o: at(0) }); g.dot(p, { c: stuck > 0.9 ? 'red' : 'ink', r: 8, o: at(0) });
      const K = 0.155, b = 248; [[312, c, 'green', 'notes'], [356, 1000 - c, 'blue', 'phone']].forEach(([x, q, col, t]) => { g.rect(x - 16, b - q * K, 32, q * K, { c: col, fill: 0.7, w: 0, o: at(0) }); g.rect(x - 16, b - 1000 * K, 32, 1000 * K, { c: col, fill: 0, w: 1.5, o: at(0) * 0.6 }); g.text(t, [x, 263], { size: 12, c: col, o: at(0) }); g.text(fix(q), [x, b - 1000 * K - 12], { size: 13, bold: true, o: at(0) }); });
      g.text('no notes left', [X(80), 34], { size: 14, c: 'red', bold: true, align: 'left', o: during(at(4), 0.7, 1) * (1 - at(5)) });
      const e = at(6), hours = v.f < 0 ? v.c / -v.f : v.f > 0 ? (1000 - v.c) / v.f : 99, end = P(clamp(v.c + v.f * Math.min(hours, 10), 0, 1000)); g.arrow([p[0] + 9, p[1] - 9], [end[0] + 9, end[1] - 9], { c: 'red', w: 2.5, o: e, upto: e }); range(1, Math.min(10, Math.floor(hours))).forEach((h) => g.dot(P(v.c + v.f * h), { c: 'red', r: 3, o: e }));
      g.text(hours > 10 ? 'lasts a 10-hour day' : `${v.f < 0 ? 'notes' : 'e-money'} gone in ${fix(hours, 1)} hours`, [384, 18], { size: 14, c: hours > 10 ? 'green' : 'red', bold: true, align: 'right', o: e });
    },
  },
  8: {
    title: 'The fee you don’t see',
    beats: [
      { say: 'Send £100 abroad. Provider A says “no fee”. Provider B charges £4.' },
      { say: 'But neither uses the market’s own rate. A’s is 3% worse and B’s is 0.5% worse. That part is a cost too.' },
      { say: 'Now send £500 instead. A’s hidden 3% has grown to £15. B’s flat £4 hasn’t grown at all.', move: 3.6 },
      { say: 'Draw the cost for every amount. A climbs steeply from nothing. B starts at £4 and barely climbs.', move: 3.4 },
      { say: 'They cross at £159. Below it A is cheaper, and above it B is.' },
      { say: 'As a percentage, B’s fee is spread ever thinner, while A costs 3% however much you send.', move: 3.6 },
      { say: 'Change the terms. How small must A’s margin be to win even at £500?' },
    ],
    controls: [{ id: 'm', label: 'A: worse rate, %', min: 0.6, max: 5, step: 0.1, value: 3, format: (x) => x.toFixed(1) }, { id: 'f', label: 'B: fee, £', min: 0, max: 10, step: 0.5, value: 4, format: (x) => x.toFixed(1) }, { id: 's', label: 'amount, £', min: 20, max: 600, step: 10, value: 500 }],
    draw(g, at, v) {
      g.view(PIX, true); const m = Math.max(0.006, v.m / 100 - (at(6) < 1 ? 0.018 * swing(at(6)) : 0)), low = 62 * (1 - at(3)), amt = at(6) > 0 ? mix(500, v.s, at(6)) : mix(100, 500, at(2)), A = (x) => m * x, B = (x) => v.f + 0.005 * Math.max(0, x - v.f), rate = at(1), K = 11.5, x0 = 44;
      [['A', 0, A(amt), 30 + low], ['B', v.f, B(amt) - v.f, 62 + low]].forEach(([t, fee, hid, y]) => { g.text(t, [24, y], { size: 16, bold: true, c: t === 'A' ? 'pink' : 'blue', o: at(0) }); g.rect(x0, y - 10, fee * K, 20, { c: 'yellow', fill: 0.85, w: 0, o: during(at(0), 0.3, 1) }); g.rect(x0 + fee * K, y - 10, hid * K * rate, 20, { c: 'red', fill: 0.8, w: 0, o: rate }); g.text(rate > 0.4 ? gbp(fee + hid * rate, 2) : fee ? gbp(fee, 2) : 'no fee', [x0 + (fee + hid * rate) * K + 8, y], { size: 14, bold: true, align: 'left', o: at(0) }); });
      g.text(`sending £${fix(amt)}`, [386, 92 + low], { size: 14, align: 'right', o: at(0) }); g.text('fee', [x0, 92 + low], { size: 12, c: 'yellow', align: 'left', o: at(0) }); g.text('worse rate', [x0 + 34, 92 + low], { size: 12, c: 'red', align: 'left', o: rate });
      const o = at(3), pc = at(5), X = to(0, 600, 44, 374), base = 256, yl = to(0, 20, base, 116), yp = to(0, 6, base, 116), Yc = (f) => (x) => mix(yl(f(x)), yp((100 * f(x)) / x), pc); g.line([[44, base], [380, base]], { c: 'soft', w: 1.5, o }); g.line([[44, base], [44, 110]], { c: 'soft', w: 1.5, o }); [200, 400, 600].forEach((t) => g.text(`£${t}`, [X(t), base + 14], { size: 12, c: 'soft', o })); [5, 10, 15].forEach((t) => g.text(`£${t}`, [38, yl(t)], { size: 12, c: 'soft', align: 'right', o: o * (1 - during(pc, 0, 0.4)) })); [2, 4].forEach((t) => g.text(`${t}%`, [38, yp(t)], { size: 12, c: 'soft', align: 'right', o: during(pc, 0.6, 1) }));
      const run = (f, c) => { const y = Yc(f), pts = range(1, 150).map((i) => 4 * i).map((x) => [X(x), y(x)]).filter((p) => p[1] > 112); g.line(pts, { c, w: 3.5, o, upto: o }); }; run(A, 'pink'); run(B, 'blue');
      const cross = (v.f * 0.995) / (m - 0.005), seen = cross > 0 && cross < 600; if (seen) { const q = [X(cross), Yc(A)(cross)]; if (q[1] > 112) { g.line([[q[0], base], q], { c: 'ink', w: 1.5, dash: true, o: at(4) }); g.dot(q, { c: 'ink', r: 6, o: at(4) }); } } g.text(seen ? `equal at £${fix(cross)}` : 'no crossing up to £600', [374, base + 28], { size: 13, bold: true, align: 'right', o: at(4) });
      [[A, 'pink'], [B, 'blue']].forEach(([f, c]) => { const y = Yc(f)(amt); if (y > 112) g.dot([X(amt), y], { c, r: 5, o }); });
    },
  },
  9: {
    title: 'Holding Bitcoin for an hour is a bet',
    beats: [
      { say: 'A firm earns 1% on a transfer. It pays out now and holds Bitcoin until it can sell. The green line is where a fall eats the 1%.' },
      { say: 'Here is one day the price might have, hour by hour. It wanders both ways.' },
      { say: 'And here are 39 more. Nobody knows which one is coming, but together they fan out.', move: 3.6 },
      { say: 'The fan widens like a square root. Wait four times as long, and the typical move only doubles.' },
      { say: 'The margin stays at 1% while the fan opens. After 2.4 hours a typical fall already eats all of it.' },
      { say: 'Hold a dollar stablecoin instead, and in normal times the same wait hardly matters.', move: 3.6 },
      { say: 'Set the yearly volatility and the margin. If the margin halves, how much faster must the firm sell?' },
    ],
    controls: [{ id: 's', label: 'volatility, % a year', min: 5, max: 120, step: 5, value: 60 }, { id: 'm', label: 'margin, %', min: 0.25, max: 3, step: 0.25, value: 1, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      g.view(PIX, true); const vol = at(6) > 0 ? mix(3, v.s, at(6)) : mix(60, 3, at(5)), m = mix(1, v.m, at(6)), hour = vol / Math.sqrt(8760), X = to(0, 24, 46, 384), Y = to(-7, 7, 256, 36), sd = (t) => hour * Math.sqrt(t);
      g.line([[46, Y(0)], [384, Y(0)]], { c: 'soft', w: 1.5 }); g.line([[46, 36], [46, 256]], { c: 'soft', w: 1.5 }); [-5, 5].forEach((t) => g.text(`${t > 0 ? '+' : '−'}5%`, [40, Y(t)], { size: 12, c: 'soft', align: 'right' })); g.text('0', [40, Y(0)], { size: 12, c: 'soft', align: 'right' }); [6, 12, 18, 24].forEach((t) => g.text(String(t), [X(t), 270], { size: 12, c: 'soft' })); g.text('hours held', [384, 288], { size: 12, c: 'soft', align: 'right' });
      WALKS.forEach((w, k) => { const o = k === 0 ? 1 : during(at(2), (k / 39) * 0.5, (k / 39) * 0.5 + 0.5); const out = w.findIndex((s) => Math.abs(s * hour) / 2 > 6.9), pts = w.slice(0, out < 0 ? 97 : out).map((s, i) => [X(i / 4), Y((s * hour) / 2)]); g.line(pts, { c: 'blue', w: k ? 1 : 2.5, o: k ? 0.5 * o * (1 - 0.35 * at(3)) : mix(1, 0.5, at(2)), upto: k ? o : at(1) }); });
      const c = at(3); [1, -1].forEach((s) => g.plot((q) => Y(clamp(s * sd(((q - 46) / 338) * 24), -7, 7)), 46, 384, { c: 'yellow', w: 3, upto: c, o: c })); [6, 24].forEach((t) => { const y = Y(clamp(sd(t), 0, 6.9)); g.line([[X(t), Y(0)], [X(t), y]], { c: 'yellow', w: 2, dash: true, o: c * (1 - at(4)) }); g.text(`${fix(sd(t), 1)}%`, [X(t) - 6, y - 12], { size: 13, c: 'yellow', bold: true, align: t === 24 ? 'right' : 'center', o: c * (1 - at(4)) }); });
      g.line([[46, Y(-m)], [384, Y(-m)]], { c: 'green', w: 2.5, upto: at(0) }); g.text(`margin ${fix(m, 2)}%`, [384, 18], { size: 14, c: 'green', bold: true, align: 'right', o: at(0) }); g.text('typical move', [54, 18], { size: 14, c: 'yellow', bold: true, align: 'left', o: c });
      const t = (m / hour) ** 2; if (t < 24) { g.line([[X(t), Y(-m)], [X(t), 256]], { c: 'red', w: 2, dash: true, o: at(4) }); g.dot([X(t), Y(-m)], { c: 'red', r: 6, o: at(4) }); } g.text(t < 24 ? `margin gone after ${fix(t, 1)} hours` : 'margin outlasts the day', [46, 288], { size: 14, c: t < 24 ? 'red' : 'green', bold: true, align: 'left', o: at(4) });
    },
  },
  10: {
    title: 'Equal totals can still hide mistakes',
    beats: [
      { say: 'Five deposits in the firm’s own books, and five on the bank’s statement. Both add up to £1,000. All is well?' },
      { say: 'Don’t trust the totals. Join each deposit to its partner on the other side.' },
      { say: 'Put the bank’s list in the same order, so that partners face each other.', move: 3.6 },
      { say: 'B is £30 too low at the bank and D is £30 too high. Two mistakes, and they cancel in the total.' },
      { say: 'A sixth deposit came in at 23:50. The bank will show it tomorrow. That’s no mistake, only timing.' },
      { say: 'So sort every gap. The timing ones close by themselves. Each break needs someone to find out why.' },
      { say: 'Change the two mistakes. Make the breaks add to 0, and count how many are left.' },
    ],
    controls: [{ id: 'b', label: 'error in B, £', min: -60, max: 60, step: 10, value: -30, format: (x) => String(x).replace('-', '−') }, { id: 'd', label: 'error in D, £', min: -60, max: 60, step: 10, value: 30, format: (x) => String(x).replace('-', '−') }],
    draw(g, at, v) {
      g.view(PIX, true); const err = [0, v.b, 0, v.d + Math.round(3 * swing(at(6))) * 10 * (at(6) < 1 ? 1 : 0), 0], home = (i) => 52 + i * 31, W = 92, H = 25, L = 62, R = 236, late = at(4), mark = at(3), show = (i) => during(at(0), i * 0.1, 0.5 + i * 0.1);
      const card = (x, y, name, q, c, o) => { g.rect(x, y, W, H, { c, fill: 0.2, w: 1.5, o }); g.text(name, [x + 14, y + H / 2], { size: 14, bold: true, c, o }); g.text(`£${q}`, [x + W - 10, y + H / 2], { size: 14, align: 'right', o }); };
      g.text('own books', [L + W / 2, 22], { size: 14, bold: true, o: at(0) }); g.text('bank', [R + W / 2, 22], { size: 14, bold: true, o: at(0) }); const y2 = LEDGER.map((_, i) => mix(home(BANKED.indexOf(i)), home(i), at(2)));
      LEDGER.forEach(([n, q], i) => { const bad = err[i] !== 0, y = home(i); g.line([[L + W + 3, y + H / 2], [R - 3, y2[i] + H / 2]], { c: 'soft', w: 2, o: at(1) * (bad ? 1 - mark : 1), upto: during(at(1), i * 0.12, 0.5 + i * 0.12) }); if (bad) g.line([[L + W + 3, y + H / 2], [R - 3, y2[i] + H / 2]], { c: 'red', w: 3.5, o: mark }); card(L, y, n, q, 'blue', show(i)); card(R, y2[i], n, q + err[i], 'blue', show(i) * (bad ? 1 - mark : 1)); if (bad) { card(R, y2[i], n, q + err[i], 'red', mark); g.text(`${err[i] > 0 ? '+' : '−'}${Math.abs(err[i])}`, [R + W + 12, y2[i] + H / 2], { size: 15, c: 'red', bold: true, align: 'left', o: mark }); } });
      card(L, home(5), 'F', 60, 'yellow', late); g.rect(R, home(5), W, H, { c: 'yellow', fill: 0, w: 1.5, o: late * 0.6 }); g.text('tomorrow', [R + W / 2, home(5) + H / 2], { size: 13, c: 'yellow', o: late });
      const bank = 1000 + total(err), y = 252; g.line([[L, 242], [L + W, 242]], { c: 'soft', w: 1.5, o: at(0) }); g.line([[R, 242], [R + W, 242]], { c: 'soft', w: 1.5, o: at(0) }); g.text(`£${fix(1000 + 60 * (late > 0.5 ? 1 : 0))}`, [L + W - 10, y + 4], { size: 15, bold: true, align: 'right', o: at(0) }); g.text(`£${fix(bank)}`, [R + W - 10, y + 4], { size: 15, bold: true, align: 'right', o: at(0) });
      const n = err.filter(Boolean).length, s = total(err); g.text('timing £60', [L, 284], { size: 14, c: 'yellow', bold: true, align: 'left', o: at(5) }); g.text(`${n} break${n === 1 ? '' : 's'}, adding to ${s < 0 ? '−' : ''}£${Math.abs(s)}`, [R + W + 44, 284], { size: 14, c: 'red', bold: true, align: 'right', o: at(5) });
    },
  },
  11: {
    title: 'Tax is an area, not a rate',
    beats: [
      { say: 'Income goes across, and up goes the tax rate on each pound. These are the income tax bands of 2026/27, outside Scotland.' },
      { say: 'On £60,000, every pound pays the rate of the band it falls in. The tax is the shaded area: £11,432.', move: 3.6 },
      { say: 'A rise to £70,000 adds only this slice, at 40%. Everything already earned is taxed as before.' },
      { say: 'Level the area out and you get the average rate. It’s 22%, though the last pound paid 40%.', move: 3.6 },
      { say: 'Above £100,000 the tax-free allowance is taken away too, £1 for every £2. Each pound there costs 60p.', move: 3.4 },
      { say: 'Once the allowance is gone, the rate falls back to 45%. Even in the hump, a rise still leaves you with more.' },
      { say: 'Slide the income. The blue level creeps up slowly. Where does it climb fastest?' },
    ],
    controls: [{ id: 'y', label: 'income, £k', min: 5, max: 155, step: 1, value: 140 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 160000, 44, 384), Y = to(0, 0.7, 244, 54), inc = at(6) > 0 ? mix(140000, v.y * 1000, at(6)) - 60000 * swing(at(6)) * (at(6) < 1 ? 1 : 0) : through([60000 * at(1), 70000, 120000, 140000], [at(2), at(4), at(5)]), tax = taxOn(inc), avg = inc ? tax / inc : 0;
      BANDS.forEach(([a, b, r], i) => { const o = during(at(0), i * 0.12, 0.45 + i * 0.12); if (i === 3) return void [[1 - at(4), 0.4], [at(4), 0.6]].forEach(([q, h]) => g.rect(X(a), Y(h), X(b) - X(a), Y(0) - Y(h), { c: q === at(4) && h === 0.6 ? 'red' : 'soft', fill: 0.1, w: 1.5, o: o * q })); g.rect(X(a), Y(r), X(b) - X(a), Y(0) - Y(r), { c: 'soft', fill: 0.1, w: 1.5, o }); });
      BANDS.forEach(([a, b, r], i) => { const w = clamp(inc - a, 0, b - a), h = i === 3 ? mix(0.4, 0.6, at(4)) : r; if (w > 0 && r) { const flat = at(3) * (1 - at(4)); g.rect(X(a), Y(h), X(a + w) - X(a), Y(0) - Y(h), { c: 'yellow', fill: 0.7 - 0.4 * flat, w: 0 }); } });
      const extra = at(2) * (1 - at(3)); g.rect(X(60000), Y(0.4), X(Math.max(60000, Math.min(inc, 70000))) - X(60000), Y(0) - Y(0.4), { c: 'red', fill: 0.85, w: 0, o: extra }); g.text('+£4,000', [X(70000) - 6, Y(0.4) - 12], { size: 13, c: 'red', align: 'right', bold: true, o: extra });
      const lvl = at(3); if (inc > 0) g.rect(X(0), Y(avg), (X(inc) - X(0)) * lvl, Y(0) - Y(avg), { c: 'blue', fill: 0.4, w: 2, o: lvl }); g.line([[44, 244], [384, 244]], { c: 'soft', w: 1.5 }); [0.2, 0.4, 0.6].forEach((r) => g.text(`${r * 100}%`, [38, Y(r)], { size: 12, c: 'soft', align: 'right' })); [50, 100, 150].forEach((k) => g.text(`£${k}k`, [X(k * 1000), 259], { size: 12, c: 'soft' }));
      g.line([[X(inc), 250], [X(inc), 60]], { c: 'ink', w: 2, dash: true, o: at(1) }); g.text(`income £${fix(inc)}`, [44, 20], { size: 14, bold: true, align: 'left', o: at(1) }); g.text(`tax £${fix(tax)}`, [384, 20], { size: 14, bold: true, c: 'yellow', align: 'right', o: at(1) }); g.text(`average ${fix(100 * avg, 1)}%`, [44, 284], { size: 14, bold: true, c: 'blue', align: 'left', o: lvl }); g.text(`kept £${fix(inc - tax)}`, [384, 284], { size: 14, c: 'green', bold: true, align: 'right', o: at(5) });
    },
  },
};

// The second pass adds lessons chapter by chapter, in ./finance/.
import l01 from './finance/l01.js';
import l02 from './finance/l02.js';
import l03 from './finance/l03.js';
import l04 from './finance/l04.js';
import l05 from './finance/l05.js';
import l11 from './finance/l11.js';
export default { ...first, ...l01, ...l02, ...l03, ...l04, ...l05, ...l11 };
