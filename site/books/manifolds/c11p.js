// Chapter 11: the proofs about metrics, connections, covariant derivatives and geodesics.
import { P, int, t } from './lib.js';
const K = (lo, hi) => ({ k: (r) => int(r, lo, hi) }), F3 = 'X:X|U|V|A Y:Y|W|B|H Z:Z|C|T|L';

export const metricExists = P('M b:b|\\rho|h|\\phi g:g|\\beta|\\mu p v:v|x|y w:w|z|u U:U|V|O|A', t`
C Every manifold $M$ has a Riemannian metric $g$.
> Cover $M$ by charts $U_i$, and let $b_i \ge 0$ be a partition of unity with $b_i = 0$ outside $U_i$.
> In $U_i$ the coordinates give a product of arrows, $g_i(v, w) = \sum_j v^jw^j$. It is symmetric, and $g_i(v, v) > 0$ for $v \ne 0$.
> Put $g = \sum_i b_ig_i$, where $b_ig_i$ is 0 outside $U_i$. This is smooth and symmetric.
> At a point $p$ all $b_i(p)$ are at least 0, and one of them is positive, since they add up to 1.
> So $g(v, v) = \sum_i b_i(p)\,g_i(v, v) > 0$ for every $v \ne 0$ at $p$. So $g$ is a metric.
n - 1 1,2 1 3,4
F $i$ $j$ $v$ $w$
x2 In $U_i$ the coordinates give a product of arrows, $g_i(v, w) = \sum_j v^jw^j$. In every atlas these products agree where two charts overlap. ;; With the coordinate $y = @k\,x$ in place of $x$ all lengths are $@k$ times as large ;; Each chart has its own product.
x3 Put $g = \sum_i g_i$, where $g_i$ is 0 outside $U_i$. For every cover this is smooth. ;; At the edge of a chart $g_i$ stops with a jump ;; The factors $b_i$ fade it out.
x4 At a point $p$ exactly one $b_i(p)$ is positive, whatever the cover, since they add up to 1. ;; Two of them can be $\frac12$ each ;; At least one is positive.
x5 So $g(v, v) = \sum_i b_i(p)\,g_i(v, v) = 1$ for every $v \ne 0$ at $p$. So $g$ is a metric. ;; For $@k\,v$ in place of $v$ the sum is $@k^2$ times as large ;; It is positive, and more is not needed.
d ?Why does this proof give no product of type $(-, +)$ on every surface $M$? ;; a mixture of two such products can be 0 on some arrows with all others ;; such products are not symmetric // in a chart there is no such product // a sum of smooth products need not be smooth ;; $-dx^2 + dy^2$ and $dx^2 - dy^2$ are both of this type, and half of each adds up to 0. On the sphere there is no such product at all
T Positive products can be mixed: a sum of positive multiples of positive numbers is positive.`, K(2, 9));
export const distanceMetric = P('M p q:q|x|y|b z:z|w|u B:B|D|U|S a:a|m|\\alpha b:c|n|\\beta r', t`
C On a connected Riemannian manifold $M$ let $d(p, q)$ be the greatest lower bound of the lengths of curves from $p$ to $q$. Then $d$ is a distance, and it has the same open sets as $M$.
> $d(p, q) = d(q, p)$ and $d(p, z) \le d(p, q) + d(q, z)$, since curves can be walked backwards and joined.
> In a chart round $p$ take a closed coordinate ball $B$ of radius $r$. It is compact, so with numbers $a, b > 0$ all its arrows have $a|v| \le |v|_g \le b|v|$. Here $|v|$ is the length in coordinates.
> So a curve from $p$ to $q$ inside $B$ has at least the length $a|q - p|$.
> A curve from $p$ that leaves $B$ has at least the length $ar$: count only its part up to the rim.
> So $d(p, q)$ is at least the smaller one of $a|q - p|$ and $ar$ in $B$, and at least $ar$ outside. So $d(p, q) > 0$ for $q \ne p$.
> Also $d(p, q) \le b|q - p|$ in $B$, by the straight line in the chart. So small balls for $d$ contain small coordinate balls, and the other way round.
n - - 2 2 3,4 2,5
F $v$ $g$
x1 $d(p, q) = d(q, p)$ and $d(p, z) \ge d(p, q) + d(q, z)$ for all points, since curves can be walked backwards and joined. ;; For $z = p$ the left side is 0 ;; A joined curve is one of many from $p$ to $z$, so its length is an upper bound.
x2 In a chart round $p$ take a closed coordinate ball $B$ of radius $r$. For every metric its arrows have $|v|_g = |v|$, so $a = b = 1$. Here $|v|$ is the length in coordinates. ;; For the metric $@k^2(dx^2 + dy^2)$ all arrows are $@k$ times as long ;; The two lengths can only be compared, with factors $a$ and $b$.
x4 A curve from $p$ that leaves $B$ has at least the length $r$, whatever the metric. ;; For the metric $\frac{1}{@k^2}(dx^2 + dy^2)$ the way to the rim has the length $\frac{r}{@k}$ ;; The bound is $ar$.
x5 So $d(p, q) \ge 0$, and on some connected $M$ there are points $q \ne p$ with $d(p, q) = 0$. ;; Each curve from $p$ to $q$ has at least a fixed positive length ;; The bound $a|q - p|$ or $ar$ is positive.
u2 that a closed ball in a chart is compact
d $M$ is connected ;; two spheres of radius $@k$ that do not meet ;; the plane without $@k$ points // a torus // one sphere without $@k$ points ;; Between the two spheres there is no curve, so $d$ has no value there. The others are connected
T Near a point every metric is squeezed between two multiples of the flat one.`, K(2, 9));

export const koszul = P(`${F3} f:f|h|u`, t`
C On a Riemannian manifold exactly one connection has $X\langle Y, Z\rangle = \langle\nabla_XY, Z\rangle + \langle Y, \nabla_XZ\rangle$ and $\nabla_XY - \nabla_YX = [X, Y]$.
> Write the first rule for $X\langle Y, Z\rangle$, for $Y\langle Z, X\rangle$ and for $Z\langle X, Y\rangle$. Add the first two and subtract the third.
> By the second rule the terms combine to brackets: $2\langle\nabla_XY, Z\rangle = X\langle Y, Z\rangle + Y\langle Z, X\rangle - Z\langle X, Y\rangle + \langle[X, Y], Z\rangle - \langle[Y, Z], X\rangle + \langle[Z, X], Y\rangle$.
> The right side contains no $\nabla$, and $Z$ is arbitrary. So there is at most one such connection.
> Now let this formula define $\nabla_XY$. With $fZ$ in place of $Z$ the right side is multiplied by $f$: the terms with $Xf$ and with $Yf$ cancel. So an arrow $\nabla_XY$ is defined at each point.
> In the same way the formula gives $\nabla_X(fY) = (Xf)Y + f\nabla_XY$ and both rules. So the connection exists.
n - 1 2 2 4
F $f$
x2 By the second rule all brackets cancel, for all fields: $2\langle\nabla_XY, Z\rangle = X\langle Y, Z\rangle + Y\langle Z, X\rangle - Z\langle X, Y\rangle$. ;; The left side has $\nabla_X(fY) = (Xf)Y + f\nabla_XY$, and with $fZ$ for $Z$ the right side gets terms with $Xf$ that nothing cancels ;; Three products with brackets stay.
x3 The right side contains no $\nabla$, but $Z$ is arbitrary. So each $Z$ gives another connection. ;; An arrow is fixed by its products with all arrows, and $\nabla_XY$ is one arrow ;; There is at most one.
x4 Now let this formula define $\nabla_XY$. With $fZ$ in place of $Z$ a term $2(Xf)\langle Y, Z\rangle$ is added on the right. ;; $X\langle Y, fZ\rangle$ brings $(Xf)\langle Y, Z\rangle$, and $\langle[fZ, X], Y\rangle$ brings the same with a minus sign ;; These terms cancel.
x5 In the same way the formula gives $\nabla_X(fY) = f\nabla_XY$ for all functions $f$, and both rules. So the connection exists. ;; $X\langle fY, Z\rangle$ contains the term $(Xf)\langle Y, Z\rangle$ ;; The product rule holds.
d ?Let $D$ be the usual derivative on $\mathbb R^2$, $J$ a quarter turn. Which connection obeys the first rule only? ;; $D_XY + @k\langle X, e_1\rangle JY$ ;; $D_XY + @k\langle JX, e_1\rangle Y$ // $D_XY$ // $D_XY + @k\langle X, Y\rangle(e_1 + Je_1)$ ;; $JY$ is at right angles to $Y$, so lengths are kept, but $\nabla_XY - \nabla_YX$ gets a new term. The second one stretches arrows, the third obeys both rules, the last one the second rule only
T Two rules, three cyclic copies, one solution. The metric alone decides what "constant" means.`, K(2, 9));
export const projection = P(`${F3} M:M|N|Q|P|S D:D|\\partial f:f|h|u m:m|n|k`, t`
C Let $M$ lie in $\mathbb R^m$ and have its lengths from there. Let $D$ be the usual derivative in $\mathbb R^m$. Then the Levi-Civita connection of $M$ is $\nabla_XY = (D_XY)^\top$, the part of $D_XY$ along $M$.
> $D_X(fY) = (Xf)Y + fD_XY$, and $Y$ is along $M$ already. So $\nabla_X(fY) = (Xf)Y + f\nabla_XY$.
> For fields along $M$ the product rule in $\mathbb R^m$ says $X\langle Y, Z\rangle = \langle D_XY, Z\rangle + \langle Y, D_XZ\rangle$.
> A product with a field along $M$ sees only the part along $M$. So $X\langle Y, Z\rangle = \langle\nabla_XY, Z\rangle + \langle Y, \nabla_XZ\rangle$.
> In $\mathbb R^m$ we have $D_XY - D_YX = [X, Y]$. The bracket of two fields along $M$ is along $M$.
> So the parts along $M$ give $\nabla_XY - \nabla_YX = [X, Y]$.
> Only one connection has these properties. So $\nabla$ is the Levi-Civita connection.
n - - 2 - 4 1,3,5
F $f$
x1 $D_X(fY) = fD_XY$ for all functions $f$, since $Y$ is along $M$. So $\nabla_X(fY) = f\nabla_XY$. ;; The size of $fY$ changes along $X$ when $f$ does ;; The term $(Xf)Y$ stays.
x3 On every $M$ the derivative $D_XY$ of a field along $M$ is along $M$. So $D_XY = \nabla_XY$. ;; On a circle the unit velocity turns towards the centre ;; The part across $M$ is dropped, and the product with $Z$ does not see it.
x4 In $\mathbb R^m$ we have $D_XY - D_YX = 0$ for all fields. ;; For $X = \partial_1$ and $Y = x^1\,\partial_2$ the difference is $\partial_2$ ;; It is the bracket $[X, Y]$.
x5 So the parts along $M$ give nothing, and $\nabla_XY - \nabla_YX = 0$ for all fields. ;; The bracket is along $M$, so its part along $M$ is all of it ;; The difference is $[X, Y]$.
u6 that a metric has only one Levi-Civita connection
d the lengths come from $\mathbb R^m$ ;; the unit sphere with $1 + z^2$ times the usual metric ;; the unit sphere with $@k$ times the usual metric // the sphere of radius $@k$ with the usual metric // a cylinder of radius $@k$ with its usual metric from space ;; A factor that changes from point to point changes $\nabla$. A constant factor does not
T Differentiate as in space, then drop what sticks out.`, K(2, 9));
export const transportIsometry = P('M c p q V:V|X|A W:W|Y|B t:t|s|u', t`
C Let $c$ be a curve from $p$ to $q$ on a Riemannian manifold $M$. Parallel transport along $c$ with the Levi-Civita connection is a linear map $T_pM \to T_qM$ that keeps all products of arrows.
> In a chart $\nabla_{c'}V = 0$ reads $\frac{dV^k}{dt} = -\sum_{i,j} \Gamma^k_{ij}\,\frac{dc^i}{dt}\,V^j$. This is a linear differential equation.
> So each arrow at $p$ is the start of exactly one solution $V$, and it exists along all of $c$.
> Sums and multiples of solutions are solutions. So the map from the arrow at $p$ to the arrow at $q$ is linear.
> For two solutions $V, W$ we have $\frac{d}{dt}\langle V, W\rangle = \langle\nabla_{c'}V, W\rangle + \langle V, \nabla_{c'}W\rangle = 0$.
> So $\langle V, W\rangle$ has the same value at $q$ as at $p$. The map keeps products.
n - 1 1,2 1 3,4
F $i$ $j$ $k$ $t$
x1 In every chart $\nabla_{c'}V = 0$ reads $\frac{dV^k}{dt} = 0$: the components of $V$ stay constant. ;; In polar coordinates of the plane a constant arrow changes its components from place to place ;; The Christoffel symbols enter.
x2 So each arrow at $p$ is the start of a solution $V$, but on some curves $c$ it stops to exist before $q$. ;; $y' = y^2$ runs away in finite time, but a linear equation never does ;; It exists along all of $c$.
x4 For two solutions $V, W$ the product $\langle V, W\rangle$ is constant only if $V$ and $W$ are at right angles. ;; Both terms of the product rule contain a derivative that is 0, whatever the angle ;; It is always constant.
x5 So on every $M$ the map from $T_pM$ to $T_qM$ is the same for all curves from $p$ to $q$. ;; Round a triangle with three right angles on a sphere an arrow comes home turned by 90° ;; It keeps products, but it depends on the curve.
d the connection is that of Levi-Civita ;; the line with $\nabla_{\partial_x}\partial_x = @k\,\partial_x$ ;; the line with $\nabla_{\partial_x}\partial_x = 0$ // the plane with the usual derivative // a sphere of radius $@k$ with the part of the usual derivative along it ;; The solutions $e^{-@k\,x}\partial_x$ change their length. The others are Levi-Civita connections
T Two parallel arrows keep their lengths and their angle. What changes is what they mean to the map.`, K(2, 9));

export const extendTensors = P('X:X|U|V Y:Y|W|Z \\alpha f:f|h|u', t`
C A connection on arrow fields acts in exactly one way on covector fields $\alpha$ so that $X(\alpha(Y)) = (\nabla_X\alpha)(Y) + \alpha(\nabla_XY)$. With the product rule it then acts on all tensor fields.
> The rule leaves no choice: $(\nabla_X\alpha)(Y) = X(\alpha(Y)) - \alpha(\nabla_XY)$.
> With $fY$ in place of $Y$ the first term becomes $(Xf)\,\alpha(Y) + f\,X(\alpha(Y))$ and the second $(Xf)\,\alpha(Y) + f\,\alpha(\nabla_XY)$.
> The terms with $Xf$ cancel. So the value at a point depends on $Y$ at this point only, and $\nabla_X\alpha$ is a covector field.
> In coordinates $\nabla_{\partial_i}dx^k = -\sum_j \Gamma^k_{ij}\,dx^j$, by the rule for $\alpha = dx^k$ and $Y = \partial_j$.
> Each tensor field is near a point a sum of products of functions, arrows $\partial_j$ and covectors $dx^k$. The product rule settles $\nabla_X$ on these, and so on all.
n - 1 2 - 3,4
F $f$ $i$ $j$ $k$
x1 The rule leaves no choice: $(\nabla_X\alpha)(Y) = X(\alpha(Y)) + \alpha(\nabla_XY)$ for all fields. ;; Bring $\alpha(\nabla_XY)$ to the other side of the rule ;; The sign is minus.
x2 With $fY$ in place of $Y$ both terms are only multiplied by $f$, for every function $f$. ;; $X(f\,\alpha(Y))$ contains $(Xf)\,\alpha(Y)$ ;; Each term brings one more term with $Xf$.
x3 The terms with $Xf$ add up to $2(Xf)\,\alpha(Y)$. So the value at a point depends also on how $Y$ changes. ;; The second term is subtracted ;; They cancel.
x4 In coordinates $\nabla_{\partial_i}dx^k = \sum_j \Gamma^k_{ij}\,dx^j$ for every connection. ;; $dx^k(\partial_j)$ is constant, so $(\nabla_{\partial_i}dx^k)(\partial_j) = -dx^k(\nabla_{\partial_i}\partial_j)$ ;; The sign is minus.
T Pairing a covector with an arrow must obey the product rule. That is all it takes.`);
export const hessianSymmetric = P('f:f|u|\\phi|q|F X:X|U|V|A Y:Y|W|Z|B h:h|b|\\rho', t`
C For the Levi-Civita connection the Hessian $\nabla^2f(X, Y) = X(Yf) - (\nabla_XY)f$ is a symmetric tensor field, for every smooth function $f$.
> With $hX$ in place of $X$ both terms are multiplied by $h$, since $\nabla_{hX}Y = h\nabla_XY$.
> With $hY$ in place of $Y$ both terms get the same extra term $(Xh)(Yf)$, and it cancels.
> So the value at a point depends on $X$ and $Y$ at this point only: this is a tensor field.
> $\nabla^2f(X, Y) - \nabla^2f(Y, X) = [X, Y]f - (\nabla_XY - \nabla_YX)f$.
> The Levi-Civita connection has $\nabla_XY - \nabla_YX = [X, Y]$. So the difference is 0.
n - - 1,2 - 4
F $h$
x2 With $hY$ in place of $Y$ the term $(Xh)(Yf)$ is added, and nothing cancels it. ;; $\nabla_X(hY) = (Xh)Y + h\nabla_XY$, so the second term brings it too ;; It comes twice, with opposite signs.
x3 So in every chart its components are the second derivatives $\frac{\partial^2f}{\partial x^i\partial x^j}$. ;; In polar coordinates $f = r\cos\theta$ is linear with Hessian 0, but $\frac{\partial^2f}{\partial\theta^2} \ne 0$ ;; The Christoffel symbols enter: $\partial_i\partial_jf - \sum_k \Gamma^k_{ij}\,\partial_kf$.
x4 $\nabla^2f(X, Y) - \nabla^2f(Y, X) = [X, Y]f$ for all fields. ;; $\nabla_XY$ and $\nabla_YX$ are different fields in general ;; The term $(\nabla_XY - \nabla_YX)f$ is subtracted.
x5 The Levi-Civita connection has $\nabla_XY = \nabla_YX$ for all fields. So the difference is 0. ;; For $X = \partial_x$ and $Y = x\,\partial_y$ in the plane the two are $\partial_y$ and 0 ;; They differ by the bracket.
d the connection is that of Levi-Civita ;; the plane with $D_XY + @k\langle X, e_1\rangle JY$, $J$ a quarter turn ;; the plane with the usual derivative $D$ // a sphere of radius $@k$ with its own lengths // a flat torus ;; $\nabla_{e_1}e_2 - \nabla_{e_2}e_1 = -@k\,e_1$ is not the bracket 0, so $f = x$ has a Hessian that is not symmetric
T Second derivatives of a function commute, if the connection has no torsion.`, K(2, 9));
export const laplaceFormula = P('f:f|u|\\phi|h|q|F w:w|\\rho|m|s|\\mu X:X|V|A|Y|U|Z', t`
C In any coordinates the trace of the Hessian of $f$ is $\Delta f = \frac1w\sum_{i,j} \partial_i(w\,g^{ij}\,\partial_jf)$ with $w = \sqrt{\det(g_{ij})}$.
> The trace of the Hessian is the divergence $\sum_i (\nabla_{\partial_i}X)^i$ of $X = \text{grad}\,f$, and $X^i = \sum_j g^{ij}\,\partial_jf$.
> This divergence is $\sum_i \partial_iX^i + \sum_{i,k} \Gamma^i_{ik}\,X^k$.
> In $\Gamma^i_{ik} = \frac12\sum_j g^{ij}(\partial_ig_{jk} + \partial_kg_{ij} - \partial_jg_{ik})$ add over $i$. Two terms cancel, and $\frac12\sum_{i,j} g^{ij}\,\partial_kg_{ij}$ is left.
> The derivative of a determinant is $\partial_k\det(g_{ij}) = \det(g_{ij})\sum_{i,j} g^{ij}\,\partial_kg_{ij}$. So $\sum_i \Gamma^i_{ik} = \frac{\partial_kw}{w}$.
> So the divergence is $\sum_i \left(\partial_iX^i + \frac{\partial_iw}{w}X^i\right) = \frac1w\sum_i \partial_i(wX^i)$. Put in $X^i$.
n - 1 - 3 2,4
F $g$ $i$ $j$ $k$
x1 The trace of the Hessian is the divergence of $X = \text{grad}\,f$, and in every chart $X^i = \partial_if$. ;; In polar coordinates the component along $\theta$ is $\frac{1}{r^2}\,\partial_\theta f$ ;; The index has to be raised with $g^{ij}$.
x2 In every chart this divergence is $\sum_i \partial_iX^i$. ;; In polar coordinates $X = \partial_r$ has constant components, but circles about 0 grow along it ;; The Christoffel symbols add a term.
x4 The derivative of a determinant is $\partial_k\det(g_{ij}) = \sum_{i,j} \partial_kg_{ij}$ for every metric. So $\sum_i \Gamma^i_{ik} = \partial_kw$. ;; For the metric $x\,(dx^2 + dy^2)$ the determinant is $x^2$, with the derivative $2x$ and not 2 ;; Each entry counts with its cofactor, $\det(g_{ij})\,g^{ij}$.
x5 So the divergence is $\sum_i \left(\partial_iX^i + \frac{\partial_iw}{w}X^i\right) = \sum_i \partial_i(wX^i)$ in every chart. ;; The product rule gives $w\,\partial_iX^i + (\partial_iw)X^i$, and this is $w$ times too much ;; The factor $\frac1w$ stands in front.
T The factor $w$ is the size of a coordinate cell. Flow out of a cell, divided by its size: that is the divergence.`);

export const firstVariation = P('c p q E:E|A|H|F s:s|u|r V:V|X|W|Y b:b|h|\\rho', t`
C Among the curves $c$ on $[0, 1]$ from $p$ to $q$ the critical points of $E(c) = \frac12\int_0^1 |c'|^2\,dt$ are those with $\nabla_{c'}c' = 0$. They have constant speed.
> Let $c_s$ be a family of such curves with $c_0 = c$, and $V = \frac{\partial c_s}{\partial s}$ at $s = 0$. The ends are held, so $V = 0$ there.
> The derivatives by $s$ and by $t$ can be swapped, since there is no torsion. So $\frac{dE}{ds} = \int_0^1 \langle\nabla_{c'}V, c'\rangle\,dt$ at $s = 0$.
> Integrate by parts: $\frac{dE}{ds} = -\int_0^1 \langle V, \nabla_{c'}c'\rangle\,dt$ at $s = 0$. The ends give nothing.
> If $\nabla_{c'}c' = 0$, this is 0 for every family. So $c$ is critical.
> If $c$ is critical, take $V = b\,\nabla_{c'}c'$ with a function $b$ that is positive inside and 0 at the ends. Then $\int_0^1 b\,|\nabla_{c'}c'|^2\,dt = 0$. So $\nabla_{c'}c' = 0$.
> So for a critical $c$ we have $\frac{d}{dt}|c'|^2 = 2\langle\nabla_{c'}c', c'\rangle = 0$: the speed is constant.
n - 1 1,2 3 3 5
F $t$ $s$
x1 Let $c_s$ be a family of such curves with $c_0 = c$, and $V = \frac{\partial c_s}{\partial s}$ at $s = 0$. The ends are held, so $V = 0$ along all of $c$ for every family. ;; A string held at its ends can swing in the middle ;; Only at the ends $V$ must be 0.
x3 Integrate by parts: $\frac{dE}{ds} = \int_0^1 \langle V, \nabla_{c'}c'\rangle\,dt$ at $s = 0$, for every family. The ends give nothing. ;; The derivative of $\langle V, c'\rangle$ is the sum of both terms, and its integral is 0 ;; The sign is minus.
x4 If $\nabla_{c'}c' = 0$, this is 0 for every family. So $c$ is the shortest curve from $p$ to $q$. ;; Three quarters of a great circle on a sphere also have $\nabla_{c'}c' = 0$ ;; It is critical, no more.
x5 If $c$ is critical, take $V = b\,\nabla_{c'}c'$ with a function $b$ that is positive inside and 0 at the ends. Then $V = 0$ everywhere, whatever $b$ was. So $b = 0$. ;; $b$ was chosen positive ;; The integral of $b\,|\nabla_{c'}c'|^2$ is 0, so $\nabla_{c'}c' = 0$.
u2 that the connection has no torsion
d ?Which curve on the unit sphere is critical, but not the shortest between its ends? ;; an arc of $@k$° of a great circle ;; an arc of $@m$° of a great circle // an arc of $@m$° of the parallel at 45° north // two arcs of great circles that meet at a corner ;; Great circles have $\nabla_{c'}c' = 0$. Beyond 180° the other way round is shorter
T Push the curve sideways. If its acceleration inside the surface is not 0, pushing along it saves energy.`, { k: (r) => int(r, 185, 350), m: (r) => int(r, 20, 170) });
export const clairaut = P('c r:r|\\rho|R a:a|\\theta|\\alpha|\\beta X:X|V|A|Y v:v|w|u t:t|s', t`
C On a surface of revolution let $r$ be the distance from the axis. Along a geodesic $c$ of unit speed $r\cos a$ is constant, where $a$ is the angle between $c'$ and the parallel circle.
> Let $X$ be the velocity of the rotation about the axis with angular speed 1. It points along the parallels, and $|X| = r$.
> Rotations are isometries, so the flow of $X$ keeps all lengths. This says $\langle\nabla_vX, v\rangle = 0$ for every arrow $v$.
> Along $c$ we have $\frac{d}{dt}\langle X, c'\rangle = \langle\nabla_{c'}X, c'\rangle + \langle X, \nabla_{c'}c'\rangle$.
> The first term is 0 because rotations are isometries, the second because $c$ is a geodesic.
> So $\langle X, c'\rangle = r\cos a$ is constant.
n - 1 1 2,3 1,4
F $t$ $v$
x1 Let $X$ be the velocity of the rotation about the axis with angular speed 1. It points along the parallels, and on every such surface $|X|$ is the same at all points. ;; On a sphere the equator moves faster than the parallels near a pole ;; $|X| = r$ changes.
x2 Rotations are isometries, so the flow of $X$ keeps all lengths. This says $\nabla_vX = 0$ for every arrow $v$, on every such surface. ;; In the plane $\nabla_vX$ is the arrow $v$ turned by 90° ;; Only its part along $v$ is 0.
x4 The first term is 0 because $|X|$ is constant along every geodesic, the second because $c$ is a geodesic. ;; Along a meridian of the sphere $|X| = r$ changes ;; The first term is 0 because rotations are isometries.
x5 So $r$ and $a$ are both constant along every geodesic. ;; A great circle through a slope of 45° at the equator climbs, and then turns flat ;; Only the product $r\cos a$ is constant.
d $c$ is a geodesic ;; a curve on the sphere that meets all parallels at 45° ;; the equator of the sphere // a meridian of the sphere // a helix on a cylinder of radius $@k$ ;; Its angle stays the same while $r$ changes. The other three are geodesics
d ?Which curve keeps $r\cos a$ constant and is no geodesic? ;; the parallel at 45° north on a sphere ;; the equator of a sphere // a meridian of a sphere // a helix on a cylinder of radius $@k$ ;; On a parallel $r$ and $a = 0$ are constant, but only where $r$ has a critical value is the parallel a geodesic
T Every symmetry gives a quantity that geodesics keep.`, K(2, 9));
export const biInvariant = P(`G:G|H|K X:X|U|V Y:Y|W|B Z:Z|C|T A:A|M|E|S t:t|s|r`, t`
C Let $G$ be a matrix group with a metric that all left and all right translations keep. Then the geodesics through 1 are the curves $e^{tA}$ with $A$ in the Lie algebra of $G$.
> Let $X, Y, Z$ be left invariant fields. Left translations keep the metric, so $\langle X, Y\rangle$ and the like are constant.
> Right translations keep it too. This gives $\langle[Z, X], Y\rangle = -\langle X, [Z, Y]\rangle$.
> By line 1 Koszul's formula has only brackets: $2\langle\nabla_XY, Z\rangle = \langle[X, Y], Z\rangle - \langle[Y, Z], X\rangle + \langle[Z, X], Y\rangle$.
> The last two terms cancel. So $\nabla_XY = \frac12[X, Y]$.
> So $\nabla_XX = 0$, and the curves that follow $X$ are geodesics. Through 1 these are the curves $e^{tA}$ with $A = X(1)$.
> A geodesic is fixed by its start and its velocity there. So there are no others.
n - 1 1 2,3 4 5
F $t$ $A$
x2 Right translations keep it too. In every such group this gives $\langle[Z, X], Y\rangle = \langle X, [Z, Y]\rangle$. ;; In $SO(3)$ there are orthonormal $X, Y, Z$ with $[X, Y] = Z$, $[Y, Z] = X$, $[Z, X] = Y$: the left side is 1, the right side is $-1$ ;; The sign is minus.
x3 By line 1 Koszul's formula gives $\nabla_XY = 0$ in every such group, since all products are constant. ;; The brackets stay. $\nabla_XY - \nabla_YX$ must be $[X, Y]$ ;; Only the first three terms are 0.
x4 The last two terms cancel. So $\nabla_XY = [X, Y]$ in every such group. ;; Then $\nabla_XY - \nabla_YX$ would be $2[X, Y]$ ;; The factor $\frac12$ comes from the left side.
u6 that a geodesic is fixed by its start and its velocity
d right translations keep the metric ;; the maps $x \mapsto ax + b$ with $a > 0$ and the metric $\frac{da^2 + db^2}{a^2}$ ;; $SO(3)$ with its usual metric // the torus of diagonal matrices in $U(@k)$ // the unit quaternions as the sphere $S^3$ ;; The shifts $x + b$ form the curve $a = 1$ and are $e^{tA}$, but the geodesics of this metric are half circles and lines $b = c$. The other metrics are kept from both sides
T In $\nabla_XY = \frac12[X, Y]$ nothing is left for $Y = X$.`, K(2, 9));
