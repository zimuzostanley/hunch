// Chapter 4: classes.
import { choice, slide } from './lib.js';
import { story } from './story.js';
const L = {}, lesson = story(L);

const ROW = ['struct Row {', '  int n = 0;', '  int get() const;', '  void add();', '};'];
lesson('4', 'A promise not to change the object', [
  ['`const` after the brackets of a member function is a promise: this function leaves the object as it is.', { code: ROW, hi: 2, x: 60, y: 60, size: 16 }],
  ['r is a const Row. Only functions with that promise may be called on it. get is fine, add is refused, even if add in fact changes nothing.', { code: [...ROW, 'const Row r;', 'r.get();', 'r.add();'], hi: [6, 7], x: 60, y: 40, size: 16, yes: [[230, 178]], no: [[230, 201]] }],
  ['A reference to const does the same to an object that is not const. So a parameter `const Row &r` can only use the const functions.', { code: [...ROW, 'void show(const Row &r) {', '  r.get();', '  r.add();', '}'], hi: [5, 6, 7], x: 60, y: 40, size: 16, yes: [[230, 178]], no: [[230, 201]] }],
  ['Inside such a function every member counts as const: n may be read, not written. An exception is a member marked `mutable`, for a cache or a lock.', { code: ['int Row::get() const {', '  ++n;', '  ++seen;   // mutable', '  return n;', '}'], hi: [1, 2], x: 60, y: 60, size: 16, yes: [[300, 106]], no: [[300, 83]] }],
  ['A pointer member is locked itself. What it points to is not. const does not reach through.', { b: { o: ['', '', 40, 60, 'soft', 130, 90, 'const object'], p: ['p', '', 76, 96, 'red', 56, 32], x: ['x', 5, 270, 96, 'green', 56, 32, '*p = 6 is allowed'] }, a: { t: ['p', 'x'] } }],
  ['Choose what the function does, and whether it may be const.', (v) => { const K = [['return n;', 1, 'only reads'], ['n = 1;', 0, 'writes a member'], ['*p = 1;', 1, 'writes past the object'], ['p = 0;', 0, 'p is a member'], ['return &n;', 0, 'hands out a way to write']][v.k]; return { code: [`${v.k === 4 ? 'int *' : v.k ? 'void ' : 'int '}f() const {`, `  ${K[0]}`, '}'], hi: 1, x: 90, y: 80, size: 18, [K[1] ? 'yes' : 'no']: [[300, 107]], w: { q: [K[2], 200, 200, K[1] ? 'green' : 'red', 16] } }; }],
], [slide('k', 'body', 0, 4, 1)]);

const cell = (v, c = v === '?' ? 'red' : 'green') => ({ n: ['n', v, 280, 80, c] });
lesson('4.1', 'What you get without asking', [
  ['A struct without any constructor gets one from the compiler. For an int member it does nothing. `Row a;` leaves n without a value, as in C.', { code: ['struct Row { int n; };', 'Row a;'], hi: 1, y: 80, size: 15, b: cell('?') }],
  ['With empty curly brackets the object is set to zero first. `Row a{};` gives 0.', { code: ['struct Row { int n; };', 'Row a{};'], hi: 1, y: 80, size: 15, b: cell(0) }],
  ['Write an empty constructor yourself, and even `Row a{}` leaves n open. The brackets now only call your constructor, and it does nothing.', { code: ['struct Row {', '  int n;', '  Row() {}', '};', 'Row a{};'], hi: [2, 4], y: 60, size: 15, b: cell('?') }],
  ['The cure is one place: give the member its value in the class. Then no constructor can forget it.', { code: ['struct Row {', '  int n = 0;', '  Row() {}', '};', 'Row a;'], hi: 1, y: 60, size: 15, b: cell(0) }],
  ['As soon as you write any constructor, the free one is gone. `Row a;` no longer compiles, unless you ask for it back with `= default`.', { code: ['struct Row {', '  int n = 0;', '  Row(int k) : n(k) {}', '};', 'Row a;'], hi: [2, 4], y: 60, size: 15, no: [[140, 147]] }],
  ['Choose the class and the way the object is made.', (v) => { const res = v.c === 3 ? null : v.c === 2 ? 0 : v.c === 1 ? '?' : v.u ? 0 : '?'; return { code: ['struct Row {', v.c === 2 ? '  int n = 0;' : '  int n;', ['', '  Row() {}', '', '  Row(int);'][v.c], '};', v.u ? 'Row a{};' : 'Row a;'], hi: 4, y: 60, size: 15, ...(res === null ? { no: [[140, 147]] } : { b: cell(res) }) }; }],
], [slide('c', 'class', 0, 3, 0), choice('u', 'made by', ['a;', 'a{};'], 1)]);

const TW = ['struct Ring {', '  int cap;', '  int mask;', '  Ring(int n)', '    : mask(n), cap(mask + 1) {}', '};', 'Ring t(7);'], AB = (a, b) => ({ a: ['cap', a, 110, 215, a === '?' ? 'soft' : a === 'junk' ? 'red' : 'green'], b: ['mask', b, 230, 215, b === '?' ? 'soft' : 'green'] });
lesson('4.2', 'Members are made in the order they stand', [
  ['The list after the colon gives the first values. It looks as if mask came first here, and then cap from mask.', { code: TW, hi: 4, y: 50, size: 14, b: AB('?', '?') }],
  ['But the order in the class counts: cap, then mask. The list only says how, never when.', { code: TW, hi: [1, 2], y: 50, size: 14, b: AB('?', '?') }],
  ['So cap is made first, from mask + 1. mask has no value yet. cap gets rubbish.', { code: TW, hi: 1, y: 50, size: 14, b: AB('junk', '?'), a: { t: ['b', 'a', 'red'] } }],
  ['Then mask becomes 7. Too late for cap.', { code: TW, hi: 2, y: 50, size: 14, b: AB('junk', 7) }],
  ['There must be one fixed order, because the destructor takes the members apart in exact reverse. So write the list in the order of the class.', { b: { a: ['', 'a', 80, 70, 'green'], b: ['', 'b', 172, 70, 'green'], c: ['', 'c', 264, 70, 'green'] }, a: { t: [[80, 130], [320, 130], 'green'], u: [[320, 170], [80, 170], 'red'] }, w: { p: ['made', 200, 118, 'green'], q: ['destroyed', 200, 190, 'red'] } }],
  ['const members and references must get their value in the list or in the class. In the body it is too late: that would be an assignment.', { code: ['struct View {', '  const int n;', '  Row &r;', '  View(Row &x) : n(1), r(x) {}', '};'], hi: [1, 2, 3], x: 50, y: 70, size: 16 }],
  ['Choose the order in the class, and what cap and mask are made from.', (v) => { const bad = v.f ? (v.o ? 0 : 1) : v.o ? 1 : 0, A = v.f ? 'mask + 1' : 'n', B = v.f ? 'n' : 'cap - 1'; return { code: ['struct Ring {', v.o ? '  int mask, cap;' : '  int cap, mask;', '  Ring(int n)', `    : cap(${A}), mask(${B}) {}`, '};', 'Ring t(7);'], hi: [1, 3], y: 50, size: 13, b: AB(v.f ? (bad ? 'junk' : 8) : 7, v.f ? 7 : bad ? 'junk' : 6), w: { q: [bad ? 'reads what is not there yet' : 'fine', 200, 274, bad ? 'red' : 'green', 16] } }; }],
], [choice('o', 'first', ['cap', 'mask'], 0), choice('f', 'reads', ['cap', 'mask'], 1)]);

lesson('4.3', 'A constructor is also a conversion', [
  ['Buf can be made from an int. So the compiler may do it unasked, wherever a Buf is wanted and an int is given.', { code: ['struct Buf { Buf(int size); };', 'void send(Buf b);', 'send(4096);'], hi: 2, x: 40, y: 70, size: 16, b: { a: ['', 4096, 80, 170, 'blue', 70], b: ['', 'Buf', 250, 170, 'green', 70] }, a: { t: ['a', 'b'] } }],
  ['Handy for numbers and strings. Here it is a trap: 4096 was meant as something else, and a buffer is made without a word.', { code: ['struct Buf { Buf(int size); };', 'void send(Buf b);', 'send(4096);'], hi: 2, x: 40, y: 70, size: 16, b: { a: ['', 4096, 80, 170, 'blue', 70], b: ['', 'Buf', 250, 170, 'red', 70] }, a: { t: ['a', 'b', 'red'] } }],
  ['`explicit` stops the silent way. You must write the type: `send(Buf(4096))`.', { code: ['struct Buf { explicit Buf(int); };', 'void send(Buf b);', 'send(4096);', 'send(Buf(4096));'], hi: 0, x: 40, y: 70, size: 16, no: [[260, 116]], yes: [[260, 139]] }],
  ['It also refuses `Buf b = 4096;`, the form with `=`. `Buf b(4096);` and `Buf b{4096};` name the type, so they stay.', { code: ['Buf a = 4096;', 'Buf b(4096);', 'Buf c{4096};'], hi: 0, x: 80, y: 80, size: 17, no: [[260, 80]], yes: [[260, 105], [260, 130]] }],
  ['Only one conversion by a class is put in silently. "hi" to string to Name would be two, so it is refused.', { b: { a: ['', '"hi"', 30, 90, 'blue', 80, 36], b: ['', 'string', 160, 90, 'yellow', 80, 36], c: ['', 'Name', 290, 90, 'red', 80, 36] }, a: { p: ['a', 'b', 'green'], q: ['b', 'c', 'red'] }, w: { p: ['first', 135, 80, 'green'], q: ['second', 265, 80, 'red'] }, no: [[265, 150]] }],
  ['Choose the constructor and the way of writing.', (v) => { const F = ['send(5);', 'Buf b = 5;', 'Buf b(5);', 'Buf b{5};', 'send({5});'][v.f], ok = !v.e || v.f === 2 || v.f === 3; return { code: [v.e ? 'explicit Buf(int);' : 'Buf(int);', F], hi: 1, x: 80, y: 90, size: 19, [ok ? 'yes' : 'no']: [[330, 118]] }; }],
], [choice('e', 'explicit', ['no', 'yes'], 1), slide('f', 'form', 0, 4, 1)]);

const stk = (xs, o = {}) => ({ b: Object.fromEntries(xs.map(([id, c], i) => [id, ['', id, 270, 210 - i * 44, c ?? 'green', 80, 36]])), ...o }), LC = ['{', '  P a;', '  {', '    P b;', '  }', '  P c;', '}'];
lesson('4.4', 'Every object has a beginning and an end', [
  ['An object begins when its constructor is done. It ends when its destructor starts. For local objects the block decides. First a is made.', { code: LC, hi: 1, x: 40, y: 60, size: 17, ...stk([['a']]) }],
  ['b belongs to the inner block. At its closing bracket b is destroyed, at once and always.', { code: LC, hi: 3, x: 40, y: 60, size: 17, ...stk([['a'], ['b']]) }],
  ['Then c is made. It stands on top of a.', { code: LC, hi: 5, x: 40, y: 60, size: 17, ...stk([['a'], ['c']]) }],
  ['At the end they go in reverse: c, then a. A later object may use an earlier one, so the earlier one must live longer.', { code: LC, hi: 6, x: 40, y: 60, size: 17, ...stk([['a']]) }],
  ['The same on every way out: return, break, or an exception. This is why files and locks are closed in destructors.', { code: ['{', '  std::lock_guard g(m);', '  if (bad) throw Error();', '  work();', '}  // unlocked, always'], hi: [1, 2, 4], x: 40, y: 80, size: 16 }],
  ['If a constructor throws, its object never began, so its destructor does not run. The members that were finished are destroyed.', { b: { o: ['', '', 90, 50, 'red', 220, 130, 'never finished: no destructor'], x: ['', 'x', 115, 90, 'green', 70, 40], y: ['', 'y', 215, 90, 'green', 70, 40] }, no: [[330, 60]], w: { q: ['x and y are destroyed, y first', 200, 240, 'green', 15] } }],
  ['Step through the block and watch who is alive.', (v) => ({ code: LC, hi: v.s, x: 40, y: 60, size: 17, ...stk([[], [['a']], [['a']], [['a'], ['b']], [['a']], [['a'], ['c']], []][v.s]) })],
], [slide('s', 'line', 0, 6, 3)]);

lesson('4.5', 'What belongs to the class', [
  ['An ordinary member exists in each object. Three Rows, three n.', { b: { a: ['a', 'n = 1', 40, 160, 'blue', 90], b: ['b', 'n = 2', 155, 160, 'blue', 90], c: ['c', 'n = 3', 270, 160, 'blue', 90] } }],
  ['A static member exists once, outside all objects. It is there even before the first object.', { b: { s: ['Row::count', 3, 155, 60, 'yellow', 90], a: ['', 'n = 1', 40, 160, 'blue', 90, 32, 'a'], b: ['', 'n = 2', 155, 160, 'blue', 90, 32, 'b'], c: ['', 'n = 3', 270, 160, 'blue', 90, 32, 'c'] }, a: { p: ['a', 's', 'soft'], q: ['b', 's', 'soft'], r: ['c', 's', 'soft'] } }],
  ['So it takes no room in an object. Functions do not either. Only the ordinary data members count for sizeof.', { code: ['struct Row {', '  int n;', '  static int count;', '  void print() const;', '};', 'sizeof(Row) == 4'], hi: [1, 5], x: 70, y: 70, size: 16 }],
  ['In the class it is only declared. Before C++17 it needed one definition in one source file. With `inline` the class is enough.', { code: ['struct Row {', '  static inline int count = 0;', '};'], hi: 1, x: 50, y: 90, size: 17 }],
  ['Counting objects goes wrong easily: the compiler\'s own copy constructor does not count. Count in every constructor, or in none.', { code: ['Row()            { ++count; }', 'Row(const Row &) { ++count; }', '~Row()           { --count; }'], hi: 1, x: 50, y: 90, size: 16 }],
  ['Make objects and copies. Is the copy constructor counted?', (v) => ({ b: { s: ['count', v.n + (v.c ? v.m : 0), 160, 60, v.c || !v.m ? 'green' : 'red', 80], t: ['alive', v.n + v.m, 160, 160, 'blue', 80] }, w: { q: [v.c || !v.m ? 'right' : `${v.m} missed`, 200, 240, v.c || !v.m ? 'green' : 'red', 16] } })],
], [slide('n', 'made', 1, 5, 2), slide('m', 'copies', 0, 5, 2), choice('c', 'counts', ['no', 'yes'], 0)]);
export default L;
