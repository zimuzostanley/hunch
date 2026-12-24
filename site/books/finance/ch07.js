import { int, pick, fmt, shuffle, sample, round, choices, P, X, big, gbp, sum, clean, range, distinct, num, nums, table, par, flawed, PLACES, clock } from './kit.js';

export default { n: 7, title: 'Mobile money', skills: [
  { id: 'ticket-economics', name: 'What one transfer earns', rungs: [
    [1450, 80, (r) => {
      const M = 5 * int(r, 2, 100), f = pick(r, [100, 120, 150, 180, 200, 250, 300]), flat = pick(r, [0, 0.1, 0.2, 0.25, 0.5]), pb = pick(r, [30, 40, 50, 60, 80, 100]), pf = pick(r, [0.05, 0.1, 0.15, 0.2, 0.3]), risk = pick(r, [5, 10, 15, 20]), inc = flat + (M * f) / 10000, cost = pf + (M * (pb + risk)) / 10000, net = inc - cost; if (Math.abs(net) < 0.05 || !clean(net, 4)) return null;
      return nums(`A wallet charges ${P(f / 100)}%${flat ? ` plus ${gbp(flat)}` : ''} on a transfer of ${gbp(M)}. The payout partner takes ${P(pb / 100)}% plus ${gbp(pf)}, and fraud losses run at ${risk} basis points of the amount. Find the net margin in pounds, to 3 decimal places, and in basis points of the amount, to 1 decimal place.`, [['Margin (£)', round(net, 3), 0.0015], ['Margin (bps)', round((10000 * net) / M, 1), 0.2]],
        [`One basis point is 0.01%. Income: $${M} \\times ${f / 10000}${flat ? ` + ${flat}` : ''} = ${X(inc)}$.`, `Costs: $${M} \\times ${(pb + risk) / 10000} + ${pf} = ${X(cost)}$.`, `Margin: $${X(inc)} - ${X(cost)} = ${X(net)}$ pounds.`, `In basis points: $${X(net)} / ${M} \\times 10{,}000 = ${X((10000 * net) / M, 1)}$.`]);
    }],
    [1700, 110, (r) => {
      const f = pick(r, [100, 120, 150, 180, 200, 250]), vc = pick(r, [40, 50, 60, 80, 90]), pf = pick(r, [0.1, 0.15, 0.2, 0.25, 0.3]), M = 5 * int(r, 6, 60), k = int(r, 1, 4), A = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5]), cost = (M * vc) / 10000 + pf, m = (M * f) / 10000 - cost, hole = A + k * cost, n = Math.ceil(hole / m - 1e-9); if (m < 0.08 || n > 60 || Math.abs(hole / m - Math.round(hole / m)) < 0.04) return null;
      return num(`A transfer service spends ${gbp(A)} to win each customer and gives the first ${k > 1 ? `${k} transfers` : 'transfer'} free. After that it charges ${P(f / 100)}%. Every transfer, free or not, costs it ${P(vc / 100)}% plus ${gbp(pf)}. A customer always sends ${gbp(M)}. How many transfers in all, counting free ones, must the customer make before the service is no longer out of pocket?`, n + k,
        [`Cost of one transfer: $${M} \\times ${vc / 10000} + ${pf} = ${X(cost)}$.`, `Hole after the free part: $${A} + ${k} \\times ${X(cost)} = ${X(hole)}$.`, `Each paid transfer earns $${X((M * f) / 10000)} - ${X(cost)} = ${X(m)}$.`, `$${X(hole)} / ${X(m)} = ${X(hole / m, 2)}$, so ${n} paid transfers. With the free ${k > 1 ? 'ones' : 'one'}, ${n + k}.`]);
    }],
  ] },
  { id: 'agent-float', name: 'Cash and float at an agent', rungs: [
    [1300, 60, (r) => {
      const c0 = 50 * int(r, 8, 40), f0 = 50 * int(r, 8, 40), ev = range(4, () => [r() < 0.5 ? 'Cash in' : 'Cash out', 10 * int(r, 3, 40)]), q = pick(r, [0.5, 1, 1.5, 2]); let c = c0, f = f0; for (const [t, x] of ev) { const s = t === 'Cash in' ? 1 : -1; c += s * x; f -= s * x; if (c < 0 || f < 0) return null; } const vol = sum(ev.map((e) => e[1])), com = (q * vol) / 100; if (new Set(ev.map((e) => e[0])).size < 2 || c === c0) return null;
      return nums(`A mobile money agent in ${pick(r, PLACES)} opens with ${gbp(c0)} of cash and ${gbp(f0)} of electronic float. In a cash-in the customer hands over cash and receives e-money. In a cash-out it is the reverse. The agent earns ${q}% of every amount, added to the float. Find closing cash and float.`, [['Cash (£)', c], ['Float (£)', f + com]],
        [`A cash-in raises the agent's cash and lowers its float by the same amount. A cash-out does the opposite.`, `Net effect on cash: ${ev.map(([t, x]) => P(t === 'Cash in' ? x : -x)).join(', ')}. Closing cash ${gbp(c)}.`, `Float before commission: ${gbp(f)}. Cash plus float never changes in a transaction.`, `Commission: $${q / 100} \\times ${vol} = ${X(com)}$, so the float is ${gbp(f + com)}.`], table(['Type', 'Amount (£)'], ev));
    }],
    [1650, 110, (r) => {
      const c0 = 50 * int(r, 3, 12), f0 = 50 * int(r, 3, 12), ev = range(7, () => [r() < 0.5 ? 'Cash in' : 'Cash out', 10 * int(r, 5, 35)]); let c = c0, f = f0, no = 0; const log = []; for (const [t, x] of ev) { const need = t === 'Cash in' ? f : c; if (x > need) { no++; log.push('refused'); continue; } const s = t === 'Cash in' ? 1 : -1; c += s * x; f -= s * x; log.push(`${c}/${f}`); } if (no < 1 || no > 4) return null;
      return nums(`An agent in ${pick(r, PLACES)} opens with ${gbp(c0)} of cash and ${gbp(f0)} of float. Requests arrive in the order below. A request is refused in full if the agent lacks the cash (for a cash-out) or the float (for a cash-in). How many are refused, and how much cash is left at the end?`, [['Refused', no], ['Cash at end (£)', c]],
        [`Cash-in: cash up, float down. Cash-out: cash down, float up. The sum stays ${gbp(c0 + f0)}.`, `Cash/float after each request: ${log.join(', ')}.`, `${no} refused, ${gbp(c)} of cash left.`], table(['Request', 'Amount (£)'], ev));
    }],
  ] },
  { id: 'safeguarding', name: 'Customer money and the trust account', rungs: [
    [1550, 90, (r) => {
      const T = 100 * int(r, 50, 400), dep = 100 * int(r, 10, 90), wd = 100 * int(r, 5, 80), fee = 5 * int(r, 10, 90), p2p = 100 * int(r, 5, 90), dbl = r() < 0.6 ? 10 * int(r, 5, 60) : 0, own = T + dep - wd - fee, bank = T + dep - wd - dbl, mv = bank - own; if (Math.abs(mv) < 20) return null;
      return nums([`A wallet firm keeps customer money in a trust account, and must hold exactly what it owes customers. The two match at the start of the day. After the events below, what is owed to customers, and how much must be moved out of the trust account (negative if money must go in)?`, [['Opening balance', gbp(T)], ['Customers pay in', gbp(dep)], ['Customers withdraw', gbp(wd)], ['Sent between customers', gbp(p2p)], ['Fees charged to wallets', gbp(fee)], dbl && ['Withdrawals paid twice, not recovered', gbp(dbl)]]], [['Owed to customers (£)', own], ['To move out (£)', mv]],
        [`Owed: $${T} + ${dep} - ${wd} - ${fee} = ${own}$. Transfers between customers change nothing in total.`, `In the bank: $${T} + ${dep} - ${wd}${dbl ? ` - ${dbl}` : ''} = ${bank}$. The fees are still there${dbl ? ', but the second payment has gone' : ''}.`, `$${bank} - ${own} = ${mv}$. ${mv > 0 ? 'This is the firm\'s own money and must be swept out.' : 'The firm must top the account up from its own money.'}`]);
    }],
    [1700, 110, (r) => {
      const B = 10 * int(r, 20, 90), kinds = ['settled', 'settled', 'failed', 'pending', 'unknown'], tx = range(5, (i) => [i + 1, 10 * int(r, 2, 18), pick(r, kinds)]), fee = pick(r, [1, 2, 2.5]); if (new Set(tx.map((t) => t[2])).size < 3) return null; const hold = (t) => t[1] + fee, posted = B - sum(tx.filter((t) => t[2] === 'settled').map(hold)), av = posted - sum(tx.filter((t) => t[2] === 'pending' || t[2] === 'unknown').map(hold)); if (av < 0 || av === posted) return null;
      return nums(`A wallet holds ${gbp(B)}. Each of the transfers below costs ${gbp(fee)} on top. A transfer first reserves its amount and fee. If it settles, that money leaves. If it fails, the reserve is released. If it is pending, or timed out with an unknown result, the reserve stays. Find the ledger balance (settled transfers only) and the available balance.`, [['Ledger (£)', posted], ['Available (£)', av]],
        [`Settled: ${tx.filter((t) => t[2] === 'settled').map((t) => P(hold(t))).join(', ') || 'none'}. Ledger balance ${gbp(posted)}.`, `Still reserved: ${tx.filter((t) => ['pending', 'unknown'].includes(t[2])).map((t) => P(hold(t))).join(', ')}.`, `Available: ${gbp(av)}. Releasing an unknown transfer too early risks paying it twice.`], table(['Transfer', 'Amount (£)', 'State'], tx));
    }],
  ] },
] };
