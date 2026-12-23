// Every finance problem, answered a second time from the words and tables the player sees.
// Where possible by another route: running the days, months or shares one at a time, summing
// long streams of cash flows, issuing actual shares, or putting the answer back in.
// Weaker checks: the entries in journal-entries and the kinds of account and event are matched
// to lists written here, and bank-bridge, multiples[0] and anti-dilution[0] are the same sums again.
import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../../site/books/finance.js';
import { seeded } from '../../site/books/kit.js';

// ---------- Tools
const add = (a) => a.reduce((x, y) => x + y, 0), upTo = (n) => [...Array(n).keys()], near = (a, b, tol) => Math.abs(a - b) <= tol;
const plain = (s) => String(s).replace(/\{,\}/g, '').replace(/(\d),(?=\d{3})/g, '$1').replace(/−/g, '-').replace(/£/g, '');
const all = (s) => (plain(s).match(/(?<![\w.)])-?\d+(?:\.\d+)?|(?<=[-(])\d+(?:\.\d+)?/g) || []).map(Number);
const rows = (q) => q.show.table.rows.map((r) => r.map((c) => (typeof c === 'number' || /^[−-]?£?[\d,.]+$/.test(c) ? Number(plain(c)) : c)));
/** Numbers in the row of a fact table whose name matches; empty when there is no such row. */
const fact = (q, re) => { const r = q.show.table.rows.filter((x) => re.test(x[0])); assert.ok(r.length < 2, `two rows match ${re}`); return r.length ? all(r[0][1]) : []; };
const bisect = (f, lo, hi) => { const s = Math.sign(f(lo)); for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (Math.sign(f(m)) === s) lo = m; else hi = m; } return (lo + hi) / 2; };
/** Repeat a step until it settles. */
const settle = (f, x) => { for (let i = 0; i < 400; i++) x = f(x); return x; };
const got = (q) => (q.kind === 'nums' ? q.fields.map((f) => f.answer) : [q.answer]);

const seen = new Set(), skills = Object.fromEntries(book.chapters.flatMap((c) => c.skills).map((s) => [s.id, s]));
/** fn gives the expected answers, or true when it has checked the answer itself. */
function check(id, rung, fn, draws = Number(process.env.DRAWS) || 60) {
  seen.add(`${id}[${rung}]`);
  test(`${id}[${rung}]`, () => {
    for (let i = 1; i <= draws; i++) {
      const r = seeded(i * 977 + rung); let q; do q = skills[id].rungs[rung][2](r); while (!q);
      const want = fn(q, all(q.ask), got(q)), say = `${q.ask}\n${JSON.stringify(q.show ?? q.lines ?? '')}\nwanted ${want}, book says ${JSON.stringify(q.kind === 'nums' ? q.fields : q.answer ?? q.right)}`;
      if (typeof want === 'boolean') { assert.ok(want, say); continue; }
      const have = q.kind === 'nums' ? q.fields : [q]; assert.equal(want.length, have.length, say);
      want.forEach((w, k) => assert.ok(near(w, have[k].answer, Math.max(have[k].near ?? 0, 1e-4)), say));
    }
  });
}

// ---------- 1. The ledger
const ENTRY = [[/supplier's old invoice/, 'Debit Accounts payable, credit Cash'], [/cash for a year of service/, 'Debit Cash, credit Deferred revenue'], [/bills a customer/, 'Debit Accounts receivable, credit Service revenue'], [/year of insurance in advance/, 'Debit Prepaid insurance, credit Cash'], [/customer it billed last month/, 'Debit Cash, credit Accounts receivable'], [/wages earned/, 'Debit Wages expense, credit Wages payable'], [/borrows/, 'Debit Cash, credit Loan payable'], [/buys a van/, 'Debit Vehicles, credit Cash'], [/paid for in advance/, 'Debit Deferred revenue, credit Service revenue'], [/uses up one month/, 'Debit Insurance expense, credit Prepaid insurance']];
check('journal-entries', 0, (q) => { const hit = ENTRY.filter(([s]) => s.test(q.ask)); return hit.length === 1 && hit[0][1] === q.options[q.right]; }, 100);
const cashIn = /Owners put|Bank lends|sold for cash|Cash received|Customer pays/, cashOut = /bought for cash|Rent for the month|Wages paid|insurance paid|Supplier paid/, owe = /Bank lends|on credit$|Cash received|not paid$/, earn = /Owners put|Service sold/, spend = /Rent for the month|Wages paid|Power bill/;
check('accounting-equation', 0, (q, [c, o, l]) => { for (const [e, x] of rows(q)) { if (cashIn.test(e)) c += x; if (cashOut.test(e)) c -= x; if (owe.test(e) && !/^Service/.test(e)) l += x; if (/^Supplier/.test(e)) l -= x; } const eq = all(q.ask)[0] + o - all(q.ask)[2] + add(rows(q).map(([e, x]) => (earn.test(e) ? x : spend.test(e) ? -x : 0))); return [c, l, eq]; });
check('accounting-equation', 1, (q, [, n, y, bill, coll, old, rent, pay, due]) => { let cash = 0, profit = 0; for (let i = 0; i < n; i++) { cash += y; profit += y / 12; } profit += bill - rent / 3 - pay; cash += coll + old - rent - (pay - due); return [profit, cash]; });
const DEBIT = /receivables|Equipment|Prepaid|Stock|expense/;
check('trial-balance', 0, (q) => [-add(rows(q).map(([n, x]) => (DEBIT.test(n) ? x : -x)))]);
check('trial-balance', 1, (q, a) => { const v = a.slice(0, 5), T = a[5], fits = new Set(); v.forEach((x, i) => upTo(3).forEach((k) => { const s = String(x), t = Number(s.slice(0, k) + s[k + 1] + s[k] + s.slice(k + 2)); if (t !== x && t > 999 && add(v) - v[i] + t === T) fits.add(t); })); assert.equal(fits.size, 1); return [...fits]; });

// ---------- 2 and 3
check('cash-from-profit', 0, (q, [ni, open]) => { const t = q.show.table.rows, get = (re) => { const r = t.find((x) => re.test(x[0])); if (!r) return 0; return all(r[1])[0] * (/down/.test(r[1]) ? -1 : 1); }; const o = ni + get(/Depr/) - get(/Receiv/) - get(/Stock/) + get(/Payab/) + get(/Deferred/); return [o, open + o - get(/Equip/) + get(/New borr/) - get(/repaid/)]; });
check('cash-from-profit', 1, (q) => { const [S] = fact(q, /Price/), [n] = fact(q, /Written/), [t] = fact(q, /Tax/), year = (cost, op, inv) => { const pre = 1e5 - cost, tax = (pre * t) / 100; return [pre - tax, 1e5 - op - tax, 1e5 - op - tax - inv]; }, a = year(S / n, 0, S), b = year(S, S, 0); return a.map((x, i) => x - b[i]); });
check('working-capital', 0, (q, [s, c, stock, owed, owes]) => [365 * (stock / c + owed / s - owes / c)]);
check('working-capital', 1, (q, a) => { const [S, w, m] = a, C = /no cash/.test(q.ask) ? 0 : a[3]; return [100 * bisect((g) => C + (S * (1 + g) * m) / 100 - ((S * (1 + g) - S) * w) / 100, 0, 5)]; });
check('npv-irr', 0, (q, [c, rate]) => { let v = 0; for (const [, x] of rows(q).reverse()) v = (v + x) / (1 + rate / 100); return [v - c]; });
check('npv-irr', 1, (q, [A, B, C], [a, b]) => a < b && [a, b].every((x) => near(-A + B / (1 + x / 100) - C / (1 + x / 100) ** 2, 0, 1e-3)));
/** Present value of a stream that starts next year at x and grows for ever. */
const stream = (x, g, W) => { let v = 0, k = 1; for (let t = 0; t < 4000; t++) { k /= 1 + W / 100; v += x * k; x *= 1 + g / 100; } return v; };
check('growth-and-value', 0, (q, [f1, f2, g, R, D, sh]) => { const q1 = 1 + R / 100, v = (f1 + stream(f2, g, R)) / q1; return [(v + (/net debt/.test(q.ask) ? -D : D)) / sh]; });
check('growth-and-value', 1, (q, [N, k, W, g1, g2]) => [g1, g2].map((g) => stream(N - (N * g) / k, g, W)));
check('growth-and-value', 2, (q, [V, N, k, W], [g]) => near(stream(N - (N * g) / k, g, W), V, V * 1e-5));
check('multiples', 0, (q, [sh, p, D, C, eb, da, i, t]) => [(sh * p + D - C) / eb, (sh * p) / ((eb - da - i) * (1 - t / 100))]);
check('multiples', 1, (q, [sh, p, E, B, i, t]) => { const pre = E / (1 - t / 100), ni = (pre - (B * i) / 100) * (1 - t / 100), e = ni / (sh - B / p); return [e, p / e]; });
check('valuation-argument', 0, (q) => {
  const [f] = all(q.ask), [W, g, D, C, S, o] = all(q.claim), L = q.lines.map(plain), last = (s) => Number(s.match(/([\d.]+)\$[^$]*$/)[1]), V = stream(f * (1 + g / 100), g, W), E = V - D + C;
  return q.bad === [near(last(L[0]), f * (1 + g / 100), 0.006), near(last(L[1]), V, 0.06), /comes off/.test(L[2]), near(last(L[3]), E, 0.06), near(last(L[4]), E / (S + o), 0.006)].indexOf(false);
}, 120);

// ---------- 4 and 5
check('retention-and-payback', 0, (q, [S, up, cut, gone, fresh, burn]) => [100 - (100 * (cut + gone)) / S, 100 + (100 * (up - cut - gone)) / S, burn / (up + fresh - cut - gone)]);
check('retention-and-payback', 1, (q, a, [k, ratio, need]) => { const [cac] = fact(q, /Cost/), [fee] = fact(q, /fee/), [gm] = fact(q, /margin/), [c] = fact(q, /churn/), goal = Number(q.ask.match(/ratio (\d)/)[1]), m = (fee * gm) / 100, life = (ch) => { let v = 0, left = 1; for (let i = 0; i < 6000; i++) { v += m * left; left *= 1 - ch / 100; } return v / cac; }; return near(m * k, cac, 1e-6) && near(life(c), ratio, 0.006) && near(life(need), goal, 0.04); });
check('quality-of-earnings', 0, (q, [a, b, ocf, cx, sbc]) => { const g = (100 * (b - a)) / a; return [g + (100 * (ocf - cx)) / b, g + (100 * (ocf - cx - sbc)) / b]; });
check('quality-of-earnings', 1, (q, a) => { const [r1] = fact(q, /Revenue last/), [p1] = fact(q, /profit last/), [r2] = fact(q, /Revenue this/), [p2] = fact(q, /profit this/), goal = Number(q.ask.match(/margin of (\d+)%/)[1]), at = (r) => p1 + ((p2 - p1) * (r - r1)) / (r2 - r1); return [100 * (at(1) - at(0)), bisect(at, 0, 1e5), bisect((r) => at(r) - (goal * r) / 100, 0, 1e5)]; });
check('buying-a-business', 0, (q, [p, own, car, dep, once, mg, m]) => { const e = p + own + car + dep - mg + (/grant/.test(q.ask) ? -once : once); return [e, e * m]; });
check('buying-a-business', 1, (q, [m, hold]) => { const g = (re) => fact(q, re)[0] ?? 0, v = m * g(/EBITDA/) - g(/^Debt/) - g(/Deferred/) + g(/^Cash/) - g(/^Normal/) + g(/^Working/); return [v, v - (v * hold) / 100]; });
check('runway', 0, (q, [R, C, g]) => { let n = 0; while (R < C) { R *= 1 + g / 100; n++; } return [n]; });
check('runway', 1, (q, [C, R, k]) => { let n = 0, L = 0; while (R < C) { L += C - R; R += k; n++; } return [n, L]; });
check('safes', 0, (q) => { const [i1, c1] = fact(q, /First/), [i2, c2] = fact(q, /Second/), [I, pre] = fact(q, /Round/), F = 1e6, T = settle((t) => F + (t * i1) / (c1 * 1000) + (t * i2) / (c2 * 1000), F), fresh = I / (pre / T), tot = T + fresh; return [(100 * F) / tot, (100 * T * i1) / (c1 * 1000) / tot]; });
check('safes', 1, (q) => { const [F] = fact(q, /Founders/), [i, c] = fact(q, /SAFE/), [I, pre] = fact(q, /Round/), [th] = fact(q, /pool/), T = settle((t) => F + (t * i) / (c * 1000), F), pool = settle((p) => (th / 100) * (T + p + (I * (T + p)) / pre), 0), price = pre / (T + pool); return [(100 * F) / (T + pool + I / price), price]; });
check('caps-discounts-pools', 0, (q) => { const [I] = fact(q, /Note/), [cap] = fact(q, /Cap/), [d] = fact(q, /Disc/), [S] = fact(q, /Shares/), [pre] = fact(q, /Pre/), p = Math.min(cap / S, (pre / S) * (1 - d / 100)); return [p, I / p]; });
check('caps-discounts-pools', 1, (q, [S, I, V, th, , VB]) => { const pool = settle((p) => (th / 100) * (S + p + (I * (S + p)) / V), 0); return [V / (S + pool), VB / S]; });

// ---------- 6. Exits
check('preference-waterfall', 0, (q, [L, a, m, E, D]) => { const left = E - (/bank loan/.test(q.ask) ? D : 0), x = Math.max(Math.min(left, m * L), (left * a) / 100); return [x, left - x]; });
check('preference-waterfall', 1, (q, [LA, a, LB, b, , E], ans) => {
  const senior = /B is paid before A/.test(q.ask), pay = (ca, cb) => { let left = E; const out = { A: 0, B: 0 }, claims = [...(cb ? [] : [['B', LB]]), ...(ca ? [] : [['A', LA]])]; if (senior) for (const [k, L] of claims) { out[k] = Math.min(left, L); left -= out[k]; } else { const w = add(claims.map((c) => c[1])), s = w > left ? left / w : 1; for (const [k, L] of claims) out[k] = L * s; left -= w * s; } const units = 100 - a - b + (ca ? a : 0) + (cb ? b : 0), each = left / units; if (ca) out.A = a * each; if (cb) out.B = b * each; return [out.A, out.B]; };
  const calm = [0, 1, 2, 3].map((m) => [m & 1, m >> 1]).filter(([x, y]) => pay(x, y)[0] >= pay(1 - x, y)[0] && pay(x, y)[1] >= pay(x, 1 - y)[1]); assert.equal(calm.length, 1); const [x, y] = pay(...calm[0]); assert.ok(near(add(ans), E, 0.03)); return [x, y, E - x - y];
}, 120);
const part = (E, L, a, m, c) => { let own = Math.min(E, m * L); own = Math.min(own + ((E - own) * a) / 100, c * L); return Math.max(own, (E * a) / 100); };
check('participation', 0, (q, [L, a, m, c, , , , E]) => [part(E, L, a, m, c), E - part(E, L, a, m, c)]);
check('participation', 1, (q, [L, a, m, c]) => [bisect((E) => part(E, L, a, m, c) - c * L + 1e-7, 0, 5000), bisect((E) => part(E, L, a, m, c) - c * L - 1e-7, 0, 5000)]);
check('anti-dilution', 0, (q) => { const [old] = fact(q, /Old/), [N] = fact(q, /All shares/), [n, p] = fact(q, /New/); return [(old * (N + (n * p) / old)) / (N + n), p]; });
check('anti-dilution', 1, (q) => { const [com] = fact(q, /Founders/), [inv, old] = fact(q, /Investor/), [n, p] = fact(q, /Down/), money = inv * old, N = com + inv, cp = (old * N + n * p) / (N + n); return [cp, p].map((c) => (100 * com) / (com + money / c + n)); });
check('vesting-and-offers', 0, (q, a) => { const G = a[0], sale = /more months vest/.test(q.ask), mo = sale ? a[3] : a[2], extra = sale ? a[2] : 0; let v = 0; for (let k = 1; k <= mo; k++) if (k === 12) v = G / 4; else if (k > 12 && v < G) v += G / 48; return [Math.min(G, v + (extra * G) / 48)]; });
check('vesting-and-offers', 1, (q, [y]) => { const [s1] = fact(q, /large firm/), [s2] = fact(q, /start-up/), [p] = fact(q, /Chance/), [E] = fact(q, /Sale price/), [d] = fact(q, /Dilution/), won = (x) => (x / 100) * (1 - d / 100) * E * 1000; return [bisect((x) => y * s2 + (p / 100) * won(x) - y * s1, 0, 100)]; });

// ---------- 7 and 8
check('ticket-economics', 0, (q) => { const m = plain(q.ask).match(/charges ([\d.]+)%(?: plus ([\d.]+))? on a transfer of (\d+)\. .*takes ([\d.]+)% plus ([\d.]+), .*at (\d+) basis/).slice(1).map((x) => Number(x ?? 0)), [f, flat, M, pb, pf, risk] = m, net = flat + (M * f) / 100 - pf - (M * pb) / 100 - (M * risk) / 10000; return [net, (net / M) * 10000]; });
check('ticket-economics', 1, (q) => { const m = plain(q.ask).match(/spends ([\d.]+) .*first (?:(\d+) transfers|transfer) free\. After that it charges ([\d.]+)%.*costs it ([\d.]+)% plus ([\d.]+)\. .*sends (\d+)/), [A, k, f, c, pf, M] = m.slice(1).map((x) => Number(x ?? 1)); let bal = -A, n = 0; while (bal < -1e-9) { n++; bal -= (M * c) / 100 + pf; if (n > k) bal += (M * f) / 100; } return [n]; });
check('agent-float', 0, (q, [c, f, pc]) => { for (const [t, x] of rows(q)) { const s = t === 'Cash in' ? x : -x; c += s; f += (x * pc) / 100 - s; } return [c, f]; });
check('agent-float', 1, (q, [c, f]) => { let no = 0; for (const [t, x] of rows(q)) { if (t === 'Cash in') { if (f < x) no++; else { f -= x; c += x; } } else if (c < x) no++; else { c -= x; f += x; } } return [no, c]; });
check('safeguarding', 0, (q) => { const g = (re) => fact(q, re)[0] ?? 0, owed = g(/Opening/) + g(/pay in/) - g(/withdraw$/) - g(/Fees/), bank = g(/Opening/) + g(/pay in/) - g(/withdraw$/) - g(/twice/); return [owed, bank - owed]; });
check('safeguarding', 1, (q, [B, fee]) => { let led = B, held = 0; for (const [, x, s] of rows(q)) { if (s === 'settled') led -= x + fee; else if (s !== 'failed') held += x + fee; } return [led, led - held]; });
check('cross-rates', 0, (q, [b1, s1, b2, s2, M]) => { const back = /GBP does a customer/.test(q.ask); return [back ? M / s2 / s1 : M * b1 * b2]; });
check('cross-rates', 1, (q, [u, x, fee, M, rate]) => { const worth = ((M - fee) * rate) / x / u; return [10000 * (1 - rate / x / u), (10000 * (M - worth)) / M]; });
const quotes = (s) => [...plain(s).matchAll(/Provider [AB] takes (?:an? )?(no fee|zero fee|[\d.]+)[^%]*? ([\d.]+)% below/g)].map((m) => [/fee/.test(m[1]) ? 0 : +m[1], +m[2]]);
const lands = (M, [f, s]) => (M - f) * (1 - s / 100);
check('fee-against-spread', 0, (q, [M]) => { const t = quotes(q.ask); assert.equal(t.length, 2); return t.map((x) => M - lands(M, x)); });
check('fee-against-spread', 1, (q) => { const [A, B] = quotes(q.ask); return [bisect((M) => lands(M, A) - lands(M, B), 10, 5000)]; });
check('corridor-inventory', 0, (q, [D, sd, h, z, i]) => { let m = 0, v = 0; for (let k = 0; k < h * 4; k++) { m += D / 4; v += (sd * sd) / 4; } const B = m + z * Math.sqrt(v); return [B, (B * i) / 100]; });
check('corridor-inventory', 1, (q) => { const [a, ra] = fact(q, /First/), [b, rb] = fact(q, /Second/), [s, rs] = fact(q, /Taken/), [rm] = fact(q, /Market/), units = a * ra + b * rb, each = (a + b) / units, out = s * rs; return [s - out * each, (units - out) * (1 / rm - each)]; });

// ---------- 9 and 10
check('settlement-stack', 0, (q, [rev, V, card, on, off, gas, n]) => { const p = V * (rev - card - on - off) * 1e-4 - gas / (/one transfer\./.test(q.ask) ? 1 : n); return [p, (p / V) * 1e4]; });
check('settlement-stack', 1, (q, [V]) => { const [u, a] = fact(q, /Pounds/), [gas] = fact(q, /Network/), [n, b] = fact(q, /to naira/), [bank] = fact(q, /Bank/), coins = V * (u - (u * a) / 100) - gas, per = (coins * (n - (n * b) / 100)) / V; return [per, 1e4 * (per / bank - 1)]; });
check('rolling-reserves', 0, (q, [pc, h]) => { const t = rows(q); let held = 0, paid = 0; t.forEach(([, v], i) => { held += (v * pc) / 100; paid = i >= h ? (t[i - h][1] * pc) / 100 : 0; held -= paid; }); return [held, paid]; });
check('rolling-reserves', 1, (q) => { const [v] = fact(q, /Card/), [pc, d] = fact(q, /Reserve/), [s] = fact(q, /rest/), [i] = fact(q, /Cost/); let out = 0; for (let k = 0; k < 500; k++) { out += v; if (k >= s) out -= v * (1 - pc / 100); if (k >= d) out -= (v * pc) / 100; } return [out, (1e4 * out * i) / 100 / (365 * v)]; });
check('losses-against-margin', 0, (q, [m, V]) => { const fee = Number((q.ask.match(/£(\d+) penalty/) || [0, 0])[1]); let n = 0, x = -(V + fee); while (x < -1e-9) { x += (V * m) / 1e4; n++; } return [n]; });
check('losses-against-margin', 1, (q) => { const [V] = fact(q, /Size/), [g] = fact(q, /Margin/), fee = fact(q, /Penalty/)[0] ?? 0, rate = Number(q.ask.match(/is ([\d.]+)%/)[1]), avg = (p) => ((100 - p) * g - p * (V + fee)) / 100; return [bisect(avg, 0, 100), avg(rate)]; });
check('bitcoin-exposure', 0, (q) => { const [V] = fact(q, /Transfer/), [m] = fact(q, /Margin/), [h] = fact(q, /Bitcoin/), [vol] = fact(q, /volatility/), z = Number(q.ask.match(/falls by ([\d.]+) SD/)[1]), sd = Math.sqrt((vol * vol * h) / 8760), coins = V * (1 - (z * sd) / 100); return [sd, V + (V * m) / 1e4 - V - (V - coins)]; });
check('bank-bridge', 0, (q) => { const g = (re) => fact(q, re)[0], e = g(/in the ledger$/) + g(/^Payouts/) - g(/^Deposits/) - g(/charge/); return [e, g(/statement/) - e]; });
check('bank-bridge', 1, (q) => { let late = 0, n = 0, net = 0; for (const [t, l, b] of rows(q).map((r) => r.map((x) => (x === 'none' ? 0 : x)))) { if (t > '22:00' && !b) late += l; else if (l !== b) { n++; net += b - l; } } return [late, n, net]; });
check('correcting-entries', 0, (q, [w]) => { const s = plain(q.ask), a = s.match(/deposit of (\d+) was posted as (\d+)/), b = s.match(/withdrawal of (\d+) was posted twice/), c = s.match(/an? (\d+) fee was added/); return [w + (a ? a[1] - a[2] : 0) + (b ? +b[1] : 0) - (c ? 2 * c[1] : 0)]; });
const mins = (s) => { const [h, m] = s.split(':').map(Number); return 60 * h + m; };
const clocks = (q) => [...q.ask.matchAll(/\d\d:\d\d/g)].map((m) => mins(m[0])), money = (q) => [...plain(q.ask).matchAll(/([\d.]+)k/g)].map((m) => +m[1]), leads = (q) => 60 * Number(q.ask.match(/takes (\d+) hour/)[1]);
/** The minute at which the balance first reaches the floor. */
const empty = (B, floor, t, rate) => { while (B > floor + 1e-6) { B -= rate(t) / 60; t++; } return t; };
check('prefund-clock', 0, (q, _, [ans]) => { const [t] = clocks(q), [B, use, floor = 0] = money(q); return mins(ans) === empty(B, floor, t, () => use) - leads(q); });
check('prefund-clock', 1, (q, _, [ans]) => { const [t, t1, t2] = clocks(q), [B, a, b, c] = money(q); return mins(ans) === empty(B, 0, t, (x) => (x < t1 ? a : x < t2 ? b : c)) - leads(q); });

// ---------- 11. Tax by the rate on each slice of pay, with the lost allowance built into the 60% slice
const slices = (y, bands) => add(bands.map(([lo, hi, p]) => (Math.max(0, Math.min(y, hi) - lo) * p) / 100));
const tax = (y) => slices(y, [[12570, 50270, 20], [50270, 100000, 40], [100000, 125140, 60], [125140, 1e9, 45]]), ni = (y) => slices(y, [[12570, 50270, 8], [50270, 1e9, 2]]), keep = (y) => y - tax(y) - ni(y);
check('income-tax-and-ni', 0, (q, [y]) => [tax(y), ni(y)]);
check('income-tax-and-ni', 1, (q, [a, b, d]) => { assert.equal(b - a, d); return [keep(b) - keep(a), 100 - (100 * (keep(b) - keep(a))) / d]; });
check('pension-contributions', 0, (q, [y, x]) => { const c = keep(y) - keep(y - x); return [c, x / c]; });
check('pension-contributions', 1, (q) => { const g = (re) => fact(q, re)[0]; let own = g(/Full/); for (let y = g(/Falls/); y < g(/^Income/) && own > g(/Minimum/); y += 1000) own -= 500; const pots = [own, g(/3 years/), g(/2 years/), g(/last year/)]; let over = 0; for (let i = 0; i < g(/Paid/); i += 500) { const k = pots.findIndex((x) => x > 0); if (k < 0) over += 500; else pots[k] -= 500; } return [over, pots[3]]; });
check('savings-and-gilts', 0, (q, [p, c, face, t], [, s]) => { const end = face + c - (c * t) / 100, r = (100 * (end - p)) / p; assert.ok(near(p + (p * s * (100 - t)) / 1e4, end, 0.03)); return [r, r / (1 - t / 100)]; });
check('savings-and-gilts', 1, (q, a) => { const [N, tin, g, free, out] = a, gross = bisect((x) => x - (x * tin) / 100 - N, 0, 1e6), pot = gross * g; return [N * g, (pot * free) / 100 + (pot * (100 - free) * (100 - out)) / 1e4]; });
check('share-pooling', 0, (q, [n1, p1, n2, p2, s, p3, ex, t]) => { let gain = 0; const pool = [...Array(n1).fill(p1), ...Array(n2).fill(p2)], each = add(pool) / pool.length; for (let i = 0; i < s; i++) gain += p3 - each; return [gain, (Math.max(0, gain - ex) * t) / 100]; });
check('share-pooling', 1, (q) => { const [n1, p1] = fact(q, /first/), [n2, p2] = fact(q, /later/), [p] = fact(q, /Price/), [ex] = fact(q, /gain/), [room] = fact(q, /Room/), each = (n1 * p1 + n2 * p2) / (n1 + n2); let n = 0; while (n < n1 + n2 && (n + 1) * (p - each) <= ex + 1e-9 && (n + 1) * p <= room) n++; return [n, n * (p - each)]; });

test('every rung is checked', () => { for (const s of Object.values(skills)) s.rungs.forEach((_, i) => assert.ok(seen.has(`${s.id}[${i}]`), `${s.id}[${i}]`)); });
