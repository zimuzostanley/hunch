// More proofs for the hard levels of chapters 29 and 31 to 41, in the same form as in s.js.
import { int } from './lib.js';

const R = String.raw;

// ---------- 29: definitions put to work
export const B29 = [
  { v: { ab: 'ab', ABCKLM: 'AB' }, claim: R`Call a sequence $a_n$ bounded if some number $A$ has $|a_n| \le A$ for every $n$. If $a_n$ and $b_n$ are bounded, then so is $a_nb_n$.`, rows: [
    [R`Choose $A$ with $|a_n| \le A$ for every $n$, and $B$ with $|b_n| \le B$ for every $n$.`, [R`For each $n$ choose $A$ with $|a_n| \le A$ and $B$ with $|b_n| \le B$.`, 'Every sequence has such numbers for each single $n$', R`Then $A$ and $B$ change with $n$. “Bounded” asks for one number that serves all $n$.`, 2], [R`Choose $A$ with $a_n \le A$ for every $n$, and $B$ with $b_n \le B$ for every $n$.`, 'The absolute value was dropped from the definition', R`Very negative numbers would then be allowed, and $(-5)(-5) = 25$ is large. The product estimate needs $|a_n|$ and $|b_n|$.`, 1]],
    R`Then $|a_nb_n| = |a_n||b_n| \le AB$.`,
    [R`The number $AB$ is the same for every $n$. So $a_nb_n$ is bounded.`, [R`The number $AB$ is the same for every $n$. So $a_nb_n$ is bounded, and it has a limit.`, 'A bounded sequence may jump for ever', R`$1, -1, 1, -1, \dots$ is bounded and has no limit.`]]],
    extra: ['The product of two bounds might be negative'], steps: ['The definition says: there is one number for all $n$. Find it and check it.'] },
  { v: { f: 'fgh', stuvwxyz: 'x' }, claim: R`Every $f: \mathbb{R} \to \mathbb{R}$ is $g + h$ with $g(-x) = g(x)$ and $h(-x) = -h(x)$ for every $x$.`, rows: [
    R`Put $g(x) = \frac{f(x) + f(-x)}{2}$ and $h(x) = \frac{f(x) - f(-x)}{2}$.`,
    [R`Then $g(-x) = \frac{f(-x) + f(x)}{2} = g(x)$.`, [R`Then $g(-x) = g(x)$, because $f(-x) = f(x)$.`, 'Nothing like that is known about the given map', R`$f$ is any map. $g(-x) = g(x)$ holds because the two terms of the sum change places.`]],
    [R`And $h(-x) = \frac{f(-x) - f(x)}{2} = -h(x)$.`, [R`And $h(-x) = \frac{f(-x) - f(x)}{2} = h(x)$.`, 'In a difference the order of the terms matters', R`Exchanging the two terms turns the sign round.`]],
    [R`Finally $g(x) + h(x) = \frac{2f(x)}{2} = f(x)$.`, [R`Finally $g(x) + h(x) = \frac{2f(x) + 2f(-x)}{2} = f(x)$.`, 'Two terms that cancel were added instead', R`$f(-x)$ comes once with plus and once with minus. What is left is $2f(x)$.`]]],
    extra: ['The value $f(-x)$ need not be defined'], steps: ['Give the two maps, then check the three demands one by one.'] },
  { v: { ABCKLM: 'AB', stuvwxyz: 'xyz' }, claim: R`Call a set of points in the plane convex if with any two points it contains the whole segment between them. If $A$ and $B$ are convex, then so is $A \cap B$.`, rows: [
    [R`Let $x, y \in A \cap B$, and let $z$ be a point of the segment between them.`, [R`Let $x \in A$ and $y \in B$, and let $z$ be a point of the segment between them.`, 'Both points have to lie in both sets', R`With $x \in A$ and $y \in B$ no set contains both ends, and convexity says nothing.`, 1]],
    [R`As $x$ and $y$ are in $A$ and $A$ is convex, $z \in A$.`, [R`As $x$ and $y$ are in $A$ and $A$ is convex, the segment is all of $A$, and $z \in A$.`, 'A convex set may be larger than one segment', R`A disc is convex. The segment lies in $A$ and need not fill it.`]],
    R`In the same way $z \in B$.`,
    [R`So $z \in A \cap B$, and $A \cap B$ is convex.`, [R`So $z \in A \cap B$, and $A \cap B$ is convex. In the same way $A \cup B$ is convex.`, 'For the union the two points may be in different sets', R`Two separate discs are convex, their union isn’t. Then no set contains both ends of the segment.`]]],
    extra: ['The intersection might be empty, and then the claim is false'], steps: ['Unpack the definition for $A \\cap B$, then use it for $A$ and for $B$.'] },
  { v: { f: 'f', stuvwxyz: 'x', abcdpqr: 'pq' }, claim: R`Call $p$ a period of $f: \mathbb{R} \to \mathbb{R}$ if $f(x + p) = f(x)$ for every $x$. If $p$ and $q$ are periods of $f$, then so is $p - q$.`, rows: [
    [R`We have $f(x + p) = f(x)$ and $f(x + q) = f(x)$ for every $x$.`, [R`We have $f(x + p) = f(x)$ and $f(x + q) = f(x)$ for some $x$.`, 'A period has to work at every place', R`The next line uses the rule at $x - q$. That is allowed only if it holds everywhere.`, 1]],
    [R`Use the second rule at $x - q$: $f(x) = f(x - q)$.`, [R`Use the second rule at $x$: $f(x - q) = f(x) - f(q)$, and $f(q) = 0$.`, 'The map was treated as if it kept differences', R`Nothing is known about $f$ of a difference except the two rules. For $f = 1$ everywhere it is false.`]],
    R`Use the first rule at $x - q$: $f(x - q + p) = f(x - q)$.`,
    [R`Together $f(x + (p - q)) = f(x)$. So $p - q$ is a period.`, [R`Together $f(x + (p - q)) = f(x)$. So $p - q$ is a period, and it is smaller than $p$.`, 'The second period might be negative', R`For $p = 2$ and $q = -3$ it is $5$. The definition allows every real number.`]]],
    extra: ['Two periods of one map are always equal'], steps: ['A rule “for every $x$” may be used at $x - q$ as well. That is all the proof needs.'] },
];

// ---------- 31
export const B31 = [
  { v: { S: 'ABS' }, bad: 1, claim: R`$\mathcal P(A \cup B) \subseteq \mathcal P(A) \cup \mathcal P(B)$`, rows: [
    R`Let $S \in \mathcal P(A \cup B)$. So $S \subseteq A \cup B$.`,
    ['', [R`Every element of $S$ is in $A$ or in $B$. So $S \subseteq A$ or $S \subseteq B$.`, 'Some elements can be in one set and some in the other', R`For $A = \{1\}$ and $B = \{2\}$ take $S = \{1, 2\}$. The choice may change from element to element.`]],
    R`So $S \in \mathcal P(A)$ or $S \in \mathcal P(B)$.`,
    R`So $S \in \mathcal P(A) \cup \mathcal P(B)$.`],
    extra: ['A subset was treated as an element', 'The empty set has to be looked at separately', 'A power set can’t be joined with another one'],
    also: [{ rows: [
      R`Let $S \in \mathcal P(A \cup B)$. So $S \subseteq A \cup B$.`,
      R`So $S = (S \cap A) \cup (S \cap B)$, with $S \cap A \in \mathcal P(A)$ and $S \cap B \in \mathcal P(B)$.`,
      ['', [R`The union of a member of $\mathcal P(A)$ and a member of $\mathcal P(B)$ is in one of the two power sets.`, 'Such a union can stick out of both sets', R`For $A = \{1\}$ and $B = \{2\}$ join $\{1\}$ and $\{2\}$: $\{1, 2\}$ is a part of neither.`]],
      R`So $S \in \mathcal P(A) \cup \mathcal P(B)$.`] }, { rows: [
      R`Suppose that $S \subseteq A \cup B$ is in neither $\mathcal P(A)$ nor $\mathcal P(B)$.`,
      R`So some $x \in S$ is not in $A$, and some $y \in S$ is not in $B$.`,
      R`As $S \subseteq A \cup B$, $x \in B$ and $y \in A$.`,
      ['', [R`So $x$ and $y$ are in both sets. This is a contradiction.`, 'Each of the two elements is outside one of the sets', R`$x \notin A$ and $y \notin B$. For $S = \{1, 2\}$, $A = \{1\}$ and $B = \{2\}$ take $x = 2$ and $y = 1$: nothing is wrong.`]]] }] },
  { v: { S: 'ABCD', uvwxyz: 'xy' }, claim: R`$(A \times B) \cup (C \times D) \subseteq (A \cup C) \times (B \cup D)$`, rows: [
    R`Let $(x, y)$ be in the left side. So it is in $A \times B$ or in $C \times D$.`,
    [R`If $(x, y) \in A \times B$, then $x \in A \cup C$ and $y \in B \cup D$.`, [R`If $(x, y) \in A \times B$, then $x \in A \cap C$ and $y \in B \cap D$.`, 'Nothing puts the entries into the other two sets', R`$x \in A$ gives $x \in A \cup C$, because a union is larger. An intersection is smaller.`]],
    [R`If $(x, y) \in C \times D$, then again $x \in A \cup C$ and $y \in B \cup D$.`, [R`If $(x, y) \in C \times D$, then $(y, x) \in A \times B$, and the first case applies.`, 'The two products have nothing to do with each other', R`Turning the pair round leads into $D \times C$. Here $x \in C$ and $y \in D$ are enough.`]],
    [R`So $(x, y)$ is in the right side.`, [R`So $(x, y)$ is in the right side, and the two sides are equal.`, 'The right side has mixed pairs as well', R`$x \in A$ with $y \in D$ is allowed on the right. Such a pair need not be on the left.`]]],
    extra: ['A pair can be in only one of the two products'], steps: ['Draw two rectangles and the smallest box round them: the box also has the two other corners.'] },
  { v: { S: 'AB', uvwxyz: 'x' }, claim: R`If $x \in A \cup B_n$ for every $n \ge 1$, then $x \in A$, or $x$ is in all the sets $B_n$.`, rows: [
    R`If $x \in A$, there is nothing left to show.`,
    [R`So let $x \notin A$, and let $n \ge 1$ be arbitrary.`, [R`So let $x \notin A$, and choose some $n \ge 1$ with $x \in B_n$.`, 'One index is not enough for “for every”', R`The conclusion speaks of every $n$. The index must not be chosen to suit.`, 3]],
    [R`From $x \in A \cup B_n$ and $x \notin A$ we get $x \in B_n$.`, [R`From $x \in A \cup B_n$ we get $x \in A$ and $x \in B_n$.`, 'Being in a union does not mean being in both', R`It means being in at least one. As $x \notin A$, it is $B_n$.`]],
    [R`As $n$ was arbitrary, $x \in B_n$ for every $n \ge 1$.`, [R`As $n$ was arbitrary, $x \in B_n$ for every $n \ge 1$, and so all $B_n$ are equal.`, 'The sets share this element and maybe no other', R`Only one $x$ was followed. $\{1, 2\}$ and $\{1, 3\}$ share $1$ and are different.`]]],
    extra: ['The case $x \\in A$ is impossible'], steps: ['Whether $x \\in A$ is settled once, before $n$ appears. That is why the cases may be split.'] },
  { v: { S: 'ABC', uvwxyz: 'x' }, claim: R`If $A \cap B = A \cap C$ and $A \cup B = A \cup C$, then $B = C$.`, rows: [
    R`Let $x \in B$.`,
    [R`If $x \in A$, then $x \in A \cap B = A \cap C$, so $x \in C$.`, [R`If $x \in A$, then $x \in A \cup B = A \cup C$, so $x \in C$.`, 'In this case the union gives no information', R`$x \in A \cup C$ is clear when $x \in A$. Here you need the intersection.`]],
    [R`If $x \notin A$, then $x \in A \cup B = A \cup C$, so $x \in C$.`, [R`If $x \notin A$, then $x \notin A \cap B = A \cap C$, so $x \notin C$.`, 'Not being in the intersection does not exclude the set', R`$x \notin A$ alone keeps $x$ out of $A \cap C$. It may still be in $C$, and by the union it is.`]],
    [R`So $B \subseteq C$. With $B$ and $C$ exchanged, $C \subseteq B$ as well.`, [R`If all elements of one set are in another one, the two sets are equal. So $B = C$.`, 'One inclusion does not make two sets equal', R`$\{1\} \subseteq \{1, 2\}$. The second inclusion comes from the assumptions: they stay the same when $B$ and $C$ change places.`]]],
    extra: ['The set $A$ might be empty'], steps: ['Either equation alone is not enough. Each of them settles one case.'] },
  { v: { S: 'ABC', uvwxyz: 'x' }, claim: R`If $A \setminus B = A \setminus C$, then $A \cap B \subseteq C$.`, rows: [
    R`Let $x \in A \cap B$.`,
    [R`As $x \in B$, $x \notin A \setminus B = A \setminus C$.`, [R`As $x \in A$, $x \in A \setminus B = A \setminus C$.`, 'An element of the second set was not removed', R`$A \setminus B$ keeps only what is not in $B$. But $x \in B$.`]],
    [R`So $x \notin A$ or $x \in C$.`, [R`So $x \notin A$ and $x \in C$.`, 'The opposite of “and” was formed wrongly', R`$x \in A \setminus C$ says $x \in A$ and $x \notin C$. The opposite has “or”.`]],
    [R`As $x \in A$, it follows that $x \in C$.`, [R`As $x \in A$, it follows that $x \in C$. So $B \subseteq C$.`, 'Elements outside the first set were not looked at', R`Only an $x \in A \cap B$ was followed. Outside $A$ the sets $B$ and $C$ can be anything.`]]],
    extra: ['The difference of two sets might be negative'], steps: ['What was not removed with $B$ was not removed with $C$: look at it from the side of what is missing.'] },
];

// ---------- 33
const COMPOSITE = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28, 30, 32, 33, 34, 35, 36];
export const B33 = (r) => { const m = COMPOSITE[int(r, 0, COMPOSITE.length - 1)]; return [ // for a prime a broken line of the third proof would hold
  { v: { fgh: 'fg', stuvwxyz: 'xy', nkmj: 'n' }, claim: R`Let $f: \mathbb{R} \to \mathbb{R}$ satisfy $f(x + 1) = f(x)$ for all $x$. For real numbers let $x \sim y$ mean that $y - x$ is an integer. Then $g([x]) = f(x)$ is a map on the classes.`, rows: [
    [R`Let $[x] = [y]$. So $y = x + n$ with an integer $n$.`, [R`Let $[x] = [y]$. So $y = x + 1$ or $y = x$.`, 'Members of one class can be further apart', R`Any integer is allowed as the difference. $0.5$ and $7.5$ are in one class.`]],
    [R`For $n \ge 0$, use the rule $n$ times: $f(x + n) = f(x)$. So $f(y) = f(x)$.`, [R`Then $f(x + n) = f(x) + f(n) = f(x)$. So $f(y) = f(x)$.`, 'The map need not keep sums', R`Only $f(x + 1) = f(x)$ is known. Use this rule step by step.`]],
    R`For $n < 0$, begin with $y$ instead: $x = y + (-n)$, and $f(x) = f(y)$ in the same way.`,
    [R`So $g([x])$ doesn’t depend on the name, and $g$ is a map.`, [R`So $g([x])$ doesn’t depend on the name, and different classes have different values.`, 'Different classes were never compared', R`That would say that $g$ is injective. $f$ may be constant.`]]],
    extra: ['A class might have no name in $[0, 1)$'], steps: ['A map on classes needs one check: all names of a class give the same value.'] },
  { v: { G: 'G', KNHM: 'N', abcuv: 'ab', hkns: 'n' }, claim: R`Let $N$ be a normal subgroup of $G$, and let $a^{-1}b^{-1}ab \in N$ for all $a, b \in G$. Then products of classes in $G/N$ may be exchanged.`, rows: [
    [R`Let $a, b \in G$, and put $n = a^{-1}b^{-1}ab$. So $n \in N$.`, [R`Let $a, b \in G$. As $a^{-1}b^{-1}ab \in N$, it is the identity. So $ab = ba$.`, 'Lying in the subgroup is not the same as being $e$', R`$N$ can have many elements. Only in $G/N$ do all of them become the identity.`]],
    [R`Then $ban = ba \cdot a^{-1}b^{-1}ab = ab$.`, [R`Then $abn = ab \cdot a^{-1}b^{-1}ab = ab$.`, 'Neighbours that do not cancel were cancelled', R`In $ab \cdot a^{-1}b^{-1}$ nothing cancels. In $ba \cdot a^{-1}b^{-1}$ first $a$ goes and then $b$.`]],
    [R`So $ab$ and $ba$ are in the same class: $abN = baN$.`, [R`So $ab$ and $ba$ are in the same class, and $ab = ba$.`, 'Two members of one class need not be equal', R`They differ by the factor $n \in N$. Equal are only their classes.`]],
    R`So $(aN)(bN) = abN = baN = (bN)(aN)$.`],
    extra: ['The product of two classes is not defined here'], steps: ['The quotient forgets the elements of $N$, and with them the difference between $ab$ and $ba$.'] },
  { v: { stuvwxyz: 'xy' }, claim: `Let the integer $a$ have no common divisor with $${m}$ except $1$ and $-1$. Then $g([x]) = [ax]$ is a bijective map from $\\mathbb{Z}_{${m}}$ to itself.`, rows: [
    [`If $[x] = [y]$, then $${m}$ divides $x - y$, and so $ax - ay$. So $g$ is a map.`, [`If $[ax] = [ay]$, then $${m}$ divides $a(x - y)$, and so $x - y$. So $g$ is a map.`, 'This shows the injective property, not a map', `For “is a map” begin with two names of one class, $[x] = [y]$, and show that the results agree.`]],
    [`Let $[ax] = [ay]$. Then $${m}$ divides $a(x - y)$.`, [`Let $[ax] = [ay]$. Then $ax = ay$ and so $x = y$.`, 'Equal classes were read as equal numbers', `$[ax] = [ay]$ says only that $${m}$ divides the difference.`]],
    [`As $a$ and $${m}$ have no common divisor, $${m}$ divides $x - y$. So $[x] = [y]$, and $g$ is injective.`, [`A number that divides a product divides one of the factors. So $${m}$ divides $x - y$, $[x] = [y]$, and $g$ is injective.`, 'The number may share a divisor with each factor', `$6$ divides $3 \\cdot 2$ but neither factor. What counts is that there is no common divisor.`]],
    [`An injective map from a finite set to itself is surjective, too. So $g$ is bijective.`, [`An injective map from a set to itself is surjective, too. So $g$ is bijective.`, 'For infinite sets this is false', `$x \\mapsto 2x$ on $\\mathbb{Z}$ is injective and misses the odd numbers. It has to be said that $\\mathbb{Z}_{${m}}$ is finite.`]]],
    extra: ['The number $a$ might be a prime'], steps: ['First: is it a map? Then: is it injective? Counting does the rest.'] },
  { v: { ABKLM: 'A', PQST: 'S', stuvwxyz: 'xy' }, claim: R`Let $A$ be cut into pieces that don’t overlap, and let $x \sim y$ mean that $x$ and $y$ are in one piece. Then the classes are exactly the pieces.`, rows: [
    [R`Let $x \in A$, and let $S$ be the piece that contains $x$. There is one, and only one.`, [R`Let $x \in A$, and let $S$ be the piece that contains $x$. There is one, because pieces don’t overlap.`, 'That pieces do not overlap gives no piece', R`It gives that there is at most one. That there is one comes from the fact that the pieces make up all of $A$.`]],
    [R`If $y \in S$, then $x$ and $y$ are in one piece, so $y \in [x]$.`, [R`If $y \in S$, then $x$ and $y$ are in one piece, so $y = x$.`, 'A piece may have more than one element', R`Being in one piece is what $x \sim y$ says. That gives $y \in [x]$.`]],
    [R`If $y \in [x]$, then $y$ is in a piece together with $x$. This piece is $S$, so $y \in S$.`, [R`If $y \in A$, then $y$ is in exactly one piece, and so $y \in S$.`, 'This piece may be a different one', R`$A$ has elements in the other pieces, too. Only for $y \in [x]$ is it known that $x$ is in the same piece as $y$.`]],
    R`So $[x] = S$. And every piece is the class of each of its elements, as no piece is empty.`],
    extra: ['The relation might not be symmetric'], steps: ['Pieces and equivalence relations are two ways to say one thing.'] },
]; };
export const H33 = [
  { v: { NHKS: 'N', abcg: 'a', mnk: 'm' }, claim: R`Let $N$ be a normal subgroup of $G$. If $G/N$ has $m$ elements, then $a^m \in N$ for every $a \in G$.`, rows: [
    R`Let $a \in G$. As $N$ is normal, the classes form the group $G/N$.`,
    [R`In a group with $m$ elements the power number $m$ of each element is the neutral one. So in $G/N$, $(aN)^m = N$.`, [R`In a group with $m$ elements each element has the order $m$. So in $G/N$, $(aN)^m = N$.`, 'The order divides this number and may be smaller', R`The neutral element has order $1$. That the power number $m$ is neutral is true, but this is no reason for it.`]],
    [R`By the rule for products of classes, $(aN)^m = a^mN$.`, [R`By the rule for products of classes, $(aN)^m = a^m$.`, 'A class was taken for one of its elements', R`A product of classes is a class, a set of elements. $a^m$ is only one of its names.`]],
    [R`So $a^mN$ is the neutral class $N$, and this says that $a^m \in N$.`, [R`So $a^mN$ is the neutral class $N$, and this says that $a^m = e$.`, 'The neutral class has other elements, too', R`$a^mN = N$ holds for every $a^m$ in $N$, not just for $e$.`]]],
    needs: [[], [0], [0], [1, 2]], extra: ['The group $G$ might be infinite'], steps: ['Work in $G/N$, where counting helps, and translate the result back to $G$.'] },
  { v: { HKLN: 'H', abc: 'a', gst: 'g', hkmn: 'hk' }, claim: R`Let $H$ be a subgroup of $G$ with exactly two classes $gH$. Then $aha^{-1} \in H$ for all $a \in G$ and $h \in H$.`, rows: [
    [R`If $a$ is in $H$, then $aha^{-1}$ is in $H$ at once, as a product of three elements of $H$. So let $a \notin H$.`, [R`If $a$ is in $H$, then $aha^{-1} = h$, and this is in $H$. So let $a \notin H$.`, 'Elements of a subgroup need not commute', R`$aha^{-1} = h$ says $ah = ha$. What is certain is only that a product of elements of $H$ is in $H$.`]],
    [R`As $a \notin H$, the two classes are $H$ and $aH$. Each element of $G$ lies in exactly one of them.`, [R`As $a \notin H$, the two classes are $H$ and $aH$. Both are subgroups, and each element of $G$ lies in one of them.`, 'The second class is not a subgroup', R`$e \in H$, and the classes don’t overlap. So $e$ is not in $aH$.`]],
    [R`For this $a \notin H$ suppose that $aha^{-1}$ is in $aH$. Then $aha^{-1} = ak$ with some $k \in H$, and so $ha^{-1} = k$.`, [R`For this $a \notin H$ suppose that $aha^{-1}$ is in $aH$. Then $aha^{-1} = ak$ with some $k \in H$, and so $h = k$.`, 'An inverse on the right side was dropped', R`Cancel $a$ on the left: $ha^{-1} = k$. The factor $a^{-1}$ is still there.`]],
    [R`From $ha^{-1} = k$ we get $a^{-1} = h^{-1}k$, an element of $H$. So $a$ is in $H$, too, which is false. So $aha^{-1}$ is not in $aH$.`, [R`From $ha^{-1} = k$ we get $a^{-1} = kh^{-1}$, an element of $H$. So $a$ is in $H$, too, which is false. So $aha^{-1}$ is not in $aH$.`, 'The inverse was multiplied on the wrong side', R`$h$ stands on the left of $a^{-1}$, so $h^{-1}$ must come from the left on both sides: $a^{-1} = h^{-1}k$.`]],
    R`As $aha^{-1}$ is not in $aH$, it lies in the other one of the two classes, in $H$.`],
    needs: [[], [0], [0], [2], [1, 3]], extra: ['The two classes might have different sizes'], steps: ['With only two classes, “not in this one” means “in that one”.'] },
  { v: { stuvwxyz: 'xy', nmjk: 'nk' }, claim: R`For real numbers let $x \sim y$ mean that $x - y$ is an integer, and let $[x] + [y] = [x + y]$. Then $[x]$ added to itself some $n \ge 1$ times gives $[0]$ exactly when $x$ is rational. (Here $n = 1$ means $[x]$ alone.)`, rows: [
    [R`By the rule for sums, $n$ times the class $[x]$ gives $[nx]$.`, [R`By the rule for sums, $n$ times the class $[x]$ gives $[x + n]$.`, 'Adding it several times is not adding that number', R`$[x + n]$ is just $[x]$ again, as $n$ is an integer. Twice $[x]$ is $[x + x] = [2x]$.`]],
    [R`The class $[nx]$ is $[0]$ exactly when $nx$ is an integer.`, [R`The class $[nx]$ is $[0]$ exactly when $nx$ is $0$.`, 'The class of zero has many other names', R`Every integer is a name of it: $[0] = [1] = [-7]$.`]],
    R`If $nx = k$ with integers $k$ and $n \ge 1$, then $x = \frac{k}{n}$ is rational.`,
    [R`If $x$ is rational, it is an integer divided by some $n \ge 1$, and for this $n$, $nx$ is an integer.`, [R`If $x$ is rational, then $nx$ is an integer for all integers $n \ge 1$.`, 'Only some of these integers do that', R`For $x = \frac12$ and $n = 1$ it is false. Take the $n$ below the line of $x$, or a multiple of it.`]],
    [R`So $n$ times the class $[x]$ gives $[0]$ for some $n \ge 1$ exactly when $x$ is rational.`, [R`So for some $n \ge 1$, $n$ times the class $[x]$ gives $[0]$ for all rational $x$ at once, and for no other $x$.`, 'The integer found depends on the number', R`For $x = \frac{1}{n + 1}$ this $n$ is not enough. First comes $x$, then $n$.`]]],
    needs: [[], [], [], [], [0, 1, 2, 3]], extra: ['The sum of two classes might depend on their names'], steps: ['Translate from classes to numbers first. What is left is a statement about fractions.'] },
  { v: { G: 'G', KQM: 'K', NHS: 'N', ghstu: 'g', kcd: 'k' }, claim: R`Let $N \subseteq K$ be subgroups of $G$, both normal in $G$. Then the classes $kN$ with $k \in K$ form a normal subgroup of $G/N$.`, rows: [
    R`The classes $kN$ with $k \in K$ are a subgroup of $G/N$, because $K$ has $e$, products and inverses.`,
    R`Let $kN$ with $k \in K$ and any class $gN$ of $G/N$ be given.`,
    [R`By the rule for classes, $(gN)(kN)(gN)^{-1} = (gkg^{-1})N$.`, [R`By the rule for classes, $(gN)(kN)(gN)^{-1} = (gg^{-1}k)N = kN$.`, 'Classes may not be exchanged in a product either', R`$G/N$ need not be commutative. The factors stay in their order.`]],
    [R`As $K$ is normal in $G$ and $k \in K$, also $gkg^{-1} \in K$.`, [R`As $N$ is normal in $G$, also $gkg^{-1} \in N$.`, 'The wrong one of the two subgroups was used', R`$k$ is in $K$ and need not be in $N$. If it were, all these classes would be $N$ itself.`]],
    [R`So $(gkg^{-1})N$ is one of the classes of the subgroup, and the subgroup is normal.`, [R`So $(gkg^{-1})N = kN$, and the subgroup is normal.`, 'Normal means staying inside, not staying the same', R`$gkg^{-1}$ may be another element of $K$. It is enough that its class is one of these.`]]],
    needs: [[], [], [1], [1], [0, 2, 3]], extra: ['The two subgroups might be equal'], steps: ['Work with names, and translate “normal” from $G$ to $G/N$.', 'The rule for classes and the fact about $K$ don’t need each other.'] },
  { v: { G: 'G', ZKNH: 'Z', abcd: 'ab', ghst: 'g', uvwxyz: 'yz', ijmn: 'ij' }, claim: R`Let $Z$ be the set of all elements that commute with every element of $G$. If all classes in $G/Z$ are powers of one class $gZ$, then $G$ is commutative.`, rows: [
    [R`Let $a, b \in G$. As $aZ$ and $bZ$ are powers of $gZ$, $a = g^iy$ and $b = g^jz$ with $y, z \in Z$. These two commute with everything.`, [R`Let $a, b \in G$. As $aZ$ and $bZ$ are powers of $gZ$, $a = g^i$ and $b = g^j$.`, 'An element is known only up to a factor in $Z$', R`$aZ = g^iZ$ says that $a$ is $g^i$ times some element of $Z$.`]],
    [R`As $y$ commutes with everything, the first product is $ab = g^iyg^jz = g^{i+j}yz$.`, [R`As $G$ is commutative, the first product is $ab = g^iyg^jz = g^{i+j}yz$.`, 'The claim is used inside its own proof', R`What you may use is $y \in Z$: this element can be moved past $g^j$.`]],
    [R`As $z$ and $y$ commute with everything, the other product is $ba = g^jzg^iy = g^{i+j}yz$.`, [R`As $a$ and $b$ commute with everything, the other product is $ba = g^jzg^iy = g^{i+j}yz$.`, 'Only the elements of $Z$ are known to do that', R`That $a$ commutes with everything is what has to come out. $y$ and $z$ do so by the choice of $Z$.`]],
    [R`So the two products are always equal: $ab = ba$ for all $a, b \in G$.`, [R`So the two products are always equal, and all elements of $G$ are powers of $g$.`, 'Known is only that this holds for the classes', R`If $G$ is commutative, then $Z = G$ and $g$ may be $e$. Then the powers of $g$ are only $e$.`]]],
    needs: [[], [0], [0], [1, 2]], extra: ['The exponents $i$ and $j$ might be equal'], steps: ['Name $a$ and $b$ by means of $g$. What is left over commutes with everything.', 'The two products may be worked out in either order.'] },
  { v: { abcd: 'ab', mnjk: 'mn' }, claim: R`Let $m$ and $n$ have no common divisor except $1$ and $-1$. Then $[a]_{mn} \mapsto ([a]_m, [a]_n)$ is a bijective map from $\mathbb{Z}_{mn}$ to $\mathbb{Z}_m \times \mathbb{Z}_n$.`, rows: [
    [R`If $mn$ divides $a - b$, then so do $m$ and $n$. So the result doesn’t depend on the name $a$, and we have a map.`, [R`If $[a]_{mn} = [b]_{mn}$, then $a = b$. So the result doesn’t depend on the name $a$, and we have a map.`, 'One class has many different names', R`$[a]_{mn} = [b]_{mn}$ says that $mn$ divides $a - b$. For $a = b$ there is nothing to check.`]],
    R`To see that this map is injective, let $[a]_m = [b]_m$ and $[a]_n = [b]_n$. So $m$ and $n$ both divide $a - b$.`,
    [R`As $m$ and $n$ have no common divisor, their product divides $a - b$, too. So $[a]_{mn} = [b]_{mn}$.`, [R`As $m$ and $n$ are different, their product divides $a - b$, too. So $[a]_{mn} = [b]_{mn}$.`, 'Being different numbers is not enough for this', R`$4$ and $6$ both divide $12$, but $24$ doesn’t. They must have no common divisor.`]],
    [R`From $[a]_{mn} = [b]_{mn}$ we see that the map is injective. Both sides have $mn$ elements, so it is bijective.`, [R`From $[a]_{mn} = [b]_{mn}$ we see that the map is injective. Every injective map is surjective, so it is bijective.`, 'The two sides have to be finite and equally large', R`An injective map can miss elements. Here counting excludes that: both sides have $mn$ elements.`]]],
    needs: [[], [0], [1], [2]], extra: ['The numbers $m$ and $n$ might not be primes'], steps: ['Is it a map? Is it injective? Then count.'] },
  { v: { f: 'f', abcd: 'ab', stuv: 'st' }, claim: R`Let $f$ keep products, $f(ab) = f(a)f(b)$, and let $x \sim y$ mean $f(x) = f(y)$. Then $a \sim s$ and $b \sim t$ give $ab \sim st$.`, rows: [
    [R`Take elements $a \sim s$ and $b \sim t$. So $f(a) = f(s)$ and $f(b) = f(t)$.`, [R`Take elements $a \sim s$ and $b \sim t$. So $a = s$ and $b = t$.`, 'Related elements need not be equal', R`$a \sim s$ says only that $f$ gives them the same value.`]],
    R`For these elements $a$ and $b$, $f(ab) = f(a)f(b)$.`,
    R`For these elements $s$ and $t$, $f(st) = f(s)f(t)$.`,
    [R`As $f(a) = f(s)$ and $f(b) = f(t)$, the products of these values are equal, too: $f(a)f(b) = f(s)f(t)$.`, [R`As $f(a) = f(t)$ and $f(b) = f(s)$, the products of these values are equal, too: $f(a)f(b) = f(s)f(t)$.`, 'The factors were paired in the wrong way', R`$a$ goes with $s$ and $b$ with $t$. Nothing says that $a$ and $t$ have the same value.`]],
    [R`So the elements $ab$ and $st$ have equal values, $f(ab) = f(st)$, and $ab \sim st$.`, [R`So the elements $ab$ and $st$ have equal values, $f(ab) = f(st)$, and $ab = st$.`, 'Equal values were taken for equal elements', R`$f$ need not be injective. $f(ab) = f(st)$ is just what $ab \sim st$ says.`]]],
    needs: [[], [0], [0], [0], [1, 2, 3]], extra: ['The relation might not be transitive'], steps: ['Everything takes place among the values. There equal means equal.', 'The three facts in the middle don’t need each other.'] },
];

// ---------- 34
export const B34 = [
  { v: { nmkjptvw: 'n' }, claim: 'Nodes are joined by edges, and you can get from each node to each other one in exactly one way without repeating an edge. If there are $n$ nodes and $n \\ge 2$, then some node has just one edge.', rows: [
    'Start at any node and walk along edges, never using an edge twice, for as long as you can.',
    ['No node is visited twice. Otherwise there would be two ways between two nodes.', ['No node is visited twice, because there are only finitely many of them.', 'A finite number of nodes does not prevent a circuit', 'You can go round a circle with three nodes. It is the rule “exactly one way” that excludes circles.']],
    ['As there are only $n$ nodes, the walk stops.', ['As there are only $n$ nodes, the walk stops, and it has visited all of them.', 'The walk need not pass through every node', 'In a star it is over after one or two edges. Known is only that it can’t visit more than $n$ nodes.']],
    ['Where it stops there is no other edge than the one you came by. So this node has just one edge.', ['Where it stops there is no edge at all. So this node has no edge.', 'The edge by which you arrived was forgotten', 'You came to this node along an edge. What is missing is a second one to leave by.']]],
    extra: ['The walk may start at the wrong node'], steps: ['Such a figure is a tree, and a node with just one edge is a leaf.'] },
  { v: { n: 'nk' }, claim: 'A tree with $n \\ge 1$ nodes has $n - 1$ edges.', rows: [
    'A tree with one node has no edge.',
    ['Suppose that trees with $k$ nodes have $k - 1$ edges, and take a tree with $k + 1$ nodes.', ['Suppose that trees with $k$ nodes have $k$ edges, and take a tree with $k + 1$ nodes.', 'This is not the claim for the smaller number', 'For $n = k$ the claim says $k - 1$ edges. With $k = 1$ the other version is false already.']],
    ['It has a node with just one edge. Take away this node and its edge.', ['Take away any one of its nodes, with all its edges.', 'What is left can fall apart into several pieces', 'Without the middle node of a star, no two of the others are joined. Take a node at the end.', 3]],
    'What is left is a tree with $k$ nodes, so it has $k - 1$ edges.',
    ['With the edge that was taken away these are $k$ edges, as claimed for $k + 1$ nodes.', ['With the node that was taken away these are $k + 1$ edges, as claimed for $k + 1$ nodes.', 'Nodes and edges were mixed up in the count', 'One edge was taken away, so there were $k$. And the claim for $k + 1$ nodes says $k$ edges.']]],
    extra: ['A tree with two nodes has no edge'], steps: ['Go from the larger tree to the smaller one. The other way round you would have to show that you reach every tree.'] },
  { v: { uvwstxyz: 'uvw' }, claim: 'Words are built from the empty word by two rules: from $w$ make $(w)$, and from $u$ and $v$ make $uv$. Then no beginning of such a word has more closing than opening brackets.', rows: [
    'The empty word has only itself as a beginning. There both numbers are $0$.',
    ['Let it hold for $w$. A beginning of $(w)$ is empty, or it is $($ with a beginning of $w$ behind it, or it is all of $(w)$. In each case it holds.', ['Let it hold for $w$. A beginning of $(w)$ is a beginning of $w$ in brackets. So it holds.', 'A beginning need not have its closing bracket yet', 'The closing bracket comes only at the very end. A beginning can stop long before that.']],
    ['Let it hold for $u$ and $v$. A beginning of $uv$ is a beginning of $u$, or it is $u$ with a beginning of $v$ behind it. In each case it holds.', ['Let it hold for $u$ and $v$. A beginning of $uv$ is a beginning of $u$ or a beginning of $v$. In each case it holds.', 'Beginnings that reach past the first word are left out', 'Such a beginning has all of $u$ in it and then part of $v$.']],
    ['So it holds for all words that the two rules build.', ['So it holds for all words that the two rules build, and for no others.', 'The converse is a different claim, and it is false', 'The word $(($ has the property too, but the two rules don’t build it.']]],
    extra: ['The empty word has no beginning'], steps: ['One line for the start and one for each rule. That is induction on the way a word is built.'] },
  { v: { f: 'f', n: 'n' }, bad: 1, claim: 'Let $f(1) = 0$, $f(n) = f\\left(\\frac{n}{2}\\right) + 1$ for even $n$, and $f(n) = f(n + 3) + 1$ for odd $n > 1$. This gives exactly one value $f(n)$ for each $n \\ge 1$.', rows: [
    'For $n = 1$ the value is given. Let $n > 1$, and let every smaller number have its value.',
    'If $n$ is even, then $\\frac{n}{2}$ is smaller, so it has a value, and $f(n)$ gets one.',
    ['', ['If $n$ is odd, then $n + 3$ has its value already, and $f(n)$ gets one.', 'This number is larger and has not been treated yet', 'Only smaller numbers have a value so far. From $3$ the rule leads to $6$ and back to $3$, which would give $f(3) = f(3) + 2$.']],
    'So every $n \\ge 1$ has exactly one value.'],
    extra: ['Half of an even number need not be an integer', 'The first case has to be $n = 2$', 'A rule may not have two cases'],
    also: [{ rows: [
      'From each $n > 1$ the rule leads to just one next number, $\\frac{n}{2}$ or $n + 3$.',
      'Go from number to number, and stop when you reach $1$.',
      ['', ['Halving takes away more than adding $3$ gives, so in the long run every way gets down to $1$.', 'A way can come back to a number it has left', 'From $3$ it goes to $6$ and back to $3$, for ever. It never reaches $1$, and $f(3)$ gets no value.']],
      'So $f(n)$ is the number of steps from $n$ to $1$, and this is exactly one value.'] }, { rows: [
      'For odd $n > 1$ the number $n + 3$ is even. So $f(n) = f(n + 3) + 1 = f\\left(\\frac{n + 3}{2}\\right) + 2$.',
      ['', ['The number $\\frac{n + 3}{2}$ is smaller than $n$ for every odd $n > 1$.', 'For one of these numbers the two are equal', 'For $n = 3$ it is $3$ again. The rule would give $f(3) = f(3) + 2$, and no number satisfies this.']],
      'For even $n$ the number $\\frac{n}{2}$ is smaller than $n$.',
      'So every value comes from the value at a smaller number, and $f(1)$ is given. So each $n$ has exactly one value.'] }] },
  { v: { n: 'nk' }, claim: 'Every integer $n \\ge 1$ is a sum of different powers of $2$. (The powers are $1, 2, 4, 8, \\dots$, and a single one counts as a sum.)', rows: [
    ['Suppose that all numbers below $n$ are such sums. Let $2^k$ be the largest power with $2^k \\le n$.', ['Suppose that all numbers below $n$ are such sums. Let $2^k$ be any power with $2^k \\le n$.', 'With a smaller power the rest can be too large', 'For $n = 7$ and $2^k = 1$ the rest is $6$. That $n - 2^k < 2^k$ holds only for the largest power.', 3]],
    'If $n = 2^k$, we are done. If not, $n - 2^k$ is at least $1$ and smaller than $n$.',
    ['So $n - 2^k$ is a sum of different powers of $2$.', ['So $n - 2^k$ is a power of $2$.', 'The assumption promises a sum, not one power', 'For $n = 7$ the rest is $3 = 2 + 1$.']],
    'As $n < 2 \\cdot 2^k$, the rest $n - 2^k$ is smaller than $2^k$. So $2^k$ is not among these powers.',
    ['Add $2^k$: so $n$ is a sum of different powers of $2$.', ['Add $2^k$: so $n$ is a sum of different powers of $2$, and at most $k$ of them.', 'The number of powers was not counted here', '$7 = 4 + 2 + 1$ has $k = 2$ and three powers.']]],
    extra: ['The number $1$ is not a power of $2$'], steps: ['Take away the largest power and leave the rest to the assumption. This is how binary numbers come about.'] },
];
export const H34 = [
  { v: { abde: 'ab', mnk: 'm', cstu: 'c', qvw: 'q', rxyz: 'r' }, claim: R`Let $m$ be the least positive common multiple of the integers $a, b \ge 1$. Then $m$ divides every common multiple $c$ of $a$ and $b$.`, rows: [
    [R`Let $c$ be a common multiple, and divide it by $m$: $c = qm + r$ with $0 \le r < m$.`, [R`Let $c$ be a common multiple. It is a multiple of the least one, so in $c = qm + r$ we have $r = 0$.`, 'That it is a multiple of the least one is the claim', R`Known is only that no positive common multiple is smaller than $m$. The remainder has to be examined.`]],
    [R`Both $a$ and $b$ divide $c$ and $m$. So they divide $r = c - qm$.`, [R`Both $a$ and $b$ divide $c = qm + r$. A divisor of a sum divides each part, so they divide $r$.`, 'A divisor of a sum need not divide its parts', R`$2$ divides $1 + 1$. What helps here is that $a$ and $b$ divide $m$, too.`]],
    [R`So $r$ is a common multiple of $a$ and $b$, and it is smaller than $m$.`, [R`So $r$ is a multiple of $ab$, and it is smaller than $m$.`, 'The product may be larger than needed', R`$12$ is a multiple of $4$ and of $6$, but not of $24$. Say only that $r$ is a multiple of both.`]],
    [R`No positive common multiple is smaller than $m$. So $r = 0$, and $m$ divides $c$.`, [R`No positive common multiple is smaller than $m$. So $r = 0$, and $c = m$.`, 'What was found is only that nothing is left over', R`$r = 0$ gives $c = qm$, with any integer $q$.`]]],
    needs: [[], [0], [1], [2]], extra: ['The number $c$ might be negative'], steps: ['Divide by the least one. What is left over has the same property and is too small.'] },
  { v: { stuxyz: 'x', abce: 'abc', dhk: 'd', qvw: 'q', rmp: 'r' }, claim: R`Let $x$ be rational, and let $x = \frac{a}{b}$ with integers $a$ and $b \ge 1$, where $b$ is the least possible integer of this kind. If also $x = \frac{c}{d}$ with integers $c$ and $d \ge 1$, then $b$ divides $d$.`, rows: [
    R`Divide $d$ by $b$, with the remainder $r$: $d = qb + r$ and $0 \le r < b$.`,
    [R`For this $r$, $rx = dx - q \cdot bx$. This is the integer $c - qa$.`, [R`For this $r$, $rx = dx - bx$. This is the integer $c - a$.`, 'The quotient of the division was left out', R`$r = d - qb$. So $bx$ is taken away $q$ times.`]],
    [R`If $r$ were not $0$, then $x$ would be the integer $c - qa$ divided by $r$. As $r < b$, this is against the choice of $b$.`, [R`If $r$ were not $0$, then $x$ would be the integer $c - qa$ divided by $r$. This is a third form of $x$, and there can’t be so many.`, 'A rational number has as many forms as you like', R`$\frac12 = \frac24 = \frac36$. The contradiction comes from $r < b$, as $b$ was the least possible.`]],
    [R`So $r$ is $0$, and $b$ divides $d$.`, [R`So $r$ is $0$, and $b$ is $d$.`, 'Being a multiple was taken for being equal', R`$\frac12 = \frac24$. Here $b = 2$ and $d = 4$.`]]],
    needs: [[], [0], [1], [2]], extra: ['The number $x$ might itself be an integer'], steps: ['The numbers $n$ for which $nx$ is an integer: divide any of them by the least one.'] },
  { v: { pqrs: 'p', abcd: 'ab', uvwxyz: 'uv' }, claim: R`If a prime $p$ divides $ab$ with integers $a, b \ge 1$, then $p$ divides $a$ or $b$.`, rows: [
    R`Suppose that $p$ doesn’t divide $a$. We show that $p$ divides $b$.`,
    [R`As $p$ is a prime, its only positive divisors are $1$ and $p$. So $1$ is the only positive common divisor of $p$ and $a$.`, [R`If one number doesn’t divide another, $1$ is their only positive common divisor. So this holds for $p$ and $a$.`, 'It was not used that this number is a prime', R`$6$ doesn’t divide $4$, but $2$ divides both. For a prime there are no other divisors to consider.`]],
    [R`With no other common divisor, there are integers $u$ and $v$ with $up + va = 1$.`, [R`With no other common divisor, there are integers $u, v \ge 1$ with $up + va = 1$.`, 'One of the two integers has to be zero or negative', R`$p + a$ is already larger than $1$. The two parts have to take away from each other.`]],
    [R`Multiply $up + va = 1$ by $b$: $b = upb + vab$.`, [R`Multiply $up + va = 1$ by $b$: $b = up + vab$.`, 'Only one of the two terms was multiplied', R`The factor $b$ belongs to both terms.`]],
    [R`In $upb + vab$ the prime $p$ divides both terms: the second one because $p$ divides $ab$. So $p$ divides $b$.`, [R`In $upb + vab$ the prime $p$ divides the first term. So $p$ divides $b$.`, 'One term alone does not decide about a sum', R`$2$ divides the first term of $2 + 1$. That $p$ divides $ab$ has to be used for the second one.`]]],
    needs: [[], [0], [1], [2], [3]], extra: ['Both factors might be divisible by the prime'], steps: ['From the least combination of $p$ and $a$ comes the most important property of primes.'] },
  { v: { HKLS: 'H', hdkc: 'hd', qtu: 'q', rsv: 'r', xyzw: 'x' }, claim: R`Let $H$ be a nonempty set of integers. For all $m, n \in H$, equal or not, let $m + n$ and $m - n$ be in $H$, too. Then $H$ consists of all multiples of one number $d$.`, rows: [
    R`If $0$ is the only number in $H$, take $d = 0$. Otherwise let $h \ne 0$ be in $H$.`,
    [R`From $h$ and $h$ we get $0 = h - h$, then $-h = 0 - h$. So with $h \ne 0$ some positive number is in $H$. Let $d$ be the smallest one.`, [R`Every set of integers has a smallest positive member. So let $d$ be the smallest one in $H$.`, 'A set need not have a positive member at all', R`$\{-1, -2\}$ has none. That $H$ has one follows from the differences.`]],
    R`Sums and differences of $d$ with itself give all multiples of $d$. So all of them are in $H$.`,
    [R`Conversely, divide any $x \in H$ by $d$: $x = qd + r$ with $0 \le r < d$. As $qd \in H$, also $r = x - qd \in H$.`, [R`Conversely, divide any $x \in H$ by $d$: $x = qd + r$ with $0 \le r < d$. As $r$ is smaller than $d$, also $r \in H$.`, 'Being small does not put a number into the set', R`It is in $H$ as a difference: $r = x - qd$ with $x \in H$ and $qd \in H$.`]],
    [R`As $r < d$ is in $H$ and $d$ is the smallest positive member, $r = 0$. So $x$ is a multiple of $d$.`, [R`As $r < d$ is in $H$ and $d$ is the smallest positive member, $r = 0$. So $x = d$.`, 'The quotient has been forgotten in the conclusion', R`$r = 0$ gives $x = qd$, with any integer $q$.`]]],
    needs: [[], [0], [1], [2], [3]], extra: ['The number $d$ might be negative'], steps: ['Take the least positive member and divide by it. Nothing can be left over.'] },
  { v: { abcg: 'a', mnk: 'mn', ij: 'ij', qstu: 'q', rvw: 'r' }, claim: R`Let $a$ be an element of a group, and let $m$ be the least integer $\ge 1$ with $a^m = e$. Then $a$ has exactly $m$ different powers.`, rows: [
    R`We look at the $m$ powers $e, a, a^2, \dots, a^{m-1}$.`,
    [R`The $m$ powers are different: if $a^i = a^j$ with $0 \le i < j < m$, then $a^{j-i} = e$ with $1 \le j - i < m$, against the choice of $m$.`, [R`The $m$ powers are different: if $a^i = a^j$ with $0 \le i < j < m$, then $i = j$, as equal powers have equal exponents.`, 'Powers can be equal with different exponents', R`$a^0 = a^m$. That it does not happen below $m$ comes from the choice of $m$.`]],
    [R`Let $a^n$ be any power. Divide: $n = qm + r$ with $0 \le r < m$.`, [R`Let $a^n$ be any power. Divide: $n = qm + r$ with $0 < r \le m$, and $q \ge 0$.`, 'Negative exponents have a negative quotient', R`$a^{-1}$ is a power, too. The quotient $q$ may be any integer.`]],
    [R`With $n = qm + r$ we get $a^n = (a^m)^qa^r = a^r$. So $a^n$ is one of the $m$ powers.`, [R`With $n = qm + r$ we get $a^n = a^qa^ma^r = a^qa^r$. So $a^n$ is one of the $m$ powers.`, 'A product in the exponent was split like a sum', R`$a^{qm} = (a^m)^q$, and $a^{q+m} = a^qa^m$. These are two different rules.`]],
    [R`So there are at least $m$ powers and no others: exactly $m$.`, [R`So there are at least $m$ powers and no others: the group has exactly $m$ elements.`, 'The group can have elements that are no powers', R`Only the powers of $a$ were counted. The turns of a square are $4$ powers in a group of $8$ motions.`]]],
    needs: [[], [0], [], [0, 2], [1, 3]], extra: ['The number $m$ might not exist for this element'], steps: ['Two claims: none of them are equal, and there are no more. Each uses the choice of $m$.'] },
  { v: { n: 'njkm', stuvw: 's' }, claim: R`Every integer $n \ge 1$ can be written in exactly one way as $2^k m$ with $k \ge 0$ and $m$ odd.`, rows: [
    [R`Let $2^k$ be the largest power of $2$ that divides $n$, and $n = 2^k m$.`, [R`Let $2^k$ be some power of $2$ that divides $n$, and $n = 2^k m$.`, 'The next line needs the largest power', R`For $12 = 2 \cdot 6$ the factor $6$ is even. Only the largest power leaves an odd number.`, 1]],
    R`If $m$ were even, $2^{k+1}$ would divide $n$, against the choice of $k$. So $m$ is odd.`,
    [R`Now let $n = 2^j s$ be another such way, with $s$ odd. As $2^j$ divides $n$, $j \le k$.`, [R`Now let $n = 2^j s$ be another such way, with $s$ odd. As it is another way, $j < k$ and $s < m$.`, 'The two factors can’t both be smaller', R`Then $2^js$ would be smaller than $2^km$. Known is only $j \le k$.`]],
    [R`If $j < k$, then $s = 2^{k-j}m$ would be even, although $s$ is odd. So $j = k$.`, [R`If $j < k$, then $2^js < 2^km$, although both are $n$. So $j = k$.`, 'The other factor may make up for the difference', R`$2 \cdot 6 = 4 \cdot 3$. A smaller power goes with a larger second factor. That one would be even, and this is the point.`]],
    R`From $j = k$ we get $s = m$. With $m$ odd there is one way, and no other.`],
    needs: [[], [0], [0], [2], [1, 3]], extra: ['The number $n$ might itself be odd'], steps: ['One proof that it exists, one that it is the only one.', 'The largest power gives the first half. Odd and even give the second.'] },
];

// ---------- 35
export const B35 = [
  { v: { abcx: 'a', stu: 's' }, claim: R`If $a_1 \le a_2 \le a_3 \le \dots$ and the $a_n$ are bounded above, then the sequence has a limit.`, rows: [
    [R`Let $s$ be the least upper bound of all the $a_n$.`, [R`Let $s$ be the largest of all the $a_n$.`, 'There may be no largest term in the sequence', R`$1 - \frac{1}{n}$ increases and has no largest term. The least upper bound $1$ exists all the same.`]],
    [R`Let $\varepsilon > 0$. As $s - \varepsilon$ is no upper bound, some $N$ has $a_N > s - \varepsilon$.`, [R`Let $\varepsilon > 0$. As $s$ is the least upper bound, some $N$ has $a_N = s$.`, 'The least upper bound may never be reached', R`For $1 - \frac{1}{n}$ it is $1$, and no term is $1$. Coming close is enough.`]],
    [R`For $n \ge N$ we have $s - \varepsilon < a_N \le a_n \le s$, because the sequence increases.`, [R`For every $n$ we have $s - \varepsilon < a_N \le a_n \le s$, because the sequence increases.`, 'The terms before this place may be smaller', R`$a_N \le a_n$ is certain only for $n \ge N$. In $1 - \frac{1}{n}$ the first term is $0$, and that is not close to $1$.`]],
    R`So $|a_n - s| < \varepsilon$ for $n \ge N$, and $s$ is the limit.`],
    extra: ['The number $s$ may depend on $\\varepsilon$', 'An increasing sequence can have two different least upper bounds'], steps: ['One term comes close, and all later ones are caught between it and the bound.'] },
  { v: { f: 'f', stu: 's', STM: 'S' }, claim: R`Let $f$ be continuous on $[a, b]$ with $f(a) < 0 < f(b)$. Then $f(s) = 0$ for some $s$ in between.`, rows: [
    [R`Let $S$ be the set of all $x$ in $[a, b]$ with $f(x) < 0$, and $s$ its least upper bound.`, [R`Let $S$ be the set of all $x$ in $[a, b]$ with $f(x) < 0$, and $s$ its largest element.`, 'The set need not have a largest element', R`For $f(x) = x$ on $[-1, 1]$ it is $[-1, 0)$. Take the least upper bound, which exists.`]],
    [R`If $f(s) < 0$, then $s < b$, and $f$ is still negative a little to the right of $s$. So $s$ is no upper bound of $S$.`, [R`If $f(s) < 0$, then $f(x) < 0$ for every $x > s$, and so $f(b) < 0$.`, 'Continuity controls only a small neighbourhood', R`Close to $s$ the sign stays. Further away $f$ may do anything. A little to the right is enough for the contradiction.`]],
    [R`If $f(s) > 0$, then $f$ is positive also a little to the left of $s$. So $S$ has a smaller upper bound.`, [R`If $f(s) > 0$, then $s \notin S$. But the least upper bound of a set belongs to it.`, 'A least upper bound can lie outside its set', R`The bound of $[0, 1)$ is $1$. The contradiction is that there would be a smaller bound.`]],
    R`Both are impossible, so $f(s) = 0$.`],
    extra: ['The set $S$ might be empty', 'A continuous function can jump from a negative value to a positive one'], steps: ['The point $s$ is where the negative values end. Continuity leaves only the value $0$.'] },
  { v: { abcx: 'a', uvw: 'u' }, bad: 1, claim: R`If $a_n \to 0$, then the sums $u_n = a_1 + \dots + a_n$ are a Cauchy sequence.`, rows: [
    R`Let $\varepsilon > 0$. Some $N$ has $|a_n| < \varepsilon$ for all $n \ge N$.`,
    R`For $m > n \ge N$ the difference $u_m - u_n$ is $a_{n+1} + \dots + a_m$.`,
    ['', [R`Every term in it is below $\varepsilon$, so $|u_m - u_n| < \varepsilon$.`, 'Many small terms can add up to a large sum', R`With $a_n = \frac{1}{n}$ the terms from $n + 1$ to $2n$ always add up to at least $\frac12$.`]],
    R`So the sums are a Cauchy sequence.`],
    extra: ['The difference of two sums need not be a sum', 'The sums might have infinitely many terms', 'The number $N$ may not depend on $\\varepsilon$'],
    also: [{ rows: [
      R`Neighbouring sums differ by $u_{n+1} - u_n = a_{n+1}$.`,
      R`As $a_n \to 0$, these differences tend to $0$.`,
      R`So for every $\varepsilon > 0$ some $N$ has $|u_{n+1} - u_n| < \varepsilon$ for all $n \ge N$.`,
      ['', [R`This is the definition of a Cauchy sequence. So the $u_n$ are one.`, 'The definition is not only about neighbours', R`It asks for $|u_m - u_n| < \varepsilon$ for all $m, n \ge N$. With $a_n = \frac{1}{n}$ neighbours come close, and the sums still grow beyond every bound.`]]] }, { rows: [
      R`Let $\varepsilon > 0$. For $m > n$ the difference $u_m - u_n$ is $a_{n+1} + \dots + a_m$.`,
      ['', [R`As $a_n \to 0$, some $N$ has $|a_{n+1}| + \dots + |a_m| < \varepsilon$ for all $m > n \ge N$.`, 'Each term gets small, but there can be many of them', R`With $a_n = \frac{1}{n}$ the terms from $n + 1$ to $2n$ always add up to at least $\frac12$.`]],
      R`So $|u_m - u_n| < \varepsilon$ for all $m > n \ge N$.`,
      R`So the sums are a Cauchy sequence.`] }] },
  { v: { f: 'fg', stuvwxyz: 'x', abcd: 'c' }, claim: R`Let $f$ and $g$ be continuous on $\mathbb{R}$ with $f(x) = g(x)$ for every rational $x$. Then $f = g$.`, rows: [
    [R`Let $c$ be real. Choose rational numbers $x_1, x_2, x_3, \dots$ that tend to $c$.`, [R`Let $c$ be real. Let $x_1, x_2, x_3, \dots$ be a list of all rational numbers. It tends to $c$.`, 'A list of all rational numbers has no limit', R`It comes back to far places again and again. Choose, for each $n$, a rational number closer to $c$ than $\frac{1}{n}$.`]],
    [R`As $f$ and $g$ are continuous at $c$, $f(x_n) \to f(c)$ and $g(x_n) \to g(c)$.`, [R`As $f$ and $g$ are continuous at $c$, $f(x_n) = f(c)$ and $g(x_n) = g(c)$ from some $n$ on.`, 'Continuous means coming close, not arriving', R`For $f(x) = x$ and irrational $c$, $f(x_n)$ is never $f(c)$. Only the limits agree.`]],
    [R`For every $n$, $f(x_n) = g(x_n)$. So it is one sequence with the limits $f(c)$ and $g(c)$.`, [R`For every $n$, $f(x_n) = g(x_n)$. So $f(c) = g(c)$, because $c$ is one of the $x_n$.`, 'The point itself is usually not in the sequence', R`An irrational $c$ is no $x_n$. The two sides are equal because a sequence has only one limit.`]],
    R`A sequence has only one limit. So $f(c) = g(c)$.`],
    extra: ['The difference of two continuous maps can jump', 'There are real numbers that no sequence of rational numbers tends to'], steps: ['Any real number can be reached from the rational ones, and continuous maps go along.'] },
];
export const H35 = [
  { v: { abuvwxyz: 'a', cdrst: 'c' }, claim: R`Let $a_n$ be a Cauchy sequence, and let some $c > 0$ have $|a_n| \ge c$ for every $n$. Then $\frac{1}{a_n}$ is a Cauchy sequence.`, rows: [
    [R`Let $\varepsilon > 0$. Some $N$ has $|a_m - a_n| < \varepsilon c^2$ for all $m, n \ge N$.`, [R`Let $\varepsilon > 0$. Some $N$ has $|a_m - a_n| < \varepsilon$ for all $m, n \ge N$.`, 'This tolerance forgets what is below the line', R`Then the last line only gives the bound $\frac{\varepsilon}{c^2}$. For $c < 1$ this is larger than $\varepsilon$.`, 3]],
    [R`For all $m$ and $n$ the difference of $\frac{1}{a_m}$ and $\frac{1}{a_n}$ has the size $\frac{|a_m - a_n|}{|a_m||a_n|}$.`, [R`For all $m$ and $n$ the difference of $\frac{1}{a_m}$ and $\frac{1}{a_n}$ has the size $\frac{|a_m - a_n|}{|a_m| + |a_n|}$.`, 'The numbers below the line have to be multiplied', R`$\frac12 - \frac13 = \frac16$, and $6 = 2 \cdot 3$, not $2 + 3$.`]],
    [R`As $|a_m| \ge c$ and $|a_n| \ge c$, the size of this difference is at most $\frac{|a_m - a_n|}{c^2}$.`, [R`As $|a_m| \ge c$ and $|a_n| \ge c$, the size of this difference is at most $\frac{|a_m - a_n|}{c}$.`, 'One of the two factors below the line was lost', R`For $c = 0.1$ and two terms close to $0.1$ the size is about $100|a_m - a_n|$, not $10|a_m - a_n|$.`]],
    R`For all $m, n \ge N$, $\frac{|a_m - a_n|}{c^2}$ is less than $\varepsilon$. So $\frac{1}{a_n}$ is a Cauchy sequence.`],
    needs: [[], [], [1], [0, 2]], extra: ['The number $c$ may depend on $n$'], steps: ['The terms stay away from $0$. That is why small differences stay small when you divide.'] },
  { v: { nk: 'n', mj: 'm', abcdrstuvwxyz: 'a' }, claim: R`Let $a_n$ be a Cauchy sequence with infinitely many positive and infinitely many negative terms. Then $a_n \to 0$.`, rows: [
    R`Let $\varepsilon > 0$. Some $N$ has $|a_m - a_n| < \varepsilon$ for all $m, n \ge N$.`,
    [R`With this $N$ let $n \ge N$. If $a_n$ is not negative, choose an $m \ge N$ for which $a_m$ is negative. Otherwise choose one for which $a_m$ is positive.`, [R`With this $N$ let $n \ge N$, and choose $m = n + 1$. Then one of $a_n$ and $a_m$ is positive, and the other one is negative.`, 'The sign need not change at every step', R`The signs could be $+, +, -, +, +, -, \dots$ There is some later term with the other sign. It need not be the next one.`]],
    [R`So $0$ lies between $a_n$ and $a_m$, or is one of them. The distance of $a_n$ from $0$ is at most $|a_m - a_n|$.`, [R`So $0$ lies between $a_n$ and $a_m$, or is one of them. The distance of $a_n$ from $0$ is half of $|a_m - a_n|$.`, 'Between two numbers does not mean in the middle', R`$0$ lies between $-1$ and $9$. What is certain is only that the distance isn’t larger than $|a_m - a_n|$.`]],
    [R`So the distance of $a_n$ from $0$ is less than $\varepsilon$ for every $n \ge N$. This says $a_n \to 0$.`, [R`So the distance of $a_n$ from $0$ is less than every $\varepsilon$ for $n \ge N$. This says $a_n = 0$ from $N$ on.`, 'Another tolerance needs another place to start', R`$N$ was chosen for one $\varepsilon$. The sequence $\frac{(-1)^n}{n}$ satisfies everything, and no term is $0$.`]]],
    needs: [[], [0], [1], [2]], extra: ['The sequence might contain the term $0$'], steps: ['Terms on both sides of $0$ that are close to each other are close to $0$.'] },
  { v: { abcdrstuvwxyz: 'abc' }, claim: R`Let $a_n$ and $b_n$ be Cauchy sequences, and let $c_n$ be the larger of $a_n$ and $b_n$ for every $n$. Then $c_n$ is a Cauchy sequence.`, rows: [
    [R`Let $\varepsilon > 0$. Some $N$ has $|a_m - a_n| < \varepsilon$ and $|b_m - b_n| < \varepsilon$ for all $m, n \ge N$.`, [R`Let $\varepsilon > 0$. Some $N$ has $|a_m - a_n| < \varepsilon$ and $|a_m - b_n| < \varepsilon$ for all $m, n \ge N$.`, 'Two such sequences need not come close to each other', R`All $a_n = 0$ and all $b_n = 5$ are allowed. Each sequence is compared only with itself.`]],
    [R`For $m, n \ge N$ choose the names so that $c_m \ge c_n$. Let $c_m = a_m$. For $c_m = b_m$ exchange the two sequences.`, [R`For $m, n \ge N$ choose the names so that $c_m \ge c_n$. Let $a_n$ be the larger sequence. So $c_m = a_m$ and $c_n = a_n$.`, 'Which one is larger can change from place to place', R`$c_m = a_m$ and $c_n = b_n$ is possible. So $c_n = a_n$ can’t be assumed.`]],
    [R`As $c_m = a_m$ and $c_n \ge a_n$, we get $c_m - c_n \le a_m - a_n$.`, [R`As $c_m = a_m$ and $c_n \ge a_n$, we get $c_m - c_n \ge a_m - a_n$.`, 'Taking away more leaves less, not more', R`$c_n$ is subtracted. If it is at least $a_n$, the difference is at most $a_m - a_n$.`]],
    R`From $c_m - c_n \le a_m - a_n$ we get $0 \le c_m - c_n < \varepsilon$ for $m, n \ge N$. So $c_n$ is a Cauchy sequence.`],
    needs: [[], [0], [1], [2]], extra: ['The two sequences might be equal at some places'], steps: ['Only the term with the larger value matters. For the other one an inequality is enough.'] },
  { v: { nk: 'n', mj: 'm', abcdrstuvwxyz: 'a', CKLBM: 'C' }, claim: R`Every Cauchy sequence $a_n$ is bounded.`, rows: [
    [R`Use $\varepsilon = 1$: some $N$ has $|a_m - a_n| < 1$ for all $m, n \ge N$.`, [R`Use $\varepsilon = 1$: every $N$ has $|a_m - a_n| < 1$ for all $m, n \ge N$.`, 'The terms are close only from some place on', R`For $N = 1$ it would say that all terms are close together. The first ones need not be.`]],
    [R`Put $m = N$ with this $N$: for $n \ge N$, $|a_n| < |a_N| + 1$.`, [R`Put $m = N$ with this $N$: for $n \ge N$, $|a_n| < 1$.`, 'Close to a term does not mean close to zero', R`$|a_n - a_N| < 1$ leaves $|a_n|$ as large as $a_N$ is. That is why $|a_N|$ is in the bound.`]],
    [R`Let $C$ be the largest of the $N$ numbers $|a_1|, \dots, |a_N|$.`, [R`Let $C$ be the largest of all the numbers $|a_1|, |a_2|, |a_3|, \dots$`, 'Infinitely many numbers may have no largest', R`That there is a bound for all of them is what has to be shown. Only the first $N$ may be compared one by one.`]],
    R`With $C$ for the first $N$ terms and $|a_N| + 1$ for the later ones, $|a_n| \le C + 1$ for every $n$.`],
    needs: [[], [0], [0], [1, 2]], extra: ['The number $N$ might be negative'], steps: ['From some place on the terms stay together. The finitely many before that can’t do harm.'] },
  { v: { nk: 'n', mj: 'm', abcdrstuvwxyz: 'a' }, claim: R`If $|a_{n+1} - a_n| \le \frac{1}{2^n}$ for every $n$, then $a_n$ is a Cauchy sequence.`, rows: [
    R`Let $\varepsilon > 0$, and choose $N$ with $\frac{2}{2^N} < \varepsilon$. Let $m > n \ge N$.`,
    [R`For $m > n \ge N$ the way from $a_n$ to $a_m$ is made of steps, so $|a_m - a_n| \le \frac{1}{2^n} + \frac{1}{2^{n+1}} + \dots + \frac{1}{2^{m-1}}$.`, [R`For $m > n \ge N$ each step is at most $\frac{1}{2^n}$, so $|a_m - a_n| \le \frac{1}{2^n}$, and this is less than $\frac{1}{2^n} + \frac{1}{2^{n+1}} + \dots + \frac{1}{2^{m-1}}$.`, 'The steps on the way have to be added', R`One step after the other can lead further than the longest of them.`]],
    [R`For all $m > n \ge N$ the sum $\frac{1}{2^n} + \frac{1}{2^{n+1}} + \dots + \frac{1}{2^{m-1}}$ is less than $\frac{2}{2^n}$.`, [R`For all $m > n \ge N$ the sum $\frac{1}{2^n} + \frac{1}{2^{n+1}} + \dots + \frac{1}{2^{m-1}}$ is less than $\frac{1}{2^n}$.`, 'The sum is larger than its first term', R`Each new term halves what is missing to $\frac{2}{2^n}$. So the bound is twice the first term.`]],
    [R`So $|a_m - a_n| < \frac{2}{2^n} \le \frac{2}{2^N} < \varepsilon$ for all $m > n \ge N$.`, [R`So $|a_m - a_n| < \frac{2}{2^n} \le \frac{2}{2^N} < \varepsilon$ for all $m > n \ge N$, and the limit is $0$.`, 'Where the terms go was not looked at', R`Only differences of terms were estimated. Add $7$ to every term, and nothing changes in the proof.`]]],
    needs: [[], [0], [0], [1, 2]], extra: ['The steps might go in different directions, and then the sum fails'], steps: ['Small steps are not enough. Here they are so small that all of them together are small.'] },
  { v: { nk: 'n', mj: 'm', abcdrstuvwxyz: 'a', LKPAB: 'L' }, claim: R`Let $a_n$ be a Cauchy sequence. For every $\varepsilon > 0$ and every $N$ let some $m \ge N$ have $|a_m - L| < \varepsilon$. Then $a_n \to L$.`, rows: [
    R`Let $\varepsilon > 0$ be given.`,
    [R`As $a_n$ is a Cauchy sequence, some $N$ has $|a_m - a_n| < \frac{\varepsilon}{2}$ for all $m, n \ge N$.`, [R`As $a_n$ is a Cauchy sequence, some $N$ has $|a_{n+1} - a_n| < \frac{\varepsilon}{2}$ for all $n \ge N$.`, 'Only neighbours are compared in this condition', R`The last line compares $a_n$ with $a_m$, and these may be far apart in the sequence. “Cauchy” speaks of all $m, n \ge N$.`, 3]],
    [R`For this $N$ choose an $m \ge N$ with $|a_m - L| < \frac{\varepsilon}{2}$.`, [R`Choose an $m \ge 1$ with $|a_m - L| < \frac{\varepsilon}{2}$.`, 'The chosen term may come too early', R`Without $m \ge N$ the bound for $|a_m - a_n|$ is not available.`, 3]],
    R`For every $n \ge N$ we get $|a_n - L| \le |a_n - a_m| + |a_m - L| < \frac{\varepsilon}{2} + \frac{\varepsilon}{2} = \varepsilon$.`],
    needs: [[], [0], [1], [2]], extra: ['The number $L$ may depend on $\\varepsilon$', 'The tolerance may not be cut in two halves'], steps: ['One good term, far enough out, pulls all the others with it.'] },
  { v: { nk: 'n', mj: 'm', abcdrstuvwxyz: 'a' }, claim: R`A Cauchy sequence $a_n$ of integers is constant from some place on.`, rows: [
    [R`Use $\varepsilon = \frac12$: some $N$ has $|a_m - a_n| < \frac12$ for all $m, n \ge N$.`, [R`Use $\varepsilon = 2$: some $N$ has $|a_m - a_n| < 2$ for all $m, n \ge N$.`, 'The tolerance leaves room for a step', R`Two integers with a distance below $2$ can be $1$ apart. Take a tolerance of at most $1$.`, 1]],
    R`Put $m = N$ with this $N$: for every $n \ge N$ we have $|a_n - a_N| < \frac12$.`,
    [R`Both are integers, and different integers are at least $1$ apart. So $a_n = a_N$ for every $n \ge N$.`, [R`In a Cauchy sequence, terms less than $\frac12$ apart are equal. So $a_n = a_N$ for every $n \ge N$.`, 'A small distance is not yet the distance zero', R`For $a_n = \frac{1}{n}$ the distances get small and are never $0$. It has to be said that these are integers.`]],
    [R`So the sequence is constant for $n \ge N$.`, [R`So the sequence is constant for all $n$.`, 'The terms before that place are still free', R`$5, 3, 8, 2, 2, 2, \dots$ is a Cauchy sequence. Something is known only for $n \ge N$.`]]],
    needs: [[], [0], [1], [2]], extra: ['Integers can’t form a Cauchy sequence'], steps: ['Integers can’t come close without being equal.'] },
];

// ---------- 36
export const B36 = (r) => { const m = [8, 12, 15, 21, 24, 28, 33, 35][int(r, 0, 7)]; return [
  { v: { stuvwxyz: 'xy' }, claim: R`Let $p$ be a prime. Then $(x + y)^p \equiv x^p + y^p \pmod{p}$ for all integers $x$ and $y$.`, rows: [
    [R`Multiply out. For $0 < k < p$ the term $x^{p-k}y^k$ has the factor $c_k = \frac{p!}{k!(p - k)!}$, an integer.`, [R`A power of a sum is the sum of the powers. So $(x + y)^p = x^p + y^p$.`, 'The mixed terms of the power were left out', R`$(1 + 1)^2 = 4$. The terms in between are there. They vanish only modulo $p$, and that has to be shown.`]],
    [R`So $c_k \cdot k!(p - k)! = p!$ is a multiple of $p$.`, [R`So $c_k$ is a multiple of $p$, because $p$ is in the number above the line.`, 'The number below could cancel this factor', R`For $4$ in place of $p$, $\frac{4!}{2!2!} = 6$ is no multiple of $4$. First show that $p$ doesn’t divide what is below.`]],
    [R`All factors of $k!(p - k)!$ are smaller than the prime $p$. So $p$ doesn’t divide it, and $p$ divides $c_k$.`, [R`$k!(p - k)!$ is smaller than $p$. So $p$ doesn’t divide it, and $p$ divides $c_k$.`, 'The product can be much larger than the prime', R`For $p = 7$ and $k = 3$ it is $144$. What is smaller than $p$ are the factors, one by one.`]],
    [R`So modulo $p$ only $x^p$ and $y^p$ are left.`, [R`So only $x^p$ and $y^p$ are left, and $(x + y)^p = x^p + y^p$.`, 'Congruent numbers were declared equal', R`The other terms are multiples of $p$, not $0$. The equation holds modulo $p$ only.`]]],
    extra: ['The number $k$ might be a multiple of $p$'], steps: ['The rule that beginners invent is true, but only modulo a prime.'] },
  { v: { stuvwxyz: 'x' }, bad: 1, claim: `If $x^2 \\equiv 1 \\pmod{${m}}$, then $x \\equiv 1$ or $x \\equiv -1 \\pmod{${m}}$.`, rows: [
    `By assumption $${m}$ divides $x^2 - 1$.`,
    `Factor: $x^2 - 1 = (x - 1)(x + 1)$.`,
    ['', [`As $${m}$ divides the product, it divides $x - 1$ or $x + 1$.`, 'Only a prime has to divide one of the factors', `$${m}$ is no prime. One part of it can divide the first factor and the rest the second: $x = ${{ 8: 3, 12: 5, 15: 4, 21: 8, 24: 5, 28: 13, 33: 10, 35: 6 }[m]}$ has $x^2 \\equiv 1$.`]],
    `So $x \\equiv 1$ or $x \\equiv -1$.`],
    extra: ['The difference of two squares was factored wrongly', 'Both factors might be $0$ at once', 'A congruence may not be turned into divisibility'],
    also: [{ rows: [
      `By assumption $x \\cdot x \\equiv 1$. So $x$ is its own inverse modulo $${m}$.`,
      ['', [`Only one remainder and its negative can be their own inverses modulo $${m}$.`, 'There can be further remainders of this kind', `$x = ${{ 8: 3, 12: 5, 15: 4, 21: 8, 24: 5, 28: 13, 33: 10, 35: 6 }[m]}$ has $x^2 \\equiv 1$ as well. Modulo a prime there would be only $1$ and $-1$.`]],
      '$1$ and $-1$ are their own inverses, because $1^2 = (-1)^2 = 1$.',
      `So $x \\equiv 1$ or $x \\equiv -1$.`] }, { rows: [
      `By assumption $(x - 1)(x + 1) = x^2 - 1 \\equiv 0 \\pmod{${m}}$.`,
      'If $x - 1 \\equiv 0$, then $x \\equiv 1$.',
      'If $x + 1 \\equiv 0$, then $x \\equiv -1$.',
      ['', [`A product is $0$ modulo $${m}$ only if one of the factors is. So one of these two cases holds.`, 'Two factors that are not zero can give zero here', `$${m}$ is no prime. $x = ${{ 8: 3, 12: 5, 15: 4, 21: 8, 24: 5, 28: 13, 33: 10, 35: 6 }[m]}$ has $x^2 \\equiv 1$, and neither factor is a multiple of $${m}$.`]]] }] },
  { v: { ij: 'ij', abcd: 'ab', n: 'mn' }, claim: R`Let $a$ and $b$ be elements of a commutative ring with $a^m = 0$ and $b^n = 0$. Then $(a + b)^{m+n} = 0$.`, rows: [
    [R`Multiply out. As $ab = ba$, each term is an integer times $a^ib^j$ with $i + j = m + n$.`, [R`The power of the sum is $a^{m+n} + b^{m+n}$, and here both terms are $0$.`, 'The mixed terms of the power were left out', R`$(a + b)^2 = a^2 + 2ab + b^2$. The mixed terms need a reason of their own.`]],
    [R`If $i < m$, then $j > n$. So in each term $i \ge m$ or $j \ge n$.`, [R`As $i + j = m + n$, in each term $i \ge m$ and $j \ge n$.`, 'One exponent can be small if the other is large', R`For $i = 0$ we have $j = m + n$. Only one of the two is certain, and one is enough.`]],
    [R`So in each term $a^i = 0$ or $b^j = 0$, and the term is $0$.`, [R`So in each term $a^i = 0$ or $b^j = 0$. This gives $a = 0$ or $b = 0$.`, 'A power can be zero while the element is not', R`In $\mathbb{Z}_4$, $2^2 = 0$ and $2 \ne 0$. What is needed is only that the term is $0$.`]],
    R`So the whole sum is $0$.`],
    extra: ['The number of terms might be infinite'], steps: ['$m + n$ factors, two sorts: one sort comes often enough to vanish.'] },
  { v: { ABCKLM: 'AB' }, bad: 1, claim: R`For all square matrices $A$ and $B$ of one size, $(A + B)(A - B) = A^2 - B^2$.`, rows: [
    R`Multiply each term by each: $A^2 - AB + BA - B^2$.`,
    ['', [R`The two terms in the middle cancel: $-AB + BA = 0$.`, 'The two products in the middle can be different', R`$AB$ and $BA$ are equal only for matrices that commute. The order of the factors may not be ignored.`]],
    R`So $A^2 - B^2$ is left.`,
    R`So $(A + B)(A - B) = A^2 - B^2$.`],
    extra: ['A product of sums may not be multiplied out for matrices', 'The sign of the last term is wrong', 'The square of a matrix need not exist'],
    also: [{ rows: [
      R`Multiply out the second bracket: $(A + B)(A - B) = (A + B)A - (A + B)B$.`,
      R`The first part is $A^2 + BA$.`,
      ['', [R`The second part is $AB + B^2$, and this is the same as $BA + B^2$.`, 'The two factors of a product were exchanged', R`$AB$ and $BA$ are equal only for matrices that commute. What is left is $A^2 + BA - AB - B^2$.`]],
      R`Take one from the other: $(A + B)(A - B) = A^2 - B^2$.`] }, { rows: [
      ['', [R`The order of the factors makes no difference: $(A + B)(A - B) = (A - B)(A + B)$.`, 'A product of matrices can depend on the order', R`The left side is $A^2 - AB + BA - B^2$ and the right side $A^2 + AB - BA - B^2$. They are equal only if $AB = BA$.`]],
      R`Multiply out: the left side is $A^2 - AB + BA - B^2$, the right side is $A^2 + AB - BA - B^2$.`,
      R`Add the two sides: twice the product is $2A^2 - 2B^2$.`,
      R`So $(A + B)(A - B) = A^2 - B^2$.`] }] },
  { v: { abcd: 'a', uvw: 'uv', stq: 'd', mnk: 'm' }, claim: R`Let $a$ and $m \ge 2$ be integers. If $ua \equiv 1 \pmod{m}$ for some $u$, then $a$ and $m$ have no common divisor $d > 1$.`, rows: [
    R`Let $ua \equiv 1 \pmod{m}$. So $ua - 1 = vm$ for some integer $v$.`,
    [R`So $ua - vm = 1$.`, [R`So $ua = 1$, and $a$ is $1$ or $-1$.`, 'A congruence was read as an equation', R`$ua \equiv 1$ allows multiples of $m$. $3 \cdot 5 \equiv 1 \pmod{7}$, but $3 \cdot 5 \ne 1$.`]],
    [R`If $d > 1$ divides both $a$ and $m$, it divides $ua - vm$.`, [R`If $d > 1$ divides $a$, it divides $ua - vm$.`, 'The second term needs a divisor as well', R`From $a$ alone you get only that $d$ divides $ua$. A common divisor divides both terms.`]],
    [R`So $d$ divides $1$, which is impossible.`, [R`So $d$ divides $1$, which is impossible. So $m$ is a prime.`, 'The claim is about this pair and not about all divisors', R`$3 \cdot 3 \equiv 1 \pmod{8}$, and $8$ is no prime.`]]],
    extra: ['The number $u$ might be negative'], steps: ['An inverse modulo $m$ is a combination of $a$ and $m$ that gives $1$.'] },
]; };

// ---------- 37
export const B37 = [
  { v: { XTY: 'X', KCF: 'KF', UVW: 'UV' }, claim: R`Let $K \subseteq X$ be compact and $F \subseteq K$ closed in $X$. Then $F$ is compact.`, rows: [
    R`Let open sets $U_i$ cover $F$.`,
    [R`Let $V$ be the set of all points of $X$ outside $F$. It is open, and the $U_i$ together with $V$ cover $K$.`, [R`As $F$ is a part of $K$, the $U_i$ cover $K$ as well.`, 'A cover of the smaller set may leave gaps', R`Points of $K$ outside $F$ need not be in any $U_i$. That is what the extra set $V$ is for.`]],
    [R`As $K$ is compact, finitely many of these sets cover $K$, and with it $F$.`, [R`As $F$ is a part of a compact set, finitely many of the $U_i$ cover $F$.`, 'This is just what has to be shown', R`Parts of compact sets need not be compact: $(0, 1)$ is a part of $[0, 1]$. Use the compactness of $K$, for a cover of $K$.`]],
    [R`$V$ has no point of $F$. So the finitely many $U_i$ among them cover $F$ without $V$.`, [R`So $F$ is covered by finitely many sets, $V$ among them, and that is enough.`, 'One of these sets does not belong to the given cover', R`Finitely many of the given $U_i$ are asked for. $V$ was added and has to go again, and it can.`]]],
    extra: ['The set $F$ might be empty'], steps: ['Add one open set to reach the compact set, and take it away at the end.'] },
  { v: { XTY: 'X', ABL: 'AB', UVW: 'U' }, claim: R`If $A$ and $B$ are compact subsets of $X$, then so is $A \cup B$.`, rows: [
    [R`Let open sets $U_i$ cover $A \cup B$.`, [R`Let open sets $U_i$ cover $A$.`, 'The cover has to be one of the whole union', R`Then points of $B$ may lie in no $U_i$. To be shown is something about every cover of $A \cup B$.`, 2]],
    [R`They cover $A$. So finitely many of them cover $A$.`, [R`They cover $A$. So all of them that meet $A$ cover $A$, and these are finitely many.`, 'Infinitely many sets of the cover can meet it', R`Compact means that finitely many can be chosen. It does not mean that only finitely many are there.`]],
    R`They cover $B$. So finitely many of them cover $B$.`,
    [R`Both parts together are finitely many sets, and they cover $A \cup B$.`, [R`The sets that are in both parts are finitely many, and they cover $A \cup B$.`, 'The two chosen parts may have nothing in common', R`Take all sets from both parts, not only the common ones.`]]],
    extra: ['The two compact sets might overlap'], steps: ['Finite and finite is finite. For infinitely many compact sets the proof breaks down here.'] },
];
export const H37 = [
  { v: { KCF: 'K', stuvwxyz: 'xy', rdhq: 'r' }, claim: R`Let open sets cover a compact set $K \ne \emptyset$ in a metric space. Then some $r > 0$ works for every $y \in K$: the ball of radius $r$ round $y$ lies in one of the open sets.`, rows: [
    [R`Each $x \in K$ has some $r_x > 0$ for which the ball of radius $2r_x$ round $x$ lies in one of the open sets.`, [R`Each $x \in K$ has some $r_x > 0$ for which the ball of radius $r_x$ round $x$ lies in one of the open sets.`, 'That leaves no room for a ball round another point', R`Points within $r$ of $y$ can be almost $2r_x$ away from $x$. So the ball round $x$ needs twice the radius.`, 3]],
    [R`The open balls of radius $r_x$ round the points $x$ cover $K$. As $K$ is compact, finitely many of them do.`, [R`The open balls of radius $r_x$ round the points $x$ cover $K$. As $K$ is bounded, finitely many of them do.`, 'Being bounded is not enough for a finite part', R`The interval $(0, 1)$ is bounded, and some of its covers have no finite part that is enough.`]],
    [R`Let $r$ be the smallest radius $r_x$ of these finitely many balls. It is positive.`, [R`Let $r$ be the smallest of all the radii $r_x$ with $x \in K$. It is positive.`, 'Infinitely many radii may have no smallest one', R`They could come as close to $0$ as they like. Compactness was used to get finitely many.`], [R`Let $r$ be the largest radius $r_x$ of these finitely many balls. It is positive.`, 'For the smaller balls this radius is too much', R`$r + r_x \le 2r_x$ needs $r \le r_x$, and this for each of the chosen balls.`, 3]],
    R`Let $y \in K$. It lies in one of these balls, round $x$ say. Points within $r$ of $y$ are within $r + r_x \le 2r_x$ of $x$. So they all lie in one of the open sets.`],
    needs: [[], [0], [1], [2]], extra: ['The open sets might not be balls'], steps: ['Each point has its own radius. Finitely many radii have a smallest one.'] },
  { v: { f: 'fgh', KCS: 'K', XYT: 'X', FAB: 'F' }, claim: R`Let $f: K \to X$ be continuous and bijective, $K$ compact and $X$ a metric space. Then $f^{-1}$ is continuous.`, rows: [
    [R`Let $F \subseteq K$ be closed. A closed subset of a compact set is compact, so $F$ is compact.`, [R`Let $F \subseteq K$ be closed. A set that is closed and bounded is compact, so $F$ is compact.`, 'This is true in some spaces only', R`In $\mathbb{R}^n$ it is a theorem. Here $K$ is any compact space, and the reason is that $F$ is a closed part of it.`]],
    [R`Continuous maps send compact sets to compact sets. So $f(F)$ is compact.`, [R`Continuous maps send closed sets to closed sets. So $f(F)$ is closed, and it is compact.`, 'Closed sets can lose this property under such maps', R`$\frac{1}{1 + x^2}$ is continuous and sends the closed set $\mathbb{R}$ to $(0, 1]$. What is kept is being compact.`]],
    [R`In a metric space every compact set is closed. So with $f(F)$ compact, $f(F)$ is closed.`, [R`In a metric space every closed set is compact. So with $f(F)$ compact, $f(F)$ is closed.`, 'The theorem was turned round', R`$\mathbb{R}$ is closed and not compact. You need the other direction: compact sets are closed.`]],
    [R`The set $f(F)$ is the preimage of $F$ under $f^{-1}$. So preimages of closed sets are closed, and $f^{-1}$ is continuous.`, [R`The set $f(F)$ is the preimage of $F$ under $f$. So preimages of closed sets are closed, and $f^{-1}$ is continuous.`, 'The preimage was taken under the other map', R`Under $f$, the preimage of a set lies in $K$. $f(F)$ lies in $X$, so it belongs to $f^{-1}$.`]]],
    needs: [[], [0], [1], [2]], extra: ['The map $f^{-1}$ might not exist'], steps: ['Closed becomes compact, compact is carried over, and compact becomes closed again.'] },
  { v: { KCF: 'K', stuvwxyz: 'x', UVW: 'U', abc: 'a' }, claim: R`Let $K$ be a compact set in a metric space, and let $a_1, a_2, \dots$ be points of $K$. Then some $x \in K$ has $a_n$ for infinitely many $n$ in every ball round $x$.`, rows: [
    [R`Suppose not. Then each $x \in K$ has a ball $U_x$ round it that contains $a_n$ for only finitely many $n$.`, [R`Suppose not. Then each $x \in K$ has a ball $U_x$ round it that contains no $a_n$.`, 'The opposite of “infinitely many” is not “none”', R`The ball round $x = a_1$ contains $a_1$ in any case. The opposite is “only finitely many”.`]],
    R`These open balls $U_x$ cover $K$, because each $x$ lies in its own ball.`,
    [R`As $K$ is compact, finitely many of the balls $U_x$ already cover $K$.`, [R`As the points $a_n$ can be listed, finitely many of the balls $U_x$ already contain all of them.`, 'A list can be infinite, and so can the balls', R`It is the compact set $K$ that makes finitely many balls enough.`]],
    [R`Each of the finitely many balls has $a_n$ for only finitely many $n$. So together they have it for only finitely many $n$.`, [R`Each of the balls $U_x$ has $a_n$ for only finitely many $n$. So all the balls $U_x$ together have it for only finitely many $n$.`, 'Infinitely many finite parts can make an infinite set', R`That is true only for the finitely many balls that were chosen. This is why compactness is needed.`]],
    [R`But all $a_n$ with $n \ge 1$ are in $K$, and these are infinitely many $n$. This is a contradiction.`, [R`But the points $a_n$ are infinitely many different points of $K$. This is a contradiction.`, 'The sequence may take a single value for ever', R`$a_n = a_1$ for every $n$ is allowed. What is infinite is the number of indices $n$.`]]],
    needs: [[], [0], [1], [2], [3]], extra: ['The ball round a point might not be open'], steps: ['Many local statements become one global statement as soon as finitely many places are enough.'] },
  { v: { KCF: 'K', pqx: 'p', yzs: 'y', UVW: 'UVW' }, claim: R`Let $K$ be compact in a metric space, and $p \notin K$. Then some open set $W$ contains $p$ and has no point of $K$.`, rows: [
    R`For each $y \in K$ let $r_y$ be half the distance from $p$ to $y$. Let $U_y$ be the open ball round $p$ and $V_y$ the one round $y$, both of radius $r_y$. They don’t meet.`,
    R`The open balls $V_y$ cover $K$. As $K$ is compact, finitely many of the $V_y$ cover it.`,
    [R`Let $W$ be the intersection of the finitely many $U_y$ that belong to these $V_y$. It is open and contains $p$.`, [R`Let $W$ be the intersection of all the $U_y$ with $y \in K$. It is open and contains $p$.`, 'Infinitely many open sets can have a closed intersection', R`The radii $r_y$ could come as close to $0$ as they like. For finitely many sets it is fine.`], [R`Let $W$ be the union of the finitely many $U_y$ that belong to these $V_y$. It is open and contains $p$.`, 'A union is too large to keep away from the set', R`Each $U_y$ keeps away only from its own $V_y$. To keep away from all of them, $W$ must lie in every $U_y$.`, 3]],
    [R`This $W$ meets none of the finitely many $V_y$, and these cover $K$. So $W$ has no point of $K$.`, [R`This $W$ meets none of the finitely many $V_y$, and these cover $K$. So $W$ has no point of $K$, and $W$ is everything outside $K$.`, 'There may be more points outside than these', R`$W$ is a piece round $p$. For another point outside $K$ you get another piece.`]]],
    needs: [[], [0], [1], [2]], extra: ['The two balls might have a common point'], steps: ['So a compact set in a metric space is closed: every point outside has room.'] },
  { v: { FKC: 'F', UVW: 'U', stuvwxyz: 'x' }, claim: R`Let $F_1 \supseteq F_2 \supseteq F_3 \supseteq \dots$ be nonempty closed sets, and $F_1$ compact. Then some point lies in every $F_n$.`, rows: [
    [R`Suppose that no point lies in every $F_n$. Let $U_n$ be the set of all points outside $F_n$.`, [R`Each $F_n$ has a point. So the intersection of finitely many has one, and in the same way that of all. Let $U_n$ be the set of all points outside $F_n$.`, 'From finitely many to all is a real step', R`The sets $(0, \frac{1}{n})$ aren’t empty, and no point is in all of them. Here compactness has to be used.`]],
    R`As $F_n$ is closed, each $U_n$ is open.`,
    [R`Each $x \in F_1$ is missing in some $F_n$, so it lies in some $U_n$. So the $U_n$ cover $F_1$.`, [R`Each $x \in F_1$ is missing in every $F_n$ with $n > 1$, so it lies in $U_2$. So the $U_n$ cover $F_1$.`, 'A point is missing somewhere, but not at once', R`$F_2$ isn’t empty. The number $n$ from which on $x$ is missing depends on $x$.`]],
    [R`As $F_1$ is compact, finitely many of the open sets $U_n$ cover it. The sets $U_n$ grow, so one $U_n$ alone covers $F_1$.`, [R`As $F_1$ is compact, finitely many of the open sets $U_n$ cover it. The sets $U_n$ shrink, so $U_1$ alone covers $F_1$.`, 'The larger set belongs to the smaller $F_n$', R`If $F_n$ gets smaller, what lies outside gets larger. And $U_1$ has no point of $F_1$ at all.`]],
    R`So $F_n \subseteq F_1$ lies in $U_n$, the set of points outside $F_n$. Then $F_n$ is empty, a contradiction.`],
    needs: [[], [0], [0], [1, 2], [3]], extra: ['The sets might all be equal'], steps: ['Turn closed sets into open ones, and an empty intersection into a cover.', 'That the sets are open and that they cover are two facts.'] },
  { v: { KCF: 'K', f: 'f', stuvwxyz: 'x', UVW: 'U' }, claim: R`Let $K$ be compact and not empty, and $f: K \to \mathbb{R}$ continuous with $f(x) > 0$ for every $x$. Then some $c > 0$ has $f(x) > c$ for every $x \in K$.`, rows: [
    R`For each integer $n \ge 1$ let $U_n$ be the set of all $x \in K$ with $f(x) > \frac{1}{n}$.`,
    [R`As $f$ is continuous, the sets $U_n$ are open in $K$.`, [R`As $f$ is positive, the sets $U_n$ are open in $K$.`, 'The sign of the values does not make a set open', R`It is continuity that does so: $U_n$ is the preimage of the open set of all numbers above $\frac{1}{n}$.`]],
    [R`Each $x \in K$ has $f(x) > 0$, so $f(x) > \frac{1}{n}$ for some $n$. So the sets $U_n$ cover $K$.`, [R`Each $x \in K$ has $f(x) > 0$, so $f(x) > \frac{1}{n}$ for every $n$. So the sets $U_n$ cover $K$.`, 'A small positive value fails for the first $n$', R`$f(x) = 0.1$ is not above $\frac{1}{2}$. Only some $n$ is certain, and it depends on $x$.`]],
    [R`As $K$ is compact, finitely many $U_n$ cover it. Let $m$ be the largest $n$ among them.`, [R`As $K$ is compact, finitely many $U_n$ cover it. Let $m$ be the smallest $n$ among them.`, 'The smallest number belongs to the smallest set', R`$U_1$ asks for $f(x) > 1$. The set with the largest $n$ contains the others.`, 4]],
    R`The set $U_m$ contains the other ones, so it is all of $K$. So $f(x) > \frac{1}{m}$ for every $x \in K$.`],
    needs: [[], [0], [0], [1, 2], [3]], extra: ['The number $c$ may depend on $x$'], steps: ['Every value has its own distance from $0$. Compactness makes one distance out of them.', 'Open and covering are two separate facts, in either order.'] },
];

// ---------- 38
export const B38 = (r) => { const c = int(r, 1, 20); return [
  { v: { f: 'f', abcpqrsuvw: 'p' }, claim: R`Let $x$ and $y$ be two smooth coordinates on a curve near a point $p$, each a smooth function of the other. If $\frac{df}{dy} = 0$ at $p$, then $\frac{df}{dx} = 0$ at $p$, and the other way round.`, rows: [
    [R`By the chain rule $\frac{df}{dx} = \frac{df}{dy} \cdot \frac{dy}{dx}$ at $p$.`, [R`As $f$ is one function on the curve, $\frac{df}{dx} = \frac{df}{dy}$ at $p$.`, 'The value belongs to the point, the rate to the coordinate', R`If $y = 2x$, then $x$ changes only half as fast as $y$, and $\frac{df}{dx} = 2\frac{df}{dy}$.`]],
    [R`In the same way $\frac{dy}{dx} \cdot \frac{dx}{dy} = 1$. So $\frac{dy}{dx} \ne 0$ at $p$.`, [R`Different points have different coordinates $y$. So $\frac{dy}{dx} \ne 0$ at $p$.`, 'Injective maps can have derivative zero at a point', R`$y = x^3$ has different values at different points and derivative $0$ at $x = 0$. The way back has to be smooth, too.`]],
    [R`So $\frac{df}{dx}$ is $\frac{df}{dy}$ times a number that isn’t $0$. One is $0$ exactly when the other is.`, [R`So $\frac{df}{dx}$ is $\frac{df}{dy}$ times a number that isn’t $0$. The derivative has the same value in both coordinates.`, 'Only the value zero is the same in both', R`The factor $\frac{dy}{dx}$ can be any number except $0$. What has a meaning on the curve is whether the derivative vanishes.`]]],
    extra: ['The function might not be constant', 'The chain rule may be used only when both of the derivatives are zero'], steps: ['The derivative depends on the coordinate, but “the derivative is $0$” does not.'] },
  { v: {}, claim: `The set of all $(x, y, z)$ with $x^2 + y^2 - z^2 = ${c}$ is a smooth surface. (If the partial derivatives of an equation are not all $0$ at a point of the set, then the set is a smooth surface near that point.)`, rows: [
    R`The partial derivatives of the left side are $2x$, $2y$ and $-2z$.`,
    [R`All three are $0$ only at $(0, 0, 0)$.`, [R`All three are $0$ at every point with $z = 0$.`, 'There only one of the three derivatives is zero', R`At $(1, 0, 0)$ the first one is $2$. It is enough that one of them is not $0$.`]],
    [`This point is not in the set, as $0 \\ne ${c}$. So the condition holds at each point of the set.`, [`This point is in the set, but it is only one. So the condition holds at each point of the set.`, 'This point does not satisfy the equation', `$0 + 0 - 0 = 0$, and not $${c}$. And if it were in the set, one bad point would be enough to spoil the claim.`]],
    [`So the set is a smooth surface near each of its points.`, [`So the set is a smooth surface near each of its points, and it is bounded.`, 'How far the surface reaches was not looked at', `For any $z$ there is an $x$ with $x^2 = ${c} + z^2$. So $z$ can be as large as you like. The test says something only near each point.`]]],
    extra: ['The equation has no solutions', 'The equation describes a different set for each of the three derivatives'], steps: ['The point where the test fails exists, but it isn’t on the surface.'] },
]; };

// ---------- 39
export const B39 = [
  { v: { MWXSABC: 'M', JKLIPQ: 'J', f: 'f' }, claim: R`Let $V(J)$ be the set of common zeros of an ideal $J$ of polynomials, and $I(M)$ the ideal of all polynomials that are $0$ on a set $M$. If $M = V(J)$ for some $J$, then $V(I(M)) = M$.`, rows: [
    [R`At a point of $M$ every $f \in I(M)$ is $0$. So $M \subseteq V(I(M))$.`, [R`At a point of $V(I(M))$ every $f \in I(M)$ is $0$. So $M \subseteq V(I(M))$.`, 'The proof began with a point of the wrong set', R`To show $M \subseteq V(I(M))$, take a point of $M$ and show that it is in the other set.`]],
    [R`Conversely, every $f \in J$ is $0$ on $V(J) = M$. So $J \subseteq I(M)$.`, [R`Conversely, by the choice of $M$, $J = I(M)$.`, 'More polynomials than these may vanish there', R`For $J = (x^2)$ the set $M$ is given by $x = 0$, and $I(M) = (x)$. Only $J \subseteq I(M)$ is certain.`]],
    [R`More equations have fewer common zeros: $V(I(M)) \subseteq V(J)$.`, [R`More polynomials have more common zeros: $V(J) \subseteq V(I(M))$.`, 'With more equations there are fewer common zeros', R`A point has to satisfy all equations at once. Each new one can only take points away.`]],
    R`So $V(I(M)) \subseteq M$, and with the first line the two are equal.`],
    extra: ['The ideal $J$ might not be prime'], steps: ['Going there and back gives the variety again. For ideals it can give a larger one.'] },
  { v: { UVWABDEGS: 'UV' }, claim: R`Call a subset of $\mathbb{C}$ open if it is empty or if only finitely many points are missing in it. Then any two nonempty open sets $U$ and $V$ have a common point.`, rows: [
    [R`Outside $U$ there are finitely many points, and outside $V$ as well.`, [R`$U$ has finitely many points, and so has $V$.`, 'What is finite is the part that is missing', R`$U$ is infinite: from $\mathbb{C}$ only finitely many points were taken away.`]],
    [R`So only finitely many points are missing in $U \cap V$.`, [R`So no point is missing in $U \cap V$.`, 'The missing points are missing in the intersection, too', R`If $0 \notin U$, then $0 \notin U \cap V$. But together they are still finitely many.`]],
    [R`As $\mathbb{C}$ is infinite, $U \cap V$ is not empty.`, [R`As $\mathbb{C}$ is infinite, $U \cap V$ is not empty, and so $U = V$.`, 'Having common points does not make sets equal', R`$U$ without $0$ and $V$ without $1$ are different and share all other points.`]]],
    extra: ['Two open sets need not have an open intersection'], steps: ['These open sets are the ones that come from polynomials in one variable. They are huge, so they always meet.'] },
  { v: { f: 'fg', abcdrstuvw: 'a' }, claim: R`Let $a \in \mathbb{C}$. The polynomials $f \in \mathbb{C}[x]$ with $f(a) = 0$ form a maximal ideal.`, rows: [
    [R`The map $f \mapsto f(a)$ from $\mathbb{C}[x]$ to $\mathbb{C}$ keeps sums and products.`, [R`The map $f \mapsto f(a)$ from $\mathbb{C}[x]$ to $\mathbb{C}$ keeps sums and products, and it is injective.`, 'Many polynomials have the same value at a point', R`$x - a$ and $0$ both have the value $0$ at $a$. The polynomials with value $0$ are the kernel, and it is large.`]],
    [R`It is surjective, because each number is the value of a constant polynomial.`, [R`It is surjective, because each polynomial takes every value in $\mathbb{C}$.`, 'Constant polynomials take only one value', R`Besides, the point $a$ is fixed here, and $f$ changes. Constant polynomials are just what helps.`]],
    [R`Its kernel is the ideal in question. So the quotient of $\mathbb{C}[x]$ by this ideal is $\mathbb{C}$, up to isomorphism.`, [R`Its kernel is $0$. So the quotient of $\mathbb{C}[x]$ by the ideal in question is $\mathbb{C}$, up to isomorphism.`, 'The kernel holds all polynomials that vanish there', R`$x - a$ goes to $0$ and isn’t $0$. With kernel $0$ the quotient would be all of $\mathbb{C}[x]$.`]],
    [R`This is a field, and an ideal with a field as its quotient is maximal.`, [R`This has no zero divisors, and an ideal with such a quotient is maximal.`, 'This property makes an ideal prime, not maximal', R`$\mathbb{C}[x]$ itself has no zero divisors, but the ideal $0$ is not maximal. For “maximal” the quotient has to be a field.`]]],
    extra: ['The number $a$ might not be a zero of any polynomial'], steps: ['Point, evaluation, field: that is why maximal ideals play the part of points.'] },
  { v: { tsurwabckpq: 't' }, claim: R`The map $t \mapsto (t^2, t^3)$ from $\mathbb{C}$ to the curve $y^2 = x^3$ is bijective, but its inverse map is not given by a polynomial in $x$ and $y$.`, rows: [
    R`The point $(t^2, t^3)$ is on the curve, because $(t^3)^2 = (t^2)^3$.`,
    [R`For a point of the curve with $x \ne 0$ only $t = \frac{y}{x}$ is possible, and it works. For $x = 0$ it is $t = 0$. So the map is bijective.`, [R`For a point of the curve $t^2 = x$ has two solutions $t$. So the map is not injective.`, 'The second coordinate decides between the two signs', R`$t$ and $-t$ have the same $x$, but $t^3$ and $(-t)^3$ are different unless $t = 0$.`]],
    [R`Put $x = t^2$ and $y = t^3$ into a polynomial. You get a constant and powers $t^2, t^3, t^4, \dots$, but never the term $t$.`, [R`Put $x = t^2$ and $y = t^3$ into a polynomial. With $\frac{y}{x}$ you get $t$, so all powers of $t$ appear.`, 'A quotient is not one of the polynomials', R`In a polynomial $x$ may not stand below the line. At $x = 0$ the quotient has no value at all.`]],
    [R`So no polynomial in $x$ and $y$ gives back $t$.`, [R`So no polynomial in $x$ and $y$ gives back $t$. So the map is not surjective.`, 'This fact is about the way back, not about the points', R`Every point is reached, as the second line shows. What is missing is a polynomial formula for the inverse map.`]]],
    extra: ['The curve might have no complex points'], steps: ['A bijective polynomial map can still lose something: here the sharp point at the origin.'] },
];

// ---------- 40: from the draft to the proof
export const B40 = (r) => { const a = int(r, 2, 15), b = int(r, 1, a - 1), p = int(r, 1, 30), s = (n) => (n === 1 ? '' : n); return [
  { v: { stuvwxyz: 'x' }, claim: `The equation $\\sqrt{${s(a - b)}x + ${a * b}} = x$ has exactly one real solution, $${a}$.`, rows: [
    `If $x$ is a solution, then $${s(a - b)}x + ${a * b} = x^2$, so $(x - ${a})(x + ${b}) = 0$.`,
    [`So only $${a}$ and $-${b}$ can be solutions.`, [`So $${a}$ and $-${b}$ are both solutions.`, 'Squaring can bring in numbers that do not solve it', `The steps lead from the equation to these numbers, not back. Each has to be tested in the equation itself.`]],
    [`$-${b}$ is none: the left side is $${b}$, because a root is never negative.`, [`$-${b}$ is one: the left side is $\\sqrt{${b * b}}$, and this is $-${b}$.`, 'The root sign stands for the root that is not negative', `$\\sqrt{${b * b}} = ${b}$. So the two sides are different.`]],
    [`$${a}$ is one: the left side is $\\sqrt{${a * a}} = ${a}$.`, [`$${a}$ is one, because it solves the squared equation.`, 'The squared equation has more solutions', `$-${b}$ solves the squared equation, too, and is no solution. Put $${a}$ into the equation with the root.`]]],
    extra: ['A quadratic equation has only one solution'], steps: ['On the draft you work from the equation to $x$. The proof also needs the way back, and that is the test.'] },
  { v: { n: 'n' }, claim: `$\\frac{${s(p)}n}{n^2 + 1}$ tends to $0$.`, rows: [
    [`Let $\\varepsilon > 0$ be given, and choose an integer $N > \\frac{${p}}{\\varepsilon}$.`, [`Let $\\varepsilon > 0$ be given, and choose an integer $N > ${p}\\varepsilon$.`, 'A small tolerance would need only a small $N$ here', `For the last step $\\frac{${p}}{N} < \\varepsilon$ is needed, and that says $N > \\frac{${p}}{\\varepsilon}$.`, 2]],
    [`For $n \\ge N$ make the lower number smaller: $\\frac{${s(p)}n}{n^2 + 1} < \\frac{${s(p)}n}{n^2} = \\frac{${p}}{n}$.`, [`For $n \\ge N$ make the lower number smaller: $\\frac{${s(p)}n}{n^2 + 1} > \\frac{${s(p)}n}{n^2} = \\frac{${p}}{n}$.`, 'A smaller lower number makes the fraction larger', `$\\frac{1}{5} < \\frac{1}{4}$. An estimate from below would be of no use for a limit $0$ either.`]],
    `And $\\frac{${p}}{n} \\le \\frac{${p}}{N} < \\varepsilon$.`,
    [`So the distance from $0$ is below $\\varepsilon$ for every $n \\ge N$.`, [`So the distance from $0$ is below $\\varepsilon$ for every $n \\ge 1$.`, 'The estimate was made only from a certain place on', `$n \\ge N$ was used for $\\frac{${p}}{n} \\le \\frac{${p}}{N}$. For small $n$ the distance may be large.`]]],
    extra: ['The number $N$ may not depend on $\\varepsilon$'], steps: ['The draft simplifies the fraction first and finds $N$ last. The proof begins with $N$.'] },
  { v: { n: 'n' }, claim: `$n^2 + ${s(p)}n < 2n^2$ for every integer $n > ${p}$.`, rows: [
    [`Let $n > ${p}$. Both $n$ and $n - ${p}$ are positive.`, [`Let $n > ${p}$. Suppose that $n^2 + ${s(p)}n < 2n^2$.`, 'The claim may not be a supposition in its own proof', `From a claim you can always get back to the claim. Begin with $n > ${p}$ only.`]],
    [`So the product $n(n - ${p})$ is positive, that is, $n^2 > ${s(p)}n$.`, [`So the product $n(n - ${p})$ is positive, that is, $n^2 < ${s(p)}n$.`, 'The sign was read the wrong way round', `$n^2 - ${s(p)}n > 0$ says $n^2 > ${s(p)}n$.`]],
    [`Add $n^2$ to both sides: $2n^2 > n^2 + ${s(p)}n$.`, [`Multiply both sides by $2$: $2n^2 > n^2 + ${s(p)}n$.`, 'Doubling gives a different right side', `$${2 * p}n$ stands there then, and not $n^2 + ${s(p)}n$. Adding $n^2$ is what leads to the claim.`]]],
    extra: ['The number $n$ might be negative'], steps: ['The draft goes from the claim down to something obvious. Each step could be turned round, so the proof goes up again.'] },
  { v: { uvw: 'u', xst: 'x', f: 'f' }, claim: `The map $f(x) = \\frac{x + ${p}}{x - 1}$, for $x \\ne 1$, takes every real value $u \\ne 1$.`, rows: [
    [`Let $u \\ne 1$, and put $x = \\frac{u + ${p}}{u - 1}$. The lower number isn’t $0$.`, [`Let $u$ be any real number, and put $x = \\frac{u + ${p}}{u - 1}$. The lower number isn’t $0$.`, 'One value has to be excluded for this choice', `For $u = 1$ the fraction has no value. The claim says $u \\ne 1$, and here it is needed.`]],
    [`This $x$ may be put into $f$: $x = 1$ would give $u + ${p} = u - 1$, which is impossible.`, [`This $x$ may be put into $f$, because $f$ has a value for every real number.`, 'At one place this map has no value', `At $1$ the lower number is $0$. So it has to be checked that $x$ is not $1$: $u + ${p} = u - 1$ has no solution.`]],
    [`Here $x + ${p} = \\frac{${p + 1}u}{u - 1}$ and $x - 1 = \\frac{${p + 1}}{u - 1}$.`, [`Here $x + ${p} = \\frac{u + ${2 * p}}{u - 1}$ and $x - 1 = \\frac{u + ${p} - 1}{u - 1}$.`, 'The numbers were added to the upper part only', p === 1 ? 'Bring the $1$ to the denominator first: $1 = \\frac{u - 1}{u - 1}$.' : `Bring them to the denominator first: $${p} = \\frac{${p}(u - 1)}{u - 1}$ and $1 = \\frac{u - 1}{u - 1}$.`]],
    `So $f(x) = \\frac{${p + 1}u}{${p + 1}} = u$.`],
    extra: ['The value $u$ was not given in advance'], steps: ['The draft solves $f(x) = u$ for $x$. The proof only shows the result and checks it.'] },
]; };

// ---------- 41: the four checks, also on proofs that hold
const [TY, SC, OR, DE] = ['Types: an element, a set and a map are mixed up', 'Scope: a letter is used outside the place where it lives', 'Order: the deduction runs from the goal to the start', 'Definitions: an everyday word replaces the condition'];
export const B41 = (r) => { const q = int(r, 2, 30), p = int(r, 1, 40); return [
  { v: { S: 'AST', uvwxyz: 'x' }, claim: R`If $S \in \mathcal P(A)$ and $T \in \mathcal P(A)$, then $S \cup T \in \mathcal P(A)$.`, rows: [
    [R`By assumption $S \subseteq A$ and $T \subseteq A$.`, [R`By assumption $S \in A$ and $T \in A$.`, TY, R`An element of the power set is a subset of $A$, not an element of it.`]],
    [R`Let $x \in S \cup T$. So $x \in S$ or $x \in T$, and in both cases $x \in A$.`, [R`As $S \cup T \subseteq A$ has to hold, each $x \in S \cup T$ is in $A$.`, OR, R`$S \cup T \subseteq A$ is the goal. Begin with $x \in S \cup T$ and find out where it lies.`]],
    [R`So $S \cup T \subseteq A$, that is, $S \cup T \in \mathcal P(A)$.`, [R`So this $x$ is in $\mathcal P(A)$, and with it $S \cup T$.`, TY, R`$x$ is an element of $A$. What is an element of $\mathcal P(A)$ is the set $S \cup T$.`]]],
    extra: [SC, DE], steps: ['Letters, order, kinds of things and definitions are all in place.'] },
  { v: { n: 'n' }, claim: `$\\frac{${p}}{n}$ tends to $0$.`, rows: [
    [`Let $\\varepsilon > 0$ be given, and choose an integer $N > \\frac{${p}}{\\varepsilon}$.`, [`Choose an integer $N > \\frac{${p}}{\\varepsilon}$.`, SC, `The letter $\\varepsilon$ has not been introduced. Somebody has to give it before you can choose $N$.`]],
    [`Let $n \\ge N$. Then $\\frac{${p}}{n} \\le \\frac{${p}}{N} < \\varepsilon$.`, [`We want $\\frac{${p}}{n} < \\varepsilon$, so suppose that it holds. Then $n > \\frac{${p}}{\\varepsilon}$.`, OR, `This starts from what is to be shown. Begin with $n \\ge N$ and end with $\\frac{${p}}{n} < \\varepsilon$.`]],
    [`So for every $\\varepsilon > 0$ there is an $N$ as the definition demands, and the limit is $0$.`, [`So the numbers get smaller and smaller, and the limit is $0$.`, DE, `$1 + \\frac{1}{n}$ gets smaller and smaller, too, and tends to $1$. The definition asks for $\\varepsilon$ and $N$.`]]],
    extra: [TY], steps: ['Letters, order, kinds of things and definitions are all in place.'] },
  { v: { S: 'GH', f: 'f', abcuvw: 'ab' }, claim: R`Let $f$ be a homomorphism from a group $G$ to a group $H$. If $a$ and $b$ are in its kernel, then so is $ab$.`, rows: [
    [R`By assumption $f(a) = e$ and $f(b) = e$.`, [R`By assumption $a = f$ and $b = f$ on the kernel.`, TY, R`$a$ is an element of $G$ and $f$ is a map. What is equal is the value: $f(a) = e$.`]],
    [R`So $f(ab) = f(a)f(b) = ee = e$.`, [R`As $f(ab) = e$ has to hold, $f(a)f(b) = e$, and this is true.`, OR, R`$f(ab) = e$ is the goal. Begin with $f(a)f(b)$ and end with $f(ab) = e$.`]],
    [R`This is the condition for $ab$ to be in the kernel.`, [R`The kernel is the innermost part of $G$, and products don’t lead out of it.`, DE, R`“Kernel” is only a name. Its condition is $f(ab) = e$, and this has to be checked.`]]],
    extra: [SC], steps: ['Letters, order, kinds of things and definitions are all in place.'] },
  { v: { n: 'nk' }, claim: `If $${q}$ divides $n$, then $${q}$ divides $n^2 + ${q}n$.`, rows: [
    [`Let $n = ${q}k$ with an integer $k$.`, [`That $${q}$ divides $n$ means that $n = ${q}k$ for some real number $k$.`, DE, `Every $n$ is $${q}$ times a real number: take $k = \\frac{n}{${q}}$. The definition asks for an integer $k$.`]],
    [`Then $n^2 + ${q}n = n(n + ${q}) = ${q}k(n + ${q})$.`, [`Then $n^2 + ${q}n = ${q}j$ with some integer $j$, and so $j = k(n + ${q})$.`, OR, `That such an integer $j$ exists is the goal. Work out $n^2 + ${q}n$ first, and find $k(n + ${q})$ in it.`]],
    `The number $k(n + ${q})$ is an integer, so $${q}$ divides $n^2 + ${q}n$.`],
    extra: [TY, SC], steps: ['Letters, order, kinds of things and definitions are all in place.'] },
  { v: { FHGTUV: 'UV', stuvwxyz: 'x', rd: 'r' }, claim: R`If $U$ and $V$ are open sets of real numbers, then so is $U \cup V$.`, rows: [
    [R`Let $x \in U \cup V$. We may suppose that $x \in U$, as the two sets play the same part.`, [R`Let $x \subseteq U \cup V$. We may suppose that $x \subseteq U$, as the two sets play the same part.`, TY, R`$x$ is a number, an element. Subsets are sets.`]],
    [R`As $U$ is open, some $r > 0$ has $(x - r, x + r) \subseteq U$.`, [R`As $U$ is open, $(x - r, x + r) \subseteq U$.`, SC, R`Nobody has introduced $r$. The definition says: there is some $r > 0$.`]],
    [R`So $(x - r, x + r) \subseteq U \cup V$, and $U \cup V$ is open.`, [R`So $U \cup V$ is even larger and has no closed border, and it is open.`, DE, R`“No closed border” is a picture. The definition asks for an interval round $x$ inside $U \cup V$.`]]],
    extra: [OR], steps: ['Letters, order, kinds of things and definitions are all in place.'] },
  { v: { f: 'f', stuvwxyz: 'st' }, claim: `The map $f(a) = ${q}a + ${p}$ from $\\mathbb{R}$ to $\\mathbb{R}$ is injective.`, rows: [
    [`Let $s$ and $t$ be real numbers with $f(s) = f(t)$.`, [`We want to show that $s = t$. So let $s$ and $t$ be real numbers with $s = t$.`, OR, `$s = t$ is the goal. For “injective” you begin with equal values.`]],
    [`This says $${q}s + ${p} = ${q}t + ${p}$, so $${q}s = ${q}t$.`, [`This says that $s$ and $t$ are elements of $f$, so $${q}s = ${q}t$.`, TY, `A number is not an element of the map. What is known is $f(s) = f(t)$.`]],
    [`Divide by $${q}$: $s = t$. So equal values come only from equal numbers.`, [`On a line different places are clearly different, so $f$ is injective.`, DE, `A picture doesn’t replace the condition: $f(s) = f(t)$ has to give $s = t$.`]]],
    extra: [SC], steps: ['Letters, order, kinds of things and definitions are all in place.'] },
]; };
