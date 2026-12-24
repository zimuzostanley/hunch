// Numbers for the zeta book and its lessons: primes, the counting functions, zeta in the plane, and its first zeros.
// The zeros were computed with 45 digits by Euler-Maclaurin and Newton's method in the whole plane (nothing assumes that they
// lie on the line) and agree with the table at lmfdb.org/zeros/zeta.
export const ZEROS = [14.134725141735,21.022039638772,25.010857580146,30.424876125860,32.935061587739,37.586178158826,40.918719012147,43.327073280915,48.005150881167,49.773832477672,52.970321477714,56.446247697063,59.347044002602,60.831778524610,65.112544048082,67.079810529494,69.546401711174,72.067157674482,75.704690699084,77.144840068875,79.337375020249,82.910380854086,84.735492980517,87.425274613125,88.809111207634,92.491899270558,94.651344040520,95.870634228245,98.831194218194,101.317851005731,103.725538040478,105.446623052326,107.168611184276,111.029535543170,111.874659176993,114.320220915453,116.226680320858,118.790782865976,121.370125002421,122.946829293553,124.256818554346,127.516683879596,129.578704199956,131.087688530933,133.497737202998,134.756509753374,138.116042054533,139.736208952121,141.123707404021,143.111845807621,146.000982486766,147.422765342560,150.053520420785,150.925257612241,153.024693811199,156.112909294238,157.597591817594,158.849988171420,161.188964137596,163.030709687182,165.537069187900,167.184439978175,169.094515415569,169.911976479412,173.411536519592,174.754191523366,176.441434297710,178.377407776100,179.916484020257,182.207078484366,184.874467848388,185.598783677707,187.228922583502,189.416158656017,192.026656360714,193.079726603846,195.265396679529,196.876481840958,198.015309676252,201.264751943704,202.493594514141,204.189671803105,205.394697202163,207.906258887806,209.576509716856,211.690862595365,213.347919359713,214.547044783491,216.169538508264,219.067596349021,220.714918839314,221.430705554693,224.007000254604,224.983324669582,227.421444279679,229.337413305525,231.250188700499,231.987235253180,233.693404178908,236.524229665816,237.769820480925,239.555477573328,241.049157796217,242.823271934223,244.070898497078,247.136990074897,248.101990060148,249.573689644707,251.014947795016,253.069986747999,255.306256454914,256.380713694434,258.610439491531,259.874406989678,260.805084504597,263.573893904870,265.557851838876,266.614973781501,267.921915082824,269.970449023998,271.494055641645,273.459609188403,275.587492649344,276.452049503133,278.250743529842,279.229250927745,282.465114765052,283.211185733234,284.835963980905,286.667445363003,287.911920501422,289.579854929219,291.846291329067,293.558434139356,294.965369619266,295.573254878958,297.979277061943,299.840326053721,301.649325462194,302.696749589607,304.864371340857,305.728912602037,307.219496128170,310.109463146702,311.165141530356,312.427801180601,313.985285731159,315.475616089476,317.734805942370,318.853104256317];
export const EULER = 0.5772156649015329, PI = Math.PI, TAU = 2 * PI, LOG2PI = Math.log(TAU);

// ---------- Primes and arithmetic functions, from one sieve
const TOP = 200000, low = new Uint32Array(TOP + 1); export const PRIMES = [];
for (let i = 2; i <= TOP; i++) { if (!low[i]) { low[i] = i; PRIMES.push(i); } for (const p of PRIMES) { if (p > low[i] || i * p > TOP) break; low[i * p] = p; } }
export const isPrime = (n) => n > 1 && low[n] === n;
/** [[2, 3], [5, 1]] for 40. */
export const factor = (n) => { const out = []; while (n > 1) { const p = low[n]; let k = 0; while (n % p === 0) { n /= p; k++; } out.push([p, k]); } return out; };
export const mobius = (n) => { const f = factor(n); return f.some(([, k]) => k > 1) ? 0 : f.length % 2 ? -1 : 1; };
/** The prime when n is a prime power, otherwise 0. */
export const base = (n) => { const f = factor(n); return f.length === 1 ? f[0][0] : 0; };
export const mangoldt = (n) => (base(n) ? Math.log(base(n)) : 0);
/** Number of primes up to x. */
export const pi = (x) => { let a = 0, b = PRIMES.length; while (a < b) { const m = (a + b) >> 1; if (PRIMES[m] <= x) a = m + 1; else b = m; } return a; };
const running = (f) => { const s = new Float64Array(TOP + 1); for (let n = 1; n <= TOP; n++) s[n] = s[n - 1] + f(n); return (x) => s[Math.max(0, Math.min(TOP, Math.floor(x)))]; };
export const psi = running(mangoldt), theta = running((n) => (isPrime(n) ? Math.log(n) : 0)), mertens = running(mobius);
/** The logarithmic integral from 0, by its convergent series. */
export const li = (x) => { const L = Math.log(x); let s = EULER + Math.log(Math.abs(L)), t = 1; for (let k = 1; k < 200; k++) { t *= L / k; s += t / k; if (Math.abs(t / k) < 1e-16 * Math.abs(s)) break; } return s; };

// ---------- Complex numbers as pairs
export const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], sc = (k, a) => [k * a[0], k * a[1]];
export const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1] || 1e-300; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
export const abs = (a) => Math.hypot(a[0], a[1]), arg = (a) => Math.atan2(a[1], a[0]), cis = (t, r = 1) => [r * Math.cos(t), r * Math.sin(t)], exp = (z) => cis(z[1], Math.exp(z[0])), log = (z) => [Math.log(abs(z)), arg(z)];
/** n^(-s) for a real n > 0. */
export const power = (n, [a, b]) => { const L = Math.log(n); return cis(-b * L, Math.exp(-a * L)); };
const B2 = [1 / 6, -1 / 30, 1 / 42, -1 / 30, 5 / 66, -691 / 2730, 7 / 6, -3617 / 510, 43867 / 798, -174611 / 330];
/** zeta(s) for s = [sigma, t], by Euler-Maclaurin. Good for sigma > -12 and moderate t. */
export function zeta(s) {
  const N = Math.ceil(Math.abs(s[1]) / 3) + 9; let z = [0, 0]; for (let n = 1; n < N; n++) z = add(z, power(n, s));
  const p = power(N, s); z = add(z, add(div(sc(N, p), [s[0] - 1, s[1]]), sc(0.5, p))); let t = sc(1 / N, mul(s, p)), f = 2;
  B2.forEach((b, j) => { const k = j + 1; z = add(z, sc(b / f, t)); t = sc(1 / (N * N), mul(mul(t, [s[0] + 2 * k - 1, s[1]]), [s[0] + 2 * k, s[1]])); f *= (2 * k + 1) * (2 * k + 2); }); return z;
}
/** log Gamma(s) by Stirling's series after moving s to the right. */
export const logGamma = (s) => { let z = s, c = [0, 0]; while (z[0] < 9) { c = add(c, log(z)); z = [z[0] + 1, z[1]]; } const w = div([1, 0], z), w2 = mul(w, w); let r = sub(mul([z[0] - 0.5, z[1]], log(z)), z), t = w; r = [r[0] + LOG2PI / 2, r[1]]; for (const a of [1 / 12, -1 / 360, 1 / 1260, -1 / 1680]) { r = add(r, sc(a, t)); t = mul(t, w2); } return sub(r, c); };
/** The angle that makes Z real: Z(t) = e^(i angle(t)) zeta(1/2 + it). */
export const angle = (t) => logGamma([0.25, t / 2])[1] - (t / 2) * Math.log(PI), hardy = (t) => mul(cis(angle(t)), zeta([0.5, t]))[0];
/** Number of zeros up to height T: the smooth part. */
export const smoothCount = (T) => (T / TAU) * Math.log(T / TAU) - T / TAU + 7 / 8;
/** x minus the waves of the first n pairs of zeros, minus the two small terms: the explicit formula for psi. */
export const rebuilt = (x, n) => { let s = x - LOG2PI - 0.5 * Math.log(1 - x ** -2); const L = Math.log(x), q = Math.sqrt(x); for (let k = 0; k < n; k++) s -= wave(L, q, ZEROS[k]); return s; };
/** What the pair 1/2 ± ig takes away at x, given log x and sqrt x: twice the real part of x^rho / rho. */
export const wave = (L, q, g) => (2 * q * (0.5 * Math.cos(g * L) + g * Math.sin(g * L))) / (0.25 + g * g);
