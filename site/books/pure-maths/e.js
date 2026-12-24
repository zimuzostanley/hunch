// Chapters 13 and 14, the deeper pass: injective and surjective maps, pigeonhole, double counting, images and preimages.
import { chain, crackAny, int, judge, mc, pick, prove, range, sample } from './lib.js';

const R = String.raw;
const MAPS = { S: 'XYZ', f: 'fg' };

// ---------- 13. What a composition tells you about its parts
const COMP = [
  [R`if $f$ and $g$ are injective, so is $g \circ f$`, 1, 'undo $g$ first, then $f$'],
  [R`if $f$ and $g$ are surjective, so is $g \circ f$`, 1, 'pull the target back through $g$, then through $f$'],
  [R`if $g \circ f$ is injective, so is $f$`, 1, 'once $f$ merges two inputs, $g$ cannot separate them'],
  [R`if $g \circ f$ is injective, so is $g$`, 0, '$g$ may merge two points when $f$ misses one of them'],
  [R`if $g \circ f$ is surjective, so is $g$`, 1, 'every output of $g \\circ f$ is an output of $g$'],
  [R`if $g \circ f$ is surjective, so is $f$`, 0, '$f$ may miss points that $g$ does not need'],
  [R`if $g \circ f$ is bijective, so is $f$`, 0, '$f$ is injective, but it may miss points'],
  [R`if $g \circ f$ is bijective, so is $g$`, 0, '$g$ is surjective, but it may merge points'],
  [R`if $g \circ f$ is injective and $f$ is surjective, then $g$ is injective`, 1, 'every point of the middle set comes from $f$'],
  [R`if $g \circ f$ is surjective and $g$ is injective, then $f$ is surjective`, 1, 'the point that $f$ sends to $g(y)$ can only go to $y$'],
  [R`if $g \circ f$ is injective and $g$ is surjective, then $f$ is surjective`, 0, '$g$ may repeat a value at the point that $f$ misses'],
  [R`if $f$ is injective and $g$ is surjective, then $g \circ f$ is surjective`, 0, '$f$ may avoid exactly the points that $g$ needed'],
];
const parts = [[1550, 110, judge(COMP, 4, MAPS, 'Let $f: X \\to Y$ and $g: Y \\to Z$. Which always hold?')]];

const MAPPROOFS = [
  { v: { S: 'XYZ', f: 'fg', e: 'ab' }, claim: R`If $f: X \to Y$, $g: Y \to Z$ and $g \circ f$ is injective, then $f$ is injective.`, rows: [
    R`Suppose $a, b \in X$ with $f(a) = f(b)$.`, R`Apply $g$ to both sides of $f(a) = f(b)$: $g(f(a)) = g(f(b))$.`, R`So $g \circ f$ takes the same value at both, by $g(f(a)) = g(f(b))$. It is injective, so $a = b$.`, R`Equal outputs of the first map forced $a = b$, which is what had to be shown.`], steps: ['To prove a map injective, start from two equal outputs.', 'The hypothesis is about the composition, so bring the second map in as soon as possible.'] },
  { v: { S: 'XYZ', f: 'fg', e: 'zxy' }, claim: R`If $f: X \to Y$, $g: Y \to Z$ and $g \circ f$ is surjective, then $g$ is surjective.`, rows: [
    R`Let $z \in Z$ be arbitrary.`, R`For this $z \in Z$ there is some $x \in X$ with $g(f(x)) = z$, by the hypothesis.`, R`Given $g(f(x)) = z$, choose $y = f(x)$, a point of the middle set.`, R`With $y = f(x)$ we get $g(y) = z$, so the target is reached.`], steps: ['To prove a map surjective, start from an arbitrary target.', 'The hypothesis gives an input for the composition. One step along, it is an input for the second map.'] },
  { v: { S: 'XY', f: 'fh', e: 'yx' }, claim: R`If $f: X \to Y$, $h: Y \to X$ and $f(h(y)) = y$ for every $y \in Y$, then $f$ is surjective.`, rows: [
    R`Let $y \in Y$ be arbitrary.`, R`Because $y \in Y$, we may take $x = h(y)$, an element of $X$.`, R`For $x = h(y)$ the hypothesis says $f(x) = y$.`, R`So $f(x) = y$ has a solution for an arbitrary target, and the map is surjective.`], steps: ['A map that undoes the first one on this side hands you the input for every target.'] },
  { v: { S: 'XYZ', f: 'fg', e: 'yzxw' }, claim: R`If $f: X \to Y$, $g: Y \to Z$, $g \circ f$ is surjective and $g$ is injective, then $f$ is surjective.`, rows: [
    R`Let $y \in Y$ be arbitrary, and push it forward: let $z = g(y)$.`, R`Since $g \circ f$ is surjective, some $x \in X$ has $g(f(x)) = z$, where $z = g(y)$.`, R`Comparing $g(f(x)) = z$ with the choice of $z$ gives $g(f(x)) = g(y)$.`, R`Now $g$ is injective, so $g(f(x)) = g(y)$ gives $f(x) = y$, and the target is reached.`], steps: ['The target lies in the middle set, but the hypothesis speaks about the last set. So push the target forward first.'] },
  { v: { S: 'XY', f: 'fh', e: 'abx' }, claim: R`If $f: X \to Y$, $h: Y \to X$ and $h(f(x)) = x$ for every $x \in X$, then $f$ is injective.`, rows: [
    R`Suppose $a, b \in X$ with $f(a) = f(b)$.`, R`From $f(a) = f(b)$ it follows that $h(f(a)) = h(f(b))$.`, R`By the hypothesis the two sides of $h(f(a)) = h(f(b))$ are the two inputs, so $a = b$.`, R`So $a = b$ whenever the outputs agree, and the map is injective.`], steps: ['A map that undoes the first one lets you recover the input from the output.'] },
];
const BADMAPS = [
  { v: { S: 'XYZ', f: 'fg', e: 'cdab' }, claim: R`If $f: X \to Y$, $g: Y \to Z$ and $g \circ f$ is injective, then $g$ is injective.`, bad: 1, rows: [
    R`Suppose $c, d \in Y$ with $g(c) = g(d)$.`, ['', [R`Choose $a, b \in X$ with $f(a) = c$ and $f(b) = d$.`, 'A point of the middle set might not be reached', 'Nothing says that $f$ is surjective. Let $f$ send one point to $1$, and let $g(1) = g(2)$.']], R`Then $g(f(a)) = g(f(b))$, so $a = b$ because $g \circ f$ is injective.`, R`So $c = f(a) = f(b) = d$.`], extra: ['The two points might be the same one', 'The wrong map was applied to both sides', 'It proves surjective, not injective'] },
  { v: { S: 'XYZ', f: 'fg', e: 'yzx' }, claim: R`If $f: X \to Y$, $g: Y \to Z$ and $g \circ f$ is surjective, then $f$ is surjective.`, bad: 1, rows: [
    R`Let $y \in Y$, and let $z = g(y)$.`, R`Since $g \circ f$ is surjective, some $x \in X$ has $g(f(x)) = z$.`, R`So $g(f(x)) = g(y)$.`, ['', [R`Therefore $f(x) = y$, and $y$ is reached.`, 'Equal outputs do not show equal inputs', 'Cancelling $g$ needs $g$ to be injective, which is not given.']]], extra: ['A point of the middle set might not be reached', 'The input that was chosen might not be in the domain', 'It proves injective, not surjective'] },
  { v: { S: 'XYZ', f: 'fg', e: 'ab' }, claim: R`If $f: X \to Y$ and $g: Y \to Z$ are injective, then $g \circ f$ is injective.`, rows: [
    [R`Suppose $a, b \in X$ with $g(f(a)) = g(f(b))$.`, [R`Suppose $a, b \in X$ with $a = b$.`, 'It starts from equal inputs, which every map sends to equal outputs', 'To prove a map injective, start from equal outputs and reach equal inputs.']],
    [R`Since $g$ is injective, $f(a) = f(b)$.`], R`Since $f$ is injective, $a = b$.`, 'So equal outputs come only from equal inputs.'], extra: ['Equal outputs do not show equal inputs', 'The two maps are undone in the wrong order', 'A point of the middle set might not be reached'] },
  { v: { S: 'XY', f: 'fh', e: 'yx' }, claim: R`If $f: X \to Y$, $h: Y \to X$ and $h(f(x)) = x$ for every $x \in X$, then $f$ is surjective.`, bad: 1, rows: [
    R`Let $y \in Y$ be arbitrary.`, R`Let $w = h(y)$, which lies in $X$.`, ['', [R`Then $f(w) = y$, because $h$ undoes $f$.`, 'The two maps undo each other in one order only', 'We know $h(f(x)) = x$. The other order, $f(h(y)) = y$, needs $f$ to be surjective already.']], 'So every target is reached.'], extra: ['Equal outputs do not show equal inputs', 'The input that was chosen might not be in the domain', 'The target was not chosen arbitrarily'] },
  { v: { S: 'XYZ', f: 'fg', e: 'cdab' }, claim: R`If $f: X \to Y$, $g: Y \to Z$, $f$ is surjective and $g \circ f$ is injective, then $g$ is injective.`, rows: [
    R`Suppose $c, d \in Y$ with $g(c) = g(d)$.`, R`Choose $a, b \in X$ with $f(a) = c$ and $f(b) = d$.`, [R`Then $g(f(a)) = g(f(b))$, so $a = b$.`, [R`Then $f(a) = f(b)$, so $a = b$.`, 'That is not known yet: it is what we are after', 'We know $g(f(a)) = g(f(b))$. That $f(a) = f(b)$ is the claim $c = d$ itself.']], R`So $c = f(a) = f(b) = d$.`], extra: ['A point of the middle set might not be reached', 'The two maps undo each other in one order only', 'It proves surjective, not injective'] },
];

/** The boxes for a pigeonhole argument. [claim, objects, boxes, wrong boxes, why] */
const BOX = (r) => {
  const n = int(r, 4, 99), s = int(r, 2, 20), k = int(r, 4, 90), num = pick(r, ['integers', 'whole numbers']);
  return pick(r, [
    { claim: `Among any $${n + 1}$ ${num}, two differ by a multiple of $${n}$`, right: `The $${n}$ remainders on division by $${n}$`, wrong: [[`The $${n + 1}$ ${num} themselves`, 'They are the objects to be put into boxes.'], [`The $${n + 1}$ remainders on division by $${n + 1}$`, 'As many boxes as objects, so no collision is forced.'], [`The multiples of $${n}$`, 'There are infinitely many, and it is the difference that must be one.']], why: `Two integers in the same box have the same remainder, so their difference is a multiple of $${n}$. There are $${n + 1}$ objects and $${n}$ boxes.` },
    { claim: `Among any $${n + 1}$ different numbers from $1$ to $${2 * n}$, two are neighbours`, right: `The $${n}$ pairs $\\{1, 2\\}, \\{3, 4\\}, \\dots, \\{${2 * n - 1}, ${2 * n}\\}$`, wrong: [[`The $${2 * n - 1}$ pairs $\\{1, 2\\}, \\{2, 3\\}, \\dots, \\{${2 * n - 1}, ${2 * n}\\}$`, 'These overlap, and there are more of them than objects.'], ['The two boxes "odd" and "even"', 'Two numbers in one box are then never neighbours.'], [`The numbers from $1$ to $${2 * n}$, one box each`, 'Each object has its own box, so there is no collision.']], why: `The pairs do not overlap, and two different numbers in one pair are neighbours. There are $${n + 1}$ objects and $${n}$ boxes.` },
    { claim: `Among any $${n + 1}$ different numbers from $1$ to $${2 * n}$, two add up to $${2 * n + 1}$`, right: `The $${n}$ pairs $\\{1, ${2 * n}\\}, \\{2, ${2 * n - 1}\\}, \\dots, \\{${n}, ${n + 1}\\}$`, wrong: [[`The $${n}$ pairs $\\{1, 2\\}, \\{3, 4\\}, \\dots, \\{${2 * n - 1}, ${2 * n}\\}$`, 'The right number of boxes, but two numbers in one of them do not have the right sum.'], [`The $${n}$ remainders on division by $${n}$`, 'Two numbers with the same remainder need not have the right sum.'], [`The possible sums, from $3$ to $${4 * n - 1}$`, 'Sums belong to pairs of objects, not to single objects.']], why: `The two numbers in a box add up to $${2 * n + 1}$. There are $${n + 1}$ objects and $${n}$ boxes.` },
    { claim: `Among any $${n + 1}$ different numbers from $1$ to $${2 * n}$, one divides another`, right: `The $${n}$ possible odd parts, writing each number as $2^k m$ with $m$ odd`, wrong: [[`The $${n}$ pairs $\\{1, 2\\}, \\{3, 4\\}, \\dots, \\{${2 * n - 1}, ${2 * n}\\}$`, 'Two numbers in one pair need not divide one another: take $3$ and $4$.'], ['The possible values of $k$, writing each number as $2^k m$ with $m$ odd', 'Two odd numbers share $k = 0$ and need not divide one another.'], [`The prime numbers up to $${2 * n}$`, 'Sharing a prime factor does not make one number divide the other.']], why: `Two numbers with the same odd part $m$ are $2^j m$ and $2^k m$, and the smaller divides the larger. There are $${n}$ odd numbers up to $${2 * n}$.` },
    { claim: `Among any $${s * s + 1}$ points in a square of side $${s}$, two are at most $\\sqrt{2}$ apart`, right: `The $${s * s}$ unit squares of a grid`, wrong: [[`The $${s}$ strips of width $1$`, 'Two points in one strip can be far apart along it.'], [`The $${(s + 1) ** 2}$ corners of the unit grid`, 'More boxes than objects, and a point need not be at a corner.'], [`The $${s * s + 1}$ points themselves`, 'They are the objects to be put into boxes.']], why: `Two points in one unit square are at most its diagonal, $\\sqrt{2}$, apart. There are $${s * s + 1}$ objects and $${s * s}$ boxes.` },
    { claim: `In a group of $${k}$ people, two have shaken hands with the same number of others in the group`, right: `The numbers of handshakes, where $0$ and $${k - 1}$ cannot both occur`, wrong: [[`The $${k}$ numbers of handshakes from $0$ to $${k - 1}$`, 'As many boxes as people. One more observation is needed.'], [`The $${(k * (k - 1)) / 2}$ possible handshakes`, 'A handshake belongs to two people, so it is not a box for one.'], ['The two boxes "odd" and "even" number of handshakes', 'Two even numbers of handshakes need not be equal.']], why: `Someone who shook $${k - 1}$ hands met everybody, so nobody shook $0$. That leaves at most $${k - 1}$ boxes for $${k}$ people.` },
  ]);
};
const boxes = [[1550, 100, (r) => { const B = BOX(r); return mc(r, `"${B.claim}." ${pick(r, ['Which boxes make the pigeonhole principle work?', 'What should the pigeonholes be?', 'Into which boxes should the objects go?', 'To prove it with pigeonholes, which boxes do you choose?', 'Which boxes force two objects to share one, and give the claim?'])}`, B.right, B.wrong, ['Choose boxes so that two objects in the same box are exactly what you are looking for, and so that there are fewer boxes than objects.', B.why]); }]];

/** Pigeonhole proofs, with the boxes named first. Rows are [line, what it gives, what it needs]. */
const PIGEON = (r) => {
  const n = int(r, 4, 50), t = pick(r, ['rem', 'odd', 'gen', 'gen', 'pair']), [x, y] = pick(r, [['x', 'y'], ['a', 'b'], ['u', 'v'], ['s', 't'], ['c', 'd'], ['p', 'q'], ['g', 'h'], ['w', 'z']]), boxes = `$${n}$ boxes`, share = `$${x}$ and $${y}$ share a box`;
  if (t === 'rem') { const e = `$${x} = ${n}j + r$`, d = `$${x} - ${y} = ${n}(j - k)$`; return [`Among any $${n + 1}$ different integers, two differ by a multiple of $${n}$.`, [
    [`Put each integer in a box named by its remainder on division by $${n}$. That makes ${boxes}.`, boxes], [`With $${n + 1}$ integers and only ${boxes}, two different integers ${share}.`, share, boxes], [`That ${share} means that ${e} and $${y} = ${n}k + r$ with one and the same $r$.`, e, share], [`Subtract the second equation from ${e}: $r$ cancels, and ${d}.`, d, e], [`By ${d}, the difference is a multiple of $${n}$, as claimed.`, null, d]]]; }
  if (t === 'odd') { const e = `$${x} = 2^i m$`, d = `$${y} = 2^{j - i} ${x}$`; return [`Among any $${n + 1}$ different numbers from $1$ to $${2 * n}$, one divides another.`, [
    [`Write each number as $2^k m$ with $m$ odd, and put it in the box named $m$. There are $${n}$ odd numbers up to $${2 * n}$, so ${boxes}.`, boxes], [`With $${n + 1}$ numbers and only ${boxes}, two different numbers ${share}. Let $${x}$ be the smaller.`, share, boxes], [`That ${share} means ${e} and $${y} = 2^j m$ with the same $m$, and $i < j$ because $${x}$ is smaller.`, e, share], [`Putting ${e} into the other equation gives ${d}, and $2^{j - i}$ is an integer.`, d, e], [`By ${d}, the smaller number divides the larger.`, null, d]]]; }
  if (t === 'pair') { const e = `$\\{i, ${2 * n + 1} - i\\}$`; return [`Among any $${n + 1}$ different numbers from $1$ to $${2 * n}$, two add up to $${2 * n + 1}$.`, [
    [`Put each number in a box with the one that completes it to $${2 * n + 1}$: $\\{1, ${2 * n}\\}, \\{2, ${2 * n - 1}\\}$ and so on. That makes ${boxes}.`, boxes], [`With $${n + 1}$ numbers and only ${boxes}, two different numbers ${share}.`, share, boxes], [`That ${share} means that they are the two members of some pair ${e}.`, e, share], [`The two members of ${e} add up to $${2 * n + 1}$, as claimed.`, null, e]]]; }
  const m = int(r, 3, 12), q = int(r, 2, 9), T = m * q + int(r, 1, m - 1), a = `every box holds at most $${q}$ objects`, b = `the total is at most $${m} \\times ${q}$`, c = `at most $${m * q}$ objects altogether`; return [`If $${T}$ objects are put into $${m}$ boxes, some box holds at least $${q + 1}$ of them.`, [
    [`Suppose, for contradiction, that ${a}.`, a], [`If ${a}, then adding over the $${m}$ boxes, ${b}.`, b, a], [`Since ${b}, there are ${c}.`, c, b], [`But ${c} is fewer than $${T}$, a contradiction. So some box holds more than $${q}$.`, null, c]]];
};
const pigeonholes = [[1500, 100, (r) => { const [claim, rows] = PIGEON(r); return chain(r, claim, rows, ['Name the boxes, count them, and only then say that two objects share one.', 'After that, use what being in the same box means.']); }]];

/** Count one set of pairs in two ways. */
const twoWays = [[1600, 100, (r) => {
  const t = pick(r, ['chair', 'inside', 'pascal', 'hand', 'grid', 'two', 'tri']), m = int(r, 2, 5), n = int(r, 6, t === 'two' ? 60 : t === 'hand' || t === 'tri' ? 99 : 40), k = int(r, 3, Math.min(20, n - 2)), C = (a, b) => `\\binom{${a}}{${b}}`;
  const Q = {
    chair: [`$${k}${C(n, k)} = ${n}${C(n - 1, k - 1)}$`, `Committees of $${k}$ from $${n}$ people, each with one member as chair`, [[`Committees of $${k}$ from $${n}$ people`, `That gives $${C(n, k)}$ alone, without the factor $${k}$.`], [`Rows of $${k}$ people chosen from $${n}$, in order`, `Those are $${n} \\times ${n - 1} \\times \\cdots$, far more than either side.`], [`Committees of $${k - 1}$ from $${n - 1}$ people`, `That gives $${C(n - 1, k - 1)}$ alone, without the factor $${n}$.`]], `Committee first, then chair: $${k}${C(n, k)}$. Chair first, then the other $${k - 1}$ members: $${n}${C(n - 1, k - 1)}$.`],
    inside: [`$${C(n, k)}${C(k, Math.min(m, k - 1))} = ${C(n, Math.min(m, k - 1))}${C(n - Math.min(m, k - 1), k - Math.min(m, k - 1))}$`, `Teams of $${k}$ from $${n}$ players, each with $${Math.min(m, k - 1)}$ of them named as captains`, [[`Teams of $${k}$ from $${n}$ players`, `That gives $${C(n, k)}$ alone. The second factor needs a second choice.`], [`Pairs of a team of $${k}$ and a separate team of $${Math.min(m, k - 1)}$, from $${n}$ players`, `If the two teams share nobody, the second is not chosen from the first.`], [`Rows of $${k}$ players chosen from $${n}$, in order`, 'Neither side counts orders.']], `Team first, then captains from the team: the left side. Captains first, then the rest of the team from the others: the right side.`],
    pascal: [`$${C(n + 1, k)} = ${C(n, k)} + ${C(n, k - 1)}$`, `Groups of $${k}$ from $${n + 1}$ people, sorted by whether they include Ann`, [[`Groups of $${k}$ from $${n + 1}$ people, sorted by their oldest member`, `That gives a sum with many terms, not two.`], [`Groups of $${k}$ from $${n + 1}$ people, each with a leader`, `That gives $${k}${C(n + 1, k)}$, too many by a factor of $${k}$.`], [`Groups of $${k}$ or $${k - 1}$ from $${n}$ people, sorted by size`, `That does give the right side, but not the left side until you explain where the extra person comes from.`]], `Without Ann, all $${k}$ come from the other $${n}$: $${C(n, k)}$. With Ann, the other $${k - 1}$ do: $${C(n, k - 1)}$.`],
    hand: [`the degrees of a graph with $${n}$ edges add up to $${2 * n}$`, 'Pairs of a vertex and an edge that ends there', [['Pairs of vertices joined by an edge, without order', 'That counts each edge once and gives the number of edges.'], ['Pairs of edges that meet at a vertex', 'That depends on how the edges meet, not only on how many there are.'], ['Vertices with at least one edge', 'That gives the number of such vertices, not the sum of the degrees.']], `By vertices, the count is the sum of the degrees. By edges, each of the $${n}$ edges has two ends.`],
    tri: [`$1 + 2 + \\cdots + ${n} = ${C(n + 1, 2)}$`, `Pairs of different numbers from $1$ to $${n + 1}$, sorted by the larger one`, [[`Pairs of different numbers from $1$ to $${n}$, sorted by the larger one`, `That gives $1 + 2 + \\cdots + ${n - 1}$, one term short.`], [`Pairs $(x, y)$ with $x$ and $y$ from $1$ to $${n}$, sorted by $x$`, `Every group then has the same size, $${n}$.`], [`Subsets of $\\{1, \\dots, ${n}\\}$, sorted by size`, `That gives a sum of binomial coefficients equal to $2^{${n}}$.`]], `With larger number $m + 1$ there are $m$ pairs, for $m = 1$ to $${n}$. All together there are $${C(n + 1, 2)}$ pairs.`],
    two: [`$${C(n, 0)} + ${C(n, 1)} + \\cdots + ${C(n, n)} = 2^{${n}}$`, `Subsets of a set with $${n}$ elements, sorted by size`, [[`Subsets of a set with $${n}$ elements, sorted by smallest element`, `The groups then have sizes $1, 2, 4, \\dots$, not binomial coefficients.`], [`Pairs of an element and a subset that contains it`, `There are $${n} \\times 2^{${n - 1}}$ of those.`], [`Rows of $${n}$ people in order, sorted by the first person`, `There are $1 \\times 2 \\times \\cdots \\times ${n}$ of those.`]], `By size, there are $${C(n, 'k')}$ subsets with $k$ elements. Element by element, each is in or out: $2^{${n}}$.`],
    grid: [`$${C(n + k, 2)} = ${C(n, 2)} + ${C(k, 2)} + ${n * k}$`, `Pairs chosen from $${n}$ red and $${k}$ blue objects`, [[`Pairs of one red and one blue object, from $${n}$ red and $${k}$ blue`, `That gives only the last term, $${n * k}$.`], [`Pairs of the same colour, from $${n}$ red and $${k}$ blue objects`, `That leaves out the $${n * k}$ mixed pairs.`], [`Single objects, chosen from $${n}$ red and $${k}$ blue`, `There are only $${n + k}$ of those.`]], `All pairs: $${C(n + k, 2)}$. Sorted by colour: both red, both blue, or one of each.`],
  }[t];
  return mc(r, `Prove that ${Q[0]} by counting one set in two ways. Which set?`, Q[1], Q[2], ['Read each side as a way of counting. Both must count the same things.', Q[3]]);
}], [1750, 120, (r) => {
  // a biregular incidence: v objects in b blocks, each object in q blocks, each block with k objects
  const k = int(r, 3, 7), q = int(r, 2, 9), m = int(r, 2, 9), b = q * m, v = k * m, [obj, box, rel] = pick(r, [['student', 'club', 'joins'], ['player', 'team', 'plays for'], ['author', 'paper', 'writes'], ['actor', 'film', 'appears in'], ['point', 'line', 'lies on']]), ask = pick(r, ['v', 'b', 'q']);
  if (v <= k || b <= q || v < 4) return null; const has = `has $${k}$ ${obj}s`, on = `${rel} $${q}$ ${box}s`;
  const T = { v: [`Each ${obj} ${on}, and each of the $${b}$ ${box}s ${has}. How many ${obj}s are there?`, v, `$${q}v = ${k} \\times ${b}$, so $v = ${v}$.`], b: [`Each of $${v}$ ${obj}s ${on}, and each ${box} ${has}. How many ${box}s are there?`, b, `$${k}b = ${q} \\times ${v}$, so $b = ${b}$.`], q: [`There are $${v}$ ${obj}s and $${b}$ ${box}s. Each ${box} ${has}, and every ${obj} ${rel} the same number of ${box}s. How many?`, q, `$${v}q = ${k} \\times ${b}$, so $q = ${q}$.`] }[ask];
  return { kind: 'num', ask: T[0], answer: T[1], steps: [`Count the pairs of ${/^[aeiou]/.test(obj) ? 'an' : 'a'} ${obj} and a ${box} that belong together, in two ways.`, `Sorted by ${obj}: each gives the same number of pairs. Sorted by ${box}: each gives $${k}$ pairs.`, T[2]] };
}]];

// ---------- 14. What images and preimages respect
const IMG = [
  [R`$f(A \cup B) = f(A) \cup f(B)$`, 1, 'an output comes from $A \\cup B$ when it comes from one of them'],
  [R`$f(A \cap B) \subseteq f(A) \cap f(B)$`, 1, 'one input in both sets gives an output in both images'],
  [R`$f(A) \cap f(B) \subseteq f(A \cap B)$`, 0, 'different inputs in $A$ and in $B$ may share an output'],
  [R`$f^{-1}(S \cap T) = f^{-1}(S) \cap f^{-1}(T)$`, 1, 'both sides ask where the one output $f(x)$ lies'],
  [R`$f^{-1}(S \cup T) = f^{-1}(S) \cup f^{-1}(T)$`, 1, 'both sides ask where the one output $f(x)$ lies'],
  [R`$f^{-1}(S \setminus T) = f^{-1}(S) \setminus f^{-1}(T)$`, 1, 'both sides say that $f(x)$ is in $S$ and not in $T$'],
  [R`$f(A) \setminus f(B) \subseteq f(A \setminus B)$`, 1, 'an output that $B$ never gives must come from outside $B$'],
  [R`$f(A \setminus B) \subseteq f(A) \setminus f(B)$`, 0, 'an input outside $B$ may share its output with one inside'],
  [R`$A \subseteq f^{-1}(f(A))$`, 1, 'an element of $A$ has its output in $f(A)$'],
  [R`$f^{-1}(f(A)) \subseteq A$`, 0, 'an input outside $A$ may share an output with one inside'],
  [R`$f(f^{-1}(S)) \subseteq S$`, 1, 'only inputs whose output is in $S$ are used'],
  [R`$S \subseteq f(f^{-1}(S))$`, 0, 'the map may miss part of $S$'],
  [R`if $A \cap B = \emptyset$, then $f(A) \cap f(B) = \emptyset$`, 0, 'the two sets may share an output'],
  [R`if $S \cap T = \emptyset$, then $f^{-1}(S) \cap f^{-1}(T) = \emptyset$`, 1, 'an input has only one output'],
  [R`if $f(A) \subseteq S$, then $A \subseteq f^{-1}(S)$`, 1, 'both say that every element of $A$ has its output in $S$'],
  [R`if $f^{-1}(S) = f^{-1}(T)$, then $S = T$`, 0, 'the two may differ where the map never goes'],
];
const everyMap = judge(IMG, 4, { S: 'ABSTXY', f: 'f' }, R`Let $f: X \to Y$, with $A, B \subseteq X$ and $S, T \subseteq Y$. Which always hold?`);
/** Which of the laws above are rescued by an extra condition on the map. */
const special = [['injective', [2, 7, 9, 12]], ['surjective', [11, 15]]];
const under = (r) => {
  const [word, gains] = pick(r, special), pool = IMG.map((x, i) => (gains.includes(i) ? [x[0], 1, `this needs the map to be ${word}, and it is`] : x)), g = pick(r, gains), other = sample(r, range(0, IMG.length - 1).filter((i) => i !== g), 3), ids = sample(r, [g, ...other], 4), its = ids.map((i) => pool[i]);
  if (its.every((x) => x[1])) return null; const T = judge(its, 4, { S: 'ABSTXY', f: 'f' }, `Let $f: X \\to Y$ be ${word}, but nothing more. With $A, B \\subseteq X$ and $S, T \\subseteq Y$, which must hold?`)(r); return T;
};
const IMGPROOFS = [
  { v: { S: 'XYAB', f: 'f', e: 'yx' }, claim: R`Let $f: X \to Y$ and $A, B \subseteq X$. Then $f(A \cap B) \subseteq f(A) \cap f(B)$.`, rows: [
    R`Let $y \in f(A \cap B)$.`, R`By $y \in f(A \cap B)$, some $x \in A \cap B$ has $f(x) = y$.`, R`This $x \in A \cap B$ is in both sets: $x \in A$ and $x \in B$.`, R`From $x \in A$ we get $y \in f(A)$, and from $x \in B$ we get $y \in f(B)$.`, R`So $y \in f(A)$ and $y \in f(B)$, which puts $y$ in the intersection.`], steps: ['An element of an image comes with an input. Take that input out and work with it.'] },
  { v: { S: 'XYA', f: 'f', e: 'xs' }, claim: R`Let $f: X \to Y$ be injective and $A \subseteq X$. Then $f^{-1}(f(A)) \subseteq A$.`, rows: [
    R`Let $x \in f^{-1}(f(A))$.`, R`Unpacking $x \in f^{-1}(f(A))$ gives $f(x) \in f(A)$.`, R`From $f(x) \in f(A)$ there is some $s \in A$ with $f(s) = f(x)$.`, R`The map is injective, so $f(s) = f(x)$ gives $x = s$.`, R`Since $x = s$ and the right side is in $A$, we get $x \in A$.`], steps: ['Unpack the preimage first, then the image. Injectivity comes in at the end.'] },
  { v: { S: 'XYS', f: 'f', e: 'yx' }, claim: R`Let $f: X \to Y$ be surjective and $S \subseteq Y$. Then $S \subseteq f(f^{-1}(S))$.`, rows: [
    R`Let $y \in S$.`, R`Since the map is surjective, for this $y \in S$ some $x \in X$ has $f(x) = y$.`, R`As $f(x) = y$ lies in $S$, we have $x \in f^{-1}(S)$.`, R`The output of an element $x \in f^{-1}(S)$ is in the image, so $y \in f(f^{-1}(S))$.`], steps: ['The input is what surjectivity hands you. Check that it lies in the preimage before using it.'] },
  { v: { S: 'XYST', f: 'f', e: 'x' }, claim: R`Let $f: X \to Y$ and $S, T \subseteq Y$. Then $f^{-1}(S \setminus T) \subseteq f^{-1}(S) \setminus f^{-1}(T)$.`, rows: [
    R`Let $x \in f^{-1}(S \setminus T)$.`, R`So $x \in f^{-1}(S \setminus T)$ means $f(x) \in S \setminus T$.`, R`The one output satisfies $f(x) \in S \setminus T$, so $f(x) \in S$ and $f(x) \notin T$.`, R`Going back, $f(x) \in S$ gives $x \in f^{-1}(S)$, and $f(x) \notin T$ gives $x \notin f^{-1}(T)$.`, R`Together, $x \in f^{-1}(S)$ and $x \notin f^{-1}(T)$ say that $x \in f^{-1}(S) \setminus f^{-1}(T)$.`], steps: ['Each question about a preimage is a question about the single output of the element.'] },
  { v: { S: 'XYAB', f: 'f', e: 'yst' }, claim: R`Let $f: X \to Y$ be injective and $A, B \subseteq X$. Then $f(A) \cap f(B) \subseteq f(A \cap B)$.`, rows: [
    R`Let $y \in f(A) \cap f(B)$.`, R`By $y \in f(A) \cap f(B)$, some $s \in A$ has $f(s) = y$.`, R`By $y \in f(A) \cap f(B)$, some $t \in B$ has $f(t) = y$.`, R`Now $f(s) = y$ and $f(t) = y$, and the map is injective, so $s = t$.`, R`As $s = t$, this one element is in $A \cap B$, so $y \in f(A \cap B)$.`], needs: [[], [0], [0], [1, 2], [3]], steps: ['Each of the two images gives its own input, and it does not matter which you take out first.', 'Injectivity makes the two inputs one. Without it the inclusion fails.'] },
];
const imageOrder = [[1600, 110, prove(IMGPROOFS)]];

/** Continuity through preimages: a function with a jump. */
const jumps = [[1700, 120, (r) => {
  const c = int(r, -3, 5), a = pick(r, [1, 1, 2]), b = int(r, -4, 4), d = int(r, 1, 4), L = a * c + b, H = L + d, f = pick(r, ['f', 'g', 'h']), left = r() < 0.5, F = `$${f}(x) = ${a === 1 ? 'x' : `${a}x`}${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}$`, G = `$${f}(x) = ${a === 1 ? 'x' : `${a}x`}${b + d ? ` ${b + d < 0 ? '-' : '+'} ${Math.abs(b + d)}` : ''}$`;
  // The value at c is H when the right piece includes c, and L otherwise. An interval round that value which misses the other level has a preimage that is not open.
  const val = left ? H : L, I = (p, q) => `$(${p}, ${q})$`, right = left ? I(H - d / 2, H + a) : I(L - a, L + d / 2);
  const wrongs = [[I(L - a, H + a), 'It holds both levels, so its preimage reaches past the jump on both sides and is open.'], [I(H + a, H + 3 * a), 'It lies above the jump. Its preimage is an open interval.'], [I(L - 3 * a, L - a), 'It lies below the jump. Its preimage is an open interval.']];
  return mc(r, `Let ${F} for $x ${left ? '<' : '\\le'} ${c}$ and ${G} for $x ${left ? '\\ge' : '>'} ${c}$. For which open interval $V$ is $${f}^{-1}(V)$ not open?`, right, wrongs, [`The function jumps from $${L}$ to $${H}$ at $x = ${c}$, and $${f}(${c}) = ${val}$.`, `The interval ${right} contains $${val}$ but not the other level. So $${c}$ is in the preimage, while points just ${left ? 'left' : 'right'} of $${c}$ are not.`]);
}]];

export default {
  13: [
    { id: 'parts-of-a-composition', name: 'What a composition says about its parts', lesson: '13.1', rungs: [...parts, [1850, 130, crackAny(BADMAPS)]] },
    { id: 'injective-or-surjective', name: 'Prove a map injective or surjective', lesson: '13.1', rungs: [[1450, 90, prove(MAPPROOFS)]] },
    { id: 'choose-the-boxes', name: 'Choose the pigeonholes', lesson: '13.2', rungs: boxes },
    { id: 'pigeonhole-proofs', name: 'Write a pigeonhole proof', lesson: '13.2', rungs: pigeonholes },
    { id: 'count-in-two-ways', name: 'Count one set in two ways', lesson: '13.3', rungs: twoWays },
  ],
  14: [
    { id: 'image-laws', name: 'What images and preimages respect', lesson: '14', rungs: [[1550, 110, everyMap], [1800, 140, under]] },
    { id: 'prove-with-images', name: 'Prove an inclusion of images', lesson: '14', rungs: imageOrder },
    { id: 'preimages-see-jumps', name: 'Preimages that see a jump', lesson: '14.1', rungs: jumps },
  ],
};
