// More proofs for the hard levels of chapters 8 to 24. Each entry is a proof with its broken forms; an entry with
// `needs` can also be put in order. Every broken form says what goes wrong, and the marked line is the first that fails.
import { int, sample } from './lib.js';

const R = String.raw;

// ---------- 8
export const B8 = (r) => { const [p, q] = sample(r, [2, 3, 5, 7, 11, 13, 17, 19, 23], 2), c = 2 * int(r, 0, 20) + 1; return [
  { v: { abcrst: 'q' }, claim: R`There are infinitely many primes of the form $4k + 3$.`, rows: [
    [R`Suppose that $p_1, \dots, p_n$ are all of them, and let $N = 4p_1 \cdots p_n - 1$.`, [R`Suppose that $p_1, \dots, p_n$ are all of them, and let $N = 4p_1 \cdots p_n + 1$.`, R`The number $N$ has the wrong remainder`, R`This $N$ leaves the remainder $1$, and such a number may have only prime factors of the form $4k + 1$.`, 1]],
    R`Then $N$ leaves the remainder $3$ on division by $4$. In particular it is odd.`,
    [R`Products of numbers of the form $4k + 1$ have that form again. So some prime factor $q$ of $N$ has the form $4k + 3$.`, [R`So every prime factor of $N$ has the form $4k + 3$. Let $q$ be one of them.`, R`Some prime factors may have the form $4k + 1$`, R`$4 \cdot 3 \cdot 7 \cdot 11 - 1 = 13 \cdot 71$, and $13 = 4 \cdot 3 + 1$. Only one factor of the wanted form is certain, and one is enough.`]],
    [R`By the supposition $q$ is one of the $p_i$, so it divides $N + 1$ and $N$, and with them $1$. This is a contradiction.`, [R`As a factor of $N$, $q$ is larger than each $p_i$, so it is missing from the list. This is a contradiction.`, 'Nothing shows that the new prime is a large one', R`A factor may be much smaller than the number. What keeps the $p_i$ out is that they divide $N + 1$, so they can’t divide $N$.`]]],
    extra: ['The list of primes might not be in order of size'], steps: [R`The $-1$ is chosen for its remainder: $N$ can’t be put together from primes of the form $4k + 1$ alone.`] },
  { v: { abmnpqstuv: 'ab' }, claim: `No rational number $x$ satisfies $x^3 + x + ${c} = 0$.`, rows: [
    [R`Suppose that $x = \frac{a}{b}$ does, a fraction in lowest terms.`, [R`Suppose that $x = \frac{a}{b}$ does, with integers $a$ and $b \ne 0$.`, 'Nothing was said about common factors of the two', R`That $a$ and $b$ are both even contradicts nothing here. The first line would have to ask for lowest terms.`, 3]],
    [R`Multiply by $b^3$: $a^3 + ab^2 + ${c === 1 ? '' : c}b^3 = 0$.`, [R`Multiply by $b^3$: $a^3 + ab + ${c === 1 ? '' : c}b^3 = 0$.`, 'The middle term has the wrong power', R`$\frac{a}{b} \cdot b^3 = ab^2$.`]],
    [R`If $a$ and $b$ are both odd, three odd numbers are added. If only one of them is even, just one term is odd. Either way the sum is odd.`, [R`In lowest terms $a$ and $b$ are both odd. So three odd numbers are added, and the sum is odd.`, 'One of the two numbers may be even', R`$\frac{2}{3}$ is in lowest terms as well. These cases need a look, too.`]],
    R`But $0$ is even. So $a$ and $b$ are both even, which contradicts the first line.`],
    extra: ['A sum of three odd numbers can be even', 'The fraction may be chosen in lowest terms only if it is positive'], steps: ['Odd or even is all that is needed. The fraction in lowest terms prepares the contradiction.'] },
  { v: { abcstuvwxyz: 's' }, claim: R`$\sqrt{${p}} + \sqrt{${q}}$ is irrational.`, rows: [
    [R`Suppose that $s = \sqrt{${p}} + \sqrt{${q}}$ is rational.`, [R`Suppose that $s = \sqrt{${p}} + \sqrt{${q}}$ is rational. Then so are both roots.`, 'A rational sum need not have rational parts', R`$\sqrt2 + (3 - \sqrt2) = 3$. The proof has to use more than that.`]],
    [R`Square it: $s^2 = ${p + q} + 2\sqrt{${p * q}}$. So $\sqrt{${p * q}} = \frac{s^2 - ${p + q}}{2}$ is rational.`, [R`Square it: $s^2 = ${p + q} + \sqrt{${p * q}}$. So $\sqrt{${p * q}} = s^2 - ${p + q}$ is rational.`, 'The mixed term comes twice when a sum is squared', R`$(x + y)^2 = x^2 + 2xy + y^2$. The factor $2$ is missing.`]],
    [R`But $${p * q} = ${p} \cdot ${q}$ is a product of two different primes and no square. So $\sqrt{${p * q}}$ is irrational.`, [R`But $\sqrt{${p}}$ and $\sqrt{${q}}$ are irrational, and so is any product of irrational numbers. So $\sqrt{${p * q}}$ is irrational.`, 'Two irrational factors can have a rational product', R`$\sqrt2 \cdot \sqrt8 = 4$. What counts is that $${p * q}$ is no square.`]],
    'These two results contradict each other.'],
    extra: ['A square root has two values, and only one was used'], steps: ['Squaring turns two roots into one, and one root is easy to judge.'] },
]; };

// ---------- 10
export const B10 = [
  { v: { e: 'dx', S: 'A' }, claim: R`Some members of a club $A$ greet each other, and some greet themselves. No member $d$ greets exactly those who don’t greet themselves.`, rows: [
    [R`Suppose that $d$ greets exactly those who don’t greet themselves.`, [R`Suppose that $d$ greets all those who don’t greet themselves.`, 'Half of the word “exactly” has been dropped', R`Now $d$ may greet others as well. So $d$ may greet $d$, and nothing goes wrong.`, 1]],
    [R`If $d$ greets $d$, then $d$ is one of those who don’t greet themselves. Impossible.`, [R`If $d$ greets $d$, there is no conflict, because $d$ may greet anybody.`, 'Those who are greeted must all have the property', R`“Exactly” says that $d$ greets nobody who greets himself. So $d$ can’t greet $d$.`]],
    [R`If $d$ doesn’t greet $d$, then $d$ is one of those whom $d$ greets. Impossible.`, [R`If $d$ doesn’t greet $d$, nothing follows, because the rule is about the other members.`, 'The rule covers every member, also this one', R`“Those who don’t greet themselves” are looked for in the whole club, and $d$ belongs to it.`]],
    R`One of the two must hold, so there is no such $d$.`],
    extra: ['The club might have only one member'], steps: ['Ask the question about the one member who is meant to settle it.'] },
  { v: { ABMSTUVW: 'V', DEQR: 'R', stuvwxyz: 'x' }, claim: R`There is no set $V$ that has every set as an element.`, rows: [
    R`Suppose that there is one, $V$.`,
    [R`Pick elements out of $V$: $R = \{x \in V : x \notin x\}$ is a set.`, [R`Every rule describes a set, so $R = \{x : x \notin x\}$ is a set.`, 'A rule needs a set from which to pick', R`This is just the step that leads to Russell’s paradox with no $V$ at all. Out of the set $V$ you may pick.`]],
    [R`As $V$ has every set as an element, $R \in V$.`, [R`Every subset of a set is an element of that set. So $R \in V$.`, 'A part of a set need not be an element of it', R`$\{1\} \subseteq \{1, 2\}$, but $\{1\} \notin \{1, 2\}$. The reason is that $V$ has every set as an element.`]],
    [R`So $R \in R$ holds exactly when $R \notin R$ does. This is impossible.`, [R`So $R \in R$ holds, because $R \in V$. This is impossible.`, 'The second condition of the rule was left out', R`To be in $R$, $R$ also has to satisfy $R \notin R$.`]]],
    extra: ['The set that is picked out might be empty'], steps: ['The paradox turns into a proof: not the rule is at fault but the set of everything.'] },
  { v: { ABMSTUVW: 'A', DEQR: 'R', stuvwxyz: 'x' }, claim: R`$\mathcal P(A) \subseteq A$ holds for no set $A$.`, rows: [
    [R`Suppose that $\mathcal P(A) \subseteq A$.`, [R`Suppose that $\mathcal P(A) \in A$.`, 'This is not the opposite of the claim', R`“Is a part of” was exchanged for “is an element of”. To be refuted is $\mathcal P(A) \subseteq A$.`]],
    [R`Let $R = \{x \in A : x \notin x\}$. It is a subset of $A$, so $R \in \mathcal P(A)$.`, [R`Let $R = \{x \in A : x \notin x\}$. It is a subset of $A$, so $R \subseteq \mathcal P(A)$.`, 'A subset is an element of the power set', R`$\mathcal P(A)$ has the subsets of $A$ as its elements. Its own subsets are sets of subsets.`]],
    [R`With $\mathcal P(A) \subseteq A$ this gives $R \in A$.`, [R`Every subset of a set is an element of that set. So $R \in A$.`, 'Being a part does not make it an element', R`$\{1\} \subseteq \{1, 2\}$, but $\{1\} \notin \{1, 2\}$. What does it is the supposition about this one set $A$: $\mathcal P(A) \subseteq A$.`]],
    R`So $R \in R$ holds exactly when $R \notin R$ does. This is impossible.`],
    extra: ['The empty set is a subset of every set'], steps: [R`$\in$ and $\subseteq$ change places several times here. That is all the difficulty there is.`] },
  { v: { ABDEMSTUVW: 'AD', n: 'kn' }, claim: R`Let $A_1, \dots, A_n$ be subsets of $\{1, \dots, n\}$. Then some subset of $\{1, \dots, n\}$ is not among them.`, rows: [
    [R`Let $D$ be the set of all $i$ from $1$ to $n$ with $i \notin A_i$.`, [R`Let $D$ be the set of all $i$ from $1$ to $n$ with $i \notin A_1$.`, 'Every number was asked about the same set', R`This $D$ differs from $A_1$, but it says nothing about $A_k$ for other $k$.`, 2]],
    R`Suppose that $D = A_k$ for some $k$.`,
    R`If $k \in D$, then $k \notin A_k$, which is $D$. Impossible.`,
    [R`If $k \notin D$, then $k \in A_k$, which is $D$. Impossible.`, [R`If $k \notin D$, then $k \notin A_k$, which is $D$. That fits, so this case is possible.`, 'The rule would put this very number into the set', R`$k \notin A_k$ is just what the rule asks of $k$. So $k$ would be in $D$.`]],
    [R`So $D$ is not among them.`, [R`So $D$ is not among them, and it is the only subset that is missing.`, 'That no other subset is missing was not shown', R`There are $2^n$ subsets and only $n$ places. Usually many are missing.`]]],
    extra: ['Two of the given sets might be equal'], steps: ['The diagonal works for finite lists as well, only that here you could also count.'] },
  { v: { ABMSTUVW: 'A' }, claim: R`Let every nonempty set have an element that shares no element with it. Then no set $A$ has $A \in A$.`, rows: [
    R`Suppose that $A \in A$.`,
    [R`Use the rule for the nonempty set $\{A\}$: one of its elements shares no element with $\{A\}$.`, [R`Use the rule for the nonempty set $A$: its element $A$ shares no element with $A$.`, 'The rule promises some element, not this one', R`$A$ may have other elements, and the promised one may be among them. $\{A\}$ leaves no choice.`]],
    [R`Its only element is $A$. So $A$ and $\{A\}$ share no element.`, [R`Its only element is $A$. So $A$ and $A$ share no element.`, 'The set and its only element were mixed up', R`The rule compares the element $A$ with the set $\{A\}$ that it was taken from.`]],
    [R`But $A \in A$ and $A \in \{A\}$, so they share the element $A$. This is a contradiction.`, [R`But every element of $A$ is in $\{A\}$, so they share an element. This is a contradiction.`, R`The set $\{A\}$ has only one element`, R`Only $A$ itself is in $\{A\}$. It is shared because $A \in A$ was supposed.`]]],
    extra: ['The set might have no element at all'], steps: ['The rule is one of the axioms of set theory. It is used for a set made for this purpose.'] },
];

// ---------- 15
export const B15 = (r) => { const m = int(r, 3, 12); return [
  { v: { S: 'ACS', e: 'ab' }, claim: R`Let $\sim$ be an equivalence relation on $A$, and let $S$ be a union of classes. If $a \in S$ and $b \notin S$, then $a \not\sim b$.`, rows: [
    [R`Suppose that $a \sim b$.`, [R`Suppose that $b \in S$.`, 'This is not the opposite of the claim', R`$b \notin S$ is given. What may be supposed is $a \sim b$.`]],
    [R`As $a \in S$, some whole class $C$ with $a \in C$ lies in $S$.`, [R`As $a \in S$, the set $S$ is the class of $a$. Call it $C$.`, 'The set may be made up of several classes', R`$S$ contains the class of $a$, but it can be larger.`]],
    [R`From $a \in C$ and $a \sim b$ we get $b \in C$.`, [R`Any two classes share an element, so $b \in C$.`, 'Different classes have nothing in common', R`$b$ is in $C$ because it is related to $a$.`]],
    R`So $b \in S$, a contradiction.`],
    extra: ['The set might be empty'], steps: ['A union of classes can’t cut a class in two.'] },
  { v: { e: 'abc', n: 'jk' }, claim: `For integers let $a \\sim b$ mean that $a + ${m - 1}b$ is a multiple of $${m}$. Then $\\sim$ is transitive.`, rows: [
    `Let $a \\sim b$ and $b \\sim c$. So $a + ${m - 1}b = ${m}j$ and $b + ${m - 1}c = ${m}k$ with integers $j$ and $k$.`,
    [`Add the two equations: $a + ${m}b + ${m - 1}c = ${m}(j + k)$.`, [`Add the two equations: $a + ${m - 1}c = ${m}(j + k)$.`, 'The middle number does not drop out', `$${m - 1}b + b = ${m}b$ stays on the left side.`]],
    [`Bring $${m}b$ over: $a + ${m - 1}c = ${m}(j + k - b)$.`, [`Bring $${m}b$ over: $a + ${m - 1}c = ${m}(j + k) - b$.`, 'A factor was lost on the way to the other side', `$${m}(j + k) - ${m}b = ${m}(j + k - b)$.`]],
    [R`So $a \sim c$.`, [R`So $a \sim c$, and the class of $a$ is $\{a, b, c\}$.`, 'A class may have many more elements', `Every $a + ${m}n$ is related to $a$ as well.`]]],
    extra: ['Two different letters are not needed here'], steps: [`The odd rule is ordinary congruence in disguise: $a + ${m - 1}b = (a - b) + ${m}b$.`] },
  { v: { S: 'A', n: 'km', abcxy: 'a' }, claim: R`Let $\sim$ be an equivalence relation on a finite set $A$, and let all classes have $k$ elements. Then $k$ divides $|A|$.`, rows: [
    [R`Each $a \in A$ lies in the class $[a]$, so the classes cover $A$. Let there be $m$ classes.`, [R`Each $a \in A$ has a class $[a]$ of its own, so the number $m$ of classes is $|A|$.`, 'Several elements can have the same class', R`Related elements have the same class. There are $|A|$ of them only if $k = 1$.`]],
    [`Two different classes have no element in common.`, [`Two different elements lie in different classes.`, 'Different elements may well be related', 'Then they are in one class. What does not overlap are the classes.']],
    [R`So the sizes of the $m$ classes add up to $|A|$, and $|A| = mk$.`, [R`So the sizes of the $k$ classes add up to $|A|$, and $|A| = k^2$.`, 'The number of classes was taken for their size', R`There are $m$ classes with $k$ elements each.`]],
    R`So $k$ divides $|A|$.`],
    extra: ['A finite set might have infinitely many classes'], steps: ['Cover, no overlap, equal size: these three make counting a multiplication.'] },
  { v: { S: 'C', e: 'ab' }, claim: R`Let $\sim$ and $\approx$ be equivalence relations such that $a \sim b$ implies $a \approx b$. Then every class of $\approx$ is a union of classes of $\sim$.`, rows: [
    R`Let $C$ be a class of $\approx$, and let $a \in C$.`,
    [R`If $a \sim b$, then $a \approx b$, and so $b \in C$.`, [R`If $a \approx b$, then $a \sim b$, and so $b \in C$.`, 'The assumption was used in the wrong direction', R`Given is only that $\sim$ implies $\approx$. The second relation may join more.`]],
    [R`So the whole class of $a$ under $\sim$ lies in $C$.`, [R`So the class of $a$ under $\sim$ is the whole of $C$.`, 'There may be more in it than this one class', R`Shown is that the class lies inside. $C$ can hold several of them.`]],
    [R`So $C$ is the union of the classes under $\sim$ of all its elements.`, [R`As $a$ was arbitrary, every class of $\sim$ lies in $C$.`, 'Only elements of one class were looked at', R`$a$ was an arbitrary element of $C$, not of the whole set.`]]],
    extra: ['The two relations might be equal'], steps: ['The finer relation cuts the pieces of the coarser one into smaller pieces.'] },
  { v: { stuvwxyz: 'stxy', n: 'n' }, claim: R`For real numbers let $x \sim y$ mean that $x - y$ is an integer. Every class has exactly one element in $[0, 1)$.`, rows: [
    [R`Let $x$ be real, and let $n$ be the largest integer with $n \le x$.`, [R`Let $x$ be real, and let $n$ be the integer that is closest to $x$.`, 'The closest integer may lie above the number', R`For $x = 0.8$ it is $1$, and $x - n$ is negative.`, 1]],
    R`Then $x - n$ is in $[0, 1)$ and in the class of $x$. So there is at least one such element.`,
    [R`Let $s$ and $t$ be two elements of one class in $[0, 1)$. Then $s - t$ is an integer.`, [R`Let $s$ and $t$ be two elements of one class in $[0, 1)$. Then $s$ and $t$ are integers.`, 'It is the difference that is an integer', R`The members themselves can be any real numbers, such as $0.3$ and $1.3$.`]],
    [R`As $-1 < s - t < 1$, this integer is $0$, and $s = t$.`, [R`As $0 \le s - t < 1$, this integer is $0$, and $s = t$.`, 'The first number may be the smaller one', R`The difference lies between $-1$ and $1$. That is still enough.`]]],
    extra: ['The largest such integer might not exist'], steps: ['“Exactly one” is two proofs: one that finds it, one that compares two.'] },
]; };

// ---------- 16
export const B16 = [
  { v: { S: 'S', e: 'a', n: 'jk' }, claim: R`Every nonempty finite subset $S$ of a partially ordered set has a minimal element.`, rows: [
    [R`Start with some $a_1 \in S$. As long as $a_k$ is not minimal, choose some $a_{k+1} \in S$ with $a_{k+1} \prec a_k$.`, [R`Start with some $a_1 \in S$. As long as $a_k$ is not minimal, all others precede it. Choose some $a_{k+1} \prec a_k$.`, 'Not minimal means that one element lies below', R`Other elements may not be comparable with $a_k$ at all. One below it is all that is promised.`]],
    R`No element comes twice: for $j < k$, transitivity gives $a_k \prec a_j$, so $a_k \ne a_j$.`,
    [R`As $S$ is finite, the choosing stops after finitely many steps.`, [R`As every descending chain in an ordered set has a last element, the choosing stops.`, 'This is what the finite set has to supply', R`In the integers chains go down for ever. The choosing stops because $S$ has only finitely many elements.`]],
    [R`It can stop only at a minimal element. So there is one.`, [R`It can stop only at a minimal element. This one precedes every element of $S$.`, 'Minimal is less than being the smallest', R`Nothing lies below it, but some elements may not be comparable with it.`]]],
    extra: ['The first element might be chosen badly', 'An element may be chosen again after it has been left behind once'], steps: ['Walk down as long as you can. A finite set makes you stop.'] },
  { v: { S: 'AB', cxyz: 'cx', stuv: 'st', mkn: 'm' }, claim: R`Let $s$ be the least upper bound of $A \subseteq \mathbb{R}$, $t$ that of $B \subseteq \mathbb{R}$, and $m$ the larger of the two. Then $m$ is the least upper bound of $A \cup B$.`, rows: [
    [R`Every $x \in A \cup B$ has $x \le s$ or $x \le t$, so $x \le m$. So $m$ is an upper bound.`, [R`Every $x \in A \cup B$ has $x \le s$ or $x \le t$, so $x \le m$. So $m$ is the largest element.`, 'A bound need not belong to the set', R`For $A = B = (0, 1)$ the bound $1$ is in neither of them.`]],
    R`Let $c < m$. We may assume that $m = s$: otherwise exchange $A$ and $B$.`,
    [R`As $c < s$, $c$ is no upper bound of $A$. So some $x \in A$ has $x > c$.`, [R`As $c < s$, $c$ lies below $A$. So every $x \in A$ has $x > c$.`, 'Only one larger element is promised', R`$c$ is not an upper bound, but many elements of $A$ may still lie below it.`], [R`As $c < s$ and $s \in A$, the element $x = s$ of $A$ has $x > c$.`, 'The least upper bound may lie outside the set', R`For $A = (0, 1)$ it is $1$. That $c$ is no upper bound is what gives an $x$.`]],
    R`This $x$ is in $A \cup B$, so $c$ is no upper bound of $A \cup B$. So $m$ is the least one.`],
    extra: ['The two bounds might be equal', 'Exchanging the two sets changes which numbers are in their union'], steps: ['It is a bound, and nothing smaller is one.'] },
  { v: { S: 'PQ', e: 'ab', f: 'f' }, claim: R`Let $f: P \to Q$ be a map between partially ordered sets such that $a \preceq b$ holds exactly when $f(a) \preceq f(b)$. Then $f$ is injective.`, rows: [
    R`Let $f(a) = f(b)$.`,
    R`As the order on $Q$ is reflexive, $f(a) \preceq f(b)$ and $f(b) \preceq f(a)$.`,
    [R`By the assumption on $f$, read from right to left, $a \preceq b$ and $b \preceq a$.`, [R`As $a \preceq b$ implies $f(a) \preceq f(b)$, we get $a \preceq b$ and $b \preceq a$.`, 'This is only the other direction', R`That leads from $a \preceq b$ to $f(a) \preceq f(b)$. The way back is the second half of “exactly when”.`]],
    [R`As the order on $P$ is antisymmetric, $a = b$.`, [R`As the order on $P$ is transitive, $a = b$.`, 'The wrong property of an order is named', R`Transitivity gives $a \preceq a$, which was known. Two elements that precede each other are equal by antisymmetry.`]]],
    extra: ['Two elements need not be comparable', 'The two orders might be different', 'Equal values may be compared only if the two elements are equal'], steps: ['Equal is the same as “precedes in both directions”, and this can be carried back.'] },
  { v: { S: 'PQ', e: 'ab', f: 'f' }, bad: 1, claim: R`Let $f: P \to Q$ be a map between partially ordered sets such that $a \preceq b$ implies $f(a) \preceq f(b)$. If $f$ is bijective, then $f(a) \preceq f(b)$ implies $a \preceq b$.`, rows: [
    R`Let $f(a) \preceq f(b)$, and suppose that $a \preceq b$ is false.`,
    ['', [R`Then $b \preceq a$, and so $f(b) \preceq f(a)$.`, 'The two elements might not be comparable', R`Let $P$ hold two elements that can’t be compared, and let $Q$ be $\{1, 2\}$ with $1 \le 2$. Every bijection is increasing here.`]],
    R`By antisymmetry $f(a) = f(b)$, and as $f$ is injective, $a = b$.`,
    R`But then $a \preceq b$ holds, a contradiction.`],
    extra: ['Antisymmetry was used in the wrong set', 'An injective map may have equal values', 'Reflexivity is needed to finish and is missing'],
    also: [{ rows: [
      R`Let $f(a) \preceq f(b)$. As $f$ is bijective, it has an inverse map $f^{-1}: Q \to P$.`,
      R`$f^{-1}(f(a)) = a$ and $f^{-1}(f(b)) = b$.`,
      ['', [R`As $f$ keeps the order, so does $f^{-1}$.`, 'The way back can lose what the way there keeps', R`Let $P$ hold two elements that can’t be compared, and let $Q$ be $\{1, 2\}$ with $1 \le 2$. On the way back $1 \le 2$ is lost.`]],
      R`So $f(a) \preceq f(b)$ gives $a \preceq b$.`] }, { rows: [
      R`By assumption, $a \preceq b$ gives $f(a) \preceq f(b)$.`,
      R`As $f$ is injective, $a \ne b$ gives $f(a) \ne f(b)$.`,
      R`So $a \prec b$ gives $f(a) \prec f(b)$.`,
      ['', [R`Read the first line backwards: $f(a) \preceq f(b)$ gives $a \preceq b$.`, 'An “if ... then” may be false when read backwards', R`Let $P$ hold two elements that can’t be compared, and let $Q$ be $\{1, 2\}$ with $1 \le 2$. Then $f(a) \preceq f(b)$ can hold without $a \preceq b$.`]]] }] },
  { v: { qkj: 'q', rst: 'r', e: 'abcm' }, claim: R`Order the positive integers by “divides”. Then the least common multiple $m$ of $a$ and $b$ is their least upper bound.`, rows: [
    R`$a \mid m$ and $b \mid m$, so $m$ is an upper bound.`,
    [R`Let $c$ be any upper bound, that is, $a \mid c$ and $b \mid c$.`, [R`Let $c$ be any upper bound, that is, $a \le c$ and $b \le c$.`, 'The usual order was used in place of the given one', R`Here “above” means “is a multiple of”. $5$ is not above $2$.`]],
    [R`Divide with remainder: $c = qm + r$ with $0 \le r < m$.`, [R`As $c \ge m$, it is a multiple of $m$: $c = qm + r$ with $r = 0$.`, 'A larger number need not be a multiple', R`That $m$ divides $c$ is what has to be shown.`]],
    R`As $a$ and $b$ divide $c$ and $m$, they divide $r = c - qm$ as well.`,
    [R`$m$ is the smallest positive common multiple and $r < m$, so $r = 0$ and $m \mid c$.`, [R`$m$ is the smallest positive common multiple, so $m \le c$, and so $m \mid c$.`, 'Smaller is not the same as dividing', R`$2 \le 3$, but $2 \nmid 3$. The remainder $r$ is what has to be used.`]]],
    extra: ['The two numbers might have no common multiple', 'The least common multiple of two numbers can be smaller than both of them'], steps: ['Smallest in size and least in the order “divides” are two claims. The remainder joins them.'] },
  { v: { S: 'S', e: 'abcd' }, claim: R`Order pairs of positive integers like words: $(a, b)$ comes before $(c, d)$ if $a < c$, or $a = c$ and $b < d$. Then every nonempty set $S$ of pairs has a first element.`, rows: [
    R`Let $a$ be the smallest first number that occurs in $S$.`,
    [R`Let $b$ be the smallest second number among the pairs of $S$ that begin with $a$.`, [R`Let $b$ be the smallest second number that occurs in $S$.`, 'The two smallest numbers may be in different pairs', R`In $S = \{(1, 2), (2, 1)\}$ this gives $(1, 1)$, which is not in $S$.`, 2]],
    R`Then $(a, b) \in S$.`,
    [R`Let $(c, d) \in S$ be another pair. Then $a < c$, or $a = c$ and $b < d$.`, [R`Let $(c, d) \in S$ be another pair. Then $a \le c$ and $b \le d$.`, 'A larger first number leaves the second one free', R`$(1, 5)$ comes before $(2, 1)$. The second numbers count only after a tie.`]],
    R`So $(a, b)$ comes before every other pair of $S$.`],
    extra: ['There might be no smallest first number', 'Two pairs might begin with the same number', 'The first line assumes that all the pairs begin with one number', 'Two different pairs can have the same place in this order of words'], steps: ['First settle the first number, then the second one among what is left.'] },
];

// ---------- 17
export const B17 = [
  { v: { n: 'nk' }, claim: R`$2^n > n^2$ for every integer $n \ge 5$.`, rows: [
    R`For $n = 5$ it says $32 > 25$.`,
    R`Suppose that $2^k > k^2$ for some $k \ge 5$.`,
    [R`Double it: $2^{k+1} > 2k^2$.`, [R`Double it: $2^{k+1} > (2k)^2 = 4k^2$.`, 'Twice a square is not the square of the double', R`Twice $k^2$ is $2k^2$. For $k = 5$ the line would say $64 > 100$.`], [R`Add $1$ to $k$ on both sides: $2^{k+1} > (k + 1)^2$.`, 'This changes the two sides by different amounts', R`$2^1 > 1^2$ is true, but $2^2 > 2^2$ is false. This is the case $k + 1$ itself, and it still has to be shown.`]],
    [R`As $k \ge 5$, $k^2 \ge 5k > 2k + 1$, so $2k^2 > k^2 + 2k + 1 = (k + 1)^2$.`, [R`As $k \ge 5$, $k^2 \ge 5k > 2k$, so $2k^2 > k^2 + 2k = (k + 1)^2$.`, 'The square of the sum was worked out wrongly', R`$(k + 1)^2 = k^2 + 2k + 1$. The $1$ is missing.`]],
    R`So $2^{k+1} > (k + 1)^2$, and the claim holds for every $n \ge 5$.`],
    extra: ['The first case has to be $n = 1$', 'Doubling can turn the sign round'], steps: [R`For $n = 2, 3, 4$ the claim is false. The step is allowed to use $k \ge 5$, and it does.`] },
  { v: { n: 'nk', ABFGU: 'F' }, claim: R`Let $F_1 = F_2 = 1$ and $F_{n+2} = F_{n+1} + F_n$. Then $F_n < 2^n$ for every $n \ge 1$.`, rows: [
    [R`For $n = 1$ and $n = 2$ it says $1 < 2$ and $1 < 4$.`, [R`For $n = 1$ it says $1 < 2$.`, 'The step leans on two cases, and one was checked', R`For $F_3$ the step uses $n = 1$ and $n = 2$. Without $n = 2$ the chain does not start.`, 4]],
    R`Suppose that it holds for $k$ and for $k + 1$, where $k \ge 1$.`,
    [R`Then $F_{k+2} = F_{k+1} + F_k < 2^{k+1} + 2^k$.`, [R`Then $F_{k+2} = 2F_{k+1} < 2 \cdot 2^{k+1}$.`, 'The last two numbers need not be equal', R`$F_4 = 3$ and $F_5 = 5$ are different. The rule adds both.`]],
    [R`And $2^{k+1} + 2^k = 3 \cdot 2^k < 2^{k+2}$.`, [R`And $2^{k+1} + 2^k = 2^{2k+1} < 2^{k+2}$.`, 'Exponents are added in products, not in sums', R`$2^{k+1} + 2^k = 2^k(2 + 1)$. For $k = 1$ this is $6$, not $8$.`]],
    R`So it holds for $k + 2$, and with the first cases for every $n \ge 1$.`],
    extra: ['Only one earlier case may be assumed'], steps: ['The number of earlier cases in the step is the number of cases to check first.'] },
  { v: { n: 'nk' }, claim: R`A board with $2^n \times 2^n$ squares, any one square removed, can be covered with L-shaped pieces of three squares. ($n \ge 1$)`, rows: [
    R`For $n = 1$ the board without one square is a single piece.`,
    [R`Suppose that it holds for $2^k \times 2^k$, whichever square is removed.`, [R`Suppose that it holds for $2^k \times 2^k$ with a corner square removed.`, 'The assumption covers too few boards', R`In one quarter the missing square may be anywhere. So the assumption has to speak of every square.`, 4]],
    R`Cut a $2^{k+1} \times 2^{k+1}$ board into four quarters. The removed square lies in one of them.`,
    [R`Lay one piece in the middle, so that it covers a corner of each of the other three quarters.`, [R`Lay one piece in the middle, so that it covers a corner of each of the four quarters.`, 'A piece has only three squares', R`It can reach three quarters. The fourth has its missing square already.`]],
    [R`Now each quarter lacks one square, and by the assumption the rest can be covered.`, [R`The other three quarters are complete, and by the assumption they can be covered.`, 'A complete quarter cannot be covered at all', R`$4^k$ is no multiple of $3$. The piece in the middle takes one square from each of them.`]]],
    extra: ['The number of squares might be odd'], steps: ['The assumption says “any square”. That is what makes the step possible.'] },
];

// ---------- 19
export const B19 = [
  { v: { akcd: 'a', n: 'n' }, claim: R`The set of all polynomials $a_0 + a_1x + \dots + a_nx^n$ with integer coefficients and $a_n \ne 0$ is countable.`, rows: [
    [R`Give such a polynomial the size $n + |a_0| + \dots + |a_n|$.`, [R`Give such a polynomial the size $|a_0| + \dots + |a_n|$.`, 'Infinitely many polynomials share such a size', R`$x, x^2, x^3, \dots$ all have the size $1$. The degree has to count, too.`, 1], [R`Give such a polynomial its degree $n$ as its size.`, 'One degree has infinitely many polynomials', R`$x, 2x, 3x, \dots$ all have degree $1$. The coefficients have to count, too.`, 1]],
    R`For each size there are only finitely many of these polynomials.`,
    [R`List those of size $1$, then those of size $2$, and so on.`, [R`List them by degree: first all of degree $0$, then all of degree $1$, and so on.`, 'The first group never comes to an end', R`There are infinitely many of degree $0$ already, so degree $1$ is never reached.`]],
    R`Every one of them has a finite size, so each gets a place in the list.`],
    extra: ['There are uncountably many sizes'], steps: ['Find a size that only finitely many things share. Then they can be listed.'] },
];
export const H19 = [
  { v: { qrsuv: 's', ptwxyz: 't', nmkj: 'nk' }, claim: R`The strictly increasing sequences of positive integers cannot be listed.`, rows: [
    R`Let $s_1, s_2, s_3, \dots$ be any list of such sequences. Let $s_n(k)$ be the term number $k$ of the sequence $s_n$.`,
    [R`From the list define a sequence $t$ by $t(1) = s_1(1) + 1$ and $t(k + 1) = t(k) + s_{k+1}(k + 1)$.`, [R`From the list define a sequence $t$ by $t(k) = s_k(k) + 1$ for every $k$.`, 'The new sequence has to be increasing as well', R`If $s_1$ begins with $5$ and $s_2$ with $1, 2$, then $t$ begins with $6, 3$. Such a $t$ is not increasing, so it proves nothing that it is missing in the list.`, 2], [R`From the list define a sequence $t$ by $t(1) = s_1(1) + 1$ and $t(k + 1) = t(k) + 1$.`, 'Only the first sequence of the list was looked at', R`This $t$ differs from $s_1$. For the others there is no reason, and one of them may well be $t$.`, 3]],
    R`All terms of the list are at least $1$. So $t$ is strictly increasing.`,
    [R`For every $n$, $t(n) > s_n(n)$. So $t$ is none of the sequences $s_n$.`, [R`For every $n$, $t(n) > s_n(n)$. So $t$ is larger than each $s_n$ at every place.`, 'Each sequence was compared at one place only', R`At place $n$ it is larger than $s_n$. Before that place $s_n$ can be much larger.`]],
    [R`So this list lacks $t$, a strictly increasing sequence. The list was arbitrary, so no list has them all.`, [R`So this list lacks only $t$, a strictly increasing sequence. With $t$ in front the list is complete.`, 'The argument works for the longer list as well', R`Apply the rule to the new list, and you get another sequence that is missing.`]]],
    needs: [[], [0], [1], [1], [2, 3]], extra: ['A sequence might be in the list twice'], steps: ['It is the diagonal again. This time the new object also has to keep a property: it must increase.', 'That it increases and that it is new are two facts, in either order.'] },
  { v: { S: 'ADS', f: 'g', e: 'ad' }, claim: R`No map $g: \mathcal P(A) \to A$ is injective.`, rows: [
    R`Let any map $g$ from $\mathcal P(A)$ to $A$ be given.`,
    [R`For this $g$ let $D$ be the set of all $a \in A$ for which some $S \subseteq A$ has $g(S) = a$ and $a \notin S$. Put $d = g(D)$.`, [R`For this $g$ let $D$ be the set of all $a \in A$ for which some $S \subseteq A$ has $g(S) = a$ and $a \in S$. Put $d = g(D)$.`, 'The word “not” is missing in the rule', R`Then $d \notin D$ would not put $d$ into $D$, and nothing goes wrong.`, 2]],
    R`Suppose that $d \notin D$. Then $D$ itself is a set with $g(D) = d$ and $d \notin D$, so $d \in D$ by the rule. Impossible.`,
    [R`So $d \in D$. By the rule some $S$ has $g(S) = d$ and $d \notin S$.`, [R`So $d \in D$. By the rule every $S$ with $g(S) = d$ has $d \notin S$.`, 'The rule promises one such set, not all', R`$D$ is a set with $g(D) = d$, and it does contain $d$.`]],
    [R`As $d \in D$ and $d \notin S$, $S \ne D$. But $g(S) = d = g(D)$, so $g$ is not injective.`, [R`As $d \in D$ and $d \notin S$, $S \ne D$. But $g(S) = d = g(D)$, so $g$ is not surjective.`, 'Two sets with one value concern the other property', R`An element reached twice says nothing about elements never reached. It is “injective” that fails.`]]],
    needs: [[], [0], [1], [2], [3]], extra: ['The set $A$ might be empty'], steps: ['It is Cantor’s argument read backwards: two subsets have to share a name.'] },
  { v: { f: 'gh', n: 'kn' }, claim: R`Let $h_1, h_2, h_3, \dots$ be functions from the positive integers to the integers $\ge 0$. Then one such function $g$ satisfies, for each $k$: $g(n) \ge h_k(n)$ for every $n \ge k$.`, rows: [
    R`Let the list $h_1, h_2, h_3, \dots$ be given.`,
    [R`From the list define $g(n)$ by $g(n) = h_1(n) + \dots + h_n(n)$.`, [R`From the list define $g(n)$ by $g(n) = h_n(n)$.`, 'At each place only one function of the list is used', R`For $n > k$ the value $h_k(n)$ has nothing to do with $h_n(n)$.`, 3], [R`From the list define $g(n)$ by $g(n) = h_1(n) + h_2(n) + h_3(n) + \dots$, with all functions in it.`, 'A sum without end need not be a number', R`If all $h_k$ are $1$ everywhere, the sum is infinite. Stop at $h_n$.`]],
    R`Let any $k$ be given, and let $n \ge k$.`,
    R`As $n \ge k$, $h_k(n)$ is one of the terms of $g(n)$.`,
    [R`The other terms are not negative, so $g(n) \ge h_k(n)$.`, [R`The other terms are not negative, so $g(n) \ge h_k(n)$ for every $n \ge 1$.`, 'Before place $k$ this function is not among the terms', R`For $n < k$ the sum stops before $h_k$. The claim speaks of $n \ge k$ only.`]]],
    needs: [[], [0], [], [1, 2], [3]], extra: ['The list might contain a function twice'], steps: ['The function $g$ is built along the diagonal, so it keeps up with every function of the list from some place on.'] },
  { v: { MKTU: 'M', k: 'k' }, claim: R`Let $M$ be the set of all positive integers. The infinite subsets of $M$ cannot be listed.`, rows: [
    R`Suppose that the infinite subsets of $M$ can be listed.`,
    [R`The finite subsets of $M$ can be listed, for example by the sum of their elements.`, [R`The number of finite subsets of $M$ is finite, so they can be listed.`, 'There are infinitely many finite subsets', R`$\{1\}, \{2\}, \{3\}, \dots$ are finite sets. They can be listed, but not for this reason.`]],
    [R`Take a finite subset and an infinite one in turns. This joins the two lists into a list of all subsets of $M$.`, [R`Write the finite subsets first and the infinite ones after them. This is a list of all subsets of $M$.`, 'The second list would never be reached', R`The first list has no end. In a list every entry needs a place with a finite number.`]],
    [R`But by Cantor’s argument no list has all subsets of $M$. So the supposition was wrong.`, [R`But $M$ has infinitely many subsets, so no list has them all. So the supposition was wrong.`, 'Infinitely many things can still be listed', R`The positive integers are infinitely many and form a list. The diagonal is what makes the difference here.`]]],
    needs: [[], [], [0, 1], [2]], extra: ['A subset may be both finite and infinite'], steps: ['What is left after removing a countable part from an uncountable set is uncountable.'] },
  { v: { S: 'AB', f: 'fg', bcdxyz: 'b', n: 'n' }, claim: R`Let $B$ be the union of the sets $A_1, A_2, A_3, \dots$ No $A_n$ has a map onto $\mathcal P(B)$.`, rows: [
    R`Suppose that some map $f$ from $A_n$ to $\mathcal P(B)$ is surjective.`,
    [R`As $A_n \subseteq B$, we can extend $f$ to a map $g: B \to \mathcal P(B)$: let $g = f$ on $A_n$, and $g(b) = \emptyset$ elsewhere.`, [R`As $A_n \subseteq B$, we can extend $f$ to a map $g: B \to \mathcal P(B)$: let $g(b) = f(b)$ for every $b \in B$.`, R`The map $f$ has no values outside $A_n$`, R`For $b \notin A_n$ there is no $f(b)$. Some value has to be chosen there, any will do.`]],
    [R`This $g$ is surjective, because $f$ already reaches every subset of $B$.`, [R`This $g$ is surjective, because $B$ is at least as large as $A_n$.`, 'A larger domain alone does not reach more', R`A constant map on a huge set reaches one value. The reason is that $f$ is surjective.`]],
    [R`But this is impossible: by Cantor’s theorem no map from $B$ to $\mathcal P(B)$ is surjective.`, [R`But this is impossible: by Cantor’s theorem no map from $\mathcal P(B)$ to $B$ is surjective.`, 'The theorem was quoted in the wrong direction', R`Such maps are easy to find: send $\{b\}$ to $b$. The theorem is about maps from $B$.`]]],
    needs: [[], [0], [1], [2]], extra: ['The sets might have elements in common'], steps: ['So there is no largest infinite size: from any list of sets you can build a larger one.'] },
  { v: { S: 'ADT', e: 'abd' }, claim: R`Let $T$ be a set of pairs from $A \times A$. For $a \in A$ let $T_a = \{b : (a, b) \in T\}$. Then the set $D = \{a : (a, a) \notin T\}$ is none of the $T_a$.`, rows: [
    R`Suppose that $D = T_d$ for some element $d$ of $A$.`,
    [R`First case: this element $d$ is in $D$. Then $(d, d) \notin T$.`, [R`First case: this element $d$ is in $D$. Then $(d, d) \in T$.`, 'The rule for $D$ was read without its “not”', R`$D$ holds the elements for which the pair is not in $T$.`]],
    R`In the first case, $(d, d) \notin T$ says $d \notin T_d = D$. This is impossible.`,
    [R`Second case: this element $d$ is not in $D$. Then $(d, d) \in T$.`, [R`Second case: this element $d$ is not in $D$. Then $(d, d) \notin T$.`, 'Failing the rule was taken for passing it', R`The rule asks for $(d, d) \notin T$. If $d$ fails it, the pair is in $T$.`]],
    R`In the second case, $(d, d) \in T$ says $d \in T_d = D$. This is impossible.`,
    [R`So neither case can happen, and $D$ is none of the $T_a$.`, [R`So neither case can happen, and $D$ is not a subset of $A$.`, 'What fails is only that it is one of these sets', R`$D$ is a subset of $A$ by its definition. It just isn’t one of the $T_a$.`]]],
    needs: [[], [0], [1], [0], [3], [2, 4]], extra: ['The pair might occur twice'], steps: ['Read $T$ as a table. $D$ is the diagonal, turned round.', 'The two cases are independent, so either may come first.'] },
];

// ---------- 20
export const B20 = [
  { v: { abcst: 'a', LMK: 'L' }, claim: R`If $a_n \to L$ with $L \ne 0$ and no $a_n$ is $0$, then $\frac{1}{a_n} \to \frac{1}{L}$.`, rows: [
    R`Let $\varepsilon > 0$ be given.`,
    [R`From some $N_1$ on, $|a_n - L| < \frac{|L|}{2}$, and so $|a_n| > \frac{|L|}{2}$.`, [R`From some $N_1$ on, $|a_n - L| < |L|$, and so $|a_n| > \frac{|L|}{2}$.`, 'This only keeps the terms away from zero itself', R`With a distance just below $|L|$, $a_n$ can be as close to $0$ as you like.`]],
    [R`From some $N_2$ on, $|a_n - L| < \frac{\varepsilon L^2}{2}$.`, [R`From some $N_2$ on, $|a_n - L| < \varepsilon$.`, 'This tolerance forgets what is below the line', R`Then the distance is only below $\frac{2\varepsilon}{L^2}$, and that may be larger than $\varepsilon$.`, 4]],
    [R`From $N_1$ on, $\left|\frac{1}{a_n} - \frac{1}{L}\right| = \frac{|a_n - L|}{|a_n||L|} < \frac{2|a_n - L|}{L^2}$, unless $a_n = L$.`, [R`From $N_1$ on, $\left|\frac{1}{a_n} - \frac{1}{L}\right| = \frac{1}{|a_n - L|} < \frac{2|a_n - L|}{L^2}$, unless $a_n = L$.`, 'Fractions are not subtracted below the line', R`Over the common denominator $a_nL$ the top is $L - a_n$.`]],
    R`So for $n$ from both $N_1$ and $N_2$ on, the distance is below $\varepsilon$.`],
    extra: ['The limit might be negative', 'The size of a difference changes when its two numbers are exchanged'], steps: ['First stay away from $0$, then get close to the limit. These are two demands on $n$.'] },
  { v: { abcst: 'ab', LMKP: 'LMK' }, claim: R`If $a_n \to L$ and $b_n \to M$, then $a_nb_n \to LM$.`, rows: [
    [R`A sequence with a limit is bounded, so some $K > 0$ has $|a_n| \le K$ for every $n$.`, [R`A sequence stays below its limit, so $K = |L| + 1$ has $|a_n| \le |L| < K$ for every $n$.`, 'Terms may be larger than the limit', R`$1 + \frac{1}{n}$ comes from above, and the first terms may be anywhere. A bound exists, but not this one.`]],
    [R`Write $a_nb_n - LM = a_n(b_n - M) + M(a_n - L)$.`, [R`Write $a_nb_n - LM = (a_n - L)(b_n - M)$.`, 'Two mixed terms were lost in the product', R`Multiplied out, the right side has $-a_nM$ and $-Lb_n$ as well.`]],
    [R`Let $\varepsilon > 0$. From some $N$ on, $|b_n - M| < \frac{\varepsilon}{2K}$ and $|a_n - L| < \frac{\varepsilon}{2(|M| + 1)}$.`, [R`Let $\varepsilon > 0$. From some $N$ on, $|b_n - M| < \frac{\varepsilon}{2K}$ and $|a_n - L| < \frac{\varepsilon}{2|M|}$.`, 'The number below the line may be zero', R`$M = 0$ is allowed. The added $1$ takes care of that.`]],
    R`Then both parts are below $\frac{\varepsilon}{2}$, and $|a_nb_n - LM| < \varepsilon$.`],
    extra: ['Two sequences may need two different bounds'], steps: ['Change one factor at a time: that is what the mixed term $a_nM$ is for.'] },
  { v: { abcst: 'abc', LMK: 'LK' }, claim: R`Let $a_n \le c_n \le b_n$ for every $n$. If $a_n \to L$ and $b_n \to L$, then $c_n \to L$.`, rows: [
    [R`Let $\varepsilon > 0$. From some $N$ on, $|a_n - L| < \varepsilon$ and $|b_n - L| < \varepsilon$.`, [R`Let $K$ be the limit of $c_n$, and let $\varepsilon > 0$. From some $N$ on, $|a_n - L| < \varepsilon$ and $|b_n - L| < \varepsilon$.`, 'That there is a limit has to be shown first', R`A sequence need not have a limit. The claim is just that $c_n$ has one.`]],
    [R`So for $n \ge N$, $L - \varepsilon < a_n \le c_n \le b_n < L + \varepsilon$.`, [R`So for $n \ge N$, $|c_n - L| \le |a_n - L| < \varepsilon$, because $a_n \le c_n$.`, 'A larger number may be further from the limit', R`If $a_n = L$ and $c_n = b_n > L$, then $c_n$ is further away. Both neighbours are needed.`]],
    R`So $|c_n - L| < \varepsilon$ for every $n \ge N$.`],
    extra: ['The number $N$ may depend on the tolerance', 'The two outer sequences might be equal', 'The inequality between the sequences may fail for the very first terms'], steps: ['Two sequences close in from both sides, and what is between them has no choice.'] },
];
export const H20 = [
  { v: { f: 'fgh', abcdpqrstuvwyz: 'c' }, claim: R`Let $f: \mathbb{R} \to \mathbb{R}$ be continuous at $c$ with $f(c) > 0$. Then $f$ is positive on a whole interval round $c$.`, rows: [
    [R`Take the tolerance $\varepsilon = \frac{f(c)}{2}$. It is positive.`, [R`Take the tolerance $\varepsilon = 2f(c)$. It is positive.`, 'This tolerance lets the values go below zero', R`Then only $f(x) > f(c) - 2f(c) = -f(c)$ is certain. The tolerance must not be larger than $f(c)$.`, 2]],
    [R`As $f$ is continuous at $c$, some $\delta > 0$ gives $|f(x) - f(c)| < \varepsilon$ for every $x$ with $|x - c| < \delta$.`, [R`As $f$ is continuous at $c$, each $\delta > 0$ gives $|f(x) - f(c)| < \varepsilon$ for every $x$ with $|x - c| < \delta$.`, 'Continuity promises one such number, not all', R`For a large $\delta$ the point $x$ is far from $c$, and nothing is known about its value.`]],
    [R`For such an $x$, $f(x) > f(c) - \varepsilon = \frac{f(c)}{2} > 0$.`, [R`For such an $x$, $f(x) = f(c) > 0$.`, 'The value is close to the other one, not equal to it', R`$|f(x) - f(c)| < \varepsilon$ leaves room. That room must not reach down to $0$.`]],
    [R`So the value is positive for every $x$ between $c - \delta$ and $c + \delta$.`, [R`So the value is positive for every $x$, because $c$ was arbitrary.`, 'The point was given and has a special property', R`$c$ is a point with $f(c) > 0$. For $f(x) = x$ and $c = 1$ there are negative values further away.`]]],
    needs: [[], [0], [1], [2]], extra: ['The interval might contain only one point'], steps: ['One positive value makes a whole neighbourhood positive. The tolerance is what you choose.'] },
  { v: { f: 'fgh', abcdpqrstuvwyz: 'c' }, claim: R`$f(x) = \sqrt{x}$ is continuous at every $c > 0$.`, rows: [
    [R`Let $\varepsilon > 0$, and let $\delta$ be the smaller of $c$ and $\varepsilon\sqrt{c}$.`, [R`Let $\varepsilon > 0$, and let $\delta = \varepsilon\sqrt{c}$.`, 'Nothing keeps $x$ from being negative', R`For a large $\varepsilon$ this $\delta$ is larger than $c$, and then $\sqrt{x}$ need not exist.`, 1], [R`Let $\varepsilon > 0$, and let $\delta$ be the smaller of $c$ and $\frac{\varepsilon}{\sqrt{c}}$.`, 'The root stands on the wrong side of the fraction', R`The bound is $\frac{\delta}{\sqrt{c}}$. For $c < 1$ this can be larger than $\varepsilon$.`, 4]],
    R`Take $x$ with $|x - c| < \delta$. As $\delta \le c$, $x$ is positive, and $\sqrt{x}$ exists.`,
    [R`With $\sqrt{x}$ and $\sqrt{c}$ multiply above and below by their sum: the difference $|\sqrt{x} - \sqrt{c}|$ is $\frac{|x - c|}{\sqrt{x} + \sqrt{c}}$.`, [R`With $\sqrt{x}$ and $\sqrt{c}$ take one root out of both: the difference $|\sqrt{x} - \sqrt{c}|$ is $\sqrt{|x - c|}$.`, 'A difference of roots is not the root of the difference', R`$\sqrt{25} - \sqrt{16} = 1$, but $\sqrt{9} = 3$.`]],
    R`As $\sqrt{x}$ is positive, this difference is less than $\frac{|x - c|}{\sqrt{c}}$, unless $x = c$.`,
    R`By the choice of $\delta$, $\frac{|x - c|}{\sqrt{c}} < \varepsilon$. So the difference is less than $\varepsilon$.`],
    needs: [[], [0], [1], [2], [3]], extra: [R`The number $\delta$ depends on $x$`], steps: [R`$\delta$ has two jobs: to keep $x$ in the domain, and to make the difference small.`] },
  { v: { f: 'fgh', abcdpqrstuvwyz: 'c' }, claim: R`$f(x) = \frac{1}{x}$ is continuous at every $c \ne 0$.`, rows: [
    [R`Let $\varepsilon > 0$, and let $\delta$ be the smaller of $\frac{|c|}{2}$ and $\frac{\varepsilon c^2}{2}$.`, [R`Let $\varepsilon > 0$, and let $\delta$ be the smaller of $|c|$ and $\frac{\varepsilon c^2}{2}$.`, 'So $x$ can still come close to zero', R`Within $|c|$ of $c$ there are numbers as close to $0$ as you like.`, 2], [R`Let $\varepsilon > 0$, and let $\delta$ be the smaller of $\frac{|c|}{2}$ and $\varepsilon c^2$.`, R`The bound for the distance comes out twice as large`, R`From $|x| > \frac{|c|}{2}$ comes a factor $2$. With this $\delta$ only $2\varepsilon$ is reached.`, 4]],
    R`Take $x$ with $|x - c| < \delta$.`,
    [R`For this $x$ also $|x - c| < \frac{|c|}{2}$, so we have $|x| > \frac{|c|}{2}$. In particular $x \ne 0$.`, [R`For this $x$ also $|x - c| < \frac{|c|}{2}$, so we have $x > \frac{c}{2}$. In particular $x \ne 0$.`, 'For a negative $c$ this inequality is false', R`For $c = -2$ and $x = -2.5$ it would say $-2.5 > -1$. Work with the absolute values.`]],
    R`As $x \ne 0$, the difference $\left|\frac{1}{x} - \frac{1}{c}\right|$ exists and is $\frac{|x - c|}{|x||c|}$.`,
    R`With $|x| > \frac{|c|}{2}$, this difference is at most $\frac{2|x - c|}{c^2}$, which is below $\varepsilon$.`],
    needs: [[], [0], [1], [2], [3]], extra: [R`The number $\delta$ depends on $x$`], steps: [R`Stay away from $0$ first. Only then is there a bound for what stands below the line.`] },
  { v: { fghpq: 'fg', abcdrst: 'c', uvwyz: 'y' }, claim: R`If $f$ is continuous at $c$ and $g$ is continuous at $f(c)$, then $g(f(x))$ is continuous at $c$.`, rows: [
    R`Let $\varepsilon > 0$ be given.`,
    [R`As $g$ is continuous at $f(c)$, some $\eta > 0$ gives $|g(y) - g(f(c))| < \varepsilon$ whenever $|y - f(c)| < \eta$.`, [R`As $g$ is continuous at $c$, some $\eta > 0$ gives $|g(y) - g(c)| < \varepsilon$ whenever $|y - c| < \eta$.`, 'The outer map is met at another point', R`$g$ gets the values of $f$, so what counts is its behaviour near $f(c)$. Near $c$ nothing is known about it.`]],
    [R`As $f$ is continuous at $c$, some $\delta > 0$ gives $|f(x) - f(c)| < \eta$ whenever $|x - c| < \delta$.`, [R`As $f$ is continuous at $c$, some $\delta > 0$ gives $|f(x) - f(c)| < \varepsilon$ whenever $|x - c| < \delta$.`, R`The inner map has to meet the tolerance $\eta$`, R`$g$ promises something only for $|y - f(c)| < \eta$, and $\eta$ may be much smaller than $\varepsilon$.`, 3], [R`As $f$ is continuous at $c$, some $\delta > 0$ gives $|f(x) - f(c)| < \eta$ for every $x$.`, 'The values are close only near the point', R`For $x$ far from $c$ nothing is promised. The condition $|x - c| < \delta$ was left out.`]],
    R`Let $|x - c| < \delta$. Then $y = f(x)$ has $|y - f(c)| < \eta$, and so $|g(f(x)) - g(f(c))| < \varepsilon$.`],
    needs: [[], [0], [1], [2]], extra: ['The two maps might have different domains'], steps: ['Go backwards from the last map: its tolerance is the order that the first map has to fill.'] },
  { v: { f: 'fgh', abcdrst: 'c', uvwyz: 'y' }, claim: R`Let $f(x) = x$ for rational $x$ and $f(x) = 0$ for irrational $x$. Then $f$ is not continuous at any $c \ne 0$.`, rows: [
    [R`Let $c \ne 0$, take $\varepsilon = \frac{|c|}{2}$, and let any $\delta > 0$ be proposed.`, [R`Let $c \ne 0$, take $\varepsilon = |c|$, and let any $\delta > 0$ be proposed.`, 'The tolerance is too generous', R`Then $2\varepsilon = 2|c|$, and a difference of $|c|$ is allowed.`, 3]],
    R`Within $\delta$ of $c$ choose two points: a rational $x$ with $|x| \ge |c|$ and an irrational $y$.`,
    [R`The values at these points are $f(x) = x$ and $f(y) = 0$, so $|f(x) - f(y)| = |x| \ge |c|$.`, [R`The values at these points are $f(x) = x$ and $f(y) = y$, so $|f(x) - f(y)| = |x - y| < 2\delta$.`, 'The value at an irrational point is not that point', R`There $f$ is $0$. That is why the values stay apart although the points are close.`]],
    R`If the values at both points were within $\varepsilon$ of $f(c)$, then $|f(x) - f(y)| < 2\varepsilon = |c|$ would hold.`,
    [R`So for each $\delta$ one of the two values is too far from $f(c)$, and $f$ is not continuous at $c$.`, [R`So for each $\delta$ one of the two values is too far from $f(c)$, and $f$ is not continuous anywhere.`, 'One point was excluded at the start', R`At $0$ the function is continuous: $|f(x)| \le |x|$. The proof needs $c \ne 0$ to get a positive $\varepsilon$.`]]],
    needs: [[], [0], [1], [1], [2, 3]], extra: [R`Near $c$ there might be no rational number`], steps: ['Two points as close to $c$ as you like, with values that stay apart.'] },
];

// ---------- 21
export const B21 = [
  { v: { S: 'HK', e: 'hk' }, claim: R`Let $H$ and $K$ be subgroups of a group. If $H \cup K$ is a subgroup, then $H \subseteq K$ or $K \subseteq H$.`, rows: [
    R`Suppose not. Choose $h \in H$ with $h \notin K$, and $k \in K$ with $k \notin H$.`,
    [R`As $H \cup K$ is a subgroup, $hk \in H \cup K$.`, [R`As $H$ and $K$ are subgroups, $hk \in H \cap K$.`, 'The factors come from two different subgroups', R`Neither subgroup is known to hold both. That $hk \in H \cup K$ comes from the assumption about the union.`]],
    [R`If $hk \in H$, then $k = h^{-1}(hk) \in H$, against the choice of $k$.`, [R`If $hk \in H$, then $k \in H$, because factors of a member are members. This is against the choice of $k$.`, 'A member can have factors outside', R`$e = kk^{-1}$ is in $H$ for every $k$. The reason is that $h^{-1}$ is in $H$.`]],
    [R`If $hk \in K$, then $h = (hk)k^{-1} \in K$, against the choice of $h$.`, [R`If $hk \in K$, then $h = k^{-1}(hk) \in K$, against the choice of $h$.`, 'The inverse stands on the wrong side', R`$k^{-1}hk$ need not be $h$. Multiply on the right by $k^{-1}$.`]],
    R`Both are impossible, so the supposition was wrong.`],
    extra: ['The two elements might be equal'], steps: ['One element from each side, and their product has nowhere to go.'] },
  { v: { abcgx: 'a', n: 'mn', uvst: 'uv' }, claim: R`Let $m, n \ge 2$ have no common factor. If $a^m = e$ and $a^n = e$ in a group, then $a = e$.`, rows: [
    [R`There are integers $u$ and $v$ with $um + vn = 1$.`, [R`There are integers $u \ge 1$ and $v \ge 1$ with $um + vn = 1$.`, 'One of the two integers has to be negative', R`With both positive the sum is at least $m + n$.`]],
    [R`So $a = a^{um + vn} = (a^m)^u(a^n)^v$.`, [R`So $a = a^{um + vn} = (a^{um})^{vn}$.`, 'A sum of exponents belongs to a product of powers', R`$a^{x + y} = a^xa^y$, while $(a^x)^y = a^{xy}$.`]],
    [R`Both brackets are $e$, so $a = e$.`, [R`Both brackets are $e$, so $u = v = 0$ and $a = e$.`, 'Nothing follows about the two exponents', R`$e^u = e$ holds for every $u$, and that is all that is used.`]]],
    extra: ['The group might have only one element'], steps: [R`The equation $um + vn = 1$ turns two facts about powers into one about $a$ itself.`] },
  { v: { S: 'S', abcgx: 'a', n: 'ij' }, claim: R`Let $S$ be a nonempty finite subset of a group, and let products of members of $S$ be in $S$ again. Then $a^{-1} \in S$ for every $a \in S$.`, rows: [
    R`Let $a \in S$. Then all the powers $a, a^2, a^3, \dots$ are in $S$.`,
    [R`As $S$ is finite, two of them are equal: $a^i = a^j$ with $1 \le i < j$.`, [R`As $S$ is closed under products, two of them are equal: $a^i = a^j$ with $1 \le i < j$.`, 'Closed sets can have endlessly many powers', R`$2, 4, 8, \dots$ is closed under products and has no repetition. The reason is that $S$ is finite.`]],
    [R`Cancel $a^i$: $e = a^{j-i}$. So $e \in S$.`, [R`Equal powers have equal exponents, so $i = j$ and $e = a^{j-i}$. So $e \in S$.`, 'Different exponents can give the same power', R`A turn by $120$ degrees has $a^1 = a^4$. The line also contradicts $i < j$.`]],
    [R`If $j - i = 1$, then $a = e$ is its own inverse. If not, $a^{-1} = a^{j-i-1}$, which is a power in $S$.`, [R`The first line gives every power of $a$, also the one with exponent $-1$. So $a^{-1} \in S$.`, 'Only powers with positive exponents are known there', R`The exponent $-1$ is not among $1, 2, 3, \dots$ It has to be replaced by a positive one first.`]]],
    extra: ['The set might not contain the identity'], steps: ['In a finite set the powers must repeat, and a repetition contains the inverse.'] },
  { v: { GMQ: 'G', ZCK: 'Z', uvwxyz: 'xyz' }, claim: R`Let $Z$ be the set of all elements of a group $G$ that commute with every element of $G$. Then $Z$ is closed under products and inverses.`, rows: [
    [R`Let $y, z \in Z$ and let $x$ be any element of $G$.`, [R`Let $y, z \in Z$ and let $x$ be any element of $Z$.`, 'The test element has to come from the whole group', R`To belong to $Z$, a product must commute with every element of $G$. Members of $Z$ commute with each other anyway.`, 1]],
    [R`Then $(yz)x = y(xz) = (xy)z = x(yz)$, so $yz \in Z$.`, [R`Then $(yz)x = y(xz) = (xy)z = x(yz)$, so $x \in Z$.`, 'The conclusion is drawn about the wrong element', R`$x$ was any element of $G$. What commutes with every such $x$ is $yz$.`]],
    [R`Multiply $zx = xz$ by $z^{-1}$ on the left and on the right: $xz^{-1} = z^{-1}x$. So $z^{-1} \in Z$.`, [R`As $z$ is in $Z$ and $z^{-1}$ is in the group, $z^{-1}$ is in $Z$ as well.`, 'Nothing was shown about the inverse', R`An inverse always lies in the group. That it commutes with $x$ has to be calculated.`]]],
    extra: ['The set might be empty'], steps: ['Move $x$ through the product one factor at a time.'] },
  { v: { e: 'ab', n: 'n' }, claim: R`If $(ab)^n = e$ in a group, with $n \ge 1$, then $(ba)^n = e$.`, rows: [
    [R`Shift the brackets: $(ba)^{n+1} = b(ab)^na$.`, [R`Shift the brackets: $(ba)^n = b(ab)^na$.`, 'One pair too many stands on the right', R`Count the letters: the right side has $n + 1$ letters $b$. So the left side is $(ba)^{n+1}$.`], [R`Both have the same letters, so $(ba)^{n+1} = (ab)^{n+1} = b(ab)^na$.`, 'The same letters in another order are another product', R`Only the brackets may be moved. $ba$ and $ab$ can be different.`]],
    [R`As $(ab)^n = e$, the right side is $ba$. So $(ba)^{n+1} = ba$.`, [R`As $(ab)^n = e$, the right side is $ab$. So $(ba)^{n+1} = ab$.`, 'The letters that are left stand in another order', R`$b$ stands on the left of the power and $a$ on the right: $bea = ba$.`]],
    R`Multiply by $(ba)^{-1}$: $(ba)^n = e$.`],
    extra: ['The number $n$ might be the smallest one'], steps: [R`$baba = b(ab)a$: the pairs can be read one letter later.`] },
];

// ---------- 22
export const B22 = [
  { v: { S: 'XS', f: 'fgh' }, claim: R`Let $f, g: X \to \mathbb{R}$ be continuous. Then the set $S$ of all $x \in X$ with $f(x) < g(x)$ is open.`, rows: [
    R`The map $h = g - f$ is continuous.`,
    [R`$S$ is the set of all $x$ with $h(x) > 0$, that is, $S = h^{-1}((0, \infty))$.`, [R`$S$ is the set of all $x$ with $h(x) > 0$, that is, $S = h^{-1}([0, \infty))$.`, 'Points with equal values were let in', R`Where $f(x) = g(x)$, $h(x) = 0$. These points are not in $S$.`], [R`$S$ is the set of all $x$ with $f(x) < g(x)$, that is, $S = f^{-1}((-\infty, g(x)))$.`, 'The bound changes from point to point', R`A preimage is taken of one fixed set. That is why the difference $h$ is formed.`]],
    [R`The interval $(0, \infty)$ is open, so its preimage $S$ is open.`, [R`The interval $(0, \infty)$ is open, so its image $S$ is open.`, 'Images of open sets need not be open', R`$S$ is a preimage, and only for preimages does continuity promise anything.`]]],
    extra: ['The difference of two maps might not be continuous'], steps: ['Turn a comparison of two maps into one map and one fixed open set.'] },
  { v: { FKC: 'F', stuvxyz: 'x', n: 'n' }, claim: R`Let $F \subseteq \mathbb{R}$ be closed, $x_n \in F$ for every $n$, and $x_n \to x$. Then $x \in F$.`, rows: [
    R`Suppose that $x \notin F$.`,
    [R`As $F$ is closed, the rest is open. So some $r > 0$ keeps $(x - r, x + r)$ free of points of $F$.`, [R`As $F$ is closed, some $r > 0$ has $(x - r, x + r) \subseteq F$.`, 'The room is promised on the other side', R`Points outside a closed set have room outside. An interval inside $F$ would give $x \in F$ for free.`]],
    [R`From some $N$ on, $x_n$ lies in $(x - r, x + r)$.`, [R`For every $n$, $x_n$ lies in $(x - r, x + r)$.`, 'The first terms can be far away', R`A limit speaks about the terms from some $N$ on.`], [R`From some $N$ on, $x_n = x$.`, 'Coming close is not the same as arriving', R`$\frac{1}{n}$ tends to $0$ and is never $0$. All you know is that $x_n$ lies in $(x - r, x + r)$.`]],
    R`But these $x_n$ are points of $F$. This is a contradiction.`],
    extra: ['The set might have no limit points at all'], steps: ['A limit of points of $F$ can’t have room outside $F$.'] },
  { v: { f: 'f', VWU: 'V', abcst: 'c', qp: 'q' }, claim: R`If $f: \mathbb{R} \to \mathbb{R}$ is continuous and $f(q) = 0$ for every rational $q$, then $f(c) = 0$ for every real $c$.`, rows: [
    R`Suppose that $f(c) \ne 0$ for some $c$.`,
    [R`Let $V$ be an open interval round $f(c)$ that does not contain $0$.`, [R`Let $V$ be the open interval from $f(c) - 1$ to $f(c) + 1$.`, 'This interval may contain zero', R`For $f(c) = \frac12$ it does, and then a value $0$ is no contradiction.`, 4]],
    [R`As $f$ is continuous, $f^{-1}(V)$ is open, and it contains $c$.`, [R`As $f$ is continuous, $f^{-1}(V)$ is an interval, and it contains $c$.`, 'A preimage can consist of several pieces', R`For $x^2$ the preimage of $(1, 4)$ has two pieces. Open is all that is promised, and all that is needed.`]],
    [R`So $f^{-1}(V)$ contains an interval round $c$, and in it some rational number $q$.`, [R`So $f^{-1}(V)$ contains an interval round $c$, and with it every rational number $q$.`, 'Only some rational numbers lie near the point', R`One is enough for the contradiction. That all are there does not follow.`]],
    R`So $f(q) \in V$. But $f(q) = 0$ is not in $V$, a contradiction.`],
    extra: ['The number $c$ might be rational'], steps: ['An open set that isn’t empty can’t avoid the rational numbers.'] },
  { v: { xyzst: 'xyz' }, claim: R`In a metric space, any two points $x \ne y$ have open balls round them that share no point.`, rows: [
    R`Let $r = d(x, y)$. As $x \ne y$, $r > 0$.`,
    [R`Take the balls of radius $\frac{r}{2}$ round $x$ and round $y$.`, [R`Take the balls of radius $r$ round $x$ and round $y$.`, 'These balls are too large and can overlap', R`On the line, for $x = 0$ and $y = 1$, both contain $\frac12$. The sum of two radii is $2r$.`, 2]],
    [R`If $z$ were in both, then $r \le d(x, z) + d(z, y) < \frac{r}{2} + \frac{r}{2}$.`, [R`If $z$ were in both, then $r \ge d(x, z) + d(z, y)$, and the sum is below $r$.`, 'The triangle inequality was turned round', R`A detour through $z$ is never shorter: $r \le d(x, z) + d(z, y)$.`], [R`If $z$ were in both, then $z$ would be the midpoint, with $d(x, z) = d(z, y) = \frac{r}{2}$.`, 'The distances are less than this and may differ', R`In the open ball the distance is less than $\frac{r}{2}$. So the sum is less than $r$.`]],
    R`That is impossible, so the two balls share no point.`],
    extra: ['There might be no point between the two'], steps: ['Half of the distance for each, and the triangle inequality does the rest.'] },
];

// ---------- 23
export const B23 = (r) => { const n = int(r, 4, 14), k = int(r, 2, 40); return [
  { v: {}, claim: `On a ball of radius $${k}$, any two different great circles meet in exactly two points.`, rows: [
    [`A great circle is cut out of the ball by a plane through the centre.`, [`Every circle on the ball is cut out by a plane through the centre.`, 'Only the largest circles have such a plane', `Circles of latitude lie in planes beside the centre, and two of them need not meet.`]],
    ['Two different planes through the centre share a line through the centre.', ['Two different planes through the centre share only the centre.', 'Two planes in space never share just one point', 'If they meet at all, they share a line.']],
    ['This line meets the surface in two opposite points.', ['This line meets the surface in one point.', 'A line through the centre comes out on both sides', `It leaves the ball at distance $${k}$ in both directions.`]],
    'These two points are on both circles, and no other point is.'],
    extra: ['Two great circles can have different lengths'], steps: ['So on a ball there are no parallel straight lines.'] },
  { v: {}, claim: `On a ball of radius $1$, a convex polygon with $${n}$ corners and great circles as sides has the area $s - ${n - 2}\\pi$, where $s$ is the sum of its angles.`, rows: [
    [`From one corner draw great circles to the others. This cuts it into $${n - 2}$ triangles.`, [`From one corner draw great circles to the others. This cuts it into $${n}$ triangles.`, 'The number of triangles is wrong', `Two of the $${n}$ sides end in the corner itself. Each of the other $${n - 2}$ sides gives a triangle.`]],
    [`Each triangle has its angle sum minus $\\pi$ as its area.`, [`Each triangle has its angle sum minus $2\\pi$ as its area.`, 'A flat triangle has a smaller angle sum', `Its angles add up to $\\pi$, and the area is what goes beyond that.`]],
    `All the angles of the triangles together make up the angles of the polygon, $s$.`,
    [`Add up the areas: $s - ${n - 2}\\pi$.`, [`Add up the areas: $s - \\pi$.`, 'The number was subtracted only once', `Every one of the $${n - 2}$ triangles subtracts its own $\\pi$.`]]],
    extra: ['The triangles might overlap'], steps: ['What holds for triangles goes over to polygons by cutting.'] },
  { v: {}, claim: `In the plane with polar coordinates $r$ and $\\theta$, the circle $r = ${k}$ has length $${2 * k}\\pi$.`, rows: [
    ['A small step has length $ds$ with $ds^2 = dr^2 + r^2d\\theta^2$.', ['A small step has length $ds$ with $ds^2 = dr^2 + d\\theta^2$.', 'A turn by an angle is longer further out', 'At distance $r$ a small angle $d\\theta$ moves you by $r\\,d\\theta$.']],
    [`On the circle $r = ${k}$ stays the same. So $dr = 0$ and $ds = ${k}d\\theta$.`, [`On the circle $r = ${k}$ stays the same. So $dr = 0$ and $ds = ${k * k}d\\theta$.`, 'The square root was not taken', `$ds^2 = ${k * k}d\\theta^2$ gives $ds = ${k}d\\theta$.`]],
    [`The angle runs from $0$ to $2\\pi$, so the length is $${k} \\cdot 2\\pi = ${2 * k}\\pi$.`, [`The angle runs from $0$ to $\\pi$ and back, so the length is $${k} \\cdot 2\\pi = ${2 * k}\\pi$.`, 'On the way round the angle does not go back', `It grows all the time, from $0$ to $2\\pi$. Going to $\\pi$ and back traces a half circle twice.`]]],
    extra: ['The length might depend on the walking speed'], steps: ['The formula for a small step holds all the geometry of the plane.'] },
  { v: {}, claim: `No map from a piece of a ball of radius $${k}$ to flat paper keeps all angles and all areas.`, rows: [
    'Suppose that there is one.',
    ['As angles are kept, tiny figures keep their shape, and near each point all lengths are multiplied by one number.', ['As angles are kept, tiny figures keep their shape, and so all lengths are kept.', 'A figure can keep its shape and change its size', 'Many sea charts keep all angles and enlarge the north. The areas are needed to rule that out.']],
    'As areas are kept, this number is $1$ everywhere. So lengths within the surface are kept.',
    ['Curvature can be found from lengths within the surface. So it is kept as well.', ['Lengths within a surface fix its shape in space. So the piece of the ball is flat as well.', 'Bending changes the shape but no length', 'A sheet of paper can be rolled up. What the lengths do fix is the curvature seen from inside.']],
    [`But the ball has curvature $\\frac{1}{${k * k}}$ and the paper $0$. This is a contradiction.`, [`But the ball has curvature $${k * k}$ and the paper $0$. This is a contradiction.`, 'A large ball is less curved, not more', `The curvature of a ball is $1$ divided by the square of its radius.`]]],
    extra: ['A small piece of a ball has no curvature'], steps: ['A map maker can have right angles or right areas, but not both.'] },
  { v: { pqx: 'p' }, claim: `If a surface shaped like a torus has curvature above $\\frac{1}{${k}}$ at some point $p$, then it has negative curvature somewhere.`, rows: [
    'By the theorem of Gauss and Bonnet, the curvature added up over a closed surface is $2\\pi(V - E + F)$.',
    ['A torus can be made from one square: $V = 1$, $E = 2$, $F = 1$. So the total is $0$.', ['A torus can be made from one square: $V = 4$, $E = 4$, $F = 1$. So the total is $2\\pi$.', 'After gluing, corners and edges fall together', 'All four corners become one point, and the four edges become two.']],
    ['As the curvature changes continuously, it is positive in a whole piece round $p$. This piece adds something positive.', ['As the curvature is positive at $p$, the total is positive.', 'One point says nothing about the total', 'Other places can make up for it. In fact the total is $0$.']],
    ['So the rest adds something negative, and somewhere the curvature is negative.', ['So the rest adds something negative, and the curvature is negative at every other point.', 'A negative sum can have positive parts', 'It is certain only that some point has negative curvature.']]],
    extra: ['The theorem holds only for balls'], steps: ['On a ring the outer half is curved like a ball and the inner half like a saddle. The two cancel.'] },
]; };

// ---------- 24
export const B24 = [
  { v: { fghpq: 'fp', dkn: 'd', abcmrst: 'cm' }, claim: R`Let $f(x, y)$ be a polynomial of degree $d$. If the line $y = mx + c$ has more than $d$ points in common with the curve $f = 0$, then the whole line lies on the curve.`, rows: [
    [R`Put the line in: $p(x) = f(x, mx + c)$ is a polynomial in $x$ of degree at most $d$.`, [R`Put the line in: $p(x) = f(x, mx + c)$ is a polynomial in $x$ of degree exactly $d$.`, 'The highest terms can cancel', R`For $f = x^2 - y^2 + x$ and the line $y = x$, only $x$ is left.`]],
    R`Different points of the line have different $x$. So every common point gives another zero of $p$.`,
    [R`So $p$ has more than $d$ zeros, which is possible only for $p = 0$.`, [R`So $p$ has more than $d$ zeros, which is possible only if some of them are double zeros.`, 'Double zeros make fewer different zeros', R`The zeros are all different here. A polynomial that isn’t $0$ has at most as many as its degree.`]],
    [R`So $f$ is $0$ at every point of the line.`, [R`So $f$ is $0$ at every point of the plane.`, 'Only points of the line were put in', R`$p = 0$ speaks about the points $(x, mx + c)$.`]]],
    extra: ['The curve might have no real points', 'A polynomial in one letter can have more zeros than its degree says'], steps: ['Putting in the line turns a question about a curve into one about a polynomial in one letter.'] },
  { v: { tsumabckpqrw: 't' }, claim: R`Let $t$ be rational. The line through $(-1, 0)$ with slope $t$ meets the circle $x^2 + y^2 = 1$ in one more point, and that point has rational coordinates.`, rows: [
    R`The line is $y = t(x + 1)$.`,
    [R`Put it into the circle and factor: $(x + 1)(x - 1 + t^2(x + 1)) = 0$.`, [R`Put it into the circle and factor: $(x + 1)(x - 1 + t^2) = 0$.`, 'A factor got lost when the bracket was taken out', R`$t^2(x + 1)^2$ divided by $x + 1$ is $t^2(x + 1)$.`]],
    [R`The second factor is $0$ for $x = \frac{1 - t^2}{1 + t^2}$.`, [R`The second factor is $0$ for $x = \frac{t^2 - 1}{1 + t^2}$.`, 'The equation was solved with the wrong sign', R`$x(1 + t^2) = 1 - t^2$. For $t = 0$ this gives $x = 1$, as it should.`]],
    [R`So $x$ is rational, and so is $y = t(x + 1)$.`, [R`So $x$ is rational, and in this way we get every point of the circle.`, 'Points with irrational coordinates are missing', R`A rational $t$ gives only rational points, and never $(-1, 0)$ itself.`]]],
    extra: ['The line might not meet the circle again', 'A sum of squares of rational numbers need not be a rational number'], steps: ['One rational point is enough to find all the others.'] },
  { v: { JKILMPQAB: 'JK', fghpq: 'fg', abcstu: 'a' }, claim: R`For ideals $J$ and $K$ of polynomials let $J + K$ be the set of all $f + g$ with $f \in J$ and $g \in K$. Then $V(J + K) = V(J) \cap V(K)$.`, rows: [
    [R`With $g = 0$ or $f = 0$ we see that $J \subseteq J + K$ and $K \subseteq J + K$.`, [R`With $g = 0$ or $f = 0$ we see that $J + K = J \cup K$.`, 'Most sums lie in neither of the two', R`For $J = (x)$ and $K = (y)$, $x + y$ is in $J + K$ and not in $J \cup K$.`]],
    [R`Let $a \in V(J + K)$. Then every $f \in J$ and every $g \in K$ is $0$ at $a$, by the first line.`, [R`Let $a \in V(J + K)$. Then $f(a) + g(a) = 0$. A sum is $0$ only if its parts are, so $f(a) = 0$ and $g(a) = 0$.`, 'A sum can be zero without its parts being zero', R`$1 + (-1) = 0$. The reason is that $f$ and $g$ are members of $J + K$ themselves.`]],
    [R`Conversely, let $a \in V(J) \cap V(K)$. Then $f(a) + g(a) = 0 + 0 = 0$ for all $f \in J$ and $g \in K$.`, [R`Conversely, let $a \in V(J)$. Then $f(a) + g(a) = 0 + 0 = 0$ for all $f \in J$ and $g \in K$.`, 'The members of the second ideal need not vanish there', R`$a \in V(J)$ gives only $f(a) = 0$. For $g(a) = 0$ the point has to be in $V(K)$ as well.`]],
    'So both sides have the same points.'],
    extra: ['The two ideals might have no point in common', 'A sum of two members can only be formed inside one of the two ideals'], steps: ['Adding ideals means asking for all the equations at once.'] },
  { v: {}, claim: 'Through five points of the plane, no three of them on a line, there is at most one conic, that is, a curve of degree $2$.', rows: [
    'Suppose that two different conics go through all five.',
    ['By Bézout’s theorem they would have at most four common points if they shared no piece. So they share a piece.', ['By Bézout’s theorem they would have at most four common points if they were different. So they are equal.', 'The theorem allows curves with a common piece', 'Two pairs of lines can share a line and still be different.']],
    ['As the conics are different, the common piece is a line, and each conic is this line and one more.', ['As the conics are different, the common piece is a single point.', 'Only curves count as common pieces', 'A point in common is what the theorem counts. A piece is a curve that belongs to both.']],
    ['The common line holds at most two of the five points. So the other line of the first conic holds at least three.', ['The common line holds at least three of the five points. So the other line of the first conic holds at most two.', 'By assumption no line holds that many', 'No three points are on a line. That is why at least three are left over.']],
    'But no three of the points are on a line. This is a contradiction.'],
    extra: ['Two conics can have five common points without a common piece'], steps: ['The number $5$ is one more than $2 \\cdot 2$.'] },
];
