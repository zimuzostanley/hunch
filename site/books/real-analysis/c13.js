// Chapter 13: differentiation in several variables. Operator norms, the total derivative, chain rule, Taylor, linear systems.
import { FH, FN, IX, M, P, V, blend, chapter, co, det2, fr, frac, int, letters, lin, mat2, matmul, nonzero, num, nums, par, pick, pm, proofs, range, ratio, red, round, single, t, tr2, verdict } from './libb.js';

// ---------- Proofs: norms
const product = P({ A: 'ASPLUCD', B: 'BTQKWXN', x: 'xyuvwp' }, t`
C For square matrices $@A, @B$ and the Euclidean operator norm, $\|@A@B\| \le \|@A\|\,\|@B\|$.
> For any matrix $M$ and $z \ne 0$, the vector $\frac{z}{|z|}$ has length 1, so $|Mz| \le \|M\|\,|z|$.
> Let $|@x| \le 1$. With $M = @A$ and $z = @B@x$: $|@A@B@x| \le \|@A\|\,|@B@x|$.
> With $M = @B$ and $z = @x$: $|@B@x| \le \|@B\|\,|@x| \le \|@B\|$.
> So $|@A@B@x| \le \|@A\|\,\|@B\|$ whenever $|@x| \le 1$.
> Take the supremum over all such $@x$.
n - 1 2 2,3 4
x1 For any matrix $M$ and any $z$, $|Mz| = \|M\|\,|z|$. ;; The norm is the greatest stretch, not the stretch of every vector ;; Only $|Mz| \le \|M\|\,|z|$ holds.
x2 Let $|@x| \le 1$. With $M = @A$ and $z = @x$: $|@A@B@x| \le \|@A\|\,|@x|$. ;; The vector that $@A$ acts on is $@B@x$, not $@x$ ;; $|@A@B@x| \le \|@A\|\,|@B@x|$.
x5 The $@x$ that gives $\|@A\|$ also gives $\|@B\|$, so in fact $\|@A@B\| = \|@A\|\,\|@B\|$. ;; Each matrix has its own best direction, and they need not fit together ;; The inequality can be strict: two matrices that are not 0 can have product 0.
u5 the definition of the norm of $@A@B$
u3 the vector $@x$ having length at most 1
T A norm is a promise about the worst case, and two promises multiply.`);
const neumann = P({ B: 'BTKNSCWX', n: ['n', 'm', 'j'], S: 'SRU' }, t`
C If a square matrix $@B$ has $\|@B\| < 1$, then $I - @B$ is invertible.
> Put $@S_@n = I + @B + \dots + @B^@n$. Each power has $\|@B^k\| \le \|@B\|^k$.
> The numbers $\|@B\|^k$ have a finite sum, so $(@S_@n)$ is a Cauchy sequence of matrices.
> The space of matrices is complete, so $@S_@n$ tends to some matrix $@S$.
> Multiplying out, $(I - @B)@S_@n = I - @B^{@n+1}$, and $\|@B^{@n+1}\| \to 0$.
> Letting $@n \to \infty$: $(I - @B)@S = I$, and in the same way $@S(I - @B) = I$.
n - 1 2 1 3,4
x2 The matrices $@B^k$ tend to 0, so $(@S_@n)$ is a Cauchy sequence of matrices. ;; Terms that tend to 0 do not make a series converge ;; It is the finite sum of $\|@B\|^k$ that gives a Cauchy sequence.
x4 Multiplying out, $(I - @B)@S_@n = I$ for every $@n$. ;; The last power is left over when the sum telescopes ;; $(I - @B)@S_@n = I - @B^{@n+1}$.
x1 Put $@S_@n = I + @B + \dots + @B^@n$. Each power has $\|@B^k\| = k\|@B\|$. ;; Norms of products multiply, they do not add ;; $\|@B^k\| \le \|@B\|^k$.
u3 completeness of the space of matrices
u2 $\|@B\| < 1$
d $\|@B\| < 1$ ;; $@B = I$ ;; $@B = 2I$ // $@B = -I$ // $@B = 3I$ ;; $I - @B$ is then 0. The others are outside the theorem, yet $I - @B$ happens to be invertible.
T It is the geometric series, with matrices in place of numbers.`);
const openSet = P({ A: 'ASPLUCTQMNXY', H: 'HEKBDRFGJVWZ' }, t`
C If $@A$ is an invertible matrix and $\|@H\| < \frac{1}{\|@A^{-1}\|}$, then $@A + @H$ is invertible.
> Write $@A + @H = @A(I + @A^{-1}@H)$.
> By the bound on $@H$, $\|@A^{-1}@H\| \le \|@A^{-1}\|\,\|@H\| < 1$.
> By the geometric series for matrices, $I + @A^{-1}@H$ is invertible.
> A product of invertible matrices is invertible, so $@A + @H$ is.
n - - 2 1,3
x1 Write $@A + @H = @A(I + @H@A^{-1})$. ;; Multiplied out this gives $@A + @A@H@A^{-1}$, as matrices need not commute ;; $@A(I + @A^{-1}@H) = @A + @H$.
x2 By the bound on $@H$, $\|@A^{-1}@H\| \le \frac{\|@H\|}{\|@A\|} < 1$. ;; The norm of an inverse is not the inverse of the norm ;; Only $\|@A^{-1}\| \ge \frac{1}{\|@A\|}$ holds. Keep $\|@A^{-1}\|$.
x4 A sum of invertible matrices is invertible, so $@A + @H$ is. ;; Sums of invertible matrices can be singular, as in $I + (-I)$ ;; It is the product that stays invertible.
u2 the bound on $\|@H\|$
u1 that $@A$ is invertible
d the bound on $\|@H\|$ is strict ;; $@A = 2I$ and $@H = -2I$ ;; $@A = 2I$ and $@H = 2I$ // $@A = I$ and $@H = I$ // $@A = 3I$ and $@H = 3I$ ;; There $\|@H\| = \frac{1}{\|@A^{-1}\|}$ exactly, and the sum is 0.
T So the invertible matrices form an open set, and the radius $\frac{1}{\|@A^{-1}\|}$ is the best possible.`);
const inverseContinuous = P({ A: 'ABCDFGHKLMNPQSTUVWXYZ', n: ['n', 'k', 'j', 'm', 'i', 'l'] }, t`
C If invertible matrices $@A_@n$ tend to an invertible matrix $@A$, then $@A_@n^{-1} \to @A^{-1}$.
> Check by multiplying out: $@A_@n^{-1} - @A^{-1} = @A_@n^{-1}(@A - @A_@n)@A^{-1}$.
> Taking norms, $\|@A_@n^{-1}\| \le \|@A^{-1}\| + \|@A_@n^{-1}\|\,\|@A - @A_@n\|\,\|@A^{-1}\|$.
> For large $@n$, $\|@A - @A_@n\|\,\|@A^{-1}\| \le \frac12$, and so $\|@A_@n^{-1}\| \le 2\|@A^{-1}\|$.
> Put this in the first line: $\|@A_@n^{-1} - @A^{-1}\| \le 2\|@A^{-1}\|^2\,\|@A - @A_@n\| \to 0$.
x1 Check by multiplying out: $@A_@n^{-1} - @A^{-1} = (@A - @A_@n)^{-1}$. ;; The inverse of a difference is not the difference of the inverses ;; Multiply $@A_@n^{-1}(@A - @A_@n)@A^{-1}$ out to see the right form.
x3 The numbers $\|@A_@n^{-1}\|$ are bounded, because every $@A_@n$ is invertible. ;; Inverses of a sequence of invertible matrices can grow without bound ;; The bound comes from $@A_@n$ being close to the invertible $@A$.
x4 Put this in the first line: $\|@A_@n^{-1} - @A^{-1}\| \le 2\|@A^{-1}\|$, which tends to 0. ;; That bound does not depend on the index, so it tends to nothing ;; The factor $\|@A - @A_@n\|$ is what tends to 0.
u3 that $@A$, the limit, is invertible, beyond writing $@A^{-1}$
T First bound the inverses, then use the bound. The same two steps show that $\frac1x$ is continuous.
d the limit $@A$ is invertible ;; $@A_@n = \frac{1}{@n}I$ ;; $@A_@n = (2 + \frac{1}{@n})I$ // $@A_@n = -I$ // $@A_@n = (1 - \frac{1}{2@n})I$ ;; These tend to 0, and the inverses $@nI$ have no limit.`);
const singular = P({ A: 'ASBTLC', v: 'vuwe', x: 'xyz', c: 'cab' }, t`
C For a real matrix $@A$, $\|@A\|^2$ is the largest eigenvalue $\lambda$ of $@A^T@A$.
> For every $@x$, $|@A@x|^2 = @x \cdot @A^T@A@x$, and $@A^T@A$ is symmetric.
> By the spectral theorem there is an orthonormal basis $@v_i$ with $@A^T@A@v_i = \lambda_i@v_i$.
> Write $@x = \sum @c_i@v_i$. Then $|@A@x|^2 = \sum \lambda_i@c_i^2$ and $|@x|^2 = \sum @c_i^2$.
> So $|@A@x|^2 \le \lambda|@x|^2$ for the largest eigenvalue $\lambda$, which gives $\|@A\|^2 \le \lambda$.
> For the unit eigenvector $@v$ of $\lambda$ there is equality, so $\|@A\|^2 = \lambda$.
x2 By the spectral theorem there is an orthonormal basis $@v_i$ with $@A@v_i = \lambda_i@v_i$. ;; It is $@A^T@A$ that is symmetric, not $@A$ ;; Apply the spectral theorem to $@A^T@A$.
x4 So $|@A@x|^2 \le \lambda^2|@x|^2$ for the largest eigenvalue $\lambda$, which gives $\|@A\| \le \lambda$. ;; The sum above has $\lambda_i$ to the first power ;; $\sum \lambda_i@c_i^2 \le \lambda\sum @c_i^2$.
x3 Write $@x = \sum @c_i@v_i$. Then $|@A@x|^2 = \left(\sum \lambda_i@c_i\right)^2$ and $|@x|^2 = \sum @c_i^2$. ;; For orthogonal vectors the squares of the lengths add, and there are no cross terms ;; $|@A@x|^2 = \sum \lambda_i@c_i^2$.
u2 that $@A^T@A$ is symmetric
u3 that the basis is orthonormal
T The square root of that eigenvalue is the largest singular value. For a symmetric matrix it is the largest $|\lambda|$ of the matrix itself.`);

// ---------- Proofs: the derivative
const unique = P({ f: FH, L: 'LSPA', K: 'KTQB', a: 'abcpq', v: 'vuw' }, t`
C If linear maps $@L$ and $@K$ both satisfy $@f(@a + h) = @f(@a) + @Lh + o(|h|)$, with $@K$ in place of $@L$ for the second, then $@L = @K$.
> Subtract the two statements: $(@L - @K)h = o(|h|)$.
> Fix a vector $@v \ne 0$ and put $h = s@v$ with $s > 0$. Then $\frac{|(@L - @K)(s@v)|}{|s@v|} \to 0$ as $s \to 0$.
> By linearity that quotient equals $\frac{|(@L - @K)@v|}{|@v|}$ for every $s$.
> A constant that tends to 0 is 0, so $(@L - @K)@v = 0$.
> The vector $@v$ was any, so $@L = @K$.
x1 Subtract the two statements: $(@L - @K)h = 0$ for all small $h$. ;; Two errors of size $o(|h|)$ need not cancel, they leave an error of size $o(|h|)$ ;; $(@L - @K)h = o(|h|)$.
x3 By linearity that quotient equals $\frac{s\,|(@L - @K)@v|}{|@v|}$, which tends to 0. ;; The factor $s$ is also in the denominator and cancels ;; The quotient does not depend on $s$ at all, which is the point.
x4 A constant that tends to 0 is 0, so $@L - @K = 0$. ;; Only the one vector has been tested so far ;; First $(@L - @K)@v = 0$, and then use that $@v$ was any vector.
u3 that the maps are linear
u5 that the vector $@v$ was arbitrary
T A linear map has the same behaviour at every scale, so it can not hide in a small error.`);
const partials = P({ f: FH, L: 'LSKTA', a: 'abcpq', j: 'jik', s: 'sth' }, t`
C If $@f : U \to \mathbb R^m$ is differentiable at $@a$ with derivative $@L$, then $@f$ is continuous at $@a$ and $\partial_@j@f(@a) = @Le_@j$.
> By definition $@f(@a + h) = @f(@a) + @Lh + r(h)$ with $\frac{|r(h)|}{|h|} \to 0$ as $h \to 0$.
> Take $h = @se_@j$ with $@s \ne 0$, which has length $|@s|$.
> Then $\frac{@f(@a + @se_@j) - @f(@a)}{@s} = @Le_@j + \frac{r(@se_@j)}{@s}$.
> The last term tends to 0, so the partial derivative exists and is $@Le_@j$.
> For any $h$, $|@f(@a + h) - @f(@a)| \le \|@L\|\,|h| + |r(h)| \to 0$, which is continuity.
n - 1 2 3 1
x5 For any $h$, $|@f(@a + h) - @f(@a)| = \|@L\|\,|h|$, which is continuity. ;; The error term was dropped and the norm only bounds $|@Lh|$ ;; Use $\le \|@L\|\,|h| + |r(h)|$.
x3 Then $\frac{@f(@a + @se_@j) - @f(@a)}{@s} = @Le_@j$ for small $@s$. ;; The error term is small but not zero ;; There is a term $\frac{r(@se_@j)}{@s}$, which only tends to 0.
x1 By definition $@f(@a + h) = @f(@a) + @Lh + r(h)$ with $|r(h)| \to 0$ as $h \to 0$. ;; The error must be small compared with $|h|$, not just small ;; $\frac{|r(h)|}{|h|} \to 0$. Otherwise every continuous function would pass with any $@L$.
u4 that the error is small compared with $|h|$
T So the matrix of the derivative can only be the Jacobian matrix. The converse fails: partial derivatives can exist without a derivative.`);
const c1 = P({ f: ['f', 'g', 'F', 'G', 'H', 'T', '\\psi', '\\eta', '\\beta', '\\tau', '\\rho'], p: ['p', 'b', 'u', 'w', 'l', 'j', 'p_1', 'b_1', 'x_0', 'x_1'], q: ['q', 'c', 'd', 'v', 'z', 'r', 'q_1', 'c_1', 'y_0', 'y_1'], h: 'hsm', k: 'ktn', c: (r) => int(r, 2, 60) }, t`
C If the partial derivatives of $@f : \mathbb R^2 \to \mathbb R$ exist near $a = (@p, @q)$ and are continuous at $a$, then $@f$ is differentiable at $a$.
> Split the change: $[@f(@p + @h, @q + @k) - @f(@p, @q + @k)] + [@f(@p, @q + @k) - @f(@p, @q)]$.
> By the mean value theorem the brackets are $@h\,@f_x(@p + \theta @h, @q + @k)$ and $@k\,@f_y(@p, @q + \phi @k)$ with $0 < \theta, \phi < 1$.
> As the partials are continuous at $a$, those derivatives are $@f_x(a) + e_1$ and $@f_y(a) + e_2$, where $e_1, e_2 \to 0$.
> So the change is $@f_x(a)@h + @f_y(a)@k$ plus an error $e_1@h + e_2@k$.
> The error is at most $(|e_1| + |e_2|)\sqrt{@h^2 + @k^2}$, which is $o(|(@h, @k)|)$.
x1 Split the change: $[@f(@p + @h, @q) - @f(@p, @q)] + [@f(@p, @q + @k) - @f(@p, @q)]$. ;; The two steps must join up into a path from $a$ to the new point ;; The first bracket has to be taken at height $@q + @k$.
x2 By the mean value theorem the brackets are $@h\,@f_x(@p, @q)$ and $@k\,@f_y(@p, @q)$. ;; The mean value theorem gives the derivative at some point in between, not at $a$ ;; Continuity of the partials is needed to get back to $a$.
x5 The error tends to 0 as $(@h, @k) \to 0$, and that is what differentiable means. ;; The error must be small compared with the length of $(@h, @k)$ ;; Bound it by $(|e_1| + |e_2|)\sqrt{@h^2 + @k^2}$.
u3 that the partial derivatives are continuous at $a$
u2 that the partial derivatives exist near $a$, not only at $a$
d the partial derivatives are continuous at $a$ ;; $\frac{@cxy}{x^2 + y^2}$, with value 0 at the origin ;; $@cxy$ away from the origin, with value 0 there // $x^2 + @cy^2$ // $\frac{@cxy}{x^2 + y^2 + 1}$ ;; Along the axes it is 0, so both partials at the origin are 0. Along $y = x$ it is $\frac{@c}{2}$, so it is not even continuous there.
T Go from one point to the other along the axes, one variable at a time.`);
const inverseDerivative = P({ A: 'ASPLC', H: 'HKBE', R: 'RQ' }, t`
C The map $X \mapsto X^{-1}$ on invertible matrices has derivative $@H \mapsto -@A^{-1}@H@A^{-1}$ at $@A$.
> For small $@H$, $@A + @H = @A(I + @A^{-1}@H)$, so $(@A + @H)^{-1} = (I + @A^{-1}@H)^{-1}@A^{-1}$.
> By the geometric series, $(I + @A^{-1}@H)^{-1} = I - @A^{-1}@H + @R$ with $\|@R\| \le \frac{\|@A^{-1}@H\|^2}{1 - \|@A^{-1}@H\|}$.
> Hence $(@A + @H)^{-1} = @A^{-1} - @A^{-1}@H@A^{-1} + @R@A^{-1}$.
> For small $@H$, $\|@R@A^{-1}\|$ is at most a constant times $\|@H\|^2$, so it is $o(\|@H\|)$.
> The term $-@A^{-1}@H@A^{-1}$ is linear in $@H$ and the rest is $o(\|@H\|)$, so it is the derivative.
n - - 1,2 2 3,4
x1 For small $@H$, $@A + @H = @A(I + @A^{-1}@H)$, so $(@A + @H)^{-1} = @A^{-1}(I + @A^{-1}@H)^{-1}$. ;; The inverse of a product reverses the order ;; $(XY)^{-1} = Y^{-1}X^{-1}$.
x3 Hence $(@A + @H)^{-1} = @A^{-1} - @A^{-2}@H + @R@A^{-1}$. ;; Matrices need not commute, so the factors can not be collected ;; The middle term is $-@A^{-1}@H@A^{-1}$.
x2 By the geometric series, $(I + @A^{-1}@H)^{-1} = I - @A^{-1}@H$. ;; The series does not stop after two terms ;; The rest is a matrix $@R$ of size about $\|@A^{-1}@H\|^2$.
u1 that $@H$ is small
u5 that a derivative is a linear map of the change
T For numbers it reads $-\frac{h}{a^2}$. The matrix version keeps the order of the factors.`);
const detDerivative = P({ A: 'ASPLCB', H: 'HKEU' }, t`
C The derivative of the determinant at $@A$ is $@H \mapsto \operatorname{tr}(\operatorname{adj}(@A)@H)$.
> Expanding, $\det(I + @H) = 1 + \operatorname{tr}@H$ plus products of two or more entries of $@H$.
> If $@A$ is invertible, $\det(@A + @H) = \det @A\,\det(I + @A^{-1}@H)$.
> So $\det(@A + @H) = \det @A + \det @A\,\operatorname{tr}(@A^{-1}@H) + O(\|@H\|^2)$.
> As $\operatorname{adj}(@A) = \det @A \cdot @A^{-1}$, the derivative is $\operatorname{tr}(\operatorname{adj}(@A)@H)$ for invertible $@A$.
> Both sides are continuous in $@A$, and invertible matrices are dense, so it holds for every $@A$.
n - - 1,2 3 4
x1 Expanding, $\det(I + @H) = 1 + \det @H$ plus products of two or more entries of $@H$. ;; $\det @H$ is itself made of products of two or more entries, so the linear part is missing ;; The terms with one entry of $@H$ come from the diagonal: $\operatorname{tr}@H$.
x2 If $@A$ is invertible, $\det(@A + @H) = \det @A + \det @H$. ;; The determinant respects products, not sums ;; Take the factor $@A$ out: $\det @A\,\det(I + @A^{-1}@H)$.
x5 A singular $@A$ has $\det @A = 0$, so there the derivative is 0. ;; A function can be 0 at a point without its derivative being 0 there ;; At a singular matrix $\operatorname{adj}(@A)$ need not be 0. Continuity gives the formula.
u5 that invertible matrices are dense
u4 the formula for the inverse through the adjugate
T At the identity, the first change in volume is the trace. The general case is moved there by $@A^{-1}$.`);
const quadratic = P({ A: 'ASBKC', q: 'qQgF', x: 'xyza', h: 'hkuv' }, t`
C For a square matrix $@A$, the function $@q(@x) = @x \cdot @A@x$ has derivative $@h \mapsto @x \cdot (@A + @A^T)@h$.
> Multiply out: $@q(@x + @h) = @x \cdot @A@x + @x \cdot @A@h + @h \cdot @A@x + @h \cdot @A@h$.
> Moving the matrix across, $@h \cdot @A@x = @x \cdot @A^T@h$.
> So the two middle terms add to $@x \cdot (@A + @A^T)@h$, which is linear in $@h$.
> The last term has $|@h \cdot @A@h| \le \|@A\|\,|@h|^2$, so it is $o(|@h|)$.
> The change is a linear part plus $o(|@h|)$, so the linear part is the derivative.
n - - 1,2 1 3,4
x2 By symmetry of the dot product, $@h \cdot @A@x = @x \cdot @A@h$. ;; That needs $@A$ to be symmetric ;; In general the matrix changes to its transpose when it moves across.
x4 The last term is $o(|@h|)$, because it is 0 at $@h = 0$. ;; Being 0 at the point says nothing about how fast it shrinks ;; $|@h \cdot @A@h| \le \|@A\|\,|@h|^2$ gives the speed.
x1 Multiply out: $@q(@x + @h) = @x \cdot @A@x + @h \cdot @A@h$. ;; The cross terms were lost ;; They are $@x \cdot @A@h + @h \cdot @A@x$, and they are the whole derivative.
u4 the operator norm of $@A$
T For symmetric $@A$ the gradient is $2@A@x$, the pattern of $(ax^2)' = 2ax$.`);

// ---------- Proofs: chain rule, mean value inequality
const chain = P({ f: ['f', 'u', 'F', '\\phi'], g: ['g', 'v', 'G', '\\psi'], a: 'apxcqy', L: 'LSAPR', K: 'KTBQM' }, t`
C If $@f$ is differentiable at $@a$ with derivative $@L$, and $@g$ at $b = @f(@a)$ with derivative $@K$, then $@g \circ @f$ has derivative $@K@L$ at $@a$.
> Write $@f(@a + h) = b + k$, where $k = @Lh + r(h)$ and $\frac{|r(h)|}{|h|} \to 0$.
> Write $@g(b + k) = @g(b) + @Kk + |k|s(k)$, where $s(0) = 0$ and $s(k) \to 0$ as $k \to 0$.
> Together, $@g(@f(@a + h)) = @g(b) + @K@Lh + @Kr(h) + |k|s(k)$.
> Here $|@Kr(h)| \le \|@K\|\,|r(h)|$, which is $o(|h|)$.
> For small $h$, $|k| \le (\|@L\| + 1)|h|$. So $k \to 0$, and $|k|\,|s(k)|$ is $o(|h|)$ too.
n - - 1,2 3 3
x2 Dividing by $|k|$, $\frac{|@g(b + k) - @g(b) - @Kk|}{|k|} \to 0$ as $h \to 0$. ;; $k$ may be 0 for some $h \ne 0$, and then this divides by 0 ;; Put the error as $|k|s(k)$ with $s(0) = 0$, which needs no division.
x3 Together, $@g(@f(@a + h)) = @g(b) + @L@Kh + @Kr(h) + |k|s(k)$. ;; $@f$ acts first, so its derivative stands on the right ;; $@K$ acts on $k = @Lh + r(h)$, which gives $@K@Lh$.
x5 Since $s(k) \to 0$, the term $|k|\,|s(k)|$ is $o(|h|)$. ;; That compares it with $|k|$. Nothing yet links $|k|$ with $|h|$ ;; First show $|k| \le (\|@L\| + 1)|h|$ for small $h$.
u5 that $@f$ is differentiable, not just continuous, to compare $|k|$ with $|h|$
u4 that $\|@K\|$ is finite
T The best linear approximations are put one after the other, and the errors stay small compared with $|h|$.`);
const meanValue = P({ f: ['f', 'g', 'F', 'G', 'h', 'H'], a: 'apxs', b: 'bqyz', K: 'KMCLB', u: 'uwv' }, t`
C If the segment from $@a$ to $@b$ lies in $U$ and $\|D@f\| \le @K$ on it, then $|@f(@b) - @f(@a)| \le @K|@b - @a|$, for $@f : U \to \mathbb R^m$ differentiable.
> If $@f(@b) = @f(@a)$ there is nothing to show. Otherwise let $@u$ be the unit vector along $@f(@b) - @f(@a)$.
> Let $\phi(t) = @u \cdot @f(@a + t(@b - @a))$ for $0 \le t \le 1$, a differentiable real function.
> By the mean value theorem $\phi(1) - \phi(0) = \phi'(c)$ for some $c \in (0, 1)$.
> By the chain rule, $\phi'(c) = @u \cdot D@f(@b - @a) \le @K|@b - @a|$, with $D@f$ taken at the point for $c$.
> By the choice of $@u$, $\phi(1) - \phi(0) = @u \cdot (@f(@b) - @f(@a)) = |@f(@b) - @f(@a)|$.
> Together, $|@f(@b) - @f(@a)| = \phi'(c) \le @K|@b - @a|$.
n - 1 2 3 2 3,4,5
x3 By the mean value theorem $@f(@b) - @f(@a) = D@f(@b - @a)$ at some point of the segment. ;; For vector values no single point need work: each component has its own ;; Use a real-valued function first. $t \mapsto (\cos t, \sin t)$ on $[0, 2\pi]$ has equal ends and no zero derivative.
x5 And $\phi(1) - \phi(0) = |@f(@b)| - |@f(@a)|$. ;; $@u$ points along the difference, so the lengths of the two vectors do not appear ;; The dot product of $@u$ with its own multiple is $|@f(@b) - @f(@a)|$.
x4 By the chain rule, $\phi'(c) = @u \cdot D@f(@b - @a) = @K|@b - @a|$. ;; The bound $@K$ need not be reached ;; Only $\le$ follows.
u2 that the whole segment lies in $U$
u4 that $@u$ has length 1
d the segment lies in $U$ ;; The angle $\theta \in (-\pi, \pi)$, on the region $x^2 + y^2 > 1$ without the negative $x$-axis ;; $x^2 + y^2$ on the unit disc // The function $3x - y$ on a ring // $\sin x\cos y$, on the triangle of all points with $x > 0$, $y > 0$ and $x + y < 1$ ;; There $|\nabla\theta| < 1$, yet $\theta$ jumps by nearly $2\pi$ between close points on the two sides of the cut.
T Look at the change in one direction only, the direction it actually took. That turns it into a one-variable question.`);
const constant = P({ f: ['f', 'g', 'h', 'F', 'G', 'H', '\\phi', '\\psi', '\\eta', '\\tau', '\\rho', '\\beta'], a: 'apqcbs', S: 'SVECAWK', x: 'xyuvw', k: (r) => int(r, 2, 60) }, t`
C If $U$ is open and connected and $D@f = 0$ on all of $U$, then $@f$ is constant.
> Fix $@a \in U$ and let $@S = \{@x \in U : @f(@x) = @f(@a)\}$, which contains $@a$.
> If $@x \in @S$, some ball round $@x$ lies in $U$, and $@f$ is constant on it by the mean value inequality. So $@S$ is open.
> $@f$ is continuous, so $@S$ is closed in $U$.
> $@S$ is nonempty, open and closed in the connected set $U$, so $@S = U$.
n - 1 1 2,3
x2 If $@x \in @S$, join it to any point $z \in U$ by a segment. By the mean value inequality $@f(z) = @f(@x)$. ;; The segment may leave $U$, and there nothing is known ;; Inside a ball round $@x$ every segment stays in $U$, and that is enough.
x3 $@S$ is the complement of an open set, because its complement in $U$ is not open. ;; Nothing was proved about the complement ;; $@S$ is where the continuous $@f$ takes one value, so it is closed in $U$.
x4 $@S$ is nonempty and open, so $@S = U$. ;; An open subset of a connected set can be small ;; It must be closed in $U$ as well.
u4 that $U$ is connected
u2 that $U$ is open
d $U$ is connected ;; $U = (0, 1) \cup (2, 3)$, $@f = 1$ on the first part and $@k$ on the second ;; $U = (0, 3)$ and $@f = @k$ // $U = (0, 1) \cup (2, 3)$, $@f = @k$ on the first part and also on the second // $U = (0, 1) \cup (2, 3)$ and $@f(t) = @k t$ ;; The derivative is 0 everywhere, but there are two values. In the last of the others the derivative is not 0.
T Locally constant spreads through a connected set and can not spread across a gap.`);

// ---------- Proofs: second derivatives
const symmetric = P({ f: ['f', 'g', 'F', 'G', 'u', 'v', '\\psi'], p: 'pabruv', q: 'qcdswz', c: (r) => int(r, 2, 9) }, t`
C If $@f$ is $C^2$ near $(@p, @q)$, then $@f_{xy} = @f_{yx}$ there. (Here $@f_{xy}$ means first $x$, then $y$.)
> Let $\Delta = @f(@p + h, @q + k) - @f(@p + h, @q) - @f(@p, @q + k) + @f(@p, @q)$.
> For $\phi(x) = @f(x, @q + k) - @f(x, @q)$ we have $\Delta = \phi(@p + h) - \phi(@p) = h\phi'(x_1)$, with $x_1$ between $@p$ and $@p + h$.
> So $\Delta = h[@f_x(x_1, @q + k) - @f_x(x_1, @q)] = hk\,@f_{xy}(x_1, y_1)$ at a point of the rectangle.
> Grouping the four terms the other way gives $\Delta = hk\,@f_{yx}(x_2, y_2)$, at another point of the rectangle.
> Divide by $hk$ and let $h, k \to 0$. By continuity both sides tend to the values at $(@p, @q)$.
n - 1 2 1 3,4
x4 Grouping the four terms the other way gives $\Delta = hk\,@f_{yx}(x_1, y_1)$, at the same point. ;; Each use of the mean value theorem finds its own point ;; That is why continuity is needed at the end.
x2 For $\phi(x) = @f(x, @q + k) - @f(x, @q)$ we have $\Delta = \phi(@p + h) - \phi(@p) = h\phi'(@p)$. ;; The mean value theorem gives a point in between, not the end ;; $\Delta = h\phi'(x_1)$.
x5 Divide by $hk$: the two second derivatives agree at every point of the rectangle. ;; They were found equal only at two different points ;; Shrink the rectangle and use continuity at $(@p, @q)$.
u5 that the second derivatives are continuous
d the second derivatives are continuous ;; $\frac{@cxy(x^2 - y^2)}{x^2 + y^2}$, with value 0 at the origin ;; $@cxy(x^2 - y^2)(x^2 + y^2)$, with value 0 at the origin // $\frac{@cxy}{1 + x^2 + y^2}$ // $e^{@cxy}$ ;; At the origin one order gives $-@c$ and the other $@c$. The others are smooth everywhere.
T Both mixed derivatives measure the same alternating sum over the corners of a small rectangle.`);
const peano = P({ f: ['f', 'g', 'F', 'G', 'u', 'h'], c: (r) => int(r, 2, 60), s: 'stha' }, t`
C Let $@f(x, y) = \frac{@cxy(x^2 - y^2)}{x^2 + y^2}$ with $@f(0, 0) = 0$. Then $\partial_y\partial_x@f \ne \partial_x\partial_y@f$ at the origin.
> For every $y$, $\partial_x@f(0, y) = \lim_{@s \to 0}\frac{@f(@s, y)}{@s} = \lim_{@s \to 0}\frac{@cy(@s^2 - y^2)}{@s^2 + y^2} = -@cy$.
> This holds at $y = 0$ too, so differentiating in $y$ gives $\partial_y\partial_x@f(0, 0) = -@c$.
> For every $x$, the same limit in the other variable gives $\partial_y@f(x, 0) = @cx$.
> So $\partial_x\partial_y@f(0, 0) = @c$.
> The two numbers $-@c$ and $@c$ differ.
n - 1 - 3 2,4
x1 For every $y$, $\partial_x@f(0, y) = 0$, because $@f(0, y) = 0$. ;; The value on the axis does not give the slope across the axis ;; Take the quotient $\frac{@f(@s, y)}{@s}$, with $@s$ moving off the axis.
x3 For every $x$, the same limit in the other variable gives $\partial_y@f(x, 0) = -@cx$. ;; On the other axis $x^2 - y^2$ has the opposite sign ;; $\frac{@cx(x^2 - @s^2)}{x^2 + @s^2} \to @cx$.
x2 $@f$ is 0 at the origin and nearby on the axes, so $\partial_y\partial_x@f(0, 0) = 0$. ;; The second derivative depends on slopes across the axis, not on values along it ;; Differentiate $\partial_x@f(0, y) = -@cy$ in $y$.
u4 the values of $\partial_y@f$ along the $x$-axis
T The function is antisymmetric: swapping $x$ and $y$ changes its sign, so the two orders must give opposite numbers.`);
const taylor = P({ f: ['f', 'g', 'F', 'G', 'u'], a: 'apbqyz', H: 'HQSABK', c: ['c', '\\theta', 's', '\\tau'] }, t`
C If $@f$ is $C^2$ near $@a$ and $@H = D^2@f(@a)$, then $@f(@a + h) = @f(@a) + D@f_@a h + \frac12h \cdot @Hh + o(|h|^2)$.
> For small $h$ let $\phi(t) = @f(@a + th)$ on $0 \le t \le 1$, a $C^2$ function of one variable.
> By Taylor's theorem with Lagrange's remainder, $\phi(1) = \phi(0) + \phi'(0) + \frac12\phi''(@c)$ for some $@c \in (0, 1)$.
> By the chain rule $\phi'(0) = D@f_@a h$ and $\phi''(@c) = h \cdot D^2@f(@a + @ch)\,h$.
> The error is $\frac12h \cdot (D^2@f(@a + @ch) - @H)h$, at most $\frac12\|D^2@f(@a + @ch) - @H\|\,|h|^2$.
> As $h \to 0$ that norm tends to 0, because $D^2@f$ is continuous at $@a$. So the error is $o(|h|^2)$.
n - 1 2 3 4
x2 By Taylor's theorem with Lagrange's remainder, $\phi(1) = \phi(0) + \phi'(0) + \frac12\phi''(0)$. ;; The remainder has the second derivative at a point in between ;; Take $\phi''(@c)$, and compare it with $\phi''(0)$ later.
x3 By the chain rule $\phi'(0) = D@f_@a h$ and $\phi''(@c) = |h|^2$ times the Laplacian of $@f$. ;; Mixed derivatives count as well, and each direction has its own weight ;; $\phi''(@c) = h \cdot D^2@f(@a + @ch)\,h$.
x5 As $h \to 0$ the error tends to 0, so it is $o(|h|^2)$. ;; Tending to 0 is weaker than being small compared with $|h|^2$ ;; It is the factor in front of $|h|^2$ that must tend to 0.
u5 that $D^2@f$ is continuous
T Along each ray it is Taylor in one variable. The continuity of the second derivative makes the error uniform over all rays.`);
const minimum = P({ f: ['f', 'g', 'F', 'G', '\\phi'], a: 'apbqyz', H: 'HQASBK', m: 'mcd', u: 'uvw' }, t`
C If $@f$ is $C^2$, $D@f_@a = 0$ and $@H = D^2@f(@a)$ is positive definite, then $@a$ is a strict local minimum.
> On the unit sphere $@u \cdot @H@u$ is continuous and positive. The sphere is compact, so there is a least value $@m > 0$.
> Hence $h \cdot @Hh \ge @m|h|^2$ for every $h$.
> By Taylor, as $D@f_@a = 0$, $@f(@a + h) - @f(@a) = \frac12h \cdot @Hh + e(h)$ with $e(h) = o(|h|^2)$.
> For $|h|$ small enough, $|e(h)| \le \frac{@m}{4}|h|^2$.
> So $@f(@a + h) - @f(@a) \ge \frac{@m}{4}|h|^2 > 0$ for small $h \ne 0$.
n - 1 - 1,3 2,4
x1 On the unit sphere $@u \cdot @H@u$ is positive, so it is at least some $@m > 0$. ;; Positive everywhere does not by itself keep a function away from 0 ;; Compactness of the sphere is what gives a least value.
x4 For every $h$, $|e(h)| \le \frac{@m}{4}|h|^2$. ;; An $o(|h|^2)$ error is controlled only near 0 ;; Say: for $|h|$ small enough. That is why the minimum is only local.
x3 By Taylor, as $D@f_@a = 0$, $@f(@a + h) - @f(@a) = \frac12h \cdot @Hh$ near $@a$. ;; There is an error term unless the function is quadratic ;; Its size is $o(|h|^2)$, and it has to be beaten.
u1 that $@H$ is positive definite, not just nonnegative
u3 that $D@f_@a = 0$
d ? Suppose $@H$ is only required to satisfy $h \cdot @Hh \ge 0$. Which function at the origin shows that the claim can fail? ;; $x^2 - y^4$ ;; $x^2 + y^2$ // $x^2 + xy + y^2$ // $x^2 + y^4$ ;; Its second derivative at 0 gives $2x^2 \ge 0$, but along the $y$-axis the function is $-y^4$. For $x^2 + y^4$ there is a minimum although the test is silent.
T The quadratic part wins against the error only because it has a positive least value on the sphere.`);

// ---------- Proofs: linear systems
const linearExists = P({ y: 'yxup', z: 'zwvq', K: 'KMCLBD', T: 'TSFPJ' }, t`
C If $A(t)$ and $b(t)$ are continuous on $[\alpha, \beta]$, then $@y' = A(t)@y + b(t)$, $@y(\alpha) = @y_0$ has exactly one solution on all of $[\alpha, \beta]$.
> $@y$ is a solution exactly when $@y = @T@y$, where $(@T@y)(t) = @y_0 + \int_\alpha^t(A@y + b)\,ds$, on $C[\alpha, \beta]$.
> Let $@K > 0$ bound $\|A(t)\|$, and use the norm $\|@y\|_* = \max e^{-2@K(t - \alpha)}|@y(t)|$. The space is complete in it.
> Then $|(@T@y - @T@z)(t)| \le \int_\alpha^t @K|@y - @z|\,ds \le @K\|@y - @z\|_*\int_\alpha^te^{2@K(s - \alpha)}ds$.
> The last integral is below $\frac{1}{2@K}e^{2@K(t - \alpha)}$, so $\|@T@y - @T@z\|_* \le \frac12\|@y - @z\|_*$.
> By the contraction mapping theorem $@T$ has exactly one fixed point.
x2 Let $@K > 0$ bound $\|A(t)\|$, and use the ordinary maximum norm. The space is complete in it. ;; With that norm $@T$ only has constant $@K(\beta - \alpha)$, which may exceed 1 ;; The weight $e^{-2@K(t - \alpha)}$ turns the constant into $\frac12$. ;; Then $|(@T@y - @T@z)(t)| \le @K(\beta - \alpha)\|@y - @z\|$. // So $@T$ is a contraction. // By the contraction mapping theorem $@T$ has exactly one fixed point.
x4 The last integral is below $\frac{1}{2@K}$, so $\|@T@y - @T@z\|_* \le \frac12\|@y - @z\|_*$. ;; The exponential was dropped. It is large when $t$ is large ;; It is exactly cancelled by the weight in the norm.
x3 Then $|(@T@y - @T@z)(t)| \le \int_\alpha^t|b(s)|\,ds$. ;; $b$ cancels in the difference, and what remains is $A(@y - @z)$ ;; The forcing term plays no part in the contraction.
u5 completeness of the space
u2 that $A$ is continuous on a closed bounded interval
T The weight lets the error grow like an exponential and still count as shrinking. So nothing can blow up inside the interval.`);
const dimension = P({ y: 'yxuzvw', S: 'SVWXHY', F: ['\\Phi', 'E', 'L', 'F', 'T'], s: ['t_0', 's', 'c', 'a'] }, t`
C The solutions of $@y' = A(t)@y$ on an interval, with $A(t)$ continuous and $n \times n$, form a vector space of dimension $n$.
> Sums and multiples of solutions are solutions, so they form a vector space $@S$.
> Fix a time $@s$. The map $@F : @S \to \mathbb R^n$, $@F(@y) = @y(@s)$, is linear.
> Every vector is the start of some solution, so $@F$ is onto.
> If $@y(@s) = 0$, then $@y$ is the zero solution, by uniqueness. So $@F$ is one to one.
> So $@F$ is an isomorphism, and $\dim @S = n$.
n - 1 2 2 3,4
x4 If $@y(@s) = 0$, then $@y$ is the zero solution, because $@y'(@s) = 0$ as well. ;; Zero slope at one moment does not keep a function at 0 ;; It is the uniqueness theorem that rules out anything else.
x1 Sums and products of solutions are solutions, so they form a vector space $@S$. ;; The equation is linear, and products do not solve it ;; Sums and constant multiples are what is needed.
x3 $@F$ is onto, because $@S$ has dimension $n$. ;; That is the claim being proved ;; Use the existence theorem for each start.
u3 the existence theorem
u4 the uniqueness theorem
T Existence and uniqueness say together that a solution is the same thing as its value at one moment.`);
const wronskian = P({ y: 'yufrm', z: 'zvgsn', W: ['W', 'D', 'w', '\\Delta', 'V', 'J', 'H'], a: 'abkhu' }, t`
C If $@y, @z$ solve $x' = Ax$ in the plane, where $A = A(t)$ has entries $@a_{ij}$, then $@W = \det(@y, @z)$ satisfies $@W' = \operatorname{tr}(A)@W$.
> The product rule gives $@W' = \det(@y', @z) + \det(@y, @z')$.
> So $@W' = \det(A@y, @z) + \det(@y, A@z)$.
> For fixed $t$, $\det(Ap, q) + \det(p, Aq)$ is linear in $p$ and in $q$, and it is 0 when $p = q$. So it is $c\det(p, q)$.
> With $p = e_1$ and $q = e_2$ it is $@a_{11} + @a_{22}$, so $c = \operatorname{tr}(A)$.
> Put $p = @y(t)$ and $q = @z(t)$: $@W' = \operatorname{tr}(A)@W$.
n - 1 - 3 2,4
x2 So $@W' = \det(A@y, A@z) = \det(A)@W$. ;; Only one column is differentiated at a time ;; The sum $\det(A@y, @z) + \det(@y, A@z)$ has $A$ in one place in each term.
x4 With $p = e_1$ and $q = e_2$ it is $@a_{11}@a_{22} - @a_{12}@a_{21}$, so $c = \det(A)$. ;; $\det(Ae_1, e_2) = @a_{11}$ and $\det(e_1, Ae_2) = @a_{22}$, and these are added ;; $c$ is the trace.
x1 The product rule gives $@W' = \det(@y', @z')$. ;; The product rule differentiates one factor at a time and adds ;; $\det(@y', @z) + \det(@y, @z')$.
u2 that $@y$ and $@z$ solve the equation
T So $@W(t) = @W(s)e^{\int_s^t\operatorname{tr}A}$. The trace is the rate at which the flow changes area, and $@W$ is never 0 unless always 0.`);
const exponential = P({ A: 'ABSLMQ', E: 'EFGXY', k: 'kjnm', T: 'TRcab' }, t`
C $@E(t) = \sum_{@k \ge 0}\frac{t^@k@A^@k}{@k!}$ converges for every $t$, with $@E' = @A@E$ and $@E(0) = I$.
> For $|t| \le @T$ the terms have norm at most $\frac{(@T\|@A\|)^@k}{@k!}$, and these have a finite sum.
> By the M-test the series converges uniformly on $[-@T, @T]$.
> Differentiating term by term gives $\sum_{@k \ge 1}\frac{t^{@k-1}@A^@k}{(@k - 1)!}$, which is $@A$ times the first series.
> So the series of derivatives converges uniformly as well, and $@E' = @A@E$.
> At $t = 0$ only the term $@k = 0$ is left, so $@E(0) = I$.
n - 1 - 2,3 -
x2 The terms tend to 0 for each $t$, so the series converges uniformly on $[-@T, @T]$. ;; Terms tending to 0 do not give convergence, still less uniform convergence ;; The M-test uses the finite sum of the bounds.
x4 A convergent series may be differentiated term by term, so $@E' = @A@E$. ;; That needs the series of derivatives to converge uniformly ;; It does here, being $@A$ times a uniformly convergent series.
x3 Differentiating term by term gives $\sum_{@k \ge 1}\frac{t^{@k-1}@A^{@k-1}}{(@k - 1)!}$, which is the first series. ;; One factor $@A$ was lost: only the power of $t$ goes down ;; The derivative of $t^@k@A^@k$ still has $@A^@k$.
u1 submultiplicativity of the norm
T It gives all solutions of $y' = @Ay$: $y(t) = @E(t)y_0$. For $A(t)$ that changes with time and does not commute with itself, $e^{\int A}$ fails.`);
const gronwall = P({ y: 'yxu', z: 'zwv', K: 'KLC', R: 'RGFHSU', a: ['a', 'c', 't_0', 'b'] }, t`
C Let $|f(t, p) - f(t, q)| \le @K|p - q|$. If $@y, @z$ solve $x' = f(t, x)$, then $|@y(t) - @z(t)| \le |@y(@a) - @z(@a)|e^{@K(t - @a)}$ for $t \ge @a$.
> Integrating both equations, $|@y(t) - @z(t)| \le @R(t)$, where $@R(t) = |@y(@a) - @z(@a)| + @K\int_{@a}^t|@y - @z|\,ds$.
> Then $@R'(t) = @K|@y(t) - @z(t)| \le @K@R(t)$.
> So $\left(e^{-@K(t - @a)}@R(t)\right)' \le 0$, and this product never increases.
> Hence $@R(t) \le e^{@K(t - @a)}@R(@a) = e^{@K(t - @a)}|@y(@a) - @z(@a)|$.
> As $|@y(t) - @z(t)| \le @R(t)$, the claim follows.
n - 1 2 3 1,4
x2 Then $@R'(t) = @K@R(t)$, so $@R$ is an exponential. ;; Only an inequality is known between the difference and $@R$ ;; $@R' \le @K@R$, which still can be integrated.
x1 Integrating both equations, $|@y(t) - @z(t)| = |@y(@a) - @z(@a)| + @K(t - @a)$. ;; The Lipschitz bound multiplies the difference itself, which is unknown and varies ;; Keep it under the integral sign.
x4 Hence $@R(t) \le @R(@a) = |@y(@a) - @z(@a)|$. ;; It is the product with the exponential that does not increase, not $@R$ ;; $@R(t) \le e^{@K(t - @a)}@R(@a)$.
u1 the Lipschitz bound
T An unknown bounded by its own integral grows at most exponentially. With equal starts this gives uniqueness.`);
const variation = P({ w: 'wqpux', K: 'KLNM', C: 'CBDA', o: ['\\omega', '\\rho', '\\sigma', '\\kappa'] }, t`
C Let $f$ be $C^1$ in $y$, $y(t)$ the solution from $s$, and $z(t)$ the one from $s + he$. Then on $[0, T]$, $\frac{z - y}{h} \to V$, where $V' = D_yf(t, y)V$ and $V(0) = e$.
> Put $@w = \frac{z - y}{h}$. By Grönwall's inequality $|z - y| \le @C|h|$, so $|@w| \le @C$.
> By the derivative of $f$, $@w' = D_yf(t, y)@w + r$, where $|r| \le @o(h)|@w|$ and $@o(h) \to 0$, uniformly on $[0, T]$.
> So $(@w - V)' = D_yf(t, y)(@w - V) + r$, and $@w - V$ starts at 0.
> With $\|D_yf\| \le @K$: $|@w - V| \le @K\int_0^t|@w - V|\,ds + T@C@o(h)$.
> By Grönwall again $|@w - V| \le T@C@o(h)e^{@KT}$, which tends to 0 with $h$.
x2 By the derivative of $f$, $@w' = D_yf(t, y)@w$ exactly. ;; That would need $f$ to be linear in $y$ ;; There is an error $r$, small because $D_yf$ is uniformly continuous near the solution.
x3 So $(@w - V)' = D_yf(t, y)(@w - V) + r$, and $@w - V$ starts at $e$. ;; Both start at $e$, so the difference starts at 0 ;; $@w(0) = \frac{(s + he) - s}{h} = e = V(0)$.
x5 As $r \to 0$ and $@w - V$ starts at 0, $@w - V \to 0$. ;; Small errors could still be amplified on the way ;; Grönwall bounds the amplification by $e^{@KT}$.
u1 that solutions stay close when their starts are close
u2 that $D_yf$ is continuous
T The derivative in the start solves the equation linearised along the solution. Parameters are covered too: add them as unknowns with derivative 0.`);
const leaves = P({ K: 'KCQSBF', b: ['\\beta', '\\tau', 'b', 'T'], n: IX, d: ['\\delta', '\\eta', 'h', 'd'] }, t`
C Let $f$ be continuous and locally Lipschitz in $y$ on an open set $\Omega$. If a maximal solution stops at a finite time $@b$, then $(t, y(t))$ leaves every compact $@K \subset \Omega$ for good as $t \to @b$.
> Suppose not. Then $(t_@n, y(t_@n)) \in @K$ for some times $t_@n \to @b$.
> $@K$ is compact, so one $@d > 0$ works for all its points: a solution started there lives at least for time $@d$.
> Choose $@n$ with $t_@n > @b - @d$.
> The solution started at $(t_@n, y(t_@n))$ agrees with $y$ by uniqueness, and it lives beyond $@b$.
> This continues $y$ past $@b$, which contradicts that it is maximal.
n - - 1,2 3 4
x2 Each point of $@K$ has its own $@d > 0$: a solution started there lives at least for time $@d$. ;; Then $@d$ could shrink along the sequence and never reach past the end ;; Compactness gives one $@d$ for all points of $@K$.
x1 Suppose not. Then $(t, y(t)) \in @K$ for all $t < @b$. ;; The negation gives only some times close to the end, not all times ;; A sequence $t_@n \to @b$ is all we have, and all we need.
x5 This makes $y$ unbounded, so it blows up at $@b$. ;; Nothing here shows growth, and a solution may also stop at the edge of $\Omega$ ;; The contradiction is with $y$ being maximal.
u2 that $@K$ is compact
u4 uniqueness of solutions
T Solutions do not just stop. For $f$ defined everywhere, a finite end means $|y| \to \infty$.`);

// ---------- Computed
const Dtex = (a, b, k = '') => `\\frac{${a}}{${b}}${k}`;
const nice = (r, lo = -7, hi = 7) => { for (;;) { const A = mat2(r, lo, hi), T = A.flat().reduce((s, x) => s + x * x, 0), d = det2(A), s = Math.sqrt(T * T - 4 * d * d); if (d && Number.isInteger(s) && s) return { A, T, d, big: (T + s) / 2, small: (T - s) / 2 }; } };
const poly2 = (r) => { const c = [nonzero(r, -4, 4), nonzero(r, -4, 4), nonzero(r, -4, 4)]; return { c, tex: `${co(c[0])}x^2${pm(c[1], 'xy')}${pm(c[2], 'y^2')}`, fx: (x, y) => 2 * c[0] * x + c[1] * y, fy: (x, y) => c[1] * x + 2 * c[2] * y, f: (x, y) => c[0] * x * x + c[1] * x * y + c[2] * y * y }; };
const point = (a) => `(${a.join(', ')})`;
/** A quotient that is homogeneous: [tex, degree, linear?, data]. */
const homogeneous = (r) => { const c = nonzero(r, -9, 9), a = int(r, 1, 4), b = int(r, 0, 4), k = int(r, 1, 3), top = `${co(c)}${a ? `x${a > 1 ? `^${a}` : ''}` : ''}${b ? `y${b > 1 ? `^${b}` : ''}` : ''}`, bot = k === 1 ? '\\sqrt{x^2 + y^2}' : k === 2 ? 'x^2 + y^2' : '(x^2 + y^2)^{3/2}'; return { tex: `\\frac{${top}}{${bot}}`, d: a + b - k, data: { c, a, b, k } }; };
const equilibrium = (A) => { const T = tr2(A), d = det2(A), D = T * T - 4 * d; if (d < 0) return 'A saddle'; if (T === 0) return 'A centre: closed curves round it'; if (D >= 0) return T < 0 ? 'A stable node' : 'An unstable node'; return T < 0 ? 'A stable spiral' : 'An unstable spiral'; };

export default chapter(13, 'Differentiation in several variables', [
  { id: 'norm-of-a-matrix', name: 'The norm of a matrix', lesson: '13', rungs: [
    [1250, 70, (r) => { const n = int(r, 2, 3), A = range(n, () => range(n, () => int(r, -9, 9))), rowS = A.map((x) => x.reduce((s, y) => s + Math.abs(y), 0)), colS = range(n, (j) => A.reduce((s, x) => s + Math.abs(x[j]), 0));
      return nums(t`Let $A = ${M(A)}$. Find the operator norm of $A$ when lengths are measured by $|x|_\infty = \max|x_i|$, and when they are measured by $|x|_1 = \sum|x_i|$.`, [[t`for $|x|_\infty$`, Math.max(...rowS)], [t`for $|x|_1$`, Math.max(...colS)]], [t`For $|x|_\infty \le 1$ each entry of $Ax$ is at most a row sum of sizes, and signs $\pm1$ in $x$ reach it. Row sums: $${rowS.join(',\\ ')}$`, t`For $|x|_1$ the unit ball has corners $\pm e_j$, and $Ae_j$ is a column. Column sums: $${colS.join(',\\ ')}$`, 'The same matrix has a different norm for each way of measuring length.']); }],
    [1550, 130, (r) => { const { A, T, d, big, small } = nice(r); return nums(t`Let $A = ${M(A)}$, with Euclidean lengths. Find $\|A\|^2$, and the square of the smallest stretch $\min_{|x| = 1}|Ax|$.`, [[t`$\|A\|^2$`, big], ['smallest squared', small]], [t`$|Ax|^2 = x \cdot A^TAx$, so the answers are the eigenvalues of $A^TA = ${M(matmul([[A[0][0], A[1][0]], [A[0][1], A[1][1]]], A))}$`, t`Its trace is $${T}$ and its determinant is $(\det A)^2 = ${d * d}$`, t`$\lambda^2 - ${T}\lambda + ${d * d} = 0$ gives $\lambda = ${big}$ and $\lambda = ${small}$`, 'These are the squares of the longest and shortest axes of the ellipse that the unit circle becomes.']); }],
    [1700, 110, (r) => { const p = () => nonzero(r, -6, 6), row = [() => { const a = p(), b = p(); return [[a, 0], [0, b]]; }, () => { const a = p(), b = p(); return [[a, b], [b, int(r, -6, 6)]]; }, () => { const a = int(r, -5, 5), b = p(); return [[a, -b], [b, a]]; }, () => { const a = p(), b = p(); return [[a, b], [0, a]]; }, () => { const a = p(), b = p(); return [[a, b], [0, int(r, -6, 6)]]; }, () => [[0, 0], [p(), 0]], () => { const a = p(); return [[a, p()], [p(), -a]]; }];
      const made = blend(r, range(9, () => { const A = pick(r, row)(), [[a, b], [c, d]] = A, normal = b * b === c * c && a * c + b * d === a * b + c * d, D = tr2(A) ** 2 - 4 * det2(A), rad2 = D >= 0 ? (Math.abs(tr2(A)) + Math.sqrt(D)) ** 2 / 4 : det2(A), T = a * a + b * b + c * c + d * d, n2 = (T + Math.sqrt(T * T - 4 * det2(A) ** 2)) / 2; return [`$${M(A)}$`, !normal, normal ? t`$\|A\|^2 = ${round(n2, 2)}$ is also the square of the largest $|\lambda|$` : t`the largest $|\lambda|^2$ is $${round(rad2, 2)}$, but $\|A\|^2 = ${round(n2, 2)}$`, A]; }), 4);
      return letters(r, t`For which of these matrices is the Euclidean norm $\|A\|$ strictly greater than the largest $|\lambda|$ over the eigenvalues of $A$, complex ones included?`, made, t`They agree exactly when $A^TA = AA^T$, as for symmetric matrices and scaled rotations.`, { head: 'Matrix' }); }],
  ] },
  { id: 'ball-of-invertibles', name: 'How far to the nearest singular matrix', lesson: '13.1', rungs: [
    [1400, 110, (r) => { const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), c = int(r, -9, 9), N2 = [[0, a, c], [0, 0, b], [0, 0, 0]]; return nums(t`Let $B = ${M(N2)}$. Its norm is at least 1 for every usual length, yet $I - B$ is invertible. Find the entries of $(I - B)^{-1}$ in the first row, second and third columns.`, [['second column', a], ['third column', c + a * b]], [t`$B^3 = 0$, so the geometric series stops: $(I - B)(I + B + B^2) = I - B^3 = I$`, t`$B^2$ has one entry that is not 0: $${par(a)} \cdot ${par(b)} = ${a * b}$, in the first row and third column`, t`So the first row of the inverse is $(1,\ ${a},\ ${c} + ${par(a * b)})$`, t`The condition $\|B\| < 1$ is enough but not needed. What matters is that the series converges.`]); }],
    [1450, 90, (r) => { const p = nonzero(r, -19, 19), q = nonzero(r, -19, 19), u = Math.abs(p + q), v = Math.abs(p - q); if (!u || !v) return null; return num(t`Let $A = ${M([[p, q], [q, p]])}$, with the Euclidean norm. Find the largest $\rho$ such that every $B$ with $\|B - A\| < \rho$ is invertible.`, Math.min(u, v), [t`$A$ is symmetric with eigenvalues $${p}${pm(q)} = ${p + q}$ and $${p} - ${par(q)} = ${p - q}$`, t`$\|A^{-1}\|$ is the largest $\frac{1}{|\lambda|}$, which is $${frac(1, Math.min(u, v))}$`, t`$\rho = \frac{1}{\|A^{-1}\|} = ${Math.min(u, v)}$. At that distance the small eigenvalue can be moved to 0.`]); }],
    [1700, 130, (r) => { const p = nonzero(r, -15, 15), q = nonzero(r, -15, 15), u = p + q, v = p - q; if (!u || !v || Math.abs(u) === Math.abs(v)) return null; const small = Math.abs(u) < Math.abs(v) ? u : v, e = small === u ? 1 : -1, B = [[p - small / 2, q - (e * small) / 2]];
      return nums(t`Which singular matrix $B$ is nearest to $A = ${M([[p, q], [q, p]])}$, when the squared distance is the sum of the squares of the four entries of $B - A$? Give its first row.`, [['first entry', B[0][0]], ['second entry', B[0][1]]], [t`The eigenvalues are $${u}$, along $(1, 1)$, and $${v}$, along $(1, -1)$`, t`The nearest singular matrix removes the one of smaller size, $${small}$, and leaves the other alone`, t`Subtract $${small}$ times the projection onto its direction, $\frac12${M([[1, e], [e, 1]])}$`, t`The first row becomes $(${B[0].join(',\\ ')})$. What was subtracted has operator norm $${Math.abs(small)} = \frac{1}{\|A^{-1}\|}$, so the bound in the theorem can not be improved.`]); }],
    [1850, 130, (r) => { const m = int(r, 2, 9), X = int(r, 3, 99) * pick(r, [10, 100, 1000]), f = (n) => m ** n * (m - 1); let n = 0; while (f(n) <= X) n++; return num(t`A matrix $B$ has $\|B\| = \frac{1}{${m}}$. The sum $S_n = I + B + \dots + B^n$ approximates $(I - B)^{-1}$. What is the least $n$ for which the geometric series guarantees $\|(I - B)^{-1} - S_n\| < \frac{1}{${X}}$?`, n, [t`The error is $B^{n+1} + B^{n+2} + \dots$, of norm at most $\frac{\|B\|^{n+1}}{1 - \|B\|}$`, t`With $\|B\| = \frac{1}{${m}}$ this is $\frac{1}{${m}^n${m > 2 ? t` \cdot ${m - 1}` : ''}}$`, t`$${m}^{${n}}${m > 2 ? t` \cdot ${m - 1}` : ''} = ${f(n)} > ${X}$${n ? t`, but $${m}^{${n - 1}}${m > 2 ? t` \cdot ${m - 1}` : ''} = ${f(n - 1)}$ is not` : ''}`, t`So $n = ${n}$. The closer the norm is to 1, the slower the series, and at 1 it says nothing.`]); }],
  ] },
  { id: 'norm-proofs', name: 'Prove it about operator norms', lesson: '13.1', rungs: proofs([1500, 120], [1700, 130], product, neumann, openSet, inverseContinuous, singular) },

  { id: 'derivative-of-maps', name: 'The derivative as a linear map', lesson: '13.2', rungs: [
    [1300, 80, (r) => { const p = poly2(r), q = poly2(r), a = [int(r, -3, 3), int(r, -3, 3)], h = [nonzero(r, -3, 3), nonzero(r, -3, 3)], g = (s) => s.fx(...a) * h[0] + s.fy(...a) * h[1]; return nums(t`The two components of $f(x, y)$ are $${p.tex}$ and $${q.tex}$. Find $Df_a(h)$ for $a = ${point(a)}$ and $h = ${point(h)}$.`, [['first component', g(p)], ['second component', g(q)]], [t`The matrix of $Df_a$ is the Jacobian: $${M([[p.fx(...a), p.fy(...a)], [q.fx(...a), q.fy(...a)]])}$`, t`Apply it to $${V(...h)}$: $(${g(p)},\ ${g(q)})$`, t`$Df_a(h)$ is the first-order change of $f$ when the point moves by $h$. It is linear in $h$.`]); }],
    [1500, 110, (r) => { const A = mat2(r, -4, 4), H = mat2(r, -3, 3); if (!det2(A) || H.flat().filter(Boolean).length < 2) return null; const adj = [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]], tr = matmul(adj, H), d = tr2(tr); return num(t`Let $A = ${M(A)}$ and $H = ${M(H)}$. Find the derivative of the determinant at $A$ in the direction $H$: the limit of $\frac{\det(A + sH) - \det A}{s}$ as $s \to 0$.`, d, [t`$D\det_A(H) = \operatorname{tr}(\operatorname{adj}(A)H)$, with $\operatorname{adj}(A) = ${M(adj)}$`, t`The diagonal of $\operatorname{adj}(A)H$ is $${tr[0][0]}$ and $${tr[1][1]}$, so the answer is $${d}$`, t`Check: $\det(A + sH) = ${det2(A)}${pm(d, 's')}${pm(det2(H), 's^2')}$, and the $s^2$ term does not count.`]); }],
    [1700, 140, (r) => { const A = mat2(r, -3, 3), H = mat2(r, -3, 3), i = int(r, 0, 1), j = int(r, 0, 1), kind = pick(r, ['X^2', 'X^TX', 'X^3', 'XX^T']), T = (B) => [[B[0][0], B[1][0]], [B[0][1], B[1][1]]], plus = (...L) => range(2, (a) => range(2, (b) => L.reduce((s, x) => s + x[a][b], 0))); if (H.flat().filter(Boolean).length < 2 || !det2(A) || (A[0][1] === 0 && A[1][0] === 0)) return null;
      const D = kind === 'X^2' ? plus(matmul(A, H), matmul(H, A)) : kind === 'X^TX' ? plus(matmul(T(H), A), matmul(T(A), H)) : kind === 'XX^T' ? plus(matmul(H, T(A)), matmul(A, T(H))) : plus(matmul(matmul(H, A), A), matmul(matmul(A, H), A), matmul(matmul(A, A), H)), rule = { 'X^2': 'AH + HA', 'X^TX': 'H^TA + A^TH', 'XX^T': 'HA^T + AH^T', 'X^3': 'HA^2 + AHA + A^2H' }[kind];
      return num(t`Let $F(X) = ${kind}$ for $2 \times 2$ matrices. At $A = ${M(A)}$, find the entry of $DF_A(H)$ in row ${i + 1}, column ${j + 1}, where $H = ${M(H)}$.`, D[i][j], [t`Multiply out $F(A + H)$ and keep the terms with exactly one $H$: $DF_A(H) = ${rule}$`, t`On these matrices it is $${M(D)}$`, t`The entry asked for is $${D[i][j]}$. Matrices need not commute, so the terms can not be collected.`]); }],
    [1800, 140, (r) => { const A = pick(r, [[[2, 1], [1, 1]], [[1, 1], [0, 1]], [[1, -2], [0, 1]], [[3, 2], [1, 1]], [[1, 0], [2, 1]], [[2, 3], [1, 2]], [[1, 2], [-1, -1]], [[0, 1], [-1, 2]]]), H = mat2(r, -4, 4), I = [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]], D = matmul(matmul(I, H), I).map((x) => x.map((y) => -y || 0)); if (H.flat().filter(Boolean).length < 2) return null; const i = int(r, 0, 1), j = int(r, 0, 1);
      return num(t`Let $F(X) = X^{-1}$. At $A = ${M(A)}$, which has determinant 1, find the entry of $DF_A(H)$ in row ${i + 1}, column ${j + 1}, where $H = ${M(H)}$.`, D[i][j], [t`$(A + H)^{-1} = A^{-1} - A^{-1}HA^{-1} + \dots$, so $DF_A(H) = -A^{-1}HA^{-1}$`, t`Here $A^{-1} = ${M(I)}$`, t`$-A^{-1}HA^{-1} = ${M(D)}$, so the entry is $${D[i][j]}$`, t`Differentiating $XX^{-1} = I$ gives the same: $HA^{-1} + A\,DF_A(H) = 0$.`]); }],
  ] },
  { id: 'differentiable-or-not', name: 'Differentiable at the origin, or not', lesson: '13.2', rungs: [
    [1550, 110, (r) => { const rows = blend(r, range(10, () => { if (r() < 0.12) { const c = nonzero(r, -9, 9), v = r() < 0.5; return [t`$\frac{${v ? `${co(c)}x^3${pm(c, 'xy^2')}` : `${co(c)}x^2y${pm(c, 'y^3')}`}}{x^2 + y^2}$`, true, t`the top is $${co(c)}${v ? 'x' : 'y'}(x^2 + y^2)$, so this is just $${co(c)}${v ? 'x' : 'y'}$`, { c, lin: v ? 1 : 2 }]; } const h = homogeneous(r), q = h.d > 1; return [`$${h.tex}$`, q, h.d > 1 ? t`it has degree ${h.d}, so it is at most a constant times $|(x, y)|^{${h.d}}$ and the derivative is 0` : h.d === 1 ? 'it has degree 1 but is not linear, so no linear map fits it' : h.d === 0 ? 'it has degree 0: constant along each ray, with different constants' : `it has degree −${-h.d} and is unbounded`, h.data]; }), 4); if (new Set(rows.map((x) => x[0])).size < 4) return null;
      return letters(r, 'Each function is given the value 0 at the origin. Which are differentiable there?', rows, 'Scaling the point by $s$ multiplies the value by $s^{d}$. To be differentiable, a function of degree 1 must already be linear.', { head: 'Function' }); }],
    [1700, 120, (r) => { const c = nonzero(r, -9, 9), a = nonzero(r, -5, 5), b = nonzero(r, -5, 5), m = nonzero(r, -4, 4), n = pick(r, [1, 2, 3]); const [p, q] = red(c * a * a, b), [u, w] = red(c * m, n * m * m + 1); const d1 = p / q, d2 = u / w; return nums(t`Let $f(x, y) = \frac{${co(c)}x^2y}{x^4 + ${co(n)}y^2}$ and $f(0, 0) = 0$. Find the derivative of $f$ at the origin along the vector $(${a}, ${b})$, and the value of $f$ along the curve $y = ${co(m)}x^2$, to 3 decimal places.`, [['along the vector', d1 / n, 0.0015], ['on the curve', d2, 0.0015]], [t`$\frac{f(${a}s, ${b}s)}{s} = \frac{${c * a * a * b}}{${a ** 4}s^2 + ${n * b * b}} \to ${frac(c * a * a, n * b)}$. Such a limit exists in every direction`, t`On the curve, $f = \frac{${co(c * m)}x^4}{x^4 + ${co(n * m * m)}x^4} = ${frac(c * m, n * m * m + 1)}$, for every $x \ne 0$`, 'So $f$ does not even tend to $f(0, 0) = 0$. All directional derivatives exist, but there is no derivative.']); }],
    [1900, 170, (r) => { const f = pick(r, [['x|y|^{a}', 1, 0], ['|xy|^{a}', 0.5, 1], ['|x|^{a}|y|^{b}', 0, 2]]), p = int(r, 1, 9), q = int(r, 2, 9); if (p === q) return null; const a = p / q, A = frac(p, q);
      const rows = [[t`$|xy|^{${A}}$`, 2 * p > q, 2 * p > q ? t`on the diagonal it is $|x|^{${frac(2 * p, q)}}$, smaller than $|x|$, and that is the worst case` : t`on $y = x$ it is $|x|^{${frac(2 * p, q)}}$, not small compared with $|x|$`, { t: 'xy', a }], [t`$x\,|y|^{${A}}$`, true, t`its size is at most $|(x, y)|^{1 + ${A}}$`, { t: 'x*y', a }], [t`$(x^2 + y^2)^{${A}}$`, 2 * p > q, t`it is $\rho^{${frac(2 * p, q)}}$ with $\rho = |(x, y)|$${2 * p > q ? '' : ', not small compared with it'}`, { t: 'r', a: 2 * a }], [t`$|x|^{${A}} + y^2$`, p > q, p > q ? 'the power is above 1' : 'the power is not above 1, so the slope at 0 in the $x$-direction fails', { t: 'x', a }], [t`$(x^2 + y^2)\sin\frac{${p}}{x^2 + y^2}$`, true, 'its size is at most $x^2 + y^2$, whatever the sine does', { t: 'sin', a: p }], [t`$|x${p % 2 ? '+' : '-'} ${q}y|$`, false, 'it has a crease through the origin', { t: 'crease', a: q }]];
      return letters(r, 'Each function is 0 at the origin. Which are differentiable there?', blend(r, rows, 4), 'All partial derivatives that exist here are 0. So the question is whether the value is small compared with the distance to the origin.', { head: 'Function' }); }],
  ] },
  { id: 'derivative-proofs', name: 'Prove it about the derivative', lesson: '13.2', rungs: proofs([1550, 130], [1750, 140], unique, partials, inverseDerivative, detDerivative, quadratic) },
  { id: 'partials-are-enough', name: 'When partial derivatives are enough', lesson: '13.3', rungs: single([1600, 130], [1800, 140], c1) },

  { id: 'chain-rule-numbers', name: 'The chain rule at work', lesson: '13.4', rungs: [
    [1350, 90, (r) => { const A = mat2(r, -4, 4), g = [nonzero(r, -5, 5), nonzero(r, -5, 5)], a = [int(r, -2, 3), int(r, -2, 3)], b = [int(r, -5, 5), int(r, -5, 5)], ans = [g[0] * A[0][0] + g[1] * A[1][0], g[0] * A[0][1] + g[1] * A[1][1]]; return nums(t`A map $f : \mathbb R^2 \to \mathbb R^2$ has $f${point(a)} = ${point(b)}$ and Jacobian matrix $${M(A)}$ at $${point(a)}$. A function $g$ has $\nabla g${point(b)} = ${point(g)}$. Find $\nabla(g \circ f)$ at $${point(a)}$.`, [['first component', ans[0]], ['second component', ans[1]]], [t`The derivative of $g \circ f$ is the row $(${g.join('\\ \\ ')})$ times the Jacobian of $f$`, t`First entry: $${par(g[0])}\cdot${par(A[0][0])} + ${par(g[1])}\cdot${par(A[1][0])} = ${ans[0]}$`, t`Second entry: $${par(g[0])}\cdot${par(A[0][1])} + ${par(g[1])}\cdot${par(A[1][1])} = ${ans[1]}$`, t`$\nabla g$ is taken at $f(a)$, not at $a$.`]); }],
    [1650, 120, (r) => { const v = [nonzero(r, -4, 4), nonzero(r, -4, 4)], w = [int(r, -5, 5), int(r, -5, 5)], n = [nonzero(r, -5, 5), nonzero(r, -5, 5)], a = int(r, -4, 4), b = int(r, -4, 4), c = int(r, -4, 4), q = a * v[0] ** 2 + 2 * b * v[0] * v[1] + c * v[1] ** 2, d = n[0] * w[0] + n[1] * w[1]; if (!d || !q) return null; return nums(t`A curve has $p(0) = a$, $p'(0) = ${point(v)}$ and $p''(0) = ${point(w)}$. A $C^2$ function $f$ has $\nabla f(a) = ${point(n)}$ and $D^2f(a) = ${M([[a, b], [b, c]])}$. For $g(t) = f(p(t))$ find $g'(0)$ and $g''(0)$.`, [["$g'(0)$", n[0] * v[0] + n[1] * v[1]], ["$g''(0)$", q + d]], [t`$g'(t) = \nabla f(p(t)) \cdot p'(t)$, so $g'(0) = ${n[0] * v[0] + n[1] * v[1]}$`, t`Differentiate again. The gradient moves too: $g'' = p' \cdot D^2f\,p' + \nabla f \cdot p''$`, t`The first part is $${q}$ and the second is $${d}$, so $g''(0) = ${q + d}$`, 'Along a straight line the second part is 0. Along a bent path the bending counts as well.']); }],
  ] },
  { id: 'chain-proofs', name: 'Prove the chain rule', lesson: '13.4', rungs: single([1550, 130], [1750, 140], chain) },
  { id: 'chain-and-bounds', name: 'Bounding the change of a map', lesson: '13.5', rungs: [
    [1600, 110, (r) => { const a = nonzero(r, -4, 4), b = nonzero(r, -4, 4), k = pick(r, [2, 3]), c = nonzero(r, -5, 5), d = int(r, -5, 5), y = b * int(r, -3, 3), x = int(r, -5, 5), s = x - (a * y) / b, v = s ** k + c * s + d; if (!y || Math.abs(v) > 400) return null; return num(t`A differentiable $u : \mathbb R^2 \to \mathbb R$ satisfies $${co(a)}u_x${pm(b, 'u_y')} = 0$ everywhere, and $u(x, 0) = x^${k}${pm(c, 'x')}${pm(d)}$. Find $u(${x}, ${y})$.`, v, [t`The equation says that $u$ has derivative 0 along the vector $(${a}, ${b})$, so $u$ is constant on every line in that direction`, t`From $(${x}, ${y})$ go back by $${y / b}$ times that vector: to $(${s}, 0)$`, t`$u(${s}, 0) = ${v}$`, 'Zero derivative along a segment means no change along it.']); }],
    [1800, 140, (r) => { const z = int(r, 1, 4), [p, a, h] = pick(r, [[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [7, 24, 25], [24, 7, 25], [20, 21, 29], [21, 20, 29]]).map((x) => x * z), k = int(r, 2, 29); return nums(t`$U$ is the plane without the closed segment from $(0, -${a})$ to $(0, ${a})$. A differentiable $f : U \to \mathbb R$ has $|\nabla f| \le ${k}$. Let $D = |f(${p}, 0) - f(-${p}, 0)|$. What would the mean value inequality give if the wall were not there, and what is the best bound for $D$ now?`, [['without the wall', 2 * p * k], ['with the wall', 2 * h * k]], [t`Without the wall the straight segment has length $${2 * p}$, which gives $${k} \cdot ${2 * p} = ${2 * p * k}$`, t`The wall cuts that segment, so the inequality does not apply to it`, t`Round the end of the wall, two segments of length $\sqrt{${p * p} + ${a * a}} = ${h}$ can be approached from inside $U$`, t`Add the bounds: $${k} \cdot ${2 * h} = ${2 * h * k}$. The distance inside $U$ is what counts, not the distance in the plane.`]); }],
    [1850, 140, (r) => { const a = int(r, 1, 14), b = int(r, 1, 14), c = int(r, 1, 19), R = int(r, 1, 9), rot = r() < 0.5; if (a === b) return null; const m = Math.max(a, b); return rot ? num(t`Let $f(t) = (${a}\cos ${co(c)}t,\ ${a}\sin ${co(c)}t)$. What is the least constant $K$ with $|f(s) - f(t)| \le K|s - t|$ for all $s, t$?`, a * c, [t`$|f'(t)| = ${a} \cdot ${c} = ${a * c}$ for every $t$, so $K = ${a * c}$ works by the mean value inequality`, t`For $s$ close to $t$ the quotient is close to $${a * c}$, so nothing smaller works`, t`Yet $f(${frac(2, c)}\pi) = f(0)$, and $f'$ is never 0. There is no mean value theorem with equality for vector values.`]) : num(t`Let $f(x, y) = \left(\sin ${co(a)}x,\ ${co(R)}\cos(${co(b)}y + ${c})\right)$. What is the least $K$ with $|f(p) - f(q)| \le K|p - q|$ for all points $p, q$ of the plane, in Euclidean length?`, Math.max(a, R * b), [t`The Jacobian is diagonal, with entries $${co(a)}\cos ${co(a)}x$ and $-${co(R * b)}\sin(${co(b)}y + ${c})$`, t`Its norm is at most $\max(${a}, ${R * b}) = ${Math.max(a, R * b)}$, and the plane is convex, so this constant works`, t`At points where the larger entry has full size it is reached in the limit, so it is the least.`]); }],
  ] },
  { id: 'mean-value-proofs', name: 'Prove the mean value inequality', lesson: '13.5', rungs: proofs([1550, 130], [1750, 140], meanValue, constant) },

  { id: 'mixed-partials', name: 'Mixed partial derivatives', lesson: '13.6', rungs: [
    [1350, 90, (r) => { const c = nonzero(r, -5, 5), m = int(r, 1, 3), n = int(r, 1, 3), p = int(r, 0, 3), q = int(r, 0, 3), h = int(r, 1, 3), k = int(r, 1, 3), e = nonzero(r, -9, 9), u = (p + h) ** m - p ** m, v = (q + k) ** n - q ** n, w = c * (u / h) * (v / k), pw = (x, y) => (y === 1 ? x : `${x}^${y}`); if (m + n < 3 || !Number.isInteger(w)) return null; return nums(t`Let $f(x, y) = ${co(c)}${pw('x', m)}${pw('y', n)}${pm(e, 'x')}$ and $\Delta = f(${p + h}, ${q + k}) - f(${p + h}, ${q}) - f(${p}, ${q + k}) + f(${p}, ${q})$. Find $\frac{\Delta}{${h * k === 1 ? '1' : `${h} \\cdot ${k}`}}$, and $f_{xy}(${p}, ${q})$.`, [['quotient', w], ['mixed derivative', c * m * n * p ** (m - 1) * q ** (n - 1)]], [t`The term $${lin(e, 0, 'x')}$ cancels in $\Delta$, since it does not see $y$`, t`What is left factors: $\Delta = ${co(c)}(${pw(p + h, m)} - ${pw(p, m)})(${pw(q + k, n)} - ${pw(q, n)}) = ${c * u * v}$, so the quotient is $${w}$`, t`$f_{xy} = ${co(c * m * n)}${m > 1 ? pw('x', m - 1) : ''}${n > 1 ? pw('y', n - 1) : ''}$ at the corner is $${c * m * n * p ** (m - 1) * q ** (n - 1)}$`, 'As the rectangle shrinks to the corner, the quotient tends to the mixed derivative, in either order.']); }],
    [1500, 110, (r) => { const a = nonzero(r, -9, 9), b = nonzero(r, -9, 9), p = pick(r, [1, 1, 2, 4, 5]), q = pick(r, [1, 1, 2, 4, 5]); if (a * q === b * p) return null; const up = a / p, down = b / q; return nums(t`Let $f(x, y) = \frac{${co(a)}x^3y${pm(b, 'xy^3')}}{${co(p)}x^2 + ${co(q)}y^2}$ with $f(0, 0) = 0$. Find $\partial_y(\partial_xf)$ and $\partial_x(\partial_yf)$ at the origin.`, [[t`$\partial_y\partial_xf$`, down], [t`$\partial_x\partial_yf$`, up]], [t`On the $y$-axis, $\partial_xf(0, y) = \lim_{s \to 0}\frac{f(s, y)}{s} = \frac{${co(b)}y^3}{${co(q)}y^2} = ${b % q ? frac(b, q) : co(b / q)}y$`, t`Differentiate in $y$: $\partial_y\partial_xf(0, 0) = ${frac(b, q)}$`, t`On the $x$-axis, $\partial_yf(x, 0) = \frac{${co(a)}x^3}{${co(p)}x^2}$, so $\partial_x\partial_yf(0, 0) = ${frac(a, p)}$`, 'They differ, so the second derivatives can not be continuous at the origin.']); }],
  ] },
  { id: 'mixed-proofs', name: 'Prove when mixed partials agree', lesson: '13.6', rungs: proofs([1600, 140], [1800, 150], symmetric, peano) },
  { id: 'second-derivatives', name: 'Critical points', lesson: '13.7', rungs: [
    [1650, 110, (r) => { const m = int(r, 1, 8), n = int(r, 1, 8), a = m * m, b = n * n, e = int(r, 1, 12), k = 2 * m * n, x = int(r, 1, 3); return nums(t`Let $f(x, y) = ${co(a)}x^2 + kxy + ${co(b)}y^2 ${x === 1 ? '-' : '+'} ${co(e)}x^3$. For $|k| < K$ the origin is a strict local minimum, and for $|k| > K$ it is a saddle. Find $K$, and the value of $f$ at $(${n}s, -${m}s)$ divided by $s^3$ when $k = K$.`, [['$K$', k], ['divided by $s^3$', (x === 1 ? -1 : 1) * e * n ** 3]], [t`The second derivative at 0 is $${M([[2 * a, 'k'], ['k', 2 * b]])}$. It is positive definite when $${4 * a * b} - k^2 > 0$`, t`So $K = \sqrt{${4 * a * b}} = ${k}$`, t`At $k = K$ the quadratic part is $(${co(m)}x + ${co(n)}y)^2$, which is 0 along $(${n}, -${m})$. Only the cubic term is left: $${(x === 1 ? -1 : 1) * e * n ** 3}s^3$`, 'It changes sign, so there is no minimum. When the test is silent, look along the direction where the quadratic part vanishes.']); }],
    [1800, 130, (r) => { const a = int(r, 1, 11), b = a + int(r, 1, 11), c = int(r, 1, 12); const [p, q] = red(-c * (b - a) ** 2, 4); return nums(t`Let $f(x, y) = ${co(c)}(y - ${co(a)}x^2)(y - ${co(b)}x^2)$. Along every line through the origin, $f$ has a local minimum there. On which curve $y = mx^2$ is $\frac{f}{x^4}$ least, and what is that least value?`, [['$m$', (a + b) / 2], ['least value', p / q]], [t`On $y = mx^2$: $\frac{f}{x^4} = ${co(c)}(m - ${a})(m - ${b})$`, t`This parabola in $m$ is least halfway between its zeros: $m = ${frac(a + b, 2)}$`, t`The value there is $${frac(p, q)}$, which is negative`, 'So the origin is not a local minimum, although it is one along every line. Lines miss the thin region between the parabolas.']); }],
    [1900, 150, (r) => { const H = pick(r, [[[2, 1], [1, 2]], [[5, 2], [2, 2]], [[3, 1], [1, 3]], [[6, 2], [2, 3]], [[4, 1], [1, 4]], [[5, 1], [1, 5]], [[7, 2], [2, 4]], [[8, 2], [2, 5]], [[10, 3], [3, 2]], [[6, 3], [3, 14]], [[9, 2], [2, 6]]]), T = tr2(H), d = det2(H), low = (T - Math.sqrt(T * T - 4 * d)) / 2, L = int(r, 1, 25), k = int(r, 1, 6) * 2; if (!Number.isInteger(low)) return null; const rad = red(k * low, L * 1); return ratio(t`$f$ is $C^3$ with $Df_0 = 0$ and $D^2f(0) = ${M(H.map((x) => x.map((y) => y * k)))}$. The Taylor error satisfies $|e(h)| \le ${frac(L, 2)}|h|^3$. Find the largest $\rho$ for which this guarantees $f(h) > f(0)$ for $0 < |h| < \rho$.`, ...rad, [t`$f(h) - f(0) = \frac12h \cdot Hh + e(h)$`, t`The eigenvalues of $H$ are $${k * low}$ and $${k * (T - low)}$, so $\frac12h \cdot Hh \ge ${frac(k * low, 2)}|h|^2$`, t`This beats $${frac(L, 2)}|h|^3$ as long as $|h| < ${fr(rad)}$`, 'The smallest eigenvalue is the least value of the quadratic form on the unit sphere. It decides how far the minimum is safe.'], { data: { H, k, L } }); }],
  ] },
  { id: 'taylor-proofs', name: 'Prove Taylor and the minimum test', lesson: '13.7', rungs: proofs([1600, 140], [1800, 150], taylor, minimum) },

  { id: 'matrix-exponential', name: 'Exponentials of matrices', lesson: '13.8', rungs: [
    [1450, 90, (r) => { const a = int(r, -5, 5), b = nonzero(r, -9, 9), T = int(r, 1, 6), up = r() < 0.5, A = up ? [[a, b], [0, a]] : [[a, 0], [b, a]]; if (!a) return null; return nums(t`Let $A = ${M(A)}$. The entry of $e^{tA}$ in the ${up ? 'top right' : 'bottom left'} corner at $t = ${T}$ has the form $ce^{k}$ with whole $c$ and $k$. Find $c$ and $k$.`, [['$c$', b * T], ['$k$', a * T]], [t`$A = ${a}I + N$ with $N^2 = 0$, and $${a}I$ commutes with $N$`, t`So $e^{tA} = e^{${co(a)}t}(I + tN)$, since the series for $e^{tN}$ stops`, t`The corner is $${co(b)}te^{${co(a)}t}$, and at $t = ${T}$ it is $${b * T}e^{${a * T}}$`, t`$e^{X + Y} = e^Xe^Y$ was allowed only because $X$ and $Y$ commute.`]); }],
    [1700, 140, (r) => { const a = nonzero(r, -6, 6), b = nonzero(r, -6, 6), c = int(r, -6, 6), T = int(r, 1, 5), v = (a * b * T * T) / 2 + c * T, l = int(r, -3, 3); return num(t`Let $A = ${M([[l, a, c], [0, l, b], [0, 0, l]])}$. Find the entry of $e^{${T}A}$ in the top right corner${l ? t`, divided by $e^{${l * T}}$` : ''}.`, v, [l ? t`$A = ${l}I + N$, and $e^{${T}A} = e^{${l * T}}e^{${T}N}$` : 'The powers of $A$ stop: $A^3 = 0$', t`$e^{${T}N} = I + ${T}N + \frac{${T * T}}{2}N^2$ with $N$ the part above the diagonal, as $N^3 = 0$`, t`The corner of $N$ is $${c}$ and the corner of $N^2$ is $${par(a)}\cdot${par(b)} = ${a * b}$`, t`$${T}\cdot${par(c)} + ${frac(T * T, 2)}\cdot${par(a * b)} = ${v}$`]); }],
    [1750, 170, (r) => { const k = nonzero(r, -9, 12), l = nonzero(r, -9, 12), T = int(r, 1, 4); return nums(t`Let $A(t) = ${M([[0, k], [0, 0]])}$ for $t < ${T}$ and $${M([[0, 0], [l, 0]])}$ for $t \ge ${T}$. Solutions of $x' = Ax$ satisfy $x(${2 * T}) = Sx(0)$. Find the bottom right entries of $S$, and of $I + B + \frac12B^2$ with $B = \int_0^{${2 * T}}A(t)\,dt$.`, [['of $S$', 1 + k * l * T * T], ['of the series', 1 + (k * l * T * T) / 2]], [t`On each half the matrix is constant and has square 0, so $S = ${M([[1, 0], [l * T, 1]])}${M([[1, k * T], [0, 1]])}$`, t`Its bottom right entry is $1 + ${par(l * T)}\cdot${par(k * T)} = ${1 + k * l * T * T}$`, t`$B = ${M([[0, k * T], [l * T, 0]])}$ and $B^2 = ${k * l * T * T}I$, so the series starts with $1 + ${par(frac(k * l * T * T, 2))}$ in that corner`, t`The two do not match: $e^{\int A}$ solves the equation only when the matrices $A(t)$ commute.`]); }],
  ] },
  { id: 'phase-portraits', name: 'Flows of plane systems and area', lesson: '13.9', rungs: [
    [1400, 70, (r) => { const A = mat2(r, -6, 6); if (!det2(A) || (!A[0][1] && !A[1][0] && A[0][0] === A[1][1])) return null; const T = tr2(A), d = det2(A), D = T * T - 4 * d; if ((T === 0 && r() < 0.5) || (d < 0 && r() < 0.7)) return null; return verdict(r, t`What does the flow of $x' = ${M(A)}x$ look like near the origin?`, equilibrium(A), ['A saddle', 'A stable node', 'An unstable node', 'A stable spiral', 'An unstable spiral', 'A centre: closed curves round it'], [t`Trace $${T}$, determinant $${d}$`, d < 0 ? 'A negative determinant means real eigenvalues of opposite signs: one direction in, one out' : t`$T^2 - 4d = ${D}$, so the eigenvalues are ${D >= 0 ? 'real, with one sign' : 'complex'}`, d < 0 ? 'That is a saddle, whatever the trace.' : T === 0 ? 'With real part 0 there is neither decay nor growth.' : t`Their real parts add to the trace, which is ${T < 0 ? 'negative: decay' : 'positive: growth'}.`]); }],
    [1600, 110, (r) => { const p = int(r, -4, 4), q = int(r, -4, 4), T = int(r, 1, 4), W = nonzero(r, -5, 5), b = int(r, -4, 4), c = int(r, -4, 4), e = int(r, -5, 5), k2 = (p * T * T) / 2 + (q + e) * T; if (!p || !Number.isInteger(k2) || (!b && !c)) return null; return num(t`Two solutions of $x' = A(t)x$ with $A(t) = ${M([[lin(p, q, 't'), `${b}t^2`.replace(/^0t\^2$/, '0').replace(/^1t/, 't').replace(/^-1t/, '-t')], [`${c}`, `${e}`]])}$ have Wronskian $W(0) = ${W}$. Then $W(${T}) = ${W === 1 ? '' : W === -1 ? '-' : W}e^k$. Find $k$.`, k2, [t`$W' = \operatorname{tr}(A)W$, so $W(${T}) = W(0)e^{\int_0^{${T}}\operatorname{tr}A(t)\,dt}$`, t`The trace is $${lin(p, q + e, 't')}$, and the entries off the diagonal play no part`, t`$k = \int_0^{${T}}(${lin(p, q + e, 't')})\,dt = ${k2}$`, 'The trace is the rate at which the flow stretches area.'], { data: { p, q, e, T } }); }],
    [1650, 120, (r) => { const p = int(r, -11, 6), s = int(r, -11, 6), q = nonzero(r, -8, 8), T = p + s, D = T * T; if (T >= 0) return null; const e1 = p * s, e2 = e1 - D / 4, a = red(e1, q), b = red(Math.round(4 * e2), 4 * q); if (![a, b].every(([, d]) => [1, 2, 4, 5, 8].includes(d))) return null; const lo = Math.min(a[0] / a[1], b[0] / b[1]), hi = Math.max(a[0] / a[1], b[0] / b[1]);
      return nums(t`Consider $x' = ${M([[p, q], ['k', s]])}x$. For which $k$ is the origin a stable node with two different real eigenvalues? The answer is an interval; give its ends.`, [['lower end', lo], ['upper end', hi]], [t`The trace is $${T} < 0$ for every $k$, and the determinant is $${e1} - ${par(q)}k$`, t`A node with different eigenvalues needs $0 < \det < \frac{T^2}{4} = ${frac(D, 4)}$`, t`$\det = 0$ at $k = ${fr(a)}$, and $\det = ${frac(D, 4)}$ at $k = ${fr(b)}$`, 'Beyond the first it is a saddle, beyond the second a spiral.']); }],
  ] },
  { id: 'systems-proofs', name: 'Prove it about linear systems', lesson: '13.8', rungs: proofs([1650, 150], [1850, 150], linearExists, dimension, exponential) },
  { id: 'wronskian-proof', name: 'Prove how a flow changes area', lesson: '13.9', rungs: single([1650, 130], [1850, 140], wronskian) },
  { id: 'dependence-on-the-start', name: 'How solutions depend on their start', lesson: '13.10', rungs: [
    [1550, 100, (r) => { const k = int(r, 1, 30), p = int(r, 2, 5), y = pick(r, [1, 2, 3, 4, 5, 0.5]), inv = k * (p - 1) * y ** (p - 1), [a, b] = red(1000, Math.round(inv * 1000)); if (r() < 0.6) return ratio(t`Let $y' = ${co(k)}y^${p}$ with $y(0) = ${y}$. At what time does the solution blow up?`, a, b, [t`Separate: $\frac{y'}{y^${p}} = ${k}$, so $\frac{1}{y(t)^{${p - 1}}} = \frac{1}{${y}^{${p - 1}}} - ${k * (p - 1)}t$`, t`The right side reaches 0 at $t = ${frac(a, b)}$, and there $y \to \infty$`, 'The right side is smooth everywhere, but it is not Lipschitz with one constant for all $y$.']);
      const c = int(r, 1, 15), m = int(r, 1, 12), s = int(r, -1, 1), w = m * c; return num(t`Let $y' = ${co(m)}y^2 + ${m * c * c}$ with $y(0) = ${s * c}$. At what time $T$ does the solution blow up? Give $\frac{\pi}{T}$.`, 4 * w / (2 - s), [t`$y = ${co(c)}\tan(${co(w)}t${s ? t` ${s < 0 ? '-' : '+'} \frac{\pi}{4}` : ''})$ solves it`, t`The tangent runs off when the bracket reaches $\frac{\pi}{2}$: $${co(w)}T = ${{ 1: t`\frac{\pi}{4}`, 0: t`\frac{\pi}{2}`, '-1': t`\frac{3\pi}{4}` }[s]}$`, t`So $\frac{\pi}{T} = ${round((4 * w) / (2 - s), 3)}$`, 'A maximal solution that ends at a finite time must leave every compact set.'], { near: 0.002 }); }],
    [1750, 140, (r) => { const s = pick(r, [1, 2, 3, 4, 5, 6, 7, 0.5, -1, -2, -3, -4, -5, -6, -0.5]), a = int(r, 1, 60), T = pick(r, [1, 2, 3, 4, 0.5]), sg = pick(r, [1, -1]), G = (sg * a * T * T) / 2, den = 1 - s * G; if (den <= 0.05 || Math.abs(den) > 30) return null; const [n, d] = red(1000000, Math.round(den * 1000)); return num(t`Let $y(t; s)$ solve $y' = ${sg < 0 ? '-' : ''}${a === 1 ? '' : a}ty^2$ with $y(0) = s$. Find $\frac{\partial y}{\partial s}$ at $t = ${T}$, $s = ${s}$, to 4 decimal places.`, 1 / den ** 2, [t`$y = \frac{s}{1 - ${par(frac(sg * a, 2))}st^2}$, and at this $s$ and $t$ the denominator is $${round(den, 4)}$`, t`Differentiating in $s$: $\frac{\partial y}{\partial s} = \frac{1}{(1 - ${par(frac(sg * a, 2))}st^2)^2} = ${round(1 / den ** 2, 4)}$`, t`The same number comes from the linear equation $V' = 2 \cdot ${par(co(sg * a) + 't')}y\,V$ with $V(0) = 1$, the linearisation along the solution.`], { near: Math.max(0.0002, 0.0005 / den ** 2) }); }],
    [1850, 120, (r) => { const a = int(r, 1, 9), b = int(r, 1, 9), y0 = int(r, 1, 5), rows = [[t`$y' = ${co(a)}y + ${co(b)}\sin y$`, true, 'the right side is Lipschitz in $y$ with one constant', { t: 'lip', a, b }], [t`$y' = y^2 + ${a}$`, false, 'it is a tangent, and runs off in finite time', { t: 'sq', a, b: 0 }], [t`$y' = -${co(a)}y^3$`, true, 'the size of the solution only falls, so it stays in a compact set', { t: 'cub', a }], [t`$y' = t^{${int(r, 2, 6)}}y + ${b}$`, true, 'it is linear, and linear equations never blow up', { t: 'lin', a, b }], [t`$y' = ${co(b)}y^{${int(r, 2, 4)}}$`, false, 'the time $\\int\\frac{dy}{y^p}$ to reach infinity is finite', { t: 'pow', b }], [t`$y' = y(${y0 + a} - y)$`, true, `it is trapped between 0 and ${y0 + a}`, { t: 'log', a: y0 + a }], [t`$y' = \frac{${co(a)}y^2}{1 + y^2}$`, true, `the slope is at most ${a}`, { t: 'bdd', a }], [t`$y' = y(y + ${b})$`, false, t`for $y > 0$ the slope is more than $y^2$, and that already runs off in finite time`, { t: 'quad', b }], [t`$y' = ty^2$`, false, t`$\frac1y = \frac{1}{${y0}} - \frac{t^2}{2}$ reaches 0`, { t: 'ty2' }]];
      return letters(r, t`Each equation has $y(0) = ${y0}$. Which solutions exist for all $t \ge 0$?`, blend(r, rows, 4), 'A solution can only stop by leaving every compact set. So look for something that keeps it bounded on bounded time intervals.', { head: 'Equation' }); }],
  ] },
  { id: 'dependence-proofs', name: 'Prove smooth dependence', lesson: '13.10', rungs: proofs([1750, 160], [1950, 170], gronwall, variation, leaves) },

  { id: 'several-variables-hard', name: 'Several variables, all together', lesson: '13.11', rungs: [
    [1900, 180, (r) => { const p = int(r, 1, 9), q = int(r, 1, 9), i = int(r, 0, 1), h = [[int(r, -9, 9), 0], [0, int(r, -9, 9)]], b = nonzero(r, -12, 12); h[0][1] = h[1][0] = b; if (p === q) return null; const at = r() < 0.6 ? [0, 1] : [i, i], sum = [p, q][at[0]] + [p, q][at[1]], [n, d] = red(h[at[0]][at[1]], sum); if (!n) return null; return ratio(t`Let $F(X) = \sqrt X$, the positive definite square root of a positive definite symmetric matrix. At $A = ${M([[p * p, 0], [0, q * q]])}$ and for $H = ${M(h)}$, find the entry of $DF_A(H)$ in row ${at[0] + 1}, column ${at[1] + 1}.`, n, d, [t`Let $S = \sqrt A = ${M([[p, 0], [0, q]])}$ and $K = DF_A(H)$`, t`Differentiate $F(X)^2 = X$: $SK + KS = H$`, t`$S$ is diagonal, so entry $(i, j)$ reads $(s_i + s_j)K_{ij} = H_{ij}$. Here $${sum}K_{ij} = ${h[at[0]][at[1]]}$`, t`So the entry is $${frac(n, d)}$. The rule $\frac{h}{2\sqrt a}$ holds only where the two roots agree.`]); }],
    [2050, 220, (r) => { const c = 2 * int(r, 1, 7), d = 2 * int(r, 1, 7), b = int(r, 1, 9), C = int(r, 1, 9), G = int(r, 1, 9); const s0 = 1 - b / d, m = Math.max(c, d), cont = Math.max(1, Math.floor(c * s0 + 1e-9) + 1), diff = Math.max(1, Math.floor(c * (s0 + 1 / m) + 1e-9) + 1); if (cont === diff || c === d || cont < 2) return null; return nums(t`Let $f(x, y) = \frac{${co(C)}x^ay^{${b}}}{x^{${c}} + ${co(G)}y^{${d}}}$ with $f(0, 0) = 0$ and a whole number $a \ge 1$. Find the least $a$ for which $f$ is continuous at the origin, and the least $a$ for which it is differentiable there.`.replace('y^{1}', 'y'), [['continuous', cont], ['differentiable', diff]], [t`Put $x = s^{1/${c}}\alpha$ and $y = s^{1/${d}}\beta$ with $\alpha^{${c}} + ${co(G)}\beta^{${d}} = 1$. Then $f = ${co(C)}s^{e}\alpha^a\beta^{${b}}$ with $e = \frac{a}{${c}} + ${frac(b, d)} - 1$`, t`Continuous exactly when $e > 0$: $a > ${frac(c * (d - b), d)}$, so $a = ${cont}$`, t`Both partial derivatives at 0 are 0, so differentiable means that $f$ is small compared with $|(x, y)|$`, t`On such curves $|(x, y)|$ is about $s^{1/${m}}$, so $e > \frac{1}{${m}}$ is needed, and it is enough: $a > ${frac(...red(c * ((d - b) * m + d), d * m))}$, so $a = ${diff}$`]); }],
    [2150, 220, (r) => { const k = pick(r, [2, 3, 4, 5, -1, -2]), a = [nonzero(r, -4, 4), nonzero(r, -4, 4)], g = [k * nonzero(r, -4, 4), k * int(r, -4, 4)], dot = a[0] * g[0] + a[1] * g[1]; if (!dot) return null; const f = dot / k; return nums(t`$f$ is $C^2$ away from the origin and $f(sx) = s^{${k}}f(x)$ for all $s > 0$. At $a = ${point(a)}$ its gradient is $${point(g)}$. Find $f(a)$, and $a \cdot Ha$ where $H = D^2f(a)$.`, [['$f(a)$', f], [t`$a \cdot Ha$`, k * (k - 1) * f]], [t`Differentiate $f(sa) = s^{${k}}f(a)$ in $s$ at $s = 1$: $a \cdot \nabla f(a) = ${k}f(a)$`, t`$a \cdot \nabla f(a) = ${dot}$, so $f(a) = ${f}$`, t`Differentiate twice: $a \cdot Ha = k(k - 1)f(a)$ with $k = ${k}$, which is $${par(k)} \cdot ${par(k - 1)} \cdot ${par(f)} = ${k * (k - 1) * f}$`, 'This is Euler’s identity. Homogeneity turns a statement about a ray into one about derivatives at one point.']); }],
    [2200, 200, (r) => { const a = int(r, 1, 6), b = int(r, 1, 9), k = int(r, 1, 9), rows = [[t`$x^4 + y^4 - ${co(k)}xy$`, true, 'the fourth powers win, so it tends to infinity in every direction', 'x**4+y**4-K*x*y'], [t`$(${co(a)}xy - ${b})^2 + x^2$`, false, t`it is positive, but near 0 along $y = \frac{${b}}{${co(a)}x}$ with $x \to 0$`, '(A*x*y-B)**2+x*x'], [t`$x^2 - ${2 * a}xy + ${a * a}y^2 + y^4$`, true, t`it is $(x - ${co(a)}y)^2 + y^4$, which tends to infinity`, '(x-A*y)**2+y**4'], [t`$e^{${co(a)}x} + y^2$`, false, 'it is positive and tends to 0 as $x \\to -\\infty$ with $y = 0$', 'Math.exp(A*x)+y*y'], [t`$x^2 + y^2 - ${k + 1}\sqrt{x^2 + y^2}$`, true, t`it is $\rho^2 - ${k + 1}\rho$, least on a circle`, 'x*x+y*y-(K+1)*Math.sqrt(x*x+y*y)'], [t`$\frac{${co(k)}x}{1 + x^2 + y^2}$`, true, 'it tends to 0 at infinity but takes negative values, so a large disc contains the least one', 'K*x/(1+x*x+y*y)'], [t`$\frac{${k}}{1 + x^2 + y^2}$`, false, 'it is positive and tends to 0 at infinity', 'K/(1+x*x+y*y)'], [t`$x^4 + y^2 - ${co(k + 2)}x^2y$`, k + 2 <= 2, t`along $y = ${frac(k + 2, 2)}x^2$ it is $${frac(4 - (k + 2) ** 2, 4)}x^4$, which is unbounded below`, 'x**4+y*y-(K+2)*x*x*y']];
      return letters(r, 'Which of these functions attain a least value on $\\mathbb R^2$?', blend(r, rows, 4).map((x) => [x[0], x[1], x[2], { f: x[3], a, b, k }]), 'If the function is large outside some disc, compactness of the disc gives a least value. If it never gets there, look for a path to infinity.', { head: 'Function' }); }],
  ] },
]);
