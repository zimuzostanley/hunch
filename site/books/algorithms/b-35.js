// Chapter 35: work and span, greedy schedules, parallel loops, running totals, races, and the serial step that spoils it all.
import { PUT, S, and, comma, flawed, int, lg, mark, names, nums, oneOf, pick, proof, range, round, s, sample, shuffle, sum, table, text } from './b-lib.js';

const f2 = (x) => String(round(x, 2)), code = (lines, x = {}) => ({ show: { code: lines.join('\n') }, ...x });

// ---------- Spawn and sync
/** A little program: blocks of spawned strands and the ones after them, closed by a sync. Gives lines, and who waits for whom. */
const program = (r, timed) => { const items = [], blocks = int(r, 1, 2), kinds = []; for (let b = 0; b < blocks; b++) { if (b || r() < 0.6) kinds.push('call'); const n = int(r, 1, 2); for (let i = 0; i < n; i++) { kinds.push('spawn', 'call'); } kinds.push('sync'); } if (r() < 0.75) kinds.push('call');
  const count = kinds.filter((k) => k !== 'sync').length, L = timed ? names(count) : sample(r, names(16), count).sort(); if (L.length < 5 || L.length > 8) return null; let i = 0, last = [], open = []; const pre = {}; for (const k of kinds) { if (k === 'sync') { last = [...last, ...open]; open = []; items.push('sync'); continue; } const v = L[i++]; pre[v] = [...last]; if (k === 'spawn') { open.push(v); items.push(`spawn ${v}`); } else { last = [v]; items.push(v); } }
  const t = Object.fromEntries(L.map((v) => [v, timed ? int(r, 1, 12) : 1])); return { L, pre, t, lines: items.map((x) => { const v = x.at(-1); return x === 'sync' ? x : `${x}()${timed ? `${' '.repeat(12 - x.length)}# ${t[v]} min` : ''}`; }) }; };
const finish = ({ L, pre, t }) => { const F = {}; for (const v of L) F[v] = t[v] + Math.max(0, ...pre[v].map((u) => F[u])); return F; };
const before = ({ L, pre }) => { const B = {}; for (const v of L) B[v] = new Set(pre[v].flatMap((u) => [u, ...B[u]])); return B; };
const minutes = (r) => { const p = program(r, true); if (!p) return null; const F = finish(p), span = Math.max(...Object.values(F)), W = sum(Object.values(p.t)); if (W - span < 5) return null;
  return nums('A spawned call may run at the same time as the lines after it. At sync we wait for all calls spawned so far. How long does this take with one processor? And how long with as many processors as we like?', [['One processor', W], ['As many as we like', span]], [`One processor does everything in turn: ${Object.values(p.t).join(' + ')} = ${W}.`, `Otherwise each line starts when the line before it (or the sync) lets it. They end at ${p.L.map((v) => `${v} ${F[v]}`).join(', ')}.`, `So it takes ${span} minutes. A call spawned later starts later: it has to wait for the lines above it.`], code(p.lines)); };
const together = (r) => { const p = program(r, false); if (!p) return null; const B = before(p), v = pick(r, p.L), free = p.L.filter((u) => u !== v && !B[v].has(u) && !B[u].has(v)); if (free.length < 1 || free.length > 4) return null; const T = Object.fromEntries(p.L.map((x) => [x, int(r, 2, 99)]));
  return text(`Which calls may run at the same time as ${v}?`, free, 'letters in order, like B D', [`Always before ${v}: ${B[v].size ? and([...B[v]].sort()) : 'nothing'}.`, `Always after ${v}: ${p.L.some((u) => B[u].has(v)) ? and(p.L.filter((u) => B[u].has(v))) : 'nothing'}.`, `The rest is free: ${and(free)}. No line of the program puts them in an order with ${v}.`], code(p.lines, { data: { T } })); };
const meaning = (r) => { const n = int(r, 2, 64);
  return mark(r, `A program uses spawn and sync, and runs on a machine with ${n} processors. Tap what is true.`, [
    ['spawn allows a call to run at the same time. It doesn’t force it.', true, 'If no processor is free, the call simply runs in turn.'], ['A right program gives the same result on a single processor.', true, 'Whoever needs several processors for the right result has made a mistake.'], ['Before a procedure returns, it waits for all calls that it has spawned.', true, 'There is a sync at the end of each procedure, also if it isn’t written.'], ['A result of a spawned call may only be used after a sync.', true, 'Before that, it may not be there yet.'], ['The program doesn’t say which processor does what.', true, 'That is left to the scheduler.'],
    ['Each spawn starts work on another processor at once.', false, 'It only gives leave. The scheduler decides.'], [`With ${n} processors the program always runs ${n} times as fast.`, false, 'Calls that wait for each other can’t be shared out.'], ['After a spawn, the caller waits until the call is finished.', false, 'It goes on at once. Only at a sync does it wait.'], ['sync stops all other procedures of the program.', false, 'It only waits for the calls that this procedure has spawned.'], [`More than ${n} calls may not be spawned at the same time.`, false, 'They may. Those that find no processor wait for their turn.'],
  ], null); };
const recursion = (r) => { const a = int(r, 1, 3), b = int(r, a + 1, 6), c = int(r, 1, 4), n = int(r, 9, 30), C = {}, D = {}; for (let i = -9; i <= n; i++) { C[i] = i <= c ? 1 : 1 + C[i - a] + C[i - b]; D[i] = i <= c ? 1 : 1 + D[i - a]; } if (C[n] > 2500 || n - b <= c) return null;
  return nums(`F(${n}) is called. How many calls of F are there in all, this one included? How many calls has the longest chain in which each call was made by the one before?`, [['Calls', C[n]], ['Longest chain', D[n]]], [`Calls: C(n) = 1 + C(n − ${a}) + C(n − ${b}), and C(n) = 1 for n ≤ ${c}.`, `From below: ${range(c + 1, Math.min(n, c + 5)).map((i) => `C(${i}) = ${C[i]}`).join(', ')}, … up to C(${n}) = ${comma(C[n])}.`, `The longest chain always takes the larger argument: ${n}, ${n - a}, ${n - 2 * a}, … That gives ${D[n]} calls.`, 'The number of calls grows exponentially, the chain only like n. So much can be done at the same time, though most of it is wasted work.'], code(['F(n):', `    if n <= ${c}:`, '        return n', `    spawn x = F(n - ${a})`, `    y = F(n - ${b})`, '    sync', '    return x + y'], { data: { n } })); };

// ---------- The two limits
const limits = (r) => { const D = int(r, 3, 60), W = int(r, 5 * D, 90 * D), P = int(r, 2, 120), k = Math.ceil(W / D);
  return nums(`A computation has ${comma(W)} steps in all, and its longest chain has ${D} steps. How many steps does it take on ${P} processors, at least? At most how many times as fast as one processor can it ever get, with any number of them? (Round to 2 decimal places.)`, [['Steps, at least', Math.max(Math.ceil(W / P), D)], ['Speed-up, at most', W / D, 0.01]], [`${P} processors do at most ${P} steps at once: ${comma(W)} / ${P} = ${f2(W / P)}, so at least ${Math.ceil(W / P)}.`, `The chain has to be done one by one: at least ${D}. The larger number counts.`, `So no number of processors gets below ${D}. The speed-up is at most ${comma(W)} / ${D} ≈ ${f2(W / D)}.`, `More than about ${k} processors are of no use here. Work through span is called the parallelism.`], { data: { P } }); };
const measured = (r) => { const p = pick(r, [2, 4, 5, 8, 10]), q = p * pick(r, [4, 5, 8, 10, 16]), a = int(r, 20, 400), b = int(r, 3, 90); if (b >= a) return null; const W = Math.min(p * a, q * b), low = b - W / q; if (low <= 0 || p * a >= q * b || b < a / (q / p)) return null; if (!Number.isInteger(low * 100)) return null;
  return nums(`A program with a greedy schedule took ${a} s on ${p} processors and ${b} s on ${q}. A greedy schedule never takes longer than work / P + span. How long could it take on one processor, at most? How large is its span, at most? And at least?`, [['One processor, at most', W], ['Span, at most', b], ['Span, at least', low]], [`${p} processors do at most ${p} · ${a} = ${comma(p * a)} s of work in this time. (The other run only says ${comma(q * b)}.)`, `No run is shorter than the span. So the span is at most ${b} s.`, `${b} ≤ work / ${q} + span. So the span is at least ${b} − ${comma(W)} / ${q} = ${f2(low)} s.`, `On still more processors it will never get below ${f2(low)} s. Two measurements have told us that.`]); };
const crossing = (r) => { const s1 = int(r, 1, 20), w2 = int(r, 10, 200) * 10, d = int(r, 2, 40), x = int(r, 2, 60), w1 = w2 + d * x + int(r, 1, d - 1 || 1), s2 = s1 + d; if (d < 2 || (w1 - w2) % d === 0) return null; const P = Math.ceil((w1 - w2) / d), p = pick(r, [2, 4, 5, 10]);
  return nums(`Two programs do the same. A has the work ${comma(w1)} and the span ${s1}, B the work ${comma(w2)} and the span ${s2}. Say that a program takes work / P + span on P processors. How long do they take on ${p}? From how many processors on is A faster?`, [[`A on ${p}`, w1 / p + s1, 0.01], [`B on ${p}`, w2 / p + s2, 0.01], ['A is faster from', P]], [`A: ${comma(w1)} / ${p} + ${s1} = ${f2(w1 / p + s1)}. B: ${comma(w2)} / ${p} + ${s2} = ${f2(w2 / p + s2)}.`, `A is faster if (${comma(w1)} − ${comma(w2)}) / P < ${s2} − ${s1}, so if P > ${w1 - w2} / ${d} ≈ ${f2((w1 - w2) / d)}.`, `So from ${P} processors on.`, 'With few processors the work decides, with many the span. A test on a small machine can mislead.']); };
const slack = (r) => { const c = int(r, 4, 50), P = int(r, 4, 256);
  return proof(PUT, `On ${P} processors, work divided by span is at least ${comma(c * P)}, that is ${c} · ${P}. Then a greedy schedule takes at most 1/${c} more time than perfect sharing of the work.`, [
    [`The span is at most the work divided by ${comma(c * P)}.`, []],
    [`So the span is at most 1/${c} of the time that perfect sharing takes, work / ${P}.`, [0]],
    [`A greedy schedule takes at most work / ${P} + span.`, []],
    [`So it takes at most 1 + 1/${c} times work / ${P}.`, [1, 2]],
  ], ['Compare the two terms of the bound.', 'If there is far more to do at once than there are processors, the chain hardly matters.'], { data: { c, P } }); };
const twiceBest = (r) => { const P = int(r, 2, 500);
  return proof(PUT, `On ${P} processors, a greedy schedule takes at most twice as long as the best schedule of all.`, [
    [`${P} processors do at most ${P} units of work in each step. So the best schedule takes at least work / ${P}.`, []],
    ['The longest chain has to be done one by one. So the best schedule takes at least the span.', []],
    [`A greedy schedule takes at most work / ${P} + span.`, []],
    ['Each of the two terms is at most the time of the best schedule. So their sum is at most twice as much.', [0, 1, 2]],
  ], ['There are two lower bounds for the best, and one upper bound for greedy.', 'It is hard to find the best schedule. But one that is never more than twice as long is easy.'], { data: { P } }); };

// ---------- Greedy steps
const tasks = (r, n) => { const V = names(n), pre = Object.fromEntries(V.map((v, i) => [v, i ? sample(r, V.slice(Math.max(0, i - 4), i), pick(r, [0, 1, 1, 1, 2])).filter(Boolean).sort() : []])); return { V, pre }; };
const waits = ({ V, pre }) => table(['Task', 'Waits for'], V.map((v) => [v, pre[v].join(', ') || 'nothing']));
const chain = ({ V, pre }) => { const d = {}; for (const v of V) d[v] = 1 + Math.max(0, ...pre[v].map((u) => d[u])); return Math.max(...Object.values(d)); };
const rounds = ({ V, pre }, P) => { const done = new Set(), out = []; while (done.size < V.length) { const now = V.filter((v) => !done.has(v) && pre[v].every((u) => done.has(u))).slice(0, P); now.forEach((v) => done.add(v)); out.push(now); } return out; };
const schedule = (r) => { const T = tasks(r, int(r, 8, 10)), P = int(r, 2, 3), R = rounds(T, P), full = R.filter((x) => x.length === P).length, span = chain(T); if (full < 1 || full === R.length || span < 3) return null;
  return nums(`Each task takes one minute. In each minute, ${P} processors take tasks whose forerunners are all done, as many as they can. If there are too many, they take the first by the alphabet. How many minutes keep all processors busy? How many don’t? And how long is the longest chain of tasks?`, [['All busy', full], ['Some idle', R.length - full], ['Longest chain', span]], [`Minute by minute: ${R.map((x) => x.join('')).join(', ')}.`, `So ${s(full, 'full minute')} and ${R.length - full} with somebody idle, ${R.length} in all.`, `${T.V.length} tasks allow at most ${Math.floor(T.V.length / P)} full minutes. The chain of ${span} allows at most ${span} others, because each of them shortens all longest chains.`], { ...waits(T), data: { P } }); };
const extremes = ({ V, pre }, P) => { const n = V.length, bit = Object.fromEntries(V.map((v, i) => [v, 1 << i])), need = V.map((v) => pre[v].reduce((a, u) => a | bit[u], 0)), memo = new Map(); const go = (m) => { if (m === (1 << n) - 1) return [0, 0]; if (memo.has(m)) return memo.get(m); const ready = V.map((_, i) => i).filter((i) => !(m >> i & 1) && (need[i] & m) === need[i]); let lo = 99, hi = 0; const choose = (i, k, x) => { if (k === Math.min(P, ready.length)) { const [a, b] = go(m | x); lo = Math.min(lo, a + 1); hi = Math.max(hi, b + 1); return; } if (i < ready.length) { choose(i + 1, k + 1, x | 1 << ready[i]); choose(i + 1, k, x); } }; choose(0, 0, 0); memo.set(m, [lo, hi]); return [lo, hi]; }; return go(0); };
const luck = (r) => { const T = tasks(r, int(r, 7, 9)), P = 2, [lo, hi] = extremes(T, P); if (hi === lo) return null; const span = chain(T);
  return nums('Each task takes one minute, and there are 2 processors. They never rest while a task is ready, but which ready tasks they take is up to chance. How long does it take with luck? How long with bad luck? And what does the bound work / 2 + span say?', [['With luck', lo], ['With bad luck', hi], ['Bound', T.V.length / 2 + span]], [`The longest chain has ${span} tasks. With luck, its tasks are taken early.`, `With bad luck others come first, and in the end one processor has nothing to do. That gives ${hi} instead of ${lo}.`, `The bound: ${T.V.length} / 2 + ${span} = ${T.V.length / 2 + span}. It holds for each greedy choice.`, 'So greedy may miss the best schedule, but never by more than a factor 2.'], waits(T)); };
const twoKinds = (r) => { const P = int(r, 2, 64), W = P * int(r, 5, 200), D = int(r, 4, 90);
  return proof(PUT, `A computation has ${comma(W)} strands of one step, and its longest chain has ${D}. On ${P} processors, a greedy schedule needs at most ${comma(W / P + D)} steps.`, [
    [`A step in which all ${P} processors work does ${P} strands. So there are at most ${comma(W / P)} such steps.`, []],
    ['In any other step, all strands that are ready get done, as greedy leaves nobody idle without need.', []],
    ['Each longest chain of what is left begins with a ready strand. So such a step shortens the longest chain by one.', [1]],
    [`So there are at most ${D} steps of this other kind.`, [2]],
    [`Each step is of one of the two kinds. So there are at most ${comma(W / P)} + ${D} steps.`, [0, 3]],
  ], ['Sort the steps into two kinds, and count each kind on its own.', 'Full steps use up the work. The others use up the chain.'], { data: { P, W, D } }); };
const layers = (r) => { const P = int(r, 3, 64), D = int(r, 3, 30), W = D + P * int(r, 5, 200);
  return proof(PUT, `Brent’s sharper bound: a computation with ${comma(W)} strands and a longest chain of ${D} can be done on ${P} processors in at most ${comma((W - D) / P + D)} steps.`, [
    [`Put each strand into a layer, by the length of the longest chain that ends with it. This gives ${D} layers.`, []],
    ['Strands in one layer never wait for each other. So the layers can be done one after another, each at will.', [0]],
    [`A layer with m strands takes m/${P} steps, rounded up. That is at most (m − 1)/${P} + 1.`, [1]],
    [`Add this up over all ${D} layers: the m add up to ${comma(W)}, and the ones to ${D}.`, [2]],
    [`So it takes at most (${comma(W)} − ${D})/${P} + ${D} steps.`, [3]],
  ], ['Do the work layer by layer. What does one layer cost?', 'It is a little better than work / P + span, because the chain isn’t counted twice.'], { data: { P, W, D } }); };
const greedyFlaw = (r) => { const P = int(r, 3, 128), D = int(r, 5, 80);
  return flawed(r, `Greedy schedules on ${P} processors, for a computation whose longest chain has ${D} strands of one step. In at most ${D} steps somebody is idle.`, [
    ['Look at the strands that aren’t done yet, and at a longest chain among them.'],
    ['Its first strand is ready, as nothing that it waits for is left.', 'Its first strand may still wait for others. But then it will be ready soon.', 'If it waited for something left over, the chain could be made longer.'],
    [`If somebody is idle, fewer than ${P} strands are ready, and all of them get done in this step.`, `If somebody is idle, exactly one strand is ready, and it gets done in this step.`, `There may be several ready strands, only fewer than ${P}.`],
    ['So each longest chain loses its first strand. The longest chain of what is left is shorter by one.', 'So each longest chain loses its first strand. But a new one of the same length may appear.', 'What is left only shrinks. A chain in it that lost no strand was not a longest one.'],
    [`It begins with ${D}, and never grows. So this can happen at most ${D} times.`],
  ], ['Steps with all processors busy also shorten the longest chain each time.', `The number of idle steps depends on the work, not on the chain.`], { data: { P, D } }); };

// ---------- Parallel loops
const loopCost = (r) => { const a = int(r, 2, 12), nest = r() < 0.6, b = nest ? int(r, 2, 10) : 0, c = int(r, 1, 40), m = 2 ** a, n = 2 ** b; if (a + b > 12) return null; const inner = nest ? 2 * (n - 1) + n * c : c, W = 2 * (m - 1) + m * inner, D = 2 * a + (nest ? 2 * b : 0) + c;
  return nums(`A parallel loop hands out its rounds by halving: each split costs 1 step, and so does each join on the way back. ${nest ? 'The inner loop does the same. ' : ''}What is the span? And what is the work?`, [['Span', D], ['Work', W]], [`${comma(m)} rounds need ${a} levels of splits and ${a} of joins: ${2 * a}.${nest ? ` The inner loop adds ${2 * b}.` : ''} Then comes one body of ${c}: ${D}.`, `Work: ${comma(m)} rounds need ${comma(m - 1)} splits and as many joins.`, nest ? `One inner loop: 2 · ${comma(n - 1)} + ${comma(n)} · ${c} = ${comma(inner)}. In all 2 · ${comma(m - 1)} + ${comma(m)} · ${comma(inner)} = ${comma(W)}.` : `In all 2 · ${comma(m - 1)} + ${comma(m)} · ${c} = ${comma(W)}.`, 'So the splits hardly cost work, but they do show in the span.'], code([`parallel for i = 1 to ${m}:`, ...(nest ? [`    parallel for j = 1 to ${n}:`, `        work(i, j)     # ${s(c, 'step')}`] : [`    work(i)            # ${s(c, 'step')}`])])); };
const loopFacts = (r) => mark(r, 'Tap the lines that give the right span. The innermost body takes one step.', [
  ['n rounds in a parallel loop: Θ(lg n)', true, 'The splits form a tree with lg n levels.'], ['Two parallel loops, one inside the other, n rounds each: Θ(lg n)', true, 'The spans add up: lg n + lg n.'], ['A parallel loop of n rounds, an ordinary loop of n rounds inside: Θ(n)', true, 'lg n + n.'], ['An ordinary loop of n rounds, a parallel loop of n rounds inside: Θ(n lg n)', true, 'The n rounds come one after another, each with lg n.'], ['An ordinary loop that spawns n calls one by one: Θ(n)', true, 'The spawning itself is a chain.'], ['n² rounds in a single parallel loop: Θ(lg n)', true, 'The logarithm of n² is 2 lg n.'],
  ['n rounds in a parallel loop: Θ(1)', false, 'The rounds must be handed out, by a tree with lg n levels.'], ['Two parallel loops, one inside the other, n rounds each: Θ(lg² n)', false, 'The spans add up, they don’t multiply.'], ['A parallel loop of n rounds, an ordinary loop of n rounds inside: Θ(n lg n)', false, 'It is lg n + n. The longest chain goes through only one inner loop.'], ['An ordinary loop of n rounds, a parallel loop of n rounds inside: Θ(lg n)', false, 'The n rounds come one after another.'], ['An ordinary loop that spawns n calls one by one: Θ(lg n)', false, 'The last call is only spawned after n steps.'], ['n² rounds in a single parallel loop: Θ(lg² n)', false, 'The logarithm of n² is 2 lg n, not lg² n.'],
], 'One loop in a parallel round: add the spans. Ordinary rounds: multiply.');
const grain = (r) => { const k = int(r, 10, 24), c = int(r, 3, 90), i = int(r, 0, 7), g = 2 ** i, L = (j) => c * (k - j) + 2 ** j; if (Number.isInteger(lg(c))) return null; const best = Math.ceil(lg(c)); if (best >= k) return null;
  return nums(`A loop with $2^{${k}}$ rounds of one step is split by halving, down to pieces of g rounds. A piece is done in order. Each level of splits costs ${c} steps of span. What is the span with g = ${g}? Which power of two as g gives the smallest span? And how large is that span?`, [[`Span with g = ${g}`, L(i)], ['Best g', 2 ** best], ['Smallest span', L(best)]], [`g = $2^{${i}}$ leaves ${k - i} levels: ${k - i} · ${c} + ${g} = ${L(i)}.`, `Doubling g saves one level, ${c} steps, and costs g more steps. That pays as long as g < ${c}.`, `So double until g = ${2 ** best}: ${k - best} · ${c} + ${2 ** best} = ${L(best)}.`, 'Real systems stop splitting early for this reason. Tiny pieces cost more to hand out than to do.']); };
const lgLevels = (r) => { const q = int(r, 2, 5), n = int(r, 100, 90000); let k = 0; while (q ** k < n) k++;
  return proof(PUT, `In one step a strand can start at most ${s(q - 1, 'more strand', 'more strands')}. Then it takes at least ${k} steps until ${comma(n)} strands are at work.`, [
    ['In the beginning there is one strand.', []],
    [`In one step, the number of strands grows at most to ${q} times as many.`, []],
    [`So after j steps there are at most $${q}^j$ strands.`, [0, 1]],
    [`After ${k - 1} steps that is at most ${comma(q ** (k - 1))}, fewer than ${comma(n)}. So at least ${k} steps are needed.`, [2]],
  ], ['How fast can the number of strands grow?', 'So the logarithm in the span of a parallel loop isn’t clumsiness. Handing out the work takes that long.'], { data: { k } }); };
const coarse = (r) => { const k = int(r, 8, 30), g = int(r, 2, k);
  return proof(PUT, `A loop with $2^{${k}}$ rounds of one step has the span 2 · ${k} + 1 if it is split to the end. If pieces of at most ${g} rounds are done in order, the span is at most ${2 * k + g}.`, [
    [`Splitting stops no later than after ${k} levels, as pieces only get smaller.`, []],
    [`So splits and joins together add at most 2 · ${k} to a chain.`, [0]],
    [`Each chain goes through just one piece, and that has at most ${g} rounds of one step.`, []],
    [`So the longest chain has at most 2 · ${k} + ${g} steps.`, [1, 2]],
  ], ['What does a chain pass on its way from the first split to the last join?', 'So as long as a piece isn’t longer than about lg n, the span keeps its order. And there are far fewer splits.'], { data: { k, g } }); };

// ---------- Running totals
const sweep = (A) => { const n = A.length, k = lg(n), up = [A]; for (let i = 0; i < k; i++) { const x = up.at(-1); up.push(range(0, x.length / 2 - 1).map((j) => x[2 * j] + x[2 * j + 1])); } const down = []; down[k] = [0]; for (let i = k - 1; i >= 0; i--) down[i] = up[i].map((_, j) => down[i + 1][j >> 1] + (j % 2 ? up[i][j - 1] : 0)); return { up, down, k }; };
const twoSweeps = (r) => { const A = range(1, 8).map(() => int(r, 0, 9)), { up, down } = sweep(A), l = int(r, 1, 2), j = int(r, l === 2 ? 1 : 1, up[l].length - 1), w = 2 ** l, a = j * w + 1, b = a + w - 1;
  return nums(`Running totals of ${A.join(', ')} with a tree. On the way up, each node adds its two children. On the way down, each node is given the sum of all numbers left of its part, and tells its children theirs. Take the node over places ${a} to ${b}. What is its sum? What is it given? What does it tell its right child?`, [['Its sum', up[l][j]], ['It is given', down[l][j]], ['To its right child', down[l - 1][2 * j + 1]]], [`Its sum: ${A.slice(a - 1, b).join(' + ')} = ${up[l][j]}.`, `Left of place ${a}: ${A.slice(0, a - 1).join(' + ')} = ${down[l][j]}.`, `The right child also has the left half of this part on its left, with the sum ${up[l - 1][2 * j]}: ${down[l][j]} + ${up[l - 1][2 * j]} = ${down[l - 1][2 * j + 1]}.`, 'Each node only needs what its parent and its sibling know. So a whole level can work at the same time.']); };
const pack = (r) => { const A = range(1, 10).map(() => int(r, 1, 60)), m = pick(r, [['even', (x) => x % 2 === 0], ['odd', (x) => x % 2 === 1], ['above 30', (x) => x > 30], ['below 25', (x) => x < 25], ['divisible by 3', (x) => x % 3 === 0]]), f = A.map((x) => (m[1](x) ? 1 : 0)), i = int(r, 5, 9), n = sum(f); if (!f[i] || n < 4 || n > 8 || A.filter((x) => x === A[i]).length > 1) return null; const b = sum(f.slice(0, i)); if (b < 2) return null;
  return nums(`From ${A.join(', ')}, a new list takes all numbers that are ${m[0]}, in the same order. Each number gets a flag, 1 if it stays and 0 if not. Then the running totals of the flags are found. What is the total up to and including ${A[i]}? At which place of the new list does ${A[i]} go? How long is that list?`, [['Running total', b + 1], ['Place', b + 1], ['Length', n]], [`The flags: ${f.join(', ')}.`, `The running totals: ${f.map((_, j) => sum(f.slice(0, j + 1))).join(', ')}.`, `At ${A[i]} the total is ${b + 1}. That is its place, as exactly ${b} numbers that stay come before it.`, `So each number knows its place without asking the others, and all can move at the same time. The last total, ${n}, is the length.`], { data: { i } }); };
const leftSums = (r) => { const k = int(r, 3, 30), c = int(r, 1, 99);
  return proof(PUT, `A tree over $2^{${k}}$ numbers. The top is given ${c}, a total carried over from before. On the way down each node is given the right sum: ${c} plus all numbers left of its part.`, [
    [`For the top, ${c} is right. Its part is everything, and nothing lies left of it.`, []],
    ['Let a node be given the right sum v. Its left child begins at the same place, so v is right for it, too.', []],
    ['Left of the right child lie also the numbers of the left child. Their sum x was found on the way up, and the right child is given v + x.', []],
    ['So if a level is right, the next one is right as well.', [1, 2]],
    [`So all ${k} levels below the top are right, down to the single places.`, [0, 3]],
  ], ['What does each node promise to its children?', 'At the bottom each place knows the sum of all before it. Adding its own number gives the running total.'], { data: { k } }); };
const depthNeeded = (r) => { const q = int(r, 2, 5), n = int(r, 100, 90000); let k = 0; while (q ** k < n) k++;
  return proof(PUT, `The sum of ${comma(n)} numbers has a chain of at least ${k} additions, whatever the method, if one addition takes at most ${q} numbers.`, [
    ['A value made without any addition depends on at most one of the numbers.', []],
    [`A value made by an addition depends on at most what its ${q} inputs depend on, together.`, []],
    [`So a value with a longest chain of j additions depends on at most $${q}^j$ numbers.`, [0, 1]],
    [`The whole sum depends on all ${comma(n)} numbers, as changing any of them changes it.`, []],
    [`With ${k - 1} additions in a chain it could only depend on ${comma(q ** (k - 1))}. So at least ${k} are needed.`, [2, 3]],
  ], ['On how many of the numbers can a value depend after j additions?', 'So a tree is the best shape there is. The two sweeps for running totals are only about twice as deep.'], { data: { k } }); };
const inPlace = (r) => { const k = int(r, 3, 30), c = int(r, 2, 99);
  return proof(PUT, `A list of $2^{${k}}$ numbers, cut into blocks of 2, 4, 8, … cells. On the way up the last cell of each block gets the block’s sum. Then the last cell of all gets ${c}, a total from before. On the way down, in each block, the middle cell t and the last cell v become v and v + t. In the end each cell holds ${c} plus all numbers before it.`, [
    [`At the start of the way down all is one block. The ${c} in its last cell is right, as no number comes before it.`, []],
    [`Now take a block whose last cell holds v, and let v be right: ${c} plus all numbers before the block.`, []],
    ['Its middle cell is the last one of its left half. It still holds t, the sum of that half, as larger blocks never write there.', [1]],
    ['The left half gets v in its last cell. That is right, for it begins where the block begins.', [1]],
    ['The right half gets v + t. That is right, for the left half comes before it as well.', [1, 2]],
    [`So it is right for blocks of every size, after ${k} rounds also for single cells.`, [0, 3, 4]],
  ], ['What must the last cell of a block hold before the block is split?', 'So no second list is needed, and blocks of one size can work at the same time. Graphics cards do it like this.'], { data: { k } }); };
const inPlaceCost = (r) => { const k = int(r, 3, 19), n = 2 ** k, t = int(r, 2, 60);
  return proof(PUT, `Running totals of ${comma(n)} = $2^{${k}}$ numbers in place: on the way up each block of 2, 4, 8, … cells adds its middle cell to its last one, on the way down each block swaps and adds once. That takes ${comma(2 * (n - 1))} additions, in ${2 * k} rounds that can each run in parallel. At ${t} ns a round that is ${comma(2 * k * t)} ns, with enough processors.`, [
    [`For blocks of size $2^j$ there are $2^{${k} - j}$ blocks, and each adds once on the way up.`, []],
    [`For all sizes together: ${comma(n / 2)} + ${comma(n / 4)} + … + 1 = ${comma(n - 1)} additions on the way up.`, [0]],
    [`The way down visits the same blocks, with one addition each: ${comma(n - 1)} more.`, [1]],
    ['Two blocks of the same size share no cell. So they can work at the same time without a race.', []],
    [`So each size is one round on each way: 2 · ${k} rounds.`, [3]],
    [`Together ${comma(2 * (n - 1))} additions in ${2 * k} rounds, and ${2 * k} · ${t} = ${comma(2 * k * t)} ns.`, [2, 4]],
  ], ['Count the blocks of each size. Then ask which of them may work at the same time.', `One after the other it takes ${comma(n - 1)} additions. So the work only doubles, and the chain gets far shorter.`], { data: { k } }); };
const whichOps = (r) => { const n = int(r, 100, 900000), op = pick(r, ['the largest number so far', 'the smallest number so far', 'the product so far', 'the text so far, for joining texts']);
  return flawed(r, `Running totals in a tree work for more than sums. For ${comma(n)} values one gets ${op} at each place in the same way.`, [
    ['The way up joins values in another grouping than a loop from left to right.'],
    ['That gives the same if a ∘ (b ∘ c) is always (a ∘ b) ∘ c. Here this is true.', 'That gives the same if a ∘ b is always b ∘ a. This is what the method needs.', 'Only the grouping changes. The order from left to right stays as it was.'],
    ['Minus fails here: 9 − (5 − 1) = 5, but (9 − 5) − 1 = 3. So there are no running differences by this method.', 'Minus works as well, as 9 − (5 − 1) and (9 − 5) − 1 are the same.', '9 − 4 is 5, and 4 − 1 is 3.'],
    ['The top is given a value that changes nothing, as 0 does for sums.', 'The top is always given 0, for any operation.', 'With products 0 would spoil everything. There it has to be 1.'],
    [`So each place gets its value after about 2 · ${Math.ceil(lg(n))} levels, with a number of joins that is proportional to ${comma(n)}.`],
  ], ['A tree needs far more work than a loop from left to right.', 'The method only works if all values are different.'], { data: { n } }); };

// ---------- Races
const lost = (r) => { const s0 = int(r, 0, 60), k = int(r, 2, 4), a = Array.from({ length: k }, () => int(r, 1, 30)); if (new Set(a).size < k) return null; const all = new Set(); for (let m = 1; m < 1 << k; m++) all.add(s0 + sum(a.filter((_, i) => m >> i & 1)));
  return nums(`total is ${s0}. At the same time ${k} strands add ${and(a)} to it. Each strand reads total, adds its own number, and writes the result back. What is the smallest value that total can have at the end? The largest? And how many different values are possible?`, [['Smallest', s0 + Math.min(...a)], ['Largest', s0 + sum(a)], ['Different values', all.size]], [`If all come one after another, nothing is lost: ${s0 + sum(a)}.`, `If all read ${s0} first, only the last writer counts. With ${Math.min(...a)} as the last that is ${s0 + Math.min(...a)}.`, `In general any of the strands may get lost, but never all of them, as the last writer’s number is always in.`, `So each sum of at least one of the numbers can come out: ${s(all.size, 'different value')}.`]); };
const LOOPS = [
  ['C[i] = A[i] + B[i]', true, 'Each round writes its own cell of C.'], ['A[i] = 2 * A[i]', true, 'Each round only touches its own cell.'], ['C[i] = A[1]', true, 'All read A[1], but nobody writes it.'], ['C[n + 1 - i] = A[i]', true, 'Different rounds write different cells.'], ['C[2 * i] = A[i]', true, 'Different i give different cells.'], ['C[i] = A[i] + A[i + 1]', true, 'Cells of A are read twice, and that is harmless.'], ['C[i] = max(A[i], C[i])', true, 'Each round only touches its own cell of C.'],
  ['total = total + A[i]', false, 'All rounds read and write total.'], ['A[i] = A[i + 1]', false, 'Round i reads the cell that round i + 1 writes.'], ['C[floor(i / 2)] = A[i]', false, 'Rounds 2 and 3 write the same cell.'], ['if A[i] > m: m = A[i]', false, 'All rounds read m, and several may write it.'], ['A[i] = A[i - 1] + 1', false, 'Round i reads the cell that round i − 1 writes.'], ['C[1] = A[i]', false, 'All rounds write the same cell.'], ['A[n + 1 - i] = A[i]', false, 'Round 1 writes A[n], and round n reads it.'], ['C[A[i]] = i', false, 'If a number occurs twice in A, two rounds write the same cell.'],
];
const raceFree = (r) => mark(r, 'Each line is the body of a parallel loop over i from 1 to n. A, B and C are lists of numbers with room enough. Tap the loops that can’t have a race.', LOOPS, 'A race: two strands without an order touch the same cell, and at least one of them writes.');
const racing = (r) => { const T = tasks(r, 6), cells = ['x', 'y', 'z'], use = Object.fromEntries(T.V.map((v) => { const w = pick(r, [...cells, '']), R = sample(r, cells, int(r, 0, 2)).sort(); return [v, { R, w }]; })), B = before({ L: T.V, pre: T.pre }), bad = []; T.V.forEach((a, i) => T.V.slice(i + 1).forEach((b) => { if (B[b].has(a)) return; const hit = cells.filter((c) => (use[a].w === c && (use[b].w === c || use[b].R.includes(c))) || (use[b].w === c && use[a].R.includes(c))); if (hit.length) bad.push([a + b, hit]); })); if (bad.length < 1 || bad.length > 3 || T.V.every((v) => !T.pre[v].length)) return null;
  return text('The table shows for each strand what it waits for, and which cells it reads and writes. Which pairs of strands race?', bad.map((x) => x[0]), 'pairs by the alphabet, like AC BD', [`Two strands race if neither has to wait for the other, they touch the same cell, and at least one writes it.`, ...bad.map(([p, c]) => `${p[0]} and ${p[1]}: no order, both use ${and(c)}.`), 'Waiting can go through others: if C waits for B and B for A, then C comes after A.'], table(['Strand', 'Waits for', 'Reads', 'Writes'], T.V.map((v) => [v, T.pre[v].join(', ') || 'nothing', use[v].R.join(', ') || 'nothing', use[v].w || 'nothing']))); };
const maxRace = (r) => { const a = int(r, 20, 60), b = int(r, a + 5, 99);
  return flawed(r, `“If A[i] > m, then m = A[i]”, in a parallel loop with m = 0 at first. For A = [${b}, ${a}] this can end with m = ${a}.`, [
    [`Round 1 compares ${b} with 0, and round 2 compares ${a} with 0. Both tests succeed.`],
    [`This is possible, as neither round has to wait for the other.`, `This is impossible, as round 1 has the smaller number and so comes first.`, 'The number of a round says nothing about when it runs.'],
    [`Now round 1 writes ${b}, and after that round 2 writes ${a}.`, `Now round 1 writes ${b}. Round 2 tests again, sees that ${a} is too small, and writes nothing.`, 'The test is over already. Nobody makes the round look again.'],
    [`So m ends as ${a}, though ${b} is larger.`],
    ['A tree helps: take the larger of each pair, then the larger of these, and so on. Each strand writes its own cell.', 'It helps to test twice before writing. Then nothing can happen in between.', 'Between the last test and the writing there is still a gap.'],
  ], ['m can only grow, so the largest number always stays.', 'With a parallel loop all rounds run at exactly the same time.'], { data: { a, b } }); };
const ownCell = (r) => { const n = int(r, 100, 900000);
  return proof(PUT, `The sum of ${comma(n)} numbers by halves, both halves at the same time, has no race.`, [
    ['Each call adds up its own part, and writes only one cell: its own result.', []],
    ['Two calls that may run at the same time have different result cells. So they never write the same cell.', [0]],
    ['A call reads the results of its two halves only after the sync, so after they have been written.', []],
    [`The ${comma(n)} numbers themselves are only read, never written.`, []],
    ['So no cell is written by one strand while another one without an order touches it.', [1, 2, 3]],
  ], ['Go through all kinds of cells: who writes them, and who reads them, and when?', 'And without a race, the result is the same for each schedule.'], { data: { n } }); };

const sameResult = (r) => { const n = int(r, 10, 90000);
  return proof(PUT, `A program with ${comma(n)} strands has no race. Then each strand reads the same values in every schedule.`, [
    [`Suppose not. Compare two schedules, and let A be the first of the ${comma(n)} strands in one of them that reads something else in the other.`, []],
    ['Take a cell that A reads. All strands that write it come before A or after A in the order of the program, or there would be a race.', [0]],
    ['These writers are in order among themselves as well. So in both schedules the same strand W is the last to write the cell before A reads it.', [1]],
    ['W runs before A. So W has read the same values in both, and has written the same.', [0, 2]],
    ['So A finds the same value in both. That contradicts the choice of A.', [0, 3]],
  ], ['Look for the first strand at which two schedules differ.', 'So without a race, one test run says something about all schedules. With a race it may not.'], { data: { n } }); };

// ---------- Merging in parallel
const shares = (r) => { const m = int(r, 6, 400), n = 2 * m + 1 + 0, k = int(r, 5, n - 2), q = m + 1; if (k % 2 === 0) return null; const h = (k - 1) / 2, a = m + k, b = h + n;
  return nums(`Two sorted lists with ${n} and ${k} numbers are merged. The middle of the longer list goes to its place, and the numbers below it and above it are merged on their own, at the same time. How many numbers can one of these two merges get, at most? How many if we took the middle of the shorter list instead?`, [['Middle of the longer', a], ['Middle of the shorter', b]], [`The middle of ${n} leaves ${m} on each side. At worst all ${k} of the other list fall on one side: ${a}.`, `The middle of ${k} leaves ${h} on each side. At worst all ${n} of the other fall on one side: ${b}.`, `In all there are ${n + k}. The first is at most 3/4 of that, ${f2(0.75 * (n + k))}. The second can be nearly everything.`, 'So with the longer list, each level shrinks the job for sure.'], { data: { q } }); };
const sortSpans = (r) => { const k = int(r, 6, 24), a = int(r, 1, 9), c = int(r, 1, 12), n = 2 ** k, A = a * sum(range(1, k).map((i) => 2 ** i)), B = c * sum(range(1, k).map((i) => i * i));
  return nums(`Merge sort of ${comma(n)} numbers sorts both halves at the same time, then merges. One number alone costs nothing. What is the span if merging n numbers is a chain of ${a > 1 ? `${a}n` : 'n'} steps? And what if the merge itself is parallel, with the span ${c > 1 ? `${c} · ` : ''}(lg n)²?`, [['Merge in a chain', A], ['Parallel merge', B]], [`The halves run at the same time, so only one counts: S(n) = S(n/2) + merge.`, `In a chain: ${a > 1 ? `${a} · (` : ''}${comma(n)} + ${comma(n / 2)} + … + 2${a > 1 ? ')' : ''} = ${comma(A)}. The last merge alone is half of it.`, `Parallel: ${c > 1 ? `${c} · ` : ''}(${k}² + ${k - 1}² + … + 1²) = ${comma(B)}.`, B < A ? `That is about ${comma(Math.round(A / B))} times shorter, with the same work up to a constant.` : 'For such a small n the simple merge is better. The logarithms pay off later.']); };
const threeQuarters = (r) => { const n = 4 * int(r, 5, 900);
  return proof(PUT, `Two sorted lists with ${comma(n)} numbers together are split at the middle of the longer one. Then each of the two merges gets at most ${comma((3 * n) / 4)} numbers.`, [
    [`Let the shorter list have k numbers. Then k is at most ${comma(n / 2)}.`, []],
    [`One side gets at most half of the longer list, so (${comma(n)} − k)/2 numbers.`, []],
    ['At worst it also gets all k numbers of the shorter list.', []],
    [`Together that is at most (${comma(n)} − k)/2 + k = ${comma(n / 2)} + k/2.`, [1, 2]],
    [`With k at most ${comma(n / 2)}, this is at most ${comma(n / 2)} + ${comma(n / 4)} = ${comma((3 * n) / 4)}.`, [0, 3]],
  ], ['What is the worst that can happen on one side?', 'So after each level at most 3/4 is left. That gives a logarithmic number of levels.'], { data: { n } }); };
const naive = (r) => { const k = int(r, 8, 40), a = int(r, 2, 40);
  return proof(PUT, `Merge sort with parallel halves but an ordinary merge: for $2^{${k}}$ numbers the speed-up is at most ${k}, however many processors there are. (A merge of m numbers takes ${a}m steps.)`, [
    [`There are ${k} levels, and the merges of each level take ${a} · $2^{${k}}$ steps together. So the work is ${k} · ${a} · $2^{${k}}$.`, []],
    [`The last merge alone is a chain of ${a} · $2^{${k}}$ steps.`, []],
    [`So on any number of processors it takes at least ${a} · $2^{${k}}$ steps.`, [1]],
    [`The work is ${k} times this lower bound. So the speed-up is at most ${k}.`, [0, 2]],
  ], ['Which single part can nobody shorten?', 'All the freedom in the halves is worth little, as long as the last merge is a chain.'], { data: { k } }); };
const mergeSpan = (r) => { const n = 4 * int(r, 250, 2000000);
  return flawed(r, `Merging ${comma(n)} numbers in parallel has a span of only O(lg² n). In each call the middle of the longer list is placed by binary search, then both sides are merged at the same time.`, [
    ['The binary search takes O(lg n) steps, one after another.', 'The binary search can be split, so that it takes only O(1) steps.', 'Each comparison depends on the one before. It is a chain of lg n steps.'],
    ['The two merges run at the same time. So for the span only the larger one counts.', 'The two merges run at the same time. So for the span both have to be added.', 'Adding is for the work. A chain can’t go through both sides.'],
    [`It gets at most 3/4 of all numbers, at first ${comma((3 * n) / 4)}. So there are O(lg n) levels.`, `It gets exactly half of all numbers, at first ${comma(n / 2)}. So there are exactly lg n levels.`, 'The other list may fall on one side altogether. So it may get up to 3/4.'],
    ['Each of these levels costs at most O(lg n) for its search.'],
    ['So the span is O(lg n) times O(lg n), that is O(lg² n).', 'So the span is O(lg n) plus O(lg n), that is O(lg n).', 'Each of the levels has its own search, one after another.'],
  ], ['Both sides write into the same part of the result.', 'The work grows to n lg n by this, so nothing is gained.'], { data: { n } }); };

// ---------- The serial step
const matrices = (r) => { const k = int(r, 3, 12), n = 2 ** k, c = int(r, 1, 9), m = int(r, 2, 12), rows = 2 ** m;
  return nums(`A matrix with ${comma(rows)} rows and ${comma(rows)} columns is found: each entry is a sum of ${comma(n)} products. All entries at the same time cost 2 · ${m} levels of splits. Each level and each sum of two numbers takes ${s(c, 'step')}, the products are free. What is the span if each sum is added up in a loop, ${comma(n)} additions? And if it is added up in pairs, as a tree?`, [['With a loop', c * (2 * m + n)], ['With a tree', c * (2 * m + k)]], [`The splits come first: ${2 * m} levels.`, `Then one sum in a loop, a chain of ${comma(n)}: ${c > 1 ? `${c} · (` : ''}${2 * m} + ${comma(n)}${c > 1 ? ')' : ''} = ${comma(c * (2 * m + n))}.`, `In a tree the chain is only ${k} long: ${c > 1 ? `${c} · (` : ''}${2 * m} + ${k}${c > 1 ? ')' : ''} = ${c * (2 * m + k)}.`, 'A parallel loop straight over the additions would be a race, as all write the same entry. The tree is what makes it safe.']); };
const amdahl = (r) => { const p = pick(r, [1, 2, 4, 5, 10, 20, 25]), P = pick(r, [4, 5, 8, 10, 16, 20, 50, 100]), W = 100 * int(r, 1, 30), T = (W * p) / 100 + (W * (100 - p)) / 100 / P, lim = 100 / p, X = Math.max(2, Math.round(lim * pick(r, [0.25, 0.5, 0.75, 0.8]))); if (X >= lim || lim - X < 1e-9) return null; const need = ((100 - p) / 100) / (1 / X - p / 100), N = Math.ceil(need - 1e-9);
  return nums(`A program takes ${W} s on one processor. ${p}% of it can’t be shared out, the rest can be shared perfectly. How long does it take on ${P} processors? How many processors are needed to be ${X} times as fast? And how many times as fast can it get, at most?`, [[`On ${P}`, T, 0.01], [`For ${X} times`, N], ['At most, times', lim, 0.01]], [`${f2((W * p) / 100)} s stay, and ${f2((W * (100 - p)) / 100)} s are shared: ${f2((W * p) / 100)} + ${f2((W * (100 - p)) / 100)} / ${P} ≈ ${f2(T)} s.`, `${X} times as fast means ${f2(W / X)} s. So ${f2(W / X - (W * p) / 100)} s are left for the shared part: ${f2((W * (100 - p)) / 100)} / ${f2(W / X - (W * p) / 100)}, so ${N} processors.`, `Even with endlessly many, ${f2((W * p) / 100)} s stay: at most ${f2(lim)} times. This is Amdahl’s law.`]); };
const spans = (r) => mark(r, 'Tap the lines that give the right span for a job of size n.', [
  ['Both halves at the same time, then one step: Θ(lg n)', true, 'One step on each of lg n levels.'], ['Both halves at the same time, then an ordinary loop over n: Θ(n)', true, 'n + n/2 + n/4 + … is less than 2n.'], ['Both halves at the same time, then a parallel loop over n: Θ(lg² n)', true, 'lg n levels, each with at most lg n, and half of them with at least half of that.'], ['Both halves at the same time, then a step of span lg² n: Θ(lg³ n)', true, 'lg n levels with up to lg² n each.'], ['One half after the other, then one step: Θ(n)', true, 'Then the span is the work: 2S(n/2) + 1.'], ['Eight parts of half the size at the same time, then a parallel loop over n²: Θ(lg² n)', true, 'Only one of the eight counts, and lg n² is 2 lg n.'],
  ['Both halves at the same time, then an ordinary loop over n: Θ(n lg n)', false, 'That is the work. In the span only one half counts: n + n/2 + … < 2n.'], ['Both halves at the same time, then a parallel loop over n: Θ(lg n)', false, 'Each of the lg n levels has such a loop.'], ['Both halves at the same time, then one step: Θ(n)', false, 'That is the work. The chain has one step on each level.'], ['Eight parts of half the size at the same time, then a parallel loop over n²: Θ(n³)', false, 'That is the work. For the span only one of the eight counts.'], ['Both halves at the same time, then a step of span lg² n: Θ(lg² n)', false, 'There are lg n levels with such a step.'], ['One half after the other, then one step: Θ(lg n)', false, 'Without spawn both halves are in the chain.'],
], 'For the work all parts are added. For the span only the longest counts, and then the step that puts them together.');
const blockSpan = (r) => { const k = int(r, 3, 30), c = 2 * int(r, 1, 20);
  return proof(PUT, `Matrices of size $2^{${k}}$ are multiplied by eight products of half the size, all at the same time, then sums of blocks in parallel loops. If the sums for size $2^j$ have the span ${c}j, the whole has the span ${comma((c * k * (k + 1)) / 2)}, apart from the products of single numbers.`, [
    ['The eight products don’t wait for each other. So for the span only one of them counts.', []],
    [`So the span for size $2^j$ is the span for size $2^{j-1}$, plus ${c}j for the sums.`, [0]],
    [`Follow this down from ${k} to 1: the sums add up to ${c} · (${k} + ${k - 1} + … + 1).`, [1]],
    [`1 + 2 + … + ${k} = ${k} · ${k + 1} / 2. So the span is ${c / 2} · ${k} · ${k + 1} = ${comma((c * k * (k + 1)) / 2)}.`, [2]],
  ], ['Of eight products that run at the same time, how many lie in one chain?', 'So the span is about lg² n, against n for the plain method with ordinary sums. The work stays n³.'], { data: { k } }); };
const lowerCube = (r) => { const k = 2 * int(r, 3, 20), c = int(r, 2, 30);
  return proof(PUT, `Merge sort of $2^{${k}}$ numbers, where merging $2^j$ numbers has the span ${c}j². The whole span is at least ${comma(c * (k / 2) ** 3)}, so of the order lg³ n and not less.`, [
    ['The sorting of one half lies in the longest chain, and then the merge. So the spans of one merge per level add up.', []],
    [`The merges on the upper ${k / 2} levels work on at least $2^{${k / 2}}$ numbers each.`, []],
    [`So each of these ${k / 2} merges has a span of at least ${c} · ${k / 2}² = ${comma(c * (k / 2) ** 2)}.`, [1]],
    [`Together these levels alone give at least ${k / 2} · ${comma(c * (k / 2) ** 2)} = ${comma(c * (k / 2) ** 3)}.`, [0, 2]],
  ], ['It is enough to look at the large merges.', 'All levels together are at most of the order lg n · lg² n. So the order is lg³ n exactly.'], { data: { k } }); };

export default [35, 'Parallel algorithms',
  S('spawn-and-sync', 'Read spawn and sync', 35.1, [1300, 90, minutes], [1450, 80, together], [1550, 100, meaning], [1700, 130, recursion]),
  S('two-limits', 'Find out what more processors can do', 35.2, [1350, 90, limits], [1600, 130, measured], [1700, 130, crossing], [1800, 120, oneOf(slack, twiceBest)]),
  S('greedy-steps', 'Never idle without need', 35.3, [1450, 130, schedule], [1700, 180, luck], [1800, 130, oneOf(twoKinds, layers)], [1900, 130, greedyFlaw]),
  S('splitting-loops', 'See what a parallel loop costs', 35.4, [1450, 110, loopCost], [1600, 110, loopFacts], [1750, 130, grain], [1850, 120, oneOf(lgLevels, coarse)]),
  S('running-totals', 'Add up in two sweeps', 35.5, [1450, 110, twoSweeps], [1550, 110, pack], [1800, 130, oneOf(leftSums, depthNeeded)], [1900, 130, whichOps], [2100, 170, oneOf(inPlace, inPlaceCost)]),
  S('races', 'Spot a race', 35.6, [1500, 110, lost], [1600, 100, raceFree], [1700, 150, racing], [1800, 120, maxRace], [1850, 130, oneOf(ownCell, sameResult)]),
  S('merge-at-once', 'Merge in parallel', 35.7, [1500, 110, shares], [1650, 110, sortSpans], [1800, 130, oneOf(threeQuarters, naive)], [1950, 140, mergeSpan]),
  S('serial-step', 'Find the step that holds all up', 35.8, [1500, 110, matrices], [1600, 130, amdahl], [1700, 120, spans], [1900, 140, oneOf(blockSpan, lowerCube)]),
];
