// "=" or "≈"? Works out both sides of every relation between plain numbers in a formula and prints the sign that is true: "=" when the two are
// equal, "≈" when the right side is the left one rounded. "x = 3 = 3" becomes "x = 3". Whatever it can't work out, it leaves as it is.
const SPACE = /(?:\s|\\,|\\;|\\!|\\ |\\left(?![a-z])|\\right(?![a-z])|\\bigl?(?![a-z])|\\bigr(?![a-z]))+/y, NUMBER = /\d+(?:\.\d+)?/y, STARTS = /\d|\(|\[|\\\{|\\[dt]?frac|\\[dt]?binom|\\sqrt|\\pi(?![a-z])|\\ln|\\log|e(?![a-z])/y;
const evaluate = (s) => {
  let i = 0; const fail = () => { throw 0; }, look = (re) => { re.lastIndex = i; return re.exec(s); }, skip = () => { const m = look(SPACE); if (m) i += m[0].length; };
  const at = (x) => { skip(); return s.startsWith(x, i); }, eat = (x) => (at(x) ? ((i += x.length), true) : false), need = (x) => { if (!eat(x)) fail(); };
  const sum = () => { let v = eat('-') ? -term() : term(); for (;;) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; } };
  const factor = () => (eat('-') ? -power() : power());
  const term = () => { let v = power(); for (;;) { if (eat('\\cdot') || eat('\\times')) v *= factor(); else if (eat('\\div') || eat('/')) v /= factor(); else if ((skip(), look(STARTS))) v *= power(); else return v; } };
  const group = () => { if (eat('{')) { const v = sum(); need('}'); return v; } const m = look(/\d/y); if (!m) fail(); i++; return Number(m[0]); };
  const power = () => { let v = atom(); for (;;) { if (eat('!')) { if (v > 170 || v % 1) fail(); let f = 1; for (let k = 2; k <= v; k++) f *= k; v = f; } else if (eat('^')) v **= group(); else if (eat('\\%')) v /= 100; else return v; } };
  const atom = () => {
    skip(); const m = look(NUMBER); if (m) { i += m[0].length; return Number(m[0]); }
    if (eat('(')) { const v = sum(); need(')'); return v; } if (eat('[')) { const v = sum(); need(']'); return v; } if (eat('\\{')) { const v = sum(); need('\\}'); return v; } if (eat('{')) { const v = sum(); need('}'); return v; }
    if (eat('|')) { const v = sum(); need('|'); return Math.abs(v); }
    const f = look(/\\[dt]?(frac|binom)/y); if (f) { i += f[0].length; const a = group(), b = group(); if (f[1] === 'frac') return a / b; if (b > a || a > 1000) fail(); let v = 1; for (let j = 1; j <= b; j++) v = (v * (a - b + j)) / j; return Math.round(v); }
    if (eat('\\sqrt')) return at('[') ? fail() : Math.sqrt(group());
    if (eat('\\log_2') || eat('\\log_{2}')) return Math.log2(power()); if (eat('\\ln')) return Math.log(power()); if (look(/e(?![a-z])/y)) { i++; return Math.E; }
    return fail();
  };
  try { const v = sum(); skip(); return i >= s.length || /^[.,;]\s*$/.test(s.slice(i)) ? v : null; } catch { return null; }
};
const SIGN = /(\\approx|\\text\{[^}]*\}|\\q?quad|\\implies|\\le(?:q|(?![a-z]))|\\ge(?:q|(?![a-z]))|\\ne(?![a-z])|\\to(?![a-z])|=|<|>|;|, )/, PLAIN = /^\s*-?\d+(?:\.(\d+))?(\\%)?\s*[.,;]?\s*$/;
/** One formula, without its dollar signs. */
export const equals = (s) => {
  if (!/=|\\approx/.test(s)) return s;
  const p = s.split(SIGN), v = []; let out = p[0], prev = p[0];
  for (let i = 2; i < p.length; i += 2) {
    let sign = p[i - 1], side = p[i]; const plain = (sign === '=' || sign === '\\approx') && side.match(PLAIN);
    if (plain) {
      const a = evaluate(prev), b = evaluate(side), gap = Math.abs(a - b), step = 10 ** -((plain[1]?.length ?? 0) + (plain[2] ? 2 : 0));
      if (a !== null && b !== null) {
        if (gap <= 1e-9 * (1 + Math.abs(b))) { if (i > 2 && prev.trim() === side.trim().replace(/[.,;]$/, '')) { out = out.trimEnd() + side.trim().replace(/^[^.,;]*(?:\.\d+)?/, ''); continue; } if (sign === '\\approx' && !/\.\d{4}/.test(prev)) sign = '='; } else if (sign === '=' && plain[1] && gap <= (plain[1].length > 1 ? 2.01 : 0.501) * step) { sign = '\\approx'; side = side.replace(/^(?=\S)/, ' '); }
      }
    }
    out += sign + side; prev = p[i];
  }
  const twice = out.match(/^\s*(\S.*?) = \1([.,]?)\s*$/); return twice ? twice[1] + twice[2] : out;
};
