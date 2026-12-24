// Chapter 34: one region swept two ways, how a map stretches its tiles, and a tile of a ball.
import { mix, slider, range, n1, n2, hud, PI } from './lib.js';

export default {
  '34.1': {
    title: 'One region, two ways to sweep it',
    beats: [
      { say: 'We want to add something up over this region: above the curve $y = x^2$ and below $y = 4$, right of the axis.' },
      { say: 'Stand at one $x$ and cut upwards. The cut starts on the curve and ends at 4. So $y$ runs from $x^2$ to 4.' },
      { say: 'Move the cut from $x = 0$ to $x = 2$. It has swept the whole region: $\\int_0^2\\int_{x^2}^4 f\\,dy\\,dx$.' },
      { say: 'Now cut across, at one height $y$. This cut starts at the axis and ends on the curve, where $x = \\sqrt y$.' },
      { say: 'Move it from $y = 0$ to $y = 4$. The same region, the same total: $\\int_0^4\\int_0^{\\sqrt y} f\\,dx\\,dy$.' },
      { say: 'Move both cuts. Here one formula serves each of them. Can you draw a region where a cut across needs two?' },
    ],
    controls: [slider('x', 'cut at x', 0, 2, 0.02, 0.8, n2), slider('y', 'cut at y', 0, 4, 0.05, 2.5, n2)],
    draw(g, at, v) {
      const end = at(5), W = [-0.9, 3.4, -0.6, 4.7], X = mix(mix(0.7 * at(1), 2, at(2)), v.x, end), Y = mix(mix(1.4 * at(3), 4, at(4)), v.y, end), up = Math.max(at(1) * (1 - at(3)), end), ac = Math.max(at(3), end), swX = at(2) * (1 - at(3)), swY = at(4) * (1 - end);
      g.panel([18, 8, 364, 250], W, () => {
        g.poly([[0, 4], ...range(41, (i) => [i / 20, (i / 20) ** 2])], { c: 'blue', w: 0, fill: 0.2 * at(0) });
        if (swX > 0) g.poly([[0, 4], ...range(41, (i) => { const x = Math.min(X, i / 20); return [x, x * x]; }), [X, 4]], { c: 'yellow', w: 0, fill: 0.3 * swX }); if (swY > 0) g.poly([[0, 0], ...range(41, (i) => { const y = Math.min(Y, i / 10); return [Math.sqrt(y), y]; }), [0, Y]], { c: 'green', w: 0, fill: 0.35 * swY });
        g.line([[W[0], 0], [W[1], 0]], { c: 'soft', w: 1.5 }); g.line([[0, W[2]], [0, W[3]]], { c: 'soft', w: 1.5 }); g.line(range(44, (i) => [i / 20, (i / 20) ** 2]), { c: 'blue', w: 3 }); g.line([[0, 4], [2, 4]], { c: 'blue', w: 3 });
        if (up > 0) { g.line([[X, X * X], [X, 4]], { c: 'yellow', w: 5, o: up }); g.dot([X, X * X], { r: 5, c: 'yellow', o: up }); g.dot([X, 4], { r: 5, c: 'yellow', o: up }); } if (ac > 0) { g.line([[0, Y], [Math.sqrt(Y), Y]], { c: 'green', w: 5, o: ac }); g.dot([0, Y], { r: 5, c: 'green', o: ac }); g.dot([Math.sqrt(Y), Y], { r: 5, c: 'green', o: ac }); }
      });
      hud(g); g.text(`y from ${n2(X * X)} to 4`, [20, 284], { align: 'left', size: 14, c: 'yellow', o: up }); g.text(`x from 0 to ${n2(Math.sqrt(Y))}`, [384, 284], { align: 'right', size: 14, c: 'green', o: ac });
    },
  },
  '34.2': {
    title: 'How much a map stretches a tile',
    beats: [
      { say: 'On the left a plane with coordinates $u$ and $v$. A map sends each of its points to a point on the right.' },
      { say: 'It sends the square grid to a curved one. Follow one yellow tile.' },
      { say: 'The tile lands as something close to a parallelogram. Its sides are the small steps in $u$ and in $v$, carried over.' },
      { say: 'So its size is a determinant of the four partial derivatives. Here it comes to $4(u^2+v^2)$ times the old size.' },
      { say: 'Farther out the same tile grows much more. To add up on the right, each tile must count with its new size.' },
      { say: 'Move the tile. Where is it not stretched at all, and where does it shrink?' },
    ],
    controls: [slider('u', 'u, middle of the tile', 0.1, 1.4, 0.01, 0.4, n2), slider('v', 'v, middle of the tile', 0.1, 1.4, 0.01, 0.9, n2)],
    draw(g, at, v) {
      const end = at(5), T = (a, b) => [a * a - b * b, 2 * a * b], d = 0.2, u0 = mix(mix(0.45, 1.15, at(4)), v.u - d / 2, end), v0 = mix(mix(0.4, 0.8, at(4)), v.v - d / 2, end), go = at(1), k = (a, b) => { const [x, y] = T(a, b); return [mix(a, x, go), mix(b, y, go)]; }, grid = range(8, (i) => i * d), M = 1.4;
      g.panel([10, 34, 170, 200], [-0.12, 1.62, -0.12, 1.92], () => { for (const c of grid) { g.line([[c, 0], [c, M]], { c: 'blue', w: 1.5, o: 0.7, upto: at(0) }); g.line([[0, c], [M, c]], { c: 'soft', w: 1.5, o: 0.7, upto: at(0) }); } g.rect(u0, v0, d, d, { c: 'yellow', w: 2, fill: 0.6 }); });
      g.panel([190, 34, 204, 200], [-2.2, 2.3, -0.3, 4.11], () => {
        if (go <= 0) return; for (const c of grid) { g.line(range(29, (i) => k(c, (M * i) / 28)), { c: 'blue', w: 1.5, o: 0.7 * go }); g.line(range(29, (i) => k((M * i) / 28, c)), { c: 'soft', w: 1.5, o: 0.7 * go }); }
        const E = range(9, (i) => (d * i) / 8), P = [...E.map((e) => k(u0 + e, v0)), ...E.map((e) => k(u0 + d, v0 + e)), ...E.map((e) => k(u0 + d - e, v0 + d)), ...E.map((e) => k(u0, v0 + d - e))]; g.poly(P, { c: 'yellow', w: 2, fill: 0.6, o: go });
        const o = Math.max(at(2), end); if (o > 0) { const p = T(u0, v0), a = [2 * u0 * d, 2 * v0 * d], b = [-2 * v0 * d, 2 * u0 * d]; g.arrow(p, [p[0] + a[0], p[1] + a[1]], { c: 'red', w: 3, o }); g.arrow(p, [p[0] + b[0], p[1] + b[1]], { c: 'green', w: 3, o }); }
      });
      hud(g); g.text('u and v', [95, 20], { size: 13, c: 'soft' }); g.text('x = u² − v², y = 2uv', [292, 20], { size: 13, c: 'soft', o: go }); g.text(`stretched ${n2(4 * ((u0 + d / 2) ** 2 + (v0 + d / 2) ** 2))} times`, [200, 268], { size: 15, bold: true, c: 'yellow', o: Math.max(at(3), end) });
    },
  },
  '34.3': {
    title: 'A tile of a ball',
    beats: [
      { say: 'In a ball, name a point by its distance $\\rho$ from the centre, its angle $\\phi$ from the top, and its turn $\\theta$ round the axis.' },
      { say: 'Change all three a little. The point fills a small tile. How big is it?' },
      { say: 'Outwards its side is $d\\rho$. Down along the big circle of radius $\\rho$ its side is $\\rho\\,d\\phi$.' },
      { say: 'Sideways it moves on a smaller circle, round the axis. That circle has the radius $\\rho\\sin\\phi$.' },
      { say: 'So the third side is $\\rho\\sin\\phi\\,d\\theta$, and the tile is $\\rho^2\\sin\\phi\\,d\\rho\\,d\\phi\\,d\\theta$. Near the top it is thin.' },
      { say: 'Move the tile. In which band of $\\phi$ is most of the ball: near the poles or near the middle?' },
    ],
    controls: [slider('f', 'angle from the top', 5, 165, 1, 60, (x) => `${x.toFixed(0)}°`), slider('p', 'distance', 0.3, 1, 0.01, 0.8, n2)],
    draw(g, at, v) {
      const end = at(5), phi = (mix(mix(75, 18, at(4)), v.f, end) * PI) / 180, rho = mix(0.8, v.p, end), dp = 0.24, dr = 0.17, dt = 0.42, th0 = 0.35, tilt = 0.42, S = (r, f, t) => { const x = r * Math.sin(f) * Math.cos(t), y = r * Math.sin(f) * Math.sin(t), z = r * Math.cos(f); return [x * 1, z * Math.cos(tilt) - y * -Math.sin(tilt) * -1]; };
      // screen: x to the right, height z raised, depth y towards the viewer lowers the point
      const f1 = Math.min(PI - 0.02, phi + dp), full = at(0), tile = at(1);
      g.panel([60, 6, 280, 262], [-1.2, 1.2, -1.12, 1.12], () => {
        g.line(range(61, (i) => [Math.cos((2 * PI * i) / 60), Math.sin((2 * PI * i) / 60)]), { c: 'soft', w: 2 }); g.line(range(61, (i) => S(1, PI / 2, (2 * PI * i) / 60)), { c: 'soft', w: 1, o: 0.7 }); g.line([S(0, 0, 0), S(1.12, 0, 0)], { c: 'soft', w: 1.5, dash: true });
        const T = PI / 2 - th0, big = range(41, (i) => S(rho, (PI * i) / 40, T)), small = range(61, (i) => S(rho, phi, (2 * PI * i) / 60));
        g.line([[0, 0], S(rho, phi, T)], { c: 'ink', w: 2.5, upto: full }); g.line(big, { c: 'blue', w: 2, o: 0.8 * Math.max(at(2), end) }); g.line(small, { c: 'red', w: 2, o: 0.9 * Math.max(at(3), end), upto: Math.max(at(3), end) }); if (at(3) > 0) g.line([[0, S(rho * Math.cos(phi), 0, 0)[1]], S(rho, phi, T)], { c: 'red', w: 2, dash: true, o: Math.max(at(3), end) });
        if (tile > 0) { const A = T, B = T + dt * tile, r1 = rho + dr * tile, f2 = phi + (f1 - phi) * tile, q = (r, f, t) => S(r, f, t), arc = (r, f) => range(9, (i) => q(r, f, A + ((B - A) * i) / 8)), mer = (r, t) => range(9, (i) => q(r, phi + ((f2 - phi) * i) / 8, t)); g.poly([...arc(r1, phi), ...mer(r1, B), ...arc(r1, f2).reverse(), ...mer(r1, A).reverse()], { c: 'yellow', w: 2, fill: 0.6 }); g.poly([...mer(r1, A), ...mer(rho, A).reverse()], { c: 'yellow', w: 2, fill: 0.35 }); g.poly([...arc(r1, phi), ...arc(rho, phi).reverse()], { c: 'yellow', w: 2, fill: 0.45 }); }
        g.dot(S(rho, phi, T), { r: 5, c: 'ink' });
      });
      hud(g); g.text(`radius of the red circle ${n2(rho * Math.sin(phi))}`, [20, 286], { align: 'left', size: 13, c: 'red', o: Math.max(at(3), end) }); g.text(`ρ² sin φ = ${n2(rho * rho * Math.sin(phi))}`, [384, 286], { align: 'right', size: 14, bold: true, c: 'yellow', o: Math.max(at(4), end) }); void n1;
    },
  },
};
