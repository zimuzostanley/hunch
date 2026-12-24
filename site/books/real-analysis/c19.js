// Chapter 19: differentiation and integration together. Covering, maximal function, Lebesgue's theorem, monotone functions, absolute continuity, signed measures.
import { P, add2, blend, chapter, co, cof, div2, fr, frac, int, letters, mul2, nums, pick, pm, proofs, range, ratio, red, round, sample, single, sub2, t, up } from './libb.js';
import { more19 } from './moreb.js';

const F1 = ['F', 'G', 'H', 'u', 'v'], f1 = ['f', 'g', 'h', 'u', 'w'], K1 = 'nkjm';
// ---------- Proofs: covering and the maximal function
const cover = P({ N: (r) => int(r, 5, 90), d: (r) => int(r, 2, 6), q: (r, v) => 3 ** v.d, B: 'BDUVW' }, t`
C Among $@N$ balls in $\mathbb R^@d$ there are disjoint ones $@B_1, \dots, @B_k$ such that all $@N$ together cover a set of measure at most $@q\sum_i m(@B_i)$.
> Choose a largest ball as $@B_1$. Throw away all balls that meet it.
> Choose a largest of the rest as $@B_2$, throw away all that meet it, and go on until none is left.
> A ball thrown away in step $i$ meets $@B_i$ and is not larger. So it lies in the ball $3@B_i$ with the same centre and three times the radius.
> So all $@N$ balls lie in $\bigcup_i 3@B_i$, and $m(3@B_i) = @q\,m(@B_i)$.
> The chosen balls are disjoint, because each ball that meets an earlier choice was thrown away.
n - 1 2 3 2
x1 Choose any ball as $@B_1$, large or small. Throw away all balls that meet it. ;; A tiny ball can meet a huge one, and three times the tiny one does not cover the huge one ;; Take the largest ball first.
x3 A ball thrown away in step $i$ meets $@B_i$ and is not larger than $@B_i$. So it lies completely in the ball $2@B_i$ with the same centre and twice the radius. ;; Two balls of radius 1 that nearly touch reach out to distance 3 from the first centre ;; Three times the radius is needed.
x4 So all $@N$ balls lie in $\bigcup_i 3@B_i$, and $m(3@B_i) = 3\,m(@B_i)$, as the radius is three times as large. ;; In dimension $@d$ the volume grows with the power $@d$ of the radius ;; The factor is $3^@d = @q$.
u3 that the chosen ball is a largest one
u4 how volume changes when lengths are multiplied by 3
d there are only finitely many balls, and allow infinitely many ;; the balls with centre 0 and radii $1, 2, 3, \dots$ in $\mathbb R^@d$ ;; the balls with centre 0 and radii $1, \frac12, \frac13, \dots$ in $\mathbb R^@d$ // the balls of radius $2^{-k}$ round $4k$ times the first unit vector, $k = 1, 2, \dots$ //infinitely many copies of one ball in $\mathbb R^@d$ ;; Any two of them meet, so only one can be chosen, but together they fill the whole space.
T Greedy choice: the largest first. The price is a factor $3^n$.`);
const weak = P({ d: (r) => int(r, 2, 4), c: (r) => int(r, 1, 30), b: (r, v) => 3 ** v.d * v.c, h: (r, v) => 3 ** v.d, f: f1, s: 'ts', K: 'KQ' }, t`
C Let $\int_{\mathbb R^@d}|@f| = @c$, and let $M@f(x)$ be the supremum of the averages of $|@f|$ over balls with centre $x$. Then $m(\{M@f > @s\}) \le \frac{@b}{@s}$ for $@s > 0$.
> Each $x$ with $M@f(x) > @s$ is the centre of a ball $B_x$ with $\int_{B_x}|@f| > @s\,m(B_x)$.
> Let $@K \subset \{M@f > @s\}$ be compact. Finitely many of the balls $B_x$ cover $@K$.
> By the covering lemma there are disjoint ones among them, $B_1, \dots, B_k$, with $m(@K) \le @h\sum_i m(B_i)$.
> As they are disjoint, $\sum_i m(B_i) < \frac{1}{@s}\sum_i\int_{B_i}|@f| \le \frac{@c}{@s}$.
> So $m(@K) \le \frac{@b}{@s}$ for each compact $@K$. The set $\{M@f > @s\}$ is open, so its measure has the same bound.
n - 1 2 1,3 3,4
x2 The set $\{M@f > @s\}$ is covered by the balls $B_x$. So finitely many of them already cover it. ;; This set is open, and it need not be bounded. Only compact sets allow this step ;; Work with a compact part $@K$ first.
x3 By the covering lemma there are disjoint ones among them, $B_1, \dots, B_k$, that still cover $@K$. So $m(@K) \le \sum_i m(B_i)$. ;; Disjoint balls leave gaps. They cover only after they are made three times as large ;; The lemma gives the factor $@h$.
x4 $\sum_i m(B_i) < \frac{1}{@s}\sum_i\int_{B_i}|@f| \le \frac{@c}{@s}$, whether the balls overlap or not. ;; Where balls overlap, $|@f|$ would be counted several times ;; Disjoint balls count every point at most once.
u2 compactness
u3 the covering lemma
u5 that open sets are measured from inside by compact sets
T Averages above $t$ need mass. Disjoint balls cannot share it.`);
const notint = P({ d: (r) => int(r, 3, 9), e: (r, v) => v.d - 1, R: (r) => int(r, 1, 9), c: (r) => int(r, 1, 9), f: f1 }, t`
C Let $@f \in L^1(\mathbb R^@d)$ with $\int_{|y| < @R}|@f| = @c$. Then the maximal function $M@f$ is not integrable.
> For $|x| \ge @R$ the ball with centre $x$ and radius $2|x|$ contains the ball $|y| < @R$.
> So the average of $|@f|$ over it is at least $\frac{@c}{V(2|x|)^{@d}}$, where $V$ is the volume of the unit ball.
> So $M@f(x) \ge a|x|^{-@d}$ for $|x| \ge @R$, with a number $a > 0$.
> In spherical layers $\int_{|x| \ge @R}|x|^{-@d}dx = @dV\int_@R^\infty r^{@e}r^{-@d}\,dr = @dV\int_@R^\infty\frac{dr}{r}$.
> This is infinite, and so is $\int M@f$.
n - 1 2 2 3,4
x1 For $|x| \ge @R$ the ball with centre $x$ and radius $|x|$ contains the ball $|y| < @R$. ;; Points on the far side of 0 have a distance larger than $|x|$ from $x$ ;; Radius $2|x| \ge |x| + @R$ is enough.
x2 So the average of $|@f|$ over it is at least $@c$, because the ball contains the whole set $|y| < @R$, where the integral is $@c$. ;; An average is the integral divided by the volume, and the volume is large ;; Divide by $V(2|x|)^{@d}$.
x4 In spherical layers $\int_{|x| \ge @R}|x|^{-@d}dx = \int_@R^\infty r^{-@d}\,dr$, a number that depends on $@R$. ;; A layer at distance $r$ has a volume that grows like $r^{@e}$ ;; With this factor the integrand is $\frac1r$.
u2 the integral of $|@f|$ over the ball round 0
u4 the volume of thin spherical layers
T Far away $Mf$ falls only like $|x|^{-n}$, which is not enough in any dimension.`);
// ---------- Proofs: Lebesgue's theorem, density
const leb = P({ f: f1, d: (r) => int(r, 2, 9), A: ['A', 'S', 'T'], r: ['r', 's', '\\rho'], g: ['\\phi', '\\psi'], t: ['t', '\\tau'], h: (r, v) => 3 ** v.d }, t`
C Let $@f \in L^1(\mathbb R^@d)$, and let $@A_@r(x)$ be the average of $@f$ over the ball with centre $x$ and radius $@r$. Then $@A_@r(x) \to @f(x)$ as $@r \to 0$, for almost every $x$.
> Let $\varepsilon > 0$. Choose a continuous $@g$ with compact support and $\int|@f - @g| < \varepsilon$.
> For $@g$ the averages tend to $@g(x)$ at every $x$, because $@g$ is continuous.
> So $\limsup_{@r \to 0}|@A_@r(x) - @f(x)| \le M(@f - @g)(x) + |@f(x) - @g(x)|$.
> By the bound for $M$ and by Chebyshev, the right side is above $2@t$ only on a set of measure at most $\frac{@h\varepsilon}{@t} + \frac{\varepsilon}{@t}$.
> $\varepsilon$ is arbitrary, so the left side is above $2@t$ only on a set of measure 0. Take the union over $@t = 1, \frac12, \frac13, \dots$
n - 1 1,2 1,3 4
x2 For $@g$ the averages tend to $@g(x)$ at every $x$, because $@g$ is integrable. ;; An integrable function can jump, and at a jump the averages miss the value ;; It is continuity that helps at every point.
x4 As $M$ keeps functions in $L^1$, Chebyshev shows: the right side is above $2@t$ only on a set of measure at most $\frac{@h\varepsilon}{@t}$. ;; $Mh$ is not integrable unless $h = 0$ almost everywhere ;; There is only the bound for $m(\{Mh > @t\})$, and this is enough.
x5 $\varepsilon$ is arbitrary, so the left side is above $2@t$ only on a set of measure 0. Take the union over all real numbers $@t > 0$. ;; A union of uncountably many sets of measure 0 can be large ;; The countably many values $\frac1k$ are enough.
u4 the bound for the maximal function
u1 that continuous functions come close to integrable ones in $L^1$
T Easy for a dense class, and a maximal bound for the error: a method used again and again.`);
const dens = P({ E: 'EAD', d: (r) => int(r, 2, 9), r: ['r', 's', '\\rho'], N: 'NKR', c: (r) => int(r, 2, 40) }, t`
C Let $@E \subset \mathbb R^@d$ be measurable, $B_@r(x)$ the ball with centre $x$ and radius $@r$. For almost every $x \in @E$ we have $\frac{m(@E \cap B_@r(x))}{m(B_@r(x))} \to 1$ as $@r \to 0$.
> Let $@N$ be a whole number and $f = 1$ on $@E \cap B_@N(0)$, 0 elsewhere. Then $f$ is integrable.
> The average of $f$ over $B_@r(x)$ is the share of $@E \cap B_@N(0)$ in this ball.
> By Lebesgue's theorem these averages tend to $f(x)$ for almost every $x$.
> If $|x| < @N$, small balls round $x$ lie in $B_@N(0)$. So for almost every such $x \in @E$ the share of $@E$ itself tends to 1.
> Take $@N = 1, 2, 3, \dots$ The exceptional sets together have measure 0.
n - 1 1 2,3 4
x1 Let $@N$ be a whole number and $f = 1$ on $@E$, 0 elsewhere. Then $f$ is integrable, because $@E$ is measurable. ;; $@E$ may have infinite measure ;; Cut with a ball first.
x3 By Lebesgue's theorem these averages tend to $f(x)$ for every $x$. ;; At the end point of an interval they tend to $\frac12$ ;; The theorem allows exceptions of measure 0.
x4 If $|x| < @N$, every ball round $x$ lies in $B_@N(0)$. So for almost every such $x \in @E$ the share of $@E$ itself is 1. ;; Large balls stick out, and for a fixed radius the share can be anything ;; Only the limit for small radii is 1.
u3 Lebesgue's differentiation theorem
u5 that countable unions of sets of measure 0 have measure 0
d ?Which set $@E \subset \mathbb R$ and point $x \in @E$ show that single points can be exceptions? ;; $@E = [0, @c]$ and $x = @c$ ;; $@E = [0, @c]$ and $x = \frac{@c}{2}$ // $@E = \mathbb R \setminus \mathbb Q$ and $x = \sqrt{@c^2 + 1}$ // $@E = [0, @c] \cup [@c, \infty)$ and $x = @c$ ;; Around the end point half of every small interval lies outside.
T Almost every point of a set is deep inside it, if one looks closely enough.`);
const full = P({ E: 'ED', A: 'AB', L: (r) => int(r, 1, 20), q: (r) => int(r, 3, 30), p: (r, v) => int(r, 1, v.q - 1), k: (r, v) => v.q - v.p, I: 'IJ' }, t`
C Let $@E \subset [0, @L]$ be measurable with $m(@E \cap @I) \ge \frac{@p}{@q}\,m(@I)$ for every interval $@I \subset [0, @L]$. Then $m(@E) = @L$.
> Suppose that $@A = [0, @L] \setminus @E$ has positive measure.
> By the density theorem there is an $x \in @A$ inside $(0, @L)$ such that the share of $@A$ in $(x - r, x + r)$ tends to 1 as $r \to 0$.
> So there is an interval $@I$ round $x$ with $m(@A \cap @I) > \frac{@k}{@q}\,m(@I)$.
> Then $m(@E \cap @I) = m(@I) - m(@A \cap @I) < \frac{@p}{@q}\,m(@I)$.
> This contradicts the assumption for $@I$. So $m(@A) = 0$.
n - 1 2 3 4
x2 A set of positive measure contains an interval. So there is an $x \in @A$ such that $(x - r, x + r) \subset @A$ for small $r$. ;; A closed set of positive measure can have no interval in it, like a fat Cantor set ;; The density theorem gives a share close to 1, not all.
x3 So there is an interval $@I$ round $x$ with $m(@A \cap @I) = m(@I)$, as the limit of the shares is 1. ;; A limit need not be reached ;; It is enough that the share comes above $\frac{@k}{@q}$.
x4 Then $m(@E \cap @I) = m(@E) - m(@A \cap @I) < \frac{@p}{@q}\,m(@I)$. ;; The part of $@E$ in $@I$ is what $@A$ leaves of $@I$, not of $@E$ ;; Subtract from $m(@I)$.
u2 the density theorem
u5 the assumption about all intervals
d one fraction serves all intervals, and keep only $m(@E \cap @I) > 0$ ;; $[0, @L]$ without a closed set of positive measure that contains no interval ;; $[0, @L]$ without all fractions with denominator $@q$ // $[0, @L]$ without $@L$ times the Cantor set // $[0, @L]$ without a countable set that has points in every interval ;; Each interval contains a gap of the closed set, but $@E$ does not have full measure.
T To show that a set has full measure, look at a density point of what is missing.`);
// ---------- Proofs: monotone functions, stage 1
const rise = P({ G: ['G', 'g', 'f'], b: (r) => int(r, 2, 60), S: 'SE', u: 'up', v: 'vq', z: 'zw' }, t`
C Let $@G$ be continuous on $[0, @b]$, and let $@S$ be the set of all $x \in (0, @b)$ with $@G(y) > @G(x)$ for some $y > x$. Then $@S$ is open, and $@G(@u) \le @G(@v)$ for each of its intervals $(@u, @v)$.
> For a fixed $y$ the set of all $x < y$ with $@G(x) < @G(y)$ is open. $@S$ is the union of these sets inside $(0, @b)$, so it is open.
> Let $(@u, @v)$ be one of its intervals, so $@v \notin @S$. Suppose $@G(x) > @G(@v)$ for some $x$ with $@u < x < @v$.
> Let $@z$ be the last point in $[x, @v]$ with $@G(@z) \ge @G(x)$. Then $@z < @v$, so $@z \in @S$: there is a $y > @z$ with $@G(y) > @G(@z)$.
> By the choice of $@z$ this $y$ is beyond $@v$, and $@G(y) > @G(@v)$. If $@v = @b$, there is no such $y$. If $@v < @b$, it puts $@v$ into $@S$. Both are impossible.
> So $@G(x) \le @G(@v)$ for $@u < x < @v$. Let $x$ tend to $@u$.
n - 1 2 3 4
x1 For a fixed $y$ the set of all $x < y$ with $@G(x) < @G(y)$ is open. $@S$ is the intersection of these sets, so it is open. ;; One such $y$ is enough for $x$ to be in $@S$, and infinite intersections of open sets need not be open ;; Some $y$ means a union.
x3 Let $@z$ be the first point in $[x, @v]$ with $@G(@z) \ge @G(x)$. Then $@z < @v$, so $@z \in @S$: there is a $y > @z$ with $@G(y) > @G(@z)$. ;; The first such point is $x$ itself, and then $y$ may still lie before $@v$ ;; After the last such point nothing up to $@v$ is as high.
x5 So $@G(x) < @G(@v)$ for $@u < x < @v$. Let $x$ tend to $@u$: $@G(@u) < @G(@v)$. ;; In a limit $<$ becomes $\le$, and both ends are usually at the same height ;; Only $\le$ is true.
u1 that $@G$ is continuous
u4 that $@v$ is not in $@S$
d $@G$ is continuous ;; $@G = @b$ for $x < 1$, $@G(1) = 0$, and $@G = 1$ for $x > 1$ ;; $@G = 1 - x$ for $x < 1$, $@G(1) = 0$, and $@G = 0$ for $x > 1$ // $@G(x) = @b - x$ on $[0, @b]$ // $@G(x) = \sin @bx$ on $[0, @b]$ ;; Then $@S = \{1\}$ is a single point, which is not open.
T The sun stands far to the right. The points in the shadow form open valleys.`);
const growth = P({ F: F1, b: (r) => int(r, 1, 20), c: (r) => int(r, 1, 30), q: (r) => int(r, 2, 30), u: 'up', v: 'vw' }, t`
C Let $@F$ be increasing and continuous on $[0, @b]$ with $@F(@b) - @F(0) = @c$. The points $x$ with $\limsup_{h \downarrow 0}\frac{@F(x + h) - @F(x)}{h} > @q$ lie in a set of measure at most $\frac{@c}{@q}$.
> Put $G(x) = @F(x) - @qx$. This function is continuous.
> At such a point $x$ there is a $y > x$ with $@F(y) - @F(x) > @q(y - x)$. So $G(y) > G(x)$.
> So these points lie in the shadow set of $G$: disjoint intervals $(@u_k, @v_k)$ with $G(@u_k) \le G(@v_k)$.
> In terms of $@F$ this says $@q(@v_k - @u_k) \le @F(@v_k) - @F(@u_k)$.
> Add up. As $@F$ is increasing and the intervals are disjoint, $@q\sum(@v_k - @u_k) \le \sum(@F(@v_k) - @F(@u_k)) \le @c$.
n - 1 1,2 3 4
x2 At such a point $x$ we have $@F(y) - @F(x) > @q(y - x)$ for all $y > x$. So $G(y) > G(x)$ for all these $y$. ;; The limsup only says that some points $y$ close to $x$ do this ;; One such $y$ is enough.
x4 In terms of $@F$ this says $@q(@v_k - @u_k) \ge @F(@v_k) - @F(@u_k)$. ;; From $@F(@u_k) - @q@u_k \le @F(@v_k) - @q@v_k$ it follows the other way ;; On these intervals $@F$ climbs with a mean slope of at least $@q$.
x5 Add up. As the intervals are disjoint, $@q\sum(@v_k - @u_k) \le \sum(@F(@v_k) - @F(@u_k)) \le @c$. This holds for any continuous $@F$. ;; If $@F$ falls between the intervals, the climbs can add up to more than $@c$ ;; Here $@F$ must be increasing.
u3 the rising sun lemma
u5 that $@F$ is increasing
T Steep places use up height, and only $F(b) - F(a)$ is there to be used. Functions with jumps come last: they are reduced to continuous ones.`);
// ---------- Stage 2
const agree = P({ F: F1, q: (r) => int(r, 3, 30), p: (r, v) => int(r, 1, v.q - 1), l: (r) => int(r, 1, 20), E: 'EZ', n: K1 }, t`
C Let $@F$ be continuous and increasing. In an interval of length $@l$ let $@E$ be the set of all $x$ with left quotients $\frac{@F(x) - @F(y)}{x - y} < @p$ for $y$ arbitrarily close to $x$, and right quotients $> @q$ in the same way. Then $m(@E) = 0$.
> By the rising sun lemma, read from the other side, $@E$ lies in disjoint intervals $(a_i, b_i)$ with $@F(b_i) - @F(a_i) \le @p(b_i - a_i)$.
> Inside $(a_i, b_i)$ the points of $@E$ lie in disjoint intervals of total length at most $\frac{1}{@q}(@F(b_i) - @F(a_i))$.
> So $@E$ lies in countably many disjoint open intervals of total length at most $\frac{@p}{@q} \cdot @l$.
> Do the same in each of these intervals. After $@n$ rounds the total length is at most $\left(\frac{@p}{@q}\right)^@n \cdot @l$.
> As $@p < @q$ this tends to 0. So $m(@E) = 0$.
n - 1 1,2 3 4
x1 By the rising sun lemma, read from the other side, $@E$ lies in disjoint intervals $(a_i, b_i)$ with $@F(b_i) - @F(a_i) \ge @p(b_i - a_i)$. ;; The left quotients are small, so $@F$ climbs little on these intervals ;; The sign is $\le$.
x2 Inside $(a_i, b_i)$ the points of $@E$ lie in disjoint intervals of total length at most $@q(@F(b_i) - @F(a_i))$. ;; A climb with slope $@q$ over a length $l$ uses the height $@ql$, so the length is the height divided by $@q$ ;; Divide by $@q$.
x4 Do the same in each of these intervals. After $@n$ rounds the total length is at most $\frac{@p}{@@n@q} \cdot @l$. ;; Every round multiplies the length by the same factor ;; The factors make a power.
x5 As $@p < @q$ this is 0 after enough rounds. So $m(@E) = 0$. ;; A power of a positive number is never 0 ;; It tends to 0, and this is enough for measure 0.
u1 the rising sun lemma
u5 that $@p < @q$
T Small slope on the left and large slope on the right cannot both happen on a set of positive measure.`.replace('@@n@q', '@n \\cdot @q'));
const four = P({ F: F1, b: (r) => int(r, 1, 20), c: (r) => int(r, 1, 30), q: 'qK' }, t`
C Let $@F$ be continuous and increasing on $[0, @b]$, $@F(@b) - @F(0) = @c$. Let $R^+, R_-$ be the upper and lower limit of the right quotients, $L^+, L_-$ of the left ones. If $R^+ \le L_-$ almost everywhere for every such function, then $@F'$ exists almost everywhere.
> For $@F$ itself: $R^+ \le L_-$ almost everywhere.
> The function $-@F(-x)$ is continuous and increasing as well. Used for it, the assumption says $L^+ \le R_-$ for $@F$, almost everywhere.
> At every point $L_- \le L^+$ and $R_- \le R^+$.
> So almost everywhere $R^+ \le L_- \le L^+ \le R_- \le R^+$, and all four numbers are equal.
> Their common value is finite almost everywhere: it is above $@q$ only on a set of measure at most $\frac{@c}{@q}$, for each $@q > 0$.
n - - - 1,2,3 4
x2 The function $-@F$ is increasing as well. Used for it, the assumption says $L^+ \le R_-$ for $@F$, almost everywhere. ;; $-@F$ falls where $@F$ climbs ;; Turn the graph by 180 degrees: $-@F(-x)$ is increasing.
x3 At every point $L_- \le R_-$ and $L^+ \le R^+$. ;; The left and the right side of a point have nothing to do with each other ;; Only the lower and upper limit on the same side can be compared.
x5 Their common value is finite at every point, because $@F$ is bounded by $@c$ in height. ;; Like $\sqrt[3]{x}$ at 0, a bounded increasing function can have a vertical tangent ;; Infinite slope is possible on a set of measure 0.
u2 the assumption for a second increasing function
u5 the measure bound for steep points
T Two inequalities close a circle, and all four numbers in the circle are equal.`);
const jumps = P({ F: F1, p: ['\\psi', 'g', '\\gamma'], P: ['\\Phi', 'S', 'T'], b: (r) => int(r, 1, 40), y: 'yt', N: 'NZ' }, t`
C Continuous increasing functions are differentiable almost everywhere. Then every increasing function $@F$ on $[0, @b]$ is differentiable almost everywhere, even if it has jumps.
> Let $@P(x) = x + @F(x)$ and $@p(@y) = \sup\{x : @P(x) \le @y\}$. Then $@p(@P(x)) = x$, and $@p$ is increasing. As $@P(x') - @P(x) \ge x' - x$ for $x < x'$, we have $|@p(@y) - @p(z)| \le |@y - z|$.
> So $@p$ is continuous, and $@p'$ exists outside a set $@N$ of measure 0. As $@p$ stretches no interval, $@p(@N)$ has measure 0.
> By the rising sun lemma the points with $@p' = 0$ lie, for each $q > 0$, in disjoint intervals on which $@p$ climbs at most $q$ times the length. So $@p$ maps them to a set of measure 0 as well.
> Let $x$ be outside these two images and no jump of $@F$. This leaves out a set of measure 0. At $@y = @P(x)$ then $@p'(@y)$ exists and is positive.
> For $x' \to x$ also $@P(x') \to @y$, so $\frac{x' - x}{@P(x') - @P(x)} \to @p'(@y)$. So $@P'(x) = \frac{1}{@p'(@y)}$ and $@F'(x) = \frac{1}{@p'(@y)} - 1$.
n - 1 2 2,3 1,4
x2 So $@p$ is continuous, and $@p'$ exists outside a set $@N$ of measure 0. As $@p$ is continuous, $@p(@N)$ has measure 0. ;; The Cantor function is continuous and maps a set of measure 0 onto $[0, 1]$ ;; What helps is $|@p(@y) - @p(z)| \le |@y - z|$.
x3 The points with $@p' = 0$ form a set of measure 0. So $@p$ maps them to a set of measure 0 as well. ;; At every jump of $@F$ the function $@p$ is constant on a whole interval ;; It is only the image of these points that has measure 0.
x4 Let $x$ be outside these two images. As $@F$ has only finitely many jumps, this leaves out a set of measure 0. At $@y = @P(x)$ then $@p'(@y)$ exists and is positive. ;; An increasing function can jump at every rational number ;; There are countably many jumps, and that is enough.
x5 For $x' \to x$ also $@P(x') \to @y$, so $\frac{x' - x}{@P(x') - @P(x)} \to @p'(@y)$. So $@P'(x) = @p'(@y)$ and $@F'(x) = @p'(@y) - 1$. ;; The quotient of $@P$ is turned upside down here ;; The slope of $@P$ is $\frac{1}{@p'(@y)}$.
u3 the rising sun lemma
u4 that an increasing function has only countably many jumps
u2 the theorem for continuous increasing functions
T Read the graph of $x + F(x)$ sideways: a jump becomes a flat piece, and the new function is continuous.`);
// ---------- Stage 3
const fatou = P({ F: F1, b: (r) => int(r, 2, 20), c: (r) => int(r, 1, 30), n: K1 }, t`
C Let $@F$ be increasing on $[0, @b]$ with $@F(@b) - @F(0) = @c$. Then $\int_0^{@b}@F' \le @c$.
> Put $@F(x) = @F(@b)$ for $x > @b$, and $D_@n(x) = @n\left(@F(x + \tfrac{1}{@n}) - @F(x)\right)$. These functions are nonnegative.
> $@F'$ exists almost everywhere, and $D_@n \to @F'$ at these points.
> By Fatou's lemma $\int_0^{@b}@F' \le \liminf_@n\int_0^{@b}D_@n$.
> By shifting, $\int_0^{@b}D_@n = @n\int_{@b}^{@b + 1/@n}@F - @n\int_0^{1/@n}@F$.
> The first term is $@F(@b)$, and the second is at least $@F(0)$. So $\int_0^{@b}D_@n \le @c$.
n - 1 1,2 1 3,4
x3 By dominated convergence $\int_0^{@b}@F' = \lim_@n\int_0^{@b}D_@n$. ;; Nobody has given an integrable bound, and at a jump the functions grow like $@n$ ;; Fatou's lemma needs no bound, but gives only $\le$.
x5 The first term is $@F(@b)$, and the second is $@F(0)$. So $\int_0^{@b}D_@n = @c$. ;; On $(0, \frac{1}{@n})$ the function may already have climbed ;; The mean value there is at least $@F(0)$.
x2 $@F'$ exists at every point, and $D_@n \to @F'$ everywhere. ;; At corners and jumps there is no derivative ;; It exists almost everywhere, which is enough for integrals.
u3 Fatou's lemma
u1 that $@F$ is increasing
u2 that increasing functions are differentiable almost everywhere
d ?Which function $@F$ shows that the claim need not be an equality? ;; $@F(x) = @cC(\frac{x}{@b})$ with the Cantor function $C$ ;; $@F(x) = \frac{@c}{@b}\min(2x, @b)$, constant from the middle on // $@F(x) = \frac{@cx^3}{@b^3}$ // $@F(x) = \frac{@c}{@b}x$ ;; Its derivative is 0 almost everywhere, but it climbs by $@c$.
T Jumps and Cantor parts climb without a derivative. So something may be missing.`.replaceAll('@b^3', '@{b}^3'));
const bvd = P({ F: F1, b: (r) => int(r, 2, 20), c: (r) => int(r, 1, 30), T: 'TVW' }, t`
C Let $@F$ have total variation $@c$ on $[0, @b]$. Then $@F'$ exists almost everywhere, and $\int_0^{@b}|@F'| \le @c$.
> Let $@T(x)$ be the variation of $@F$ on $[0, x]$. Then $@T$ is increasing, with $@T(@b) - @T(0) = @c$.
> For $x < y$ we have $|@F(y) - @F(x)| \le @T(y) - @T(x)$. So $@T - @F$ is increasing as well.
> So $@F = @T - (@T - @F)$ is a difference of two increasing functions, and $@F'$ exists almost everywhere.
> Dividing by $y - x$ gives $|@F'| \le @T'$ almost everywhere.
> So $\int_0^{@b}|@F'| \le \int_0^{@b}@T' \le @T(@b) - @T(0) = @c$.
n - 1 2 2,3 1,4
x1 Let $@T(x) = \int_0^x|@F'|$. Then $@T$ is increasing, with $@T(@b) - @T(0) = @c$. ;; It is not known yet that $@F'$ exists, and the integral can miss jumps ;; Use the variation itself.
x2 For $x < y$ we have $|@F(y) - @F(x)| \le @T(y) - @T(x)$. So $@F - @T$ is increasing as well. ;; $@F$ climbs at most as much as $@T$, so $@F - @T$ falls ;; It is $@T - @F$ that increases.
x5 So $\int_0^{@b}|@F'| \le \int_0^{@b}@T' = @T(@b) - @T(0) = @c$. ;; For increasing functions the integral of the derivative can be smaller than the climb ;; There is a $\le$ at both places.
u3 that increasing functions are differentiable almost everywhere
u5 the bound for the integral of $@T'$
T Whatever holds for increasing functions carries over to their differences.`);
// ---------- Proofs: absolute continuity
const acbv = P({ F: F1, b: (r) => int(r, 1, 20), N: (r) => int(r, 2, 20), m: (r, v) => v.b * v.N }, t`
C On $[0, @b]$ let $\sum|@F(y_i) - @F(x_i)| \le 1$ for all disjoint intervals $(x_i, y_i)$ of total length at most $\frac{1}{@N}$. Then $@F$ has variation at most $@m$.
> Cut $[0, @b]$ into $@m$ intervals of length $\frac{1}{@N}$.
> Take any partition of $[0, @b]$, and add the cut points to it. By the triangle inequality the sum $\sum|@F(y_i) - @F(x_i)|$ does not get smaller.
> Now each part lies in one of the $@m$ intervals. The parts inside one of them have total length $\frac{1}{@N}$.
> So by assumption their sum is at most 1.
> Adding up gives at most $@m$ for the whole partition.
n - 1 1,2 3 4
x2 Take any partition of $[0, @b]$, and add the cut points to it. The sum $\sum|@F(y_i) - @F(x_i)|$ stays the same. ;; A new point between two others can make it larger, by the triangle inequality ;; It does not get smaller, and that is enough.
x4 So by assumption each of their differences is at most 1, and the sum is at most the number of parts. ;; The number of parts has no bound, so this gives nothing ;; The assumption speaks about the whole sum.
x5 So $|@F(y) - @F(x)| \le @N|y - x|$, and the variation is at most $@m$. ;; Functions like $\sqrt x$ satisfy such an assumption without being Lipschitz ;; Just add the bounds of the $@m$ intervals.
u2 the triangle inequality
u4 the assumption about sums over short intervals
d there is such a number $\frac{1}{@N}$, and keep only that $@F$ is continuous ;; $@F(x) = x\sin\frac{@N}{x}$ with $@F(0) = 0$ ;; $@F(x) = @N\sqrt x$ // $@F(x) = x^2\sin\frac{@N}{x}$ with $@F(0) = 0$ // $@F$ equal to $@N$ times the Cantor function of $\frac{x}{@b}$ ;; Its waves near 0 have heights like the terms of the harmonic series.
T Control on short total lengths gives control on the whole interval, piece by piece.`);
const nullmap = P({ F: F1, b: (r) => int(r, 1, 40), N: 'NZE', x: 'xs', y: 'yt' }, t`
C Let $@F$ be absolutely continuous on $[0, @b]$, and let $@N \subset (0, @b)$ have measure 0. Then $@F(@N)$ has measure 0.
> Let $\varepsilon > 0$, and let $\delta > 0$ belong to it: total length below $\delta$ gives $\sum|@F(@y_k) - @F(@x_k)| < \varepsilon$.
> Choose an open set $U$ with $@N \subset U \subset (0, @b)$ and $m(U) < \delta$. It is a union of disjoint intervals $(u_k, v_k)$.
> On $[u_k, v_k]$ let $@F$ be smallest at $@x_k$ and largest at $@y_k$. Then $@F(@N)$ is covered by the intervals $[@F(@x_k), @F(@y_k)]$.
> The intervals between $@x_k$ and $@y_k$ have total length below $\delta$. So $\sum_k(@F(@y_k) - @F(@x_k)) \le \varepsilon$.
> So $@F(@N)$ has outer measure at most $\varepsilon$, for every $\varepsilon > 0$.
n - 1 2 1,3 3,4
x2 Choose finitely many intervals $(u_k, v_k)$ of total length below $\delta$ that cover $@N$. ;; A set like the rational numbers in $(0, @b)$ cannot be covered by finitely many short intervals ;; Countably many are needed, as in an open set.
x3 On $[u_k, v_k]$ all values lie between those at the ends. Then $@F(@N)$ is covered by the intervals between $@F(u_k)$ and $@F(v_k)$. ;; Inside the interval $@F$ may go higher or lower than at the ends ;; Take the smallest and the largest value.
x4 The intervals between $@x_k$ and $@y_k$ are short. So each $@F(@y_k) - @F(@x_k)$ is below $\varepsilon$, and so is their sum. ;; Many small numbers can have a large sum ;; The definition bounds the whole sum at once.
u1 the definition of absolute continuity
u3 that a continuous function has a largest and a smallest value on a closed interval
d $@F$ is absolutely continuous, and keep only that it is continuous and increasing ;; $@F(x) = C(\frac{x}{@b})$ with the Cantor function $C$, and $@N$ the Cantor set stretched to $[0, @b]$, without its end points ;; $@F(x) = \sqrt x$ and $@N$ the Cantor set stretched to $[0, @b]$, without its end points // $@F(x) = x^3$ and $@N$ all rational numbers in $(0, @b)$ // $@F(x) = \sqrt x$ and $@N$ all rational numbers in $(0, @b)$ ;; The Cantor function maps this set of measure 0 onto $(0, 1)$, up to countably many points.
T Absolutely continuous functions cannot blow up a set of measure 0. The Cantor function can.`);
// ---------- Proofs: the fundamental theorem
const deriv = P({ f: f1, F: ['F', 'H', '\\Phi'], b: (r) => int(r, 1, 40), h: ['h', '\\eta'] }, t`
C Let $@f \in L^1(0, @b)$ and $@F(x) = \int_0^x@f$. Then $@F' = @f$ almost everywhere, and $@F$ is absolutely continuous.
> For almost every $x$ the averages of $|@f - @f(x)|$ over $(x - @h, x + @h)$ tend to 0. This is Lebesgue's theorem for $|@f - q|$ with all rational $q$.
> For $@h > 0$: $\frac{@F(x + @h) - @F(x)}{@h} - @f(x) = \frac{1}{@h}\int_x^{x + @h}(@f - @f(x))$.
> The absolute value is at most $\frac{1}{@h}\int_{x - @h}^{x + @h}|@f - @f(x)|$, twice the average over $(x - @h, x + @h)$.
> So at these $x$ it tends to 0, and in the same way from the left. This is $@F'(x) = @f(x)$.
> For disjoint intervals with union $U$: $\sum|@F(y_i) - @F(x_i)| \le \int_U|@f|$, which is small when $m(U)$ is small.
n - - 2 1,3 -
x1 For every $x$ the averages of $|@f - @f(x)|$ over $(x - @h, x + @h)$ tend to 0. This is Lebesgue's theorem for $|@f - q|$ with all rational $q$. ;; Where $@f$ jumps, the averages do not tend to 0 ;; It holds for almost every $x$.
x3 The absolute value is at most the supremum of $|@f - @f(x)|$ on $(x, x + @h)$, which tends to 0 with $@h$. ;; This would need $@f$ to be continuous at $x$ ;; Averages behave better than suprema.
x5 $@F$ is even Lipschitz: $|@F(y) - @F(x)| \le |y - x|\sup|@f|$. ;; $@f$ may be unbounded, like $\frac{1}{\sqrt x}$ ;; Use that $\int_U|@f|$ is small for small $m(U)$.
u1 Lebesgue's differentiation theorem
u5 that small sets give small integrals
d ?Which $@f$ shows that $@F'(x) = @f(x)$ can fail at a single point? ;; $@f = @b$ for $x > \frac{@b}{2}$ and 0 otherwise ;; $@f = x$ for $x > \frac{@b}{2}$ and $\frac{@b}{2}$ otherwise // $@f(x) = \sin @bx$ // $@f(x) = e^{@bx}$ ;; At the jump $@F$ has a corner.
T Averages of $|f - f(x)|$ are the right tool: they tend to 0 at almost every point.`);
const zero = P({ F: F1, b: (r) => int(r, 1, 60), E: 'ED', N: 'NZ', e: ['\\varepsilon', '\\eta'], n: K1, J: 'JI' }, t`
C Let $@F$ be absolutely continuous on $[0, @b]$ with $@F' = 0$ almost everywhere. Then $@F$ is constant.
> Let $@E$ be the set of all $x \in (0, @b)$ with $@F'(x) = 0$. The rest $@N$ has measure 0. So $@F(@N)$ has measure 0, as $@F$ is absolutely continuous.
> Fix $@e > 0$. Let $@E_@n$ be all $x \in @E$ with $|@F(y) - @F(x)| \le @e|y - x|$ whenever $|y - x| < \frac{1}{@n}$. These sets increase to $@E$.
> Cut $[0, @b]$ into intervals $@J$ shorter than $\frac{1}{@n}$. Then $@F(@E_@n \cap @J)$ has diameter at most $@e$ times the length of $@J$. So $m^*(@F(@E_@n)) \le @b@e$.
> Let $@n \to \infty$: $m^*(@F(@E)) \le @b@e$, for each $@e > 0$. So the whole image $@F([0, @b])$ has measure 0.
> As $@F$ is continuous, the image is an interval. An interval of measure 0 is a single point.
n - 1 2 1,3 4
x1 Let $@E$ be the set of all $x \in (0, @b)$ with $@F'(x) = 0$. The rest $@N$ has measure 0. So $@F(@N)$ has measure 0, as $@F$ is continuous. ;; The Cantor function is continuous and maps the Cantor set onto $[0, 1]$ ;; This is where absolute continuity is used.
x3 Cut $[0, @b]$ into intervals $@J$ shorter than $\frac{1}{@n}$. Then $@F(@E_@n \cap @J)$ has diameter at most $@e$. So $m^*(@F(@E_@n)) \le @e$. ;; There are many intervals, and their images add up ;; With the factor length of $@J$ the sum is $@b@e$.
x5 A set of measure 0 has only one point. So the image is a single point. ;; Countable sets and the Cantor set have measure 0 as well ;; One needs that the image is an interval.
u1 that absolutely continuous functions keep measure 0
u5 the intermediate value theorem
d $@F$ is absolutely continuous, and keep only that it is continuous ;; $@F(x) = C(\frac{x}{@b})$ with the Cantor function $C$ ;; $@F(x) = \frac{x}{@b}$ // $@F(x) = \sin\frac{x}{@b}$ // $@F(x) = \sqrt{\frac{x}{@b}}$ with its unbounded slope near 0 ;; Its derivative is 0 almost everywhere, but it climbs from 0 to 1.
T Where the derivative is 0 the image shrinks to nothing. The remaining points must be harmless too.`);
const ftc = P({ F: ['F', 'G', 'u', 'v'], H: 'HWP', b: (r) => int(r, 2, 60) }, t`
C Let $@F$ be absolutely continuous on $[0, @b]$. Then $@F'$ exists almost everywhere, is integrable, and $@F(x) = @F(0) + \int_0^x@F'$ for all $x$.
> $@F$ has bounded variation. So $@F'$ exists almost everywhere, and $\int_0^{@b}|@F'| < \infty$.
> Let $@H(x) = \int_0^x@F'$. This function is absolutely continuous, and $@H' = @F'$ almost everywhere.
> So $@F - @H$ is absolutely continuous, with derivative 0 almost everywhere.
> Such a function is constant.
> At $x = 0$ the constant is $@F(0) - @H(0) = @F(0)$.
n - 1 1,2 3 4
x1 $@F$ is continuous. So $@F'$ exists almost everywhere, and $\int_0^{@b}|@F'| < \infty$. ;; There are continuous functions without a derivative at any point ;; Bounded variation gives the derivative.
x4 A continuous function with derivative 0 almost everywhere is constant. ;; The Cantor function is a counterexample ;; Absolute continuity is needed here.
x3 So $@F - @H$ has derivative 0 at every point, and it is absolutely continuous. ;; Both derivatives are known only almost everywhere ;; Almost everywhere is what the next step needs.
u1 that functions of bounded variation are differentiable almost everywhere
u4 that an absolutely continuous function with derivative 0 almost everywhere is constant
u2 that $@F'$ is integrable
T So the functions with a fundamental theorem are exactly the absolutely continuous ones.`);
// ---------- Proofs: signed measures
const bounded = P({ n: ['\\nu', '\\lambda', '\\sigma'], c: (r) => int(r, 1, 60), A: 'AB', E: 'ED', F: 'FG' }, t`
C Let $@n$ be a signed measure on $X$ with real values. Then the numbers $@n(@E)$ are bounded.
> Call a set wild if $|@n|$ is unbounded on its subsets. Suppose that $X$ is wild.
> A wild set $@A$ has a subset $@E$ with $|@n(@E)| > |@n(@A)| + @c$. Then $|@n(@A \setminus @E)| \ge |@n(@E)| - |@n(@A)| > @c$ too.
> $@E$ or $@A \setminus @E$ is wild again. Keep that one, and put the other aside. It has $|@n| > @c$.
> Going on in this way, one puts aside disjoint sets $@F_1, @F_2, \dots$ with $|@n(@F_k)| > @c$.
> Then $\sum_k@n(@F_k)$ does not converge. But it should be the real number $@n(\bigcup_k@F_k)$.
n - 1 2 3 4
x2 A wild set $@A$ has a subset $@E$ with $|@n(@E)| > @c$. Then $|@n(@A \setminus @E)| > @c$ too. ;; $@n(@A \setminus @E) = @n(@A) - @n(@E)$ can be small when the two numbers are close ;; Ask for $|@n(@E)| > |@n(@A)| + @c$.
x3 $@E$ and $@A \setminus @E$ are both wild again. Keep one of them, and put the other aside. It has $|@n| > @c$. ;; One of them may be harmless. If both were, then $@A$ would not be wild ;; At least one of them is wild, and that one must be kept.
x5 Then $\sum_k@n(@F_k) = \infty$, so $@n(\bigcup_k@F_k) = \infty$, which is not a real number. ;; The terms can have different signs ;; The terms do not tend to 0, so the series does not converge at all.
u5 that $@n$ is countably additive
u2 that $@n$ is additive
T A signed measure with real values has no room for endless large pieces.`);
const hahn = P({ n: ['\\nu', '\\lambda', '\\sigma'], s: 'sM', E: 'EC', P: 'PQ', D: 'DR', A: 'AB', k: 'km' }, t`
C Let $@n$ be a signed measure with real values, $@s = \sup_@E @n(@E)$, which is finite. Then there is a set $@P$ with $@n(@P) = @s$. All subsets of $@P$ have $@n \ge 0$, all sets outside $@P$ have $@n \le 0$.
> Choose sets $@E_i$ with $@n(@E_i) > @s - 2^{-i}$.
> $@n(U \cap V) = @n(U) + @n(V) - @n(U \cup V)$ with $@n(U \cup V) \le @s$. So for an intersection the distances to $@s$ at most add up.
> So $@D_@k = \bigcap_{i \ge @k}@E_i$ has $@n(@D_@k) \ge @s - 2^{1 - @k}$.
> The sets $@D_@k$ increase. For their union $@P$ we get $@n(@P) = \lim_@k @n(@D_@k) = @s$.
> If $@A \subset @P$ had $@n(@A) < 0$, then $@n(@P \setminus @A) > @s$. If $@A$ outside $@P$ had $@n(@A) > 0$, then $@n(@P \cup @A) > @s$. Both are impossible.
n - - 1,2 3 4
x4 Let $@P = \bigcup_i@E_i$. As $@P$ contains each $@E_i$, we get $@n(@P) \ge @n(@E_i)$ for all $i$, so $@n(@P) = @s$. ;; A signed measure can become smaller when a set grows ;; Take increasing intersections and pass to the limit.
x2 $@n(U \cap V) = @n(U) + @n(V) - @n(U \cup V)$ with $@n(U \cup V) \ge 0$. So $@n(U \cap V) \le @n(U) + @n(V)$. ;; $@n(U \cup V)$ may be negative, and a bound from below is needed ;; Use $@n(U \cup V) \le @s$.
x5 If $@A \subset @P$ had $@n(@A) < 0$, then $@n(@P) < 0$, which is false. In the same way sets outside $@P$ have $@n \le 0$. ;; The rest of $@P$ can have enough positive mass ;; Take $@A$ away: then the value rises above $@s$.
u4 that $@n$ is continuous along increasing sets
u1 that $@s$ is the supremum
T Take a set with the largest value. Nothing bad can be inside it, and nothing good is left outside.`);
const jordan = P({ n: ['\\nu', '\\lambda', '\\sigma'], a: ['\\alpha', '\\rho'], b: ['\\beta', '\\tau'], P: 'PQR', E: 'EAD' }, t`
C Let $@P$ be the positive part of $X$ for $@n$, $@n^+(@E) = @n(@E \cap @P)$, $@n^-(@E) = -@n(@E \setminus @P)$. Then $@n = @n^+ - @n^-$. If also $@n = @a - @b$ with measures $@a, @b$, then $@a \ge @n^+$ and $@b \ge @n^-$.
> $@n^+$ and $@n^-$ are measures, because $@n \ge 0$ on subsets of $@P$ and $@n \le 0$ on sets outside $@P$.
> $@n(@E) = @n(@E \cap @P) + @n(@E \setminus @P) = @n^+(@E) - @n^-(@E)$.
> Now let $@n = @a - @b$. Then $@n^+(@E) = @a(@E \cap @P) - @b(@E \cap @P)$.
> As $@b \ge 0$, this is at most $@a(@E \cap @P) \le @a(@E)$.
> From $@a - @b = @n^+ - @n^-$ we get $@b - @n^- = @a - @n^+ \ge 0$.
n - 1 - 3 2,4
x1 $@n^+$ and $@n^-$ are measures, because every restriction of a signed measure is a measure. ;; A restriction can still have negative values ;; The signs come from the choice of $@P$.
x3 Now let $@n = @a - @b$. Then $@n^+(@E) = @a(@E)$, because the positive part is unique. ;; One can add the same measure to $@a$ and to $@b$ ;; $@n^+$ is only the smallest choice.
x4 As $@b \ge 0$, this is at most $@a(@E \cap @P) = @a(@E)$. ;; $@a$ may have mass outside $@P$ ;; Only $@a(@E \cap @P) \le @a(@E)$ is true.
u1 Hahn's decomposition
u4 that $@b$ has no negative values
T The Jordan decomposition wastes nothing: positive and negative mass sit on disjoint sets.`);
// ---------- Proofs: Radon-Nikodym
const rn = P({ n: ['\\nu', '\\sigma'], m: ['\\mu', '\\alpha'], c: (r) => int(r, 1, 60), f: 'fuh', l: ['\\lambda', '\\tau'], N: 'NZ', P: 'PQ', k: K1 }, t`
C Let $@m$ and $@n$ be finite measures on $X$, $@n(X) = @c$. Then $@n(E) = \int_E@f\,d@m + @l(E)$ with a function $@f \ge 0$ and a measure $@l$ that lives on a set $@N$ with $@m(@N) = 0$.
> Let $\mathcal F$ be all $g \ge 0$ with $\int_Eg\,d@m \le @n(E)$ for every $E$. With $g_1$ and $g_2$ also $\max(g_1, g_2)$ is in $\mathcal F$.
> Let $s \le @c$ be the supremum of $\int g\,d@m$ over $\mathcal F$. Maxima give an increasing sequence with integrals tending to $s$. Its limit $@f$ is in $\mathcal F$, with $\int@f\,d@m = s$.
> $@l(E) = @n(E) - \int_E@f\,d@m$ is a measure. Let $@P_@k$ be the positive part of $X$ for $@l - \frac{1}{@k}@m$.
> If $@m(@P_@k) > 0$ for some $@k$, then $@f + \frac{1}{@k}1_{@P_@k}$ is in $\mathcal F$, with an integral above $s$. Impossible.
> So $@N = \bigcup_@k@P_@k$ has $@m(@N) = 0$. Outside $@N$ we have $@l(E) \le \frac{1}{@k}@m(E)$ for all $@k$, so $@l(E) = 0$.
n - 1 2 2,3 3,4
x1 Let $\mathcal F$ be all $g \ge 0$ with $\int_Eg\,d@m \le @n(E)$ for every $E$. With $g_1$ and $g_2$ also $g_1 + g_2$ is in $\mathcal F$. ;; A sum can be too large: try $g_1 = g_2$ equal to the full density ;; Maxima stay below $@n$.
x4 If $@m(@P_@k) > 0$ for some $@k$, then the function $@f + \frac{1}{@k}$ on all of $X$ is in $\mathcal F$, with an integral above $s$. Impossible. ;; Only on $@P_@k$ is there room for another $\frac{1}{@k}$ ;; Add it on $@P_@k$ alone.
x5 So $@N = \bigcup_@k@P_@k$ has $@m(@N) = 0$. Outside $@N$ no positive part is left, and we have $@l(E) \le @m(E)$, so $@l(E) = 0$. ;; This bound alone allows $@l = @m$ ;; It is the bound for all $@k$ at once that gives 0.
u3 Hahn's decomposition
u2 monotone convergence
d the measures are finite (or sigma-finite) ;; $@n$ length and $@m$ the number of points on $[0, @c]$ ;; $@n$ a unit mass at $@c$ and $@m$ length on $[0, @c]$ // $@n$ the Cantor measure and $@m$ length on $[0, @c]$ // $@n$ length on $[0, @c]$ and $@m$ equal to $@c$ times length ;; Here $@m(@N) = 0$ only for the empty set, so $@l = 0$. But no $@f$ gives length as a sum over points.
T Push the density up as far as possible. What is left has no density at all.`);
const uniq = P({ n: ['\\nu', '\\sigma', '\\lambda'], m: ['\\mu', '\\alpha', '\\rho'], c: (r) => int(r, 1, 90), f: 'fuh', g: 'gvw', A: 'ABD' }, t`
C Let $@n(E) = \int_E@f\,d@m = \int_E@g\,d@m$ for all measurable $E$, with $@n(X) = @c$. Then $@f = @g$ $@m$-almost everywhere.
> Let $@A = \{@f > @g\}$. Both integrals over $@A$ are $@n(@A) \le @c$, so they are finite.
> Subtract: $\int_@A(@f - @g)\,d@m = 0$.
> On $@A$ the function $@f - @g$ is positive.
> A positive function has integral 0 only over a set of measure 0. So $@m(@A) = 0$.
> The set $\{@f < @g\}$ has measure 0 in the same way.
n - 1 1 2,3 4
x1 Let $@A = \{@f \ne @g\}$. Both integrals over $@A$ are $@n(@A) \le @c$, so they are finite. Then $@f - @g$ has one sign on $@A$. ;; On this set $@f - @g$ can be positive at some points and negative at others ;; Treat $\{@f > @g\}$ and $\{@f < @g\}$ one after the other.
x2 Subtract: $\int_@A(@f - @g)\,d@m = 0$. This also holds when $@n(@A)$ is infinite. ;; $\infty - \infty$ has no meaning ;; It is the finite value $@n(@A) \le @c$ that allows subtracting.
x4 A positive function has integral 0 only over the empty set. So $@A$ is empty. ;; Integrals do not notice sets of measure 0 ;; One gets $@m(@A) = 0$, no more.
u1 that $@n$ is finite
u4 that positive functions have positive integrals over sets of positive measure
T A density can be changed on a set of measure 0, and nowhere else.`);
const sing = P({ l: ['\\lambda', '\\sigma', '\\nu'], d: (r) => int(r, 2, 6), h: (r, v) => 3 ** v.d, N: 'NZ', s: 'st', A: 'AD', K: 'KQ', U: 'UV' }, t`
C Let $@l$ be a finite measure on $\mathbb R^@d$ that lives on a set $@N$ with $m(@N) = 0$. For $@s > 0$ let $@A \subset \mathbb R^@d \setminus @N$ be the points $x$ with balls $B$ round $x$, as small as you like, with $@l(B) > @s\,m(B)$. Then $m(@A) = 0$.
> Let $\varepsilon > 0$. As $@l(\mathbb R^@d \setminus @N) = 0$, there is an open set $@U$ that contains $\mathbb R^@d \setminus @N$, with $@l(@U) < \varepsilon$.
> Each $x \in @A$ is the centre of a ball $B \subset @U$ with $@l(B) > @s\,m(B)$.
> Let $@K \subset @A$ be compact. By the covering lemma there are disjoint such balls $B_1, \dots, B_k$ with $m(@K) \le @h\sum_i m(B_i)$.
> $\sum_i m(B_i) < \frac{1}{@s}\sum_i@l(B_i) \le \frac{1}{@s}@l(@U) < \frac{\varepsilon}{@s}$.
> So $m(@K) \le \frac{@h\varepsilon}{@s}$ for each $\varepsilon > 0$. All compact parts of $@A$ have measure 0, and so has $@A$.
n - 1 2 1,3 3,4
x1 Let $\varepsilon > 0$. As $m(@N) = 0$, there is an open set $@U$ that contains $@N$, with $m(@U) < \varepsilon$. ;; The points of $@A$ lie outside $@N$, so this set does not catch them ;; Cover the complement of $@N$, where $@l$ has no mass.
x3 Let $@K \subset @A$ be compact. Finitely many such balls cover it, and disjoint ones among them still do. So $m(@K) \le \sum_i m(B_i)$. ;; Disjoint balls leave gaps ;; The covering lemma costs the factor $@h$.
x4 $\sum_i m(B_i) < \frac{1}{@s}\sum_i@l(B_i) \le \frac{1}{@s}@l(@N)$, which is 0. ;; $@l(@N)$ is the whole mass of $@l$, not 0 ;; All balls lie in $@U$, and there $@l$ has mass below $\varepsilon$.
u1 that open sets come close to measurable sets from outside
u3 the covering lemma
T So a singular measure has derivative 0 almost everywhere, and the density of $\nu$ is the limit of $\frac{\nu(B)}{m(B)}$.`);
// ---------- Proofs: hard
const strict = P({ q: (r) => int(r, 2, 40), F: ['F', 'G', 'H'], C: ['C', '\\kappa', '\\gamma'], N: 'NKM' }, t`
C Let $(a_n, b_n)$ run through all intervals with rational ends, and let $@C$ be the Cantor function, 0 left of 0 and 1 right of 1. Then $@F(x) = \sum_{n \ge 1}@q^{-n}@C\left(\frac{x - a_n}{b_n - a_n}\right)$ is strictly increasing with $@F' = 0$ almost everywhere.
> Let $s_@N$ be the partial sums and $r_@N = @F - s_@N$. Each $r_@N$ is increasing, and climbs by at most $\sum_{n > @N}@q^{-n}$.
> Choose $@N_1 < @N_2 < \cdots$ such that $r_{@N_j}$ climbs by less than $2^{-j}$. Then $\sum_j r_{@N_j}$ is increasing with finite values.
> So $\sum_j r_{@N_j}$ has a finite derivative almost everywhere. It is at least $\sum_{j \le J}r_{@N_j}'$ for each $J$. So $r_{@N_j}' \to 0$ almost everywhere.
> $s_@N' = 0$ almost everywhere, for all $@N$. So $@F' = s_{@N_j}' + r_{@N_j}' \to 0$ almost everywhere, that is $@F' = 0$.
> For $x < y$ there is an $n$ with $x < a_n < b_n < y$. This term climbs by $@q^{-n}$ and no term falls. So $@F(x) < @F(y)$.
n - 1 2 3 -
x4 $s_@N' = 0$ almost everywhere, and $s_@N \to @F$ uniformly. So the derivatives converge as well, and $@F' = 0$ almost everywhere. ;; Uniform convergence says nothing about derivatives ;; Here the derivatives of the remainders $r_@N$ must be controlled.
x3 So $\sum_j r_{@N_j}$ has a finite derivative at every point. It is at least $\sum_{j \le J}r_{@N_j}'$ for each $J$. So $r_{@N_j}' \to 0$ everywhere. ;; An increasing function is differentiable only almost everywhere ;; This is enough for the claim.
x5 For $x < y$ each term is larger at $y$ than at $x$. So $@F(x) < @F(y)$. ;; A term is constant on $[x, y]$ if its interval lies elsewhere ;; One climbing term is enough, as no term falls.
u3 that increasing functions are differentiable almost everywhere
u5 that rational numbers lie between any two real numbers
T A function can climb on every interval, and still have derivative 0 almost everywhere.`);
const sumset = P({ A: 'AC', B: 'BD', a: 'ap', b: 'bq', r: ['r', 's', '\\rho'], c: (r) => int(r, 1, 30), z: ['z', 'h'] }, t`
C Let $@A, @B \subset \mathbb R$ be measurable with $m(@A) > 0$ and $m(@B) = @c$. Then the set $@A + @B$ of all sums contains an interval.
> By the density theorem there are $@a \in @A$, $@b \in @B$ and $@r > 0$ such that $@A$ misses less than $\frac{@r}{2}$ of $J = (@a - @r, @a + @r)$, and $@B$ less than $\frac{@r}{2}$ of $(@b - @r, @b + @r)$.
> Let $|@z| < \frac{@r}{2}$ and $c = @a + @b + @z$. The mirror image $c - @B$ misses less than $\frac{@r}{2}$ of $(@a + @z - @r, @a + @z + @r)$.
> This interval differs from $J$ by a shift of $@z$. So $c - @B$ misses less than $\frac{@r}{2} + |@z| < @r$ of $J$.
> Together $@A$ and $c - @B$ miss less than $\frac{3@r}{2}$ of $J$, whose length is $2@r$. So they have a common point $x = c - y$ with $x \in @A$, $y \in @B$.
> So $c = x + y \in @A + @B$ for every $c$ with $|c - @a - @b| < \frac{@r}{2}$.
n - 1 2 1,3 4
x1 Take any $@a \in @A$, $@b \in @B$ and a small $@r > 0$. Then $@A$ misses less than $\frac{@r}{2}$ of $J = (@a - @r, @a + @r)$, and $@B$ less than $\frac{@r}{2}$ of $(@b - @r, @b + @r)$. ;; The point could stand alone, far from the rest of the set ;; Almost all points are density points, but not all.
x3 This interval has the same length as $J$. So $c - @B$ misses less than $\frac{@r}{2}$ of $J$ as well. ;; The two intervals are shifted against each other, and in the part outside the overlap nothing is known ;; The shift costs up to $|@z|$ more.
x5 The number $@z$ was arbitrary. So $@A + @B$ is the whole line. ;; The argument used $|@z| < \frac{@r}{2}$ ;; One gets an interval of length $@r$, no more.
u1 the density theorem
u4 that two sets which miss little of an interval must meet
d $m(@A) > 0$ ;; $@A = \{@c\}$ and $@B$ closed with positive measure but without intervals ;; $@A = \mathbb Z$ and $@B = [0, @c]$ // $@A = [0, @c]$ and $@B$ the set of all irrational numbers // $@A = @B$, a closed set with positive measure but without intervals ;; Then $@A + @B$ is just $@B$ moved by $@c$.
T Near a density point a set is almost full, and two almost full sets must meet.`);
const swap = P({ f: ['f', 'u', 'w'], g: ['\\Phi', 'G', 'H'], h: ['g', 'h'], s: 'sr', L: (r) => int(r, 2, 40), t: 't' }, t`
C For each $x \in [0, 1]$ let $@f(x, t)$ be absolutely continuous in $t \in [0, @L]$, and let $\int_0^{@L}\!\int_0^1|\partial_t@f|\,dx\,dt < \infty$, $@f(\cdot, 0) \in L^1$. Then $@g(t) = \int_0^1@f(x, t)\,dx$ has $@g'(t) = \int_0^1\partial_t@f(x, t)\,dx$ for almost every $t$.
> For each $x$: $@f(x, t) = @f(x, 0) + \int_0^t\partial_t@f(x, @s)\,d@s$, by absolute continuity.
> By Fubini's theorem $@h(@s) = \int_0^1\partial_t@f(x, @s)\,dx$ exists for almost every $@s$, and is integrable.
> Integrate over $x$ and change the order: $@g(t) = @g(0) + \int_0^t@h(@s)\,d@s$.
> So $@g'(t) = @h(t)$ for almost every $t$, by Lebesgue's theorem.
n - - 1,2 3
x1 For each $x$: $@f(x, t) = @f(x, 0) + \int_0^t\partial_t@f(x, @s)\,d@s$, because the derivative exists for almost every $t$. ;; The Cantor function has a derivative almost everywhere, but this formula fails for it ;; Absolute continuity is what it takes.
x3 Integrate over $x$ and change the order, which is always allowed: $@g(t) = @g(0) + \int_0^t@h(@s)\,d@s$. ;; Without a finite integral of the absolute value the two orders can differ ;; Fubini's theorem needs $\int\int|\partial_t@f| < \infty$.
x4 So $@g'(t) = @h(t)$ for every $t$, by the fundamental theorem. ;; This needs $@h$ to be continuous ;; For integrable $@h$ it holds for almost every $t$.
u1 that $@f$ is absolutely continuous in $t$
u3 Fubini's theorem
u4 Lebesgue's differentiation theorem
d $@f$ is absolutely continuous in $t$, and keep only that $\partial_t@f$ exists for almost every $t$ ;; $@f(x, t) = 1$ for $t > @Lx$ and 0 otherwise ;; $@f(x, t) = t - @Lx$ for $t > @Lx$ and 0 otherwise // $@f(x, t) = \sqrt{xt}$ // $@f(x, t) = xt^2$ ;; Then $\partial_t@f = 0$ almost everywhere, but $@g(t) = \frac{t}{@L}$ has slope $\frac{1}{@L}$.
T Write the difference as an integral, change the order, and differentiate only at the end.`);

// ---------- Computed questions
const span = (a, b) => t`[${a}, ${b}]`, pts = (V) => V.map(([x, y]) => `$(${x}, ${y})$`).join(', ').replace(/, ([^,]*, [^,]*)$/, ' and $1');
const unionLen = (S) => { let s = 0, e = -Infinity; for (const [a, b] of [...S].sort((x, y) => x[0] - y[0])) { s += Math.max(0, b - Math.max(a, e)); e = Math.max(e, b); } return s; };
const greedy = (S) => { const out = [], left = S.map((x, i) => i); left.sort((i, j) => S[j][1] - S[j][0] - (S[i][1] - S[i][0])); for (const i of left) if (out.every((j) => S[i][1] <= S[j][0] || S[i][0] >= S[j][1])) out.push(i); return out; };
/** Length of the part of a polygon line that lies in the shadow of what comes later. */
const shadow = (V) => { let top = V.at(-1)[1], s = [0, 1]; const say = []; for (let i = V.length - 2; i >= 0; i--) { const [x0, y0] = V[i], [x1, y1] = V[i + 1], w = x1 - x0; let l; if (y0 < y1) l = [w, 1]; else if (top >= y0) l = y0 === y1 && top === y0 ? [0, 1] : [w, 1]; else l = red(w * (top - y1), y0 - y1); say.unshift(t`$[${x0}, ${x1}]$: $${fr(l)}$`); s = add2(s, l); top = Math.max(top, y0); } return [s, say]; };
const zig = (r, n, hi) => { const V = [[0, int(r, 1, hi)]]; while (V.length < n) { const y = int(r, 0, hi); if (y !== V.at(-1)[1]) V.push([V.at(-1)[0] + int(r, 1, 3), y]); } return V; };
const wave = (a, b, c = 1) => t`${c === 1 ? '' : c}${a === 1 ? 'x' : `x^{${a}}`}\sin(x^{-${b}})`.replace(/\^\{(-?\d)\}/g, (m, d) => (d.length === 1 ? `^${d}` : m));

export default chapter(19, 'Differentiation and integration together', [
  { id: 'choose-disjoint-balls', name: 'Choose disjoint balls greedily', lesson: '19', rungs: [
    [1200, 110, (r) => { const n = int(r, 5, 6), S = []; while (S.length < n) { const a = int(r, 0, 20), l = int(r, 1, 9); if (S.every(([x, y]) => y - x !== l)) S.push([a, a + l]); } const G = greedy(S); if (G.length < 2 || G.length > n - 2) return null; const tot = G.reduce((s, i) => s + S[i][1] - S[i][0], 0), U = unionLen(S); return nums(t`From the intervals ${S.map(([a, b]) => `$(${a}, ${b})$`).join(', ')} take the longest, throw away all that meet it, take the longest of the rest, and so on. Find the total length of the chosen intervals, and the length of the set covered by all.`, [['Chosen', tot], ['Covered by all', U]], [t`Chosen in this order: ${G.map((i) => `$(${S[i][0]}, ${S[i][1]})$`).join(', ')}. Intervals that only share an end point do not meet`, t`Their lengths add up to $${tot}$`, t`All together cover length $${U} \le 3 \cdot ${tot}$, as the covering lemma says`]); }],
    [1450, 120, (r) => { const n = 5, D = []; while (D.length < n) { const d = [int(r, -9, 9), int(r, -9, 9), int(r, 1, 7)]; if (D.every((e) => e[2] !== d[2])) D.push(d); } const meet = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < (p[2] + q[2]) ** 2; const ok = []; [...D].sort((p, q) => q[2] - p[2]).forEach((d) => { if (ok.every((e) => !meet(d, e))) ok.push(d); }); if (ok.length < 2 || ok.length > 4) return null; if (D.some((p, i) => D.some((q, j) => i < j && (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 === (p[2] + q[2]) ** 2))) return null; return letters(r, 'Take the largest open disc, throw away all discs that meet it, take the largest of the rest, and so on. Which discs are chosen?', D.map((d) => { const by = ok.find((e) => e !== d && meet(d, e) && e[2] > d[2]); return [t`centre $(${d[0]}, ${d[1]})$, radius $${d[2]}$`, ok.includes(d), ok.includes(d) ? 'it meets no larger chosen disc' : t`it meets the larger chosen disc round $(${by[0]}, ${by[1]})$`]; }), 'Two open discs meet when the distance of the centres is less than the sum of the radii.', { head: 'Disc' }); }],
  ] },
  { id: 'covering-lemma-proof', name: 'Prove the covering lemma', lesson: '19', rungs: single([1500, 140], [1700, 150], cover) },
  { id: 'maximal-function', name: 'Values of the maximal function', lesson: '19.1', rungs: [
    [1450, 130, (r) => { const a = int(r, 0, 3), b = a + int(r, 1, 4), c = b + int(r, 1, 4), d = c + int(r, 1, 4), h = int(r, 1, 9), k = int(r, 1, 9), x = int(r, -3, d + 3), S = [[a, b, h], [c, d, k]], val = S.find(([p, q]) => x > p && x < q)?.[2] ?? 0; if (S.some(([p, q]) => x === p || x === q)) return null; let best = [val, 1], at = 0; const say = []; for (const e of [a, b, c, d]) { const R = Math.abs(x - e), m = S.reduce((s, [p, q, z]) => s + z * Math.max(0, Math.min(q, x + R) - Math.max(p, x - R)), 0), v = red(m, 2 * R); say.push([R, v]); if (v[0] * best[1] > best[0] * v[1]) { best = v; at = R; } } return ratio(t`Let $f = ${cof(h)}1_{[${a}, ${b}]} + ${cof(k)}1_{[${c}, ${d}]}$, and let $Mf(x)$ be the supremum of the averages of $f$ over $(x - r, x + r)$, $r > 0$. Find $Mf(${x})$.`, ...best, [t`Between two values of $r$ where an end point is reached, the average only rises or only falls. So check $r \to 0$ and these values of $r$`, t`$r \to 0$: $${val}$. ${[...new Map(say.map((s) => [s[0], s])).values()].sort((p, q) => p[0] - q[0]).map(([R, v]) => t`$r = ${R}$: $${fr(v)}$`).join(', ')}`, at ? t`The largest is $${fr(best)}$, at $r = ${at}$` : t`The largest is $${val}$, for small $r$`]); }],
    [1700, 130, (r) => { const h = int(r, 1, 20), a = int(r, 1, 12), q = int(r, 1, 6), p = int(r, 1, 6 * q), x = int(r, -5, 5), T = red(p * h, q * 6); if (p >= 6 * q) return null; const low = 2 * p < 6 * q, v = low ? red(6 * q * a - p * a, p) : [a, 1]; if (2 * p === 6 * q) return null; return nums(t`Let $f = ${cof(h)}1_{[${x}, ${x + a}]}$ on $\mathbb R$, with the maximal function $Mf$ over $(x - r, x + r)$. Find $m(\{Mf > ${fr(T)}\})$ and the bound $\frac{3}{t}\int f$ for it with $t = ${fr(T)}$, to 3 decimal places.`, [[t`$m(\{Mf > t\})$`, v[0] / v[1], 0.001], ['Bound', (3 * h * a * T[1]) / T[0], 0.001]], [t`Inside the interval $Mf = ${h}$. At distance $s$ beyond an end the best $r$ is $s + ${a}$, with average $\frac{${h * a}}{2(s + ${a})}$`, low ? t`This is above $${fr(T)}$ for $s < ${fr(red(h * a * T[1] - 2 * a * T[0], 2 * T[0]))}$, on both sides` : t`This is at most $${fr(red(h, 2))}$, so it is never above $${fr(T)}$ outside`, t`The measure is $${fr(v)}$. The bound is $\frac{3 \cdot ${h * a}}{${fr(T)}}$`]); }],
  ] },
  { id: 'maximal-function-proofs', name: 'Prove bounds for the maximal function', lesson: '19.1', rungs: proofs([1700, 150], [1900, 160], weak, notint) },
  { id: 'averages-and-density', name: 'Averages and densities at a point', lesson: '19.2', rungs: [
    [1300, 110, (r) => { const a = int(r, -9, 9), b = int(r, -9, 9), c = int(r, -9, 9), k = int(r, -6, 6), m = int(r, 1, 6), x = int(r, 1, 6) * (r() < 0.5 ? -1 : 1), p = int(r, 1, 5), q = int(r, 1, 5); if (a === b || !k || p === q) return null; const v = red(p * a + q * b, p + q); return nums(t`Let $f(x) = ${a}${pm(k, `(x${pm(-x)})`)}$ for $x < ${x}$, $f(${x}) = ${c}$ and $f(x) = ${b}${pm(m, `(x${pm(-x)})^2`)}$ for $x > ${x}$. Find the limits for $r \to 0$ of the averages of $f$ over $(${x} - r, ${x} + r)$ and over $(${x} - ${co(p)}r, ${x} + ${co(q)}r)$.`, [['Symmetric', (a + b) / 2], ['Other, numerator', v[0]], ['Other, denominator', v[1]]], [t`Near $${x}$ the values are close to $${a}$ on the left and to $${b}$ on the right. The single value $${c}$ does not count`, t`Symmetric: $\frac{${a} + ${b < 0 ? `(${b})` : b}}{2}$`, t`Otherwise the sides have weights $${p}$ and $${q}$: $\frac{${p} \cdot ${a < 0 ? `(${a})` : a} + ${q} \cdot ${b < 0 ? `(${b})` : b}}{${p + q}}$`, 'The two limits differ, so this point is no Lebesgue point']); }],
    [1500, 120, (r) => { const ty = int(r, 0, 3), n = int(r, 2, 6), k = int(r, 1, 20), l = int(r, 1, 20); if (ty === 0) { const S = [20, 24, 30, 36, 40, 45, 50, 60, 72, 75, 80, 90, 100, 120, 135, 150], A = pick(r, S), g = int(r, 1, 3); if (A * g >= 360 || (A * g === 90 && r() < 0.7)) return null; return ratio(t`A set $E \subset \mathbb R^2$ consists of $${g}$ separate sector${g > 1 ? 's' : ''} with corner 0 and angle $${A}^\circ$${g > 1 ? ' each' : ''}, without the points of the parabola $y = ${co(k)}x^2$. Find the density of $E$ at 0.`, ...red(A * g, 360), [t`In a disc round 0 the share of a sector is its angle divided by $360^\circ$`, 'The parabola has area 0', t`$\frac{${A * g}}{360} = ${fr(red(A * g, 360))}$, for every radius`]); }
      if (ty === 1) { const s = range(n, () => int(r, 0, 1)); const c = s.filter(Boolean).length; if (c < 1 || (c === 2 && r() < 0.6)) return null; return ratio(t`In $\mathbb R^${n}$ let $E$ be the set of all $x$ with ${s.map((z, i) => (z ? t`$x_${i + 1} > ${co(k + i)}|x|^2$` : null)).filter(Boolean).join(', ')}. Find the density of $E$ at 0.`, 1, 2 ** c, [t`In a small ball $|x|^2$ is much smaller than $|x|$. So $E$ differs from the set with $x_i > 0$ only by a part whose share tends to 0`, t`Each of the $${c}$ condition${c > 1 ? 's' : ''} keeps half of the ball: $2^{-${c}}$`]); }
      if (ty === 2) { const lines = [[30, t`\frac{1}{\sqrt3}x`], [45, 'x'], [60, t`\sqrt3x`]], [A, up] = pick(r, lines), [B, down] = pick(r, lines), v = red(A + B, 360); if (A + B === 90 && r() < 0.6) return null; return ratio(t`Let $E$ be the set of all $(x, y)$ with $x > 0$ and $-${down} - ${co(l)}x^{${n}} < y < ${up} + ${co(k)}x^{${n}}$. Find its density at 0.`, ...v, [t`Close to 0 the powers $x^{${n}}$ are much smaller than $x$. They change the share of a small disc by an amount that tends to 0`, t`The line $y = ${up}$ rises at $${A}^\circ$, and $y = -${down}$ falls at $${B}^\circ$. So $E$ looks like a sector of $${A + B}^\circ$`, t`$\frac{${A + B}}{360} = ${fr(v)}$`]); }
      const w = int(r, 1, 5), z = w + int(r, 1, 6); if (z === 2 * w && r() < 0.8) return null; return ratio(t`In $\mathbb R^3$ let $E$ be the set of all $x \ne 0$ whose angle $\alpha$ with the first axis has $\cos\alpha > ${frac(w, z)}$, without the points with $|x| < ${co(k)}x_2^2$. Find its density at 0. A cone with half-angle $\beta$ cuts the share $\frac{1 - \cos\beta}{2}$ out of a ball.`, ...red(z - w, 2 * z), [t`$|x| < ${co(k)}x_2^2 \le ${co(k)}|x|^2$ is impossible near 0. So nothing is taken away there`, t`The share of the cone is $\frac12\left(1 - ${frac(w, z)}\right) = ${fr(red(z - w, 2 * z))}$ for every small ball`]); }],
    [1750, 130, (r) => { const q = int(r, 2, 12), e = int(r, 5, 48), d = int(r, 1, e - 1), c = red(d, e); if (d * q <= e) return null; const D = div2(sub2([1, 1], c), sub2([1, 1], [1, q])), lo = div2(D, mul2([q, 1], c)); return nums(t`Let $E = \bigcup_{k \ge 0}\left(${fr(c)} \cdot ${q}^{-k}, ${q}^{-k}\right)$. The quotient $\frac{m(E \cap (0, r))}{r}$ has a largest and a smallest limit value as $r \to 0$. Find both, to 4 decimal places.`, [['Largest', D[0] / D[1], 0.0001], ['Smallest', lo[0] / lo[1], 0.0001]], [t`At $r = ${q}^{-k}$ an interval has just ended. The sum is geometric: $\left(1 - ${fr(c)}\right)\frac{r}{1 - 1/${q}} = ${fr(D)}\,r$`, t`At $r = ${fr(c)} \cdot ${q}^{-k}$ a gap has just ended. The part below is $${fr(D)} \cdot ${q}^{-k - 1}$, so the quotient is $\frac{${fr(D)}}{${q} \cdot ${fr(c)}} = ${fr(lo)}$`, 'The two values differ, so $E$ has no density at 0. By the density theorem such points have measure 0']); }],
  ] },
  { id: 'lebesgue-density-proofs', name: 'Prove Lebesgue’s and the density theorem', lesson: '19.2', rungs: proofs([1700, 150], [1900, 160], leb, dens, full) },
  { id: 'shadow-sets', name: 'Shadow sets of the rising sun', lesson: '19.3', rungs: [
    [1350, 120, (r) => { const V = zig(r, 6, 9), [s, say] = shadow(V); if (s[1] === 1 && r() < 0.7) return null; return ratio(t`The graph of $G$ joins the points ${pts(V)} by straight lines. The shadow set consists of all $x$ with $G(y) > G(x)$ for some $y > x$. Find its length.`, ...s, ['Go from right to left, and remember the largest value seen so far. A point is in the shadow if it is below this value', t`A climbing piece lies in the shadow completely. Lengths: ${say.join(', ')}`, t`Together $${fr(s)}$`]); }],
    [1600, 140, (r) => { const c = int(r, 1, 4), V = [[0, int(r, 0, 5)]]; while (V.length < 6) V.push([V.at(-1)[0] + int(r, 1, 3), V.at(-1)[1] + int(r, 0, 9)]); const W = V.map(([x, y]) => [x, y - c * x]); if (W.some((w, i) => i && w[1] === W[i - 1][1])) return null; const [s, say] = shadow(W), tot = V.at(-1)[1] - V[0][1]; if (tot < c) return null; return nums(t`The graph of $F$ joins the points ${pts(V)} by straight lines. Let $G(x) = F(x) - ${co(c)}x$. Find the length of the shadow set of $G$ (all $x$ with $G(y) > G(x)$ for some $y > x$), and the bound $\frac{F(b) - F(a)}{${c}}$ for it, to 3 decimal places.`, [['Length', s[0] / s[1], 0.001], ['Bound', tot / c, 0.001]], [t`$G$ joins ${pts(W)}`, t`From right to left, with the largest value so far: ${say.join(', ')}`, t`The length is $${fr(s)}$. On each shadow interval $F$ climbs with a mean slope of at least $${c}$, and all climbs together are at most $${tot}$`]); }],
  ] },
  { id: 'rising-sun-proofs', name: 'Prove the rising sun lemma', lesson: '19.3', rungs: proofs([1700, 150], [1900, 160], rise, growth) },
  { id: 'monotone-differentiable-proofs', name: 'Prove monotone functions differentiable', lesson: '19.4', rungs: proofs([1800, 160], [2000, 170], agree, four, jumps) },
  { id: 'missing-climb', name: 'Climb without a derivative', lesson: '19.5', rungs: [
    [1450, 110, (r) => { const L = int(r, 1, 4), k = int(r, 1, 3), a = int(r, 1, 5), n = int(r, 1, 3), J = range(n, () => int(r, 1, 9)), at = sample(r, range(4 * L - 1, (i) => i + 1), n).sort((x, y) => x - y), c = int(r, 0, 9), P1 = a * L ** k, j = J.reduce((x, y) => x + y, 0); return nums(t`On $[0, ${L}]$ let $F$ be the sum of $${co(a)}x${k === 1 ? '' : `^${k}`}$${c ? t`, of $${cof(c)}C\left(${L === 1 ? 'x' : t`\frac{x}{${L}}`}\right)$ with the Cantor function $C$` : ''}, and of a step function that jumps up by ${J.map((x) => `$${x}$`).join(', ')} at $x = ${at.map((z) => frac(z, 4)).join(', ')}$. Find $\int_0${up(L)}F'$ and $F(${L}) - F(0)$.`, [[t`$\int F'$`, P1], ['Climb', P1 + j + c]], [t`Jumps${c ? ' and the Cantor function have' : ' have'} derivative 0 almost everywhere. So $F' = ${k === 1 ? a : `${a * k}x${k === 2 ? '' : `^${k - 1}`}`}$ almost everywhere`, t`$\int F' = ${P1}$`, t`The climb also counts the jumps, $${j}$${c ? t`, and the Cantor part, $${c}$` : ''}. The shortfall is $${j + c}$`]); }],
    [1650, 130, (r) => { const L = int(r, 2, 6), m = int(r, 1, L - 1), a = int(r, 1, 6), J = range(2, () => int(r, 1, 9) * (r() < 0.5 ? -1 : 1)), c = int(r, 1, 9) * (r() < 0.5 ? -1 : 1), s = a * (m * m + (L - m) ** 2), end = a * ((L - m) ** 2 - m * m) + J[0] + J[1] + c; return nums(t`On $[0, ${L}]$ let $F(x) = ${cof(a)}(x - ${m})^2 ${c < 0 ? '-' : '+'} ${cof(Math.abs(c))}C(\frac{x}{${L}}) + s(x)$ with the Cantor function $C$ and a step function $s$ that jumps by $${J[0]}$ and by $${J[1]}$ at two inner points, with $s$ between its one-sided limits there. Find $\int|F'|$, the variation of $F$, and $F(${L}) - F(0)$.`, [[t`$\int|F'|$`, s], ['Variation', s + Math.abs(J[0]) + Math.abs(J[1]) + Math.abs(c)], [t`$F(${L}) - F(0)$`, end]], [t`$F' = ${2 * a}(x - ${m})$ almost everywhere, so $\int|F'| = ${a * m * m} + ${a * (L - m) ** 2}$`, t`The variation adds the sizes of the jumps and of the Cantor part: the three parts sit on sets that do not disturb each other`, t`For the difference of the end values signs count: $${a * ((L - m) ** 2 - m * m)}${pm(J[0])}${pm(J[1])}${pm(c)}$`]); }],
  ] },
  { id: 'derivative-integral-proofs', name: 'Prove the bound for the derivative', lesson: '19.5', rungs: proofs([1700, 150], [1900, 160], fatou, bvd) },
  { id: 'absolute-continuity', name: 'Absolutely continuous or not', lesson: '19.6', rungs: [
    [1500, 120, (r) => { const a = int(r, 1, 6), b = a - pick(r, [-2, -1, 0, 1, 1, 1, 2, 3]), c = int(r, 1, 9), k = int(r, 2, 9); if (b < 1) return null; const W = [['continuously differentiable on $[0, 1]$', a > b + 1, a > b + 1 ? t`$F'(x) \to 0 = F'(0)$` : a > 1 ? t`$F'$ exists everywhere, but it has no limit at 0` : t`$F'(0)$ does not exist`], ['continuous', true, t`$F(x) \to 0 = F(0)$ for $x \to 0$`], ['of bounded variation', a > b, a > b ? t`the waves have heights like $n^{-${frac(a, b)}}$, with finite sum` : t`the waves have heights like $n^{-${frac(a, b)}}$, with infinite sum`], ['absolutely continuous', a > b, a > b ? t`$F'$ is integrable, as it grows at most like $x^{${a - b - 1}}$` : 'it does not even have bounded variation'], ['Lipschitz', a >= b + 1, a >= b + 1 ? t`$F'$ is bounded, as $${a} \ge ${b} + 1$` : t`$F'$ is unbounded near 0`], ['differentiable at 0', a > 1, a > 1 ? t`$\frac{F(x)}{x} \to 0$` : t`$\frac{F(x)}{x}$ keeps swinging`]]; return letters(r, t`On $[0, 1]$ let $F(x) = ${wave(a, b, c)}$ for $x > 0$, and $F(0) = 0$. Which properties does $${k === 2 ? 'F' : `F + ${k}`}$ have?`, sample(r, W, 4), t`Lipschitz implies absolutely continuous, and this implies bounded variation.`, { head: 'Property' }); }],
    [1650, 120, (r) => { const c = int(r, 2, 9), a = int(r, 2, 6), b = int(r, 2, 6), n = int(r, 2, 6), R = [[t`$${c}\sqrt[${n}]{x}$`, true, 'it is the integral of an integrable derivative'], [t`$${c}C(x)$ with the Cantor function $C$`, false, 'it climbs with derivative 0 almost everywhere'], [t`$|\sin ${c}x|$`, true, t`it is Lipschitz, with constant $${c}$`], [t`$${c}x + ${a}$ for $x < \frac{1}{${b}}$, $${c}x$ for $x \ge \frac{1}{${b}}$`, false, 'it has a jump'], [t`$x + ${c}C(x)$ with the Cantor function $C$`, false, 'the Cantor part is left over in the formula'], [t`$x\sin\frac{${c}}{x}$, 0 at 0`, false, 'it has infinite variation'], [t`$x^2\sin\frac{${c}}{x}$, 0 at 0`, true, 'its derivative is bounded'], [t`$x^2\sin\frac{${c}}{x^2}$, 0 at 0`, false, 'its waves have heights like the harmonic series'], [t`$\int_0^x h$ with $h = \frac{${c}}{\sqrt[${n}]{s}}$`, true, t`$h$ is integrable`], [t`$C(x)^2 - ${c}$ with the Cantor function $C$`, false, 'it climbs with derivative 0 almost everywhere'], [t`the distance of $x$ to the Cantor set, times $${c}$`, true, 'distances are Lipschitz'], [t`$x^{${a}}\ln x$, 0 at 0`, true, 'the derivative is bounded']]; return letters(r, 'Which functions $F$ on $[0, 1]$ satisfy $F(x) = F(0) + \\int_0^xF\'$ for all $x$, with integrable $F\'$?', blend(r, R, 4), 'These are exactly the absolutely continuous functions.', { head: '$F(x)$' }); }],
    [1800, 130, (r) => { if (r() < 0.4) { const c = int(r, 1, 12), k = int(r, 2, 4), p = int(r, 1, 6), q = int(r, 2, 9); if (p >= c * q) return null; const v = red(p ** k, (c * q) ** k); if (v[1] > 99999) return null; return ratio(t`Let $F(x) = ${cof(c)}${k === 2 ? t`\sqrt x` : t`\sqrt[${k}]{x}`}$ on $[0, 1]$ and $\varepsilon = ${frac(p, q)}$. Find the largest $\delta$ such that $\sum|F(y_i) - F(x_i)| \le \varepsilon$ for all disjoint intervals $(x_i, y_i)$ of total length at most $\delta$.`, ...v, [t`$F' > 0$ is largest near 0. So intervals of total length $\delta$ do most when they fill $(0, \delta)$`, t`Then the sum is $F(\delta) = ${cof(c)}\delta^{1/${k}}$`, t`$${co(c)}\delta^{1/${k}} = ${frac(p, q)}$ gives $\delta = ${fr(v)}$`]); }
      const n = 3, S = sample(r, range(12, (i) => i + 1), n), W = range(n, () => int(r, 1, 4)), o = [0, 1, 2].sort((i, j) => S[j] - S[i]), E = int(r, 1, 20), sg = S.map(() => (r() < 0.5 ? -1 : 1)); let left = E, d = [0, 1]; const say = []; for (const i of o) { const use = Math.min(left, S[i] * W[i]); if (use > 0) { d = add2(d, red(use, S[i])); say.push(t`slope $${S[i]}$: length $${frac(use, S[i])}$ for a sum of $${use}$`); left -= use; } } if (E >= S[0] * W[0] + S[1] * W[1] + S[2] * W[2]) return null; const X = [0, W[0], W[0] + W[1], W[0] + W[1] + W[2]]; return ratio(t`On $[0, ${X[3]}]$ let $F$ be continuous with slope $${S[0] * sg[0]}$ on $${span(X[0], X[1])}$, $${S[1] * sg[1]}$ on $${span(X[1], X[2])}$ and $${S[2] * sg[2]}$ on $${span(X[2], X[3])}$. Find the largest $\delta$ such that $\sum|F(y_i) - F(x_i)| \le ${E}$ for all disjoint intervals of total length at most $\delta$.`, ...d, ['The sum grows fastest where $|F\'|$ is largest. So the worst intervals use the steepest parts first', say.join(', then '), t`Together $\delta = ${fr(d)}$`]); }],
  ] },
  { id: 'absolute-continuity-proofs', name: 'Prove facts on absolute continuity', lesson: '19.6', rungs: proofs([1700, 150], [1900, 160], acbv, nullmap) },
  { id: 'variation-as-integral', name: 'The fundamental theorem at work', lesson: '19.7', rungs: [
    [1500, 120, (r) => { const a = int(r, 1, 6), p = int(r, -4, 3), q = p + int(r, 1, 4), c = pick(r, [1, 2, 3]) * 6, lo = p - int(r, 0, 3), hi = q + int(r, 0, 3), F = (x) => (c / 6) * (2 * x ** 3 - 3 * (p + q) * x * x + 6 * p * q * x); void a; if (lo === p && hi === q) return null; const S = [lo, p, q, hi], V = Math.abs(F(p) - F(lo)) + Math.abs(F(q) - F(p)) + Math.abs(F(hi) - F(q)); return nums(t`Let $F(x) = ${a} + \int_{${lo}}^x ${c}(s${pm(-p)})(s${pm(-q)})\,ds$ on $[${lo}, ${hi}]$. Find $F(${hi})$ and the variation of $F$.`.replace(/\(s\)/g, 's'), [[t`$F(${hi})$`, a + F(hi) - F(lo)], ['Variation', V]], [t`$F$ is absolutely continuous, so its variation is $\int|F'|$`, t`An antiderivative of $F'$ is $${c / 3 === 1 ? '' : c / 3}x^3${pm((-c * (p + q)) / 2, 'x^2')}${pm(c * p * q, 'x')}$. $F'$ changes its sign at $${p}$ and $${q}$`, t`Changes: ${range(3, (i) => `$${F(S[i + 1]) - F(S[i])}$`).join(', ')}. Their sum gives $F(${hi}) - ${a}$, the sum of their sizes gives the variation`]); }],
    [1700, 130, (r) => { const n = int(r, 1, 9), c = int(r, 1, 9), k = int(r, 1, 6), x0 = int(r, 1, 6), a = int(r, 1, 5), b = int(r, 1, 5), ty = int(r, 0, 1), d = int(r, 1, 9); if (ty) { const m = int(r, 2, 4), x1 = int(r, 1, 3), v = red(a * m * x1 ** (m - 1) * c, a * x1 ** m + b); return nums(t`For $x > 0$ let $H(x) = \int_0^{${co(a)}x^${m} + ${b}}f$, where $f(s) = \frac{${c}}{s}$ for irrational $s > 1$, and $f(s) = ${d}$ for all other $s$. Then $H'(${x1})$ exists. Find it in lowest terms.`, [['Numerator', v[0]], ['Denominator', v[1]]], [t`Rational numbers have measure 0. So for $s > 1$ the integral does not see them, and $\int_0^y f$ has derivative $\frac{${c}}{y}$ for $y > 1$`, t`Chain rule: $H'(x) = \frac{${c}}{${co(a)}x^${m} + ${b}} \cdot ${a * m}x${m === 2 ? '' : `^${m - 1}`}$`, t`At $x = ${x1}$ this is $${fr(v)}$`]); } if (c === d) return null; const v = red(c * n + d * k, n + k); return ratio(t`Let $f = ${c}$ on a set $A \subset \mathbb R$ and $f = ${d}$ outside. For small $h > 0$ let $A$ fill the share $\frac{${n}}{${n + k}}$ of $(${x0}, ${x0} + h)$ in the limit $h \to 0$, and let $F(x) = \int_0^xf$. Find the derivative of $F$ at $${x0}$ from the right.`, ...v, [t`$\frac{F(${x0} + h) - F(${x0})}{h}$ is the average of $f$ over $(${x0}, ${x0} + h)$`, t`It tends to $${c} \cdot \frac{${n}}{${n + k}} + ${d} \cdot \frac{${k}}{${n + k}} = ${fr(v)}$`, 'This is neither value of $f$. By Lebesgue’s theorem it happens only on a set of measure 0']); }],
  ] },
  { id: 'fundamental-theorem-proofs', name: 'Prove the fundamental theorem', lesson: '19.7', rungs: proofs([1800, 160], [2000, 170], deriv, zero, ftc) },
  { id: 'signed-measures', name: 'Split signed measures', lesson: '19.8', rungs: [
    [1450, 120, (r) => { const L = int(r, 2, 8), a = int(r, 1, L - 1), c = 2 * int(r, 1, 5) * (r() < 0.5 ? -1 : 1), A = [int(r, 1, 9) * (r() < 0.5 ? -1 : 1), int(r, 1, 9) * (r() < 0.5 ? -1 : 1)], left = (c * -a * a) / 2, right = (c * (L - a) ** 2) / 2, all = [left, right, ...A], P1 = all.filter((x) => x > 0).reduce((x, y) => x + y, 0), M = -all.filter((x) => x < 0).reduce((x, y) => x + y, 0); return nums(t`On $[0, ${L}]$ let $\nu$ have the density $${c === 1 ? '' : c}(x - ${a})$, and in addition the point masses $${A[0]}$ at $0$ and $${A[1]}$ at $${L}$. Find $\nu^+([0, ${L}])$, $\nu^-([0, ${L}])$ and the total variation $|\nu|([0, ${L}])$.`, [[t`$\nu^+$`, P1], [t`$\nu^-$`, M], [t`$|\nu|$`, P1 + M]], [t`The density changes its sign at $${a}$. Its parts have masses $${left}$ and $${right}$`, t`Single points do not matter for the density. So each point mass goes to the side of its own sign`, t`Positive masses: $${P1}$. Negative masses: $${M}$ in size. $|\nu|$ is the sum of the two`]); }],
    [1650, 130, (r) => { const n = int(r, 4, 5), W = range(n, () => int(r, 1, 6)), D = range(n, () => int(r, 1, 9) * (r() < 0.5 ? -1 : 1)); if (D.every((d) => d > 0) || D.every((d) => d < 0)) return null; const M = D.map((d, i) => d * W[i]), up = M.filter((x) => x > 0).reduce((x, y) => x + y, 0), dn = -M.filter((x) => x < 0).reduce((x, y) => x + y, 0), a = int(r, 2, 6), b = int(r, 1, 5); let x = 0; const S = W.map((w) => { x += w; return x; }); return nums(t`On $[0, ${x}]$ let $\nu$ have density ${D.map((d, i) => t`$${d}$ up to $${S[i]}$`).join(', then ')}. Find the largest $\nu(E)$ over all $E$, the smallest, and the largest $\int f\,d\nu$ over all measurable $f$ with $-${b} \le f \le ${a}$.`, [['Largest', up], ['Smallest', -dn], [t`Largest $\int f\,d\nu$`, a * up + b * dn]], [t`The masses of the parts are ${M.map((m) => `$${m}$`).join(', ')}`, t`The largest value takes the positive parts only, $\nu^+ = ${up}$. The smallest takes the negative ones, $-\nu^- = -${dn}$`, t`The best $f$ is $${a}$ on the positive part and $-${b}$ on the negative one: $${a} \cdot ${up} + ${b} \cdot ${dn}$`]); }],
  ] },
  { id: 'signed-measure-proofs', name: 'Prove Hahn’s and Jordan’s theorems', lesson: '19.8', rungs: proofs([1750, 150], [1950, 160], bounded, hahn, jordan) },
  { id: 'densities-of-measures', name: 'Densities and singular parts', lesson: '19.9', rungs: [
    [1500, 120, (r) => { const L = int(r, 1, 4), a = 2 * int(r, 1, 4), b = int(r, 0, 5), c = int(r, 1, 9), J = [int(r, 1, 9), int(r, 1, 9)], x0 = int(r, 1, 2 * L - 1), ac = (a / 2) * L * L + b * L; return nums(t`The measure $\mu$ on $[0, ${L}]$ has $\mu([0, x]) = ${a / 2 === 1 ? '' : a / 2}x^2${pm(b, 'x')} + ${cof(c)}C(${L === 1 ? 'x' : t`\frac{x}{${L}}`}) + s(x)$, where $C$ is the Cantor function and $s$ jumps by $${J[0]}$ at $0$ and by $${J[1]}$ at $${frac(x0, 2)}$. Split $\mu$ into a part with density, point masses, and a singular part without point masses. Find the three masses.`, [['With density', ac], ['Point masses', J[0] + J[1]], ['Singular without points', c]], [t`The first part has density $${a}x${pm(b)}$ and mass $${a / 2} \cdot ${L}^2 + ${b} \cdot ${L}$`.replace(/ \+ 0 \\cdot \d/, ''), 'The jumps are point masses', t`The Cantor part has no point masses, but it lives on a set of measure 0. So it has no density. Its mass is $${c}$`]); }],
    [1700, 130, (r) => { const L = int(r, 2, 6), a = int(r, 1, 9), b = int(r, 0, 9), c = int(r, 1, 9), d = int(r, 1, 9), x0 = int(r, 1, L - 1), y0 = int(r, 0, L), J = [int(r, 1, 9), int(r, 1, 9)], k = int(r, 1, 2); if (y0 === x0) return null; const v = div2([a * x0 ** k + b, 1], [c * x0 + d, 1]), w = red(J[0], J[1]); return nums(t`On $[0, ${L}]$ let $\mu$ have density $${co(c)}x + ${d}$ and a point mass $${J[1]}$ at $${y0}$. Let $\nu$ have density $${co(a)}x${k === 1 ? '' : '^2'}${pm(b)}$ and a point mass $${J[0]}$ at $${y0}$. Find $\frac{d\nu}{d\mu}$ at $x = ${x0}$, where it is continuous, and at $x = ${y0}$, to 4 decimal places.`, [[`At $${x0}$`, v[0] / v[1], 0.0001], [`At $${y0}$`, w[0] / w[1], 0.0001]], [t`Away from $${y0}$ divide the densities: $\frac{${co(a)}x${k === 1 ? '' : '^2'}${pm(b)}}{${co(c)}x + ${d}}$, at $${x0}$ this is $${fr(v)}$`, t`At the point $${y0}$ only the point masses count: $\nu(\{${y0}\}) = g(${y0})\,\mu(\{${y0}\})$, so $g(${y0}) = ${fr(w)}$`, 'For $\\mu$ this single point is not a set of measure 0, so the value there matters']); }],
    [1850, 130, (r) => { const c = int(r, 2, 12), d = int(r, 2, 9), R = [[t`$\nu$ length, $\mu$ with density $${c}x$`, true, t`$\frac{1}{${c}x}$ is the density. It is 0 or infinite only at one point`], [t`$\nu$ length, $\mu$ the number of points`, false, t`$\nu \ll \mu$, but $\mu$ is not sigma-finite and there is no density`], [t`$\nu$ the Cantor measure, $\mu$ length`, false, 'the Cantor set has length 0, but Cantor measure 1'], [t`$\nu$ with $\nu([0, x]) = ${c}\sqrt x$, $\mu$ length`, true, t`the density is $\frac{${c}}{2\sqrt x}$`], [t`$\nu$ length on $[0, \frac{1}{${c}}]$, $\mu$ length`, true, 'the density is an indicator'], [t`$\nu$ length, $\mu$ length on $[0, \frac{1}{${c}}]$ only`, false, t`$(\frac{1}{${c}}, 1]$ has $\mu$-measure 0, but positive length`], [t`$\nu$ a point mass $${c}$ at $\frac{1}{${d}}$, $\mu$ length`, false, 'a single point has length 0'], [t`$\nu$ a point mass $${c}$ at $\frac{1}{${d}}$, $\mu$ length plus the same point mass`, true, t`the density is 1 at $\frac{1}{${d}}$ and 0 elsewhere`], [t`$\nu$ the Cantor measure, $\mu$ length plus $${c}$ times the Cantor measure`, true, t`the density is $\frac{1}{${c}}$ on the Cantor set and 0 elsewhere`], [t`$\nu$ the image of length under $x^${d}$, $\mu$ length`, true, t`$\nu([0, y]) = y^{1/${d}}$ is absolutely continuous`], [t`$\nu$ the image of length under the Cantor function, $\mu$ length`, false, 'the gaps are sent to single points, which get positive mass']]; return letters(r, 'All measures live on $[0, 1]$. For which pairs is there a density $\\frac{d\\nu}{d\\mu}$?', blend(r, R, 4), 'For sigma-finite measures a density exists exactly when $\\mu(E) = 0$ implies $\\nu(E) = 0$.', { head: 'Measures' }); }],
  ] },
  { id: 'radon-nikodym-proofs', name: 'Prove the Radon-Nikodym theorem', lesson: '19.9', rungs: proofs([1800, 160], [2000, 170], rn, uniq, sing) },
  { id: 'differentiation-hard', name: 'Hard problems on derivatives', lesson: '19.10', rungs: [
    [1950, 150, (r) => { const p = int(r, 1, 9), q = int(r, 1, 6), m = int(r, 1, 6), c = int(r, 2, 9), b = red(p, q), bt = fr(b); return nums(t`On $[0, 1]$ let $F_a(x) = ${c}x^{${co(m)}a}\sin(x^{-b})$ with $b = ${bt}$, $F_a(0) = 0$ and $a > 0$. $F_a$ is differentiable at 0 exactly for $a > a_1$, absolutely continuous exactly for $a > a_2$, and Lipschitz exactly for $a \ge a_3$. Find the three numbers, to 4 decimal places.`, [['$a_1$', 1 / m, 0.0001], ['$a_2$', p / q / m, 0.0001], ['$a_3$', (p / q + 1) / m, 0.0001]], [t`$\frac{F_a(x)}{x} = ${c}x^{${co(m)}a - 1}\sin(\cdots)$ tends to 0 exactly for $${co(m)}a > 1$`, t`The $n$th wave has height about $n^{-${co(m)}a/b}$. The sum is finite exactly for $${co(m)}a > b$. Then $F_a'$ is integrable, and $F_a$ is absolutely continuous`, t`$F_a'$ behaves like $x^{${co(m)}a - b - 1}\cos(\cdots)$, which is bounded exactly for $${co(m)}a \ge b + 1$`]); }],
    [2050, 160, (r) => { const p = int(r, 2, 6), q = int(r, 2, 6), H = p * q * int(r, 1, 2), a = int(r, 1, 6), b = int(r, 0, 9), y = p * q === H ? int(r, 1, H - 1) : int(r, 1, H - 1); if (p === q) return null; const x1 = [y, p], x2 = add2([H, p], [H - y, q]), h = (x) => add2(mul2([a, 1], x), [b, 1]), N = add2(mul2(h(x1), [1, p]), mul2(h(x2), [1, q])), D = add2([1, p], [1, q]), v = div2(N, D), e = add2([H, p], [H, q]); if (v[1] > 9999) return null; return ratio(t`The map $\phi$ on $[0, ${fr(e)}]$ climbs with slope $${p}$ from 0 to $${H}$, and then falls with slope $-${q}$ back to 0. Let $\mu$ be the image of length, and $\nu$ the image of the measure with density $${co(a)}x${pm(b)}$. Find $\frac{d\nu}{d\mu}$ at $y = ${y}$.`, ...v, [t`$\phi(x) = ${y}$ at $x = ${fr(x1)}$ and at $x = ${fr(x2)}$. A short interval round $${y}$ has preimages with $\frac{1}{${p}}$ and $\frac{1}{${q}}$ of its length`, t`$\mu$ has density $\frac{1}{${p}} + \frac{1}{${q}} = ${fr(D)}$ there`, t`$\nu$ has density $\frac{1}{${p}} \cdot ${fr(h(x1))} + \frac{1}{${q}} \cdot ${fr(h(x2))} = ${fr(N)}$`, t`The quotient is $${fr(v)}$, a mean of the two values with weights`]); }],
    [2150, 160, (r) => { const L = int(r, 4, 30), M = int(r, 4, 30), a = int(r, 1, L), b = int(r, 1, M), d = L - a + M - b; if (d < 1 || d >= Math.min(L, M) || (a === L && b === M)) return null; return nums(t`Let $A \subset [0, ${L}]$ and $B \subset [0, ${M}]$ be measurable with $m(A) = ${a}$ and $m(B) = ${b}$. Every $s$ with $s_1 < s < s_2$ is certainly a sum $x + y$ with $x \in A$, $y \in B$. Find the smallest $s_1$ and the largest $s_2$ for which this is always true.`, [['$s_1$', d], ['$s_2$', L + M - d]], [t`$s = x + y$ means that $A$ and the mirror image $s - B \subset [s - ${M}, s]$ have a common point`, t`Inside the common part $J$ of $[0, ${L}]$ and $[s - ${M}, s]$ the set $A$ misses at most $${L - a}$, and $s - B$ at most $${M - b}$. So they meet if $J$ is longer than $${d}$`, t`$J$ has length $\min(s, ${Math.min(L, M)}, ${L + M} - s)$. This is above $${d}$ for $${d} < s < ${L + M - d}$`, t`At $s = ${d}$ it can fail: let the missing parts of $A$ and of $s - B$ fill $J = [0, ${d}]$, up to single points`]); }],
  ] },
  { id: 'differentiation-hard-proofs', name: 'Prove hard facts on derivatives', lesson: '19.10', rungs: proofs([1950, 170], [2150, 180], strict, sumset, swap) },
  ...more19,
]);
void round;
