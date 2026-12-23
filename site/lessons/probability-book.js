import { during, mix } from './stage.js';
const pct = (x) => `${Math.round(x * 1000) / 10}%`;

export default {
  5: {
    title: 'Why a good test can still mislead',
    beats: [
      { say: 'Let this square be everyone who takes a test for some illness.' },
      { say: 'Only a thin strip on the left is ill. That’s the starting chance, before any test.' },
      { say: 'The test catches most of them. Shade the part of the strip that tests positive.' },
      { say: 'It also wrongly flags a small share of healthy people. But that share is taken from a very wide strip.' },
      { say: 'You test positive. That throws away everyone unshaded. You’re somewhere in what is left.' },
      { say: 'Push the two shaded pieces together. How much of it is really the ill strip?', move: 3.6 },
      { say: 'Bayes’ rule is this one picture: ill and positive, out of all positives. Make the illness common and watch it change.' },
    ],
    controls: [{ id: 'p', label: 'ill', min: 0.01, max: 0.6, step: 0.01, value: 0.05, format: pct }, { id: 's', label: 'caught', min: 0.5, max: 1, step: 0.01, value: 0.9, format: pct }, { id: 'f', label: 'false alarm', min: 0, max: 0.4, step: 0.01, value: 0.09, format: pct }],
    draw(g, at, v) {
      g.view([0, 400, 300, 0], true);
      const { p, s, f } = v, X = 24, Y = 26, S = 236, split = mix(S, S * p, 1), ill = split * at(1), tp = S * s, fp = S * f, gone = at(4), join = at(5), post = (p * s) / (p * s + (1 - p) * f || 1);
      g.rect(X, Y, S, S, { c: 'soft', fill: 0.16, w: 1, o: at(0) * (1 - 0.75 * gone) });
      g.rect(X, Y, ill, S, { c: 'red', fill: 0.22, w: 1, o: at(1) * (1 - 0.75 * gone) });
      const base = Y + S; g.rect(X, base - tp * at(2), ill, tp * at(2), { c: 'red', fill: 0.95, w: 0, o: at(2) }); g.rect(X + split, base - fp * at(3), S - split, fp * at(3), { c: 'blue', fill: 0.85, w: 0, o: at(3) });
      g.text('everyone', [X + S / 2, 14], { c: 'soft', o: at(0) * (1 - at(1)), size: 13 }); g.text(`ill, ${pct(p)}`, [X, 14], { c: 'red', align: 'left', o: at(1), size: 13 }); g.text('healthy', [X + S, 14], { c: 'soft', align: 'right', o: at(1), size: 13 });
      g.text('caught', [276, base - Math.max(40, tp / 2) - 24], { c: 'red', align: 'left', size: 13, o: at(2) * (1 - join) }); g.text('false alarms', [276, base - Math.min(tp, Math.max(10, fp / 2))], { c: 'blue', align: 'left', size: 13, o: at(3) * (1 - join) });
      const R = 300, w = 66, a = S * post; g.rect(mix(X, R, join), mix(base - tp, base - S, join), mix(split, w, join), mix(tp, a, join), { c: 'red', fill: 0.95, w: 0, o: join }); g.rect(mix(X + split, R, join), mix(base - fp, base - S + a, join), mix(S - split, w, join), mix(fp, S - a, join), { c: 'blue', fill: 0.85, w: 0, o: join });
      g.text('all positives', [R + w / 2, 14], { o: during(at(5), 0.6, 1), size: 13 }); g.text(pct(post), [R + w / 2, base - S + Math.max(12, Math.min(S - 12, a / 2))], { size: 18, bold: true, o: during(at(5), 0.6, 1) });
      g.tex(`\\frac{${pct(p).replace('%', '\\%')} \\times ${pct(s).replace('%', '\\%')}}{\\text{all positives}} = ${pct(post).replace('%', '\\%')}`, [142, 280], { size: 13, o: at(6), c: 'yellow' });
    },
  },
};
