// Chapter 10: the proofs of de Rham cohomology.
import { P, int, t } from './lib.js';
const K = (lo, hi) => ({ k: (r) => int(r, lo, hi) }), W = 'W:\\omega|\\mu|\\sigma|\\eta|\\tau', MM = 'M:M|N|X|Q|Y';

export const loopsExact = P(`${W} ${MM} f:f|g|h|u p:p|a|b|m q:q|x|y|s c:c|\\gamma|\\beta`, t`
C Let $W$ be a form of degree 1 on a connected manifold $M$. Then $W = df$ for a function $f$ if and only if $\oint W = 0$ round every closed curve.
> If $W = df$, then $\int_c W = f(q) - f(p)$ for a curve $c$ from $p$ to $q$. For a closed curve this is 0.
> Now let all loop integrals be 0. Choose $p$. For two curves from $p$ to $q$ the way out along the one and back along the other is a loop. So both give the same integral of $W$.
> So $f(q) = \int_p^q W$ depends on $q$ only. Every $q$ can be reached, since $M$ is connected.
> In a chart write $W = \sum_i a_i\,dx^i$. A step from $q$ along $x^i$ changes $f$ by $\int a_i\,dx^i$ over the step. So $\frac{\partial f}{\partial x^i} = a_i$.
> So $df = \sum_i a_i\,dx^i = W$ in every chart.
n - - 2 3 4
F $i$ $x$ $x^i$ $a_i$ $p$ $q$ $c$
x1 If $W = df$, then $\int_c W = f(q) + f(p)$ for a curve $c$ from $p$ to $q$. For a closed curve this is $2f(p)$. ;; For $W = dx$ and the curve from 0 to $@k$ the integral is $@k$. With $f = x + 1$ the sum would be $@k + 2$ ;; It is a difference, and then the constant in $f$ does not matter.
x2 Now let all loop integrals be 0. Choose $p$. Then the integral of $W$ along every curve from $p$ to $q$ is 0. ;; $dx$ has the integral 0 round loops, but $@k$ from $x = 0$ to $x = @k$ ;; The curves from $p$ to $q$ give the same number, and this need not be 0.
x4 In a chart write $W = \sum_i a_i\,dx^i$. A step from $q$ along $x^i$ changes $f$ by $a_i(q)$, whatever its length. ;; For $W = @k\,dx$ a step of length 2 changes $f$ by $2 \cdot @k$ ;; The change is the integral over the step.
T Define the function by walking. The loops say that the way does not matter.`, K(2, 9));
export const poincareOne = P(`${W} f:f|g|h|u a:a|b|c|q s:s|t`, t`
C Let $W = \sum_i a_i\,dx^i$ be closed on a region of $\mathbb R^n$ that contains with $x$ also the segment from 0 to $x$. Then $W = df$ with $f(x) = \int_0^1 \sum_i a_i(sx)\,x^i\,ds$.
> The segment lies in the region, so $f$ is defined and smooth.
> Differentiate under the integral: $\frac{\partial f}{\partial x^j} = \int_0^1 \left(a_j(sx) + \sum_i s\,x^i\,\frac{\partial a_i}{\partial x^j}(sx)\right)ds$.
> $W$ is closed, so $\frac{\partial a_i}{\partial x^j} = \frac{\partial a_j}{\partial x^i}$.
> So the integrand is $a_j(sx) + s\,\frac{d}{ds}a_j(sx) = \frac{d}{ds}\left(s\,a_j(sx)\right)$.
> So $\frac{\partial f}{\partial x^j} = 1 \cdot a_j(x) - 0 = a_j(x)$ for each $j$. That is $df = W$.
n - 1 - 2,3 4
F $n$ $i$ $j$ $x$ $a_i$ $a_j$ $x^i$ $x^j$ $f$ $s$
x2 Differentiate under the integral: $\frac{\partial f}{\partial x^j} = \int_0^1 a_j(sx)\,ds$. ;; $x^j$ stands in $a_i(sx)$ too, and the product rule gives a second term ;; The terms $s\,x^i\,\frac{\partial a_i}{\partial x^j}$ are missing.
x3 $W$ is closed, so $\frac{\partial a_i}{\partial x^j} = -\frac{\partial a_j}{\partial x^i}$. ;; For $W = d(xy) = y\,dx + x\,dy$ both derivatives are 1 ;; $dW = 0$ says that they are equal.
x4 So the integrand is $a_j(sx) + s\,\frac{d}{ds}a_j(sx) = \frac{d}{ds}\,a_j(sx)$. ;; The product rule for $s \cdot a_j(sx)$ gives both terms. $\frac{d}{ds}\,a_j(sx)$ is not one of them ;; It is the derivative of $s\,a_j(sx)$.
x5 So $\frac{\partial f}{\partial x^j} = a_j(x) - a_j(0)$ for each $j$. ;; For $W = @k\,dx$ this would be 0, but $f = @k\,x$ ;; At $s = 0$ the bracket $s\,a_j(sx)$ is 0.
d the region contains the segments from 0 ;; $\frac{x\,dy - y\,dx}{x^2 + y^2}$ on the plane without 0 ;; $@k\,x\,dx$ on the plane without 0 // $y\,dx + x\,dy$ on the disc of radius $@k$ // $\frac{x\,dy - y\,dx}{x^2 + y^2}$ on the half plane $x > @k$ ;; The first gives $2\pi$ round 0. The others are derivatives of functions
T Walk straight from 0 to $x$ and add up. Closed means that the straight way is as good as any other.`, K(2, 9));
export const homotopyOperator = P(`${W} ${MM} f:f|u|h g:g|v|w H:H|G|F K:K|L|T|S`, t`
C Let $f, g : M \to N'$ be joined by a smooth map $H : M \times [0, 1] \to N'$. Then $f^*W - g^*W$ is exact for every closed $W$.
> On $M \times [0, 1]$ write a form as $\alpha + ds \wedge \beta$, where $\alpha$ and $\beta$ contain no $ds$. Put $K(\alpha + ds \wedge \beta) = \int_0^1 \beta\,ds$.
> $K$ lowers the degree by 1: it is a sum over the small steps from the bottom to the top.
> $d(\alpha + ds \wedge \beta) = d_M\alpha + ds \wedge \left(\frac{\partial\alpha}{\partial s} - d_M\beta\right)$, where $d_M$ differentiates along $M$ only.
> So for $\theta = \alpha + ds \wedge \beta$ we get $K(d\theta) + d(K\theta) = \int_0^1 \frac{\partial\alpha}{\partial s}\,ds = \alpha|_{s=1} - \alpha|_{s=0}$.
> For $\theta = H^*W$ the end values are $g^*W$ at $s = 1$ and $f^*W$ at $s = 0$, if $H$ starts at $f$. And $d\theta = H^*(dW) = 0$.
> So $g^*W - f^*W = d(K(H^*W))$. So $f^*W - g^*W$ is exact.
n - 1 - 1,3 - 4,5
F $M$ $s$ $\alpha$ $\beta$ $\theta$ $d_M$ $N'$
x3 $d(\alpha + ds \wedge \beta) = d_M\alpha + ds \wedge \left(\frac{\partial\alpha}{\partial s} + d_M\beta\right)$, where $d_M$ differentiates along $M$ only. ;; $d(ds \wedge \beta) = -ds \wedge d\beta$: moving $d$ past $ds$ costs a sign ;; The sign before $d_M\beta$ is minus.
x4 So for $\theta = \alpha + ds \wedge \beta$ we get $K(d\theta) + d(K\theta) = \int_0^1 \alpha\,ds$. ;; $K(d\theta)$ contains the derivative of $\alpha$ by $s$, not $\alpha$ ;; The integral of $\frac{\partial\alpha}{\partial s}$ gives the difference of the end values.
x5 For $\theta = H^*W$ the end values are $g^*W$ at $s = 1$ and $f^*W$ at $s = 0$, if $H$ starts at $f$. And $d\theta = H^*W$. ;; $d$ commutes with pulling back, and $dW = 0$ ;; $d\theta = 0$.
x6 So $g^*W = f^*W$ as forms. ;; On the line $f(x) = x$ and $g(x) = 0$ are homotopic, but $dx$ goes to $dx$ and to 0 ;; They differ by an exact form.
d $W$ is closed ;; $W = x\,dy$ on the plane, $f$ a unit circle and $g$ constant ;; $W = @k\,dx$ on the plane, $f$ a unit circle and $g$ constant // $W = d\theta$ on the plane without 0, two circles round 0 of radius 1 and $@k$ // $W = x\,dx$ on the plane, two circles of radius $@k$ ;; $\oint x\,dy = \pi$ is not 0. The others are closed
T Prisms over small cells: their walls cancel, and top minus bottom is left.`, K(2, 9));
export const fromLoops = P(`${MM} ${W} f:f|g|h|u p:p|q|a F:\\phi|\\psi|\\chi b:b|r|s`, t`
C Let $M$ be connected and $F$ a homomorphism from the loops at $p$, up to homotopy, to the numbers under addition. Then there is a closed form $W$ of degree 1 on $M$ with $\oint_c W = F(c)$ for every loop $c$ at $p$.
> Let $\tilde M \to M$ be the cover whose points are the curves from $p$, up to homotopy with fixed ends. A loop $c$ acts on it: first $c$, then the curve.
> Cover $M$ by small balls $U_i$ with a partition of unity $b_i$. Over $U_i$ there is a smooth function $f_i$ on $\tilde M$, constant on each sheet, with $f_i(c \cdot y) = f_i(y) + F(c)$: choose its value on one sheet, and the rule gives the others.
> Put $f = \sum_i b_if_i$. The $b_i$ add up to 1, so $f(c \cdot y) = f(y) + F(c)$ on all of $\tilde M$.
> So $df$ does not change under the action of the loops. So $df$ comes from a form $W$ on $M$, and $W$ is closed.
> A loop $c$ lifts to a curve from $y$ to $c \cdot y$. So $\oint_c W = f(c \cdot y) - f(y) = F(c)$.
n - 1 2 3 3,4
F $c$ $y$ $i$ $U_i$ $b_i$ $f_i$ $\tilde M$
x2 Cover $M$ by small balls $U_i$ with a partition of unity $b_i$. Over $U_i$ there is a constant function $f_i$ on $\tilde M$ with $f_i(c \cdot y) = f_i(y) + F(c)$. ;; A constant $f_i$ gives $F(c) = 0$ for all loops ;; It is constant on each sheet, but the sheets have different values.
x3 Put $f = \sum_i b_if_i$. Then $f(c \cdot y) = f(y)$ on all of $\tilde M$. ;; Each $f_i$ grows by $F(c)$, and so does their mean ;; It grows by $F(c)$.
x4 So $f$ does not change under the action of the loops. So $f$ comes from a function on $M$. ;; $f(c \cdot y) = f(y) + F(c)$: the function does change ;; Only $df$ comes down to $M$.
x5 A loop $c$ lifts to a closed curve in $\tilde M$. So $\oint_c W = 0$. ;; For the circle the lift runs from one point of the line to another ;; The lift runs from $y$ to $c \cdot y$.
T The function climbs a staircase. On $M$ only its slope can be seen.`);

export const mvExact = P(`${W} ${MM} U:U|A|O V:V|B|D b:b|\\rho|r|h a:\\alpha|\\lambda|\\nu`, t`
C Let $M = U \cup V$, both open. Each closed $W$ on $U \cap V$ gives a class $\delta W$ on $M$. It is 0 exactly if $W = a_1 - a_2$, with $a_1$ closed on $U$ and $a_2$ on $V$.
> Let $b_U, b_V$ be a partition of unity for $U$ and $V$. Then $b_VW$, continued by 0, is a form on $U$, and $b_UW$ one on $V$.
> So $W = b_VW - (-b_UW)$ on $U \cap V$: a difference of a form on $U$ and a form on $V$, though in general not of closed ones.
> $d(b_VW) = db_V \wedge W$ and $d(-b_UW) = -db_U \wedge W$. These agree on $U \cap V$, since $db_U + db_V = 0$. So together they are one closed form $\delta W$ on $M$.
> Let $\delta W = d\eta'$ on $M$. Then $a_1 = b_VW - \eta'$ is closed on $U$ and $a_2 = -b_UW - \eta'$ is closed on $V$, and $a_1 - a_2 = W$.
> Let $W = a_1 - a_2$ with closed $a_1, a_2$. Then $b_VW - a_1$ and $-b_UW - a_2$ agree on $U \cap V$: one form on $M$, with the derivative $\delta W$.
n - 1 2 2,3 2,3
F $a_1$ $a_2$ $\eta'$ $\delta$ $b_U$ $b_V$ $b$
x1 Let $b_U, b_V$ be a partition of unity for $U$ and $V$. Then $b_UW$, continued by 0, is a form on $U$, and $b_VW$ one on $V$. ;; $b_U$ need not tend to 0 towards the part of $U$ outside $V$. There $W$ has no value ;; On $U$ the factor $b_V$ is needed, which is 0 there.
x3 $d(b_VW) = db_V \wedge W$ and $d(-b_UW) = -db_U \wedge W$. These agree on $U \cap V$, since $db_U = db_V$. ;; $b_U + b_V = 1$ gives $db_U = -db_V$ ;; The sum of the derivatives is 0.
x4 Let $\delta W = d\eta'$ on $M$. Then $b_VW$ is closed on $U$, and $-b_UW$ is closed on $V$. ;; $d(b_VW) = \delta W$, and this is not 0 as a form ;; First $\eta'$ must be taken away.
x5 Let $W = a_1 - a_2$ with closed $a_1, a_2$. Then $a_1$ and $a_2$ agree on $U \cap V$, so together they are one closed form on $M$, and its class is $\delta W$. ;; Their difference is $W$ ;; Only $b_VW - a_1$ and $-b_UW - a_2$ agree.
T Fade the form out to one side. The slope of the fade carries the class.`);
export const spheresH = P(`U:U|A|O|D V:V|B|E|C n:n|m|p|q k:k|i|r`, t`
C For $n \ge 2$ and $k \ge 2$ we have $H^k(S^n) \cong H^{k-1}(S^{n-1})$. And $H^1(S^n) = 0$ for $n \ge 2$, $H^1(S^1) \cong \mathbb R$.
> Let $U$ and $V$ be the sphere without its south pole and without its north pole. Both are like $\mathbb R^n$, so $H^j(U) = H^j(V) = 0$ for $j \ge 1$.
> $U \cap V$ can be pushed to the equator. So $H^j(U \cap V) \cong H^j(S^{n-1})$.
> For $k \ge 2$ the sequence of Mayer and Vietoris reads $0 \to H^{k-1}(U \cap V) \to H^k(S^n) \to 0$. So $H^k(S^n) \cong H^{k-1}(S^{n-1})$.
> For $k = 1$ it says that $H^1(S^n)$ is $H^0(U \cap V)$ divided by the differences $a - b$ of a constant on $U$ and one on $V$.
> For $n \ge 2$ the equator is connected, and the differences fill $H^0(U \cap V) = \mathbb R$: $H^1(S^n) = 0$. For $n = 1$ it has two points, and they fill only the diagonal of $\mathbb R^2$: $H^1(S^1) \cong \mathbb R$.
n - 1 1,2 1 2,4
F $k$ $j$ $a$ $b$ $H$
x1 Let $U$ and $V$ be the sphere without its south pole and without its north pole. Both are like $\mathbb R^n$, so $H^j(U) = H^j(V) = 0$ for all $j \ge 0$. ;; $H^0$ holds the constant functions. For a connected set it is $\mathbb R$ ;; It is 0 only for $j \ge 1$.
x2 $U \cap V$ can be pushed to the equator. So $H^j(U \cap V) \cong H^j(S^n)$. ;; The equator of $S^n$ is an $S^{n-1}$. For $S^1$ it is two points ;; The equator has one dimension less.
x3 For $k \ge 2$ the sequence of Mayer and Vietoris reads $0 \to H^k(S^n) \to H^k(U \cap V) \to 0$. So $H^k(S^n) \cong H^k(S^{n-1})$. ;; The map into $H^k(S^n)$ comes from one degree lower. $H^2(S^2)$ is not $H^2(S^1) = 0$ ;; The degree goes down with the dimension.
x5 For $n \ge 2$ the equator is connected, $H^0(U \cap V) = \mathbb R$, and the differences are all 0. So $H^1(S^n) \cong \mathbb R$. ;; $a$ and $b$ are free, so $a - b$ is any number ;; The differences fill $\mathbb R$.
x5 For $n = 1$ the equator has two points, $H^0(U \cap V) = \mathbb R^2$, and the differences fill all of it. So $H^1(S^1) = 0$. ;; $a - b$ is the same number at both points ;; They fill the diagonal only, and $d\theta$ is not exact.
d ?Which sphere has $H^{@k}(S^n) \ne 0$? ;; $S^{@k}$ ;; $S^{@m}$ // $S^{2 \cdot @k}$ // $S^1$ ;; For $n \ge 1$ only $H^0$ and $H^n$ of $S^n$ are not 0
T One suspension after the other: each step moves the hole up by one degree.`, { k: (r) => int(r, 2, 9), m: (r) => int(r, 11, 17) });
export const circleFactor = P(`${MM} U:U|A|O V:V|B|D k:k|j|q a:a|x|u b:b|y|v`, t`
C For every manifold $M$ we have $H^k(M \times S^1) \cong H^k(M) \oplus H^{k-1}(M)$.
> Cover the circle by two arcs. Then $M \times S^1 = U \cup V$, where $U$ and $V$ can be pushed to a copy of $M$, and $U \cap V$ to two copies of $M$.
> So in each degree the map $(a, b) \mapsto a - b$ of the sequence goes from $H(M) \oplus H(M)$ to $H(M) \oplus H(M)$, and sends $(a, b)$ to $(a - b, a - b)$.
> Its kernel is the set of all $(a, a)$. Its image is the diagonal, and what is left over beside the diagonal is one more copy of $H(M)$.
> By exactness $H^k(M \times S^1)$ is built from the left over part in degree $k - 1$ and from the kernel in degree $k$.
> The first is $H^{k-1}(M)$ and the second is $H^k(M)$. For vector spaces this is a direct sum.
n - 1 2 1 3,4
F $H$ $M$
x1 Cover the circle by two arcs. Then $M \times S^1 = U \cup V$, where $U$, $V$ and $U \cap V$ can each be pushed to one copy of $M$. ;; Two arcs that cover a circle overlap at both ends ;; $U \cap V$ has two parts.
x2 So in each degree the map $(a, b) \mapsto a - b$ of the sequence goes from $H(M) \oplus H(M)$ to $H(M) \oplus H(M)$, and is an isomorphism. ;; $(a, a)$ goes to 0 ;; It sends $(a, b)$ to $(a - b, a - b)$.
x3 Its kernel is 0. Its image is the diagonal, and what is left over beside the diagonal is one more copy of $H(M)$. ;; Forms that agree have the difference 0, and all $(a, a)$ are such pairs ;; The kernel is a copy of $H(M)$.
x4 By exactness $H^k(M \times S^1)$ is built from the left over part in degree $k$ and from the kernel in degree $k + 1$. ;; The connecting map goes from degree $k - 1$ to degree $k$. For $k = 1$ and a point $M$ we would get 0, but $H^1(S^1) = \mathbb R$ ;; The degrees are $k - 1$ and $k$.
d ?What is $\dim H^{@k}(T^{@n})$ for the torus $T^{@n}$, by this rule used again and again? ;; $\binom{@n}{@k}$ ;; $@n$ // $2^{@n}$ // $\binom{@n}{@k} + 1$ ;; The rule is that of Pascal's triangle: each number is the sum of two in the row above
T For the torus the rule is that of Pascal's triangle.`, { n: (r) => int(r, 4, 12), k: (r, v) => int(r, 2, v.n - 2) });
export const projectiveH = P(`U:U|A|O V:V|B|D n:n|m k:k|j|i p:p|q|c`, t`
C For $n \ge 2$: $H^k(\mathbb CP^n) \cong H^k(\mathbb CP^{n-1})$ for $k < 2n$, and $H^{2n}(\mathbb CP^n) \cong \mathbb R$.
> Let $U$ be $\mathbb CP^n$ without a point $p$, and $V$ a ball about $p$. Then $U \cap V$ can be pushed to a sphere $S^{2n-1}$.
> $U$ can be pushed along the lines through $p$ to a copy of $\mathbb CP^{n-1}$ that does not contain $p$.
> $H^i(S^{2n-1}) = 0$ for $0 < i < 2n - 1$. So the sequence gives $H^k(\mathbb CP^n) \cong H^k(\mathbb CP^{n-1})$ for $1 < k < 2n - 1$. For $k = 0, 1$ it is true too, since $U$, $V$ and $U \cap V$ are connected.
> For $k = 2n - 1$ and $k = 2n$ the groups of $\mathbb CP^{n-1}$ and of the ball are 0. So $H^{2n-1}(\mathbb CP^n) = 0$ and $H^{2n}(\mathbb CP^n) \cong H^{2n-1}(S^{2n-1}) \cong \mathbb R$.
n - 1 1,2 1,2
F $i$ $k$ $n$ $H$
x1 Let $U$ be $\mathbb CP^n$ without a point $p$, and $V$ a ball about $p$. Then $U \cap V$ can be pushed to a sphere $S^n$. ;; The ball has the real dimension $2n$, so its rim has $2n - 1$ ;; It is $S^{2n-1}$.
x2 $U$ can be pushed along the lines through $p$ into the point $p$. ;; $p$ does not lie in $U$. For $\mathbb CP^2$ a line far from $p$ has an area that is not 0 ;; It is pushed away from $p$, onto a $\mathbb CP^{n-1}$.
x3 $H^i(S^{2n-1}) = 0$ for $0 < i < 2n - 1$. So the sequence gives $H^k(\mathbb CP^n) \cong H^k(\mathbb CP^{n-1})$ for $1 < k < 2n - 1$. For $k = 1$ it gives one more class, since $U \cap V$ is connected. ;; $U \cap V$ is connected. Then the constants on $U$ and $V$ already give all constants on $U \cap V$ ;; An extra class would need a $U \cap V$ in two parts.
x4 For $k = 2n$ the group of $\mathbb CP^{n-1}$ is 0. So $H^{2n}(\mathbb CP^n) = 0$. ;; $\mathbb CP^n$ is compact and oriented, so a volume form is not exact ;; $H^{2n-1}(S^{2n-1}) = \mathbb R$ is passed on.
x3 $H^i(S^{2n-1}) = 0$ for all $i$. So the sequence gives $H^k(\mathbb CP^n) \cong H^k(\mathbb CP^{n-1})$ for all $k$. ;; $H^{2n-1}(S^{2n-1}) = \mathbb R$ and $H^0 = \mathbb R$ ;; Only the degrees between 0 and $2n - 1$ are 0.
T From $\mathbb CP^1 = S^2$ on, each step adds one class, two degrees higher. So the Betti numbers are 1, 0, 1, 0, up to 1.`);
export const goodCovers = P(`${MM} U:U|A|O|B V:V|D|E|L k:k|j|q`, t`
C Let $M$ be covered by finitely many open sets $V_1, \dots, V_m$ such that each nonempty intersection of them is like $\mathbb R^n$. Then all $H^k(M)$ have finite dimension.
> Use induction on $m$. For $m = 1$ the manifold is like $\mathbb R^n$, and its cohomology is $\mathbb R$ in degree 0.
> Let $U = V_1 \cup \dots \cup V_{m-1}$. By the induction hypothesis $H^k(U)$ has finite dimension, and $H^k(V_m)$ too.
> $U \cap V_m$ is covered by the $m - 1$ sets $V_i \cap V_m$, and their intersections are again like $\mathbb R^n$ or empty. So $H^{k-1}(U \cap V_m)$ has finite dimension.
> The sequence of Mayer and Vietoris $H^{k-1}(U \cap V_m) \to H^k(M) \to H^k(U) \oplus H^k(V_m)$ is exact in the middle.
> So $\dim H^k(M)$ is at most $\dim H^{k-1}(U \cap V_m) + \dim H^k(U) + \dim H^k(V_m)$, which is finite.
n - 1 1,2 2 2,3,4
F $n$ $m$ $i$ $V_i$ $V_m$ $V_1$ $V_{m-1}$ $\dim$
x1 Use induction on $m$. For $m = 1$ the manifold is like $\mathbb R^n$, and all its cohomology groups are 0. ;; The constant functions give $H^0 = \mathbb R$ ;; Degree 0 is left.
x3 $U \cap V_m$ is like $\mathbb R^n$, as an intersection of sets of the cover. So $H^{k-1}(U \cap V_m)$ is 0 for $k \ge 2$. ;; $U$ is a union, not one of the sets. On a circle with three arcs $U \cap V_3$ has two parts ;; It is a union of $m - 1$ such sets.
x4 The sequence of Mayer and Vietoris $H^k(U \cap V_m) \to H^k(M) \to H^k(U) \oplus H^k(V_m)$ is exact in the middle. ;; The map into $H^k(M)$ raises the degree by 1 ;; It starts at $H^{k-1}(U \cap V_m)$.
x5 So $\dim H^k(M) = \dim H^k(U) + \dim H^k(V_m)$. ;; For the circle, two arcs, and $k = 1$ the right side is 0, but $H^1$ has dimension 1 ;; The part from $U \cap V_m$ is missing.
d the cover is finite ;; the plane without all points $(@k\,j, 0)$, $j$ a whole number ;; the plane without $@k$ points // a torus // a sphere without $@k$ points ;; There is a loop round each point that is left out, and these are independent. The others have finite good covers
T Exact in the middle: what is not seen on the right comes from the left.`, K(2, 9));

export const topCompact = P(`${MM} ${W} U:U|V|O f:f|g|h|u b:\\beta|\\lambda|\\nu`, t`
C Let $M$ be compact, connected and oriented, of dimension $n \ge 1$. A form $W$ of degree $n$ on $M$ is exact if and only if $\int_M W = 0$.
> If $W = db$, then $\int_M W = 0$ by Stokes' theorem, since $M$ has no boundary.
> In $\mathbb R^n$ a form $f\,dx^1 \wedge \dots \wedge dx^n$ with compact support and integral 0 is $db$ for some $b$ with compact support. (Integrate along one axis after the other.)
> Let $U_1$ and $U_2$ be charts that overlap, and $e_1$ a form with integral 1 and support in $U_1 \cap U_2$. By the statement in $\mathbb R^n$ every form with support in $U_1$ is a multiple of $e_1$, up to an exact form.
> $M$ is connected, so finitely many charts can be passed through one after the other. So any form with support in a chart is, up to exact forms, a multiple of one fixed $e$ with integral 1.
> A partition of unity cuts $W$ into finitely many such pieces. So $W = c\,e + db$ with a number $c$ and some $b$ on $M$.
> Integrating gives $\int_M W = c$. So $\int_M W = 0$ means $W = db$.
n - - 2 3 4 1,5
F $n$ $x$ $c$ $e$ $x^1$ $x^n$ $U_1$ $U_2$ $e_1$ $b$
x2 In $\mathbb R^n$ every form $f\,dx^1 \wedge \dots \wedge dx^n$ with compact support is $db$ for some $b$ with compact support. ;; By Stokes' theorem $\int db = 0$. A bump has a positive integral ;; The integral must be 0.
x3 Let $U_1$ and $U_2$ be charts that overlap, and $e_1$ a form with integral 1 and support in $U_1 \cap U_2$. By the statement in $\mathbb R^n$ every form with support in $U_1$ is equal to $e_1$, up to an exact form. ;; The form $@k\,e_1$ has the integral $@k$, and exact forms change no integral ;; It is a multiple of $e_1$.
x5 A partition of unity cuts $W$ into finitely many such pieces. Each piece has the integral 0, so $W = db$. ;; The pieces of $W$ can have any integrals, also if they add up to 0 ;; Each piece is a multiple of $e$, and only the sum counts.
d $M$ is connected ;; two spheres, $W$ the area form on the one and minus the area form on the other ;; one sphere, $W = z\,dA$ // a torus, $W = \sin(@k\,x)\,dx \wedge dy$ // one sphere of radius $@k$, $W = xy\,dA$ ;; On the two spheres the integral is 0 in all, but not on each. In the others $M$ is connected
T Mass can be pushed about inside a chart, and from chart to chart. Only the total amount can not be changed.`, K(2, 9));
export const nonOrientable = P(`${MM} ${W} s:\\sigma|a|s p:\\pi|q|r b:\\beta|\\lambda|\\nu`, t`
C Let $M$ be compact, connected and not orientable, of dimension $n$. Then every form $W$ of degree $n$ on $M$ is exact.
> Let $p : \tilde M \to M$ be the double cover of the orientations. It is compact, connected and oriented. The map $s$ that swaps the two points over each point reverses the orientation of $\tilde M$.
> $p \circ s = p$, so $s^*(p^*W) = p^*W$.
> $s$ reverses the orientation, so $\int_{\tilde M} s^*(p^*W) = -\int_{\tilde M} p^*W$. So $\int_{\tilde M} p^*W = 0$.
> So $p^*W = db$ for some $b$ on $\tilde M$, by the theorem for compact connected oriented manifolds.
> Put $b' = \frac12(b + s^*b)$. Then $s^*b' = b'$, so $b'$ comes from a form $c$ on $M$.
> $db' = \frac12(p^*W + s^*(p^*W)) = p^*W$. So $p^*(dc) = p^*W$, and $W = dc$, since $p$ is a local diffeomorphism.
n - 1 1,2 1,3 4 2,4,5
F $n$ $c$ $b'$ $\tilde M$ $b$
x1 Let $p : \tilde M \to M$ be the double cover of the orientations. It is compact and oriented, and it has two components, each like $M$. The map $s$ swaps them. ;; Then $M$ would be orientable ;; For $M$ not orientable the cover is connected.
x3 $s$ is a diffeomorphism, so $\int_{\tilde M} s^*(p^*W) = \int_{\tilde M} p^*W$. This holds for every diffeomorphism. ;; $x \mapsto -x$ on the line changes the sign of $\int b(x)\,dx$ ;; $s$ reverses the orientation, and that gives a minus sign.
x5 $s^*b = b$, so $b$ comes from a form $c$ on $M$. ;; $b$ was any form with $db = p^*W$. Adding a closed form can spoil the symmetry ;; First the mean of $b$ and $s^*b$ must be taken.
x6 $db' = \frac12(p^*W - s^*(p^*W)) = 0$. So $c$ is closed. ;; $b'$ is a sum, not a difference, and $s^*(p^*W) = p^*W$ ;; $db' = p^*W$.
d $M$ is not orientable ;; the area form on $S^{@m}$ ;; any form of degree 2 on $\mathbb RP^2$ // any form of degree 2 on the Klein bottle // any form of degree $@m$ on $\mathbb RP^{@m}$ ;; $S^{@m}$ is orientable, and its area form has a positive integral. For even $n$ the space $\mathbb RP^n$ is not orientable
T Mass sent round a loop that reverses the orientation comes home with a minus sign. So it cancels itself.`, { m: (r) => 2 * int(r, 1, 9) });
export const degreeIntegral = P(`f:f|g|h|F ${MM} ${W} y:y|q|p|b b:\\beta|\\lambda|\\nu`, t`
C Let $f : M \to N'$ be smooth, $M$ and $N'$ compact, connected and oriented of dimension $n$. Then $\int_M f^*W = \deg f \cdot \int_{N'} W$ for every form $W$ of degree $n$ on $N'$.
> Let $y$ be a regular value of $f$, with the points $x_1, \dots, x_m$ over it. There is a small ball $B$ about $y$ such that $f^{-1}(B)$ consists of $m$ pieces $B_i$ about the $x_i$, and $f : B_i \to B$ is a diffeomorphism.
> Let $e$ be a form with support in $B$ and $\int e = 1$. Then $\int_{B_i} f^*e$ is 1 if $f$ keeps the orientation at $x_i$, and $-1$ if not.
> So $\int_M f^*e$ is the sum of these signs, which is $\deg f$.
> With $c = \int_{N'} W$ the form $W - c\,e$ has the integral 0. So $W = c\,e + db$ for some $b$ on $N'$.
> $f^*W = c\,f^*e + d(f^*b)$, and $\int_M d(f^*b) = 0$ by Stokes' theorem. So $\int_M f^*W = c \cdot \deg f$.
n - 1 2 2 3,4
F $n$ $m$ $i$ $x_i$ $x_1$ $x_m$ $c$ $N'$
x2 Let $e$ be a form with support in $B$ and $\int e = 1$. Then $\int_{B_i} f^*e = 1$ for each $i$. ;; For $f(x) = -x$ near 0 the form $b(x)\,dx$ becomes $-b(-x)\,dx$, with the integral $-1$ ;; Where $f$ reverses the orientation it is $-1$.
x3 So $\int_M f^*e$ is the number $m$ of these points, which is $\deg f$. ;; Points where the orientation is reversed count $-1$ ;; It is the sum of the signs.
x4 With $c = \int_{N'} W$ we have $W = c\,e$. ;; $e$ is 0 outside $B$, and $W$ need not be ;; They differ by an exact form.
x5 $f^*W = c\,f^*e + d(f^*b)$, and so $f^*W = c\,f^*e$. ;; $d(f^*b)$ need not be 0, only its integral ;; The integral of $d(f^*b)$ is 0.
d ?A map $f : S^2 \to S^2$ has $\int f^*W = @k$ for a form $W$ with integral 1. What is known for sure? ;; there are at least $@k$ points over each regular value ;; there are exactly $@k$ points over each regular value // $f$ keeps the orientation at each point // $f$ has no critical points ;; The signs add up to $@k$, so there are at least $@k$ points. Some may cancel
T Gather the whole form over one small ball. There one can count.`, K(2, 9));
export const duality = P(`${MM} U:U|A|O V:V|B|D k:k|j|q`, t`
C Let $M$ be oriented, of dimension $n$, with a finite good cover. Then $\int_M \alpha \wedge \beta$ makes $H^k(M)$ the dual space of $H_c^{n-k}(M)$ (compact supports).
> The integral depends on the classes only: $\int d\gamma \wedge \beta = \int d(\gamma \wedge \beta) = 0$ for closed $\beta$ with compact support, and in the same way in $\beta$.
> For $\mathbb R^n$ both sides are $\mathbb R$ for $k = 0$ and 0 otherwise. The constant 1 pairs with a bump form to the number 1. So the claim holds there.
> For $M = U \cup V$ there is the sequence of Mayer and Vietoris for $H^k$, and one for $H_c^{n-k}$ in the other direction. The dual of an exact sequence is exact.
> The pairings map the one sequence to the dual of the other, and the squares commute up to sign.
> By the five lemma: if the claim holds for $U$, $V$ and $U \cap V$, then it holds for $M$.
> By induction on the number of sets of the good cover it holds for $M$.
n - 1 - 1,3 4 2,5
F $n$ $k$ $\alpha$ $\beta$ $\gamma$ $H$
x1 The integral depends on the classes only: $d\gamma \wedge \beta = 0$ for closed $\beta$. ;; For $\gamma = x$ and $\beta = dy$ it is $dx \wedge dy$ ;; Not the form is 0 but its integral, by Stokes' theorem.
x2 For $\mathbb R^n$ both $H^k$ and $H_c^k$ are $\mathbb R$ for $k = 0$ and 0 otherwise. ;; A constant with compact support is 0, so $H_c^0(\mathbb R^n) = 0$. The bump forms live in degree $n$ ;; $H_c^k(\mathbb R^n)$ is $\mathbb R$ for $k = n$.
x3 For $M = U \cup V$ there is the sequence of Mayer and Vietoris for $H^k$, and one for $H_c^{n-k}$ in the same direction, since forms with compact support can be restricted to $U$. ;; The support of $\beta$ in $M$, cut down to $U$, need not be compact ;; They are continued by 0 from $U$ to $M$: the direction is turned round.
x5 The groups of $U \cap V$ do not occur in the two sequences. So by the five lemma the claim holds for $M$ if it holds for $U$ and $V$. ;; The groups of $U \cap V$ stand in both sequences next to those of $M$ ;; The claim must be known for $U \cap V$ too.
d compact support for the second form ;; $\mathbb R^2$ with $H^2$ in place of $H_c^2$ ;; $S^{@k}$ // the torus // $S^2 \times S^{@k}$ ;; $H^0(\mathbb R^2) = \mathbb R$, but $H^2(\mathbb R^2) = 0$. The others are compact, and there $H_c = H$
T True for $\mathbb R^n$, and it survives gluing.`, K(2, 9));
export const oddEuler = P(`${MM} n:n|m|p k:k|j|i b:b|h|d`, t`
C For a compact oriented manifold $M$ of odd dimension $n$ let $b_k = \dim H^k(M)$. Then $\chi(M) = \sum_k (-1)^kb_k = 0$.
> $M$ is compact, so every form has compact support. So $H^k(M)$ is the dual space of $H^{n-k}(M)$.
> All dimensions are finite, so $b_k = b_{n-k}$.
> Since $n$ is odd, $k$ and $n - k$ are never both even or both odd. So $(-1)^{n-k} = -(-1)^k$.
> So the terms for $k$ and $n - k$ cancel each other. No term is left alone, since $k = n - k$ is impossible for odd $n$.
> So $\chi(M) = 0$.
n - 1 - 2,3 4
F $k$ $b_k$ $b_{n-k}$
x2 All dimensions are finite, so $b_k = -b_{n-k}$. ;; Dimensions are not negative ;; A space and its dual have the same dimension.
x3 Since $n$ is odd, $k$ and $n - k$ are both even or both odd. So $(-1)^{n-k} = (-1)^k$. ;; Their sum is $n$, an odd number ;; One is even and one is odd.
x1 $M$ is compact, so every form has compact support. So $H^k(M)$ is the dual space of $H^k(M)$ for each $k$, and $b_k = b_{k+1}$. ;; For $S^{@m}$ we have $b_0 = 1$ and $b_1 = 0$ ;; Partners are $k$ and $n - k$.
d $n$ is odd ;; $S^{@k}$ ;; $S^{@m}$ // $S^1 \times S^{@k}$ // $\mathbb RP^{@m}$ ;; $\chi(S^{@k}) = 2$, and $@k$ is even. The others have odd dimension
d $M$ is compact ;; $\mathbb R^{@m}$ ;; $S^{@m}$ // $S^1 \times S^{@k}$ // $\mathbb RP^{@m}$ ;; $\mathbb R^{@m}$ has $b_0 = 1$ and nothing else, so $\chi = 1$. The others are compact, oriented and of odd dimension
T Partners stand at $k$ and $n - k$. For odd $n$ they have opposite signs.`, { k: (r) => 2 * int(r, 1, 9), m: (r) => 2 * int(r, 1, 9) + 1 });

export const deRham = P(`${MM} U:U|A|O V:V|B|D k:k|j|q I:I|J|\\Phi c:c|z|s \\omega:\\omega|\\mu|\\sigma|\\tau`, t`
C Let $M$ have a finite good cover. Integration $I(\omega)(c) = \int_c \omega$ makes $H^k_{dR}(M)$ isomorphic to $\text{Hom}(H_k(M), \mathbb R)$.
> For closed $\omega$ and $c = \partial b$ Stokes' theorem gives $\int_c \omega = \int_b d\omega = 0$. For a cycle $c$ and $\omega = d\eta$ it gives $\int_c \omega = \int_{\partial c} \eta = 0$. So $I$ is defined on classes.
> For $\mathbb R^n$ both sides are $\mathbb R$ in degree 0 and 0 in the others. So $I$ is an isomorphism there.
> Both sides have a sequence of Mayer and Vietoris for $M = U \cup V$. On the right side it is the dual of the one for homology.
> $I$ maps the one sequence to the other, and the squares commute up to sign, again by Stokes' theorem.
> By the five lemma $I$ is an isomorphism for $M = U \cup V$ if it is one for $U$, $V$ and $U \cap V$.
> By induction on the number of sets of the good cover $I$ is an isomorphism for $M$.
n - 1 - 1,3 4 2,5
F $n$ $k$ $c$ $b$ $\omega$ $\eta$ $H$ $H_k$
x1 For every form $\omega$ and $c = \partial b$ Stokes' theorem gives $\int_c \omega = 0$. So $I$ is defined on classes. ;; $\int_{\partial b} \omega = \int_b d\omega$. For $x\,dy$ round a disc this is its area ;; $\omega$ must be closed.
x2 For $\mathbb R^n$ both sides are 0 in every degree. So $I$ is an isomorphism there. ;; In degree 0 there are the constants on the one side and the points on the other ;; In degree 0 both are $\mathbb R$.
x5 The groups of $U \cap V$ do not occur in the two sequences. So by the five lemma $I$ is an isomorphism for $M = U \cup V$ if it is one for $U$ and $V$. ;; The groups of $U \cap V$ stand in both sequences next to those of $M$ ;; It must be known for $U \cap V$ too.
d ?Which difference can forms not see? ;; between $\mathbb RP^3$ and $S^3$ ;; between $S^2$ and a torus // between $S^{@k}$ and a ball // between a circle and $@k$ circles ;; $H_1(\mathbb RP^3)$ has two elements, and $\text{Hom}$ of it into $\mathbb R$ is 0. The others differ in their Betti numbers
T Forms and cycles meet in one number. Nothing else of the cycles can be seen by forms, so torsion stays hidden.`, K(2, 9));
export const flatHodge = P(`f:f|g|h|u n:n|m|p a:a|b|c|k \\omega:\\omega|\\mu|\\sigma|\\tau`, t`
C On the flat torus $T^n = \mathbb R^n/\mathbb Z^n$ every closed form of degree 1 is $\sum_i a_i\,dx^i + df$ with constants $a_i$, and the constants are unique.
> Let $\omega = \sum_i w_i\,dx^i$ be closed and let $a_i$ be the mean value of $w_i$ over $T^n$.
> The integral of $w_i$ along a line in direction $x^i$ does not depend on the line: $\frac{\partial}{\partial x^j}\int_0^1 w_i\,dx^i = \int_0^1 \frac{\partial w_j}{\partial x^i}\,dx^i = 0$, since $w_j$ comes back after the length 1.
> So the integral of $\omega$ round every circle in direction $x^i$ is the same number, and this is the mean value $a_i$.
> So $\omega - \sum_i a_i\,dx^i$ is closed and has the integral 0 round the circles in all directions. Every loop is homotopic to a chain of such circles. So it has the integral 0 round every loop, and it is some $df$.
> If $\sum_i a_i\,dx^i = df$, then its integral round the circle in direction $x^i$ is 0. That integral is $a_i$. So the constants are unique.
n - - 1,2 3 -
F $i$ $j$ $x$ $w_i$ $w_j$ $a_i$ $x^i$ $x^j$ $n$ $\omega$
x2 $w_i$ is constant, because $\omega$ is closed: $\frac{\partial w_i}{\partial x^j} = 0$. ;; $d(\sin 2\pi x^1)$ is closed and has no constant coefficient ;; Closed means $\frac{\partial w_i}{\partial x^j} = \frac{\partial w_j}{\partial x^i}$.
x4 So $\omega - \sum_i a_i\,dx^i$ is closed. So it is some $df$, since closed forms on a torus are exact. ;; $dx^1$ is closed on the torus, and its integral round a circle is 1 ;; The integrals round loops have to be 0.
x5 $\sum_i a_i\,dx^i$ is $d$ of the function $\sum_i a_ix^i$ on $T^n$. So the constants are not unique. ;; $x^i$ is no function on the torus: it grows by 1 after one round ;; The integrals round the circles are the $a_i$.
T The constant form is the smoothest form of its class. This is Hodge's theorem for the torus.`);

export const symplecticClass = P(`${MM} ${W} b:\\beta|\\lambda|\\nu n:n|m|k`, t`
C Let $M$ be compact without boundary, of dimension $2n \ge 2$, and $W$ a closed form of degree 2 on it whose power $W^n$ is 0 nowhere. Then the classes of $W, W^2, \dots, W^n$ are not 0.
> $W^n$ is a form of top degree that is 0 nowhere. So it orients $M$, and $\int_M W^n > 0$.
> Suppose $W^k = db$ for some $k$ from 1 to $n$.
> $W$ is closed. So $d(b \wedge W^{n-k}) = db \wedge W^{n-k} = W^n$.
> By Stokes' theorem $\int_M W^n = 0$, since $M$ has no boundary.
> This contradicts $\int_M W^n > 0$. So no $W^k$ is exact.
n - - 2 3 1,4
F $k$
x1 $W^n$ is a form of top degree that is 0 nowhere. So $W^n$ is constant and its integral is 0. ;; An area form has the area as its integral ;; Its integral is positive.
x3 $W$ is closed. So $d(b \wedge W^{n-k}) = db \wedge W^{n-k} + b \wedge W^{n-k} = W^n$. ;; $dW = 0$, so the second term of the product rule is 0 ;; Only $db \wedge W^{n-k}$ is left.
x4 By Stokes' theorem $\int_M b \wedge W^{n-k} = 0$, since $M$ has no boundary. ;; This form has degree $2n - 1$ and can not be integrated over $M$ ;; It is the integral of $W^n$ that is 0.
d ?Which manifold has no such $W$? ;; $S^{@k}$ ;; $S^2$ // the torus $T^{@k}$ // $\mathbb CP^{@k}$ ;; $H^2(S^{@k}) = 0$. The others carry such forms
d $M$ is compact ;; $\mathbb R^{@k}$ ;; $T^{@k}$ // $\mathbb CP^{@k}$ // $S^2 \times S^2$ ;; On $\mathbb R^{@k}$ the form $\sum dx \wedge dy$ is exact. The others are compact
T A power of the form measures the volume, so the form itself can not be nothing.`, { k: (r) => 2 * int(r, 2, 9) });
export const parityOfForms = P(`a:a|u|x b:b|v|y p:p|h|s q:q|r|t f:f|g|\\phi`, t`
C There is no diffeomorphism from $S^2 \times S^2$ to $\mathbb CP^2 \# \overline{\mathbb CP^2}$, although both have the Betti numbers 1, 0, 2, 0, 1.
> For whole classes $z, w$ of degree 2 let $z \cdot w = \int z \wedge w$. A diffeomorphism $f$ carries whole classes to whole classes, with $f^*z \cdot f^*w = \pm z \cdot w$.
> $H^2(S^2 \times S^2)$ has a basis $a, b$ of whole classes from the two factors, with $a \cdot a = b \cdot b = 0$ and $a \cdot b = 1$.
> So $(ma + nb) \cdot (ma + nb) = 2mn$. Every whole class has an even square there.
> $H^2$ of the other manifold has a basis $p, q$ from the two lines, with $p \cdot p = 1$, $q \cdot q = -1$ and $p \cdot q = 0$.
> There $p$ has the odd square 1. So no diffeomorphism can exist.
n - - 2 - 1,3,4
F $m$ $n$ $z$ $w$ $H$
x2 $H^2(S^2 \times S^2)$ has a basis $a, b$ of whole classes from the two factors, with $a \cdot a = b \cdot b = 1$ and $a \cdot b = 0$. ;; $a$ is pulled back from a surface, and there $a \wedge a$ has degree 4 ;; The squares are 0, and the product is 1.
x3 So $(ma + nb) \cdot (ma + nb) = m^2 + n^2$. Whole classes can have an odd square there. ;; $a \cdot a = 0$, and the mixed terms give $2mn$ ;; All squares are even.
x4 $H^2$ of the other manifold has a basis $p, q$ from the two lines, with $p \cdot p = q \cdot q = 0$ and $p \cdot q = 1$. ;; Two lines in $\mathbb CP^2$ meet in one point, so $p \cdot p = 1$ ;; That is the table of $S^2 \times S^2$.
d ?Which numbers tell the two manifolds apart? ;; the squares of whole classes modulo 2 ;; the Betti numbers // the number $\chi$ // the signature ;; Both have $\chi = 4$ and the signature 0. But only the first has even squares for all whole classes
T Both tables have one plus and one minus. What differs is the parity.`);
export const invariantForms = P(`G:G|K|L ${W} g:g|h|a A:A|E|B`, t`
C On a compact connected Lie group $G$ every closed form $W$ differs from a closed form that no left translation changes only by an exact form.
> Let $L_g(x) = gx$. $G$ is connected, so a curve from 1 to $g$ joins the identity to $L_g$. So $L_g$ is homotopic to the identity.
> So $L_g^*W - W$ is exact for every $g$, and $\int_c L_g^*W = \int_c W$ for every cycle $c$.
> $G$ is compact, so it has an invariant integral with total mass 1. Let $A$ be the mean of $L_g^*W$ over all $g$.
> $A$ is closed, and $L_h^*A = A$, since a translation only changes the order in the mean.
> For a cycle $c$ the integral $\int_c A$ is the mean of the numbers $\int_c L_g^*W = \int_c W$. So it is $\int_c W$.
> So $A - W$ has the integral 0 over all cycles. By de Rham's theorem it is exact.
n - 1 1 3 2,3 4,5
F $c$ $x$ $h$ $L$
x1 Let $L_g(x) = gx$. $G$ is a group, so $L_g$ is the identity up to homotopy, whether $G$ is connected or not. ;; For $G = \{1, -1\}$ the map $x \mapsto -x$ swaps the two points ;; The curve from 1 to $g$ is needed.
x2 So $L_g^*W = W$ for every $g$. ;; On the circle $\cos\theta\,d\theta$ changes under rotations ;; They differ by an exact form.
x5 For a cycle $c$ the integral $\int_c A$ is 0, since the mean cancels everything out. ;; For $W = d\theta$ on the circle the mean is $d\theta$ itself ;; All $L_g^*W$ have the same integral as $W$.
d $G$ is compact ;; $e^x\,dx$ on $\mathbb R$: the mean over all shifts ;; $@k\,d\theta$ on the circle // $@k\,dx$ on the torus $\mathbb R^2/\mathbb Z^2$ // a volume form on $SU(2)$ ;; On $\mathbb R$ there is no mean of all shifts: the total mass is not finite. The other groups are compact
T Averaging changes the form but not its integrals. So the class can be read off the tangent space at 1.`, K(2, 9));
