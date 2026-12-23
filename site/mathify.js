// Finds the maths in ordinary text, such as "(1, 0) lands on (3, 2)" or
// "x² − 13x = 0", and turns it into TeX. Words are left alone.
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ', SUB = '₀₁₂₃₄₅₆₇₈₉', FRAC = { '½': '12', '⅓': '13', '⅔': '23', '¼': '14', '¾': '34', '⅙': '16', '⅛': '18' };
const NUM = '\\d+(?:,\\d{3})*(?:\\.\\d+)?', ATOM = `[−-]?(?:${NUM}|[a-z]|√?${NUM}/√?${NUM}|[½⅓⅔¼¾])`;
const FN = '(?:sin|cos|tan|log|gcd|ln|lg|max|min)';
// Order matters: the first pattern that fits at a place wins.
const TOKENS = [
  ['word', /^(?:\d+(?:\.\d+){2,}(?:\/\d+)?|0x[\da-fA-F]+|\d+(?:st|nd|rd|th)\b|[A-Za-z\d]+(?:[-_.:/@][A-Za-z\d]+)*[A-Za-z][A-Za-z\d_]*(?=[-_@:]\w))/],
  ['word', /^\d+s(?![a-zA-Z])/], ['pi', /^\d*π\/\d+/],
  ['tuple', new RegExp(`^\\(${ATOM}(?:, ${ATOM})+\\)`)],
  ['fn', new RegExp(`^${FN}(?![a-zA-Z])`)],
  ['mid', /^(?:mod|choose)(?![a-zA-Z])/],
  ['pair', /^(?:mn|ab|Ax|xy|pq|dx)(?![a-zA-Z])/],
  ['word', /^[A-Za-z\u00c0-\u024f][A-Za-z\u00c0-\u024f\d]+(?:[’'][A-Za-z]+)?|^[A-Za-z][’'][A-Za-z]+/],
  ['frac', /^(\d{1,3})\/(\d{1,3})(?![\d/])/],
  ['num', new RegExp(`^£?${NUM}`)],
  ['var', /^[A-Za-zπ]′?/],
  ['num', /^[½⅓⅔¼¾⅙⅛]/],
  ['sup', new RegExp(`^[${SUP}]+`)], ['sub', new RegExp(`^[${SUB}]+`)],
  ['root', /^[√∛]/], ['int', /^∫/], ['post', /^[%°!]/], ['dots', /^…/],
  ['op', /^(?:[+−×÷=<>≤≥≈≠·]|\/(?=[(√]))/], ['open', /^\(/], ['close', /^\)/], ['gap', /^\s+/], ['word', /^./su],
];
const digits = (x, set) => [...x].map((c) => { const i = set.indexOf(c); return i === 10 ? '-' : i === 11 ? 'n' : i; }).join('');
const OP = { '−': '-', '×': '\\times ', '÷': '\\div ', '<': '<', '>': '>', '≤': '\\le ', '≥': '\\ge ', '≈': '\\approx ', '≠': '\\ne ', '·': '\\cdot ' };
const number = (x) => (x in FRAC ? `\\tfrac{${FRAC[x][0]}}{${FRAC[x][1]}}` : x.replace(/,/g, '{,}').replace('£', '\\pounds '));
const piece = (x) => x.replace(/√([\d.]+)/g, '\\sqrt{$1}').replace(/[½⅓⅔¼¾]/g, number).replace(/(\d),(\d{3})/g, '$1{,}$2').replace(/−/g, '-');
function write(run) {
  let out = '';
  for (let i = 0; i < run.length; i++) {
    const [kind, x] = run[i];
    if (kind === 'root') { // A root covers the number after it, or the brackets.
      let inside = '', j = i + 1;
      if (run[j]?.[0] === 'open') { let deep = 0, k = j; do { deep += { open: 1, close: -1 }[run[k][0]] ?? 0; k++; } while (deep && k < run.length); inside = write(run.slice(j + 1, k - 1)); j = k; } else if (run[j]?.[0] === 'frac') { const [a, b] = run[j][1].split('/'); out += `\\tfrac{\\sqrt${x === '∛' ? '[3]' : ''}{${a}}}{${b}}`; i = j; continue; } else if (run[j]) { inside = write([run[j]]); j++; }
      out += `\\sqrt${x === '∛' ? '[3]' : ''}{${inside}}`; i = j - 1;
    } else if (kind === 'sup') out += `^{${digits(x, SUP)}}`;
    else if (kind === 'sub') out += `_{${digits(x, SUB)}}`;
    else if (kind === 'frac') { const [a, b] = x.split('/'); out += `\\tfrac{${a}}{${b}}`; } else if (kind === 'num') out += number(x);
    else if (kind === 'pi') { const [a, b] = x.split('/'); out += `\\tfrac{${a.replace('π', '\\pi')}}{${b}}`; } else if (kind === 'tuple') out += piece(x);
    else if (kind === 'fn') out += x === 'lg' ? '\\lg ' : `\\${x} `;
    else if (kind === 'mid') out += x === 'mod' ? '\\bmod ' : '\\;\\text{choose}\\;';
    else if (kind === 'var') out += x.replace('π', '\\pi ').replace('′', "'");
    else if (kind === 'pair') out += x === 'dx' ? '\\,dx' : x;
    else if (kind === 'post') out += { '%': '\\%', '°': '^\\circ ', '!': '!' }[x];
    else if (kind === 'op') out += OP[x] ?? x;
    else if (kind === 'int') out += '\\int ';
    else if (kind === 'dots') out += '\\dots ';
    else if (kind === 'gap') out += ' ';
    else out += x;
  }
  // Two signs side by side read badly without a gap: 1 × −67.
  return out.trim();
}
const THING = new Set(['num', 'pi', 'frac', 'var', 'tuple', 'pair', 'close', 'sup', 'post', 'dots', 'sub']), START = new Set(['num', 'pi', 'frac', 'var', 'tuple', 'pair', 'open', 'fn', 'root', 'int', 'dots']);
const even = (run) => { let n = 0; for (const [k] of run) { n += { open: 1, close: -1 }[k] ?? 0; if (n < 0) return false; } return n === 0; };
/** The run as TeX if it's really maths, or null to leave it as text. */
function judge(run, before) {
  const kinds = run.map((x) => x[0]), has = (...k) => k.some((x) => kinds.includes(x)), solid = run.filter((x) => x[0] !== 'gap');
  if (!even(run)) return null;
  if (solid.length === 1) { const [k, x] = solid[0]; return k === 'tuple' || k === 'frac' || k === 'pi' || (k === 'pair' && x !== 'dx') || (k === 'var' && (x[0] === 'π' || (/^[b-z]′?$/.test(x) && !/\d\s?$/.test(before)))) || (k === 'num' && x in FRAC) ? write(run) : null; }
  if (kinds.join() === 'num,post' && run[1][1] === '°') return write(run);
  return has('op', 'sup', 'sub', 'root', 'int', 'mid', 'fn', 'tuple', 'frac', 'pi') || (has('var', 'pair') && !has('gap')) ? write(run) : null;
}
/** Splits plain text into [isMath, text] parts. */
export function mathify(text) {
  const all = []; let rest = String(text), prev = '';
  while (rest) {
    // A letter or number stuck to a word, or after an apostrophe, slash or hyphen, belongs to that word.
    const glued = /[A-Za-z’'_@/-]$/.test(prev) && !/^(?:mn|ab|Ax|xy|pq|dx)$/.test(prev), m = glued && /^[\w]/.test(rest) ? ['word', /^\w+/.exec(rest)[0]] : (() => { for (const [k, r] of TOKENS) { const f = r.exec(rest); if (f) return [k, f[0]]; } return ['word', rest[0]]; })();
    const lone = m[0] === 'var' && all.at(-1)?.[0] === 'num'; all.push(m); rest = rest.slice(m[1].length); prev = m[0] === 'word' ? m[1] : lone || m[0] !== 'var' ? '' : '';
  }
  const out = [], say = (math, t) => { if (!t) return; if (!math && out.length && !out.at(-1)[0]) out.at(-1)[1] += t; else out.push([math, t]); };
  const raw = (run) => run.map((x) => x[1]).join('');
  for (let i = 0; i < all.length;) {
    if (!START.has(all[i][0]) && !(all[i][0] === 'op' && all[i][1] === '−' && START.has(all[i + 1]?.[0]) && !(all[i - 1] && all[i - 1][0] !== 'gap' && all[i - 1][0] !== 'word'))) { say(false, all[i][1]); i++; continue; }
    // Take everything that could belong, stopping where two things meet with only a space between them.
    let j = i; const run = [];
    for (; j < all.length; j++) {
      const [k] = all[j]; if (k === 'word') break;
      if (k === 'gap') { const a = run.at(-1)?.[0], b = all[j + 1]?.[0]; if (!b || b === 'word') break; if (THING.has(a) && START.has(b) && b !== 'fn' && b !== 'pair' && !(b === 'num' && run.some((x) => x[0] === 'fn')) && !(b === 'root')) break; }
      run.push(all[j]);
    }
    const tail = []; let math = null;
    while (run.length) {
      const [k, x] = run.at(-1);
      if (k === 'gap' || k === 'op' || k === 'mid' || k === 'open' || k === 'fn' || k === 'root' || k === 'int' || (k === 'close' && !even(run))) { tail.unshift(run.pop()); continue; }
      math = judge(run, raw(all.slice(Math.max(0, i - 2), i))); if (math !== null || k !== 'dots') break; tail.unshift([k, x]); run.pop();
    }
    // "a" is nearly always the word, except in "by a:" and "by a."
    if (math === null && all[i][1] === 'a' && /^[:.,]$/.test(all[i + 1]?.[1] ?? '') && all[i - 2]?.[1] === 'by') { say(true, 'a'); i++; continue; }
    if (math !== null) { say(true, math); i += run.length; } else { say(false, all[i][1]); i++; }
  }
  return out;
}

// Sums whose neighbours show they're part of something else: code, hex, an address, a product written with x.
const arithmetic = (t) => /^[\d\s.,()+−×÷=<>≤≥≈%/-]+$/.test(t);
/** Books mark their own maths, so only whole sums in plain numbers are picked up there. */
function careful(text) {
  return text.split(/((?<![\w.,:/^*|&@[\]{}=+−×÷-]\s?)(?<!\b(?:x|mod|AND|OR|XOR|bits?|bytes?)\s)\(?[−]?\d[\d\s.,()+−×÷=≈%]*[\d)%](?!\s?[\w*/^|&@[\]{}=+−×÷-]*[*/^|&@[\]{}=+−×÷])(?![\w-]|\sx\s))/).map((part, i) => {
    if (!(i % 2) || !arithmetic(part) || !/[+−×÷]|[=≈]/.test(part)) return part;
    const m = mathify(part); return m.length === 1 && m[0][0] ? `$${m[0][1]}$` : part;
  }).join('');
}
const TEXTS = new Set(['ask', 'say', 'steps', 'options', 'lines', 'claim', 'because', 'opts', 'hint']);
const grid = (t) => t.replace(/\[([^\];$]+; [^\]$]+)\]/g, (_, m) => `$\\begin{pmatrix}${m.split('; ').map((r) => r.replace(/−/g, '-').split(' ').join(' & ')).join(' \\\\ ')}\\end{pmatrix}$`);
/** A problem with the maths in its words marked up as $TeX$. The original isn't changed. */
export function typeset(q) {
  const book = q.skill.includes('/') && !q.skill.startsWith('mental/'), mark = (t) => (book ? t : grid(t)).split('$').map((part, i) => (i % 2 ? `$${part}$` : book ? careful(part) : mathify(part).map(([m, x]) => (m ? `$${x}$` : x)).join(''))).join('');
  const go = (v) => (typeof v === 'string' ? mark(v) : Array.isArray(v) ? v.map(go) : v);
  return { ...q, big: !book, ...Object.fromEntries(Object.entries(q).filter(([k, v]) => TEXTS.has(k) && (typeof v === 'string' || Array.isArray(v)) && !(q.lines && q.answers)).map(([k, v]) => [k, go(v)])) };
}
