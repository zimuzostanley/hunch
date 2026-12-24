// The names the book uses. Where a problem works with an idea that has a name, its last step says so, so that a reader of
// the book will know it again. [skill][rating] is the sentence, or a function of the problem that returns one or nothing.
export default {
  'false-alarms': { 1200: "Fermat's theorem: if $f$ has an extreme inside an interval and a slope there, that slope is 0. It does not say the converse, so every candidate has to be tested." },
  'does-a-best-exist': { 1500: 'What one more lamp would bring, $P\'(x)$, is called the marginal profit.', 1400: 'In economics $R\'(x)$ is the marginal revenue and $C\'(x)$ the marginal cost. Profit is greatest where they are equal.' },
  'rates-in-shapes': { 1300: 'Problems of this kind are called related rates: one equation ties two quantities, and its derivative in time ties their rates.' },
  'growth-race': { 1550: 'For the cost of an algorithm this is written with a big O: $O(n\\ln n)$ beats $O(n^2)$ on every large enough input, whatever the constant factors are.' },
  'tails-and-ends': { 1850: 'What equal ends give is called the principal value. It can exist although the integral does not.' },
  'sums-that-trap': { 1600: 'Such a function is not integrable. For an integral all sums, over all partitions into thin enough strips, must close in on one number.' },
  'series-coefficients': { 1500: 'A Taylor series about 0 is also called a Maclaurin series.' },
  'slopes-and-planes': { 1450: "That the two mixed derivatives agree is Clairaut's theorem. It holds wherever the second derivatives are continuous.", 1950: "This is the condition in Clairaut's theorem." },
  'classify-critical': { 1600: 'The table of second derivatives $\\begin{pmatrix} f_{xx} & f_{xy} \\\\ f_{xy} & f_{yy} \\end{pmatrix}$ is the Hessian matrix, and $D$ is its determinant.' },
  'bowl-dome-pass': { 1550: 'The border is where the determinant of the Hessian matrix, $f_{xx}f_{yy} - f_{xy}^2$, is 0.' },
  'best-on-a-curve': { 1350: 'In economics this multiplier is the shadow price: what one more unit of the limited thing is worth.' },
  'sweeping-a-region': { 1500: "That both orders give the same number is Fubini's theorem. For a continuous function on such a region it always holds." },
  'work-and-paths': { 1350: 'A field that is a gradient is called conservative, and $f$ is its potential.' },
  'skins-and-rims': { 1300: 'That all six fluxes together give the divergence added up inside is the divergence theorem.', 1800: "That the work round a rim is the flux of the curl through any surface on it is Stokes' theorem." },
  'big-theorems': { 2100: 'The first step is the divergence theorem. It needs a closed surface, and so the two ends.' },
  'running-total': { 1700: 'The $t$ inside is a dummy variable. Any other letter there would give the same number.' },
  'derivative-bounds': { 1750: 'A function whose change is at most a fixed multiple of the step is called Lipschitz continuous. A bound on the slope is enough for that.' },
  'one-start-one-curve': { 1250: "This walk is called Euler's method." },
  'why-series-tests-work': { 1250: 'Read the other way round, the contrapositive: if a series converges, its terms tend to 0.' },
  'complex-loops': { 1500: 'The number that belongs to the power $-1$ is called the residue at that point.', 1550: 'The two equations $u_x = v_y$ and $u_y = -v_x$ are the Cauchy-Riemann equations.', 1450: 'The two equations $u_x = v_y$ and $u_y = -v_x$ are the Cauchy-Riemann equations. A map that keeps all angles is called conformal.', 1750: 'The number that belongs to the power $-1$ is called the residue at that point. So $K$ is the residue at the point inside. In general the integral round a loop is $2\\pi i$ times the sum of the residues inside.' },
  'phase-line': { 1350: 'Mark the resting points on a line, and draw an arrow for each sign between them. That picture is the phase line.', 1700: 'Such a value, where two resting points meet and vanish, is called a bifurcation.', 1800: 'The largest number it can hold is called the carrying capacity.' },
  'characteristic': { 1450: 'The equation for $k$ is the characteristic equation. With $A$ and $B$ left free, the formula is the general solution.' },
  'what-linear-gives': { 1600: 'With $A$ and $B$ free this is the general solution: one particular solution, plus all solutions of the homogeneous equation.', 1700: '$W$ is called the Wronskian of the two solutions.' },
  'the-right-guess': { 1450: 'This is the method of undetermined coefficients: guess the form, then find the numbers.' },
  'roots-and-motion': { 1250: 'On the border the motion is critically damped. With real, different roots it is overdamped, and with roots that are not real it is underdamped and swings.', 1550: 'This is the underdamped case.', 1800: (q) => `This is the ${/double root/.test(q.steps.join()) ? 'critically damped' : 'overdamped'} case.` },
  'far-from-rest': { 1450: 'A law without any chance in it, whose near starts still part like this, is called chaotic.', 1550: 'Such a loop is called a limit cycle. The best known one belongs to the Van der Pol oscillator, a circuit that feeds small swings and damps large ones.' },
  'archimedes-nesting': { 1650: 'Intervals that lie one inside the other like this are called nested.' },
};

/** Adds the sentence as a step of its own, or to the last step when there are six already. */
export const withName = (entry, q) => { const say = typeof entry === 'function' ? entry(q) : entry; if (!q || !say) return q; const s = q.steps; return { ...q, steps: s.length < 6 ? [...s, say] : [...s.slice(0, 5), `${s[5]} ${say}`] }; };
