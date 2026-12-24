import { PIX, during, fix, gbp, mix, range, to } from './kit.js';

export default {
  '2.1': {
    title: 'Why profit and cash part ways',
    beats: [
      { say: 'A firm starts a quarter with £34k of cash and £21k of other assets. They are funded by £22k of debts and £33k of equity.' },
      { say: 'It earns £8k of profit. Profit belongs to the owners, so equity grows by £8k. The left side has to grow by £8k too.' },
      { say: 'But the customers have not paid yet: receivables rise by £19k. Other assets take all the new room, and more.', move: 3.6 },
      { say: 'It also buys servers. Other assets grow by another £5k, and the cash is squeezed again.' },
      { say: 'Suppliers wait for £3k while £2k of loan is repaid. The right side gains only £1k from debts.' },
      { say: 'Cash is whatever is left over: $\\Delta\\text{cash} = \\Delta\\text{debts} + \\Delta\\text{equity} - \\Delta\\text{other assets}$. Here that is $1 + 8 - 24 = -15$.' },
      { say: 'Set the profit and the rise in receivables. How much profit would it take just to keep the cash where it started?' },
    ],
    controls: [{ id: 'p', label: 'profit, £k', min: 0, max: 30, step: 1, value: 8 }, { id: 'a', label: 'receivables rise, £k', min: 0, max: 30, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const p = mix(8, v.p, at(6)) * at(1), a = mix(19, v.a, at(6)) * at(2), E = 33 * at(0) + p, other = 21 * at(0) + a + 5 * at(3), L = 22 * at(0) + at(4), cash = L + E - other, K = 2.35, base = 262;
      const block = (x, y, h, c, name) => { const t = Math.max(0, h) * K; g.rect(x, base - y * K - t, 96, t, { c, fill: 0.6, w: 0 }); if (t > 16) g.text(`${name} ${fix(h)}`, [x + 48, base - y * K - t / 2], { size: 13, bold: true }); };
      block(70, 0, other, 'blue', 'other'); block(70, other, cash, 'green', 'cash'); block(234, 0, L, 'red', 'debts'); block(234, L, E, 'yellow', 'equity');
      g.line([[40, base], [360, base]], { c: 'soft', w: 1.5 }); g.text('what it has', [118, 278], { size: 13, c: 'soft' }); g.text('who has a claim on it', [282, 278], { size: 13, c: 'soft' });
      const top = base - (L + E) * K; g.line([[56, top], [344, top]], { c: 'ink', w: 2, dash: true, o: at(1) });
      g.text(cash < 0 ? `overdrawn by £${fix(-cash)}k` : `cash £${fix(cash)}k`, [20, 16], { size: 15, c: cash < 0 ? 'red' : 'green', bold: true, align: 'left' });
      g.text(`profit £${fix(p, 0)}k`, [380, 16], { size: 15, c: 'yellow', bold: true, align: 'right', o: at(1) });
      g.text(`change in cash ${gbp(cash - 34 * at(0))}k`, [200, 38], { size: 14, bold: true, o: at(5) });
    },
  },
  '2.2': {
    title: 'The cash goes once and the cost is spread',
    beats: [
      { say: 'A server costs £3,600. All of the cash leaves on the day it is bought.' },
      { say: 'It will earn revenue for 36 months. So profit is charged one slice of the cost in each of them: £100 a month.', move: 3.6 },
      { say: 'What has not been charged yet is the book value. It steps down from £3,600 to nothing.', move: 3.4 },
      { say: 'Profit sees £100 a month and cash saw £3,600 once. Over the whole life the two agree.' },
      { say: 'When the server wears out it is replaced, and the cash goes again. Over the years the spending is as real as the monthly charge.', move: 3.8 },
      { say: 'EBITDA is profit before that charge. It flatters any firm that must keep buying the things it leaves out.' },
      { say: 'Change how long a server lasts. What happens to the monthly charge, and to how often the cash goes out?' },
    ],
    controls: [{ id: 'l', label: 'life, months', min: 12, max: 60, step: 12, value: 24 }],
    draw(g, at, v) {
      g.view(PIX, true); const L = mix(36, v.l, at(6)), span = mix(36, 108, at(4)), X = (m) => 30 + (m * 350) / span, w = 350 / span, m100 = 3600 / L, far = at(4);
      const cashY = 74, chargeY = 152, bookY = 250, shown = (m) => (m < 36 ? 1 : far);
      g.line([[24, cashY], [386, cashY]], { c: 'soft', w: 1.5 }); g.line([[24, chargeY], [386, chargeY]], { c: 'soft', w: 1.5, o: at(1) }); g.line([[24, bookY], [386, bookY]], { c: 'soft', w: 1.5, o: at(2) });
      g.text('cash paid', [24, 12], { size: 13, c: 'red', bold: true, align: 'left' }); g.text('charged to profit each month', [24, 100], { size: 13, c: 'yellow', bold: true, align: 'left', o: at(1) }); g.text('book value', [24, 176], { size: 13, c: 'blue', bold: true, align: 'left', o: at(2) });
      range(0, 107).forEach((m) => {
        if (X(m) > 384) return; const age = m - L * Math.floor(m / L + 1e-9), o = shown(m);
        if (m === 0 || Math.floor(m / L + 1e-9) !== Math.floor((m - 1) / L + 1e-9)) { g.rect(X(m), cashY - 48 * (m ? 1 : at(0)), Math.max(4, w * 0.9), 48 * (m ? 1 : at(0)), { c: 'red', fill: 0.9, w: 0, o: m ? far : 1 }); }
        const seen = m < 36 ? during(at(1), m * 0.02, m * 0.02 + 0.25) : far; g.rect(X(m) + 0.3, chargeY - m100 * 0.13, Math.max(0.6, w - 0.6), m100 * 0.13, { c: 'yellow', fill: 0.85, w: 0, o: seen });
        const left = 3600 - m100 * (age + 1), was = 3600 - m100 * age, t = m < 36 ? during(at(2), m * 0.02, m * 0.02 + 0.2) : far; g.rect(X(m), bookY - was * 0.0155, w, (was - left) * 0.0155 + left * 0.0155, { c: 'blue', fill: 0.5, w: 0, o: t * o });
      });
      const step = span > 60 ? 36 : 12; range(0, Math.floor(span / step)).forEach((i) => g.text(String(i * step), [X(i * step), bookY + 12], { size: 12, c: 'soft' })); g.text('month', [386, bookY + 26], { size: 12, c: 'soft', align: 'right' });
      g.text(`£${fix(3600)}`, [X(0) + 44, cashY - 22], { size: 13, c: 'red', bold: true, o: at(0) * (1 - far) }); g.text(`£${fix(m100)} a month`, [386, 100], { size: 13, c: 'yellow', bold: true, align: 'right', o: at(1) });
      g.text(`${fix(L)} × £${fix(m100)} = £3,600`, [200, 288], { size: 14, bold: true, o: at(3) * (1 - at(5)) }); g.text(`EBITDA ignores £${fix(12 * m100)} a year of wear`, [200, 288], { size: 14, bold: true, c: 'pink', o: at(5) });
    },
  },
  '2.3': {
    title: 'Every line of profit is what is left',
    beats: [
      { say: 'A bakery sells £100k of bread in a year. Flour and bakers cost £40k. What is left after that direct cost is gross profit: £60k.' },
      { say: 'Rent, the office and advertising are running costs. They take £30k, and £30k is left.' },
      { say: 'The ovens wear out. This year’s share of their price is £10k, called depreciation. What is left, £20k, is operating profit.' },
      { say: 'The bank takes £4k of interest on its loan. That leaves £16k before tax.' },
      { say: 'Tax takes a quarter, £4k. The £12k at the bottom is net income. It belongs to the owners.' },
      { say: 'Two short names say what has not come off yet. Operating profit is EBIT: earnings before interest and tax. The line above it is EBITDA.' },
      { say: 'DA is depreciation and amortisation. Amortisation is the same yearly charge, for things you cannot touch, such as software.' },
      { say: 'To climb back up, undo each step. £12k is 75% of £16k. Add the interest to get EBIT, and the depreciation to get EBITDA.' },
      { say: 'Change the direct cost and the depreciation. Which lines move, and which stay where they are?' },
    ],
    controls: [{ id: 'c', label: 'direct cost, £k', min: 10, max: 50, step: 5, value: 20 }, { id: 'd', label: 'depreciation, £k', min: 0, max: 15, step: 5, value: 15 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(8), C = mix(40, v.c, last), D = mix(10, v.d, last), x0 = 134, K = 2.4, Y = (i) => 24 + i * 43;
      const gross = 100 - C, ebitda = gross - 30, ebit = ebitda - D, pre = ebit - 4, net = pre * 0.75, big = at(5) > 0.5;
      const rows = [['sales', 100, 100, '', at(0)], ['gross profit', gross, 100, 'direct cost', during(at(0), 0.4, 1)], [big ? 'EBITDA' : 'left', ebitda, gross, 'running costs', at(1)], [big ? 'EBIT' : 'operating', ebit, ebitda, 'depreciation', at(2)], ['before tax', pre, ebit, 'interest', at(3)], ['net income', net, pre, 'tax', at(4)]];
      rows.forEach(([name, now, was, why, o], i) => {
        const y = Y(i), off = was - now, w = off * K, hot = (i === 2 || i === 3) && at(5) > 0; g.text(name, [14, y + 13], { size: 13, bold: i === 1 || i > 2 || hot, align: 'left', c: hot ? 'pink' : 'ink', o: hot ? o * Math.max(0.3, Math.abs(2 * at(5) - 1)) : o }); g.text(fix(now, now % 1 && last > 0.99 ? 1 : 0), [127, y + 13], { size: 13, bold: true, align: 'right', o });
        g.rect(x0, y, now * K, 26, { c: i === 5 ? 'yellow' : 'blue', fill: 0.7, w: 0, o }); if (!why) return; const t = during(o, 0, 0.7); g.rect(x0 + now * K, y, w * t, 26, { c: 'red', fill: 0.35, w: 1, o });
        if (x0 + was * K > 270 && w > 30) g.text(w > 92 ? `−${fix(off)} ${why}` : `−${fix(off)}`, [x0 + now * K + w / 2, y + 13], { size: 12, bold: true, o: t }); else g.text(`${off > 0 ? '−' : ''}${fix(off, off % 1 && last > 0.99 ? 1 : 0)} ${why}`, [x0 + was * K + 8, y + 13], { size: 12, bold: true, c: 'red', align: 'left', o: t });
      });
      g.rect(x0 - 3, Y(2) - 3, ebitda * K + 6, 32, { c: 'pink', fill: 0, w: 2, o: at(6) * (1 - at(7)) }); g.text('D and A', [360, Y(3) + 13], { size: 13, bold: true, c: 'pink', o: at(6) * (1 - at(7)) });
      const up = at(7) * (1 - last); [[5, '÷ 0.75'], [4, '+ 4'], [3, '+ 10']].forEach(([i, s], k) => { const t = during(at(7), k * 0.3, k * 0.3 + 0.4); g.arrow([340, Y(i) + 20], [340, Y(i - 1) + 14], { c: 'green', w: 2.5, upto: t, o: up }); g.text(s, [348, Y(i) - 4], { size: 13, bold: true, c: 'green', align: 'left', o: up * t }); });
      g.text('£ thousand', [386, 290], { size: 12, c: 'soft', align: 'right', o: at(0) });
    },
  },
  '2.4': {
    title: 'How many days a shop’s own money is out',
    beats: [
      { say: 'A shop buys stock today. It sits on the shelf for 40 days before it is sold.' },
      { say: 'The customer pays 30 days after that. So the money comes in on day 70.' },
      { say: 'The supplier is paid on day 25. Until then, the supplier’s money is paying for the stock.' },
      { say: 'From day 25 to day 70 the shop’s own money is out. This is the cash conversion cycle: 40 + 30 − 25 = 45 days.' },
      { say: 'A balance sheet hides these days. Divide by a day’s flow to see them: £80k of stock, at a cost of £2k a day, is 40 days.' },
      { say: 'Customers owe the sale price, so divide what they owe by a day’s sales. Supplier bills are divided by a day’s cost, like stock.' },
      { say: 'Some shops are paid before they pay their supplier. Then the number is negative, and the supplier’s money runs the shop.', move: 3.4 },
      { say: 'Set the three waits. Which ones must shrink, and which must grow, to free cash?' },
    ],
    controls: [{ id: 's', label: 'stock, days', min: 0, max: 60, step: 5, value: 50 }, { id: 'c', label: 'customers, days', min: 0, max: 40, step: 5, value: 20 }, { id: 'p', label: 'suppliers, days', min: 0, max: 60, step: 5, value: 45 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(7), go = (a, b, c) => mix(mix(a, b, at(6)), c, last), S = go(40, 10, v.s), C = go(30, 5, v.c), P = go(25, 45, v.p), inn = S + C, gap = inn - P, X = to(0, 100, 24, 380), H = 24, sums = at(4) * (1 - at(6));
      g.line([[X(0), 182], [X(100), 182]], { c: 'soft', w: 1.5 }); [0, 20, 40, 60, 80, 100].forEach((d) => { g.line([[X(d), 179], [X(d), 185]], { c: 'soft', w: 1 }); g.text(d ? String(d) : 'day 0', [X(d) + (d ? 0 : 6), 195], { size: 12, c: 'soft' }); });
      const bar = (a, b, y, c, name, o, t = o) => { const w = (X(b) - X(a)) * t; if (w > 0.2) g.rect(X(a), y, w, H, { c, fill: 0.7, w: 0, o }); if (X(b) - X(a) > name.length * 6.6 + 8) g.text(name, [(X(a) + X(b)) / 2, y + H / 2], { size: 13, bold: true, o: during(o, 0.4, 1) }); else if (X(b) > 276) g.text(name, [X(a) - 6, y + H / 2], { size: 13, bold: true, align: 'right', o: during(o, 0.4, 1) }); else g.text(name, [X(b) + 6, y + H / 2], { size: 13, bold: true, align: 'left', o: during(o, 0.4, 1) }); };
      bar(0, S, 24, 'blue', `on the shelf ${fix(S)}`, at(0)); bar(S, inn, 54, 'yellow', `customer waits ${fix(C)}`, at(1)); bar(0, P, 94, 'green', `supplier waits ${fix(P)}`, at(2));
      g.line([[X(inn), (gap < 0 ? 94 : 54) + H], [X(inn), 182]], { c: 'yellow', w: 1.5, dash: true, o: at(1) }); g.line([[X(P), 94 + H], [X(P), 182]], { c: 'green', w: 1.5, dash: true, o: at(2) });
      g.rect(X(Math.min(P, inn)), 134, Math.abs(X(inn) - X(P)) * at(3), H, { c: gap < 0 ? 'green' : 'red', fill: 0.7, w: 0, o: at(3) }); g.text(`${fix(S)} + ${fix(C)} − ${fix(P)} = ${fix(gap)} days`, [200, 218], { size: 16, bold: true, c: gap < 0 ? 'green' : 'red', o: at(3) });
      [['stock', '£80k ÷ £2k of cost a day = 40 days', 'blue', at(4)], ['owed by customers', '£90k ÷ £3k of sales a day = 30 days', 'yellow', at(5)], ['owed to suppliers', '£50k ÷ £2k of cost a day = 25 days', 'green', during(at(5), 0.4, 1)]].forEach(([n, s, c, o], i) => { g.text(n, [24, 242 + i * 19], { size: 12, bold: true, c, align: 'left', o: o * Math.min(1, sums * 9) * (1 - at(6)) }); g.text(s, [380, 242 + i * 19], { size: 12, align: 'right', o: o * (1 - at(6)) }); });
      g.text(gap < 0 ? 'the supplier’s money runs the shop' : gap ? 'the shop’s own money is out' : 'nobody is out of pocket', [200, 250], { size: 14, c: 'soft', o: at(6) });
    },
  },
  '2.5': {
    title: 'Rich on paper, and unable to pay a bill',
    beats: [
      { say: 'A firm owns £200k in all: £10k of cash, £30k that customers owe it, and a building worth £160k.' },
      { say: 'It owes £120k: £25k to suppliers and £95k to a bank. It owns more than it owes, so it is solvent. The other £80k is equity.' },
      { say: 'Current means within 12 months. Cash and the customers’ money are current assets. The building is not.' },
      { say: 'Suppliers must be paid soon, so theirs is a current liability. So is the £15k of the loan that falls due this year.' },
      { say: 'Working capital is the firm’s own money tied up in trading. It is the £30k customers owe, less the £25k owed to suppliers.' },
      { say: 'Suppliers want their £25k this week, and there is only £10k of cash. The firm cannot pay. It is solvent but illiquid.' },
      { say: 'Now let the building be worth only £60k. The firm owns £100k and owes £120k. It is insolvent, however much of that is cash.', move: 3.4 },
      { say: 'Set the cash and the building. Can the firm fail one test and pass the other, both ways round?' },
    ],
    controls: [{ id: 'c', label: 'cash, £k', min: 0, max: 40, step: 5, value: 30 }, { id: 'b', label: 'building, £k', min: 40, max: 160, step: 10, value: 50 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(7), cash = mix(10, v.c, last), hall = mix(mix(160, 60, at(6)), v.b, last), own = cash + 30 + hall, owe = 120, eq = own - owe, base = 250, L = 116, R = 214, W = 70;
      const block = (x, from, h, c, name, side, o, fill = 0.65) => { if (h <= 0.3) return; const y = base - from - h; g.rect(x, y, W, h - 1, { c, fill, w: 0, o }); g.text(name, [side < 0 ? x - 7 : x + W + 7, y + h / 2], { size: 12, bold: true, align: side < 0 ? 'right' : 'left', o }); };
      g.line([[100, base], [300, base]], { c: 'soft', w: 1.5 });
      block(L, 0, hall, 'blue', `building ${fix(hall)}`, -1, at(0)); block(L, hall, 30, 'yellow', 'customers owe 30', -1, at(0)); block(L, hall + 30, cash, 'green', `cash ${fix(cash)}`, -1, at(0));
      const e = Math.max(0, eq); block(R, 0, e, 'soft', `equity ${fix(e)}`, 1, at(1), 0.35); const part = at(3) > 0; block(R, e, part ? 80 : 95, 'red', part ? 'loan, later 80' : 'loan 95', 1, at(1), 0.45); if (part) block(R, e + 80, 15, 'red', 'due this year 15', 1, at(1), mix(0.45, 0.75, at(3))); block(R, e + 95, 25, 'pink', 'suppliers 25', 1, at(1));
      if (eq < 0) { g.rect(L, base - owe, W, -eq, { c: 'red', fill: 0.1, w: 2, dash: true, o: Math.max(at(6), last) }); if (eq < -12) g.text(`short ${fix(-eq)}`, [L + W / 2, base - owe - eq / 2], { size: 12, bold: true, c: 'red', o: during(Math.max(at(6), last), 0.5, 1) }); }
      const mark = (x, a, b, o, side) => { const X1 = side < 0 ? x + W + 5 : x - 5; g.line([[X1, base - a], [X1, base - b]], { c: 'ink', w: 4, o }); }, top = Math.max(own, owe);
      mark(L, hall, own, at(2) * (1 - at(4)), -1); mark(R, e + 80, e + 120, at(3) * (1 - at(4)), 1); g.text('current', [200, base - top - 12], { size: 13, bold: true, o: at(2) * (1 - at(4)) });
      g.text('30 − 25 = 5', [200, base - top - 12], { size: 14, bold: true, c: 'yellow', o: at(4) * (1 - at(5)) });
      const pay = cash >= 25; g.text(`owns ${fix(own)}, owes ${fix(owe)}: ${eq > 0 ? 'solvent' : eq < 0 ? 'insolvent' : 'just even'}`, [200, 268], { size: 14, bold: true, c: eq > 0 ? 'green' : 'red', o: at(1) }); g.text(`cash ${fix(cash)}, due this week 25: ${pay ? 'liquid' : 'illiquid'}`, [200, 288], { size: 14, bold: true, c: pay ? 'green' : 'red', o: at(5) });
    },
  },
  '2.6': {
    title: 'From profit to the bank, in three sections',
    beats: [
      { say: 'Start from the year’s profit, £50k. Wear on the equipment was a cost that used no cash, so its £10k goes back on.' },
      { say: 'Customers owe £20k more than a year ago. That part of the profit has not arrived as cash, so it comes off.' },
      { say: 'The firm owes its suppliers £8k more. That cost has not been paid yet, so it goes back on.' },
      { say: 'All of that came from trading. The first section is called operating cash flow, and here it is £48k.' },
      { say: 'Buying and selling things that last comes next. New servers took £30k. This section is called investing.' },
      { say: 'Then come dealings with lenders and owners. A new loan brings £15k and a dividend takes £5k. This section is called financing.' },
      { say: 'Add the three: 48 − 30 + 10. The bank holds £28k more than a year ago.' },
      { say: 'Change what customers owe and what is spent on servers. Which section does each one move?' },
    ],
    controls: [{ id: 'a', label: 'customers owe more, £k', min: -20, max: 40, step: 5, value: 35, format: (x) => String(x).replace('-', '−') }, { id: 's', label: 'servers bought, £k', min: 0, max: 40, step: 5, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(7), ar = mix(20, v.a, last), cap = mix(30, v.s, last), K = 1.75, base = 178, Y = (x) => base - x * K, X = (i) => 16 + i * 47, W = 38, op = 50 + 10 - ar + 8, bank = op - cap + 10;
      g.line([[10, base], [390, base]], { c: 'soft', w: 1.5 });
      const cols = [['profit', 0, 50, 'yellow', during(at(0), 0, 0.5)], ['wear', 50, 60, 'green', during(at(0), 0.5, 1)], ['owed to it', 60, 60 - ar, ar > 0 ? 'red' : 'green', at(1)], ['it owes', 60 - ar, op, 'green', at(2)], ['servers', op, op - cap, 'red', at(4)], ['loan', op - cap, op - cap + 15, 'green', during(at(5), 0, 0.5)], ['dividend', op - cap + 15, bank, 'red', during(at(5), 0.5, 1)], ['bank', 0, bank, bank < 0 ? 'red' : 'blue', at(6)]];
      cols.forEach(([name, a, b, c, o], i) => { const y = Math.min(Y(a), Y(b)), d = b - a, total = i === 0 || i === 7; g.rect(X(i), y, W, Math.max(1, Math.abs(d) * K), { c, fill: 0.75, w: 0, o }); g.text(total && b >= 0 ? fix(b) : `${d < 0 ? '−' : d > 0 ? '+' : ''}${fix(Math.abs(d))}`, [X(i) + W / 2, y - 10], { size: 13, bold: true, o }); g.text(name, [X(i) + W / 2, base + 34], { size: 11, c: 'soft', o }); });
      const sect = (i, j, name, val, c, o) => { const a = X(i), b = X(j) + W, m = (a + b) / 2; g.line([[a, 226], [a, 232], [b, 232], [b, 226]], { c, w: 2, o }); g.text(name, [m, 248], { size: 13, bold: true, c, o }); g.text(`${val < 0 ? '−' : '+'}${fix(Math.abs(val))}`, [m, 268], { size: 15, bold: true, c, o }); };
      sect(0, 3, 'operating', op, 'yellow', at(3)); sect(4, 4, 'investing', -cap, 'pink', during(at(4), 0.4, 1)); sect(5, 6, 'financing', 10, 'green', during(at(5), 0.6, 1)); g.text(`${bank < 0 ? '−' : '+'}${fix(Math.abs(bank))}`, [X(7) + W / 2, 268], { size: 15, bold: true, c: 'blue', o: during(at(6), 0.4, 1) }); g.text('£ thousand', [386, 290], { size: 12, c: 'soft', align: 'right', o: at(0) });
    },
  },
};
