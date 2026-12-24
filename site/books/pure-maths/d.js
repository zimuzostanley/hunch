// Chapters 10 to 12, the deeper pass: sets, element chasing, functions.
import { cast, crackAny, frac, gcd, int, judge, mc, nonzero, pick, prove, range, sample, set, shuffle, sort, tf, uniq } from './lib.js';

const R = String.raw;

// ---------- 10. Describing sets
const builder = [[1200, 60, (r) => {
  const d = int(r, 2, 5), lo = -d * int(r, 0, 3), n = int(r, 3, 4), S = range(0, n - 1).map((i) => lo + d * i), hi = S.at(-1), x = pick(r, ['n', 'm', 'k', 'x']), q = shuffle(r, S);
  const its = [
    [`$${set(q)}$`, true, 'order makes no difference'],
    [`$${set(shuffle(r, [...S, pick(r, S), pick(r, S)]))}$`, true, 'repeats count once'],
    [`$${set([...S, hi + d])}$`, false, `$${hi + d}$ is an extra element`],
    [`$\\{${x} \\in \\mathbb{Z} : ${d} \\mid ${x} \\text{ and } ${lo} \\le ${x} \\le ${hi + pick(r, [0, d - 1])}\\}$`, true, 'the rule lets through exactly these numbers'],
    [`$\\{${x} \\in \\mathbb{Z} : ${d} \\mid ${x} \\text{ and } ${lo} < ${x} \\le ${hi}\\}$`, false, `the strict sign leaves out $${lo}$`],
    [`$\\{${x} \\in \\mathbb{Z} : ${lo} \\le ${x} \\le ${hi}\\}$`, false, `the rule also lets through $${lo + 1}$`],
    [`$\\{${set(S)}\\}$`, false, 'that set has one element, which is itself a set'],
    [`$${set(S)} \\cup \\emptyset$`, true, 'the empty set adds nothing'],
    [`$${set(S)} \\cup \\{\\emptyset\\}$`, false, '$\\{\\emptyset\\}$ has one element, and that element is added'],
  ];
  const four = sample(r, its, 4); if (four.every((t) => t[1]) || four.every((t) => !t[1])) return null;
  return tf(r, `Which of these are the set $${set(S)}$?`, four, ['Two sets are equal when they have the same elements. How they are written makes no difference.', ...four.map((t, i) => `(${i + 1}) ${t[1] ? 'Yes' : 'No'}: ${t[2]}.`)]);
}]];

const powerTruth = [[1500, 90, (r) => {
  const [a, b, c] = sample(r, [1, 2, 3, 4, 5, 6, 7, 8, 9], 3), three = r() < 0.6, nest = r() < 0.4, A = nest ? [`${a}`, `\\{${b}\\}`] : three ? [a, b, c].map(String) : [a, b].map(String), P = '\\mathcal P(A)';
  const its = [
    [`$\\emptyset \\in ${P}$`, true, '$\\emptyset$ is a subset of every set'], [`$\\emptyset \\subseteq ${P}$`, true, '$\\emptyset$ is a subset of every set, and $\\mathcal P(A)$ is a set'],
    [`$\\{\\emptyset\\} \\subseteq ${P}$`, true, 'its only element, $\\emptyset$, is in $\\mathcal P(A)$'], [`$\\{\\emptyset\\} \\in ${P}$`, false, 'that would need $\\emptyset \\in A$'],
    [`$A \\in ${P}$`, true, '$A \\subseteq A$'], [`$A \\subseteq ${P}$`, false, `that would need $${a} \\in \\mathcal P(A)$, and $${a}$ is not a set`],
    [`$${set([A[0]])} \\in ${P}$`, true, `$${a} \\in A$`], [`$${a} \\in ${P}$`, false, `$${a}$ is an element of $A$, not a subset`], [`$${set([set([A[0]]), '\\emptyset'])} \\subseteq ${P}$`, true, `both $${set([A[0]])}$ and $\\emptyset$ are subsets of $A$`],
    [`$${set([A[0], A[1]])} \\subseteq ${P}$`, false, `that would need $${a}$ to be a subset of $A$`], [`$\\{A\\} \\subseteq ${P}$`, true, '$A$ is an element of $\\mathcal P(A)$'],
    ...(nest ? [[`$\\{${b}\\} \\in ${P}$`, false, `$${b}$ itself is not an element of $A$, only $\\{${b}\\}$ is`], [`$\\{\\{${b}\\}\\} \\in ${P}$`, true, `$\\{${b}\\}$ is an element of $A$`]] : [[`$${set([a, b])} \\in ${P}$`, true, `$${a}$ and $${b}$ are in $A$`]]),
  ];
  const k = sample(r, its, 4); if (k.every((t) => t[1]) || k.every((t) => !t[1])) return null;
  return tf(r, `Let $A = ${set(A)}$. Which are true?`, k, ['$X \\in \\mathcal P(A)$ means $X \\subseteq A$. $X \\subseteq \\mathcal P(A)$ means that every element of $X$ is a subset of $A$.', ...k.map((t, i) => `(${i + 1}) ${t[1] ? 'True' : 'False'}: ${t[2]}.`)]);
}]];

const LAWS = [
  [R`$(A \cup B) \times C = (A \times C) \cup (B \times C)$`, 1, 'a pair is on either side when its second entry is in $C$ and its first is in $A$ or $B$'],
  [R`$(A \cap B) \times C = (A \times C) \cap (B \times C)$`, 1, 'both sides ask for the first entry in $A$ and $B$, the second in $C$'],
  [R`$(A \times B) \cup (C \times D) = (A \cup C) \times (B \cup D)$`, 0, 'the right side also has pairs from $A \\times D$'],
  [R`$(A \times B) \cap (C \times D) = (A \cap C) \times (B \cap D)$`, 1, 'both sides ask for four memberships at once'],
  [R`$A \times B = B \times A$`, 0, 'the order inside a pair matters'],
  [R`$A \times \emptyset = \emptyset$`, 1, 'there is nothing to put in second place'],
  [R`$\mathcal P(A \cap B) = \mathcal P(A) \cap \mathcal P(B)$`, 1, 'a set is inside both exactly when it is inside the overlap'],
  [R`$\mathcal P(A \cup B) = \mathcal P(A) \cup \mathcal P(B)$`, 0, 'a subset of $A \\cup B$ may take one element from each'],
  [R`$\mathcal P(A \setminus B) = \mathcal P(A) \setminus \mathcal P(B)$`, 0, '$\\emptyset$ is on the left and never on the right'],
  [R`$\mathcal P(A) \cup \mathcal P(B) \subseteq \mathcal P(A \cup B)$`, 1, 'what lies inside one of the sets lies inside their union'],
  [R`$A \setminus (B \cup C) = (A \setminus B) \cap (A \setminus C)$`, 1, 'to avoid a union is to avoid both sets'],
  [R`$A \setminus (B \cap C) = (A \setminus B) \cap (A \setminus C)$`, 0, 'avoiding the overlap only needs avoiding one of them'],
  [R`$A \setminus (B \setminus C) = (A \setminus B) \setminus C$`, 0, 'an element of $A$ and $C$ stays on the left and is lost on the right'],
  [R`$A \setminus (A \setminus B) = A \cap B$`, 1, 'taking away what lies outside $B$ leaves the overlap'],
  [R`$(A \cup B) \setminus B = A$`, 0, 'the elements that $A$ shares with $B$ are lost'],
  [R`$(A \setminus B) \times C = (A \times C) \setminus (B \times C)$`, 1, 'only the first entry decides'],
  [R`If $A \times C = B \times C$, then $A = B$`, 0, 'with $C = \\emptyset$ both products are empty whatever $A$ and $B$ are'],
  [R`If $A \cap C = B \cap C$ and $A \cup C = B \cup C$, then $A = B$`, 1, 'inside $C$ the first equation decides, outside $C$ the second'],
  [R`If $A \triangle C = B \triangle C$, then $A = B$`, 1, 'taking the symmetric difference with $C$ again gives back $A$ and $B$'],
  [R`If $A \setminus C = B \setminus C$, then $A = B$`, 0, 'the equation says nothing about elements of $C$'],
  [R`$(A \setminus B) \cap (B \setminus A) = \emptyset$`, 1, 'an element would have to be in $B$ and not in $B$'],
  [R`$A \cup (B \setminus A) = A \cup B$`, 1, 'only elements that $A$ has already were left out'],
];
const laws = [[1550, 100, judge(LAWS.slice(0, 16), 4, { S: 'ABCD' }, 'Which hold for all sets?')], [1750, 120, judge(LAWS.slice(2), 5, { S: 'ABCD' }, 'Which hold for all sets?')]];

const INCL = [
  { v: { S: 'AB', e: 'x' }, claim: R`For all sets $A$ and $B$, $A \cap B \subseteq A \setminus (A \setminus B)$.`, rows: [
    R`Let $x \in A \cap B$.`, R`Since $x \in A \cap B$, both $x \in A$ and $x \in B$.`, R`As $x \in B$, the second condition for being in $A \setminus B$ fails, so $x \notin A \setminus B$.`, R`We know $x \in A$, so $x \notin A \setminus B$ gives $x \in A \setminus (A \setminus B)$.`, R`The element was arbitrary, and $x \in A \setminus (A \setminus B)$, so the inclusion holds.`] },
  { v: { S: 'AB', e: 'x' }, claim: R`For all sets $A$ and $B$, $A \setminus (A \setminus B) \subseteq A \cap B$.`, rows: [
    R`Let $x \in A \setminus (A \setminus B)$.`, R`By definition $x \in A \setminus (A \setminus B)$ gives $x \in A$ and $x \notin A \setminus B$.`, R`Unpacked, $x \notin A \setminus B$ says that $x \notin A$ or $x \in B$.`, R`The first is impossible here, so $x \in B$, and therefore $x \in A \cap B$.`] },
  { v: { S: 'ABC', e: 'x' }, claim: R`For all sets $A$, $B$ and $C$, $A \setminus (B \cup C) \subseteq (A \setminus B) \cap (A \setminus C)$.`, rows: [
    R`Let $x \in A \setminus (B \cup C)$.`, R`From $x \in A \setminus (B \cup C)$ we get $x \in A$ and $x \notin B \cup C$.`, R`But $x \notin B \cup C$ rules out both sets, so $x \notin B$ and $x \notin C$.`, R`With $x \in A$, the fact $x \notin B$ gives $x \in A \setminus B$, and in the same way $x \in A \setminus C$.`, R`Being in both, $x \in A \setminus B$ and $x \in A \setminus C$, the element is in $(A \setminus B) \cap (A \setminus C)$.`] },
  { v: { S: 'ABC', e: 'x' }, claim: R`For all sets $A$, $B$ and $C$, $A \cap (B \setminus C) \subseteq (A \cap B) \setminus C$.`, rows: [
    R`Let $x \in A \cap (B \setminus C)$.`, R`So $x \in A \cap (B \setminus C)$, which means $x \in A$ and $x \in B \setminus C$.`, R`Now $x \in B \setminus C$ splits into $x \in B$ and $x \notin C$.`, R`From $x \in A$ and $x \in B$ we get $x \in A \cap B$.`, R`So $x \in A \cap B$ while $x \notin C$, which is membership of $(A \cap B) \setminus C$.`] },
  { v: { S: 'AB', e: 'x' }, claim: R`If $A \cup B = B$, then $A \subseteq B$.`, rows: [
    R`Suppose $A \cup B = B$, and let $x \in A$.`, R`Since $x \in A$, certainly $x \in A \cup B$.`, R`By the hypothesis, $x \in A \cup B$ is the same as $x \in B$.`, R`So $x \in B$ for an arbitrary element of the first set, which is the claim.`] },
  { v: { S: 'AB', e: 'x' }, claim: R`If $A \setminus B = \emptyset$, then $A \subseteq B$.`, rows: [
    R`Suppose $A \setminus B = \emptyset$, and let $x \in A$.`, R`If $x \notin B$, then $x \in A$ would give $x \in A \setminus B$.`, R`Nothing satisfies $x \in A \setminus B$, because that set is empty. So $x \in B$.`, R`So $x \in B$ whenever the element is in the first set, which is the claim.`] },
];
const INCL2 = [
  { v: { S: 'ABX', e: 'z' }, claim: R`If $A \subseteq B$, then $\mathcal P(A) \subseteq \mathcal P(B)$.`, rows: [
    R`Suppose $A \subseteq B$, and let $X \in \mathcal P(A)$.`, R`By definition $X \in \mathcal P(A)$ means $X \subseteq A$.`, R`Let $z \in X$. Because $X \subseteq A$, we get $z \in A$.`, R`The hypothesis turns $z \in A$ into $z \in B$.`, R`So $z \in B$ for every element of $X$, which says $X \subseteq B$.`, R`And $X \subseteq B$ means $X \in \mathcal P(B)$.`] },
  { v: { S: 'AB' }, claim: R`If $\mathcal P(A) \subseteq \mathcal P(B)$, then $A \subseteq B$.`, rows: [
    R`Suppose $\mathcal P(A) \subseteq \mathcal P(B)$. Every set is inside itself, so $A \subseteq A$.`, R`Read as a membership, $A \subseteq A$ says $A \in \mathcal P(A)$.`, R`By the hypothesis, $A \in \mathcal P(A)$ gives $A \in \mathcal P(B)$.`, R`And $A \in \mathcal P(B)$ says exactly that $A \subseteq B$.`] },
  { v: { S: 'ABX' }, claim: R`For all sets $A$ and $B$, $\mathcal P(A) \cup \mathcal P(B) \subseteq \mathcal P(A \cup B)$.`, rows: [
    R`Let $X \in \mathcal P(A) \cup \mathcal P(B)$.`, R`So $X \in \mathcal P(A) \cup \mathcal P(B)$, which means $X \subseteq A$ or $X \subseteq B$.`, R`Whichever holds, $X \subseteq A$ or $X \subseteq B$, each element of $X$ is in one of the two sets, so $X \subseteq A \cup B$.`, R`That is, $X \subseteq A \cup B$, so $X \in \mathcal P(A \cup B)$.`] },
  { v: { S: 'ABCD', e: 'xy' }, claim: R`For all sets, $(A \times B) \cap (C \times D) \subseteq (A \cap C) \times (B \cap D)$.`, rows: [
    R`Let $(x, y) \in (A \times B) \cap (C \times D)$.`, R`Since $(x, y) \in (A \times B) \cap (C \times D)$, we have $(x, y) \in A \times B$ and $(x, y) \in C \times D$.`, R`The first, $(x, y) \in A \times B$, gives $x \in A$ and $y \in B$; the second gives $x \in C$ and $y \in D$.`, R`Collect the first entry: $x \in A$ and $x \in C$, so $x \in A \cap C$. In the same way $y \in B \cap D$.`, R`From $x \in A \cap C$ and $y \in B \cap D$ we get $(x, y) \in (A \cap C) \times (B \cap D)$.`] },
  { v: { S: 'ABC', e: 'x' }, claim: R`If $A \cap C = B \cap C$ and $A \cup C = B \cup C$, then $A \subseteq B$.`, rows: [
    R`Let $x \in A$. Then $x \in A \cup C$.`, R`The second hypothesis turns $x \in A \cup C$ into $x \in B \cup C$.`, R`So $x \in B \cup C$, which means $x \in B$ or $x \in C$.`, R`If $x \in C$, then with $x \in A$ we have $x \in A \cap C$, and the first hypothesis gives $x \in B \cap C$.`, R`If $x \in B \cap C$, then $x \in B$, so both cases of "$x \in B$ or $x \in C$" end where we want.`], given: 1, needs: [[], [0], [1], [0], [2, 3]] },
  { v: { S: 'ABC', e: 'xy' }, claim: R`If $C \ne \emptyset$ and $A \times C \subseteq B \times C$, then $A \subseteq B$.`, rows: [
    R`Suppose $A \times C \subseteq B \times C$, and choose some $y \in C$, which is not empty.`, R`Let $x \in A$. With $y \in C$ this gives $(x, y) \in A \times C$.`, R`By the hypothesis, $(x, y) \in A \times C$ gives $(x, y) \in B \times C$.`, R`The first entry of $(x, y) \in B \times C$ lies in the first set, so $x \in B$.`] },
];
const stepsFor = (t) => ['Follow one arbitrary element (or one arbitrary subset) from the left set to the right.', 'Each line unpacks a definition, or packs facts back into one. Find the line that quotes what the line before has just produced.', ...(t.given ? ['The two hypotheses do different jobs: the union puts the element in one of the sets, the intersection settles the case inside the shared set.'] : [])];
const withSteps = (b) => b.map((t) => ({ steps: stepsFor(t), ...t }));

/** Which numbers are not in the set they name: the set that a list of sets must miss. */
const russell = [
  [1500, 80, (r) => {
    const n = int(r, 4, 5), M = range(1, n).map(() => range(1, n).filter(() => r() < 0.5)), D = range(1, n).filter((i) => !M[i - 1].includes(i)), x = pick(r, ['S', 'A', 'B', 'T', 'C']); if (!D.length || D.length === n) return null;
    return { kind: 'text', ask: `Sets of numbers from $1$ to $${n}$: ${M.map((m, i) => `$${x}_${i + 1} = ${m.length ? set(m) : '\\emptyset'}$`).join(', ')}. Let $D = \\{i : i \\notin ${x}_i\\}$. Write the elements of $D$ in order, without commas.`, answer: D.join(''), hint: 'digits only, smallest first', steps: ['Go through $i$ one at a time, and look only at whether $i$ is in its own set.', range(1, n).map((i) => `$${i} ${M[i - 1].includes(i) ? '\\in' : '\\notin'} ${x}_${i}$`).join(', ') + '.', `So $D = ${set(D)}$.`, `$D$ is not on the list: it differs from each $${x}_i$ about the number $i$. Russell asks the same question about every set at once.`] };
  }],
  [1900, 150, crackAny([
    { v: { S: 'AD', f: 'f', e: 'dx' }, claim: R`Let $f: A \to \mathcal P(A)$ and $D = \{x \in A : x \notin f(x)\}$. Then $D$ is not an output of $f$.`, rows: [
      R`Suppose some $d \in A$ has $f(d) = D$.`,
      [R`If $d \in D$, then the rule for $D$ gives $d \notin f(d)$, that is $d \notin D$.`, [R`If $d \in D$, then the rule for $D$ gives $d \in f(d)$, that is $d \in D$.`, 'The rule for the set is read backwards', 'The rule for $D$ keeps the elements that are not in their own set, so $d \\in D$ gives $d \\notin f(d)$.']],
      [R`If $d \notin D$, then $d$ fails the rule, so $d \in f(d)$, that is $d \in D$.`, [R`If $d \notin D$, then $d$ fails the rule, so $d \notin A$.`, 'The element is known to be in the starting set', 'The element was chosen in $A$. Failing the rule can only mean $d \\in f(d)$.']],
      'Each possibility contradicts itself, so no such element exists.'],
      extra: ['The function might not be injective', 'Only one of the two cases has been treated'], steps: ['The rule for the set is applied to the one element that is supposed to name it.'] },
    { v: { S: 'AE', f: 'f', e: 'dx' }, bad: 1, claim: R`Let $f: A \to \mathcal P(A)$ and $E = \{x \in A : x \in f(x)\}$. Then $E$ is not an output of $f$.`, rows: [
      R`Suppose some $d \in A$ has $f(d) = E$.`,
      R`If $d \in E$, then the rule for $E$ gives $d \in f(d)$, that is $d \in E$.`,
      R`If $d \notin E$, then the rule fails for $d$, so $d \notin f(d)$, that is $d \notin E$.`,
      ['Neither case contradicts anything, so this argument proves nothing yet.', ['Each possibility contradicts itself, so no such element exists.', 'Neither case contradicts anything', 'Without the "not" in the rule, both cases are consistent. The claim is false: on $\\{1\\}$ let $f(1) = \\{1\\}$.']]],
      extra: ['The function might not be injective', 'The rule for the set is read backwards', 'The set might be empty'], steps: ['Take out the word "not" from the diagonal argument and it stops working.'] },
    { v: { S: 'AR', e: 'x' }, claim: R`For every set $A$, the set $R = \{x \in A : x \notin x\}$ is not an element of $A$.`, rows: [
      R`Suppose $R \in A$.`,
      [R`If $R \in R$, then the rule for $R$ gives $R \notin R$.`, [R`If $R \in R$, then the rule for $R$ gives $R \in A$, and there is no contradiction.`, 'Only half of the rule has been used', 'The rule for $R$ asks for two things. The second one, $x \\notin x$, is the one that bites.']],
      [R`If $R \notin R$, then $R$ passes the rule, because $R \in A$ as well, so $R \in R$.`, [R`If $R \notin R$, then $R$ passes the rule whatever $A$ is, so $R \in R$.`, 'Membership of the larger set is needed too', 'The rule asks for $R \\in A$ as well. Leaving that out turns the proof into Russell\'s paradox, with no set $A$ to escape to.']],
      'Both cases are impossible, so the supposition is false.'],
      extra: ['The rule might pick out nothing at all', 'It treats only one set'], steps: ['The way out of the paradox: the set that is built always lies outside the set we started from.'] },
  ])],
];

// ---------- 11. Counterexamples to set claims
const FALSE = [
  [R`$A \setminus (B \setminus C) = (A \setminus B) \setminus C$`, 'an element of $A$ and $C$', (A, B, C) => [A.filter((x) => !(B.includes(x) && !C.includes(x))), A.filter((x) => !B.includes(x) && !C.includes(x))]],
  [R`$(A \cup B) \setminus C = A \cup (B \setminus C)$`, 'an element of $A$ and $C$', (A, B, C) => [uniq([...A, ...B]).filter((x) => !C.includes(x)), uniq([...A, ...B.filter((x) => !C.includes(x))])]],
  [R`$(A \setminus B) \cup C = A \setminus (B \setminus C)$`, 'an element of $C$ outside $A$', (A, B, C) => [uniq([...A.filter((x) => !B.includes(x)), ...C]), A.filter((x) => !(B.includes(x) && !C.includes(x)))]],
  [R`$A \cup (B \cap C) = (A \cup B) \cap C$`, 'an element of $A$ outside $C$', (A, B, C) => [uniq([...A, ...B.filter((x) => C.includes(x))]), uniq([...A, ...B]).filter((x) => C.includes(x))]],
  [R`$A \setminus (B \cap C) = (A \setminus B) \cap (A \setminus C)$`, 'an element of $A$ in exactly one of $B$ and $C$', (A, B, C) => [A.filter((x) => !(B.includes(x) && C.includes(x))), A.filter((x) => !B.includes(x) && !C.includes(x))]],
  [R`$(A \setminus B) \setminus C = A \setminus (B \cap C)$`, 'an element of $A$ in exactly one of $B$ and $C$', (A, B, C) => [A.filter((x) => !B.includes(x) && !C.includes(x)), A.filter((x) => !(B.includes(x) && C.includes(x)))]],
];
const same = (a, b) => String([...a].sort()) === String([...b].sort());
const breakSets = [[1550, 90, (r) => {
  const [st, why, f] = pick(r, FALSE), [u, v, w] = sample(r, range(1, 9), 3), sub = () => sample(r, [u, v, w], int(r, 0, 2)).sort((x, y) => x - y), T = [], names = sample(r, [...'ABCDEFGHKLMQST'], 3);
  for (let i = 0; i < 60 && T.length < 4; i++) { const t = [sub(), sub(), sub()], bad = !same(...f(...t)); if ((bad ? T.every((x) => !x[1]) : T.filter((x) => !x[1]).length < 3) && !T.some((x) => String(x[0].map(String)) === String(t.map(String)) && JSON.stringify(x[0]) === JSON.stringify(t))) T.push([t, bad]); }
  if (T.length < 4 || !T.some((x) => x[1]) || T.some((x) => x[0].filter((s) => !s.length).length > 1)) return null;
  const go = (s) => s.replace(/\\[a-zA-Z]+|[ABC]/g, (c) => (c.length > 1 ? c : names['ABC'.indexOf(c)])), show = (t) => t.map((s, i) => `$${names[i]} = ${s.length ? set(s) : '\\emptyset'}$`).join(', '), hit = T.find((x) => x[1]), [l, m] = f(...hit[0]);
  return mc(r, `"For all sets, ${go(st)}." Which choice shows that this is false?`, show(hit[0]), T.filter((x) => !x[1]).map((x) => [show(x[0]), '']), [`Look for the kind of element that the two sides treat differently: ${go(why)}.`, `With ${show(hit[0])}, the left side is $${l.length ? set(l) : '\\emptyset'}$ and the right side is $${m.length ? set(m) : '\\emptyset'}$.`, 'For the other three choices the two sides come out equal, so they show nothing.']);
}]];

const ONEWAY = [
  { v: { S: 'ABX' }, claim: R`For all sets $A$ and $B$, $\mathcal P(A \cup B) \subseteq \mathcal P(A) \cup \mathcal P(B)$.`, bad: 1, rows: [
    R`Let $X \in \mathcal P(A \cup B)$, so $X \subseteq A \cup B$.`, R`Then for every element of $X$, that element is in $A$ or in $B$.`, [R`So $X \subseteq A$ or $X \subseteq B$ or neither.`, [R`So $X \subseteq A$ or $X \subseteq B$.`, 'Different elements may land in different sets', 'With $A = \\{1\\}$, $B = \\{2\\}$ and the subset $\\{1, 2\\}$, neither inclusion holds.']], R`In either case $X \in \mathcal P(A) \cup \mathcal P(B)$.`], extra: ['An element and a subset have been confused', 'The set might be empty', 'The inclusion used here goes the other way'] },
  { v: { S: 'ABC', e: 'xy' }, claim: R`If $A \times C = B \times C$, then $A \subseteq B$.`, bad: 1, rows: [
    R`Suppose $A \times C = B \times C$, and let $x \in A$.`, ['', [R`Choose some $y \in C$.`, 'The set chosen from might be empty', 'Nothing was said about $C$. If $C = \\emptyset$, both products are empty for any $A$ and $B$, and the claim fails.']], R`Then $(x, y) \in A \times C$, so $(x, y) \in B \times C$.`, R`So $x \in B$.`], extra: ['The order inside a pair matters', 'The other inclusion has not been proved', 'An element and a subset have been confused'] },
  { v: { S: 'ABC', e: 'x' }, claim: R`If $A \cup C = B \cup C$, then $A \subseteq B$.`, bad: 1, rows: [
    R`Suppose $A \cup C = B \cup C$, and let $x \in A$.`, R`Then $x \in A \cup C$, so $x \in B \cup C$.`, ['', [R`Since $x \in A$, this means that $x \in B$.`, 'The element might be in the other set of the union', '$x$ may be in $C$ and not in $B$. Take $A = C = \\{1\\}$ and $B = \\emptyset$.']], 'The element was arbitrary, so the inclusion holds.'], extra: ['The set chosen from might be empty', 'The other inclusion has not been proved', 'The hypothesis is used in the wrong direction'] },
  { v: { S: 'ABC', e: 'x' }, claim: R`If $A \subseteq B \cup C$ and $A \cap C = \emptyset$, then $A \subseteq B$.`, rows: [
    R`Suppose $A \subseteq B \cup C$ and $A \cap C = \emptyset$, and let $x \in A$.`, R`Then $x \in B \cup C$, so $x \in B$ or $x \in C$.`, [R`If $x \in C$, then $x \in A \cap C$, which is empty, so $x \notin C$.`, [R`If $x \in B$, then $x \in A \cap B$, which is empty, so $x \notin B$.`, 'The hypothesis is about the other set', 'It is $A \\cap C$ that is empty. Nothing is known about $A \\cap B$.']], R`The only case left is $x \in B$.`], extra: ['The set chosen from might be empty', 'Different elements may land in different sets'] },
  { v: { S: 'AB', e: 'x' }, claim: R`For all sets $A$ and $B$, if $A \cup B = A \cap B$, then $A \subseteq B$.`, rows: [
    R`Suppose $A \cup B = A \cap B$, and let $x \in A$.`, [R`Then $x \in A \cup B$.`, [R`Then $x \in A \setminus B$.`, 'Nothing says that the element avoids the other set', 'All we know is that $x \\in A$. Under the hypothesis it is in $B$ as well.']], R`By the hypothesis $x \in A \cap B$.`, R`So $x \in B$.`], extra: ['The element might be in the other set of the union', 'Only equality of the two sets would allow this', 'The set chosen from might be empty'] },
  { v: { S: 'AB' }, claim: R`If $\mathcal P(A) = \mathcal P(B)$, then $A \subseteq B$.`, rows: [
    R`Suppose $\mathcal P(A) = \mathcal P(B)$.`, [R`Since $A \subseteq A$, we have $A \in \mathcal P(A)$.`, [R`Since $A \subseteq A$, we have $A \subseteq \mathcal P(A)$.`, 'An element and a subset have been confused', '$A \\subseteq A$ makes $A$ an element of $\\mathcal P(A)$, not a subset of it.']], R`So $A \in \mathcal P(B)$, by the hypothesis.`, R`That says $A \subseteq B$.`], extra: ['The other inclusion has not been proved', 'The set chosen from might be empty', 'The hypothesis is used in the wrong direction'] },
  { v: { S: 'ABC', e: 'x' }, claim: R`For all sets, $A \setminus (B \cap C) \subseteq (A \setminus B) \cup (A \setminus C)$.`, rows: [
    R`Let $x \in A \setminus (B \cap C)$, so $x \in A$ and $x \notin B \cap C$.`, [R`So $x \notin B$ or $x \notin C$.`, [R`So $x \notin B$ and $x \notin C$.`, 'Denying an "and" gives an "or"', 'To miss $B \\cap C$ it is enough to miss one of the two sets.']], R`If $x \notin B$, then $x \in A \setminus B$. If $x \notin C$, then $x \in A \setminus C$.`, R`So $x \in (A \setminus B) \cup (A \setminus C)$.`], extra: ['Different elements may land in different sets', 'The set chosen from might be empty', 'The hypothesis is used in the wrong direction'] },
];

// ---------- 12. Is it a function?
const RULES = (r) => {
  const a = int(r, 1, 9), b = int(r, 2, 9), s = int(r, 2, 6), f = pick(r, ['f', 'g', 'h', 'k', 'u']), x = pick(r, ['x', 't', 'z']);
  return pick(r, [
    [`$${f}: \\mathbb{R} \\to \\mathbb{R}$, $${f}(${x}) = \\frac{${a}}{${x}^2 - ${s * s}}$`, 'M', `there is no output at $${x} = ${s}$`], [`$${f}: \\mathbb{R} \\to \\mathbb{R}$, $${f}(${x}) = \\frac{${a}}{${x}^2 + ${s * s}}$`, 'F', 'the denominator is never $0$'],
    [`$${f}: \\mathbb{Q} \\to \\mathbb{Z}$, $${f}(\\frac{p}{q}) = ${a}p + ${b}q$`, 'S', `$\\frac{1}{2} = \\frac{2}{4}$, but the rule gives $${a + 2 * b}$ and $${2 * a + 4 * b}$`], [`$${f}: \\mathbb{Q} \\to \\mathbb{Q}$, $${f}(\\frac{p}{q}) = \\frac{${b}p + ${a}q}{q}$`, 'F', `the output is $${b}\\frac{p}{q} + ${a}$, so every name of the fraction gives the same one`],
    [`$${f}: [0, \\infty) \\to \\mathbb{R}$, $${f}(${x}) = y$ where $y^2 = ${b}${x}$`, 'S', `for $${x} = ${b}$ both $${b}$ and $-${b}$ qualify`], [`$${f}: \\mathbb{R} \\to \\mathbb{R}$, $${f}(${x}) = y$ where $y^3 = ${b}${x}$`, 'F', 'every real number has exactly one real cube root'],
    [`$${f}: \\mathbb{Z} \\to \\mathbb{Z}$, $${f}(${x}) = \\sqrt{${x}^2 + ${a}}$`, 'M', `at $${x} = ${a === 0 ? 1 : a}$ the root is not an integer`], [`$${f}: \\mathbb{Z} \\to \\mathbb{Z}$, $${f}(${x}) = ${a}\\sqrt{${x}^2}$`, 'F', `the root is $|${x}|$, one integer for each input`],
    [`$${f}: \\mathbb{Z} \\to \\mathbb{Z}$, $${f}(${x}) = \\frac{${x}}{${b}}$`, 'M', `$${f}(1)$ would be $\\frac{1}{${b}}$, which is not in $\\mathbb{Z}$`], [`$${f}: \\mathbb{Z} \\to \\mathbb{Q}$, $${f}(${x}) = \\frac{${x}}{${b}}$`, 'F', 'each integer gives one fraction'],
    [`$${f}: \\mathbb{R} \\to [${a}, \\infty)$, $${f}(${x}) = ${x}^2 + ${a}$`, 'F', `every output is at least $${a}$`], [`$${f}: \\mathbb{R} \\to [${a + 1}, \\infty)$, $${f}(${x}) = ${x}^2 + ${a}$`, 'M', `$${f}(0) = ${a}$ is outside the codomain`],
  ]);
};
const isFunction = [[1400, 90, (r) => { const its = []; for (let i = 0; i < 30 && its.length < 3; i++) { const x = RULES(r); if (!its.some((y) => y[2].slice(0, 12) === x[2].slice(0, 12) || y[0][1] === x[0][1])) its.push(x); } return its.length < 3 || uniq(its.map((x) => x[1])).length < 2 ? null : sort(r, 'Does each rule define a function?', 'F function, M some input has no output in the codomain, S some input gets several outputs', its.map((x) => [x[0], x[1]]), ['Every input needs an output in the codomain, and only one.', ...its.map((x, i) => `(${i + 1}) ${{ F: 'A function', M: 'An output is missing', S: 'An input splits' }[x[1]]}: ${x[2]}.`)]); }]];

const recast = (f) => (q) => q && { ...q, ask: f(q.ask), options: q.options.map(f), steps: q.steps.map(f) };
/** Rules on fractions, from their names. The third entry says whether the rule is well defined. It is when top and bottom are homogeneous of one degree in p and q, for then a common factor cancels. The other rules fail for some fraction, and the question shows one. */
const FR = (r) => { const a = int(r, 1, 20), b = int(r, 1, 20), c = int(r, 2, 20); return pick(r, [
  [`\\frac{${a === 1 ? '' : a}p + ${b}q}{q}`, (p, q) => [a * p + b * q, q], true], [`\\frac{p + ${b}}{q + ${c}}`, (p, q) => [p + b, q + c], false], [`\\frac{p^2 + ${b === 1 ? '' : b}q^2}{q^2}`, (p, q) => [p * p + b * q * q, q * q], true], [`\\frac{p + ${b}}{q}`, (p, q) => [p + b, q], false], [`\\frac{p^2}{${c}q}`, (p, q) => [p * p, c * q], false], [`\\frac{${c}pq}{p^2 + q^2}`, (p, q) => [c * p * q, p * p + q * q], true], [`\\frac{p + q^2}{q}`, (p, q) => [p + q * q, q], false], [`\\frac{${a === 1 ? '' : a}p}{p + ${c}q}`, (p, q) => [a * p, p + c * q], true],
]); };
const eqv = ([a, b], [c, d]) => a * d === b * c;
const wdFractions = [[1600, 100, (r) => {
  const [tx, f, ok] = FR(r), p = int(r, 1, 8), q = int(r, 2, 9), k = int(r, 2, 5); if (gcd(p, q) > 1) return null; const u = f(p, q), v = f(k * p, k * q), n = pick(r, ['f', 'g', 'h', 'k']); if (eqv(u, v) !== ok) return null;
  const F = (x) => `$${frac(...x)}$`; const right = ok ? 'It is well defined: every name of a fraction gives the same output' : `It is not: the inputs $\\frac{${p}}{${q}}$ and $\\frac{${k * p}}{${k * q}}$ give ${F(u)} and ${F(v)}`, w = f(p + 1, q);
  const wrongs = [[ok ? `It is not: the inputs $\\frac{${p}}{${q}}$ and $\\frac{${p + 1}}{${q}}$ give ${F(u)} and ${F(w)}` : 'It is well defined: every name of a fraction gives the same output', ok ? 'Those are two different fractions. They are allowed to have different outputs.' : 'Try one fraction under two names.'], [`It is not: $p$ and $q$ must be in lowest terms before the rule can be used`, 'The rule was given for all names. The question is whether it respects them.'], [ok ? 'It is not: two different fractions can give the same output' : `It is not: the inputs $\\frac{${p}}{${q}}$ and $\\frac{${p + 1}}{${q}}$ give ${F(u)} and ${F(w)}`, ok ? 'That is a failure to be injective, which a function may have.' : 'Those are two different fractions. They are allowed to have different outputs.']];
  if (eqv(u, w)) return null;
  const [P, Q] = pick(r, [['p', 'q'], ['a', 'b'], ['m', 'n'], ['s', 't'], ['c', 'd'], ['x', 'y']]), re = (t) => t.replace(/\\[a-z]+|[pqk]/g, (c) => ({ p: P, q: Q })[c] ?? c), words = (t) => t.split('$').map((z, i) => (i % 2 ? re(z) : z)).join('$');
  return recast(words)(mc(r, `Try to define $${n}: \\{\\frac{p}{q} : p, q \\ge 1\\} \\to \\mathbb{Q}$ by $${n}(\\frac{p}{q}) = ${tx}$, for whole numbers $p$ and $q$. Is $${n}$ well defined?`, right, wrongs, ['A fraction has many names. Replace $p$ and $q$ by $kp$ and $kq$, and see whether the rule gives an equal output.', ok ? 'Here the factor $k$ cancels from the top and the bottom, so the name does not matter.' : `Here the factor does not cancel. The names $\\frac{${p}}{${q}}$ and $\\frac{${k * p}}{${k * q}}$ belong to one fraction, and give ${F(u)} and ${F(v)}.`]));
}]];

const IMG = [
  (r) => { const a = int(r, 2, 9), b = nonzero(r, -9, 9), c = int(r, 1, 9), k = b + a * c; return k ? cast(r, { f: 'f', e: 'xy' }, { claim: `The function $f: \\mathbb{R} \\setminus \\{${c}\\} \\to \\mathbb{R}$, $f(x) = \\frac{${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}}{x - ${c}}$, reaches every $y \\ne ${a}$.`, rows: [`Let $y \\ne ${a}$. Then $y - ${a} \\ne 0$.`, `Because $y - ${a} \\ne 0$, we may define $x = \\frac{${c}y ${b < 0 ? '-' : '+'} ${Math.abs(b)}}{y - ${a}}$.`, `From $x = \\frac{${c}y ${b < 0 ? '-' : '+'} ${Math.abs(b)}}{y - ${a}}$ we get $x - ${c} = \\frac{${k}}{y - ${a}}$, which is not $0$.`, `Since $x - ${c} = \\frac{${k}}{y - ${a}}$, also $${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = \\frac{${k}y}{y - ${a}}$.`, `Dividing $${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)} = \\frac{${k}y}{y - ${a}}$ by the line before gives $f(x) = y$.`], steps: ['On scratch paper you solve $f(x) = y$. In the proof you start from $y$, define $x$, check that it is allowed, and calculate.'] }) : null; },
  (r) => { const c = int(r, 1, 9), h = nonzero(r, -6, 6), s = h < 0 ? '+' : '-', H = Math.abs(h); return cast(r, { f: 'f', e: 'xy' }, { claim: `The function $f: \\mathbb{R} \\to \\mathbb{R}$, $f(x) = (x ${s} ${H})^2 + ${c}$, reaches every $y \\ge ${c}$.`, rows: [`Let $y \\ge ${c}$. Then $y - ${c} \\ge 0$.`, `As $y - ${c} \\ge 0$, it has a real root, and we define $x = ${h} + \\sqrt{y - ${c}}$.`, `With $x = ${h} + \\sqrt{y - ${c}}$ we have $(x ${s} ${H})^2 = y - ${c}$.`, `Adding $${c}$ to $(x ${s} ${H})^2 = y - ${c}$ gives $f(x) = y$.`], steps: ['The root is allowed only because of the condition on $y$, so that comes first.', 'The last line is a calculation, not a wish: it starts from the $x$ that was defined.'] }); },
  (r) => { const a = int(r, 2, 9), b = nonzero(r, -9, 9), c = int(r, 1, 9), s = b < 0 ? '-' : '+', B = Math.abs(b), k = b + a * c; return k ? cast(r, { f: 'f', e: 'x' }, { claim: `The function $f: \\mathbb{R} \\setminus \\{${c}\\} \\to \\mathbb{R}$, $f(x) = \\frac{${a}x ${s} ${B}}{x - ${c}}$, never takes the value $${a}$.`, rows: [`Suppose $f(x) = ${a}$ for some $x$ in the domain.`, `Then $f(x) = ${a}$ gives $${a}x ${s} ${B} = ${a}(x - ${c})$.`, `Expanding $${a}x ${s} ${B} = ${a}(x - ${c})$ and cancelling the terms in $x$ leaves $${b} = ${-a * c}$.`, `But $${b} = ${-a * c}$ is false, so there is no such $x$.`], steps: ['To show that a value is never taken, suppose that it is and follow the equation to something impossible.'] }) : null; },
];
const autoOrder = (T) => prove([{ v: {}, ...T }]);
const imageProofs = [[1550, 90, (r) => { const T = pick(r, IMG)(r), q = T ? autoOrder(T)(r) : null; return q && /(?<![\d.])1[a-z]/.test([q.claim, ...q.lines].join(' ')) ? null : q; }]]; // never "1y"

const equalFns = [[1500, 80, (r) => {
  const a = int(r, 1, 9), b = int(r, 2, 6), n = int(r, 2, 4), z = `\\{0, 1\\}`, its = shuffle(r, [
    [`$f(x) = \\frac{x^2 - ${a * a}}{x - ${a}}$ on $\\mathbb{R} \\setminus \\{${a}\\}$ and $g(x) = x + ${a}$ on $\\mathbb{R}$`, false, `$g$ has an input, $${a}$, that $f$ lacks`], [`$f(x) = \\frac{x^2 - ${a * a}}{x - ${a}}$ and $g(x) = x + ${a}$, both on $\\mathbb{R} \\setminus \\{${a}\\}$`, true, 'the factor cancels at every allowed input'],
    [`$f(x) = x^${n}$ and $g(x) = x$, both on $${z}$`, true, 'different formulas, but the same output at $0$ and at $1$'], [`$f(x) = ${b}x$ and $g(x) = ${b}x^2$, both on $\\{-1, 1\\}$`, false, 'they differ at $-1$'],
    [`$f(x) = \\sqrt{x^2}$ and $g(x) = x$, both on $\\mathbb{R}$`, false, 'they differ at every negative input'], [`$f(x) = \\sqrt{x^2}$ and $g(x) = |x|$, both on $\\mathbb{R}$`, true, 'the root of a square is the size of the number'],
    [`$f(x) = |x - ${a}|$ and $g(x) = x - ${a}$, both on $[${a}, \\infty)$`, true, `on that domain $x - ${a}$ is never negative`],
  ]).slice(0, 3);
  if (its.every((x) => x[1]) || its.every((x) => !x[1])) return null; return tf(r, 'All codomains are $\\mathbb{R}$. In which are $f$ and $g$ the same function?', its, ['Functions are equal when they have the same domain, the same codomain, and the same output at every input. The formulas may look different.', ...its.map((x, i) => `(${i + 1}) ${x[1] ? 'Same' : 'Different'}: ${x[2]}.`)]);
}]];

export default {
  10: [
    { id: 'equal-sets', name: 'Different descriptions, same set', lesson: '10', rungs: builder }, { id: 'power-set-statements', name: 'Inside the power set', lesson: '10.1', rungs: powerTruth }, { id: 'laws-for-all-sets', name: 'Which set laws are true?', lesson: '10', rungs: laws },
    { id: 'double-containment', name: 'Prove an inclusion', lesson: '11', rungs: [[1400, 80, prove(withSteps(INCL))], [1650, 110, prove(withSteps(INCL2))]] }, { id: 'self-membership', name: "Russell's question", lesson: '10.2', rungs: russell },
  ],
  11: [{ id: 'break-a-set-claim', name: 'Sets that break a claim', lesson: '11', rungs: breakSets }, { id: 'one-way-steps', name: 'A step that cannot be reversed', lesson: '11', rungs: [[1700, 120, crackAny(ONEWAY)]] }],
  12: [{ id: 'is-it-a-function', name: 'Is it a function?', lesson: '12', rungs: isFunction }, { id: 'equal-functions', name: 'Same formula, same function?', lesson: '12.1', rungs: equalFns }, { id: 'rules-on-fractions', name: 'Does the name of a fraction matter?', lesson: '12', rungs: wdFractions }, { id: 'prove-the-image', name: 'Prove what the image is', lesson: '12.1', rungs: imageProofs }],
};
