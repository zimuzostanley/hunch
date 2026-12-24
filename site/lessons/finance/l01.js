import { PIX, during, fix, mix, range, total } from './kit.js';

const MONTHS = 'JFMAMJJASOND';
export default {
  '1.1': {
    title: 'Debit and credit are a destination and a source',
    beats: [
      { say: 'A ledger is a set of buckets, and every event moves value from one bucket to another. The owners put in £30k.' },
      { say: 'A bank lends £20k. Value lands in Cash again, this time coming from a debt.' },
      { say: 'Servers cost £18k. Now Cash is where the value comes from, and Equipment is where it lands.' },
      { say: 'Give every bucket two columns of positive numbers. What lands goes on the left, the debit. What leaves goes on the right, the credit.', move: 3.6 },
      { say: 'No minus signs are needed. Cash has 50 on the left and 18 on the right, so £32k is still there.' },
      { say: 'Each event wrote one number twice: once on a left and once on a right. So all the lefts equal all the rights.' },
      { say: 'Post an invoice and a rent payment of any size. Can the two totals ever differ?' },
    ],
    controls: [{ id: 's', label: 'invoiced, £k', min: 0, max: 12, step: 1, value: 6 }, { id: 'r', label: 'rent paid, £k', min: 0, max: 6, step: 1, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const A = { eq: [55, 62, 'Equipment'], cash: [150, 62, 'Cash'], rent: [245, 62, 'Rent expense'], ar: [340, 62, 'Receivables'], loan: [55, 196, 'Bank loan'], cap: [150, 196, 'Share capital'], rev: [340, 196, 'Revenue'] };
      const posts = [['cap', 'cash', 30, at(0), 1], ['loan', 'cash', 20, at(1), 1], ['cash', 'eq', 18, at(2), 1], ['rev', 'ar', v.s, at(6), 0], ['cash', 'rent', v.r, at(6), 0]], T = at(3), n = {}; let L = 0, R = 0, cashL = 0, cashR = 0;
      for (const [x, y, name] of Object.values(A)) { g.text(name, [x, y - 12], { size: 13, bold: true }); g.line([[x - 40, y], [x + 40, y]], { c: 'soft', w: 2 }); g.line([[x, y], [x, y + 60]], { c: 'soft', w: 2, o: T }); }
      for (const [s, d, x, o, old] of posts) {
        if (!x || o <= 0) continue; const [sx, sy] = A[s], [dx, dy] = A[d], flat = sy === dy, dir = Math.sign(dx - sx), a = flat ? [sx + dir * 34, sy + 26] : [sx + (dx - sx) * 0.12, sy - 28], b = flat ? [dx - dir * 34, dy + 26] : [dx - (dx - sx) * 0.12, dy + 14], mid = [(a[0] + b[0]) / 2 + (flat ? -14 : 16), (a[1] + b[1]) / 2 + (flat ? 14 : 0)];
        if (old) g.arrow(a, b, { c: 'ink', w: 2.5, upto: o, o: 1 - T });
        const li = (n[d + 'L'] = (n[d + 'L'] ?? 0) + 1), ri = (n[s + 'R'] = (n[s + 'R'] ?? 0) + 1), left = [dx - 20, dy + 2 + 14 * li], right = [sx + 20, sy + 2 + 14 * ri], t = old ? T : 1;
        g.text(fix(x), mix(mid, left, t), { size: 13, bold: true, c: t > 0.5 ? 'blue' : 'ink', o }); if (t > 0) g.text(fix(x), mix(mid, right, t), { size: 13, bold: true, c: 'yellow', o: o * Math.min(1, t * 3) });
        L += x * o; R += x * o; if (d === 'cash') cashL += x; if (s === 'cash') cashR += x;
      }
      g.text('left: debit', [12, 14], { size: 13, c: 'blue', align: 'left', bold: true, o: T }); g.text('right: credit', [388, 14], { size: 13, c: 'yellow', align: 'right', bold: true, o: T });
      g.text(`${fix(cashL)} − ${fix(cashR)} = ${fix(cashL - cashR)}`, [150, 138], { size: 14, c: 'green', bold: true, o: at(4) });
      g.text(`all lefts ${fix(L)}  =  all rights ${fix(R)}`, [200, 282], { size: 15, bold: true, o: at(5) });
    },
  },
  '1.2': {
    title: 'When the cash and the work fall in different months',
    beats: [
      { say: 'A customer pays £12k in January for a year of hosting. Count only cash, and January earned £12k while eleven months earned nothing.' },
      { say: 'But the work is spread over the year, £1k a month. Accrual accounting counts revenue in the month the work is done.', move: 3.6 },
      { say: 'At the end of January £11k has been paid for work not yet done. Close the firm and it must be refunded. It is a debt: deferred revenue.' },
      { say: 'Each month £1k leaves that debt and becomes revenue. By December nothing is owed.', move: 3.6 },
      { say: 'Now let the customer pay at the end instead. The work runs ahead of the cash, and the gap turns into an asset: a receivable.', move: 4 },
      { say: 'The bar is always cash received so far minus work done so far. Above the line the firm owes work. Below it, the firm is owed cash.' },
      { say: 'Move the month of payment. The year’s revenue never changes. What does?' },
    ],
    controls: [{ id: 'p', label: 'paid in month', min: 1, max: 12, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = (m) => 34 + (m - 1) * 29, base = 136, u = 8.2, zero = 222, k = 4.3, pf = at(6) > 0 ? mix(12, v.p, at(6)) : mix(1, 12, at(4)), p = Math.round(pf), spread = at(1);
      g.line([[20, base], [380, base]], { c: 'soft', w: 1.5 }); range(1, 12).forEach((m) => g.text(MONTHS[m - 1], [X(m) + 11, base + 11], { size: 12, c: 'soft' }));
      range(1, 12).forEach((m) => { const [x, y] = mix([X(1), base - m * u], [X(m), base - u], spread); g.rect(x, y, 22, u - 1, { c: 'yellow', fill: 0.85, w: 0, o: at(0) }); });
      g.rect(X(pf), base - 12 * u, 22, 12 * u, { c: 'green', fill: 0, w: 2.5, o: at(0) });
      g.text('cash received', [20, 14], { size: 13, c: 'green', bold: true, align: 'left', o: at(0) }); g.text('revenue earned', [380, 14], { size: 13, c: 'yellow', bold: true, align: 'right', o: spread });
      const gap = (m) => (m >= p ? 12 : 0) - m, show = (m) => (m === 1 ? at(2) : during(at(3), (m - 2) * 0.07, (m - 2) * 0.07 + 0.25));
      g.line([[20, zero], [380, zero]], { c: 'soft', w: 1.5, o: at(2) });
      range(1, 12).forEach((m) => { const h = gap(m) * k; if (h) g.rect(X(m), zero - Math.max(h, 0), 22, Math.abs(h), { c: h > 0 ? 'red' : 'blue', fill: 0.8, w: 0, o: show(m) }); });
      const big = range(1, 12).reduce((b, m) => (Math.abs(gap(m)) > Math.abs(gap(b)) ? m : b), 1), most = gap(big);
      g.text(most > 0 ? `at most: owes £${fix(most)}k of work` : most < 0 ? `at most: is owed £${fix(-most)}k` : 'nothing owed', [200, 292], { size: 13, bold: true, c: most > 0 ? 'red' : 'blue', o: at(2) });
      g.text('deferred revenue', [380, zero - 52], { size: 12, c: 'red', align: 'right', o: at(5) }); g.text('receivable', [20, zero + 50], { size: 12, c: 'blue', align: 'left', o: at(5) });
    },
  },
};
