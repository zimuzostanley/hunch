// Chapter 8: the proofs about covectors, tensors, forms, the derivative d and Cartan's formula.
import { P, int, t } from './lib.js';
const K = (lo, hi) => ({ k: (r) => int(r, lo, hi) }), W = 'w:\\omega|\\alpha|\\eta|\\beta', XY = 'X:X|V|A|U Y:Y|W|B|D';

export const dualBasis = P('M:M|N|Q p:p|q|a f:f|g|h W:\\omega|\\alpha|\\eta a:a|b|c|s c:c|m|r', t`
C In a chart of $M$ the covectors $dx^1, \dots, dx^n$ form a basis of the covectors at $p$, and $df = \sum_i \frac{\partial f}{\partial x^i}\,dx^i$.
> The arrows $\partial_1, \dots, \partial_n$ along the coordinates form a basis of $T_pM$.
> $dx^i(\partial_j) = \frac{\partial x^i}{\partial x^j}$, which is 1 for $i = j$ and 0 otherwise.
> If $\sum_i c_i\,dx^i = 0$, then its value $c_j$ on $\partial_j$ is 0 for each $j$. So the $dx^i$ are independent.
> For a covector $\omega$ let $a_i = \omega(\partial_i)$. Then $\omega$ and $\sum_i a_i\,dx^i$ agree on each $\partial_j$, so they are equal.
> For $\omega = df$ the numbers are $a_i = df(\partial_i) = \frac{\partial f}{\partial x^i}$.
n - - 2 1,2 4
F $i$ $j$ $c_i$ $c_j$ $\partial_j$ $\partial_i$ $x^i$
x2 $dx^i(\partial_j) = 1$ for all $i$ and $j$. ;; Going along $\partial_2$ the coordinate $x^1$ does not change, so $dx^1(\partial_2) = 0$ ;; It is 1 for $i = j$ and 0 otherwise.
x3 If $\sum_i c_i\,dx^i = 0$, then only the sum of the $c_i$ is 0. So the $dx^i$ are dependent. ;; The value on $\partial_j$ is the single number $c_j$ ;; So each $c_j$ is 0 by itself.
x4 For a covector $\omega$ let $a_i = \omega(\partial_i)$. Then $\omega = \sum_i a_i\,\partial_i$. ;; The right side is an arrow, not a covector ;; A covector is a sum of the $dx^i$.
x5 For $\omega = df$ the numbers are $a_i = \frac{\partial x^i}{\partial f}$. ;; For $f = @k\,x^1$ we have $df(\partial_1) = @k$, not $\frac{1}{@k}$ ;; $df(\partial_i)$ is how fast $f$ grows along $\partial_i$.
u4 that a covector is known when its values on a basis are known
T A covector is known by its values on the coordinate arrows.`, K(2, 9));
export const covectorChange = P('a:a|b|c|p v:v|w|x|u J:J|A|B|C', t`
C If the components of arrows change by $v' = Jv$ with an invertible matrix $J$, then those of covectors, written as columns, change by $a' = (J^T)^{-1}a$.
> A covector gives an arrow the number $a^Tv$. It does not depend on the chart: $a'^Tv' = a^Tv$.
> Put in $v' = Jv$. Then $a'^TJv = a^Tv$ for every $v$.
> Two rows that give the same number with every column are equal. So $a'^TJ = a^T$.
> Transpose both sides: $J^Ta' = a$.
> With $J$ also $J^T$ is invertible. So $a' = (J^T)^{-1}a$.
n - 1 2 3 4
F $a$ $v$ $a'$ $v'$
x1 A covector gives an arrow the number $a^Tv$, and in the new chart this number is multiplied by $\det J$. ;; The number of lines that an arrow crosses is counted without any chart ;; The number is the same in both charts.
x2 Put in $v = Jv'$. Then $a'^Tv' = a^TJv'$ for every $v'$. ;; The rule was $v' = Jv$, and $v = J^{-1}v'$ ;; The new components are $J$ times the old ones.
x4 Transpose both sides: $Ja' = a$. ;; Each factor of a product is transposed, so $J$ becomes $J^T$ ;; $(a'^TJ)^T = J^Ta'$.
x5 So $a' = Ja$, the same rule as for arrows. ;; For $J = @k I$ arrows get components $@k$ times as large, and covectors $@k$ times as small ;; The matrix is $(J^T)^{-1}$. It equals $J$ only for orthogonal $J$.
T The number that a covector gives to an arrow stays. So its components must change the other way.`, K(2, 9));
export const pullBack = P('F:F|G|H M:M|Q|P N:N|S|L W:\\omega|\\alpha|\\eta p:p|a|c q:q|b|s v:v|w|u X:X|Y|V a:a|b|h', t`
C Every smooth map $F : M \to N$ pulls covector fields back, by $(F^*\omega)_p(v) = \omega_{F(p)}(dF_p(v))$. Vector fields can not always be pushed forward.
> At each $p$ the rule $v \mapsto \omega_{F(p)}(dF_p(v))$ is linear in $v$. So it is a covector at $p$.
> For a coordinate $y^j$ on $N$ this gives $F^*(dy^j) = d(y^j \circ F) = dF^j$.
> So $F^*\left(\sum_j a_j\,dy^j\right) = \sum_j (a_j \circ F)\,dF^j$, and this is smooth.
> To push a field $X$ on $M$ forward, the arrow at $q$ in $N$ would have to be $dF_p(X_p)$ for every $p$ with $F(p) = q$.
> For $F(x) = x^2$ on $\mathbb R$ and $X = @k\frac{d}{dx}$ the points 1 and $-1$ both go to 1, and they ask for the arrows $2 \cdot @k$ and $-2 \cdot @k$ there. So no field fits.
n - 1 2 - 4
F $j$ $x$ $v$ $q$
x1 The rule $v \mapsto \omega_{F(p)}(dF_p(v))$ makes sense only where $dF_p$ is invertible. ;; It asks only for $dF_p(v)$. For a constant map it gives 0 ;; It is a covector at every $p$, for every smooth $F$.
x2 For a coordinate $y^j$ on $N$ this gives $F^*(dy^j) = \sum_i \frac{\partial x^i}{\partial F^j}\,dx^i$. ;; For $F(x) = x^2$ the pullback of $dy$ is $2x\,dx$, not $\frac{1}{2x}\,dx$ ;; It is $dF^j = \sum_i \frac{\partial F^j}{\partial x^i}\,dx^i$.
x3 So $F^*\left(\sum_j a_j\,dy^j\right) = \sum_j (a_j \circ F)\,dy^j$. ;; This has no meaning on the left side of the map: $y^j$ lives on the target ;; Also $dy^j$ is pulled back, to $dF^j$.
x5 For $F(x) = x^2$ on $\mathbb R$ and $X = @k\frac{d}{dx}$ the points 1 and $-1$ both go to 1, and both ask for the arrow $2 \cdot @k$ there. ;; The derivative of $x^2$ at $-1$ is $-2$ ;; They ask for opposite arrows.
T To pull back, one looks up the value at $F(p)$: there is always exactly one. To push forward, several points may compete for one place.`, K(2, 9));
export const lineIntegral = P('c:\\gamma|\\sigma|\\beta|c f:f|g|h|u p:p|m q:q|n W:\\omega|\\alpha|\\eta a:a|r b:b|s', t`
C Let $c : [a, b] \to M$ be a smooth curve from $p$ to $q$. Then $\int_c df = f(q) - f(p)$. So the integral of a $df$ depends on the ends only.
> By definition $\int_c \omega = \int_a^b \omega(c'(t))\,dt$ for a covector field $\omega$.
> For $\omega = df$ the chain rule gives $df(c'(t)) = (f \circ c)'(t)$.
> By the fundamental theorem of calculus the integral is $f(c(b)) - f(c(a)) = f(q) - f(p)$.
> For a closed curve $p = q$. So $\int_c df = 0$.
> The integral of $x\,dy - y\,dx$ round the circle of radius $@k$ is $2\pi \cdot @k^2$. So $x\,dy - y\,dx$ is not a $df$.
n - 1 2 3 4
F $t$ $M$ $x$ $y$
x2 For $\omega = df$ the integrand is $f(c(t))$. ;; For a constant $f = 1$ we have $df = 0$, but $f(c(t)) = 1$ ;; $df$ eats the velocity: $df(c'(t)) = (f \circ c)'(t)$.
x3 By the fundamental theorem of calculus the integral is $f(q) + f(p)$. ;; For a curve that stands still the integral is 0, not $2f(p)$ ;; It is the difference of the values at the ends.
x4 For a closed curve $p = q$. So $\int_c \omega = 0$ for every covector field $\omega$. ;; $x\,dy - y\,dx$ is a counterexample: round the unit circle it gives $2\pi$ ;; This holds for a $df$ only.
x5 The integral of $x\,dy - y\,dx$ round the circle of radius $@k$ is 0, because the circle is closed. ;; It is twice the area inside ;; With $x = @k\cos t$, $y = @k\sin t$ the integrand is $@k^2$.
d the covector field is a $df$ ;; $@k\,(x\,dy - y\,dx)$ ;; $@k\,(x\,dy + y\,dx)$ // $@k\,x\,dx + y\,dy$ // $\cos(@k\,y)\,dy$ ;; Round the unit circle $@k\,(x\,dy - y\,dx)$ gives $2\pi \cdot @k$, and standing still gives 0. The other three are the $df$ of $@k\,xy$, $\frac{@k}{2}x^2 + \frac12y^2$ and $\frac{1}{@k}\sin(@k\,y)$
T Along the curve $df$ adds up the small changes of $f$.`, K(2, 9));

export const tensorBasis = P('V:V|W|E T:T|S|B|A v:v|w|u|x k:k|m|s c:c|a|b', t`
C On an $n$-dimensional space $V$ the functions of $k$ vectors that are linear in each place have dimension $n^k$, with the products $e^{i_1} \otimes \dots \otimes e^{i_k}$ as a basis.
> Let $e_1, \dots, e_n$ be a basis of $V$ and $e^1, \dots, e^n$ the dual one: $e^i(v)$ is the $i$-th component of $v$.
> By linearity $T(v_1, \dots, v_k)$ is the sum of $e^{i_1}(v_1) \cdots e^{i_k}(v_k)\,T(e_{i_1}, \dots, e_{i_k})$ over all lists of $k$ indices.
> So $T$ is a sum of multiples of the products $e^{i_1} \otimes \dots \otimes e^{i_k}$.
> If a sum of multiples of these products is 0, its value on $e_{j_1}, \dots, e_{j_k}$ is one single coefficient. So all are 0.
> There are $n$ choices for each of the $k$ places, so there are $n^k$ products.
n - 1 2 1 3,4
F $i$ $n$ $e$ $j$
x2 By linearity $T(v_1, \dots, v_k)$ is the sum of $e^i(v_1) \cdots e^i(v_k)\,T(e_i, \dots, e_i)$ over $i$. ;; $T(v, w) = e^1(v)e^2(w)$ is linear in each place, and all these terms are 0 for it ;; The indices in the $k$ places are independent of each other.
x4 If a sum of multiples of these products gives 0 on $e_j, \dots, e_j$ for each $j$, then all its coefficients are 0. ;; $e^1 \otimes e^2$ gives 0 on $e_j, e_j$ for each $j$ ;; All lists $e_{j_1}, \dots, e_{j_k}$ must be tried, also those with different indices.
x5 There are $n$ choices for each of the $k$ places, so there are $nk$ products. ;; For $n = 3$ and $k = 2$ there are 9 pairs of indices, not 6 ;; Choices for separate places are multiplied.
u2 that $T$ is linear in each place
T A function that is linear in each place is known by its values on basis vectors, one number for each list of indices.`);
export const changeRule = P('T:T|S|B|A P:P|Q|C|D e:e|u|a f:f|g|b|w', t`
C Let $T$ be linear in each of two vectors, with the matrix $T_{ij} = T(e_i, e_j)$. In a new basis $f_j = \sum_i P_{ij}e_i$ its matrix is $P^TTP$.
> The new entries are $T'_{ij} = T(f_i, f_j)$.
> By linearity in the first place $T'_{ij} = \sum_k P_{ki}\,T(e_k, f_j)$.
> By linearity in the second place $T'_{ij} = \sum_{k, l} P_{ki}T_{kl}P_{lj}$.
> That is the entry $i, j$ of the matrix $P^TTP$.
> So $\det T' = (\det P)^2\det T$. Whether the determinant is positive, negative or 0 does not depend on the basis.
n - 1 2 3 4
F $i$ $j$ $k$ $l$
x2 By linearity in the first place $T'_{ij} = T(e_i, f_j)$. ;; $f_i$ is a sum of old basis vectors with the coefficients $P_{ki}$ ;; Each term $P_{ki}\,T(e_k, f_j)$ must be there.
x3 By linearity in the second place $T'_{ij} = \sum_k P_{ki}T_{kk}P_{kj}$. ;; The two sums run separately, so mixed entries $T_{kl}$ occur too ;; There are two indices to sum over.
x4 That is the entry $i, j$ of the matrix $P^{-1}TP$. ;; That is the rule for a linear map. For $P = @k I$ it changes nothing, but $T(@k e_i, @k e_j) = @k^2\,T_{ij}$ ;; Here both places are for vectors, and the matrix is $P^TTP$.
x5 So $\det T' = \det T$ for every new basis. ;; For $P = @k I$ in the plane the determinant is multiplied by $@k^4$ ;; $\det(P^TTP) = (\det P)^2\det T$.
T Each place for a vector brings one factor $P$.`, K(2, 9));
export const traceFree = P('T:T|S|B e:e|u|a f:f|g|b|w P:P|C|D Q:Q|R|N', t`
C Let $T$ be linear in one covector and one vector. The number $\sum_i T(e^i, e_i)$, with a basis $e_i$ and its dual $e^i$, is the same for every basis.
> Let $f_j = \sum_i P_{ij}e_i$ be another basis. The matrix $P$ is invertible.
> Its dual basis is $f^j = \sum_k Q_{jk}e^k$ with $Q = P^{-1}$, since then $f^j(f_i)$ is the entry $j, i$ of $QP = I$.
> By linearity $\sum_j T(f^j, f_j) = \sum_{i, k} \left(\sum_j P_{ij}Q_{jk}\right)T(e^k, e_i)$.
> The inner sum is the entry $i, k$ of $PQ = I$: 1 for $i = k$, and 0 otherwise.
> So only the terms with $i = k$ stay, and the number is $\sum_i T(e^i, e_i)$.
n - 1 2 2 3,4
F $i$ $j$ $k$
x2 Its dual basis is $f^j = \sum_k Q_{jk}e^k$ with $Q = P$. ;; For $f_1 = @k\,e_1$ the dual covector is $\frac{1}{@k}e^1$ ;; The dual basis changes by the inverse matrix.
x4 The inner sum is the entry $i, k$ of $PQ$, and that is 1 for all $i$ and $k$. ;; $PQ = I$ has zeros off the diagonal ;; It is 1 only for $i = k$.
x5 So all terms stay, and the number is $\sum_{i, k} T(e^k, e_i)$. ;; The inner sum is 0 for $i \ne k$ ;; Only the terms with $i = k$ stay.
d one of the two places is for a covector ;; $\sum_i g(e_i, e_i)$ with $g$ equal to $@k$ times the dot product ;; $\sum_i e^i(Ae_i)$ for a linear map $A$ // $\sum_i e^i(@k\,e_i)$ // $\sum_i e^i(v)\,m(e_i)$ for a vector $v$ and a covector $m$ ;; With $2e_i$ in place of $e_i$ the sum of $g(e_i, e_i)$ is 4 times as large. In the others the dual basis is halved at the same time
T What the vectors gain, the dual covectors lose. For a linear map the number is the trace.`, K(2, 9));
export const symDims = P('S:S|T|B|Q A:A|C|D|E k:k|m|s', t`
C On an $n$-dimensional space the symmetric functions of $k$ vectors, linear in each, have dimension $\binom{n+k-1}{k}$, and the alternating ones $\binom nk$.
> A symmetric $S$ is fixed by its values on lists $e_{i_1}, \dots, e_{i_k}$ with $i_1 \le \dots \le i_k$, since the order does not matter. These values are free.
> Such a list is a row of $k$ dots and $n - 1$ bars, the bars marking where the next index begins. So there are $\binom{n+k-1}{k}$.
> An alternating $A$ is 0 on a list with a repeated vector: swapping the two equal vectors changes the sign and changes nothing.
> So $A$ is fixed by its values on the lists with $i_1 < \dots < i_k$. These values are free.
> There are $\binom nk$ of these lists, one for each set of $k$ indices.
n - 1 - 3 4
F $n$ $e$ $i$
x1 A symmetric $S$ is fixed by its values on the lists $e_i, \dots, e_i$ with one vector repeated. ;; In the plane $e^1 \otimes e^2 + e^2 \otimes e^1$ is 0 on all these lists, but not 0 ;; All lists with $i_1 \le \dots \le i_k$ are needed.
x2 There are $\frac{n^k}{k!}$ such lists, because each has $k!$ orders. ;; For $n = k = 2$ this is 2, but the lists are 11, 12, 22 ;; Lists with repetition have fewer orders. Dots and bars count them.
x4 So $A$ is fixed by its value on the one list $e_1, \dots, e_k$. ;; In space the forms $e^1 \wedge e^2$ and $e^1 \wedge e^2 + e^1 \wedge e^3$ agree on $e_1, e_2$ ;; Each increasing list has its own free value.
x5 There are $n(n - 1) \cdots (n - k + 1)$ of these lists. ;; That counts each set in all its orders. For $n = k = 2$ it gives 2, but only 12 is increasing ;; Each set of $k$ indices has one increasing order.
T Count the free values.`);
export const splitTwo = P('T:T|B|G S:S|P|C A:A|E|D', t`
C Every function $T$ of two vectors, linear in each, is in exactly one way the sum of a symmetric and an alternating one. For three vectors in dimension $n \ge 2$ such a sum need not exist.
> Let $S(v, w) = \frac12(T(v, w) + T(w, v))$ and $A(v, w) = \frac12(T(v, w) - T(w, v))$. Then $T = S + A$.
> If also $T = S' + A'$, then $S - S' = A' - A$ is symmetric and alternating.
> A function that is both has $F(v, w) = F(w, v) = -F(v, w)$, so it is 0. So there is only one way.
> For three vectors the symmetric ones have dimension $\frac{n(n+1)(n+2)}{6}$, the alternating ones $\frac{n(n-1)(n-2)}{6}$.
> Together that is $\frac{n^3 + 2n}{3}$, less than $n^3$ for $n \ge 2$. So some $T$ is no such sum.
n - 1 2 - 4
F $v$ $w$ $F$ $n$ $S'$ $A'$
x1 Let $S(v, w) = T(v, w) + T(w, v)$ and $A(v, w) = T(v, w) - T(w, v)$. Then $T = S + A$. ;; The sum of these two is $2T$ ;; The factor $\frac12$ is needed.
x3 A function that is both symmetric and alternating is a multiple of the dot product. ;; The dot product is not alternating: $v \cdot v$ is not 0 ;; $F(v, w) = -F(v, w)$ leaves only 0.
x4 For three vectors the symmetric ones have dimension $n^2$, the alternating ones $n$. ;; In the plane there are 4 symmetric ones, and no alternating one but 0 ;; The numbers are $\binom{n+2}{3}$ and $\binom n3$.
x5 Together that is $n^3$, so again every $T$ is such a sum. ;; In the plane it is $4 + 0$, and $2^3 = 8$ ;; It is less than $n^3$, so there are not enough of them.
T For two places there are only two orders. For three there are six, and symmetric and alternating are not enough.`);
export const tensorTest = P('T:T|S|B M:M|N|Q X:X|V|Y p:p|q|a b:b|h|g f:f|u|w', t`
C Let $T$ turn each vector field on $M$ into a function, with $T(X + Y) = T(X) + T(Y)$ and $T(fX) = f\,T(X)$ for smooth $f$. Then $T(X)(p)$ depends on the arrow $X_p$ only.
> By the rule for sums it is enough to show: if $X_p = 0$, then $T(X)(p) = 0$.
> In a chart round $p$ write $X = \sum_i X^i\partial_i$. Then $X^i(p) = 0$ for all $i$.
> Take a bump function $b$ with $b(p) = 1$ that is 0 outside a compact part of the chart. Then $bX^i$ and $b\,\partial_i$ are smooth on all of $M$.
> $b^2X = \sum_i (bX^i)(b\,\partial_i)$ on all of $M$. So $b^2T(X) = \sum_i bX^i\,T(b\,\partial_i)$.
> At $p$ this says $T(X)(p) = \sum_i X^i(p)\,T(b\,\partial_i)(p) = 0$.
n - 1 2 3 2,4
F $Y$ $i$
x1 By the rule for sums it is enough to show: if $X = 0$ on a whole neighbourhood of $p$, then $T(X)(p) = 0$. ;; On the line $T(X)$ equal to the derivative of the component of $X$ passes this test, but it needs more than $X_p$ ;; It must hold as soon as $X$ is 0 at the one point $p$.
x3 The fields $\partial_i$ of the chart are smooth on all of $M$ without any change. ;; They exist only inside the chart. On $S^2$ the arrow $\partial_\theta$ has no value at the poles ;; With a bump function in front they can be continued by 0.
x4 $X = \sum_i (bX^i)(b\,\partial_i)$ on all of $M$. So $T(X) = \sum_i bX^i\,T(b\,\partial_i)$. ;; Outside the chart the right side is 0, and $X$ need not be ;; The left side must be $b^2X$.
x5 At $p$ this says $T(X)(p) = \sum_i \partial_iX^i(p)$, which need not be 0. ;; No derivative of $X^i$ occurs: functions come out of $T$ unchanged ;; $X^i(p) = 0$ makes every term 0.
d $T(fX) = f\,T(X)$ for smooth functions $f$ ;; $T\left(a\frac{d}{dx}\right) = @k\,a'$ on the line ;; $T\left(a\frac{d}{dx}\right) = @k\,a$ on the line // $T\left(a\frac{d}{dx}\right) = x^{@k}a$ on the line // $T\left(a\frac{d}{dx}\right) = \sin(@k\,x)\,a$ on the line ;; The derivative $a'(p)$ is not known from $a(p)$. The other three only multiply by a function
u4 that $T(fX) = f\,T(X)$ for functions $f$
T If functions can be pulled out, no derivative is taken, and only the arrow at the point counts.`, K(2, 6));
export const lieTensor = P(`T:T|S|B|Q ${XY} Z:Z|C|E`, t`
C Let $T$ be a field of functions linear in two vectors, and $\phi_t$ the flow of $X$. Then $\mathcal L_XT = \frac{d}{dt}\phi_t^*T$ at $t = 0$ is given by $(\mathcal L_XT)(Y, Z) = X\,T(Y, Z) - T([X, Y], Z) - T(Y, [X, Z])$.
> Let $T_t = \phi_t^*T$, and let $Y_t$, $Z_t$ be $Y$, $Z$ fetched back by $\phi_t$, that is $d\phi_t(Y_t) = Y$ and $d\phi_t(Z_t) = Z$.
> By the definition of the pullback $T_t(Y_t, Z_t) = T(Y, Z) \circ \phi_t$.
> The right side has the derivative $X\,T(Y, Z)$ at $t = 0$.
> By the product rule the left side has the derivative $(\mathcal L_XT)(Y, Z) + T\left(\frac{d}{dt}Y_t, Z\right) + T\left(Y, \frac{d}{dt}Z_t\right)$ at $t = 0$.
> At $t = 0$ we have $\frac{d}{dt}Y_t = [X, Y]$ and $\frac{d}{dt}Z_t = [X, Z]$.
> So $X\,T(Y, Z) = (\mathcal L_XT)(Y, Z) + T([X, Y], Z) + T(Y, [X, Z])$, and that is the claim.
n - 1 2 2 1 3,4,5
F $t$ $\phi$ $\phi_t$ $\mathcal L_X$ $\mathcal L_XT$
x3 The right side has the derivative 0 at $t = 0$, because $T$ does not depend on $t$. ;; The point $\phi_t(p)$ moves, and $T(Y, Z)$ changes from point to point ;; The derivative of a function along the flow of $X$ is $X$ applied to it.
x4 The left side has the derivative $(\mathcal L_XT)(Y, Z)$ at $t = 0$. ;; $Y_t$ and $Z_t$ depend on $t$ as well ;; The product rule gives three terms.
x5 At $t = 0$ we have $\frac{d}{dt}Y_t = [Y, X]$ and $\frac{d}{dt}Z_t = [Z, X]$. ;; For $X = \partial_x$ and $Y = x\,\partial_y$ we get $Y_t = (x + t)\partial_y$, with the derivative $\partial_y = [X, Y]$ ;; The order is $[X, Y]$.
x2 By the definition of the pullback $T_t(Y_t, Z_t) = T(Y, Z)$. ;; The value is taken at the point $\phi_t(p)$, not at $p$ ;; On the right stands $T(Y, Z) \circ \phi_t$.
T Drag everything along, and use the product rule.`);

export const wedgeBasis = P('W:\\omega|\\alpha|\\mu|\\sigma|\\rho V:V|E|U|F|X k:k|m|s|p|q e:e|u|a|f c:c|b|d|h', t`
C On an $n$-dimensional space $V$ the products $e^{i_1} \wedge \dots \wedge e^{i_k}$ with $i_1 < \dots < i_k$ form a basis of the alternating functions of $k$ vectors.
> Write $e^I$ for the product of the increasing list $I$, and $e_J$ for the vectors of the increasing list $J$. Then $e^I(e_J)$ is a determinant of zeros and ones: 1 for $I = J$, and 0 otherwise.
> If $\sum_I c_Ie^I = 0$, then its value on $e_J$ is $c_J = 0$. So the products are independent.
> For an alternating $\omega$ let $\theta = \sum_I \omega(e_I)\,e^I$. Then $\omega$ and $\theta$ agree on all increasing lists.
> Both change sign when two vectors are swapped, and give 0 when a vector is repeated. So they agree on all lists of basis vectors.
> A function linear in each place is known by these values. So $\omega = \theta$, and the products span.
n - 1 1 3 4
F $I$ $J$ $e$ $c_J$ $c_I$ $c$ $i$ $n$
x1 Write $e^I$ for the product of the increasing list $I$, and $e_J$ for the vectors of the increasing list $J$. Then $e^I(e_J)$ is 1 as soon as $I$ and $J$ have an index in common. ;; $e^1 \wedge e^2$ on $e_1, e_3$ is $1 \cdot 0 - 0 \cdot 0 = 0$ ;; All indices must be the same.
x2 If $\sum_I c_Ie^I = 0$, then only the sum of all $c_I$ is 0. ;; On $e_J$ every product but $e^J$ gives 0, so one coefficient is left ;; Each $c_J$ is 0.
x4 Two alternating functions that agree on one increasing list agree on all lists. ;; $e^1 \wedge e^2$ and $e^1 \wedge e^2 + e^1 \wedge e^3$ agree on $e_1, e_2$ but not on $e_1, e_3$ ;; They must agree on every increasing list. The other lists follow by swaps.
T An alternating function is known by its values on increasing lists of basis vectors.`);
export const signRule = P('W:\\omega|\\alpha|\\mu|\\sigma Z:\\eta|\\beta|\\nu|\\tau k:k|p|r|m l:l|q|s|n e:e|u|a|f', t`
C For $\omega$ of degree $k$ and $\eta$ of degree $l$ we have $\eta \wedge \omega = (-1)^{kl}\,\omega \wedge \eta$. So $\omega \wedge \omega = 0$ if $k$ is odd.
> Both sides are linear in $\omega$ and in $\eta$. So let $\omega = e^{i_1} \wedge \dots \wedge e^{i_k}$ and $\eta = e^{j_1} \wedge \dots \wedge e^{j_l}$.
> For two covectors $e^i \wedge e^j = -e^j \wedge e^i$.
> In $\omega \wedge \eta$ bring $e^{j_1}$ to the front. It passes $k$ factors, which gives the sign $(-1)^k$.
> Do the same with the other factors of $\eta$, one after the other. In all the sign is $(-1)^{kl}$.
> For odd $k$ and $\eta = \omega$ this says $\omega \wedge \omega = -\omega \wedge \omega$. So $\omega \wedge \omega = 0$.
n - - 1,2 3 4
F $i$ $j$ $e$
x3 In $\omega \wedge \eta$ bring $e^{j_1}$ to the front. This always gives the sign $-1$. ;; Past two factors the signs cancel: $e^1 \wedge e^2 \wedge e^3 = e^3 \wedge e^1 \wedge e^2$ ;; There is one sign for each of the $k$ factors that it passes.
x4 Do the same with the other factors of $\eta$, one after the other. In all the sign is $(-1)^{k+l}$. ;; For $k = l = 1$ this would be plus ;; $l$ factors pass $k$ factors each: $kl$ swaps.
x5 For every $k$ this says $\omega \wedge \omega = -\omega \wedge \omega$. So $\omega \wedge \omega$ is always 0. ;; For $\omega = e^1 \wedge e^2 + e^3 \wedge e^4$ it is $2\,e^1 \wedge e^2 \wedge e^3 \wedge e^4$ ;; For even $k$ the sign is plus, and nothing follows.
d ?For which $\omega$ is $\omega \wedge \omega$ not 0? ;; $e^1 \wedge e^2 + @k\,e^3 \wedge e^4$ ;; $e^1 + @k\,e^2$ // $e^1 \wedge e^2 \wedge e^3 + @k\,e^1 \wedge e^4 \wedge e^5$ // $@k\,e^1 \wedge e^2$ ;; The two mixed products are equal, since the degrees are even, and add up to $2 \cdot @k\,e^1 \wedge e^2 \wedge e^3 \wedge e^4$. Odd degrees give 0, and so does a single product
T Count the swaps.`, K(2, 9));
export const topDegree = P('A:A|C|F|L|M B:B|D|G|N W:\\omega|\\alpha|\\mu|\\sigma c:c|m|h|k s:s|p|q|r e:e|u|v|w', t`
C For a linear map $A$ of an $n$-dimensional space and a form $\omega$ of degree $n$, $A^*\omega = (\det A)\,\omega$.
> The forms of degree $n$ have dimension 1. So $A^*\omega = c\,\omega$ with one number $c$ for all of them.
> With $\omega = e^1 \wedge \dots \wedge e^n$ this number is $c = \omega(Ae_1, \dots, Ae_n)$.
> Since $Ae_j = \sum_i a_{ij}e_i$, this expands. Lists with a repeated vector give 0, the others are permutations of $e_1, \dots, e_n$.
> A permutation $s$ of the vectors gives the sign of $s$. So $c = \sum_s \text{sign}(s)\,a_{s(1)1} \cdots a_{s(n)n} = \det A$.
> Now $(AB)^*\omega = B^*(A^*\omega)$ says $\det(AB) = \det A \cdot \det B$.
n - 1 2 3 4
F $e$ $i$ $j$ $a$ $s$ $B$ $n$
x1 The forms of degree $n$ have dimension $n$. So $A^*\omega = c\,\omega$ holds only for some of them. ;; There is only one increasing list of $n$ indices out of $n$ ;; The dimension is $\binom nn = 1$.
x3 Since $Ae_j = \sum_i a_{ij}e_i$, this expands. All $n^n$ lists of basis vectors give 1. ;; $\omega(e_1, e_1, \dots) = 0$, because $\omega$ is alternating ;; Only the lists without repetition stay, with signs.
x4 A permutation $s$ of the vectors gives 1. So $c = \sum_s a_{s(1)1} \cdots a_{s(n)n}$. ;; For the swap of $e_1$ and $e_2$ in the plane this gives 1, but the determinant is $-1$ ;; Swapping two vectors changes the sign of $\omega$.
x5 Now $(AB)^*\omega = B^*(A^*\omega)$ says $\det(AB) = \det A + \det B$. ;; Each step multiplies by a number, so the numbers are multiplied ;; For $A = B = I$ the sum would be 2.
u1 the dimension of the forms of degree $n$
T A top form can only be multiplied by a number, and that number is the determinant.`);
export const decomposable = P('W:\\omega|\\theta|\\mu|\\lambda a:\\alpha|\\sigma|\\rho|\\phi b:\\beta|\\tau|\\nu|\\psi u:u|x|p|a v:v|y|q|b e:e|f|g', t`
C A form $\omega$ of degree 2 is a product $a \wedge b$ of two covectors if and only if $\omega \wedge \omega = 0$.
> If $\omega = a \wedge b$, then $\omega \wedge \omega = a \wedge b \wedge a \wedge b = 0$, because $a$ occurs twice.
> For the other direction let $\omega \ne 0$ and choose $u, v$ with $\omega(u, v) = 1$. Put $a = \iota_u\omega = \omega(u, \cdot)$ and $b = \iota_v\omega = \omega(v, \cdot)$.
> Apply $\iota_u$ to $\omega \wedge \omega = 0$. This gives $2\,a \wedge \omega = 0$.
> Apply $\iota_v$ to $a \wedge \omega = 0$. This gives $a(v)\,\omega - a \wedge b = 0$.
> Here $a(v) = \omega(u, v) = 1$. So $\omega = a \wedge b$.
n - - 2 3 2,4
F $a$ $b$
x1 If $\omega = a \wedge b$, then $\omega \wedge \omega = 0$, because every form times itself is 0. ;; $e^1 \wedge e^2 + e^3 \wedge e^4$ times itself is not 0 ;; The reason is that the covector $a$ occurs twice.
x3 Apply $\iota_u$ to $\omega \wedge \omega = 0$. This gives $a \wedge a = 0$. ;; $\iota_u$ acts on one factor at a time, by a product rule ;; It gives $a \wedge \omega + \omega \wedge a = 2\,a \wedge \omega$.
x4 Apply $\iota_v$ to $a \wedge \omega = 0$. This gives $a(v)\,\omega + a \wedge b = 0$. ;; Passing the covector $a$ changes the sign of $\iota_v$ ;; The second term is $-a \wedge \iota_v\omega$.
x5 Here $a(v) = \omega(v, u) = 1$. So $\omega = a \wedge b$. ;; $\omega(v, u) = -\omega(u, v) = -1$ ;; $a = \omega(u, \cdot)$, so $a(v) = \omega(u, v)$.
d $\omega \wedge \omega = 0$ ;; $e^1 \wedge e^2 + @k\,e^3 \wedge e^4$ ;; $e^1 \wedge e^2 + @k\,e^1 \wedge e^3$ // $e^1 \wedge e^2 + @k\,e^2 \wedge e^4$ // $e^1 \wedge e^3 + @k\,e^3 \wedge e^4$ ;; $e^1 \wedge e^2 + @k\,e^3 \wedge e^4$ times itself is $2 \cdot @k\,e^1 \wedge e^2 \wedge e^3 \wedge e^4$, so it is no product. In the others the two terms share a covector, which can be taken out
T Feed the form with vectors and look at what is left.`, K(2, 9));

export const dExists = P('W:\\omega|\\alpha|\\mu|\\sigma Z:\\eta|\\beta|\\nu|\\tau a:a|f|h|p b:b|g|u|q k:k|m|r|s x:x|y|z|w', t`
C In a chart exactly one $d$ on forms continues $a \mapsto da$ with $d(\omega \wedge \eta) = d\omega \wedge \eta + (-1)^k\omega \wedge d\eta$, where $\omega$ has degree $k$, and $d(d\omega) = 0$.
> Suppose $d$ has the rules, and write $dx^I$ for a product of $k$ of the $dx^i$. Then $d(dx^i) = 0$, and by the product rule $d(dx^I) = 0$.
> So $d(a\,dx^I) = da \wedge dx^I$. There is at most one such $d$. From now on define $d$ by this formula.
> For $\omega = a\,dx^I$ and $\eta = b\,dx^J$ we get $d(\omega \wedge \eta) = (b\,da + a\,db) \wedge dx^I \wedge dx^J$.
> Moving $db$ past $dx^I$ gives the sign $(-1)^k$. So the product rule holds.
> $d(d(a\,dx^I)) = \sum_{i, j} \frac{\partial^2a}{\partial x^i\partial x^j}\,dx^i \wedge dx^j \wedge dx^I$. The terms $i, j$ and $j, i$ cancel. So it is 0.
n - 1 2 3 2
F $i$ $j$ $x$ $J$ $x^i$ $b$
x2 So $d(a\,dx^I) = a\,d(dx^I) = 0$. There is at most one such $d$. ;; The function $a$ is differentiated too, by the product rule ;; The term $da \wedge dx^I$ stays.
x3 For $\omega = a\,dx^I$ and $\eta = b\,dx^J$ we get $d(\omega \wedge \eta) = da \wedge db \wedge dx^I \wedge dx^J$. ;; The degree is too large by 1 ;; The coefficient is the product $ab$, and $d(ab) = b\,da + a\,db$.
x4 Moving $db$ past $dx^I$ changes nothing. So $d(\omega \wedge \eta) = d\omega \wedge \eta + \omega \wedge d\eta$ for all degrees. ;; For $\omega = dx$ and $\eta = y\,dz$ the left side is $-dx \wedge dy \wedge dz$ and the right side $dx \wedge dy \wedge dz$ ;; It passes $k$ covectors, one sign for each.
x5 $d(d(a\,dx^I)) = \sum_{i, j} \frac{\partial^2a}{\partial x^i\partial x^j}\,dx^i \wedge dx^j \wedge dx^I$. All second derivatives of $a$ are 0. So it is 0. ;; For $a = x^1x^2$ the mixed one is 1 ;; They cancel in pairs, because the mixed derivatives are equal and $dx^i \wedge dx^j = -dx^j \wedge dx^i$.
u5 that the order of two derivatives does not matter
T Only the coefficients are differentiated. On an overlap of two charts both ways of finding $d$ have the rules, so they agree.`);
export const dPulls = P('F:F|G|H|P W:\\omega|\\alpha|\\eta|\\sigma f:f|g|h|u a:a|b|c|m y:y|z|v|w k:k|p|r|s', t`
C For every smooth map $F$ and every form $\omega$ on its target, $F^*(d\omega) = d(F^*\omega)$.
> For a function $f$ the chain rule says $F^*(df) = df \circ dF = d(f \circ F)$.
> $F^*$ respects sums and products. So it is enough to take $\omega = a\,dy^1 \wedge \dots \wedge dy^k$.
> With $F^j = y^j \circ F$ we get $F^*\omega = (a \circ F)\,dF^1 \wedge \dots \wedge dF^k$.
> Since $d(dF^j) = 0$, we get $d(F^*\omega) = d(a \circ F) \wedge dF^1 \wedge \dots \wedge dF^k$.
> That is $F^*(da) \wedge F^*(dy^1) \wedge \dots \wedge F^*(dy^k) = F^*(da \wedge dy^1 \wedge \dots \wedge dy^k) = F^*(d\omega)$.
n - - 1,2 3 1,2,4
F $k$ $y$ $j$ $f$
x2 $F^*$ is invertible. So it is enough to take $\omega = a\,dy^1 \wedge \dots \wedge dy^k$. ;; A constant map $F$ sends every form of positive degree to 0 ;; What is used is that $F^*$ respects sums and products.
x3 With $F^j = y^j \circ F$ we get $F^*\omega = (a \circ F)\,dx^1 \wedge \dots \wedge dx^k$. ;; For $F(x) = x^2$ the pullback of $dy$ is $2x\,dx$, not $dx$ ;; Each $dy^j$ becomes $dF^j$.
x4 Since $d(dF^j) = 0$, we get $d(F^*\omega) = 0$. ;; The coefficient $a \circ F$ is differentiated too ;; The term $d(a \circ F) \wedge dF^1 \wedge \dots \wedge dF^k$ stays.
x5 That is $F^*(d\omega)$ multiplied by $\det dF$. ;; $dF$ need not even be a square matrix. The determinant is already inside the pullback ;; The two sides are equal, without a factor.
T $d$ is the same in every system of coordinates, because even maps that are no coordinate changes respect it.`);
export const curlDiv = P('P:P|A|K|U Q:Q|B|L|V R:R|C|N|W f:f|g|p|h W:\\omega|\\alpha|\\eta|\\sigma \\theta:\\theta|\\beta|\\mu|\\tau', t`
C In space let the field $(P, Q, R)$ belong to $\omega = P\,dx + Q\,dy + R\,dz$. Then $d$ of forms is gradient, curl and divergence, and so $\text{curl grad} = 0$ and $\text{div curl} = 0$.
> For a function, $df = f_x\,dx + f_y\,dy + f_z\,dz$ belongs to the gradient of $f$.
> $d\omega = (R_y - Q_z)\,dy \wedge dz + (P_z - R_x)\,dz \wedge dx + (Q_x - P_y)\,dx \wedge dy$: these are the components of the curl.
> For $\theta = u\,dy \wedge dz + v\,dz \wedge dx + w\,dx \wedge dy$ we get $d\theta = (u_x + v_y + w_z)\,dx \wedge dy \wedge dz$: the divergence.
> So $d(df) = 0$ says that the curl of a gradient is 0.
> And $d(d\omega) = 0$ says that the divergence of a curl is 0.
n - - - 1,2 2,3
F $x$ $y$ $z$ $u$ $v$ $w$ $\theta$
x2 $d\omega = (R_y + Q_z)\,dy \wedge dz + (P_z + R_x)\,dz \wedge dx + (Q_x + P_y)\,dx \wedge dy$. ;; $P_y\,dy \wedge dx = -P_y\,dx \wedge dy$ ;; Each pair of terms comes with opposite signs.
x3 For $\theta = u\,dy \wedge dz + v\,dz \wedge dx + w\,dx \wedge dy$ we get $d\theta = (u_x - v_y + w_z)\,dx \wedge dy \wedge dz$. ;; $dy \wedge dz \wedge dx = dx \wedge dy \wedge dz$, because $dx$ passes two factors ;; With $dz \wedge dx$ in the middle all signs are plus.
x4 So $d(df) = 0$ says that the divergence of a gradient is 0. ;; For $f = x^2$ the divergence of the gradient is 2 ;; $d$ of a form of degree 1 is the curl.
x5 And $d(d\omega) = 0$ says that the curl of a curl is 0. ;; For $(y^2, 0, 0)$ the curl is $(0, 0, -2y)$, and its curl is $(-2, 0, 0)$ ;; After the curl $d$ is the divergence.
T One rule, $d(d\omega) = 0$, contains both rules of vector calculus.`);
export const dOnFields = P(`W:\\omega|\\alpha|\\eta|\\theta ${XY} T:T|S|Q|E|F f:f|g|h|u a:a|b|c|p x:x|y|z|w`, t`
C For a form $\omega$ of degree 1 and vector fields $X, Y$ we have $d\omega(X, Y) = X\,\omega(Y) - Y\,\omega(X) - \omega([X, Y])$.
> Call the right side $T(X, Y)$. Since $[fX, Y] = f[X, Y] - (Yf)X$, the terms with $Yf$ in $T(fX, Y)$ cancel. So $T(fX, Y) = f\,T(X, Y)$.
> $T(Y, X) = -T(X, Y)$, so functions come out of the second place too. So it is enough to compare for $X = \partial_i$, $Y = \partial_j$.
> For these $[X, Y] = 0$, and with $\omega = \sum_k a_k\,dx^k$ we get $T(\partial_i, \partial_j) = \frac{\partial a_j}{\partial x^i} - \frac{\partial a_i}{\partial x^j}$.
> $d\omega = \sum_k da_k \wedge dx^k$ gives $d\omega(\partial_i, \partial_j) = da_j(\partial_i) - da_i(\partial_j)$.
> These are the same numbers. So $d\omega = T$.
n - 1 2 2 3,4
F $i$ $j$ $k$ $f$ $a$ $x$
x1 Call the right side $T(X, Y)$. Since $[fX, Y] = f[X, Y]$, we get $T(fX, Y) = f\,T(X, Y)$. ;; $[x\,\partial_x, \partial_x] = -\partial_x$, but $x[\partial_x, \partial_x] = 0$ ;; The bracket has the further term $-(Yf)X$. It cancels against one from $Y\,\omega(fX)$.
x3 For these $[X, Y] = 0$, and with $\omega = \sum_k a_k\,dx^k$ we get $T(\partial_i, \partial_j) = \frac{\partial a_j}{\partial x^i} + \frac{\partial a_i}{\partial x^j}$. ;; The second term $-Y\,\omega(X)$ comes with a minus sign ;; It is the difference of the two derivatives.
x4 $d\omega = \sum_k da_k \wedge dx^k$ gives $d\omega(\partial_i, \partial_j) = da_j(\partial_i)$. ;; A wedge of two covectors has two terms, with opposite signs ;; The term $-da_i(\partial_j)$ is missing.
x2 $T(Y, X) = T(X, Y)$, so functions come out of the second place too. ;; For $\omega = x\,dy$ the value is 1 on $\partial_x, \partial_y$ and $-1$ on $\partial_y, \partial_x$ ;; Swapping $X$ and $Y$ changes the sign.
T The bracket makes up for the derivatives of $X$ and $Y$. What is left is a tensor.`);

export const cartan = P('X:X|V|Y|A|U W:\\omega|\\alpha|\\theta|\\sigma D:D|P|Q|T|S Z:\\eta|\\beta|\\nu|\\tau f:f|g|h|u x:x|y|z|w', t`
C For a vector field $X$ and a form $\omega$, $\mathcal L_X\omega = d(\iota_X\omega) + \iota_X(d\omega)$.
> Let $D = d\,\iota_X + \iota_X\,d$. On a function $\iota_Xf = 0$, so $Df = \iota_X(df) = Xf = \mathcal L_Xf$.
> Both commute with $d$: $D(d\omega) = d(\iota_Xd\omega) = d(D\omega)$, and $\mathcal L_X$ because pulling back commutes with $d$.
> Both have the product rule $D(\omega \wedge \eta) = D\omega \wedge \eta + \omega \wedge D\eta$. In $D$ the signs $(-1)^k$ of $d$ and of $\iota_X$ cancel.
> So they agree on $dx^i$: $D(dx^i) = d(Dx^i) = d(\mathcal L_Xx^i) = \mathcal L_X(dx^i)$.
> Every form is a sum of products of functions and $dx^i$. By the product rule $D$ and $\mathcal L_X$ agree on all forms.
n - 1 1 1,2 1,3,4
F $f$ $i$ $x$ $k$ $\eta$ $\mathcal L_X$
x1 Let $D = d\,\iota_X + \iota_X\,d$. On a function $\iota_Xf = Xf$, so $Df = d(Xf)$. ;; $\iota_X$ lowers the degree by 1, so it sends functions to 0 ;; Only $\iota_X(df) = Xf$ is left.
x2 $D(d\omega) = 0$, because $d(d\omega) = 0$. ;; The part $d(\iota_Xd\omega)$ is still there ;; $D(d\omega) = d(\iota_Xd\omega)$, and that is $d(D\omega)$.
x3 For $\omega$ of degree $k$ the rule for $D$ is $D(\omega \wedge \eta) = D\omega \wedge \eta + (-1)^k\omega \wedge D\eta$. ;; $d$ and $\iota_X$ each bring $(-1)^k$, and together they give plus ;; For $D$ there is no sign, just as for $\mathcal L_X$.
x4 They agree on $dx^i$, because both give 0 there. ;; For $X = x\,\partial_x$ we have $\mathcal L_X(dx) = d(x) = dx$ ;; $D(dx^i) = d(Xx^i)$.
u2 that pulling back commutes with $d$
T Two operators with the same rules that agree on functions agree everywhere.`);
export const divergence = P('X:X|V|Y|A|U|B|W|Z c:\\phi|\\psi|F|G|\\chi|\\sigma n:n|m|k|d t:t|s|h|a', t`
C On $\mathbb R^n$ let $\text{vol} = dx^1 \wedge \dots \wedge dx^n$. Then $\mathcal L_X\text{vol} = (\text{div}\,X)\,\text{vol}$, and the flow $c_t$ of $X$ keeps volumes if and only if $\text{div}\,X = 0$.
> A form of degree $n + 1$ on $\mathbb R^n$ is 0, so $d\,\text{vol} = 0$. Cartan's formula gives $\mathcal L_X\text{vol} = d(\iota_X\text{vol})$.
> $\iota_X\text{vol}$ is the sum over $i$ of $(-1)^{i-1}X^i$ times the product of all $dx^j$ with $j \ne i$.
> Applying $d$, only $\frac{\partial X^i}{\partial x^i}\,dx^i$ counts in term $i$. Moving $dx^i$ to its place gives $(-1)^{i-1}$ again. So $\mathcal L_X\text{vol} = (\text{div}\,X)\,\text{vol}$.
> For the flow, $\frac{d}{dt}c_t^*\text{vol} = c_t^*(\mathcal L_X\text{vol})$ at every time $t$.
> So $c_t^*\text{vol} = \text{vol}$ for all $t$ if and only if $\text{div}\,X = 0$, and that says that the flow keeps volumes.
n - - 1,2 - 3,4
F $i$ $j$ $n$ $x$ $t$ $c_t$
x1 $d\,\text{vol} = 0$, so Cartan's formula gives $\mathcal L_X\text{vol} = \iota_X(d\,\text{vol}) = 0$. ;; For $X = x\,\partial_x$ on the line lengths grow ;; The other term $d(\iota_X\text{vol})$ stays.
x2 $\iota_X\text{vol} = \sum_i X^i\,dx^i$. ;; $\iota_X$ lowers the degree by 1, so in space the result has degree 2 ;; In term $i$ the factor $dx^i$ is the one that is missing.
x3 Applying $d$ gives $\mathcal L_X\text{vol} = \sum_i (-1)^{i-1}\frac{\partial X^i}{\partial x^i}\,\text{vol}$. ;; For $y\,\partial_y$ in the plane areas grow, and this would give $-1$ ;; Moving $dx^i$ to its place brings the same sign once more.
x5 So $c_t^*\text{vol} = \text{vol}$ for all $t$ if and only if $X$ is constant. ;; Turning the plane keeps areas, and its field is not constant ;; What is needed is $\text{div}\,X = 0$.
d ?Which field in the plane has a flow that changes areas? ;; $x\,\partial_x + @k\,y\,\partial_y$ ;; $@k\,(y\,\partial_x - x\,\partial_y)$ // $@k\,(x\,\partial_x - y\,\partial_y)$ // $\partial_x + @k\,x\,\partial_y$ ;; Its divergence is $1 + @k$. The others have divergence 0
T The divergence is the rate at which the flow makes volumes grow.`, K(2, 9));
export const hamilton = P('H:H|E|K|F|P X:X|V|Y|U|A W:\\omega|\\sigma|\\mu|\\eta|\\beta c:\\phi|\\psi|G|\\chi v:v|w|u|a t:t|s|h|r', t`
C Let $\omega$ be a closed form of degree 2 with $\omega(v, \cdot) \ne 0$ for all $v \ne 0$, and let $\iota_X\omega = dH$. Then the flow $c_t$ of $X$ keeps $H$ and $\omega$.
> The linear map $v \mapsto \omega(v, \cdot)$ from arrows to covectors is injective, so it is bijective. So there is exactly one field $X$ with $\iota_X\omega = dH$.
> $XH = dH(X) = \omega(X, X) = 0$. So $H$ is constant along the flow.
> By Cartan's formula $\mathcal L_X\omega = d(\iota_X\omega) + \iota_X(d\omega) = d(dH) + 0 = 0$.
> So $\frac{d}{dt}c_t^*\omega = c_t^*(\mathcal L_X\omega) = 0$, and $c_t^*\omega = \omega$.
> Then also $c_t^*(\omega \wedge \dots \wedge \omega) = \omega \wedge \dots \wedge \omega$. In dimension $2n$ with $n$ factors this is a volume form, so the flow keeps volumes.
n - 1 1 3 4
F $v$ $t$ $n$ $c_t$
x1 Because $\omega(v, \cdot) \ne 0$ for $v \ne 0$, the field $X$ is the gradient of $H$. ;; For $\omega = dx \wedge dy$ and $H = y$ we get $X = \partial_x$, at right angles to the gradient ;; There is exactly one $X$, but no metric is used.
x2 $XH = dH(X) = \omega(X, X) = |X|^2$. So $H$ grows along the flow. ;; $\omega$ is alternating, so $\omega(X, X) = 0$ ;; $H$ is constant along the flow.
x3 By Cartan's formula $\mathcal L_X\omega = \iota_X(d\omega) + d(\iota_X\omega) = dH$. ;; $\iota_X\omega = dH$ is differentiated once more, and the degree must be 2 ;; $d(dH) = 0$.
x5 Then the flow also keeps all lengths. ;; $H = xy$ with $\omega = dx \wedge dy$ gives $x\,\partial_x - y\,\partial_y$, which stretches ;; Only $\omega$, its powers and $H$ are kept.
d ?For which field $X$ in the plane, with $\omega = dx \wedge dy$, is there no $H$ with $\iota_X\omega = dH$? ;; $x\,\partial_x + @k\,y\,\partial_y$ ;; $@k\,y\,\partial_x - x\,\partial_y$ // $@k\,(x\,\partial_x - y\,\partial_y)$ // $@k\,\partial_x + x\,\partial_y$ ;; $\iota_X\omega = x\,dy - @k\,y\,dx$ is not closed: areas grow. For the others $H$ is $\frac12(x^2 + @k\,y^2)$, $@k\,xy$ and $@k\,y - \frac12x^2$
u3 that $\omega$ is closed
T Closed takes care of one term of Cartan's formula, and $dH$ of the other.`, K(2, 9));

export const maurerCartan = P('g:g|x|p|u h:h|k|a|b W:\\theta|\\omega|\\mu|\\sigma A:A|C|E|P B:B|D|F|Q', t`
C On a group of matrices let $\theta = g^{-1}dg$, a matrix of forms of degree 1. Then $d\theta = -\theta \wedge \theta$, and $\theta$ does not change under $g \mapsto hg$.
> For a constant $h$ we have $(hg)^{-1}d(hg) = g^{-1}h^{-1}h\,dg = \theta$.
> From $g^{-1}g = I$ we get $d(g^{-1})\,g + g^{-1}dg = 0$. So $d(g^{-1}) = -g^{-1}\,dg\,g^{-1}$.
> By the product rule $d\theta = d(g^{-1}) \wedge dg$, since $d(dg) = 0$.
> So $d\theta = -g^{-1}dg \wedge g^{-1}dg = -\theta \wedge \theta$.
> For the fields $X_A(g) = gA$ and $X_B(g) = gB$ we have $\theta(X_A) = A$, $\theta(X_B) = B$. So $d\theta(X_A, X_B) = -(AB - BA)$.
n - - - 2,3 4
F $g$ $A$ $B$ $X_A$ $X_B$
x1 For a constant $h$ we have $(gh)^{-1}d(gh) = \theta$. ;; $(gh)^{-1}d(gh) = h^{-1}\theta\,h$ ;; $\theta$ stays the same when $h$ stands on the left.
x2 From $g^{-1}g = I$ we get $d(g^{-1}) = -g^{-2}\,dg$. ;; Matrices do not commute. The rule for numbers fails ;; One factor $g^{-1}$ stands on each side of $dg$.
x3 $d\theta = g^{-1}\,d(dg) = 0$. ;; The factor $g^{-1}$ depends on $g$ and is differentiated too ;; The term $d(g^{-1}) \wedge dg$ stays.
x4 $d\theta = -\theta \wedge \theta = 0$, because a form of odd degree times itself is 0. ;; In a product of matrices the entry $1, 2$ is $\theta_{11} \wedge \theta_{12} + \theta_{12} \wedge \theta_{22}$, with different forms ;; That rule holds for numbers as values, not for matrices.
T All that is used is the rule for the derivative of an inverse matrix.`);
export const cartanLemma = P('t:\\theta|\\omega|\\sigma|\\rho|\\eta a:\\alpha|\\beta|\\mu|\\nu|\\tau h:h|c|s|b|g k:k|m|p|r', t`
C Let $t^1, \dots, t^k$ be independent covectors with $\sum_i t^i \wedge a_i = 0$. Then $a_i = \sum_{j \le k} h_{ij}t^j$ with $h_{ij} = h_{ji}$.
> Complete $t^1, \dots, t^k$ to a basis $t^1, \dots, t^n$ of all covectors.
> Write $a_i = \sum_j h_{ij}t^j$ with $j$ from 1 to $n$. The assumption says $\sum_{i, j} h_{ij}\,t^i \wedge t^j = 0$.
> For $i \le k < j$ the product $t^i \wedge t^j$ occurs only once in the sum. So $h_{ij} = 0$ for these.
> For $i < j \le k$ the products $t^i \wedge t^j$ and $t^j \wedge t^i = -t^i \wedge t^j$ occur. The coefficient is $h_{ij} - h_{ji}$.
> The products $t^i \wedge t^j$ with $i < j$ are independent. So $h_{ij} = h_{ji}$.
n - 1 2 2 4
F $i$ $j$ $n$
x2 Each $a_i$ is a multiple of $t^i$, so $a_i = h_{ii}t^i$. ;; $a_1 = t^2$, $a_2 = t^1$ also satisfies the assumption ;; Other $t^j$ can occur in $a_i$.
x3 For $i \le k < j$ the product $t^i \wedge t^j$ occurs twice in the sum. So only $h_{ij} = h_{ji}$ follows for these. ;; There is no $a_j$ for $j > k$ ;; It occurs once, so its coefficient is 0.
x4 For $i < j \le k$ the products $t^i \wedge t^j$ and $t^j \wedge t^i$ occur. The coefficient of $t^i \wedge t^j$ is $h_{ij} + h_{ji}$. ;; $t^j \wedge t^i = -t^i \wedge t^j$ ;; The coefficient is the difference.
d $t^1, \dots, t^k$ are independent ;; $t^1 = t^2 = e^1$, $a_1 = @k\,e^2$, $a_2 = -@k\,e^2$ ;; $t^1 = e^1$, $t^2 = e^2$, $a_1 = @k\,e^2$, $a_2 = @k\,e^1$ // $t^1 = e^1$, $t^2 = e^2$, $a_1 = @k\,e^1$, $a_2 = 0$ // $t^1 = e^1$, $t^2 = e^2$, $a_1 = 0$, $a_2 = @k\,e^2$ ;; With $t^1 = t^2 = e^1$ the sum is $e^1 \wedge (@k\,e^2 - @k\,e^2) = 0$, but $a_1$ is no multiple of $e^1$. In the others $t^1, t^2$ are independent and $h$ is symmetric
T Compare coefficients of a basis.`, K(2, 9));
export const normalTwoForm = P('W:\\omega|\\theta|\\mu|\\sigma V:V|E|F|X u:u|p|a|c v:v|q|b|d U:U|N|D|S x:x|y|z|w', t`
C For every alternating $\omega$ on a finite-dimensional space $V$ there is a basis of covectors with $\omega = e^1 \wedge e^2 + e^3 \wedge e^4 + \dots$, with some number $m$ of terms.
> If $\omega = 0$, then $m = 0$. Otherwise there are $u, v$ with $\omega(u, v) = 1$.
> Let $U$ be the space of all $x$ with $\omega(u, x) = 0$ and $\omega(v, x) = 0$.
> For any $x$ in $V$ the vector $x - \omega(x, v)\,u - \omega(u, x)\,v$ lies in $U$. So $V$ is spanned by $u$, $v$ and $U$.
> Choose $e^1, e^2$ to be 0 on $U$ and dual to $u, v$. Then $\omega = e^1 \wedge e^2$ plus a form that sees only the part in $U$.
> $U$ has a smaller dimension. By induction $\omega$ has the claimed form on $U$, and so on $V$.
> The number of vectors used is $2m$. So on a space of odd dimension some $v \ne 0$ has $\omega(v, \cdot) = 0$.
n - 1 2 3 4 5
F $e$ $x$ $v$
x1 If $\omega = 0$, then $m = 0$. Otherwise there is a $u$ with $\omega(u, u) = 1$. ;; $\omega(u, u) = 0$ for every $u$, since $\omega$ is alternating ;; Two different vectors are needed.
x3 For any $x$ in $V$ the vector $x - \omega(x, u)\,u - \omega(x, v)\,v$ lies in $U$. ;; For $x = u$ it is $u - \omega(u, v)v = u - v$, and $\omega(u, u - v) = -1$ ;; The number for $u$ is measured with $v$: $\omega(x, v)$.
x4 Choose $e^1, e^2$ to be 0 on $U$ and dual to $u, v$. Then $\omega = e^1 \wedge e^2$, since $\omega$ is 0 on $U$. ;; $e^1 \wedge e^2 + e^3 \wedge e^4$ is not 0 on the plane of $e_3, e_4$ ;; $U$ is perpendicular to $u, v$ in the sense of $\omega$, but $\omega$ can live on $U$ as well.
x6 The number of vectors used is $2m$. So the dimension of $V$ is even. ;; $e^1 \wedge e^2$ is an alternating form on $\mathbb R^3$ ;; Vectors may be left over, and these have $\omega(v, \cdot) = 0$.
T Split off one pair at a time.`);
export const integrating = P('W:\\omega|\\mu|\\sigma|\\eta t:\\theta|\\rho|\\tau|\\phi a:\\alpha|\\kappa|\\chi b:\\beta|\\lambda|\\nu f:f|h|u|c', t`
C In space let $\omega = P\,dx + Q\,dy + R\,dz$ be 0 nowhere, and $N = (P, Q, R)$. Then $N \cdot \text{curl}\,N = 0$ if and only if near every point $d\omega = t \wedge \omega$ with some form $t$ of degree 1.
> $\omega \wedge d\omega = (N \cdot \text{curl}\,N)\,dx \wedge dy \wedge dz$, since $d\omega$ has the components of $\text{curl}\,N$.
> If $d\omega = t \wedge \omega$, then $\omega \wedge d\omega = \omega \wedge t \wedge \omega = 0$, because $\omega$ occurs twice. So $N \cdot \text{curl}\,N = 0$.
> For the other direction complete $\omega$ near a point to a basis $a, b, \omega$. Then $d\omega = f_1\,a \wedge b + f_2\,a \wedge \omega + f_3\,b \wedge \omega$.
> So $\omega \wedge d\omega = f_1\,\omega \wedge a \wedge b$. If it is 0, then $f_1 = 0$.
> Then $d\omega = (f_2\,a + f_3\,b) \wedge \omega$, and $t = f_2\,a + f_3\,b$ serves.
n - 1 - 3 4
F $x$ $y$ $z$ $f$ $t$
x1 $\omega \wedge d\omega = 0$ always, because $\omega$ occurs twice. ;; For $\omega = dz - y\,dx$ we have $d\omega = dx \wedge dy$, and the product is $dx \wedge dy \wedge dz$ ;; $d\omega$ is a new form. The product is $N \cdot \text{curl}\,N$ times the volume.
x4 So $\omega \wedge d\omega = f_1\,\omega \wedge a \wedge b$. If it is 0, then $f_1 = f_2 = f_3 = 0$. ;; $f_2$ and $f_3$ belong to products that contain $\omega$ already, and these vanish ;; Only $f_1$ is seen.
x5 Then $d\omega = (f_2 + f_3)\,\omega \wedge \omega$, and $t = (f_2 + f_3)\,\omega$ serves. ;; $\omega \wedge \omega = 0$, but $d\omega$ need not be 0 ;; The other factors are $a$ and $b$.
d $N \cdot \text{curl}\,N = 0$ ;; $dz - @k\,y\,dx$ ;; $dz - @k\,x\,dx$ // $dz - @k\,z\,dx$ // $dz - @k\,y\,dx - @k\,x\,dy$ ;; For $\omega = dz - @k\,y\,dx$ we get $\omega \wedge d\omega = @k\,dx \wedge dy \wedge dz$. For the others $d\omega$ is 0 or $@k\,dx \wedge \omega$ up to sign
T This is Frobenius' condition from the chapter on vector fields, written with forms.`, K(2, 9));
