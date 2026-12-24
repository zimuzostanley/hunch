// Chapter 5: stratifying removes the luck of the mix, and randomising balances what was never measured.
import { PIX, range, total, mean, fix, to, memo, seeded, during, mix, bell, through } from './kit.js';

// ---------- 5.1  A thousand users in two tiers; 400 repeated samples of 100 under each design.
const W = 0.2, S1 = 2, S2 = 5, M1 = 3, NS = 100, REPS = 400, ALL = 1000;
/** Nobody is asked twice, so a mean of n out of m people varies less, by this factor. */
const once = (n, m) => Math.sqrt((m - n) / (m - 1));
const gaussOf = (r) => () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
/** Sample means in units that do not depend on the gap: each is [share of paid users drawn, noise of the free mean, noise of the paid mean]. */
const draws51 = memo((s) => { const r = seeded(5100 + s), g = gaussOf(r); return range(1, REPS).map(() => { let k = 0; for (let i = 0; i < NS; i++) if (r() < (W * ALL - k) / (ALL - i)) k++; return [k, g(), g(), g(), g()]; }); });
const estimates = (s, gap) => draws51(s).map(([k, a, b, c, d]) => { const kk = Math.max(1, Math.min(NS - 1, k));
  const free = (n) => (S1 / Math.sqrt(n)) * once(n, ALL * (1 - W)), paid = (n) => (S2 / Math.sqrt(n)) * once(n, ALL * W);
  const srs = ((NS - kk) * (M1 + free(NS - kk) * a) + kk * (M1 + gap + paid(kk) * b)) / NS, strat = (1 - W) * (M1 + free(NS * (1 - W)) * c) + W * (M1 + gap + paid(NS * W) * d); return [srs, strat, kk]; });
const sdAbout = (xs, m) => Math.sqrt(mean(xs.map((x) => (x - m) ** 2)));
// ---------- 5.2  Six hundred users with a hidden engagement score that drives retention.
const NU = 600;
const users = memo((s) => { const r = seeded(5200 + s), g = gaussOf(r); return range(1, NU).map(() => ({ e: g(), u: r(), coin: r() < 0.5, v: r() })); });
const Phi2 = (z) => { let sum = 0; const n = 60, h = Math.abs(z) / n; for (let i = 0; i < n; i++) sum += bell((i + 0.5) * h); return z < 0 ? 0.5 - sum * h : 0.5 + sum * h; };
const study = (s, pull, effect) => { const U = users(s), keep = (x, on) => x.v < Math.min(0.97, Math.max(0.03, 0.5 + 0.18 * x.e + (on ? effect / 100 : 0)));
  const rate = (on) => (g) => { const m = U.filter(g); return m.length ? (100 * m.filter((x) => keep(x, on)).length) / m.length : 0; }, took = new Set(U.filter((x) => x.u < Phi2(pull * x.e))), chose = (x) => took.has(x);
  return { U, chose, self: rate(true)(chose) - rate(false)((x) => !chose(x)), coin: rate(true)((x) => x.coin) - rate(false)((x) => !x.coin), eSelf: mean(U.filter(chose).map((x) => x.e)) - mean(U.filter((x) => !chose(x)).map((x) => x.e)), eCoin: mean(U.filter((x) => x.coin).map((x) => x.e)) - mean(U.filter((x) => !x.coin).map((x) => x.e)) }; };

export default {
  '5.1': {
    title: 'Stratifying removes the luck of the mix',
    beats: [
      { say: 'A thousand users: 800 on the free tier averaging 3 sessions a week, 200 paid averaging 15. The overall mean is 5.4. We may ask only 100 of them.' },
      { say: 'A simple random sample of 100 should hold about 20 paid users. It might hold 14, or 27. Paid users are so different that this luck swings the estimate.' },
      { say: 'Here are 400 such samples, each a tick at its estimate. They centre on 5.4, and spread widely.', move: 3.2 },
      { say: 'Now fix the mix by design. Each tier is a stratum: always 80 free and 20 paid, picked at random, and the two means weighted 0.8 and 0.2.' },
      { say: 'Same 100 users, about half the spread. The part of the variance that lies between the tiers can no longer reach the estimate.', move: 3.2 },
      { say: 'Slide the gap between the tier means and draw new batches. The exact standard errors are shown beside. What happens to the gain when the tiers have the same mean?' },
    ],
    controls: [{ id: 'gap', label: 'gap', min: 0, max: 16, step: 1, value: 6 }, { id: 's', label: 'batch', min: 1, max: 20, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const gap = mix(12, v.gap, at(5)), E = estimates(at(5) > 0.5 ? v.s : 1, gap), mu = M1 + W * gap, within = (1 - W) * S1 * S1 + W * S2 * S2, between = W * (1 - W) * gap * gap, X = to(mu - 2.4, mu + 2.4, 30, 370);
      // the first sample's mix, as a bar of 100 cells
      const k = (E.find((e) => Math.abs(e[2] - NS * W) >= 4) ?? E[0])[2], bo = at(1) * (1 - 0.55 * at(2));
      const po = at(0) * (1 - 0.55 * at(2));
      g.text('all 1000 users: 800 free, 200 paid', [30, 12], { align: 'left', size: 12, c: 'soft', o: po }); g.rect(30, 20, 272 * during(at(0), 0, 0.6), 10, { c: 'blue', w: 1, fill: 0.5, o: po }); g.rect(302, 20, 68 * during(at(0), 0.4, 1), 10, { c: 'yellow', w: 1, fill: 0.7, o: po });
      g.text('one random sample of 100', [30, 44], { align: 'left', size: 12, c: 'soft', o: bo }); g.rect(30, 52, (340 * (NS - k)) / NS, 10, { c: 'blue', w: 1, fill: 0.5, o: bo }); g.rect(30 + (340 * (NS - k)) / NS, 52, (340 * k) / NS, 10, { c: 'yellow', w: 1, fill: 0.7, o: bo });
      g.text(`${NS - k} free`, [34, 74], { align: 'left', size: 12, c: 'blue', o: bo }); g.text(`${k} paid`, [366, 74], { align: 'right', size: 12, c: 'yellow', o: bo });
      const row = (y, j, col, label, exact, o, grow) => { const shown = Math.round(REPS * grow), xs = E.slice(0, shown).map((e) => e[j]);
        g.line([[30, y], [370, y]], { c: 'soft', w: 1, o }); xs.forEach((x) => { if (x > mu - 2.4 && x < mu + 2.4) g.line([[X(x), y - 16], [X(x), y]], { c: col, w: 1, o: o * 0.5 }); });
        g.text(label, [30, y - 26], { align: 'left', size: 12, c: col, o }); if (shown > 20) g.text(`spread ${fix(sdAbout(xs, mu))}   exact SE ${fix(exact)}`, [370, y - 26], { align: 'right', size: 12, c: col, o }); };
      row(128, 0, 'pink', 'simple random', Math.sqrt((within + between) / NS) * once(NS, ALL), at(2), during(at(2), 0.05, 0.9)); row(206, 1, 'green', 'stratified 80 + 20', Math.sqrt(within / NS) * once(NS, ALL), at(3), at(4) > 0 ? during(at(4), 0.05, 0.9) : 0);
      g.line([[X(mu), 96], [X(mu), 232]], { c: 'ink', w: 1.5, dash: true, o: at(2) }); g.text(`true mean ${fix(mu, 1)}`, [X(mu), 246], { size: 12, o: at(2) });
      g.text(`tier means ${M1} and ${fix(M1 + gap, 0)}:  between ${fix(between, 1)},  within ${fix(within, 1)}`, [200, 276], { size: 12, c: 'soft', o: at(4) });
      void total;
    },
  },
  '5.2': {
    title: 'A coin balances what you never measured',
    beats: [
      { say: 'Six hundred users, placed by a hidden trait: how engaged each one already is. Engaged users stay longer, whatever we ship.' },
      { say: 'A feature is offered, and users choose. We only observe: this is an observational study. The engaged ones are far more likely to switch it on (yellow).' },
      { say: 'Compare retention: adopters beat the rest by a wide margin. Yet this feature does nothing at all. The gap is the engagement the adopters brought with them. Such a hidden trait is a confounder.' },
      { say: 'Now let a coin decide instead. Yellow is spread evenly across engagement, so the two groups start out alike, in this trait and in every other.', move: 3.4 },
      { say: 'The gap all but vanishes: what is left is chance, and it shrinks as the groups grow. Whatever the coin shows beyond chance is caused by the feature.' },
      { say: 'Give the feature a real effect, change how strongly engagement drives the choice, and redraw. Which comparison tracks the true effect, and which tracks the pull?' },
    ],
    controls: [{ id: 'eff', label: 'true effect', min: 0, max: 20, step: 1, value: 8 }, { id: 'pull', label: 'pull', min: 0, max: 2, step: 0.1, value: 1.2 }, { id: 's', label: 'sample', min: 1, max: 20, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const eff = mix(0, v.eff, at(5)), pull = mix(1.2, v.pull, at(5)), S = study(at(5) > 0.5 ? v.s : 1, pull, eff), X = to(-3, 3, 30, 370), byCoin = at(3);
      const lane = (y0, label, on, o) => { g.line([[30, y0], [370, y0]], { c: 'soft', w: 1, o }); g.text(label, [30, y0 - 82], { align: 'left', size: 12, c: 'soft', o });
        const seen = {}; S.U.forEach((x) => { const key = Math.round(X(x.e) / 5), lvl = (seen[key] = (seen[key] ?? 0) + 1) - 1; if (Math.abs(x.e) < 3 && lvl < 11) g.dot([X(x.e), y0 - 4 - lvl * 4], { c: on(x) ? 'yellow' : 'blue', r: 1.9, o: o * 0.9 }); }); };
      lane(104, 'users choose', (x) => at(1) > 0.5 && S.chose(x), at(0)); lane(212, 'a coin chooses', (x) => x.coin, byCoin);
      g.text('less engaged', [30, 226], { align: 'left', size: 11, c: 'soft', o: at(0) }); g.text('more engaged', [370, 226], { align: 'right', size: 11, c: 'soft', o: at(0) });
      g.text(`gap in retention: ${fix(S.self, 1)} points`, [370, 38], { align: 'right', size: 13, bold: true, c: 'pink', o: at(2) }); g.text(`gap in engagement: ${fix(S.eSelf)} SD`, [370, 22], { align: 'right', size: 12, c: 'soft', o: at(1) });
      g.text(`gap in retention: ${fix(S.coin, 1)} points`, [370, 146], { align: 'right', size: 13, bold: true, c: 'green', o: at(4) }); g.text(`gap in engagement: ${fix(S.eCoin)} SD`, [370, 130], { align: 'right', size: 12, c: 'soft', o: byCoin });
      g.text(`true effect: ${fix(eff, 0)} points`, [200, 248], { size: 13, c: 'ink', o: at(2) });
      // two bars against the truth
      const B = to(0, 45, 60, 340), bar = (y, val, col, o) => g.rect(60, y, Math.max(1, B(Math.max(0, Math.min(45, val))) - 60), 8, { c: col, w: 0, fill: 0.85, o });
      bar(262, S.self, 'pink', at(2)); bar(274, S.coin, 'green', at(4)); g.line([[B(eff), 258], [B(eff), 286]], { c: 'ink', w: 2, o: at(2) });
      void through;
    },
  },
};
