// Riemannian geometry by numbers only: a metric is a function from points to matrices. Christoffel symbols and curvature by
// differences, geodesics and parallel transport by Runge and Kutta. Nothing here is shared with the site.
import { range } from './kit.js';
import { solveAll } from './kitb.js';
import { det, dot, inv, pd } from './geo.js';

export const r6 = (x, d = 6) => Math.round(x * 10 ** d) / 10 ** d || 0;
export const ip = (g, a, b) => dot(a, g.map((x) => dot(x, b)));
/** G[k][i][j] of the Levi-Civita connection of the metric g at p. */
export const gamma = (g, p, h = 1e-3) => { const n = p.length, D = range(n, (l) => range(n, (i) => range(n, (j) => pd((x) => g(x)[i][j], p, l, h)))), J = inv(g(p)); return range(n, (k) => range(n, (i) => range(n, (j) => { let s = 0; for (let l = 0; l < n; l++) s += J[k][l] * (D[i][j][l] + D[j][i][l] - D[l][i][j]); return s / 2; }))); };
/** R(e_i, e_j)e_k = R[l][k][i][j] e_l, with R(X, Y)Z = D_X D_Y Z - D_Y D_X Z - D_[X,Y] Z. */
export const riemann = (g, p, h = 4e-3) => { const n = p.length, G = gamma(g, p), dG = range(n, (m) => { const at = (s) => gamma(g, p.map((x, i) => (i === m ? x + s * h : x)), h), a = at(-2), b = at(-1), c = at(1), d = at(2); return range(n, (k) => range(n, (i) => range(n, (j) => (a[k][i][j] - 8 * b[k][i][j] + 8 * c[k][i][j] - d[k][i][j]) / (12 * h)))); }); return range(n, (l) => range(n, (k) => range(n, (i) => range(n, (j) => { let s = dG[i][l][j][k] - dG[j][l][i][k]; for (let m = 0; m < n; m++) s += G[l][i][m] * G[m][j][k] - G[l][j][m] * G[m][i][k]; return s; })))); };
/** Sectional curvature of the plane of u and v. */
export const sectional = (g, p, u, v, R = riemann(g, p)) => { const n = p.length, m = g(p), w = range(n, (l) => { let s = 0; for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += R[l][k][i][j] * u[i] * v[j] * v[k]; return s; }); return ip(m, w, u) / (ip(m, u, u) * ip(m, v, v) - ip(m, u, v) ** 2); };
export const ricci = (g, p, R = riemann(g, p)) => range(p.length, (j) => range(p.length, (k) => range(p.length).reduce((s, i) => s + R[i][k][i][j], 0)));
export const scalar = (g, p) => { const J = inv(g(p)), Q = ricci(g, p); return J.reduce((s, x, i) => s + dot(x, Q[i]), 0); };
/** The point and velocity after the time T on the geodesic from p with the velocity v. */
export const shoot = (g, p, v, T, n = 200) => { const m = p.length, y = solveAll((_, s) => { const x = s.slice(0, m), w = s.slice(m), G = gamma(g, x); return [...w, ...range(m, (k) => { let a = 0; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) a -= G[k][i][j] * w[i] * w[j]; return a; })]; }, [...p, ...v], 0, T, n); return [y.slice(0, m), y.slice(m)]; };
/** The arrow v carried parallel along the curve c from a to b. */
export const carry = (g, c, v, a, b, n = 300) => { const m = v.length; return solveAll((s, y) => { const x = c(s), h = 1e-4, u = c(s + h).map((z, i) => (z - c(s - h)[i]) / (2 * h)), G = gamma(g, x); return range(m, (k) => { let q = 0; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) q -= G[k][i][j] * u[i] * y[j]; return q; }); }, v, a, b, n); };
/** Divergence of the gradient of u: flow out of a coordinate cell, divided by its size. */
export const laplace = (g, u, p, h = 2e-3) => { const n = p.length, w = (x) => Math.sqrt(det(g(x))); let s = 0; for (let i = 0; i < n; i++) s += pd((x) => { const J = inv(g(x)); return w(x) * dot(J[i], range(n, (j) => pd(u, x, j, h))); }, p, i, h); return s / w(p); };
