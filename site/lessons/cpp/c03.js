// Chapter 3: functions.
import { choice, slide } from './lib.js';
import { story } from './story.js';
const L = {}, lesson = story(L);

const F = ['void f(int i, int &r, int *p) {', '  i = 7;', '  r = 7;', '  *p = 7;', '}', 'f(x, y, &z);'], M = (x, y, z, i = 1, hi) => ({ code: F, hi, x: 20, y: 30, size: 14, b: { x: ['x', x, 40, 184, 'blue'], y: ['y', y, 170, 184, 'green'], z: ['z', z, 300, 184, 'pink'], i: ['', i, 40, 248, 'soft', 56, 28, 'i'], p: ['', '', 300, 248, 'yellow', 56, 28, 'p'] }, m: { r: ['r', 240, 200, 'yellow', 16] }, a: { t: [[328, 246], [328, 219]] } });
lesson('3', 'Three ways to hand something over', [
  ['A call makes the parameters. A plain `int i` is a new object, a copy of x. `int &r` is another name for y. `int *p` is a new pointer, holding the address of z.', M(1, 2, 3, 1, 5)],
  ['`i = 7` changes the copy. x never hears of it.', M(1, 2, 3, 7, 1)],
  ['`r = 7` changes y itself, because r is y. The call `f(x, y, &z)` does not show that y may change.', M(1, 7, 3, 7, 2)],
  ['`*p = 7` follows the address and changes z. Here the `&` in the call gives a hint.', M(1, 7, 7, 7, 3)],
  ['A big object is costly to copy. So pass it as `const T &`: no copy, and a promise not to write. It also accepts temporaries, which `T &` does not.', { code: ['void show(const Row &r);', 'void edit(Row &r);', '', 'show(Row{});', 'edit(Row{});'], hi: [3, 4], x: 60, y: 60, size: 16, yes: [[230, 129]], no: [[230, 152]] }],
  ['Choose a parameter and an argument. Is the call accepted?', (v) => { const P = ['int n', 'int &n', 'const int &n'][v.p], A = ['x', 'c', '5', 'd'][v.a], ok = v.p !== 1 || v.a === 0; return { code: ['int x = 1;  double d = 1.5;', 'const int c = 1;', `void f(${P});`, `f(${A});`], hi: 3, x: 60, y: 60, size: 16, [ok ? 'yes' : 'no']: [[200, 129]], w: { q: [v.p === 0 ? 'a copy takes any value' : ok ? (v.p === 1 ? 'n is x itself' : v.a === 3 ? 'n names a temporary int' : v.a === 2 ? 'n names a temporary' : 'n names it, read only') : 'needs an int that may change', 200, 210, ok ? 'green' : 'red', 16] } }; }],
], [choice('p', 'takes', ['int', 'int&', 'const&'], 1), choice('a', 'gets', ['x', 'c', '5', 'd'], 2)]);

const fr = (v, o = {}) => ({ m: ['main', '', 230, 180, 'blue', 150, 70], ...(v === null ? {} : { f: ['make', '', 230, 60, 'yellow', 150, 70], n: ['', v, 280, 82, 'green', 56, 30] }), ...o });
lesson('3.1', 'What a returned reference must outlive', [
  ['A function call gets a piece of the stack for its local variables. Here n lives in it.', { code: ['int make() {', '  int n = 5;', '  return n;', '}'], hi: 1, y: 60, size: 15, b: fr(5) }],
  ['`return n` with the type `int` copies the value out. Then the piece of stack is gone, and nobody misses it.', { code: ['int make() {', '  int n = 5;', '  return n;', '}'], hi: 2, y: 60, size: 15, b: fr(null, { c: ['', 5, 280, 202, 'green', 56, 30] }) }],
  ['With `int &` no value is copied. The caller gets a name for n, and n is gone. That is a dangling reference, and using it is UB. From C++23 on the compiler refuses such a function.', { code: ['int &make() {', '  int n = 5;', '  return n;', '}'], hi: [0, 2], y: 60, size: 15, b: fr(null), a: { t: [[362, 188], [362, 114], 'red'] }, no: [[362, 98]] }],
  ['A reference is fine when the object lives on: one the caller handed in, an element of its vector, a static.', { code: ['int &first(Rows &v) {', '  return v[0];', '}', 'first(v) = 9;'], hi: 3, y: 60, size: 15, b: { e: ['v', 9, 250, 70, 'green', 40], f: ['', 2, 290, 70, 'green', 40], g: ['', 3, 330, 70, 'green', 40] } }],
  ['Such a call stands for the object itself. So it may stand on the left of `=`.', { code: ['int &first(Rows &v) {', '  return v[0];', '}', 'first(v) = 9;', 'first(v) += 1;'], hi: 4, y: 60, size: 15, b: { e: ['v', 10, 250, 70, 'yellow', 40], f: ['', 2, 290, 70, 'green', 40], g: ['', 3, 330, 70, 'green', 40] } }],
  ['Choose what the function returns, by reference (C++17).', (v) => { const K = [['int n = 5;', 'return n;', 0, 'n is gone after the call'], ['static int n = 5;', 'return n;', 1, 'a static stays'], ['', 'return arg;  // int &arg', 1, 'the object of the caller'], ['', 'return arg;  // int arg', 0, 'arg is a copy, and gone']][v.k]; return { code: ['int &f(...) {', `  ${K[0]}`, `  ${K[1]}`, '}'], hi: 2, x: 60, y: 60, size: 16, [K[2] ? 'yes' : 'no']: [[200, 180]], w: { q: [K[3], 200, 220, K[2] ? 'green' : 'red', 16] } }; }],
], [slide('k', 'case', 0, 3, 1)]);

const lane = (n, ys, hit, o = {}) => ({ b: Object.fromEntries(ys.map(([t, r], i) => [`f${i}`, ['', t, 30, 70 + i * 56, i === hit ? 'green' : 'soft', 130, 36]])), w: { a: [n, 95, 40, 'yellow', 17], ...Object.fromEntries(ys.map(([, r], i) => [`w${i}`, [r, 180, 88 + i * 56, i === hit ? 'green' : 'soft', 15, 'left']])), ...o } });
lesson('3.2', 'How the compiler picks an overload', [
  ['Three functions called f. For the call `f(\'a\')` the compiler grades each: what must happen to a char to fit?', lane("f('a')", [['f(double)', ''], ['f(int)', ''], ['f(char)', '']], -1)],
  ['No change at all is best: an exact match. f(char) wins.', lane("f('a')", [['f(double)', 'conversion'], ['f(int)', 'promotion'], ['f(char)', 'exact']], 2)],
  ['Without it, promotion comes next: small integers to int, float to double. Everything else is a conversion.', lane("f('a')", [['f(double)', 'conversion'], ['f(int)', 'promotion'], ['f(long)', 'conversion']], 1)],
  ['All conversions are equally good. long looks closer to int than double does, but that does not count. Two equal best ones: ambiguous, an error.', lane('f(5)', [['f(double)', 'conversion'], ['f(long)', 'conversion']], -1, { q: ['ambiguous', 200, 230, 'red', 17] })],
  ['With several arguments the winner must be nowhere worse, and somewhere better.', lane("f(5, 'a')", [['f(int, int)', 'exact, promotion'], ['f(long, char)', 'conversion, exact']], -1, { q: ['each is better once: ambiguous', 200, 230, 'red', 17] })],
  ['Your own conversions, by constructor, come after all built-in ones. So `"hi"` prefers bool to std::string. A pointer turns into true.', lane('f("hi")', [['f(string)', 'own conversion'], ['f(bool)', 'built-in conversion']], 1)],
  ['A temporary goes to `T &&` first, then to `const T &`. `std::move(x)` makes x count as one. A plain object goes to `T &`, a const one only to `const T &`.', (v) => { const h = [0, 1, 2][v.k]; return lane(['f(x)', 'f(cx)', 'f(T{})'][v.k], [['f(T &)', ['best', 'would drop const', 'needs an object'][v.k]], ['f(const T &)', ['second', 'the only one', 'second'][v.k]], ['f(T &&)', ['only temporaries', 'only temporaries', 'best'][v.k]]], h); }],
], [choice('k', 'gets', ['x', 'const', 'temp'], 0)]);

lesson('3.3', 'First the name, then the overloads', [
  ['Two functions f stand outside. `f(5)` sees both and takes the one for int.', { code: ['void f(int);', 'void f(double);', 'int main() {', '  f(5);', '}'], hi: [0, 3], x: 60, y: 60, size: 17 }],
  ['Now main declares one f of its own. A name found in the inner block ends the search. The outer two are hidden.', { code: ['void f(int);', 'void f(double);', 'int main() {', '  void f(double);', '  f(5);', '}'], hi: [3, 4], dim: [0, 1], x: 60, y: 60, size: 17, w: { q: ['5 becomes 5.0', 200, 240, 'yellow', 16] } }],
  ['So the order is: find the name, gather the overloads in that one place, and only then compare. Better ones further out are not asked.', { b: { a: ['', 'name', 30, 120, 'yellow', 90, 40], b: ['', 'gather', 155, 120, 'blue', 90, 40], c: ['', 'compare', 280, 120, 'green', 90, 40] }, a: { p: ['a', 'b'], q: ['b', 'c'] } }],
  ['A default argument fills in from the right. In a call you may leave out the last ones, never one in the middle.', { code: ['void retry(int ms, int times = 3,', '           bool loud = false);', 'retry(250);', 'retry(250, 5);'], hi: [2, 3], x: 40, y: 70, size: 16 }],
  ['The default may be a variable. Its name is fixed where the function is declared, its value is read at each call.', { code: ['int high = 24;', 'void draw(int h = high);', '', 'high = 50;', 'draw();'], hi: [3, 4], x: 60, y: 70, size: 17, w: { q: ['draw(50)', 200, 220, 'yellow', 17] } }],
  ['Choose what stands between, and see which h the call gets.', (v) => ({ code: ['int high = 24;', 'void draw(int h = high);', 'int main() {', ['  ', '  high = 50;', '  int high = 50;'][v.k], '  draw();', '}'], hi: 3, x: 60, y: 50, size: 17, w: { q: [`h is ${v.k === 1 ? 50 : 24}`, 200, 230, 'yellow', 18] } })],
], [choice('k', 'line 4', ['empty', 'assign', 'new'], 2)]);

const ST = (hi, s, t, n) => ({ code: ['int next() {', '  static int s = 10;', '  int t = 10;', '  return ++s + ++t;', '}'], hi, x: 20, y: 60, size: 15, b: { s: ['s', s, 250, 60, 'green'], ...(t === null ? {} : { t: ['t', t, 330, 60, 'blue'] }) }, w: { q: [n, 200, 210, 'yellow', 16] } });
lesson('3.4', 'A local variable that stays', [
  ['s is static: one object for the whole run. t is an ordinary local: a new one for every call.', ST([1, 2], 10, 10, 'first call')],
  ['Both go to 11. Then the call ends, and t is gone. s stays.', ST(3, 11, null, 'after the first call')],
  ['Second call. The line with static is passed over: it initialises only once. t starts at 10 again.', ST([1, 2], 11, 10, 'second call')],
  ['s is 12 now, t only 11. Same code, another result.', ST(3, 12, 11, 'second call: 23')],
  ['The name s is known in the function only. The object lives until the program ends, so returning a reference to it is fine.', { code: ['Table &table() {', '  static Table t = load();', '  return t;', '}'], hi: 1, x: 60, y: 80, size: 16, w: { q: ['loaded at the first call', 200, 200], r: ['since C++11 also safe with threads', 200, 224] } }],
  ['Count the calls.', (v) => ST(3, 10 + v.n, 11, `call ${v.n} returns ${21 + v.n}`)],
], [slide('n', 'calls', 1, 9, 3)]);

lesson('3.5', 'Functions the compiler can run', [
  ['`constexpr` on a function says: this can be worked out while compiling, if the arguments are known then.', { code: ['constexpr int sq(int n) {', '  return n * n;', '}'], hi: 0, x: 60, y: 70, size: 17 }],
  ['An array bound demands a constant. sq(5) can be computed, so the bound is 25.', { code: ['constexpr int sq(int n) {', '  return n * n;', '}', 'int a[sq(5)];'], hi: 3, x: 60, y: 70, size: 17, yes: [[350, 145]], w: { q: ['int a[25];', 200, 200, 'green', 16] } }],
  ['n is only known when the program runs. The same call is then an ordinary call. As an array bound it is refused.', { code: ['constexpr int sq(int n) {', '  return n * n;', '}', 'int n = read();', 'int x = sq(n);', 'int a[sq(n)];'], hi: [4, 5], x: 60, y: 60, size: 17, yes: [[350, 160]], no: [[350, 185]] }],
  ['`constexpr int x = sq(5);` forces it: a constant, or an error. That is the way to be sure.', { code: ['constexpr int x = sq(5);', 'constexpr int y = sq(n);'], hi: [0, 1], x: 60, y: 90, size: 17, yes: [[330, 90]], no: [[330, 115]] }],
  ['Since C++14 loops and local variables are allowed inside. `consteval` (C++20) allows no call at run time at all.', { code: ['constexpr int sum(int n) {', '  int s = 0;', '  while (n) s += n--;', '  return s;', '}'], hi: [1, 2], x: 60, y: 70, size: 17 }],
  ['Choose the argument and the place of the call.', (v) => { const ok = !v.p || !v.a; return { code: [v.a ? 'int n = read();' : 'const int n = 5;', v.p ? 'int a[sq(n)];' : 'int x = sq(n);'], hi: 1, x: 90, y: 90, size: 18, [ok ? 'yes' : 'no']: [[300, 117]], w: { q: [ok ? (v.a ? 'worked out at run time' : v.p ? 'worked out while compiling' : 'either way, 25') : 'the bound is not known', 200, 190, ok ? 'green' : 'red', 16] } }; }],
], [choice('a', 'n is', ['const', 'read()'], 1), choice('p', 'for', ['value', 'bound'], 1)]);
export default L;
