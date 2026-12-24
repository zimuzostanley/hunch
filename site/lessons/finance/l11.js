import { PIX, clamp, during, fix, gbp, mix, range, to, total } from './kit.js';
import { UK_2026_27 as U, UK_FROM_APRIL_2027 as NEXT, rulesOf } from '../../books/finance/uk-tax-2026-27.js';

const R = rulesOf(U), YR = U.year, short = (x, d = 2) => fix(x, d).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
/** A row of coloured parts: [width, colour, label, opacity], left to right. Labels that do not fit are left out. */
const strip = (g, x0, y, h, parts, o = 1) => { let x = x0; for (const [w, c, lab, po = 1] of parts) { if (w > 0.4) { g.rect(x + 0.75, y, Math.max(0.1, w - 1.5), h, { c, fill: 0.75, w: 0, o: o * po }); if (lab && w > lab.length * 7.2 + 6) g.text(lab, [x + w / 2, y + h / 2], { size: 13, bold: true, o: o * po }); } x += w; } return x; };
const pounds = (x) => gbp(Math.round(x));

// ---------- 11.2
const HELP = 8000, BACK = U.taperFrom + HELP / 0.38;
// ---------- 11.8
const LO = 0.2, HI = 1.2, G0 = 7, pot = (f, n, g = G0) => 10000 * (1 + (g - f) / 100) ** n, behind = (n, f = HI, g = G0) => 100 * (1 - pot(f, n, g) / pot(LO, n, g));

export default {
  '11.1': {
    title: 'Where the cost of a salary goes',
    beats: [
      { say: `A salary of £40,000 costs the employer more than £40,000. On pay above £5,000 it owes National Insurance (NI) of its own, 15% in ${YR}. That is £5,250 on top.` },
      { say: 'Now the employee’s side. The first £12,570 is free of income tax, and the rest here is taxed at 20%: £5,486.' },
      { say: 'The employee pays NI too: 8% of pay between £12,570 and £50,270. That takes £2,194.' },
      { say: 'What is left is the take-home pay, £32,320. The job costs £45,250, and 71% of that arrives.' },
      { say: 'Look at the next £1 of pay alone. Tax takes 20p and NI 8p, so 72p is kept. The average hides this rate.' },
      { say: 'At £60,000 the next £1 is in the 40% band. But above £50,270 the NI rate falls to 2%, so 58p is kept, not 52p.', move: 3.4 },
      { say: 'Slide the salary. Where does the next £1 keep least, and does a rise ever leave less in all?' },
    ],
    controls: [{ id: 's', label: 'salary, £k', min: 15, max: 160, step: 1, value: 110 }],
    draw(g, at, v) {
      g.view(PIX, true); const S = mix(mix(40000, 60000, at(5)), v.s * 1000, at(6)), e = R.employer(S), t = R.tax(S), n = R.ni(S), k = R.keep(S), W = 352, x0 = 24, K = W / (S + e * at(0)), a1 = at(1), a2 = at(2);
      g.text(`salary ${pounds(S)}`, [x0, 22], { size: 15, bold: true, align: 'left' }); g.text(`cost ${pounds(S + e)}`, [376, 22], { size: 15, bold: true, c: 'blue', align: 'right', o: at(0) });
      strip(g, x0, 40, 50, [[(S - t * a1 - n * a2) * K, 'green', at(3) > 0.5 ? 'take-home' : ''], [t * a1 * K, 'yellow', 'tax'], [n * a2 * K, 'red', 'NI'], [e * at(0) * K, 'blue', 'employer’s NI']]);
      const row = (y, c, name, x, o) => { g.rect(x0, y - 6, 12, 12, { c, fill: 0.8, w: 0, o }); g.text(name, [x0 + 20, y], { size: 14, align: 'left', o }); g.text(pounds(x), [230, y], { size: 14, bold: true, align: 'right', o }); };
      row(116, 'blue', 'employer’s NI', e, at(0)); row(138, 'yellow', 'income tax', t, a1); row(160, 'red', 'NI', n, a2); row(182, 'green', 'take-home', k, at(3)); g.text(`${fix((100 * k) / (S + e))}% of the cost`, [376, 182], { size: 14, bold: true, c: 'green', align: 'right', o: at(3) });
      const o = at(4), rt = R.taxRate(S + 1), rn = R.rate(S + 1) - rt; g.text('the next £1 of pay', [x0, 218], { size: 14, c: 'soft', align: 'left', o }); strip(g, x0, 230, 34, [[W * (1 - (rt + rn) / 100), 'green', `${100 - rt - rn}p kept`], [(W * rt) / 100, 'yellow', `${rt}p`], [(W * rn) / 100, 'red', '']], o); g.text(`tax ${rt}p, NI ${rn}p`, [376, 280], { size: 13, align: 'right', o });
    },
  },
  '11.2': {
    title: 'The stretch that takes 62p, and the cliff beside it',
    beats: [
      { say: `In ${YR} the first £12,570 of income is free of tax. Above £100,000 that allowance is taken back, £1 for every £2. Take a rise of £100 there.` },
      { say: 'The £100 is taxable. And £50 of allowance goes, so £50 that was free is now taxable as well. That makes £150.' },
      { say: 'At 40% the tax is £60. National Insurance (NI) takes £2, and £38 is kept.' },
      { say: 'A student loan takes 9% of pay above a limit. On plan 2 the limit is £29,385. With one, £71 goes and £29 is kept.' },
      { say: 'Here is take-home pay against salary. The line is flattest from £100,000 to £125,140. By then the whole allowance is gone, and past that point each £1 keeps 53p.', move: 3.4 },
      { say: 'Shares given by an employer count as pay on that day. £30,000 of them on a salary of £95,000 crosses nearly all of the flat stretch.', move: 3.4 },
      { say: `In England most help with childcare stops when a parent’s income goes over £100,000. If it is worth £8,000, the family’s line drops like a cliff. It is level again at ${pounds(BACK)}.`, move: 3.4 },
      { say: 'Both rules look at adjusted net income: income less what goes into a pension. £110,000 with £10,000 into a pension counts as £100,000.' },
      { say: 'Set the salary and what goes into the pension. When does giving up pay leave this family with more to spend?' },
    ],
    controls: [{ id: 's', label: 'salary, £k', min: 90, max: 150, step: 1, value: 118 }, { id: 'p', label: 'into the pension, £k', min: 0, max: 40, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true); const A = 1 - during(at(4), 0, 0.4), B = during(at(4), 0.4, 0.8), last = at(8);
      if (A > 0) {
        const x0 = 40, K = 2.1; g.text('a rise of £100', [x0, 40], { size: 14, bold: true, c: 'blue', align: 'left', o: A * at(0) }); g.rect(x0, 54, 100 * K * at(0), 42, { c: 'blue', fill: 0.75, w: 0, o: A });
        g.rect(x0 + 100 * K, 54, 50 * K * at(1), 42, { c: 'pink', fill: 0.75, w: 0, o: A }); g.text('allowance', [x0 + 125 * K, 68], { size: 13, bold: true, o: A * during(at(1), 0.6, 1) }); g.text('lost £50', [x0 + 125 * K, 84], { size: 13, bold: true, o: A * during(at(1), 0.6, 1) });
        g.line([[x0, 104], [x0, 110], [x0 + 150 * K, 110], [x0 + 150 * K, 104]], { c: 'ink', w: 2, o: A * during(at(1), 0.5, 1) }); g.text('£150 more is taxed at 40%', [x0 + 75 * K, 126], { size: 14, o: A * during(at(1), 0.5, 1) });
        const o = A * at(2), loan = 9 * at(3), kept = 38 - loan; g.text('where the £100 goes', [x0, 172], { size: 14, c: 'soft', align: 'left', o }); strip(g, x0, 186, 42, [[60 * K, 'red', 'tax £60'], [2 * K, 'yellow', ''], [loan * K, 'pink', ''], [kept * K, 'green', '']], o); g.text(`kept £${fix(kept)}`, [x0 + 100 * K + 8, 207], { size: 14, bold: true, c: 'green', align: 'left', o }); g.text('NI £2', [x0 + 61 * K, 244], { size: 13, bold: true, c: 'yellow', o }); g.text('loan £9', [x0 + 66 * K, 262], { size: 13, bold: true, c: 'pink', align: 'left', o: A * at(3) });
      }
      if (B > 0) {
        const X = to(90000, 150000, 50, 386), Y = to(60000, 92000, 246, 36), help = at(6), f = (y) => R.keep(y) + (y <= U.taperFrom ? HELP * help : 0);
        [90, 100, 110, 120, 130, 140, 150].forEach((t) => g.text(`${t}`, [X(t * 1000) - (t === 150 ? 6 : 0), 262], { size: 12, c: 'soft', o: B })); g.text('income after pension payments, £k', [386, 280], { size: 12, c: 'soft', align: 'right', o: B * at(7) }); g.text('income, £k', [386, 280], { size: 12, c: 'soft', align: 'right', o: B * (1 - during(at(7), 0, 0.5)) }); [60, 70, 80, 90].forEach((t) => { g.line([[50, Y(t * 1000)], [386, Y(t * 1000)]], { c: 'soft', w: 1, o: 0.3 * B }); g.text(`£${t}k`, [44, Y(t * 1000)], { size: 12, c: 'soft', align: 'right', o: B }); });
        g.rect(X(U.taperFrom), 36, X(U.topFrom) - X(U.taperFrom), 210, { c: 'red', fill: 0.1, w: 0, o: B }); g.text('keeps 38p of each £1', [(X(U.taperFrom) + X(U.topFrom)) / 2, 226], { size: 13, c: 'red', o: B * (1 - help) });
        const line = (a, b, c, up) => g.line(range(0, 60).map((i) => a + ((b - a) * i) / 60).map((y) => [X(y), Y(f(y))]), { c, w: 3, o: B, upto: up }); line(90000, U.taperFrom, 'green', during(at(4), 0.4, 0.6)); line(U.taperFrom + 0.01, 150000, 'green', during(at(4), 0.6, 1));
        g.line([[X(U.taperFrom), Y(R.keep(U.taperFrom) + HELP * help)], [X(U.taperFrom), Y(R.keep(U.taperFrom))]], { c: 'red', w: 3, dash: true, o: help }); g.line([[X(U.taperFrom), Y(f(U.taperFrom))], [X(BACK), Y(f(U.taperFrom))]], { c: 'yellow', w: 2, dash: true, upto: during(help, 0.5, 1), o: help * (1 - last) }); g.text('take-home and childcare help', [58, 20], { size: 13, bold: true, c: 'green', align: 'left', o: B * help }); g.text('take-home pay', [58, 20], { size: 13, bold: true, c: 'green', align: 'left', o: B * (1 - help) });
        const pen = mix(10000 * at(7), v.p * 1000, last), sal = mix(mix(mix(95000, 125000, at(5)), 110000, at(7)), v.s * 1000, last), y = sal - pen, o = during(at(5), 0, 0.15); g.dot([X(clamp(y, 90000, 150000)), Y(f(Math.max(90000, y)))], { c: 'ink', r: 6, o });
        g.text(at(7) > 0 ? `salary ${pounds(sal)}, pension ${pounds(pen)}` : `pay ${pounds(sal)}`, [386, 206], { size: 13, bold: true, align: 'right', o: at(7) > 0 ? at(7) : o * (1 - help) }); g.text(`to spend ${pounds(f(y))}`, [386, 226], { size: 14, bold: true, c: 'green', align: 'right', o: last });
      }
    },
  },
  '11.3': {
    title: 'Tax now or tax later',
    beats: [
      { say: 'Someone taxed at 40% puts £1,000 of pay aside. For an ISA, a tax-free account, the tax comes first. £600 goes in.' },
      { say: 'It doubles to £1,200, and nothing more is due. Up to £20,000 a year can go into ISAs, and it can come out at any time.' },
      { say: 'In a pension no tax is taken yet. The whole £1,000 goes in, and doubles to £2,000.' },
      { say: 'Taxed at 40% on the way out, that leaves £1,200 again. The same three numbers, multiplied in another order.' },
      { say: `But a quarter of a pension can be paid out free of tax, up to £268,275 in all in ${YR}. Only three quarters is taxed, so 40% becomes 30%, and £1,400 is left.` },
      { say: 'If the rate is lower later, say 20%, £1,700 is left. But a pension normally can’t be touched before 55, or 57 from April 2028. And from April 2027 most of what is left in it at death counts for inheritance tax.' },
      { say: 'A Lifetime ISA adds 25% to what goes in. It takes up to £4,000 a year, opened before 40, for a first home up to £450,000 or for after 60.' },
      { say: 'Taken out for anything else, the whole pot pays a 25% charge. £1,500 becomes £1,125, less than in the plain ISA. For a dearer first home the charge is 20% since 29 October 2026.' },
      { say: 'Set the tax rate now and the rate later. How much higher must the later rate be before the ISA leaves more?' },
    ],
    controls: [{ id: 'a', label: 'lost on pay now, %', min: 0, max: 62, step: 1, value: 28 }, { id: 'b', label: 'tax on pension later, %', min: 0, max: 45, step: 1, value: 40 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(8), a = mix(0.4, v.a / 100, last), x0 = 24, K = 0.17, h = 34, y1 = 42, y2 = 126, y3 = 212, one = during(at(0), 0, 0.4), cut = during(at(0), 0.4, 1);
      const isa = 1000 * (1 - a), g1 = 1 + Math.max(at(1), last); g.text('ISA', [x0, y1 - 14], { size: 14, bold: true, c: 'blue', align: 'left' }); g.text(cut > 0.5 && at(1) < 0.5 ? 'after tax £600' : at(1) >= 0.5 ? `to spend ${pounds(isa * 2)}` : 'pay £1,000', [376, y1 - 14], { size: 14, bold: true, align: 'right', o: one });
      strip(g, x0, y1, h, [[mix(1000 * one, isa, cut) * g1 * K, 'blue', cut > 0.9 ? 'in the ISA' : ''], [1000 * a * cut * K * (1 - at(1)), 'red', 'tax £400']]);
      const o2 = during(at(2), 0, 0.3), grow = 1 + during(at(2), 0.4, 1), out = at(3), free = 0.25 * at(4), b = mix(mix(0.4, 0.2, at(5)), v.b / 100, last), P = 1000 * grow, tx = P * (1 - free) * b * out;
      g.text('pension', [x0, y2 - 14], { size: 14, bold: true, c: 'green', align: 'left', o: o2 }); g.text(out > 0.5 ? `to spend ${pounds(P - tx)}` : `${pounds(P)}, untaxed`, [376, y2 - 14], { size: 14, bold: true, align: 'right', o: o2 });
      strip(g, x0, y2, h, [[P * free * K, 'yellow', 'free'], [(P * (1 - free) - tx) * K, 'green', ''], [tx * K, 'red', 'tax']], o2);
      const o3 = at(6) * (1 - last), c = at(7); g.text('Lifetime ISA', [x0, y3 - 14], { size: 14, bold: true, c: 'pink', align: 'left', o: o3 }); g.text(`to spend ${pounds(1500 * (1 - 0.25 * c))}`, [376, y3 - 14], { size: 14, bold: true, align: 'right', o: o3 }); strip(g, x0, y3, h, [[1200 * K * (1 - 0.25 * c), 'pink', 'own money, doubled'], [300 * K * (1 - 0.25 * c), 'yellow', 'bonus'], [1500 * 0.25 * c * K, 'red', 'charge']], o3);
      const w = 2 * isa, z = 2000 * (1 - 0.75 * b); g.text(Math.abs(w - z) < 5 ? 'equal' : w > z ? 'the ISA leaves more' : 'the pension leaves more', [200, 214], { size: 16, bold: true, c: Math.abs(w - z) < 5 ? 'yellow' : w > z ? 'blue' : 'green', o: last }); g.text(`real rate later: three quarters of ${fix(100 * b)}% = ${short(75 * b)}%`, [200, 244], { size: 14, o: last }); g.text('both double', [376, 280], { size: 13, c: 'soft', align: 'right', o: at(2) });
    },
  },
  '11.4': {
    title: 'Three ways to put £1,000 in a pension',
    beats: [
      { say: 'Someone in the 40% band wants £1,000 in a pension. The first way is called relief at source. They pay £800 from money already taxed, and the provider adds the 20% tax back.' },
      { say: 'But this money was taxed at 40%, so they claim the other £200 from HMRC, the tax office. The £1,000 has cost £600. Whoever doesn’t claim has paid £800.' },
      { say: 'The second way is net pay. The £1,000 leaves the payslip before income tax is worked out. It costs £600 at once, with nothing to claim.' },
      { say: 'Both ways, National Insurance (NI) was still taken. The third way is salary sacrifice: the pay is given up, and the employer pays it in. NI falls too, so it costs £580.' },
      { say: 'The employer saves NI as well, 15% or £150. Some employers add part of it to the pension. If all of it goes in, £1,150 has cost £580.' },
      { say: 'Between £100,000 and £125,140 each £1 given up would have lost 62p. There £1,000 costs £380 by sacrifice.', move: 3.4 },
      { say: 'From April 2029 only the first £2,000 a year given up will be free of NI. Income tax relief stays as it is.' },
      { say: 'Set the band, and how much of its saving the employer adds. In which band does each £1 of cost put most into the pension?' },
    ],
    controls: [{ id: 'k', label: 'band', min: 0, max: 3, step: 1, value: 0, format: (x) => ['20%', '40%', 'taper', '45%'][x] }, { id: 'h', label: 'employer adds, %', min: 0, max: 100, step: 10, value: 50 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(7), T = [20, 40, 60, 45], N = [8, 2, 2, 2], t = mix(mix(40, 60, at(5)), T[v.k], last), n = mix(2, N[v.k], last), add = mix(at(4), v.h / 100, last), x0 = 24, K = 0.3, h = 32;
      const lane = (y, name, cost, parts, o) => { g.text(name, [x0, y - 14], { size: 14, bold: true, align: 'left', o }); g.text(`costs ${pounds(cost)}`, [376, y - 14], { size: 14, bold: true, c: 'blue', align: 'right', o }); strip(g, x0, y, h, parts, o); };
      const claim = at(1), own = 1000 - 10 * t, first = during(at(0), 0, 0.5), src = during(at(0), 0.5, 1); lane(44, 'relief at source', mix(800, own, claim), [[mix(800, own, claim) * K * first, 'blue', 'own money'], [(t - 20) * 10 * K * claim, 'yellow', t > 34 ? 'claimed' : ''], [200 * K * src, 'pink', 'added']], 1);
      lane(118, 'net pay', own, [[own * K, 'blue', 'own money'], [10 * t * K, 'yellow', 'never taxed']], at(2));
      const c3 = 1000 - 10 * t - 10 * n; lane(192, 'salary sacrifice', c3, [[c3 * K, 'blue', 'own money'], [10 * t * K, 'yellow', 'never taxed'], [10 * n * K, 'red', ''], [150 * add * K, 'green', '']], at(3)); g.text('NI', [x0 + 1000 * K - 2, 192 + h + 11], { size: 13, bold: true, c: 'red', align: 'right', o: at(3) }); g.text('employer', [x0 + 1000 * K + 4, 192 + h + 11], { size: 13, bold: true, c: 'green', align: 'left', o: at(4) * (add > 0.05 ? 1 : 0) });
      g.text(`in the pension ${pounds(1000 + 150 * add)}`, [x0, 260], { size: 14, bold: true, c: 'green', align: 'left', o: at(4) }); g.text(`${fix((1000 + 150 * add) / c3, 2)} per £1 of cost`, [x0, 280], { size: 14, align: 'left', o: at(4) });
      g.text('April 2029: NI-free to £2,000', [376, 280], { size: 12, c: 'yellow', align: 'right', o: at(6) * (1 - last) });
    },
  },
  '11.5': {
    title: 'How much fits in a pension?',
    beats: [
      { say: `In ${YR} up to £60,000 can go into someone’s pensions without a tax charge. Their own payments, the tax relief and the employer’s part all count.` },
      { say: 'Tax relief on their own part has a limit too: what they earn from work in the year, or £3,600 if that is more. The employer’s part isn’t held by it.' },
      { say: 'Room left over from the last three years can be used as well, but only from years when they belonged to a pension scheme.' },
      { say: 'Pay in £90,000. This year’s £60,000 fills first, then the oldest year, then the next. What the oldest year doesn’t use by 5 April is lost.', move: 3.4 },
      { say: 'Pay in £150,000, and the last £20,000 fits nowhere. It is taxed as if it were extra income on top. In the 45% band that is £9,000.', move: 3.4 },
      { say: 'For high incomes this year’s room shrinks, if two tests are both passed. Threshold income is income less their own net pay payments. It must be over £200,000.' },
      { say: 'Adjusted income is all income, with the employer’s part added. It must be over £260,000. Each £2 above takes £1 of room, here £20,000. Newly sacrificed pay counts in both.' },
      { say: 'Set the adjusted income and what is paid in. Room never falls below £10,000. At what income does it get there?' },
    ],
    controls: [{ id: 'a', label: 'adjusted income, £k', min: 240, max: 400, step: 5, value: 330 }, { id: 'p', label: 'paid in, £k', min: 0, max: 160, step: 5, value: 120 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(7), base = 262, K = 1.75, w = 58, old = [20, 35, 15], adj = mix(260 + 40 * at(6), v.a, last), room = R.pension(adj * 1000) / 1000;
      const paid = mix(mix(mix(mix(40 * at(0), 90, at(3)), 150, at(4)), 70, at(5)), v.p, last), now = Math.min(paid, room); let rest = paid - now; const used = old.map((u) => { const x = Math.min(u, rest); rest -= x; return x; });
      const bucket = (x, size, fill, name, o, c = 'blue') => { g.rect(x, base - fill * K, w, fill * K, { c, fill: 0.75, w: 0, o }); g.line([[x, base - size * K], [x, base], [x + w, base], [x + w, base - size * K]], { c: 'ink', w: 2.5, o }); g.text(name, [x + w / 2, base + 14], { size: 12, c: 'soft', o }); g.text(`£${fix(size)}k`, [x + w / 2, base - size * K - 11], { size: 13, bold: true, o }); };
      bucket(24, room, now, YR, 1); ['2023/24', '2024/25', '2025/26'].forEach((y, i) => bucket(112 + i * 72, old[i], used[i], y, at(2), 'green')); g.text('left from earlier years', [213, base + 30], { size: 13, c: 'green', o: at(2) });
      const e = at(1) * (1 - during(at(2), 0, 0.5)); g.rect(24, base - 40 * K, w, 10 * K, { c: 'pink', fill: 0.95, w: 0, o: e }); g.line([[14, base - 30 * K], [128, base - 30 * K]], { c: 'yellow', w: 2.5, dash: true, o: e }); g.text('earnings from work, £30k', [132, base - 30 * K], { size: 13, bold: true, c: 'yellow', align: 'left', o: e }); g.text('employer', [90, base - 40 * K - 2], { size: 13, bold: true, c: 'pink', align: 'left', o: e });
      g.rect(332, base - Math.min(rest, 70) * K, w - 8, Math.min(rest, 70) * K, { c: 'red', fill: 0.8, w: 0, o: during(at(3), 0.9, 1) }); if (rest > 0.5) g.text(`£${fix(rest)}k over`, [388, base - Math.min(rest, 70) * K - 12], { size: 13, bold: true, c: 'red', align: 'right', o: at(4) }); g.text(`paid in £${fix(paid)}k`, [376, 16], { size: 14, bold: true, c: 'blue', align: 'right', o: at(5) > 0 ? Math.max(1 - at(5), last) : 1 });
      const X = to(0, 330, 24, 354), oT = at(5) * (1 - last), oA = at(6) * (1 - last); strip(g, 24, 28, 24, [[X(230) - 24, 'blue', 'pay £230k'], [30, 'soft', '', 0.35]], oT); g.text('threshold income £230k', [24, 16], { size: 13, bold: true, align: 'left', o: oT }); g.line([[X(200), 24], [X(200), 56]], { c: 'red', w: 2.5, o: oT }); g.text('£200k', [X(200) - 5, 62], { size: 12, c: 'red', align: 'right', o: oT }); g.text('own payment', [X(262), 40], { size: 12, c: 'soft', align: 'left', o: oT });
      strip(g, 24, 88, 24, [[X(260) - 24, 'blue', 'pay £260k'], [40, 'pink', '']], oA); g.text('adjusted income £300k', [24, 76], { size: 13, bold: true, align: 'left', o: oA }); g.line([[X(260), 84], [X(260), 116]], { c: 'red', w: 2.5, o: oA }); g.text('£260k', [X(260) - 5, 122], { size: 12, c: 'red', align: 'right', o: oA }); g.text('employer', [X(302), 100], { size: 12, c: 'pink', align: 'left', o: oA });
      g.text(`adjusted income £${fix(adj)}k`, [24, 16], { size: 14, bold: true, align: 'left', o: last }); g.text(`room this year £${short(room, 1)}k`, [24, 38], { size: 14, bold: true, c: room <= 10.01 ? 'red' : 'ink', align: 'left', o: last }); g.text(`tax on the excess at 45%: ${pounds(450 * rest)}`, [376, 64], { size: 13, c: 'red', align: 'right', o: last * (rest > 0.5 ? 1 : 0) });
    },
  },
  '11.6': {
    title: 'What tax leaves of a safe return',
    beats: [
      { say: `Interest on savings is income. In ${YR} someone whose top band is 20% has £1,000 of it free each year. At 40% it is £500, and at 45% nothing.` },
      { say: 'Low wages leave a second free band, up to £5,000 of interest. It shrinks £1 for each £1 of wages above £12,570, and is gone at £17,570.' },
      { say: `Past the free amounts, interest is taxed like pay. £100 in savings at 4.5% earns £4.50. In the 40% band £2.70 is kept. If the bank fails, up to ${gbp(U.depositCover)} a person is covered.` },
      { say: 'A Treasury bill is a short loan to the government. This one costs £95.70 and pays back £100. That gain of £4.30 is taxed as income, and £2.58 is kept.' },
      { say: 'A gilt is a longer government loan. This one costs £96.50 and pays back £100, with 50p of interest, called the coupon. Only the coupon is taxed. The rise in price is free, so £3.80 is kept.' },
      { say: 'That is 3.94% on £96.50, after tax. To keep as much at 40%, savings would have to pay 6.56%.' },
      { say: 'Another gilt pays a coupon of £5.50 but costs £101. The whole coupon is taxed, and the £1 lost in price can’t be set against it. £2.30 is kept.' },
      { say: 'In April 2027 the rates on interest go up: to 22%, 42% and 47% by law, or to 24%, 44% and 49% if a Bill of November 2026 passes. The rise in price stays free, but only for a gilt held directly, not through a fund.' },
      { say: 'Set the tax rate and the coupon of a gilt that earns 4.1% before tax. Why does a low coupon matter more as the rate goes up?' },
    ],
    controls: [{ id: 't', label: 'tax rate, %', min: 0, max: 49, step: 1, value: 20 }, { id: 'c', label: 'coupon, £', min: 0, max: 6, step: 0.25, value: 3, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(8), A = 1 - during(at(1), 0, 0.3), B = during(at(1), 0.3, 0.6) * (1 - during(at(2), 0, 0.3)), C = during(at(2), 0.3, 0.7), t = mix(mix(40, NEXT.savings[1], at(7)), v.t, last) / 100;
      if (A > 0) { g.text('interest free of tax each year', [200, 40], { size: 14, c: 'soft', o: A }); [['20%', 1000], ['40%', 500], ['45%', 0]].forEach(([n, f], i) => { const x = 70 + i * 100, hh = f * 0.15 * during(at(0), 0.1 + 0.2 * i, 0.5 + 0.2 * i); g.rect(x, 230 - hh, 60, hh, { c: 'green', fill: 0.75, w: 0, o: A }); g.line([[x - 8, 230], [x + 68, 230]], { c: 'soft', w: 1.5, o: A }); g.text(f ? gbp(f) : 'none', [x + 30, 230 - hh - 13], { size: 14, bold: true, c: f ? 'green' : 'red', o: A * at(0) }); g.text(`top band ${n}`, [x + 30, 248], { size: 13, o: A }); }); }
      if (B > 0) { const X = to(10000, 20000, 60, 370), Y = to(0, 5000, 240, 70), up = during(at(1), 0.5, 1); g.line([[60, 240], [370, 240]], { c: 'soft', w: 1.5, o: B }); g.poly([[X(10000), 240], [X(10000), Y(5000)], [X(U.allowance), Y(5000)], [X(17570), 240]], { c: 'green', fill: 0.35, w: 2, o: B * up }); g.text('£5,000 of interest free', [70, 56], { size: 14, bold: true, c: 'green', align: 'left', o: B }); g.text('£12,570', [X(U.allowance), 256], { size: 13, o: B }); g.text('£17,570', [X(17570), 256], { size: 13, o: B }); g.text('wages', [370, 276], { size: 13, c: 'soft', align: 'right', o: B }); }
      if (C > 0) {
        const x0 = 24, K = 48, row = (y, name, parts, kept, cost, o) => { g.text(name, [x0, y - 11], { size: 13, bold: true, align: 'left', o }); g.text(`keeps ${gbp(kept, 2)}, or ${fix((100 * kept) / cost, 2)}%`, [376, y - 11], { size: 13, bold: true, c: 'green', align: 'right', o }); strip(g, x0, y, 26, parts, o); };
        const two = 1 - last; row(36, 'savings, £100', [[4.5 * (1 - t) * K, 'green', ''], [4.5 * t * K, 'red', 'tax']], 4.5 * (1 - t), 100, C * two); row(94, 'Treasury bill, £95.70', [[4.3 * (1 - t) * K, 'green', ''], [4.3 * t * K, 'red', 'tax']], 4.3 * (1 - t), 95.7, at(3) * two);
        row(152, 'gilt, £96.50', [[3.5 * K, 'blue', 'rise in price'], [0.5 * (1 - t) * K, 'green', ''], [0.5 * t * K, 'red', '']], 3.5 + 0.5 * (1 - t), 96.5, at(4) * two); row(210, 'gilt, £101', [[(5.5 * (1 - t) - 1) * K, 'green', ''], [K, 'soft', 'lost', 0.6], [5.5 * t * K, 'red', 'tax']], 5.5 * (1 - t) - 1, 101, at(6) * two);
        const net = (3.5 + 0.5 * (1 - t)) / 0.965; g.text(`savings would have to pay ${fix(net / (1 - t), 2)}%`, [x0, 192 - 1], { size: 13, c: 'yellow', align: 'left', o: at(5) * (1 - during(at(6), 0, 0.3)) }); g.text(`tax rate ${fix(100 * t)}%`, [x0, 276], { size: 14, bold: true, c: 'red', align: 'left', o: at(7) * two });
        if (last > 0) { const c = v.c, p = (100 + c) / 1.041, rise = 100 - p, kept = rise + c * (1 - t), pc = (100 * kept) / p, q = 100 * 4.1 * 0.01 * (1 - t), Z = 60; g.text('savings paying 4.1%', [x0, 34], { size: 14, bold: true, align: 'left', o: last }); g.text(`${fix(q, 2)}% after tax`, [376, 34], { size: 14, bold: true, c: 'green', align: 'right', o: last }); strip(g, x0, 46, 34, [[4.1 * (1 - t) * Z, 'green', ''], [4.1 * t * Z, 'red', 'tax']], last); g.text(`gilt at £${fix(p, 2)}, coupon £${c.toFixed(2)}`, [x0, 120], { size: 14, bold: true, align: 'left', o: last }); g.text(`${fix(pc, 2)}% after tax`, [376, 120], { size: 14, bold: true, c: 'green', align: 'right', o: last }); const S = 57; strip(g, x0, 132, 34, rise >= 0 ? [[rise * S, 'blue', 'rise in price'], [c * (1 - t) * S, 'green', ''], [c * t * S, 'red', 'tax']] : [[Math.max(0, c * (1 - t) + rise) * S, 'green', ''], [-rise * S, 'soft', 'lost', 0.6], [c * t * S, 'red', 'tax']], last); g.text(`matching savings rate ${fix(pc / (1 - t), 2)}%`, [200, 212], { size: 16, bold: true, c: 'yellow', o: last }); }
      }
    },
  },
  '11.7': {
    title: 'Which shares did you sell?',
    beats: [
      { say: 'Two purchases of the same share: 200 at £10, and later 100 at £16. The height is the price paid.' },
      { say: 'For tax they don’t stay apart. All 300 form one pool at their average cost, £12.' },
      { say: 'Sell 150 at £40. Each cost £12, whichever it was, so the gain is 150 times £28: £4,200.' },
      { say: `In ${YR} the first £3,000 of gains is free. The other £1,200 is taxed at 24%, or £288. The part that fits inside the 20% income tax band pays 18%.` },
      { say: 'Sell half in this tax year and half in the next, and each gain is £2,100. Both fit in their own year’s £3,000, so no tax is due.', move: 3.4 },
      { say: 'Buy them back within 30 days, and the sale is matched with that purchase first, before the pool. At the same price the gain is gone, and the old cost stays.' },
      { say: 'Shares bought inside an ISA are not matched. Sold outside and bought back inside, they count as a real sale, up to the ISA’s £20,000 a year.' },
      { say: 'Dividends are taxed as they arrive: £500 a year free, then 10.75% in the 20% band and 35.75% in the 40% band. What is left and put back in adds to the cost.' },
      { say: 'Set the number sold and the price. How many can go before any tax is due?' },
    ],
    controls: [{ id: 'n', label: 'shares sold', min: 10, max: 300, step: 10, value: 110 }, { id: 'p', label: 'price, £', min: 14, max: 45, step: 1, value: 30 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(8), D = at(7) * (1 - last), o = 1 - during(at(7), 0, 0.4) * (1 - last), x0 = 50, X = (n) => x0 + n * 1.08, Y = (p) => 250 - p * 4.6, m = at(1), n = mix(150, v.n, last), p = mix(40, v.p, last), sold = at(2), two = at(4) * (1 - at(5)), back = at(5) * (1 - at(6)) * (1 - last), cost = mix(12, p, back);
      if (o > 0) {
        [0, 10, 20, 30, 40].forEach((t) => { g.line([[x0, Y(t)], [X(300), Y(t)]], { c: 'soft', w: 1, o: o * (t ? 0.25 : 1) }); g.text(`£${t}`, [x0 - 7, Y(t)], { size: 12, c: 'soft', align: 'right', o }); });
        const a = during(at(0), 0, 0.5), b = during(at(0), 0.5, 1); g.rect(X(0), Y(mix(10, 12, m)), 200 * 1.08 * a, Y(0) - Y(mix(10, 12, m)), { c: 'blue', fill: 0.7, w: 0, o }); g.rect(X(200), Y(mix(16, 12, m)), 100 * 1.08 * b, Y(0) - Y(mix(16, 12, m)), { c: 'blue', fill: 0.7 - 0.25 * (1 - m), w: 0, o }); g.text('200 at £10', [X(100), 228], { size: 14, bold: true, o: o * a * (1 - m) }); g.text('100 at £16', [X(250), 228], { size: 14, bold: true, o: o * b * (1 - m) }); g.text('300 at £12', [X(150), 232], { size: 14, bold: true, o: o * m });
        const each = p - cost, gain = n * each, spare = each > 0.01 ? Math.min(n, U.gainFree / each) : n, tx = Math.max(0, gain - U.gainFree), split = at(3) * (1 - two) * (1 - back), H = (Y(cost) - Y(p)) * sold;
        if (two > 0.01) [0, 75].forEach((s, i) => { const xx = X(s) + i * 22 * two; g.rect(xx, Y(12) - H, 75 * 1.08 - 1.5, H, { c: 'green', fill: 0.7, w: 0, o: o * two }); g.text('£2,100', [xx + 40, Y(26)], { size: 14, bold: true, o: o * two }); g.text(['this year', 'next year'][i], [xx + 40, Y(26) + 18], { size: 13, o: o * two }); });
        const one = o * (1 - two); g.rect(X(0), Y(cost) - H, n * 1.08, H, { c: 'yellow', fill: 0.7, w: 0, o: one * (1 - split) }); g.rect(X(0), Y(cost) - H, spare * 1.08, H, { c: 'green', fill: 0.7, w: 0, o: one * split }); g.rect(X(spare), Y(cost) - H, (n - spare) * 1.08, H, { c: 'red', fill: 0.8, w: 0, o: one * split });
        g.line([[X(0), Y(p)], [X(300), Y(p)]], { c: 'ink', w: 2, dash: true, o: o * sold }); g.text(`sold at £${fix(p)}`, [X(300), Y(p) - 12], { size: 13, bold: true, align: 'right', o: o * sold });
        g.text(`gain ${pounds(gain)}`, [x0, 14], { size: 14, bold: true, c: 'yellow', align: 'left', o: o * sold * (1 - two) }); g.text(`taxed ${pounds(tx)}`, [206, 14], { size: 14, bold: true, c: tx > 0.5 ? 'red' : 'green', o: one * at(3) }); g.text(`tax at 24%: ${pounds(0.24 * tx)}`, [X(300), 14], { size: 14, align: 'right', o: one * at(3) });
        g.text('no tax due', [x0, 14], { size: 14, bold: true, c: 'green', align: 'left', o: o * two }); g.text('bought back within 30 days', [x0, 274], { size: 13, bold: true, c: 'pink', align: 'left', o: o * back }); g.text('bought back inside an ISA', [x0, 274], { size: 13, bold: true, c: 'green', align: 'left', o: o * at(6) * (1 - last) });
      }
      if (D > 0) { const k = 0.13, q = during(at(7), 0.4, 1); g.text('dividends of £2,500, in the 40% band', [40, 70], { size: 14, bold: true, align: 'left', o: D }); strip(g, 40, 90, 50, [[500 * k, 'green', 'free'], [(2000 - 715 * q) * k, 'blue', 'kept'], [715 * q * k, 'red', '£715 tax']], D); g.text('£500 free', [40, 158], { size: 13, c: 'green', align: 'left', o: D }); g.text('35.75% of £2,000', [365, 158], { size: 13, c: 'red', align: 'right', o: D * q }); g.text('put back in: £1,785 more cost', [40, 206], { size: 14, c: 'yellow', bold: true, align: 'left', o: D * during(at(7), 0.7, 1) }); }
    },
  },
  '11.8': {
    title: 'What a small yearly fee takes',
    beats: [
      { say: 'Two funds hold the same shares, growing 7% a year. One charges 0.2% a year, the other 1.2%. A fee simply comes off the growth.' },
      { say: `Put £10,000 in each. After 30 years one holds ${pounds(pot(LO, 30))}, the other ${pounds(pot(HI, 30))}.`, move: 3.6 },
      { say: `The dearer fund ends ${fix(behind(30), 1)}% behind the other. Each year multiplies the ratio of the two by 1.058 over 1.068, and that happens 30 times.` },
      { say: `Halfway, after 15 years, it was ${fix(behind(15), 1)}% behind. The money taken early would have gone on growing, and that is lost too.` },
      { say: 'A yearly tax works the same way. Outside an ISA, a 3% dividend taxed at 35.75% costs 1.07% a year, about as much as the dearer fee.' },
      { say: 'Debt compounds against you. £10,000 at 7% costs £700 in a year. Once it is paid off, that £700 is kept, with no tax on it. A 40% taxpayer’s savings would need 11.67% to match.', move: 3.4 },
      { say: 'Set the growth and the dearer fee. Does the share lost depend more on the fee or on the growth?' },
    ],
    controls: [{ id: 'g', label: 'growth, % a year', min: 3, max: 10, step: 0.5, value: 5, format: (x) => x.toFixed(1) }, { id: 'f', label: 'dearer fee, %', min: 0.2, max: 2.5, step: 0.1, value: 1.8, format: (x) => x.toFixed(1) }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), gr = mix(G0, v.g, last), fee = mix(HI, v.f, last), debt = at(5) * (1 - last), o = 1 - during(at(5), 0, 0.4) * (1 - last), top = Math.max(76000, pot(LO, 30, gr) * 1.06), X = to(0, 30, 56, 330), Y = to(0, top, 250, 40), run = Math.max(0.0001, at(1));
      if (o > 0) {
        [0, 10, 20, 30].forEach((t) => g.text(t ? `${t}` : 'year 0', [X(t) + (t ? 0 : 6), 266], { size: 12, c: 'soft', o })); range(0, 9).map((q) => q * (top > 100000 ? 40000 : 20000)).filter((x) => x < top).forEach((t) => { g.line([[56, Y(t)], [330, Y(t)]], { c: 'soft', w: 1, o: o * (t ? 0.25 : 1) }); g.text(t ? `£${t / 1000}k` : '£0', [50, Y(t)], { size: 12, c: 'soft', align: 'right', o }); });
        const curve = (f, c, u) => g.line(range(0, 60).map((i) => [X(i / 2), Y(pot(f, i / 2, gr))]), { c, w: 3, upto: u, o }); curve(LO, 'green', run); curve(fee, 'red', run); g.text('fee 0.2%', [64, 24], { size: 14, bold: true, c: 'green', align: 'left', o: o * at(0) }); g.text(`fee ${fix(fee, 1)}%`, [134, 24], { size: 14, bold: true, c: 'red', align: 'left', o: o * at(0) });
        g.dot([X(0), Y(10000)], { c: 'ink', o: o * at(0) }); const e = during(at(1), 0.8, 1), a = pot(LO, 30, gr), b = pot(fee, 30, gr); g.text(`£${fix(a / 1000, 1)}k`, [336, Y(a)], { size: 13, bold: true, c: 'green', align: 'left', o: o * e }); if (Y(b) - Y(a) > 15) g.text(`£${fix(b / 1000, 1)}k`, [336, Y(b)], { size: 13, bold: true, c: 'red', align: 'left', o: o * e });
        g.line([[X(30), Y(a)], [X(30), Y(b)]], { c: 'yellow', w: 5, o: o * at(2) }); g.text(`after 30 years ${fix(behind(30, fee, gr), 1)}% less`, [64, 52], { size: 14, bold: true, c: 'yellow', align: 'left', o: o * at(2) }); g.line([[X(15), Y(pot(LO, 15, gr))], [X(15), Y(pot(fee, 15, gr))]], { c: 'pink', w: 5, o: o * at(3) }); g.text(`after 15 years ${fix(behind(15, fee, gr), 1)}% less`, [64, 74], { size: 14, bold: true, c: 'pink', align: 'left', o: o * at(3) });
        const d = at(4) * (1 - last); g.line(range(0, 60).map((i) => [X(i / 2), Y(pot(LO + 1.0725, i / 2, gr))]), { c: 'blue', w: 2.5, dash: true, upto: at(4), o: o * d }); g.text('0.2% fee and dividend tax', [64, 96], { size: 13, bold: true, c: 'blue', align: 'left', o: o * d });
      }
      if (debt > 0) { const k = 0.28, q = during(at(5), 0.4, 1), p = during(at(5), 0.4, 0.7); g.text('£10,000 for one year', [40, 50], { size: 14, c: 'soft', align: 'left', o: debt }); g.text('interest on the debt, at 7%', [40, 84], { size: 14, bold: true, align: 'left', o: debt }); strip(g, 40, 98, 36, [[700 * k * p, 'red', '£700']], debt); g.text('savings that keep £700, at 11.67%', [40, 172], { size: 14, bold: true, align: 'left', o: debt }); strip(g, 40, 186, 36, [[700 * k * q, 'green', 'kept £700'], [466.7 * k * q, 'yellow', 'tax £467']], debt); g.line([[40 + 700 * k, 136], [40 + 700 * k, 160]], { c: 'ink', w: 1.5, dash: true, o: debt * q }); }
    },
  },
  '11.9': {
    title: 'What spreading can’t remove',
    beats: [
      { say: 'One share’s yearly return swings by 30%, up or down. That typical swing is its standard deviation. Squared it gives the variance: 900.' },
      { say: 'Now split the money equally over 4 shares. Every share meets every share, so there are 16 squares. On the diagonal each meets itself, and that counts 900.' },
      { say: 'Off the diagonal two shares meet. They move together only a little: a correlation of 0.2. Such a square counts 0.2 times 900, or 180.' },
      { say: 'The variance of the whole is the average of all the squares: 360. Its root is a swing of 19%, not 30%.' },
      { say: 'With 12 shares the diagonal is one square in 12. The average falls to 240, and the swing to 15.5%.', move: 3.4 },
      { say: 'However many are added, the average can’t go below 180. That is a swing of 13.4%. It comes from what all shares have in common.' },
      { say: 'Set the number of shares and their correlation. Which of the two moves the floor?' },
    ],
    controls: [{ id: 'n', label: 'shares', min: 1, max: 20, step: 1, value: 6 }, { id: 'r', label: 'correlation', min: 0, max: 1, step: 0.05, value: 0.5, format: (x) => x.toFixed(2) }],
    draw(g, at, v) {
      g.view(PIX, true); const last = at(6), N = last > 0 ? Math.round(mix(12, v.n, last)) : at(4) > 0 ? Math.round(mix(4, 12, at(4))) : at(1) > 0 ? 4 : 1, rho = mix(0.2, v.r, last), S = 196, x0 = 20, y0 = 46, c = S / N, va = 900 / N + (1 - 1 / N) * 900 * rho, first = at(1) === 0 ? at(0) : 1;
      range(0, N - 1).forEach((i) => range(0, N - 1).forEach((j) => { const me = i === j, o = me ? (N === 1 ? first : Math.max(during(at(1), 0.2, 0.9), 0.15)) : at(2); g.rect(x0 + j * c + 0.7, y0 + i * c + 0.7, c - 1.4, c - 1.4, { c: me ? 'red' : 'blue', fill: me ? 0.85 : 0.15 + 0.7 * rho, w: 0, o }); if (!me && at(1) > 0) g.rect(x0 + j * c + 0.7, y0 + i * c + 0.7, c - 1.4, c - 1.4, { c: 'soft', fill: 0, w: 1, o: 0.35 * during(at(1), 0, 0.4) * (1 - at(2)) }); if (c > 40) g.text(fix(me ? 900 : 900 * rho), [x0 + (j + 0.5) * c, y0 + (i + 0.5) * c], { size: 14, bold: true, o }); }));
      g.text(`${N} share${N > 1 ? 's' : ''}`, [x0, 28], { size: 15, bold: true, align: 'left' });
      const show = at(1) === 0 ? 1 : at(3), tx = 236, B = to(0, 30, 262, 72), sd = Math.sqrt(va), fl = Math.sqrt(900 * rho); g.text('variance', [tx, 62], { size: 13, c: 'soft', align: 'left', o: show }); g.text(fix(va), [tx, 82], { size: 18, bold: true, align: 'left', o: show }); g.text('swing', [tx, 116], { size: 13, c: 'soft', align: 'left', o: show }); g.text(`${fix(sd, 1)}%`, [tx, 136], { size: 18, bold: true, c: 'green', align: 'left', o: show });
      g.rect(330, B(sd), 40, B(0) - B(sd), { c: 'green', fill: 0.75, w: 0, o: show }); g.line([[322, B(0)], [378, B(0)]], { c: 'soft', w: 1.5, o: show }); g.line([[318, B(fl)], [382, B(fl)]], { c: 'yellow', w: 3, dash: true, o: at(5) }); g.text('floor', [tx, 176], { size: 13, c: 'soft', align: 'left', o: at(5) }); g.text(`${fix(fl, 1)}%`, [tx, 196], { size: 18, bold: true, c: 'yellow', align: 'left', o: at(5) });
      g.rect(x0, 256, 11, 11, { c: 'red', fill: 0.85, w: 0, o: at(1) }); g.text('a share with itself', [x0 + 17, 262], { size: 13, align: 'left', o: at(1) }); g.rect(x0, 276, 11, 11, { c: 'blue', fill: 0.6, w: 0, o: at(2) }); g.text('two different shares', [x0 + 17, 282], { size: 13, align: 'left', o: at(2) });
    },
  },
};
