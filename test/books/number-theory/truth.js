// Judges a line of a proof by its numbers: every relation between closed terms, such as 3 \cdot 5 \equiv 1 \pmod 7, is worked out exactly.
const g = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const q = (n, d = 1n) => { if (!d) throw 0; const k = g(n, d) || 1n; return d < 0n ? [-n / k, -d / k] : [n / k, d / k]; }, floor = ([n, d]) => { const x = n / d; return n % d && n < 0n ? x - 1n : x; };
const whole = (x) => { if (x[1] !== 1n) throw 0; return x[0]; };
/** An exact fraction [n, d] for a closed term of arithmetic, or null when a letter or anything else unknown is in it. */
export function closed(tex) {
  const s = tex.replace(/\\left\((?=\\frac)/g, '?').replace(/\\left|\\right|\\,|\\ |\\bigl|\\bigr/g, '').replace(/\\cdot|\\times/g, '*').replace(/\\operatorname\{lcm\}/g, '\\lcm').trim(); if (!s) return null; let i = 0;
  const sp = () => { while (s[i] === ' ') i++; }, has = (t) => { sp(); if (s.startsWith(t, i)) { i += t.length; return true; } return false; }, need = (t) => { if (!has(t)) throw 0; };
  const arg = () => { sp(); if (has('{')) { const x = sum(); need('}'); return x; } if (/\d/.test(s[i] ?? '')) return q(BigInt(s[i++])); throw 0; };
  const atom = () => {
    sp(); const m = /^\d+/.exec(s.slice(i)); let x;
    if (m) { i += m[0].length; x = q(BigInt(m[0])); } else if (/^v_(\{\d+\}|\d)/.test(s.slice(i))) { i += 2; const p = whole(arg()); sp(); const t = s[i] === '\\' ? atom() : (need('('), ((v) => (need(')'), v))(sum())); if (!t[0]) throw 0; let v = 0n, [n, d] = t; while (n % p === 0n) { n /= p; v++; } while (d % p === 0n) { d /= p; v--; } x = q(v); }
    else if (/^\\(varphi|sigma|mu)\(/.test(s.slice(i))) { const f = s[i + 1]; i = s.indexOf('(', i) + 1; let n = whole(sum()); need(')'); if (n < 1n || n > 10n ** 10n) throw 0; let v = 1n; for (let p = 2n; n > 1n; p++) { if (p * p > n) p = n; if (n % p) continue; let k = 0n; while (n % p === 0n) { n /= p; k++; } v *= f === 'v' ? p ** (k - 1n) * (p - 1n) : f === 's' ? (p ** (k + 1n) - 1n) / (p - 1n) : k > 1n ? 0n : -1n; } x = q(v); }
    else if (has('?\\frac')) { let a = whole(arg()), n = whole(arg()), v = 1n; need(')'); if (n < 1n || n % 2n === 0n) throw 0; for (a = ((a % n) + n) % n; a; [a, n] = [n % a, a]) { while (a % 2n === 0n) { a /= 2n; if (n % 8n === 3n || n % 8n === 5n) v = -v; } if (a % 4n === 3n && n % 4n === 3n) v = -v; } x = q(n === 1n ? v : 0n); } else if (has('\\frac')) { const a = arg(), b = arg(); x = q(a[0] * b[1], a[1] * b[0]); } else if (has('\\lfloor')) { x = q(floor(sum())); need('\\rfloor'); } else if (has('\\lceil')) { const [n, d] = sum(); need('\\rceil'); x = q(-floor([-n, d])); } else if (has('\\binom')) { let n = whole(arg()), k = whole(arg()), v = 1n; if (n > 400n || k < 0n) throw 0; for (let j = 1n; j <= k; j++) v = (v * (n - k + j)) / j; x = q(v); } else if (has('\\gcd(')) { let v = whole(sum()); while (has(',')) v = g(v, whole(sum())); need(')'); x = q(v); } else if (has('\\lcm(')) { let v = whole(sum()); while (has(',')) { const w = whole(sum()); v = (v / g(v, w)) * w; } need(')'); x = q(v); } else if (has('|')) { const v = sum(); need('|'); x = [v[0] < 0n ? -v[0] : v[0], v[1]]; } else if (has('(')) { x = sum(); need(')'); } else throw 0;
    for (;;) { if (has('!')) { const n = whole(x); if (n > 300n || n < 0n) throw 0; let v = 1n; for (let j = 2n; j <= n; j++) v *= j; x = q(v); } else if (has('^')) { const e = whole(arg()); if (e > 3000n || e < -50n) throw 0; x = e < 0n ? q(x[1] ** -e, x[0] ** -e) : [x[0] ** e, x[1] ** e]; } else return x; }
  };
  const term = () => { let x = atom(); for (;;) { sp(); if (has('*')) { const y = atom(); x = q(x[0] * y[0], x[1] * y[1]); } else if (/^(\(|\?|\\frac|\\binom|\\lfloor)/.test(s.slice(i))) { const y = atom(); x = q(x[0] * y[0], x[1] * y[1]); } else return x; } };
  const sum = () => { sp(); let sign = has('-') ? -1n : 1n, x = term(); x = [sign * x[0], x[1]]; for (;;) { if (has('+')) sign = 1n; else if (has('-')) sign = -1n; else return x; const y = term(); x = q(x[0] * y[1] + sign * y[0] * x[1], x[1] * y[1]); } };
  try { const x = sum(); sp(); return i === s.length ? x : null; } catch { return null; }
}
const OPS = /\\not\\equiv|\\equiv|\\nmid|\\mid|\\ne(?![a-z])|\\le(?![a-z])|\\ge(?![a-z])|<|>|=/g;
/** One entry for each relation between two closed terms in the line: true or false. */
export function relations(line) {
  const out = []; for (const [k, seg] of line.split('$').entries()) if (k % 2) {
    let m = null; const body = seg.replace(/\\pmod\s*(\{([^{}]*(?:\{[^{}]*\})?[^{}]*)\}|(\d))/g, (_, __, a, b) => { m = closed(a ?? b); return ''; }), ops = body.match(OPS) ?? [], parts = body.split(OPS).map(closed);
    ops.forEach((op, j) => { const a = parts[j], b = parts[j + 1]; if (!a || !b) return; const d = a[0] * b[1] - b[0] * a[1];
      if (/equiv/.test(op)) { if (!m || a[1] !== 1n || b[1] !== 1n) return; out.push((d % m[0] === 0n) === (op === '\\equiv')); } else if (/mid/.test(op)) { if (a[1] !== 1n || b[1] !== 1n || !a[0]) return; out.push((b[0] % a[0] === 0n) === (op === '\\mid')); } else out.push({ '=': !d, '\\ne': Boolean(d), '<': d < 0n, '>': d > 0n, '\\le': d <= 0n, '\\ge': d >= 0n }[op]); });
  } return out;
}
