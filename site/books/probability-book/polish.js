// Tidies the wording that numbers put into a sentence: no factor, power or bottom of 1, "1 year" and "an 8-sided die", and no strings of
// decimals left by the machine.
import { equals } from './equals.js';
const SMALL = 'bernoulli|trial|time|year|month|week|day|hour|minute|second|millisecond|metre|kilometre|pound|point|step|toss|flip|roll|draw|game|round|bet|win|reading|observation|value|number|letter|word|ball|card|coin|die|head|tail|person|child|customer|call|visitor|worker|machine|seat|state|term|row|unit|bit|standard deviation|standard error|variable|sample|test|arrival|event|failure|success|goal|fault|error|box|class|match|pass|stage|link|move|dot|item|ticket|part|page|parcel|packet|vote|play|gap|way|member|group|other|degree';
const PLURAL = Object.fromEntries(SMALL.split('|').map((w) => [w === 'die' ? 'dice' : w === 'person' ? 'people' : w === 'child' ? 'children' : /(s|ss|sh|ch|x)$/.test(w) ? `${w}es` : `${w}s`, w]));
const VERB = { are: 'is', were: 'was', have: 'has', come: 'comes', remain: 'remains', give: 'gives', leave: 'leaves', need: 'needs', live: 'lives' };
const LIST = '(?<![\\d.,/−-]|\\band |\\bor |, )';
const ONE = new RegExp(`${LIST}\\b1( |-)(${Object.keys(PLURAL).filter((w) => w !== 'times').join('|')})\\b(?!-)(?: (${Object.keys(VERB).join('|')})\\b)?`, 'g');
const words = (s) => s.replace(ONE, (all, gap, w, verb) => `1${gap}${PLURAL[w]}${verb ? ` ${VERB[verb]}` : ''}`).replace(/\bfirst 1 (?=[a-z])/g, 'first ').replace(/\b(happens?|came|happened) 1 times\b/g, '$1 once')
  .replace(/\b(successes|failures|heads|tails) and 1 (successes|failures|heads|tails)\b/g, (_, a, b) => `${a} and 1 ${PLURAL[b]}`).replace(/\b([Aa]) (?=(8|11|18|8\d|open|up|idle|empty|even|odd|exponential|average|hour)\b)/g, '$1n ');
/** "1 times", in or out of a formula. */
const once = (s) => s.replace(/(?<![\d.,] )(\$1\$|(?<![\d.,/−$-]|and )\b1) times (as|what|that|its|a|the)\b/g, (_, one, w) => (/as|what|that/.test(w) ? `exactly ${w}` : w));
const LONG = /\d+\.\d{7,}/g, clean = (x) => { const y = Math.round(Number(x) * 1e6) / 1e6; return Math.abs(y - Number(x)) < 1e-10 * (1 + Math.abs(y)) ? String(y) : null; };
const maths = (s) => s
  .replace(/\\[dt]?frac\{(-?[\w.]+)\}\{1\}/g, (all, top, at) => { const before = s.slice(0, at); return /(^|[^\\a-zA-Z])[a-zA-Z]$|[\d})]$/.test(before) || /^[\w{(]/.test(s.slice(at + all.length)) ? all : /\\[a-zA-Z]+$/.test(before) && /^[a-zA-Z]/.test(top) ? ` ${top}` : top; })
  .replace(/(^|= |\\le )\\[dt]?frac\{([^{}]*)\}\{1\}(?=$| =| \\approx|,)/g, '$1$2').replace(/\\left\(\\[dt]?frac\{([^{}]*)\}\{1\}\\right\)/g, '\\left($1\\right)')
  .replace(/\^(\{1\}|1(?![\d.]))/g, (all, x, at, whole) => (/_(\w|\\\w+|\{[^{}]*\})$|\\int$|\\sum$|L$/.test(whole.slice(0, at)) ? all : ''))
  .replace(/(?<!cdot |times )(^|[^\w.,}\\^_/])1(?=(?:[a-zA-Z(]|\\left\(|\\(?:lambda|theta|mu|sigma|pi|varepsilon|sqrt|ln|cos|sin)\b))/g, '$1').replace(/\+ ?-(?=[\d\\])/g, '- ');
/** Four decimals, or four figures of a small number, which the next step may still divide by. */
const short = (x) => { const v = Number(x); return String(v < 0.1 ? Number(v.toPrecision(4)) : Math.round(v * 1e4) / 1e4); };
/** One text. `all`: also round what no exact short decimal can say, which is only right in a solution. */
const text = (t, all) => {
  if (typeof t !== 'string') return t;
  const out = once(t.split('$').map((s, i) => (i % 2 ? maths(s) : words(s))).join('$')).replace(/(\$1\$ )(\w+)\b/g, (whole, one, w) => (w !== 'times' && Object.hasOwn(PLURAL, w) ? one + PLURAL[w] : whole)).replace(LONG, (x) => clean(x) ?? x);
  return all ? out.replace(/= (-?)(\d+\.\d{7,})/g, (_, sign, x) => `\\approx ${sign}${short(x)}`).replace(LONG, short) : out;
};
const each = (xs, all) => xs?.map((t) => text(t, all));
/** The true sign between two sides that can be worked out. Lines from a planted fault on stay as they are. */
const signs = (t) => (typeof t === 'string' ? t.split('$').map((s, i) => (i % 2 ? equals(s) : s)).join('$') : t);
export const polish = (q) => {
  const p = { ...q, ask: signs(text(q.ask)), steps: each(q.steps, true).map(signs) };
  if (q.claim) p.claim = text(q.claim); if (q.claim && (q.kind !== 'flaw' || q.bad < 0)) p.claim = signs(p.claim); for (const f of ['lines', 'options', 'because']) if (q[f]) p[f] = each(q[f], f === 'because');
  if (q.lines) p.lines = p.lines.map((t, i) => (q.kind === 'flaw' && q.bad >= 0 && i >= q.bad ? t : signs(t)));
  for (const f of ['codes', 'keys']) if (q.data?.[f] && !Array.isArray(q.data[f])) p.data = { ...p.data, [f]: Object.fromEntries(Object.entries(q.data[f]).map(([k, v]) => [text(k), v])) };
  if (q.show?.table) p.show = { table: { ...q.show.table, rows: q.show.table.rows.map((row) => each(row)) } };
  return p;
};
