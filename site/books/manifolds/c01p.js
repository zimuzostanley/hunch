// Chapter 1: the proofs about curves.
import { P, int, t } from './lib.js';

export const unitSpeed = P('\\gamma s t u b', t`
C Every regular curve $\gamma : [0, b] \to \mathbb R^n$ has a change of parameter that gives it unit speed.
> Let $s(t) = \int_0^t |\gamma'(u)|\,du$, the length run through up to $t$.
> By the fundamental theorem of calculus $s'(t) = |\gamma'(t)|$, and this is positive because $\gamma$ is regular.
> So $s$ is strictly increasing and smooth, and its inverse $t(s)$ is smooth with $t'(s) = \frac{1}{|\gamma'(t(s))|}$.
> By the chain rule $\frac{d}{ds}\gamma(t(s)) = \gamma'(t(s))\,t'(s)$, which has length 1.
x2 By the fundamental theorem of calculus $s'(t) = \gamma'(t)$, and this is not 0 because $\gamma$ is regular. ;; The integrand is the speed, a number, not the velocity vector ;; $s'(t) = |\gamma'(t)| > 0$.
x3 So $s$ is strictly increasing and smooth, and every strictly increasing smooth function has a smooth inverse. ;; Strictly increasing is not enough: $u^3$ is strictly increasing and its inverse has infinite slope at 0 ;; The inverse is smooth because $s'(t)$ is never 0.
x4 By the chain rule $\frac{d}{ds}\gamma(t(s)) = \gamma'(t(s)) + t'(s)$, which has length 1. ;; The chain rule multiplies the two derivatives, it does not add them ;; $\gamma'(t(s))\,t'(s)$ is a vector divided by its own length.
u2 that $\gamma$ is regular
u3 that the derivative of the length function is never 0
T Length is the one parameter the curve gives by itself. Regular means that this parameter can be used.`);
export const polygons = P('\\gamma t i b a', t`
C For a $C^1$ curve $\gamma$ on $[a, b]$, the supremum of the lengths of inscribed polygons is $\int_a^b |\gamma'|\,dt$.
> For one side, $|\gamma(t_i) - \gamma(t_{i-1})| = \left|\int_{t_{i-1}}^{t_i} \gamma'\,dt\right| \le \int_{t_{i-1}}^{t_i} |\gamma'|\,dt$.
> Adding the sides, no inscribed polygon is longer than $\int_a^b |\gamma'|\,dt$.
> Given $\varepsilon > 0$, uniform continuity of $\gamma'$ gives a partition with $|\gamma'(t) - \gamma'(t_i)| < \varepsilon$ on each piece.
> On a piece, $\int |\gamma'|\,dt \le |\gamma(t_i) - \gamma(t_{i-1})| + 2\varepsilon(t_i - t_{i-1})$, as $\gamma'$ is nearly constant there.
> Adding, that polygon is longer than $\int_a^b |\gamma'|\,dt - 3\varepsilon(b - a)$, so the integral is the supremum.
n - 1 - 3 2,4
F $i$ $n$ $m$ $j$ $k$ $l$
x1 For one side, $|\gamma(t_i) - \gamma(t_{i-1})| = \int_{t_{i-1}}^{t_i} |\gamma'|\,dt$. ;; A side is a chord, and the curve between its ends may be longer ;; Only $\le$ holds.
x3 Given $\varepsilon > 0$, every partition with $|\gamma(t) - \gamma(t_i)| < \varepsilon$ on each piece also has $|\gamma'(t) - \gamma'(t_i)| < \varepsilon$ there. ;; Close points do not make close lengths: a fine zigzag stays near a line and is longer ;; It is the velocity $\gamma'$ that must be nearly constant.
x4 On a piece, $\int |\gamma'|\,dt = |\gamma(t_i) - \gamma(t_{i-1})|$, as $\gamma'$ is nearly constant there. ;; Nearly constant velocity leaves a small error, which must be counted ;; Keep the error $2\varepsilon(t_i - t_{i-1})$.
u3 that $\gamma'$ is uniformly continuous
d $\gamma$ is $C^1$, and take continuous with $\gamma'$ outside a set of length 0 ;; $(t, @k f(t))$ on $[0, 1]$, where $f$ is Cantor's function, which climbs from 0 to 1 with $f' = 0$ outside a set of length 0 ;; $(t, @k|t|)$ on $[-1, 1]$ // $(t^2, @k t^3)$ on $[-1, 1]$ // $(\cos @k t, \sin @k t)$ on $[0, 1]$ ;; Its integral of $|\gamma'|$ is 1, but the polygons get as long as you like up to $1 + @k$. For the others both sides agree.
T A chord is a shortcut, so polygons are too short, but only just when the velocity hardly changes along each side.`, { k: (r) => int(r, 2, 40) });
export const curvatureFormula = P('\\gamma t v \\theta x y', t`
C For a regular plane curve $\gamma = (x, y)$ with speed $v$, the turning rate of the tangent per unit length is $\kappa = \frac{x'y'' - y'x''}{v^3}$.
> Write $\gamma' = v(\cos\theta, \sin\theta)$ with a smooth angle $\theta(t)$.
> Differentiate: $\gamma'' = v'(\cos\theta, \sin\theta) + v\theta'(-\sin\theta, \cos\theta)$.
> The first part is parallel to $\gamma'$, so $\det(\gamma', \gamma'') = v \cdot v\theta' = v^2\theta'$.
> Along the curve $ds = v\,dt$, so $\kappa = \frac{d\theta}{ds} = \frac{\theta'}{v}$.
> Together, $\kappa = \frac{\det(\gamma', \gamma'')}{v^3}$, and that determinant is $x'y'' - y'x''$.
n - 1 2 1 3,4
x2 Differentiate: $\gamma'' = v\theta'(-\sin\theta, \cos\theta)$. ;; The speed changes too, and its derivative gives a part along the curve ;; There is also $v'(\cos\theta, \sin\theta)$. It drops out of the determinant, but it is there.
x4 The parameter $t$ measures the curve, so $\kappa = \frac{d\theta}{dt} = \theta'$. ;; Turning per unit time is not turning per unit length ;; Divide by the speed: $\kappa = \frac{\theta'}{v}$.
x3 The first part is parallel to $\gamma'$, so $\det(\gamma', \gamma'') = v\theta'$. ;; Both vectors carry a factor $v$ ;; $|\gamma'| = v$ and the sideways part of $\gamma''$ is $v\theta'$.
u4 that length along the curve grows at the rate $v$
u1 that $\gamma$ is regular
T The three factors $v$ remove the speed: two from the size of $\det(\gamma', \gamma'')$, one from turning time into length.`);
export const rebuild = P('\\gamma s u \\theta c', t`
C For every continuous $\kappa : [0, L] \to \mathbb R$ there is a unit speed plane curve with signed curvature $\kappa$, unique up to a rotation and a shift.
> Put $\theta(s) = \int_0^s \kappa(u)\,du$ and $\gamma(s) = \int_0^s (\cos\theta(u), \sin\theta(u))\,du$.
> Then $\gamma' = (\cos\theta, \sin\theta)$ has length 1 and $\theta' = \kappa$, so $\gamma$ has curvature $\kappa$.
> Let $\beta$ be another such curve, with tangent angle $\phi$. Then $\phi' = \kappa = \theta'$, so $\phi = \theta + c$ for a constant $c$.
> So $\beta'$ is $\gamma'$ turned by the fixed angle $c$.
> Integrating, $\beta$ is $\gamma$ turned by $c$ and then shifted by a constant vector.
n - 1 1 3 4
x3 Let $\beta$ be another such curve, with tangent angle $\phi$. Then $\phi' = \kappa = \theta'$, so $\phi = \theta$. ;; Equal derivatives allow a constant difference ;; $\phi = \theta + c$, and $c$ is the rotation in the claim.
x2 Then $\gamma' = (\cos\theta, \sin\theta)$ has length $\theta' = \kappa$, so $\gamma$ has unit speed only where $\kappa = 1$. ;; The length of $(\cos\theta, \sin\theta)$ is 1 whatever the angle is ;; $\theta'$ is the speed of turning, not the length of $\gamma'$.
F $\sigma$
x5 Integrating, $\beta$ is $\gamma$ turned by $c$ about the origin. ;; Integrating a velocity leaves a constant vector free as well ;; The starting point of $\beta$ is free, so a shift may be needed too.
u2 the fundamental theorem of calculus
T Curvature is steering. Fix the steering and only the start and the first heading are left to choose.`);
export const kneser = P('s u \\rho', t`
C On an arc of a plane curve $\gamma$ with frame $T, N$, where $\kappa > 0$ and $\kappa' > 0$, the circles of curvature lie strictly inside one another.
> The centre of the circle at $s$ is $e(s) = \gamma(s) + \rho(s)N(s)$ with $\rho = \frac{1}{\kappa}$.
> Since $N' = -\kappa T$, we get $e' = T + \rho'N - \rho\kappa T = \rho'N$.
> So for $s < u$ the centres are at most $\int_s^u |\rho'| = \rho(s) - \rho(u)$ apart, as $\rho$ decreases.
> Equality would need $e$ to run along a straight line, but $e'$ has the direction of $N$, which turns.
> So the distance of the centres is less than the difference of the radii, and the circle at $u$ lies strictly inside the one at $s$.
x2 Since $N' = \kappa T$, we get $e' = T + \rho'N + \rho\kappa T = 2T + \rho'N$. ;; The Frenet equation is $N' = -\kappa T$ ;; With the right sign the parts along $T$ cancel, and that is the whole point.
x3 So for $s < u$ the centres are exactly $\int_s^u |\rho'| = \rho(s) - \rho(u)$ apart, as $\rho$ decreases. ;; The integral is the length of the path of the centre, and the straight distance can be shorter ;; Only $\le$ holds.
x5 So the distance of the centres is less than the sum of the radii, and the two circles cross. ;; Being closer than the sum of the radii allows nesting as well as crossing ;; Compare with the difference of the radii, which decides nesting.
u4 that the normal keeps turning
u3 that $\rho$ is monotone
d $\kappa' > 0$ ;; An ellipse with axes $@a$ and $@b$, near an end of its long axis ;; A piece of $y = x^2$ with $x > 0$ // A spiral $r = e^{@k\theta}$ // An arc of that ellipse strictly between two neighbouring ends of its axes ;; At an end of an axis the curvature is greatest or least, and circles on the two sides of it can cross. On the others $\kappa$ is strictly monotone.
T The centre moves exactly as fast as the radius shrinks. A path that bends covers less ground than its length.`, { a: (r) => int(r, 5, 30), b: (r) => int(r, 2, 4), k: (r) => int(r, 2, 9) });
export const frenet = P('s t \\gamma', t`
C For a unit speed curve $\gamma(s)$ in space with $\kappa > 0$, and $B = T \times N$: $T' = \kappa N$, $N' = -\kappa T + \tau B$, $B' = -\tau N$.
> The first equation is the definition of $\kappa = |T'| > 0$ and $N = \frac{T'}{\kappa}$.
> $B$ has constant length 1, so $B' \cdot B = 0$.
> Differentiating $B \cdot T = 0$ gives $B' \cdot T = -B \cdot \kappa N = 0$. So $B'$ is a multiple of $N$, and we name it $-\tau N$.
> Differentiating $N \cdot T = 0$, $N \cdot B = 0$ and $N \cdot N = 1$ gives $N' \cdot T = -\kappa$, $N' \cdot B = \tau$ and $N' \cdot N = 0$.
> $T, N, B$ are orthonormal, so these three numbers are the coefficients of $N'$.
n - - 1,2 3 4
x3 Differentiating $B \cdot T = 0$ gives $B' \cdot T = 0$. So $B'$ is perpendicular to $T$ and $N$, and we name it $-\tau B$. ;; $B'$ is perpendicular to $B$, since $B$ has constant length, so it can not be a multiple of $B$ ;; Perpendicular to $T$ and to $B$ leaves only the direction $N$.
x4 Differentiating $N \cdot T = 0$ gives $N' \cdot T = 0$, and $N' \cdot N = 0$, so $N'$ is a multiple of $B$. ;; The product rule has two terms: $N' \cdot T + N \cdot T' = 0$ ;; So $N' \cdot T = -N \cdot \kappa N = -\kappa$.
x2 $B$ has constant length 1, so $B' = 0$. ;; A unit vector can turn without changing its length ;; Constant length gives only $B' \cdot B = 0$.
u3 that $B \cdot T = 0$
u1 that $\kappa > 0$
T The matrix of the equations is antisymmetric. That is nothing but the product rule for vectors that stay orthonormal.`);
export const planar = P('s p n', t`
C A unit speed curve $\gamma$ with $\kappa > 0$ and frame $T, N, B$ lies in a plane exactly when $\tau = 0$ everywhere.
> If $\tau = 0$ everywhere, then $B' = -\tau N = 0$, so $B$ is constant.
> Then $\frac{d}{ds}(\gamma \cdot B) = T \cdot B = 0$, so $\gamma \cdot B$ is constant, and $\gamma$ lies in a plane.
> Now let $\gamma$ lie in the plane $p \cdot n = c$ with unit normal $n$. Differentiating $\gamma \cdot n = c$ gives $T \cdot n = 0$.
> Differentiating again gives $\kappa N \cdot n = 0$, so $n$ is perpendicular to $T$ and to $N$.
> So $B = \pm n$, which is constant by continuity, and $\tau N = -B' = 0$.
n - 1 - 3 4
x2 Then $B$ is the same everywhere, so $\gamma$ is constant and lies in a plane. ;; A constant $B$ says something about the direction of $\gamma'$, not that $\gamma$ stands still ;; Look at the height $\gamma \cdot B$, whose derivative is $T \cdot B = 0$.
x4 Differentiating again gives $\kappa N \cdot n = 0$, so $n$ is a multiple of $N$. ;; A product 0 means perpendicular, not parallel ;; As $\kappa > 0$, $N \cdot n = 0$.
x1 If $\tau = 0$ everywhere, then $N' = 0$, so $N$ is constant. ;; $N' = -\kappa T + \tau B$, and $\kappa$ is not 0 ;; It is $B$ that is constant.
u2 that $T$ and $B$ are perpendicular
T Torsion is the speed at which the plane of the curve tilts. With no tilt there is one plane for the whole curve.`);
export const slope = P('s a u', t`
C Let a curve have $\kappa > 0$ and frame $T, N, B$. Its tangent keeps a constant angle with some fixed direction exactly when $\frac{\tau}{\kappa}$ is constant.
> Let $T \cdot a$ be constant for a unit vector $a$. Differentiating, $\kappa N \cdot a = 0$, so $N \cdot a = 0$.
> So $a = \cos\theta\,T + \sin\theta\,B$ with a constant angle $\theta$, as $a$ has length 1.
> Differentiate $N \cdot a = 0$: $-\kappa\cos\theta + \tau\sin\theta = 0$. So $\sin\theta \ne 0$, as $\kappa > 0$, and $\frac\tau\kappa = \cot\theta$ is constant.
> Conversely, let $\frac\tau\kappa = u$ be constant. Then $(uT + B)' = u\kappa N - \tau N = 0$.
> So $uT + B$ is a fixed vector, and its product with $T$ is $u$: a constant angle.
n - 1 2 - 4
x1 Let $T \cdot a$ be constant for a unit vector $a$. Differentiating, $\kappa N \cdot a = 0$, so $\kappa = 0$. ;; A product is 0 when either factor is, and $\kappa > 0$ here ;; So it is $N \cdot a$ that vanishes.
x3 Differentiate $N \cdot a = 0$: $N' \cdot a = \tau B \cdot a = 0$, so $\tau = 0$. ;; $N'$ has a part along $T$ as well ;; $N' = -\kappa T + \tau B$, and both parts meet $a$.
x4 Conversely, let $\frac\tau\kappa = u$ be constant. Then $\kappa$ and $\tau$ are constant and the curve is a circular helix. ;; A constant quotient does not make the two functions constant ;; Look for the fixed direction: $uT + B$ has derivative 0.
u1 that $\kappa > 0$
u2 that $a$ is a unit vector
T A road that climbs at a constant slope, over any plan at all.`);
export const onSphere = P('s \\rho R', t`
C A unit speed curve $\gamma$ with frame $T, N, B$, $\kappa > 0$ and $\tau \ne 0$ on a sphere of radius $R$ about 0 satisfies $\rho^2 + \left(\frac{\rho'}{\tau}\right)^2 = R^2$, where $\rho = \frac1\kappa$.
> Differentiate $\gamma \cdot \gamma = R^2$: $\gamma \cdot T = 0$.
> Differentiate again: $1 + \kappa\,\gamma \cdot N = 0$, so $\gamma \cdot N = -\rho$.
> Differentiate a third time: $T \cdot N + \gamma \cdot (-\kappa T + \tau B) = -\rho'$, so $\gamma \cdot B = -\frac{\rho'}{\tau}$.
> $T, N, B$ are orthonormal, so $R^2 = |\gamma|^2$ is the sum of the squares of these three products.
x2 Differentiate again: $\kappa\,\gamma \cdot N = 0$, so $\gamma \cdot N = 0$. ;; The product rule gives $T \cdot T$ as well, and that is 1 ;; $1 + \kappa\,\gamma \cdot N = 0$.
x3 Differentiate a third time: $\gamma \cdot N' = -\rho'$ and $N' = \tau B$, so $\gamma \cdot B = -\rho'\tau$. ;; Dividing by $\tau$ became multiplying by it, and the part of $N'$ along $T$ was dropped ;; That part does no harm, as $\gamma \cdot T = 0$, but it is $\tau\,\gamma \cdot B$ that equals $-\rho'$.
x4 $T, N, B$ have length 1, so $R = |\gamma|$ is the sum of these three products. ;; Lengths of perpendicular parts do not add, their squares do ;; This is Pythagoras in the frame $T, N, B$.
u3 that $\tau \ne 0$
u2 that $\kappa > 0$
T Every derivative of a constant is 0. Three of them place the centre of the sphere in the moving frame.`);
export const fundamental = P('s X A', t`
C Given continuous $\kappa > 0$ and $\tau$ on $[0, L]$, there is a unit speed space curve with this curvature and torsion, unique up to a direct isometry.
> Let $X$ be the matrix with rows $T, N, B$. The Frenet equations say $X' = AX$ with $A$ antisymmetric, made of $\kappa$ and $\tau$.
> A linear equation with continuous coefficients has exactly one solution on all of $[0, L]$ for each start $X(0)$. Take $X(0)$ a rotation.
> Then $(X^TX)' = X^TA^TX + X^TAX = 0$, so $X$ stays orthogonal, and the rows stay orthonormal.
> $\gamma(s) = \int_0^s T$ is unit speed, and its frame, curvature and torsion are the ones wanted.
> For another such curve, a direct isometry matches the start and the frame at 0. By uniqueness the frames agree for all $s$, and so do the curves.
n - 1 2 3 2
F $s$ $t$ $u$ $v$ $q$
x3 Then $X' = AX$ with $X(0)$ orthogonal, so $X = e^{sA}$ stays orthogonal. ;; $e^{sA}$ solves the equation only when $A$ is constant ;; Differentiate $X^TX$ and use $A^T = -A$.
x2 A linear equation with continuous coefficients has a solution near 0 for each start $X(0)$, but it may stop before $L$. ;; Solutions of a linear equation can not escape to infinity in finite time ;; They exist on the whole interval, which is what the proof needs.
x5 Another such curve has the same $\kappa$ and $\tau$, so it has the same frame for all $s$. ;; The frames solve the same equation, but may start in different positions ;; First move the second curve so that the frames agree at 0.
u3 that $A$ is antisymmetric
d $\kappa > 0$ ;; Two curves made of the same two bends joined by a straight piece of length $@k$, one with its second bend turned out of the plane ;; Two helices of radius $@k$ and equal pitch // Two circles of radius $@k$ // Two copies of $(t, @kt^2, t^3)$ ;; On the straight piece the frame is lost, so nothing ties the plane of the second bend to the first. The curvatures agree and the curves are not congruent.
T Two functions steer the frame, the frame steers the curve. Only the start is free.`, { k: (r) => int(r, 1, 60) });
export const hopf = P('s t', t`
C The tangent of a simple closed plane curve turns once: its rotation index is $\pm1$.
> Let $\psi(s, t)$ be the unit vector from $\gamma(s)$ towards $\gamma(t)$, on the triangle $0 \le s \le t \le L$. On the diagonal let it be the tangent, and at $(0, L)$ minus the tangent at 0.
> $\psi$ is continuous, because $\gamma$ is simple: $\gamma(s) \ne \gamma(t)$ except on the diagonal and at the corner $(0, L)$, and there the limits fit.
> The triangle has no hole, so $\psi$ has a continuous angle on it. The turning along the diagonal equals the turning along the two other sides.
> Start at the lowest point of the curve. Along the first side the vector points from it into the upper half plane, from $T$ to $-T$, so it turns by $\pm\pi$.
> Along the second side it is the opposite vector, which turns by $\pm\pi$ with the same sign. The total is $\pm2\pi$.
x2 $\psi$ is continuous, and so it is for every closed curve whose tangent never vanishes, simple or not. ;; At a self-crossing $\gamma(s) = \gamma(t)$ and there is no direction from one to the other ;; The curve must be simple. A figure eight has index 0.
x3 $\psi$ is continuous, so its turning along any path in the triangle is the same. ;; Paths with different ends can have different turning ;; Compare the diagonal with the two sides, which have the same ends.
x4 Along the first side the vector goes from $T$ to $-T$, and every path of directions from $T$ to $-T$ turns by $\pm\pi$. ;; A path of directions from $T$ to $-T$ can also turn by $3\pi$ ;; At the lowest point all the vectors stay in one half plane, which leaves only $\pm\pi$.
u1 that the curve is simple
u4 that the starting point is the lowest
T Replace the tangent by chords. Then the turning can be read off from a point where every chord looks up.`);
export const isoperimetric = P('n z c t', t`
C A smooth simple closed plane curve of length $L$ and area $A$ has $L^2 \ge 4\pi A$, with equality only for circles.
> Run round it once at constant speed for $0 \le t \le 2\pi$, as a complex function $z(t) = \sum c_ne^{int}$. Then $|z'| = \frac{L}{2\pi}$.
> By Parseval's identity $\frac{L^2}{2\pi} = \int_0^{2\pi} |z'|^2\,dt = 2\pi\sum n^2|c_n|^2$.
> By Green's theorem $A = \frac12\operatorname{Im}\int_0^{2\pi} \bar zz'\,dt = \pi\sum n|c_n|^2$, for the anticlockwise direction.
> So $L^2 - 4\pi A = 4\pi^2\sum (n^2 - n)|c_n|^2$, and $n^2 - n \ge 0$ for every whole number $n$.
> It is 0 only if $c_n = 0$ except for $n = 0, 1$. Then $z = c_0 + c_1e^{it}$, a circle.
n - 1 1 2,3 4
x2 By Parseval's identity $\frac{L^2}{2\pi} = 2\pi\sum |c_n|^2$. ;; Differentiating $c_ne^{int}$ brings down a factor $in$ ;; The coefficients of $z'$ are $inc_n$, which gives $n^2|c_n|^2$.
x4 So $L^2 - 4\pi A = 4\pi^2\sum (n^2 - n)|c_n|^2$, and $n^2 - n > 0$ for every $n$ except 0. ;; For $n = 1$ the factor is 0 too, or the circle would not give equality ;; $n^2 - n = n(n - 1)$ vanishes at 0 and at 1.
x1 Run round it once with $0 \le t \le 2\pi$ in any way, as $z(t) = \sum c_ne^{int}$. Then $|z'| = \frac{L}{2\pi}$. ;; The speed equals $\frac{L}{2\pi}$ only if it is constant ;; Choose the constant speed parameter first.
u2 Parseval's identity
u3 Green's theorem
T In frequencies the area counts $n$ and the length counts $n^2$. Only a pure first frequency wastes nothing.`);
export const convexSign = P('p q h', t`
C If a simple closed plane curve has $\kappa \ge 0$, it lies on one side of each of its tangent lines, so it is convex.
> Suppose not: the height $h$ above the tangent line at some $p$ takes both signs on the curve.
> Then $h$ has a greatest value at $q_1$ and a least value at $q_2$. These and $p$ have three different heights and parallel tangents.
> So two of the three points have tangents in the same direction.
> As $\kappa \ge 0$ and the rotation index is 1, the angle never decreases and gains $2\pi$ in all, so it is constant on one of the arcs joining these two points.
> That arc is a straight segment along the tangent, so its two ends have the same height. Contradiction.
x3 So all three points have tangents in the same direction. ;; Parallel lines can be run through in two opposite directions ;; There are two directions and three points, so at least two points agree.
x4 As $\kappa \ge 0$ and the tangents agree, the angle is constant on both of the arcs joining these two points. ;; The angle gains $2\pi$ in all, so it has to grow on one of them ;; The rotation index 1 of a simple curve leaves $2\pi$ in all: one arc gets all of it and the other nothing.
x5 That arc is straight, and a closed curve can not contain a straight piece. Contradiction. ;; It can: a stadium has two straight sides and $\kappa \ge 0$ ;; The contradiction is that the ends would have equal heights.
u4 that the curve is simple
d the curve is simple ;; $r = 1 + @k\cos\theta$, a curve with an inner loop ;; An ellipse with axes $@k$ and 1 // A circle of radius $@k$ // A stadium with straight sides of length $@k$ ;; Its curvature is positive all the way, its tangent turns twice, and it crosses itself. The others are simple.
T Positive curvature alone allows a second lap. Hopf's theorem rules that out for simple curves.`, { k: (r) => int(r, 2, 60) });
export const fourVertices = P('p q s', t`
C A convex simple closed plane curve $(x(s), y(s))$ has at least four vertices, points where $\kappa$ has a local maximum or minimum.
> $\kappa$ has a greatest and a least value, at $p$ and $q$. Suppose these are the only vertices.
> Put the $x$-axis through $p$ and $q$. By convexity one of the two arcs has $y > 0$ and the other $y < 0$.
> $\kappa'$ keeps one sign on each arc, and the signs are opposite. So $\kappa'y$ keeps one sign, and $\oint \kappa'y\,ds \ne 0$.
> But $\oint \kappa'y\,ds = -\oint \kappa y'\,ds$ by parts, and $x'' = -\kappa y'$, so it equals $\oint x''\,ds = 0$. Contradiction.
> Maxima and minima alternate round a closed curve, so their number is even, and it is at least four.
n - 1 2 3 4
x2 Put the $x$-axis through $p$ and $q$. Any closed curve has $y > 0$ on one of the two arcs and $y < 0$ on the other. ;; A curve that is not convex can cross the line several times ;; This is where convexity is used.
x4 But $\oint \kappa'y\,ds = \oint \kappa y'\,ds$ by parts, and $x'' = -\kappa y'$, so it equals $-\oint x''\,ds = -1$. ;; The integral of the derivative of a closed curve's function round the curve is 0 ;; $x'$ returns to its starting value.
x5 There can not be exactly two, so there are at least three, and a triangle with rounded corners has three. ;; Maxima and minima alternate, so the number is even ;; Three maxima come with three minima between them.
u2 that the curve is convex

T A function that rises on one side of a line and falls on the other can not balance. For curves that are not convex the theorem also holds, but this proof does not show it.`);
export const fenchel = P('p q u s x c', t`
C A closed space curve has total curvature $\int \kappa\,ds \ge 2\pi$.
> The unit tangent $T$ runs on the unit sphere with speed $|T'| = \kappa$. So $\int \kappa\,ds$ is the length of a closed curve $c$ on the sphere.
> Suppose $c$ is shorter than $2\pi$. Take points $p$ and $q$ that cut $c$ into two equal halves, and the midpoint $u$ of the short arc from $p$ to $q$.
> If $c$ met the great circle with pole $u$ at $x$, turn its half through $x$ by $180^\circ$ about $u$. That half would have length at least the distance from $x$ to $-x$, which is $\pi$.
> Each half is shorter than $\pi$, so $c$ never meets that circle, and $T \cdot u > 0$ all along the curve.
> But $\int T \cdot u\,ds$ is the change of $\gamma \cdot u$ round a closed curve, which is 0. Contradiction.
x1 The unit tangent $T$ runs on the unit sphere, so $\int \kappa\,ds$ is the area enclosed by its path. ;; $|T'| = \kappa$ is a speed, and its integral is a length ;; The integral is the length of the path of $T$.
x4 Each half is shorter than $\pi$, so $c$ is a single point. ;; A short closed path need not be constant ;; It only follows that $c$ stays in the open half sphere about $u$.
x5 But $\int T \cdot u\,ds = 0$ because $T$ is perpendicular to $u$ all along the curve. Contradiction. ;; $T \cdot u > 0$ was just proved, so they are not perpendicular ;; It is 0 because the integral is the change of height, and the curve is closed.
u5 that the curve comes back to its starting height
T A closed curve must go down as much as it goes up, in every direction. So its tangent can not stay in one half of the sphere.`);
export const faryMilnor = P('u n', t`
C A smooth closed curve $\gamma$ in space that is knotted has total curvature at least $4\pi$.
> For a unit vector $u$, the height $\gamma \cdot u$ has a critical point exactly where $T \cdot u = 0$. Let $n(u)$ be the number of them.
> By Crofton's formula the length of the path of $T$ on the sphere is $\int \kappa\,ds = \frac14\int_{S^2} n(u)\,dA(u)$.
> If $n(u) = 2$ for some direction, each level between bottom and top cuts the curve in just two points.
> Joining these pairs of points by segments gives a disc with the curve as its edge, so the curve is unknotted.
> So for a knotted curve $n(u) \ge 4$ for almost every $u$, as $n(u)$ is even. Hence $\int \kappa\,ds \ge \frac14 \cdot 4 \cdot 4\pi = 4\pi$.
n - 1 1 3 2,4
x3 If $n(u) = 2$ for some direction, the curve lies in a plane. ;; One maximum and one minimum in a direction do not make a curve flat ;; They say that each level cuts it in two points only.
x5 So for a knotted curve $n(u) = 4$ for almost every $u$. Hence $\int \kappa\,ds = \frac14 \cdot 4 \cdot 4\pi = 4\pi$. ;; Nothing stops a curve from having 6 or more critical heights in a direction ;; Only $n(u) \ge 4$ is known, so only $\ge$ follows.
x2 By Crofton's formula the length of the path of $T$ on the sphere is $\int \kappa\,ds = \int_{S^2} n(u)\,dA(u)$. ;; Test it on a plane circle: $n = 2$ and the integral would be $8\pi$, not $2\pi$ ;; A great circle of length $2\pi$ is met twice by almost every great circle, so the factor is $\frac14$.
u4 that a curve with a spanning disc is unknotted
T Averaged over all directions, the ups and downs of a curve measure its bending. That the bound $4\pi$ is never reached by a knot is also true, but not shown here.`);
export const crofton = P('u p n c', t`
C If a curve $c$ on the unit sphere has length $\ell$, and $n(u)$ counts its meetings with the great circle with pole $u$, then $\int_{S^2} n(u)\,dA(u) = 4\ell$.
> The points $p$ of the curve that lie on the circle with pole $u$ are those with $u$ on the great circle with pole $p$.
> As $p$ moves a small distance $ds$ along $c$, that great circle turns by $ds$ about an axis in its plane.
> It sweeps two thin lunes, with total area $\int_0^{2\pi} |\sin\phi|\,d\phi\,ds = 4\,ds$.
> Each $u$ is swept over once for each meeting, so adding up along the curve gives $\int n(u)\,dA(u) = 4\ell$.
x3 It sweeps the whole sphere, with area $4\pi\,ds$. ;; A small turn sweeps only two thin lunes ;; Points at angle $\phi$ from the axis move by $|\sin\phi|\,ds$, which adds up to $4\,ds$.
x4 Each $u$ is swept over once, so adding up along the curve gives the area $4\pi$. ;; Some poles are swept over several times, others never ;; The number of times is $n(u)$, the number of meetings.
x2 As $p$ moves a small distance $ds$ along $c$, that great circle moves by $ds$ everywhere. ;; It turns about an axis, and points near the axis hardly move ;; That is where the factor $|\sin\phi|$ comes from.
u1 that $p \perp u$ is the same as $u \perp p$
T Swap the roles of point and circle. Counting meetings then becomes sweeping out area.`);
