// Chapter 5: containers.
import { choice, slide } from './lib.js';
import { story } from './story.js';
const L = {}, lesson = story(L);
/** A row of cells: xs values, at (x, y); col(i) colours them; room adds empty cells. */
const cells = (xs, y = 90, { x = 40, w = 40, col = () => 'blue', id = 'e', room = 0, ids } = {}) => ({ ...Object.fromEntries(xs.map((v, i) => [`${id}${ids ? ids[i] : i}`, ['', v, x + i * w, y, col(i, v), w - 4, 34]])), ...Object.fromEntries(Array.from({ length: room }, (_, i) => [`${id}r${xs.length + i}`, ['', '', x + (xs.length + i) * w, y, 'soft', w - 4, 34]])) });
const mark = (t, i, { y = 160, x = 40, w = 40, c = 'yellow' } = {}) => ({ m: { [`k${t}`]: [t, x + i * w + (w - 4) / 2, y + 12, c, 16] }, a: { [`k${t}`]: [[x + i * w + (w - 4) / 2, y], [x + i * w + (w - 4) / 2, y - 30], c] } }), join = (...p) => p.reduce((A, B) => ({ ...A, ...B, b: { ...A.b, ...B.b }, m: { ...A.m, ...B.m }, a: { ...A.a, ...B.a }, w: { ...A.w, ...B.w } }));
const V5 = [12, 7, 30, 5, 21];

lesson('5', 'Places in a container', [
  ['An iterator stands at a place. `begin()` is the first element. `end()` is one past the last: a place to stop, not to read.', join({ b: cells(V5) }, mark('begin', 0), mark('end', 5, { c: 'red' }))],
  ['In a vector it can jump: `begin() + 2` is index 2. `end() - it` counts what is left from there: 3.', join({ b: cells(V5) }, mark('it', 2), mark('end', 5, { c: 'red' }), { w: { q: ['end - it = 3', 200, 220, 'yellow', 16] } })],
  ['`v.insert(it, 99)` puts 99 before that place. Everything from there on moves up. insert returns the place of the new one.', join({ b: cells([12, 7, 99, 30, 5, 21], 90, { ids: [0, 1, 9, 2, 3, 4], col: (i) => (i === 2 ? 'yellow' : 'blue') }) }, mark('it', 2))],
  ['A range is two places: from the first up to, but not including, the second. So `begin()` to `end()` is everything, and two equal places are an empty range.', join({ b: cells(V5, 90, { col: (i) => (i >= 1 && i < 3 ? 'green' : 'soft') }) }, mark('from', 1), mark('to', 3))],
  ['Making a vector: `(5, 2)` is five elements, each 2. `{5, 2}` is a list of two. Curly brackets are a list whenever they can be.', { code: ['std::vector<int> a(5, 2);', 'std::vector<int> b{5, 2};'], x: 30, y: 50, size: 15, b: { ...cells([2, 2, 2, 2, 2], 120, { id: 'a' }), ...cells([5, 2], 180, { id: 'b', col: () => 'green' }) } }],
  ['Move the place, and read what the two expressions give.', (v) => join({ b: cells(V5, 90, { col: (i) => (i === v.i ? 'yellow' : 'blue') }) }, mark('it', v.i), { w: { p: [v.i < 5 ? `*it = ${V5[v.i]}` : '*it would be UB', 200, 214, v.i < 5 ? 'green' : 'red', 16], q: [`end - it = ${5 - v.i}`, 200, 240, 'ink', 16] } })],
], [slide('i', 'begin +', 0, 5, 2)]);

const E6 = [3, 8, 4, 5, 6, 1], ev = (i, v) => (v % 2 ? 'blue' : 'yellow');
lesson('5.1', 'Removing while you walk', [
  ['The even numbers are to go. An index walks along: `if (v[i] % 2 == 0) v.erase(v.begin() + i);`', join({ b: cells(E6, 90, { col: ev }) }, mark('i', 1))],
  ['8 is erased, and everything behind it moves one place forward. Now 4 stands at index 1, right where i is.', join({ b: cells([3, 4, 5, 6, 1], 90, { ids: [0, 2, 3, 4, 5], col: ev }) }, mark('i', 1))],
  ['Then the loop does ++i. 4 was never looked at. It survives.', join({ b: cells([3, 4, 5, 6, 1], 90, { ids: [0, 2, 3, 4, 5], col: (i, v) => (v === 4 ? 'red' : ev(i, v)) }) }, mark('i', 2))],
  ['So step on only when nothing was erased. With iterators: `it = v.erase(it)` gives the place after the gap, else `++it`.', { code: ['for (auto it = v.begin();', '     it != v.end(); )', '  if (*it % 2 == 0)', '    it = v.erase(it);', '  else', '    ++it;'], hi: [3, 5], x: 60, y: 70, size: 17 }],
  ['It works, but each erase moves the whole tail. `remove_if` goes through once: what stays is moved forward past the gaps.', join({ b: { ...cells([3, 5, 1], 90, { ids: [0, 3, 5] }), ...cells(['', '', ''], 90, { x: 160, id: 'z', col: () => 'soft' }) } }, mark('new end', 3), { w: { q: ['two moves in all', 200, 220, 'green', 16] } })],
  ['It returns the new end and cuts nothing off. `v.erase(e, v.end())` does that. Since C++20 `std::erase_if(v, even)` does both.', { code: ['auto e = std::remove_if(', '    v.begin(), v.end(), even);', 'v.erase(e, v.end());', '', 'std::erase_if(v, even);'], hi: [2, 4], x: 50, y: 70, size: 16 }],
  ['Step through the faulty loop. Red is what it steps over.', (v) => { const S = [[[3, 8, 4, 5, 6, 1], 0], [[3, 8, 4, 5, 6, 1], 1], [[3, 4, 5, 6, 1], 1], [[3, 4, 5, 6, 1], 2], [[3, 4, 5, 6, 1], 3], [[3, 4, 5, 1], 3]][v.s]; return join({ b: cells(S[0], 90, { col: (i, x) => (x === 4 && S[0].length < 6 ? 'red' : ev(i, x)) }) }, mark('i', S[1])); }],
], [slide('s', 'step', 0, 5, 2)]);

lesson('5.2', 'How a vector gets its room', [
  ['A vector keeps its elements in one block of memory. The block may be larger than needed. size is what is there, capacity what would fit.', join({ b: cells([4, 9, 2], 90, { room: 1 }) }, { w: { p: ['size 3', 200, 160, 'blue', 16], q: ['capacity 4', 200, 186, 'soft', 16] } })],
  ['There is room, so push_back only writes the new element. Nothing else moves.', join({ b: cells([4, 9, 2, 7], 90) }, { w: { p: ['size 4', 200, 160, 'blue', 16], q: ['capacity 4', 200, 186, 'soft', 16] } })],
  ['Now it is full. One more: a new block is needed, twice as large with g++\'s library. All elements are carried over, and the old block is given back.', join({ b: { ...cells([4, 9, 2, 7, 5], 170, { room: 3 }), ...cells(['', '', '', ''], 90, { id: 'o', col: () => 'soft' }) } }, { w: { p: ['size 5, capacity 8', 200, 236, 'blue', 16] } })],
  ['Doubling makes that rare. For 1000 elements there are 11 blocks. In all fewer than 1024 elements are carried over: about one for each push_back.', { b: { a: ['', 1, 30, 100, 'soft', 24], b: ['', 2, 62, 100, 'soft', 28], c: ['', 4, 98, 100, 'soft', 34], d: ['', 8, 140, 100, 'soft', 44], e: ['', '…', 192, 100, 'soft', 60], f: ['', 1024, 260, 100, 'blue', 110] } }],
  ['You know the number beforehand? `reserve(n)` gets the block at once. But reserve in every round asks for exactly one more each time, and spoils the doubling.', { code: ['v.reserve(n);        // once', 'for (...) v.push_back(x);'], hi: 0, x: 50, y: 90, size: 17 }],
  ['`clear()` and `pop_back()` give no room back. `shrink_to_fit()` asks for it, and need not be obeyed.', join({ b: cells([], 90, { room: 8 }) }, { w: { p: ['after clear: size 0, capacity 8', 200, 170, 'yellow', 16] } })],
  ['Choose how many are pushed into an empty vector.', (v) => { let c = 0, n = 0, m = 0; for (let i = 0; i < v.n; i++) if (i + 1 > c) { m += i; c = c ? c * 2 : 1; n++; } return join({ b: cells(Array(v.n).fill(''), 90, { x: 30, w: 21, room: c - v.n }) }, { w: { p: [`capacity ${c}`, 200, 160, 'ink', 16], q: [`${n} blocks, ${m} carried over`, 200, 190, 'yellow', 16] } }); }],
], [slide('n', 'pushed', 1, 16, 5)]);

const two = (n1, n2, col1, col2) => ({ ...cells(Array(n1).fill('T'), 70, { id: 'o', w: 28, col: () => col1 }), ...cells(Array(n2).fill('T'), 160, { id: 'n', w: 28, col: () => col2, room: 8 - n2 }) });
lesson('5.3', 'Copy or move, when the vector grows', [
  ['`push_back(a)` copies a into the vector: a stays as it is. `push_back(std::move(a))` moves it. `emplace_back(5)` builds the element in place, from the 5.', { code: ['v.push_back(a);', 'v.push_back(std::move(a));', 'v.push_back(T(5));', 'v.emplace_back(5);'], x: 30, y: 70, size: 15, w: { a: ['copy', 340, 70, 'red', 15], b: ['move', 340, 92, 'yellow', 15], c: ['move', 340, 114, 'yellow', 15], d: ['neither', 340, 136, 'green', 15] } }],
  ['When the block is full, the old elements come on top. Four of them must get to the new block.', { b: two(4, 0, 'blue', 'blue'), w: { p: ['old block', 320, 88, 'soft'], q: ['new block', 320, 178, 'soft'] } }],
  ['Moving is cheap. But suppose a move throws after the second element: two are already emptied, and the old block is ruined.', { b: { ...cells(['', '', 'T', 'T'], 70, { id: 'o', w: 28 }), ...cells(['T', 'T'], 160, { id: 'n', w: 28, room: 6 }) }, w: { p: ['old block', 320, 88, 'soft'], q: ['new block', 320, 178, 'soft'] }, no: [[108, 134]] }],
  ['push_back promises: if it fails, the vector is as before. So it moves only if the move constructor says `noexcept`. Otherwise it copies.', { code: ['T(T &&) noexcept;   // moved', 'T(T &&);            // copied'], hi: [0, 1], x: 50, y: 100, size: 16 }],
  ['If your class has no copy constructor, it moves in any case, and the promise is dropped. If you write no copy, move or destructor at all, the compiler\'s move is noexcept when those of the members are.', { code: ['struct Row {', '  std::string name;', '  int id;', '};  // moves, noexcept'], x: 80, y: 80, size: 17, hi: 3 }],
  ['Push n elements with `emplace_back()`. What is carried over, and how?', (v) => { let c = 0, m = 0; for (let i = 0; i < v.n; i++) if (i + 1 > c) { m += i; c = c ? c * 2 : 1; } return { b: { a: ['copies', v.x ? 0 : m, 90, 100, v.x || !m ? 'green' : 'red', 80, 40], b: ['moves', v.x ? m : 0, 230, 100, 'blue', 80, 40] } }; }],
], [slide('n', 'n', 1, 40, 10), choice('x', 'noexcept', ['no', 'yes'], 0)]);

lesson('5.4', 'When an iterator stops being good', [
  ['An iterator of a vector is in the end an address in its block. As long as the block and the element stay, it is good.', join({ b: cells(V5, 90, { room: 1 }) }, mark('it', 2))],
  ['push_back with room to spare: nothing moves, and `it` stays good. Only `end()` has changed.', join({ b: cells([...V5, 9], 90) }, mark('it', 2, { c: 'green' }))],
  ['push_back without room: the elements live in a new block. `it` still points into the old one. Every iterator, pointer and reference is lost.', join({ b: { ...cells(Array(6).fill(''), 90, { id: 'o', col: () => 'soft' }), ...cells([...V5, 9, 4], 200, { id: 'e' }) } }, mark('it', 2, { c: 'red' }))],
  ['erase in the middle: everything from there on has moved. Iterators before the place stay good, the others are invalid, by the standard.', join({ b: cells([12, 7, 5, 21], 90, { ids: [0, 1, 3, 4], col: (i) => (i < 2 ? 'green' : 'red') }) }, mark('a', 1, { c: 'green' }), mark('b', 3, { c: 'red' }))],
  ['In a list, set or map each element has a node of its own. The nodes never move. Only iterators to the erased element are lost.', { b: { a: ['', 12, 40, 100, 'green'], b: ['', 7, 130, 60, 'green'], c: ['', 30, 220, 120, 'red'], d: ['', 5, 310, 80, 'green'] }, a: { p: ['a', 'b', 'soft'], q: ['b', 'd', 'soft', 20] }, no: [[248, 175]] }],
  ['A deque is in between. Growing at an end loses the iterators, but not references to elements. An unordered_set does so when it rehashes.', { w: { a: ['iterators', 220, 60], b: ['references', 330, 60], c: ['vector, no room', 90, 100, 'ink', 15], d: ['deque, at an end', 90, 140, 'ink', 15], e: ['rehash', 90, 180, 'ink', 15], f: ['list, set, map', 90, 220, 'ink', 15] }, no: [[220, 100], [330, 100], [220, 140], [220, 180]], yes: [[330, 140], [330, 180], [220, 220], [330, 220]] }],
  ['A vector of 5 with room. Choose what happens at which index. Green iterators are still good.', (v) => { const xs = v.o ? V5.toSpliced(v.i, 0, 99) : V5.toSpliced(v.i, 1), ids = v.o ? [0, 1, 2, 3, 4].toSpliced(v.i, 0, 9) : [0, 1, 2, 3, 4].toSpliced(v.i, 1); return join({ b: cells(xs, 90, { ids, col: (i) => (i < v.i ? 'green' : 'red') }) }, { w: { q: [`${v.i} of 5 stay good`, 200, 180, 'ink', 16] } }); }],
], [choice('o', 'do', ['erase', 'insert'], 0), slide('i', 'index', 0, 4, 2)]);
export default L;
