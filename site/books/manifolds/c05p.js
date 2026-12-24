// Chapter 5: the proofs about submanifolds, sets of measure 0, Sard's theorem, transversality, degree and Morse functions.
import { P, int, t } from './lib.js';
const FN = 'F:F|f|g|h|\\phi', K = (lo, hi) => ({ k: (r) => int(r, lo, hi) });

export const rankTheorem = P(`${FN} k:k|r|l|s G:G|A|B|P \\psi:\\psi|\\tau|\\chi`, t`
C If $dF$ has the same rank $k$ at every point near $p$, there are charts near $p$ and $F(p)$ in which $F(x, y) = (x, 0)$, where $x$ has $k$ coordinates.
> Choose charts with $p = 0$, $F(0) = 0$ and $F = (G, H)$, where $G$ has $k$ coordinates and its derivative in the first $k$ variables $x$ is invertible at 0.
> The map $(x, y) \mapsto (G(x, y), y)$ has an invertible derivative at 0, so it is a chart near $p$, by the inverse function theorem.
> In this chart $F(x, y) = (x, h(x, y))$ with a smooth $h$.
> Its derivative has rank $k$ plus the rank of $\frac{\partial h}{\partial y}$. As the rank is $k$ at every point, $\frac{\partial h}{\partial y} = 0$ and $h = h(x)$.
> In the target use the chart $\psi(a, b) = (a, b - h(a))$. Then $F$ becomes $(x, 0)$.
n - 1 2 3 4
F $x$ $y$ $a$ $b$
x2 The map $(x, y) \mapsto (G(x, y), H(x, y))$ has an invertible derivative at 0, so it is a chart near $p$, by the inverse function theorem. ;; That is $F$ itself, of rank $k$, which may be smaller than the dimension ;; Keep the variables $y$ as they are.
x4 Its derivative has rank $k$ plus the rank of $\frac{\partial h}{\partial y}$. The rank is $k$ at 0, and that alone makes $h$ independent of $y$ near 0. ;; At 0 it gives $\frac{\partial h}{\partial y} = 0$ at the one point 0 only ;; Rank $k$ at every nearby point is what makes the derivative vanish near 0.
x5 In the target use the chart $\psi(a, b) = (a, b - h(a))$. It is a linear map, and $F$ becomes $(x, 0)$. ;; $h$ is seldom linear ;; $\psi$ is smooth with the smooth inverse $(a, b) \mapsto (a, b + h(a))$.
u2 the inverse function theorem
u4 that the rank is $k$ at all points near $p$
T Straighten the source first, then the target. An immersion becomes $x \mapsto (x, 0)$, a submersion $(x, y) \mapsto x$.`);
export const submersionOpen = P(`${FN} U:U|V|W|A M p`, t`
C A submersion $F : M \to N$ (every $dF_p$ is onto) sends open sets to open sets.
> Let $U \subset M$ be open and $p \in U$. By the rank theorem there are charts in which $F(x, y) = x$ near $p$.
> In them take a small cube $Q \times Q'$ round $p$ inside $U$. Its image is $Q$, an open cube round $F(p)$.
> So $F(U)$ contains a neighbourhood of $F(p)$.
> This holds for every $p \in U$, so $F(U)$ is open.
n - 1 2 3
x1 Let $U \subset M$ be open and $p \in U$. By the rank theorem there are charts in which $F$ is the identity near $p$. ;; $M$ may have a larger dimension than $N$ ;; $F$ is a projection: it forgets some coordinates.
x2 In them every open set round $p$ has an open cube as its image. ;; A disc is projected on to an interval or a disc, not always a cube ;; One small cube inside $U$ is enough.
x4 This holds for every $p \in U$, so $F(U)$ is open, and in the same way $F$ sends closed sets to closed sets. ;; The projection of the closed set $xy = 1$ to the $x$-axis is not closed ;; Only open sets are kept in general.
u1 that $dF_p$ is onto
T In good charts a submersion is a projection, and projections are open.`);
export const compactEmbedding = P(`${FN} M:M|X|Y|S|L C:C|A|B|D W:W|V|U|O`, t`
C An injective immersion $F : M \to N$ of a compact manifold $M$ is an embedding: $F(M)$ is a submanifold and $F$ a diffeomorphism on to it.
> Let $C \subset M$ be closed. As $M$ is compact, $C$ is compact, so $F(C)$ is compact and hence closed in $N$.
> So the inverse $F(M) \to M$ is continuous, and $F$ is a homeomorphism on to its image.
> By the rank theorem $F$ is $x \mapsto (x, 0)$ in charts near $p$, on some open $G \subset M$.
> $F(G)$ is open in $F(M)$, so it is $F(M) \cap W$ for an open $W \subset N$.
> So near $F(p)$ the set $F(M)$ is the slice $\{(x, 0)\}$ and nothing else: a submanifold.
n - 1 - 2,3 4
F $x$ $p$
x1 Let $C \subset M$ be closed. Continuous maps send closed sets to closed sets, so $F(C)$ is closed in $N$. ;; $e^x$ sends the closed set $\mathbb R$ to the open half-line ;; It is compactness that is carried over.
x2 $F$ is a continuous bijection on to its image, and the inverse of a continuous bijection is always continuous. ;; Winding $[0, 2\pi)$ round the circle is a continuous bijection whose inverse jumps ;; Use that $F$ sends closed sets to closed sets.
x5 So near $F(p)$ the set $F(M)$ is open in $N$: a submanifold. ;; It has the dimension of $M$, which can be smaller than that of $N$ ;; It is a slice in a chart of $N$.
u1 that $M$ is compact
u2 that $F$ is injective
d $M$ is compact ;; a curve in the plane, defined on an open interval, whose end runs back towards its own middle, like a 6 ;; $(s, @ks^2)$ for $s \in \mathbb R$ // $(\cos s, \sin s, @ks)$ for $s \in \mathbb R$ // $(\cos s, @k\sin s)$ for $s \in \mathbb R/2\pi\mathbb Z$ ;; The 6 is an injective immersion of an interval, but near the meeting point its image is like a T. The other three are embedded curves
T Nothing can come back near a place where it already was, unless it is really there.`, K(2, 60));
export const properCover = P(`${FN} M:M|X|Y|L q:q|y|b|z V:V|W|O|B`, t`
C A local diffeomorphism $F : M \to N$ between connected nonempty manifolds that is proper (preimages of compact sets are compact) is a covering with finitely many sheets.
> $F^{-1}(q)$ is compact, as $F$ is proper, and its points are isolated. So it is finite: $p_1, \dots, p_k$.
> Take disjoint open $U_i$ round the $p_i$, each sent diffeomorphically to an open set round $q$.
> A proper map sends closed sets to closed sets, so there is an open $V$ round $q$ inside every $F(U_i)$ that misses $F(M \setminus \bigcup U_i)$.
> So $F^{-1}(V)$ consists of $k$ disjoint sheets $U_i \cap F^{-1}(V)$, each sent diffeomorphically to $V$.
> The number of sheets is locally constant, so it is constant on the connected $N$. It is not 0, as $M$ is not empty.
n - 1 2 3 4
F $i$ $k$
x1 The points of $F^{-1}(q)$ are isolated, and a set of isolated points is always finite: $p_1, \dots, p_k$. ;; The whole numbers in $\mathbb R$ are isolated and not finite ;; Compact and isolated together give finite.
x3 The sets $F(U_i)$ are open round $q$. Any open $V$ round $q$ inside all of them misses $F(M \setminus \bigcup U_i)$. ;; Another point of $M$, far away, could also be sent into $V$ ;; This is where proper is used a second time.
x5 The number of sheets is locally constant, and one sheet lies over each $V$. So $F$ is one to one. ;; $k$ sheets lie over $V$, as for $z \mapsto z^k$ on the circle ;; Only the number is constant.
u1 that $F$ is proper
u5 that $N$ is connected
d $F$ is proper ;; the inclusion of $(0, @k)$ in $\mathbb R$ ;; $z \mapsto z^{@k}$ on the unit circle // $x \mapsto @kx$ on $\mathbb R$ // the map $S^{@k} \to \mathbb RP^{@k}$ ;; The inclusion is a local diffeomorphism, but no point outside the interval has a preimage. The others are coverings
T A local diffeomorphism can lose sheets only at infinity. Proper forbids that.`, K(2, 40));

export const regularValue = P(`${FN} q:q|y|b|c M:M|X|Y|W p S:S|Z|L`, t`
C If $q$ is a regular value of $F : M^m \to N^n$ ($dF_p$ is onto for each $p \in F^{-1}(q)$), then $S = F^{-1}(q)$ is a submanifold of dimension $m - n$ with $T_pS = \ker dF_p$.
> Let $p \in S$. $dF_p$ is onto, and this stays true near $p$, so $F$ has constant rank $n$ there.
> By the rank theorem there are charts with $F(x, y) = x$ near $p$ and $q = 0$, where $x$ has $n$ coordinates.
> In this chart $S$ is the slice $x = 0$, so it is a submanifold of dimension $m - n$.
> Along a curve in $S$ the map $F$ is constant, so $T_pS \subset \ker dF_p$.
> Both spaces have dimension $m - n$, so they are equal.
n - 1 2 - 3,4
F $x$ $y$
x1 Let $p \in S$. $dF_p$ is not 0, and that is all that regular means, so $F$ has constant rank $n$ near $p$. ;; A matrix can be different from 0 and not onto ;; Regular means that $dF_p$ is onto.
x3 In this chart $S$ is the slice $x = 0$, so it is a submanifold of dimension $n$. ;; $n$ coordinates have been fixed, the other $m - n$ are free ;; Each equation takes one dimension away.
x5 $T_pS$ has dimension $m - n$ and $\ker dF_p$ has dimension $n$, so $T_pS$ is only a part of the kernel. ;; The kernel of a map from dimension $m$ on to dimension $n$ has dimension $m - n$ ;; The dimensions agree, so the spaces do.
u1 that $dF_p$ is onto
T $n$ independent equations cut the dimension by $n$.`);
export const orthogonalGroup = P('A:A|B|Q|P X:X|Y|Z|V S:S|C|T|D n F:F|f|g|\\phi', t`
C The orthogonal group $O(n) = \{A : A^TA = I\}$ is a manifold of dimension $\frac{n(n-1)}{2}$.
> Let $F(A) = A^TA$, a map from the $n \times n$ matrices to the symmetric ones. Then $O(n) = F^{-1}(I)$.
> $dF_A(X) = A^TX + X^TA$.
> For $A \in O(n)$ and a symmetric $S$ take $X = \frac12AS$. Then $dF_A(X) = \frac12S + \frac12S = S$.
> So $I$ is a regular value, and $\dim O(n) = n^2 - \frac{n(n+1)}{2} = \frac{n(n-1)}{2}$.
> The tangent space at $I$ is the kernel of $dF_I$: all $X$ with $X^T = -X$.
n - 1 2 3 3
x1 Let $F(A) = A^TA$, a map from the $n \times n$ matrices to all $n \times n$ matrices. Then $I$ is a regular value of it. ;; $A^TA$ is always symmetric, so $dF$ is not onto all matrices ;; Take the symmetric matrices as the target.
x3 For $A \in O(n)$ and a symmetric $S$ take $X = AS$. Then $dF_A(X) = S$. ;; It gives $A^TAS + SA^TA = 2S$ ;; Take half of it.
x4 So $I$ is a regular value, and $\dim O(n) = n^2 - \frac{n(n-1)}{2} = \frac{n(n+1)}{2}$. ;; The symmetric matrices have dimension $\frac{n(n+1)}{2}$, with the diagonal ;; For $n = 1$ the group has two points, so the dimension must be 0.
u3 that $S$ is symmetric
T Choose the target so small that the map is onto. Then count.`);
export const lagrange = P('f:f|h|F|\\phi g:g|G|\\psi p v:v|w|u|a S:S|M|L|C \\gamma', t`
C If $f$ has a maximum on $S = \{g = c\}$ at $p$, and $\nabla g(p) \ne 0$, then $\nabla f(p) = \lambda\nabla g(p)$ for some number $\lambda$.
> Near $p$ the set $S$ is a submanifold with $T_pS = \{v : \nabla g(p) \cdot v = 0\}$.
> For $v \in T_pS$ take a curve $\gamma$ in $S$ with $\gamma(0) = p$, $\gamma'(0) = v$. Then $f \circ \gamma$ has a maximum at 0, so $\nabla f(p) \cdot v = 0$.
> So $\nabla f(p)$ is perpendicular to every vector that is perpendicular to $\nabla g(p)$.
> The only such vectors are the multiples of $\nabla g(p)$.
n - 1 1,2 3
F $v$
x2 $f$ has a maximum at $p$, so $\nabla f(p) = 0$. ;; It is a maximum only among the points of $S$ ;; Only derivatives along $S$ vanish.
x4 The only such vector is $\nabla g(p)$ itself, so $\nabla f(p) = \nabla g(p)$. ;; Every multiple is perpendicular to the same vectors ;; The factor is $\lambda$.
x1 Near $p$ the set $S$ is a submanifold, and $T_pS$ is the line spanned by $\nabla g(p)$. ;; The gradient is perpendicular to the level set ;; $T_pS$ is the space of all vectors perpendicular to $\nabla g(p)$.
u1 that $\nabla g(p) \ne 0$
d $\nabla g(p) \ne 0$ ;; $f = @kx$ on $\{x^3 + y^2 = 0\}$ in the plane, at $(0, 0)$ ;; $f = @kx$ on $\{x^2 + y^2 = 1\}$, at $(1, 0)$ // $f = @kx$ on $\{x + y^2 = 0\}$, at $(0, 0)$ // $f = @k(x + y)$ on $\{x^2 + y^2 = 2\}$, at $(1, 1)$ ;; On $x^3 = -y^2$ we have $x \le 0$, so $f$ has its maximum at the cusp, where $\nabla g = 0$ and $\nabla f \ne 0$. In the others $\nabla g(p) \ne 0$
T At the top, all that is left of the slope points straight out of the surface.`, K(2, 90));
export const rankMatrices = P('r:r|k|l|s M:M|X|Y|A B:B|P|S|T E:E|F|G|H', t`
C The $m \times n$ matrices of rank exactly $r$ form a manifold of dimension $r(m + n - r)$.
> After permuting rows and columns a matrix of rank $r$ is $M = \begin{pmatrix} B & C \\ D & E \end{pmatrix}$ with an invertible $r \times r$ block $B$. Nearby matrices still have $B$ invertible.
> Subtract $DB^{-1}$ times the upper rows from the lower ones: $\begin{pmatrix} B & C \\ 0 & E - DB^{-1}C \end{pmatrix}$ has the same rank as $M$.
> So the rank is $r$ exactly when $E = DB^{-1}C$.
> So near $M$ the set is the graph of a smooth function of $(B, C, D)$, hence a manifold.
> $E$ has $(m - r)(n - r)$ entries, so the dimension is $mn - (m - r)(n - r) = r(m + n - r)$.
n - 1 2 3 4
x3 So the rank is $r$ exactly when $E = 0$. ;; The lower block can be cancelled by the upper rows ;; Its remainder $E - DB^{-1}C$ has to be 0.
x5 $E$ has $(m - r) + (n - r)$ entries, so the dimension is $mn - m - n + 2r$. ;; A block with $m - r$ rows and $n - r$ columns has the product as its number of entries ;; For $r = m = n$ nothing is taken away.
x1 Every matrix of rank $r$ is $M = \begin{pmatrix} B & C \\ D & E \end{pmatrix}$ with an invertible $r \times r$ block $B$ in the upper left corner, without any permuting. ;; $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ has rank 1 and a 0 in this corner ;; Some $r$ rows and $r$ columns give an invertible block. Move them there.
u2 that $B$ is invertible
T Rank $r$ means: the last block is no longer free. So count the entries of that block.`);

export const smoothNull = P(`${FN} Z:Z|A|S|E K:K|Q|B|D L:L|C|c|k n:n|m`, t`
C A $C^1$ map $F$ from an open $U \subset \mathbb R^n$ to $\mathbb R^n$ sends sets of measure 0 to sets of measure 0.
> $U$ is a countable union of closed cubes. On each cube $K$ the derivative is bounded, so $|F(x) - F(y)| \le L|x - y|$ for some $L$.
> Let $Z$ have measure 0 and $\varepsilon > 0$. Cover $Z \cap K$ by cubes in $K$ of total volume less than $\varepsilon$.
> The image of a cube of side $s$ lies in a cube of side $2L\sqrt n\,s$.
> So $F(Z \cap K)$ has a cover of total volume at most $(2L\sqrt n)^n\varepsilon$.
> As $\varepsilon$ is arbitrary, $F(Z \cap K)$ has measure 0. $F(Z)$ is a countable union of such sets, so it has measure 0.
n - 1 1 2,3 4
F $x$ $y$ $s$
x1 $U$ is a countable union of closed cubes. Every continuous map is Lipschitz on a closed cube, so $|F(x) - F(y)| \le L|x - y|$ for some $L$. ;; $\sqrt x$ is continuous on $[0, 1]$ and infinitely steep at 0 ;; It is the bounded derivative that gives $L$.
x3 The image of a cube of side $s$ is a cube of side $Ls$. ;; The image can have any shape ;; It has a diameter of at most $L\sqrt n\,s$, so it fits into a cube.
x5 As $\varepsilon$ is arbitrary, $F(Z \cap K)$ has measure 0, and every union of sets of measure 0 has measure 0. ;; $[0, 1]$ is a union of points, and each point has measure 0 ;; Countable unions of sets of measure 0 have measure 0, and countably many cubes are enough.
u1 that $F$ is $C^1$
d $F$ is $C^1$, and take only continuous ;; the Cantor function plus $@kx$ on $(0, 1)$ ;; $x \mapsto x^{@k}$ on $(0, 1)$ // $x \mapsto \sin @kx$ on $(0, 1)$ // $x \mapsto e^{@kx}$ on $(0, 1)$ ;; On the gaps of the Cantor set the sum has slope $@k$, so the gaps give length $@k$. The image has length $@k + 1$, so the Cantor set, which has measure 0, gives a set of length 1. The others are smooth
T A bounded derivative can enlarge volumes only by a bounded factor, and any factor times 0 is 0.`, K(2, 60));
export const nullOnManifold = P('Z:Z|A|S|E \\psi:\\psi|\\chi|\\theta|\\eta V:V|W|O|B M', t`
C Say that $Z \subset M$ has measure 0 if $\phi_i(Z \cap U_i)$ has measure 0 for each chart $\phi_i$ of a countable atlas. This does not depend on the atlas.
> Let $\psi$ on $V$ be any compatible chart. $\psi(Z \cap V)$ is the union of the countably many sets $\psi(Z \cap V \cap U_i)$.
> Each of them is the image of $\phi_i(Z \cap V \cap U_i)$ under the change of charts $\psi \circ \phi_i^{-1}$.
> $\phi_i(Z \cap V \cap U_i)$ has measure 0, and smooth maps between open sets of $\mathbb R^n$ send sets of measure 0 to sets of measure 0.
> So $\psi(Z \cap V)$ is a countable union of sets of measure 0, and it has measure 0.
n - 1 2 1,3
F $i$
x3 $\phi_i(Z \cap V \cap U_i)$ has measure 0, and homeomorphisms between open sets of $\mathbb R^n$ send sets of measure 0 to sets of measure 0. ;; There are homeomorphisms of the line that stretch a Cantor set of length 0 to positive length ;; The change of charts is smooth, and that is what is needed.
x1 Let $\psi$ on $V$ be any compatible chart. $Z \cap V$ lies in one single $U_i$. ;; $V$ can meet many domains of the atlas ;; Cut $Z \cap V$ into countably many pieces.
x4 So $\psi(Z \cap V)$ has measure 0, and in the same way the volume of any set in $M$ does not depend on the chart. ;; Changes of charts multiply volumes by a determinant ;; Only the volume 0 stays what it is.
u3 that changes of charts are smooth
T "Almost every point" makes sense on a manifold without any measure of volume.`);
export const nullDense = P('Z:Z|A|S|E K:K|Q|B|D s:s|a|b|c n:n|m|k M', t`
C If a set $Z$ in a manifold $M$ has measure 0, its complement is dense.
> Suppose not. Then $Z$ contains an open set, and in a chart $\mathbb R^n$ it contains a closed cube $K$ of side $s > 0$.
> $Z$ has measure 0, so $K$ is covered by open cubes of total volume less than $s^n$.
> $K$ is compact, so finitely many of these cubes cover it.
> But finitely many cubes that cover $K$ have a total volume of at least $s^n$. Contradiction.
n - 1 2 3
x3 $K$ is bounded, and from every open cover of a bounded set finitely many sets are enough. ;; $(0, 1)$ is covered by the sets $\left(\frac1n, 1\right)$, and no finite number is enough ;; Closed and bounded together give compact.
x4 But finitely many cubes can never cover a cube. Contradiction. ;; One large cube covers $K$ ;; They can cover it, but not with a smaller total volume.
x2 $Z$ has measure 0, so it can not contain more than countably many points. Contradiction. ;; The Cantor set has measure 0 and is not countable ;; Use covers of small total volume.
u3 that $K$ is compact
T A set of volume 0 leaves no room in which it is everything.`);
export const nullSlices = P('K:K|A|S|E s:s|u|v|a n:n|m', t`
C If $K \subset \mathbb R^n$ is compact and every slice $K_s = \{y \in \mathbb R^{n-1} : (s, y) \in K\}$ has measure 0, then $K$ has measure 0.
> $K$ is compact, so its indicator function is measurable and has a finite integral, the volume of $K$.
> By Tonelli's theorem the volume of $K$ is $\int \text{vol}_{n-1}(K_s)\,ds$.
> Every $K_s$ has measure 0, so the integrand is 0 and $K$ has volume 0.
> A set of volume 0 has covers by cubes of arbitrarily small total volume. So $K$ has measure 0.
n - 1 2 3
x2 The volume of $K$ is at most the greatest volume of a slice $K_s$. ;; $[0, 5]^2$ has area 25 and slices of length 5 ;; The volumes of the slices have to be integrated.
x3 Every $K_s$ has measure 0 and $K$ is the union of the slices. Every union of sets of measure 0 has measure 0, so $K$ has volume 0. ;; There are uncountably many slices ;; It is the integral that is 0.
x1 $K$ is compact, so it is a finite union of boxes, and its volume is the sum of their volumes. ;; A disc is compact and no such union ;; Compact sets are measurable, and bounded sets have finite volume.
u2 Tonelli's theorem
T Slice by slice nothing, so in all nothing. This carries a statement from dimension $n - 1$ to dimension $n$.`);

export const sardLine = P('f:f|g|h|F N:N|n|m|k x:x|u|s|a y:y|v|b|c \\varepsilon', t`
C For a smooth $f : [0, 1] \to \mathbb R$ the set of critical values, the values $f(x)$ with $f'(x) = 0$, has measure 0.
> Let $\varepsilon > 0$. $f'$ is uniformly continuous, so for some $N$ we have $|f'(x) - f'(y)| < \varepsilon$ whenever $|x - y| \le \frac1N$.
> Cut $[0, 1]$ into $N$ intervals of length $\frac1N$. On one that contains a critical point, $|f'| < \varepsilon$.
> By the mean value theorem the image of such an interval has length at most $\frac{\varepsilon}{N}$.
> There are at most $N$ of them, and their images contain all critical values. So these are covered by total length $\varepsilon$.
n - 1 2 3
F $x$ $y$
x2 Cut $[0, 1]$ into $N$ intervals of length $\frac1N$. On one that contains a critical point, $f' = 0$. ;; $f'$ is 0 at that point and small near it ;; Only $|f'| < \varepsilon$ is known.
x4 A smooth function on $[0, 1]$ has only finitely many critical points, so there are only finitely many critical values. ;; A constant function has nothing else, and $e^{-1/x}\sin\frac1x$ has infinitely many ;; Count the intervals, not the critical points.
x3 By the mean value theorem the image of such an interval is a single point. ;; That would need $f' = 0$ on the whole interval ;; It is an interval of length at most $\frac{\varepsilon}{N}$.
u1 that $f'$ is continuous
T Near a critical point the graph is nearly level, so a short interval has a very short image.`);
export const sardLow = P(`${FN} G:G|H|\\psi|\\theta m:m|k|l x:x|u|p|a y:y|v|b|s M:M|X|Y`, t`
C If $\dim M = m < n = \dim N$, the image of a smooth map $F : M \to N$ has measure 0.
> Countably many charts cover $M$ and $N$, so take $F : U \to \mathbb R^n$ with $U \subset \mathbb R^m$ open.
> Let $G : U \times \mathbb R^{n-m} \to \mathbb R^n$ be $G(x, y) = F(x)$. It is smooth, between spaces of equal dimension.
> $U \times \{0\}$ has measure 0 in $\mathbb R^n$, as $m < n$.
> Smooth maps from $\mathbb R^n$ to $\mathbb R^n$ send sets of measure 0 to sets of measure 0. So $F(U) = G(U \times \{0\})$ has measure 0.
n - 1 1 2,3
F $x$ $y$
x3 $U \times \mathbb R^{n-m}$ has measure 0 in $\mathbb R^n$, as $m < n$. ;; It is an open set ;; Only the thin slice $U \times \{0\}$ has measure 0.
x4 Continuous maps from $\mathbb R^n$ to $\mathbb R^n$ send sets of measure 0 to sets of measure 0. So $F(U) = G(U \times \{0\})$ has measure 0. ;; A curve that fills a square would be a counterexample ;; Smooth maps do, by the bound on their derivatives.
x2 Let $G : U \times \mathbb R^{n-m} \to \mathbb R^n$ be $G(x, y) = F(x)$. It is a diffeomorphism on to its image. ;; It does not see $y$ at all, so it is not one to one ;; It only has to be smooth.
u3 that $m < n$
T A trick: add variables that do nothing. Then the old domain is a thin slice.`);
export const sardEqual = P(`${FN} n:n|m|k x:x|u|y|q p:p|a|b|c Q:Q|K|B|D H:H|E|L|A \\varepsilon`, t`
C If $\dim M = \dim N = n$, the critical values of a smooth $F : M \to N$ form a set of measure 0.
> In charts let $F$ be defined near a closed cube of side 1. Cut it into $\delta^{-n}$ cubes of side $\delta$.
> Let a small cube $Q$ contain a critical point $p$. The image of $dF_p$ lies in a subspace $H$ of dimension $n - 1$.
> $dF$ is uniformly continuous. So for $\delta$ small, $|F(x) - F(p) - dF_p(x - p)| \le \varepsilon\delta$ for all $x \in Q$, for all these $p$ at once.
> So $F(Q)$ lies in a slab along $H$ of thickness $2\varepsilon\delta$ and size at most $C\delta$ in the other $n - 1$ directions: volume at most $C'\varepsilon\delta^n$.
> There are at most $\delta^{-n}$ such cubes, so the critical values are covered by total volume $C'\varepsilon$.
n - 1 2 2,3 4
F $x$
x2 Let a small cube $Q$ contain a critical point $p$. Then $dF_p = 0$. ;; For $n > 1$ critical only means that $dF_p$ is not onto ;; Its image lies in a hyperplane.
x4 So $F(Q)$ lies in a piece of $F(p) + H$, which has volume 0. ;; That holds for the linear part, not for $F$ itself ;; The error $\varepsilon\delta$ gives a thin slab.
x5 There are at most $\frac1\delta$ such cubes, so the critical values are covered by total volume $C'\varepsilon\delta^{n-1}$. ;; Every direction is cut into $\frac1\delta$ pieces ;; That makes $\delta^{-n}$ cubes.
u3 that $dF$ is continuous
T Each small cube is pressed on to a sliver. The number of cubes is $\delta^{-n}$, the slivers have volume $\varepsilon\delta^n$.`);

const SD = 'f:f|g|F|\\phi m:m|l|k';
export const sardSlices = P(`${SD} p:p|a|b|c h:h|\\psi|\\chi|\\theta q:q|G|\\eta|\\tau s:s|u|v`, t`
C Suppose Sard's theorem holds in dimension $m - 1$. For $f : U \subset \mathbb R^m \to \mathbb R^n$ let $C$ be the critical set and $C_1$ the points with $df = 0$. Then $f(C \setminus C_1)$ has measure 0.
> Let $p \in C \setminus C_1$, say $\frac{\partial f_1}{\partial x_1}(p) \ne 0$. Then $h = (f_1, x_2, \dots, x_m)$ is a chart near $p$.
> In it $f$ becomes $q(s, y) = (s, q_s(y))$: the first coordinate is kept.
> So $(s, y)$ is critical for $q$ exactly when $y$ is critical for $q_s$, a map from dimension $m - 1$ to $n - 1$.
> By assumption the critical values of each $q_s$ have measure 0. So each slice of the critical values of $q$ has measure 0.
> Over a closed ball the critical values of $q$ form a compact set with slices of measure 0, so they have measure 0. Countably many balls cover $C \setminus C_1$.
n - 1 2 3 4
F $y$ $x$
x1 Let $p \in C \setminus C_1$, say $\frac{\partial f_1}{\partial x_1}(p) \ne 0$. Then $h = (f_1, x_2, \dots, x_m)$ is a chart on all of $U$. ;; The derivative is known not to vanish at $p$ only ;; It is a chart near $p$, by the inverse function theorem.
x3 So $(s, y)$ is critical for $q$ exactly when $dq_s = 0$ at $y$. ;; Critical means not onto. That is less than derivative 0 ;; It is critical for $q$ exactly when $y$ is critical for $q_s$.
x5 Every set with slices of measure 0 has measure 0, so the critical values of $q$ have measure 0. ;; The slices need a set that can be measured. A wild graph can have one-point slices and not have measure 0 ;; The critical values over a closed ball are compact, so the lemma on slices applies.
T One coordinate of $f$ is made into a coordinate of the domain. What is left has one dimension less on both sides.`);
export const sardLayers = P(`${SD} i:i|j|r|s w:w|u|v|z p:p|a|b|c h:h|\\psi|\\chi|\\theta`, t`
C Suppose Sard's theorem holds in dimension $m - 1$. Let $C_i$ be the points of $U \subset \mathbb R^m$ where all partial derivatives of $f$ of orders 1 to $i$ are 0. Then $f(C_i \setminus C_{i+1})$ has measure 0.
> Let $p \in C_i \setminus C_{i+1}$. Some derivative $w$ of order $i$ of a coordinate of $f$ has $\frac{\partial w}{\partial x_1}(p) \ne 0$, say. And $w = 0$ on $C_i$.
> So $h = (w, x_2, \dots, x_m)$ is a chart near $p$, and it sends $C_i$ into the hyperplane where the first coordinate is 0.
> Let $f_0$ be $f \circ h^{-1}$ restricted to this hyperplane, a map from dimension $m - 1$.
> On $h(C_i)$ all first derivatives of $f \circ h^{-1}$ are 0, so these points are critical for $f_0$.
> By assumption their values have measure 0. Countably many such charts cover $C_i \setminus C_{i+1}$.
n - 1 2 3 4
F $x$
x2 So $h = (w, x_2, \dots, x_m)$ is a chart near $p$, and it sends $C_i$ on to the whole hyperplane where the first coordinate is 0. ;; $w = 0$ is only one of the conditions for $C_i$ ;; It sends $C_i$ into the hyperplane, and that is enough.
x4 Every point of the hyperplane is critical for $f_0$. ;; Only the points that come from $C_i$ are known to be critical ;; There all first derivatives of $f$ vanish.
x1 Let $p \in C_i \setminus C_{i+1}$. Then all derivatives of $f$ of order $i + 1$ are different from 0 at $p$. ;; Not to lie in $C_{i+1}$ means that at least one is not 0 ;; One is enough for a new coordinate.
T A layer lies in a hypersurface. So one dimension can be dropped.`);
export const sardCore = P(`${SD} r:r|N|a|b p:p|x|y|z Q:Q|K|B|D c:c|A|\\lambda`, t`
C For smooth $f : U \subset \mathbb R^m \to \mathbb R^n$ let $C_k$ be the points where all partial derivatives of orders 1 to $k$ are 0. If $n(k + 1) > m$, then $f(C_k)$ has measure 0.
> Take a closed cube of side $\delta$ in $U$ and cut it into $r^m$ cubes of side $\frac\delta r$.
> Let a small cube $Q$ contain $p \in C_k$. By Taylor's formula $|f - f(p)| \le c\left(\frac1r\right)^{k+1}$ on $Q$, with one constant $c$ for the whole cube.
> So $f(Q)$ lies in a cube of volume at most $(2c)^nr^{-n(k+1)}$.
> All these images together have volume at most $(2c)^nr^{m-n(k+1)}$.
> The exponent is negative, so this tends to 0 as $r \to \infty$. Countably many cubes fill $U$.
n - 1 2 1,3 4
F $k$
x4 All these images together still have volume at most $(2c)^nr^{-n(k+1)}$. ;; That is the bound for one image, and there can be $r^m$ of them ;; Multiply by the number of cubes.
x2 Let a small cube $Q$ contain $p \in C_k$. All derivatives up to order $k$ vanish at $p$, so $f$ is constant on $Q$. ;; They vanish at $p$, not on $Q$, and the next derivative may not vanish ;; $f$ changes very little: Taylor's formula says how little.
x5 The exponent $m - n(k + 1)$ is negative for every $k \ge 1$, so this tends to 0 as $r \to \infty$. ;; For $m = 5$, $n = 1$, $k = 1$ it is 3 ;; It is negative because $n(k + 1) > m$ was assumed.
u5 that $n(k + 1) > m$
T Many cubes, but each image is far smaller still. No induction is needed here.`);
export const sardWhole = P(`${SD}`, t`
C The critical values of a smooth map $f : M^m \to N^n$, $n \ge 1$, form a set of measure 0.
> Use induction on $m$. For $m = 0$ the manifold is countable, and countable sets have measure 0. Let $m > 0$ and work in charts.
> Choose $k$ with $n(k + 1) > m$. The critical set is $C = (C \setminus C_1) \cup (C_1 \setminus C_2) \cup \dots \cup (C_{k-1} \setminus C_k) \cup C_k$.
> By induction $f(C \setminus C_1)$ and all $f(C_i \setminus C_{i+1})$ have measure 0.
> $f(C_k)$ has measure 0 by Taylor's formula and counting cubes.
> So $f(C)$ is a finite union of sets of measure 0, for each of countably many charts. So the critical values have measure 0.
n - - 1,2 2 3,4
F $C$ $k$ $i$
x2 Choose $k$ with $n(k + 1) > m$. The critical set is $C = C_1 \cup C_2 \cup \dots \cup C_k$. ;; These sets lie inside each other, so the union is just $C_1$ ;; Points of $C$ where $df \ne 0$ is not onto are missing.
x5 So $f(C)$ has measure 0 in each chart, and any union of sets of measure 0 has measure 0. ;; Only countable unions are safe ;; A manifold is covered by countably many charts.
x4 $f(C_k)$ has measure 0, as $C_k$ has measure 0. ;; $C_k$ can contain an open set, where $f$ is constant ;; It is the values that are few, not the points.
T Peel the critical set in layers. Each layer goes to a lower dimension, and the core is killed by counting.`);

export const embedCompact = P(`${FN} M:M|X|Y|S p:p|x|a q:q|y|b \\rho k:k|r|l|s n:n|m`, t`
C Every compact manifold $M^n$ has an embedding in some $\mathbb R^N$.
> $M$ is compact, so there are finitely many charts $\phi_i$ on $U_i$ and bumps $\rho_i$ with support in $U_i$, $i \le k$, such that near every point some $\rho_i$ is 1.
> Let $F = (\rho_1\phi_1, \dots, \rho_k\phi_k, \rho_1, \dots, \rho_k)$, with 0 outside $U_i$. It is smooth, $M \to \mathbb R^{k(n+1)}$.
> If $F(p) = F(q)$, take $i$ with $\rho_i(p) = 1$. Then $\rho_i(q) = 1$ and $\phi_i(p) = \phi_i(q)$, so $p = q$.
> Near a point where $\rho_i = 1$ the part $\rho_i\phi_i$ is the chart $\phi_i$, so $dF$ is one to one there.
> So $F$ is an injective immersion of a compact manifold, and hence an embedding.
n - 1 2 2 3,4
F $i$ $\phi$
x2 Let $F = (\rho_1\phi_1, \dots, \rho_k\phi_k)$, with 0 outside $U_i$. It is smooth and one to one, $M \to \mathbb R^{kn}$. ;; Two points can share all products and differ in the $\rho_i$ ;; Add the functions $\rho_i$ themselves.
x3 If $F(p) = F(q)$, then $\phi_i(p) = \phi_i(q)$ for every $i$, so $p = q$. ;; $\rho_i\phi_i$ says nothing where $\rho_i = 0$ ;; Use an $i$ with $\rho_i(p) = 1$.
x5 So $F$ is an injective immersion, and every injective immersion is an embedding. ;; The figure 6 and the irrational line on a torus are not ;; Compactness of $M$ is used here again.
u1 that $M$ is compact
T Write down all charts at once, each switched off where it does not apply.`);
export const projectDown = P('M:M|X|Y|S v:v|u|w|a p:p|x|y q:q|b|z N:N|K|L n:n|m|k', t`
C A compact $M^n \subset \mathbb R^N$ with $N > 2n + 1$ has a projection along some direction $v$ to $\mathbb R^{N-1}$ that is still an embedding.
> The projection identifies two points $p \ne q$ of $M$ only if $v = \pm\frac{p - q}{|p - q|}$.
> These directions are the image of a $2n$-dimensional manifold, the pairs $p \ne q$, in $S^{N-1}$. As $2n < N - 1$, they have measure 0.
> The projection kills a tangent vector at some point only if $v$ is a unit tangent vector of $M$. These are the image of a manifold of dimension $2n - 1$, so they have measure 0 too.
> So some $v$ is in neither set. For it the projection is an injective immersion of $M$.
> $M$ is compact, so this is an embedding.
n - 1 - 2,3 4
x2 These directions are the image of an $n$-dimensional manifold in $S^{N-1}$, one for each point of $M$. As $n < N - 1$, they have measure 0. ;; A direction needs two points, so there are $2n$ numbers ;; That is why the bound is $2n + 1$ and not $n + 1$.
x3 The projection kills a tangent vector at some point only if $v$ is perpendicular to $M$ there. These directions have measure 0 too. ;; A projection along $v$ kills the multiples of $v$ ;; So $v$ itself has to be tangent.
x5 $M$ is compact, so this is an embedding, and by repeating it $M$ embeds in $\mathbb R^{n+1}$. ;; The step needs $2n < N - 1$, so it stops at $N = 2n + 1$ ;; A Klein bottle does not even fit into $\mathbb R^3$.
u2 that $N > 2n + 1$
u5 that $M$ is compact
T Bad directions come in too few dimensions to fill the sphere of all directions.`);
export const normalBundle = P('M:M|X|Y|S p:p|x|y|a G:G|F|g|h N:N|K|L n:n|m|k s:s|t|c|b', t`
C For $M^n \subset \mathbb R^N$ the pairs $(p, v)$ with $p \in M$ and $v$ perpendicular to $T_pM$ form a vector bundle over $M$ of rank $N - n$.
> Near a point, $M = \{G_1 = \dots = G_r = 0\}$ with $r = N - n$ and independent gradients.
> The gradients $\nabla G_i(p)$ are perpendicular to $T_pM = \ker dG_p$.
> The normal space has dimension $N - n = r$. So these $r$ independent vectors are a basis of it.
> So $(p, s) \mapsto \left(p, \sum s_i\nabla G_i(p)\right)$ is a local product, linear in $s$ and smooth. Changes between two of them are smooth.
n - 1 1,2 3
F $r$ $i$
x2 The gradients $\nabla G_i(p)$ are perpendicular to each other. ;; They are only independent, like the gradients of $x$ and $x + y$ ;; What they are perpendicular to is $T_pM$.
x3 The normal space has dimension $n$, so $n$ of these vectors are a basis of it. ;; $n$ is the dimension of the tangent space ;; Tangent and normal space together have dimension $N$.
x4 So $(p, s) \mapsto \left(p, \sum s_i\nabla G_i(p)\right)$ is a product over all of $M$. ;; The $G_i$ exist near a point only, and the bundle can be twisted ;; It is a product over a small piece of $M$.
u1 that $M$ is a submanifold
T The equations of $M$ hand you a frame of normal vectors.`);
export const tube = P('M:M|X|Y|S E:E|F|\\phi|\\psi p:p|x|a q:q|y|b v:v|u|c w:w|z|s', t`
C For a compact $M \subset \mathbb R^N$ and small $\varepsilon > 0$ the map $E(p, v) = p + v$ is a diffeomorphism from the normal vectors with $|v| < \varepsilon$ on to a neighbourhood of $M$.
> At $(p, 0)$ the derivative of $E$ is the identity on $T_pM$ and on the normal space. So $E$ is a local diffeomorphism near $(p, 0)$.
> Suppose $E$ is one to one for no $\varepsilon$. Then there are different pairs with $p_k + v_k = q_k + w_k$ and $v_k, w_k \to 0$.
> $M$ is compact, so along a subsequence $p_k \to p$ and $q_k \to q$, and $p = q$ in the limit.
> So for large $k$ both pairs lie near $(p, 0)$, where $E$ is one to one. Contradiction.
> So for small $\varepsilon$, $E$ is a one to one local diffeomorphism, hence a diffeomorphism on to an open set.
n - - 2 1,3 1,4
F $k$ $q$
x1 At $(p, 0)$ the derivative of $E$ is the identity on $T_pM$ and on the normal space. So $E$ is one to one on all normal vectors. ;; The normals of a circle all meet in its centre ;; An invertible derivative works near a point only.
x3 As $v_k$ and $w_k$ tend to 0, $p_k = q_k$ for large $k$. ;; They only get close to each other ;; Compactness gives a common limit.
x5 So for every $\varepsilon > 0$, $E$ is a diffeomorphism on to an open set. ;; For a sphere of radius $R$ it fails as soon as $\varepsilon > R$ ;; Only small $\varepsilon$ are allowed.
u3 that $M$ is compact
d $M$ is compact ;; the union of the curves $y = \frac{@k}{x}$ and $y = 0$, for $x > 0$ ;; two circles of radius $@k$ with centres $@{m}$ apart // a line // an ellipse with half axes $@k$ and 1 ;; The two curves come closer and closer, so no $\varepsilon$ is small enough for all points. For the others one $\varepsilon$ works
T Compactness turns "near each point" into "near all points, with one $\varepsilon$".`, { k: (r) => int(r, 2, 40), m: (r, v) => 2 * v.k + int(r, 1, 9) });
export const smoothing = P('M:M|X|Y|S f:f|g|F|\\phi h:h|\\psi|\\chi|\\eta s:s|u|a r:r|\\pi|\\tau|\\theta N:N|L|K|Z \\varepsilon', t`
C A continuous map $f : M \to N$ into a compact manifold $N \subset \mathbb R^k$ is homotopic to a smooth map.
> $N$ has a tube: a smooth map $r$ to $N$ from all points at distance less than $\varepsilon$ from $N$, with $r = \text{id}$ on $N$.
> With a partition of unity, blend values of $f$ to a smooth $h : M \to \mathbb R^k$ with $|h - f| < \varepsilon$ everywhere.
> So every point of the segment from $f(p)$ to $h(p)$ has distance less than $\varepsilon$ from $f(p) \in N$, and lies in the tube.
> So $r((1 - s)f + sh)$ is a homotopy in $N$ from $f$ to the smooth map $r \circ h$.
n - 1 1,2 3
F $p$
x2 With a partition of unity, blend values of $f$ to a smooth $h : M \to N$ with $|h - f| < \varepsilon$ everywhere. ;; Means of points of $N$ do not lie in $N$: think of a circle ;; $h$ goes to $\mathbb R^k$, near $N$.
x3 So the segment from $f(p)$ to $h(p)$ lies in $N$. ;; A chord of a circle does not lie in the circle ;; It lies in the tube, and $r$ brings it back to $N$.
x4 So $r((1 - s)f + sh)$ is a smooth homotopy in $N$ from $f$ to the smooth map $r \circ h$. ;; At $s = 0$ it is $f$, which is only continuous ;; It is a continuous homotopy, and its end is smooth.
u1 that $N$ is compact
T Go off the manifold, average there, come back.`);

export const transversePreimage = P(`${FN} Z:Z|S|L|B G:G|H|\\psi|\\theta p:p|a|b q:q|y|c M k:k|r|l`, t`
C If $F : M \to N$ is transverse to $Z \subset N$, that is $dF_p(T_pM) + T_qZ = T_qN$ whenever $q = F(p) \in Z$, then $F^{-1}(Z)$ is a submanifold of codimension $k = \text{codim}\,Z$.
> Near $q \in Z$ write $Z = \{G = 0\}$ with a submersion $G$ to $\mathbb R^k$.
> Near $p$ then $F^{-1}(Z) = \{G \circ F = 0\}$.
> $dG_q$ is onto with kernel $T_qZ$. By transversality it is still onto on the image of $dF_p$, so $d(G \circ F)_p$ is onto.
> So 0 is a regular value of $G \circ F$ near $p$, and the preimage has codimension $k$.
n - 1 1 2,3
x3 By transversality $dF_p$ is onto, so $d(G \circ F)_p = dG_q \circ dF_p$ is onto. ;; A line that crosses a surface is transverse to it, and its $dF_p$ is not onto ;; Together with $T_qZ$ the image fills $T_qN$, and $dG_q$ kills $T_qZ$.
x4 So 0 is a regular value of $G \circ F$ near $p$, and the preimage has dimension $k$. ;; $k$ equations take $k$ dimensions away ;; $k$ is the codimension.
x2 Near $p$ then $F^{-1}(Z) = \{F = 0\}$. ;; $F$ takes values in $N$, and $Z$ is more than one point ;; A point $x$ lies in the preimage when $G(F(x)) = 0$.
u3 that $F$ is transverse to $Z$
T Codimensions are kept. So two submanifolds in general position meet in codimension $k + l$.`);
export const parametric = P(`${FN} Z:Z|L|B|A W:W|V|P|Q s:s|u|b|c a:a|z|x|y v:v|q|r`, t`
C If $F : M \times S \to N$ is transverse to $Z$, then for almost every $s \in S$ the map $F_s = F(\cdot, s)$ is transverse to $Z$.
> $W = F^{-1}(Z)$ is a submanifold. By Sard's theorem almost every $s$ is a regular value of the projection $\pi : W \to S$. Take such an $s$.
> Let $F(p, s) \in Z$ and let $a$ be tangent to $N$ there. As $F$ is transverse, there is $(v, e)$ with $dF(v, e) - a$ tangent to $Z$.
> As $s$ is regular for $\pi$, some $(w, e)$ with the same $e$ is tangent to $W$. So $dF(w, e)$ is tangent to $Z$.
> Subtract: $dF_s(v - w) - a$ is tangent to $Z$. So $F_s$ is transverse to $Z$ at $p$.
n - 1 1,2 2,3
F $e$ $p$
x1 $W = F^{-1}(Z)$ is a submanifold, so every $s$ is a regular value of the projection $\pi : W \to S$. ;; Projecting a sphere to a line has two critical values ;; Sard's theorem gives almost every $s$.
x4 Subtract: $dF_s(v - w) = a$. So $F_s$ is a submersion at $p$. ;; Vectors tangent to $Z$ have been dropped on the way ;; The equation holds up to a vector tangent to $Z$, and that is transversality.
x3 As $s$ is regular for $\pi$, $(0, e)$ is tangent to $W$ for every $e$. ;; Regular says that some tangent vector of $W$ lies over $e$ ;; Its first part $w$ is seldom 0.
u1 Sard's theorem
T With enough parameters to push, almost every push makes things cross properly.`);
export const degreeTwo = P(`F:F|f|g|\\phi H:H|G|\\psi|h y:y|q|b|z M:M|X|Y|S`, t`
C Let $M$ be compact, $\dim M = \dim N$, and $H$ a homotopy from $F_0$ to $F_1$. If $y$ is a regular value of $F_0$, $F_1$ and $H$, then $F_0^{-1}(y)$ and $F_1^{-1}(y)$ have equally many points mod 2.
> $H^{-1}(y) \subset M \times [0, 1]$ is a compact manifold of dimension $\dim M + 1 - \dim N = 1$.
> Its boundary points are its points with $s = 0$ or $s = 1$.
> These are $F_0^{-1}(y)$ on one end and $F_1^{-1}(y)$ on the other.
> A compact 1-manifold has an even number of boundary points.
> So the two numbers add up to an even number.
n - 1 2 - 3,4
x5 So the two numbers are equal. ;; A curve can start and end on the same side, and two points vanish together ;; Only their sum is known to be even.
x1 $H^{-1}(y) \subset M \times [0, 1]$ is a finite set of points. ;; $M \times [0, 1]$ has one dimension more than $N$ ;; The preimage has dimension 1.
x4 A compact 1-manifold has exactly two boundary points. ;; It can be a circle, or have several components ;; The number is even, that is all.
u1 that $M$ is compact
T Follow the preimages during the homotopy: they are born and die in pairs.`);
export const noRetraction = P(`r:r|h|\\phi|\\psi y:y|a|b|q n:n|m|k f:f|g|F|G`, t`
C There is no smooth map $r : D^n \to S^{n-1}$ with $r = \text{id}$ on $S^{n-1}$. So every smooth $f : D^n \to D^n$ has a fixed point.
> Suppose there is such an $r$. By Sard's theorem it has a regular value $y \in S^{n-1}$.
> $r^{-1}(y)$ is a compact 1-manifold, and its boundary points are its points on $S^{n-1}$.
> On $S^{n-1}$ the map $r$ is the identity, so $y$ is the only boundary point.
> But the number of boundary points is even. Contradiction.
> If $f$ had no fixed point, let $r(x)$ be the point where the ray from $f(x)$ through $x$ leaves $D^n$. This would be such an $r$, so $f$ has a fixed point.
n - 1 2 3 4
F $x$
x3 On $S^{n-1}$ the map $r$ is the identity, so there are no boundary points. ;; $r(y) = y$, so $y$ itself is one ;; There is exactly one.
x5 If $f$ had no fixed point, let $r(x)$ be the point where the ray from $x$ through $f(x)$ leaves $D^n$. This would be such an $r$, so $f$ has a fixed point. ;; For $x$ on the sphere this ray goes inwards and leaves on the other side ;; Start at $f(x)$ and go through $x$.
x2 $r^{-1}(y)$ is a compact 1-manifold, so it is a circle. ;; It can also have closed intervals as components ;; Its ends lie on $S^{n-1}$.
u1 Sard's theorem
u4 that compact 1-manifolds have an even number of ends
T Start at $y$ and follow the curve of points sent to $y$. It has to come out somewhere, and there is no place for it.`);
export const separation = P(`S:S|M|L|H x:x|a|b|q p:p|c|y v:v|u|w W:W|D|\\chi`, t`
C The complement of a compact connected hypersurface $S \subset \mathbb R^n$, $n \ge 2$, has exactly two components.
> For $x \notin S$ let $W(x)$ be the degree mod 2 of $S \to S^{n-1}$, $p \mapsto \frac{p - x}{|p - x|}$. Small moves of $x$ give a homotopy, so $W$ is constant on each component.
> For a regular value $v$, $W(x)$ is the number, mod 2, of points where the ray from $x$ in the direction $v$ meets $S$.
> Move $x$ through $S$ along such a ray: one point is lost and $W$ changes. So there are at least two components.
> From any point outside $S$ walk to a place close to $S$, and then along $S$, keeping close, to one fixed point of $S$. $S$ is connected, so this is possible.
> There one arrives on one of two sides. So there are at most two components.
n - 1 2 - 3,4
x3 Move $x$ through $S$ along such a ray: one point is lost, and mod 2 nothing changes. ;; One is an odd number ;; $W$ changes from 0 to 1 or back.
x5 There one arrives always on the same side. So any two points can be joined, and there is one component. ;; Points on the two sides have different numbers of crossings ;; There are two sides, so at most two components.
x2 For a regular value $v$, $W(x)$ is the number of points where the ray from $x$ in the direction $v$ meets $S$, and this number is 0 or 1. ;; A ray can cross a bent surface many times ;; $W$ is this number mod 2.
u4 that $S$ is connected
T Inside or outside? Count the crossings on the way out: odd means inside.`);
export const circleMaps = P(`f:f|F|\\phi g:g|G|\\psi a:a|u|x|p b:b|v|y|q s:s|r|c \\theta:\\theta|t|\\alpha|\\beta`, t`
C Two continuous maps $f, g : S^1 \to S^1$ of the same degree $k$ are homotopic.
> Write $f(e^{i\theta}) = e^{ia(\theta)}$ and $g(e^{i\theta}) = e^{ib(\theta)}$ with continuous $a, b : [0, 2\pi] \to \mathbb R$. Then $a(2\pi) - a(0) = b(2\pi) - b(0) = 2\pi k$.
> Let $a_s = (1 - s)a + sb$ for $0 \le s \le 1$.
> Then $a_s(2\pi) - a_s(0) = (1 - s)2\pi k + s2\pi k = 2\pi k$ for every $s$.
> So $e^{ia_s(\theta)}$ has the same value at both ends and is a map of the circle, for every $s$. This is a homotopy from $f$ to $g$.
n - 1 2 3
F $k$
x1 Write $f(e^{i\theta}) = e^{ia(\theta)}$ and $g(e^{i\theta}) = e^{ib(\theta)}$ with continuous $a, b : [0, 2\pi] \to \mathbb R$. Then $a(2\pi) = a(0)$ and $b(2\pi) = b(0)$. ;; The angle may gain full turns, and their number is the degree ;; $a(2\pi) - a(0) = 2\pi k$.
x3 Then $a_s(2\pi) - a_s(0)$ is a multiple of $2\pi$ for every $s$, whatever the degrees of $f$ and $g$ are. ;; With degrees 0 and 1 it is $2\pi s$ ;; It is constant because the degrees are equal.
x4 So $e^{ia_s(\theta)}$ is a map of the circle for every $s$, and it is one to one. ;; For $k = 2$ no map in the family is one to one ;; It is enough that it is well defined and continuous.
u3 that the degrees are equal
T Unroll the circle. On the line two functions can always be blended.`);

export const morseLemma = P(`f:f|g|F|\\phi h:h|H|a|b y:y|u|v|w|z k:k|r|l p:p|q|c`, t`
C Near a critical point $p$ with invertible second derivative matrix there are coordinates $y$ with $f = f(p) - y_1^2 - \dots - y_k^2 + y_{k+1}^2 + \dots + y_n^2$.
> With $p = 0$ and $df_p = 0$, Taylor's formula gives $f(x) = f(p) + \sum x_ix_jh_{ij}(x)$ with smooth $h_{ij} = h_{ji}$, and the matrix $h(0)$ is invertible.
> After a linear change of the $x_i$ we have $h_{11}(0) \ne 0$.
> Complete the square: $y_1 = \sqrt{|h_{11}|}\left(x_1 + \sum_{i>1} x_i\frac{h_{i1}}{h_{11}}\right)$. Then $f = f(p) \pm y_1^2 +$ a form of the same kind in $x_2, \dots, x_n$.
> $(y_1, x_2, \dots, x_n)$ is a chart near 0, by the inverse function theorem, and the new form again has an invertible matrix at 0.
> Repeat with $x_2$, and so on. After $n$ steps only squares are left. Put the negative ones first.
n - 1 2 3 4
F $x$ $i$ $j$ $n$
x1 With $p = 0$ and $df_p = 0$, Taylor's formula gives $f(x) = f(p) + \sum x_ix_jh_{ij}$ with constant numbers $h_{ij} = h_{ji}$, near $p$. ;; That drops all terms of higher order ;; The $h_{ij}$ are functions of $x$.
x2 As $h(0)$ is invertible, $h_{11}(0) \ne 0$ in every coordinate system. ;; For $f = x_1x_2$ the matrix is invertible and $h_{11} = 0$ ;; Turn the coordinates first.
x5 Repeat with $x_2$, and so on. After $n$ steps $f = f(p) + y_1^2 + \dots + y_n^2$. ;; That would make every critical point a minimum ;; The signs are kept. The number of minus signs is the index.
u1 that $p$ is critical
u4 the inverse function theorem
T Completing the square, with functions as coefficients.`);
export const genericHeight = P(`M:M|X|Y|S u:u|w|a|b v:v|y|z G:G|F|\\phi|\\psi p:p|q|c`, t`
C For a compact $M^n \subset \mathbb R^N$ and almost every $u \in \mathbb R^N$ the function $h_u(p) = p \cdot u$ on $M$ has only nondegenerate critical points.
> $p$ is critical for $h_u$ exactly when $u$ is perpendicular to $T_pM$, that is, when $(p, u)$ is in the normal bundle.
> Let $G(p, v) = v$ on the normal bundle, a map between manifolds of dimension $N$. The critical points of $h_u$ are the preimages of $u$.
> In coordinates $x$ on $M$ a normal vector has $v \cdot \frac{\partial p}{\partial x_i} = 0$. Differentiate along a curve with $v' = 0$: $\sum_j v \cdot \frac{\partial^2p}{\partial x_i\partial x_j}x_j' = 0$.
> So $dG$ kills a vector at $(p, v)$ exactly when the second derivative matrix of $h_v$ at $p$ is singular.
> By Sard's theorem almost every $u$ is a regular value of $G$. For these all critical points of $h_u$ are nondegenerate.
n - 1 2 3 4
F $x$ $i$ $j$ $h$
x5 By Sard's theorem every $u$ is a regular value of $G$. For these all critical points of $h_u$ are nondegenerate. ;; A torus lying flat has whole circles of highest and lowest points ;; Almost every, not every.
x4 So $dG$ kills a vector at $(p, v)$ exactly when $p$ is a critical point of $h_v$. ;; Every pair in the normal bundle has $p$ critical for $h_v$ ;; It is the degenerate ones that are found.
x1 $p$ is critical for $h_u$ exactly when $u$ is tangent to $M$ at $p$. ;; At the top of a hill the direction up is perpendicular to the ground ;; $dh_u(w) = w \cdot u = 0$ for all tangent $w$.
u5 Sard's theorem
T Tilt a surface a little at random. Then all its peaks, pits and passes are honest ones.`);
export const fundamentalAlgebra = P(`P:P|Q|F|f y:y|w|b|q R:R|U|V|B`, t`
C Every complex polynomial $P$ that is not constant has a zero.
> With a point at infinity $P$ becomes a smooth map of the sphere $S^2$ to itself.
> Its critical points are the zeros of $P'$ and perhaps infinity, a finite set. So the regular values form a sphere without finitely many points, a connected set $R$.
> Over $R$ the number of points in $P^{-1}(y)$ is finite and locally constant, as $S^2$ is compact. So it is constant on $R$.
> It is not 0, because $P$ has infinitely many values and so some value in $R$.
> So $P$ takes every regular value, and critical values are taken by definition. So $P$ is onto, and takes the value 0.
n - 1 2 2,3 4
x3 The number of points in $P^{-1}(y)$ is the same for every $y \in S^2$. ;; At a critical value preimages melt together, as for $z^2 = 0$ ;; It is constant over the regular values.
x5 So $P$ takes every value exactly once, and so it takes the value 0. ;; $z^2$ takes most values twice ;; At least once is what follows.
x2 The critical points are the zeros of $P'$, and there are none in general. So all values are regular. ;; $P'$ is a polynomial too, and usually has zeros ;; There are finitely many, and that leaves $R$ connected.
u2 that a sphere without finitely many points is connected
u3 that $S^2$ is compact
T Milnor's proof. A finite set can not cut a sphere, so one count is valid nearly everywhere.`);
