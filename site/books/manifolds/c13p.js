// Chapter 13: the proofs about curvature. R(X, Y)Z = D_X D_Y Z - D_Y D_X Z - D_[X,Y] Z all through, and K(X, Y) = <R(X, Y)Y, X>.
import { P, int, t } from './lib.js';
const K = (lo, hi) => ({ k: (r) => int(r, lo, hi) }), F3 = 'X:X|U|V|A Y:Y|W|B|H Z:Z|C|T|L', RR = t`R(X, Y) = \nabla_X\nabla_Y - \nabla_Y\nabla_X - \nabla_{[X, Y]}`, comps = (n) => (n * n * (n * n - 1)) / 12;

export const curvTensor = P(`${F3} f:f|h|u|\\phi`, t`
C $R(X, Y)Z = \nabla_X\nabla_YZ - \nabla_Y\nabla_XZ - \nabla_{[X, Y]}Z$ is a tensor field: its value at a point depends only on the three arrows at this point.
> Put $fX$ in place of $X$. The first term becomes $f\,\nabla_X\nabla_YZ$.
> The second one becomes $\nabla_Y(f\,\nabla_XZ) = (Yf)\,\nabla_XZ + f\,\nabla_Y\nabla_XZ$.
> $[fX, Y] = f[X, Y] - (Yf)X$. So the third one becomes $f\,\nabla_{[X, Y]}Z - (Yf)\,\nabla_XZ$.
> The terms with $Yf$ cancel: $R(fX, Y)Z = fR(X, Y)Z$. The same holds for $Y$, since $R(Y, X) = -R(X, Y)$.
> With $fZ$ in place of $Z$ the first derivatives of $f$ cancel, and $\left(X(Yf) - Y(Xf) - [X, Y]f\right)Z = 0$ is left. So $R(X, Y)(fZ) = fR(X, Y)Z$.
> An expression that lets functions pass in every place is a tensor field.
n - 1 1 1,2,3 - 4,5
F $X$ $f$
x2 The second one becomes $\nabla_Y(f\,\nabla_XZ) = f\,\nabla_Y\nabla_XZ$, for every function $f$. ;; $\nabla_Y$ differentiates what stands behind it, also $f$ ;; The product rule adds $(Yf)\,\nabla_XZ$.
x3 $[fX, Y] = f[X, Y]$ for every function $f$. So the third one becomes $f\,\nabla_{[X, Y]}Z$. ;; $fX(Yh) - Y(fXh)$ contains the derivative $Yf$ ;; The bracket is $f[X, Y] - (Yf)X$.
x4 A term with $Yf$ is left over. So the value of $R(X, Y)Z$ at a point depends also on the derivatives of $X$. ;; The second and the third term bring $(Yf)\,\nabla_XZ$ with opposite signs ;; They cancel.
x5 With $fZ$ in place of $Z$ a term with second derivatives of $f$ is left over. So $R(X, Y)(fZ)$ is not always $fR(X, Y)Z$. ;; $X(Yf) - Y(Xf)$ is $[X, Y]f$, by the definition of the bracket ;; They cancel too.
d ?Which expression is a tensor field in $X$, $Y$ and $Z$? ;; $R(X, Y)Z + @k\langle X, Y\rangle Z$ ;; $R(X, Y)Z + @k\,\nabla_X\nabla_YZ$ // $R(X, Y)Z - @k\,\nabla_{[X, Y]}Z$ // $R(X, Y)Z + @k[X, Y]$ ;; Only products of the arrows let every function pass. The others contain derivatives of $X$, $Y$ or $Z$
T Three terms that are not tensors, and what is wrong with them cancels.`, K(2, 30));
export const commutator = P(F3, t`
C Let $\nabla^2_{X, Y}Z = \nabla_X\nabla_YZ - \nabla_{\nabla_XY}Z$ for the Levi-Civita connection, and $${RR}$. Then $\nabla^2_{X, Y}Z - \nabla^2_{Y, X}Z = R(X, Y)Z$.
> With $fY$ in place of $Y$ both terms of $\nabla^2_{X, Y}Z$ get the same extra term $(Xf)\,\nabla_YZ$, and it cancels. So $\nabla^2_{X, Y}Z$ at a point depends on the arrows $X, Y$ there only.
> Subtract: the difference is $\nabla_X\nabla_YZ - \nabla_Y\nabla_XZ - \nabla_VZ$ with $V = \nabla_XY - \nabla_YX$.
> There is no torsion, so $V = [X, Y]$.
> So the difference is $R(X, Y)Z$.
> Both sides use only the arrows $X, Y$ at the point. So the rule holds for any two arrows there, however they are continued.
n - - 2 2,3 1,4
F $f$ $X$
x1 With $fY$ in place of $Y$ a term $(Xf)\,\nabla_YZ$ is left over. So $\nabla^2_{X, Y}Z$ depends also on the derivatives of $Y$. ;; $\nabla_X(fY) = (Xf)Y + f\nabla_XY$, so the second term brings it too ;; It is there for this: it cancels.
x3 There is no torsion, so $V = 0$ for all fields $X$, $Y$. ;; For $X = \partial_x$ and $Y = x\,\partial_y$ in the plane $V = \partial_y$ ;; It is the bracket.
x4 So the difference is 0 for every metric, since derivatives can be swapped. ;; On a sphere an arrow carried round a small square comes home turned ;; For functions they can be swapped, for fields of arrows the difference is $R(X, Y)Z$.
x5 The two sides depend on how $X$ and $Y$ are continued. So the rule holds only for fields that commute. ;; Line 1 shows it for the left side, and $R$ is a tensor ;; It holds for all arrows.
u3 that the connection has no torsion
d ?On which surface do the second derivatives of every field commute? ;; a cone with its tip taken out, made from a sector of $@k$° ;; a sphere of radius $@k$ // the paraboloid $z = @k(x^2 + y^2)$ // the hyperbolic plane with $K = -\frac{1}{@k}$ ;; Only the cone has $R = 0$
T Curvature is what is left when you try to swap two derivatives.`, K(20, 340));
export const symmetries = P(`${F3} W:W|E|F|S p:p|q|m`, t`
C Write $(XYZW) = \langle R(X, Y)Z, W\rangle$ for a Levi-Civita connection. Then $(XYZW) = -(YXZW) = -(XYWZ) = (ZWXY)$ and $(XYZW) + (YZXW) + (ZXYW) = 0$.
> $R$ is a tensor, so we may take fields that commute. Then $(XYZW) = \langle\nabla_X\nabla_YZ - \nabla_Y\nabla_XZ, W\rangle$. Swapping $X$ and $Y$ changes the sign.
> There is no torsion, so $\nabla_XY = \nabla_YX$, and the same for the other pairs. Move $X, Y, Z$ round and add: the six terms cancel in pairs.
> $|Z|^2$ is a function, so $0 = X(Y|Z|^2) - Y(X|Z|^2) = 2(XYZZ)$.
> With $Z + W$ in place of $Z$ this gives $(XYZW) = -(XYWZ)$.
> Add the rule of three for $(XYZW)$, $(YZWX)$, $(ZWXY)$ and $(WXYZ)$. By the signs $2(ZXYW) + 2(WYZX) = 0$ is left. So $(ZXYW) = (YWZX)$.
n - 1 1 3 1,2,4
F $X$
x1 $R$ is a tensor, so we may take fields that commute. Then $(XYZW) = \langle\nabla_X\nabla_YZ + \nabla_Y\nabla_XZ, W\rangle$, on every $M$. ;; $R(X, Y)$ is the difference of the two orders ;; The sign is minus.
x2 There is no torsion, but in general $\nabla_XY \ne \nabla_YX$ for these fields. So the rule of three fails on some $M$. ;; The difference is $[X, Y]$, and these fields commute ;; The six terms cancel in pairs.
x3 $|Z|^2$ is constant for every field $Z$, since the metric is parallel. So $(XYZZ) = 0$. ;; $x\,\partial_x$ in the plane has a length that changes ;; It is a function, and for functions the order of $X$ and $Y$ does not matter.
x4 With $Z + W$ in place of $Z$ this gives $(XYZW) = (XYWZ)$, on every $M$. ;; $(XYZZ)$ and $(XYWW)$ are 0, so $(XYZW) + (XYWZ)$ must be 0 ;; The sign is minus.
x5 Add the rule of three for $(XYZW)$, $(YZWX)$, $(ZWXY)$ and $(WXYZ)$. This gives $(ZXYW) = -(YWZX)$, on every $M$. ;; On a sphere $(XYYX) = 1$ for orthonormal $X, Y$, and the pairs $XY$ and $YX$ swapped give the same number ;; The two pairs can be swapped without a sign.
u2 that the connection has no torsion
d ?On a surface $X, Y$ are orthonormal at $p$ and $(XYYX) = @k$ there. What is $(XYXY)$? ;; $-@k$ ;; $@k$ // $0$ // $2 \cdot @k$ ;; Swapping the last two places changes the sign. The curvature is $K = (XYYX)$, not $(XYXY)$
T Mixed derivatives of a function commute. All the symmetries come from this.`, K(2, 60));
export const countR = P('n:n|m m:q|s|k|r P:P|A|I|S Q:Q|B|L|T i:i|a j:j|b', t`
C In dimension $n \ge 2$ the symmetries leave $\frac{n^2(n^2 - 1)}{12}$ independent components of $R$ at a point.
> Let $m = \frac{n(n - 1)}{2}$ be the number of pairs $i < j$. By the signs $R$ is known if all $R_{PQ}$ are known, with pairs $P$ and $Q$.
> $R_{PQ} = R_{QP}$. So $\frac{m(m + 1)}{2}$ numbers are left.
> The rule of three says something new only for four different indices. If two are equal, it follows from the signs and the swap of pairs.
> For four different indices all orders give the same rule, up to sign. So there are $\binom n4$ rules, each about components of its own.
> $\frac{m(m + 1)}{2} - \binom n4 = \frac{n^2(n^2 - 1)}{12}$.
n - 1 - 3 2,4
F $n$
x1 Let $m = n^2$ be the number of pairs $i, j$. The values for $i < j$ and for $i > j$ are independent, for every $n$. ;; $R_{jikl} = -R_{ijkl}$ ;; Only the pairs $i < j$ count.
x2 $R_{PQ} = -R_{QP}$ for every metric. So $\frac{m(m - 1)}{2}$ numbers are left. ;; Then $R_{PP}$ would be 0, and every surface flat ;; The pairs can be swapped without a sign.
x3 The rule of three says something new for every choice of four indices, also if two of them are equal. ;; For $i = j$ it reads $0 + R_{ikil} + R_{kiil} = 0$, and this is only the sign rule ;; Only four different indices matter.
x5 $\frac{m(m + 1)}{2} - \binom n4 = \frac{n^2(n^2 - 1)}{6}$ for every $n$. ;; For $n = 2$ the left side is 1 ;; The denominator is 12.
d ?How many independent components has $R$ in dimension $@k$? ;; $@a$ ;; $@b$ // $@c$ // $@e$ ;; Here $n^2 = @f$, and $\frac{@f \cdot (@f - 1)}{12} = @a$
T A symmetric table on pairs, less one rule for each four indices. For $n = 2, 3, 4$ this is 1, 6, 20.`, { k: (r) => int(r, 4, 40), a: (_, v) => comps(v.k), b: (_, v) => { const m = (v.k * (v.k - 1)) / 2; return (m * (m + 1)) / 2; }, c: (_, v) => 2 * comps(v.k), e: (_, v) => comps(v.k - 1), f: (_, v) => v.k * v.k });
export const flatIff = P('p:p|q|m|a e:e|E|b|u x:x|y|z|s M:M|N|X|S', t`
C A Riemannian manifold $M$ has $R = 0$ near $p$ exactly if there are coordinates near $p$ with $g_{ij} = \delta_{ij}$.
> If $g_{ij} = \delta_{ij}$, then all $\Gamma^k_{ij}$ are 0 and $R = 0$.
> Let $R = 0$ near $p$. Take orthonormal arrows at $p$ and carry them parallel along the $x^1$-axis, from there in the direction $x^2$, and so on. This gives fields $e_1, \dots, e_n$.
> They are parallel in all directions: $\nabla_{\partial_2}\nabla_{\partial_1}e_i = \nabla_{\partial_1}\nabla_{\partial_2}e_i = 0$, and $\nabla_{\partial_1}e_i = 0$ on the axis. So $\nabla_{\partial_1}e_i = 0$ everywhere. The next directions go the same way.
> So $[e_i, e_j] = \nabla_{e_i}e_j - \nabla_{e_j}e_i = 0$.
> Independent fields that commute are the arrows $\partial_i$ of coordinates.
> Transport keeps products, so the $e_i$ are orthonormal everywhere. So in these coordinates $g_{ij} = \delta_{ij}$.
n - - 2 3 - 2,4,5
F $i$ $j$ $n$ $k$ $\Gamma$
x1 If $g_{ij} = \delta_{ij}$, then all $\Gamma^k_{ij}$ are 0, but $R$ can still be different from 0. ;; $R$ is made of the $\Gamma^k_{ij}$ and their derivatives ;; It is 0.
x3 They are parallel along the lines that were used, but for every $M$ they turn if one goes in the direction $x^1$ off the axis. ;; With $R = 0$ the derivatives by $x^1$ and $x^2$ can be swapped ;; They are parallel in all directions.
x4 So $\nabla_{e_i}e_j = 0$, but for $i \ne j$ the brackets $[e_i, e_j]$ are different from 0. ;; Without torsion the bracket is $\nabla_{e_i}e_j - \nabla_{e_j}e_i$ ;; It is 0.
x5 Independent fields are always the arrows $\partial_i$ of coordinates, in every dimension $n \ge 2$, also if they do not commute. ;; $\partial_x$ and $\partial_y + x\,\partial_z$ with $\partial_z$ are independent, but the arrows $\partial_i$ of coordinates commute ;; Line 4 is needed.
u4 that the connection has no torsion
u6 that parallel transport keeps products
d ?Which metric is flat, although not all $\Gamma^k_{ij}$ in these coordinates are 0? ;; $dx^2 + @k^2x^2\,dy^2$ on $x > 0$ ;; $dx^2 + @k\sin^2 x\,dy^2$ on $0 < x < \pi$ // $\frac{@k}{y^2}(dx^2 + dy^2)$ on $y > 0$ // $dx^2 + @k\,dy^2$ ;; With $dx^2 + f^2\,dy^2$ the curvature is $-\frac{f''}{f}$. The last metric is flat, but its $\Gamma^k_{ij}$ are 0
T If transport does not depend on the way, one frame at one point gives a frame everywhere.`, K(2, 60));
export const gaussEquation = P('M:M|N|S|L h:h|b|\\sigma X:X|U|V|A Y:Y|W|Z|B \\nu:\\nu|\\xi|\\eta m:m|n|k', t`
C Let $M \subset \mathbb R^m$ have its lengths from there, and let $h(X, Y)$ be the part of $D_XY$ across $M$. Then $\langle R(X, Y)Y, X\rangle = \langle h(X, X), h(Y, Y)\rangle - |h(X, Y)|^2$.
> $D_XY = \nabla_XY + h(X, Y)$. The bracket $[X, Y] = D_XY - D_YX$ is along $M$, so $h(X, Y) = h(Y, X)$.
> For a field $\nu$ across $M$ we have $\langle\nu, X\rangle = 0$. Differentiate: $\langle D_Y\nu, X\rangle = -\langle\nu, h(Y, X)\rangle$.
> In $\mathbb R^m$ we have $D_XD_YY - D_YD_XY - D_{[X, Y]}Y = 0$. Take the product with $X$.
> By lines 1 and 2 $\langle D_XD_YY, X\rangle = \langle\nabla_X\nabla_YY, X\rangle - \langle h(Y, Y), h(X, X)\rangle$.
> In the same way $\langle D_YD_XY, X\rangle = \langle\nabla_Y\nabla_XY, X\rangle - |h(X, Y)|^2$.
> So $0 = \langle R(X, Y)Y, X\rangle - \langle h(X, X), h(Y, Y)\rangle + |h(X, Y)|^2$.
n - - - 1,2 1,2,4 3,4,5
F $X$ $Y$
x1 $D_XY = \nabla_XY + h(X, Y)$. The bracket $[X, Y]$ sticks out of $M$ in general, so on a curved $M$ there are $X, Y$ with $h(X, Y) \ne h(Y, X)$. ;; The bracket of two fields along $M$ is along $M$ ;; $h$ is symmetric.
x2 For a field $\nu$ across $M$ we have $\langle\nu, X\rangle = 0$. Differentiate: $\langle D_Y\nu, X\rangle = \langle\nu, h(Y, X)\rangle$, for every $M$. ;; The derivative of the product is $\langle D_Y\nu, X\rangle + \langle\nu, D_YX\rangle = 0$ ;; The sign is minus.
x4 For every $M$ $\langle D_XD_YY, X\rangle = \langle\nabla_X\nabla_YY, X\rangle$, since $X$ is along $M$. ;; $h(Y, Y)$ stands across $M$, but its derivative has a part along $M$ ;; By line 2 this part gives $-\langle h(Y, Y), h(X, X)\rangle$.
x6 So $\langle R(X, Y)Y, X\rangle = 0$ for every $M$, since $\mathbb R^m$ is flat. ;; The unit sphere has $K = 1$ ;; The two terms with $h$ stay.
d ?$X, Y, \nu$ are orthonormal, $h(X, X) = @k\nu$, $h(Y, Y) = @m\nu$, $h(X, Y) = 0$. What is $K$? ;; $@a$ ;; $@b$ // $-@a$ // $@c$ ;; $K = @k \cdot @m - 0$, the product of the principal curvatures
T What is bent in space and what is curved inside are tied by one formula.`, { k: (r) => int(r, 2, 12), m: (r) => int(r, 3, 15), a: (_, v) => v.k * v.m, b: (_, v) => v.k + v.m, c: (_, v) => v.k ** 2 + v.m ** 2 });

export const sectionalDetermines = P('S:S|Q|L T:T|A|D x:x|u|a y:y|v|b z:z|s|c w:w|t|q', t`
C If two curvature tensors $R$ and $S$ at a point have the same curvature $K$ for every plane, then $R = S$.
> Let $T(x, y, z, w) = \langle R(x, y)z, w\rangle - \langle S(x, y)z, w\rangle$. It has all the symmetries of a curvature tensor, and $T(x, y, y, x) = 0$ for all $x, y$.
> Put $x + z$ for $x$. Since $T(x, y, y, z) = T(z, y, y, x)$, this gives $T(x, y, y, z) = 0$.
> Put $y + w$ for $y$. This gives $T(x, y, w, z) = -T(x, w, y, z)$.
> So $T$ changes its sign if two neighbours among the first three places are swapped. Moving the three places round takes two swaps, so $T(x, y, z, w) = T(y, z, x, w) = T(z, x, y, w)$.
> By the rule of three these three numbers add up to 0. So $T = 0$.
n - 1 2 1,3 1,4
F $x$ $y$ $z$ $w$
x2 Put $x + z$ for $x$. This gives nothing new, since $\langle R(x, y)y, z\rangle = -\langle R(z, y)y, x\rangle$ for every curvature tensor $R$. ;; Swapping the pairs and then the places in both pairs changes the sign twice ;; The two terms are equal, so each must be 0.
x4 So $T$ changes its sign if two neighbours among the first three places are swapped. Every expression with this property is 0. ;; The determinant of the first three arrows has it, and is not 0 ;; The rule of three is still needed.
x5 The rule of three says nothing about three equal numbers. So $T$ can be different from 0. ;; The rule of three speaks of the sum of all three ;; Three equal numbers with the sum 0 are 0.
x1 The difference $T(x, y, z, w) = \langle R(x, y)z, w\rangle - \langle S(x, y)z, w\rangle$ of two curvature tensors does not always obey the rule of three. ;; It is linear: if it holds for $R$ and for $S$, it holds for $R - S$ ;; $T$ has all the symmetries.
u5 the rule of three
d ?At a point every plane has $K = @k$. What is $R(x, y)z$? ;; $@k(\langle y, z\rangle x - \langle x, z\rangle y)$ ;; $@k(\langle x, z\rangle y - \langle y, z\rangle x)$ // $@k\langle x, y\rangle z$ // $@k(\langle x, y\rangle z - \langle y, z\rangle x)$ ;; For orthonormal $x, y$ we need $\langle R(x, y)y, x\rangle = @k$, and the right side must have the symmetries of $R$
T All planes together know everything about $R$.`, K(2, 60));
export const bianchi = P(`${F3} p:p|q|m`, t`
C For every metric $(\nabla_XR)(Y, Z) + (\nabla_YR)(Z, X) + (\nabla_ZR)(X, Y) = 0$. So the tensor $\mathrm{Ric} - \frac12\mathrm{scal}\,g$ has divergence 0.
> At a point $p$ take normal coordinates and let $X, Y, Z$ be coordinate fields. They commute, and at $p$ their covariant derivatives are 0. So at $p$ $(\nabla_XR)(Y, Z) = [\nabla_X, [\nabla_Y, \nabla_Z]]$.
> Operators obey $[A, [B, C]] + [B, [C, A]] + [C, [A, B]] = 0$. So the sum is 0 at $p$.
> The sum is a tensor, and $p$ was any point. So it is 0 everywhere, for all fields.
> Take traces over two pairs of places. One term gives $\nabla_Z\mathrm{scal}$, the two others give $-(\operatorname{div}\mathrm{Ric})(Z)$ each. So $\operatorname{div}\mathrm{Ric} = \frac12d\,\mathrm{scal}$.
> $\operatorname{div}(\mathrm{scal}\,g) = d\,\mathrm{scal}$, since $\nabla g = 0$. So $\operatorname{div}(\mathrm{Ric} - \frac12\mathrm{scal}\,g) = 0$.
n - 1 2 3 4
F $A$ $B$ $C$ $g$ $d$ $X$ $Y$ $Z$
x1 At a point $p$ take normal coordinates. There all $\Gamma^k_{ij}$ are 0, so for every metric $(\nabla_XR)(Y, Z) = 0$ at $p$. ;; The $\Gamma^k_{ij}$ are 0 at one point only, and $R$ changes from point to point on an ellipsoid ;; Only the derivatives of the coordinate fields are 0 at $p$.
x2 Operators obey $[A, [B, C]] = [[A, B], C]$. So each of the three terms is 0 at $p$, for every metric. ;; The bracket is not associative, and on an ellipsoid $\nabla R \ne 0$ ;; Only the sum of the three is 0.
x4 Take traces over two pairs of places. One term gives $\nabla_Z\mathrm{scal}$, one other gives $-(\operatorname{div}\mathrm{Ric})(Z)$, and the third is 0. So $\operatorname{div}\mathrm{Ric} = d\,\mathrm{scal}$ for every metric. ;; On a surface $\mathrm{Ric} = Kg$ and $\mathrm{scal} = 2K$, so $\operatorname{div}\mathrm{Ric} = dK = \frac12d\,\mathrm{scal}$ ;; Two terms give the divergence.
x5 $\operatorname{div}(\mathrm{scal}\,g) = 0$ for every metric, since $\nabla g = 0$. So $\operatorname{div}\mathrm{Ric} = 0$. ;; The function in front of $g$ is differentiated too ;; $\operatorname{div}(\mathrm{scal}\,g) = d\,\mathrm{scal}$.
d ?Which tensor has divergence 0 for every metric? ;; $\mathrm{Ric} - \frac12\mathrm{scal}\,g + @k\,g$ ;; $\mathrm{Ric} + @k\,g$ // $\mathrm{Ric} - \mathrm{scal}\,g + @k\,g$ // $\mathrm{Ric} + \frac12\mathrm{scal}\,g - @k\,g$ ;; $\operatorname{div}\mathrm{Ric} = \frac12d\,\mathrm{scal}$, and a constant times $g$ has divergence 0. This is the left side of Einstein's equation
T The faces of a small cube: each edge belongs to two of them, once in each direction.`, K(2, 60));
export const schur = P('M:M|N|X n:n|m f:f|h|u|\\phi e:e|v|b p:p|q|x', t`
C Let $M$ be connected of dimension $n \ge 3$. If at each point $p$ all planes have the same curvature $f(p)$, then $f$ is constant.
> A unit arrow $e$ lies in $n - 1$ planes spanned by $e$ and the other arrows of an orthonormal frame. So $\mathrm{Ric}(e, e) = (n - 1)f$, and $\mathrm{Ric} = (n - 1)fg$.
> So $\mathrm{scal} = n(n - 1)f$.
> $\operatorname{div}(\mathrm{Ric} - \frac12\mathrm{scal}\,g) = 0$ for every metric, and $\operatorname{div}(ug) = du$ for every function $u$.
> Put in lines 1 and 2: $(n - 1)\left(1 - \frac n2\right)df = 0$.
> The factor is not 0, since $n \ge 3$. So $df = 0$.
> $M$ is connected, so $f$ is constant.
n - 1 - 1,2,3 4 5
F $g$ $n$
x1 A unit arrow $e$ lies in $n$ planes spanned by $e$ and the other arrows of an orthonormal frame, in every dimension $n$. ;; The frame has $n - 1$ other arrows ;; There are $n - 1$ planes.
x3 $\operatorname{div}\mathrm{Ric} = 0$ for every metric, and $\operatorname{div}(ug) = du$ for every function $u$. ;; On a surface $\mathrm{Ric} = Kg$, with the divergence $dK$ ;; Half of the scalar curvature has to be subtracted.
x5 The factor is 0 for $n = 4$. So in dimension 4 the function $f$ can change from point to point. ;; For $n = 4$ it is $3 \cdot (1 - 2) = -3$ ;; It is 0 only for $n = 2$.
x6 $df = 0$ says that $f$ is constant near each point. On a connected $M$ it can still have two values in different places. ;; The set where $f$ has a given value is open and closed ;; On a connected $M$ there is one value.
d $n \ge 3$ ;; the ellipsoid $x^2 + y^2 + @kz^2 = 1$ ;; the sphere $S^2$ of radius $@k$ // a flat torus of area $@k$ // the hyperbolic plane with $K = -@k$ ;; On a surface there is only one plane at each point, so the assumption says nothing. The other surfaces have constant curvature
d $M$ is connected ;; two spheres $S^3$ side by side, of radius 1 and $@k$ ;; one sphere $S^3$ of radius $@k$ // $\mathbb R^{@k}$ with its usual metric // hyperbolic space of dimension 3 with $K = -@k$ ;; On each of the two spheres $f$ is constant, but not with the same value
T For surfaces the assumption is empty. From dimension 3 on the planes at one point control the neighbours.`, K(3, 40));
export const conformalCurv = P('u:u|h|s|f \\omega:\\omega|\\eta|\\psi|\\tau a:a|\\alpha|\\theta|x b:b|\\beta|\\phi|y p:p|m|v q:q|n|w', t`
C On a surface with metric $g$ and curvature $K$ the metric $\bar g = e^{2u}g$ has the curvature $\bar K = e^{-2u}(K - \Delta u)$. Here $\Delta u$ is the divergence of the gradient.
> Let $a, b$ be the forms dual to an orthonormal frame. Exactly one form $\omega$ has $da = -\omega \wedge b$ and $db = \omega \wedge a$, and it has $d\omega = K\,a \wedge b$.
> For $\bar g$ we can take $\bar a = e^ua$ and $\bar b = e^ub$. Write $du = pa + qb$.
> $\bar\omega = \omega + qa - pb$ has $d\bar a = -\bar\omega \wedge \bar b$ and $d\bar b = \bar\omega \wedge \bar a$. So it is the form of $\bar g$.
> $pb - qa$ measures the flow of the gradient of $u$ through curves. So $d(pb - qa) = \Delta u\,a \wedge b$.
> So $d\bar\omega = (K - \Delta u)\,a \wedge b$. It is also $\bar K\,\bar a \wedge \bar b = e^{2u}\bar K\,a \wedge b$.
n - 1 1,2 2 1,3,4
F $e$ $g$
x2 For $\bar g$ we can take $\bar a = e^{2u}a$ and $\bar b = e^{2u}b$, for every $u$. Write $du = pa + qb$. ;; $\bar a^2 + \bar b^2$ must be $e^{2u}(a^2 + b^2)$ ;; Lengths grow by $e^u$.
x3 For every $u$ the form $\bar\omega = \omega$ has $d\bar a = -\bar\omega \wedge \bar b$ and $d\bar b = \bar\omega \wedge \bar a$. So it is the form of $\bar g$. ;; $d(e^ua)$ contains $e^u\,du \wedge a$ ;; $\omega$ has to change by $qa - pb$.
x4 $pb - qa$ is made of the derivatives of $u$. So $d(pb - qa) = 0$ for every $u$. ;; $d(du) = 0$, but this is $du$ turned by a quarter ;; It gives the divergence of the gradient.
x5 So $d\bar\omega = (K + \Delta u)\,a \wedge b$ for every $u$. It is also $\bar K\,\bar a \wedge \bar b = e^{2u}\bar K\,a \wedge b$. ;; $\bar\omega$ is $\omega$ less $pb - qa$ ;; The sign is minus.
d ?For which $u$ has the metric $e^{2u}(dx^2 + dy^2)$ the curvature $@k$ at the point 0? ;; $u = -\frac{@k}{4}(x^2 + y^2)$ ;; $u = \frac{@k}{4}(x^2 + y^2)$ // $u = -\frac{@k}{2}(x^2 + y^2)$ // $u = -@k\,xy$ ;; At 0 we have $K = -\Delta u$, and $\Delta(x^2 + y^2) = 4$
T Blow up the paper by a factor that changes from place to place, and curvature $-\Delta u$ appears.`, { k: (r) => 2 * int(r, 1, 95) + 1 });
export const biInvariantCurv = P('G:G|H|L|Q X:X|U|V|S Y:Y|W|A|T Z:Z|C|B|E', t`
C Let $G$ be a matrix group with a metric that left and right translations keep. For orthonormal left invariant fields $X, Y$ the plane they span has the curvature $\frac14|[X, Y]|^2$.
> For left invariant fields $\nabla_XY = \frac12[X, Y]$ and $\langle[Z, X], Y\rangle = -\langle X, [Z, Y]\rangle$.
> $\nabla_YY = 0$, so $\nabla_X\nabla_YY = 0$.
> $\nabla_Y\nabla_XY = \frac14[Y, [X, Y]]$.
> $\nabla_{[X, Y]}Y = \frac12[[X, Y], Y] = -\frac12[Y, [X, Y]]$.
> So $R(X, Y)Y = 0 - \frac14[Y, [X, Y]] + \frac12[Y, [X, Y]] = \frac14[Y, [X, Y]]$.
> $\langle[Y, [X, Y]], X\rangle = -\langle[X, Y], [Y, X]\rangle = |[X, Y]|^2$. So $K = \langle R(X, Y)Y, X\rangle = \frac14|[X, Y]|^2$.
n - 1 1 1 2,3,4 1,5
F $X$ $Y$
x1 For left invariant fields in every such group $\nabla_XY = [X, Y]$ and $\langle[Z, X], Y\rangle = -\langle X, [Z, Y]\rangle$. ;; Then $\nabla_XY - \nabla_YX$ would be $2[X, Y]$ ;; The factor is $\frac12$.
x3 $\nabla_Y\nabla_XY = \frac12[Y, [X, Y]]$ in every such group. ;; Each of the two derivatives brings a factor $\frac12$ ;; It is $\frac14[Y, [X, Y]]$.
x4 $\nabla_{[X, Y]}Y = \frac12[Y, [X, Y]]$ in every such group. ;; The field in the direction stands first in the bracket: $\frac12[[X, Y], Y]$ ;; The sign is minus.
x6 $\langle[Y, [X, Y]], X\rangle = -|[X, Y]|^2$ in every such group. So $K = -\frac14|[X, Y]|^2$. ;; Moving $Y$ to the other side gives one sign, $[Y, X] = -[X, Y]$ another one ;; The two signs cancel.
d right translations keep the metric ;; the maps $x \mapsto ax + b$, $a > 0$, with $\frac{@k(da^2 + db^2)}{a^2}$ ;; $SO(3)$ with $@k$ times its usual metric // the unit quaternions as a sphere of radius $@k$ // the diagonal matrices in $U(@k)$ with their usual metric ;; This metric is only left invariant, and it has $K = -\frac{1}{@k} < 0$. The others are kept from both sides
T A bracket that is not 0 makes the group curved, always to the positive side.`, K(2, 95));

export const jacobiEq = P('c:c|\\gamma|\\sigma J:J|V|Y|W T:T|X|U|A s:s|u|q t:t|r', t`
C Let $c_s$ be geodesics and $J = \frac{\partial c_s}{\partial s}$ at $s = 0$. Then $J'' + R(J, c')c' = 0$ along $c = c_0$, where $'$ is $\nabla_{c'}$.
> The fields $T = \frac{\partial c_s}{\partial t}$ and $J = \frac{\partial c_s}{\partial s}$ commute, and there is no torsion. So $\nabla_TJ = \nabla_JT$.
> Each $c_s$ is a geodesic, so $\nabla_TT = 0$ for all $s$ and $t$.
> So $\nabla_J\nabla_TT = 0$.
> $R(J, T)T = \nabla_J\nabla_TT - \nabla_T\nabla_JT - \nabla_{[J, T]}T$ and $[J, T] = 0$. So $\nabla_J\nabla_TT = \nabla_T\nabla_JT + R(J, T)T$.
> $\nabla_T\nabla_JT = \nabla_T\nabla_TJ = J''$. So $J'' + R(J, c')c' = 0$.
n - 1 2 1 1,3,4
F $s$ $t$ $T$ $J$
x1 The fields $T = \frac{\partial c_s}{\partial t}$ and $J = \frac{\partial c_s}{\partial s}$ commute, so in every family $\nabla_TJ = -\nabla_JT$. ;; The difference $\nabla_TJ - \nabla_JT$ is the bracket $[T, J] = 0$ ;; The two are equal.
x2 Each $c_s$ is a geodesic, so in every such family $\nabla_JT = 0$ for all $s$ and $t$. ;; For lines through a point of the plane the velocity turns from line to line ;; Only $\nabla_TT = 0$.
x4 In every family $\nabla_J\nabla_TT = \nabla_T\nabla_JT$, since $s$ and $t$ are independent. ;; Derivatives of fields of arrows do not commute, their difference is the curvature ;; The term $R(J, T)T$ is added.
x5 In every such family $\nabla_T\nabla_JT = J'$. So $J' + R(J, c')c' = 0$. ;; $\nabla_JT$ is $\nabla_TJ = J'$ already, and it is differentiated once more ;; It is $J''$.
d ?On a sphere of radius $@k$ let $J(0) = 0$, $|J'(0)| = |c'| = 1$ and $J$ across $c$. How long is $J(t)$? ;; $@k\sin\frac{t}{@k}$ ;; $\sin\frac{t}{@k}$ // $@k\sin t$ // $@k\sinh\frac{t}{@k}$ ;; $J'' + \frac{1}{@k^2}J = 0$ with $J(0) = 0$
T How fast neighbouring geodesics run apart is ruled by the curvature.`, K(2, 60));
export const conjCritical = P('p:p|q|m v:v|a|x w:w|u|b J:J|V|Y|A c:c|\\gamma|\\sigma s:s|h|r M:M|N', t`
C Let $c(t) = \exp_p(tv)$. A Jacobi field $J \ne 0$ along $c$ with $J(0) = 0$ and $J(1) = 0$ exists exactly if the derivative of $\exp_p$ at $v$ is not invertible.
> For an arrow $w$ at $p$ let $c_s(t) = \exp_p(t(v + sw))$. These are geodesics from $p$. So $J = \frac{\partial c_s}{\partial s}$ at $s = 0$ is a Jacobi field with $J(0) = 0$.
> At $t = 1$ this is the derivative of $\exp_p$ at $v$ in the direction $w$. So the derivative sends $w$ to $J(1)$.
> The derivative of $\exp_p$ at 0 is the identity. So $J'(0) = w$.
> A Jacobi field is fixed by $J(0)$ and $J'(0)$. So all with $J(0) = 0$ arise in this way, and $J = 0$ only for $w = 0$.
> So a field $J \ne 0$ with $J(0) = J(1) = 0$ is the same as an arrow $w \ne 0$ that the derivative sends to 0. For a map between spaces of the same dimension this means: not invertible.
n - 1 1 3 2,4
F $t$ $w$
x2 At $t = 1$ this is the arrow $w$, on every $M$. So the derivative sends $w$ to $w$. ;; On the unit sphere with $|v| = \pi$ all arrows across $v$ go to 0 ;; It sends $w$ to $J(1)$.
x3 The derivative of $\exp_p$ at 0 is the identity. So $J'(0) = v$ for every $w$. ;; Only the part $sw$ of $v + sw$ depends on $s$ ;; It is $w$.
x4 A Jacobi field is fixed by $J(0)$ alone. So $J = 0$ is the only one with $J(0) = 0$. ;; The equation has second order: $\sin t$ and 0 both start at 0 ;; $J'(0)$ is needed too.
x5 So a field $J \ne 0$ with $J(0) = J(1) = 0$ exists exactly if the derivative sends all arrows to 0, in every dimension $n \ge 2$. ;; The arrow $v$ itself is never sent to 0, since $c$ runs on with the speed $|v|$ ;; One arrow $w \ne 0$ that goes to 0 is enough.
d ?How far from $p$ is the first point where geodesics from $p$ meet again on a sphere of radius $@k$? ;; $@k\pi$ ;; $\frac{@k\pi}{2}$ // $2 \cdot @k\pi$ // $\pi$ ;; $@k\sin\frac{t}{@k}$ is 0 for the first time at $t = @k\pi$
T Where a fan of geodesics is focused, the map $\exp_p$ folds.`, K(2, 60));
export const stopMinimising = P('c:c|\\gamma|\\sigma J:J|Y|A V:V|U|X W:W|Z|B T:T|S|b L:L|\\ell|a h:h|s|\\varepsilon', t`
C Let $c$ be a geodesic of unit speed and $J \ne 0$ a Jacobi field across $c$ with $J(0) = J(T) = 0$, $0 < T < L$. Then $c$ is not the shortest way from $c(0)$ to $c(L)$.
> Push $c$ along a field $V$ across $c$ that is 0 at 0 and $L$. The second derivative of the length is $I(V) = \int_0^L |V'|^2 - \langle R(V, c')c', V\rangle\,dt$.
> Let $V = J$ up to $T$ and $V = 0$ after it. Integrate by parts: $I(V) = -\int_0^T \langle J'' + R(J, c')c', J\rangle\,dt = 0$.
> $J'(T) \ne 0$, since $J(T) = 0$ and $J \ne 0$.
> Take a field $W$ across $c$ with $W(T) = -J'(T)$ and $W = 0$ at 0 and $L$. Then $I(V + hW) = 0 - 2h|J'(T)|^2 + h^2I(W)$.
> For small $h > 0$ this is negative. So a push along $V + hW$, rounded a little, makes $c$ shorter.
n - 1 - 2,3 1,4
F $t$ $h$
x1 Push $c$ along a field $V$ across $c$ that is 0 at 0 and $L$. For every metric the second derivative of the length is $I(V) = \int_0^L |V'|^2 + \langle R(V, c')c', V\rangle\,dt$. ;; On a sphere positive curvature makes the curves near a long great circle shorter ;; The sign is minus.
x2 Let $V = J$ up to $T$ and $V = 0$ after it. Integrate by parts: $I(V) = -\int_0^T |J'|^2\,dt < 0$. So $V$ alone makes $c$ shorter. ;; $J'' + R(J, c')c' = 0$, so nothing is left of the integral ;; $I(V) = 0$.
x3 $J'(T) = 0$, since $J(T) = 0$. ;; Then $J$ would be the solution 0 ;; The field arrives at 0 with a slope.
x5 This is negative for all $h$ close to 0, positive or negative. So every push along $V + hW$ makes $c$ shorter. ;; For small $h < 0$ the term $-2h|J'(T)|^2$ is positive ;; Take $h > 0$.
d ?A flat cylinder has the circumference $@k$. When does a geodesic round it stop being the shortest way? ;; after $\frac{@k}{2}$, with no conjugate point ;; after $\frac{@k}{2}$, at a conjugate point // after $@k$, at a conjugate point // never, since $K = 0$ ;; With $K = 0$ no Jacobi field returns to 0. The other way round becomes shorter
T Go to the conjugate point on a neighbour and then on along $c$: this way has a corner, and corners can be cut.`, K(3, 90));

export const cartanHadamard = P('M:M|N|X|S|Q|L p:p|q|m|a J:J|V|Y|A c:c|\\gamma|\\sigma n:n|k|m', t`
C Let $M$ be complete, connected and simply connected with $K \le 0$. Then $\exp_p \colon T_pM \to M$ is a diffeomorphism. So $M$ looks like $\mathbb R^n$.
> Let $J \ne 0$ be a Jacobi field with $J(0) = 0$ along a geodesic $c$ from $p$. Then $\left(|J|^2\right)'' = 2|J'|^2 - 2\langle R(J, c')c', J\rangle \ge 0$.
> So $|J|^2$ is convex. It starts with the value 0 and the slope 0, and is positive soon after. So it never returns to 0.
> So there are no conjugate points, and $\exp_p$ is a local diffeomorphism on all of $T_pM$.
> Give $T_pM$ the metric pulled back by $\exp_p$. Lines through 0 are geodesics for it and run for all time. So by Hopf and Rinow it is complete.
> A local isometry from a complete manifold to a connected one is a covering. So $\exp_p$ is a covering.
> $M$ is simply connected, so the covering has one sheet. So $\exp_p$ is a diffeomorphism.
n - 1 2 3 4 5
F $n$ $c$ $p$ $M$
x1 Let $J \ne 0$ be a Jacobi field with $J(0) = 0$ along a geodesic $c$ from $p$. Then $\left(|J|^2\right)'' \le 0$ on every such $M$. ;; With $K \le 0$ both terms $2|J'|^2$ and $-2\langle R(J, c')c', J\rangle$ are at least 0 ;; $|J|^2$ is convex.
x2 So $|J|^2$ is convex. It starts with the value 0, and on some such $M$ it returns to 0 later. ;; A convex function that starts flat at 0 and becomes positive goes on growing ;; It never returns.
x4 Give $T_pM$ the metric pulled back by $\exp_p$. On every such $M$ this is the usual flat metric. ;; For the hyperbolic plane it is $dr^2 + \sinh^2 r\,d\theta^2$ ;; Only along the lines through 0 are lengths as in the flat space.
x5 Every local isometry between connected manifolds is one to one. So $\exp_p$ is one to one. ;; The line wound round a circle is a local isometry ;; It is a covering.
u6 that $M$ is simply connected
d $M$ is simply connected ;; the flat torus made of a square of side $@k$ ;; the hyperbolic plane with $K = -@k$ // $\mathbb R^{@k}$ with its usual metric // the surface $z = @k\,xy$ ;; It is complete with $K = 0$, but compact. The others are simply connected
d $K \le 0$ ;; a sphere of radius $@k$ ;; the hyperbolic plane with $K = -@k$ // $\mathbb R^{@k}$ with its usual metric // the surface $z = @k\,xy$ ;; A sphere is compact. The others have $K \le 0$
T Geodesics from $p$ run apart and never meet again. So they lay out $M$ like the rays of a plane.`, K(2, 95));
export const spaceForms = P('M:M|N|X|A|L|P S:S|H|Q|B F:F|G|f|\\phi p:p|m|a q:q|b|z k:k|\\kappa J:J|V|Y', t`
C Let $M$ be complete and simply connected with constant curvature $k$. Then $M$ is isometric to the sphere, the flat space or the hyperbolic space of curvature $k$ and the same dimension.
> Let $S$ be this model. A Jacobi field across a geodesic with $J(0) = 0$ is $f(r)E$ with $f'' = -kf$ and $E$ parallel. So near a point both $M$ and $S$ have the metric $dr^2 + f(r)^2$ times that of the unit sphere.
> So a small ball about $p$ in $M$ has an isometry into $S$, and we can choose where $p$ and a frame at $p$ go.
> Two such isometries that agree at a point together with their derivatives agree nearby. So the isometry can be continued along every curve from $p$.
> $M$ is simply connected, so the result at $q$ does not depend on the curve. This gives a local isometry $F \colon M \to S$.
> $M$ is complete, so $F$ is a covering.
> $S$ is simply connected, so $F$ is one to one: an isometry.
n - 1 2 3 4 5
F $f$ $r$ $E$
x1 Let $S$ be this model. For every $k$ a Jacobi field across a geodesic with $J(0) = 0$ is $f(r)E$ with $f'' = kf$ and $E$ parallel. ;; For $k = 1$ this would give $\sinh r$ on the sphere ;; It is $f'' = -kf$.
x3 Two such isometries that agree at a point $p$ always agree nearby, whatever their derivatives. ;; A turn about $p$ and the identity agree at $p$ ;; The derivatives at the point must agree too.
x4 $M$ is simply connected, but the result at $q$ can depend on the curve. So there need not be a map $F$. ;; Curves with the same ends can be deformed into each other, and the result does not jump ;; It does not depend on the curve.
x5 Every local isometry into $S$ is a covering, whether $M$ is complete or not. ;; An open half sphere in the sphere is not a covering ;; Completeness is needed.
d $M$ is simply connected ;; the projective plane with $K = @k$ ;; the sphere with $K = @k$ // $\mathbb R^{@k}$ with its usual metric // the hyperbolic plane with $K = -@k$ ;; It is complete and has constant curvature, but the sphere covers it twice
d $M$ is complete ;; an open half sphere with $K = @k$ ;; the sphere with $K = @k$ // $\mathbb R^{@k}$ with its usual metric // the hyperbolic plane with $K = -@k$ ;; It is simply connected with constant curvature, but geodesics run out of it
T Curvature settles the metric near a point, and curves carry the map from there everywhere.`, K(2, 95));
export const bonnetMyers = P('M:M|N|X|S|Q|P n:n|m k:k|a|b p:p|x|u q:q|y|z L:L|\\ell|D c:c|\\gamma|\\sigma e:e|E|u V:V|W|Y', t`
C Let $M$ be complete and connected of dimension $n$ with $\mathrm{Ric}(v, v) \ge (n - 1)k > 0$ for all $|v| = 1$. Then $d(p, q) \le \frac{\pi}{\sqrt k}$ for all $p, q$, $M$ is compact and $\pi_1(M)$ is finite.
> Let $L = d(p, q)$. $M$ is complete, so a shortest geodesic $c$ of unit speed joins them. Take orthonormal parallel fields $e_1, \dots, e_{n-1}$ across $c$.
> Push $c$ along $V_i = \sin \frac{\pi t}{L}\,e_i$, which is 0 at the ends. The second derivatives of the length add up to $\int_0^L (n - 1)\frac{\pi^2}{L^2}\cos^2 \frac{\pi t}{L} - \sin^2 \frac{\pi t}{L}\,\mathrm{Ric}(c', c')\,dt$.
> This is at most $(n - 1)\frac L2\left(\frac{\pi^2}{L^2} - k\right)$.
> $c$ is shortest, so each of these second derivatives is at least 0. So $L \le \frac{\pi}{\sqrt k}$.
> So $M$ is bounded. It is complete, so it is compact.
> The simply connected covering of $M$ obeys the same bound, so it is compact too. So it has finitely many sheets, and $\pi_1(M)$ is finite.
n - 1 2 1,3 4 5
F $v$ $i$ $t$ $n$ $k$
x3 On every such $M$ this is equal to $(n - 1)\frac L2\left(\frac{\pi^2}{L^2} + k\right)$. ;; The term with $\mathrm{Ric}$ is subtracted, and $\mathrm{Ric}(c', c')$ is at least $(n - 1)k$ ;; It is at most $(n - 1)\frac L2\left(\frac{\pi^2}{L^2} - k\right)$.
x4 $c$ is shortest, so each of these second derivatives is at most 0. So $L \ge \frac{\pi}{\sqrt k}$ for all $p, q$. ;; A shortest curve can not be made shorter by a push ;; They are at least 0, and the bound is the other way round.
x5 So $M$ is bounded. Every bounded manifold is compact, also if it is not complete. ;; An open disc is bounded and not compact ;; Here $M$ is complete.
x6 The simply connected covering of $M$ is compact too. So it has one sheet, and every such $M$ is simply connected. ;; The projective plane with $K = 1$ is covered by the sphere with two sheets ;; The number of sheets is finite.
d ?Which surface is complete with $K > 0$ everywhere and not compact? ;; the paraboloid $z = @k(x^2 + y^2)$ ;; a sphere of radius $@k$ // a cylinder of radius $@k$ // the ellipsoid $x^2 + y^2 + @kz^2 = 1$ ;; Its curvature is positive but comes near 0 far out, so there is no bound $k > 0$. The cylinder has $K = 0$
T Curvature with a positive bound bends all geodesics back in time.`, K(2, 95));
export const synge = P('M:M|N|X|Q|Y|P c:c|\\gamma|\\sigma A:A|T|S E:E|V|W p:p|q|x n:n|m', t`
C Let $M$ be compact, connected and orientable with $K > 0$, and let its dimension $n$ be even. Then $M$ is simply connected.
> If not, take a loop that can not be contracted. Among all loops that it can be deformed into there is a shortest one $c$, since $M$ is compact. It is a closed geodesic.
> Transport once round $c$ is an isometry $A$ of $T_pM$. Since $M$ is orientable, $\det A = 1$. Also $Ac'(0) = c'(0)$.
> So $A$ turns the arrows across $c$, a space of odd dimension $n - 1$, with determinant 1. Such a map fixes some arrow $e \ne 0$.
> Carried round $c$, the arrow $e$ gives a parallel field $E$ across $c$ that closes up. Let $|E| = 1$.
> Push the loop $c$ along $E$. The second derivative of the length is $-\int K\,dt < 0$, with $K$ for the planes of $E$ and $c'$.
> So nearby loops are shorter than $c$. This is a contradiction.
n - 1 2 3 4 1,5
F $n$ $t$ $K$
x1 If not, take a loop that can not be contracted. On every compact manifold there are such loops with lengths as near to 0 as we like. ;; Short loops lie in a small ball and can be contracted ;; There is a shortest one.
x2 Transport once round $c$ is an isometry $A$ of $T_pM$. On every compact $M$, orientable or not, $\det A = 1$. ;; Round a line of the projective plane a frame comes home as its mirror image ;; Orientable is needed.
x3 So $A$ turns the arrows across $c$, a space of odd dimension $n - 1$. Every turn of such a space fixes all arrows, for every even $n \ge 4$. ;; A quarter turn of $\mathbb R^3$ fixes only its axis ;; It fixes at least one line.
x5 Push the loop $c$ along $E$. The second derivative of the length is $\int K\,dt > 0$, with $K$ for the planes of $E$ and $c'$. ;; Push the equator of a sphere to the north: the loops become shorter ;; The sign is minus.
d $M$ is orientable ;; the projective plane with $K = @k$ ;; the sphere $S^2$ with $K = @k$ // the projective space of dimension 3 with $K = @k$ // the flat torus of area $@k$ ;; It has $K > 0$ and dimension 2, but the lines in it can not be contracted. In dimension 3 the projective space is orientable, and the torus has $K = 0$
d $n$ is even ;; the projective space of dimension 3 with $K = @k$ ;; the projective plane with $K = @k$ // the sphere $S^3$ with $K = @k$ // the flat torus $T^3$ of volume $@k$ ;; It is compact and orientable with $K > 0$, but its dimension is odd, and lines in it can not be contracted
T In an even dimension some parallel arrow comes home. Pushing along it shortens the loop.`, K(2, 95));
export const bochner = P('M:M|N|X|S|Q \\alpha:\\alpha|\\beta|\\omega|\\eta|\\theta h:h|f|u', t`
C Let $M$ be compact and oriented with $\mathrm{Ric}(v, v) > 0$ for all $v \ne 0$. Then every closed 1-form on $M$ is exact.
> Every closed 1-form differs by an exact one from a form $\alpha$ with $d\alpha = 0$ and divergence 0, a harmonic form (not proved here).
> $d\alpha = 0$ says $\nabla_i\alpha_j = \nabla_j\alpha_i$. So in an orthonormal frame $\sum_i \nabla_i\nabla_i\alpha_j = \sum_i \nabla_i\nabla_j\alpha_i$.
> Swap the derivatives. The divergence is 0, and the swap costs a curvature term: $\sum_i \nabla_i\nabla_j\alpha_i = \sum_i \mathrm{Ric}_{ij}\alpha_i$.
> So $\frac12\Delta|\alpha|^2 = |\nabla\alpha|^2 + \mathrm{Ric}(\alpha, \alpha)$.
> The integral of $\Delta h$ over a compact $M$ is 0 for every function $h$. So $\int_M |\nabla\alpha|^2 + \mathrm{Ric}(\alpha, \alpha) = 0$.
> Both terms are at least 0, and the second is positive where $\alpha \ne 0$. So $\alpha = 0$, and the given form is exact.
n - 1 1,2 3 4 1,5
F $i$ $j$ $v$ $h$
x1 On every compact oriented $M$ each closed 1-form differs by an exact one from a form $\alpha$ with $\nabla\alpha = 0$. ;; A surface of genus 2 has closed forms that are not exact, but no parallel form other than 0 ;; Only $d\alpha = 0$ and divergence 0 can be reached.
x3 Swap the derivatives. For covectors on every $M$ this costs nothing. So $\sum_i \nabla_i\nabla_j\alpha_i = 0$ for every form with divergence 0. ;; Second derivatives of fields commute only if $R = 0$ ;; The term $\mathrm{Ric}$ appears.
x4 So on every compact oriented $M$, whatever its curvature, each harmonic form has $\frac12\Delta|\alpha|^2 = |\nabla\alpha|^2 - \mathrm{Ric}(\alpha, \alpha)$. ;; With $K = -1$ the right side would be positive where $\alpha \ne 0$, although its integral is 0 ;; The sign is plus.
x5 The integral of $\Delta h$ over a compact $M$ is positive for every function $h$ that is not constant. ;; For $-h$ in place of $h$ it changes its sign ;; By the divergence theorem it is 0.
d $\mathrm{Ric}(v, v) > 0$ for all $v \ne 0$ ;; the flat torus made of a square of side $@k$ ;; the sphere $S^2$ of radius $@k$ // the product of two spheres $S^2$ of radius 1 and $@k$ // the projective space of dimension 3 with $K = @k$ ;; On the torus $dx$ is closed and not exact. The others have $\mathrm{Ric} > 0$
T A harmonic form on a space with $\mathrm{Ric} > 0$ would have a length with nowhere a maximum.`, K(2, 95));
