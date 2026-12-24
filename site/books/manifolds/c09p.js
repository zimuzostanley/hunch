// Chapter 9: the proofs about orientation, integrals of forms and Stokes' theorem.
import { P, int, t } from './lib.js';
const K = (lo, hi) => ({ k: (r) => int(r, lo, hi) }), W = 'W:\\omega|\\mu|\\sigma|\\eta|\\tau|\\zeta', MM = 'M:M|N|X|Q|Y|P';

export const orientTop = P(`${W} ${MM} a:a|f|h|u b:b|c|g|s`, t`
C An $n$-dimensional manifold $M$ has an atlas whose changes of charts all have a positive determinant if and only if some form $W$ of degree $n$ on $M$ is 0 nowhere.
> Let such a $W$ be given. In a connected chart $W = a\,dx^1 \wedge \dots \wedge dx^n$ with a function $a$ that is 0 nowhere. So $a$ has one sign there.
> In the charts with $a < 0$ replace $x^1$ by $-x^1$. Now $a > 0$ in every chart.
> On an overlap $dy^1 \wedge \dots \wedge dy^n = J\,dx^1 \wedge \dots \wedge dx^n$ with the determinant $J$ of the change. So $J$ is the quotient of two of these positive functions, and $J > 0$.
> For the other direction let all determinants be positive. Let $w_i$ be the form $dx^1 \wedge \dots \wedge dx^n$ of chart $i$, and $b_i$ a partition of unity for the charts.
> In chart $i$ each $w_j$ is a positive multiple of $w_i$. So $\sum_j b_jw_j$ is a positive multiple of $w_i$ there. It is 0 nowhere.
n - 1 2 - 4
F $i$ $j$ $x$ $y$ $n$ $J$ $w_i$ $w_j$ $b_i$
x1 Let such a $W$ be given. In a connected chart $W = a\,dx^1 \wedge \dots \wedge dx^n$ with a function $a$ that is positive at some points and negative at others. ;; Between such points $a$ would be 0 somewhere, but $W$ is 0 nowhere ;; A continuous function without zeros on a connected set has one sign.
x2 In the charts with $a < 0$ replace all $x^i$ by $-x^i$. Now $a > 0$ in every chart. ;; In the plane two changes of sign cancel, and $a$ stays negative ;; One coordinate is enough: $dx^1$ becomes $-dx^1$.
x3 On an overlap $dy^1 \wedge \dots \wedge dy^n = J\,dx^1 \wedge \dots \wedge dx^n$ with the determinant $J$ of the change. So $J = 1$ on every overlap. ;; For $y^1 = @k\,x^1$ and all other coordinates equal we get $J = @k$ ;; Only the sign of $J$ is known.
x5 In chart $i$ each $w_j$ is equal to $w_i$. So $\sum_j b_jw_j = w_i$ there. ;; For $y^1 = @k\,x^1$ and all other coordinates equal the one form is $@k$ times the other ;; It is a multiple of $w_i$ by the determinant of the change.
d ?Which change of charts can not occur in such an atlas? ;; $(x, y) \mapsto (y, @k\,x)$ ;; $(x, y) \mapsto (-y, @k\,x)$ // $(x, y) \mapsto (-@k\,x, -y)$ // $(x, y) \mapsto (x + @k\,y, y)$ ;; $(y, @k\,x)$ has the determinant $-@k$. The others have $@k$, $@k$ and 1
u5 that the $b_i$ add up to 1 and are never negative
T A sum of positive multiples of one form is a positive multiple.`, K(2, 9));
export const boundaryOrient = P(`${MM} F:F|G|H|\\phi|\\psi|A c:c|a|b|m|k|q`, t`
C Let $M$ be a manifold with boundary, with charts into $x^1 \le 0$ whose changes all have a positive determinant. Then the changes between the charts $x^2, \dots, x^n$ of the boundary have a positive determinant too.
> Let $F = (F^1, \dots, F^n)$ be a change of charts. It carries boundary points to boundary points and inner points to inner points.
> So $F^1 = 0$ where $x^1 = 0$. So there $\frac{\partial F^1}{\partial x^j} = 0$ for $j \ge 2$.
> For $x^1 < 0$ we have $F^1 < 0$. So $c = \frac{\partial F^1}{\partial x^1} \ge 0$ where $x^1 = 0$.
> At a boundary point the first row of $dF$ is $(c, 0, \dots, 0)$. So $\det dF = c \cdot \det B$, where $B$ belongs to the change of the boundary charts.
> $\det dF > 0$ and $c \ge 0$ give $c > 0$ and $\det B > 0$.
n - 1 1 2,3 3,4
F $n$ $x$ $j$ $B$ $x^1$ $F^1$ $F^n$
x2 So $F^1 = 0$ where $x^1 = 0$. So all partial derivatives of $F^1$ are 0 there. ;; Then $\det dF$ would be 0. For the identity $\frac{\partial F^1}{\partial x^1} = 1$ ;; Only the directions along the boundary give 0.
x3 For $x^1 < 0$ we have $F^1 < 0$. So $c = \frac{\partial F^1}{\partial x^1} \le 0$ where $x^1 = 0$. ;; For the identity it is 1 ;; $F^1$ rises to 0 when $x^1$ rises to 0.
x4 At a boundary point the first column of $dF$ is $(c, 0, \dots, 0)$, and the first row can be anything. ;; $F(x, y) = (x, y + @k\,x)$ has the first column $(1, @k)$ and the first row $(1, 0)$ ;; It is the first row that has zeros.
x5 $\det dF > 0$ and $c \ge 0$ give $c = 1$ and $\det B = \det dF$. ;; For $F(x, y) = (@k\,x, y)$ we have $c = @k$ ;; Only the signs follow.
d ?Which change of charts of the half plane $x \le 0$ turns the direction of the boundary line round? ;; $(x, y) \mapsto (x, -@k\,y)$ ;; $(x, y) \mapsto (@k\,x, y)$ // $(x, y) \mapsto (x, y + @k\,x)$ // $(x, y) \mapsto (x, @k\,y)$ ;; On the line $x = 0$ the first map is $y \mapsto -@k\,y$. The others keep the direction
T The arrow that points out of $M$ comes first, and the boundary gets what is left.`, K(2, 9));
export const levelOrient = P(`${W} ${MM} N:S|L|E|C f:f|g|h|u X:U|V|Z|A p:p|q|a|s c:c|r|m`, t`
C Let $M$ be oriented by a form $W$ of degree $n$ that is 0 nowhere. If $c$ is a regular value of $f : M \to \mathbb R$, then $N = f^{-1}(c)$ is orientable.
> $df \ne 0$ on $N$. So near each point of $N$ some field has $df(X) > 0$. Glued by a partition of unity these fields give one $X$ with $df(X) > 0$ near $N$.
> At $p$ in $N$ the tangent space $T_pN$ is the kernel of $df_p$. So $X_p$ does not lie in it.
> So for a basis $v_2, \dots, v_n$ of $T_pN$ the list $X_p, v_2, \dots, v_n$ is a basis of $T_pM$.
> Since $W$ is 0 nowhere, $W(X_p, v_2, \dots, v_n) \ne 0$.
> So $\iota_XW$, restricted to $N$, is a form of degree $n - 1$ that is 0 nowhere on $N$. This orients $N$.
n - 1 2 3 4
F $n$ $v_2$ $v_n$ $v$
x2 At $p$ in $N$ the tangent space $T_pN$ is the kernel of $df_p$. So $X_p$ lies in it. ;; $df(X_p) > 0$, so $X_p$ is not in the kernel ;; $X$ points across $N$.
x3 So for a basis $v_2, \dots, v_n$ of $T_pN$ the vector $X_p$ is a sum of multiples of them. ;; $T_pN$ contains all such sums, and $df$ is 0 on each of them but not on $X_p$ ;; $X_p$ is independent of them.
x4 Since $N$ has a smaller dimension than $M$, $W(X_p, v_2, \dots, v_n) = 0$. ;; All $n$ vectors lie in $T_pM$, and they are a basis there ;; A top form gives a basis a number that is not 0.
x5 So $W$ itself, restricted to $N$, is 0 nowhere. This orients $N$. ;; $W$ has degree $n$, and in the $n - 1$ dimensions of $N$ every form of degree $n$ is 0 ;; First $X$ must be put into one place.
d ?Which surface is no regular level set of a function on $\mathbb R^3$? ;; the sphere of radius $@k$ with opposite points glued ;; a sphere of radius $@k$ // a torus with the tube radius 1 and the middle radius $@k$ // the graph of $x^2 + @k\,y^2$ ;; The glued sphere is $\mathbb RP^2$, and that is not orientable. The others have a normal that never jumps
T Put the crossing field first, then a basis of the level set.`, K(2, 9));
export const rpn = P(`a:a|s|h|A|\\alpha q:q|\\pi|r|u|p ${W} ${MM} V:\\theta|\\nu|\\rho|\\beta g:g|f|c|b`, t`
C For $n \ge 1$ the projective space $\mathbb RP^n$ is orientable if and only if $n$ is odd.
> Let $q : S^n \to \mathbb RP^n$ be the projection and $a(x) = -x$, so $q \circ a = q$. Let $W_x(v_1, \dots, v_n) = \det(x, v_1, \dots, v_n)$. This form is 0 nowhere on $S^n$.
> All $n + 1$ columns change their sign under $a$. So $a^*W = (-1)^{n+1}W$.
> If $n$ is odd, then $a^*W = W$. So $W$ comes from a form on $\mathbb RP^n$ that is 0 nowhere, and $\mathbb RP^n$ is orientable.
> Now let $n$ be even, and suppose that a form $V$ of degree $n$ on $\mathbb RP^n$ is 0 nowhere. Then $q^*V = gW$ with a function $g$ that is 0 nowhere on $S^n$.
> From $q \circ a = q$ we get $a^*(gW) = gW$. For even $n$ this says $g(-x) = -g(x)$.
> $S^n$ is connected, so $g$ takes the value 0 between $x$ and $-x$. That is a contradiction.
n - 1 2 1 2,4 4,5
F $n$ $x$ $W_x$ $v_1$ $v_n$ $v$
x2 The $n$ vectors change their sign under $a$. So $a^*W = (-1)^nW$. ;; The point $x$ in the first column changes its sign too ;; There are $n + 1$ columns.
x3 If $n$ is even, then $a^*W = W$. So $W$ comes from a form on $\mathbb RP^n$ that is 0 nowhere, and $\mathbb RP^n$ is orientable. ;; For even $n$ the sign $(-1)^{n+1}$ is $-1$ ;; That works for odd $n$.
x4 Now let $n$ be even, and suppose that a form $V$ of degree $n$ on $\mathbb RP^n$ is 0 nowhere. Then $q^*V = gW$ with a function $g$ that is 0 on some equator. ;; $q$ is a local diffeomorphism, so $q^*V$ is 0 nowhere ;; $g$ has no zeros.
x5 From $q \circ a = q$ we get $a^*(gW) = gW$. For even $n$ this says $g(-x) = g(x)$. ;; $a^*(gW) = (g \circ a)\,a^*W = -(g \circ a)\,W$ for even $n$ ;; $g$ changes its sign.
d ?For which of these spaces $M$ is there an orientation $g$? ;; $\mathbb RP^{@m}$ ;; $\mathbb RP^{@k}$ // $\mathbb RP^{@k} \times S^{@m}$ // $\mathbb RP^{@k} \times \mathbb R$ ;; $@m$ is odd and $@k$ is even. A product with a space that is not orientable is not orientable
T Forms on the quotient are the forms on the sphere that $a$ keeps.`, { k: (r) => 2 * int(r, 1, 24), m: (r) => 2 * int(r, 1, 24) + 1 });
export const doubleCover = P(`${MM}|S|H D:D|E|Z|G p:p|q|a|x|y|z o:o|s|e|u|w|c U:U|V|O|B|W L:L|C|A|K`, t`
C Let $M$ be connected, and $D$ the set of all pairs $(p, o)$ of a point $p$ and an orientation $o$ of $T_pM$. Then $D$ is an oriented manifold, and it is connected if and only if $M$ is not orientable.
> Over a connected chart $U$ the pairs form two copies of $U$: one with the orientation of the coordinates, one with the opposite one. This makes $D$ a manifold and $(p, o) \mapsto p$ a local diffeomorphism.
> So the tangent space of $D$ at $(p, o)$ is a copy of $T_pM$. Orient it by $o$. This orients $D$.
> If $M$ has an orientation $o_p$ at each $p$, then the sets of all $(p, o_p)$ and of all $(p, -o_p)$ are open, disjoint, and fill $D$. So $D$ is not connected.
> If $D$ is not connected, then each component covers all of $M$. Two points lie over $p$, so a component $L$ has just one of them.
> So $L \to M$ is a diffeomorphism. $L$ is oriented as a part of $D$, so $M$ is orientable.
n - 1 1 1 2,4
F $p$ $o$ $o_p$
x1 Over a connected chart $U$ the pairs form one copy of $U$, with the orientation of the coordinates. This makes $D$ a manifold and $(p, o) \mapsto p$ a diffeomorphism. ;; Each tangent space has two orientations, and both belong to $D$ ;; The projection is two to one.
x3 If $M$ has an orientation $o_p$ at each $p$, then $D$ is connected, because $M$ is connected. ;; For $M = \mathbb R$ the pairs form two lines, one for each direction ;; An orientation splits $D$ into two parts.
x4 If $D$ is not connected, then each component covers one half of $M$. ;; A curve in $M$ can be followed in the cover from any point over its start, so a component reaches every $p$ ;; Each component covers all of $M$.
x5 So $L \to M$ is two to one. $L$ is oriented as a part of $D$, so $M$ is orientable. ;; Then $L$ would hold both points over each $p$, and $D$ would be connected ;; It is one to one.
d ?For which $M$ is $D$ connected? ;; a band with $@m$ half-turns ;; a band with $@k$ half-turns // a sphere with $@k$ holes // a torus with $@m$ holes ;; An odd number of half-turns brings an orientation back reversed. The other surfaces are orientable, so $D$ falls into two copies
T Following an orientation along curves is the same as walking in $D$.`, { k: (r) => 2 * int(r, 1, 20), m: (r) => 2 * int(r, 1, 20) + 1 });
export const simplyOriented = P(`${MM}|S|H|L|D p:p|a|x|m|r|v q:q|b|y|n|z|w c:c|\\gamma|\\alpha|\\sigma|\\beta|\\delta o:o|s|e|u`, t`
C A connected manifold $M$ on which every loop can be shrunk to a point is orientable.
> Choose $p$ and an orientation $o$ of $T_pM$. Along a curve $c$ from $p$ it can be carried on, from chart to chart: within a connected chart the coordinates compare the orientations at all points.
> If a curve is moved a little and its ends are kept, the same charts serve. So the same orientation arrives at its end.
> So along homotopic curves with the same ends the same orientation arrives.
> Let $c$ and $c'$ run from $p$ to $q$. The loop $c$, then $c'$ backwards, can be shrunk. So $c$ and $c'$ are homotopic with fixed ends.
> So the orientation that arrives at $q$ depends on $q$ only. In a chart round $q$ it agrees with that of nearby points. So $M$ is oriented.
n - 1 2 1 3,4
F $c'$
x2 If a curve is moved a little and its ends are kept, the opposite orientation can arrive at its end. ;; The same charts serve for both curves, and in a chart the comparison does not depend on the curve ;; A small motion changes nothing.
x3 So on every manifold the same orientation arrives along any two curves with the same ends. ;; On a Möbius band a curve once round the middle brings back the opposite orientation, and standing still does not ;; This is known only for homotopic curves.
x4 Let $c$ and $c'$ run from $p$ to $q$. The loop $c$, then $c'$ backwards, can be shrunk. So $c = c'$ up to the speed. ;; On the sphere there are many half great circles from one pole to the other ;; They are homotopic, not equal.
x5 So the orientation that arrives at $q$ depends on $q$ only. So $M$ has exactly one orientation. ;; Starting with the opposite orientation at $p$ gives another one ;; What follows is that $M$ is orientable. It then has two orientations.
d every loop can be shrunk ;; a band with $@m$ half-turns ;; a torus with $@m$ holes // a band with $@k$ half-turns // a sphere with $@m$ holes ;; An odd number of half-turns brings an orientation back reversed. The other three have loops that can not be shrunk, but they are orientable all the same
T Carry an orientation about. Only a loop that can not be shrunk could bring it back reversed.`, { k: (r) => 2 * int(r, 1, 20), m: (r) => 2 * int(r, 1, 20) + 1 });

export const integralDefined = P(`${W} ${MM} f:f|h|u|v g:g|q|p|k b:b|a|r c:c|s|e|m`, t`
C Let $W$ be a top form with compact support on an oriented $M$, and $b_i$ a partition of unity for charts of the orientation. Then $\sum_i \int b_iW$ depends on no choice.
> First let $W$ be 0 outside a compact part of the overlap of two charts $x$ and $y$. There $W = f\,dx^1 \wedge \dots \wedge dx^n = g\,dy^1 \wedge \dots \wedge dy^n$ with $f = gJ$, where $J$ is the determinant of the change.
> The rule for a change of variables says $\int g\,dy^1 \cdots dy^n = \int g\,|J|\,dx^1 \cdots dx^n$.
> Both charts belong to the orientation, so $|J| = J$ and $g\,|J| = f$. So both charts give the same number.
> Let $c_j$ be another partition of unity. It adds up to 1, so $\int b_iW = \sum_j \int c_jb_iW$.
> Each $\int c_jb_iW$ may be computed in either chart. So $\sum_i \int b_iW = \sum_{i, j} \int c_jb_iW = \sum_j \int c_jW$.
n - 1 1,2 - 3,4
F $n$ $i$ $j$ $x$ $y$ $J$ $b_i$ $c_j$
x2 The rule for a change of variables says $\int g\,dy^1 \cdots dy^n = \int g\,dx^1 \cdots dx^n$. ;; For $y = @k\,x$ on the line a unit of $x$ covers $@k$ units of $y$ ;; The factor $|J|$ is missing.
x3 Both charts belong to the orientation, so $J = 1$ and $f = g$. So both charts give the same number. ;; For $y = @k\,x$ we have $J = @k$ ;; Only $J > 0$ is known, and that is enough.
x4 Let $c_j$ be another partition of unity. Each $c_j$ is 1, so $\int b_iW = \int c_jb_iW$ for each $j$. ;; Only the sum of the $c_j$ is 1. Far from chart $j$ the function $c_j$ is 0 ;; The terms have to be added over $j$.
x5 Each $\int c_jb_iW$ may be computed in either chart. So $\sum_i \int b_iW = \sum_i \int c_ib_iW = \sum_i \int c_iW$. ;; The mixed terms $\int c_jb_iW$ with $i \ne j$ are missing ;; The sum runs over all pairs.
d the support is compact ;; $@k\,dx$ on $\mathbb R$ ;; $@k\,d\theta$ on the circle // $@k\,dx \wedge dy$ on the torus $\mathbb R^2/\mathbb Z^2$ // $@k\,b(x)\,dx$ on $\mathbb R$ with a bump function $b$ ;; Over $\mathbb R$ the sum for $@k\,dx$ has infinitely many terms and grows without bound. The others have compact support
T Two charts agree because $J > 0$, two partitions because each adds up to 1.`, K(2, 9));
export const diffeoIntegral = P(`F:F|G|H|\\phi ${MM} N:S|L|E|R ${W} f:f|h|u|g`, t`
C Let $F : M \to N$ be a diffeomorphism of connected oriented manifolds and $W$ a top form with compact support on $N$. Then $\int_M F^*W = \pm\int_N W$, with plus if $F$ keeps the orientation.
> By a partition of unity it is enough to let $W$ be 0 outside a compact part of one connected chart $y$ of the orientation of $N$.
> $F$ is a diffeomorphism, so $x = y \circ F$ is a chart of $M$. It belongs to the orientation of $M$ exactly if $F$ keeps the orientation.
> $F^*(dy^i) = d(y^i \circ F) = dx^i$. So $W = f(y)\,dy^1 \wedge \dots \wedge dy^n$ is pulled back to $f(x)\,dx^1 \wedge \dots \wedge dx^n$.
> In these charts both integrals are the integral of the same function $f$ of $n$ numbers.
> If the chart $x$ belongs to the orientation of $M$, then $\int_M F^*W = \int_N W$. If not, the left side gets a minus sign.
n - 1 2 3 2,4
F $n$ $i$ $x$ $y$ $x^i$ $y^i$
x2 $F$ is a diffeomorphism, so $x = y \circ F$ is a chart of $M$, and it always belongs to the orientation of $M$. ;; For $F(x) = -x$ on the line it is the opposite one ;; It depends on $F$.
x3 If $F$ reverses the orientation, then $F^*(dy^1) = d(y^1 \circ F) = -dx^1$. So $W = f(y)\,dy^1 \wedge \dots \wedge dy^n$ is pulled back to $-f(x)\,dx^1 \wedge \dots \wedge dx^n$. ;; $x = y \circ F$ by definition, whatever $F$ does to the orientation ;; $F^*(dy^i) = dx^i$ always. The sign comes in only when the chart $x$ is compared with the orientation of $M$.
x4 In these charts the two integrals differ by the volume of $M$. ;; The same function is integrated over the same part of $\mathbb R^n$ ;; They are equal.
x5 So $\int_M F^*W = \int_N W$ for every diffeomorphism $F$. ;; For $F(x) = -x$ and $W = b(x)\,dx$ we get $F^*W = -b(-x)\,dx$, and the integral changes its sign ;; If $F$ reverses the orientation, there is a minus sign.
d $F$ is injective ;; $F(z) = z^{@k}$ on the unit circle ;; $F(z) = \frac{1}{z}$ on the unit circle // $F(z) = e^{@k i}z$ on the unit circle // $F(x) = @k\,x$ on $\mathbb R$ ;; $z^{@k}$ goes $@k$ times round, so $\int F^*W = @k\int W$. The others are diffeomorphisms
T Use $F$ itself to carry the chart over. Then nothing is left to compute.`, K(2, 9));

export const stokes = P(`${MM} ${W} f:f|a|u|h b:b|c|g|s`, t`
C Let $M$ be an oriented $n$-dimensional manifold with boundary and $W$ a smooth form of degree $n - 1$ with compact support. Then $\int_M dW = \int_{\partial M} W$.
> Both sides are linear in $W$, and $W = \sum_i b_iW$ for a partition of unity $b_i$. So let $W$ be 0 outside a compact part of one chart, with values in $\mathbb R^n$ or in $x^1 \le 0$.
> Let $m_i$ be $(-1)^{i-1}$ times the product of all $dx^j$ with $j \ne i$. Write $W = \sum_i f_im_i$. Then $dW = \sum_i \frac{\partial f_i}{\partial x^i}\,dx^1 \wedge \dots \wedge dx^n$.
> For a direction $x^i$ that runs over all of $\mathbb R$, integrate along $x^i$ first: $\int \frac{\partial f_i}{\partial x^i}\,dx^i = 0$, since $f_i$ is 0 far out.
> In $x^1 \le 0$ the direction $x^1$ gives $\int_{-\infty}^0 \frac{\partial f_1}{\partial x^1}\,dx^1 = f_1(0, x^2, \dots, x^n)$.
> So $\int_M dW$ is the integral of $f_1(0, x^2, \dots, x^n)$ over $\mathbb R^{n-1}$, or 0 for a chart without boundary.
> On the boundary $dx^1 = 0$, so there $W = f_1\,dx^2 \wedge \dots \wedge dx^n$, and $x^2, \dots, x^n$ belong to its orientation. So $\int_{\partial M} W$ is the same number.
n - 1 1,2 1,2 3,4 2,5
F $n$ $i$ $j$ $x$ $m_i$ $f_i$ $f_1$ $x^i$ $x^1$ $x^2$ $x^n$ $x^j$ $b_i$
x2 Let $m_i$ be $(-1)^{i-1}$ times the product of all $dx^j$ with $j \ne i$. Write $W = \sum_i f_im_i$. Then $dW = \sum_i (-1)^{i-1}\frac{\partial f_i}{\partial x^i}\,dx^1 \wedge \dots \wedge dx^n$. ;; Moving $dx^i$ to its place gives the sign $(-1)^{i-1}$ once more, and the two cancel ;; All signs are plus.
x3 For a direction $x^i$ that runs over all of $\mathbb R$, integrate along $x^i$ first: $\int \frac{\partial f_i}{\partial x^i}\,dx^i = f_i(0)$. ;; It is the difference of the values far out on both sides, and both are 0 ;; Such directions give nothing.
x4 In $x^1 \le 0$ the direction $x^1$ gives $\int_{-\infty}^0 \frac{\partial f_1}{\partial x^1}\,dx^1 = 0$, since $f_1$ is 0 far out. ;; At the upper end $x^1 = 0$ the function need not be 0: there is the boundary ;; The value at the upper end stays.
x6 On the boundary all $dx^i$ are 0, so $W = 0$ there. ;; Only $x^1$ is constant on the boundary. The other coordinates move ;; Only $dx^1$ is 0 there.
d the support is compact ;; $M = (-\infty, 0]$ with $W = @k$ ;; $M = [0, @k]$ with $W = x$ // the disc of radius $@k$ with $W = x\,dy$ // $M = (-\infty, 0]$ with $W = @k\,b(x)$ for a bump $b$ ;; For the constant $@k$ we have $dW = 0$, but the boundary point gives $@k$. In the others all goes well
d $W$ is smooth on all of $M$ ;; the disc of radius $@k$ with $W = d\theta$ ;; the disc of radius $@k$ with $W = x\,dy$ // the ring $1 \le |p| \le @k$ with $W = d\theta$ // the disc of radius $@k$ with $W = r^2\,d\theta$ ;; $d\theta$ has no value at the centre. There $dW = 0$ elsewhere, but the circle gives $2\pi$. In the ring the two circles cancel
T It is the fundamental theorem of calculus in one direction. The other directions give 0.`, K(2, 9));
export const fluxAndCurl = P(`F:F|G|E|H ${MM} S:S|C|D|T N:\\nu|m|n|e|u|k`, t`
C In space, with unit normals $N$: $\int_M \text{div}\,F = \int_{\partial M} F \cdot N\,dA$ for compact regions $M$, and $\int_S \text{curl}\,F \cdot N\,dA = \oint_{\partial S} F \cdot ds$ for compact surfaces $S$.
> On a surface with the unit normal $N$ the area form is $dA(v, w) = \det(N, v, w)$.
> Let $F_2(v, w) = \det(F, v, w)$. The part of $F$ along the surface lies in one plane with $v$ and $w$ and gives 0. So $F_2 = (F \cdot N)\,dA$ on the surface.
> $d(F_2) = (\text{div}\,F)\,dx \wedge dy \wedge dz$. So Stokes' theorem for $M$ gives the first claim.
> Let $F_1(v) = F \cdot v$. Then $d(F_1) = (\text{curl}\,F)_2$, and on $S$ this is $(\text{curl}\,F \cdot N)\,dA$.
> $\int_{\partial S} F_1$ adds up $F \cdot c'$ along the boundary curve $c$. So Stokes' theorem for $S$ gives the second claim.
n - 1 2 2 4
F $v$ $w$ $x$ $y$ $z$ $F_1$ $F_2$ $c$
x2 Let $F_2(v, w) = \det(F, v, w)$. So $F_2 = |F|\,dA$ on the surface. ;; A field that runs along the surface sends nothing through it, but $|F| > 0$ ;; Only the part along $N$ counts.
x3 $d(F_2) = (\text{curl}\,F)_2$. So Stokes' theorem for $M$ gives the first claim. ;; $F_2$ has degree 2, so $d(F_2)$ has degree 3 ;; It is the divergence times the volume form.
x4 Let $F_1(v) = F \cdot v$. Then $d(F_1) = (\text{div}\,F)\,dx \wedge dy \wedge dz$. ;; $d$ raises the degree 1 to 2, not to 3 ;; It is the form $G_2$ of the field $G = \text{curl}\,F$.
x5 $\int_{\partial S} F_1$ adds up the part of $F$ at right angles to the boundary curve. So Stokes' theorem for $S$ gives the second claim. ;; $F_1$ eats the velocity of the curve and gives $F \cdot c'$, the part along the curve ;; It is the part along the curve.
d ?Which field has flux 0 through every closed surface? ;; $(@k\,y, z, x)$ ;; $(@k\,x, y, z)$ // $(x, @k\,y, 0)$ // $(0, y, @k\,z)$ ;; Its divergence is 0. The others have a constant positive divergence
T Turn the field into a form of degree 2 or 1. The rest is one theorem.`, K(2, 9));

export const noRetraction = P(`${MM} r:r|f|g|h|q|\\rho|\\phi|p ${W}`, t`
C Let $M$ be a compact oriented manifold with a nonempty boundary. There is no smooth map $r : M \to \partial M$ with $r(x) = x$ for all $x$ in $\partial M$.
> Let $n$ be the dimension of $M$ and $W$ a volume form of $\partial M$ with its orientation. Then $\int_{\partial M} W > 0$.
> $dW$ has degree $n$ on the $(n-1)$-dimensional $\partial M$. So $dW = 0$.
> Suppose there is such an $r$. Then $r^*W$ is a form of degree $n - 1$ on $M$, with $d(r^*W) = r^*(dW) = 0$.
> On $\partial M$ the map $r$ is the identity. So $r^*W = W$ there.
> By Stokes' theorem $0 = \int_M d(r^*W) = \int_{\partial M} r^*W = \int_{\partial M} W$, a contradiction.
n - 1 2 3 1,3,4
F $x$ $n$
x2 $dW$ is a form of degree $n$. So it is a volume form of $M$. ;; $W$ lives on $\partial M$ only, and there a form of degree $n$ is 0 ;; $dW = 0$.
x3 Suppose there is such an $r$. Then $r^*W$ is a form of degree $n - 1$ on $M$, with $d(r^*W) = \det(dr)\,W$. ;; $dr$ is no square matrix, and $d$ commutes with pulling back ;; $d(r^*W) = r^*(dW) = 0$.
x4 On $\partial M$ the map $r$ is the identity. So $r^*W = 0$ there. ;; The identity pulls every form back to itself ;; $r^*W = W$ there.
x5 By Stokes' theorem $\int_M r^*W = \int_{\partial M} d(r^*W) = 0$, a contradiction. ;; The derivative $d$ stands on the side of $M$, not of the boundary ;; $\int_M d(r^*W) = \int_{\partial M} r^*W$.
d $M$ is compact ;; $M = [@k, \infty)$ ;; $M = [0, @k]$ // the solid ball of radius $@k$ // the band $S^1 \times [0, @k]$ ;; $r(x) = @k$ sends $[@k, \infty)$ to its only boundary point. The other three are compact
T The boundary would carry an integral that Stokes' theorem makes 0.`, K(2, 9));
export const notExact = P(`${MM} ${W} e:\\theta|\\alpha|\\beta|\\lambda g:g|f|h|u`, t`
C Let $M$ be a compact oriented manifold of dimension $n \ge 1$ without boundary. Then no volume form $W$ is a $de$, and every form $de$ of degree $n$ is 0 somewhere.
> In charts of the orientation $W$ has a positive coefficient. So $\int_M W > 0$.
> If $W = de$, then $\int_M W = \int_{\partial M} e = 0$ by Stokes' theorem, since $\partial M$ is empty.
> These two can not both hold. So $W$ is no $de$.
> Let now $e$ be any form of degree $n - 1$ and write $de = gW$. If $g$ had no zero, it would have one sign on a component $C$ of $M$.
> Then $de$ or $-de = d(-e)$ would be a volume form of $C$, against the first part. So $g$ has a zero.
n - - 1,2 - 3,4
F $n$ $C$
x1 $M$ has no boundary. So $\int_M W = 0$ for every volume form $W$. ;; The sphere has no boundary, and its area is not 0 ;; A volume form has a positive integral.
x2 If $W = de$, then $\int_M W = \int_M e = 0$ by Stokes' theorem, since $\partial M$ is empty. ;; $e$ has degree $n - 1$ and can not be integrated over $M$ ;; It is $\int_{\partial M} e$ that stands on the other side, and $\partial M$ is empty.
x4 Let now $e$ be any form of degree $n - 1$ and write $de = gW$. If $g$ had no zero, it would be constant. ;; $2 + \cos\theta$ on the circle has no zero and is not constant ;; It has one sign on a component, no more.
x5 Then $de$ would be 0 on all of $C$, against the first part. So $g$ has a zero. ;; $g$ has no zero on $C$ by assumption, so $de$ is 0 nowhere there ;; It would be a volume form, up to the sign.
d $M$ is compact ;; $W = @k\,dx$ on $\mathbb R$ ;; $W = @k\,d\theta$ on the circle // the area form of a sphere of radius $@k$ // the area form of the torus $\mathbb R^2/@k\mathbb Z^2$ ;; $@k\,dx = d(@k\,x)$. The others live on compact manifolds without boundary
d $M$ has no boundary ;; $W = @k\,dx \wedge dy$ on the closed unit disc ;; $W = @k\,d\theta$ on the circle // the area form of a sphere of radius $@k$ // the area form of the torus $\mathbb R^2/@k\mathbb Z^2$ ;; $@k\,dx \wedge dy = d(@k\,x\,dy)$. The others have no boundary
T For functions on a circle this says: a derivative has a zero, since the function comes back.`, K(2, 9));

export const cauchy = P(`f:f|g|h|F ${MM} a:a|b|p|c e:\\varepsilon|\\delta|r|s`, t`
C Let $f$ be holomorphic near a compact region $M$ of the plane with smooth boundary, and $a$ inside $M$. Then $\oint_{\partial M} f\,dz = 0$ and $\oint_{\partial M} \frac{f(z)}{z - a}\,dz = 2\pi i\,f(a)$.
> $dz = dx + i\,dy$. So $d(f\,dz) = (f_x\,dx + f_y\,dy) \wedge (dx + i\,dy) = (i f_x - f_y)\,dx \wedge dy$.
> The equations of Cauchy and Riemann say $f_y = i f_x$. So $d(f\,dz) = 0$.
> By Stokes' theorem $\oint_{\partial M} f\,dz = \int_M d(f\,dz) = 0$. This is the first claim.
> $\frac{f(z)}{z - a}$ is holomorphic outside $a$. Cut out a disc of radius $e$ about $a$. By the first claim the integral over $\partial M$ equals the one over the small circle.
> On $z = a + e\,\text{cis}\,t$ we have $\frac{dz}{z - a} = i\,dt$. So the integral is $\int_0^{2\pi} i\,f(z)\,dt$, and for $e \to 0$ it tends to $2\pi i\,f(a)$.
n - 1 2 3 4
F $x$ $y$ $z$ $t$ $i$ $f_x$ $f_y$
x1 $dz = dx + i\,dy$. So $d(f\,dz) = (f_x\,dx + f_y\,dy) \wedge (dx + i\,dy) = (i f_x + f_y)\,dx \wedge dy$. ;; $dy \wedge dx = -dx \wedge dy$, so the second term gets a minus sign ;; The coefficient is $i f_x - f_y$.
x2 The equations of Cauchy and Riemann say $f_y = -i f_x$. So $d(f\,dz) = 2i f_x\,dx \wedge dy$. ;; For $f(z) = z$ we have $f_x = 1$ and $f_y = i$ ;; They say $f_y = i f_x$.
x4 $\frac{f(z)}{z - a}$ is holomorphic outside $a$. So the integral over $\partial M$ is 0 by the first claim. ;; For $f = 1$ and a circle about $a$ it is $2\pi i$ ;; The point $a$ must be cut out, and the small circle is a second part of the boundary.
x5 On $z = a + e\,\text{cis}\,t$ we have $\frac{dz}{z - a} = ie\,dt$. So the integral tends to 0 for $e \to 0$. ;; $dz$ and $z - a$ both have the factor $e$, and it cancels ;; $\frac{dz}{z - a} = i\,dt$ for every $e$.
d $f$ is holomorphic ;; $f(z) = @k\,\bar z$ ;; $f(z) = @k\,z^2$ // $f(z) = z^{@k}$ // $f(z) = \sin(@k\,z)$ ;; $d(@k\,\bar z\,dz) = 2 \cdot @k\,i\,dx \wedge dy$, so the first integral is $2 \cdot @k\,i$ times the area. The others are holomorphic
T Here $\text{cis}\,t = \cos t + i\sin t$. Holomorphic means that $f\,dz$ is closed.`, K(2, 9));
export const ballArea = P('V:V|v|B|b A:A|S|s|a X:X|Y|Z|U W:\\omega|\\mu|\\sigma|\\eta r:r|s|q', t`
C Let $V_n$ be the volume of the unit ball in $\mathbb R^n$ and $A_n$ the $(n-1)$-dimensional volume of the sphere round it. Then $A_n = nV_n$, and $V_n = \frac{2\pi}{n}V_{n-2}$ for $n \ge 3$.
> Let $X$ be the field with $X(x) = x$ and $W = \iota_X\text{vol}$. Then $dW = (\text{div}\,X)\,\text{vol} = n\,\text{vol}$.
> On the unit sphere $X$ is the outer unit normal. So $W$ is the volume form of the sphere there.
> Stokes' theorem gives $A_n = \int_{S^{n-1}} W = n\int_{|x| \le 1} \text{vol} = nV_n$.
> Now use polar coordinates in the first two coordinates. Over each point at the distance $r$ lies a ball of dimension $n - 2$ and radius $\sqrt{1 - r^2}$.
> So $V_n = \int_0^1 2\pi r\,V_{n-2}\,(1 - r^2)^{\frac{n-2}{2}}\,dr = \frac{2\pi}{n}V_{n-2}$.
n - 1 1,2 - 4
F $n$ $x$ $V_n$ $A_n$ $V_{n-2}$
x1 Let $X$ be the field with $X(x) = x$ and $W = \iota_X\text{vol}$. Then $dW = (\text{div}\,X)\,\text{vol} = \text{vol}$. ;; Each of the $n$ coordinates adds 1 to the divergence ;; $\text{div}\,X = n$.
x2 On the unit sphere $X$ has constant length. So $W = 0$ there. ;; $W$ gives the volume of the box of $X$ and $n - 1$ arrows along the sphere, and $X$ stands at right angles to them ;; $W$ is the volume form of the sphere.
x4 Now use polar coordinates in the first two coordinates. Over each point at the distance $r$ lies a ball of dimension $n - 2$ and radius $1 - r$. ;; The squares are added: $r^2$ and the square of the rest are together at most 1 ;; The radius is $\sqrt{1 - r^2}$.
x5 So $V_n = \int_0^1 V_{n-2}\,(1 - r^2)^{\frac{n-2}{2}}\,dr$. ;; Many points have the distance $r$: they form a circle of length $2\pi r$ ;; The factor $2\pi r$ is missing.
T For $n = 3$ this gives $V_3 = \frac{2\pi}{3} \cdot 2$ and $A_3 = 4\pi$.`);
export const hopfNumber = P('f:f|g|h|u W:\\omega|\\mu|\\sigma|\\eta a:\\alpha|\\lambda|\\rho b:\\beta|\\kappa|\\nu g:q|s|v|w', t`
C Let $f : S^3 \to S^2$ be smooth and $W$ a form of degree 2 on $S^2$ with $\int W = 1$. If $f^*W = da$, then $\int_{S^3} a \wedge da$ does not depend on the choice of $a$.
> Let also $f^*W = db$. Then $d(b - a) = 0$.
> On $S^3$ every loop can be shrunk. So the integral of the closed $b - a$ over a curve depends on its ends only, and $b - a = dg$ for a function $g$.
> So $b \wedge db - a \wedge da = (b - a) \wedge da = dg \wedge da = d(g\,da)$.
> $S^3$ is compact and has no boundary. So $\int_{S^3} d(g\,da) = 0$ by Stokes' theorem.
> So $\int_{S^3} b \wedge db = \int_{S^3} a \wedge da$.
n - 1 1,2 3 3,4
F $f$
x1 Let also $f^*W = db$. Then $b = a$. ;; $a$ and $a + dg$ have the same derivative ;; Only $d(b - a) = 0$ follows.
x2 On $S^3$ every loop can be shrunk. So the closed form $b - a$ is 0. ;; $dg$ is closed for every function $g$, and need not be 0 ;; It is some $dg$.
x3 So $b \wedge db - a \wedge da = (b - a) \wedge (db - da) = 0$. ;; $db = da$, so the difference is $(b - a) \wedge da$, and this need not be 0 at each point ;; It is $d(g\,da)$.
x4 $S^3$ is compact and has no boundary. So $\int_{S^3} g\,da = 0$ by Stokes' theorem. ;; $g\,da$ has degree 2 and can not be integrated over $S^3$ ;; It is the integral of $d(g\,da)$ that is 0.
u4 that $S^3$ has no boundary
T The number is the Hopf invariant of $f$. It changes neither with $a$ nor when $f$ is deformed.`);
