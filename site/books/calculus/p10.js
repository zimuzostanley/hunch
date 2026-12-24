// Chapters 10 and 11, sixth pass: what a derivative says about real quantities, slopes read off graphs with corners and gaps,
// and the rules used on quantities that carry units.
import { int, nonzero, num, nums, pick, round } from './lib.js';
import { paren, pickQ, plotOf } from './dk.js';

/** Something that depends on something else. up: the least and greatest size of the rate, in steps of `by`; down: it falls. */
const THINGS = [
  { f: 'C(w)', say: 'is the cost in pounds of posting a parcel that weighs $w$ kg', of: 'the cost', u: 'pounds', x: 'the weight', v: 'kg', one: '1 kg', at: [2, 20], val: [5, 40], rate: [2, 9] },
  { f: 'H(t)', say: 'is the height in cm of a plant $t$ days after it was potted', of: 'the height', u: 'cm', x: 'the time', v: 'days', one: '1 day', at: [5, 60], val: [10, 90], rate: [1, 6] },
  { f: 'T(d)', say: 'is the temperature in °C of the sea $d$ metres down', of: 'the temperature', u: '°C', x: 'the depth', v: 'metres', one: '1 metre', at: [5, 60], val: [8, 24], rate: [-4, -1] },
  { f: 'B(t)', say: 'is the charge of a battery, in percent, after $t$ hours of use', of: 'the charge', u: 'percent', x: 'the time', v: 'hours', one: '1 hour', at: [2, 12], val: [30, 90], rate: [-9, -2] },
  { f: 'N(p)', say: 'is the number of tickets sold when a ticket costs $p$ pounds', of: 'the number sold', u: 'tickets', x: 'the price', v: 'pounds', one: '1 pound', at: [10, 60], val: [200, 900], rate: [-30, -5] },
  { f: 'S(t)', say: 'is the depth in cm of the snow on a roof after $t$ hours of thaw', of: 'the depth', u: 'cm', x: 'the time', v: 'hours', one: '1 hour', at: [2, 12], val: [20, 70], rate: [-4, -1] },
  { f: 'W(n)', say: 'is the wage bill in pounds for a day with $n$ workers', of: 'the wage bill', u: 'pounds', x: 'the number of workers', v: 'workers', one: '1 worker', at: [5, 60], val: [900, 5000], rate: [80, 140] },
  { f: 'V(h)', say: 'is the volume of water in a pond, in m³, when it is $h$ cm deep', of: 'the volume', u: 'm³', x: 'the depth', v: 'cm', one: '1 cm', at: [20, 150], val: [30, 400], rate: [2, 12] },
];
for (const c of THINGS) c.one = c.one.replace('1 ', '');
const draw = (r, c = pick(r, THINGS)) => { const a = int(r, ...c.at), b = int(r, ...c.val), k = int(r, ...c.rate); return { c, a, b, k, name: c.f[0], F: `${c.f[0]}(${a}) = ${b}`, D: `${c.f[0]}'(${a}) = ${k}` }; };
const inUnits = (n, u) => `${n} ${n === 1 ? u.replace(/^(pounds|days|hours|metres|litres|tickets|workers)$/, (x) => x.slice(0, -1)) : u}`;

const inWords = (r) => {
  const { c, a, b, k, F, D } = draw(r); if (Math.abs(k) === 1 || Math.abs(k) === b || a === b || a === Math.abs(k)) return null;
  const size = Math.abs(k), way = k > 0 ? 'rises' : 'falls', Of = c.of[0].toUpperCase() + c.of.slice(1), X = c.x;
  return pickQ(r, `$${c.f}$ ${c.say}. What do $${F}$ and $${D}$ say together?`,
    `At ${inUnits(a, c.v)} ${c.of} is ${inUnits(b, c.u)}. From there it ${way} by about ${inUnits(size, c.u)} for the next ${c.one}`, [
      `At ${inUnits(a, c.v)} ${c.of} is ${inUnits(b, c.u)}. Up to there it ${k > 0 ? 'rose' : 'fell'} by ${inUnits(size, c.u)} for every ${c.one}`,
      `At ${inUnits(b, c.v)} ${c.of} is ${inUnits(a, c.u)}. From there it ${way} by about ${inUnits(size, c.u)} for the next ${c.one}`,
      `At ${inUnits(a, c.v)} ${c.of} is ${inUnits(b, c.u)}. From there it ${k > 0 ? 'falls' : 'rises'} by about ${inUnits(size, c.u)} for the next ${c.one}`,
      `At ${inUnits(a, c.v)} ${c.of} is ${inUnits(b, c.u)}. After ${inUnits(size, c.v)} more it is about 1 ${k > 0 ? 'higher' : 'lower'}`,
    ], [`The value first: ${X} is ${inUnits(a, c.v)}, and then ${c.of} is ${inUnits(b, c.u)}.`, `The slope is measured in ${c.u} per ${c.one}. ${Of} changes by about $${k}$ for the next ${c.one}${k < 0 ? ', and the minus sign says that it falls' : ''}.`, 'A slope is about one place. It says nothing sure about the way there, only about small steps from it.']);
};

const unitsOf = (r) => {
  const { c, a, k, name } = draw(r), t = int(r, 0, 2), per = c.one, s = nonzero(r, -9, 9) / 10, b = int(r, ...c.val), sq = `per ${per}, per ${per}`;
  const u = [`${c.u} per ${per}`, `${c.u} ${sq}`, `${c.v} per ${c.u.replace(/^(pound|litre|ticket)s$/, '$1')}`], also = [`${per === 'hour' || per === 'day' ? `${per}s` : c.v} times ${c.u}`, c.u, c.v];
  const what = [`$${name}'(${a}) = ${k}$`, `$${name}''(${a}) = ${s}$`, `The inverse of $${name}$ turns ${c.of} back into ${c.x}. At ${c.of} ${b} it has the slope $${round(1 / k, 2)}$, to 2 decimal places.`][t];
  return pickQ(r, `$${c.f}$ ${c.say}. ${t === 2 ? what : `Suppose ${what}.`} In what units is this number?`, u[t], [...u.filter((_, i) => i !== t), ...also], [
    'A slope is a rise divided by a run. So its units are those of the rise per one unit of the run.', [`The rise is in ${c.u} and the run in ${c.v}.`, `The rise is a change of $${name}'$. That is already in ${u[0]}, and it is divided by a run in ${c.v}.`, `For the inverse the two change places: the rise is in ${c.v} and the run in ${c.u}.`][t], `So the units are ${u[t]}.`]);
};

const DATA = [['A kettle is switched on. The table gives the temperature of its water, in °C.', 'minutes', 1, 20, 'degrees per minute'], ['A cyclist rides off. The table gives the distance from home, in metres.', 'seconds', 2, 0, 'metres per second'], ['The table gives the level of a river, in cm, during a wet night.', 'hours', 2, 110, 'cm per hour'], ['The table gives the mass of a cooling, drying clay pot, in grams.', 'hours', 4, 900, 'grams per hour'], ['The table gives the number of bikes that have passed a counter since noon.', 'minutes', 5, 0, 'bikes per minute']];
const fromTable = (r) => {
  const i = int(r, 0, 4), [say, unit, h, start, per] = DATA[i], sign = i === 3 ? -1 : 1, n = 6, a = [i === 1 || i === 4 ? 0 : start + int(r, 0, 9)]; for (let k = 1; k < n; k++) a.push(a[k - 1] + sign * int(r, 2, 12) * (i === 3 ? 3 : 1)); const j = int(r, 1, n - 2), T = (k) => k * h, d = a[j + 1] - a[j - 1];
  return num(`${say} Estimate how fast it is changing after ${T(j)} ${unit}, from the entry before and the entry after. Answer in ${per}, with a minus sign if it falls.`, d / (2 * h), [
    `The entries on both sides are at ${T(j - 1)} and at ${T(j + 1)} ${unit}. Between them the value changes from ${a[j - 1]} to ${a[j + 1]}.`, `The slope is about $\\frac{${a[j + 1]} - ${a[j - 1]}}{${2 * h}} = ${round(d / (2 * h), 3)}$.`, `The step before alone gives $${round((a[j] - a[j - 1]) / h, 3)}$ and the step after gives $${round((a[j + 1] - a[j]) / h, 3)}$. Using both sides gives their average, and that is usually nearer to the slope at the entry itself.`],
  { show: { table: { head: [unit, ['°C', 'm', 'cm', 'g', 'bikes'][i]], rows: a.map((y, k) => [T(k), y]) } } });
};

const howMuchMore = (r) => {
  const { c, a, b, k, F, D } = draw(r), m = pick(r, [0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8]), goal = round(b + k * m, 4), dx = round((goal - b) / k, 6); if (Math.abs(dx * 1000 - Math.round(dx * 1000)) > 1e-6 || dx <= 0 || dx >= 1 || c.v === 'workers' || (c.u === 'tickets' && !Number.isInteger(goal))) return null;
  return num(`$${c.f}$ ${c.say}. You know that $${F}$ and $${D}$. About how much must ${c.x} grow, in ${c.v}, for ${c.of} to become ${goal} ${c.u}?`, dx, [
    `${c.of[0].toUpperCase() + c.of.slice(1)} has to change by $${goal} - ${b} = ${round(goal - b, 3)}$.`, `Near ${a} it changes by about $${k}$ for each unit of ${c.x}. So a step $h$ changes it by about $${k}h$.`, `$${k}h = ${round(goal - b, 3)}$ gives $h = ${dx}$.`, 'This is the slope read backwards: $\\frac{1}{f\'}$ says how much input one unit of output takes.']);
};

const sureOf = (r) => {
  const { c, a, b, k, F, D, name } = draw(r), up = r() < 0.5, after = r() < 0.5, more = up === after, A = after ? [a, a + 1] : [a - 1, a], ch = `${name}(${A[1]}) - ${name}(${A[0]})`, right = `$${ch} ${more ? '>' : '<'} ${k}$`;
  return pickQ(r, `$${c.f}$ ${c.say}. You know that $${F}$ and $${D}$, and that $${name}'$ is ${up ? 'increasing' : 'decreasing'} all the time. Which of these is certain?`, right, [`$${ch} ${more ? '<' : '>'} ${k}$`, `$${ch} = ${k}$`, `$${ch}$ has the opposite sign to $${k}$`, after ? `$${name}(${a + 1}) = ${b + k}$` : `$${name}(${a - 1}) = ${b - k}$`], [
    `The change from $${A[0]}$ to $${A[1]}$ is over one unit, so it equals the average slope on that unit.`, `The slope is ${up ? 'increasing' : 'decreasing'}. So ${after ? 'after' : 'before'} $${a}$ it is ${more ? 'more' : 'less'} than $${k}$ throughout.`, `An average of numbers that are all ${more ? 'more' : 'less'} than $${k}$ is ${more ? 'more' : 'less'} than $${k}$.`, 'So the slope gives an estimate, and the way the slope changes tells on which side the truth lies.']);
};

const percentFor = (r) => {
  const { c, a, b, k, F, D } = draw(r), p = pick(r, [1, 2, 3]), e = (k * a) / b; if (Math.abs(e) > 4 || Math.abs(e) < 0.2 || c.v === 'workers' || c.u === '°C' || c.u === 'percent') return null; // a share of °C depends on the scale, a share of percent on the reading
  return num(`$${c.f}$ ${c.say}. You know that $${F}$ and $${D}$. ${c.x[0].toUpperCase() + c.x.slice(1)} goes up from ${a} by ${p}%. By about how many percent does ${c.of} change? Give the answer to 2 decimal places, with a minus sign if it falls.`, e * p, [
    `${p}% of ${a} is $${round((a * p) / 100, 4)}$. So the step is $${round((a * p) / 100, 4)}$ ${c.v}.`, `The change is about $${k} \\times ${round((a * p) / 100, 4)} = ${round((k * a * p) / 100, 4)}$ ${c.u}.`, `Out of ${b} that is $${round(e * p, 3)}$ percent.`, `In short: percent out is about $\\frac{x f'(x)}{f(x)} = ${round(e, 3)}$ times percent in, whatever the units are.`], { near: 0.0051 });
};

// ---------- Graphs with corners and gaps
/** Whole-number slopes on unit pieces, none twice running. */
const slopesOf = (r, n, m = 3) => { const s = [int(r, -m, m)]; while (s.length < n) { const x = int(r, -m, m - 1); s.push(x < s.at(-1) ? x : x + 1); } return s; };
const stepsPlot = (s, m) => ({ plot: { x: [0, s.length], y: [-m - 1, m + 1], curves: s.map((y, i) => [[i, y], [i + 1, y]]), points: [] } });
const pathFrom = (y, s) => s.reduce((a, d) => [...a, a.at(-1) + d], [y]);
const fromSteps = (r) => {
  const n = int(r, 5, 7), s = slopesOf(r, n), y0 = int(r, -6, 9), b = int(r, 3, n), y = pathFrom(y0, s);
  return { ...num(`The plot shows the slope $f'$ of a function $f$ that has no gaps. It is made of level pieces that start and end at whole numbers. Also $f(0) = ${y0}$. Find $f(${b})$.`, y[b], [
    'Where the slope is level, $f$ is a straight piece that rises by this slope in each unit.', `Read the slopes from 0 to ${b}: $${s.slice(0, b).join(',\\ ')}$.`, `Add them to the start: $${y0} ${s.slice(0, b).map((d) => (d < 0 ? `- ${-d}` : `+ ${d}`)).join(' ')} = ${y[b]}$.`, "Where $f'$ jumps, $f$ has a corner and no gap."]), show: stepsPlot(s, 3) };
};
const cornersAndPeaks = (r) => {
  const n = int(r, 6, 8), s = slopesOf(r, n).reduce((a, x) => [...a, a.length && r() < 0.25 ? a.at(-1) : x], []), turn = s.slice(1).map((d, i) => (d === s[i] ? 0 : i + 1)).filter(Boolean), peaks = s.slice(1).filter((d, i) => d < 0 && s[i] > 0).length, dips = s.slice(1).filter((d, i) => d > 0 && s[i] < 0).length; if (turn.length < 2 || (s.includes(0) && r() < 0.5)) return null;
  return { ...nums(`The plot shows the slope $f'$ of a function $f$ that has no gaps on $[0, ${n}]$. It is made of level pieces that start and end at whole numbers. Strictly between 0 and ${n}, how many corners does $f$ have, and at how many of them does it turn straight from rising to falling?`, [['Corners', turn.length], ['Turns from rising to falling', peaks]], [
    `$f$ has a corner wherever the slope jumps to another value. That happens at $${turn.join(',\\ ')}$: ${turn.length} in all.`, `At a corner $f$ turns from rising to falling only when the slope goes from above 0 straight to below 0.`, `The slopes are $${s.join(',\\ ')}$. This happens ${peaks === 0 ? 'nowhere' : peaks === 1 ? 'once' : `${peaks} times`}.`, `A turn the other way needs a slope below 0 and then one above 0: ${dips === 0 ? 'nowhere here' : dips === 1 ? 'once here' : `${dips} times here`}. Every other corner only makes $f$ steeper, less steep or level.`]), show: stepsPlot(s, 3) };
};
const fourSlopes = (r) => {
  const a = int(r, 1, 3), w = int(r, 3, 5), b = a + w, c2 = nonzero(r, -3, 3) / 4, m = nonzero(r, -4, 4) / 2, h = int(r, -2, 4), f = (x) => h + m * (x - a) + c2 * (x - a) ** 2, da = m, dc = m + 2 * c2 * w, sec = m + c2 * w, v = { A: da, B: dc, C: sec, D: 0 };
  const list = Object.entries(v).sort((p, q) => p[1] - q[1]); if (list.slice(1).some(([, x], i) => x - list[i][1] < 0.45) || Math.abs(da) > 4 || Math.abs(dc) > 5) return null;
  const lo = Math.min(...Array.from({ length: 41 }, (_, i) => f(((b + 1) * i) / 40))), hi = Math.max(...Array.from({ length: 41 }, (_, i) => f(((b + 1) * i) / 40)));
  return { kind: 'text', ask: `$P$ and $Q$ are marked on the graph of $f$, at $x = ${a}$ and $x = ${b}$. Order these four numbers from least to greatest. A: $f'(${a})$. B: $f'(${b})$. C: $\\frac{f(${b}) - f(${a})}{${w}}$. D: 0.`, answer: list.map(([k]) => k).join(''), hint: 'Four letters, such as BDAC', steps: [
    'A and B are the slopes of the curve itself at the two points. C is the slope of the straight line through both points. D is the slope of a level line.', `The curve bends ${c2 > 0 ? 'upwards, so its slope grows' : 'downwards, so its slope falls'} all the way from $P$ to $Q$. The line through both has a slope between the two: ${c2 > 0 ? 'A, C, B' : 'B, C, A'}.`, `For 0, look which of them go up and which go down: ${Object.entries(v).filter(([k]) => k !== 'D').map(([k, x]) => `${k} goes ${x > 0 ? 'up' : 'down'}`).join(', ')}.`, `The order is ${list.map(([k]) => k).join(', ')}.`],
  show: plotOf([f], [0, b + 1], [Math.floor(lo - 1), Math.ceil(hi + 1)], [[a, round(f(a), 3), 'P'], [b, round(f(b), 3), 'Q']]) };
};
/** Four or five marked places, each of one kind. smooth and corner join up; hole: the value lies off the curve; jump: two different heights; */
const KINDS = ['smooth', 'corner', 'hole', 'jump'];
const markedPlaces = (r) => {
  const n = int(r, 4, 5), kinds = Array.from({ length: n }, () => pick(r, KINDS)), curves = [], points = [], cut = (k) => k === 'hole' || k === 'jump'; let y = int(r, 1, 4), piece = [[0, y]], d = nonzero(r, -2, 2) / 2;
  for (let i = 0; i < n; i++) {
    const x = 2 * i + 2, end = y + 2 * d; piece.push([x, end]); y = end; const k = kinds[i];
    if (cut(k)) curves.push(piece);
    if (k === 'smooth') points.push([x, y, 'PQRST'[i]]);
    if (k === 'corner') { points.push([x, y, 'PQRST'[i]]); const e = nonzero(r, -2, 2) / 2; if (e === d) return null; d = e; }
    if (k === 'hole') { points.push([x, y + pick(r, [-1.5, 1.5]), 'PQRST'[i]]); piece = [[x, y]]; }
    if (k === 'jump') { points.push([x, y, 'PQRST'[i]]); y += pick(r, [-2, 2]); piece = [[x, y]]; d = nonzero(r, -2, 2) / 2; }
  }
  piece.push([2 * n + 2, y + 2 * d]); curves.push(piece); const all = [...curves.flat(), ...points].map((p) => p[1]), lo = Math.min(...all), hi = Math.max(...all); if (hi - lo > 9 || new Set(kinds).size < 3) return null;
  const count = (...k) => kinds.filter((x) => k.includes(x)).length, letters = (...k) => kinds.map((x, i) => (k.includes(x) ? 'PQRST'[i] : '')).join('') || 'none';
  return { ...nums(`The graph of $f$ is made of straight pieces. The dots ${'PQRST'.slice(0, n).split('').join(', ')} show the value of $f$ at the places where it is marked. At how many of the ${n} places does $f$ have a limit, at how many is it continuous, and at how many has it a slope?`, [['A limit', count('smooth', 'corner', 'hole')], ['Continuous', count('smooth', 'corner')], ['A slope', count('smooth')]], [
    `A limit asks only where the curve heads from both sides. The dot does not matter. Jumps fail: ${letters('jump')}.`, `Continuous asks also that the dot lies where the curve heads. Dots off the curve fail too: ${letters('hole')}.`, `A slope asks also that both sides come in with one direction. Corners fail as well: ${letters('corner')}.`, `What is left: ${letters('smooth')}. Each question asks for more than the one before, so the counts can only fall.`]), show: { plot: { x: [0, 2 * n + 2], y: [Math.floor(lo - 1), Math.ceil(hi + 1)], curves, points } } };
};

// ---------- Rules with units
const cropGrowth = (r) => {
  const i = int(r, 0, 3), [A, dA, y, dy] = [int(r, 20, 90), nonzero(r, -6, 6), int(r, 3, 12), nonzero(r, -4, 4) / 10], rate = round(dA * y + A * dy, 4), g = (d, u) => `${d > 0 ? 'grows' : 'shrinks'} by ${round(Math.abs(d), 2)} ${Math.abs(d) === 1 ? u.replace(/s$/, '') : u} a year`;
  const S = [[`A farm has ${A} hectares of wheat, and this ${g(dA, 'hectares')}. Each hectare yields ${y} tonnes, and this ${g(dy, 'tonnes')}. How fast does the whole harvest change now, in tonnes per year?`, 'tonnes'], [`A town has ${A} thousand people, and this ${g(dA, 'thousand')}. Each person uses ${y} m³ of gas a month, and this ${g(dy, 'm³')}. How fast does the town's monthly use change now, in thousand m³ per year?`, 'thousand m³'], [`A shop sells ${A} kettles a day, and this ${g(dA, 'kettles')}. A kettle earns it ${y} pounds, and this ${g(dy, 'pounds')}. How fast do its daily earnings change now, in pounds per year?`, 'pounds'], [`A forest has ${A} hundred trees, and this ${g(dA, 'hundred')}. A tree holds ${y} tonnes of carbon on average, and this ${g(dy, 'tonnes')}. How fast does the carbon in the forest change now, in hundred tonnes per year?`, 'hundred tonnes']][i];
  return num(`${S[0]} Use a minus sign if it falls.`, rate, ['The total is a product: number times amount for each. Both factors change.', `Product rule: (change of the first) times the second, plus the first times (change of the second).`, `$${dA} \\cdot ${y} + ${A} \\cdot ${paren(round(dy, 2))} = ${rate}$ ${S[1]} per year.`, 'The first term is what comes with more or fewer of them. The second is what each of them adds or loses.']);
};
const perKilometre = (r) => {
  const v = 10 * int(r, 4, 13), c = int(r, 3, 9) / 100, back = r() < 0.5, d = back && r() < 0.25 ? 0 : nonzero(r, -9, 9) / 10000, E = round(c * v, 4), k = round(d * v + c, 6), O = ['It goes down', 'It does not change', 'It goes up'], right = O[Math.sign(d) + 1];
  if (back) return pickQ(r, `At $v$ km/h a car burns $g(v)$ litres an hour. At ${v} km/h, $g = ${E}$ and $g' = ${k}$. Judge by the slope at ${v} km/h: what does the petrol needed for one kilometre do there as the speed grows?`, right, [...O.filter((o) => o !== right), 'That cannot be told from these numbers'], [
    'An hour at $v$ km/h covers $v$ kilometres. So one kilometre takes $f(v) = \\frac{g(v)}{v}$ litres.', `Quotient rule: $f' = \\frac{v g' - g}{v^2}$, and its sign is the sign of $v g' - g$.`, `$${v} \\cdot ${k} - ${E} = ${round(v * k - E, 5)}$, which is ${d > 0 ? 'above 0' : d ? 'below 0' : 'exactly 0, so $f\' = 0$ there'}.`, 'Put differently: the next km/h costs $g\'$, and the ones so far cost $\\frac gv$ each on average. A dearer next one pulls the average up, a cheaper one pulls it down.']);
  return num(`At $v$ km/h a car burns $f(v)$ litres a kilometre. At ${v} km/h, $f = ${c}$ and $f' = ${d}$. How fast does its use per hour, in litres an hour, change with the speed there? Answer in litres an hour per km/h, to 4 decimal places.`, k, [
    `An hour at $v$ km/h covers $v$ kilometres. So the use per hour is $g(v) = v f(v)$.`, "Product rule: $g'(v) = f(v) + v f'(v)$.", `$${c} + ${v} \\cdot ${paren(d)} = ${k}$.`, 'The first part is the longer way, the second is the change in what a kilometre takes.'], { near: 0.00006 });
};
const throughALink = (r) => {
  const i = int(r, 0, 3), a = nonzero(r, -9, 9) / 1000, b = nonzero(r, -9, 9), up = int(r, 2, 9), k = round(a * b, 4), Z = 10 * int(r, 5, 80), T = int(r, 3, 40);
  if (i === 0) return num(`At a height of ${Z} m the air temperature changes by ${a} °C per metre of height. A balloon at this height ${b > 0 ? 'rises' : 'sinks'} at ${Math.abs(b)} m per second. How fast does the temperature round the balloon change, in °C per second? Use a minus sign if it falls.`, k, ['Temperature depends on height, and height depends on time. The two rates multiply.', `°C per metre times metres per second gives °C per second: the metres cancel.`, `$${a} \\cdot ${paren(b)} = ${k}$.`]);
  if (i === 1) { const v = 10 * int(r, 3, 12), c = int(r, 4, 9) / 100; return num(`After $s$ km a car has burnt $c(s)$ litres. At $s = ${Z}$ it is $c'(s) = ${c}$, and the car drives at ${v} km/h. How many litres an hour does it burn at this moment?`, round(c * v, 4), ['The petrol depends on the distance, and the distance on the time.', `Litres per km times km per hour gives litres per hour.`, `$${c} \\cdot ${v} = ${round(c * v, 4)}$.`]); }
  if (i === 2) { const A = int(r, 2, 30), q = A * up; return num(`A pool is filled at ${q} litres a minute. When the water is ${T} cm deep, each extra cm of depth takes ${A} litres. How fast does the level rise then, in cm per minute?`, up, ['Volume depends on depth, and depth depends on time: $\\frac{dV}{dt} = \\frac{dV}{dh} \\cdot \\frac{dh}{dt}$.', `$${q} = ${A} \\cdot \\frac{dh}{dt}$.`, `So the level rises by $\\frac{${q}}{${A}} = ${up}$ cm per minute.`]); }
  const p = int(r, 2, 9), q = nonzero(r, -9, 9) / 10; return num(`An oven's temperature rises by ${p} °C for each step of its dial. When the dial stands at ${T}, a cake bakes ${Math.abs(q)} minutes ${q < 0 ? 'faster' : 'slower'} for each °C more. How does the baking time change per step of the dial, in minutes? Use a minus sign if it gets shorter.`, round(p * q, 3), ['The time depends on the temperature, and the temperature on the dial. The rates multiply.', 'Minutes per °C times °C per step gives minutes per step.', `$${q} \\cdot ${p} = ${round(p * q, 3)}$.`]);
};

/** A path of straight pieces with corners at whole numbers. */
const kinked = (r, n, lo, hi) => { const y = [int(r, lo, hi)]; for (let i = 1; i <= n; i++) y.push(Math.max(lo, Math.min(hi, y[i - 1] + int(r, -2, 2)))); return y; };
const two = (p, q, n) => ({ plot: { x: [0, n], y: [-1, 7], curves: [p.map((y, x) => [x, y]), q.map((y, x) => [x, y])], points: [[0, p[0], 'p'], [0, q[0], 'q']] } });
const fromTwoGraphs = (r) => {
  const n = 6, p = kinked(r, n, 0, 6), q = kinked(r, n, 0, 6), a = int(r, 0, n - 1), P = (p[a] + p[a + 1]) / 2, Q = (q[a] + q[a + 1]) / 2, dp = p[a + 1] - p[a], dq = q[a + 1] - q[a], t = int(r, 0, 1), x = a + 0.5; if (!dp || !dq || p.some((y, i) => i < n && y === q[i])) return null; // where they met, nobody could tell which goes on as p
  if (t === 0) return { ...num(`The two graphs $p$ and $q$ are made of straight pieces, with corners only at whole numbers. Let $h(x) = p(x)\\,q(x)$. Find $h'(${x})$.`, dp * Q + P * dq, [`At $${x}$ read off the heights $p = ${P}$ and $q = ${Q}$.`, `The slopes of the two pieces there are $p' = ${dp}$ and $q' = ${dq}$.`, `$h' = p'q + pq' = ${dp} \\cdot ${Q} + ${P} \\cdot ${paren(dq)} = ${dp * Q + P * dq}$.`]), show: two(p, q, n) };
  if (Number.isInteger(Q)) return null; const j = Math.floor(Q), dP = p[j + 1] - p[j];
  return { ...num(`The two graphs $p$ and $q$ are made of straight pieces, with corners only at whole numbers. Let $h(x) = p(q(x))$. Find $h'(${x})$.`, dP * dq, [`First the inner one: $q(${x}) = ${Q}$, and its slope there is $${dq}$.`, `Now go to $${Q}$ on the $x$-axis. The slope of $p$ is wanted there, not at $${x}$. It is $${dP}$.`, `$h'(${x}) = p'(${Q}) \\cdot q'(${x}) = ${dP} \\cdot ${paren(dq)} = ${dP * dq}$.`]), show: two(p, q, n) };
};
const cornersOfAChain = (r) => {
  const n = 6, c = int(r, 1, 5), m1 = int(r, -2, 2), m2 = int(r, -2, 2), y0 = int(r, 0, 5), q = kinked(r, n, 0, 6); if (m1 === m2) return null;
  const at = []; let outer = 0;
  for (let i = 1; i < n; i++) { const s = q[i] - q[i - 1], t = q[i + 1] - q[i], hl = s * (s > 0 ? (q[i] <= c ? m1 : m2) : q[i] < c ? m1 : m2), hr = t * (t > 0 ? (q[i] < c ? m1 : m2) : q[i] <= c ? m1 : m2); if (hl !== hr) at.push(i); }
  for (let i = 0; i < n; i++) if (Math.abs(q[i + 1] - q[i]) === 2 && (q[i] + q[i + 1]) / 2 === c) { at.push(i + 0.5); outer++; }
  if (at.length < 2) return null; at.sort((x, y) => x - y);
  return { ...num(`The plot shows $q$, made of straight pieces. Another function $p$ has the slope $${m1}$ to the left of ${c} and the slope $${m2}$ to the right of ${c}, without a gap. At how many places strictly between 0 and ${n} does $p(q(x))$ have no slope?`, at.length, [
    `Two things can make a corner: a corner of $q$, or a place where $q(x)$ passes through ${c}, because $p$ has its corner there.`, `On each side of a place, multiply the slope of $q$ by the slope of $p$ at the height that $q$ has on that side. Compare the two products.`, `They differ at $x = ${at.join(',\\ ')}$. ${outer ? `${outer === 1 ? 'One of these is' : `${outer} of these are`} inside a straight piece of $q$.` : 'All of these are corners of $q$.'}`, `So there are ${at.length} places. Where both products agree, for example both 0, the corner disappears.`]), show: { plot: { x: [0, n], y: [-1, 7], curves: [q.map((y, x) => [x, y])], points: q.map((y, x) => [x, y]) } } };
};

export default [
  { n: 10, skills: [
    { id: 'derivative-in-words', name: 'What a slope says about the world', lesson: '10.3', rungs: [
      [1050, 40, inWords], [1200, 40, unitsOf], [1300, 60, fromTable], [1400, 60, howMuchMore], [1550, 60, sureOf], [1650, 90, percentFor],
    ] },
    { id: 'corners-and-gaps', name: 'Graphs with corners and gaps', lesson: '10.4', rungs: [
      [1200, 60, fromSteps], [1350, 70, cornersAndPeaks], [1450, 75, fourSlopes], [1600, 80, markedPlaces],
    ] },
  ] },
  { n: 11, skills: [
    { id: 'rules-with-units', name: 'The rules on things you can measure', lesson: '11.3', rungs: [
      [1250, 60, throughALink], [1400, 75, cropGrowth], [1550, 80, perKilometre], [1650, 90, fromTwoGraphs], [1850, 150, cornersOfAChain],
    ] },
  ] },
];
