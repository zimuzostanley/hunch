// Chapter 7: the proofs about Lie groups, the exponential map, covers, quotients and representations.
import { P, int, t } from './lib.js';
const K = (lo, hi) => ({ k: (r) => int(r, lo, hi) }), AB = 'A:A|X|C|U|P B:B|Y|Z|W|Q';

export const rotationsConnected = P('A:A|M|T|C R:R|S|Q v:v|w|u|y B:B|D|E|N s:s|t|r', t`
C The rotation group $SO(n)$ is connected: every $A \in SO(n)$ is joined to $I$ by a path in $SO(n)$.
> Use induction on $n$. The group $SO(1) = \{1\}$ is a point.
> Let $v = Ae_n$. In a plane that contains $v$ and $e_n$ turn step by step: there are rotations $R_s$ with $R_0 = I$ and $R_1v = e_n$, continuous in $s$.
> $R_1A$ keeps $e_n$ fixed. As it is orthogonal, it maps the vectors perpendicular to $e_n$ to such vectors. So it is a block $B \in SO(n - 1)$ next to a 1.
> By induction there is a path in $SO(n - 1)$ from $B$ to $I$. So $R_1A$ is joined to $I$ in $SO(n)$.
> $R_sA$ is a path from $A$ to $R_1A$. So $A$ is joined to $I$.
n - - 2 1,3 2,4
F $n$
x3 $R_1A$ keeps $e_n$ fixed. So it is a block $B \in O(n - 1)$ next to a 1, and $\det B$ may be 1 or -1. ;; $\det R_1A = 1$ and the last entry is 1 ;; So $\det B = 1$.
x4 By induction there is a path in $SO(n - 1)$ from $B$ to $I$, and in $O(n - 1)$ every matrix is joined to $I$ in the same way. ;; $\det$ is continuous and takes only the values 1 and -1 on $O(n - 1)$ ;; Matrices with determinant -1 can not be joined to $I$.
x5 $R_sA$ is a path from $A$ to $I$. ;; At $s = 1$ it is $R_1A$, which only fixes one vector ;; The path from $R_1A$ to $I$ must follow.
T Turn one column into place, then forget it. $O(n)$ has two parts, told apart by the determinant.`);
export const glComponents = P('A:A|M|T|C Q:Q|U|V R:R|N|W s:s|t|r D:D|E|J', t`
C The group $GL_n(\mathbb R)$ of invertible matrices has exactly two components: $\det > 0$ and $\det < 0$.
> By Gram and Schmidt $A = QR$ with $Q$ orthogonal and $R$ upper triangular with positive diagonal entries.
> $(1 - s)R + sI$ is upper triangular with positive diagonal entries for $0 \le s \le 1$. So it is invertible.
> So $Q((1 - s)R + sI)$ joins $A$ to $Q$ inside $GL_n(\mathbb R)$.
> If $\det A > 0$, then $Q \in SO(n)$, which is connected. So $A$ is joined to $I$.
> If $\det A < 0$, let $D$ be $I$ with one 1 changed to -1. As $\det DA > 0$, $DA$ is joined to $I$, so $A$ is joined to $D$.
> $\det$ is continuous and never 0 on $GL_n(\mathbb R)$. So the two parts are not joined to each other.
n - 1 1,2 3 4 -
F $n$
x2 For every invertible triangular $R$ the matrix $(1 - s)R + sI$ is invertible for $0 \le s \le 1$. ;; For $R = -I$ and $s = \frac12$ it is 0 ;; The diagonal entries must be positive.
x4 $Q$ is orthogonal, and $O(n)$ is connected. So $A$ is joined to $I$, whatever the sign of its determinant. ;; $O(n)$ has two parts ;; Only $SO(n)$ is connected, so $\det A > 0$ is needed.
x6 $\det$ is continuous. So even in the space of all square matrices no path joins a matrix with $\det > 0$ to one with $\det < 0$. ;; $(1 - 2s)$ times the $1 \times 1$ matrix 1 does so ;; Such a path passes a matrix with $\det = 0$. That is forbidden only in $GL_n(\mathbb R)$.
u4 that $SO(n)$ is connected
T Straighten the matrix to a rotation, then turn. In complex matrices one can walk round 0, and $GL_n(\mathbb C)$ is connected.`);
export const unitaryConnected = P('A:A|U|V|B Q:Q|R|S|C s:s|t|r c:c|a|b|h', t`
C The groups $U(n)$ and $SU(n)$ are connected.
> A unitary $A$ has an orthonormal basis of eigenvectors: $A = Q\,\text{diag}(e^{ic_1}, \dots, e^{ic_n})\,Q^{-1}$ with $Q$ unitary and real $c_j$.
> Put $A_s = Q\,\text{diag}(e^{isc_1}, \dots, e^{isc_n})\,Q^{-1}$. It is unitary for every $s$.
> $A_0 = I$ and $A_1 = A$. So $U(n)$ is connected.
> If $\det A = 1$, the sum $c_1 + \dots + c_n$ is a multiple of $2\pi$. Change $c_1$ by a multiple of $2\pi$ so that the sum is 0. $A$ stays the same.
> With this choice $\det A_s = e^{is(c_1 + \dots + c_n)} = 1$, so the path stays in $SU(n)$.
n - 1 2 1 2,4
F $n$ $j$
x1 A unitary $A$ has an orthonormal basis of eigenvectors with real eigenvalues: $A = Q\,\text{diag}(\pm1, \dots, \pm1)\,Q^{-1}$. ;; $iI$ is unitary, and its eigenvalues are $i$ ;; The eigenvalues are numbers $e^{ic}$ of length 1.
x4 If $\det A = 1$, the sum $c_1 + \dots + c_n$ is 0, whatever angles were chosen. ;; For $A = I$ all $c_j = 2\pi$ is possible ;; It is a multiple of $2\pi$, and one angle can be changed.
x5 With any choice of the angles $\det A_s = 1$ for all $s$. ;; $\det A_s = e^{is \cdot 2\pi k}$ if the sum is $2\pi k$ ;; The sum must be 0.
T Let all eigenvalues slide back along the circle to 1.`);

export const neighbourhoodGenerates = P('G:G|K|L|M|P U:U|V|W|A|B H:H|N|S|E|D h:h|x|a|p g:g|y|b|c|q', t`
C Let $G$ be a connected group and $U$ an open neighbourhood of 1. Then every element of $G$ is a finite product of elements of $U$ and their inverses.
> Let $H$ be the set of all such products. It is a subgroup and contains $U$.
> For $h \in H$ the set $hU$ lies in $H$, and it is an open neighbourhood of $h$. So $H$ is open.
> Multiplication by $g$ is a homeomorphism of $G$. So every set $gH$ is open.
> The complement of $H$ is the union of all $gH$ with $g \notin H$. So it is open too.
> $G$ is connected and $H$ is not empty. So $H = G$.
n - 1 2 3 2,4
F $g$ $h$
x2 For $h \in H$ the set $hU$ lies in $U$. So $H = U$, which is open. ;; In $\mathbb R$ with $U = (-1, 1)$ the sum $\frac12 + \frac34$ leaves $U$ ;; It lies in $H$, not in $U$.
x4 The complement of $H$ is one single set $gH$. So $H$ is half of $G$. ;; $\{1\}$ in a group with 3 elements has two other classes ;; There may be many. All of them are open.
x5 An open subgroup $H$ with an open complement is always the whole group. ;; The positive numbers in the group of all numbers other than 0 ;; $G$ must be connected.
d $G$ is connected ;; the real numbers other than 0 with $U = \left(\frac{1}{@k}, @k\right)$ ;; the positive numbers with $U = \left(\frac{1}{@k}, @k\right)$ // the circle with $U$ the turns by less than $\frac{1}{@k}$ // $SO(3)$ with $U$ the turns by less than $\frac{1}{@k}$ ;; Products of positive numbers are positive, so -1 is never reached. The other three groups are connected
u5 that $G$ is connected
T An open subgroup is closed as well. In a connected group small steps lead everywhere.`, K(2, 60));
export const closedSubgroup = P(`H:H|K|G|M L:L|E|S|D ${AB} W:N|V|T|P|Q`, t`
C A closed subgroup $H$ of $GL_n(\mathbb R)$ is a submanifold. Let $L$ be the set of all matrices $A$ with $e^{sA} \in H$ for all real $s$.
> Suppose $A_k \to 0$, $A_k \ne 0$, $e^{A_k} \in H$ and $\frac{A_k}{|A_k|} \to A$. Then $A \in L$: with $m_k$ the whole part of $\frac{s}{|A_k|}$, the powers $(e^{A_k})^{m_k}$ lie in $H$ and tend to $e^{sA}$, and $H$ is closed.
> $L$ is a linear space: for $A, B \in L$ we have $e^{A/k}e^{B/k} = e^{C_k}$ with $kC_k \to A + B$. So the limit argument puts $A + B$ into $L$.
> Let $W$ be a linear space that completes $L$. Then $(A, B) \mapsto e^Ae^B$ is a diffeomorphism from a neighbourhood of 0 in $L \times W$ to one of $I$.
> If $H$ is not equal to $e^L$ near $I$, there are $e^{A_k}e^{B_k} \in H$ with $A_k \in L$, $B_k \in W$, $0 \ne B_k \to 0$. Then $e^{B_k} \in H$ too.
> Some of the $\frac{B_k}{|B_k|}$ converge to a $B \in W$ with $|B| = 1$. By the limit argument $B \in L$. Contradiction.
n - 1 2 3 1,4
F $s$ $k$ $m$ $C$ $A$ $B$
x2 $L$ is a linear space: for $A, B \in L$ we have $e^{sA}e^{sB} = e^{s(A + B)}$ for all $s$. ;; That fails when $AB \ne BA$ ;; It holds in the limit of small steps, and by the limit argument that is enough.
x3 Let $W$ be a linear space that completes $L$. Then $(A, B) \mapsto e^Ae^B$ is a diffeomorphism from $L \times W$ to $GL_n(\mathbb R)$. ;; $e^A$ repeats itself for $A$ skew, as a turn by $2\pi$ is $I$ ;; Only near 0, by the inverse function theorem.
x5 The $\frac{B_k}{|B_k|}$ tend to 0, because $B_k \to 0$. ;; They have length 1 ;; Some of them converge to a $B$ of length 1.
u1 that $H$ is closed
d $H$ is closed ;; the line of slope $\sqrt{@k}$ wound round the torus ;; the line of slope $@k$ wound round the torus // $SO(@k)$ // the matrices of $GL_{@k}(\mathbb R)$ with determinant 1 ;; A line of irrational slope comes back near 1 again and again, and is no submanifold. The others are closed
T Small elements of a closed subgroup show a direction, and the subgroup contains the whole line in that direction.`, { k: (r) => [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20][int(r, 0, 15)] });

export const leftBracket = P(`${AB} g:g|h|p|q V:V|T|E|D`, t`
C On a matrix group let $X_A(g) = gA$, the field that left multiplication carries from $A$ at 1 to all $g$. Then $[X_A, X_B] = X_{AB - BA}$.
> $X_B(g) = gB$ is linear in $g$. So its derivative in the direction $V$ is $VB$.
> $[X_A, X_B](g)$ is the derivative of $X_B$ in the direction $X_A(g) = gA$, less the derivative of $X_A$ in the direction $gB$.
> So $[X_A, X_B](g) = gAB - gBA = g(AB - BA)$.
> For $g = 1$: $AB - BA$ is tangent to the group at 1, because the bracket of two tangent fields is tangent.
n - - 1,2 3
F $X$ $g$
x1 $X_B(g) = gB$ is linear in $g$. So its derivative in the direction $V$ is $BV$. ;; $(g + sV)B = gB + sVB$ ;; The matrix $B$ stands on the right.
x3 So $[X_A, X_B](g) = gAB + gBA$. ;; For $A = B$ the bracket must be 0 ;; There is a minus sign.
x4 For $g = 1$: $AB$ is tangent to the group at 1, because $A$ and $B$ are. ;; For rotations $A$ and $B$ are skew, and $A^2$ is symmetric ;; Only the difference $AB - BA$ is tangent.
T So the tangent space at 1 has a product of its own: the commutator.`);
export const oneParameter = P(`${AB} c:c|g|h|\\alpha s:s|t|r|u`, t`
C Every smooth $c : \mathbb R \to G$ into a matrix group with $c(s + h) = c(s)c(h)$ is $c(s) = e^{sA}$ with $A = c'(0)$.
> Differentiate $c(s + h) = c(s)c(h)$ in $h$ at $h = 0$: $c'(s) = c(s)A$.
> The curve $e^{sA}$ satisfies the same equation: differentiate its series term by term.
> Both curves are $I$ at $s = 0$, as $c(0) = c(0)c(0)$.
> A linear differential equation has one solution for each start. So $c(s) = e^{sA}$ for all $s$.
n - - - 1,2,3
F $G$ $h$
x1 Differentiate $c(s + h) = c(s)c(h)$ in $h$ at $h = 0$: $c'(s) = A$. ;; For $c(s) = e^s$ that would be $c' = 1$ ;; The factor $c(s)$ stays.
x3 Both curves are 0 at $s = 0$, as $c(0) = c(0) + c(0)$. ;; The rule has a product, and $c(0) = c(0)c(0)$ gives $I$ ;; An invertible matrix that is its own square is $I$.
x4 A linear differential equation has only one solution. So $c(s) = e^{sA}$. ;; $2e^{sA}$ solves it as well ;; One solution for each start, so the starts are needed.
u4 that solutions are unique
T A walk with the same step again and again: velocity $A$ at 1 fixes it for ever.`);
export const expLocal = P(`${AB} R:R|S|E|F`, t`
C The map $A \mapsto e^A$ is smooth, and it is a diffeomorphism from a neighbourhood of 0 to a neighbourhood of $I$.
> The series $\sum \frac{A^k}{k!}$ and the series of its derivatives converge evenly for $|A| \le r$, for every $r$. So $e^A$ is smooth.
> $e^A = I + A + R(A)$, where $|R(A)| \le |A|^2$ for $|A| \le 1$.
> So the derivative at 0 is $B \mapsto B$, the identity.
> By the inverse function theorem $A \mapsto e^A$ is a diffeomorphism near 0.
n - - 2 1,3
F $k$ $r$ $A$ $B$
x2 $e^A = I + A$, exactly, for small $A$. ;; For numbers $e^{0.1}$ is not 1.1 ;; There is a remainder of the size $|A|^2$.
x3 So the derivative at every matrix $A$ is the identity. ;; For numbers the derivative of $e^x$ is $e^x$ ;; The formula speaks about 0 only.
x4 By the inverse function theorem $A \mapsto e^A$ is a diffeomorphism from all matrices to all invertible ones. ;; A turn by $2\pi$ and the matrix 0 both give $I$ ;; It works near 0.
u4 the inverse function theorem
T So near $I$ a matrix group looks like its tangent space: a flat chart.`);
export const detExp = P('A:A|B|X|M|C|S f:f|h|w|q|p s:s|t|r|u', t`
C $\det e^A = e^{\text{tr}\,A}$ for every square matrix $A$.
> Let $f(s) = \det e^{sA}$. Then $f(s + y) = f(s)\det e^{yA}$, as $sA$ and $yA$ commute.
> $\det(I + yA + O(y^2)) = 1 + y\,\text{tr}\,A + O(y^2)$: every product other than that of the diagonal has two factors with $y$.
> So $f'(s) = f(s)\,\text{tr}\,A$.
> $f(0) = 1$, so $f(s) = e^{s\,\text{tr}\,A}$. Put $s = 1$.
n - - 1,2 3
F $O$ $y$
x2 $\det(I + yA + O(y^2)) = 1 + y\det A + O(y^2)$. ;; For $A = 3I$ with two rows it is $(1 + 3y)^2 = 1 + 6y + \dots$. The trace is 6 and $\det A$ is 9 ;; The trace appears: each diagonal entry gives one term with $y$.
x3 So $f'(s) = \text{tr}\,A$. ;; Then $f$ would be a straight line, and it is $e^{sa}$ for a number $a$ ;; The factor $f(s)$ stays.
x4 $f(0) = 0$, so $f(s) = s\,\text{tr}\,A$. ;; $e^0 = I$ has determinant 1 ;; $f(0) = 1$, and the solution is an exponential.
T So $e^A$ is always invertible, and trace 0 means determinant 1.`);

export const bchSecond = P(`${AB} C:M|K|H D:D|E|N s:s|t|r|u`, t`
C $e^{sA}e^{sB} = e^{s(A + B) + \frac{s^2}{2}(AB - BA) + O(s^3)}$ for small $s$.
> Multiply the series: $e^{sA}e^{sB} = I + s(A + B) + s^2\left(\frac12A^2 + AB + \frac12B^2\right) + O(s^3)$.
> For small $s$ this is $e^{sC + s^2D + O(s^3)}$ with some matrices $C, D$. The series of that is $I + sC + s^2\left(D + \frac12C^2\right) + O(s^3)$.
> Compare: $C = A + B$ and $D + \frac12C^2 = \frac12A^2 + AB + \frac12B^2$.
> $\frac12(A + B)^2 = \frac12(A^2 + AB + BA + B^2)$.
> So $D = AB - \frac12AB - \frac12BA = \frac12(AB - BA)$.
n - - 1,2 - 3,4
F $O$ $I$
x1 Multiply the series: $e^{sA}e^{sB} = I + s(A + B) + s^2\left(\frac12A^2 + \frac12B^2\right) + O(s^3)$. ;; $sA \cdot sB$ is missing ;; The product of the two linear terms gives $s^2AB$.
x4 $\frac12(A + B)^2 = \frac12A^2 + AB + \frac12B^2$. ;; $(A + B)(A + B)$ contains $BA$, which may differ from $AB$ ;; There is $\frac12AB + \frac12BA$ in the middle.
x5 So $D = \frac12(AB + BA)$. ;; For $A = B$ we have $e^{sA}e^{sA} = e^{2sA}$, so $D$ must be 0 ;; $AB - \frac12AB - \frac12BA$ is half the difference.
T $e^{A+B} = e^Ae^B$ fails by half the commutator, and then by smaller terms.`);
export const slNotOnto = P('A:A|B|X|M|C|N m:m|a|b|r|p c:c|h|w|s|v', t`
C The matrix $\begin{pmatrix}-@k & 0 \\ 0 & -\frac{1}{@k}\end{pmatrix}$ of $SL_2(\mathbb R)$ is not $e^A$ for any real $A$ with trace 0.
> $A$ has trace 0, so its eigenvalues are $m$ and $-m$ with $m^2 = -\det A$, a real number.
> So $m$ is real, or $m = ic$ with $c$ real.
> $e^A$ has the eigenvalues $e^m$ and $e^{-m}$. So its trace is $e^m + e^{-m} \ge 2$, or $e^{ic} + e^{-ic} = 2\cos c \ge -2$.
> So the trace of $e^A$ is never below $-2$.
> The given matrix has the trace $-\left(@k + \frac{1}{@k}\right) < -2$. So it is no such $e^A$.
n - 1 1,2 3 4
x2 So $m$ is a real number. ;; $\begin{pmatrix}0 & -1 \\ 1 & 0\end{pmatrix}$ has the eigenvalues $i$ and $-i$ ;; $m^2$ is real, but it may be negative.
x3 $e^A$ has the eigenvalues $m$ and $-m$, so its trace is 0. ;; $e^0 = I$ has trace 2 ;; The eigenvalues go into the exponential: $e^m$ and $e^{-m}$.
x4 So the trace of $e^A$ is never below 2. ;; The turn by $180°$ is $e^A$ for a skew $A$ and has trace -2 ;; In the second case only $\ge -2$ is known.
T $SL_2(\mathbb R)$ is connected, so its elements are products of exponentials, but not all are single ones.`, K(2, 90));

export const homDetermined = P('F:F|f|S E:E|h|T G:G|K|L A:A|X|B|C', t`
C Let $F, E$ be smooth homomorphisms from a connected matrix group $G$ to another, with the same derivative at 1. Then $F = E$.
> For $A$ tangent to $G$ at 1, $s \mapsto F(e^{sA})$ is a homomorphism from $\mathbb R$ with the velocity $dF(A)$ at 0.
> So $F(e^A) = e^{dF(A)}$, and in the same way $E(e^A) = e^{dE(A)}$.
> $dF = dE$ at 1, so $F$ and $E$ agree on all $e^A$. These fill a neighbourhood of 1.
> $G$ is connected, so every element is a finite product of elements of this neighbourhood and their inverses.
> Both maps are homomorphisms. So they agree on such products, and $F = E$.
n - 1 2 3 3,4
F $s$ $A$ $d$
x2 So $F(e^A) = dF(A)$, and in the same way $E(e^A) = dE(A)$. ;; For $A = 0$ the left side is 1 and the right side 0 ;; $dF(A)$ is a velocity. The end of the path is $e^{dF(A)}$.
x3 $F$ and $E$ agree on all $e^A$, and every element of a connected group is some $e^A$. ;; $SL_2(\mathbb R)$ is connected, and $\text{diag}(-2, -\frac12)$ is no exponential there ;; The $e^A$ fill at least a neighbourhood of 1.
x5 Two maps that agree on a neighbourhood of 1 agree everywhere. ;; Two bump functions can agree near 1 and differ elsewhere ;; It is true for homomorphisms, because of the products.
d $G$ is connected ;; the maps $\det$ and $1$ from $O(@k)$ to the numbers $\pm1$ ;; the maps $\det$ and $1$ from $U(@k)$ to the circle // two maps from $SO(@k)$ to a matrix group // two maps from $T^{@k}$ to the circle ;; $\det$ is 1 near $I$ on $O(@k)$, so both maps have derivative 0, but they differ on the part with determinant -1
u4 that $G$ is connected
T A homomorphism is known as soon as its first small steps are known.`, K(2, 60));
export const liftAlgebra = P('F:F|f|S G:G|K|M H:H|N|T A:A|X|C B:B|Y|Z E:E|V|W p:p|q|h', t`
C Let $G$ be simply connected and connected, and $p$ a linear map from the tangent space of $G$ at 1 to that of $H$ with $p([A, B]) = [p(A), p(B)]$. Then a homomorphism $F : G \to H$ with derivative $p$ exists.
> In $G \times H$ the fields that belong to the pairs $(A, p(A))$ span a field of planes of the dimension of $G$.
> The bracket of two of them belongs to $([A, B], [p(A), p(B)]) = ([A, B], p([A, B]))$. So the planes are involutive.
> By Frobenius' theorem there is a largest connected sheet $E$ through $(1, 1)$. Left multiplication by an element of $E$ carries $E$ to a sheet through a point of $E$, that is, to $E$. So $E$ is a subgroup.
> The projection $E \to G$ is a homomorphism, and its derivative is invertible. So it is a covering of $G$.
> $G$ is simply connected, so this covering is an isomorphism. Its inverse, followed by the projection to $H$, is $F$.
n - 1 2 1,3 4
F $A$ $B$
x2 The bracket of two of them belongs to $([A, B], [p(A), p(B)])$. For every linear $p$ this is $([A, B], p([A, B]))$. ;; $p(A) = 2A$ gives $4[A, B]$ and $2[A, B]$ ;; $p$ must respect brackets.
x4 The projection $E \to G$ is a homomorphism with invertible derivative. So it is an isomorphism, for every connected $G$. ;; $\mathbb R \to S^1$ has invertible derivative and is not one to one ;; It is a covering.
x5 A covering of a connected group is always an isomorphism. ;; $z \mapsto z^2$ on the circle covers it twice ;; $G$ must be simply connected.
d $G$ is simply connected ;; $G = S^1$, $H = \mathbb R$ and $p(x) = @k\,x$ ;; $G = \mathbb R$, $H = S^1$ and $p(x) = @k\,x$ // $G = SU(@k)$, $H = U(@k)$ and $p(A) = A$ // $G = \mathbb R^{@k}$, $H = T^{@k}$ and $p(A) = A$ ;; $\mathbb R$ has no compact subgroup but 0, so the only homomorphism $S^1 \to \mathbb R$ is 0. The other three groups $G$ are simply connected
u2 that $p$ respects brackets
u3 Frobenius' theorem
T The graph of the homomorphism is a sheet. Frobenius finds it.`, K(2, 60));
export const adjoint = P(`${AB} g:g|q|p G:G|K|M s:s|t|r`, t`
C Let $\text{Ad}_g(B) = gBg^{-1}$ on the tangent space of $G$ at 1. Its derivative at 1 in the direction $A$ is $\text{ad}_A(B) = AB - BA$, and if $G$ is connected, its kernel is the centre of $G$.
> $\text{Ad}_{gh} = \text{Ad}_g\text{Ad}_h$, so $s \mapsto \text{Ad}_{e^{sA}}$ is a homomorphism from $\mathbb R$.
> The derivative of $e^{sA}Be^{-sA}$ at $s = 0$ is $AB - BA$. So $\text{Ad}_{e^{sA}} = e^{s\,\text{ad}_A}$.
> If $g$ is in the centre, $gBg^{-1} = B$. So the centre lies in the kernel.
> If $\text{Ad}_g = 1$, then $ge^Bg^{-1} = e^{gBg^{-1}} = e^B$ for all $B$. So $g$ commutes with all elements near 1.
> $G$ is connected, so these generate $G$, and $g$ is in the centre. So the kernel is the centre.
n - 1 - - 3,4
F $A$ $B$ $h$
x2 The derivative of $e^{sA}Be^{-sA}$ at $s = 0$ is $AB + BA$. ;; For $B = A$ the curve does not move, so it must be 0 ;; The second exponential brings a minus sign.
x4 If $\text{Ad}_g = 1$, then $gB = B$ for all $B$. So $g = 1$. ;; $-1$ in $SU(2)$ has $\text{Ad} = 1$ ;; $\text{Ad}_g = 1$ says $gB = Bg$.
x5 An element that commutes with all elements near 1 commutes with all of $G$, connected or not. So it is in the centre. ;; In $O(2)$ each rotation commutes with all rotations, but not with the reflections ;; $G$ must be connected, so that small elements generate it.
d $G$ is connected ;; $O(2)$ ;; $SO(@k)$ // $U(@k)$ // $T^{@k}$ ;; In $O(2)$ the rotations act as 1, but only $I$ and $-I$ are in the centre. The other groups are connected
u5 that $G$ is connected
T $\text{Ad}$ measures how far a group is from being commutative.`, K(3, 60));

export const doubleCover = P('q:q|x|h|g p:p|r|y|k u:u|a|n|m v:v|w|z R:R|T|Q|A', t`
C For a unit quaternion $q$ let $R_q(v) = qv\bar q$ on $\mathbb R^3$, the span of $i, j, k$. This is a homomorphism from $S^3 = SU(2)$ on to $SO(3)$, and exactly two quaternions give each rotation.
> $|qv\bar q| = |v|$ and $R_{pq} = R_pR_q$. As $S^3$ is connected, $\det R_q = 1$. So $R_q \in SO(3)$.
> Write $q = \cos c + u\sin c$ with a unit vector $u$. Then $R_q(u) = u$, and for $v \perp u$ we get $R_q(v) = \cos 2c\;v + \sin 2c\;u \times v$: a turn about $u$ by $2c$.
> Every rotation of space is a turn about an axis. So the homomorphism is onto.
> $R_q = 1$ means that $2c$ is a multiple of $2\pi$. So $q = 1$ or $q = -1$.
> So $R_p = R_q$ exactly when $p = q$ or $p = -q$.
n - 1 2 2 1,4
F $c$ $R$ $p$ $q$ $u$ $v$
x2 Write $q = \cos c + u\sin c$ with a unit vector $u$. Then $R_q$ is the turn about $u$ by $c$. ;; $q = i$ has $c = 90°$ and sends $j$ to $ij\bar i = -j$, a half turn ;; $q$ stands on both sides, so the angle is $2c$.
x4 $R_q = 1$ means that $2c$ is a multiple of $2\pi$. So $q = 1$. ;; $c = \pi$ gives $q = -1$, and $(-1)v(-1) = v$ ;; $c$ may be 0 or $\pi$.
x5 So $R_p = R_q$ exactly when $p = q$. ;; $R_{-q}(v) = (-q)v(-\bar q) = R_q(v)$ ;; $p\bar q$ may also be $-1$.
T Two quaternions, one rotation: half the angle is hidden in $q$.`);
export const beltTrick = P('c:c|a|b|g|k h:h|w|s|p|q u:u|v|n|m R:R|P|Q|F', t`
C The loops in $SO(3)$ from 1 fall into exactly two classes under deformation. Let $R : S^3 \to SO(3)$ be the double cover.
> In $S^3$ every loop can be shrunk: move it off one point, and the rest of the sphere is a ball.
> A loop $c$ in $SO(3)$ from 1 has exactly one lift to a path $h$ in $S^3$ from 1. It ends at 1 or at $-1$, and deforming the loop does not change its end.
> If the lift ends at 1, it is a loop, so it can be shrunk. Its image under $R$ shrinks $c$.
> If two loops have lifts that end at $-1$, then the first followed by the second backwards has a lift that ends at 1. So the two loops can be deformed into each other.
> The full turn about an axis has the lift $\cos\frac x2 + u\sin\frac x2$, $0 \le x \le 2\pi$. It ends at $-1$, so the full turn can not be shrunk. There are exactly two classes.
n - - 1,2 2,3 2,3,4
F $x$ $u$ $R$ $S$ $h$
x3 Whether the lift ends at 1 or at $-1$, $c$ can be shrunk. ;; A shrinking of $c$ would move the end of the lift from $-1$ to 1 ;; A lift that ends at $-1$ is no loop.
x4 If two loops have lifts that end at $-1$, then the first followed by the second has a lift that ends at $-1$ too. ;; The lift of the second starts at $-1$ and ends at $(-1)(-1)$ ;; It ends at 1. So the full turn, done twice, can be shrunk.
x5 The full turn about an axis has the lift $\cos\frac x2 + u\sin\frac x2$, $0 \le x \le 2\pi$. It ends at 1, so it can be shrunk. ;; $\cos\pi = -1$ ;; It ends at $-1$.
T Two full turns undo each other, one does not. That is the belt trick.`);

export const finiteQuotient = P('M:M|N|X|Y H:H|G|J|L U:U|A|B|C V:V|W|E|D p:p|z|a|c q:q|y|b|d g:g|h|r|s', t`
C Let a group $H$ act freely on a manifold $M$ by diffeomorphisms, so that for each compact $K$ only finitely many $g$ have $gK \cap K \ne \emptyset$. Then $M/H$ is a manifold.
> Let $K$ be a compact neighbourhood of $p$. Only finitely many $g$ have $gK \cap K \ne \emptyset$, and $gp \ne p$ for each $g \ne 1$. So a smaller neighbourhood $U$ of $p$ has disjoint images $gU$.
> So the projection is one to one on $U$, and a chart on $U$ gives a chart of $M/H$.
> Two such charts differ, where they overlap, by one of the maps $x \mapsto gx$. So the changes of charts are smooth.
> Let $p, q$ lie in different orbits, and let $K$ be a compact neighbourhood of both. Only finitely many $g$ have $gK \cap K \ne \emptyset$, and $gp \ne q$. So small neighbourhoods $U$ of $p$ and $V$ of $q$ have no $gU$ that meets $V$, and $M/H$ is Hausdorff.
> A countable base of $M$ gives one of $M/H$. So $M/H$ is a manifold, and $M \to M/H$ is a covering.
n - 1 2 - 3,4
F $x$ $U$ $V$ $p$ $g$ $K$
x1 The action is free: $gp \ne p$ for $g \ne 1$. That alone gives $p$ a neighbourhood $U$ whose images $gU$ are disjoint. ;; Turn the circle by all multiples of $\sqrt2$: free, but every orbit comes back near $p$ ;; The condition on compact sets is needed as well.
x3 Two such charts differ, where they overlap, by the identity. ;; $U$ and $gU$ give charts of the same part of $M/H$ ;; They differ by one of the maps of the group, and these are smooth.
x4 Every quotient of a Hausdorff space is Hausdorff. ;; Glue all $x \ne 0$ in $\mathbb R$ to one point. Every neighbourhood of 0 contains that point ;; It follows here from the condition on compact sets.
d the action is free ;; $x \mapsto -x$ on $\mathbb R^{@k}$ ;; $x \mapsto -x$ on $S^{@k}$ // all shifts by whole numbers on $\mathbb R^{@k}$ // the turns by multiples of $\frac{2\pi}{@k}$ on the circle ;; The map $x \mapsto -x$ of $\mathbb R^{@k}$ fixes 0, and round the class of 0 the quotient is a cone over $\mathbb{RP}^{@k-1}$. The others move every point
T Tori, projective spaces and lens spaces are all made in this way.`, K(3, 60));
export const sphereQuotient = P('n:n|m|k|l A:A|M|R|C|G|P B:B|D|E|N|H|Q X:X|Y|Z|K|W|V e:e|u|v|w|b', t`
C $S^n = SO(n + 1)/SO(n)$, where $SO(n)$ is the group of rotations that fix $e_1$.
> Every unit vector is the first column of a matrix in $SO(n + 1)$. So $SO(n + 1)$ moves $e_1$ to every point of $S^n$.
> $Ae_1 = e_1$ means that $A$ is a 1 next to a block $B$ with $B \in SO(n)$.
> So $A\,SO(n) \mapsto Ae_1$ is well defined, one to one and on to $S^n$.
> The derivative of $A \mapsto Ae_1$ sends $AX$, $X$ skew, to $AXe_1$. The first column of $X$ is any vector with first entry 0, so all vectors perpendicular to $Ae_1$ are reached: a submersion.
> So $A\,SO(n) \mapsto Ae_1$ is a diffeomorphism. The dimensions fit: $\frac{(n + 1)n}{2} - \frac{n(n - 1)}{2} = n$.
n - - 1,2 - 3,4
F $n$ $A$
x2 $Ae_1 = e_1$ means that $A$ is a 1 next to a block $B$ with $B \in O(n)$, of either determinant. ;; $\det A = 1 \cdot \det B$ and $A \in SO(n + 1)$ ;; So $\det B = 1$.
x4 The derivative of $A \mapsto Ae_1$ sends $AX$, $X$ skew, to $AXe_1$. The first column of $X$ is any vector at all, so all vectors of $\mathbb R^{n+1}$ are reached. ;; A skew matrix has 0 on the diagonal ;; The first entry is 0, and the image is the tangent space of the sphere.
x5 So $A\,SO(n) \mapsto Ae_1$ is a diffeomorphism. The dimensions fit: $\frac{(n + 1)n}{2} - \frac{n(n - 1)}{2} = 2n$. ;; For $n = 2$ it is $3 - 1$ ;; The difference is $n$.
T A space on which a group moves every point to every other is the group divided by the stabiliser of one point.`);
export const specialUnitaryLoops = P('c:c|a|b|h|w|g|p|q|s A:A|M|U|B|C|X|Y|P|Q', t`
C $SU(n)$ is simply connected for every $n \ge 1$.
> $SU(n)$ moves $e_n$ to every point of the sphere $S^{2n-1}$ in $\mathbb C^n$, and the matrices that fix $e_n$ form a copy of $SU(n - 1)$. So $A \mapsto Ae_n$ is a bundle with this fibre.
> Let $n \ge 2$ and let $c$ be a loop in $SU(n)$ from $I$. Its image is a loop in $S^{2n-1}$, and $2n - 1 \ge 3$. So the image can be shrunk to the point $e_n$.
> Lift this shrinking to $SU(n)$. It deforms $c$ into a loop in the fibre over $e_n$, a copy of $SU(n - 1)$.
> $SU(1)$ is one point. So by induction the loop in the fibre can be shrunk, and with it $c$.
n - - 1,2 3
F $n$ $S$
x1 $SU(n)$ moves $e_n$ to every point of the sphere $S^{2n-1}$ in $\mathbb C^n$, and the matrices that fix $e_n$ form a copy of $U(n - 1)$. ;; Then the determinant could be any number of length 1 ;; The block has determinant 1, so it is $SU(n - 1)$.
x2 Let $n \ge 1$ and let $c$ be a loop in $SU(n)$ from $I$. Every loop in a sphere can be shrunk, and so can its image in $S^{2n-1}$. ;; The loop once round $S^1$ can not ;; $2n - 1 \ge 3$ is needed, so $n \ge 2$.
x4 $SU(1)$ is a circle. So by induction the loop in the fibre goes round this circle, and $c$ can not be shrunk. ;; $SU(1)$ holds the $1 \times 1$ matrices with determinant 1 ;; It is the point 1.
T The same bundle for $SO(n)$ starts at $SO(2)$, a circle, and there two classes are left.`);

export const invariantVolume = P('G:G|K|L|M h:h|a|b|q f:f|F|u|w c:c|m|r|s', t`
C A compact Lie group $G$ has a volume $dg$ of total 1 that does not change under left and right multiplication.
> Take a volume element at 1 and carry it to every $g$ by left multiplication. This gives a volume $dg$ with $\int f(hg)\,dg = \int f(g)\,dg$.
> Right multiplication by $h$ commutes with left multiplications. So it turns $dg$ into another left-invariant volume, that is, into $c(h)\,dg$ with a number $c(h) > 0$.
> $G$ is compact, so its total volume is a finite number. Right multiplication maps $G$ on to $G$, so the total does not change, and $c(h) = 1$.
> So $dg$ is invariant on both sides. Divide it by the total volume.
n - 1 1,2 1,3
F $g$ $f$ $h$
x2 Right multiplication by $h$ commutes with left multiplications. So it leaves $dg$ as it is, in every Lie group. ;; In the group of maps $x \mapsto ax + b$ of the line the two volumes differ ;; It turns $dg$ into a multiple $c(h)\,dg$.
x3 The total volume of a Lie group is always a finite number. Right multiplication does not change it, so $c(h) = 1$. ;; $\mathbb R$ has infinite length ;; It is finite because $G$ is compact.
x4 So $dg$ is invariant on both sides, and any volume on $G$ has this property. ;; On the circle $(2 + \cos x)\,dx$ is not invariant ;; It is the one carried round from a volume element at 1.
d $G$ is compact ;; the maps $x \mapsto ax + b$ of the line with $a > 0$ ;; $SU(@k)$ // $SO(@k)$ // the torus $T^{@k}$ ;; For the maps $ax + b$ the left-invariant volume is $\frac{da\,db}{a^2}$ and the right-invariant one $\frac{da\,db}{a}$. The other three are compact
u3 that $G$ is compact
T Now one can take averages over a group.`, K(2, 60));
export const invariantProduct = P(`G:G|K|M ${AB} C:N|T|D h:h|q|p s:s|t|r`, t`
C The tangent space at 1 of a compact group $G$ has an inner product $(A, B)$ with $(\text{Ad}_hA, \text{Ad}_hB) = (A, B)$ for all $h$.
> Take any inner product $\langle A, B\rangle$ and average: $(A, B) = \int\langle\text{Ad}_gA, \text{Ad}_gB\rangle\,dg$.
> $(A, A)$ is the average of a positive continuous function on a compact group if $A \ne 0$. So it is finite and positive.
> $(\text{Ad}_hA, \text{Ad}_hB) = \int\langle\text{Ad}_{gh}A, \text{Ad}_{gh}B\rangle\,dg = (A, B)$, as $dg$ does not change under $g \mapsto gh$.
> Differentiate along $h = e^{sC}$ at $s = 0$: $([C, A], B) + (A, [C, B]) = 0$.
n - 1 1 3
F $g$ $A$ $B$
x2 $(A, A)$ is an integral of a positive function. So it is a finite positive number, on every Lie group. ;; $\int_{\mathbb R} 1\,dx$ is not finite ;; The group is compact, and that makes it finite.
x3 $(\text{Ad}_hA, \text{Ad}_hB) = (A, B)$, because $\text{Ad}_h$ preserves every inner product. ;; $\text{Ad}_h$ can tilt an inner product with unequal axes on the space of $SO(3)$ ;; It is the average that is preserved, as $dg$ is invariant.
x4 Differentiate along $h = e^{sC}$ at $s = 0$: $([C, A], B) = (A, [C, B])$. ;; With $A = B$ and $C$ a turn in $\mathbb R^3$ that is fine, but for $A = (1, 0, 0)$, $B = (0, 1, 0)$, $C = (0, 0, 1)$ the sides are 1 and $-1$ ;; The product rule gives a sum that is 0.
T Average over the group, and any quantity becomes invariant. Carried round by left multiplication this is a metric invariant on both sides.`);
export const suTwoWeights = P('H:H|D|T E:E|A|X F:F|B|Y v:v|w|u c:c|a|b V:V|W|U n:n|m|r', t`
C In an irreducible complex representation $V$ of $SU(2)$ of finite dimension the matrix $H$ has the eigenvalues $n, n - 2, \dots, -n$, each once. Here $[H, E] = 2E$, $[H, F] = -2F$, $[E, F] = H$.
> If $Hv = cv$, then $H(Ev) = (c + 2)Ev$ and $H(Fv) = (c - 2)Fv$.
> $V$ has finite dimension, so there is an eigenvector $v$ of $H$ with $Ev = 0$. Let $Hv = cv$, and put $v_k = F^kv$.
> By induction $Ev_k = k(c - k + 1)v_{k-1}$.
> Let $v_n$ be the last $v_k$ that is not 0. Then $0 = Ev_{n+1} = (n + 1)(c - n)v_n$. So $c = n$.
> The span of $v_0, \dots, v_n$ is mapped to itself by $H, E, F$. $V$ is irreducible, so it is all of $V$, and $Hv_k = (n - 2k)v_k$.
n - 1 1,2 3 1,3,4
F $k$ $v$ $c$
x1 If $Hv = cv$, then $H(Ev) = cEv$ and $H(Fv) = cFv$. ;; $HEv = EHv + 2Ev$ ;; The eigenvalue moves by 2.
x3 By induction $Ev_k = kc\,v_{k-1}$. ;; $Ev_1 = EFv = Hv = cv$, and $Ev_2 = Hv_1 + FEv_1 = (c - 2)v_1 + cv_1$, which is $2(c - 1)v_1$ ;; Each step lowers the eigenvalue of $H$ by 2, and the sum gives $k(c - k + 1)$.
x4 Let $v_n$ be the last $v_k$ that is not 0. Then $0 = Ev_{n+1} = (n + 1)(c - n)v_n$. So $c = n + 1$. ;; $n + 1$ and $v_n$ are not 0, so $c - n$ is ;; $c = n$, a whole number.
u5 that $V$ is irreducible
T One for each $n$: the polynomials of degree $n$ in two variables, of dimension $n + 1$.`);

export const abelianTorus = P('G:G|K|M|P L:L|V|E|W N:N|H|D|F A:A|X|C|U B:B|Y|Z|Q', t`
C A compact connected commutative Lie group $G$ of dimension $n$ is a torus. Let $L = \mathbb R^n$ be its tangent space at 1.
> $G$ is commutative. So $e^{A + B} = e^Ae^B$, and $A \mapsto e^A$ is a homomorphism from $L$ to $G$.
> Its image is a subgroup that contains a neighbourhood of 1. $G$ is connected, so the image is $G$.
> $A \mapsto e^A$ is one to one near 0. So its kernel $N$ is a discrete subgroup of $L$.
> A discrete subgroup of $\mathbb R^n$ consists of the whole combinations of $k$ independent vectors.
> So $G = L/N = T^k \times \mathbb R^{n-k}$.
> $G$ is compact. So $k = n$ and $G = T^n$.
n - 1 1 3 2,4 5
F $n$ $k$
x1 For every Lie group $e^{A + B} = e^Ae^B$. So $A \mapsto e^A$ is a homomorphism from $L$ to $G$. ;; It fails for matrices with $AB \ne BA$ ;; $G$ is commutative, and that is needed.
x3 $A \mapsto e^A$ is one to one near 0. So its kernel $N$ is 0. ;; For the circle all multiples of $2\pi$ are in the kernel ;; It is discrete.
x5 So $G = L/N$, and $L/N$ is $T^n$ for every discrete subgroup $N$ of $L$. ;; For $N = 0$ it is $\mathbb R^n$ ;; There may be directions without a vector of $N$.
d $G$ is compact ;; $T^{@k} \times \mathbb R$ ;; $T^{@k}$ // the diagonal matrices in $U(@k)$ // the diagonal matrices in $SU(@k)$ ;; $T^{@k} \times \mathbb R$ is connected and commutative, but no torus. The others are compact
u6 that $G$ is compact
T Without connected one gets a torus times a finite commutative group.`, K(2, 90));
export const polar = P('A:A|M|B|C|X Q:Q|U|R|O|V H:P|H|S|D|E x:x|v|y|w', t`
C Every invertible real matrix $A$ is $QH$ in exactly one way with $Q$ orthogonal and $H$ symmetric with positive eigenvalues.
> $A^TA$ is symmetric, and $x \cdot A^TAx = |Ax|^2 > 0$ for $x \ne 0$. So its eigenvalues are positive.
> So $A^TA$ has exactly one symmetric square root $H$ with positive eigenvalues: the same eigenvectors, and the roots of the eigenvalues.
> Put $Q = AH^{-1}$. Then $Q^TQ = H^{-1}A^TAH^{-1} = I$.
> If $A = QH$ is any such product, then $A^TA = HQ^TQH = H^2$. So $H$ is the positive root of $A^TA$, and $Q = AH^{-1}$. There is only one way.
n - 1 2 2
F $Q$ $H$ $x$
x1 $A^TA$ is symmetric, and its eigenvalues are positive for every square matrix $A$. ;; For $A = 0$ they are 0 ;; $|Ax|^2 > 0$ uses that $A$ is invertible.
x2 So $A^TA$ has exactly one symmetric square root $H$. ;; $-H$ is another ;; Exactly one with positive eigenvalues.
x3 Put $Q = H^{-1}A$. Then $Q^TQ = A^TH^{-2}A = I$. ;; $H^{-2} = (A^TA)^{-1} = A^{-1}(A^T)^{-1}$ gives $A^TA^{-1}(A^T)^{-1}A$, which is not $I$ in general ;; $H$ must stand on the right.
x4 If $A = QH$ is any such product, then $A^TA = Q^2H^2$. So $Q$ is not fixed by $A$. ;; $(QH)^TQH = HQ^TQH$ ;; $Q$ drops out, and $H^2 = A^TA$.
T So $GL_n(\mathbb R)$ looks like $O(n)$ times a flat space of symmetric matrices.`);
