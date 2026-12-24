// The proofs of s.js, t.js and u.js, checked against what a sound proof has to say. Written from the mathematics, not from
// the banks. Each entry: a pattern for the claim, the number of lines, and for each line that can go wrong the thing that
// the player must be able to read for it to hold. [i, pattern] means that this line stands on something chosen in line i,
// so it is this line that fails when line i lacks it. A number in place of the patterns: the claim is false, and the proof
// always breaks at that line. The last item says which lines each line needs, for proofs that are also put in order.
// A machine can't judge these proofs. Lines that no pattern speaks of never change, and were read by hand.
import assert from 'node:assert/strict';

const chain = (n) => Array.from({ length: n }, (_, i) => (i ? [i - 1] : []));
/** A false claim with several proofs, each with one line that can't hold: patterns for these lines. */
const at = (...res) => (q) => { const hit = q.lines.map((l, i) => (res.some((re) => re.test(l)) ? i : -1)).filter((i) => i >= 0); assert.equal(hit.length, 1, q.lines.join('\n')); return hit[0]; };
export const TABLE = [
  // 8
  [/primes of the form \$4k \+ 3\$/, 4, { 1: [0, /- 1\$\.$/], 2: /some prime factor/, 3: /divides \$\w \+ 1\$ and \$\w\$/ }],
  [/^No rational number \$\w\$ satisfies/, 4, { 1: /\w\w\^2/, 2: /^If .* If only one/, 3: [0, /lowest terms/] }],
  [/^\$\\sqrt\{\d+\} \+ \\sqrt\{\d+\}\$ is irr/, 4, { 0: /rational\.$/, 1: /2\\sqrt/, 2: /no square/ }],
  // 10
  [/^Some members of a club/, 4, { 1: (l) => /exactly/.test(l[0]) && /is one of those/.test(l[1]), 2: /is one of those/ }],
  [/^There is no set \$\w\$ that has every/, 4, { 1: /\\in \w : /, 2: /has every set as an element/, 3: /exactly when/ }],
  [/^\$\\mathcal P\(\w\) \\subseteq \w\$ holds for no/, 4, { 0: /\\subseteq/, 1: /, so \$\w \\in/, 2: /^With/ }],
  [/be subsets of \$\\\{1, \\dots/, 5, { 2: (l) => /\\notin \w_\w\$\.$/.test(l[0]) && !/_1\$\.$/.test(l[0]), 3: /\\in \w_\w\$, which/, 4: /among them\.$/ }],
  [/^Let every nonempty set have an element/, 4, { 1: /set \$\\\{\w\\\}\$: one of/, 2: /\\\{\w\\\}\$ share no/, 3: /\\in \\\{\w\\\}\$, so/ }],
  // 15
  [/be a union of classes/, 4, { 0: /\\sim/, 1: /some whole class/, 2: /^From/ }],
  [/is a multiple of \$\d+\$\. Then \$\\sim\$ is trans/, 4, { 1: (l) => { const [m, w] = l[1].match(/\+ (\d+)\w \+ (\d+)\w = /)?.slice(1).map(Number) ?? [0, 0]; return m === w + 1; }, 2: /- \w\)\$\.$/, 3: /\\sim \w\$\.$/ }],
  [/let all classes have \$\w\$ elements/, 4, { 0: /classes cover/, 1: /^Two different classes/, 2: /the sizes of the \$(\w)\$ classes add up to \$\|\w\|\$, and \$\|\w\| = (?:\1\w|\w\1)\$/ }],
  [/\\approx\$ be equivalence relations/, 4, { 1: /^If \$\w \\sim/, 2: /lies in/, 3: /is the union of/ }],
  [/exactly one element in \$\[0, 1\)\$/, 4, { 1: [0, /\\le \w\$\.$/], 2: /- \w\$ is an integer/, 3: /-1 </ }],
  // 16
  [/^Every nonempty finite subset .* has a minimal/, 4, { 0: /not minimal, choose/, 2: /is finite/, 3: /So there is one/ }],
  [/larger of the two\. Then/, 4, { 0: /upper bound\.$/, 2: /no upper bound/ }],
  [/holds exactly when \$\w\(\w\) \\preceq/, 4, { 2: /from right to left/, 3: /antisymmetric/ }],
  [/implies \$\w\(\w\) \\preceq \w\(\w\)\$\. If \$\w\$ is bijective/, 4, at(/^Then \$\w \\preceq \w\$, and so/, /, so does \$\w\^/, /backwards/)],
  [/^Order the positive integers by “divides”/, 5, { 1: /\\mid \w\$\.$/, 2: /0 \\le \w </, 4: /= 0\$ and/ }],
  [/^Order pairs of positive integers like words/, 5, { 2: [1, /that begin with/], 3: /< \w\$, or/ }],
  // 17
  [/^\$2\^\w > \w\^2\$ for every/, 5, { 2: /2\w\^2\$\.$/, 3: /2\w \+ 1/ }],
  [/< 2\^\w\$ for every/, 5, { 2: /= \w_\{\w\+1\} \+ \w_\w </, 3: /3 \\cdot/, 4: [0, /\$\w = 2\$/] }],
  [/^A board with/, 5, { 3: /other three/, 4: (l) => /whichever/.test(l[1]) && /each quarter/.test(l[4]) }],
  // 19
  [/^The set of all polynomials/, 4, { 1: [0, /size \$\w \+ \|/], 2: /those of size/ }],
  [/^No map \$\w: \\mathcal P\(\w\) \\to \w\$ is inj/, 5, { 2: [1, /\\notin \w\$\. Put/], 3: /some \$\w\$ has/, 4: /injective\.$/ }, chain(5)],
  [/be functions from the positive integers/, 5, { 1: /^(?!.*all functions)/, 3: [1,/\+ \\dots \+ \w_\w\(\w\)\$\.$/], 4: /\(\w\)\$\.$/ }, [[], [0], [], [1, 2], [3]]],
  [/The infinite subsets of \$\w\$ cannot/, 4, { 1: /by the sum/, 2: /in turns/, 3: /Cantor/ }, [[], [], [0, 1], [2]]],
  [/be the union of the sets .* map onto/, 4, { 1: /elsewhere/, 2: /already reaches/, 3: /from \$(\w)\$ to \$\\mathcal P\(\1\)/ }, chain(4)],
  [/be a set of pairs from/, 6, { 1: /\\notin \w\$\.$/, 3: /\\in \w\$\.$/, 5: /none of the/ }, [[], [0], [1], [0], [3], [2, 4]]],
  // 20
  [/^If \$\w_n \\to \w\$ with \$\w \\ne 0\$/, 5, { 1: /- \w\| < \\frac/, 3: /\\frac\{\|\w_n - \w\|\}\{\|\w_n\|\|\w\|\} </, 4: [2, /\w\^2\}\{2\}\$\.$/] }],
  [/^If \$\w_n \\to \w\$ and \$\w_n \\to \w\$, then \$\w_n\w_n \\to/, 4, { 0: /is bounded/, 1: /\) \+ \w\(/, 2: /\+ 1\)\}\$\.$/ }],
  [/^Let \$\w_n \\le \w_n \\le \w_n\$ for every/, 3, { 0: /^Let \$\\varepsilon/, 1: /\\le \w_n \\le \w_n </ }],
  [/\\sqrt\{x\}\$ is continuous at every/, 5, { 1: [0, /smaller of/], 2: /\\sqrt\{x\} \+/, 4: [0, /\\varepsilon\\sqrt/] }, chain(5)],
  [/\\frac\{1\}\{x\}\$ is continuous at every/, 5, { 2: (l) => /of \$\\frac\{\|\w\|\}\{2\}/.test(l[0]) && /we have \$\|x\|/.test(l[2]), 4: [0, /\^2\}\{2\}\$\.$/] }, chain(5)],
  [/then \$\w\(\w\(x\)\)\$ is continuous/, 4, { 1: /continuous at \$\w\(\w\)\$, some/, 2: /whenever/, 3: [2, /< \\eta/] }, chain(4)],
  [/for rational \$x\$ and .* for irrational/, 5, { 2: /\) = 0\$, so/, 3: [0, /\}\{2\}\$, and/], 4: /continuous at/ }, [[], [0], [1], [1], [2, 3]]],
  // 21
  [/^Let \$\w\$ and \$\w\$ be subgroups of a group\. If/, 5, { 1: /\\cup \w\$\.$/, 2: /= (\w)\^\{-1\}\(\1\w\)/, 3: /= \(\w(\w)\)\1\^\{-1\}/ }],
  [/have no common factor\. If \$\w\^\w = e/, 3, { 0: /\$ and \$\w\$ with/, 1: /= \(\w\^\w\)\^\w\(\w\^\w\)\^\w\$/, 2: /are \$e\$, so \$\w = e/ }],
  [/be a nonempty finite subset of a group/, 4, { 1: /is finite/, 2: /^Cancel/, 3: /^If/ }],
  [/that commute with every element of/, 3, { 1: (l, q) => l[0].endsWith(`$${q.claim.match(/of a group \$(\w)\$/)[1]}$.`) && /, so \$\w\w \\in/.test(l[1]), 2: /^Multiply/ }],
  [/^If \$\(\w\w\)\^\w = e\$ in a group, with/, 3, { 0: /^Shift.*\^\{\w\+1\}/, 1: (l, q) => { const [a, b] = q.claim.match(/\((\w)(\w)\)/).slice(1); return l[1].includes(`side is $${b}${a}$`); } }],
  // 22
  [/be continuous\. Then the set \$\w\$ of all/, 3, { 1: /\(\(0, /, 2: /preimage/ }],
  [/be closed, \$\w_\w \\in \w\$ for every/, 4, { 1: /the rest is open/, 2: /^From.*\)\$\.$/ }],
  [/\(\w\) = 0\$ for every rational/, 5, { 2: /is open/, 3: /some rational/, 4: [1, /does not contain/] }],
  [/^In a metric space, any two points/, 4, { 2: (l) => /radius \$\\frac/.test(l[1]) && /then \$\w \\le/.test(l[2]) }],
  // 23
  [/any two different great circles/, 4, { 0: /^A great/, 1: /a line/, 2: /two opposite/ }],
  [/a convex polygon with \$\d+\$ corners/, 4, { 0: (l, q) => Number(l[0].match(/into \$(\d+)\$/)[1]) === Number(q.claim.match(/with \$(\d+)\$/)[1]) - 2, 1: /minus \$\\pi/, 3: /\d\\pi\$\.$/ }],
  [/^In the plane with polar/, 3, { 0: /r\^2d/, 1: (l) => l[1].match(/ds = (\d+)d/)[1] === l[1].match(/r = (\d+)\$/)[1], 2: /2\\pi\$, so/ }],
  [/keeps all angles and all areas/, 5, { 1: /multiplied by/, 3: /^Curvature/, 4: /\\frac/ }],
  [/^If a surface shaped like a torus/, 4, { 1: /V = 1/, 2: /whole piece/, 3: /somewhere/ }],
  // 24
  [/points in common with the curve/, 4, { 0: /at most/, 2: /= 0\$\.$/, 3: /of the line/ }],
  [/^Let \$\w\$ be rational\. The line/, 4, { 1: /\w\^2\(x \+ 1\)\)/, 2: /\{1 - /, 3: /so is/ }],
  [/be the set of all \$\w \+ \w\$ with/, 4, { 0: /and \$\w \\subseteq/, 1: /by the first line/, 2: /\\cap/ }],
  [/^Through five points/, 5, { 1: /shared no piece/, 2: /is a line/, 3: /at most two of the five points\. / }],
  // 25
  [/^Exactly one real number/, 4, { 0: /^Put/, 2: /= 0\$\.$/, 3: /- \w = 0/ }],
  [/are real and \$\w\^3 = \w\^3/, 4, { 0: /one of the two factors/, 2: /two squares/, 3: /only if both/ }],
  [/^Between any two real numbers/, 4, { 0: /> \\frac/, 2: /\\le \w\w \+ 1/, 3: [1, /smallest/] }],
  [/^If \$\w \+ \w\$ is irrational, then/, 4, { 0: /if \$\w\$ and \$\w\$ are both/, 2: /\w\w \+ \w\w/ }],
  [/^The larger of two real numbers/, 3, { 0: /^If \$\w (?!\\ge 0)/, 1: /\$\w < (\w)\$, then .* = \1 - /, 2: [0, /\\ge/] }],
  [/people you can form/, 5, { 1: /for some/, 3: /there are \$\w\$ pairs/ }],
  [/divides \$\w\$ but not \$\w\$, then/, 4, { 0: /\+/, 1: /^Then \$\w = \w(\w)\$ and \$\w \+ \w = \w(?!\1)\w\$/ }],
  [/from pairs of integers to integers/, 4, { 1: /-\w\$\. These/, 2: [1, /= 2\w\$/], 3: (l) => /any integer/.test(l[0]) && /value of \$\w\$\.$/.test(l[3]) }],
  [/\\ne 0\$ is rational and/, 4, { 0: /\$ and \$\w\w = /, 1: (l) => l[1].match(/^As \$(\w)/)[1] === l[0].match(/^Let \$(\w)/)[1], 2: (l) => { const [, a, b, c, d] = l[0].match(/= \\frac\{(\w)\}\{(\w)\}\$ and .* = \\frac\{(\w)\}\{(\w)\}\$/); return l[2].includes(`\\frac{${c}}{${d}} \\cdot \\frac{${b}}{${a}} = `); } }],
  [/^If \$\w\$ and \$\w\$ are open sets of real numbers, then so is \$\w \\cap/, 4, { 2: (l) => /\\cap/.test(l[0]) && /^Some/.test(l[2]), 3: /smaller/ }],
  // 28
  [/^Let \$\w\$ be a finite set of at least/, 4, { 2: [0, /smallest/], 3: (l) => !/nearest/.test(l[1]) && /uniformly/.test(l[3]) }],
  [/^Let \$\w\$ be the set of all \$\\frac\{\d+\}\{n\}\$/, 4, at(/smaller than all these/, /smallest of all/, /^A map that is continuous at every/)],
  [/are uniformly continuous on .* then so is/, 4, { 1: /some \$\\delta_2/, 3: (l) => /for all \$\w, \w\$/.test(l[0]) && /smaller/.test(l[2]) }],
  [/^If \$\w\$ is uniformly continuous on \$\(0, 1\)/, 4, { 0: /for all \$\w, \w\$/, 2: /\+ 1/, 3: /^The largest/ }],
  [/for each real \$\w\$, and let each/, 4, at(/^Choose \$N\$/, /largest of the numbers/, /^As \$\w\$ was any/)],
  [/uniformly on \$\\mathbb\{R\}\$, and let each/, 4, { 1: /, some \$/, 2: /1 \+ \w\$ for/, 3: /so \$\w\$ is bounded/ }],
  [/^A finite table has/, 4, { 1: /at most \$\w\(/, 2: [0, /any column/], 3: /holds for/ }],
  [/from some place on\.$/, 4, (q) => (/of integers/.test(q.claim) ? { 1: [0, /frac12/], 2: /^Both/, 3: /\\ge N\$\.$/ } : at(/^So for \$n \\ge N\$ we/, /larger than all/, /does not tend/)(q)), chain(4)],
  [/uniformly on each of the sets/, 4, { 0: /all \$\w \\in/, 2: [1, /largest/], 3: /uniform\.$/ }],
  [/be differentiable on/, 4, { 1: /between them/, 2: [0, /\{\d+\}\$\.$/], 3: /continuous\.$/ }],
  // 30
  [/^\$\|\w\w\| = \|\w\|\|\w\|\$ for all/, 4, { 1: /> 0\$ and/, 2: /\\le 0\$ and/, 3: [2, /just one/] }],
  [/^If just one of the integers/, 4, at(/makes no difference/, /is odd as well/, /^An odd number plus/)],
  [/\+ 1\)\(\w \+ 2\)\$ is a multiple of \$3\$ for every/, 4, { 0: /\$2\$/, 1: /\+ 2 =/, 3: /is one\.$/ }],
  [/^If \$\(\w - \d+\)\(\w - \d+\) < 0/, 4, { 0: /^A product.*only if/, 1: /\d < \w < /, 2: /impossible/ }],
  [/\\lfloor \w \\rfloor\$ be the largest/, 4, { 0: /0 \\le/, 1: /2\w\$\.$/, 3: [2, /\\ge/] }],
  [/^Among any three integers/, 4, { 0: /two of the three/, 1: /are \$2(\w)\$ and \$2(?!\1)\w\$/, 2: /\+ 1\)\$\.$/ }],
  [/then \$\w \\cup \w \\subseteq \w \\cup \w\$/, 4, { 1: (l) => l[1].match(/, \$\w \\in (\w)\$, and/)[1] === l[1].match(/\\subseteq (\w)\$, /)[1], 2: /at once/, 3: /inclusion is/ }],
  [/^\$\\sum_\S+ \\sum_/, 4, { 0: /^For a fixed \$(\w)\$.*= \1 \\sum/, 1: /this is \$\w \\sum/, 2: /name of/ }],
  [/^If \$\w \\times \w \\subseteq \w \\times \w\$, then/, 4, at(/^Choose some/, /for some \$\w\$\.$/, /is false, too/)],
  [/Then \$\w\(-\w\) = -\w\(\w\)\$ for all/, 3, { 0: /so \$\w\(0\) = 0/, 1: /^Now let/, 2: /= -\w\(\w\)\$\.$/ }],
  [/divides \$\w\$ and \$\w\$ divides \$\w\$, then \$\w\w\$/, 4, { 0: /^For this/, 1: /and \$/, 2: /= \w(\w)\((\w)\w\) \+ \w\2\(\1\w\)/ }],
  [/^There are irrational positive/, 4, { 1: /= \\sqrt2\$ and \$\w = \\sqrt2/, 2: /\\cdot/, 3: /^One of/ }],
  [/^(?!.*be connected).*Then \$\w\$ is constant\.$/, 4, { 0: /any integer/, 1: /\)\^2\}\{\w\^2\}\$\.$/, 2: /\w \\cdot/, 3: /every/ }],
  // 32
  [/Then the values of \$\w\$ form/, 4, { 1: /= \w\((\w)\)\$ and \$\w = \w\((?!\1)\w\)/, 2: /^Then/, 3: /\^\{-1\} = \w\(\w\)\^\{-1\}/ }],
  [/Then its inverse map/, 3, { 0: /= \w\^\{-1\}\(/, 1: /^As \$\w\$ is/, 2: (l) => l[2].match(/= (\w\w) =/)[1] === l[1].match(/\w\((\w\w)\) = /)[1] }],
  [/be the order of \$\w \\in/, 4, { 0: /e\$\.$/, 1: /0 \\le/, 3: /^As \$\w\$ is the order of \$\w\(/ }],
  [/Then \$\w\(\w\) = \w\w\$ for every integer/, 4, { 0: /1 \+ \\dots/, 1: /^For \$\w = 0\$, \$\w\(0\) = /, 2: /0 = / }],
  [/^Let \$\w\$ be a finite group/, 3, { 0: /some/, 1: /= 0\$ and/, 2: /= 0\$\.$/ }],
  [/be continuous and \$\w\$ connected\. Then the set/, 4, { 0: /point of/, 1: /are open\.$/, 2: /^Every/ }],
  [/be square matrices of one size, and let/, 3, { 0: /keeps products/, 1: /det \w\$\.$/, 2: /= 1\$, so/ }],
  [/keeps all distances/, 3, { 0: /\(\w\) = /, 1: /= 0\$\.$/, 2: /so \$\w = \w\$\.$/ }],
  [/be linear and not \$0\$/, 4, { 0: /with/, 2: /\\frac/, 3: /of \$\w\$\.$/ }],
  // 29
  [/^Call a sequence \$\w_n\$ bounded/, 3, { 1: [0, /\| \\le .*\| \\le/], 2: (l) => /^Choose/.test(l[0]) && /is bounded\.$/.test(l[2]) }],
  [/is \$\w \+ \w\$ with \$\w\(-/, 4, { 1: /\\frac/, 2: /-\w\(\w\)\$\.$/, 3: /\{2\w\(\w\)\}/ }],
  [/^Call a set of points in the plane convex/, 4, { 1: (l) => /\\cap/.test(l[0]) && !/is all of/.test(l[1]), 3: /^So [^.]* is convex\.$/ }],
  [/a period of/, 4, { 1: (l) => /every/.test(l[0]) && /rule at \$\w - \w\$: \$\w\(\w\) = /.test(l[1]), 3: /period\.$/ }],
  // 31
  [/^\$\\mathcal P\(\w \\cup \w\) \\subseteq/, 4, at(/^Every element/, /^The union of a/, /are in both sets/)],
  [/^\$\(\w \\times \w\) \\cup/, 4, { 1: /\\cup/, 2: /again/, 3: /side\.$/ }],
  [/is in all the sets/, 4, { 2: /and \$\w \\notin/, 3: (l) => /arbitrary/.test(l[1]) && /1\$\.$/.test(l[3]) }],
  [/\\cap \w\$ and \$\w \\cup \w = \w \\cup \w\$, then/, 4, { 1: /\\cap/, 2: /\\cup/, 3: /exchanged/ }],
  [/\\setminus \w = \w \\setminus \w\$, then/, 4, { 1: /\\notin/, 2: / or /, 3: /in \w\$\.$/ }],
  // 33
  [/be a map on the classes|is a map on the classes/, 4, { 0: /an integer/, 1: /times/, 3: /is a map\.$/ }],
  [/products of classes in/, 4, { 0: /^Let.*put/, 1: (l) => { const [, n, a, b] = l[0].match(/put \$(\w) = (\w)\^\{-1\}(\w)/); return l[1].startsWith(`Then $${b}${a}${n} = `); }, 2: /same class: / }],
  [/is a bijective map from \$\\mathbb\{Z\}_\{\d+\}\$ to itself/, 4, { 0: /^If \$\[\w\] =/, 1: /divides/, 2: /no common/, 3: /finite/ }],
  [/be cut into pieces/, 4, { 0: /only one/, 1: /\\in \[/, 2: /This piece/ }],
  [/both normal in/, 5, { 2: /\(\w\w\w\^\{-1\}\)/, 3: (l, q) => l[3].startsWith(`As $${q.claim.match(/\\subseteq (\w)\$/)[1]}$`), 4: /is one of/ }, [[], [], [1], [1], [0, 2, 3]]],
  [/are powers of one class/, 4, { 0: /\$\w = \w\^\w\w\$/, 1: /^As \$\w\$ commutes/, 2: (l) => { const [, z, y] = l[2].match(/^As \$(\w)\$ and \$(\w)\$/), Z = l[0].match(/with \$(\w), (\w) \\in/).slice(1); return Z.includes(z) && Z.includes(y); }, 3: /^So [^,]*, \w \\in \w\$\.$/ }, [[], [0], [0], [1, 2]]],
  [/\\mapsto \(\[\w\]_\w, /, 4, { 0: /^If \$\w\w\$ divides/, 2: /no common/, 3: /elements/ }, chain(4)],
  [/give \$\w\w \\sim \w\w\$/, 5, { 0: /So \$\w\(/, 3: (l) => { const [, a, s, b, t] = l[0].match(/elements \$(\w) \\sim (\w)\$ and \$(\w) \\sim (\w)\$/); return new RegExp(`^As \\$\\w\\(${a}\\) = \\w\\(${s}\\)\\$ and \\$\\w\\(${b}\\) = \\w\\(${t}\\)`).test(l[3]); }, 4: /\\sim \w\w\$\.$/ }, [[], [0], [0], [0], [1, 2, 3]]],
  // 34
  [/^Nodes are joined by edges/, 4, { 1: /Otherwise/, 2: /walk stops\.$/, 3: /no other/ }],
  [/^A tree with \$\w \\ge 1\$ nodes/, 5, { 1: /- 1\$ edges/, 3: [2, /just one edge/], 4: /^With the edge/ }],
  [/^Words are built/, 4, { 1: /it is all of/, 2: /behind it/, 3: /build\.$/ }],
  [/^Let \$\w\(1\) = 0\$/, 4, at(/its value already/, /in the long run/, /for every odd/)],
  [/^Every integer \$\w \\ge 1\$ is a sum/, 5, { 2: /a sum/, 3: [0, /largest/], 4: /of \$2\$\.$/ }],
  [/^If a prime \$\w\$ divides/, 5, { 1: /is a prime/, 2: /\$ and \$/, 3: /= \w\w\w \+ \w\w\w\$\.$/, 4: /both terms/ }, chain(5)],
  [/^Let \$\w\$ be a nonempty set of integers/, 5, { 1: /^From/, 3: /, also \$\w = /, 4: /multiple of/ }, chain(5)],
  [/exactly \$\w\$ different powers/, 5, { 1: /against/, 2: /0 \\le \w < \w\$\.$/, 3: /= \(\w\^\w\)\^\w/, 4: /exactly \$\w\$\.$/ }, [[], [0], [], [0, 2], [1, 3]]],
  [/exactly one way as/, 5, { 1: [0, /largest/], 2: /\\le \w\$\.$/, 3: /even/ }, [[], [0], [0], [2], [1, 3]]],
  // 35
  [/\\le \\dots\$ and the/, 4, { 0: /least upper/, 1: /> \w - /, 2: /^For \$n \\ge N\$/ }],
  [/< 0 < \w\(b\)/, 4, { 0: /least upper/, 1: /a little/, 2: /a little/ }],
  [/are a Cauchy sequence\.$/, 4, at(/^Every term/, /^This is the definition/, /^As .* some \$N\$ has/)],
  [/for every rational \$\w\$\. Then/, 4, { 0: /^Let \$\w\$ be real\. Choose/, 1: /\\to/, 2: /one sequence/ }],
  [/^Every Cauchy sequence \$\w_\w\$ is bounded/, 4, { 0: /some/, 1: /\+ 1\$\.$/, 2: /of the \$N\$/ }, [[], [0], [0], [1, 2]]],
  [/\\frac\{1\}\{2\^\w\}\$ for every \$\w\$, then/, 4, { 1: /the way/, 2: /than \$\\frac\{2\}/, 3: /N\$\.$/ }, [[], [0], [0], [1, 2]]],
  [/be a Cauchy sequence\. For every/, 4, { 3: (l) => /for all \$\w, \w/.test(l[1]) && /\w \\ge N/.test(l[2]) }, chain(4)],
  // 36
  [/\^p \\equiv/, 4, { 0: /^Multiply/, 1: /^So \$\w_k \\cdot/, 2: /^All factors/, 3: /modulo/ }],
  [/^If \$\w\^2 \\equiv 1/, 4, at(/divides the product/, /^Only one/, /^A product is/)],
  [/elements of a commutative ring/, 4, { 0: /^Multiply/, 1: /\$ or \$/, 2: /term is/ }],
  [/^For all square matrices/, 4, at(/two terms in the middle/, /^The second part/, /^The order of the factors/)],
  [/\\equiv 1 \\pmod\{\w\}\$ for some/, 4, { 1: /^So \$\w\w - /, 2: /both/, 3: /impossible\.$/ }],
  // 37
  [/be compact and \$\w \\subseteq \w\$ closed/, 4, { 1: /^Let/, 2: /these sets/, 3: /without/ }],
  [/are compact subsets of/, 4, { 1: /finitely many of them/, 2: [0, /\\cup/], 3: /^Both/ }],
  [/be points of \$\w\$\. Then some/, 5, { 0: /only finitely/, 2: /is compact/, 3: /finitely many balls/, 4: /many \$n\$/ }, chain(5)],
  [/^Let \$\w\$ be compact in a metric space, and/, 4, { 2: /^(?!.*of all)/, 3: (l) => /intersection/.test(l[2]) && !/everything/.test(l[3]) }, chain(4)],
  [/be nonempty closed sets, and/, 5, { 0: /^Suppose/, 2: /some \$\w_n\$\. So/, 3: /grow/ }, [[], [0], [0], [1, 2], [3]]],
  [/^Let \$\w\$ be compact and not empty, and/, 5, { 1: /continuous/, 2: /some \$n/, 4: [3, /largest/] }, [[], [0], [0], [1, 2], [3]]],
  // 38
  [/^Let \$x\$ and \$y\$ be two smooth/, 3, { 0: /chain rule/, 1: /= 1\$/, 2: /exactly when/ }],
  [/^The set of all \$\(x, y, z\)\$ with/, 4, { 1: /\(0, 0, 0\)/, 2: /not in/, 3: /points\.$/ }],
  // 39
  [/^Let \$V\(J\)\$ be|^Let \$V\(\w\)\$ be the set of common zeros/, 4, { 0: /^At a point of \$\w\$/, 1: /\\subseteq/, 2: /fewer/ }],
  [/^Call a subset of \$\\mathbb\{C\}\$ open/, 3, { 0: /^Outside/, 1: /only finitely/, 2: /empty\.$/ }],
  [/form a maximal ideal/, 4, { 0: /products\.$/, 1: /constant/, 2: /ideal in question\. So/, 3: /field, / }],
  [/^The map \$\w \\mapsto \(\w\^2, \w\^3\)/, 4, { 1: /bijective/, 2: /never/, 3: /back \$\w\$\.$/ }],
  // 40
  [/^The equation .* has exactly one real solution/, 4, { 1: /^So only/, 2: /none/, 3: /left side/ }],
  [/\w\^2 \+ 1\}\$ tends to \$0\$/, 4, { 1: /1\} </, 2: [0, /> \\frac/], 3: (l) => l[3].endsWith('N$.') }],
  [/\w < 2\w\^2\$ for every integer/, 3, { 0: /positive/, 1: /> \d*\w\$\.$/, 2: /^Add/ }],
  [/takes every real value/, 4, { 0: /\\ne 1/, 1: /impossible/, 2: /\{\d+\w\}\{\w - 1\}\$ and .*\{\d+\}\{/ }],
  // 41
  [/then \$\w \\cup \w \\in \\mathcal P/, 3, { 0: /\\subseteq/, 1: /^Let/, 2: /\\subseteq/ }],
  [/^\$\\frac\{\d+\}\{\w\}\$ tends to \$0\$/, 3, { 0: /^Let/, 1: /\\ge N/, 2: /definition/ }],
  [/are in its kernel, then/, 3, { 0: /= e\$ and/, 1: /^So/, 2: /condition/ }],
  [/^If \$\d+\$ divides \$(\w)\$, then \$\d+\$ divides \$\1\^2 \+ \d+\1\$\.$/, 3, { 0: /integer/, 1: /= \w\(\w \+ \d+\) =/ }],
  [/open sets of real numbers, then so is \$\w \\cup/, 3, { 0: /\\in/, 1: /some/, 2: /\\subseteq/ }],
  [/^The map \$f\(a\)|^The map \$\w\(a\) = \d+a/, 3, { 0: /\(\w\) = /, 1: /This says \$/, 2: /^Divide/ }],
];
TABLE.push( // the second helping, for the levels that still had few proofs
  [/^The strictly increasing sequences/, 5, { 2: [1, /\w\(\w \+ 1\) = \w\(\w\) \+/], 3: (l) => /\+ \w_\{\w ?\+ ?1\}\(\w \+ 1\)/.test(l[1]) && /none of/.test(l[3]), 4: /no list/ }, [[], [0], [1], [1], [2, 3]]],
  [/Then \$\w\$ is positive on a whole/, 4, { 1: /, some \$/, 2: (l) => /\\frac/.test(l[0]) && / - \\varepsilon/.test(l[2]), 3: /between/ }, chain(4)],
  [/Then \$\\sup/, 4, { 0: /^Fix one \$\w \\in \w\$\. As/, 1: /\\le \w\$\.$/, 2: /arbitrary/, 3: /\\le \\inf/ }],
  [/has \$\w\$ elements, then \$\w\^\w \\in/, 4, { 1: /neutral/, 2: /= \w\^\w\w\$\.$/, 3: /\\in \w\$\.$/ }, [[], [0], [0], [1, 2]]],
  [/with exactly two classes/, 5, { 0: /at once/, 1: /exactly/, 2: /so \$\w\w\^\{-1\} = /, 3: (l) => { const [, h, k] = l[2].match(/so \$(\w)\w\^\{-1\} = (\w)\$/); return l[3].includes(`= ${h}^{-1}${k}$`); } }, [[], [0], [0], [2], [1, 3]]],
  [/added to itself some/, 5, { 0: /gives \$\[\w\w\]\$/, 1: /integer\.$/, 3: /for this/, 4: /exactly when/ }, [[], [], [], [], [0, 1, 2, 3]]],
  [/^Let \$\w\$ be the least positive common multiple/, 4, { 0: /0 \\le/, 1: /= \w - \w\w\$/, 2: /common multiple/, 3: /divides \$\w\$\.$/ }, chain(4)],
  [/least possible integer/, 4, { 1: /- \w \\cdot/, 2: / < \w\$, this is against/, 3: /divides/ }, chain(4)],
  [/Then \$\\frac\{1\}\{\w_n\}\$ is a Cauchy/, 4, { 1: /\|\|/, 2: /\}\{\w\^2\}/, 3: [0, /\w\^2\$ for all/] }, [[], [], [1], [0, 2]]],
  [/infinitely many positive and infinitely/, 4, { 1: /for which/, 2: /at most/, 3: /\\to 0/ }, chain(4)],
  [/be the larger of \$\w_n\$ and/, 4, { 0: /\|(\w)_m - \1_n\| < \\varepsilon\$ and \$\|(\w)_m - \2_n\|/, 1: /exchange/, 2: /\\le \w_m/ }, chain(4)],
  [/^Let open sets cover a compact set/, 4, { 1: /is compact/, 2: /finitely/, 3: (l) => /\$2\w_/.test(l[0]) && /smallest/.test(l[2]) }, chain(4)],
  [/be continuous and bijective, \$\w\$ compact/, 4, { 0: /subset of a compact/, 1: /to compact sets/, 2: /every compact/, 3: /under \$\w\^\{-1\}/ }, chain(4)],
);
TABLE.push( // the proofs of w.js
  // 19
  [/^Let \$\w\$ and \$\w\$ have no common element, and/, 5, { 1: /at most/, 2: (l) => { const [, a, b] = l[2].match(/\\in (\w)\$ stops in \$(\w)\$/); return a !== b; }, 3: /the chain of \$\w\(\w\)\$ stops/, 4: /Otherwise/ }],
  [/^Every nonempty open set \$\w \\subseteq/, 5, { 0: /is open\.$/, 1: /^Open/, 2: /^If \$I/, 3: /Choose a/, 4: /^Different/ }],
  [/is not in this list\.$/, 4, { 0: /three/, 2: [1, /a closed interval/], 3: /no list has/ }],
  [/can be listed and \$\w\$ can’t\. Then/, 5, { 0: /Otherwise/, 1: /infinitely many/, 2: /^\$\w \\cup \w\$ and/, 4: (l) => /for \$\w \\in \w \\cup/.test(l[3]) && /is bijective\.$/.test(l[4]) }],
  [/is not continuous can be listed/, 4, { 0: /least upper/, 1: /^If/, 2: /\\le \w_\w\$\. So the/, 3: /^Choose/ }],
  [/^Let \$\w\$ be a set of open discs/, 4, { 0: /contains a point/, 1: /share no point/, 2: /pairs/, 3: /^Put/ }],
  // 20
  [/uniformly\. Then \$\w\$ is continuous\.$/, 5, { 1: /uniformly/, 2: /continuous at/, 3: /\+.*\+/, 4: /continuous at/ }],
  [/Then \$\w\(\w\) = \w\(1\)\w\$ for every real/, 4, { 0: /= n\w\(/, 1: /this gives \$\w\w\(\w\) = /, 2: /\\to \w\(\w\)\$\.$/, 3: /\w\(1\)\w\$\.$/ }],
  [/in lowest terms .* is continuous at every irr/, 5, { 1: /fractions/, 2: /some/, 3: /If \$\w\$ is irr/, 4: /it isn’t/ }],
  [/then the averages/, 4, { 0: / Some /, 1: /\|\w_N\|\$/, 2: /\{n - N\}/, 3: /^Choose/ }],
  [/infinite subsequence that never/, 5, { 1: /\\ge/, 3: /So some/, 4: (l) => /finitely/.test(l[2]) && /in the second/.test(l[4]) }],
  [/^If every subsequence/, 4, { 1: (l) => /for some \$\\varepsilon/.test(l[1]) && /infinitely/.test(l[1]), 2: /it has a/, 3: /all its/ }],
  [/for some \$\w\$ in \$\[0, \\frac12\]\$/, 4, { 0: /\\le \\frac12/, 1: /= \w\(1\) - \w\(0\) = 0/, 2: / or /, 3: /^In either case \$\w\(/ }],
  // 33
  [/smallest prime that divides/, 5, { 1: /, then \$\w\$ fixes/, 2: /to a group/, 3: /just once/, 4: /^As/ }],
  [/onto \$\w\/\w\$, and its kernel/, 4, { 0: /\\subseteq/, 1: (l) => { const [, a, b] = l[1].match(/\$\((\w)\w\)\(\w\w\) = .*= \((\w)\w\)\(\w\w\)\$/); return a === b; }, 2: /surjective/, 3: /consists of the classes/ }],
  [/that share only the element/, 4, { 1: /is normal/, 2: /is normal/, 3: /\w\w = \w\w\$\.$/ }],
  [/with \$p\^2\$ elements is commutative/, 5, { 0: / or /, 2: /powers/, 3: /\{\w\+\w\}/, 4: /contradicts/ }],
  [/from the classes to the circle/, 4, { 0: /integer/, 1: /Then both/, 2: /is an integer/, 3: /some real/ }],
  [/\\mathbb\{Q\} \\to \\mathbb\{Z\}/, 4, { 1: /= \w\w\(\\frac/, 2: /divides \$\w\$\.$/, 3: /^Only/ }],
  [/be the set of all products/, 4, { 1: /^(?!.*= e)/, 2: /and \$\w = \w\w\$/, 3: /^(?!.*subgroup)/ }],
  // 34
  [/be no square\. Then/, 5, { 1: /largest/, 2: /\w\(\\sqrt/, 3: /\\cdot/, 4: /smaller/ }],
  [/Then \$\w\w\$ has the order/, 5, { 0: /^As/, 2: /no common/, 3: /divides \$\w\$, again/, 4: /the order/ }],
  [/be a prime that doesn’t divide the integer/, 4, { 0: /divides \$\w - \w/, 1: /some order/, 2: /\w\^\{p-1\} \\equiv \(/, 3: /doesn’t/ }],
  [/is a product of primes in only one way/, 4, { 0: /smallest/, 1: /some/, 2: /two different ways/, 3: /no number/ }],
  [/any two such numbers differ/, 4, { 0: / \+ /, 2: (l, q) => { const [, r, m] = q.claim.match(/\\equiv (\w) \\pmod\{(\w)\}/), [, a, b] = l[1].match(/= (\w)\w(\w) \+/); return a === r && b !== m; }, 3: /\$\w\w\$ divides/ }],
  [/^Let all elements of a group be powers/, 4, { 0: /\\ge 1\$ with/, 1: /0 \\le/, 2: /product/, 3: /all elements/ }],
  [/= 3\w\^2\$\.$/, 4, { 1: /^On/, 2: /^So \$9/, 3: /</ }],
  [/^Let \$p\$ be an odd prime/, 4, { 0: /exactly one \$\w\$ from/, 1: /and \$\w = p/, 2: /from \$2\$/, 3: /\\equiv -1\$\. So/ }],
  [/^Let \$\w \\ge 2\$\. If \$2\^/, 4, { 0: /Let \$\w = /, 1: /\^\w - 1\$\.$/, 2: /\\dots/, 3: /is no prime\.$/ }],
  // 37
  [/^Let \$\w\$ be compact, let \$/, 5, { 1: /is continuous/, 2: /^For each/, 3: /grow/, 4: /uniformly/ }],
  [/^Let \$\w_n\$ be continuous on \$\(0, 1\)\$/, 5, at(/^So finitely many/, /largest of all these/)],
  [/none of which contains an interval/, 4, { 0: /closed\. So/, 2: (l) => /^\$\w_1\$ isn/.test(l[1]) && /^Closed/.test(l[2]), 3: /^For each/ }],
  [/be a compact set in a metric space and/, 5, { 1: /\$\w\$ is compact/, 2: /finitely/, 4: (l) => /within \$2/.test(l[0]) && /before/.test(l[4]) }],
  [/^In a metric space let/, 4, { 0: /closed set/, 1: /is compact/, 3: (l) => /smallest/.test(l[2]) && /> \w_\w \\ge/.test(l[3]) }],
  [/be connected, and let/, 4, { 1: /open: for \$/, 2: /For \$/, 3: /is constant/ }],
  [/be a compact metric space, and let/, 4, { 0: /is compact, and/, 2: /\{m-n\}\) \\ge/, 3: /^So no/ }],
);
export const seen = new Map();
const failing = (L, q) => { if (typeof L === 'number') return L; for (let j = 0; j < q.lines.length; j++) { const p = L[j]; if (p && !(typeof p === 'function' ? p(q.lines, q) : Array.isArray(p) ? p[1].test(q.lines[p[0]]) : p.test(q.lines[j]))) return j; } return -1; };
/** Is this one of the new proofs? If so, check it here. */
export function fresh(q) {
  if (!q.claim || !q.lines) return false; const hit = TABLE.filter(([re, n]) => n === q.lines.length && re.test(q.claim)); if (!hit.length) return false;
  const text = `${q.claim}\n${q.lines.join('\n')}`; assert.equal(hit.length, 1, `${hit.map((x) => x[0])} ${text}`);
  const [re, , L0, needs] = hit[0], L = typeof L0 === 'function' ? L0(q) : L0; let form;
  if (q.kind === 'order') { assert.ok(needs, `not a proof to order: ${text}`); assert.deepEqual(q.needs, needs, text); assert.equal(failing(L, q), -1, text); form = 'order'; } else { const at = failing(L, q); assert.equal(q.bad, at, `marked ${q.bad + 1}, but line ${at + 1} fails:\n${text}`); if (at >= 0) assert.ok(q.because[q.right]); form = `${at}`; }
  const key = String(re); if (!seen.has(key)) seen.set(key, new Set()); seen.get(key).add(form); return true;
}
