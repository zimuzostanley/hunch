// Program code in colour: comments, strings, numbers, keywords and the names of functions. Good for the languages the site teaches and those near them; any other stays plain.
import { h } from '../dom.js';

const words = (s) => new Set(s.split(' '));
const C = 'if else for while do switch case default break continue return goto sizeof typedef struct union enum static const volatile extern inline void int char short long float double signed unsigned bool true false NULL';
const JS = 'if else for while do switch case default break continue return function const let var class extends new this super import export from as async await yield try catch finally throw typeof instanceof in of delete void null undefined true false interface type enum implements readonly';
const LANGS = {
  python: ['#', 'if elif else for while break continue return def class lambda import from as with try except finally raise assert pass yield global nonlocal del in is not and or async await match case None True False self'],
  shell: ['#', 'if then elif else fi for in do done while until case esac function return local export set unset exit echo cd'],
  c: ['//', C],
  cpp: ['//', `${C} auto class public private protected virtual override final template typename concept requires namespace using new delete this try catch throw noexcept constexpr consteval constinit explicit friend operator mutable nullptr static_cast reinterpret_cast const_cast dynamic_cast co_await co_yield co_return wchar_t size_t`],
  java: ['//', 'if else for while do switch case default break continue return class interface enum record extends implements new this super static final public private protected abstract void int long short byte char float double boolean var try catch finally throw throws import package instanceof synchronized volatile null true false fun val when object companion data override suspend is as in'],
  js: ['//', JS],
  rust: ['//', 'if else for while loop match break continue return fn let mut const static struct enum trait impl type mod use pub crate self Self super where as ref move async await dyn unsafe in true false'],
  go: ['//', 'if else for range switch case default break continue return func var const type struct interface map chan go defer select package import fallthrough goto nil true false int string bool byte error'],
  sql: ['--', 'select from where group by having order limit offset join left right inner outer full on as and or not in is null insert into values update set delete create table index view primary key foreign references unique distinct union all case when then else end with exists between like asc desc begin commit rollback'],
  asm: [';', ''],
};
const NAMES = { py: 'python', python3: 'python', sh: 'shell', bash: 'shell', zsh: 'shell', console: 'shell', h: 'c', 'c++': 'cpp', cc: 'cpp', cxx: 'cpp', hpp: 'cpp', kotlin: 'java', kt: 'java', cs: 'java', csharp: 'java', javascript: 'js', ts: 'js', typescript: 'js', jsx: 'js', tsx: 'js', rs: 'rust', golang: 'go', nasm: 'asm', assembly: 'asm' };
const ready = new Map();
function rules(name) {
  if (ready.has(name)) return ready.get(name); const lang = LANGS[NAMES[name] ?? name]; if (!lang) return null; const id = NAMES[name] ?? name, [mark, keys] = lang;
  const comment = mark === '//' ? '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)' : mark === '#' ? '(?<![\\w$\\{])#[^\\n]*' : `${mark}[^\\n]*`;
  // A single quote holds one letter in the languages where it can also begin a lifetime or part a number.
  const one = ['c', 'cpp', 'java', 'rust', 'go'].includes(id) ? "'(?:\\\\[^\\n']+|[^'\\\\\\n])'" : "'(?:\\\\.|[^'\\\\\\n])*'", string = `${id === 'python' ? '"""[\\s\\S]*?(?:"""|$)|\'\'\'[\\s\\S]*?(?:\'\'\'|$)|' : ''}"(?:\\\\.|[^"\\\\\\n])*"|${one}${['js', 'go'].includes(id) ? '|`[^`]*`' : ''}`;
  const all = { re: new RegExp(`(${comment})|(${string})|(${['c', 'cpp'].includes(id) ? '^[ \\t]*#[ \\t]*\\w+|' : ''}${id === 'python' || id === 'java' ? '@\\w+|' : ''}\\b[A-Za-z_]\\w*!?)|(\\b(?:0[xX][\\da-fA-F_']+|0[bB][01_']+|\\d[\\d_']*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)\\w*)`, 'gm'), keys: words(keys), any: id === 'sql' }; ready.set(name, all); return all;
}
/** The code as nodes and strings. */
export function coloured(code, name) {
  const lang = rules(name.trim().toLowerCase()); if (!lang) return [code]; const out = []; let from = 0; const put = (kind, m) => { out.push(code.slice(from, m.index), h('span', { class: kind }, m[0])); from = m.index + m[0].length; };
  for (const m of code.matchAll(lang.re)) { if (m[1]) put('c-note', m); else if (m[2]) put('c-text', m); else if (m[4]) put('c-num', m); else if (/^\s*[#@]/.test(m[3]) || lang.keys.has(lang.any ? m[3].toLowerCase() : m[3])) put('c-key', m); else if (code[m.index + m[3].length] === '(') put('c-name', m); }
  out.push(code.slice(from)); return out.filter((x) => x !== '');
}
