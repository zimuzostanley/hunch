// Chapter 6: the proofs about vector fields, brackets, flows and Frobenius' theorem.
import { P, int, t } from './lib.js';
const XY = 'X:X|V|A|U Y:Y|W|B|J', K = (lo, hi) => ({ k: (r) => int(r, lo, hi) });

export const bracketField = P(`${XY} Z:Z|D|E f:f|h|F g:g|q|G j:j|k|m`, t`
C For smooth fields $X, Y$ the rule $[X, Y]f = X(Yf) - Y(Xf)$ is again a vector field, with components $X(Y^j) - Y(X^j)$.
> A vector field is the same as a linear map $Z$ on smooth functions with $Z(fg) = f\,Zg + g\,Zf$.
> $X(Y(fg)) = X(f\,Yg + g\,Yf) = f\,XYg + Xf\,Yg + g\,XYf + Xg\,Yf$.
> The products $Xf\,Yg$ and $Xg\,Yf$ change places when $X$ and $Y$ do. So they cancel in $XY - YX$.
> So $[X, Y](fg) = f\,[X, Y]g + g\,[X, Y]f$, and $[X, Y]$ is a vector field.
> Its component is its value on the coordinate $x_j$: $X(Yx_j) - Y(Xx_j) = X(Y^j) - Y(X^j)$.
n - - 2 1,3 4
F $x$ $f$ $g$
x2 $X(Y(fg)) = f\,XYg + g\,XYf$, so $XY$ itself is already a vector field. ;; Two products are missing: $\frac{d}{dx}\frac{d}{dx}$ of $x \cdot x$ is 2, not 0 ;; Second derivatives have the cross terms $Xf\,Yg$ and $Xg\,Yf$.
x3 The products $Xf\,Yg$ and $Xg\,Yf$ are 0 for all $f$ and $g$. ;; For $X = Y = \frac{d}{dx}$ and $f = g = x$ they are 1 ;; They are seldom 0, but the same two occur in $YX$.
x5 Its component is $X^jY^j - Y^jX^j$. ;; This is always 0, and brackets are not ;; The components are differentiated: $X(Y^j) - Y(X^j)$.
T The second derivatives cancel. What is left is of first order.`);
export const jacobi = P(`${XY} Z:Z|C|S|T`, t`
C $[X, [Y, Z]] + [Y, [Z, X]] + [Z, [X, Y]] = 0$ for all vector fields.
> As operators, $[X, [Y, Z]] = XYZ - XZY - YZX + ZYX$.
> Turning the letters in a circle gives $[Y, [Z, X]] = YZX - YXZ - ZXY + XZY$ and $[Z, [X, Y]] = ZXY - ZYX - XYZ + YXZ$.
> Among these 12 terms each of the 6 orders of the three letters occurs twice.
> It occurs once with plus and once with minus.
> So the sum is 0.
n - 1 2 2 3,4
x1 As operators, $[X, [Y, Z]] = XYZ - XZY + YZX - ZYX$. ;; $[X, W] = XW - WX$, and with $W = YZ - ZY$ the last two terms are $-YZX + ZYX$ ;; Put $W = YZ - ZY$ into $XW - WX$.
x3 Among these 12 terms each of the 6 orders of the three letters occurs once. ;; 12 terms and 6 orders: that can not be ;; Each order occurs twice.
x4 It occurs with the same sign both times. ;; $XYZ$ has a plus in the first sum and a minus in the third ;; The signs are opposite.
T The bracket is not associative. This identity says by how much.`);
export const relatedFields = P(`${XY} P:P|S|Q R:R|T|H F:F|\\phi|\\psi f:f|h|g`, t`
C Let $F : M \to N$. If $dF(X) = P$ and $dF(Y) = R$ at $F(p)$ for every $p$ ($X$ is related to $P$, $Y$ to $R$), then $[X, Y]$ is related to $[P, R]$.
> $X$ is related to $P$ exactly when $X(f \circ F) = (Pf) \circ F$ for all functions $f$ on $N$.
> So $X(Y(f \circ F)) = X((Rf) \circ F) = (P(Rf)) \circ F$.
> In the same way $Y(X(f \circ F)) = (R(Pf)) \circ F$.
> Subtract: $[X, Y](f \circ F) = ([P, R]f) \circ F$ for all $f$.
> So $[X, Y]$ is related to $[P, R]$.
n - 1 1 2,3 1,4
F $f$ $p$
x2 So $X(Y(f \circ F)) = (R(Pf)) \circ F$. ;; $Y$ acts first, and it becomes $R$ ;; First $R$ acts on $f$, then $P$.
x3 In the same way $Y(X(f \circ F)) = (P(Rf)) \circ F$. ;; Here $X$ acts first, and it becomes $P$ ;; The order is kept.
x4 Subtract: $[X, Y](f \circ F) = 0$ for all $f$. ;; $PR$ and $RP$ differ in general ;; Their difference is $[P, R]$.
T Brackets go along with maps. So fields tangent to a submanifold have a bracket tangent to it.`);

export const groupLaw = P('X:X|V|W|A|Y|Z|Q \\phi:\\phi|\\psi|\\chi p:p|x|q|y c:c|\\alpha|a|g b:b|\\beta|h|f s:s|r|u|v', t`
C For the flow $\phi$ of a field $X$ we have $\phi_s(\phi_t(p)) = \phi_{s+t}(p)$ whenever both sides exist.
> Let $c(s) = \phi_s(\phi_t(p))$. Then $c' = X(c)$ and $c(0) = \phi_t(p)$.
> Let $b(s) = \phi_{s+t}(p)$. Then $b' = X(b)$, as $X$ does not change with time.
> Also $b(0) = \phi_t(p)$.
> $b$ and $c$ solve the same equation and start at the same point. So $b = c$.
> With $s = -t$: the inverse of $\phi_t$ is $\phi_{-t}$, so $\phi_t$ is a diffeomorphism on to its image.
n - - 2 1,2,3 4
F $t$ $\phi$
x2 Let $b(s) = \phi_{s+t}(p)$. Then $b' = t\,X(b)$ by the chain rule. ;; The derivative of $s + t$ by $s$ is 1 ;; $b' = X(b)$.
x4 $b$ and $c$ solve the same equation. So $b = c$, wherever they start. ;; Two dots of ink in one river have different paths ;; They also start at the same point, and that is needed.
x5 With $s = \frac1t$: the inverse of $\phi_t$ is $\phi_{1/t}$. ;; $\phi_t$ followed by $\phi_{1/t}$ is $\phi_{t + 1/t}$ ;; Times add up, so go back by $-t$.
u2 that $X$ does not change with time
u4 that solutions are unique
d $X$ does not depend on time ;; $x' = @k\,t$ on $\mathbb R$ ;; $x' = @k$ on $\mathbb R$ // $x' = @k\,x$ on $\mathbb R$ // $x' = \cos @k\,x$ on $\mathbb R$ ;; With $x' = @k\,t$, starting anew at time 0 is not the same as going on: the speed depends on the clock. The other fields depend on the place only
T Wait $t$, then wait $s$: that is waiting $s + t$. It is true because the river does not change.`, K(2, 200));
export const compactComplete = P('X:X|V|W|A|Y|Z M:M|N|S|K|Q|L q:q|x|y|p U:U|B|D|H c:c|\\alpha|g|h b:b|T|r|s', t`
C On a compact manifold $M$ every integral curve of a smooth field $X$ exists for all time.
> Near each $q$ there is an open $U_q$ and an $\varepsilon_q > 0$ such that the flow exists on $U_q$ for $|t| < \varepsilon_q$.
> $M$ is compact, so finitely many $U_q$ cover it. Let $\varepsilon > 0$ be the least of their numbers.
> So from every point of $M$ the flow exists for $|t| < \varepsilon$.
> Suppose an integral curve $c$ exists only up to a finite time $b$. Start again from the point $c(b - \frac\varepsilon2)$.
> This gives a solution up to the time $b + \frac\varepsilon2$, and by uniqueness it continues $c$. Contradiction.
n - 1 2 3 4
F $t$
x1 Near each $q$ there is an open $U_q$ on which the flow exists for all time. ;; For $x^2\frac{d}{dx}$ no point but 0 has this ;; Local existence gives a short time only.
x2 The $U_q$ cover $M$. The numbers $\varepsilon_q$ are positive, so they have a positive least value $\varepsilon$, compact or not. ;; The numbers $1, \frac12, \frac13, \dots$ have none ;; Finitely many are needed, and compactness gives them.
x5 This gives a solution up to the time $b$ and never beyond. So $c$ is complete. ;; It runs for the time $\varepsilon$ from $b - \frac\varepsilon2$ on ;; It passes $b$, against the choice of $b$.
u2 that $M$ is compact
u5 that solutions are unique
d $M$ is compact ;; $@k\,x^2\frac{d}{dx}$ on $\mathbb R$ ;; $@k\sin\theta\,\frac{d}{d\theta}$ on the circle // $@k\,\frac{d}{d\theta}$ on the circle // the rotation field $@k\left(x\frac{\partial}{\partial y} - y\frac{\partial}{\partial x}\right)$ on $S^2$ ;; Solutions of $x' = @k\,x^2$ reach infinity in finite time. The circle and the sphere are compact, and there nothing can escape
T A curve can only stop by running out of the space, and a compact space has no way out.`, K(2, 200));
export const straighten = P('X:X|V|W|A|Y p:p|q|a|b F:F|G|H|E u:u|v|w|r y:y|z|s', t`
C Where a smooth field $X$ is not 0 at $p$, there are coordinates $y$ near $p$ with $X = \frac{\partial}{\partial y_1}$.
> Choose coordinates $x$ with $p = 0$ and $X(p) = \frac{\partial}{\partial x_1}$.
> Let $F(t, u)$ be the point reached from $(0, u)$, on the hyperplane $x_1 = 0$, by flowing along $X$ for the time $t$.
> At 0 the derivative of $F$ in $t$ is $X(p) = \frac{\partial}{\partial x_1}$, and $F(0, u) = (0, u)$. So $dF_0$ is the identity.
> So $F$ is invertible near 0, and $(t, u)$ are coordinates near $p$.
> $\frac{\partial F}{\partial t} = X(F)$ is what a flow means. So in these coordinates $X = \frac{\partial}{\partial t}$.
n - 1 1,2 3 2,4
F $t$ $x$ $u$
x3 $F(0, u) = (0, u)$, so $dF$ is the identity at every point $(t, u)$. ;; That is known at 0 only. Further away the flow bends the picture ;; At one point is enough.
x4 So $F$ is invertible, and $(t, u)$ are coordinates on all of $M$. ;; The inverse function theorem works near a point ;; They are coordinates near $p$.
x5 $\frac{\partial F}{\partial u} = X(F)$ is what a flow means. So in these coordinates $X = \frac{\partial}{\partial u}$. ;; $u$ names the starting point, $t$ is the time ;; The derivative by time is $X$.
u1 that $X(p) \ne 0$
u4 the inverse function theorem
d $X(p) \ne 0$ ;; $@k\left(x\frac{\partial}{\partial y} - y\frac{\partial}{\partial x}\right)$ at $(0, 0)$ ;; $@k\left(x\frac{\partial}{\partial y} - y\frac{\partial}{\partial x}\right)$ at $(1, 0)$ // $e^{@k\,x}\frac{\partial}{\partial x}$ at $(0, 0)$ // $@k\,\frac{\partial}{\partial x} + x\frac{\partial}{\partial y}$ at $(0, 0)$ ;; The rotation field stands still at its centre, and $\frac{\partial}{\partial y_1}$ is never 0. The other three are not 0 at the point
T Use the time of travel as a coordinate.`, K(2, 60));
export const movePoint = P('p:p|a|x|c q:q|b|y|z v:v|w|u|h \\rho:\\rho|\\beta|\\eta M:M|N|S B:B|D|U', t`
C In a connected manifold $M$ the flow of suitable fields, one after the other, moves any point $p$ to any other point $q$.
> Let $B$ be a ball in a chart, $B'$ a smaller one, and $\rho$ a bump that is 1 on $B'$ and 0 near the edge of $B$. For a constant $v$ the field $\rho v$, continued by 0, is smooth on $M$.
> It is 0 outside a compact set, so its flow exists for all time.
> For $p, q \in B'$ take $v = q - p$. The flow moves $p$ along the segment, where $\rho = 1$, and reaches $q$ at time 1.
> Call $p$ and $q$ equivalent if finitely many such flows move $p$ to $q$. All points near $p$ are equivalent to it, so each class is open.
> The other classes together are open too. $M$ is connected, so there is only one class.
n - 1 1,2 3 4
F $p$ $q$ $v$
x3 For $p, q \in B'$ take $v = q - p$. At time 1 the flow has moved every point of $M$ by $v$. ;; Points outside $B$ do not move at all, and near the edge they move less ;; Only the way from $p$ to $q$ has to be watched.
x4 Call $p$ and $q$ equivalent if one such flow moves $p$ to $q$. Then each class is a single ball $B'$. ;; Several balls can be used one after the other ;; Classes are open, and that is enough.
x5 The other classes together are open too. An open set with an open complement is always empty or everything. ;; In two separate discs one of them is such a set ;; This is where connected is needed.
u5 that $M$ is connected
d $M$ is connected ;; two separate spheres of radius $@k$ ;; one sphere of radius $@k$ // the plane without a disc of radius $@k$ // a torus with a tube of radius $@k$ ;; No flow leaves its component. The other three are connected
T Push with a field that lives in one small ball. Then chain the balls.`, K(2, 60));

export const lieDerivative = P(`${XY} f:f|h|g|F A:Q|G|H|K p:p|q|a`, t`
C For the flow $\phi$ of $X$, the derivative at $t = 0$ of $d\phi_{-t}(Y(\phi_t(p)))$ is $[X, Y](p)$.
> For a function $f$ let $A(t, s)$ be the vector $Y(\phi_t(p))$ applied to $f \circ \phi_{-s}$. Then $d\phi_{-t}(Y(\phi_t(p)))$ applied to $f$ is $A(t, t)$.
> By the chain rule the derivative of $A(t, t)$ at 0 is $\frac{\partial A}{\partial t} + \frac{\partial A}{\partial s}$ at $(0, 0)$.
> $A(t, 0) = (Yf)(\phi_t(p))$, so $\frac{\partial A}{\partial t} = X(Yf)(p)$.
> $f \circ \phi_{-s}$ has the $s$-derivative $-Xf$ at $s = 0$, so $\frac{\partial A}{\partial s} = -Y(Xf)(p)$.
> The sum is $X(Yf) - Y(Xf) = [X, Y]f$ at $p$.
n - 1 1 1 2,3,4
F $t$ $s$ $\phi$ $f$
x2 The derivative of $A(t, t)$ at 0 is $\frac{\partial A}{\partial t}$ at $(0, 0)$ alone, as $s = 0$ there. ;; $A(t, t)$ changes through both places: the derivative of $t \cdot t^2$ is not that of one factor ;; Both partial derivatives count.
x3 $A(t, 0) = (Yf)(\phi_t(p))$, so $\frac{\partial A}{\partial t} = Y(Xf)(p)$. ;; The function $Yf$ is differentiated along $X$ ;; $X$ acts last: $X(Yf)$.
x4 $f \circ \phi_{-s}$ has the $s$-derivative $Xf$ at $s = 0$, so $\frac{\partial A}{\partial s} = Y(Xf)(p)$. ;; It goes backwards along the flow ;; There is a minus sign.
T Carry $Y$ back along the current and see how it changes. That change is the bracket.`);
export const flowsCommute = P(`${XY} \\phi:\\phi|\\alpha|f \\psi:\\psi|\\beta|g H:H|Z|Q p:p|q|a`, t`
C The flows $\phi_t$ of $X$ and $\psi_s$ of $Y$, both complete, commute exactly when $[X, Y] = 0$.
> If they commute, $\phi_t$ sends integral curves of $Y$ to integral curves of $Y$. So $d\phi_{-t}(Y) = Y$ for all $t$, and its derivative at 0, which is $[X, Y]$, vanishes.
> Now let $[X, Y] = 0$. For a fixed $p$ put $H(t) = d\phi_{-t}(Y(\phi_t(p)))$, a curve in the one space $T_pM$.
> By the group law $H'(t) = d\phi_{-t}([X, Y](\phi_t(p)))$, which is 0 for every $t$.
> So $H$ is constant: $d\phi_{-t}(Y) = Y$ for all $t$.
> So $\phi_t$ sends integral curves of $Y$ to integral curves of $Y$. That is $\phi_t\psi_s = \psi_s\phi_t$.
n - - 2 3 4
F $t$ $s$
x3 $H'(0) = [X, Y](p) = 0$, and a curve whose derivative is 0 at time 0 is constant. ;; $t^2$ has derivative 0 at 0 and is not constant ;; The derivative must be 0 at every $t$. The group law gives that.
x4 So $H$ is constant: $d\phi_{-t}(Y) = X$ for all $t$. ;; At $t = 0$ it is $Y$ ;; A constant curve keeps its first value, $Y$.
x5 So $\phi_t$ sends each integral curve of $Y$ to itself. ;; The flow of $\frac{\partial}{\partial x}$ moves the vertical lines sideways ;; It sends one curve to another.
u3 that $[X, Y] = 0$
T Bracket 0 at every point adds up to: east then north is the same as north then east.`);
export const gapFour = P(`${XY} s:s|r|h`, t`
C In $\mathbb R^n$ go from $x$ along $X$, then $Y$, then $-X$, then $-Y$, for the time $s$ each. You arrive at $x + s^2[X, Y](x) + O(s^3)$.
> After $X$: $x_1 = x + sX + \frac12s^2DX\,X + O(s^3)$, everything taken at $x$.
> $Y(x_1) = Y + sDY\,X + O(s^2)$. After $Y$: $x_2 = x + s(X + Y) + s^2\left(\frac12DX\,X + DY\,X + \frac12DY\,Y\right) + O(s^3)$.
> $X(x_2) = X + sDX(X + Y) + O(s^2)$. After $-X$: $x_3 = x + sY + s^2\left(DY\,X - DX\,Y + \frac12DY\,Y\right) + O(s^3)$.
> $Y(x_3) = Y + sDY\,Y + O(s^2)$. After $-Y$: $x_4 = x + s^2(DY\,X - DX\,Y) + O(s^3)$.
> $DY\,X - DX\,Y = [X, Y]$.
n - 1 2 3 -
F $O$ $D$ $x$
x1 After $X$: $x_1 = x + sX + O(s^3)$, everything taken at $x$. ;; Along the way $X$ changes, and that gives $\frac12s^2DX\,X$ ;; For $X = x\frac{d}{dx}$ one arrives at $xe^s$, which has a term with $s^2$.
x2 $Y(x_1) = Y + O(s^2)$. After $Y$: $x_2 = x + s(X + Y) + s^2\left(\frac12DX\,X + \frac12DY\,Y\right) + O(s^3)$. ;; $x_1$ is at the distance $s|X|$ from $x$, so $Y$ has changed by about $sDY\,X$ ;; This change is what makes the gap.
x5 $DY\,X - DX\,Y = -[X, Y]$. ;; $[X, Y]$ has the components $X(Y^j) - Y(X^j)$, and $X(Y^j)$ is $DY\,X$ ;; The sign is plus.
T All terms of first order cancel. The first thing left is the bracket, times the area $s^2$.`);

export const frobenius = P(`X:X|V|W|A|Y D:D|E|H|P u:u|v|w|z a:a|b|c|f|g|h`, t`
C A field $D$ of $k$-dimensional planes is, near each point, tangent to a family of $k$-dimensional sheets exactly when brackets of fields in $D$ lie in $D$ (involutive).
> If there are sheets, fields in $D$ are tangent to them, and so are their brackets. So $D$ is involutive.
> Let $D$ be involutive. By row reduction it has near a point a basis $X_i = \frac{\partial}{\partial x_i} + \sum_{j>k} a_{ij}\frac{\partial}{\partial x_j}$, $i \le k$.
> $[X_i, X_l]$ has no component in the first $k$ directions, as the coefficients there are constant.
> It lies in $D$, and the only combination of the $X_i$ without such components is 0. So $[X_i, X_l] = 0$.
> So their flows commute, and flowing from the points $(0, u)$ along $X_1, \dots, X_k$ gives coordinates $(t, u)$ with $X_i = \frac{\partial}{\partial t_i}$. The sheets are $u = $ constant.
n - - 2 2,3 2,4
F $x$ $i$ $j$ $l$ $t$ $k$ $X$ $a$
x3 $[X_i, X_l] = 0$, and this is so for every basis of $D$, because its fields are independent. ;; $\frac{\partial}{\partial x}$ and $e^x\frac{\partial}{\partial y}$ are independent and their bracket is $e^x\frac{\partial}{\partial y}$ ;; For the basis chosen here the first $k$ components vanish. That is all that is known so far.
x4 It lies in $D$, so it is one of the fields $X_i$. ;; It is a combination of them, and it has no component in the first $k$ directions ;; So all coefficients of the combination are 0.
x5 The $X_i$ are independent, and flows of independent fields always commute. So there are coordinates $(t, u)$ with $X_i = \frac{\partial}{\partial t_i}$. ;; $\frac{\partial}{\partial x}$ and $x\frac{\partial}{\partial y} + \frac{\partial}{\partial z}$ are independent and have a bracket ;; It is the bracket 0 that makes them commute.
u4 that $D$ is involutive
d $D$ is involutive ;; the planes $dz = @k\,y\,dx$ ;; the planes $dz = @k\,x\,dx$ // the planes $dz = @k\,y\,dy$ // the planes $dz = @k\,dx + y\,dy$ ;; For $dz = @k\,y\,dx$ the bracket of $\frac{\partial}{\partial x} + @k\,y\frac{\partial}{\partial z}$ and $\frac{\partial}{\partial y}$ is $-@k\frac{\partial}{\partial z}$, not in the plane. The others are levels of a function
T Choose the basis cleverly, and involutive becomes commuting. Then the sheets come from flows.`, K(2, 200));
export const normalFrobenius = P(`${XY} N:N|G|Q|H|E a:a|b|c|k|s`, t`
C The planes in space perpendicular to a field $N \ne 0$ are tangent to surfaces exactly when $N \cdot \text{curl}\,N = 0$.
> Let $X, Y$ be a basis of the planes. Differentiate $N \cdot Y = 0$ along $X$ and $N \cdot X = 0$ along $Y$: $N \cdot DY\,X = -DN(X) \cdot Y$ and $N \cdot DX\,Y = -DN(Y) \cdot X$.
> Subtract: $N \cdot [X, Y] = DN(Y) \cdot X - DN(X) \cdot Y$.
> For every field $N$ in space $DN(X) \cdot Y - DN(Y) \cdot X = \text{curl}\,N \cdot (X \times Y)$.
> $X \times Y = aN$ with $a \ne 0$. So $N \cdot [X, Y] = -a\,N \cdot \text{curl}\,N$.
> So $[X, Y]$ lies in the planes exactly when $N \cdot \text{curl}\,N = 0$, and Frobenius' theorem finishes the proof.
n - 1 - 2,3 4
F $D$ $X$ $Y$
x2 Subtract: $N \cdot [X, Y] = 0$ in every case. ;; For the planes $dz = y\,dx$ it is not 0 ;; The derivatives of $N$ stay.
x4 $X \times Y = aN$ with $a \ne 0$. So $N \cdot [X, Y] = -a\,|\text{curl}\,N|$. ;; Only the part of the curl along $N$ enters ;; A dot product with $N$ is left.
x5 So $[X, Y]$ lies in the planes exactly when $\text{curl}\,N = 0$. ;; $N = (0, 0, e^x)$ has a curl, and its planes are horizontal ;; Only $N \cdot \text{curl}\,N$ has to vanish.
u5 Frobenius' theorem
T With $\omega = N \cdot dx$ this number is what chapter 8 writes as $\omega \wedge d\omega$.`);
export const contactPlanes = P(`${XY} S:S|L|H|T|E|K|G|N p:p|q|a|b|c|u|v|h`, t`
C No surface in space, however small, is tangent to the planes $dz = y\,dx$ at all of its points.
> The planes are spanned by $X = \frac{\partial}{\partial x} + y\frac{\partial}{\partial z}$ and $Y = \frac{\partial}{\partial y}$.
> $[X, Y] = -\frac{\partial}{\partial z}$.
> Suppose $S$ is such a surface. Then $X$ and $Y$ are tangent to $S$, and so is $[X, Y]$.
> So $T_pS$ contains $X$, $Y$ and $\frac{\partial}{\partial z}$. These are independent, but $T_pS$ has dimension 2. Contradiction.
n - 1 1 2,3
F $x$ $y$ $z$ $d$
x2 $[X, Y] = 0$. ;; $Y$ differentiates the coefficient $y$ of $X$ ;; $[X, Y] = -Y(y)\frac{\partial}{\partial z}$.
x3 Suppose $S$ is such a surface. Then $X$ and $Y$ are tangent to $S$, but $[X, Y]$ is never tangent to a surface to which both are tangent. ;; Two fields tangent to a surface always have a bracket tangent to it ;; Restrict both to $S$ and take the bracket there.
x4 So $T_pS$ contains $X$, $Y$ and $\frac{\partial}{\partial z}$. These are dependent, so $S$ is a plane. ;; $X$ has a part along $\frac{\partial}{\partial x}$ and $Y$ one along $\frac{\partial}{\partial y}$ ;; They are independent: three in a space of dimension 2.
T Walk forward, right, back, left inside the planes. You come back at another height.`);
export const overdetermined = P(`${XY} f:f|p|r g:g|q|h u:u|w|v`, t`
C The equations $u_x = f(x, y, u)$, $u_y = g(x, y, u)$ have a solution through each point exactly when $g_x + fg_u = f_y + gf_u$.
> The graph of a solution is a surface with the tangent vectors $X = \frac{\partial}{\partial x} + f\frac{\partial}{\partial u}$ and $Y = \frac{\partial}{\partial y} + g\frac{\partial}{\partial u}$.
> $[X, Y] = (Xg - Yf)\frac{\partial}{\partial u} = (g_x + fg_u - f_y - gf_u)\frac{\partial}{\partial u}$.
> If there is a solution through each point, $[X, Y]$ lies in the span of $X$ and $Y$. No multiple of $\frac{\partial}{\partial u}$ but 0 does. So the condition holds.
> If the condition holds, $[X, Y] = 0$, and by Frobenius' theorem there are surfaces tangent to $X$ and $Y$.
> $X$ and $Y$ are never both in a plane with $\frac{\partial}{\partial u}$, so these surfaces are graphs near each point: solutions.
n - 1 1,2 2 1,4
F $x$ $y$ $u$
x2 $[X, Y] = (Xg - Yf)\frac{\partial}{\partial u} = (g_x - f_y)\frac{\partial}{\partial u}$. ;; $X$ also moves $u$, by $f$ ;; The terms $fg_u$ and $gf_u$ are missing.
x3 If there is a solution through each point, $[X, Y]$ lies in the span of $X$ and $Y$, and it can be any multiple of $\frac{\partial}{\partial u}$. ;; $aX + bY$ has the parts $a$ and $b$ along $x$ and $y$ ;; Only the multiple 0 lies in the span.
x4 If the condition holds, $[X, Y] = 0$. So $X$ and $Y$ are multiples of each other. ;; $\frac{\partial}{\partial x}$ and $\frac{\partial}{\partial y}$ have bracket 0 ;; It means that their flows commute and sweep out surfaces.
u4 Frobenius' theorem
T Two equations for one function: $u_{xy}$ must come out the same both ways.`);
export const characteristics = P('a:a|p|r b:b|q|h u:u|v|w c:c|g|k w:Q|G|H|D L:L|K|C', t`
C Let $u$ solve $a(x, y)u_x + b(x, y)u_y = c(x, y, u)$. A curve with $x' = a$, $y' = b$, $z' = c(x, y, z)$ that starts on the graph of $u$ stays on it.
> Let $w(s) = z(s) - u(x(s), y(s))$. Then $w(0) = 0$.
> $w' = c(x, y, z) - u_xa - u_yb$, by the chain rule.
> The equation for $u$ turns this into $w' = c(x, y, z) - c(x, y, u)$.
> $c$ is smooth, so $|w'| \le L|w|$ along the curve.
> With $w(0) = 0$ this forces $w = 0$ for all $s$: $(we^{-Ls})$ can not grow, $(we^{Ls})$ can not fall.
n - 1 2 3 1,4
F $s$ $x$ $y$ $z$
x2 $w' = c(x, y, z) - u_x - u_y$, by the chain rule. ;; The curve moves with the speeds $a$ and $b$ ;; $u_x$ comes with $x' = a$ and $u_y$ with $y' = b$.
x3 The equation for $u$ turns this into $w' = c(x, y, z)$. ;; $au_x + bu_y$ is $c(x, y, u)$, not 0 ;; Subtract $c(x, y, u)$.
x4 $c$ is smooth, so $|w'| \le L$ along the curve. A function that starts at 0 and has a bounded derivative stays 0. ;; $w = s$ starts at 0 and has derivative 1 ;; The bound must be $L|w|$, which vanishes with $w$.
T Integral curves carry the solution. So an equation in two variables becomes ordinary equations along curves.`);
