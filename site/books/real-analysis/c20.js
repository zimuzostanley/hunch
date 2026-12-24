// Chapter 20: the Lp spaces. Hölder, Minkowski, completeness, dense classes, duality, weak limits, Fourier series in L2, the Fourier transform.
import { P, blend, chapter, co, cof, fr, frac, int, letters, nums, num, pick, pm, proofs, range, ratio, red, sample, single, t, up } from './libb.js';
import { more20 } from './moreb.js';

const f1 = ['f', 'g', 'h', 'u', 'w'], big = (r) => int(r, 2, 40), conj = (p) => fr(red(p, p - 1)), K1 = 'nkjm';
// ---------- Proofs: inclusions
const finite = P({ p: (r) => int(r, 1, 8), q: (r, v) => v.p + int(r, 1, 8), M: (r) => int(r, 2, 50), f: f1, r: (r, v) => fr(red(v.q, v.p)), s: (r, v) => fr(red(v.q, v.q - v.p)), i: (r, v) => fr(red(v.q - v.p, v.q)), j: (r, v) => fr(red(v.p, v.q)), e: (r, v) => fr(red(v.q - v.p, v.p * v.q)) }, t`
C Let $\mu(X) = @M$ and $@f \in L^@q(X)$. Then $@f \in L^@p(X)$, with $\|@f\|_@p \le @M^{@e}\,\|@f\|_@q$.
> The exponents $r = @r$ and $s = @s$ are conjugate, because $\frac1r + \frac1s = @j + @i = 1$.
> Hölder for the functions $|@f|^@p$ and 1: $\int|@f|^@p \cdot 1 \le \left(\int|@f|^@q\right)^{@j}\left(\int 1\right)^{@i}$.
> Here $\int 1 = \mu(X) = @M$. So $\int|@f|^@p \le \|@f\|_@q^@p \cdot @M^{@i}$.
> Take the root with exponent $1/@p$: $\|@f\|_@p \le @M^{@e}\,\|@f\|_@q$.
n - 1 2 3
x2 A larger power is a larger number. So $\int|@f|^@p \cdot 1 \le \int|@f|^@q$ for all functions, and no factor is needed. ;; For values between 0 and 1 a larger power is smaller ;; Hölder’s inequality takes care of all values.
x3 Here $\int 1 = 1$, as the function is constant. So $\int|@f|^@p \le \|@f\|_@q^@p$, without a further factor. ;; The integral of 1 is the measure of the space ;; It gives the factor $@M^{@i}$.
x4 Take the root with exponent $1/@p$: $\|@f\|_@p \le @M^{@i}\,\|@f\|_@q$, as the factor is only a number. ;; The root must be taken of this factor too ;; $\frac{1}{@p} \cdot @i = @e$.
u2 Hölder’s inequality
u3 the measure of $X$
d $\mu(X) = @M$, and take length on $X = \mathbb R$ ;; $@f(x) = (1 + |x|)^{-1/@p}$ ;; $@f(x) = e^{-|x|}$ // $@f(x) = 1$ on $[0, 1]$, else 0 // $@f(x) = (1 + |x|)^{-2}$ ;; $\int(1 + |x|)^{-1} = \infty$, but with the larger exponent @q the integral is finite.
T On a space of finite measure only high values matter, and higher powers control them.`);
const small = P({ p: (r) => int(r, 1, 12), q: (r, v) => v.p + int(r, 1, 12), c: (r) => int(r, 2, 40), x: ['x', 'a', 'b'], y: ['y', 'u', 'z'], k: 'kn' }, t`
C Let $\left(\sum_@k|@x_@k|^@p\right)^{1/@p} = @c$. Then $\left(\sum_@k|@x_@k|^@q\right)^{1/@q} \le @c$.
> Put $@y_@k = \frac{@x_@k}{@c}$. Then $\sum_@k|@y_@k|^@p = 1$.
> No term of a sum of nonnegative numbers is larger than the sum. So $|@y_@k| \le 1$ for each $@k$.
> For numbers of size at most 1 a larger power is smaller. So $|@y_@k|^@q \le |@y_@k|^@p$.
> Add up: $\sum_@k|@y_@k|^@q \le 1$, that is $\sum_@k|@x_@k|^@q \le @c^@q$.
> Take the root with exponent $1/@q$.
n - 1 2 1,3 4
x2 A sum with infinitely many terms is only finite if its terms are 0 from some place on. So $@y_@k = 0$ for large $@k$. ;; The terms of a finite sum can all be positive, like $2^{-k}$ ;; They are at most 1, and that is enough.
x3 For any number a larger power is smaller. So $|@y_@k|^@q \le |@y_@k|^@p$, whatever the size of $@y_@k$. ;; Powers of numbers above 1 grow with the exponent ;; It was shown that $|@y_@k| \le 1$.
x4 Add up: $\sum_@k|@y_@k|^@q \le 1$, that is $\sum_@k|@x_@k|^@q \le @c^@p$. ;; $|@y_@k|^@q = |@x_@k|^@q/@c^@q$ ;; The factor is $@c^@q$.
u2 that every term is at most the whole sum
u3 that the numbers are at most 1
d the sums run over whole numbers, and take integrals over $(0, 1)$ in their place ;; the function $x^{-1/@q}$ ;; the constant function 1 // the constant function $@c$ // the function that is 1 on $(0, \frac12)$ and $-1$ on the rest ;; Its power @p is integrable, but its power @q is $\frac1x$. If $|x|$ is constant, both sides are equal.
T For sequences the inclusion goes the other way: $\ell^p \subset \ell^q$ for $p < q$.`);
// ---------- Proofs: Young, Hölder, Minkowski
const young = P({ p: (r) => int(r, 3, 60), q: (r, v) => conj(v.p), a: 'ax', b: 'by', s: 'su', t: 'tv' }, t`
C Let $@a, @b \ge 0$. Then $@a@b \le \frac{@a^{@p}}{@p} + \frac{@b^q}{q}$ with $q = @q$. For $@a, @b > 0$ equality holds only if $@a^{@p} = @b^q$.
> If $@a@b = 0$, the claim is clear. Otherwise write $@a = e^{@s/@p}$ and $@b = e^{@t/q}$.
> Then $@a@b = e^{@s/@p + @t/q}$, with weights $\frac{1}{@p}$ and $\frac1q$ that add up to 1.
> The exponential function is convex. So $e^{@s/@p + @t/q} \le \frac{1}{@p}e^@s + \frac1qe^@t$.
> Insert $e^@s = @a^{@p}$ and $e^@t = @b^q$.
> Equality holds only for $@s = @t$, because the exponential function is strictly convex.
n - 1 2 3 3
x1 Write $@a = e^{@s/@p}$ and $@b = e^{@t/q}$, which is possible for all $@a, @b \ge 0$. ;; The exponential function never has the value 0 ;; The case $@a@b = 0$ is treated first.
x2 Then $@a@b = e^{@s@t/(@pq)}$, with weights $\frac{1}{@p}$ and $\frac1q$ that add up to 1. ;; When powers are multiplied, the exponents are added ;; The exponent is $\frac{@s}{@p} + \frac{@t}{q}$.
x3 The exponential function is increasing. So $e^{@s/@p + @t/q} \le \frac{1}{@p}e^@s + \frac1qe^@t$. ;; For $\sqrt x$, also increasing, such an inequality is false ;; It is convexity that puts the graph below its chords.
x5 Equality holds only for $@a = @b$, because the exponential function is strictly convex. ;; Convexity gives $@s = @t$, and this is a statement about the powers of $@a$ and $@b$ ;; It means $@a^{@p} = @b^q$.
u3 convexity
T A product turns into a sum in the exponent. Then convexity does the rest.`);
const holder = P({ p: (r) => int(r, 3, 12), q: (r, v) => conj(v.p), A: (r) => int(r, 2, 12), B: (r) => int(r, 2, 12), n: (r, v) => v.A * v.B, f: ['f', 'u'], g: ['g', 'v'], F: 'FS', G: 'GT' }, t`
C Let $\|@f\|_@p = @A$ and $\|@g\|_q = @B$ with $q = @q$. Then $\int|@f@g| \le @n$.
> Put $@F = \frac{|@f|}{@A}$ and $@G = \frac{|@g|}{@B}$. Then $\int @F^@p = 1$ and $\int @G^q = 1$.
> Young’s inequality at every point: $@F(x)@G(x) \le \frac{@F(x)^@p}{@p} + \frac{@G(x)^q}{q}$.
> Integrate: $\int @F@G \le \frac{1}{@p} + \frac1q = 1$.
> Multiply by $@A \cdot @B$: $\int|@f@g| \le @n$.
> Equality holds only if it holds in Young’s inequality almost everywhere, that is $@F^@p = @G^q$ almost everywhere.
n - 1 1,2 1,3 2,3
x3 Integrate: $\int @F@G \le \int @F^@p \cdot \int @G^q = 1$, factor by factor. ;; The integral of a product is not at most the product of the integrals ;; Young’s inequality gives a sum of two integrals.
x2 Young’s inequality at every point: $@F(x)@G(x) \le @F(x)^@p \cdot @G(x)^q$. ;; For $@F = @G = \frac12$ this is false. Young’s inequality has a weighted sum on the right ;; The right side is a sum with the weights $\frac{1}{@p}$ and $\frac1q$.
x5 Equality holds only if it holds in Young’s inequality almost everywhere, that is $@F = @G$ almost everywhere. ;; In Young’s inequality the powers must be equal, not the numbers ;; It means $@F^@p = @G^q$ almost everywhere.
u2 Young’s inequality
u1 the norms of $@f$ and $@g$ as numbers
T Scale both functions to norm 1 first. Then Young’s inequality at each point is enough.`);
const mink = P({ p: (r) => int(r, 2, 12), o: (r, v) => v.p - 1, q: (r, v) => conj(v.p), A: (r) => int(r, 2, 30), B: (r) => int(r, 2, 30), S: (r, v) => v.A + v.B, f: ['f', 'u'], g: ['g', 'v'], N: 'NK' }, t`
C Let $\|@f\|_@p = @A$ and $\|@g\|_@p = @B$. Then $@N = \|@f + @g\|_@p$ is at most $@S$.
> $|@f + @g|^@p \le 2^@p(|@f|^@p + |@g|^@p)$ at every point. So $@N$ is finite.
> $|@f + @g|^@p \le |@f|\,|@f + @g|^{p - 1} + |@g|\,|@f + @g|^{p - 1}$ with $p = @p$.
> By Hölder with $q = @q$, where $(p - 1)q = p$: $\int|@f|\,|@f + @g|^{p - 1} \le @A \cdot @N^{p - 1}$, and the same with $@g$ and $@B$.
> Together $@N^p \le (@A + @B)@N^{p - 1}$.
> If $@N = 0$, the claim is clear. Otherwise divide by the finite number $@N^{p - 1} > 0$.
n - - 2 2,3 1,4
x1 The norm of a sum is at most the sum of the norms. So $@N \le @S$, and $@N$ is finite. ;; This is the claim itself ;; A simple bound at every point shows that $@N$ is finite.
x3 By Hölder with $q = @q$: $\int|@f|\,|@f + @g|^{p - 1} \le @A \cdot @N$, and the same with $@g$ and $@B$. ;; The second factor is a power of $|@f + @g|$, and its norm is a power of $@N$ ;; $\left(\int|@f + @g|^{(p - 1)q}\right)^{1/q} = @N^{p/q} = @N^{p - 1}$.
x5 Divide by the number $@N^{p - 1}$, which is never 0. ;; For $@g = -@f$ the sum is 0 ;; In this case the claim is clear anyway.
u3 Hölder’s inequality
u5 that $@N$ is finite
d the exponent is at least 1, and take $p = \frac12$ with $\left(\int|f|^p\right)^{1/p}$ ;; $@f = 1_{[0, 1]}$, $@g = 1_{[1, 2]}$ ;; $@f = @g = 1_{[0, 1]}$ // $@f = 1_{[0, 1]}$, $@g = 0$ // $@f = 1_{[0, 1]}$, $@g = -1_{[0, 1]}$ ;; The sum has $2^2 = 4$, but the two parts have 1 each.
T Take one factor out of the power $p$, and use Hölder’s inequality twice.`);
const inter = P({ p: (r) => int(r, 1, 9), r: (r, v) => v.p + int(r, 1, 9), q: (r, v) => v.r + int(r, 1, 9), h: (r, v) => fr(red(v.p * (v.q - v.r), v.r * (v.q - v.p))), k: (r, v) => fr(red(v.q * (v.r - v.p), v.r * (v.q - v.p))), P: (r, v) => fr(red(v.q - v.p, v.q - v.r)), Q: (r, v) => fr(red(v.q - v.p, v.r - v.p)), f: f1 }, t`
C Let $@f \in L^@p \cap L^@q$. Then $\|@f\|_@r \le \|@f\|_@p^{\theta}\,\|@f\|_@q^{1 - \theta}$ with $\theta = @h$, where $\frac{1}{@r} = \frac{\theta}{@p} + \frac{1 - \theta}{@q}$.
> Put $P = \frac{@p}{@r\theta} = @P$ and $Q = \frac{@q}{@r(1 - \theta)} = @Q$. By the choice of $\theta$, $\frac1P + \frac1Q = 1$.
> Split the power: $|@f|^@r = |@f|^{@r\theta} \cdot |@f|^{@r(1 - \theta)}$.
> Hölder with $P$ and $Q$: $\int|@f|^@r \le \left(\int|@f|^@p\right)^{1/P}\left(\int|@f|^@q\right)^{1/Q}$, as $@r\theta P = @p$ and $@r(1 - \theta)Q = @q$.
> In norms this says $\|@f\|_@r^@r \le \|@f\|_@p^{@r\theta}\,\|@f\|_@q^{@r(1 - \theta)}$.
> Take the root with exponent $1/@r$.
n - - 1,2 3 4
x1 Put $P = \frac{@p}{@r\theta} = @P$ and $Q = \frac{@q}{@r(1 - \theta)} = @Q$. By the choice of $\theta$, $P + Q = 1$. ;; Both numbers are above 1, so their sum cannot be 1 ;; Their reciprocals add up to 1.
x2 Split the power: $|@f|^@r = |@f|^{\theta} \cdot |@f|^{1 - \theta}$. ;; The two exponents add up to 1 ;; They must add up to @r.
x4 In norms this says $\|@f\|_@r^@r \le \|@f\|_@p^{\theta}\,\|@f\|_@q^{1 - \theta}$. ;; A norm is a root of the integral, so a power of it remains ;; $\left(\int|@f|^@p\right)^{1/P} = \|@f\|_@p^{@p/P} = \|@f\|_@p^{@r\theta}$.
u3 Hölder’s inequality
T So $\log\|f\|_p$ is a convex function of $\frac1p$.`);
const complete = P({ p: (r) => int(r, 1, 60), f: f1, G: 'GH', n: 'nm', N: 'NK' }, t`
C Every Cauchy sequence $(@f_@n)$ in $L^@p$ converges in $L^@p$.
> Choose $@n_1 < @n_2 < \cdots$ with $\|@f_{@n_{k + 1}} - @f_{@n_k}\|_@p < 2^{-k}$. Let $@G = \sum_k|@f_{@n_{k + 1}} - @f_{@n_k}|$.
> By Minkowski the partial sums of $@G$ have norm below 1. By monotone convergence $\|@G\|_@p \le 1$.
> So $@G$ is finite almost everywhere. There $@f_{@n_k}(x)$ converges. Call the limit $@f(x)$, and put $@f = 0$ elsewhere.
> For $\varepsilon > 0$ let $\|@f_@n - @f_l\|_@p < \varepsilon$ for $@n, l \ge @N$. Fatou for $l = @n_k \to \infty$ gives $\|@f_@n - @f\|_@p \le \varepsilon$ for $@n \ge @N$.
> So $@f = @f_@n - (@f_@n - @f)$ is in $L^@p$, and $@f_@n \to @f$.
n - 1 2 3 4
x3 So $@G$ is finite almost everywhere. There the whole sequence $@f_@n(x)$ converges. Call the limit $@f(x)$, and put $@f = 0$ elsewhere. ;; Bumps that move through $[0, 1]$ again and again converge in the norm, but at no point ;; Only the chosen part of the sequence converges.
x2 By Minkowski the partial sums of $@G$ have norm below 1. So $@G$ is bounded by 1 at every point. ;; A small norm allows large values on small sets ;; One gets $\|@G\|_@p \le 1$, by monotone convergence.
x4 For $\varepsilon > 0$ let $\|@f_@n - @f_l\|_@p < \varepsilon$ for $@n, l \ge @N$. As $@f_l(x) \to @f(x)$ for all $x$, uniformly, $\|@f_@n - @f\|_@p \le \varepsilon$ for $@n \ge @N$. ;; Neither all points nor uniform convergence is known ;; Fatou’s lemma works with the chosen part, almost everywhere.
u2 monotone convergence
u4 Fatou’s lemma
d $L^@p$ is built with Lebesgue’s integral, and keep only the functions on $[0, 1]$ that have a Riemann integral ;; the indicators of the stages of a closed set of positive measure without intervals ;; the functions $x^n$ // the indicators of the intervals $[0, \frac12 + \frac1n]$, which get shorter and shorter as $n$ grows // the partial sums of $\sum_n 2^{-n}\cos nx$ ;; The limit cannot be changed on a set of measure 0 into a function with a Riemann integral.
T A fast part of the sequence converges at almost every point. Fatou’s lemma turns this into convergence in the norm.`);
// ---------- Proofs: dense classes
const dense = P({ p: (r) => int(r, 1, 12), d: (r) => int(r, 2, 9), E: 'EA', K: 'KC', U: 'UV', g: 'gu', e: ['\\varepsilon', '\\eta'] }, t`
C In $L^@p(\mathbb R^@d)$ the indicator $1_@E$ of a measurable set of finite measure can be approximated by continuous functions with compact support, as well as you like.
> Let $@e > 0$. By regularity there is a compact $@K \subset @E$ with $m(@E \setminus @K) < @e$.
> There is a bounded open set $@U \supset @K$ with $m(@U \setminus @K) < @e$.
> Let $@g(x) = \frac{a(x)}{a(x) + b(x)}$ with the distances $a(x)$ from $\mathbb R^@d \setminus @U$ and $b(x)$ from $@K$. It is continuous, 1 on $@K$ and 0 outside $@U$.
> $1_@E - @g$ is 0 except on $(@E \setminus @K) \cup (@U \setminus @K)$, and at most 1 in size there.
> So $\|1_@E - @g\|_@p \le (2@e)^{1/@p}$, which tends to 0 with $@e$.
n - 1 2 1,2,3 4
x2 There is a bounded open set $@U \supset @E$ with $m(@U \setminus @K) < @e$. ;; A set of finite measure can reach out to infinity ;; Only $@K$ has to lie inside $@U$.
x4 $1_@E - @g$ is 0 except on $@U \setminus @K$, and at most 1 in size there. ;; Points of $@E$ outside $@U$ are forgotten. There $1_@E = 1$ and $@g = 0$ ;; Such points lie in $@E \setminus @K$, a small set too.
x5 So $|1_@E - @g| \le 2@e$ at every point, and the functions converge uniformly. ;; On the small set the difference can be close to 1 ;; Only the integral of the power @p is small.
u1 that measurable sets are approximated from inside by compact sets
u3 that disjoint closed sets, one of them compact, have a positive distance
d the exponent is finite, and take $L^\infty(\mathbb R)$ and any bounded $f$ in place of $1_@E$ ;; $f = 1_{[0, @d]}$ ;; $f(x) = e^{-x^2}$ // $f(x) = \frac{1}{1 + x^2}$ // $f(x) = \max(0, @d - |x|)$ ;; A continuous function has distance at least $\frac12$ from a jump of height 1.
T Every function in $L^p$ is close to a simple one, and simple functions are made of such indicators.`);
const shift = P({ p: (r) => int(r, 1, 20), R: (r) => int(r, 1, 30), S: (r, v) => 2 * v.R + 2, f: ['f', 'F', 'w'], g: ['g', 'u'], h: ['h', 's'], n: ['\\eta', '\\tau'] }, t`
C Let $@f \in L^@p(\mathbb R)$ and $\varepsilon > 0$. Suppose a continuous $@g$ with $@g = 0$ outside $[-@R, @R]$ has $\|@f - @g\|_@p < \varepsilon$. Then $\|@f(\cdot + @h) - @f\|_@p < 3\varepsilon$ for all small $@h$.
> $@g$ is uniformly continuous: for $@n > 0$ there is $\delta \in (0, 1)$ with $|@g(x + @h) - @g(x)| < @n$ for all $x$ and all $|@h| < \delta$.
> For $|@h| < 1$ this difference is 0 outside an interval of length $@S$. So $\|@g(\cdot + @h) - @g\|_@p \le @n \cdot @S^{1/@p}$.
> Choose $@n$ so small that this is below $\varepsilon$.
> A shift does not change integrals. So $\|@f(\cdot + @h) - @g(\cdot + @h)\|_@p = \|@f - @g\|_@p < \varepsilon$.
> By Minkowski $\|@f(\cdot + @h) - @f\|_@p < \varepsilon + \varepsilon + \varepsilon$.
n - 1 2 - 3,4
x1 $@g$ is continuous: each $x$ has its own $\delta$ with $|@g(x + @h) - @g(x)| < @n$ for $|@h| < \delta$. Take the smallest of them. ;; Infinitely many positive numbers need not have a smallest one ;; It is uniform continuity that gives one $\delta$ for all $x$.
x2 For $|@h| < \delta$ this difference is below $@n$ everywhere. So $\|@g(\cdot + @h) - @g\|_@p \le @n$. ;; A bound at every point has to be integrated over the set where the function lives ;; The length $@S$ enters.
x4 For small $@h$ we have $@f(x + @h) \to @f(x)$ at almost every $x$. So $\|@f(\cdot + @h) - @g(\cdot + @h)\|_@p < \varepsilon$. ;; A function in $L^@p$ need not be continuous at any point ;; A shift keeps the norm, and that is all this line needs.
u1 uniform continuity
u4 that length does not change under shifts
d ?In $L^\infty(\mathbb R)$ there need not be such a $@g$. For which $@f$ does $\|@f(\cdot + @h) - @f\|_\infty$ not tend to 0 as $@h \to 0$? ;; $@f = 1_{[0, @R]}$ ;; $@f(x) = \sin x$ // $@f = @R$, constant // $@f(x) = e^{-x^2}$ ;; For every small $@h > 0$ the shifted function differs from it by 1 on a set of positive length.
T Good functions first. Then the error, which a shift does not change.`);
const moll = P({ p: (r) => int(r, 1, 20), d: (r) => int(r, 2, 9), f: f1, w: ['\\phi', '\\psi'], o: ['\\omega', '\\lambda'], e: ['\\varepsilon', '\\eta'] }, t`
C Let $@w \ge 0$ on $\mathbb R^@d$ with $\int @w = 1$, $@w_@e(x) = @e^{-@d}@w(\frac{x}{@e})$, and $@f \in L^@p(\mathbb R^@d)$. Then $\|@f * @w_@e - @f\|_@p \to 0$ as $@e \to 0$.
> As $\int @w = 1$: $@f * @w_@e(x) - @f(x) = \int(@f(x - @ey) - @f(x))@w(y)\,dy$.
> By Hölder with the measure $@w(y)\,dy$: $|@f * @w_@e(x) - @f(x)|^@p \le \int|@f(x - @ey) - @f(x)|^@p@w(y)\,dy$.
> Integrate over $x$, with Tonelli: $\|@f * @w_@e - @f\|_@p^@p \le \int @o(@ey)@w(y)\,dy$ with $@o(h) = \|@f(\cdot - h) - @f\|_@p^@p$.
> For each $y$, $@o(@ey) \to 0$, because shifts are continuous in $L^@p$. Also $@o \le 2^@p\|@f\|_@p^@p$.
> By dominated convergence the integral tends to 0.
n - 1 2 3 3,4
x1 Whatever the value of $\int @w$: $@f * @w_@e(x) - @f(x) = \int(@f(x - @ey) - @f(x))@w(y)\,dy$. ;; The second part of the integral is $@f(x)\int @w$ ;; It is $@f(x)$ only for $\int @w = 1$.
x4 For almost every $x$, $@f(x - @ey) \to @f(x)$, because functions in $L^@p$ are continuous almost everywhere. So $@o(@ey) \to 0$, and $@o \le 2^@p\|@f\|_@p^@p$. ;; The indicator of the rational numbers is continuous nowhere, and there are functions that cannot be repaired on a set of measure 0 ;; Shifts are continuous in the norm, and that is enough.
x5 As $@o(@ey) \to 0$ uniformly in $y$, the integral tends to 0. ;; For large $y$ the shift $@ey$ is not small ;; Dominated convergence needs convergence at each $y$ only.
u3 Tonelli’s theorem
u4 that shifts are continuous in $L^@p$
d $p = @p$, and take $L^\infty$ ;; the indicator of a ball ;; a constant function // the cone $\max(0, 1 - |x|)$ // $e^{-|x|^2}$ ;; For smooth $@w$ the functions $@f * @w_@e$ are continuous, and near a jump of height 1 they are off by at least $\frac12$.
T Averages of shifts: each shift is close, so the average is close.`);
const separ = P({ p: (r) => int(r, 1, 9), L: (r) => int(r, 2, 9), d: (r) => int(r, 2, 5), n: ['\\eta', '\\tau'], g: ['g', 'u'], s: ['s', 'w'], E: (r, v) => fr(red(v.d, v.p)) }, t`
C Let $@g$ be continuous on $\mathbb R^@d$, and 0 outside a cube of side $@L$. In $L^@p$ it can be approximated by functions from one countable set, which does not depend on $@g$.
> The set: all finite sums of indicators of boxes with rational corners, with rational factors. It is countable.
> $@g$ is uniformly continuous. For $@n > 0$ cut the cube into boxes with rational corners on which $@g$ varies by less than $@n$.
> Give each box a rational value that differs by less than $@n$ from a value of $@g$ there. This is a function $@s$ of the set, with $|@g - @s| < 2@n$ on the cube.
> So $\|@g - @s\|_@p \le 2@n \cdot @L^{@E}$, which is as small as you like.
n - - 1,2 3
x1 The set: all finite sums of indicators of boxes with rational corners, with real factors. It is countable. ;; Already the factors of one single box are uncountably many ;; Rational factors come close enough to all real ones.
x3 Give each box the value of $@g$ at its centre. This is a function $@s$ of the set, with $|@g - @s| < 2@n$ on the cube. ;; This value can be irrational, and then the function is not in the set ;; Take a rational number close to it.
x4 So $\|@g - @s\|_@p \le 2@n$, whatever the size of the cube. ;; A bound at every point is multiplied by a power of the volume ;; The volume is $@L^@d$, and its root with exponent $1/@p$ is a factor.
u2 uniform continuity
u3 that rational numbers lie close to every real number
d ?For $L^\infty(0, 1)$ no countable set comes close to all functions. Which fact shows this? ;; For $s \ne t$ in $(0, 1)$ the functions $1_{(0, s)}$ and $1_{(0, t)}$ have distance 1 ;; Bounded functions on $(0, 1)$ are integrable // For $s \ne t$ in $(0, 1)$ the function $1_{(0, s)}$ is no multiple of $1_{(0, t)}$ // Some functions in $L^@p(0, 1)$ are not bounded ;; These are uncountably many functions with distances 1. One function is within distance below $\frac12$ of at most one of them.
T Continuous functions with compact support are dense, so a countable set close to them is dense in $L^p$.`);
// ---------- Proofs: duality and weak limits
const dualA = P({ p: (r) => int(r, 2, 40), M: (r) => int(r, 2, 40), l: ['\\Lambda', 'T', 'S'], n: ['\\nu', '\\lambda', '\\sigma'], E: 'EA', g: ['g', 'h', 'w'] }, t`
C Let $\mu(X) = @M$, and let $@l$ be a bounded real functional on $L^@p(X)$. Then there is an integrable $@g$ with $@l(1_@E) = \int_@E@g\,d\mu$ for every measurable $@E$.
> Put $@n(@E) = @l(1_@E)$. This has a meaning, because $\mu(X)$ is finite and so $1_@E \in L^@p$.
> Let $@E$ be the disjoint union of $@E_1, @E_2, \dots$ Then $\left\|1_@E - \sum_{k \le n}1_{@E_k}\right\|_@p = \mu\left(\bigcup_{k > n}@E_k\right)^{1/@p} \to 0$.
> $@l$ is linear and continuous. So $@n(@E) = \sum_k@n(@E_k)$, and $@n$ is a signed measure.
> If $\mu(@E) = 0$, then $1_@E = 0$ in $L^@p$, and so $@n(@E) = 0$.
> By the Radon-Nikodym theorem $@n$ has an integrable density $@g$.
n - 1 2 1 3,4
x3 $@l$ is linear. So $@n(@E) = \sum_k@n(@E_k)$ also for infinite sums, and $@n$ is a signed measure. ;; Linear functionals can be exchanged with finite sums only ;; The infinite sum needs continuity, and the convergence in the line before.
x4 If $@n(@E) = 0$, then $1_@E = 0$ in $L^@p$, and so $\mu(@E) = 0$. ;; This is the wrong direction, and it is false: $@l$ may be 0 ;; What the theorem needs is that $\mu(@E) = 0$ implies $@n(@E) = 0$.
x5 By the Radon-Nikodym theorem $@n$ has a density $@g$. It is bounded, because $@l$ is bounded. ;; A bounded functional can have an unbounded density, like $x^{-a}$ with a small $a > 0$ ;; At this point $@g$ is only integrable.
u3 that $@l$ is continuous
u5 the Radon-Nikodym theorem
d ?For $L^\infty(X)$ this proof breaks: $@n(@E) = @l(1_@E)$ need not be countably additive. Which fact shows why? ;; $\|1_A\|_\infty = 1$ for every $A$ with $\mu(A) > 0$, however small ;; $\|1_A\|_\infty \le 1$ for every measurable set $A$ // $\mu(A) \le @M$ for every measurable set $A$ // Every bounded measurable function on $X$ is integrable ;; The remaining sets get small, but the norms of their indicators stay 1.
T A functional gives a set function, continuity makes it a measure, and its density is the function.`);
const dualB = P({ p: (r) => int(r, 2, 14), q: (r, v) => conj(v.p), c: (r) => int(r, 2, 40), l: ['\\Lambda', 'T', 'S'], g: ['g', 'h', 'w'], E: 'EA', n: 'nk' }, t`
C Let $@l$ be a functional on $L^@p(X)$ with $\|@l\| = @c$ and $\mu(X) < \infty$. Let $@g$ be integrable with $@l(f) = \int f@g$ for all bounded $f$. Then $\|@g\|_q \le @c$ with $q = @q$, and the formula holds for all $f \in L^@p$.
> Let $@E_@n = \{|@g| \le @n\}$, and let $f_@n = \pm|@g|^{q - 1}$ on $@E_@n$ with the sign of $@g$, 0 elsewhere. It is bounded.
> $\int_{@E_@n}|@g|^q = \int f_@n@g = @l(f_@n) \le @c\|f_@n\|_@p$.
> As $(q - 1) \cdot @p = q$, we have $\|f_@n\|_@p = \left(\int_{@E_@n}|@g|^q\right)^{1/@p}$.
> Divide: $\left(\int_{@E_@n}|@g|^q\right)^{1/q} \le @c$. For $@n \to \infty$, by monotone convergence, $\|@g\|_q \le @c$.
> By Hölder both sides of the formula are continuous on $L^@p$. They agree on bounded functions, which are dense, and so everywhere.
n - 1 1 2,3 4
x1 Let $@E_@n = X$ for all $@n$, and let $f_@n = \pm|@g|^{q - 1}$ with the sign of $@g$. It lies in $L^@p$, so $@l$ may be applied. ;; That $|@g|^{q - 1}$ lies in $L^@p$ is the same as $@g \in L^q$, and this is to be shown ;; Cut $@g$ off first.
x3 As $@n$ bounds $|@g|$ on $@E_@n$, we have $\|f_@n\|_@p \le 1$. ;; $|@g|$ goes up to $@n$ there ;; The norm is a power of the same integral, and this is why dividing helps.
x5 Every $f \in L^@p$ is a finite sum of bounded functions. As both sides are linear, the formula holds everywhere. ;; A finite sum of bounded functions is bounded ;; Bounded functions are only dense, so continuity is needed.
u2 the norm of $@l$
u4 monotone convergence
u5 Hölder’s inequality
T Test the functional on the function for which Hölder’s inequality is an equation.`);
const osc = P({ h: ['h', 'w', 'u'], c: (r) => int(r, 2, 60), L: (r) => int(r, 2, 20), H: ['H', 'W'], f: ['f', 'g'], s: 's', C: 'CM' }, t`
C Let $@h$ be bounded on $\mathbb R$ with period 1 and average $\int_0^1@h = @c$. Then $\int_0^{@L}@f(x)@h(nx)\,dx \to @c\int_0^{@L}@f$ for each $@f \in L^1(0, @L)$.
> Let $v = @h - @c$, $|v| \le @C$. As $\int_0^1v = 0$, the function $@H(x) = \int_0^xv$ has period 1 too. So it is bounded.
> For an interval $[a, b]$ we get $\int_a^bv(nx)\,dx = \frac{@H(nb) - @H(na)}{n} \to 0$.
> So $\int_0^{@L}s(x)v(nx)\,dx \to 0$ for each step function $s$.
> Choose a step function $s$ with $\int_0^{@L}|@f - s| < \varepsilon$. Then $\left|\int_0^{@L}(@f - s)(x)v(nx)\,dx\right| \le @C\varepsilon$ for all $n$.
> So the limit superior of $\left|\int_0^{@L}@f(x)v(nx)\,dx\right|$ is at most $@C\varepsilon$, for every $\varepsilon > 0$.
n - 1 2 1 3,4
x1 Let $v = @h$, $|v| \le @C$. As $@h$ has period 1, the function $@H(x) = \int_0^xv$ has period 1 too. So it is bounded. ;; Over each period $@H$ climbs by the average @c ;; Subtract the average first.
x2 For an interval $[a, b]$ we get $\int_a^bv(nx)\,dx = @H(nb) - @H(na)$, which tends to 0 for large $n$. ;; The substitution $y = nx$ gives a factor $\frac1n$, and without it nothing tends to 0 ;; $@H$ is only bounded.
x4 Choose any step function $s$. As $v(nx) \to 0$ for almost every $x$, dominated convergence with the bound $@C|@f - s|$ gives $\left|\int_0^{@L}(@f - s)(x)v(nx)\,dx\right| \to 0$. ;; The values $v(nx)$ swing for ever ;; The bound $@C\varepsilon$ comes from $|v| \le @C$.
u2 that $@H$ is bounded
u4 that step functions are dense in $L^1$
T Fast oscillation leaves only the average.`);
const diag = P({ p: (r) => int(r, 2, 14), q: (r, v) => conj(v.p), c: (r) => int(r, 2, 60), f: ['f', 'u'], g: ['g', 'w'], l: ['\\Lambda', 'T'] }, t`
C Let $\|@f_n\|_@p \le @c$ in $L^@p(\mathbb R)$ for all $n$. Then there are $n_1 < n_2 < \cdots$ and $@f \in L^@p$ with $\int @f_{n_k}@g \to \int @f@g$ for all $@g \in L^q$, $q = @q$.
> $L^q(\mathbb R)$ is separable. Let $@g_1, @g_2, \dots$ be dense in it.
> By Hölder $|\int @f_n@g_1| \le @c\|@g_1\|_q$. So for a part of the sequence these numbers converge, for a part of it also those with $@g_2$, and so on. Take the diagonal sequence: $\int @f_{n_k}@g_j$ converges for every $j$.
> Let $@g \in L^q$ and $\|@g - @g_j\|_q < \varepsilon$. Then $|\int @f_{n_k}(@g - @g_j)| \le @c\varepsilon$ for all $k$. So $\int @f_{n_k}@g$ is a Cauchy sequence.
> The limit $@l(@g)$ is linear in $@g$, with $|@l(@g)| \le @c\|@g\|_q$.
> By duality there is $@f \in L^@p$ with $@l(@g) = \int @f@g$ for all $@g$.
n - 1 2 3 4
x2 By Hölder $|\int @f_n@g_j| \le @c\|@g_j\|_q$. So for each $j$ a part of the sequence works. The members that belong to all these parts work for every $j$. ;; Infinitely many parts, each inside the one before, can have no common member ;; Take the $k$th member of the $k$th part.
x3 Let $@g \in L^q$. As the $@g_j$ are dense, $@g = @g_j$ for some $j$. So $\int @f_{n_k}@g$ is a Cauchy sequence. ;; Dense means close to every function, not equal to it ;; The error is at most $@c\varepsilon$, for all $k$.
x5 The functions $@f_{n_k}$ converge almost everywhere. Their limit $@f$ satisfies $@l(@g) = \int @f@g$ for all $@g$. ;; For $\sin nx$ no part of the sequence converges almost everywhere ;; The function $@f$ comes from duality.
u1 that $L^q$ is separable
u5 that every bounded functional on $L^q$ is given by a function
d the exponent is above 1, and take $L^1(0, 1)$ with bounded $@g$ ;; $@f_n = n \cdot 1_{(0, 1/n)}$ ;; $@f_n(x) = \sin nx + \frac1n$ // $@f_n = 1_{(0, 1/n)}$ // $@f_n = 1 + \frac1n$ ;; For continuous $@g$ the integrals tend to $@g(0)$, and no integrable function does this.
T Countably many tests, a diagonal, and duality.`);
// ---------- Proofs: Fourier series
const rf = P({ S: (r) => int(r, 2, 99), c: ['c', 'a', 'b'], f: f1, s: 'sS', N: 'NK', M: 'ML' }, t`
C Let $(@c_k)$ be numbers for $k \in \mathbb Z$ with $\sum_k|@c_k|^2 = @S$. Then there is an $@f \in L^2(0, 1)$ with $\int_0^1@f(x)e^{-2\pi ikx}dx = @c_k$ for all $k$, and $\int_0^1|@f|^2 = @S$.
> The functions $e_k(x) = e^{2\pi ikx}$ satisfy $\int_0^1e_j\overline{e_k} = 0$ for $j \ne k$, and 1 for $j = k$.
> Let $q_@N = \sum_{|k| \le @N}@c_ke_k$. For $@M < @N$ we get $\|q_@N - q_@M\|_2^2 = \sum_{@M < |k| \le @N}|@c_k|^2$, which tends to 0.
> $L^2(0, 1)$ is complete. So $q_@N \to @f$ in $L^2$ for some $@f$.
> For $@N \ge |k|$ the $k$th coefficient of $q_@N$ is $@c_k$. That of $@f$ differs from it by at most $\|@f - q_@N\|_2 \to 0$. So it is $@c_k$.
> $\|@f\|_2^2 = \lim\|q_@N\|_2^2 = \sum_k|@c_k|^2 = @S$.
n - 1 2 1,3 1,3
x2 Let $q_@N = \sum_{|k| \le @N}@c_ke_k$. For $@M < @N$ we get $\|q_@N - q_@M\|_2 \le \sum_{@M < |k| \le @N}|@c_k|$, which tends to 0. ;; For $c_k = \frac1k$ the squares have a finite sum, but the numbers do not ;; Orthogonality gives the sum of the squares.
x3 The numbers $q_@N(x)$ converge for every $x$. Let $@f(x)$ be the limit. ;; Convergence in the norm says nothing about single points ;; $@f$ comes from completeness, as an element of $L^2$.
x4 For $@N \ge |k|$ the $k$th coefficient of $q_@N$ is $@c_k$. As $q_@N \to @f$ uniformly, that of $@f$ is $@c_k$ too. ;; Only convergence in the norm is known ;; It is enough, by the Cauchy-Schwarz inequality.
u2 that the $e_k$ are orthogonal
u3 completeness of $L^2$
T Squares that add up to a finite number, completeness, and a function appears.`);
const l1uni = P({ c: (r) => int(r, 2, 60), f: f1, F: 'FK', d: ['\\delta', '\\tau'], o: ['\\omega', '\\lambda'], N: 'NM' }, t`
C Let $@f$ have period 1, $\int_0^1|@f| = @c$ or less, and let all its Fourier coefficients be 0. Then $@f = 0$ almost everywhere.
> Let $@F_@N \ge 0$ be the Fejér kernel, $\int_0^1@F_@N = 1$. The mean $\sigma_@N(x) = \int_0^1@f(x - y)@F_@N(y)\,dy$ is a finite sum of the $\hat{@f}(k)e^{2\pi ikx}$ with factors. So $\sigma_@N = 0$.
> Let $@o(y) = \int_0^1|@f(x - y) - @f(x)|\,dx$. By Tonelli $\int_0^1|\sigma_@N - @f| \le \int_{-1/2}^{1/2}@o(y)@F_@N(y)\,dy$.
> Shifts are continuous in $L^1$. So $@o(y) < \varepsilon$ for $|y| < @d$, and $@o \le 2 \cdot @c$ everywhere.
> So the integral is at most $\varepsilon + 2 \cdot @c\int_{@d \le |y| \le 1/2}@F_@N$, and the last part tends to 0 for $@N \to \infty$.
> Therefore $\int_0^1|@f| = \int_0^1|\sigma_@N - @f|$ is at most $2\varepsilon$, for every $\varepsilon > 0$.
n - 1 2 3 1,4
x1 Let $@F_@N \ge 0$ be the Fejér kernel. The partial sums of the Fourier series are 0, and for integrable $@f$ they converge to $@f$ almost everywhere. So $\sigma_@N = 0$ and $@f = 0$. ;; There are integrable functions with Fourier series that diverge everywhere ;; The means $\sigma_@N$ behave better than partial sums.
x3 $@f$ is continuous. So $@o(y) < \varepsilon$ for $|y| < @d$, and $@o \le 2 \cdot @c$ everywhere. ;; An integrable function need not be continuous ;; Shifts are continuous in the norm of $L^1$, for every integrable function.
x4 So the integral is at most $\varepsilon$, because $@F_@N(y) = 0$ for $|y| \ge @d$ and large $@N$. ;; The Fejér kernel is not 0 there. It only becomes small ;; The part away from 0 is small, not absent.
u3 that shifts are continuous in $L^1$
u4 that the kernel gathers near 0
T So two integrable functions with the same coefficients are equal almost everywhere.`);
// ---------- Proofs: the transform
const rl = P({ c: (r) => int(r, 2, 90), f: f1, s: ['s', 'v'], e: ['\\varepsilon', '\\eta'], x: ['\\xi', '\\omega'] }, t`
C Let $\int_{-\infty}^\infty|@f| = @c$ and $\hat{@f}(@x) = \int @f(x)e^{-2\pi ix@x}dx$. Then $\hat{@f}(@x) \to 0$ as $|@x| \to \infty$.
> For every integrable $g$: $|\hat g(@x)| \le \int|g|$, because $|e^{-2\pi ix@x}| = 1$.
> For $g = 1_{[a, b]}$ we get $|\hat g(@x)| = \left|\frac{e^{-2\pi ia@x} - e^{-2\pi ib@x}}{2\pi i@x}\right| \le \frac{1}{\pi|@x|}$, which tends to 0.
> By linearity $\hat @s(@x) \to 0$ for each step function $@s$.
> Choose a step function $@s$ with $\int|@f - @s| < @e$. Then $|\hat{@f}(@x)| \le |\hat @s(@x)| + @e$ for all $@x$.
> So the limit superior of $|\hat{@f}(@x)|$ is at most $@e$, for each $@e > 0$.
n - - 2 1 3,4
x2 For $g = 1_{[a, b]}$ the factor $e^{-2\pi ix@x}$ tends to 0 as $|@x| \to \infty$. So $\hat g(@x) \to 0$, by dominated convergence. ;; This factor always has size 1 ;; The integral is small because the oscillation cancels.
x4 Choose step functions $@s$ with $@s(x) \to @f(x)$ for almost every $x$. So $|\hat{@f}(@x)| \le |\hat @s(@x)| + @e$ for all $@x$. ;; Convergence at points gives no bound for $\int|@f - @s|$ ;; Choose $@s$ close to $@f$ in $L^1$.
x5 So $\hat{@f}(@x) \to 0$, and even $|\hat{@f}(@x)| \le \frac{@c}{\pi|@x|}$ for large $|@x|$, as for step functions. ;; The bound for $\hat @s$ gets worse as $@s$ comes closer to $@f$, so no speed remains ;; There are integrable functions with transforms that fall as slowly as you like.
u2 the integral of $e^{-2\pi ix@x}$ over an interval
u4 that step functions are dense in $L^1$
T A bound for all, a limit for a dense class, and the limit holds for all.`);
const dhat = P({ c: (r) => int(r, 2, 90), f: f1, h: ['h', 's'], x: ['\\xi', '\\omega'] }, t`
C Let $@f$ and $x@f(x)$ be integrable on $\mathbb R$, $\int|x@f(x)|\,dx = @c$. Then $\hat{@f}$ is differentiable, $\hat{@f}'(@x)$ is the transform of $-2\pi ix@f(x)$, and $|\hat{@f}'| \le 2\pi \cdot @c$.
> $\frac{\hat{@f}(@x + @h) - \hat{@f}(@x)}{@h} = \int @f(x)e^{-2\pi ix@x}\,\frac{e^{-2\pi ix@h} - 1}{@h}\,dx$.
> As $|e^{i\theta} - 1| \le |\theta|$, the integrand has size at most $2\pi|x@f(x)|$, for every $@h$. This bound is integrable.
> For $@h \to 0$ the last fraction tends to $-2\pi ix$, for each $x$.
> By dominated convergence $\hat{@f}'(@x) = \int(-2\pi ix)@f(x)e^{-2\pi ix@x}dx$.
> The size of this is at most $2\pi\int|x@f(x)|\,dx = 2\pi \cdot @c$.
n - 1 1 2,3 4
x2 As $|e^{i\theta} - 1| \le 2$, the integrand has size at most $\frac{2|@f(x)|}{|@h|}$. This bound is integrable. ;; The bound grows without limit as $@h \to 0$ ;; Dominated convergence needs one bound for all $@h$, here $2\pi|x@f(x)|$.
x3 For $@h \to 0$ the last fraction tends to 0, for each $x$, because $e^{-2\pi ix@h} \to 1$. ;; The denominator tends to 0 as well ;; The limit is the derivative of $e^{-2\pi ix@h}$ at $@h = 0$.
x4 The limit of an integral is the integral of the limit. So $\hat{@f}'(@x) = \int(-2\pi ix)@f(x)e^{-2\pi ix@x}dx$ for every integrable $@f$. ;; For $\frac{1}{1 + x^2}$ the transform has a corner at 0 ;; The step needs the integrable bound $2\pi|x@f(x)|$.
u2 that $x@f(x)$ is integrable
u4 dominated convergence
d $x@f(x)$ is integrable ;; $@f(x) = \frac{1}{1 + x^2}$, with $\hat{@f}(@x) = \pi e^{-2\pi|@x|}$ ;; $@f(x) = e^{-2\pi|x|}$, with $\hat{@f}(@x) = \frac{1}{\pi(1 + @x^2)}$ // $@f = 1$ on $[-1, 1]$, else 0 // $@f(x) = e^{-\pi x^2}$ ;; This transform has a corner at 0, so it has no derivative there.
T The faster $f$ falls, the smoother is $\hat f$.`);
const gauss = P({ a: (r) => int(r, 2, 99), g: ['g', 'u', 'w'], x: ['\\xi', '\\omega'], C: 'CK' }, t`
C Let $@g(x) = e^{-\pi \cdot @a x^2}$. Then $\hat{@g}(@x) = \frac{1}{\sqrt{@a}}e^{-\pi@x^2/@a}$.
> $@g'(x) = -2\pi \cdot @a\,x@g(x)$.
> The transform of $@g'$ is $2\pi i@x\hat{@g}(@x)$. The transform of $-2\pi ix@g(x)$ is $\hat{@g}'(@x)$.
> So the equation for $@g'$ turns into $\hat{@g}'(@x) = -\frac{2\pi@x}{@a}\,\hat{@g}(@x)$.
> So $\hat{@g}(@x)e^{\pi@x^2/@a}$ has derivative 0, and $\hat{@g}(@x) = @C e^{-\pi@x^2/@a}$.
> $@C = \hat{@g}(0) = \int e^{-\pi \cdot @a x^2}dx = \frac{1}{\sqrt{@a}}$.
n - - 1,2 3 4
x2 The transform of $@g'$ is $\hat{@g}'(@x)$. The transform of $-2\pi ix@g(x)$ is $-2\pi i@x\hat{@g}(@x)$. ;; Differentiation and multiplication change places under the transform ;; It is just the other way round.
x4 So $\hat{@g}(@x)e^{\pi@x^2/@a}$ has derivative 0, and $\hat{@g}(@x) = e^{-\pi@x^2/@a}$. ;; Derivative 0 only says that the product is constant ;; This constant has still to be found.
x5 $@C = @g(0) = 1$, because $\hat{@g}$ has the same form as $@g$. ;; The value of the transform at 0 is the integral of $@g$, not a value of $@g$ ;; The substitution $y = \sqrt{@a}\,x$ gives $\frac{1}{\sqrt{@a}}$.
u2 the rules for derivatives
u5 the value of the Gaussian integral
T A narrow bell has a wide transform. For $e^{-\pi x^2}$ the transform is the same function.`);
const invert = P({ c: (r) => int(r, 2, 90), f: ['f', 'u', 'w'], e: ['\\varepsilon', '\\eta'], k: ['\\phi', '\\psi'], x: ['\\xi', '\\omega'] }, t`
C Let $@f$ and its transform be integrable on $\mathbb R$, $\int|\hat{@f}| = @c$. Then $@f(x) = \int\hat{@f}(@x)e^{2\pi ix@x}d@x$ for almost every $x$.
> Let $J_@e(x) = \int\hat{@f}(@x)e^{2\pi ix@x}e^{-\pi@e^2@x^2}d@x$. By Fubini $J_@e(x) = \int @f(y)\left(\int e^{2\pi i(x - y)@x}e^{-\pi@e^2@x^2}d@x\right)dy$.
> The inner integral is $@k_@e(x - y)$ with $@k_@e(y) = \frac{1}{@e}e^{-\pi y^2/@e^2}$, by the transform of the Gaussian.
> So $J_@e = @f * @k_@e$, and $J_@e \to @f$ in $L^1$ as $@e \to 0$.
> At each $x$, $J_@e(x) \to \int\hat{@f}(@x)e^{2\pi ix@x}d@x$ as $@e \to 0$, by dominated convergence with the bound $|\hat{@f}|$.
> A sequence $@e_n \to 0$ has $J_{@e_n}(x) \to @f(x)$ for almost every $x$. So the two limits agree almost everywhere.
n - 1 2 1 3,4
x1 Let $J_@e(x) = \int\hat{@f}(@x)e^{2\pi ix@x}d@x$, without any further factor. By Fubini $J_@e(x) = \int @f(y)\left(\int e^{2\pi i(x - y)@x}d@x\right)dy$. ;; The integrand has no finite integral over both variables, and the inner integral does not exist ;; The factor $e^{-\pi@e^2@x^2}$ makes Fubini’s theorem possible.
x4 At each $x$, $J_@e(x) \to \int\hat{@f}(@x)e^{2\pi ix@x}d@x$ as $@e \to 0$, for every integrable $@f$, since $e^{-\pi@e^2@x^2} \le 1$. ;; The constant 1 has no finite integral over $\mathbb R$ ;; The bound is $|\hat{@f}|$, and it must be integrable.
x5 A sequence $@e_n \to 0$ has $J_{@e_n}(x) \to @f(x)$ for all $x$. So the two limits agree for all $x$. ;; $@f$ can be changed at single points without changing its transform ;; Convergence in $L^1$ gives almost every $x$.
u2 the transform of the Gaussian
u3 that mollified functions converge in $L^1$
d the transform of $@f$ is integrable ;; $@f = 1$ on $[0, 1]$, else 0 ;; $@f(x) = e^{-|x|}$ // $@f(x) = e^{-\pi x^2}$ // $@f(x) = \max(0, 1 - |x|)$ ;; Its transform falls like $\frac{1}{|@x|}$ and is not integrable. If it were, $@f$ would be continuous after a change on a set of measure 0.
T Damp with a Gaussian, change the order, and take the damping away.`);
const planch = P({ c: (r) => int(r, 2, 90), f: ['f', 'u', 'w'], g: ['g', 'h', 'G'], e: ['\\varepsilon', '\\eta'], x: ['\\xi', '\\omega'], k: ['\\phi', '\\psi'] }, t`
C Let $@f$ be integrable on $\mathbb R$ with $\int|@f|^2 = @c$. Then $\int|\hat{@f}|^2 = @c$.
> Let $@g(x) = \int @f(x + y)\overline{@f(y)}\,dy$. This is an integrable and continuous function with $@g(0) = @c$.
> By Fubini $\hat{@g}(@x) = \hat{@f}(@x)\overline{\hat{@f}(@x)} = |\hat{@f}(@x)|^2 \ge 0$.
> With $@k_@e(y) = \frac{1}{@e}e^{-\pi y^2/@e^2}$ we get $\int\hat{@g}(@x)e^{-\pi@e^2@x^2}d@x = \int @g(y)@k_@e(y)\,dy \to @g(0)$ as $@e \to 0$.
> As $\hat{@g} \ge 0$, monotone convergence gives $\int\hat{@g}(@x)e^{-\pi@e^2@x^2}d@x \to \int|\hat{@f}|^2$.
> Compare the two limits.
n - 1 1 2,3 3,4
x2 By Fubini $\hat{@g}(@x) = \hat{@f}(@x)\hat{@f}(@x)$, and this is $|\hat{@f}(@x)|^2$. ;; The square of a complex number can be negative or not real ;; The bar over the second factor makes the product $|\hat{@f}|^2$.
x3 With $@k_@e(y) = \frac{1}{@e}e^{-\pi y^2/@e^2}$ we get $\int\hat{@g}(@x)e^{-\pi@e^2@x^2}d@x = \int @g(y)@k_@e(y)\,dy \to \int @g$ as $@e \to 0$. ;; The factor $@k_@e$ has integral 1 and gathers near 0 ;; The limit is $@g(0)$, because $@g$ is continuous.
x4 As $|\hat{@f}|^2$ is integrable, dominated convergence gives $\int\hat{@g}(@x)e^{-\pi@e^2@x^2}d@x \to \int|\hat{@f}|^2$. ;; That this function is integrable belongs to the claim ;; Monotone convergence works without knowing it.
u3 that $@g$ is continuous at 0
u4 monotone convergence
T The energy $\int|f|^2$ is the value at 0 of $f$ compared with its own shifts.`);
const extend = P({ c: (r) => int(r, 2, 90), f: ['f', 'u', 'w'], g: ['g', 'h', 'v'], n: 'nk', m: 'ml' }, t`
C The transform extends from $L^1 \cap L^2$ to all $@f \in L^2(\mathbb R)$, and $\|@f\|_2 = @c$ implies $\|\hat{@f}\|_2 = @c$.
> Let $@f_@n = @f$ on $[-@n, @n]$ and 0 elsewhere. Then $@f_@n \in L^1 \cap L^2$, and $@f_@n \to @f$ in $L^2$.
> By Plancherel $\|\hat{@f}_@n - \hat{@f}_@m\|_2 = \|@f_@n - @f_@m\|_2 \to 0$.
> $L^2$ is complete. Let $\hat{@f}$ be the limit of $\hat{@f}_@n$ in $L^2$.
> If also $@g_@n \to @f$ in $L^2$ with $@g_@n \in L^1 \cap L^2$, then $\|\hat{@f}_@n - \hat{@g}_@n\|_2 = \|@f_@n - @g_@n\|_2 \to 0$. So the limit does not depend on the choice.
> $\|\hat{@f}\|_2 = \lim\|\hat{@f}_@n\|_2 = \lim\|@f_@n\|_2 = @c$.
n - 1 2 3 3
x1 As $L^2 \subset L^1$, every $@f \in L^2$ is integrable. Let $@f_@n = @f$ on $[-@n, @n]$ and 0 elsewhere. ;; $\frac{1}{1 + |x|}$ is in $L^2(\mathbb R)$, but not in $L^1(\mathbb R)$ ;; Only the functions $@f_@n$ are integrable.
x2 As $@f_@n \to @f$, the numbers $\hat{@f}_@n(\xi)$ converge to $\int @f(x)e^{-2\pi ix\xi}dx$ for every $\xi$. ;; This integral need not exist for $@f \in L^2$ ;; Plancherel’s equation gives convergence in the norm.
x3 Let $\hat{@f}(\xi)$ be the limit of the numbers $\hat{@f}_@n(\xi)$, which exists for every $\xi$. ;; A Cauchy sequence in $L^2$ need not converge at any single point ;; The limit exists in $L^2$, by completeness.
u1 that a square integrable function on a bounded interval is integrable
u3 completeness of $L^2$
T A map that keeps norms on a dense class extends to the whole space.`);
const poisson = P({ C: (r) => int(r, 2, 99), f: ['f', 'u', 'g'], F: 'FH', S: 'SG', k: 'kj' }, t`
C Let $@f$ be continuous with $|@f(x)| \le \frac{@C}{1 + x^2}$ and $|\hat{@f}(x)| \le \frac{@C}{1 + x^2}$. Then $\sum_{n \in \mathbb Z}@f(n) = \sum_{n \in \mathbb Z}\hat{@f}(n)$.
> $@F(x) = \sum_n@f(x + n)$ converges uniformly on $[0, 1]$. So $@F$ is continuous, with period 1.
> Its coefficients are $\int_0^1@F(x)e^{-2\pi i@kx}dx = \sum_n\int_n^{n + 1}@f(x)e^{-2\pi i@kx}dx = \hat{@f}(@k)$, because $e^{2\pi i@kn} = 1$.
> $@S(x) = \sum_@k\hat{@f}(@k)e^{2\pi i@kx}$ converges uniformly, as $\sum_@k|\hat{@f}(@k)| < \infty$. So $@S$ is continuous, and it has the same coefficients as $@F$.
> The coefficients determine a function almost everywhere. As both are continuous, $@F(x) = @S(x)$ for every $x$.
> Take $x = 0$.
n - 1 2 1,3 4
x2 Its coefficients are $\int_0^1@F(x)e^{-2\pi i@kx}dx = \int_0^1@f(x)e^{-2\pi i@kx}dx = \hat{@f}(@k)$. ;; This keeps only one of the pieces of $@f$ ;; The pieces over all intervals $[n, n + 1]$ together give the transform.
x3 $@F$ is continuous, so its Fourier series converges to $@F$ at every point. The sum $@S(x) = \sum_@k\hat{@f}(@k)e^{2\pi i@kx}$ is $@F(x)$. ;; There are continuous functions whose Fourier series diverge at some points ;; Here the coefficients have a finite sum, and this helps.
x4 The coefficients determine a function almost everywhere. So $@F(x) = @S(x)$ for almost every $x$, and in particular for $x = 0$. ;; A single point has measure 0 and could be an exception ;; Continuity removes all exceptions.
u2 that $e^{2\pi i@kn} = 1$ for whole numbers
u4 that coefficients determine a function
T Wrap the function round a circle of length 1, and expand the result in a Fourier series.`);
const uncert = P({ c: (r) => int(r, 2, 90), d: (r, v) => v.c * v.c, f: ['f', 'u', 'w'], V: 'VA', W: 'WB' }, t`
C Let $@f$ be real, smooth and 0 far out, with $\int @f^2 = @c$. Let $@V = \int x^2@f(x)^2dx$ and $@W = \int\xi^2|\hat{@f}(\xi)|^2d\xi$. Then $@V@W \ge \frac{@d}{16\pi^2}$.
> Integrate by parts: $@c = \int 1 \cdot @f^2dx = -\int x \cdot 2@f(x)@f'(x)\,dx$.
> By the Cauchy-Schwarz inequality $@c \le 2\left(\int x^2@f^2\right)^{1/2}\left(\int(@f')^2\right)^{1/2}$.
> The transform of $@f'$ is $2\pi i\xi\hat{@f}(\xi)$. So by Plancherel $\int(@f')^2 = 4\pi^2@W$.
> Together $@c \le 4\pi\sqrt{@V@W}$.
> Square both sides: $@V@W \ge \frac{@d}{16\pi^2}$.
n - 1 - 2,3 4
x1 Integrate by parts: $@c = \int 1 \cdot @f^2dx = -\int 2@f(x)@f'(x)\,dx$. ;; This integral is 0. The integral of the constant 1 is $x$ ;; The factor $x$ stays under the integral.
x3 The transform of $@f'$ is $\hat{@f}'(\xi)$. So by Plancherel $\int(@f')^2 = \int|\hat{@f}'|^2$, and this is $@W$. ;; Differentiation of $@f$ becomes multiplication by $2\pi i\xi$ ;; This gives $4\pi^2@W$.
x5 Square both sides: $@V@W \ge \frac{@d}{16\pi^2}$, with equality for every even function $@f$. ;; In the Cauchy-Schwarz inequality equality needs $@f'(x) = -a\,x@f(x)$ ;; Then $@f$ is a Gaussian.
u2 the Cauchy-Schwarz inequality
u3 Plancherel’s theorem
T A function and its transform cannot both be concentrated near 0.`);
// ---------- Proofs: hard
const schur = P({ A: (r) => int(r, 2, 30), B: (r) => int(r, 2, 30), n: (r, v) => (v.A === v.B ? null : v.A * v.B), K: 'KH', T: 'TS', f: ['f', 'u', 'g'] }, t`
C Let $@K(x, y) \ge 0$ with $\int @K(x, y)\,dy \le @A$ for all $x$ and $\int @K(x, y)\,dx \le @B$ for all $y$. Then $@T@f(x) = \int @K(x, y)@f(y)\,dy$ satisfies $\|@T@f\|_2 \le \sqrt{@n}\,\|@f\|_2$.
> Split $@K|@f| = \sqrt{@K} \cdot \sqrt{@K}\,|@f|$.
> By the Cauchy-Schwarz inequality in $y$: $|@T@f(x)|^2 \le \int @K(x, y)\,dy \cdot \int @K(x, y)|@f(y)|^2dy \le @A\int @K(x, y)|@f(y)|^2dy$.
> Integrate over $x$ and change the order: $\|@T@f\|_2^2 \le @A\int|@f(y)|^2\left(\int @K(x, y)\,dx\right)dy$.
> The inner integral is at most $@B$. So $\|@T@f\|_2^2 \le @n\|@f\|_2^2$.
n - 1 2 3
x2 By the Cauchy-Schwarz inequality in $y$: $|@T@f(x)|^2 \le \left(\int @K(x, y)\,dy\right)^2\int|@f(y)|^2dy \le @A^2\int|@f(y)|^2dy$. ;; The first factor would have to be $\int @K^2$, and the bound does not depend on $x$, so it has no finite integral ;; Keep one factor $\sqrt{@K}$ with $@f$.
x3 Integrate over $x$ and change the order: $\|@T@f\|_2^2 \le @A\int|@f(y)|^2\left(\int @K(x, y)\,dy\right)dy$. ;; The integration was over $x$, so the inner integral is one over $x$ ;; This is where the second assumption comes in.
x4 The inner integral is at most $@A$. So $\|@T@f\|_2^2 \le @A^2\|@f\|_2^2$. ;; @A bounds the integrals over $y$ ;; The integrals over $x$ are at most @B.
u2 the Cauchy-Schwarz inequality
u3 Tonelli’s theorem
u4 the bound for the integrals over $x$
T Half of the kernel goes to each factor. Rows and columns are then used once each.`);
const hardy = P({ p: (r) => int(r, 2, 60), o: (r, v) => v.p - 1, c: (r, v) => fr([v.p, v.p - 1]), f: ['f', 'g', 'u'], F: ['F', 'A', 'M'], s: 'st' }, t`
C Let $@f \ge 0$ on $(0, \infty)$ and $@F(x) = \frac1x\int_0^x@f$. Then $\|@F\|_{@p} \le @c\,\|@f\|_{@p}$.
> Substitute $y = @sx$: $@F(x) = \int_0^1@f(@sx)\,d@s$. So $@F$ is an average of the functions $x \mapsto @f(@sx)$.
> The norm of an average is at most the average of the norms: $\|@F\|_{@p} \le \int_0^1\|@f(@s\,\cdot)\|_{@p}\,d@s$.
> Substitution gives $\int_0^\infty @f(@sx)^{@p}dx = \frac1@s\int_0^\infty @f^{@p}$, that is $\|@f(@s\,\cdot)\|_{@p} = @s^{-1/@p}\|@f\|_{@p}$.
> $\int_0^1@s^{-1/@p}\,d@s = \frac{1}{1 - 1/@p} = @c$.
> Together: $\|@F\|_{@p} \le \int_0^1@s^{-1/@p}\,d@s \cdot \|@f\|_{@p} = @c\,\|@f\|_{@p}$.
n - 1 - - 2,3,4
x3 Substitution gives $\int_0^\infty @f(@sx)^{@p}dx = @s\int_0^\infty @f^{@p}$, that is $\|@f(@s\,\cdot)\|_{@p} = @s^{1/@p}\|@f\|_{@p}$. ;; For $@s < 1$ the graph is stretched, so the integral gets larger ;; With $y = @sx$ we have $dx = \frac{dy}{@s}$.
x4 $\int_0^1@s^{-1/@p}\,d@s = 1 + \frac{1}{@p}$, for the exponent $-\frac{1}{@p}$. ;; The new exponent is $1 - \frac{1}{@p}$, and one divides by it ;; This gives $@c$.
x2 At every $x$ the value $@F(x)$ is at most $@f(x)$, being an average. So $\|@F\|_{@p} \le \|@f\|_{@p}$. ;; For a falling function the average over $(0, x)$ is larger than the value at $x$ ;; Minkowski’s inequality for averages is what is needed.
u2 Minkowski’s inequality
u4 that the exponent is above 1
T The constant cannot be made smaller. Powers $x^{-1/p}$, cut off at both ends, come as close as you like.`);
const youngc = P({ w: (r) => { const a = int(r, 2, 9), b = int(r, 1, a - 1), c = int(r, 2, 9), d = int(r, 1, c - 1); const s = red(b * c + d * a - a * c, a * c); return s[0] > 0 && s[0] < s[1] ? [[a, b], [c, d], [s[1], s[0]]] : null; }, p: (r, v) => fr(red(...v.w[0])), q: (r, v) => fr(red(...v.w[1])), r: (r, v) => fr(red(...v.w[2])), f: ['f', 'u'], g: ['g', 'v'] }, t`
C Let $p = @p$, $q = @q$, $r = @r$, so $\frac1p + \frac1q = 1 + \frac1r$. Let $@f, @g \ge 0$ on $\mathbb R$ with $\|@f\|_p = 1$ and $\|@g\|_q = 1$. Then $\|@f * @g\|_r \le 1$.
> With $a = @f(y)$ and $b = @g(x - y)$ write $ab = \left(a^pb^q\right)^{1/r} \cdot a^{1 - p/r} \cdot b^{1 - q/r}$.
> Take $P$, $Q$ with $\frac1P = \frac1p - \frac1r$ and $\frac1Q = \frac1q - \frac1r$. Then $\frac1r + \frac1P + \frac1Q = \frac1p + \frac1q - \frac1r = 1$.
> Hölder with three factors and $\left(1 - \frac pr\right)P = p$, $\left(1 - \frac qr\right)Q = q$: the last two factors have norm 1. So $(@f * @g)(x)^r \le \int @f(y)^p@g(x - y)^qdy$.
> Integrate over $x$, with Tonelli: $\int(@f * @g)^r \le \int @f^p \cdot \int @g^q = 1$.
n - - 1,2 3
x2 Take $P$, $Q$ with $\frac1P = \frac1p$ and $\frac1Q = \frac1q$. Then $\frac1r + \frac1P + \frac1Q = 1$. ;; $\frac1p + \frac1q$ is already above 1 ;; $\frac1r$ must be taken off each of the two.
x3 By Hölder with the exponents $p$ and $q$: $(@f * @g)(x) \le \|@f\|_p\|@g\|_q = 1$. So $(@f * @g)(x)^r \le 1$, and this is $\int @f(y)^p@g(x - y)^qdy$. ;; $p$ and $q$ are not conjugate here ;; Three factors with $r$, $P$ and $Q$ are needed.
x4 Integrate over $x$, with Tonelli: $\int(@f * @g)^r \le \int @f^p@g^q \le 1$. ;; The integral over $x$ is taken for a fixed $y$, and gives $\int @g^q$ as a factor ;; The result is the product of two integrals.
u3 Hölder’s inequality
u4 Tonelli’s theorem
T Split each value so that Hölder’s inequality leaves only $f^p$ and $g^q$.`);
const theta = P({ c: (r) => int(r, 2, 400), f: ['f', 'u', 'g'], n: 'nk' }, t`
C $\sum_{@n \in \mathbb Z}e^{-\pi@n^2/@c} = \sqrt{@c}\,\sum_{@n \in \mathbb Z}e^{-\pi \cdot @c@n^2}$.
> Let $@f(x) = e^{-\pi x^2/@c}$. It is continuous and falls faster than any power of $\frac1x$.
> Its transform is $\hat{@f}(\xi) = \sqrt{@c}\,e^{-\pi \cdot @c\xi^2}$. It falls as fast.
> So Poisson summation may be applied: $\sum_@n@f(@n) = \sum_@n\hat{@f}(@n)$.
> Insert both functions.
n - 1 1,2 2,3
x2 Its transform is $\hat{@f}(\xi) = e^{-\pi \cdot @c\xi^2}$, with $\hat{@f}(0) = 1 = @f(0)$. It falls as fast. ;; $\hat{@f}(0)$ is the integral of $@f$, and the bell is wide ;; This integral is $\sqrt{@c}$.
x3 Poisson summation holds for every integrable function. So $\sum_@n@f(@n) = \sum_@n\hat{@f}(@n)$, whatever the transform. ;; An integrable function can be changed at the whole numbers, and its transform stays the same ;; Continuity and decay of both functions are used.
x4 Insert both functions. As $@f$ is wide, both sums have many large terms. ;; The wide bell has a narrow transform ;; On the right almost everything comes from $@n = 0$.
u2 the transform of the Gaussian
u3 the decay of $@f$ and of its transform
T A sum that converges slowly turns into one that converges at once.`);
const prodlim = P({ p: (r) => int(r, 2, 14), q: (r, v) => conj(v.p), c: (r) => int(r, 2, 60), f: ['f', 'u'], g: ['g', 'v'] }, t`
C On $(0, 2\pi)$ let $\|@f_n - @f\|_@p \to 0$ and $@g_n \to @g$ weakly in $L^q$, $q = @q$, with $\|@g_n\|_q \le @c$. Then $\int @f_n@g_n \to \int @f@g$.
> $\int @f_n@g_n - \int @f@g = \int(@f_n - @f)@g_n + \int @f(@g_n - @g)$.
> By Hölder the first integral has size at most $@c\|@f_n - @f\|_@p$, which tends to 0.
> The second one tends to 0, because $@f$ is a fixed function in $L^@p$ and $@g_n \to @g$ weakly.
> So the difference tends to 0.
n - 1 1 2,3
x1 $\int @f_n@g_n - \int @f@g = \int(@f_n - @f)(@g_n - @g)$. ;; Multiplied out, this has mixed terms that do not cancel ;; Change one factor after the other.
x2 The first integral tends to 0, because $@f_n(x) \to @f(x)$ for almost every $x$ and all functions are bounded. ;; Neither of these is given ;; The bound for the norms and Hölder’s inequality are enough.
x3 By Hölder the second one has size at most $\|@f\|_@p\|@g_n - @g\|_q$, which tends to 0. ;; Weak convergence does not make this norm small ;; It says that the integral against each fixed function tends to 0.
u2 the bound for the norms of $@g_n$
u3 weak convergence
d the first sequence converges in the norm, and keep only weak convergence ;; $@f_n(x) = @g_n(x) = \sin nx$ ;; $@f_n(x) = \sin nx$, $@g_n(x) = \cos nx$ // $@f_n(x) = \sin nx$, $@g_n = 1 + \frac1n$ // $@f_n = @g_n = \frac1n$ ;; Both have the weak limit 0, but $\int_0^{2\pi}\sin^2nx\,dx = \pi$.
T One factor may converge weakly, but not both.`);

// ---------- Computed questions
const D4 = 0.0001, D3 = 0.001;
const nz = (r, a, b) => { let x = 0; while (!x) x = int(r, a, b); return x; };
const pw = (V, W, p) => V.reduce((s, v, i) => s + Math.abs(v) ** p * W[i], 0);
const Qs = [[2, 2, '2'], [3, 1.5, '\\frac32'], [1.5, 3, '3'], [4, 4 / 3, '\\frac43'], [4 / 3, 4, '4']], tex = { 2: '2', 3: '3', 1.5: '\\frac32', 4: '4', [4 / 3]: '\\frac43' };

export default chapter(20, 'The Lp spaces', [
  { id: 'powers-in-lp', name: 'Which Lp contains a power', lesson: '20', rungs: [
    [1200, 100, (r) => { const n = int(r, 1, 4), b = int(r, 2, 9), a = int(r, 1, 3 * b), d = int(r, 2, 9), c = int(r, 1, 3 * d); if (a * d >= c * b || a % b === 0 || c % d === 0) return null; const lo = red(n * d, c), hi = red(n * b, a); if (lo[0] < lo[1]) return null; return nums(t`On $\mathbb R${n > 1 ? up(n) : ''}$ let $f(x) = |x|^{-${fr(red(a, b))}}$ for $0 < |x| \le 1$ and $f(x) = |x|^{-${fr(red(c, d))}}$ for $|x| > 1$. Then $f \in L^p$ exactly for $p_1 < p < p_2$. Find $p_1$ and $p_2$, to 3 decimal places.`, [['$p_1$', lo[0] / lo[1], D3], ['$p_2$', hi[0] / hi[1], D3]], [t`In $\mathbb R${n > 1 ? up(n) : ''}$ the integral of $|x|^{-s}$ is finite near 0 for $s < ${n}$, and far out for $s > ${n}$`, t`Near 0: $${fr(red(a, b))}\,p < ${n}$, so $p < ${fr(hi)}$`, t`Far out: $${fr(red(c, d))}\,p > ${n}$, so $p > ${fr(lo)}$`]); }],
    [1500, 130, (r) => { const p = int(r, 1, 6), pool = [], near = (x) => fr(red(...x)); const a = red(int(r, 1, 12), int(r, 2, 9)), b = red(int(r, 1, 12), int(r, 2, 9)), c = red(int(r, 1, 12), int(r, 2, 9)), e = red(int(r, 1, 12), int(r, 2, 9)), k = int(r, 2, 9), l = int(r, 2, 9); if ([a, b].some((x) => x[1] === 1) || c[0] * p === c[1] || e[0] * p === e[1] || (c[0] === c[1]) || (e[0] === e[1])) return null;
      const crit = p === 1 ? 'x^{-1}' : `x^{-1/${p}}`, lg = (x) => (x[1] === 1 ? `{-${x[0]}}` : `{-${near(x)}}`);
      pool.push([t`$x^{-${near(a)}}$ on $(0, 1)$`, a[0] * p < a[1], t`$${near(a)} \cdot ${p} ${a[0] * p < a[1] ? '<' : '\\ge'} 1$`], [t`$x^{-${near(b)}}$ on $(${l}, \infty)$`, b[0] * p > b[1], t`$${near(b)} \cdot ${p} ${b[0] * p > b[1] ? '>' : '\\le'} 1$`], [t`$${crit}(\ln x)^${lg(c)}$ on $(${k}, \infty)$`, c[0] * p > c[1], t`with $u = \ln x$ the integral is $\int u^{-${near(red(c[0] * p, c[1]))}}du$ up to $\infty$`], [t`$${crit}(1 - \ln x)^${lg(e)}$ on $(0, 1)$`, e[0] * p > e[1], t`with $u = 1 - \ln x$ the integral is $\int_1^\infty u^{-${near(red(e[0] * p, e[1]))}}du$`], [t`$e^{-x}x^{${k}}$ on $(0, \infty)$`, true, 'the exponential function beats every power'], [t`$\sin x$ on $(0, \infty)$`, false, 'every period adds the same positive amount'], [t`$|\ln x|^${k}$ on $(0, 1)$`, true, 'powers of the logarithm grow more slowly than any power of $\\frac1x$']);
      return letters(r, t`Which of these functions belong to $L^${p}$ on the given interval?`, blend(r, pool), t`Take the power $${p}$ first, and then ask whether the integral is finite.`, { head: 'Function' }); }],
  ] },
  { id: 'lp-inclusion-proofs', name: 'Prove inclusions between Lp spaces', lesson: '20', rungs: proofs([1400, 130], [1600, 140], finite, small) },
  { id: 'holder-and-extremes', name: 'Hölder’s inequality and its extremes', lesson: '20.1', rungs: [
    [1250, 110, (r) => { const n = 3, V = range(n, () => nz(r, -6, 6)), W = range(n, () => int(r, 1, 6)), U = range(n, () => nz(r, -6, 6)), [p, q, qq] = pick(r, Qs), I = V.reduce((s, v, i) => s + Math.abs(v * U[i]) * W[i], 0); return nums(t`On three neighbouring intervals of lengths $${W.join(', ')}$ let $f$ have the values $${V.join(', ')}$ and $g$ the values $${U.join(', ')}$. Find $\int|fg|$, and Hölder’s bound $\|f\|_p\|g\|_q$ for $p = ${tex[p]}$, to 3 decimal places.`, [[t`$\int|fg|$`, I], ['Bound', pw(V, W, p) ** (1 / p) * pw(U, W, q) ** (1 / q), D3]], [t`$\int|fg| = ${V.map((v, i) => `${Math.abs(v * U[i])} \\cdot ${W[i]}`).join(' + ')} = ${I}$`, t`The conjugate exponent is $q = ${qq}$, from $\frac1p + \frac1q = 1$`, t`$\int|f|^p \approx ${pw(V, W, p).toFixed(3)}$ and $\int|g|^q \approx ${pw(U, W, q).toFixed(3)}$. Take the roots with $\frac1p$ and $\frac1q$, and multiply`]); }],
    [1500, 130, (r) => { const n = 3, U = range(n, () => nz(r, -6, 6)), W = range(n, () => int(r, 1, 6)), c = int(r, 1, 9), [p, q, qq] = pick(r, Qs), N = pw(U, W, q) ** (1 / q), f0 = (Math.sign(U[0]) * c * Math.abs(U[0]) ** (q - 1)) / N ** (q - 1); return nums(t`On three neighbouring intervals of lengths $${W.join(', ')}$ let $g$ have the values $${U.join(', ')}$. Among all $f$ with $\|f\|_p \le ${c}$ and $p = ${tex[p]}$, one makes $\int fg$ largest. Find the largest value, and the value of this $f$ on the first interval, to 3 decimal places.`, [['Largest', c * N, D3], ['First value', f0, D3]], [t`By Hölder $\int fg \le ${co(c)}\|g\|_q$ with $q = ${qq}$, and this is reached`, t`$\|g\|_q = \left(${U.map((v, i) => `${W[i]} \\cdot ${Math.abs(v)}^q`).join(' + ')}\right)^{1/q} \approx ${N.toFixed(4)}$`, t`Equality needs $|f|^p$ to be a multiple of $|g|^q$, so $f = a|g|^{q - 1}$ with the sign of $g$. From $\|f\|_p = ${c}$ we get $a = ${c}\|g\|_q^{1 - q}$`]); }],
    [1700, 120, (r) => { const V = range(3, () => int(r, 1, 6)); if (new Set(V).size < 3) return null; const p = pick(r, [3, 4]), e = p - 1, k = int(r, 2, 6), G = V.map((v) => v ** e), say = (X) => `$${X.join(', ')}$`, pool = [[say(G.map((g) => g * k)), true, t`this is $${k}f^${e}$`], [say(G.map((g, i) => (i === 1 ? -g : g))), true, t`$|g| = f^${e}$, and signs do not matter for $\int|fg|$`], [say(V.map((v) => k * v)), false, t`this is $${k}f$, but $f^${e}$ is needed`], [say([G[1], G[0], G[2]]), false, 'the values stand on the wrong intervals'], [say(V.map((v) => v ** (e + 1))), false, t`this is $f^${e + 1}$, one power too many`], [say(G.map((g) => g + k)), false, t`a constant was added, so it is no multiple of $f^${e}$`], [say(G.map((g) => -g * (k + 1))), true, t`$|g| = ${k + 1}f^${e}$`]]; return letters(r, t`On three intervals $f$ has the values $${V.join(', ')}$. For which $g$ is $\int|fg| = \|f\|_${p}\|g\|_q$, with $q = ${p === 3 ? '\\frac32' : '\\frac43'}$?`, blend(r, pool), t`Equality needs $|g|^q$ to be a multiple of $|f|^${p}$, that is $|g| = c|f|^{p - 1}$ with $p - 1 = ${e}$.`, { head: 'Values of $g$' }); }],
  ] },
  { id: 'holder-minkowski-proofs', name: 'Prove Young, Hölder and Minkowski', lesson: '20.1', rungs: proofs([1500, 140], [1750, 150], young, holder, mink) },
  { id: 'interpolate-between-norms', name: 'Interpolate between two norms', lesson: '20.2', rungs: [
    [1350, 90, (r) => { const p = int(r, 1, 12), s = p + int(r, 1, 12), q = r() < 0.12 ? Infinity : s + int(r, 1, 15), v = q === Infinity ? red(p, s) : red(p * (q - s), s * (q - p)); return ratio(t`For $f \in L${up(p)} \cap L^${q === Infinity ? '\\infty' : up(q).slice(1)}$ we have $\|f\|_{${s}} \le \|f\|_{${p}}^\theta\,\|f\|_{${q === Infinity ? '\\infty' : q}}^{1 - \theta}$ with a certain $\theta$. Find $\theta$.`, ...v, [t`$\frac{1}{${s}} = \frac{\theta}{${p}} + ${q === Infinity ? '0' : t`\frac{1 - \theta}{${q}}`}$`, q === Infinity ? t`$\theta = \frac{${p}}{${s}}$` : t`$\theta = \frac{1/${s} - 1/${q}}{1/${p} - 1/${q}} = ${fr(v)}$`, 'Check by scaling: a stretched indicator must turn the inequality into an equation']); }],
    [1600, 130, (r) => { const p = int(r, 1, 5), s = p + int(r, 1, 4), q = s + int(r, 1, 5), A = int(r, 1, 20), B = int(r, 1, 20), low = r() < 0.5, h = (p * (q - s)) / (s * (q - p)); if (A === B) return null; const v = low ? (B / A ** h) ** (1 / (1 - h)) : A ** h * B ** (1 - h); return num(low ? t`Let $\|f\|_{${p}} = ${A}$ and $\|f\|_{${s}} = ${B}$. What is the smallest value that $\|f\|_{${q}}$ can have, by the interpolation inequality? To 3 decimal places.` : t`Let $\|f\|_{${p}} = ${A}$ and $\|f\|_{${q}} = ${B}$. Which upper bound for $\|f\|_{${s}}$ does the interpolation inequality give? To 3 decimal places.`, v, [t`$\frac{1}{${s}} = \frac{\theta}{${p}} + \frac{1 - \theta}{${q}}$ gives $\theta = ${fr(red(p * (q - s), s * (q - p)))}$`, low ? t`$${B} \le ${A}^\theta\,\|f\|_{${q}}^{1 - \theta}$, so $\|f\|_{${q}} \ge \left(${B} \cdot ${A}^{-\theta}\right)^{1/(1 - \theta)}$` : t`$\|f\|_{${s}} \le ${A}^\theta \cdot ${B}^{1 - \theta}$`, t`This is $${v.toFixed(4)}$. In a picture: $\log\|f\|_p$ is convex in $\frac1p$`], { near: D3 }); }],
  ] },
  { id: 'interpolation-proof', name: 'Prove the interpolation inequality', lesson: '20.2', rungs: single([1550, 140], [1750, 150], inter) },
  { id: 'completeness-proof', name: 'Prove that Lp is complete', lesson: '20.3', rungs: single([1700, 150], [1900, 160], complete) },
  { id: 'distance-to-continuous', name: 'Distance to continuous functions', lesson: '20.4', rungs: [
    [1350, 110, (r) => { const L = int(r, 3, 9), s = int(r, 1, L - 2), u = int(r, s + 1, L - 1), l = range(3, () => [int(r, -4, 4), int(r, -9, 9)]), at = ([a, b], x) => a * x + b, j = [at(l[1], s) - at(l[0], s), at(l[2], u) - at(l[1], u)], p = int(r, 1, 9), say = ([a, b]) => (a ? `${co(a)}x${pm(b)}` : `${b}`); if (!j[0] || !j[1]) return null; const m = Math.max(...j.map(Math.abs)); return nums(t`On $[0, ${L}]$ let $f(x) = ${say(l[0])}$ for $x < ${s}$, $f(x) = ${say(l[1])}$ for $${s} \le x < ${u}$ and $f(x) = ${say(l[2])}$ for $x \ge ${u}$. Find the distance of $f$ from the set of continuous functions in $L^\infty$ and in $L^${p}$.`, [[t`In $L^\infty$`, m / 2], [t`In $L^${p}$`, 0]], [t`The jumps have sizes $${Math.abs(j[0])}$ and $${Math.abs(j[1])}$`, t`A continuous $g$ is close to one value on both sides of a jump of size $J$, so it is off by at least $\frac J2$ on one side. With $g$ in the middle of each jump, $\frac{${m}}{2}$ is reached`, t`In $L^${p}$ a steep ramp costs as little as you like. So the distance is 0`]); }],
    [1550, 120, (r) => { const J = nz(r, -12, 12), a = int(r, -9, 9), p = int(r, 1, 4), s = int(r, 1, 9), e = red(1, int(r, 2, 50)), W = red(e[0] * (p + 1) * 2 ** p, e[1] * Math.abs(J) ** p); if (W[0] > W[1]) return null; return ratio(t`Let $f = ${a}$ on $(0, ${s})$ and $f = ${a + J}$ on $(${s}, ${s + 5})$. A continuous $g$ equals $f$, except on an interval of length $w$ with centre $${s}$, where it is linear. For which $w$ is $\int|f - g|^${p} = ${fr(e)}$?`, ...W, [t`The jump has size $${Math.abs(J)}$. At distance $s$ from the centre $g$ is $${Math.abs(J)}\left(\frac12 - \frac sw\right)$ away from $f$`, t`$\int|f - g|^${p} = 2 \cdot ${Math.abs(J)}^${p}\int_0^{w/2}\left(\frac12 - \frac sw\right)^${p}ds = \frac{${Math.abs(J)}^${p}\,w}{${p + 1} \cdot 2^${p}}$`, t`Solve for $w$: $${fr(W)}$. The largest difference stays $\frac{${Math.abs(J)}}{2}$, however small $w$ is`]); }],
    [1700, 130, (r) => { const a = int(r, 1, 9), k = int(r, 3, 9), n = int(r, 2, 20), J = int(r, 1, 9), pool = [[t`$${co(J)}1_{[0, ${a}]}$ is a limit of continuous functions in the norm`, false, t`the distance is $${fr(red(J, 2))}$`], [t`$\frac{1}{${a} + x^2}$ is a limit of continuous functions with compact support`, true, 'it is continuous and tends to 0 at both ends'], [t`the constant $${J}$ is a limit of functions with compact support`, false, t`far out such functions are 0, so the distance is $${J}$`], [t`for $f = \sin ${co(k)}x$ the shifts $f(\cdot + h)$ tend to $f$ as $h \to 0$`, true, t`$|\sin ${co(k)}(x + h) - \sin ${co(k)}x| \le ${k}|h|$`], [t`for $f = 1_{[${a}, ${a + k}]}$ the shifts $f(\cdot + h)$ tend to $f$ as $h \to 0$`, false, 'the difference has norm 1 for every small $h \\ne 0$'], [t`for $f(x) = \max(0, ${a} - |x|)$ the mollified $f * \phi_\varepsilon$ tend to $f$`, true, 'this function is uniformly continuous'], [t`for $f(x) = \sin(x^2)$ the shifts $f(\cdot + h)$ tend to $f$ as $h \to 0$`, false, 'far out it swings so fast that a small shift changes it by up to 2'], [t`every bounded function is within $\frac{1}{${n}}$ of a function with finitely many values`, true, t`cut the range into steps of length $\frac{1}{${n}}$`], [t`some countable set has a member within $\frac{1}{${k}}$ of each $1_{(0, t)}$, $t > 0$`, false, 'these uncountably many functions have distance 1 from each other'], [t`functions with $\|f_j - f_l\|_\infty < 2^{-${k}j}$ for $l > j$ have a limit`, true, t`$L^\infty$ is complete`]]; return letters(r, t`Which statements are true in $L^\infty(\mathbb R)$, with its norm?`, blend(r, pool), 'In this norm a jump can never be hidden on a small set.', { head: 'Statement' }); }],
  ] },
  { id: 'density-and-shift-proofs', name: 'Prove density and continuity of shifts', lesson: '20.4', rungs: proofs([1550, 140], [1750, 150], dense, shift) },
  { id: 'mollify-a-corner', name: 'Mollify corners and jumps', lesson: '20.5', rungs: [
    [1450, 110, (r) => { const a = nz(r, -9, 9), c = int(r, -9, 9), b = int(r, 2, 12), e = red(1, b), k = int(r, 1, b), m = int(r, 1, 5), s = red(m, b * 6), at0 = a / (2 * b), v = (a * ((1 / b) ** 2 + (s[0] / s[1]) ** 2)) / (2 / b); if (m >= 6) return null; return nums(t`Let $f(x) = ${cof(a)}|x${pm(-c)}|$, and let $\phi_\varepsilon = \frac{1}{2\varepsilon}$ on $[-\varepsilon, \varepsilon]$, 0 elsewhere, with $\varepsilon = ${fr(e)}$. Find $f * \phi_\varepsilon$ at $x = ${c}$ and at $x = ${c} + ${fr(s)}$, to 4 decimal places.`, [['At the corner', at0, D4], ['Next to it', v, D4]], [t`$f * \phi_\varepsilon(x)$ is the average of $f$ over $(x - \varepsilon, x + \varepsilon)$`, t`At the corner the average of $|y|$ over $(-\varepsilon, \varepsilon)$ is $\frac\varepsilon2$, times $${a}$`, t`At distance $s < \varepsilon$: $\frac{1}{2\varepsilon}\left(\frac{(\varepsilon + s)^2}{2} + \frac{(\varepsilon - s)^2}{2}\right) = \frac{\varepsilon^2 + s^2}{2\varepsilon}$, times $${a}$. The error is largest at the corner`]); }],
    [1700, 130, (r) => { const J = nz(r, -9, 9), a = int(r, -5, 5), L = int(r, 1, 6), b = int(r, 3, 20), k = r() < 0.5, e = 1 / b, l1 = k ? Math.abs(J) * e : (2 * Math.abs(J) * e) / 3, l2 = k ? (J * J * e) / 3 : 2 * J * J * e * 0.05 * 2; return nums(t`Let $f = ${cof(J)}1_{[${a}, ${a + L}]}$ and $\varepsilon = \frac{1}{${b}}$. Let $\phi_\varepsilon(x) = ${k ? t`\frac{1}{2\varepsilon}` : t`\frac1\varepsilon\left(1 - \frac{|x|}{\varepsilon}\right)`}$ for $|x| < \varepsilon$, 0 elsewhere. Find $\int|f * \phi_\varepsilon - f|$, $\int|f * \phi_\varepsilon - f|^2$ and the largest difference, to 4 decimal places.`, [['First', l1, D4], ['Second', l2, D4], ['Largest', Math.abs(J) / 2, D4]], [t`Only points within $\varepsilon$ of the two jumps change. At distance $s$ from a jump the error is $${Math.abs(J)}\int_s^\varepsilon\phi_\varepsilon = ${Math.abs(J)} \cdot ${k ? t`\frac{\varepsilon - s}{2\varepsilon}` : t`\frac{(\varepsilon - s)^2}{2\varepsilon^2}`}$`, t`Integrate over $0 < s < \varepsilon$ and take it four times: $${k ? t`4 \cdot ${Math.abs(J)} \cdot \frac\varepsilon4` : t`4 \cdot ${Math.abs(J)} \cdot \frac\varepsilon6`}$ and $${k ? t`4 \cdot ${J * J} \cdot \frac{\varepsilon}{12}` : t`4 \cdot ${J * J} \cdot \frac{\varepsilon}{20}`}$`, t`Next to a jump the error is $\frac{${Math.abs(J)}}{2}$ for every $\varepsilon$. So there is convergence in $L^1$ and $L^2$, but not in $L^\infty$`]); }],
  ] },
  { id: 'mollifier-proofs', name: 'Prove mollifying and separability', lesson: '20.5', rungs: proofs([1700, 150], [1900, 160], moll, separ) },
  { id: 'norms-of-functionals', name: 'Norms of functionals on Lp', lesson: '20.6', rungs: [
    [1400, 110, (r) => { const n = 3, U = range(n, () => nz(r, -9, 9)), W = range(n, () => int(r, 1, 6)), one = r() < 0.25, [p, q, qq] = pick(r, Qs), v = one ? Math.max(...U.map(Math.abs)) : pw(U, W, q) ** (1 / q); return num(t`On three neighbouring intervals of lengths $${W.join(', ')}$ let $g$ have the values $${U.join(', ')}$, and $g = 0$ elsewhere. Find the norm of the functional $\Lambda(f) = \int fg$ on $L${one ? '^1' : `^{${tex[p]}}`}(\mathbb R)$, to 3 decimal places.`, v, one ? [t`For $p = 1$ the norm of $\Lambda$ is $\|g\|_\infty$`, t`$|\Lambda(f)| \le ${v}\int|f|$, and equality holds for an $f$ that lives where $|g| = ${v}$`, 'The lengths of the intervals do not matter'] : [t`The norm is $\|g\|_q$ with $q = ${qq}$`, t`$\int|g|^q = ${U.map((u, i) => `${W[i]} \\cdot ${Math.abs(u)}^{${qq}}`).join(' + ')} \approx ${pw(U, W, q).toFixed(4)}$`, t`Take the root with exponent $\frac1q$: $${v.toFixed(4)}$`], { near: D3 }); }],
    [1600, 120, (r) => { const [p, q, qq] = pick(r, Qs), ty = r() < 0.5, c = int(r, 1, 9), k = int(r, 2, 9), a = ty ? red(int(r, -9, 12), int(r, 10, 30)) : [1, k]; if (ty && (a[0] === 0 || (a[0] / a[1]) * q <= -0.95 || a[1] === 1)) return null; const v = ty ? c * ((a[0] / a[1]) * q + 1) ** (-1 / q) : c * (k ** -q / (1 - k ** -q)) ** (1 / q); return num(ty ? t`Find the norm of $\Lambda(f) = ${co(c)}\int_0^1x^{${a[0] < 0 ? '-' : ''}${frac(Math.abs(a[0]), a[1])}}f(x)\,dx$ on $L^p(0, 1)$ with $p = ${tex[p]}$, to 3 decimal places.` : t`Find the norm of $\Lambda(x) = ${co(c)}\sum_{k \ge 1}${k}^{-k}x_k$ on $\ell^p$ with $p = ${tex[p]}$, to 3 decimal places.`, v, [t`The conjugate exponent is $q = ${qq}$. The norm of $\Lambda$ is $\|g\|_q$`, ty ? t`$\int_0^1x^{aq}dx = \frac{1}{aq + 1}$ with $aq = ${((a[0] / a[1]) * q).toFixed(4)}$` : t`$\sum_k${k}^{-kq}$ is geometric: $\frac{1}{${k}^q - 1} \approx ${(1 / (k ** q - 1)).toFixed(5)}$`, t`Take the root with exponent $\frac1q$${c > 1 ? t`, times $${c}$` : ''}: $${v.toFixed(4)}$`], { near: D3 }); }],
    [1750, 130, (r) => { const p = int(r, 2, 5), a = red(int(r, 1, 9), int(r, 2, 10)), b = red(int(r, 1, 9), int(r, 2, 10)), k = int(r, 2, 9), c = red(int(r, 1, 8), 9), ok = (x) => x[0] * p < x[1] * (p - 1); if (a[0] * p === a[1] * (p - 1) || a[1] === 1 || b[1] === 1) return null; const pool = [[t`$\int_0^1x^{-${fr(a)}}f(x)\,dx$`, ok(a), t`$x^{-${fr(a)}}$ is ${ok(a) ? '' : 'not '}in $L^q$, as $${fr(a)}q ${ok(a) ? '<' : '>'} 1$`], [t`$\int_0^1(1 - x)^{-${fr(b)}}f(x)\,dx$`, ok(b), t`$(1 - x)^{-${fr(b)}}$ is ${ok(b) ? '' : 'not '}in $L^q$, as $${fr(b)}q ${ok(b) ? '<' : '\\ge'} 1$`], [t`$f(${fr(c)})$ for continuous $f$, extended to $L^${p}$`, false, 'a narrow peak has a large value and a small norm'], [t`$\int_0^{1/${k}}f(x)\,dx$`, true, t`here $g = 1_{(0, 1/${k})}$ is bounded`], [t`$\int_0^1|f(x)|^${p}dx$`, false, 'it is not linear'], [t`$\int_0^1\ln(x)\,f(x)\,dx$`, true, 'every power of the logarithm is integrable on $(0, 1)$'], [t`$\int_0^1f(x)\sin\frac{${k}}{x}\,dx$`, true, 'the sine is bounded'], [t`$${k}\int_0^1f(x)\,dx - ${k}$`, false, t`at $f = 0$ the value is $-${k}$, so it is not linear`]]; return letters(r, t`Which formulas define a bounded linear functional on $L^${p}(0, 1)$? Here $q = ${conj(p)}$.`, blend(r, pool), t`Each such functional is $\int fg$ with one $g \in L^q$.`, { head: 'Formula' }); }],
  ] },
  { id: 'duality-proofs', name: 'Prove the duality of Lp and Lq', lesson: '20.6', rungs: proofs([1800, 160], [2000, 170], dualA, dualB) },
  { id: 'weak-limits', name: 'Weak limits of oscillating functions', lesson: '20.7', rungs: [
    [1350, 110, (r) => { const a = nz(r, -6, 6), b = nz(r, -6, 6), L = int(r, 1, 4), k = int(r, 0, 3), ty = int(r, 0, 2), m = int(r, 1, 5), av = ty === 0 ? red(2 * a * a + b * b, 2) : ty === 1 ? red(a * m + b * (6 - m), 6) : red(2 * a + b, 2), v = red(av[0] * L ** (k + 1), av[1] * (k + 1)); const h = ty === 0 ? t`h(x) = (${a}${pm(b)}\sin 2\pi x)^2` : ty === 1 ? t`h` : t`h(x) = ${a}${pm(b)}\cos^2 2\pi x`; return ratio(ty === 1 ? t`Let $h$ have period 1, with $h = ${a}$ on $[0, ${frac(m, 6)})$ and $h = ${b}$ on $[${frac(m, 6)}, 1)$. Find $\lim_{n \to \infty}\int_0${up(L)}${k ? (k === 1 ? 'x' : `x^${k}`) : ''}\,h(nx)\,dx$.` : t`Let $${h}$. Find $\lim_{n \to \infty}\int_0${up(L)}${k ? (k === 1 ? 'x' : `x^${k}`) : ''}\,h(nx)\,dx$.`, ...v, [t`$h(nx)$ tends weakly to the average of $h$ over one period`, ty === 0 ? t`$\int_0^1h = ${a * a} + \frac{${b * b}}{2} = ${fr(av)}$, as the mixed term has average 0 and $\sin^2$ has average $\frac12$` : ty === 1 ? t`$\int_0^1h = ${a} \cdot ${frac(m, 6)}${pm(b)} \cdot ${frac(6 - m, 6)} = ${fr(av)}$` : t`$\cos^2$ has average $\frac12$, so $\int_0^1h = ${fr(av)}$`, t`Multiply by $\int_0${up(L)}${k ? (k === 1 ? 'x' : `x^${k}`) : ''}\,dx = ${fr(red(L ** (k + 1), k + 1))}$`]); }],
    [1600, 120, (r) => { const [a, b, c, d] = [int(r, -9, 9), nz(r, -9, 9), int(r, -9, 9), nz(r, -9, 9)], s = r() < 0.6; return nums(t`On $(0, 1)$ let $f_n(x) = ${a}${pm(b)}\sin 2\pi nx$ and $g_n(x) = ${c}${pm(d)}${s ? '\\sin' : '\\cos'} 2\pi nx$. Find the weak limits of $f_ng_n$ and of $f_n^2$, and $\lim\|f_n - f\|_2^2$ with the weak limit $f$ of $f_n$.`.replace('= 0 +', '=').replace('= 0 -', '= -'), [[t`$f_ng_n$`, a * c + (s ? (b * d) / 2 : 0)], [t`$f_n^2$`, a * a + (b * b) / 2], [t`$\|f_n - f\|_2^2$`, (b * b) / 2]], [t`The weak limit is the average over a period. So $f = ${a}$, and the weak limit of $g_n$ is $${c}$`, s ? t`$f_ng_n$ has the extra part $${b * d}\sin^2 2\pi nx$ with average $${fr(red(b * d, 2))}$. So the limit is not $${a * c}$` : t`In $f_ng_n$ the product of sine and cosine has average 0, so the limit is $${a * c}$`, t`$f_n^2$: $${a * a} + \frac{${b * b}}{2}$. The norm of $f_n - f$ stays: $${b * b}\int_0^1\sin^2 = ${fr(red(b * b, 2))}$`]); }],
    [1800, 130, (r) => { const p = int(r, 2, 6), strong = r() < 0.4, e = (a) => a[0] * p - a[1], good = (a) => (strong ? e(a) < 0 : e(a) <= 0), a = r() < 0.4 ? [1, p] : red(int(r, 1, 6), int(r, 2, 9)), b = red(int(r, 1, 6), int(r, 2, 9)), k = int(r, 2, 9), c = int(r, 1, 9), lim = (x) => (e(x) < 0 ? 'the norm tends to 0' : e(x) > 0 ? 'the norms are not bounded' : strong ? 'the norm is always 1' : 'the norm is always 1, and the integrals over fixed intervals tend to 0'), bump = (x) => (x[1] === 1 ? co(x[0]) === '' ? 'n' : `n^${x[0]}` : `n^{${fr(x)}}`); if (b[0] / b[1] === a[0] / a[1]) return null; const pool = [[t`$${bump(a)} \cdot 1_{(0, 1/n)}$`, good(a), lim(a)], [t`$${bump(b)} \cdot 1_{(1/n, 2/n)}$`, good(b), lim(b)], [t`$\sin ${co(k)}\pi nx$`, !strong, strong ? 'the norm does not tend to 0' : 'the average over a period is 0'], [t`$${c} + \cos 2\pi nx$`, false, t`the weak limit is $${c}$`], [t`$x^{${k}n}$`, true, 'the norm tends to 0'], (() => { const h = r() < 0.6 ? 2 * c : k; return [t`$${h}\sin^2(\pi nx) - ${c}$`, !strong && h === 2 * c, t`the average is $${fr(red(h - 2 * c, 2))}$${strong && h === 2 * c ? ', but the norm does not tend to 0' : ''}`]; })(), [t`$\frac{${c}}{\sqrt n}\cos ${k}n^2x$`, true, t`its size is at most $\frac{${c}}{\sqrt n}$`]]; return letters(r, t`Which sequences converge to 0 ${strong ? 'in the norm of' : 'weakly in'} $L^${p}(0, 1)$?`, blend(r, pool), strong ? 'For convergence in the norm the integrals of the powers must tend to 0.' : 'Weak convergence to 0: bounded norms, and integrals over each fixed interval that tend to 0.', { head: 'Sequence' }); }],
  ] },
  { id: 'weak-convergence-proofs', name: 'Prove weak limits', lesson: '20.7', rungs: proofs([1750, 150], [1950, 160], osc, diag) },
  { id: 'coefficients-and-energy', name: 'Coefficients, energy and smoothness', lesson: '20.8', rungs: [
    [1350, 110, (r) => { const A = nz(r, -9, 9), q = int(r, 2, 9), N = int(r, 0, 3), geo = r() < 0.5; if (geo) { const s = (A * A * (q * q + 1)) / (q * q - 1), e = (2 * A * A) / (q ** (2 * N) * (q * q - 1)); return nums(t`Let $f \in L^2(0, 1)$ have the coefficients $c_k = ${A === 1 ? '' : `${A} \\cdot `}${q}^{-|k|}$, $k \in \mathbb Z$. Find $\int_0^1|f|^2$, and $\int_0^1|f - s_${N}|^2$ with $s_${N}(x) = \sum_{|k| \le ${N}}c_ke^{2\pi ikx}$, to 4 decimal places.`, [['Energy', s, D4], ['Error', e, D4]], [t`By Parseval $\int|f|^2 = \sum|c_k|^2 = ${A * A}\left(1 + 2\sum_{k \ge 1}${q * q}^{-k}\right)$`, t`$\sum_{k \ge 1}${q * q}^{-k} = \frac{1}{${q * q - 1}}$, so the energy is $${fr(red(A * A * (q * q + 1), q * q - 1))}$`, t`The error keeps the terms with $|k| > ${N}$: $2 \cdot ${A * A} \cdot \frac{${q * q}^{-${N}}}{${q * q - 1}}$`.replace(t`\frac{${q * q}^{-0}}`, t`\frac{1}`)]); }
      const [b, c, d] = range(3, () => nz(r, -9, 9)), [k, l] = [int(r, 1, 4), int(r, 5, 9)], M = int(r, k, l - 1); return nums(t`Let $f(x) = ${A}${pm(b, `\\cos ${2 * k}\\pi x`)}${pm(c, `\\sin ${2 * k}\\pi x`)}${pm(d, `\\cos ${2 * l}\\pi x`)}$. Find $\int_0^1f^2$, and $\int_0^1|f - s_${M}|^2$ with the part $s_${M}$ of the Fourier series with $|k| \le ${M}$.`, [['Energy', A * A + (b * b + c * c + d * d) / 2], ['Error', (d * d) / 2]], [t`Constants and waves are orthogonal. $\cos^2$ and $\sin^2$ have average $\frac12$`, t`$${A * A} + \frac{${b * b} + ${c * c} + ${d * d}}{2}$`, t`$s_${M}$ contains the waves with frequency up to $${M}$. Only the one with frequency $${l}$ is missing: $\frac{${d * d}}{2}$`]); }],
    [1600, 130, (r) => { const rows = [], seen = new Set(); let g = 0; while (rows.length < 4 && g++ < 60) { const ty = int(r, 0, 4), a = red(int(r, 1, 24), int(r, 2, 6)), k = int(r, 2, 9), nm = a[1] === 1 ? `${a[0]}` : fr(a), m = pick(r, [0, 2]); let row;
        if (ty === 0) row = [t`$|k|^{-${nm}}$, from $L^2$`, 2 * a[0] > a[1], t`$\sum|k|^{-${fr(red(2 * a[0], a[1]))}}$ is ${2 * a[0] > a[1] ? 'finite' : 'infinite'}`]; else if (ty <= 2) row = [t`$|k|^{-${nm}}$, from ${m ? 'a function in $C^2$' : 'a continuous function'}`, a[0] > (m + 1) * a[1], a[0] > (m + 1) * a[1] ? t`$\sum ${m ? 'k^2' : ''}|k|^{-${nm}}$ is finite, so the series ${m ? 'can be differentiated twice' : 'converges uniformly'}` : t`$\sum ${m ? 'k^2' : ''}|k|^{-${nm}}$ is infinite, and with positive terms ${m ? "$f''$" : 'the function'} is unbounded near 0`]; else if (ty === 3) row = [t`$\frac{1}{\sqrt{|k|}\,(\ln|k|)^{${nm}}}$ for $|k| \ge 2$, from $L^2$`, 2 * a[0] > a[1], t`$\sum\frac{1}{k(\ln k)^{${fr(red(2 * a[0], a[1]))}}}$ is ${2 * a[0] > a[1] ? 'finite' : 'infinite'}`]; else row = r() < 0.5 ? [t`$${k}^{-|k|}$, from a function in $C^{${k + 3}}$`, true, 'times any power of $k$ the sum is still finite'] : [t`$\frac{(-1)^k}{${k}}$, from an integrable function`, false, 'coefficients of integrable functions tend to 0']; if (seen.has(row[0]) || [...seen].filter((x) => x.slice(-12) === row[0].slice(-12)).length > 1) continue; seen.add(row[0]); rows.push(row); }
      return rows.length < 4 ? null : letters(r, 'Numbers $c_k$ are given for $k \\ne 0$, and $c_0 = 0$. Which of them are the Fourier coefficients of a function of the given kind?', rows, t`$L^2$ needs $\sum|c_k|^2 < \infty$ and nothing more.`, { head: 'Coefficients, and the kind' }); }],
  ] },
  { id: 'fourier-series-l2-proofs', name: 'Prove Riesz-Fischer and uniqueness', lesson: '20.8', rungs: proofs([1700, 150], [1900, 160], rf, l1uni) },
  { id: 'transform-rules', name: 'Fourier transforms by rules', lesson: '20.9', rungs: [
    [1400, 110, (r) => { const a = int(r, 1, 6), b = a + int(r, 1, 6), c = nz(r, -9, 9), d = nz(r, -9, 9), w = pick(r, [3, 5, 7, 8, 9, 10, 12]), k = int(r, 1, w), x = k / w, f = (c * Math.sin(2 * Math.PI * a * x) + d * Math.sin(2 * Math.PI * b * x)) / (Math.PI * x); return nums(t`Let $f = ${c}$ on $[-${a}, ${a}]$ plus $${d}$ on $[-${b}, ${b}]$, 0 elsewhere, and $\hat f(\xi) = \int f(x)e^{-2\pi ix\xi}dx$. Find $\hat f(0)$ and $\hat f(${frac(k, w)})$, to 3 decimal places.`, [[t`$\hat f(0)$`, 2 * a * c + 2 * b * d], [t`$\hat f(${frac(k, w)})$`, f, D3]], [t`$\hat f(0) = \int f = ${c} \cdot ${2 * a}${pm(d)} \cdot ${2 * b}$`, t`The transform of $1_{[-a, a]}$ is $\int_{-a}^a\cos(2\pi x\xi)\,dx = \frac{\sin 2\pi a\xi}{\pi\xi}$`, t`Add the two, with factors $${c}$ and $${d}$: $${f.toFixed(4)}$`]); }],
    [1600, 120, (r) => { const A = nz(r, -9, 9), a = int(r, 1, 16), b = int(r, -9, 9), c = nz(r, -9, 9), s = nz(r, -6, 6), v = (Math.abs(A) / Math.sqrt(a)) * Math.exp((-Math.PI * s * s) / (16 * a)); if (v < 0.01) return null; const xi = red(4 * c + s, 4); return nums(t`Let $f(x) = ${cof(A)}e^{-${a === 1 ? '' : a}\pi ${b ? `(x${pm(-b)})` : 'x'}^2}e^{${co(2 * c)}\pi ix}$, and $\hat f(\xi) = \int f(x)e^{-2\pi ix\xi}dx$. At which $\xi$ is $|\hat f|$ largest? How large is it there, and at $\xi = ${fr(xi)}$? To 3 decimal places.`, [['Place', c], ['Largest', Math.abs(A) / Math.sqrt(a), D3], ['Other value', v, D3]], [t`$e^{-${a === 1 ? '' : a}\pi x^2}$ has the transform ${a === 1 ? t`$e^{-\pi\xi^2}$` : t`$\frac{1}{\sqrt{${a}}}e^{-\pi\xi^2/${a}}$`}`, t`${b ? t`The shift by $${b}$ only turns the values, by a factor of size 1. ` : ''}The factor $e^{${co(2 * c)}\pi ix}$ moves the transform by $${c}$`, t`So $|\hat f(\xi)| = \frac{${Math.abs(A)}}{\sqrt{${a}}}e^{-\pi(\xi${pm(-c)})^2/${a}}$, and at $${fr(xi)}$ the square is $${fr(red(s * s, 16))}$`]); }],
    [1700, 120, (r) => { const a = int(r, 1, 9), b = int(r, 1, 9), c = int(r, 2, 9), k = int(r, 1, 9), pool = [[t`$${co(k)}1_{[-${a}, ${b}]}$`, false, 'it has jumps'], [t`$e^{-${co(a)}|x|}$`, true, t`its transform falls like $\frac{1}{\xi^2}$`], [t`$e^{-${co(b)}x}$ for $x > 0$, 0 for $x < 0$`, false, 'it jumps at 0'], [t`$e^{-${co(c)}x^2}$`, true, 'its transform is a Gaussian too'], [t`$\max(0, ${a} - |x|)$`, true, t`its transform is $\left(\frac{\sin ${co(a)}\pi\xi}{\pi\xi}\right)^2$`], [t`$x$ for $|x| < ${b}$, 0 elsewhere`, false, t`it jumps at $\pm ${b}$`], [t`$${c * c} - x^2$ for $|x| < ${c}$, 0 elsewhere`, true, 'it is continuous with corners, so its transform falls like $\\frac{1}{\\xi^2}$'], [t`$|x|$ for $|x| < ${c}$, 0 elsewhere`, false, t`it jumps at $\pm ${c}$`], [t`$\frac{${k}}{${a * a} + x^2}$`, true, t`its transform is a multiple of $e^{-${co(2 * a)}\pi|\xi|}$`]]; return letters(r, t`Which functions have an integrable Fourier transform?`, blend(r, pool), t`If the transform is integrable, then $f(x) = \int\hat f(\xi)e^{2\pi ix\xi}d\xi$ is continuous. So a function with a jump is out.`, { head: 'Function' }); }],
  ] },
  { id: 'transform-proofs', name: 'Prove rules for the Fourier transform', lesson: '20.9', rungs: proofs([1600, 140], [1800, 150], rl, dhat, gauss) },
  { id: 'integrals-by-plancherel', name: 'Integrals by Plancherel’s theorem', lesson: '20.10', rungs: [
    [1550, 100, (r) => { const a = int(r, 1, 20), b = int(r, 1, 20), A = int(r, 1, 9); return num(t`Find $k$ with $\int_{-\infty}^\infty\frac{${co(A)}\sin(${co(a)}x)\sin(${co(b)}x)}{x^2}\,dx = k\pi$.`, A * Math.min(a, b), [t`$\frac{\sin(ax)}{x}$ is, up to scaling, the transform of an interval of length $2a$`, t`By Plancherel the integral of the product is $\pi$ times half the length that $[-${a}, ${a}]$ and $[-${b}, ${b}]$ have in common`, t`That is $\pi\min(${a}, ${b})$${A > 1 ? t`, times $${A}$` : ''}`]); }],
    [1700, 120, (r) => { const a = int(r, 1, 9), b = int(r, 1, 9), A = int(r, 1, 12); return ratio(t`$\int_{-\infty}^\infty\frac{${A}}{(x^2 + ${a * a})(x^2 + ${b * b})}\,dx = k\pi$. Find $k$. The transform of $\frac{1}{x^2 + a^2}$ is $\frac\pi ae^{-2\pi a|\xi|}$.`, A, a * b * (a + b), [t`By Plancherel the integral is $${co(A)}\int${a === 1 ? t`\pi ` : t`\frac{\pi}{${a}}`}e^{-${co(2 * a)}\pi|\xi|} \cdot ${b === 1 ? t`\pi ` : t`\frac{\pi}{${b}}`}e^{-${co(2 * b)}\pi|\xi|}d\xi$`, t`$\int e^{-2\pi s|\xi|}d\xi = \frac{1}{\pi s}$ with $s = ${a} + ${b}$`, t`Together $\frac{${A}\pi}{${a} \cdot ${b} \cdot ${a + b}}$`]); }],
    [1850, 140, (r) => { const b = int(r, 1, 12), a = b + int(r, 0, 12), A = int(r, 1, 9); return ratio(t`$\int_{-\infty}^\infty\frac{${co(A)}\sin^2(${co(a)}x)\sin^2(${co(b)}x)}{x^4}\,dx = k\pi$. Find $k$. The transform of $\frac{\sin^2ax}{x^2}$ is $\pi\max(0, a - \pi|\xi|)$.`, A * b * b * (3 * a - b), 3, [t`By Plancherel the integral is $${co(A)}\int\pi^2(${a} - \pi|\xi|)(${b} - \pi|\xi|)\,d\xi$ over $\pi|\xi| < ${b}$`, t`With $u = \pi|\xi|$ this is $${A === 1 ? '' : `${A} \\cdot `}2\pi\int_0${up(b)}(${a} - u)(${b} - u)\,du$`, t`$\int_0^b(a - u)(b - u)\,du = \frac{ab^2}{2} - \frac{b^3}{6}$. So $k = ${fr(red(A * b * b * (3 * a - b), 3))}$`]); }],
  ] },
  { id: 'inversion-plancherel-proofs', name: 'Prove inversion and Plancherel', lesson: '20.10', rungs: proofs([1800, 160], [2000, 170], invert, planch, extend) },
  { id: 'poisson-and-uncertainty', name: 'Poisson sums and uncertainty', lesson: '20.11', rungs: [
    [1650, 120, (r) => { const b = int(r, 1, 9), a = int(r, 1, 45), L = red(a, b); if (L[1] === 1 && L[0] > 12) return null; const A = int(r, 1, 9), l = L[0] / L[1]; let S = [1, 1]; for (let n = 1; n < l; n++) S = red(S[0] * L[0] + 2 * S[1] * (L[0] - n * L[1]), S[1] * L[0]); const v = red(A * S[0] * L[1], S[1] * L[0]); return ratio(t`Find $${co(A)}\sum_{n \in \mathbb Z}\left(\frac{\sin(\pi n \cdot ${fr(L)})}{\pi n \cdot ${fr(L)}}\right)^2$, where the term with $n = 0$ is 1. Use $f(x) = \max(0, 1 - \frac{|x|}{L})$ with $\hat f(\xi) = L\left(\frac{\sin\pi L\xi}{\pi L\xi}\right)^2$.`, ...v, [t`Poisson summation with $L = ${fr(L)}$: $\sum_n\hat f(n) = \sum_nf(n)$, so the sum is $\frac1L\sum_nf(n)$`, t`$\sum_nf(n) = 1${l > 1 ? ` + 2\\sum_{1 \\le n < ${fr(L)}}\\left(1 - \\frac nL\\right)` : ''} = ${fr(S)}$`, t`Divide by $${fr(L)}$${A > 1 ? t` and multiply by $${A}$` : ''}: $${fr(v)}$`]); }],
    [1750, 140, (r) => { const ty = int(r, 0, 3), a = int(r, 1, 9), S = [[t`e^{-${co(a)}|x|}`, 1 / a, 1 / (2 * a ** 3), a], [t`\max(0, ${a} - |x|)`, (2 * a ** 3) / 3, a ** 5 / 15, 2 * a], [t`\max(0, ${a * a} - x^2)`, (16 * a ** 5) / 15, (16 * a ** 7) / 105, (8 * a ** 3) / 3], [t`xe^{-${co(a)}|x|}`, 1 / (2 * a ** 3), 3 / (2 * a ** 5), 1 / (2 * a)]][ty], c = int(r, 1, 30); const [f, E, V, D] = S, k = c * c; return nums(t`Let $f(x) = ${c === 1 || ty === 0 || ty === 3 ? cof(c) : `${c} \\cdot `}${f}$. Find $V = \int x^2f(x)^2dx$ and $D = \int 4\pi^2\xi^2|\hat f(\xi)|^2d\xi$, and the quotient of $4VD$ and $\left(\int f^2\right)^2$, which must be at least 1. To 3 decimal places.`, [['$V$', V * k, D3], ['$D$', D * k, D3], ['Quotient', (4 * V * D) / (E * E), D3]], [t`By Plancherel $D = \int f'(x)^2dx$, because the transform of $f'$ is $2\pi i\xi\hat f(\xi)$`, t`$\int f^2 \approx ${(E * k).toFixed(4)}$, $V \approx ${(V * k).toFixed(4)}$, $D \approx ${(D * k).toFixed(4)}$`, t`The quotient is $${((4 * V * D) / (E * E)).toFixed(4)}$. Only Gaussians reach 1`]); }],
  ] },
  { id: 'poisson-uncertainty-proofs', name: 'Prove Poisson summation and uncertainty', lesson: '20.11', rungs: proofs([1850, 160], [2050, 170], poisson, uncert) },
  { id: 'lp-spaces-hard', name: 'Hard questions on Lp', lesson: '20.12', rungs: [
    [1900, 130, (r) => { if (r() < 0.5) { const n = int(r, 1, 6), b = int(r, 1, 9), a = int(r, 1, 30), s = red(a, b), p = red(n * b, a), k = int(r, 1, 4); if (p[0] < p[1]) return null; return nums(t`On $\mathbb R${n > 1 ? up(n) : ''}$ let $f(x) = |x|^{-${fr(s)}}\left(1 + |\ln|x||\right)^{-${co(k)}t}$. For large $t$ this function is in $L^p$ for exactly one $p$. Find this $p$, and the number $t_0$ such that this is so exactly for $t > t_0$, to 3 decimal places.`, [['$p$', p[0] / p[1], D3], ['$t_0$', p[1] / p[0] / k, D3]], [t`Near 0 a finite integral needs $${fr(s)}\,p \le ${n}$, far out it needs $${fr(s)}\,p \ge ${n}$. So $p = ${fr(p)}$`, t`For this $p$ the integral is, with $u = |\ln|x||$, a multiple of $\int_0^\infty(1 + u)^{-${co(k)}tp}du$`, t`It is finite exactly for $${co(k)}tp > 1$, so $t_0 = ${fr(red(p[1], p[0] * k))}$`]); }
      const a = int(r, 2, 9), b = int(r, 1, a - 1), c = int(r, 2, 9), d = int(r, 1, c - 1), s = red(b * c + d * a - a * c, a * c), A = int(r, 2, 9), B = int(r, 2, 9); if (s[0] <= 0) return null; return nums(t`Let $\|f\|_p = ${A}$ with $p = ${fr(red(a, b))}$ and $\|g\|_q = ${B}$ with $q = ${fr(red(c, d))}$ on $\mathbb R$. By Young’s inequality $f * g$ lies in one space $L^r$. Find $r$, and the bound for its norm. To 3 decimal places.`, [['$r$', s[1] / s[0], D3], ['Bound', A * B]], [t`$1 + \frac1r = \frac1p + \frac1q = ${fr(red(b, a))} + ${fr(red(d, c))}$`, t`$\frac1r = ${fr(s)}$, so $r = ${fr([s[1], s[0]])}$`, t`$\|f * g\|_r \le ${A} \cdot ${B}$`]); }],
    [2000, 140, (r) => { if (r() < 0.5) { const a = int(r, 1, 30), b = int(r, 1, 8), x = a / b, A = int(r, 1, 9), v = (A * ((Math.PI * x) / Math.tanh(Math.PI * x) - 1)) / (2 * x * x); if (a % b === 0 && b > 1) return null; return num(t`Find $\sum_{n = 1}^\infty\frac{${A}}{n^2 + ${b === 1 ? a * a : fr(red(a * a, b * b))}}$, to 4 decimal places. The transform of $e^{-2\pi a|x|}$ is $\frac{a}{\pi(a^2 + \xi^2)}$.`, v, [t`Poisson with $a = ${fr(red(a, b))}$: $\frac a\pi\sum_{n \in \mathbb Z}\frac{1}{n^2 + a^2} = \sum_{n \in \mathbb Z}e^{-2\pi a|n|} = \frac{1 + e^{-2\pi a}}{1 - e^{-2\pi a}}$`, t`So $1 \cdot \frac{1}{a^2} + 2\sum_{n \ge 1}\frac{1}{n^2 + a^2} = \frac{\pi}{a} \cdot \frac{1 + e^{-2\pi a}}{1 - e^{-2\pi a}}$`, t`Solve for the sum${A > 1 ? t` and multiply by $${A}$` : ''}: $${v.toFixed(5)}$`], { near: D4 }); }
      const c = int(r, 2, 200), A = int(r, 1, 9), pos = r() < 0.5, T = Math.sqrt(c) * (1 + 2 * Math.exp(-Math.PI * c)), v = A * (pos ? (T - 1) / 2 : T); return num(t`Find $${co(A)}\sum_{${pos ? 'n \\ge 1' : 'n \\in \\mathbb Z'}}e^{-\pi n^2/${c}}$, to 4 decimal places.`, v, [t`Poisson summation: $\sum_{n \in \mathbb Z}e^{-\pi n^2/${c}} = \sqrt{${c}}\sum_{n \in \mathbb Z}e^{-${c}\pi n^2}$`, t`On the right the terms fall at once: $1 + 2e^{-${c}\pi} + \cdots \approx ${(T / Math.sqrt(c)).toFixed(6)}$`, t`This gives $${T.toFixed(5)}$${pos ? '. Take off the term with $n = 0$ and halve' : ''}${A > 1 ? t`, times $${A}$` : ''}`], { near: D4 }); }],
    [1500, 150, (r) => { if (r() < 0.5) { const p = int(r, 2, 6), m = int(r, 2, 20), k = int(r, 1, m - 1); if (k * p >= m) return null; const s = k / m, F = (1 - s) ** -p * (1 / (1 - s * p) + 1 / (p - 1)), f = 1 / (1 - s * p); return nums(t`Let $f(x) = x^{-${fr(red(k, m))}}$ on $(0, 1)$, 0 for $x \ge 1$, and $F(x) = \frac1x\int_0^xf$. Find the quotient of $\int_0^\infty F^${p}$ and $\int_0^\infty f^${p}$, and the best constant in Hardy’s inequality for this quotient, to 3 decimal places.`, [['Quotient', F / f, D3], ['Best constant', (p / (p - 1)) ** p, D3]], [t`$F(x) = \frac{x^{-s}}{1 - s}$ for $x < 1$ and $\frac{1}{(1 - s)x}$ for $x > 1$, with $s = ${fr(red(k, m))}$`, t`$\int f^${p} = \frac{1}{1 - ${p === 1 ? '' : p}s}$ and $\int F^${p} = (1 - s)^{-${p}}\left(\frac{1}{1 - ${p}s} + ${fr([1, p - 1])}\right)$`, t`The best constant is $\left(\frac{${p}}{${p - 1}}\right)^${p}$. The quotient comes close to it as $s \to \frac{1}{${p}}$`]); }
      const n = 3, K = range(n, () => range(n, () => int(r, 0, 9))), A = Math.max(...K.map((x) => x.reduce((s, y) => s + y, 0))), B = Math.max(...range(n, (j) => K.reduce((s, x) => s + x[j], 0))); if (A === B) return null; return num(t`A matrix has the rows ${K.map((x) => `$(${x.join(', ')})$`).join(', ')}. Which bound does Schur’s test give for its norm as a map of $\mathbb R^3$ with the usual length? To 3 decimal places.`, Math.sqrt(A * B), [t`Largest row sum: $${A}$. Largest column sum: $${B}$`, t`Schur’s test is the case of counting measure: $\|Kx\| \le \sqrt{${A} \cdot ${B}}\,\|x\|$`, t`$\sqrt{${A * B}} \approx ${Math.sqrt(A * B).toFixed(4)}$`], { near: D3 }); }],
  ].sort((x, y) => x[0] - y[0]) },
  { id: 'lp-hard-proofs', name: 'Hard proofs about Lp spaces', lesson: '20.12', rungs: proofs([1950, 170], [2150, 180], schur, hardy, youngc, theta, prodlim) },
  ...more20,
]);
