// Helpers for the C++ book. A problem about code carries `data`: what a real compiler must say about it.
//   data.std   the standard the question names: 11, 14, 17, 20 or 23
//   data.runs  [[source, output]]       compiled, run, and the output compared (an array of outputs: any of them)
//   data.ok    [[source, true|false]]   must or must not compile
//   data.san   [[source, true|false]]   true: the sanitizers or the checked library stop it; false: a clean run
//   data.input text for std::cin        data.map  { output: 'the option it stands for' }
// The tool that does the comparing is not part of the site; test/books/cpp/golden.json keeps its answers.
export { fmt, int, mod, pick, sample, shuffle, choices, gcd } from '../kit.js';
import { choices, int, pick, sample } from '../kit.js';
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const chance = (r, p) => r() < p;
/** A C++ expression or name set as code. */
export const q = (s) => `\`${s}\``;
export const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
export const list = (a, and = 'and') => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${and} ${a.at(-1)}`);
export const nth = (n) => ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'][n - 1] ?? `${n}th`;
export const VARS = ['a', 'b', 'c', 'd', 'h', 'k', 'm', 'n', 't', 'u', 'x', 'y', 'z'], NAMES = ['size', 'count', 'total', 'left', 'limit', 'depth', 'width', 'level', 'pos', 'step', 'used', 'rate', 'top', 'low', 'need', 'cost', 'port', 'page', 'slot', 'hits'], TYPES = ['Node', 'Item', 'Page', 'Job', 'Task', 'Row', 'Cell', 'Lock', 'Frame', 'Event', 'Track', 'Pin', 'Buf', 'Conn', 'Slice', 'Probe'], FUNS = ['load', 'step', 'scan', 'mark', 'take', 'pack', 'emit', 'poll', 'visit', 'bump', 'fold', 'send'], WORDS = ['trace', 'heap', 'frame', 'slice', 'track', 'probe', 'event', 'page', 'stack', 'node', 'cache', 'queue', 'mutex', 'fence', 'epoch', 'batch', 'token', 'cursor', 'signal', 'binder', 'kernel', 'thread', 'buffer', 'symbol', 'packet', 'lazy', 'ring', 'span', 'arena', 'leaf'];
export const vars = (r, n) => sample(r, VARS, n), names = (r, n) => sample(r, NAMES, n), ints = (r, n, lo, hi) => range(n, () => int(r, lo, hi));
export const distinct = (r, n, lo, hi) => { const s = new Set(); while (s.size < n) s.add(int(r, lo, hi)); return [...s]; };
/** Puts what is to be printed at the end of the code: into its main, or into a main made round plain statements. */
export const whole = (code, out) => { const p = out === undefined ? '' : `  std::cout << ${out};\n`; if (/int main\(\) \{/.test(code)) { const i = code.lastIndexOf('}'); return `${code.slice(0, i)}${code[i - 1] === '\n' ? '' : '\n'}${p}}`; } return `int main() {\n${code}\n${p}}`; };
/** out joined with spaces: spaced('a', 'b') prints a and b. */
export const spaced = (...e) => e.map((x) => `(${x})`).join(" << ' ' << ");
export const runs = (std, src, want, more = {}) => ({ std, runs: [[src, String(want)]], ...more });
export const ok = (std, ...pairs) => ({ std, ok: pairs });
const base = (kind, ask, steps, code, data) => ({ kind, ask, steps, ...(code ? { show: { code } } : {}), ...(data ? { data } : {}) });
/** A number. `out` is the C++ expression whose value it is, printed after the code. */
export const num = (ask, answer, steps, code, data, more = {}) => ({ ...base('num', ask, steps, code, data), answer, ...more });
/** fields: [[label, number], ...] */
export const nums = (ask, fields, steps, code, data, more = {}) => ({ ...base('nums', ask, steps, code, data), fields: fields.map(([label, answer]) => ({ label, answer })), ...more });
export const text = (ask, answer, hint, steps, code, data, more = {}) => ({ ...base('text', ask, steps, code, data), answer: String(answer), hint, ...more });
export const choose = (r, ask, right, wrongs, steps, code, data, more = {}) => { const c = choices(r, right, wrongs, Math.min(3, more.need ?? 3)); return c && { ...base('pick', ask, steps, code, data), ...c, ...(more.need ? { need: undefined } : {}) }; };
/** Fixed options in their own order, for questions such as "compiles / fails". */
export const among = (ask, options, right, steps, code, data) => ({ ...base('pick', ask, steps, code, data), options, right: options.indexOf(right) });
/** Lines of code numbered for a question: `1 int x;` keeps within 46 characters. */
export const numbered = (lines) => lines.map((l, i) => `${String(i + 1).padStart(2)}  ${l}`).join('\n');
/** What a program prints. */
export const prints = (ask, answer, steps, code, std = 17, more = {}) => text(ask, answer, more.hint ?? 'exactly what is printed', steps, code, { std, runs: [[more.src ?? whole(code), String(answer)]], ...(more.data ?? {}) });
export const PRINT = 'What does this program print?';
/** Line picks: one line of several is rejected by the compiler. pre is shown code before them, lines the candidates. */
export const badLine = (r, { ask, pre = '', lines, bad, why, std = 17, hidden = '', post = '' }) => { const body = [...(pre ? pre.split('\n') : []), ...lines], show = numbered(body), k = pre ? pre.split('\n').length : 0, src = (keep) => `${hidden}\n${pre && /^(struct|class|void|int \w+\(|template|constexpr int \w+\()/m.test(pre) && /;$|\}$/.test(pre) && post === 'top' ? `${pre}\nint main() {\n` : `int main() {\n${pre}\n`}${keep.join('\n')}\n}`; const good = lines.filter((_, i) => i !== bad); return { kind: 'pick', ask, options: lines.map((_, i) => `line ${i + k + 1}`), right: bad, steps: why, show: { code: show }, data: { std, ok: [[src(good), true], [src([...good.slice(0, bad), lines[bad], ...good.slice(bad)]), false]] } }; };
