// The first rungs: everyday arithmetic and word problems, three levels each.
export const fmt = (n) => (Math.round(n * 100) / 100 || 0).toLocaleString('en-GB').replace('-', '−');
/** A number shown closely enough that typing it back would be right: 2 decimals, or as many as `near` calls for. */
export const exact = (n, near = 1e-9) => { let d = 2; while (d < 6 && Math.abs(Number(n.toFixed(d)) - n) > Math.max(1e-9, near * 0.34)) d++; return (Number(n.toFixed(d)) || 0).toLocaleString('en-GB', { maximumFractionDigits: d }).replace('-', '−'); };
export const int = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
export const pick = (r, list) => list[Math.floor(r() * list.length)];
/** Nothing that fits after a great many tries. The caller moves on, so a page can't freeze. */
export class Dry extends Error {}
export const until = (make, ok) => { for (let i = 0; i < 50000; i++) { const x = make(); if (ok(x)) return x; } throw new Dry('nothing fits'); };
const f = fmt;
const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return Math.round(c); };

// ---------- Arithmetic: a and b in, the sum, and the quick route out.
export const sums = {
  onepct: {
    name: '7% through 1%', secs: 6,
    make: (r, l) => ({ a: pick(r, l === 1 ? [2, 3, 4, 6] : l === 2 ? [6, 7, 8, 9, 11, 12] : [6, 7, 8, 9]), b: l === 3 ? 10 * int(r, 13, 148) : 100 * int(r, 3, 48) }),
    solve: (a, b) => ({
      ask: `${a}% of ${fmt(b)}`, answer: (a * b) / 100,
      steps: [`1% of ${fmt(b)} is ${fmt(b / 100)}`, `${a} × ${fmt(b / 100)} = ${fmt((a * b) / 100)}`],
    }),
  },
  buildpct: {
    name: '15% and 35% from 10% and 5%', secs: 9,
    make: (r, l) => ({ a: l === 1 ? 15 : pick(r, l === 2 ? [15, 35, 45] : [15, 35, 45, 55, 65, 85, 95]), b: 20 * int(r, 3, l === 3 ? 148 : 60) }),
    solve: (a, b) => {
      const tens = (a - 5) / 10, ten = b / 10;
      return {
        ask: `${a}% of ${fmt(b)}`, answer: (a * b) / 100,
        steps: [`10% of ${fmt(b)} is ${fmt(ten)}, so 5% is ${fmt(ten / 2)}`, ...(tens > 1 ? [`${tens * 10}% is ${tens} × ${fmt(ten)} = ${fmt(tens * ten)}`] : []), `${fmt(tens * ten)} + ${fmt(ten / 2)} = ${fmt((a * b) / 100)}`],
      };
    },
  },
  swappct: {
    name: 'Swap the percentage', secs: 6,
    make: (r, l) => { const b = pick(r, l === 1 ? [50, 25] : [25, 50, 20]); return { b, a: b === 25 ? pick(r, [12, 16, 24, 28, 32, 36, 44, 48, 64, 84]) : b === 50 ? 2 * int(r, 6, 44) : pick(r, [15, 35, 45, 55, 65, 85]) }; },
    solve: (a, b) => {
      const of = 100 / b, word = { 4: 'a quarter', 2: 'half', 5: 'a fifth' }[of];
      return {
        ask: `${a}% of ${b}`, answer: (a * b) / 100,
        steps: [`${a}% of ${b} is the same as ${b}% of ${a}`, `${b}% is ${word}: ${a} ÷ ${of} = ${fmt(a / of)}`],
      };
    },
  },
  pctoff: {
    name: 'Percent off a price', secs: 8,
    make: (r, l) => ({ a: pick(r, l === 1 ? [10, 20] : l === 2 ? [20, 25, 30, 40] : [20, 25, 30, 40, 60, 70]), b: 20 * int(r, 3, l === 3 ? 148 : 40) }),
    solve: (a, b) => {
      const cut = (a * b) / 100, n = a === 25 ? 4 : 10, gone = a === 25 ? 1 : a / 10;
      return {
        ask: `${fmt(b)} with ${a}% off`, answer: b - cut,
        steps: [a === 25 ? `25% is a quarter: ${fmt(b)} ÷ 4 = ${fmt(cut)}` : a === 10 ? `10% of ${fmt(b)} is ${fmt(cut)}` : `10% of ${fmt(b)} is ${fmt(b / 10)}, so ${a}% is ${fmt(cut)}`, `${fmt(b)} − ${fmt(cut)} = ${fmt(b - cut)}`],
      };
    },
  },
  times5: {
    name: '×5 is half of ×10', secs: 6,
    make: (r, l) => ({ a: until(() => (l === 3 ? int(r, 112, 988) : int(r, 14, l === 2 ? 198 : 138)), (x) => x % 10 && (l > 1 || x % 2 === 0)), b: 5 }),
    solve: (a) => ({
      ask: `${a} × 5`, answer: a * 5,
      steps: [`${a} × 10 = ${fmt(a * 10)}`, `Half of ${fmt(a * 10)} is ${fmt(a * 5)}`],
    }),
  },
  times15: {
    name: '×15 is ten and half again', secs: 8,
    make: (r, l) => ({ a: until(() => (l === 3 ? int(r, 68, 688) : 2 * int(r, ...[[6, 64], [12, 98]][l - 1])), (x) => x % 10), b: 15 }),
    solve: (a) => ({
      ask: `${a} × 15`, answer: a * 15,
      steps: [`${a} × 10 = ${fmt(a * 10)}`, `Half of that is ${fmt(a * 5)}`, `${fmt(a * 10)} + ${fmt(a * 5)} = ${fmt(a * 15)}`],
    }),
  },
  times9: {
    name: '×9 is ×10, less one', secs: 7,
    make: (r, l) => ({ a: until(() => int(r, ...[[13, 98], [36, 198], [112, 988]][l - 1]), (x) => x % 10), b: 9 }),
    solve: (a) => ({
      ask: `${a} × 9`, answer: a * 9,
      steps: [`${a} × 10 = ${fmt(a * 10)}`, `Take one ${a} away: ${fmt(a * 10)} − ${a} = ${fmt(a * 9)}`],
    }),
  },
  times11: {
    name: '×11 is ×10 and one more', secs: 6,
    make: (r, l) => ({ a: until(() => int(r, ...[[13, 98], [46, 198], [112, 988]][l - 1]), (x) => x % 10), b: 11 }),
    solve: (a) => ({
      ask: `${a} × 11`, answer: a * 11,
      steps: [`${a} × 10 = ${fmt(a * 10)}`, `One more ${a}: ${fmt(a * 10)} + ${a} = ${fmt(a * 11)}`],
    }),
  },
  split: {
    name: 'Split into tens and ones', secs: 8,
    make: (r, l) => ({ a: int(r, ...[[3, 5], [6, 8], [6, 9]][l - 1]), b: until(() => (l === 3 ? int(r, 123, 489) : int(r, 23, 98)), (x) => x % 10) }),
    solve: (a, b) => {
      const o = b % 10, t = b - o;
      return {
        ask: `${a} × ${b}`, answer: a * b,
        steps: [`${a} × ${t} = ${fmt(a * t)}`, `${a} × ${o} = ${a * o}`, `${fmt(a * t)} + ${a * o} = ${fmt(a * b)}`],
      };
    },
  },
  square5: {
    name: 'Squares ending in 5', secs: 6,
    make: (r, l) => ({ a: 10 * int(r, ...[[1, 5], [4, 9], [9, 12]][l - 1]) + 5, b: 0 }),
    solve: (a) => {
      const t = (a - 5) / 10;
      return {
        ask: `${a}²`, answer: a * a,
        steps: [`${t} × ${t + 1} = ${t * (t + 1)}. Those are the hundreds`, `Put 25 on the end: ${fmt(a * a)}`],
      };
    },
  },
  diffsq: {
    name: 'Either side of a round number', secs: 8,
    make: (r, l) => ({ a: 10 * int(r, ...[[2, 4], [4, 9], [6, 12]][l - 1]), b: int(r, 1, l + 1) }),
    solve: (m, k) => ({
      ask: `${m - k} × ${m + k}`, answer: m * m - k * k,
      steps: [`Both are ${k} away from ${m}, and ${m}² = ${fmt(m * m)}`, `Take off ${k}² = ${k * k}: ${fmt(m * m - k * k)}`],
    }),
  },
  div8: {
    name: '÷8 is half, three times', secs: 8,
    make: (r, l) => ({ a: 8 * until(() => int(r, ...[[12, 68], [31, 148], [112, 688]][l - 1]), (x) => x % 10), b: 8 }),
    solve: (a) => ({
      ask: `${fmt(a)} ÷ 8`, answer: a / 8,
      steps: [`Half of ${fmt(a)} is ${fmt(a / 2)}`, `Half again is ${fmt(a / 4)}`, `And again: ${fmt(a / 8)}`],
    }),
  },
};

// Each level is [make(r) -> numbers, solve(numbers) -> {ask, answer, unit, steps}].
const pairing = (r, sign) => until(() => { const a = int(r, 2, 60), b = int(r, 3, 90); return { a, b, t: (a * b) / (b + sign * a) }; }, ({ a, b, t }) => a < b && Number.isInteger(t) && t < 100);
export const words = {
  rate: { name: 'Find one, then many', levels: [
    [(r) => ({ n: int(r, 3, 6), one: int(r, 4, 24), k: int(r, 7, 15) }), ({ n, one, k }) => ({ ask: `${n} tickets cost ${f(n * one)}. What do ${k} cost?`, answer: k * one, steps: [`One ticket: ${f(n * one)} ÷ ${n} = ${one}`, `${k} × ${one} = ${f(k * one)}`] })],
    [(r) => ({ g: 25 * int(r, 3, 14), m: int(r, 2, 5), k: int(r, 6, 14) }), ({ g, m, k }) => ({ ask: `A recipe for ${m} people uses ${f(g * m)} g of rice. How much for ${k}?`, unit: 'g', answer: g * k, steps: [`One person: ${f(g * m)} ÷ ${m} = ${g} g`, `${k} × ${g} = ${f(g * k)}`] })],
    [(r) => until(() => ({ p: int(r, 4, 12), d: int(r, 5, 15), k: int(r, 2, 15) }), ({ p, d, k }) => k !== p && (p * d) % k === 0), ({ p, d, k }) => ({ ask: `${p} people take ${d} days to paint a school. How many days would ${k} people take?`, unit: 'days', answer: (p * d) / k, steps: [`The job is ${p} × ${d} = ${p * d} days of one person’s work.`, `Share it out: ${p * d} ÷ ${k} = ${(p * d) / k}`, `${k > p ? 'More' : 'Fewer'} people, ${k > p ? 'less' : 'more'} time. That’s the check that you went the right way.`] })],
  ] },
  speed: { name: 'Speed, distance, time', levels: [
    [(r) => ({ v: 2 * int(r, 18, 64), h: int(r, 2, 7) }), ({ v, h }) => ({ ask: `A train goes ${v} km/h for ${h} and a half hours. How far does it get?`, unit: 'km', answer: v * (h + 0.5), steps: [`${h} hours: ${h} × ${v} = ${f(v * h)}`, `Half an hour more is ${v / 2}, so ${f(v * h)} + ${v / 2} = ${f(v * (h + 0.5))}`] })],
    [(r) => until(() => ({ v: pick(r, [30, 40, 50, 60, 75, 80, 100, 120, 150]), d: 10 * int(r, 3, 39) }), ({ v, d }) => (d * 60) % v === 0 && d % v), ({ v, d }) => ({ ask: `You drive ${d} km at ${v} km/h. How many minutes does it take?`, unit: 'minutes', answer: (d * 60) / v, steps: [`${v} km takes 60 minutes, so 10 km takes ${f(600 / v)}.`, `${d} km is ${d / 10} of those: ${f((d * 60) / v)} minutes`] })],
    [(r) => { return until(() => ({ a: int(r, 4, 120), b: int(r, 4, 120) }), ({ a, b }) => a !== b && (2 * a * b) % (a + b) === 0 && Math.max(a, b) < 6 * Math.min(a, b)); }, ({ a, b }) => { const g = (x, y) => (y ? g(y, x % y) : x), L = (a * b) / g(a, b), v = (2 * a * b) / (a + b); return { ask: `You go out at ${a} km/h and come back the same way at ${b} km/h. What’s your average speed?`, unit: 'km/h', answer: v, steps: [`It isn’t ${f((a + b) / 2)}, because you spend longer at the slower speed.`, `Pretend it’s ${L} km each way: ${L / a} ${L === a ? 'hour' : 'hours'} out and ${L / b} back.`, `${2 * L} km in ${L / a + L / b} hours is ${f(v)} km/h`] }; }],
  ] },
  before: { name: 'Percentages in reverse', levels: [
    [(r) => ({ p: pick(r, [10, 20, 25, 30, 40, 50]), b: 20 * int(r, 2, 34) }), ({ p, b }) => { const now = (b * (100 - p)) / 100; return { ask: `After ${p}% off, a coat costs ${f(now)}. What did it cost before?`, answer: b, steps: [`${f(now)} is ${100 - p}% of the old price, not the whole of it.`, `So 1% is ${f(now)} ÷ ${100 - p} = ${f(b / 100)}, and 100% is ${f(b)}`] }; }],
    [(r) => ({ p: pick(r, [5, 10, 15, 20, 25, 30, 40]), b: 20 * int(r, 4, 64) }), ({ p, b }) => { const now = (b * (100 + p)) / 100; return { ask: `Rent went up ${p}% to ${f(now)}. What was it before?`, answer: b, steps: [`Taking ${p}% off ${f(now)} is the trap: the ${p}% was of the old rent.`, `${f(now)} is ${100 + p}% of it, so 10% is ${f(now)} ÷ ${(100 + p) / 10} = ${f(b / 10)}`, `The old rent was ${f(b)}`] }; }],
    [(r) => ({ p: pick(r, [10, 20, 30, 40, 50]), b: 100 * int(r, 2, 29) }), ({ p, b }) => { const up = (b * (100 + p)) / 100, end = (up * (100 - p)) / 100; return { ask: `A share worth ${f(b)} rises ${p}%, then falls ${p}%. What’s it worth?`, answer: end, steps: [`Up: ${f(b)} × ${f(1 + p / 100)} = ${f(up)}`, `Down, but now ${p}% of the bigger number: ${f(up)} − ${f(up - end)} = ${f(end)}`, `It doesn’t cancel. You always lose ${p}% of ${p}%, which is ${f((p * p) / 100)}%.`] }; }],
  ] },
  average: { name: 'Averages are totals', levels: [
    [(r) => ({ n: int(r, 3, 9), m: int(r, 6, 29) }), ({ n, m }) => ({ ask: `${n} parcels weigh ${m} kg on average. What do they weigh together?`, unit: 'kg', answer: n * m, steps: ['An average is the total shared equally, so go back to the total.', `${n} × ${m} = ${n * m}`] })],
    [(r) => until(() => ({ n: int(r, 3, 5), m: int(r, 60, 80), up: int(r, 1, 4) }), ({ n, m, up }) => m + up * (n + 1) <= 100), ({ n, m, up }) => ({ ask: `Your average over ${n} tests is ${m}. What do you need on the next to make it ${m + up}?`, answer: m + up * (n + 1), steps: [`Getting ${m + up} yourself isn’t enough: the first ${n} are each ${up} short.`, `Make up ${n} × ${up} = ${n * up} on top of ${m + up}: ${m + up * (n + 1)}`] })],
    [(r) => until(() => ({ a: int(r, 2, 8), x: 2 * int(r, 20, 30), b: int(r, 2, 8), y: 2 * int(r, 31, 45) }), ({ a, x, b, y }) => a !== b && (a * x + b * y) % (a + b) === 0), ({ a, x, b, y }) => ({ ask: `One team has ${a} people averaging ${x} points. Another has ${b} averaging ${y}. What’s the average of everyone?`, answer: (a * x + b * y) / (a + b), steps: [`It isn’t halfway (${f((x + y) / 2)}), because the teams aren’t the same size.`, `Totals: ${a} × ${x} = ${a * x} and ${b} × ${y} = ${b * y}`, `${f(a * x + b * y)} ÷ ${a + b} = ${f((a * x + b * y) / (a + b))}`] })],
  ] },
  double: { name: 'Doubling', levels: [
    [(r) => ({ s: 5 * int(r, 1, 15), t: int(r, 2, 7), k: int(r, 3, 5) }), ({ s, t, k }) => ({ ask: `${s} cells double every ${t} hours. How many after ${t * k} hours?`, answer: s * 2 ** k, steps: [`${t * k} hours is ${k} doublings.`, `${k} doublings is ×${2 ** k}: ${s} × ${2 ** k} = ${f(s * 2 ** k)}`] })],
    [(r) => ({ p: pick(r, [2, 3, 4, 6, 8, 9]) }), ({ p }) => ({ ask: `Savings grow ${p}% a year. Roughly how many years until they double?`, unit: 'years', answer: 72 / p, near: 1, steps: ['Divide 72 by the percentage. It’s an old banker’s shortcut that works well for small rates.', `72 ÷ ${p} = ${72 / p}`, `Exactly, it’s ${f(Math.log(2) / Math.log(1 + p / 100))} years. It beats ${f(100 / p)} because growth earns growth.`] })],
    [(r) => ({ d: int(r, 20, 60), k: int(r, 2, 4) }), ({ d, k }) => ({ ask: `Weed on a pond doubles every day and covers it on day ${d}. On which day was it 1/${2 ** k} covered?`, unit: 'day', answer: d - k, steps: ['Walk backwards from full: each day back halves it.', `1/${2 ** k} is ${k} halvings, so day ${d} − ${k} = ${d - k}`, 'Almost all of doubling happens at the very end.'] })],
  ] },
  together: { name: 'Working together', levels: [
    [(r) => pairing(r, 1), ({ a, b, t }) => ({ ask: `One tap fills a bath in ${a} minutes, another in ${b}. How long with both on?`, unit: 'minutes', answer: t, steps: ['Times don’t add up, but speeds do.', `In one minute they fill 1/${a} and 1/${b}, which is 1/${t} together.`, `So the whole bath takes ${t} minutes`] })],
    [(r) => pairing(r, -1), ({ a, b, t }) => ({ ask: `A pump fills a tank in ${a} hours. A leak would empty it in ${b}. How long to fill it with the leak?`, unit: 'hours', answer: t, steps: ['Work in tanks per hour: the pump adds, the leak takes away.', `1/${a} − 1/${b} = 1/${t} of a tank each hour`, `So it takes ${t} hours`] })],
    [(r) => pairing(r, 1), ({ a, b, t }) => ({ ask: `Ada and Ben finish a job together in ${t} hours. Ada alone takes ${a}. How long would Ben take alone?`, unit: 'hours', answer: b, steps: [`Together they do 1/${t} an hour, and Ada does 1/${a} of it.`, `Ben does 1/${t} − 1/${a} = 1/${b} an hour`, `So Ben alone takes ${b} hours`] })],
  ] },
  mix: { name: 'Mixtures', levels: [
    [(r) => until(() => ({ a: int(r, 1, 5), x: 10 * int(r, 1, 4), b: int(r, 1, 5), y: 10 * int(r, 5, 9) }), ({ a, x, b, y }) => (a * x + b * y) % (a + b) === 0), ({ a, x, b, y }) => ({ ask: `Mix ${a} L of ${x}% juice with ${b} L of ${y}% juice. What percent is it now?`, unit: '%', answer: (a * x + b * y) / (a + b), steps: [`Count the juice: ${a} × ${x} + ${b} × ${y} = ${a * x + b * y} hundredths of a litre.`, `Spread over ${a + b} L: ${a * x + b * y} ÷ ${a + b} = ${(a * x + b * y) / (a + b)}`] })],
    [(r) => until(() => ({ v: int(r, 4, 20), lo: 10 * int(r, 1, 4), hi: 10 * int(r, 5, 9), t: 5 * int(r, 4, 16) }), ({ v, lo, hi, t }) => t > lo && t < hi && (v * (t - lo)) % (hi - t) === 0), ({ v, lo, hi, t }) => { const x = (v * (t - lo)) / (hi - t); return { ask: `You have ${v} L at ${lo}% salt. How many litres at ${hi}% make it ${t}%?`, unit: 'L', answer: x, steps: [`Balance around ${t}%. Each litre you have is ${t - lo} below, each new one is ${hi - t} above.`, `Below: ${v} × ${t - lo} = ${v * (t - lo)}. You need as much above.`, `${v * (t - lo)} ÷ ${hi - t} = ${x}`] }; }],
  ] },
  count: { name: 'Counting ways', levels: [
    [(r) => ({ a: int(r, 3, 12), b: int(r, 3, 9), c: int(r, 2, 6) }), ({ a, b, c }) => ({ ask: `${a} shirts, ${b} trousers and ${c} pairs of shoes. How many outfits?`, answer: a * b * c, steps: ['Each choice goes with every other, so multiply.', `${a} × ${b} = ${a * b}`, `${a * b} × ${c} = ${a * b * c}`] })],
    [(r) => ({ n: int(r, 6, 60) }), ({ n }) => ({ ask: `${n} people all shake hands with each other once. How many handshakes?`, answer: (n * (n - 1)) / 2, steps: [`Each of ${n} people shakes ${n - 1} hands: ${n} × ${n - 1} = ${n * (n - 1)}`, `That counts every handshake twice: ${n * (n - 1)} ÷ 2 = ${(n * (n - 1)) / 2}`] })],
    [(r) => ({ n: int(r, 5, 18), w: int(r, 3, 12) }), ({ n, w }) => { const all = choose(n + w, 3), none = choose(n, 3); return { ask: `Pick 3 people from ${n} engineers and ${w} designers, with at least one designer. How many ways?`, answer: all - none, steps: [`Count everything, then take away what you don’t want.`, `Any 3 from ${n + w}: ${n + w} × ${n + w - 1} × ${n + w - 2} ÷ 6 = ${all}`, `All engineers: ${n} × ${n - 1} × ${n - 2} ÷ 6 = ${none}`, `${all} − ${none} = ${all - none}`] }; }],
  ] },
};

