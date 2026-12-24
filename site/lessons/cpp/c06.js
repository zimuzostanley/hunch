// Chapter 6: algorithms and lambdas.
import { choice, slide } from './lib.js';
import { story } from './story.js';
const L = {}, lesson = story(L);
const cells = (xs, y = 90, { x = 40, w = 40, col = () => 'blue', id = 'e', ids } = {}) => Object.fromEntries(xs.map((v, i) => [`${id}${ids ? ids[i] : i}`, ['', v, x + i * w, y, col(i, v), w - 4, 34]]));
const mark = (t, i, { y = 160, x = 40, w = 40, c = 'yellow' } = {}) => ({ m: { [`k${t}`]: [t, x + i * w + (w - 4) / 2, y + 12, c, 16] }, a: { [`k${t}`]: [[x + i * w + (w - 4) / 2, y], [x + i * w + (w - 4) / 2, y - 30], c] } }), join = (...p) => p.reduce((A, B) => ({ ...A, ...B, b: { ...A.b, ...B.b }, m: { ...A.m, ...B.m }, a: { ...A.a, ...B.a }, w: { ...A.w, ...B.w } }));

const HALF = [2.5, 1.5, 3.5], acc = (d, k) => { let s = 0; for (let i = 0; i < k; i++) s = d ? s + HALF[i] : Math.trunc(s + HALF[i]); return s; };
lesson('6', 'An algorithm only sees places', [
  ['`std::find(v.begin(), v.end(), 30)` gets two places and walks from one to the other. It knows nothing of the vector.', join({ b: cells([12, 7, 30, 5, 21]) }, mark('first', 0), mark('last', 5, { c: 'red' }))],
  ['The answer is a place too. For 30 it is index 2. For something that is not there it is the end. So compare with end before you read.', join({ b: cells([12, 7, 30, 5, 21], 90, { col: (i) => (i === 2 ? 'yellow' : 'blue') }) }, mark('found', 2))],
  ['`accumulate(first, last, 0)` adds up. The start value fixes the type of the sum: 0 is an int. So the fraction goes at each step.', { code: ['double a[] = {2.5, 1.5, 3.5};', 'std::accumulate(a, a + 3, 0);'], hi: 1, x: 40, y: 50, size: 15, b: cells([0, 2, 3, 6], 140, { w: 70 }), w: { p: ['+2.5', 113, 196], q: ['+1.5', 183, 196], r: ['+3.5', 253, 196] } }],
  ['With 0.0 the sum is a double: 7.5.', { code: ['double a[] = {2.5, 1.5, 3.5};', 'std::accumulate(a, a + 3, 0.0);'], hi: 1, x: 40, y: 50, size: 15, b: cells(['0.0', 2.5, '4.0', 7.5], 140, { w: 70, col: () => 'green' }), w: { p: ['+2.5', 113, 196], q: ['+1.5', 183, 196], r: ['+3.5', 253, 196] } }],
  ['`copy` writes to the places after w.begin(). It cannot make w larger. If w is empty, it writes into memory that is not its own: UB.', { code: ['std::vector<int> w;', 'std::copy(v.begin(), v.end(),', '          w.begin());'], hi: 2, x: 50, y: 80, size: 16, no: [[300, 126]] }],
  ['`std::back_inserter(w)` looks like a place, but each write to it is a push_back. So w grows as needed.', { code: ['std::vector<int> w;', 'std::copy(v.begin(), v.end(),', '          std::back_inserter(w));'], hi: 2, x: 40, y: 80, size: 15, yes: [[370, 124]] }],
  ['Choose the start value and how many are added.', (v) => ({ b: { s: ['sum', acc(v.d, v.k), 150, 140, v.d ? 'green' : 'red', 90, 40], ...cells(HALF, 60, { x: 110, w: 60, col: (i) => (i < v.k ? 'yellow' : 'soft') }) }, w: { q: [`the true sum is ${acc(1, v.k)}`, 200, 220] } })],
], [choice('d', 'start', ['0', '0.0'], 0), slide('k', 'added', 0, 3, 3)]);

const R0 = [4, 7, 4, 9, 4, 2];
lesson('6.1', 'remove does not remove', [
  ['`std::remove(v.begin(), v.end(), 4)`. It only has places, so it cannot shorten v. What it can do: move what stays to the front.', { b: cells(R0, 90, { col: (i, v) => (v === 4 ? 'red' : 'blue') }) }],
  ['7, 9 and 2 move forward, in their order. It returns the place after them: the new end.', join({ b: { ...cells([7, 9, 2], 90, { ids: [1, 3, 5] }), ...cells(['?', '?', '?'], 90, { x: 160, id: 'z', col: () => 'soft' }) } }, mark('e', 3))],
  ['v.size() is still 6. The three last ones hold leftovers. `v.erase(e, v.end())` cuts them off.', join({ b: cells([7, 9, 2], 90, { ids: [1, 3, 5], col: () => 'green' }) }, { w: { q: ['size 3', 200, 180, 'green', 16] } })],
  ['`std::unique` works alike, but it compares neighbours only. The second 5 goes, the 5 further on stays.', { b: cells([5, 5, 3, 5, 3], 90, { col: (i) => (i === 1 ? 'red' : 'blue') }) }],
  ['So sort first, and equal ones stand together. Then one of each is left.', { b: cells([3, 3, 5, 5, 5], 90, { ids: [2, 4, 0, 1, 3], col: (i) => (i === 0 || i === 2 ? 'green' : 'red') }) }],
  ['Choose which value is removed. Yellow shows where e stands.', (v) => { const x = [2, 4, 7, 9][v.x], k = R0.filter((y) => y !== x); return join({ b: { ...cells(k, 90, { ids: R0.map((y, i) => [y, i]).filter((p) => p[0] !== x).map((p) => p[1]) }), ...cells(R0.slice(k.length).map(() => '?'), 90, { x: 40 + 40 * k.length, id: 'z', col: () => 'soft' }) } }, mark('e', k.length), { w: { q: [`${k.length} kept, size still 6`, 200, 220] } }); }],
], [choice('x', 'value', ['2', '4', '7', '9'], 1)]);

lesson('6.2', 'What sort believes about your comparison', [
  ['You give sort a question: does a come strictly before b? It asks for pairs and trusts each answer.', { b: { a: ['', 'a', 90, 90, 'blue', 60, 40], b: ['', 'b', 250, 90, 'blue', 60, 40] }, a: { t: ['a', 'b'] }, w: { q: ['before?', 200, 95, 'yellow'] } }],
  ['Two rules at least: nothing comes before itself, and never both ways. `a <= b` breaks both for equal values.', { code: ['[](int a, int b) {', '  return a <= b;', '}'], hi: 1, x: 90, y: 70, size: 18, w: { q: ['before(3, 3) is true', 200, 180, 'red', 16] }, no: [[310, 97]] }],
  ['Then sort may run past the end of the vector, looking for a value that says no. That is UB, not just a wrong order.', { b: { ...cells([3, 3, 3, 3], 90), x: ['', '', 200, 90, 'red', 36, 34] }, a: { t: [[60, 150], [235, 150], 'red'] } }],
  ['If neither comes before the other, the two count as equal. With `a % 10 < b % 10` 12 and 42 are equal. A set with this order keeps only one of them.', { code: ['return a % 10 < b % 10;'], x: 60, y: 60, size: 18, b: { a: ['', 12, 110, 120, 'yellow'], b: ['', 42, 230, 120, 'yellow'] }, w: { q: ['equal', 198, 137, 'yellow'] } }],
  ['This "equal" must also hold together: if a equals b and b equals c, then a equals c. `a < b - 3` breaks that. 0 and 3, 3 and 6, but not 0 and 6.', { b: { a: ['', 0, 60, 100, 'blue'], b: ['', 3, 172, 100, 'blue'], c: ['', 6, 284, 100, 'blue'] }, a: { r: [[90, 96], [310, 96], 'red', 34] }, w: { e: ['equal', 144, 116, 'green'], f: ['equal', 256, 116, 'green'], q: ['0 comes before 6', 200, 50, 'red'] } }],
  ['Safe ways: compare keys with `<`, or several keys with std::tie. The first that differs decides.', { code: ['return std::tie(a.day, a.name)', '     < std::tie(b.day, b.name);'], x: 40, y: 100, size: 16 }],
  ['Choose a comparison and two values. Red: both ways true.', (v) => { const F = [(a, b) => a < b, (a, b) => a <= b, (a, b) => a % 5 < b % 5, (a, b) => a !== b][v.f], p = F(v.a, v.b), q = F(v.b, v.a); return { code: [`return ${['a < b', 'a <= b', 'a % 5 < b % 5', 'a != b'][v.f]};`], x: 110, y: 50, size: 18, b: { a: ['', v.a, 90, 110, 'blue'], b: ['', v.b, 250, 110, 'blue'] }, w: { p: [`a before b: ${p ? 'yes' : 'no'}`, 200, 190, p && q ? 'red' : 'ink', 16], q: [`b before a: ${q ? 'yes' : 'no'}`, 200, 216, p && q ? 'red' : 'ink', 16], r: [p && q ? 'not allowed' : !p && !q ? 'they count as equal' : 'fine', 200, 246, p && q ? 'red' : 'green', 16] } }; }],
], [slide('f', 'rule', 0, 3, 1), slide('a', 'a', 0, 9, 4), slide('b', 'b', 0, 9, 4)]);

const CP = (x, y, fx, o = {}) => ({ b: { x: ['x', x, 230, 60, 'blue'], y: ['y', y, 320, 60, 'green'], f: ['', '', 215, 160, 'yellow', 175, 66, 'f'], c: ['', fx, 230, 177, 'blue'], ...o.b }, a: { t: [[348, 192], 'y'] }, m: { q: ['x', 298, 192, 'soft', 13] }, ...o.x });
lesson('6.3', 'What a lambda takes along', [
  ['`[x, &y]` is the luggage. When the lambda is made, x is copied into it. For y it only keeps where y is.', { code: ['int x = 1, y = 2;', 'auto f = [x, &y] {', '  return x + y;', '};'], hi: 1, y: 70, size: 14, ...CP(1, 2, 1) }],
  ['Now both change. The copy inside stays 1. y is seen fresh at each call. f() is 1 + 20.', { code: ['int x = 1, y = 2;', 'auto f = [x, &y] {', '  return x + y;', '};', 'x = 10; y = 20;', 'f();   // 21'], hi: [4, 5], y: 70, size: 14, ...CP(10, 20, 1) }],
  ['`[=]` copies whatever the body uses, `[&]` refers to it. Globals and statics are not taken along: the body uses them directly.', { code: ['int g = 1;   // outside main', '', 'auto f = [=] { return g; };', 'g = 5;', 'f();   // 5'], hi: [3, 4], x: 60, y: 80, size: 16 }],
  ['The copies are const. With `mutable` the lambda may change them, and it remembers between calls. A copy of the lambda has its own.', { code: ['auto f = [n = 0]() mutable {', '  return ++n;', '};', 'f(); f();     // 1, 2', 'auto g = f;', 'g(); f();     // 3, 3'], hi: [4, 5], x: 50, y: 70, size: 16 }],
  ['A reference is only good as long as the thing. Return a lambda that refers to a local variable, and it dangles.', { code: ['auto adder(int n) {', '  return [&n](int x) {', '    return x + n;', '  };', '}'], hi: 1, x: 60, y: 80, size: 16, no: [[330, 104]] }],
  ['In a member function `[=]` copies the pointer this, not the members. If the object goes first, that dangles too. `[*this]` (C++17) copies the object.', { code: ['auto Row::reader() {', '  return [=] { return n; };', '}'], hi: 1, x: 50, y: 80, size: 17, w: { q: ['n means this->n', 200, 180, 'yellow', 16] } }],
  ['Choose how x is captured. Then x becomes 10.', (v) => ({ code: ['int x = 1;', `auto f = [${v.k ? '&x' : 'x'}] { return x; };`, v.c ? 'x = 10;' : ''], y: 60, size: 15, x: 50, b: { a: ['x', v.c ? 10 : 1, 90, 170, 'blue'], f: ['f()', v.c && v.k ? 10 : 1, 250, 170, 'yellow'] } })],
], [choice('k', 'capture', ['x', '&x'], 0), choice('c', 'changed', ['no', 'yes'], 1)]);

lesson('6.4', 'Behind the lambda there is a class', [
  ['You write a lambda. The compiler makes a class without a name, and one object of it.', { code: ['int k = 5;', 'auto f = [k](int x) {', '  return x + k;', '};'], hi: 1, x: 90, y: 70, size: 17 }],
  ['Each capture becomes a member. The body becomes a function called `operator()`, and it is const.', { code: ['struct Unnamed {', '  int k;', '  int operator()(int x) const {', '    return x + k;', '  }', '};', 'Unnamed f{k};'], hi: [1, 2], x: 60, y: 60, size: 16 }],
  ['So sizeof(f) is the size of its captures: here 4 bytes. A reference costs an address, 8 with g++ and clang++. With nothing captured it is 1.', { b: { a: ['[k]', 4, 60, 100, 'blue'], b: ['[&k]', 8, 172, 100, 'green'], c: ['[ ]', 1, 284, 100, 'soft'] }, w: { q: ['bytes', 200, 190] } }],
  ['Every lambda has a type of its own, even with the same text. That is why you need `auto`, and why the call can be put straight into the loop of sort.', { code: ['auto f = [](int x) { return x; };', 'auto g = [](int x) { return x; };', 'f = g;'], hi: 2, x: 40, y: 80, size: 16, no: [[150, 127]] }],
  ['Without captures there is no state, so it can also become a plain function pointer, for a C library. With captures it cannot.', { code: ['int (*p)(int) =', '    [](int x) { return x; };', 'int (*q)(int) =', '    [k](int x) { return x + k; };'], hi: [1, 3], x: 30, y: 80, size: 15, yes: [[370, 102]], no: [[370, 146]] }],
  ['`std::function<int(int)>` holds any of them that can be copied. It pays for that: a call through a pointer, and perhaps memory from the heap.', { b: { f: ['std::function', '', 60, 90, 'yellow', 120, 50], l: ['', '[k]', 270, 98, 'blue', 80, 34, 'any that can be copied'] }, a: { t: ['f', 'l'] } }],
  ['Algorithms take the lambda by value. So a counter inside it counts in their copy. Choose how it is handed over.', (v) => ({ code: ['auto f = [n = 0](int) mutable', '         { return ++n; };', v.r ? 'for_each(b, e, std::ref(f));' : 'for_each(b, e, f);'], hi: 2, x: 40, y: 60, size: 15, b: { a: ['n in f', v.r ? v.n : 0, 90, 170, v.r ? 'green' : 'red'], ...(v.r ? {} : { b: ['n in the copy', v.n, 250, 170, 'soft'] }) } })],
], [choice('r', 'by', ['value', 'ref'], 0), slide('n', 'elements', 1, 9, 5)]);

const S8 = [2, 3, 5, 5, 5, 8, 9, 12], bnd = (x) => [S8.filter((y) => y < x).length, S8.filter((y) => y <= x).length];
lesson('6.5', 'Halving a sorted range', [
  ['The range is sorted. `lower_bound(first, last, 5)` looks for the first place whose element is not below 5.', { b: cells(S8) }],
  ['It looks in the middle: 5 is not below 5. So the answer is here or to the left. Half is done with.', join({ b: cells(S8, 90, { col: (i) => (i === 4 ? 'yellow' : i > 4 ? 'soft' : 'blue') }) }, mark('mid', 4))],
  ['Again the middle: 5, at index 2. Then 3, at index 1, is below. So the place is index 2. Three looks for eight elements.', join({ b: cells(S8, 90, { col: (i) => (i === 2 ? 'green' : 'soft') }) }, mark('lower', 2, { c: 'green' }))],
  ['`upper_bound` gives the first place above 5: index 5. Between the two stand all the fives. If they are the same place, there is none.', join({ b: cells(S8, 90, { col: (i) => (i >= 2 && i < 5 ? 'green' : 'soft') }) }, mark('lower', 2, { c: 'green' }), mark('upper', 5))],
  ['It trusts the order. Sorted downwards with `greater`, the search needs `greater` too. In an unsorted range the search is UB.', { code: ['std::sort(b, e, std::greater<int>());', 'std::lower_bound(b, e, 5,', '                 std::greater<int>());'], hi: [0, 2], x: 24, y: 90, size: 14.5 }],
  ['In a std::set or map call the member function: `s.lower_bound(5)`. The general one would have to step through the nodes one by one.', { code: ['s.lower_bound(5)', 'std::lower_bound(s.begin(),', '                 s.end(), 5)'], hi: 0, x: 50, y: 90, size: 16, yes: [[368, 90]], no: [[368, 136]] }],
  ['Choose the value.', (v) => { const [l, u] = bnd(v.x); return join({ b: cells(S8, 90, { x: 30, col: (i) => (i >= l && i < u ? 'green' : 'soft') }) }, mark('lower', l, { x: 30, c: 'green' }), { m: { kupper: ['upper', 48 + 40 * u, 44, 'yellow', 16] }, a: { kupper: [[48 + 40 * u, 56], [48 + 40 * u, 86], 'yellow'] } }, { w: { q: [u > l ? `${v.x} stands there ${u - l === 1 ? 'once' : `${u - l} times`}` : `no ${v.x}: it would go in here`, 200, 220, 'ink', 16] } }); }],
], [slide('x', 'value', 1, 13, 5)]);
export default L;
