// Chapter 12: the proofs about the exponential map, completeness and the hyperbolic plane.
import { P, int, t } from './lib.js';
const K = (lo, hi) => ({ k: (r) => int(r, lo, hi) }), HM = t`\frac{dx^2 + dy^2}{y^2}`;

export const expLocal = P('p:p|q|m v:v|w|u c:c|\\gamma|\\sigma x:x|y|z M:M|N|X', t`
C Let $c_v$ be the geodesic with $c_v(0) = p$, $c_v'(0) = v$, and $\exp_p(v) = c_v(1)$. Then $\exp_p$ is a diffeomorphism near 0, and in its coordinates all $\Gamma^k_{ij}$ are 0 at $p$.
> The solution of a differential equation depends smoothly on its start. So $\exp_p$ is defined and smooth near 0 in $T_pM$.
> The same path run at $t$ times the speed: $c_{tv}(s) = c_v(ts)$. So $\exp_p(tv) = c_v(t)$.
> So the derivative of $\exp_p$ at 0 sends $v$ to $c_v'(0) = v$. It is the identity.
> By the inverse function theorem $\exp_p$ is a diffeomorphism near 0. With an orthonormal basis of $T_pM$ it gives coordinates $x^i$ near $p$.
> In them $c_v$ is the line $x = tv$. So the geodesic equation at $p$ says $\sum_{i,j} \Gamma^k_{ij}(p)\,v^iv^j = 0$ for every $v$.
> There is no torsion, so $\Gamma^k_{ij}$ is symmetric in $i$ and $j$. So all $\Gamma^k_{ij}(p)$ are 0.
n - - 1,2 3 2,4 5
F $i$ $j$ $k$ $t$ $s$ $v$
x2 The same path run at $t$ times the speed: $c_{tv}(s) = c_v(s)$ for all $t$ and $s$. So $\exp_p(tv) = \exp_p(v)$. ;; For $t = 0$ the left curve stays at $p$ ;; The time is multiplied by $t$.
x3 So the derivative of $\exp_p$ at 0 sends every $v \ne 0$ to 0, since $\exp_p(0) = p$. ;; The curve $t \mapsto \exp_p(tv)$ leaves $p$ with the velocity $v$ ;; The derivative is the identity.
x5 In them $c_v$ is the line $x = tv$. So the geodesic equation says that all $\Gamma^k_{ij}$ are 0 near $p$, for every metric. ;; Then the metric would be constant near $p$, and a sphere would be flat ;; Only lines through $p$ are known to be geodesics, so it says something at $p$ only.
x6 If $\sum_{i,j} a_{ij}\,v^iv^j = 0$ for every $v$, then all $a_{ij}$ are 0, for every matrix $a$. So all $\Gamma^k_{ij}(p)$ are 0. ;; $v^1v^2 - v^2v^1$ is 0 for every $v$ ;; The matrix must be symmetric, and here it is, since there is no torsion.
u1 that solutions depend smoothly on the start
u4 the inverse function theorem
d ?Which coordinates of the plane have all $\Gamma^k_{ij} = 0$ at the point $(@k, 0)$, but are not made by $\exp_p$? ;; $(x + (x - @k)^3, y)$ ;; $(x - @k, y)$ // polar coordinates $(r, \theta)$ // $(x + (x - @k)^2, y)$ ;; $\Gamma$ at a point sees second derivatives of the change of coordinates: 0 for the cube, 2 for the square. The second one is made by $\exp_p$, and polar coordinates have $\Gamma^r_{\theta\theta} = -r$
T Lines through $p$ stay lines. That alone kills all $\Gamma$ at $p$.`, K(1, 9));
export const gaussLemma = P('p:p|q|m v:v|w|u F:F|G|E|H s:s|t|\\theta M:M|N|X', t`
C Gauss's lemma: for arrows $v(s)$ of length 1 at $p$ and $F(r, s) = \exp_p(r\,v(s))$ we have $\langle\partial_rF, \partial_sF\rangle = 0$. So geodesics from $p$ meet the spheres about $p$ at right angles.
> For fixed $s$ the curve $r \mapsto F(r, s)$ is a geodesic of unit speed. So $\nabla_r\partial_rF = 0$ and $\langle\partial_rF, \partial_rF\rangle = 1$.
> So by the product rule $\partial_r\langle\partial_rF, \partial_sF\rangle = \langle\partial_rF, \nabla_r\partial_sF\rangle$.
> There is no torsion. So $\nabla_r\partial_sF = \nabla_s\partial_rF$.
> So the derivative in line 2 is $\langle\partial_rF, \nabla_s\partial_rF\rangle = \frac12\partial_s\langle\partial_rF, \partial_rF\rangle = 0$.
> So $\langle\partial_rF, \partial_sF\rangle$ does not depend on $r$. For $r = 0$ we have $F(0, s) = p$ for all $s$, so $\partial_sF = 0$ there. So the product is 0.
n - 1 - 1,2,3 4
F $r$ $s$
x2 For every field $Y$ along the geodesic the product rule gives $\partial_r\langle\partial_rF, Y\rangle = 0$, since $\nabla_r\partial_rF = 0$. ;; With $Y = r\,\partial_rF$ the product is $r$, with the derivative 1 ;; The term $\langle\partial_rF, \nabla_rY\rangle$ stays.
x3 There is no torsion. So $\nabla_r\partial_sF = -\nabla_s\partial_rF$ for every choice of $v(s)$. ;; In the plane $F = p + r\,v(s)$, and both are $v'(s)$ ;; They are equal.
x4 So the derivative in line 2 is $\langle\partial_rF, \nabla_s\partial_rF\rangle = \frac12\partial_s\langle\partial_rF, \partial_rF\rangle = \frac12$. ;; $\langle\partial_rF, \partial_rF\rangle$ is constant ;; The derivative of a constant is 0.
x5 So $\langle\partial_rF, \partial_sF\rangle$ does not depend on $r$. For $r = 0$ we have $\partial_sF = v'(s)$, for every choice of $v(s)$. So the product is $\langle v, v'\rangle$. ;; $F(0, s) = p$ does not move with $s$ ;; There $\partial_sF = 0$.
d ?Which curves on the unit sphere are met at right angles by all great circles through the north pole? ;; the circles at @k° and at 90° from the pole ;; the great circles through the north pole // the circles at @k° from a point of the equator // all great circles ;; The points at a fixed distance from the pole form the parallels
T The wave fronts of geodesics from $p$ stay at right angles to them, however the space is curved.`, K(10, 80));
export const shortGeodesics = P('c:c|\\gamma|\\sigma p:p|m|a q:q|b|z v:v|w|u B:B|U|D|V M:M|N|X', t`
C Let $\exp_p$ be a diffeomorphism from the ball $|w| < R$ onto $B$, and $q = \exp_p(v)$ with $|v| = \rho < R$. Then $\exp_p(tv)$, $0 \le t \le 1$, is the only shortest path from $p$ to $q$.
> For $\exp_p(w)$ in $B$ put $r = |w|$. By Gauss's lemma $\text{grad}\,r$ is the velocity of the geodesics of unit speed from $p$, where $r > 0$. So $|\text{grad}\,r| = 1$ there.
> A curve $c$ from $p$ to $q$ inside $B$ has the length $\int |c'|\,dt \ge \int \langle\text{grad}\,r, c'\rangle\,dt = r(q) - r(p) = \rho$.
> A curve from $p$ that leaves $B$ meets each sphere $r = s$ with $s < R$. By the estimate in line 2 its length is at least $R > \rho$.
> The geodesic has speed $|v|$ for the time 1, so its length is $\rho$. So it is a shortest curve.
> Equality in line 2 needs $c'$ to point along $\text{grad}\,r$ all the time. So $c$ runs along one geodesic from $p$, and this is the one to $q$.
n - 1 2 2,3 2,3
F $t$ $s$
x1 For $\exp_p(w)$ in $B$ put $r = |w|$. Then $|\text{grad}\,r| = r$, on every such $B$. ;; In the plane $r$ grows by 1 on each unit of length away from $p$ ;; $|\text{grad}\,r| = 1$.
x2 Every curve $c$ from $p$ to $q$ inside $B$ has the length $\int |c'|\,dt \le \int \langle\text{grad}\,r, c'\rangle\,dt = \rho$. ;; A detour in the plane is longer than the straight way ;; The product is at most $|c'|$, so the length is at least $\rho$.
x3 A curve from $p$ that leaves $B$ can never come back to $q$. So it need not be looked at. ;; It can turn round outside and return by the way it came ;; It can come back, but it is too long.
x4 The geodesic has speed $|v|$ for the time 1, so its length is $\rho^2$, for every $v$. ;; For $\rho = 3$ this would be 9, but speed 3 for the time 1 gives 3 ;; The length is $\rho$.
x5 Equality in line 2 holds for every curve $c$ on which $r$ grows all the time. So there are many shortest curves. ;; A spiral in the plane has growing $r$ and is longer than the straight way ;; $c'$ must point along $\text{grad}\,r$.
u1 Gauss's lemma
d $\exp_p$ is a diffeomorphism from the ball ;; a cylinder of circumference $@k$ and $R = @k$ ;; a cylinder of circumference $@k$ and $R = \frac{@k}{4}$ // the plane and $R = @k$ // a sphere of circumference $@k$ and $R = \frac{@k}{4}$ ;; On the first cylinder the way round of length $\frac34 \cdot @k$ is a geodesic, but the other way round is shorter
T Walking away from $p$ costs at least as much as $r$ grows.`, K(2, 9));
export const smallCircles = P('p:p|q|m f:f|h|\\phi L:L|C|\\ell A:A|S|F K:K|\\kappa', t`
C On a surface let $L$ be the length of the small circle of radius $r$ about $p$, and $A$ the area inside. Up to smaller terms $L = 2\pi r - \frac{\pi}{3}K(p)\,r^3$ and $A = \pi r^2 - \frac{\pi}{12}K(p)\,r^4$.
> By Gauss's lemma $g = dr^2 + f(r, \theta)^2\,d\theta^2$ in polar coordinates about $p$. For $r = 0$ we have $f = 0$ and $\partial_rf = 1$, as in the plane.
> The curvature of such a metric is $K = -\frac{1}{f}\,\partial_r^2f$. So $\partial_r^2f = -Kf$.
> So for $r = 0$ we have $\partial_r^2f = 0$, and $\partial_r^3f = -(\partial_rK)f - K\,\partial_rf = -K(p)$.
> Taylor's formula gives $f = r - \frac{K(p)}{6}r^3$ up to smaller terms.
> $L = \int_0^{2\pi} f\,d\theta = 2\pi r - \frac{\pi}{3}K(p)\,r^3$ up to smaller terms.
> $A(r) = \int_0^r L(s)\,ds = \pi r^2 - \frac{\pi}{12}K(p)\,r^4$ up to smaller terms.
n - 1 1,2 1,3 4 5
F $r$ $s$
x2 The curvature of every such metric is $K = \frac{1}{f}\,\partial_r^2f$. So $\partial_r^2f = Kf$. ;; The unit sphere has $f = \sin r$ and $K = 1$, but $\frac{f''}{f} = -1$ ;; There is a minus sign.
x3 So for $r = 0$ we have $\partial_r^2f = 0$, and on every surface $\partial_r^3f = 0$, since $f = 0$ there. ;; For $f = \sin r$ the third derivative at 0 is $-1$ ;; The term $-K\,\partial_rf$ stays.
x4 On every surface Taylor's formula gives $f = r - \frac{K(p)}{3}r^3$ up to smaller terms. ;; $\sin r = r - \frac{r^3}{6} + \dots$ ;; The third derivative is divided by $3! = 6$.
x5 On every surface $L = \int_0^{2\pi} f\,d\theta = 2\pi r - \frac{\pi}{6}K(p)\,r^3$ up to smaller terms. ;; $2\pi \cdot \frac16 = \frac{\pi}{3}$ ;; The factor is $\frac{\pi}{3}$.
x6 On every surface $A(r) = \int_0^r L(s)\,ds = \pi r^2 - \frac{\pi}{3}K(p)\,r^4$ up to smaller terms. ;; The integral of $s^3$ is $\frac{r^4}{4}$ ;; The factor is $\frac{\pi}{12}$.
d ?Here $L = 2\pi r + @k\pi r^3$, up to smaller terms. What is $K(p)$? ;; $-3 \cdot @k$ ;; $3 \cdot @k$ // $-6 \cdot @k$ // $-@k$ ;; $-\frac{\pi}{3}K(p) = @k\pi$. Circles that are too long mean negative curvature
T Walk $r$ in all directions and measure the circle. It is too short where $K > 0$ and too long where $K < 0$.`, K(1, 9));

export const shortestExists = P('p:p|x q:q|y a:a|D b:b|h|\\varepsilon c:c|\\gamma|\\sigma M:M|N|X S:S|\\Sigma', t`
C Let $M$ be connected, and let every geodesic from $p$ run for all time. Then for each $q$ there is a geodesic from $p$ to $q$ of the length $a = d(p, q)$.
> Let $a > 0$, and let $S$ be a small sphere of radius $b < a$ about $p$. It is compact, so one of its points $m = \exp_p(bu)$, $|u| = 1$, has the least distance from $q$.
> Every curve from $p$ to $q$ crosses $S$. So $d(m, q) = a - b$.
> Let $c(t) = \exp_p(tu)$, defined for all $t$. Let $T \le a$ be the largest number with $d(c(T), q) = a - T$. By line 2 $T \ge b$.
> Suppose $T < a$. As in lines 1 and 2, a small sphere of radius $h$ about $c(T)$ has a point $m'$ with $d(m', q) = a - T - h$.
> Then $d(p, m') \ge T + h$. So the way along $c$ to $c(T)$ and on to $m'$ is a shortest one and has no corner. So $m' = c(T + h)$, against the choice of $T$.
> So $T = a$ and $d(c(a), q) = 0$. So $c$ reaches $q$ after the length $a$.
n - 1 2 1,2,3 3,4 5
F $t$ $h$ $u$ $T$
x1 Let $a > 0$, and let $S$ be a small sphere of radius $b < a$ about $p$. On every $M$ exactly one point $m$ of $S$ has the least distance from $q$. ;; On a round sphere with $q$ opposite $p$ all points of $S$ are equally near to $q$ ;; There is at least one, and one is enough.
x2 Every curve from $p$ to $q$ crosses $S$. So $d(m, q) = a + b$. ;; Then the point of $S$ nearest to $q$ would be farther from $q$ than $p$ is ;; It is $a - b$.
x3 On every such $M$ and for every $u$ with $|u| = 1$ the curve $c(t) = \exp_p(tu)$ has $d(c(t), q) = a - t$ for small $t$. ;; In the plane the line that leaves $p$ away from $q$ has $d(c(t), q) = a + t$ ;; Only the direction to $m$ does.
x5 Then $d(p, m') \ge T + h$. So the way along $c$ to $c(T)$ and on to $m'$ is a shortest one. A shortest way can have a corner, so this says nothing about $m'$. ;; Cutting off a corner saves length ;; A shortest way has no corner, so $m'$ lies on $c$.
x6 So $T = a$ and $c$ reaches $q$ after the length $a$. On every such $M$ it is the only geodesic from $p$ to $q$. ;; On a cylinder geodesics wind round and reach $q$ in many ways ;; Only the existence of one with this length is shown.
u1 that points near $p$ are reached by shortest geodesics from $p$
d every geodesic from $p$ runs for all time ;; the plane without the point $(@k, 0)$, with $p = 0$ and $q = (@k + @k, 0)$ ;; the sphere of radius $@k$ // the cylinder of radius $@k$ // the hyperbolic plane ;; Every curve from $p$ to $q$ has to bend round the missing point, so none has the length $d(p, q)$
T Set off towards the nearest point of a small sphere and keep going straight.`, K(1, 9));
export const hopfRinow = P('p:p|x|m A:A|Q|S|E c:c|\\gamma|\\sigma M:M|N|X q:q|y|z', t`
C On a connected Riemannian manifold $M$ these three are equivalent: all geodesics run for all time; closed bounded sets are compact; Cauchy sequences converge.
> Let geodesics run for all time, and let $A$ be closed, with all distances from $p$ at most $R$. Shortest geodesics from $p$ exist, so $A$ lies in the image of the ball $|v| \le R$ under $\exp_p$.
> This ball is compact, so its image is. A closed subset of a compact set is compact. So $A$ is compact.
> Let closed bounded sets be compact. A Cauchy sequence is bounded. So it lies in a compact set, and a part of it converges to a point. Then the whole sequence converges to this point.
> Let Cauchy sequences converge, and let $c$ be a geodesic of unit speed that stops at the time $T$. For $t_n \to T$ we have $d(c(t_n), c(t_m)) \le |t_n - t_m|$. So the points $c(t_n)$ converge to a point $q$.
> There is an $h > 0$ so that all geodesics of unit speed from points near $q$ run at least for the time $h$. Start from $c(t_n)$ with $T - t_n < h$: $c$ runs beyond $T$ after all.
> So each of the three gives the next one, and the last one gives the first.
n - 1 - - 4 2,3,5
F $v$ $n$ $m$ $t$ $h$
x1 Let geodesics run for all time, and let $A$ be closed, with all distances from $p$ at most $R$. For every such $A$ the image of the ball $|v| \le R$ under $\exp_p$ is equal to $A$. ;; The point $p$ alone is such a set $A$ ;; $A$ is a part of the image.
x2 This ball is compact, so its image is. Every subset of a compact set is compact. So $A$ is compact. ;; An open disc lies in the closed one and is not compact ;; $A$ is closed, and this is needed.
x3 Let closed bounded sets be compact. Every bounded sequence in a compact set converges. So a Cauchy sequence does. ;; $1, -1, 1, -1, \dots$ stays in a compact set ;; Only a part of it converges. For a Cauchy sequence this is enough.
x4 Let Cauchy sequences converge, and let $c$ be a geodesic of unit speed that stops at the time $T$. For every geodesic of unit speed $d(c(s), c(t)) = |s - t|$. So the points $c(t_n)$ converge to a point $q$ for $t_n \to T$. ;; A great circle comes back to its start ;; The distance is at most $|s - t|$, and this is enough.
u1 that every geodesic from $p$ can be continued
d ?In which space are any two points joined by a shortest geodesic, although it is not complete? ;; the open disc of radius $@k$ in the plane ;; the plane without $@k$ points // the sphere of radius $@k$ // the cylinder of radius $@k$ ;; Straight segments stay in the disc, but lines run out of it. The plane without points has pairs that are not joined, and the other two are complete
T Complete means: nobody who walks straight on ever falls off an edge.`, K(1, 9));

export const modelsIsometric = P('F:F|G|T|S|H|A|B w:w|k|p|v|r z:z|q u:h|\\phi|s|u|m', t`
C The map $F(z) = \frac{z - i}{z + i}$ takes the half-plane $y > 0$ with the metric $${HM}$ isometrically onto the disc $|w| < 1$ with the metric $\frac{4\,|dw|^2}{(1 - |w|^2)^2}$. Both have the curvature $-1$.
> $F'(z) = \frac{2i}{(z + i)^2}$. So $F$ stretches arrows by the factor $\frac{2}{|z + i|^2}$, as the eye sees them.
> $|z + i|^2 - |z - i|^2 = 4y$. So $|F(z)| < 1$ exactly if $y > 0$.
> For $w = F(z)$ this gives $1 - |w|^2 = \frac{4y}{|z + i|^2}$.
> In the disc the metric multiplies by $\frac{2}{1 - |w|^2} = \frac{|z + i|^2}{2y}$. Together with the factor in line 1 this is $\frac1y$, as in the half-plane.
> $F$ has the inverse $w \mapsto i\,\frac{1 + w}{1 - w}$. So it is an isometry onto the disc.
> The metric $e^{2u}(dx^2 + dy^2)$ has $K = -e^{-2u}\Delta u$. Here $u = -\ln y$ and $\Delta u = \frac{1}{y^2}$. So $K = -1$, and the isometry carries this over.
n - - 2 1,3 2,4 5
F $z$
x1 $F'(z) = \frac{1}{(z + i)^2}$. So $F$ stretches arrows by the factor $\frac{1}{|z + i|^2}$, as the eye sees them. ;; By the quotient rule the numerator is $(z + i) - (z - i) = 2i$ ;; The factor is $\frac{2}{|z + i|^2}$.
x2 $|z + i|^2 - |z - i|^2 = 2y$ for all $z$. So $|F(z)| < 1$ exactly if $y > 0$. ;; For $z = i$ the left side is 4 ;; It is $4y$.
x4 In the disc the metric multiplies by $\frac{2}{1 - |w|^2} = \frac{|z + i|^2}{2y}$. Together with the factor in line 1 this is $\frac{1}{y^2}$ for all $z$. ;; At $z = 2i$ the product is $\frac94 \cdot \frac29 = \frac12$ ;; It is $\frac1y$.
x6 The metric $e^{2u}(dx^2 + dy^2)$ has $K = -e^{-2u}\Delta u$. Here $u = -\ln y$ and $\Delta u = -\frac{1}{y^2}$. So $K = 1$. ;; The first derivative of $-\ln y$ is $-\frac1y$, the second $+\frac{1}{y^2}$ ;; $K = -1$.
d ?Which metric on the half-plane $y > 0$ has the curvature $-\frac{1}{@k^2}$ everywhere? ;; $@k^2\,${HM}$ ;; $\frac{1}{@k^2}\,${HM}$ // $@k\,${HM}$ // $\frac{dx^2 + dy^2}{y}$ ;; Lengths $@k$ times as large divide the curvature by $@k^2$. The last metric has $K = -\frac{1}{2y}$, which is not constant
T Two pictures of one plane. The map between them keeps angles, and the rulers fit.`, K(2, 30));
export const halfPlaneGeodesics = P('c:c|\\gamma|\\sigma a:h|s b:k|m p:p|u q:q|v', t`
C In the half-plane $y > 0$ with the metric $${HM}$ the geodesics are the vertical lines and the half circles with centre on the edge $y = 0$.
> Let $c = (x, y)$ run from $ia$ to $ib$, $a < b$. Its length is $\int \frac{\sqrt{x'^2 + y'^2}}{y}\,dt \ge \int \frac{y'}{y}\,dt = \ln \frac ba$.
> Equality needs $x' = 0$ and $y' \ge 0$. So the shortest way is the vertical segment, and vertical lines are geodesics.
> The maps $z \mapsto \frac{\alpha z + \beta}{\gamma z + \delta}$ with real numbers and $\alpha\delta - \beta\gamma = 1$ are isometries: they multiply arrows and also $y$ by $|\gamma z + \delta|^{-2}$.
> They send lines and circles to lines and circles, keep angles and keep the edge. So vertical lines go to vertical lines and to half circles with centre on the edge.
> The half circle with the ends $p < q$ is reached: $z \mapsto \frac{qz + p}{z + 1}$, divided through by $\sqrt{q - p}$, sends the line $x = 0$ to it. So it is a geodesic.
> Through each point in each direction runs one such line or half circle. A geodesic is fixed by a point and a direction. So there are no others.
n - 1 - 3 2,3,4 2,5
F $x$ $y$ $t$ $z$
x1 Let $c = (x, y)$ run from $ia$ to $ib$, $a < b$. For all $a < b$ its length is $\int \frac{\sqrt{x'^2 + y'^2}}{y}\,dt \ge \int y'\,dt = b - a$. ;; The straight way from $i$ to $3i$ has the length $\ln 3 \approx 1.1$ ;; The divisor $y$ stays, and the integral is $\ln \frac ba$.
x2 Equality needs $x' = 0$ and $y' \ge 0$. In the same way the straight segment is the shortest way between any two points. ;; From $-5 + i$ to $5 + i$ the straight way has the length 10, but a way high up is shorter ;; This was shown for two points on a vertical line only.
x3 The maps $z \mapsto \frac{\alpha z + \beta}{\gamma z + \delta}$ with real numbers and $\alpha\delta - \beta\gamma \ne 0$ are all isometries of the half-plane. ;; $z \mapsto -z$ sends it to the lower half-plane ;; The determinant must be positive, and can be made 1.
x4 They send lines and circles to lines and circles, and each of them sends the centre of every half circle to the centre of its image. So vertical lines go to vertical lines and half circles with centre on the edge. ;; $z \mapsto \frac{-1}{z}$ sends the half circle with the ends 1 and 3 to the one with the ends $-1$ and $-\frac13$. Their centres are 2 and $-\frac23$, but 2 goes to $-\frac12$ ;; Angles and the edge are kept, and this puts the centre on the edge.
x6 Through each point runs exactly one such line or half circle. So there are no other geodesics. ;; Through $i$ runs the line $x = 0$ and also the half circle $|z| = 1$ ;; One for each direction.
d ?Which of these curves in the half-plane is a geodesic for $${HM}$? ;; the half circle with centre $@k$ and radius $@m$ ;; the line $y = @k$ // the line $y = @m\,x$ with $x > 0$ // the circle with centre $@k + 9i$ and radius 1 ;; The centre must lie on the edge $y = 0$. The other lines are not vertical
T One easy case, and isometries carry it everywhere.`, { k: (r) => int(r, 1, 9), m: (r) => int(r, 2, 9) });
export const kleinStraight = P('w:w|z|\\zeta|p m:m|a|c|b k:k|q|u|v r:r|s|t', t`
C In the disc model of the hyperbolic plane geodesics are the diameters and the arcs that meet the rim at right angles. The map $w \mapsto k = \frac{2w}{1 + |w|^2}$ sends them to straight chords with the same ends: Klein's model.
> An arc with the centre $m$ meets the rim at right angles. So its radius $\rho$ has $1 + \rho^2 = |m|^2$, by Pythagoras.
> So the points $w$ of the arc have $|w - m|^2 = |m|^2 - 1$.
> Multiply out: $1 + |w|^2 = 2\langle w, m\rangle$.
> So $k = \frac{2w}{1 + |w|^2}$ has $\langle k, m\rangle = 1$. This is a straight line.
> For $|w| = 1$ we have $k = w$, and $k$ is always a positive multiple of $w$. So the ends stay, and diameters go to themselves.
> $\frac{2r}{1 + r^2}$ grows from 0 to 1 for $0 \le r \le 1$. So the disc is mapped one to one onto the disc, and each arc onto the whole chord.
n - 1 2 3 - 4,5
F $w$
x1 An arc with the centre $m$ meets the rim at right angles. So its radius $\rho$ has $\rho^2 = 1 + |m|^2$. ;; The centre lies outside the disc, and the right angle is at the rim, between 1 and $\rho$ ;; $|m|$ is the longest side: $1 + \rho^2 = |m|^2$.
x3 Multiply out: $1 + |w|^2 = \langle w, m\rangle$ on every arc. ;; $|w - m|^2$ contains $2\langle w, m\rangle$ ;; The factor 2 is missing.
x4 So $k = \frac{2w}{1 + |w|^2}$ has $\langle k, m\rangle = 2$ on every arc. This is a straight line. ;; $2\langle w, m\rangle$ divided by $1 + |w|^2$ is 1 ;; $\langle k, m\rangle = 1$.
x5 For $|w| = 1$ we have $k = w$. So the ends stay, and all angles between geodesics are the same as in the disc model. ;; Two arcs with one common end touch there, but their chords make an angle ;; Klein's model shows straight lines and wrong angles.
d ?An arc has its centre at $(@k, 0)$. To which chord does Klein's map send it? ;; $x = \frac{1}{@k}$ ;; $x = \frac{2}{@k}$ // $y = \frac{1}{@k}$ // $x = \frac{1}{@k^2}$ ;; $\langle k, m\rangle = 1$ with $m = (@k, 0)$
T Push each point outwards by the right amount, and all geodesics become straight at once.`, K(3, 30));

export const triangleArea = P('A:A|P|U|F B:B|Q|V|G C:C|R|W|H E:E|T|Z|S \\delta:\\delta|\\varepsilon|\\tau', t`
C A triangle in the hyperbolic plane with the angles $\alpha, \beta, \gamma$ has the area $\pi - \alpha - \beta - \gamma$. Corners on the edge are allowed: they have the angle 0.
> First let one corner lie on the edge. An isometry of the half-plane moves the triangle so that two sides are vertical and the third lies on $|z| = 1$. The vertical sides are then $x = -\cos \alpha$ and $x = \cos \beta$.
> A cell has the area $\frac{dx\,dy}{y^2}$. So the area is $\int dx \int_{\sqrt{1 - x^2}}^\infty \frac{dy}{y^2} = \int \frac{dx}{\sqrt{1 - x^2}}$, with $x$ from $-\cos \alpha$ to $\cos \beta$.
> With $x = \cos \theta$ this is $(\pi - \alpha) - \beta$.
> Now let $ABC$ be any triangle. Go on along $AB$ beyond $B$ to the point $E$ on the edge. Then $ABC$ is $ACE$ without $BCE$.
> Let $\delta$ be the angle between $CB$ and $CE$. Then $ACE$ has the area $\pi - \alpha - (\gamma + \delta)$, and $BCE$ has $\pi - (\pi - \beta) - \delta$.
> The difference is $\pi - \alpha - \beta - \gamma$.
n - 1 2 - 3,4 5
F $x$ $y$ $\theta$
x2 A cell has the area $\frac{dx\,dy}{y}$. So the area is $\int dx \int_{\sqrt{1 - x^2}}^\infty \frac{dy}{y}$. ;; Both sides of the cell are divided by $y$. Also this integral has no finite value ;; The divisor is $y^2$.
x3 With $x = \cos \theta$ this is $\alpha + \beta$, for all angles. ;; With both sides nearly on one line, $\alpha + \beta$ near $\pi$, the area must be near 0 ;; $\theta$ runs from $\beta$ to $\pi - \alpha$.
x5 Let $\delta$ be the angle between $CB$ and $CE$. Then for every triangle $ACE$ has the area $\pi - \alpha - (\gamma + \delta)$, and $BCE$ has $\pi - \beta - \delta$. ;; At $B$ the triangle $BCE$ has the angle on the other side of $CB$ ;; It is $\pi - \beta$, so the area is $\pi - (\pi - \beta) - \delta$.
x6 The difference is $\alpha + \beta + \gamma - \pi$. ;; This is the rule on the unit sphere. Here it would be negative ;; The difference is $\pi - \alpha - \beta - \gamma$.
d ?Which angles can a triangle in the hyperbolic plane have? ;; 30°, 40° and @k° ;; 60°, 60° and 60° // 90°, 45° and 45° // 90°, 70° and @k° ;; The area $\pi - \alpha - \beta - \gamma$ is positive, so the sum is less than 180°
T The missing angle is the area. So no triangle has an area of more than $\pi$.`, K(40, 100));
export const cosineRule = P('A:A|P|U B:B|Q|V C:C|O|N e:e|u|m s:s|r|h', t`
C A triangle in the hyperbolic plane with sides $a, b, c$ and the angle $\gamma$ between $a$ and $b$ has $\cosh c = \cosh a\cosh b - \sinh a\sinh b\cos \gamma$.
> Take the surface $t^2 - x^2 - y^2 = 1$, $t > 0$, with the product $\langle p, q\rangle = -p_tq_t + p_xq_x + p_yq_y$. It is a model of the hyperbolic plane. Move the corner $C$ to $(1, 0, 0)$.
> The geodesic from $C$ with the unit velocity $e$ is $\cosh s\,C + \sinh s\,e$.
> So $A = \cosh b\,C + \sinh b\,e$ and $B = \cosh a\,C + \sinh a\,e'$ with $\langle e, e'\rangle = \cos \gamma$.
> So $\langle A, B\rangle = -\cosh a\cosh b + \sinh a\sinh b\cos \gamma$.
> In the same way, seen from $A$, $B = \cosh c\,A + \sinh c\,e''$ with $\langle A, e''\rangle = 0$. So $\langle A, B\rangle = -\cosh c$.
> Compare the two values of $\langle A, B\rangle$.
n - 1 2 3 2,3 4,5
x2 For every unit arrow $e$ the geodesic from $C$ with the velocity $e$ is $\cos s\,C + \sin s\,e$. ;; Its square is $-\cos^2 s + \sin^2 s$, but on the surface it has to be $-1$ ;; With $\cosh$ and $\sinh$ the square is $-\cosh^2 s + \sinh^2 s = -1$.
x3 So $A = \cosh b\,C + \sinh b\,e$ and $B = \cosh a\,C + \sinh a\,e'$. In every triangle $\langle e, e'\rangle = 1$, since both have length 1. ;; For a right angle at $C$ the product is 0 ;; It is $\cos \gamma$.
x4 So $\langle A, B\rangle = \cosh a\cosh b + \sinh a\sinh b\cos \gamma$. ;; $\langle C, C\rangle = -1$ ;; The first term has a minus sign.
x5 In the same way, seen from $A$, $B = \cosh c\,A + \sinh c\,e''$ with $\langle A, e''\rangle = 0$. So $\langle A, B\rangle = \cosh c$. ;; $\langle A, A\rangle = -1$ on this surface ;; It is $-\cosh c$.
d ?A triangle has a right angle at $C$ and $\cosh a = @k$, $\cosh b = @m$. What is $\cosh c$? ;; $@k \cdot @m$ ;; $@k + @m$ // $\sqrt{@k^2 + @m^2}$ // $@k \cdot @m - 1$ ;; $\cos \gamma = 0$, so only the product $\cosh a\cosh b$ is left
T On the sphere the same steps with $\cos$ and $\sin$ give the cosine rule there.`, { k: (r) => int(r, 2, 9), m: (r) => int(r, 3, 9) });

export const typesByTrace = P('z:z|w|q T:T|S|F|G|H|R|B u:u|p|h|m v:v|k|s|n', t`
C Let $T(z) = \frac{az + b}{cz + d}$ be real with $ad - bc = 1$ and $c \ne 0$, acting on the half-plane. If $|a + d| < 2$, it fixes one point inside. If $|a + d| = 2$, it fixes one point of the edge, and if $|a + d| > 2$, two of them.
> $T(z) = z$ means $cz^2 + (d - a)z - b = 0$. This is a quadratic equation, since $c \ne 0$.
> Its discriminant is $(d - a)^2 + 4bc = (a + d)^2 - 4(ad - bc) = (a + d)^2 - 4$.
> If $|a + d| < 2$, it is negative. The roots are $u \pm iv$ with $v > 0$, and exactly one of them lies in the half-plane.
> If $|a + d| = 2$, it is 0, and there is one real root: a point of the edge.
> If $|a + d| > 2$, it is positive, and there are two real roots: two points of the edge.
> $|a + d|$ lies in one of these three ranges. So there is no other case.
n - 1 2 2 2 3,4,5
F $z$
x1 $T(z) = z$ means $az^2 + (d - a)z - b = 0$, for all such $T$. ;; Multiply $z$ by the denominator $cz + d$: the square has the factor $c$ ;; It is $cz^2 + (d - a)z - b = 0$.
x2 Its discriminant is $(d - a)^2 + 4bc = (a + d)^2 + 4$. ;; $(a + d)^2 - (d - a)^2 = 4ad$, so $4bc$ is $4ad - 4$ ;; It is $(a + d)^2 - 4$.
x3 If $|a + d| < 2$, it is negative. The roots are $u \pm iv$ with $v > 0$, and both lie in the half-plane. ;; $u - iv$ lies below the edge ;; Only $u + iv$ does.
x5 If $|a + d| > 2$, it is positive, and there are two real roots: two points inside the half-plane. ;; Points inside have $y > 0$, real numbers have $y = 0$ ;; They lie on the edge.
d ?Which matrix moves the points of a geodesic along it and fixes its two ends? ;; $\begin{pmatrix} @k & 1 \\ -1 & 0 \end{pmatrix}$ ;; $\begin{pmatrix} 1 & @k \\ 0 & 1 \end{pmatrix}$ // $\begin{pmatrix} 0 & @k \\ -\frac{1}{@k} & 0 \end{pmatrix}$ // $\begin{pmatrix} 1 & -@k \\ \frac{1}{@k} & 0 \end{pmatrix}$ ;; Only the first has $|a + d| > 2$. The traces of the others are 2, 0 and 1
T Turn, shift along the edge, or move along a line: the trace decides.`, K(3, 95));
export const allIsometries = P('f:f|h|\\phi|F|T g:g|k|\\psi|G|S z:z|w|q t:t|s|u|\\theta x:x|p|m|r|n', t`
C Every isometry $f$ of the half-plane with $${HM}$ that keeps the orientation is a map $z \mapsto \frac{az + b}{cz + d}$ with real numbers and $ad - bc = 1$. These maps form a group.
> For $y > 0$ the map $z \mapsto yz + x$ is of this kind, after division by $\sqrt y$. It sends $i$ to $x + iy$. So every point is reached from $i$.
> The maps with $a = d = \cos t$ and $b = -c = \sin t$ fix $i$ and have the derivative $e^{2it}$ there. So all turns of the arrows at $i$ occur.
> $f$ keeps the orientation, so at $i$ it turns the arrows. Put such maps before or after $f$ until the result $g$ has $g(i) = i$ and the identity as its derivative at $i$.
> $g$ sends each geodesic from $i$ to a geodesic from $i$ with the same velocity. So it is the same geodesic, and $g$ fixes all its points.
> Every point lies on a geodesic from $i$. So $g$ is the identity. Real matrices with $ad - bc = 1$ form a group, so the maps do too, and $f$ is one of them.
n - - 1,2 3 4
F $i$
x1 For $y > 0$ the map $z \mapsto xz + y$ is of this kind, for all real $x$. It sends $i$ to $x + iy$. So every point is reached from $i$. ;; It sends $i$ to $y + ix$, and for $x \le 0$ it is no map of the half-plane ;; The map is $z \mapsto yz + x$.
x2 The maps with $a = d = \cos t$ and $b = -c = \sin t$ fix $i$, and for all $t$ they have the derivative 1 there. So they do not turn the arrows at $i$. ;; For $t = 90°$ the map is $z \mapsto -\frac1z$, with the derivative $\frac{1}{i^2} = -1$ at $i$ ;; The derivative is $e^{2it}$.
x4 $g$ sends each geodesic from $i$ to a geodesic from $i$. Every isometry that fixes $i$ fixes all points of these geodesics. ;; Turns about $i$ fix only $i$ ;; The derivative at $i$ must be the identity too.
x5 There are points that lie on no geodesic from $i$. For them $g$ has to be found in another way. ;; This plane is complete, so a shortest geodesic runs from $i$ to every point ;; Every point is reached.
u4 that isometries send geodesics to geodesics
u5 that every two points are joined by a geodesic
d $f$ keeps the orientation ;; $z \mapsto @k - \bar z$ ;; $z \mapsto z + @k$ // $z \mapsto @k\,z$ // $z \mapsto -\frac{@k}{z}$ ;; The first is a reflection in the line $x = \frac{@k}{2}$. The others are maps of this kind after division by a square root
T An isometry is known once it is known at one point, together with the arrows there.`, K(2, 95));
export const traceLength = P('T:T|A|F|G|Q S:S|B|R|U|V|P z:z|w \\lambda:\\lambda|\\mu|k|p r:r|s|m D:D|H|E \\ell:\\ell|L|\\delta', t`
C Let $T(z) = \frac{az + b}{cz + d}$ be real with $ad - bc = 1$ and $|a + d| > 2$. Then $T$ moves the points of one geodesic along it by the distance $\ell$ with $2\cosh \frac\ell2 = |a + d|$. All other points are moved further.
> $T$ fixes two points of the edge. An isometry $S$ sends the geodesic between them to the line $x = 0$. Then $STS^{-1}$ fixes both ends of this line, and it has the same trace as $T$.
> So up to its sign $STS^{-1}$ has the matrix $\begin{pmatrix} \lambda & 0 \\ 0 & \lambda^{-1} \end{pmatrix}$, say with $\lambda > 1$. So it is $z \mapsto \lambda^2z$, and $|a + d| = \lambda + \lambda^{-1}$.
> It moves $i$ to $\lambda^2i$, by the distance $\ell = \ln \lambda^2$. So $\lambda = e^{\ell/2}$ and $|a + d| = 2\cosh \frac\ell2$.
> For $z = re^{i\theta}$ the distance $D$ from $z$ to $\lambda^2z$ has $\cosh D = 1 + \frac{(\lambda^2 - 1)^2}{2\lambda^2\sin^2 \theta}$. It is least for $\theta = 90°$, on the line $x = 0$.
n - 1 2 2
F $\theta$ $r$ $i$
x1 $T$ fixes two points of the edge. An isometry $S$ sends the geodesic between them to the line $x = 0$. The trace of $STS^{-1}$ depends on the choice of $S$. ;; The trace of $S(TS^{-1})$ is that of $(TS^{-1})S = T$ ;; The trace is the same for all $S$.
x2 So up to its sign $STS^{-1}$ has the matrix $\begin{pmatrix} \lambda & 0 \\ 0 & \lambda^{-1} \end{pmatrix}$, say with $\lambda > 1$. So it is $z \mapsto \lambda z$. ;; $\frac{\lambda z}{\lambda^{-1}}$ is $\lambda^2z$ ;; The factor is $\lambda^2$.
x3 It moves $i$ to $\lambda^2i$, by the distance $\ell = \lambda^2 - 1$. ;; From $i$ to $Yi$ the length is $\int_1^Y \frac{dy}{y} = \ln Y$ ;; $\ell = \ln \lambda^2$.
x4 For $z = re^{i\theta}$ the distance from $z$ to $\lambda^2z$ is the same for all $\theta$. So all points are moved by $\ell$. ;; Near the edge the two points are far apart in units of $y$ ;; It is least for $\theta = 90°$.
d $|a + d| > 2$ ;; $z \mapsto z + @k$ ;; $z \mapsto @k\,z$ // $z \mapsto @k\,z + 1$ // $z \mapsto @k\,z - @k$ ;; A shift has the trace 2. Far up it moves points as little as we like, so there is no least distance. The others fix a point of the edge and stretch
T On a surface made from the hyperbolic plane this $\ell$ is the length of a closed geodesic.`, K(2, 95));

export const glueOctagon = P('R:R|\\rho|s P:P|Q|D|H g:g|n|m', t`
C For $g \ge 2$ the hyperbolic plane has a regular $4g$-gon $P$ with angles $\frac{2\pi}{4g}$. Its sides glued as $a_1b_1\bar a_1\bar b_1a_2b_2\bar a_2\bar b_2 \dots$ give a closed surface of genus $g$ and area $4\pi(g - 1)$.
> Take the regular $4g$-gon with corners at the distance $R$ from its centre. For small $R$ its angles are near the flat value $\pi - \frac{\pi}{2g}$. For large $R$ they are near 0.
> The angle changes continuously with $R$. Since $g \ge 2$, $\frac{\pi}{2g}$ is less than $\pi - \frac{\pi}{2g}$. So some $R$ gives the angle $\frac{\pi}{2g} = \frac{2\pi}{4g}$.
> The pattern glues all $4g$ corners to one point, and the angles there add up to $2\pi$. The sides are glued by isometries. So near every point the surface looks like a small disc in the hyperbolic plane.
> There is 1 corner, there are $2g$ sides and 1 face: $\chi = 2 - 2g$. So the genus is $g$.
> Cut $P$ into $4g$ triangles from its centre. Their angles add up to $2\pi$ at the centre and $2\pi$ at the corners. So the area is $4g\pi - 4\pi$.
n - 1 2 3 2
x1 Take the regular $4g$-gon with corners at the distance $R$ from its centre. For small $R$ its angles are near 0. For large $R$ they are near $\pi$. ;; A tiny polygon is almost flat, and a flat square has right angles ;; It is the other way round: large polygons have thin corners.
x2 The angle changes continuously with $R$. So for every $g \ge 1$ some $R$ gives the angle $\frac{2\pi}{4g}$. ;; For $g = 1$ this is 90°, but squares in the hyperbolic plane have smaller angles ;; $g \ge 2$ is needed.
x3 The pattern glues the $4g$ corners to $g$ different points, for each $g \ge 2$. ;; Follow the corners from side to side: all of them are passed ;; There is one point, with $4g$ angles round it.
x4 There are $4g$ corners, $2g$ sides and 1 face: $\chi = 2g + 1$. So the genus is $g$. ;; After gluing the $4g$ corners are one point ;; $\chi = 1 - 2g + 1$.
x5 Cut $P$ into $4g$ triangles from its centre. Their angles add up to $2\pi$. So the area is $4g\pi - 2\pi$. ;; The angles at the corners of $P$ are missing. They add up to $2\pi$ more ;; The area is $4g\pi - 4\pi$.
u5 the area of a triangle
d ?A closed surface of genus $@k$ has $K = -1$. What is its area? ;; $4\pi(@k - 1)$ ;; $2\pi(@k - 1)$ // $4\pi \cdot @k$ // it can be any positive number ;; However it is cut into triangles, the angles add up to $2\pi$ at each corner, so the area is $-2\pi\chi$
T Corners of a flat octagon are too wide to fit round one point. In the hyperbolic plane a larger octagon has thinner corners.`, K(3, 20));
