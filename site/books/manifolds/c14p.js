// Chapter 14: the proofs about Gauss-Bonnet, indices and plane bundles. In an oriented orthonormal frame the form is w(X) = <D_X e_2, e_1> all through.
import { P, int, t } from './lib.js';
const K = (lo, hi) => ({ k: (r) => int(r, lo, hi) });

export const frameForm = P('e:e|u|v|f \\omega:\\omega|\\eta|\\mu|\\beta \\phi:\\phi|\\psi|\\theta X:X|Y|Z|V', t`
C On an oriented surface let $e_1, e_2$ be an oriented orthonormal frame and $\omega(X) = \langle\nabla_Xe_2, e_1\rangle$. Then $d\omega = K\,dA$. So $d\omega$ is the same for every such frame.
> $e_1, e_2$ have constant lengths and products. So $\nabla_Xe_2 = \omega(X)e_1$ and $\nabla_Xe_1 = -\omega(X)e_2$.
> With $U = e_1$ and $W = e_2$: $\nabla_U\nabla_We_2 = U(\omega(W))\,e_1 - \omega(W)\omega(U)\,e_2$.
> Swap $U$ and $W$ and subtract. The terms with $e_2$ cancel: $R(U, W)e_2 = \left(U\omega(W) - W\omega(U) - \omega([U, W])\right)e_1$.
> The bracket on the right is $d\omega(U, W)$. So $\langle R(e_1, e_2)e_2, e_1\rangle = d\omega(e_1, e_2)$.
> The left side is $K$, and $dA(e_1, e_2) = 1$. So $d\omega = K\,dA$.
n - 1 1,2 3 4
F $U$ $W$ $X$
x1 $e_1, e_2$ have constant lengths and products. So $\nabla_Xe_1 = 0$ and $\nabla_Xe_2 = 0$ for every such frame. ;; In the plane the unit arrows of polar coordinates have constant length, but they turn ;; Only the parts along themselves are 0.
x3 Swap $U$ and $W$ and subtract. For all fields $U, W$ this gives $R(U, W)e_2 = \left(U\omega(W) - W\omega(U)\right)e_1$. ;; $R(U, W)$ contains also $-\nabla_{[U, W]}$ ;; The term $-\omega([U, W])$ is missing.
x4 The bracket on the right is $-d\omega(U, W)$ for every form $\omega$. So $\langle R(e_1, e_2)e_2, e_1\rangle = -d\omega(e_1, e_2)$. ;; For $\omega = x\,dy$ and $U = \partial_x$, $W = \partial_y$ the bracket and $d\omega(U, W)$ are both 1 ;; There is no minus.
d ?A frame is turned: $u_1 = \cos \phi\,e_1 + \sin \phi\,e_2$ with $\phi = @kx$. What is its form $\langle\nabla u_2, u_1\rangle$? ;; $\omega - @k\,dx$ ;; $\omega$ // $\omega + @k\,dx$ // $@k\,\omega$ ;; It is $\omega - d\phi$. So the form changes, but $d\omega$ does not
T The form depends on the frame, its derivative does not: this derivative is the curvature.`, K(2, 60));

export const localGB = P('e:e|u|v|f \\omega:\\omega|\\eta|\\mu|\\beta \\phi:\\phi|\\psi|\\theta c:c|\\gamma|\\sigma D:D|B|Q|G', t`
C Let $D$ be a disc in a chart of an oriented surface, with a smooth rim $c$ of unit speed and $D$ on the left. Then $\int_D K\,dA + \int_c \kappa_g\,ds = 2\pi$.
> On $D$ there is an oriented orthonormal frame $e_1, e_2$: make the arrows of the chart orthonormal. Let $\omega(X) = \langle\nabla_Xe_2, e_1\rangle$.
> Let $\phi$ be the angle from $e_1$ to $c'$. Differentiate $c' = \cos \phi\,e_1 + \sin \phi\,e_2$ along $c$: this gives $\kappa_g = \phi' - \omega(c')$.
> Once round the rim $\phi$ grows by $2\pi m$ with a whole number $m$.
> Deform the metric to the flat one of the chart. Then $m$ changes continuously, so it does not change. In the plane a simple closed curve turns once. So $m = 1$.
> By Stokes $\int_c \omega = \int_D d\omega = \int_D K\,dA$.
> So $\int_c \kappa_g\,ds = 2\pi - \int_D K\,dA$.
n - 1 2 3 1 2,4,5
F $X$ $s$ $K$
x2 Let $\phi$ be the angle from $e_1$ to $c'$. Then $\kappa_g = \phi'$ for every metric, since the frame is orthonormal. ;; The frame itself turns along $c$, at the rate given by $\omega$ ;; It is $\kappa_g = \phi' - \omega(c')$.
x3 Once round the rim $\phi$ always comes back to the same value, without a full turn. So $\int_c \phi'\,ds = 0$. ;; The arrow comes back, but its angle has grown: round a circle in the plane by $2\pi$ ;; It grows by a multiple of $2\pi$.
x4 Deform the metric to the flat one of the chart. For every curved metric $m$ takes values between whole numbers on the way. ;; At each moment the arrow $c'$ closes up, so $m$ is whole ;; A continuous whole number is constant.
x5 By Stokes $\int_c \omega = \int_D d\omega = 0$ for every such $D$, since $c$ is closed. ;; $d\omega = K\,dA$, and on a sphere this is not 0 ;; It is $\int_D K\,dA$.
u4 that a simple closed curve in the plane turns once
d ?On the unit sphere a cap $D$ has the area $\frac{2\pi}{@k}$. How large is $\int_c \kappa_g\,ds$ round its rim, with the cap on the left? ;; $2\pi - \frac{2\pi}{@k}$ ;; $2\pi$ // $2\pi + \frac{2\pi}{@k}$ // $\frac{2\pi}{@k}$ ;; $K = 1$, so the integral of $K$ is the area
T Curvature inside takes the place of turning on the rim.`, K(2, 60));

export const noBigon = P('p:p|a|x q:q|b|y D:D|B|Q|G M:M|N|S \\alpha:\\alpha|\\theta|\\mu \\beta:\\beta|\\psi|\\nu', t`
C On an oriented surface $M$ with $K \le 0$ two different geodesics that start at $p$ and meet again at $q$ do not bound a disc.
> Suppose they bound a disc $D$. Let $\alpha$ and $\beta$ be its inner angles at $p$ and $q$.
> The sides are geodesics, so $\kappa_g = 0$ on them. The turns at the corners are $\pi - \alpha$ and $\pi - \beta$.
> The local theorem says $\int_D K\,dA + (\pi - \alpha) + (\pi - \beta) = 2\pi$. So $\int_D K\,dA = \alpha + \beta$.
> $\alpha > 0$: two geodesics that leave $p$ in the same direction are the same.
> So $\int_D K\,dA > 0$. But $K \le 0$. This is a contradiction.
n - 1 2 1 3,4
F $K$
x2 The sides are geodesics, so $\kappa_g = 0$ on them. At every corner of a disc the turn is the inner angle itself, here $\alpha$ and $\beta$. ;; In a flat square the inner angle and the turn are equal, in a flat triangle with equal sides they are 60° and 120° ;; The turn is what is missing to $\pi$.
x3 The local theorem says $\int_D K\,dA + (\pi - \alpha) + (\pi - \beta) = 0$ for every disc with two corners. So $\int_D K\,dA = \alpha + \beta - 2\pi$. ;; Half of a hemisphere of the unit sphere has $\alpha = \beta = \frac\pi2$ and the area $\pi$ ;; On the right stands $2\pi$.
x4 $\alpha = 0$ is possible on some surfaces: two different geodesics can leave $p$ in the same direction. ;; A geodesic is fixed by its start and its first velocity ;; So $\alpha > 0$.
d $K \le 0$ ;; two half great circles on the sphere of radius $@k$ ;; two lines in the flat plane that meet at an angle of $@k°$ // two generators of a cone with the angle $@k°$ // two circles of radius $@k$ in the flat plane ;; They meet at opposite points and bound a lune. Lines meet once, and circles in the plane are not geodesics
T Where nothing pulls geodesics together, they can not close a figure with two corners.`, K(3, 80));

export const globalGB = P('M:M|N|S|X|Q|R|Y V:V|C|P|H|U E:E|B|L|G|J F:F|D|T|W|Z', t`
C Let $M$ be a closed oriented surface. Then $\int_M K\,dA = 2\pi\chi(M)$.
> Cut $M$ into small triangles, with $V$ corners, $E$ sides and $F$ triangles. This can always be done (not proved here).
> For each triangle the local theorem says: $\int K\,dA + \int \kappa_g\,ds + 3\pi - (\text{sum of its angles}) = 2\pi$.
> Add over all triangles. Each side belongs to two triangles and is passed in opposite directions. So the integrals of $\kappa_g$ cancel.
> The angles round each corner add up to $2\pi$. So all angles together are $2\pi V$, and $\int_M K\,dA + 3\pi F - 2\pi V = 2\pi F$.
> Each triangle has three sides, and each side belongs to two triangles. So $3F = 2E$.
> So $\int_M K\,dA = 2\pi V - 2\pi E + 2\pi F = 2\pi\chi(M)$.
n - 1 1,2 2,3 1 4,5
F $K$ $s$
x2 For each triangle the local theorem says: $\int K\,dA + \int \kappa_g\,ds + (\text{sum of its angles}) = 2\pi$, on every $M$. ;; A flat triangle has the angle sum $\pi$, and the other terms are 0 ;; The turns are what is missing to $\pi$ at each corner.
x3 Add over all triangles. Each side counts twice, so the integrals of $\kappa_g$ along curved sides add up to twice their values. ;; Seen from the other side a curve bends the other way ;; The two values have opposite signs.
x4 The angles round each corner add up to $2\pi$ only where $K = 0$. So on a curved $M$ their sum depends on the curvature at the corners. ;; They are angles between arrows in one tangent plane ;; It is $2\pi$ at every corner.
x5 Each triangle has three sides. So $E = 3F$ for every such $M$. ;; Each side is counted from two triangles ;; It is $2E = 3F$.
u4 that $M$ is smooth at the corners
d $M$ is closed ;; a cap of the unit sphere with the area $\frac{\pi}{@k}$ ;; a sphere of radius $@k$ // an ellipsoid with the axes $1, 1, @k$ // a flat torus of area $@k$ ;; Its rim is missing in the formula: $\chi = 1$, but the integral is $\frac{\pi}{@k}$. The others are closed
T All that is bent cancels or is counted, and only corners, sides and triangles are left.`, K(2, 95));

export const rimGB = P('M:M|N|S|X|Q|R|Y V:V|C|P|H|U E:E|B|L|G|J F:F|D|T|W|Z n:n|m|l', t`
C Let $M$ be a compact oriented surface with smooth rim, kept on the left. Then $\int_M K\,dA + \int_{\partial M} \kappa_g\,ds = 2\pi\chi(M)$.
> Cut $M$ into $F$ triangles with $E$ sides and $V$ corners, of which $n$ lie on the rim. Then also $n$ sides lie on the rim.
> Add the local theorem over all triangles. Inner sides cancel, and rim sides stay: $\int_M K\,dA + \int_{\partial M} \kappa_g\,ds = (\text{sum of all angles}) - \pi F$.
> The angles at an inner corner add up to $2\pi$, at a corner on the rim to $\pi$. So their sum is $2\pi V - \pi n$.
> Inner sides belong to two triangles, rim sides to one. So $3F = 2E - n$.
> So $\pi F = 3\pi F - 2\pi F = 2\pi E - \pi n - 2\pi F$.
> Put this in. The terms with $n$ cancel, and $2\pi(V - E + F)$ is left.
n - 1 1 1 4 2,3,5
F $K$ $s$
x2 Add the local theorem over all triangles. All sides cancel, on every such $M$. So $\int_M K\,dA = (\text{sum of all angles}) - \pi F$. ;; A side on the rim belongs to one triangle only ;; The integral over the rim stays.
x3 The angles at every corner add up to $2\pi$, also on the rim. So their sum is $2\pi V$ on every such $M$. ;; At a corner on a smooth rim only a half turn lies in $M$ ;; There it is $\pi$.
x4 Each side belongs to two triangles, also on the rim. So $3F = 2E$ for every such $M$. ;; One triangle alone has $F = 1$ and $E = 3$ ;; Rim sides belong to one triangle.
d the rim is smooth ;; a flat square with the side $@k$ ;; a flat disc of radius $@k$ // a half sphere of radius $@k$ // a cylinder of height $@k$ and radius 1 ;; The square has $K = 0$ and straight sides, but $\chi = 1$: the turns at its four corners are missing. The others have smooth rims
T The rim pays for the angles and sides that are missing there.`, K(2, 99));

export const descartes = P('M:M|N|S|X|Q|Y|Z V:V|A|P|C|H E:E|B|L|G|K F:F|D|T|W|R', t`
C Let the closed surface $M$ be glued from flat polygons along their sides. The defect of a corner is $2\pi$ less the angles that meet there. All defects together are $2\pi\chi(M)$.
> Cut the polygons into triangles by diagonals. No corner is added, and the angles at each corner have the same sum as before. So the defects stay.
> Each diagonal adds one side and one face. So $\chi(M) = V - E + F$ stays too.
> Now all $F$ faces are flat triangles. So all angles together are $\pi F$, and all defects are $2\pi V - \pi F$.
> Each triangle has three sides, and each side belongs to two. So $3F = 2E$.
> So $\pi F = 3\pi F - 2\pi F = 2\pi E - 2\pi F$.
> So all defects are $2\pi V - 2\pi E + 2\pi F$.
n - 1 1,2 2 2,4 3,5
x2 Each diagonal adds one side and no face. So $\chi(M)$ becomes smaller with every cut. ;; It cuts one polygon into two ;; One face is added too, and $\chi$ stays.
x3 Now all $F$ faces are flat triangles. So all angles together are $2\pi F$, and all defects are $2\pi V - 2\pi F$. ;; A flat triangle has the angle sum $\pi$ ;; They are $\pi F$.
x4 Each triangle has three sides. So $E = 3F$ for every closed $M$. ;; A tetrahedron has 4 faces and 6 sides ;; Each side belongs to two triangles.
x6 So all defects are $2\pi V$, since the angles in flat triangles do not count. ;; A cube has 8 defects of $\frac\pi2$, together $4\pi$ and not $16\pi$ ;; The angles have to be subtracted.
d the polygons are flat ;; the unit sphere cut into $2 \cdot @k$ equal triangles by great circles ;; a cube of side $@k$ // a pyramid of height $@k$ // a box with the sides $1, 2, @k$ ;; There all angles round each corner add up to $2\pi$, so all defects are 0, but $\chi = 2$. The curvature lies in the faces
T All the curvature of a polyhedron sits in its corners.`, K(3, 95));

export const indexSum = P('M:M|N|S X:X|Y|Z|W e:e|u|v \\omega:\\omega|\\mu|\\beta \\eta:\\eta|\\nu|\\alpha \\phi:\\phi|\\psi|\\theta p:p|q|a D:D|B|Q', t`
C Let $X$ be a field on a closed oriented surface $M$ with only finitely many zeros $p_i$. The sum of their indices is $\chi(M)$.
> Cut out small discs $D_i$ about the $p_i$. On the rest $M'$ let $e_1 = \frac{X}{|X|}$, and $e_2$ a quarter turn further. Let $\omega = \langle\nabla e_2, e_1\rangle$.
> By Stokes $\int_{M'} K\,dA = \int_{M'} d\omega = -\sum_i \int_{\partial D_i} \omega$, with each $\partial D_i$ counterclockwise.
> On $D_i$ take a frame without zeros, with the form $\eta$. Let $\phi$ be the angle from its first arrow to $X$. Then $\omega = \eta - d\phi$.
> Round $\partial D_i$ the angle $\phi$ grows by $2\pi$ times the index of $p_i$. So $\int_{\partial D_i} \omega = \int_{D_i} K\,dA - 2\pi\operatorname{ind}(p_i)$.
> Put this in: $\int_M K\,dA = 2\pi\sum_i \operatorname{ind}(p_i)$.
> By Gauss and Bonnet the left side is $2\pi\chi(M)$.
n - 1 1 3 2,4 5
F $K$ $i$ $A$
x1 Let $e_1 = \frac{X}{|X|}$ on all of $M$, and $e_2$ a quarter turn further. This is a smooth frame on every such $M$, also at the points $p_i$. ;; Near $(x, y)$ in the plane the direction of $X = x\,\partial_x + y\,\partial_y$ jumps at 0 ;; The zeros have to be cut out.
x2 By Stokes $\int_{M'} d\omega = 0$ for every such $M'$, since $M$ is closed. ;; $M'$ has a rim, the circles $\partial D_i$ ;; They stay in the formula.
x3 On $D_i$ take a frame without zeros, with the form $\eta$. Let $\phi$ be the angle from its first arrow to $X$. Then $\omega = \eta$ for every angle $\phi$. ;; In the flat plane the frame $\partial_x, \partial_y$ has the form 0, and a turning frame has not ;; The two differ by $d\phi$.
x4 Round $\partial D_i$ the angle $\phi$ comes back to the same value for every field $X$. So $\int_{\partial D_i} \omega = \int_{D_i} K\,dA$. ;; For $X = x\,\partial_x + y\,\partial_y$ it grows by $2\pi$ ;; The index counts these turns.
d ?On a closed oriented surface of genus $@k$ a field has only finitely many zeros. What is the sum of their indices? ;; $@a$ ;; $@b$ // $@c$ // 0 ;; It is $\chi = 2 - 2 \cdot @k$, whatever the field
T The field gives a frame everywhere except at its zeros. What the zeros swallow is the total curvature.`, { k: (r) => int(r, 3, 60), a: (_, v) => 2 - 2 * v.k, b: (_, v) => 2 - v.k, c: (_, v) => 2 * v.k });

export const hairyBall = P('X:X|Y|Z|W|V|U e:e|u|v|f|b|a \\omega:\\omega|\\mu|\\beta|\\eta|\\nu|\\theta', t`
C Every smooth tangent field $X$ on the unit sphere $S^2$ is 0 somewhere.
> Suppose that $X$ is nowhere 0. Then $e_1 = \frac{X}{|X|}$ is smooth on all of $S^2$. Let $e_2$ be $e_1$ turned by a quarter to the left.
> So $\omega = \langle\nabla e_2, e_1\rangle$ is a smooth 1-form on all of $S^2$.
> $S^2$ has no rim. So by Stokes $\int_{S^2} d\omega = 0$.
> In every oriented orthonormal frame $d\omega = K\,dA$. Here $K = 1$, so $\int_{S^2} d\omega = 4\pi$.
> So $0 = 4\pi$. This is a contradiction.
n - 1 2 2 3,4
F $K$
x2 In every orthonormal frame on a surface $\omega = \langle\nabla e_2, e_1\rangle$ is 0, since $e_1$ and $e_2$ stay at right angles. ;; $\langle e_2, e_1\rangle = 0$ gives only $\langle\nabla e_2, e_1\rangle = -\langle e_2, \nabla e_1\rangle$ ;; It measures how the frame turns.
x3 $S^2$ has no rim. But Stokes' theorem holds only for flat surfaces, so it says nothing about $\int_{S^2} d\omega$. ;; It holds for smooth forms on every compact oriented manifold ;; The integral is 0.
x4 In every oriented orthonormal frame $d\omega = K\,dA$. The sphere is round, so $K = 0$ and $\int_{S^2} d\omega = 0$. ;; The unit sphere has $K = 1$ ;; The integral is its area.
u3 that the sphere has no rim
d ?Which closed surface has a tangent field without zeros? ;; a torus of area $@k$ ;; a sphere of radius $@k$ // a surface of genus 2 and area $@k$ // an ellipsoid with the axes $1, 2, @k$ ;; The indices add up to $\chi$, so only $\chi = 0$ leaves room for a field without zeros
d $X$ is tangent to the sphere ;; the constant field $(0, 0, @k)$ of $\mathbb R^3$ ;; the field $@k(-y, x, 0)$ of a turn // the gradient of $z^{@k}$ on the sphere // the field 0 ;; It stands across the sphere at the poles and is nowhere 0. The others are tangent and have zeros
T A combed sphere would have a frame everywhere, and then no total curvature.`, K(2, 60));

export const morseCount = P('f:f|h|u|g M:M|N|S X:X|Y|Z|V W:W|A|B p:p|q|a s:s|r|\\lambda', t`
C Let $f$ be a Morse function on a closed oriented surface $M$. Then the number of maxima, less the number of saddles, plus the number of minima is $\chi(M)$.
> Choose a metric and let $X = \nabla f$. It is 0 exactly at the critical points of $f$, and these are finitely many.
> Near a critical point $p$ there are coordinates with $f = f(p) \pm x^2 \pm y^2$ (Morse).
> In these coordinates let $W = (\pm2x, \pm2y)$, the gradient for the flat metric. Off $p$ both $df(X) > 0$ and $df(W) > 0$.
> So $(1 - s)X + sW$ with $0 \le s \le 1$ is nowhere 0 off $p$, and $X$ has the same index at $p$ as $W$.
> The fields $(2x, 2y)$ and $(-2x, -2y)$ have the index 1 at 0, the fields $\pm(2x, -2y)$ the index $-1$.
> The sum of the indices is $\chi(M)$.
n - - 1,2 3 - 1,4,5
F $x$ $y$
x3 In these coordinates let $W = (\pm2x, \pm2y)$, the gradient for the flat metric. Then $X = W$ near $p$ for every metric on $M$. ;; For the metric $dx^2 + 4\,dy^2$ the gradient of $x^2 + y^2$ is $\left(2x, \frac y2\right)$ ;; They differ, but both go uphill.
x4 So $(1 - s)X + sW$ is 0 for some $s$ at each point off $p$, since both fields go uphill. ;; $df$ of the sum is positive ;; It is nowhere 0.
x5 The field $(2x, 2y)$ has the index 1 at 0, $(-2x, -2y)$ the index $-1$, and the fields $\pm(2x, -2y)$ the index 0. ;; Turning all arrows round does not change how often they turn ;; Maxima and minima have the index 1, saddles $-1$.
d $f$ is a Morse function ;; a function on the torus with one maximum, one minimum and a single flat saddle where three ways go up, drawn at the height $@k$ ;; the height on a sphere of radius $@k$ // the height on a standing torus of height $@k$ // the height on the ellipsoid $x^2 + 2y^2 + @kz^2 = 1$ ;; The count would be $1 - 1 + 1 = 1$, but $\chi = 0$: a saddle with three ways up has the index $-2$
T Counting tops, passes and hollows gives the shape of the whole surface.`, K(3, 60));

export const connExists = P('E:E|A|B|F|L M:M|N|X|Y s:s|v|w|r|t f:f|h|u|g \\rho:\\rho|\\chi|\\phi i:i|j|k U:U|V|W p:p|q|a D:T|S|G', t`
C Every vector bundle $E$ over a manifold $M$ has a connection $\nabla$. Two connections $\nabla$, $\nabla'$ of $E$ differ by a 1-form with values in $\operatorname{End}(E)$.
> $M$ is covered by open sets $U_i$ over which $E$ has a frame. Over $U_i$ a connection $\nabla^i$ is given by differentiating the coefficients.
> Take a partition of unity $\rho_i$ for the $U_i$ and let $\nabla = \sum_i \rho_i\nabla^i$.
> $\nabla(fs) = \sum_i \rho_i(df \otimes s + f\,\nabla^is) = df \otimes s + f\,\nabla s$, since $\sum_i \rho_i = 1$. So $\nabla$ is a connection.
> Let $D = \nabla' - \nabla$. The terms $df \otimes s$ cancel: $D(fs) = f\,D(s)$.
> So $D(s)$ at $p$ depends only on $s(p)$, and $D$ is a 1-form with values in $\operatorname{End}(E)$.
n - 1 2 - 4
F $f$ $s$
x2 Take a partition of unity $\rho_i$. For every $E$ the sum $\nabla = \sum_i \nabla^i$ without the factors $\rho_i$ is a connection. ;; With $m$ terms the rule would give $m\,df \otimes s$ ;; The factors must add up to 1.
x4 Let $D = \nabla' - \nabla$. For every two connections $D(fs) = df \otimes s + f\,D(s)$. So $D$ is a connection too. ;; Both connections bring the same term $df \otimes s$ ;; It cancels.
x5 So $D(s)$ at $p$ depends also on the derivatives of $s$ at $p$, for all $\nabla$ and $\nabla'$. ;; If $s(p) = 0$, write $s = \sum f_je_j$ with $f_j(p) = 0$: then $D(s)$ is 0 at $p$ ;; Only $s(p)$ matters.
u2 that there are partitions of unity
d ?$\nabla$ and $\nabla'$ are connections. Which expression is a connection too? ;; $@k\nabla - @l\nabla'$ ;; $@k\nabla + @l\nabla'$ // $@k(\nabla - \nabla')$ // $\frac{1}{@k}\nabla$ ;; The factors must add up to 1, so that $df \otimes s$ comes with the factor 1
T Connections can be mixed with weights that add up to 1. They form an affine space.`, { k: (r) => int(r, 2, 40), l: (_, v) => v.k - 1 });

export const frameChange = P('\\omega:\\omega|\\theta|\\alpha|\\beta|\\eta \\Omega:\\Omega|\\Theta|\\Phi|\\Psi g:g|h|a|b|u e:e|f|s|v', t`
C Let $e$ be a frame, $\nabla e = e\,\omega$ and $\Omega = d\omega + \omega \wedge \omega$. The frame $e' = e\,g$ has $\omega' = g^{-1}dg + g^{-1}\omega g$ and $\Omega' = g^{-1}\Omega g$.
> $\nabla(e\,g) = e\,\omega g + e\,dg = e'(g^{-1}\omega g + g^{-1}dg)$. This is the rule for $\omega'$.
> From $g^{-1}g = 1$ we get $d(g^{-1}) = -g^{-1}\,dg\,g^{-1}$.
> $d\omega' = g^{-1}(d\omega)g - g^{-1}dg \wedge g^{-1}\omega g - g^{-1}\omega \wedge dg - g^{-1}dg \wedge g^{-1}dg$.
> $\omega' \wedge \omega' = g^{-1}(\omega \wedge \omega)g + g^{-1}\omega \wedge dg + g^{-1}dg \wedge g^{-1}\omega g + g^{-1}dg \wedge g^{-1}dg$.
> Add: all terms with $dg$ cancel, and $\Omega' = g^{-1}(d\omega + \omega \wedge \omega)g$.
n - - 1,2 1 3,4
F $e$
x1 $\nabla(e\,g) = e\,\omega g = e'\,g^{-1}\omega g$ for every $g$. This is the rule for $\omega'$. ;; The coefficients $g$ are functions and are differentiated too ;; The term $e\,dg$ is missing.
x2 From $g^{-1}g = 1$ we get $d(g^{-1}) = g^{-1}\,dg\,g^{-1}$ for every $g$. ;; For a number $g = x$ we have $d(\frac1x) = -\frac{dx}{x^2}$ ;; The sign is minus.
x5 Add: a term $g^{-1}dg \wedge g^{-1}dg$ is always left. So $\Omega'$ depends on the derivatives of $g$. ;; It stands in line 3 with minus and in line 4 with plus ;; All terms with $dg$ cancel.
d ?For matrices of size 1 and $g = \exp(@kx)$: what are $\omega'$ and $\Omega'$? ;; $\omega + @k\,dx$ and $\Omega$ ;; $\omega$ and $\Omega$ // $\omega + @k\,dx$ and $\Omega + @k\,dx$ // $\exp(@kx)\,\omega$ and $\exp(@kx)\,\Omega$ ;; Numbers commute, and $g^{-1}dg = @k\,dx$
T The form $\omega$ has a part that comes only from the frame. In $\Omega$ this part is gone.`, K(2, 90));

export const eulerSame = P('E:E|A|B M:M|N|S \\omega:\\omega|\\mu|\\beta \\phi:\\phi|\\psi|\\theta \\alpha:\\alpha|\\eta|\\nu e:e|u|v', t`
C Let $E$ be an oriented plane bundle with a metric over a closed oriented surface $M$. The number $\frac{1}{2\pi}\int_M d\omega_{12}$ is the same for all connections that keep the metric.
> Let $\nabla$ and $\nabla'$ be two of them. In an oriented orthonormal frame $e_1, e_2$ they have the forms $\omega_{12} = \langle\nabla e_2, e_1\rangle$ and $\omega_{12}'$.
> In a frame turned by the angle $\phi$ the forms are $\omega_{12} - d\phi$ and $\omega_{12}' - d\phi$.
> So $d\omega_{12}$ is the same in every frame, and so is $d\omega_{12}'$. Both are 2-forms on all of $M$.
> Also $\alpha = \omega_{12}' - \omega_{12}$ is the same in every frame. So it is a 1-form on all of $M$.
> $d\omega_{12}' - d\omega_{12} = d\alpha$, and by Stokes $\int_M d\alpha = 0$.
n - 1 2 2 3,4
x2 In a frame turned by the angle $\phi$ the forms are again $\omega_{12}$ and $\omega_{12}'$, whatever $\phi$ is. ;; $\langle\nabla e_2, e_1\rangle$ measures how the frame turns against parallel arrows ;; Both change by $-d\phi$.
x3 So $d\omega_{12}$ is the same in every frame. So $\omega_{12}$ is a 1-form on all of $M$ for every $E$, and $\int_M d\omega_{12} = 0$. ;; For the tangent bundle of the sphere the integral is $4\pi$ ;; Only $d\omega_{12}$ is defined on all of $M$, each $\omega_{12}$ only where its frame is.
x4 Also $\alpha = \omega_{12}' - \omega_{12}$ changes by $-2\,d\phi$ in a turned frame, for all $\nabla$ and $\nabla'$. So it is defined only where a frame is. ;; Both forms change by the same $-d\phi$ ;; It cancels in the difference.
d ?A frame is turned by the angle $\phi = @kx$. Which of these forms changes? ;; $\omega_{12}$ ;; $d\omega_{12}$ // $\omega_{12}' - \omega_{12}$ // $d\omega_{12}' - d\omega_{12}$ ;; $\omega_{12}$ becomes $\omega_{12} - @k\,dx$. In the others this term drops out
T A closed form that is only locally the derivative of something: its integral belongs to the bundle.`, K(2, 90));

export const circleClass = P('E:E|A|B n:n|m|l|k g:g|a|b h:h|u|f', t`
C Two oriented plane bundles over $S^2$ are isomorphic if their gluing maps along the equator turn the same number $n$ of times.
> Let $E$ be one of them, with a metric. Over each closed half of the sphere it has an oriented orthonormal frame, since a disc can be contracted.
> On the equator the two frames differ by a turn by an angle $g$. Once round, $g$ grows by $2\pi n$.
> Let $E'$ be the other bundle, with the angle $g'$ and the same $n$. Then $h = g' - g$ comes back to its value. So it is a real function on the equator.
> $h$ continues to a smooth function on the northern half: shrink it to 0 on the way to the pole.
> Turn the northern frame of $E$ by the angle $h$. Now both bundles are glued by the same map, so they are isomorphic.
n - 1 2 3 2,4
x1 Let $E$ be one of them, with a metric. Then $E$ always has an orthonormal frame over the whole sphere. ;; The tangent bundle of the sphere has none ;; Only over discs is there always one.
x3 Let $E'$ be the other bundle, with the angle $g'$ and the same $n$. Then $h = g' - g$ grows by $2\pi n$ once round, for every $n$. ;; Both angles grow by $2\pi n$ ;; The difference comes back to its value.
x4 $h$ can not be continued to the northern half: a function on a circle that is not constant never continues to the disc. ;; $\cos \theta$ on the circle continues as $x$ ;; Only a map to the circle that winds can not be continued.
x5 Turn the northern frame of $E$ by the angle $h$. This always changes the number $n$ of its gluing map, unless $h$ is constant. ;; $h$ comes back to its value once round the equator, so it adds no turn ;; The number stays, and the gluing maps agree.
u4 that $h$ is a real function that closes up on the equator
d ?A plane bundle over $S^2$ is glued by a map that turns $@k$ times. How many zeros does a section have at least, counted with signs? ;; $@k$ or $-@k$, by the orientation ;; none is needed // always 2 // $2 \cdot @k$ ;; The number of turns is the Euler number up to sign. For the tangent bundle it is 2
T All that is left of a bundle over the sphere is one whole number.`, K(3, 90));

export const geodesicsMeet = P('S:M|N|S|X|Y \\gamma:\\gamma|c|\\alpha|a \\sigma:\\sigma|b|\\beta|\\delta R:R|D|Q|G|H', t`
C Let $S$ be a sphere with any metric of curvature $K > 0$. Two simple closed geodesics $\gamma$ and $\sigma$ on $S$ always meet.
> Suppose they do not meet. $\gamma$ cuts the sphere into two discs, and $\sigma$ lies in one of them.
> So between $\gamma$ and $\sigma$ lies a ring $R$ with $\partial R = \gamma \cup \sigma$, and $\chi(R) = 0$.
> The rim of $R$ consists of geodesics without corners. So $\int_{\partial R} \kappa_g\,ds = 0$.
> By Gauss and Bonnet $\int_R K\,dA = 2\pi\chi(R) - 0 = 0$.
> But $K > 0$, so $\int_R K\,dA > 0$. This is a contradiction.
n - 1 2 2,3 4
F $s$
x2 So between $\gamma$ and $\sigma$ lies a ring $R$ with $\partial R = \gamma \cup \sigma$. Every ring on a sphere has $\chi(R) = 2$, as the sphere. ;; A ring is a square with two sides glued: $V - E + F = 0$ ;; It is a sphere without two discs, $2 - 2 = 0$.
x3 The rim of $R$ consists of closed curves. So $\int_{\partial R} \kappa_g\,ds = 4\pi$ for all simple closed $\gamma$, $\sigma$ that do not meet, geodesic or not. ;; Two circles about 0 in the plane give $2\pi - 2\pi = 0$ ;; For geodesics it is 0.
x4 By Gauss and Bonnet $\int_R K\,dA = 2\pi$ for every ring $R$ between two closed geodesics. ;; The flat cylinder between two of its circles has $K = 0$ ;; $\chi$ of a ring is 0.
d $K > 0$ ;; a sphere like a sausage, with a flat cylinder of length $@k$ in the middle ;; the round sphere of radius $@k$ // the ellipsoid $x^2 + y^2 + @kz^2 = 1$ // the ellipsoid $x^2 + @ky^2 + 3z^2 = 1$ ;; The circles round the cylinder are closed geodesics that do not meet. The others have $K > 0$
T A ring between two geodesics has no curvature to spend.`, K(4, 90));

export const jacobiHalf = P('c:c|\\gamma|\\sigma|\\beta a:a|\\phi|\\theta|\\psi s:s|u|r v:v|w|e', t`
C Let $c$ be a closed curve in space with curvature $\kappa > 0$, and let its normal $N$ run on the unit sphere without double points. Then $N$ cuts the sphere into two parts of equal area.
> With the arrows $T, N, B$ of $c$ and its torsion $\tau$ we have $N' = -\kappa T + \tau B$. Since $\kappa > 0$, this is never 0.
> Let $a$ be the angle with $\tan a = \frac\tau\kappa$ and $|a| < \frac\pi2$. The unit velocity of $N$ is $v = -\cos a\,T + \sin a\,B$.
> $v' = a'(\sin a\,T + \cos a\,B) + (\dots)N$, and $\sin a\,T + \cos a\,B = N \times v$ points to the left of $N$ on the sphere.
> So $\int \kappa_g$ along $N$ is $\int a'\,ds$. Once round, $a$ comes back to its value, since $|a| < \frac\pi2$. So the integral is 0.
> By the local theorem the part on the left has the area $2\pi - 0$. This is half of $4\pi$.
n - 1 2 2,3 4
F $s$
x1 With the arrows $T, N, B$ of $c$ and its torsion $\tau$ we have $N' = -\kappa T$ for every closed curve in space. ;; This holds for plane curves. On a closed curve with $\tau \ne 0$ the normal also turns towards $B$ ;; The term $\tau B$ is missing.
x3 $v' = (\dots)N$ always. So $N$ runs along a great circle for every such $c$. ;; Where $a$ changes, $v$ also turns to the side ;; The term with $a'$ is missing.
x4 So $\int \kappa_g$ along $N$ is $\int a'\,ds$. Once round, $a$ grows by $2\pi$ for every closed curve. So the integral is $2\pi$. ;; $|a|$ stays less than $\frac\pi2$ ;; $a$ comes back to its value.
x5 By the local theorem the part on the left has the area $4\pi - 0$ for every such $c$. ;; Then nothing would be left for the other part ;; On the right side of the theorem stands $2\pi$.
d ?On a sphere of radius $@k$ a simple closed curve has $\int \kappa_g\,ds = 0$. How large is the area on its left? ;; $2\pi \cdot @k^2$ ;; $4\pi \cdot @k^2$ // $\pi \cdot @k^2$ // $2\pi$ ;; $K = \frac{1}{@k^2}$, so $\frac{1}{@k^2} \cdot \text{area} = 2\pi$
T Only the total turning counts: 0 means half of the sphere.`, K(2, 90));
