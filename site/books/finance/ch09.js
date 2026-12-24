import { int, pick, fmt, shuffle, sample, round, choices, P, X, big, gbp, sum, clean, range, distinct, num, nums, table, par, flawed, PLACES, clock } from './kit.js';

export default { n: 9, title: 'USDT and Bitcoin settlement', skills: [
  { id: 'settlement-stack', name: 'Costs along a stablecoin route', rungs: [
    [1500, 90, (r) => {
      const V = 100 * int(r, 2, 50), rev = 10 * int(r, 12, 30), card = 10 * int(r, 0, 9), on = 5 * int(r, 2, 12), off = 5 * int(r, 2, 16), gas = pick(r, [0.5, 1, 1.2, 1.5, 2, 3]), n = pick(r, [1, 2, 5, 10, 20]), bps = rev - card - on - off, net = (V * bps) / 10000 - gas / n; if (Math.abs(bps) < 10 || Math.abs(net) < 0.1) return null;
      return nums(`A firm earns ${rev} basis points on a ${gbp(V)} transfer. Collecting the money costs ${card} bps, buying USDT ${on} bps and selling it for local currency ${off} bps. Each blockchain transaction costs ${gbp(gas)} and carries ${n === 1 ? 'one transfer' : `${n} transfers of this size`}. Find the net profit in pounds on one transfer, to 2 decimal places, and in basis points, to 1 decimal place.`, [['Profit (£)', round(net, 2), 0.011], ['Profit (bps)', round((10000 * net) / V, 1), 0.3]],
        [`Percentage part: $${rev} - ${card} - ${on} - ${off} = ${bps}$ bps, or $${X((V * bps) / 10000)}$ pounds.`, `Network fee per transfer: $${gas} / ${n} = ${X(gas / n)}$.`, `Profit: $${X((V * bps) / 10000)} - ${X(gas / n)} = ${X(net, 3)}$ pounds.`, `$${X(net, 3)} / ${V} \\times 10{,}000 = ${X((10000 * net) / V, 1)}$ bps.`]);
    }],
    [1800, 120, (r) => {
      const V = 100 * int(r, 2, 30), u = round(1.2 + 0.01 * int(r, 0, 20), 2), a = 5 * int(r, 2, 14), gas = pick(r, [1, 2, 3, 5]), ng = 10 * int(r, 140, 165), b = 5 * int(r, 2, 20), dir = Math.round((u * ng * (1 - int(r, 100, 400) / 10000)) / 5) * 5, usdt = V * u * (1 - a / 10000) - gas, got = usdt * ng * (1 - b / 10000), eff = got / V, gain = (10000 * (eff - dir)) / dir;
      return nums([`${gbp(V)} can go to Lagos through USDT or through a bank. Find the naira per pound that the USDT route delivers, to the nearest whole number, and its advantage over the bank in basis points (negative if worse).`, [['Pounds to USDT', `${u} less ${P(a / 100)}%`], ['Network fee', `${gas} USDT`], ['USDT to naira', `${fmt(ng)} less ${P(b / 100)}%`], ['Bank, all in', `${fmt(dir)} naira per £`]]], [['Naira per pound', round(eff, 0), 1.1], ['Advantage (bps)', round(gain, 0), 7]],
        [`USDT bought: $${V} \\times ${u} \\times ${X(1 - a / 10000)} = ${X(usdt + gas, 2)}$. After the network fee: $${X(usdt, 2)}$.`, `Sold: $${X(usdt, 2)} \\times ${ng} \\times ${X(1 - b / 10000)} = ${big(round(got, 0))}$ naira.`, `Per pound: $${big(round(got, 0))} / ${V} = ${X(eff, 1)}$.`, `Against the bank: $${X(eff, 1)} / ${dir} - 1 = ${X(gain / 10000, 4)}$, about ${P(gain, 0)} bps.`]);
    }],
  ] },
  { id: 'rolling-reserves', name: 'Rolling reserves and money in transit', rungs: [
    [1500, 90, (r) => {
      const n = 6, pc = pick(r, [5, 8, 10, 15, 20]), h = pick(r, [2, 3]), v = range(n, () => 10 * int(r, 4, 60)), end = sum(v.slice(n - h)), out = v[n - h - 1];
      return nums(`A card processor keeps back ${pc}% of each month's sales and pays it out exactly ${h} months later: the part kept in month 1 is paid at the end of month ${h + 1}. Sales are below, in £ thousand. After the payment at the end of month ${n}, how much is still kept back? And how much of the reserve was paid out in month ${n}? Answer in £ thousand.`, [['Kept back', (pc * end) / 100], ['Paid in the last month', (pc * out) / 100]],
        [`At the end of month ${n} the parts kept in months ${range(h, (i) => n - h + 1 + i).join(', ')} are still held.`, `$${pc / 100} \\times (${v.slice(n - h).join(' + ')}) = ${X((pc * end) / 100)}$.`, `Month ${n} pays out what was kept in month ${n - h}: $${pc / 100} \\times ${out} = ${X((pc * out) / 100)}$.`], table(['Month', 'Sales (£k)'], v.map((x, i) => [i + 1, x])));
    }],
    [1750, 110, (r) => {
      const v = int(r, 2, 40), pc = pick(r, [5, 8, 10, 15]), d = pick(r, [60, 90, 120, 180]), s = int(r, 1, 5), i = pick(r, [8, 10, 12, 15, 18, 20]), res = (v * pc * d) / 100, tr = v * s * (1 - pc / 100), W = res + tr, cost = (W * i) / 100, bps = (10000 * cost) / (v * 365);
      return nums([`A card processor holds back part of each day's sales as a reserve and pays the rest a little later. The firm pays its own customers out at once, so it must finance both. Once this is steady, how much is tied up, in £ thousand, and what does it cost in basis points of sales? Use 365 days. Give 1 decimal place.`, [['Card sales', `${gbp(v)}k a day`], ['Reserve', `${pc}% for ${d} days`], ['The rest arrives after', `${s} day${s > 1 ? 's' : ''}`], ['Cost of money', `${i}% a year`]]], [['Tied up (£k)', round(W, 1), 0.11], ['Cost (bps)', round(bps, 1), 0.2]],
        [`Reserve: ${d} days of $${pc / 100} \\times ${v}$ is $${X(res)}$.`, `On its way: ${s} day${s > 1 ? 's' : ''} of $${X(1 - pc / 100)} \\times ${v}$ is $${X(tr)}$. Together $${X(W)}$.`, `Yearly cost: $${i / 100} \\times ${X(W)} = ${X(cost, 3)}$. Yearly sales: $365 \\times ${v} = ${365 * v}$.`, `$${X(cost, 3)} / ${365 * v} \\times 10{,}000 = ${X(bps, 1)}$ bps. Volume cancels, so growth does not lower it.`]);
    }],
  ] },
  { id: 'losses-against-margin', name: 'Losses against a thin margin', rungs: [
    [1450, 60, (r) => {
      const V = 50 * int(r, 2, 40), m = 5 * int(r, 4, 50), fee = 5 * int(r, 0, 6), gain = (V * m) / 10000, loss = V + fee, n = Math.ceil(loss / gain - 1e-9); if (Math.abs(loss / gain - Math.round(loss / gain)) < 0.03 && !clean(loss / gain, 0)) return null; const what = pick(r, ['gift cards', 'airtime', 'stablecoins', 'remittances', 'game credits']);
      return num(`A firm sells ${what} by card at a net margin of ${m} basis points. Every sale is ${gbp(V)}. When a card holder reverses a payment, the firm loses the whole ${gbp(V)}${fee ? ` and pays a ${gbp(fee)} penalty` : ''}. How many good sales does it take to pay for one reversal?`, n,
        [`Margin on one sale: $${V} \\times ${m / 10000} = ${X(gain)}$ pounds.`, `Loss on a reversal: ${gbp(loss)}.`, `$${loss} / ${X(gain)} = ${X(loss / gain, 2)}$${clean(loss / gain, 0) ? '' : `, so ${fmt(n)}`}. A thin margin makes each loss very expensive.`]);
    }],
    [1700, 100, (r) => {
      const m = 10 * int(r, 6, 40), V = 50 * int(r, 2, 40), fee = 5 * int(r, 0, 5), g = (V * m) / 10000, q = g / (g + V + fee), rate = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8]), at = (1 - rate / 100) * g - (rate / 100) * (V + fee);
      return nums([`A firm sells USDT by card. A share $q$ of sales turns out to be fraud. Each of those earns nothing and loses the whole sale${fee ? ' and a penalty' : ''}. Find the $q$ at which the firm makes no profit, in percent. Then find the average profit per sale in pounds when $q$ is ${rate}%. Give 2 decimal places.`, [['Size of each sale', gbp(V)], ['Margin on a good sale', gbp(g)], fee && ['Penalty for each fraud', gbp(fee)]]], [['Break-even q (%)', round(100 * q, 2), 0.011], ['Profit per sale (£)', round(at, 2), 0.011]],
        [`Average per sale: $(1-q) \\times ${X(g)} - q \\times ${V + fee}$.`, `Zero when $q = ${X(g)} / (${X(g)} + ${V + fee}) = ${X(q, 5)}$, or ${P(100 * q, 2)}%.`, `At ${rate}%: $${X(1 - rate / 100)} \\times ${X(g)} - ${rate / 100} \\times ${V + fee} = ${X(at, 2)}$.`]);
    }],
  ] },
  { id: 'bitcoin-exposure', name: 'Holding Bitcoin between two legs', rungs: [
    [1600, 90, (r) => {
      const V = 1000 * int(r, 2, 60), m = 10 * int(r, 5, 30), vol = pick(r, [40, 48, 50, 60, 64, 72, 80]), h = pick(r, [1, 2, 4, 6, 12, 24]), sd = vol * Math.sqrt(h / 8760), out = pick(r, [1, 1.5, 2, 3]), net = V * (m / 10000 - (out * sd) / 100); if (Math.abs(net) < 5) return null;
      return nums([`A firm pays a transfer out at once and holds the same value in Bitcoin until it can sell. Volatility scales with the square root of time, with 8,760 hours in a year. Find the SD of the price move over the holding time, in percent to 2 decimal places, and the firm's profit in pounds if the price falls by ${out} SD.`, [['Transfer', gbp(V)], ['Margin', `${m} basis points`], ['Bitcoin held for', `${h} hour${h > 1 ? 's' : ''}`], ['Yearly volatility', `${vol}%`]]], [['SD of the move (%)', round(sd, 2), 0.011], ['Profit (£)', round(net, 2), Math.max(1, (V * out) / 9000)]],
        [`$${vol} \\times \\sqrt{${h}/8760} = ${X(sd, 3)}$%.`, `Margin: $${V} \\times ${m / 10000} = ${X((V * m) / 10000)}$ pounds.`, `Loss on the coins: $${V} \\times ${out} \\times ${X(sd / 100, 5)} = ${X((V * out * sd) / 100, 2)}$.`, `Profit: $${X(net, 2)}$. ${net < 0 ? 'One bad move wipes out the margin.' : 'The margin survives this move.'}`]);
    }],
  ] },
] };
