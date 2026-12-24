// Chapter 2: the proofs about surfaces in space.
import { P, int, t } from './lib.js';

export const levelSet = P('f p S h c \\sigma', t`
C If $f : \mathbb R^3 \to \mathbb R$ is smooth and $\nabla f \ne 0$ at every point of $S = \{f = c\}$, then $S$ is a regular surface.
> Let $p \in S$. One partial derivative is not 0 at $p$, say $f_z(p) \ne 0$.
> By the implicit function theorem, near $p$ the equation $f(x, y, z) = c$ has exactly one solution $z = h(x, y)$, and $h$ is smooth.
> So near $p$ the set $S$ is the graph of $h$, with the patch $\sigma(u, v) = (u, v, h(u, v))$.
> Then $\sigma_u \times \sigma_v = (-h_u, -h_v, 1) \ne 0$, and $(x, y, z) \mapsto (x, y)$ is a continuous inverse. So $\sigma$ is a regular patch.
> This works at every point of $S$, so $S$ is a regular surface.
x1 Let $p \in S$. All three partial derivatives are not 0 at $p$, in particular $f_z(p) \ne 0$. ;; A vector that is not 0 can still have some coordinates 0 ;; One of the three is not 0, and the names of the coordinates can be changed to suit.
x2 By the inverse function theorem $f$ has a smooth inverse near $p$, which gives $z = h(x, y)$. ;; $f$ goes from three variables to one, so it has no inverse ;; It is the implicit function theorem that solves for one of the variables.
x4 Then $\sigma_u \times \sigma_v = (-h_u, -h_v, 0) \ne 0$, and $(x, y, z) \mapsto (x, y)$ is a continuous inverse. So $\sigma$ is a regular patch. ;; With 0 in the last place the product would vanish where $h$ is level ;; The last coordinate is 1, so a graph is always regular.
u1 that $\nabla f \ne 0$ on $S$
u2 the implicit function theorem
d $\nabla f \ne 0$ on $S$ ;; $x^2 + y^2 - @az^2 = 0$ ;; $x^2 + y^2 + z^2 = @a$ // $x^2 + y^2 - @az^2 = 1$ // $x^2 + y^2 - @az^2 = -1$ ;; The gradient is 0 at the origin, where the two halves of the cone meet in a point.
T Solve for the variable that the equation really depends on. The surface is then a graph, and graphs are always regular.`, { a: (r) => int(r, 2, 90) });
export const reparam = P('p W \\phi \\sigma \\tau', t`
C If $\sigma$ and $\tau$ are two regular patches of a surface round $p$, the change of parameters $\tau^{-1} \circ \sigma$ is smooth near $p$.
> Say $\tau(u, v) = (x, y, z)$. As $\tau_u \times \tau_v \ne 0$, two of the three coordinates have a nonzero Jacobian at the point of $p$, say $x$ and $y$.
> Let $\phi(u, v, w) = \tau(u, v) + (0, 0, w)$. Its Jacobian determinant at that point is $x_uy_v - x_vy_u \ne 0$.
> By the inverse function theorem $\phi$ has a smooth inverse on an open set $W$ of $\mathbb R^3$ round $p$.
> Points of the surface near $p$ are $\phi(u, v, 0)$, so there $\phi^{-1}$ equals $(\tau^{-1}, 0)$.
> So near $p$, $(\tau^{-1} \circ \sigma, 0) = \phi^{-1} \circ \sigma$, which is smooth as a composition of smooth maps.
x3 By the inverse function theorem $\tau$ has a smooth inverse on an open set $W$ of $\mathbb R^3$ round $p$. ;; $\tau$ goes from two variables to three, so the inverse function theorem does not apply to it ;; That is why a third variable $w$ was added.
x5 So near $p$, $(\tau^{-1} \circ \sigma, 0) = \sigma \circ \phi^{-1}$, which is smooth as a composition of smooth maps. ;; $\phi^{-1}$ takes points of space and gives three numbers, and $\sigma$ takes only two ;; First $\sigma$ gives a point, then $\phi^{-1}$ reads off its parameters.
x2 Let $\phi(u, v, w) = \tau(u, v) + (0, 0, w)$. Its Jacobian determinant at that point is $|\tau_u \times \tau_v| \ne 0$. ;; Adding a vertical direction only sees the shadow of the patch in the $xy$-plane ;; The determinant is $x_uy_v - x_vy_u$, one coordinate of $\tau_u \times \tau_v$.
u1 that $\tau$ is regular
u3 the inverse function theorem
T Thicken the patch into a piece of space. There the inverse function theorem works.`);
export const tangentPlane = P('p c S a b \\sigma', t`
C The tangent plane of a surface $S$ at $p$, the set of velocities at $p$ of curves in $S$, is the span of $\sigma_u$ and $\sigma_v$, for every regular patch $\sigma$.
> A curve in the patch through $p$ is $c(t) = \sigma(u(t), v(t))$, with $u$ and $v$ smooth by the smooth change of parameters.
> By the chain rule $c'(0) = u'(0)\sigma_u + v'(0)\sigma_v$, so every velocity lies in the span.
> Conversely, $a\sigma_u + b\sigma_v$ is the velocity of the curve $\sigma(u_0 + at, v_0 + bt)$.
> So the velocities are exactly the span, a plane because $\sigma_u \times \sigma_v \ne 0$.
> The set of velocities was defined without a patch, so every patch gives the same plane.
n - 1 - 2,3 4
F $t$ $s$ $u$ $v$ $q$
x2 By the chain rule $c'(0) = u'(0)\sigma_u \times v'(0)\sigma_v$, so every velocity lies in the span. ;; The chain rule adds the two contributions, and the cross product points out of the plane ;; $c' = u'\sigma_u + v'\sigma_v$.
x4 So the velocities are exactly the span, and the span of two vectors that are not 0 is always a plane. ;; Two nonzero vectors may be parallel and span only a line ;; Regular means $\sigma_u \times \sigma_v \ne 0$.
x5 Every patch has its own $\sigma_u$ and $\sigma_v$, so the plane depends on the patch. ;; Different bases can span the same plane ;; The velocities of curves do not mention a patch.
u4 that $\sigma_u$ and $\sigma_v$ are not parallel
T Velocities belong to the surface, a basis belongs to the patch.`);
export const mobius = P('N s n \\theta v w \\sigma', t`
C The Möbius band $\sigma(\theta, v) = \left(w\cos\theta, w\sin\theta, v\sin\frac\theta2\right)$ with $w = 1 + v\cos\frac\theta2$, $|v| < \frac12$, has no continuous unit normal.
> On the middle circle, $\sigma_\theta = (-\sin\theta, \cos\theta, 0)$ and $\sigma_v = \left(\cos\frac\theta2\cos\theta, \cos\frac\theta2\sin\theta, \sin\frac\theta2\right)$ are perpendicular unit vectors.
> So $n(\theta) = \sigma_\theta \times \sigma_v$ is a unit normal along the circle, continuous in $\theta$.
> Suppose there were a continuous unit normal $N$ on the band. Then $N(\sigma(\theta, 0)) = s(\theta)\,n(\theta)$ with $s(\theta) = \pm1$.
> $s = N \cdot n$ is continuous and takes only the values $\pm1$, so it is constant on $[0, 2\pi]$.
> But $\sigma(0, 0) = \sigma(2\pi, 0)$ gives the same $N$, while $n(2\pi) = -n(0)$, so $s(2\pi) = -s(0)$. Contradiction.
n - 1 2 3 4
x4 $s = N \cdot n$ takes only the values $\pm1$, and a function with only two values is constant on $[0, 2\pi]$. ;; A function with two values can jump ;; It is continuity that forbids the jump.
x5 But $\sigma(0, 0) = \sigma(2\pi, 0)$, so $n(2\pi) = n(0)$, and $N = n$ is a continuous normal. ;; The point is the same but $\sigma_v$ has changed sign, as $\cos\pi = -1$ ;; $n(2\pi) = -n(0)$.
x3 At each point there is a unit normal, so there is a continuous unit normal $N$ on the band. ;; A choice at each point need not fit together ;; Suppose there is one, and show that it can not be.
u4 the intermediate value theorem
u5 that $\frac\theta2$ gains only half a turn in one lap
T Carry the normal once round. It comes back pointing the other way, and there is no choice that avoids this.`);
export const areaFormula = P('\\phi \\sigma \\tau \\alpha s', t`
C The area $\iint |\sigma_u \times \sigma_v|\,du\,dv$ equals $\iint \sqrt{EG - F^2}\,du\,dv$, and does not depend on the patch.
> Let $\alpha$ be the angle between $\sigma_u$ and $\sigma_v$. Then $|\sigma_u \times \sigma_v|^2 = |\sigma_u|^2|\sigma_v|^2\sin^2\alpha$.
> This is $|\sigma_u|^2|\sigma_v|^2 - |\sigma_u|^2|\sigma_v|^2\cos^2\alpha = EG - F^2$, which gives the formula.
> Let $\tau = \sigma \circ \phi$ be another patch of the same piece. By the chain rule $\tau_s \times \tau_t = \det(D\phi)\,(\sigma_u \times \sigma_v)$.
> Changing variables, $\iint |\tau_s \times \tau_t|\,ds\,dt = \iint |\sigma_u \times \sigma_v|\,|\det D\phi|\,ds\,dt = \iint |\sigma_u \times \sigma_v|\,du\,dv$.
n - 1 - 3
x2 This is $|\sigma_u|^2|\sigma_v|^2 - |\sigma_u||\sigma_v|\cos\alpha = EG - F$, which gives the formula. ;; The cosine is squared, and $F = |\sigma_u||\sigma_v|\cos\alpha$ ;; So $F^2$ is taken away, not $F$.
x3 Let $\tau = \sigma \circ \phi$ be another patch of the same piece. By the chain rule $\tau_s \times \tau_t = \sigma_u \times \sigma_v$. ;; The new coordinate steps have other lengths and angles ;; Two mixed columns bring out the factor $\det(D\phi)$.
x1 Let $\alpha$ be the angle between $\sigma_u$ and $\sigma_v$. Then $|\sigma_u \times \sigma_v|^2 = |\sigma_u|^2|\sigma_v|^2$. ;; That is the area of a rectangle, and the parallelogram is slanted ;; There is a factor $\sin^2\alpha$.
u4 the change of variables theorem
u2 that $F = \sigma_u \cdot \sigma_v$
T Small parallelograms tile the surface. Their areas need only lengths and an angle, so they need only $E, F, G$.`);
export const isometry = P('f S \\sigma \\tau', t`
C If patches $\sigma : U \to S$ and $\tau : U \to T$ have the same $E, F, G$, then $f = \tau \circ \sigma^{-1}$ preserves the lengths of all curves; and conversely.
> A curve in $S$ is $\sigma(u(t), v(t))$. Its speed squared is $Eu'^2 + 2Fu'v' + Gv'^2$.
> Its image under $f$ is $\tau(u(t), v(t))$, with the same $u, v$ and the same $E, F, G$. So speeds agree, and lengths too.
> Conversely, let $f$ preserve all lengths. Then the pieces of a curve from 0 to any $t$ have equal lengths.
> Differentiating in $t$, the speeds agree: $Eu'^2 + 2Fu'v' + Gv'^2$ is the same number for both patches.
> Take $(u', v') = (1, 0), (0, 1), (1, 1)$ at any point: $E$, $G$ and then $F$ agree.
n - 1 - 1,3 4
F $t$ $s$ $u$ $v$ $q$
x5 Take $(u', v') = (1, 0), (0, 1)$ at any point: $E$ and $G$ agree, but $F$ can be different. ;; The speeds agree in every direction, not only along the coordinate curves ;; A slanted direction such as $(1, 1)$ sees $F$.
x1 A curve in $S$ is $\sigma(u(t), v(t))$. Its speed squared is $Eu'^2 + Gv'^2$. ;; That holds only when the coordinate curves are perpendicular ;; The cross term $2Fu'v'$ belongs to it.
x4 Equal lengths over the whole curve give equal speeds: $Eu'^2 + 2Fu'v' + Gv'^2$ is the same number for both patches. ;; One total length can come from different speeds ;; Use all the pieces from 0 to $t$ and differentiate.
T Lengths know $E, F, G$, and $E, F, G$ know lengths. Nothing about the space outside enters.`);
export const archimedes = P('z \\sigma \\tau \\theta', t`
F $E$ $F$ $G$
C Projecting the unit sphere without its poles straight out from the axis on to the cylinder $x^2 + y^2 = 1$ keeps all areas.
> Use $\sigma(\theta, z) = (\sqrt{1 - z^2}\cos\theta, \sqrt{1 - z^2}\sin\theta, z)$. Its image on the cylinder is $\tau(\theta, z) = (\cos\theta, \sin\theta, z)$.
> For the cylinder $E = 1$, $F = 0$, $G = 1$, so $\sqrt{EG - F^2} = 1$.
> For the sphere $E = 1 - z^2$ and $F = 0$, as a circle of latitude has radius $\sqrt{1 - z^2}$.
> And $G = \frac{z^2}{1 - z^2} + 1 = \frac{1}{1 - z^2}$, so $EG - F^2 = 1$ here too.
> Equal integrands over the same region of $(\theta, z)$ give equal areas.
n - 1 1 2,3 4
x4 And $G = 1$, because the height $z$ is used as the coordinate, so $EG - F^2 = 1 - z^2$. ;; Climbing by $dz$ on the sphere also moves towards the axis, so the step on the sphere is longer ;; $G = \frac{1}{1 - z^2}$, which makes up exactly for the shorter circle.
x5 Equal $EG - F^2$ means the map is an isometry, so areas are equal. ;; Lengths are not kept: the circles of latitude are stretched ;; Only the product $EG - F^2$ agrees, and that is what area needs.
x3 For the sphere $E = 1$ and $F = 0$, as $\theta$ is an angle. ;; Circles of latitude get smaller towards the poles ;; Their radius is $\sqrt{1 - z^2}$, so $E = 1 - z^2$.
T Near a pole the circles shrink by a factor and the slope stretches by the same factor. So a band of height $h$ has area $2\pi h$, wherever it is.`);
export const catenoid = P('s w u v', t`
F $E$ $F$ $G$
C The catenoid $(\cosh v\cos u, \cosh v\sin u, v)$ and the helicoid $(w\cos u, w\sin u, u)$ are locally isometric.
> For the catenoid $E = \cosh^2 v$, $F = 0$ and $G = \sinh^2 v + 1 = \cosh^2 v$.
> For the helicoid in the parameters $(u, w)$: $E = w^2 + 1$, $F = 0$, $G = 1$.
> Put $w = \sinh s$. Then $E = \sinh^2 s + 1 = \cosh^2 s$ and $F = 0$ still.
> The new $G$ is $1 \cdot \left(\frac{dw}{ds}\right)^2 = \cosh^2 s$.
> With $s = v$ both surfaces have the same $E, F, G$, so matching parameters keeps all lengths.
n - - 2 2,3 1,4
x4 The new $G$ is still 1, because $w$ and $s$ measure the same direction. ;; A step $ds$ is not a step $dw$ ;; $dw = \cosh s\,ds$, so $G$ gets the factor $\cosh^2 s$.
x2 For the helicoid in the parameters $(u, w)$: $E = w^2$, $F = 0$, $G = 1$. ;; Turning about the axis also climbs ;; The climb adds 1: $E = w^2 + 1$.
x5 So the two surfaces have the same $E, F, G$ and are congruent, one a moved copy of the other. ;; Equal first forms say nothing about the position in space: one contains straight lines and the other does not ;; Only lengths inside the surfaces agree.
T One bends into the other without stretching. Isometric does not mean congruent.`);
export const conformal = P('v w \\lambda', t`
C If the first forms of two patches satisfy $\tilde E = \lambda E$, $\tilde F = \lambda F$, $\tilde G = \lambda G$ with a function $\lambda > 0$, the map between them keeps angles.
> For tangent vectors $v, w$ at a point, $v \cdot w$ is computed from $E, F, G$ and their coordinates, linearly in $E, F, G$.
> The images have the same coordinates in the other patch, so the product of the images is $\lambda\,v \cdot w$.
> In particular the lengths of the images are $\sqrt\lambda\,|v|$ and $\sqrt\lambda\,|w|$.
> So the cosine of the new angle is $\frac{\lambda\,v \cdot w}{\sqrt\lambda|v|\sqrt\lambda|w|}$, the old cosine.
x3 In particular the lengths of the images are $\lambda|v|$ and $\lambda|w|$. ;; The first form gives squares of lengths ;; Take the square root: the factor is $\sqrt\lambda$.
x2 The images have the same coordinates in the other patch, so the product of the images is $v \cdot w$. ;; The same coordinates give another product when $E, F, G$ are different ;; Every term gains the factor $\lambda$.
x4 So the cosine of the new angle is $\lambda$ times the old one, and right angles stay right angles only. ;; The factor cancels with the two lengths ;; All angles are kept.
u3 that $\lambda > 0$
T At each point the map is a similarity: one factor for all directions. The factor may change from point to point.`);
