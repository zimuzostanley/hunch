// Chapter 24: a certificate signed by hand, a chain checked link by link, how long a revoked key keeps working, trust as an OR, Merkle audit paths, and the web of trust.
import { L, T, box, check, cross, during, live, mark, pw, px, range, step } from './b-lib.js';

const N = 3233, E = 17, D = 2753;
// Lesson 24.4: one slider over (certificate, log height) pairs, so the label always names the certificate drawn.
const LEAF = []; for (let h = 1; h <= 4; h++) for (let i = 1; i <= 2 ** h; i++) LEAF.push([i, h]);

export default {
  24: {
    title: 'A certificate, signed by hand',
    beats: [
      { say: 'Alice wants her bank’s public key. Eve runs the café WiFi, so Eve answers, and hands Alice her own key as the bank’s.' },
      { say: 'Every signature check Alice runs will pass, for Eve’s messages. Signatures say “made with this key”, never whose key it is.' },
      { say: 'A certificate is one signed sentence: “this key belongs to bank.example until this date”, signed by a CA Alice already trusts.', move: 3 },
      { say: 'Toy CA: $n = 3233 = 61 \\cdot 53$, $e = 17$, $d = 2753$. The body hashes to $m = 100$, and the CA signs $\\sigma = 100^{2753} \\bmod 3233 = 1391$.' },
      { say: 'Alice, who holds only $(3233, 17)$, computes $1391^{17} \\bmod 3233 = 100$. It matches the hash of the body: she accepts the key.' },
      { say: 'Eve puts her key in the body. The body now hashes to another number, but $1391^{17}$ is still 100. Rejected.' },
      { say: 'Choose the body’s hash and sign it. Then let Eve change the body after signing.' },
    ],
    controls: [{ id: 'm', label: 'body hashes to', min: 2, max: 400, step: 1, value: 65 }, { id: 'eve', label: 'Eve edits the body', min: 0, max: 1, step: 1, value: 0, format: (x) => (x ? 'yes' : 'no') }],
    draw(g, at, v) {
      px(g); live(g, at(6)); const end = at(6) > 0, m = end ? v.m : 100, eve = end ? v.eve > 0 : at(5) > 0, s = pw(m, D, N), h = eve ? (m % 397) + 3 : m, back = pw(s, E, N), ok = back === h;
      const o0 = end ? 0.5 : at(0) * (1 - at(2) * 0.5); T(g, 'Alice', 60, 30, { bold: true, c: 'blue', o: o0 || 0.5 }); T(g, 'Eve', 200, 30, { bold: true, c: 'red', o: o0 || 0.5 }); T(g, 'bank.example', 336, 30, { bold: true, c: 'green', o: o0 || 0.5 });
      if (!end) { const t = during(at(0), 0.2, 0.9); g.arrow([186, 56], [186 - 110 * t, 56], { c: 'red', w: 2, o: o0 }); box(g, '“bank’s key”', 196 - 110 * t, 72, 92, 22, { c: 'red', o: o0, size: 12 }); cross(g, 290, 56, at(0) * (1 - at(2))); T(g, 'real key never arrives', 300, 92, { size: 12, c: 'soft', o: at(0) * (1 - at(2)) }); T(g, 'signatures check: yes  ·  whose key: unknown', 200, 120, { c: 'yellow', size: 12, o: at(1) * (1 - at(2)) }); }
      const oc = end ? 1 : at(2); box(g, '', 104, 196, 176, 124, { c: 'yellow', o: oc, fill: 0.06 }); L(g, 'certificate', 24, 146, { c: 'yellow', bold: true, o: oc }); L(g, `subject  bank.example`, 24, 170, { size: 12, o: oc }); L(g, eve ? 'key  Eve’s key' : 'key  bank’s key', 24, 190, { size: 12, c: eve ? 'red' : 'ink', o: oc }); if (!end && at(5) > 0) { const t = during(at(5), 0, 0.6); g.arrow([200 - 40 * t, 110], [170 - 40 * t, 182], { c: 'red', w: 2, o: at(5) }); T(g, 'Eve edits', 210, 104, { size: 12, c: 'red', o: at(5) }); } L(g, 'until  31 Dec 2027', 24, 210, { size: 12, o: oc }); L(g, 'signed  CA', 24, 230, { size: 12, c: 'soft', o: oc });
      const o3 = end ? 1 : at(3); g.tex(`H(\\text{body}) = ${h}`, [300, 160], { size: 14, c: eve ? 'red' : 'ink', o: o3 }); g.tex(`\\sigma = ${m}^{2753} \\bmod 3233`, [296, 186], { size: 14, c: 'yellow', o: o3 }); g.tex(`= ${s}`, [296, 208], { size: 14, c: 'yellow', o: o3 });
      const o4 = end ? 1 : Math.max(at(4), at(5)); g.tex(`${s}^{17} \\bmod 3233 = ${back}`, [296, 234], { size: 14, c: 'blue', o: o4 }); if (o4 > 0) { mark(g, ok, 214, 258, o4); T(g, ok ? `${back} = ${h}: key accepted` : `${back} ≠ ${h}: rejected`, 306, 258, { c: ok ? 'green' : 'red', bold: true, o: o4 }); }
      T(g, 'the CA’s public key: (3233, 17)', 200, 286, { size: 12, c: 'soft', o: oc });
    },
  },
  '24.1': {
    title: 'A chain, link by link',
    beats: [
      { say: 'The site sends its own certificate and an intermediate’s. The browser holds one key of its own: the root’s, $(3233, 17)$.' },
      { say: 'Check the intermediate with the root’s key: $995^{17} \\bmod 3233 = 920$, its body’s hash. Now the intermediate’s key $(55, 3)$ is known.' },
      { say: 'Check the site’s certificate with that key: $23^{3} \\bmod 55 = 12$, its hash. The browser has learnt a key it never knew before.' },
      { say: 'Signatures are not all. Every link must also be in date, name its issuer as the subject above, and every signer must say cA = TRUE.', move: 3 },
      { say: 'Skip the cA check, and Eve’s own certificate for eve.example can sign one for bank.example. Every signature still verifies.' },
      { say: 'Break one link. Everything below it loses its trust, and nothing above it does.' },
    ],
    controls: [{ id: 'k', label: 'what fails', min: 0, max: 5, step: 1, value: 2, format: (x) => ['nothing', 'root unknown', 'middle expired', 'middle not a CA', 'wrong issuer', 'leaf name'][x] }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, k = end ? v.k : 0, eveOn = !end && at(4) > 0;
      const C = [{ y: 52, name: 'Oak Root', sub: 'key (3233, 17)', c: 'yellow', math: 'in the trust store' }, { y: 128, name: 'Hill CA', sub: 'key (55, 3)   cA = TRUE', c: 'blue', math: '995^{17} \\bmod 3233 = 920' }, { y: 204, name: 'bank.example', sub: 'cA = FALSE', c: 'green', math: '23^{3} \\bmod 55 = 12' }];
      const fail = end ? [null, 0, 1, 1, 2, 2][k] : null, reason = ['', 'root not in the store', 'intermediate out of date', 'cA = FALSE: may not sign', 'issuer is not “Hill CA”', 'name is not bank.example'][k];
      C.forEach((c, i) => { const o = i === 0 ? at(0) : end ? 1 : at(i === 1 ? 1 : 2) || at(0) * 0.4, bad = fail !== null && i >= fail; box(g, '', 104, c.y, 176, 52, { c: bad ? 'red' : c.c, o, fill: bad ? 0.2 : 0.08 }); T(g, c.name, 104, c.y - 10, { bold: true, o, c: bad ? 'red' : 'ink' }); T(g, i === 1 && end && k === 3 ? 'key (55, 3)   cA = FALSE' : c.sub, 104, c.y + 12, { size: 12, c: 'soft', o }); if (i) g.arrow([104, C[i - 1].y + 28], [104, c.y - 28], { c: bad ? 'red' : 'soft', w: 2, o }); });
      C.forEach((c, i) => { const o = end ? 1 : i === 0 ? at(0) : at(i); if (o <= 0) return; if (i) g.tex(c.math, [310, c.y - 6], { size: 14, c: c.c, o }); else T(g, c.math, 310, c.y - 6, { size: 12, c: 'yellow', o }); const ok = fail === null || i < fail; mark(g, ok, 210, c.y - 6, o); });
      const o3 = end ? 0 : at(3) * (1 - at(4)); ['in date', 'issuer = subject above', 'signers say cA = TRUE', 'name matches the site'].forEach((s, i) => { check(g, 222, 238 + i * 15, o3, 4); L(g, s, 234, 238 + i * 15, { size: 12, o: o3 }); });
      if (eveOn) { const o = at(4); box(g, 'eve.example  cA = FALSE', 296, 236, 176, 26, { c: 'red', o, size: 12 }); g.arrow([296, 250], [296, 268], { c: 'red', w: 2, o }); T(g, 'signs bank.example: accepted', 296, 282, { c: 'red', size: 12, bold: true, o }); }
      if (end) T(g, fail === null ? 'every link holds: the site’s key is trusted' : `fails: ${reason}`, 200, 266, { c: fail === null ? 'green' : 'red', bold: true });
    },
  },
  '24.2': {
    title: 'How long a stolen key keeps working',
    beats: [
      { say: 'A site’s key is stolen on day 32 and its certificate revoked on day 37. The certificate itself runs to day 90.' },
      { say: 'A browser that downloads a revocation list every 7 days may miss the news for 7 days: the thief is stopped by day 44.', move: 3 },
      { say: 'Live OCSP asks the CA each time. But if no answer means “carry on”, a thief who blocks the answer works to day 90.' },
      { say: 'With Must-Staple the site must hand over a fresh signed status. Each lasts 7 days, so the thief replays the last good one until day 44.' },
      { say: 'Or issue certificates for only 10 days. The thief cannot renew, so the stolen one dies by day 40, revoked or not.' },
      { say: 'Move the day of the theft, the refresh period and the lifetime of short certificates. Each red bar is the thief’s window.' },
    ],
    controls: [{ id: 't', label: 'key stolen on day', min: 30, max: 80, step: 1, value: 51 }, { id: 'f', label: 'list or staple lasts', min: 1, max: 14, step: 1, value: 4, format: (x) => `${x} days` }, { id: 'l', label: 'short certificates last', min: 3, max: 30, step: 1, value: 7, format: (x) => `${x} days` }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, t = end ? v.t : 32, rv = Math.min(90, t + 5), f = end ? v.f : 7, l = end ? v.l : 10, X = (d) => 30 + d * 3.6;
      g.line([[X(0), 250], [X(90), 250]], { c: 'soft', w: 2, o: at(0) }); [0, 30, 60, 90].forEach((d) => T(g, `day ${d}`, X(d), 266, { size: 12, c: 'soft', o: at(0) })); const o0 = at(0);
      g.line([[X(t), 40], [X(t), 244]], { c: 'red', w: 1.5, dash: true, o: o0 }); T(g, 'stolen', X(t), 30, { size: 12, c: 'red', o: o0 }); g.line([[X(rv), 52], [X(rv), 244]], { c: 'yellow', w: 1.5, dash: true, o: o0 }); T(g, 'revoked', Math.min(X(rv) + 26, 370), 46, { size: 12, c: 'yellow', o: o0 });
      const rows = [['revocation list', Math.min(90, rv + f), end ? 1 : at(1)], ['OCSP, fails open', 90, end ? 1 : at(2)], ['Must-Staple', Math.min(90, rv + f), end ? 1 : at(3)], [`${l}-day certificates`, Math.min(90, Math.ceil(t / l) * l === t ? t + l : Math.ceil(t / l) * l), end ? 1 : at(4)]];
      rows.forEach(([s, stop, o], i) => { const y = 82 + i * 42; L(g, s, 24, y - 12, { size: 12, o }); g.rect(X(t), y - 4, Math.max(2, X(stop) - X(t)), 12, { c: 'red', fill: 0.55, w: 1, o }); T(g, `${stop - t} days`, Math.min(X(stop) + 26, 376), y + 2, { size: 12, c: 'red', o }); });
    },
  },
  '24.3': {
    title: 'Trust is an OR',
    beats: [
      { say: 'A browser trusts dozens of root CAs, and any one of them may sign for any name at all.' },
      { say: 'So a false certificate for bank.example is accepted if any single CA signs it. One compromised CA, in red, is enough.' },
      { say: 'If each of $n$ CAs falls in a year with chance $p$, independently, some CA falls with chance $1 - (1 - p)^n$. Each CA added can only raise it.', move: 3 },
      { say: 'Name constraints, checked by the browser, confine a CA to some names. CAA records are read only by honest CAs as they issue; a compromised CA ignores them.' },
      { say: 'Transparency blocks nothing by itself. A browser wants proof the certificate was logged, and once it is logged the bank’s monitor sees it.' },
      { say: 'Choose how many CAs and how likely each is to fall.' },
    ],
    controls: [{ id: 'n', label: 'CAs trusted', min: 1, max: 100, step: 1, value: 40 }, { id: 'p', label: 'each falls per year', min: 1, max: 50, step: 1, value: 5, format: (x) => `${(x / 10).toFixed(1)}%` }],
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, n = end ? v.n : 40, p = end ? v.p / 1000 : 0.005, shown = Math.min(n, 40);
      range(shown, (i) => { const x = 30 + (i % 10) * 18, y = 40 + Math.floor(i / 10) * 18, red = i === 13 && (end ? n > 13 : at(1) > 0); g.circle([x, y], 6, { c: red ? 'red' : 'blue', fill: red ? 0.8 : 0.3, w: 1.5, o: at(0) }); });
      if (n > 40) T(g, `+${n - 40} more`, 120, 122, { size: 12, c: 'soft', o: at(0) }); const o1 = end ? 0 : at(1) * (1 - at(2)); box(g, 'fake bank.example', 300, 58, 132, 24, { c: 'red', o: o1, size: 12 }); T(g, 'browser accepts', 300, 88, { c: 'red', bold: true, o: o1 });
      const o2 = end ? 1 : at(2), Xp = (k) => 220 + k * 1.6, Yp = (q) => 130 - q * 100; if (o2 > 0) { g.line([[220, 130], [380, 130]], { c: 'soft', w: 1.5, o: o2 }); g.line([[220, 130], [220, 30]], { c: 'soft', w: 1.5, o: o2 }); g.line(range(101, (k) => [Xp(k), Yp(1 - (1 - p) ** k)]), { c: 'red', w: 2.5, o: o2 }); const q = 1 - (1 - p) ** n; g.dot([Xp(n), Yp(q)], { c: 'yellow', r: 5, o: o2 }); T(g, `n = ${n}: ${(q * 100).toFixed(1)}%`, 300, 146, { c: 'yellow', o: o2 }); T(g, '0', 212, 130, { size: 12, c: 'soft', o: o2 }); T(g, '1', 212, 30, { size: 12, c: 'soft', o: o2 }); }
      const o3 = end ? 0 : at(3) * (1 - at(4)); if (o3 > 0) { box(g, 'name constraint: *.gov.uk', 104, 186, 180, 24, { c: 'green', o: o3, size: 12 }); T(g, 'browser rejects bank.example', 104, 210, { size: 12, c: 'green', o: o3 }); box(g, 'CAA: only Hill CA', 300, 186, 150, 24, { c: 'yellow', o: o3, size: 12 }); T(g, 'rogue CA ignores it', 300, 210, { size: 12, c: 'red', o: o3 }); }
      const o4 = end ? 0 : at(4); if (o4 > 0) { box(g, 'not logged: rejected', 104, 200, 176, 26, { c: 'green', o: o4, size: 12 }); box(g, 'logged: bank sees it', 300, 200, 160, 26, { c: 'yellow', o: o4, size: 12 }); }
      if (end) T(g, 'one fallen CA can sign for any name', 200, 200, { c: 'red', bold: true });
      T(g, 'some CA falls: 1 − (1 − p)ⁿ', 200, 270, { size: 12, c: 'soft', o: o2 });
    },
  },
  '24.4': {
    title: 'Proof that a certificate is logged',
    beats: [
      { say: 'A transparency log hashes each certificate to a leaf, hashes pairs of hashes, and so on up to one root $R$, which the log signs.' },
      { say: 'To prove $c_3$ is in the log, it sends only the siblings on the way up: $h_4$, then $H_{12}$, then $H_{5..8}$.' },
      { say: 'The verifier hashes $c_3$ with them in turn and compares with the signed root. Leaves and nodes are hashed with different prefixes, so a false proof would need a collision.', move: 3 },
      { say: 'Eight leaves need three hashes. A billion leaves need thirty: one for each level, $\\lceil \\log_2 N \\rceil$ in all.' },
      { say: 'Choose a certificate in a log of 2, 4, 8 or 16. The siblings sent are yellow, the hashes the verifier computes green.' },
    ],
    controls: [{ id: 'k', label: 'certificate', min: 0, max: LEAF.length - 1, step: 1, value: 11, format: (x) => `c${LEAF[x][0]} of ${2 ** LEAF[x][1]}` }],
    draw(g, at, v) {
      px(g); live(g, at(4)); const end = at(4) > 0, H = end ? LEAF[v.k][1] : 3, n = 2 ** H, leaf = end ? LEAF[v.k][0] - 1 : 2, W = 360 / n, Y = (lv) => 230 - lv * (180 / H), Xn = (lv, j) => 20 + (j + 0.5) * W * 2 ** lv;
      for (let lv = 0; lv <= H; lv++) for (let j = 0; j < n / 2 ** lv; j++) { const on = j === leaf >> lv, sib = lv < H && j === ((leaf >> lv) ^ 1), oS = end ? 1 : at(1), oC = end ? 1 : at(2) * (lv > 0 ? 1 : 1), c = sib && oS > 0 ? 'yellow' : on && oC > 0 ? 'green' : 'soft'; if (lv < H) g.line([[Xn(lv, j), Y(lv) - 8], [Xn(lv + 1, j >> 1), Y(lv + 1) + 8]], { c: 'faint', w: 1.2, o: at(0) }); g.circle([Xn(lv, j), Y(lv)], Math.min(9, W / 2.4), { c, fill: c === 'soft' ? 0.1 : 0.45, w: 1.8, o: at(0) }); }
      if (!end) for (let lv = 0; lv <= H; lv++) { const j = leaf >> lv, r = Math.min(9, W / 2.4) + 5; if (lv < H) g.circle([Xn(lv, j ^ 1), Y(lv)], r, { c: 'yellow', w: 2, o: step(at(1), lv, H) * (1 - at(3)) }); g.circle([Xn(lv, j), Y(lv)], r, { c: 'green', w: 2, o: step(at(2), lv, H + 1) * (1 - at(3)) }); }
      range(n, (j) => (n <= 8 || j === leaf || (j % 4 === 0 && Math.abs(j - leaf) > 1)) && T(g, `c${j + 1}`, Xn(0, j), 254, { size: 12, c: j === leaf ? 'green' : 'soft', o: at(0) })); T(g, 'R', Xn(H, 0) + 18, Y(H), { bold: true, c: 'yellow', o: at(0) });
      const o3 = end ? 1 : at(3); T(g, `${n} leaves: ${H} sibling hash${H > 1 ? 'es' : ''} sent`, 200, 282, { c: 'yellow', o: o3 });
    },
  },
  '24.5': {
    title: 'A web of trust',
    beats: [
      { say: 'No CA here. You met Ann, Ben and Cat, checked their keys in person, and signed them. Their keys are valid to you.' },
      { say: 'You also trust Ann fully as an introducer. Ann signed Dov’s key, so Dov’s key is now valid to you.' },
      { say: 'Ben and Cat you trust only a little. Ben alone has signed Bob’s key, and one such signature is not enough.', move: 3 },
      { say: 'Cat signs Bob’s key too. Two signatures from keys you trust a little: Bob’s key is valid.' },
      { say: 'A valid key is not a trusted judge. Dov’s key is valid, but you have not said you trust Dov, so his signature on Eli’s key counts for nothing.' },
      { say: 'Set how much you trust each person. A key is valid with one signature from someone fully trusted, or two from people trusted a little.' },
    ],
    controls: ['Ben', 'Cat', 'Dov'].map((id, i) => ({ id, label: `trust ${id}`, min: 0, max: 2, step: 1, value: [1, 0, 2][i], format: (x) => ['none', 'a little', 'fully'][x] })),
    draw(g, at, v) {
      px(g); live(g, at(5)); const end = at(5) > 0, P = { You: [200, 40], Ann: [100, 120], Ben: [200, 120], Cat: [300, 120], Dov: [100, 220], Bob: [250, 220], Eli: [100, 278] };
      const sig = [['You', 'Ann'], ['You', 'Ben'], ['You', 'Cat'], ['Ann', 'Dov'], ['Ben', 'Bob'], ['Cat', 'Bob'], ['Dov', 'Eli'], ['Dov', 'Bob']], trust = end ? { Ann: 2, Ben: v.Ben, Cat: v.Cat, Dov: v.Dov } : { Ann: 2, Ben: 1, Cat: 1, Dov: 0 };
      const shown = end ? sig.length : at(4) > 0 ? 7 : at(3) > 0 ? 6 : at(2) > 0 ? 5 : at(1) > 0 ? 4 : 3, S = sig.slice(0, shown === 7 ? 7 : shown), valid = new Set(['You']); for (let more = true; more;) { more = false; for (const k of Object.keys(P)) { if (valid.has(k)) continue; const by = S.filter(([a, b]) => b === k && valid.has(a)), full = by.some(([a]) => a === 'You' || trust[a] === 2), half = by.filter(([a]) => trust[a] === 1).length; if (full || half >= 2) { valid.add(k); more = true; } } }
      S.forEach(([a, b], i) => { const [x1, y1] = P[a], [x2, y2] = P[b], d = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / d, (y2 - y1) / d], counts = valid.has(a) && (a === 'You' || trust[a] > 0), t = end ? 1 : at([0, 0, 0, 1, 2, 3, 4][i]); g.arrow([x1 + 20 * u[0], y1 + 20 * u[1]], [x2 - 20 * u[0], y2 - 20 * u[1]], { c: counts ? 'green' : 'faint', w: 2, upto: t, o: 1 }); });
      Object.entries(P).forEach(([k, p]) => { const ok = valid.has(k), seen = k === 'You' || S.some(([, b]) => b === k) || S.some(([a]) => a === k); if (!seen) return; g.circle(p, 18, { c: ok ? 'green' : 'soft', fill: ok ? 0.35 : 0.08, w: 2, o: at(0) }); T(g, k, p[0], p[1], { size: 12, bold: k === 'You', o: at(0) }); if (trust[k] !== undefined) T(g, ['no trust', 'a little', 'fully'][trust[k]], p[0] + (k === 'Cat' ? 46 : -46), p[1], { size: 12, c: trust[k] === 2 ? 'yellow' : trust[k] ? 'blue' : 'soft', o: at(0) }); });
      if (end) T(g, `valid keys: ${valid.size - 1}`, 340, 280, { c: 'green', bold: true });
    },
  },
};
