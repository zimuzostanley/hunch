// Chapter 3: the proofs about curvature of surfaces. The unit normal is n here, as L, M, N are the second form.
import { P, t } from './lib.js';
const U = 'u:u|s|x|p v:v|t|y|q', N = 'n:n|\\nu|m', S = `\\sigma ${U} ${N}`;

export const selfAdjoint = P(`! \\sigma u:u|s|x|p ${N} v:v|b|y w`, t`
C The shape operator $S = -dn$ of a surface with unit normal $n$ is self-adjoint: $S(v) \cdot w = v \cdot S(w)$ for tangent vectors $v, w$.
> $n \cdot n = 1$, so $n_u \cdot n = n_v \cdot n = 0$, and $S$ sends tangent vectors to tangent vectors.
> $n \cdot \sigma_u = 0$ and $n \cdot \sigma_v = 0$ on the whole patch.
> Differentiate the first in $v$ and the second in $u$: $n_v \cdot \sigma_u = -n \cdot \sigma_{uv}$ and $n_u \cdot \sigma_v = -n \cdot \sigma_{vu}$.
> As $\sigma_{uv} = \sigma_{vu}$, this gives $S(\sigma_v) \cdot \sigma_u = S(\sigma_u) \cdot \sigma_v$.
> Both sides of the claim are linear in each vector, so it is enough to know it for the basis $\sigma_u, \sigma_v$.
n - - 2 3 1,4
x3 Differentiate the first in $v$ and the second in $u$: $n_v \cdot \sigma_u = n \cdot \sigma_{uv}$ and $n_u \cdot \sigma_v = -n \cdot \sigma_{vu}$. ;; The two terms of the product rule add up to 0, so each is minus the other ;; Both equations have a minus sign: $n_v \cdot \sigma_u = -n \cdot \sigma_{uv}$.
F $u$ $s$ $x$ $p$
x1 $n \cdot n = 1$, so $n_u = n_v = 0$, and $S$ sends tangent vectors to tangent vectors. ;; A vector of constant length can still turn ;; Its derivative is perpendicular to it, so it is tangent to the surface.
x5 $\sigma_u, \sigma_v$ are perpendicular unit vectors, so the matrix of $S$ in them is symmetric and the claim follows. ;; Patch vectors are seldom perpendicular unit vectors, and the matrix of $S$ in them need not be symmetric ;; Linearity in each vector is what carries the claim over.
u4 that second derivatives do not depend on the order
T The symmetry of $S$ is the symmetry $\sigma_{uv} = \sigma_{vu}$ in disguise. So there are real principal curvatures and perpendicular principal directions.`);
export const meusnier = P(`! \\gamma v s ${N} p`, t`
F $s$
C All unit speed curves in a surface with the same velocity $v$ at $p$ have the same normal curvature $\gamma'' \cdot n = S(v) \cdot v$ there.
> $\gamma'(s) \cdot n(\gamma(s)) = 0$ for every $s$, as $\gamma'$ is tangent to the surface.
> Differentiate: $\gamma'' \cdot n + \gamma' \cdot \frac{d}{ds}n(\gamma(s)) = 0$.
> By the chain rule $\frac{d}{ds}n(\gamma(s)) = dn(\gamma') = -S(\gamma')$.
> So $\gamma'' \cdot n = S(\gamma') \cdot \gamma'$, which at $p$ depends only on $v$.
n - 1 - 2,3
x1 $\gamma''(s) \cdot n(\gamma(s)) = 0$ for every $s$, as the curve stays in the surface. ;; The acceleration of a curve in a sphere points inwards, not along the surface ;; It is the velocity that is tangent.
x2 Differentiate: $\gamma'' \cdot n = 0$, because $n$ is constant along the curve. ;; The normal turns as the point moves, and this turning is what curvature measures ;; The product rule has a second term.
x4 So $\gamma'' \cdot n = S(\gamma') \cdot \gamma'$, which is the curvature of $\gamma$, so all these curves have the same curvature. ;; $\gamma''$ also has a part along the surface, which can be anything ;; Only the part of $\gamma''$ along $n$ is fixed: $\kappa\cos\phi$, with $\phi$ the angle between the curve's normal and $n$.
u3 the definition of $S$
T The surface forces a curve to bend towards the normal by a fixed amount. Bending sideways is free.`);
export const euler = P('! e:e|a|b|w v \\theta:\\theta|\\phi|\\alpha \\kappa:\\kappa|k', t`
C Let $e_1, e_2$ be perpendicular unit vectors with $S(e_i) = \kappa_ie_i$. The normal curvature along $v = \cos\theta\,e_1 + \sin\theta\,e_2$ is $\kappa_1\cos^2\theta + \kappa_2\sin^2\theta$.
> The normal curvature in the direction of the unit vector $v$ is $S(v) \cdot v$.
> $S$ is linear, so $S(v) = \kappa_1\cos\theta\,e_1 + \kappa_2\sin\theta\,e_2$.
> Multiply by $v$. As $e_1 \cdot e_2 = 0$ the mixed terms vanish, and $\kappa_1\cos^2\theta + \kappa_2\sin^2\theta$ is left.
> This is an average of $\kappa_1$ and $\kappa_2$ with weights that add up to 1, so $\kappa_1$ and $\kappa_2$ are the extreme values.
n - - 1,2 3
x2 $S$ is linear, so $S(v) = (\kappa_1\cos\theta + \kappa_2\sin\theta)\,v$. ;; Each part of $v$ is stretched by its own factor, so $S(v)$ is seldom a multiple of $v$ ;; Stretch the part along $e_1$ by $\kappa_1$ and the part along $e_2$ by $\kappa_2$.
x3 Multiply by $v$. As $e_1 \cdot e_2 = 0$ the mixed terms vanish, and $\kappa_1\cos\theta + \kappa_2\sin\theta$ is left. ;; $v$ brings in its own factors $\cos\theta$ and $\sin\theta$ ;; So the cosine and the sine are squared.
x4 This is an average of $\kappa_1$ and $\kappa_2$ with weights that add up to 1, so its mean over all directions is 0. ;; The mean over all directions is $\frac{\kappa_1 + \kappa_2}{2}$, which need not be 0 ;; An average lies between the two numbers, so they are the extremes.
u3 that the principal directions are perpendicular
T Two numbers and an angle give the curvature in every direction.`);
export const formulas = P(`! \\sigma u:u|s|x|p v:v|t|y|q A:A|B|P|T`, t`
C $K = \det S = \frac{LN - M^2}{EG - F^2}$ and $H = \frac12\text{tr}\,S = \frac{EN - 2FM + GL}{2(EG - F^2)}$.
> Let $A = \begin{pmatrix} a & c \\ b & d \end{pmatrix}$ be the matrix of $S$ in the basis $\sigma_u, \sigma_v$: $S(\sigma_u) = a\sigma_u + b\sigma_v$, $S(\sigma_v) = c\sigma_u + d\sigma_v$.
> Take products with $\sigma_u$ and $\sigma_v$: $L = aE + bF$, $M = aF + bG = cE + dF$, $N = cF + dG$.
> In matrices $\begin{pmatrix} L & M \\ M & N \end{pmatrix} = \begin{pmatrix} E & F \\ F & G \end{pmatrix}A$.
> Determinants multiply, so $LN - M^2 = (EG - F^2)K$.
> And $A = \frac{1}{EG - F^2}\begin{pmatrix} G & -F \\ -F & E \end{pmatrix}\begin{pmatrix} L & M \\ M & N \end{pmatrix}$, whose trace is $\frac{GL - 2FM + EN}{EG - F^2}$.
n - 1 2 3 3
x2 Take products with $\sigma_u$ and $\sigma_v$: $L = a$, $M = b = c$, $N = d$. ;; That needs $\sigma_u, \sigma_v$ to be perpendicular unit vectors ;; The products bring in $E, F, G$.
x4 Determinants multiply, so $K = (EG - F^2)(LN - M^2)$. ;; $S$ is found by dividing by the first form, not by multiplying ;; $LN - M^2 = (EG - F^2)\det A$.
x5 And $A = \begin{pmatrix} L & M \\ M & N \end{pmatrix}$ up to the factor $\frac{1}{EG - F^2}$, so its trace is $\frac{L + N}{EG - F^2}$. ;; The inverse of the first matrix is more than a factor ;; It swaps $E$ and $G$ and puts minus signs on $F$.
u4 that determinants multiply
T $S$ is the second form divided by the first, in the sense of matrices.`);
export const position = P(`! \\sigma p:p|q|a h:h|f|g ${N} u:u|s|x v:v|t|y`, t`
C If $K(p) > 0$ the surface near $p$ lies on one side of its tangent plane at $p$. If $K(p) < 0$ it has points on both sides as near to $p$ as you like.
> Let $h(u, v) = (\sigma(u, v) - p) \cdot n(p)$ be the signed height above the tangent plane, with $p = \sigma(0, 0)$.
> $h = 0$ and $h_u = h_v = 0$ at $(0, 0)$, as $\sigma_u$ and $\sigma_v$ are perpendicular to $n(p)$.
> The second derivatives there are $L, M, N$, so $h = \frac12(Lu^2 + 2Muv + Nv^2) + o(u^2 + v^2)$.
> $K$ has the sign of $LN - M^2$, as $EG - F^2 > 0$.
> If $K(p) > 0$, then $LN - M^2 > 0$ and the quadratic form is definite, so $h$ has one sign near $(0, 0)$ except at $(0, 0)$ itself.
> If $K(p) < 0$, then $LN - M^2 < 0$ and the form takes both signs, along two lines through $(0, 0)$, and $h$ does too.
n - 1 1,2 - 3,4 3,4
F $L$ $M$ $N$
x5 If $K(p) > 0$, then $L$ and $N$ are positive, so $h > 0$ near $(0, 0)$ except at $(0, 0)$ itself. ;; $L$ and $N$ can both be negative, and then the surface lies below the plane ;; They have the same sign. The form is definite, on one side or the other.
x3 The second derivatives there are $E, F, G$, so $h = \frac12(Eu^2 + 2Fuv + Gv^2) + o(u^2 + v^2)$. ;; $E, F, G$ come from first derivatives and know nothing about the height ;; $h_{uu} = \sigma_{uu} \cdot n = L$, and so on.
x6 If $K(p) \le 0$, the form takes both signs, along two lines through $(0, 0)$, and $h$ does too. ;; When $LN - M^2 = 0$ the second derivatives do not decide, as on a cylinder ;; Both signs are forced only when $LN - M^2 < 0$.
u3 Taylor's formula
T For $K = 0$ nothing follows: a plane, a cylinder and a monkey saddle all have points with $K = 0$.`);
export const umbilic = P(`! ${S} a:a|b|c \\lambda`, t`
C If every point of a connected surface is umbilic, that is $S = \lambda\,\text{id}$ at every point, the surface lies in a plane or a sphere.
> On a connected patch $n_u = -\lambda\sigma_u$ and $n_v = -\lambda\sigma_v$ with a smooth function $\lambda$.
> Differentiate the first in $v$, the second in $u$, and subtract: $\lambda_v\sigma_u - \lambda_u\sigma_v = 0$.
> $\sigma_u$ and $\sigma_v$ are independent, so $\lambda_u = \lambda_v = 0$ and $\lambda$ is constant.
> If $\lambda = 0$, then $n$ is constant and $(\sigma \cdot n)_u = (\sigma \cdot n)_v = 0$: the patch lies in a plane.
> If $\lambda \ne 0$, then $\sigma + \frac1\lambda n$ has derivatives 0. It is a fixed point $a$, and $|\sigma - a| = \frac{1}{|\lambda|}$: the patch lies in a sphere.
> Patches that overlap lie in the same plane or sphere, so by connectedness the whole surface does.
n - 1 2 3 3 4,5
x3 $\sigma_u$ and $\sigma_v$ are independent, so $\lambda_u = \lambda_v$, and $\lambda$ can still change along the patch. ;; Independent vectors have a combination equal to 0 only when both coefficients are 0 ;; So $\lambda_u = \lambda_v = 0$.
x5 If $\lambda \ne 0$, then $\sigma + \lambda n$ has derivatives 0. It is a fixed point $a$, and $|\sigma - a| = |\lambda|$: the patch lies in a sphere. ;; $(\lambda n)_u = -\lambda^2\sigma_u$, which does not cancel $\sigma_u$ ;; Divide: $\left(\frac1\lambda n\right)_u = -\sigma_u$. A sphere of radius $R$ has curvature $\frac1R$.
x4 If $\lambda = 0$, then $n$ is constant, so $\sigma$ is constant along the patch. ;; $\sigma$ moves, in directions perpendicular to $n$ ;; It is $\sigma \cdot n$ that is constant.
u3 that the patch is regular
u6 that the surface is connected
T At a single umbilic nothing much happens. On a whole patch of them the rate of turning can not change.`);
export const farthest = P(`! S \\gamma p:p|q|a ${N}`, t`
C A compact surface $S$ in $\mathbb R^3$ has a point where $K > 0$.
> $|x|^2$ is continuous on the compact set $S$, so it has a greatest value $R^2$ at some point $p$. Here $R > 0$.
> Let $\gamma$ be a unit speed curve in $S$ with $\gamma(0) = p$. Then $|\gamma|^2$ has a maximum at 0.
> The first derivative is 0: $p \cdot \gamma'(0) = 0$. So $p$ is normal to $S$, and $n(p) = \pm\frac pR$.
> The second derivative is at most 0: $1 + p \cdot \gamma''(0) \le 0$, so $p \cdot \gamma''(0) \le -1$.
> So with $n = -\frac pR$ every normal curvature at $p$ is $\gamma''(0) \cdot n \ge \frac1R$.
> Both principal curvatures are at least $\frac1R$, so $K(p) \ge \frac{1}{R^2} > 0$.
n - 1 2 2 3,4 5
x4 The second derivative is at most 0: $1 + p \cdot \gamma''(0) \le 0$, so $p \cdot \gamma''(0) \ge -1$. ;; Taking 1 away from both sides keeps the direction of the inequality ;; $p \cdot \gamma''(0) \le -1$.
x6 Both principal curvatures are at least $\frac1R$, so $K(p) \ge \frac{2}{R}$. ;; $K$ is the product of the principal curvatures, not their sum ;; The product is at least $\frac{1}{R^2}$.
x1 $S$ is closed, and a continuous function has a greatest value on every closed set. So $|x|^2$ has a greatest value $R^2$ at some point $p$. ;; A closed set may be unbounded, like a plane, and then there need be no greatest value ;; Compact is what is needed.
u1 that $S$ is compact
d $S$ is compact ;; the surface $z = xy$ ;; a sphere with one point removed // an ellipsoid // the paraboloid $z = x^2 + y^2$ ;; The surface $z = xy$ has $K < 0$ everywhere. It is closed but not bounded, so there is no farthest point. The others all have points with $K > 0$
T Shrink a big sphere until it first touches the surface. There the surface bends at least as much as the sphere.`);
export const areaLimit = P(`! p:p|a|b \\sigma u:u|s|x v:v|t|y ${N} D:D|B|W`, t`
C If $K(p) \ne 0$, then $|K(p)| = \lim \frac{\text{area of } n(D)}{\text{area of } D}$, for small patches $D$ that shrink to $p$, with $n$ the Gauss map to the unit sphere.
> $n_u = -S(\sigma_u)$ and $n_v = -S(\sigma_v)$, so $n_u \times n_v = \det(S)\,\sigma_u \times \sigma_v = K\,\sigma_u \times \sigma_v$.
> Near $p$ this is not 0, so $n$ is one to one on small $D$, by the inverse function theorem.
> So the area of $n(D)$ is $\iint |n_u \times n_v|\,du\,dv = \iint |K||\sigma_u \times \sigma_v|\,du\,dv$.
> The area of $D$ is $\iint |\sigma_u \times \sigma_v|\,du\,dv$, so the quotient is an average of $|K|$ over $D$.
> $K$ is continuous, so the averages tend to $|K(p)|$.
n - 1 1,2 3 4
x1 $n_u = -S(\sigma_u)$ and $n_v = -S(\sigma_v)$, so $n_u \times n_v = \text{tr}(S)\,\sigma_u \times \sigma_v = 2H\,\sigma_u \times \sigma_v$. ;; Areas of parallelograms are multiplied by the determinant, not by the trace ;; The factor is $\det S = K$.
x3 So the area of $n(D)$ is $\iint |K|\,du\,dv$. ;; The area element of the surface is missing ;; $|n_u \times n_v| = |K||\sigma_u \times \sigma_v|$.
x5 Averages of a function always tend to its value at $p$, so the limit is $|K(p)|$. ;; For a function that jumps at $p$ the averages may tend to something else ;; It is the continuity of $K$ that makes this true.
u2 that $K(p) \ne 0$
u3 that $n$ is one to one on $D$
T Gauss's own definition: how much of the sphere do the normals of a small piece sweep out?`);
export const christoffel = P(`! ${S}`, t`
C The numbers $\Gamma$ in $\sigma_{uu} = \Gamma^1_{11}\sigma_u + \Gamma^2_{11}\sigma_v + Ln$, and in the like formulas for $\sigma_{uv}$ and $\sigma_{vv}$, are determined by $E, F, G$ and their first derivatives.
> Multiply the formula by $\sigma_u$ and by $\sigma_v$: $\sigma_{uu} \cdot \sigma_u = \Gamma^1_{11}E + \Gamma^2_{11}F$ and $\sigma_{uu} \cdot \sigma_v = \Gamma^1_{11}F + \Gamma^2_{11}G$.
> $E_u = 2\sigma_{uu} \cdot \sigma_u$, so the first product is $\frac12E_u$.
> $F_u = \sigma_{uu} \cdot \sigma_v + \sigma_u \cdot \sigma_{uv}$ and $E_v = 2\sigma_u \cdot \sigma_{uv}$, so the second product is $F_u - \frac12E_v$.
> The two linear equations for $\Gamma^1_{11}, \Gamma^2_{11}$ have determinant $EG - F^2 \ne 0$, so there is just one solution.
> The formulas for $\sigma_{uv}$ and $\sigma_{vv}$ go the same way, with $\frac12E_v, \frac12G_u$ and $F_v - \frac12G_u, \frac12G_v$ on the left.
n - 1 1 1 2,3,4
x2 $E_u = \sigma_{uu} \cdot \sigma_u$, so the first product is $E_u$. ;; Both factors of $\sigma_u \cdot \sigma_u$ depend on $u$ ;; The product rule gives twice the product.
x3 $F_u = \sigma_{uu} \cdot \sigma_v$, so the second product is $F_u$. ;; The other factor $\sigma_v$ also depends on $u$ ;; Its part is $\sigma_u \cdot \sigma_{uv} = \frac12E_v$.
x4 Two linear equations for two unknowns $\Gamma^1_{11}, \Gamma^2_{11}$ always have just one solution. ;; Not when the determinant is 0 ;; Here it is $EG - F^2$, which is positive.
u4 that the patch is regular
T Everything on the left is a derivative of a dot product. That is how second derivatives get expressed by $E, F, G$.`);
export const codazzi = P(`! ${S}`, t`
C The third derivatives of a patch $\sigma$ with unit normal $n$ force $L_v - M_u = L\Gamma^1_{12} + M(\Gamma^2_{12} - \Gamma^1_{11}) - N\Gamma^2_{11}$ (Codazzi-Mainardi).
> $\sigma_{uuv} = \sigma_{uvu}$, so the parts along $n$ of these two vectors are equal.
> $\sigma_{uuv}$ is the derivative in $v$ of $\Gamma^1_{11}\sigma_u + \Gamma^2_{11}\sigma_v + Ln$. As $n_v$ is tangent, its part along $n$ is $\Gamma^1_{11}M + \Gamma^2_{11}N + L_v$.
> $\sigma_{uvu}$ is the derivative in $u$ of $\Gamma^1_{12}\sigma_u + \Gamma^2_{12}\sigma_v + Mn$. Its part along $n$ is $\Gamma^1_{12}L + \Gamma^2_{12}M + M_u$.
> Set the two equal and solve for $L_v - M_u$.
n - - - 1,2,3
x2 $\sigma_{uuv}$ is the derivative in $v$ of $\Gamma^1_{11}\sigma_u + \Gamma^2_{11}\sigma_v + Ln$, so its part along $n$ is $L_v$. ;; The derivatives $\sigma_{uv}$ and $\sigma_{vv}$ have parts along $n$ too ;; They add $\Gamma^1_{11}M + \Gamma^2_{11}N$.
x1 $\sigma_{uu} = \sigma_{uv}$, so the parts along $n$ of their derivatives are equal. ;; $\sigma_{uu}$ and $\sigma_{uv}$ are different vectors in general ;; It is the order of differentiating that does not matter: $\sigma_{uuv} = \sigma_{uvu}$.
x3 $\sigma_{uvu}$ is the derivative in $u$ of $\Gamma^1_{12}\sigma_u + \Gamma^2_{12}\sigma_v + Mn$. Its part along $n$ is $\Gamma^1_{12}L + \Gamma^2_{12}M + M_u + M(n_u \cdot n)$, and the last term is not 0. ;; $n$ has constant length, so $n_u \cdot n = 0$ ;; The part along $n$ is $\Gamma^1_{12}L + \Gamma^2_{12}M + M_u$.
u1 that the order of differentiating does not matter
T Six functions $E, F, G, L, M, N$ can not be chosen freely: a surface has only three coordinates.`);
export const egregium = P(`! ${S} e:e|a|b|w`, t`
C Theorema egregium, for $F = 0$: $K = -\frac{1}{\sqrt{EG}}\left(\left(\frac{(\sqrt E)_v}{\sqrt G}\right)_v + \left(\frac{(\sqrt G)_u}{\sqrt E}\right)_u\right)$, so $K$ depends only on the first form.
> Let $e_1 = \frac{\sigma_u}{\sqrt E}$ and $e_2 = \frac{\sigma_v}{\sqrt G}$, perpendicular unit vectors. From $\sigma_{uv} = \sigma_{vu}$, $(e_1)_u \cdot e_2 = -\frac{(\sqrt E)_v}{\sqrt G}$ and $(e_1)_v \cdot e_2 = \frac{(\sqrt G)_u}{\sqrt E}$.
> Differentiate the first in $v$, the second in $u$ and subtract. The terms with $(e_1)_{uv}$ cancel, and $(e_1)_u \cdot (e_2)_v - (e_1)_v \cdot (e_2)_u$ is left.
> A derivative of $e_1$ has no part along $e_1$, and one of $e_2$ none along $e_2$. So only the parts along $n$ count in these products.
> Those parts are $\frac{L}{\sqrt E}, \frac{N}{\sqrt G}$ and $\frac{M}{\sqrt E}, \frac{M}{\sqrt G}$, so the difference is $\frac{LN - M^2}{\sqrt{EG}} = K\sqrt{EG}$.
> So $K\sqrt{EG} = -\left(\frac{(\sqrt E)_v}{\sqrt G}\right)_v - \left(\frac{(\sqrt G)_u}{\sqrt E}\right)_u$, and the right side uses only $E$ and $G$.
n - 1 2 3 1,4
x3 $e_1$ and $e_2$ are tangent, so their derivatives are tangent, and only the parts along the surface count in these products. ;; As one moves, the tangent plane tilts, so derivatives of tangent vectors get a part along $n$ ;; It is the other way round: only the parts along $n$ count.
x4 Those parts are $L, N$ and $M, M$, so the difference is $LN - M^2 = K$. ;; $e_1, e_2$ are $\sigma_u, \sigma_v$ divided by their lengths, and $K = \frac{LN - M^2}{EG}$ ;; Keep the factors: the difference is $\frac{LN - M^2}{\sqrt{EG}}$.
x5 So $K$ is given by $L, M, N$, and it depends on how the surface lies in space. ;; The last lines gave a second expression for the same quantity, without $L, M, N$ ;; $K\sqrt{EG}$ equals the two derivatives of $E$ and $G$ from the first line.
u2 that mixed derivatives of $e_1$ agree
T $K$ is computed from bending, and yet someone who can only measure lengths in the surface can find it.`);
export const bonnetOnly = P('! \\sigma u:u|s|x v:v|t|y n:n|\\nu \\tau m:m|\\mu', t`
C If two patches $\sigma$ and $\tau$ on a connected domain with unit normals $n$ and $m$ have the same $E, F, G$ and the same $L, M, N$, a rigid motion carries one to the other.
> Move $\tau$ rigidly so that at one point $\sigma = \tau$, $\sigma_u = \tau_u$, $\sigma_v = \tau_v$ and the normals $n$ and $m$ agree. This is possible because $E, F, G$ agree there.
> The derivatives of the frame $(\sigma_u, \sigma_v, n)$ are combinations of the frame, with coefficients made from $E, F, G, L, M, N$.
> The frame $(\tau_u, \tau_v, m)$ satisfies the same linear differential equations.
> Along each path from the point, solutions of a linear equation with equal starts are equal. So the frames agree everywhere.
> Now $\sigma_u = \tau_u$ and $\sigma_v = \tau_v$, so $\sigma - \tau$ is constant, and it is 0 at the point.
n - - 2 1,3 4
x1 Move $\tau$ rigidly so that at one point $\sigma = \tau$, $\sigma_u = \tau_u$, $\sigma_v = \tau_v$ and the normals $n$ and $m$ agree. This is possible because any two bases can be matched. ;; A rigid motion keeps lengths and angles, so the two bases must have equal ones ;; That is what equal $E, F, G$ gives.
x4 Along each path from the point, solutions of a linear equation are all equal. So the frames agree everywhere. ;; A linear equation has many solutions, one for each start ;; Equal starts were arranged in line 1.
x5 Now $n = m$ everywhere, and patches with equal normals are equal. ;; Two spheres of different radius about one centre have equal normals ;; Use $\sigma_u = \tau_u$ and $\sigma_v = \tau_v$, and the point where $\sigma = \tau$.
u3 that $L, M, N$ agree
F $u$ $v$
T The first form alone allows bending. The two forms together fix the surface. That suitable forms always come from a surface is Bonnet's theorem, not proved here.`);
export const firstVariation = P(`! f:f|g|h s:s|r \\sigma ${N} u:u|x v:v|y`, t`
C Among all changes $\sigma^s = \sigma + sfn$, with $f = 0$ near the edge, the area has derivative 0 at $s = 0$ for every $f$ only if $H = 0$.
> $\sigma^s_u = \sigma_u + sf_un + sfn_u$, and $\sigma_u \cdot n = 0$, so $E^s = E + 2sf\,\sigma_u \cdot n_u + O(s^2) = E - 2sfL + O(s^2)$.
> In the same way $F^s = F - 2sfM + O(s^2)$ and $G^s = G - 2sfN + O(s^2)$.
> So $E^sG^s - (F^s)^2 = (EG - F^2) - 2sf(EN - 2FM + GL) + O(s^2) = (EG - F^2)(1 - 4sfH) + O(s^2)$.
> $\sqrt{1 - 4sfH} = 1 - 2sfH + O(s^2)$, so the derivative of the area at 0 is $-2\iint fH\sqrt{EG - F^2}\,du\,dv$.
> If $H(p) \ne 0$, take $f \ge 0$ with $f(p) > 0$, and $f = 0$ away from a small disc where $H$ keeps its sign. Then the derivative is not 0.
n - 1 1,2 3 4
x3 So $E^sG^s - (F^s)^2 = (EG - F^2) - 2sf(LN - M^2) + O(s^2) = (EG - F^2)(1 - 2sfK) + O(s^2)$. ;; Products of the second form with itself appear only with $s^2$ ;; The terms with $s$ pair one form with the other: $EN + GL - 2FM = 2H(EG - F^2)$.
x5 If $H(p) \ne 0$, take $f = 1$ everywhere. Then the derivative is not 0. ;; $f$ must vanish near the edge, and $\iint H$ could be 0 anyway ;; Take a bump round $p$ where $H$ has one sign.
x1 $\sigma^s_u = \sigma_u + sfn_u$, and $\sigma_u \cdot n = 0$, so $E^s = E + 2sfL$ exactly. ;; $f$ also depends on $u$, there is a term in $s^2$, and $\sigma_u \cdot n_u = -L$ ;; $E^s = E - 2sfL + O(s^2)$.
u5 that $H$ is continuous
T Minimal means that the area is critical. A minimal surface need not have the least area.`);
export const harmonic = P(`! ${S}`, t`
C Let a patch be isothermal: $E = G = \lambda$, $F = 0$. Then $H = 0$ exactly when $\sigma_{uu} + \sigma_{vv} = 0$, that is, when all three coordinates are harmonic.
> Differentiate $\sigma_u \cdot \sigma_u = \sigma_v \cdot \sigma_v$ in $u$: $\sigma_{uu} \cdot \sigma_u = \sigma_{uv} \cdot \sigma_v$.
> Differentiate $\sigma_u \cdot \sigma_v = 0$ in $v$: $\sigma_{uv} \cdot \sigma_v = -\sigma_u \cdot \sigma_{vv}$.
> So $(\sigma_{uu} + \sigma_{vv}) \cdot \sigma_u = 0$, and in the same way $(\sigma_{uu} + \sigma_{vv}) \cdot \sigma_v = 0$.
> So $\sigma_{uu} + \sigma_{vv}$ is a multiple of $n$: it is $(L + N)n$.
> For an isothermal patch $H = \frac{L + N}{2\lambda}$, so $\sigma_{uu} + \sigma_{vv} = 2\lambda Hn$, which is 0 exactly when $H = 0$.
n - - 1,2 3 4
x5 For any patch $H = \frac{L + N}{2}$, so $\sigma_{uu} + \sigma_{vv} = 2Hn$, which is 0 exactly when $H = 0$. ;; The first form has to be divided out ;; For $E = G = \lambda$, $F = 0$ the formula gives $\frac{\lambda N + \lambda L}{2\lambda^2}$.
x2 Differentiate $\sigma_u \cdot \sigma_v = 0$ in $v$: $\sigma_{uv} \cdot \sigma_v = \sigma_u \cdot \sigma_{vv}$. ;; The two terms of the product rule add up to 0, so they are opposite ;; There is a minus sign, and it is what makes the sum vanish in the next line.
x1 As $\sigma_u \cdot \sigma_u = \sigma_v \cdot \sigma_v$, we have $\sigma_u = \pm\sigma_v$, and so $\sigma_{uu} = \pm\sigma_{uv}$. ;; Equal lengths do not make vectors parallel, and here they are perpendicular ;; Differentiate the equation of lengths instead.
u2 that $F = 0$
T So minimal surfaces are made from harmonic functions, and complex analysis has plenty of those.`);
export const weierstrass = P('! z:z|w \\phi:\\phi|\\psi|\\alpha|\\beta \\sigma u:u|s|x v:v|t|y', t`
C Let $\phi = (\phi_1, \phi_2, \phi_3)$ be holomorphic on a simply connected domain, never 0, with $\sum\phi_k^2 = 0$. Then $\sigma = \text{Re}\int\phi\,dz$ is a minimal patch wherever it is one to one.
> The integrals do not depend on the path, as the domain is simply connected. So $\sigma = \text{Re}\,\Phi$ with $\Phi$ holomorphic and $\Phi' = \phi$.
> With $z = u + iv$, $\Phi_u = \phi$ and $\Phi_v = i\phi$, so $\phi = \sigma_u - i\sigma_v$.
> So $\phi \cdot \phi = |\sigma_u|^2 - |\sigma_v|^2 - 2i\,\sigma_u \cdot \sigma_v$, and this is 0: $E = G$ and $F = 0$ for the first form.
> Not all $\phi_k$ are 0, so $E + G = \sum|\phi_k|^2 > 0$ and the patch is regular.
> The coordinates are real parts of holomorphic functions, so they are harmonic. For an isothermal patch this means $H = 0$.
n - 1 2 2,3 1,3,4
x3 So $|\phi|^2 = |\sigma_u|^2 + |\sigma_v|^2$, and this is 0: $E = G$ and $F = 0$ for the first form. ;; The sum of the squares is 0, the sum of the squared absolute values is not ;; Use $\phi \cdot \phi$, whose real and imaginary parts are $E - G$ and $-2F$.
x5 The coordinates are holomorphic functions, so they are harmonic. For any patch this means $H = 0$. ;; They are real parts, and the test with harmonic coordinates needs an isothermal patch ;; Line 3 showed that the patch is isothermal.
x1 The integral of a holomorphic function never depends on the path. So $\sigma = \text{Re}\,\Phi$ with $\Phi$ holomorphic and $\Phi' = \phi$. ;; Round a hole an integral of a holomorphic function need not be 0 ;; The domain is simply connected, and that is what is used.
u1 that the domain is simply connected
u4 that the $\phi_k$ are never all 0
T Take $f$ and $g$: $\phi = \left(\frac f2(1 - g^2), \frac{if}{2}(1 + g^2), fg\right)$ always has sum of squares 0.`);
export const noCompact = P('! S:S|M|T|P p:p|q|a|x \\kappa:\\kappa|k', t`
F $K$ $H$
C There is no compact minimal surface without boundary in $\mathbb R^3$.
> Suppose $S$ is one. Being compact in $\mathbb R^3$, it has a point $p$ with $K(p) > 0$.
> $K(p) = \kappa_1\kappa_2$, so $\kappa_1$ and $\kappa_2$ have the same sign there and neither is 0.
> Then $H(p) = \frac{\kappa_1 + \kappa_2}{2} \ne 0$.
> But $S$ is minimal, so $H = 0$ everywhere. Contradiction.
x1 Suppose $S$ is one. Being minimal, it has $K > 0$ at some point $p$. ;; On a minimal surface $K = -\kappa_1^2 \le 0$ everywhere ;; The point with $K > 0$ comes from compactness: it is a farthest point from the origin.
x2 $K(p) = \frac{\kappa_1 + \kappa_2}{2}$, so $\kappa_1$ and $\kappa_2$ are both positive there. ;; That is $H$, not $K$, and a positive mean allows a negative term ;; A positive product means equal signs, both positive or both negative.
x4 But $S$ is minimal, so $K = 0$ everywhere. Contradiction. ;; Minimal surfaces can have $K < 0$, as the catenoid does ;; What minimal says is $H = 0$.
u1 that $S$ is compact
T A soap film needs a wire. A closed bubble has pressure inside, and constant $H \ne 0$.`);
export const willmore = P('! S:S|M|T P:P|A|B|W \\kappa:\\kappa|k', t`
F $K$
C For a compact surface $S$ in $\mathbb R^3$, $\int_S H^2\,dA \ge 4\pi$.
> Let $P$ be the part of $S$ where $K \ge 0$. For each unit vector take a farthest point of $S$ in its direction. The normal there is that vector, and $K \ge 0$ there.
> So the Gauss map sends $P$ on to the whole unit sphere.
> The area of the image of $P$, counted with repeats, is $\int_P K\,dA$. So $\int_P K\,dA \ge 4\pi$.
> $H^2 - K = \left(\frac{\kappa_1 - \kappa_2}{2}\right)^2 \ge 0$, so $H^2 \ge K$.
> So $\int_S H^2 \ge \int_P H^2 \ge \int_P K \ge 4\pi$.
n - 1 2 - 3,4
x4 $H^2 = K$, as the mean of two numbers squared is their product. ;; That holds only when the two numbers are equal ;; $H^2 - K$ is a square, so $H^2 \ge K$.
x3 The Gauss map is one to one on $P$, so $\int_P K\,dA = 4\pi$. ;; A surface with bumps has several points with the same normal ;; Counted with repeats the image has area at least $4\pi$.
x5 So $\int_S H^2 \ge \int_S K \ge 4\pi$. ;; $\int_S K$ over all of $S$ can be 0 or negative, as for a torus ;; Stay on $P$ until the end.
u1 that $S$ is compact
T Equality needs $\kappa_1 = \kappa_2$ all over $P$: only round spheres.`);
export const ruled = P(`! \\delta:\\delta|\\eta|\\beta|w \\gamma ${S}`, t`
C A ruled surface $\sigma(u, v) = \gamma(u) + v\delta(u)$ has $K \le 0$ wherever it is regular.
> $\sigma_v = \delta(u)$ does not depend on $v$, so $\sigma_{vv} = 0$.
> So $N = \sigma_{vv} \cdot n = 0$.
> Then $K = \frac{LN - M^2}{EG - F^2} = \frac{-M^2}{EG - F^2}$.
> $EG - F^2 > 0$ at regular points, so $K \le 0$, with $K = 0$ exactly where $M = \sigma_{uv} \cdot n = 0$.
x2 So $N = 0$, and for the same reason $L = 0$. ;; $\sigma_{uu} = \gamma'' + v\delta''$ is seldom 0: across the lines the surface can bend ;; Only $N$ is sure to vanish. ;; Then $K = \frac{-M^2}{EG - F^2}$. // $EG - F^2 > 0$ at regular points, so $K \le 0$, with $K = 0$ exactly where $M = \sigma_{uv} \cdot n = 0$.
x1 $\sigma_v = \delta(u)$ does not depend on $v$, so $\sigma_v = 0$. ;; Not depending on $v$ makes the derivative of $\sigma_v$ zero, not $\sigma_v$ itself ;; $\sigma_{vv} = 0$.
x4 $EG - F^2 > 0$ at regular points, so $K < 0$, and no ruled surface can be bent from a flat sheet. ;; $M$ can be 0, as on cylinders and cones, which unroll ;; The inequality is $K \le 0$.
u3 the formula for $K$
T In the direction of the line the normal curvature is 0. So $\kappa_1$ and $\kappa_2$ can not have the same strict sign.`);
export const liebmann = P('! S:S|M|T p:p|a|x k:k|c|m', t`
C A connected compact surface $S$ in $\mathbb R^3$ with constant $K$ is a round sphere. (Hilbert's lemma may be used: if $\kappa_1$ has a maximum and $\kappa_2$ a minimum at one point $p$ with $\kappa_1(p) > \kappa_2(p)$, then $K(p) \le 0$.)
> $S$ is compact, so it has a point with $K > 0$. As $K$ is constant, $K = k > 0$ everywhere.
> Choose the normal so that both principal curvatures are positive, with $\kappa_1 \ge \kappa_2$. They are continuous on $S$.
> $\kappa_1$ takes its greatest value at some point $p$. As $\kappa_2 = \frac{k}{\kappa_1}$, $\kappa_2$ is least at the same $p$.
> If $\kappa_1(p) > \kappa_2(p)$, Hilbert's lemma gives $K(p) \le 0$, which is false. So $\kappa_1(p) = \kappa_2(p)$.
> Everywhere $\kappa_1 \le \kappa_1(p) = \kappa_2(p) \le \kappa_2 \le \kappa_1$, so every point is umbilic.
> So $S$ lies in a sphere, as $K \ne 0$. It is compact and open in the sphere, so it is all of it.
n - 1 1,2 3 3,4 5
x3 $\kappa_1$ takes its greatest value at some point $p$. Continuous functions always have their extremes at the same points, so $\kappa_2$ is least at $p$. ;; Two functions need not have their extremes at the same point ;; Here they do, because $\kappa_1\kappa_2$ is constant.
x5 At $p$ the two are equal, so $p$ is umbilic, and a surface with one umbilic point has only umbilic points. ;; One umbilic does not make the others umbilic. An ellipsoid has four ;; The two are squeezed: $\kappa_1$ is at most its maximum, $\kappa_2$ at least its minimum.
x1 $S$ is compact, so $K$ is bounded, and every bounded constant is positive. So $K = k > 0$ everywhere. ;; Bounded says nothing about the sign ;; A farthest point from the origin has $K > 0$.
u1 that $S$ is compact
u4 Hilbert's lemma
T So a closed eggshell with constant $K$ can not be bent at all without tearing.`);

