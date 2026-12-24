// Chapter 4: the proofs about smooth manifolds and vector bundles.
import { P, int, t } from './lib.js';

export const maximal = P('x M:M|N|X|Y|Q \\phi:\\phi|\\psi|\\chi|\\eta|\\theta', t`
C An atlas $\mathcal A$ on $M$ lies in exactly one maximal atlas.
> Let $\mathcal B$ be the set of all charts that are compatible with every chart of $\mathcal A$. It contains $\mathcal A$.
> Take $\alpha, \beta \in \mathcal B$ and a point $x$ in both domains. Some chart $\phi$ of $\mathcal A$ has $x$ in its domain.
> Near $x$, $\beta \circ \alpha^{-1} = (\beta \circ \phi^{-1}) \circ (\phi \circ \alpha^{-1})$, and both factors are smooth. So $\alpha$ and $\beta$ are compatible, and $\mathcal B$ is an atlas.
> A chart compatible with all of $\mathcal B$ is compatible with all of $\mathcal A$, so it is in $\mathcal B$. So $\mathcal B$ is maximal.
> Any atlas that contains $\mathcal A$ has only charts compatible with $\mathcal A$, so it lies in $\mathcal B$. A maximal one is therefore equal to $\mathcal B$.
n - 1 2 3 3
x3 $\alpha$ and $\beta$ are both compatible with $\mathcal A$, and compatible is transitive, so $\mathcal B$ is an atlas. ;; For single charts it is not transitive: the middle chart may miss the points where the other two overlap ;; Go through a chart of $\mathcal A$ that contains the point $x$.
x2 Take $\alpha, \beta \in \mathcal B$. Some chart $\phi$ of $\mathcal A$ contains both domains. ;; One chart seldom covers so much ;; Work near one point $x$ at a time.
x4 $\mathcal B$ contains every chart of $M$, so $\mathcal B$ is maximal. ;; Charts not compatible with $\mathcal A$ are left out, such as $x^3$ next to $x$ on the line ;; It contains every chart that could be added.
u2 that the charts of $\mathcal A$ cover $M$
T So a small atlas is enough to fix a smooth structure.`);
export const chartFree = P('f:f|g|h|F|G|H p \\phi:\\phi|\\chi|\\eta|\\sigma \\psi:\\psi|\\tau|\\rho|\\theta', t`
C If $\psi \circ f \circ \phi^{-1}$ is smooth near $\phi(p)$ for one pair of charts $\phi$ at $p$ and $\psi$ at $f(p)$, with $f$ continuous, it is smooth there for every pair.
> Let $\alpha$ and $\beta$ be other charts, at $p$ and at $f(p)$.
> $f$ is continuous, so a small open set round $p$ lies in both domains at $p$ and is sent into both domains at $f(p)$.
> On it $\beta \circ f \circ \alpha^{-1} = (\beta \circ \psi^{-1}) \circ (\psi \circ f \circ \phi^{-1}) \circ (\phi \circ \alpha^{-1})$.
> The outer factors are changes of charts, so they are smooth. The middle one is smooth by assumption, and compositions of smooth maps are smooth.
n - 1 2 3
x2 A small open set round $p$ lies in both domains at $p$, and every map, continuous or not, sends it into both domains at $f(p)$. ;; A jump could throw nearby points far away ;; It is continuity of $f$ that keeps the image near $f(p)$.
x4 All three factors are changes of charts, so they are smooth. ;; The middle factor is the map itself in coordinates ;; It is smooth because that was assumed for one pair.
x3 On it $\beta \circ f \circ \alpha^{-1} = (\psi \circ f \circ \phi^{-1}) \circ (\beta \circ \alpha^{-1})$. ;; $\beta$ and $\alpha$ belong to different manifolds, so $\beta \circ \alpha^{-1}$ makes no sense ;; Put one change of charts at each end.
u2 that $f$ is continuous
u4 that the charts of an atlas are compatible
T Smoothness is tested in one pair of charts, and all others agree.`);
export const cubeLine = P('F:F|f|g|h|G|\\phi s M N', t`
C The charts $x$ and $x^3$ on $\mathbb R$ give two different smooth structures, but the two manifolds are diffeomorphic.
> The change from $x^3$ to $x$ is $s \mapsto s^{1/3}$, which has no derivative at 0. So the charts are not compatible.
> So the maximal atlases are different. Call the manifolds $M$ (chart $x$) and $N$ (chart $x^3$).
> Let $F : N \to M$, $F(x) = x^3$. In the charts it is $s \mapsto (s^{1/3})^3 = s$.
> This is the identity of $\mathbb R$, smooth with smooth inverse. So $F$ is a diffeomorphism.
n - 1 2 3
x1 The change from $x^3$ to $x$ is $s \mapsto s^3$, whose derivative at 0 is 0. So the charts are not compatible. ;; That is the change the other way, and it is smooth ;; It is the cube root that fails: no derivative at 0.
x3 Let $F : N \to M$, $F(x) = x$. In the charts it is the identity. ;; In the charts this map is $s \mapsto s^{1/3}$, not smooth at 0 ;; The map must be $x \mapsto x^3$, so that the chart undoes it.
x4 $F$ is smooth and one to one, and a smooth bijection is a diffeomorphism. ;; $x \mapsto x^3$ from $M$ to $M$ is a smooth bijection with an inverse that is not smooth ;; The inverse is checked too: in charts it is the identity.
T Different atlas does not mean different manifold. A different manifold would be one with no diffeomorphism at all.`);
export const derivations = P('f p g M', t`
C At $p \in M$ every derivation $D$ (linear, with $D(fg) = f(p)Dg + g(p)Df$) is $f \mapsto \sum a_i\frac{\partial f}{\partial x_i}(p)$, the derivative along a curve. So $\dim T_pM = n$.
> $D(1) = D(1 \cdot 1) = 2D(1)$, so $D$ of a constant is 0. A bump function shows that $Df$ depends only on $f$ near $p$, so work in a chart with $p = 0$.
> Near 0 write $f(x) = f(0) + \sum x_ig_i(x)$ with $g_i$ smooth and $g_i(0) = \frac{\partial f}{\partial x_i}(0)$.
> By the product rule $Df = \sum \left(0 \cdot Dg_i + g_i(0)D(x_i)\right) = \sum D(x_i)\frac{\partial f}{\partial x_i}(0)$.
> With $a_i = D(x_i)$ this is the derivative of $f$ along the curve $ta$. So velocities and derivations are the same.
> The $\frac{\partial}{\partial x_i}$ span, and they are independent, as $\frac{\partial}{\partial x_i}$ is 1 on $x_i$ and 0 on the other $x_j$.
n - - 1,2 3 3
F $i$ $j$ $n$
x2 Near 0 write $f(x) = f(0) + \sum x_i\frac{\partial f}{\partial x_i}(0)$. ;; That is only the linear part. The error is missing ;; The functions $g_i(x) = \int_0^1 \frac{\partial f}{\partial x_i}(sx)\,ds$ give an exact formula.
x3 As $D$ is linear, $Df = \sum x_iD(g_i)$. ;; $x_i$ is a function, not a number, so linearity does not take it out ;; The product rule evaluates $x_i$ at 0, and $D(x_i)$ remains.
x1 $D(1) = 1$, as 1 is the unit. A bump function shows that $Df$ depends only on $f$ near $p$, so work in a chart with $p = 0$. ;; The product rule gives $D(1) = 2D(1)$ ;; So $D(1) = 0$.
u3 that $g_i(0) = \frac{\partial f}{\partial x_i}(0)$
T A direction is known by what it does to functions.`);
export const chainRule = P('f F G M p v', t`
C For smooth maps $F : M \to N$ and $G : N \to R$, $d(G \circ F)_p = dG_{F(p)} \circ dF_p$.
> $dF_p$ is defined by $(dF_pv)(h) = v(h \circ F)$ for a derivation $v$ at $p$ and a function $h$ on $N$.
> For a function $f$ on $R$, $\left(d(G \circ F)_pv\right)(f) = v(f \circ G \circ F)$.
> Read as $v((f \circ G) \circ F)$ this is $(dF_pv)(f \circ G)$.
> By the definition for $G$ it is $\left(dG_{F(p)}(dF_pv)\right)(f)$. This holds for all $f$ and $v$.
n - 1 1,2 3
x3 Read as $v(f \circ (G \circ F))$ this is $(dG_pv)(f \circ F)$. ;; $f \circ F$ makes no sense, as $f$ is a function on the last manifold ;; Group $f \circ G$ first: it is a function on $N$.
x4 By the definition for $G$ it is $\left(dF_p(dG_pv)\right)(f)$. This holds for all $f$ and $v$. ;; $dF$ acts first, as $v$ is a vector on $M$ ;; The order is $dG \circ dF$.
x2 For a function $f$ on $R$, $\left(d(G \circ F)_pv\right)(f) = v(G \circ F \circ f)$. ;; $f$ comes last: a point goes to $N$, then to $R$, then to a number ;; The function on $M$ is $f \circ G \circ F$.
u2 the definition of the differential of $G \circ F$
T In charts this is the product of Jacobian matrices.`);
export const tangentBundle = P('U p v M x y', t`
C The tangent bundle $TM$ of an $n$-manifold is a smooth manifold of dimension $2n$.
> Over a chart $x : U \to \mathbb R^n$ send $\sum v_i\frac{\partial}{\partial x_i}$ at $p$ to $(x(p), v) \in x(U) \times \mathbb R^n$. This is one to one.
> For a second chart $y$, the chain rule gives $\frac{\partial}{\partial x_i} = \sum_j \frac{\partial y_j}{\partial x_i}\frac{\partial}{\partial y_j}$.
> So the change is $(a, v) \mapsto \left(\tau(a), J_\tau(a)v\right)$, where $\tau = y \circ x^{-1}$ and $J_\tau$ is its Jacobian matrix.
> $\tau$ is smooth, hence so are the entries of $J_\tau$. The change is smooth, and its inverse has the same form.
> Take these maps as charts. Countably many cover $TM$, and points of $TM$ are separated, over different $p$ by $M$, over the same $p$ by $v$.
n - 1 1,2 3 4
F $i$ $j$
x3 So the change is $(a, v) \mapsto (\tau(a), v)$, where $\tau = y \circ x^{-1}$. ;; The numbers $v_i$ belong to the old basis, and the basis has changed ;; $v$ is multiplied by the Jacobian matrix.
x4 $\tau$ is linear, hence so is the change. The change is smooth, and its inverse has the same form. ;; Changes of charts are seldom linear, only $J_\tau(a)$ is linear in $v$ ;; Smoothness of $\tau$ is enough.
x2 For a second chart $y$, the chain rule gives $\frac{\partial}{\partial x_i} = \sum_j \frac{\partial x_i}{\partial y_j}\frac{\partial}{\partial y_j}$. ;; These are the numbers for the opposite change ;; Apply both sides to $y_j$: the coefficient is $\frac{\partial y_j}{\partial x_i}$.
u2 the chain rule
T Position changes by $\tau$, velocity by the Jacobian of $\tau$.`);
export const sphereFields = P('q:q|p|a|b|g|h|w|z X:X|Y|Z|V|W|F', t`
C $TS^1$ and $TS^3$ are trivial.
> On $S^1$ the field $(-y, x)$ at $(x, y)$ is tangent and never 0, so it is a frame.
> Write points of $S^3$ as unit quaternions $q$. For $u = i, j, k$ let $X_u(q) = qu$.
> Multiplying by any unit quaternion keeps lengths, so it keeps the product of vectors in $\mathbb R^4$.
> So $q1, qi, qj, qk$ are perpendicular unit vectors, as $1, i, j, k$ are.
> The first is $q$ itself. So the other three are tangent to $S^3$ at $q$ and independent: a frame of $TS^3$.
n - - - 2,3 4
x4 So $q1, qi, qj, qk$ are perpendicular unit vectors, as any four different quaternions are. ;; Take $1$ and $\frac{3 + 4i}{5}$: they are different units and not perpendicular ;; It holds because $1, i, j, k$ are perpendicular and $q$ keeps products.
x5 These are four independent vectors, so all four are tangent to $S^3$ at $q$: a frame of $TS^3$. ;; $q1 = q$ points straight out of the sphere, and $T_qS^3$ has dimension 3 ;; Leave out the first.
x1 On $S^1$ the field $(x, y)$ at $(x, y)$ is tangent and never 0, so it is a frame. ;; This field points outwards ;; Turn it by a right angle: $(-y, x)$.
u4 that multiplying by $q$ keeps products of vectors
T $S^2$ has no such multiplication. That $TS^2$ is not trivial comes from the hairy ball theorem, which is not proved here.`);
export const bump = P('f k m s u P:P|Q|R|A', t`
C $f(s) = e^{-1/s}$ for $s > 0$ and $f(s) = 0$ for $s \le 0$ is smooth on $\mathbb R$.
> For $s > 0$ the $k$th derivative has the form $P_k\left(\frac1s\right)e^{-1/s}$ with a polynomial $P_k$, by induction on $k$.
> With $u = \frac1s \to \infty$, $u^me^{-u} \to 0$ for every $m$. So $\frac1sP_k\left(\frac1s\right)e^{-1/s} \to 0$ as $s \to 0^+$.
> Suppose $f^{(k)}(0) = 0$. Then the right-hand difference quotient of $f^{(k)}$ at 0 is $\frac1sP_k\left(\frac1s\right)e^{-1/s}$, which tends to 0.
> From the left it is 0. So $f^{(k+1)}(0)$ exists and is 0, and by induction all derivatives exist at 0.
n - 1 1,2 3
x1 For $s > 0$ the $k$th derivative is $e^{-1/s}$ again, as for the exponential function. ;; The chain rule brings out derivatives of $-\frac1s$ ;; There is a polynomial in $\frac1s$ in front.
x3 Suppose $f^{(k)}(0) = 0$. If a continuous function is 0 at 0, its difference quotient at 0 tends to 0, so that of $f^{(k)}$ does. ;; Continuity says nothing about the quotient: think of $|s|$ or $\sqrt{|s|}$ ;; Divide by $s$ and use that $e^{-1/s}$ beats every power of $\frac1s$.
x4 From the left it is 0. So $f^{(k+1)}(0)$ exists and is 0, and $f$ equals its Taylor series near 0. ;; The Taylor series at 0 is 0, and $f(s) > 0$ for $s > 0$ ;; Smooth is all that follows. The function is not analytic.
u2 that $e^{-u}$ beats every power of $u$
T A smooth function can be 0 for a while and then start. This makes bumps with any support.`);
export const partition = P('K U M p', t`
C For every open cover $(U_a)$ of a manifold $M$ there are smooth $\rho_a \ge 0$ with support in $U_a$, locally finite, with $\sum\rho_a = 1$.
> $M$ is a countable union of compact sets $K_1 \subset K_2 \subset \dots$, each inside the interior of the next.
> For each point $p$ of $K_{i+1}$ outside the interior of $K_i$ take a bump $\phi \ge 0$ with $\phi(p) > 0$ and support in one $U_a$ and in $K_{i+2}$ minus $K_{i-1}$.
> By compactness, for each $i$ finitely many of these bumps are enough: at each point of that ring one of them is positive.
> So every point has a neighbourhood that meets the supports of only finitely many bumps, and $\Phi = \sum\phi$ is smooth and positive.
> The functions $\frac{\phi}{\Phi}$ are smooth with sum 1. Add up those with support assigned to the same $U_a$ to get $\rho_a$.
n - 1 2 3 4
F $i$ $a$
x4 The sum $\Phi$ of countably many smooth bumps is always smooth, and it is positive. ;; An infinite sum of smooth functions can diverge ;; Near each point only finitely many terms are not 0.
x3 By compactness finitely many of these bumps in all are enough for $M$. ;; $M$ itself need not be compact ;; Finitely many for each ring, countably many in all.
x5 The bumps $\phi$ have sum 1 after division by their number. ;; Their sum is not constant ;; Divide each by the sum $\Phi$, which is a positive smooth function.
u3 that each ring is compact
u5 that $\Phi$ is never 0
T Partitions of unity glue local choices into a global one, whenever averages are allowed.`);
export const metricGlue = P('v U E:E|F|L|W p g:g|h|b|q', t`
C Every vector bundle $E \to M$ has a smooth metric: a positive definite product on each fibre.
> Over each $U_a$ of a cover the bundle is $U_a \times \mathbb R^k$. Let $g_a$ be the usual product there.
F $k$
> Take a partition of unity $\rho_a$ for this cover and set $g = \sum\rho_ag_a$. It is smooth and symmetric.
> For $v \ne 0$ over $p$, $g(v, v) = \sum\rho_a(p)g_a(v, v)$ is a sum of terms $\ge 0$.
> Some $\rho_a(p) > 0$, because they add up to 1, and there $g_a(v, v) > 0$. So $g(v, v) > 0$.
n - 1 2 3
x4 Every $\rho_a(p) > 0$, and $g_a(v, v) > 0$. So $g(v, v) > 0$. ;; Most of the $\rho_a$ are 0 at $p$ ;; One positive term is enough, and there is one because the sum is 1.
x2 Choose $g$ equal to one $g_a$ at each point. It is smooth and symmetric. ;; Where the choice changes, the product jumps ;; Blend with a partition of unity.
x3 For $v \ne 0$ over $p$, $g(v, v) = \sum\rho_a(p)g_a(v, v)$, and it is not 0 because no term is 0. ;; Terms can be 0, and terms of both signs could cancel ;; The point is that all terms are $\ge 0$.
u4 that the $\rho_a$ add up to 1
T The set of positive definite products is convex. Invertible matrices are not convex, so this fails for frames.`);
export const extension = P('f g U', t`
C If $A \subset M$ is closed and $f$ is a function on $A$ that near each point of $A$ is the restriction of a smooth function, then $f$ is the restriction of a smooth function on all of $M$.
> Each $a \in A$ has an open $U_a$ and a smooth $g_a$ on it that agrees with $f$ on $A \cap U_a$.
> These $U_a$ together with $M \setminus A$ form an open cover of $M$.
> Take a partition of unity $\rho_a, \rho_0$ for it, and let $g = \sum\rho_ag_a$, each term taken as 0 outside $U_a$. It is smooth.
> On $A$ we have $\rho_0 = 0$. So $\sum\rho_a = 1$ there and $g = \sum\rho_af = f$.
n - 1 2 3
x2 These $U_a$ form an open cover of $M$. ;; They cover only a neighbourhood of $A$ ;; Add $M \setminus A$, which is open because $A$ is closed.
x4 Everywhere $\sum\rho_a = 1$, so $g = \sum\rho_af = f$. ;; Off $A$, $f$ is not even defined and $\rho_0$ takes part of the 1 ;; On $A$ the function $\rho_0$ vanishes.
x3 Take the $g_a$ with $a \in A$ and let $g = \sum g_a$. It is smooth and agrees with $f$ on $A$. ;; The sum need not converge, and on $A$ it counts $f$ many times ;; Weights with sum 1 are needed.
d $A$ is closed ;; $A = (0, 1)$ and $f(x) = \frac{@k}{x}$ in $\mathbb R$ ;; $A = [0, 1]$ and $f(x) = @kx^2$ in $\mathbb R$ // $A = (0, 1)$ and $f(x) = @kx$ in $\mathbb R$ // $A = \{0, 1\}$ with $f(0) = 0$, $f(1) = @k$ in $\mathbb R$ ;; $\frac{@k}{x}$ grows without bound at 0, so no smooth function on $\mathbb R$ agrees with it on $(0, 1)$. The other three have smooth extensions
u2 that $A$ is closed
T Also useful: a smooth function that is 1 on $A$ and 0 outside a given neighbourhood.`, { k: (r) => int(r, 2, 60) });
export const properFunction = P('N:N|K|m|k f V', t`
C Every manifold $M$ has a smooth function $f : M \to \mathbb R$ for which every set $\{f \le c\}$ is compact.
> Let $V_1, V_2, \dots$ be a countable cover by open sets with compact closure, and $\rho_i$ a partition of unity for it.
> Let $f = \sum_i i\rho_i$. Near each point the sum is finite, so $f$ is smooth.
> If $p$ is in none of the closures of $V_1, \dots, V_N$, then $f(p) = \sum_{i > N} i\rho_i(p) > N\sum_{i > N} \rho_i(p) = N$.
> So $\{f \le N\}$ lies in the union of the first $N$ closures, which is compact. As a closed subset it is compact.
n - 1 2 3
x3 If $p$ is in none of the closures of $V_1, \dots, V_N$, then $f(p) = \sum_{i > N} \rho_i(p) = 1$. ;; The weights $i$ have been left out ;; They make $f$ large far out.
x4 So $\{f \le N\}$ is closed, and closed sets are compact. ;; A closed set can run off to infinity ;; It lies in a finite union of compact sets.
x2 Let $f = \sum_i i\rho_i$. Only finitely many of the $\rho_i$ are not 0 on $M$, so $f$ is smooth and bounded. ;; On a manifold that is not compact there are infinitely many ;; The sum is finite near each point, which is enough for smoothness.
F $i$ $p$
u4 that the closures are compact
T It climbs to infinity along every way out of the manifold.`);
export const cocycle = P('p v E:E|F|W|Q k:k|n|m|r L:L', t`
C Smooth maps $g_{ab} : U_a \cap U_b \to GL_k(\mathbb R)$ with $g_{ab}g_{bc} = g_{ac}$ on triple overlaps are the transition functions of a vector bundle.
> In the disjoint union of all $U_a \times \mathbb R^k$ put $(p, v)_b \sim (p, g_{ab}(p)v)_a$.
> $g_{aa}g_{aa} = g_{aa}$ gives $g_{aa} = 1$, and then $g_{ab}g_{ba} = 1$. So $\sim$ is reflexive and symmetric.
> $g_{ab}g_{bc} = g_{ac}$ says that two steps are again one step. So $\sim$ is transitive.
> Each $U_a \times \mathbb R^k$ goes one to one into the quotient $E$, as $g_{aa} = 1$. So $E$ is locally a product. It is Hausdorff: two points lie over different $p$, or in one product.
> The fibres are vector spaces, as the $g_{ab}(p)$ are linear, and the changes $(p, v) \mapsto (p, g_{ab}(p)v)$ are smooth.
n - 1 1 2,3 4
x2 Each $g_{ab}(p)$ is invertible, so $g_{ba} = g_{ab}$ and $\sim$ is reflexive and symmetric. ;; Going back is the inverse map, not the same map ;; $g_{ba} = g_{ab}^{-1}$ follows from the condition with $c = a$.
x3 Every $g_{ab}(p)$ is invertible, and gluing by invertible maps is always transitive. ;; Two steps need not agree with one, however good each map is ;; The condition $g_{ab}g_{bc} = g_{ac}$ makes them agree.
x5 The fibres are vector spaces, as $GL_k(\mathbb R)$ is one, and the changes $(p, v) \mapsto (p, g_{ab}(p)v)$ are smooth. ;; Sums of invertible matrices need not be invertible ;; It is the linearity of each $g_{ab}(p)$ that is used.
u2 the condition $g_{ab}g_{bc} = g_{ac}$
T A bundle is glue: products over the pieces, and a rule for changing sheets that is consistent.`);
export const frames = P('p v E:E|F|W|Q k:k|n|m|r s M', t`
C A vector bundle $E$ of rank $k$ over $M$ is trivial exactly when it has a global frame, $k$ sections that are independent at every point.
> If $E \cong M \times \mathbb R^k$, the sections $p \mapsto (p, e_i)$ form a global frame.
> Conversely, let $s_1, \dots, s_k$ be a global frame. Define $\Phi : M \times \mathbb R^k \to E$ by $\Phi(p, v) = \sum v_is_i(p)$.
> On each fibre $\Phi$ is linear and one to one, by independence, so it is an isomorphism, as both sides have dimension $k$.
> In a local product $\Phi(p, v) = (p, A(p)v)$ with $A$ smooth and invertible, so $\Phi^{-1}$ is smooth, as $A^{-1}$ is smooth.
n - - 2 3
F $i$ $v$ $p$
x3 A linear map between spaces of the same dimension $k$ is an isomorphism, so $\Phi$ is one on each fibre. ;; The zero map is linear too ;; Independence makes it one to one.
x4 $\Phi$ is a smooth bijection, and the inverse of a smooth bijection is always smooth. ;; That fails for $x^3$ on the line ;; By Cramer's rule the entries of $A^{-1}$ are smooth.
x1 If $E \cong M \times \mathbb R^k$, the zero section taken $k$ times is a global frame. ;; Zero vectors are never independent ;; Use the constant sections $e_1, \dots, e_k$.
u3 that the $s_i$ are independent at every point
T For a line bundle a frame is one section without zeros.`);
export const circleBundles = P('s c:c|a|b|k|\\lambda h', t`
C A line bundle over the circle is either trivial or isomorphic to the Möbius band.
> Pull the bundle back to $[0, 1]$. There it has a section $s$ that is never 0, since bundles over an interval are trivial.
> At the join the fibres over 1 and 0 are the same line, so $s(1) = c\,s(0)$ with a number $c \ne 0$.
> Multiply $s$ by a smooth positive function $h$ that is 1 near 0 and $\frac{1}{|c|}$ near 1. Now $s(1) = \pm s(0)$.
> For the sign $+$ (after a smoothing near the join) $s$ is a section without zeros on the circle, so the bundle is trivial.
> For the sign $-$ the bundle is $[0, 1] \times \mathbb R$ with $(1, v)$ glued to $(0, -v)$: the Möbius band.
n - 1 2 3 3
x2 At the join the fibres over 1 and 0 are the same line, so $s(1) = s(0)$. ;; Two nonzero vectors of one line can differ by a factor ;; $s(1) = c\,s(0)$.
x3 Multiply $s$ by the constant $\frac1c$. Now $s(1) = s(0)$. ;; A constant changes both ends, so the quotient stays $c$ ;; Use a function that changes along the way. It can not change sign without a zero.
x4 For either sign $s$ is a section without zeros on the circle, so the bundle is trivial. ;; For the sign $-$ it jumps at the join ;; Only $+$ closes up.
u1 that bundles over an interval are trivial
T Only the sign of $c$ survives. That is one bit of information, twisted or not.`);
export const spherePlus = P('p v n', t`
C $TS^n \oplus (\text{trivial line})$ is trivial.
> For $p \in S^n$ the tangent space is $\{v \in \mathbb R^{n+1} : v \cdot p = 0\}$.
> The line $\mathbb Rp$ is perpendicular to it, and $p \mapsto p$ is a section of these lines without zeros. So they form a trivial line bundle.
> Every vector of $\mathbb R^{n+1}$ is in just one way the sum of a vector in $T_pS^n$ and a multiple of $p$.
> So the sum of the two bundles is $S^n \times \mathbb R^{n+1}$, which is trivial.
n - 1 1 2,3
x2 The line $\mathbb Rp$ is tangent to $S^n$, and $p \mapsto p$ is a section of these lines without zeros. So they form a trivial line bundle. ;; $p \cdot p = 1$, not 0 ;; It is the normal line.
x4 So the sum of the two bundles is trivial, and as one of them is trivial, so is the other. ;; $TS^2$ plus a line is trivial, and $TS^2$ is not ;; Bundles can not be cancelled.
x3 Every vector of $\mathbb R^{n+1}$ is either in $T_pS^n$ or a multiple of $p$. ;; Most vectors are neither ;; They are sums of one of each kind.
u2 that points of $S^n$ are not 0
T Adding one more line can undo a twist.`);
export const dualMatrix = P('v w g:g|A|B|P E:E|F|W|V h:h|q|C|D', t`
C If $E$ has transition functions $g$ (fibre coordinates $v$ become $gv$), the dual bundle $E^*$ has $(g^T)^{-1}$.
> A linear form on a fibre is a column $w$ in the first coordinates, acting by $w^Tv$.
> In the second coordinates it is a column $w'$ with $w'^T(gv) = w^Tv$ for all $v$, as the number is the same.
> So $g^Tw' = w$.
> Hence $w' = (g^T)^{-1}w$. These matrices are again smooth, and $\left((gh)^T\right)^{-1} = (g^T)^{-1}(h^T)^{-1}$, so they fit together.
n - 1 2 3
x3 So $gw' = w$. ;; Moving $g$ to the other side of the product transposes it ;; $w'^Tgv = (g^Tw')^Tv$.
x4 Hence $w' = g^Tw$. These matrices are again smooth, and they fit together. ;; $g^T$ would take the new form to the old one, and $(gh)^T = h^Tg^T$ has the wrong order ;; Solve for $w'$: take the inverse.
x2 In the second coordinates it is a column $w'$ with $w' = gw$, as every bundle coordinate changes by $g$. ;; Forms are measured against vectors, they are not vectors ;; What stays the same is the number $w^Tv$.
u2 that the value of a form on a vector does not depend on coordinates
T Transpose for the pairing, inverse to keep the order of products.`);
export const dualByMetric = P('v p g:g|h|b|q E:E|F|W|V', t`
C Every real vector bundle $E$ is isomorphic to its dual $E^*$.
> Choose a metric $g$ on $E$. There is one, by a partition of unity.
> Send $v \in E_p$ to the form $g(v, \cdot)$. This is a linear map $E_p \to E_p^*$, smooth in $p$.
> It is one to one, since $g(v, v) > 0$ for $v \ne 0$.
> The two spaces have the same dimension, so it is an isomorphism on each fibre, and hence of bundles.
n - 1 2 3
x3 It is one to one, since $g(v, w) > 0$ for $v \ne 0$ and $w \ne 0$. ;; The product of two vectors can be 0 or negative ;; Take $w = v$.
x1 Every vector bundle has exactly one metric. Let $g$ be the metric on $E$. ;; There are many: twice a metric is another one ;; One of them is chosen, so the isomorphism depends on a choice.
x2 Send $v \in E_p$ to the form $g(v, \cdot)$. This linear map $E_p \to E_p^*$ is the same for every metric $g$. ;; Doubling the metric doubles the form ;; It depends on the choice of $g$, but any choice will do.
u1 that metrics exist
T Isomorphic, but not in a natural way: another metric gives another isomorphism.`);
export const squareTrivial = P('v L:L|E|F|N h:h|k|r|m g:g|f|q|c U:U|V|W|O', t`
C For a real line bundle $L$ the bundle $L \otimes L$ is trivial.
> Let $g_{ab}$, functions without zeros, be the transition functions of $L$.
> Those of $L \otimes L$ are the products $g_{ab}^2 > 0$.
> Choose a metric on $L$, given over $U_a$ by a function $h_a > 0$: $|v|^2 = h_av_a^2$. From $v_a = g_{ab}v_b$ we get $h_b = h_ag_{ab}^2$.
> So the elements with coordinate $\frac{1}{h_a}$ over $U_a$ fit together: $g_{ab}^2\frac{1}{h_b} = \frac{1}{h_a}$.
> This is a section of $L \otimes L$ without zeros, so the line bundle is trivial.
n - 1 1 2,3 4
x2 Those of $L \otimes L$ are the sums $2g_{ab}$. ;; Tensor products multiply, direct sums put matrices side by side ;; $(g_{ab}v) \otimes (g_{ab}w) = g_{ab}^2\,v \otimes w$.
x4 So the elements with coordinate 1 over $U_a$ fit together, as $g_{ab}^2 > 0$. ;; Positive is not the same as 1 ;; The factor $\frac{1}{h_a}$ makes them agree exactly.
x5 This is a section of $L \otimes L$, and every line bundle with a section is trivial. ;; Every bundle has sections, for instance 0 ;; What counts is that it has no zeros.
u3 that a metric exists
T Two half twists make a full one, and that can be undone.`);
export const orientLine = P('g:g|h|b|q E:E|F|W|V k:k|n|m|r z:s|t|u|v|w', t`
C A bundle $E$ of rank $k$ is orientable, that is, has local frames whose changes all have positive determinant, exactly when the line bundle $\Lambda^kE$ is trivial.
> The transition functions of $\Lambda^kE$ are the determinants $\det g_{ab}$.
> If all $\det g_{ab} > 0$, positive local sections of $\Lambda^kE$ are glued by a partition of unity to a section. All terms have the same sign, so it has no zeros.
> So $\Lambda^kE$ is then trivial.
> Conversely, let $z$ be a section of $\Lambda^kE$ without zeros. Over each connected $U_a$ a frame $e_1, \dots, e_k$ has $e_1 \wedge \dots \wedge e_k = f z$ with $f \ne 0$.
> If $f < 0$ replace $e_1$ by $-e_1$. Now all frames give a positive multiple of $z$, so the changes between them have positive determinant.
n - 1 2 - 1,4
F $a$ $s$
x2 Local sections of $\Lambda^kE$ without zeros are always glued by a partition of unity to a section $s$ without zeros. ;; Terms of opposite signs could cancel ;; The positive determinants make the signs agree.
x5 If $f < 0$ replace every $e_i$ by $-e_i$. Now all frames give a positive multiple of $z$, so the changes between them have positive determinant. ;; For even $k$ this does not change the sign ;; Change one vector only.
x1 The transition functions of $\Lambda^kE$ are the matrices $kg_{ab}$. ;; $\Lambda^k$ of a space of dimension $k$ is a line, so they are numbers ;; $gv_1 \wedge \dots \wedge gv_k = \det g\;v_1 \wedge \dots \wedge v_k$.
u5 that $f$ keeps one sign on each $U_a$
T Orientation is one bit at each point, and the bundle $\Lambda^kE$ carries that bit.`);
export const oneManifold = P('a b q M:M|N|X|Y|C|W I:I|J|K|D', t`
C A connected 1-manifold $M$ without boundary is diffeomorphic to $\mathbb R$ or $S^1$.
> Choose a metric on $M$ and a unit speed curve $\gamma$ on the largest open interval $I$ on which it can go on. In a chart it is found by one integration.
> The image of $\gamma$ is open, as $\gamma' \ne 0$.
> It is also closed: near a limit point $q$ of the image there is a unit speed parameter, and it agrees with $\gamma$ up to sign and shift, so $\gamma$ goes on through $q$.
> $M$ is connected, so $\gamma$ is onto.
> If $\gamma$ is one to one, it is a diffeomorphism from $I \cong \mathbb R$ to $M$.
> If $\gamma(a) = \gamma(b)$ with $a < b$ as close as possible, the velocities agree there: opposite ones would give $\gamma(a + s) = \gamma(b - s)$, a closer pair. So $\gamma$ has period $b - a$, and $M \cong S^1$.
n - 1 1 2,3 4 4
x4 $M$ is compact, so $\gamma$ is onto. ;; Compactness was not assumed ;; The image is open, closed and not empty in a connected space.
x3 It is also closed, because images of continuous maps are closed. ;; The image of $\arctan$ is the open interval $\left(-\frac\pi2, \frac\pi2\right)$ ;; It is the maximality of $I$ that is used.
x6 If $\gamma(a) = \gamma(b)$ with $a < b$ as close as possible, $\gamma$ crosses itself, and $M$ is a figure eight. ;; At a crossing no neighbourhood is an interval, so $M$ would not be a manifold ;; The curve closes up smoothly.
u3 that $I$ is as large as possible
u4 that $M$ is connected
T With boundary points the interval may have ends: $[0, 1]$ and $[0, 1)$ are added to the list.`);
export const evenBoundary = P('M:M|N|X|Y|C|W|L|P|Q|V|Z|E', t`
C A compact 1-manifold with boundary has an even number of boundary points.
> $M$ is compact, so it has finitely many components, each compact.
> By the classification each component is a circle or is diffeomorphic to $[0, 1]$, as $\mathbb R$ and $[0, 1)$ are not compact.
> A circle has no boundary points and $[0, 1]$ has two.
> So the number of boundary points is twice the number of components of the second kind.
n - 1 - 2,3
x2 By the classification each component is diffeomorphic to $[0, 1]$, as $\mathbb R$ and $[0, 1)$ are not compact. ;; A circle is compact too ;; Compactness leaves two kinds, circles and closed intervals.
x1 Every 1-manifold has finitely many components, and $M$ is compact, so each of them is compact. ;; Infinitely many circles side by side form a manifold too ;; Compactness gives both facts.
x4 So the number of boundary points is twice the number of components. ;; Circles are components without boundary points ;; Count only the intervals.
u1 that $M$ is compact
d $M$ is compact ;; $[0, @k)$ ;; the open interval $(0, @k)$ // $[0, 1) \cup [2, @k)$ // a circle of radius $@k$ ;; $[0, @k)$ has one boundary point, which is odd. The others have none, two and none
T Small as it is, this statement will prove that degrees make sense and that a disc has no retraction to its edge.`, { k: (r) => int(r, 3, 60) });

