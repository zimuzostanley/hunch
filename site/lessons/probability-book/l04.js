// Chapter 4: the host's knowledge is the evidence; independence as "the same share inside as outside".
import { PIX, clamp, fix, memo, mix, pool, range, tour } from './tools.js';

/** 2000 games with n doors; you hold door 0 and the host leaves one other door shut. A knowing host never shows the car; a forgetful one leaves a random door and spoils the game if the car is shown. */
const games = memo((n, knows) => { const u = pool(4141, 4000); let stay = 0, sw = 0, valid = 0, shown = null; for (let t = 0; t < 2000; t++) { const car = Math.floor(u[2 * t] * n), other = 1 + Math.floor(u[2 * t + 1] * (n - 1)), left = knows && car !== 0 ? car : other, spoiled = car !== 0 && car !== left; if (!shown && car !== 0 && (knows || spoiled)) shown = { car, left }; if (spoiled) continue; valid++; if (car === 0) stay++; else sw++; } return { stay, sw, valid, shown }; });

export default {
  '4.1': {
    title: 'What the host knows is the evidence',
    beats: [
      { say: 'Three doors, one car. You hold door 1. The host, who knows where the car is, opens another door to show a goat, and offers you the last one. Two doors left: is it 50:50?' },
      { say: 'Play 2000 games and never switch. You win when your first pick was right, about a third of the time. Nothing the host does can touch the door you already hold.' },
      { say: 'Switching wins exactly when your first pick was wrong, because the host has removed the other goat for you. That is the remaining two thirds.' },
      { say: 'It is not 50:50 because his door was not chosen at random. When you are wrong he has no choice, and his forced move points straight at the car.' },
      { say: 'Let the host forget where the car is and open at random. A third of games are spoiled when he shows the car. In the rest, switching wins only half the time.' },
      { say: 'Add doors: the host opens all but one. Turn his knowledge off and on. The doors you see are the same. Why does the evidence differ?' },
    ],
    controls: [{ id: 'n', label: 'doors', min: 3, max: 10, step: 1, value: 3 }, { id: 'h', label: 'host knows (0 no, 1 yes)', min: 0, max: 1, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, v.n > 6 ? 3 : v.n + 4)) : 3, blend = end > 0 ? (v.h ? 0 : 1) : at(4), knows = blend < 0.5, yes = games(n, true), no = games(n, false), sim = knows ? yes : no;
      const w = Math.min(56, 350 / n), x0 = 200 - (w * n) / 2, ex = sim.shown ?? { car: 1, left: 1 }, opened = clamp(at(0) * 2 - 0.6);
      range(0, n - 1).forEach((i) => { const mine = i === 0, shut = mine || i === ex.left, car = i === ex.car, x = x0 + i * w, bad = car && !shut; g.rect(x + 3, 30, w - 6, 62, { c: mine ? 'blue' : bad ? 'red' : car && at(2) > 0 ? 'yellow' : 'soft', w: 2, fill: shut ? (car ? 0.15 + 0.45 * at(2) : 0.3) : bad ? 0.5 : 0.3 * (1 - opened), o: at(0) }); if (w > 30) g.text(String(i + 1), [x + w / 2, 20], { size: 12, c: mine ? 'blue' : 'soft', o: at(0) }); if (!shut) g.text(bad ? 'car' : 'goat', [x + w / 2, 61], { size: w > 44 ? 12 : 11, c: bad ? 'red' : 'soft', o: at(0) * opened * (w > 34 || bad ? 1 : 0) }); if (car && shut) g.text('car', [x + w / 2, 61], { size: 12, bold: true, c: 'yellow', o: at(2) }); });
      g.text('yours', [x0 + w / 2, 104], { size: 12, c: 'blue', o: at(0) });
      if (knows && ex.left !== 0) { const from = x0 + (ex.left === 1 ? 2.5 : 1.5) * w, to = x0 + (ex.left + 0.5) * w; g.text('he had to leave this one', [clamp(to + 50, 110, 290), 124], { size: 12, c: 'yellow', o: at(3) * (n === 3 ? 1 : 0) }); g.arrow([from, 104], [to, 96], { c: 'yellow', w: 2, upto: at(3), o: at(3) * (n === 3 && ex.left !== 1 ? 1 : 0) }); g.dot([to, 100], { c: 'yellow', r: 3 + 3 * at(3), ring: true, o: at(3) }); }
      const base = 268, H = 110, share = (s, key) => s[key] / Math.max(1, s.valid), bar = (x, key, label, exact, o) => { const t = mix(share(yes, key), share(no, key), blend); g.rect(x, base - H * t * o, 70, H * t * o + 1, { c: key === 'stay' ? 'blue' : 'green', w: 0, fill: 0.85, o: clamp(o * 3) }); g.line([[x - 8, base - H * exact], [x + 78, base - H * exact]], { c: 'yellow', w: 1.5, dash: true, o }); g.text(label, [x + 35, base + 14], { size: 13, c: key === 'stay' ? 'blue' : 'green', o: clamp(o * 3) }); g.text(fix(t, 3), [x + 35, base - H * t * o - 12], { size: 14, bold: true, c: 'ink', o }); };
      g.line([[40, base], [300, base]], { c: 'soft', w: 1.5, o: at(1) });
      bar(70, 'stay', 'stay', mix(1 / n, 0.5, blend), at(1)); bar(190, 'sw', 'switch', mix((n - 1) / n, 0.5, blend), at(2));
      g.text('dashes: exact', [388, 150], { align: 'right', size: 12, c: 'yellow', o: at(1) });
      g.text('games spoiled', [388, 200], { align: 'right', size: 12, c: 'red', o: Math.max(at(4), end) * blend }); g.text(String(Math.round(blend * (2000 - no.valid))), [388, 220], { align: 'right', size: 15, bold: true, c: 'red', o: Math.max(at(4), end) * blend });
      g.text('games counted', [388, 244], { align: 'right', size: 12, c: 'soft', o: at(1) }); g.text(String(Math.round(mix(2000, no.valid, blend))), [388, 262], { align: 'right', size: 14, bold: true, c: 'soft', o: at(1) });
    },
  },
  '4.2': {
    title: 'Independent: the same share inside as outside',
    beats: [
      { say: 'A square of area 1. The blue band is the event B, 40% of the square. The yellow band is A, half of it. Here A cuts across B just as it cuts across everything.' },
      { say: 'So inside B, A still takes up half: $P(A \\mid B) = P(A)$. Learning that B happened tells you nothing about A. That is what independence means.' },
      { say: 'The overlap is then a plain rectangle, $0.5 \\times 0.4 = 0.2$. The product rule $P(A \\cap B) = P(A)P(B)$ is the area of that rectangle.' },
      { say: 'Now link them. Push A up inside B and down outside, keeping its total at a half. The overlap is more than the product, and learning B raises the chance of A.' },
      { say: 'Push the other way until they no longer meet. Disjoint is not independent. It is the far end of dependence: learning B rules A out.' },
      { say: 'Slide the link and the two sizes. Can events with $P(A) + P(B) > 1$ ever be disjoint? At which link is the product rule exactly true?' },
    ],
    controls: [{ id: 'k', label: 'link', min: -100, max: 100, step: 5, value: 0 }, { id: 'a', label: 'P(A) %', min: 10, max: 90, step: 5, value: 50 }, { id: 'b', label: 'P(B) %', min: 10, max: 90, step: 5, value: 40 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? v.a / 100 : 0.5, b = end > 0 ? v.b / 100 : 0.4, link = end > 0 ? tour(end, v.k / 100, v.k > 0 ? -1 : 1) : at(4) > 0 ? mix(0.7, -1, at(4)) : 0.7 * at(3);
      const hi = Math.min(1, a / b), lo = Math.max(0, (a - (1 - b)) / b), pin = link >= 0 ? a + link * (hi - a) : a + link * (a - lo), pout = (a - b * pin) / (1 - b), X = 24, Y = 46, s = 200;
      g.rect(X, Y, s, s, { c: 'soft', w: 1.5, fill: 0.06, o: at(0) });
      g.rect(X, Y, s * b, s, { c: 'blue', w: 1.5, fill: 0.3, o: at(0) }); g.text('B', [X + (s * b) / 2, Y - 12], { size: 14, bold: true, c: 'blue', o: at(0) });
      const grow = clamp(at(0) * 2 - 0.8);
      g.rect(X, Y + s - s * pin, s * b * grow, s * pin, { c: 'yellow', w: 0, fill: 0.55, o: at(0) }); g.rect(X + s * b, Y + s - s * pout, s * (1 - b) * grow, s * pout, { c: 'yellow', w: 0, fill: 0.3, o: at(0) });
      g.text('A', [X - 11, Y + s - Math.max(8, (s * pin) / 2)], { size: 14, bold: true, c: 'yellow', o: at(0) * grow });
      g.rect(X, Y, s * b, s, { c: 'ink', w: 2.5, fill: 0, o: at(1) * (1 - at(2)) }); g.rect(X, Y + s - s * pin, s * b, s * pin, { c: 'ink', w: 2.5, fill: 0, o: at(2) });
      const row = (label, value, y, c, o) => { g.text(label, [340, y], { align: 'right', size: 13, c, o }); g.text(value, [348, y], { align: 'left', size: 14, bold: true, c, o }); };
      row('P(A)', fix(a, 2), 60, 'yellow', at(0)); row('P(B)', fix(b, 2), 82, 'blue', at(0)); row('P(A given B)', fix(pin, 2), 116, 'ink', at(1)); row('P(A and B)', fix(b * pin, 3), 150, 'ink', at(2)); row('P(A) × P(B)', fix(a * b, 3), 172, 'soft', at(2));
      const d = b * pin - a * b, verdict = Math.abs(d) < 1e-9 ? ['independent', 'green'] : pin < 1e-9 ? ['disjoint: B rules A out', 'red'] : d > 0 ? ['B makes A more likely', 'pink'] : ['B makes A less likely', 'pink'];
      g.text(verdict[0], [388, 206], { align: 'right', size: 14, bold: true, c: verdict[1], o: at(1) });
      g.text('share of A inside B', [X, Y + s + 16], { align: 'left', size: 12, c: 'soft', o: at(1) }); g.text(fix(pin, 2), [X + 124, Y + s + 16], { align: 'left', size: 13, bold: true, c: 'ink', o: at(1) }); g.text('outside', [X + 168, Y + s + 16], { align: 'left', size: 12, c: 'soft', o: at(1) }); g.text(fix(pout, 2), [X + 216, Y + s + 16], { align: 'left', size: 13, bold: true, c: 'ink', o: at(1) });
    },
  },
};
