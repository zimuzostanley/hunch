// Chapter 33: what can't be computed, what seems to take too long, and how one problem's hardness is carried to another.
import { PUT, S, and, comma, connected, fixed, flawed, graph, int, lg, mark, names, nums, num, oneOf, pick, pickOf, proof, range, sample, shuffle, table, text, word } from './b-lib.js';

const fact = (n) => range(2, n).reduce((a, b) => a * b, 1), choose = (n, k) => { let x = 1; for (let i = 1; i <= k; i++) x = (x * (n - k + i)) / i; return Math.round(x); };
const SOURCES = ['3-SAT', 'Clique', 'Vertex Cover', 'Subset Sum', 'Hamiltonian Cycle'], NEW = ['Shift Plan', 'Loading a Ship', 'Exam Timetable', 'Museum Guards', 'Chip Layout', 'Crossword Filling', 'Seating Plan', 'Bus Lines'];

// ---------- Yes or no
const halving = (r) => { const n = int(r, 5, 60), w = int(r, 4, 900), count = n * (w - 1) + 1, k = Math.ceil(lg(count));
  return nums(`${n} cities lie from 1 to ${w} km apart, in whole km. A program only answers yes or no: is there a tour of length at most B? How many different lengths can the shortest tour have? How many questions find it for certain, if each one halves what is left?`, [['Possible lengths', count], ['Questions', k]], [`A tour has ${n} legs. So its length is from ${n} to ${n} · ${w} = ${comma(n * w)}: that is ${comma(count)} lengths.`, `Ask with B in the middle of what is left. ${k - 1} questions tell apart at most ${comma(2 ** (k - 1))} lengths, ${k} questions up to ${comma(2 ** k)}.`, `So ${k} questions are enough. The yes-or-no question is no easier than the search for the length.`]); };
const findTour = (r) => { const n = int(r, 5, 40), L = int(r, 60, 3000), k = int(r, 5, 16), all = (n * (n - 1)) / 2;
  return nums(`${n} cities, and the shortest tour is known to be ${comma(L)} km long. Now find the tour itself. Take one pair of cities after another, make their distance ${comma(L + 1)}, and ask: “is there still a tour of at most ${comma(L)} km?” If not, set the distance back. How many questions is that? And how many pairs keep their own distance in the end?`, [['Questions', all], ['Pairs that keep it', n]], [`There are ${n} · ${n - 1} / 2 = ${all} pairs, and each is asked about once.`, 'If the answer is still yes, a shortest tour gets by without this road. If it is no, every tour left needs it.', `So in the end only the roads of one tour are left: ${n}.`, 'So a quick answer to yes-or-no questions also finds the tour itself.']); };
const digitsLong = (r) => { const b = int(r, 10, 60), k = int(r, 1, 20), f = int(r, 3, 5000), c = Math.ceil(lg(f)); if (2 ** c === f) return null;
  return nums(`A program counts from 1 up to the number N. N has ${b} binary digits. About how many times as long can it take if N gets ${k} more ${k === 1 ? 'digit' : 'digits'}? And how many more digits make the time grow at least ${comma(f)}-fold?`, [['Factor', 2 ** k], ['More digits', c]], ['One binary digit more doubles the largest number that can be written.', `So ${k} more give the factor $2^{${k}}$ = ${comma(2 ** k)}.`, `${c - 1} more give ${comma(2 ** (c - 1))}, ${c} give ${comma(2 ** c)}. So it takes ${c}.`, 'The length of the input is the number of digits, not the number itself. So counting takes exponential time.']); };
const asHard = (r) => { const n = int(r, 6, 200), w = int(r, 10, 9000);
  return flawed(r, `For tours through ${n} cities, at most ${comma(w)} km apart: if yes-or-no questions with a limit B are answered in polynomial time, the shortest length is found in polynomial time as well.`, [
    [`The shortest length is a whole number up to ${n} · ${comma(w)} = ${comma(n * w)}.`],
    ['A question with B in the middle halves the lengths still possible.', 'A question with B in the middle rules out one length.', 'Each answer tells on which side of B the shortest length lies, and that is half of what is left.'],
    [`So about lg ${comma(n * w)} questions are enough, and that is ${Math.ceil(lg(n * w))}.`],
    ['The number of questions is at most about as large as the number of digits in the input.', 'The number of questions is polynomial, as it would be if all lengths were tried in turn.', 'The number of lengths can be exponential in the number of digits.'],
    ['The other way round, whoever knows the shortest length answers each question at once. So the two are equally hard, up to a polynomial.', 'So the yes-or-no question is easier than finding the length, and hardness of the one says nothing about the other.', 'Each of the two is solved with the help of the other. So neither is much easier.'],
  ], ['A tour could be longer than the largest distance times the number of cities.', 'With a yes one still doesn’t know that a tour exists.'], { data: { n, w } }); };

// ---------- Turing machines
const SYM = ['0', '1', '_'], runTM = (T, input, max) => { const tape = {}; input.forEach((x, i) => { tape[i] = x; }); let q = 'A', p = 0; const at = (i) => tape[i] ?? '_', log = [], seen = new Set(); let loop = null, lo = 0, hi = input.length - 1;
  const view = () => { let a = Math.min(lo, p), b = Math.max(hi, p), t = ''; while (a < Math.min(p, b) && at(a) === '_') a++; while (b > Math.max(p, a) && at(b) === '_') b--; for (let i = a; i <= b; i++) t += i === p ? `[${at(i)}]` : at(i); return t; };
  for (let i = 0; i <= max; i++) { log.push([q, view(), p]); if (q === 'H') break; const key = `${q}|${p}|${Object.keys(tape).filter((x) => at(x) !== '_').sort().map((x) => x + at(x))}`; if (seen.has(key)) { loop = 'again'; break; } seen.add(key); const [w, d, s] = T[q + at(p)]; tape[p] = w; q = s; p += d === 'R' ? 1 : -1; lo = Math.min(lo, p); hi = Math.max(hi, p); }
  const used = Object.keys(tape).map(Number).filter((i) => at(i) !== '_').sort((a, b) => a - b), whole = used.length ? range(used[0], used.at(-1)).map(at).join('') : ''; return { log, halted: q === 'H', loop, tape: whole, steps: log.length - 1, lo, hi, p, len: input.length }; };
const machine = (r) => { const T = {}; for (const q of ['A', 'B']) for (const s of SYM) T[q + s] = [r() < 0.12 ? '_' : pick(r, ['0', '1']), r() < 0.7 ? 'R' : 'L', pick(r, ['A', 'B'])]; const ends = sample(r, Object.keys(T), 1); ends.forEach((k) => { T[k][2] = 'H'; }); return T; };
const shown = (T) => table(['State', 'Reads', 'Writes', 'Goes', 'Next'], Object.entries(T).map(([k, [w, d, s]]) => [k[0], k[1], w, d === 'R' ? 'right' : 'left', s === 'H' ? 'stop' : s]));
const trail = (log) => log.slice(0, 11).map(([q, t]) => `${q === 'H' ? 'stop' : q} ${t}`).join(' → ');
const onTape = (r) => { const T = machine(r), a = Array.from({ length: int(r, 3, 5) }, () => pick(r, ['0', '1'])), R = runTM(T, a, 10); if (!R.halted || R.steps < 4 || !/^[01]+$/.test(R.tape) || R.tape === a.join('')) return null;
  return word(`A Turing machine starts in state A, on the first symbol of ${a.join('')}. All other squares are blank, written as _. What is on the tape when it stops? (Leave out the blanks at both ends.)`, R.tape, 'only 0 and 1, like 0110', ['In each step: find the row for state and symbol, write, move one square, change the state.', `The square in brackets is the one being read: ${trail(R.log)}.`, `That leaves ${R.tape}.`], shown(T)); };
const fate = (r) => { const want = int(r, 0, 3); for (let t = 0; t < 400; t++) { const T = machine(r), a = Array.from({ length: int(r, 2, 4) }, () => pick(r, ['0', '1'])), R = runTM(T, a, 60); let f = -1; if (R.halted && R.steps > 5 && R.steps < 12) f = 0; else if (R.loop && R.steps < 14) f = 1; else if (!R.halted && !R.loop) { const last = R.log.slice(-40).map((x) => x[2]); if (last.every((x, i) => !i || x < last[i - 1])) f = 2; else if (last.every((x, i) => !i || x > last[i - 1])) f = 3; } if (f !== want) continue;
  return fixed(`This machine starts in state A, on the first symbol of ${a.join('')}. All other squares are blank, written as _. What happens in the end?`, ['It stops', 'It gets into the same state, place and tape again', 'It runs off to the left for ever', 'It runs off to the right for ever'], f, [`The square in brackets is being read: ${trail(R.log)}${R.log.length > 11 ? ' → …' : '.'}`, f === 0 ? `After ${R.steps} steps it stops.` : f === 1 ? `After ${R.steps} steps everything is as it was at an earlier moment. From then on it repeats.` : 'On the blank squares it keeps going the same way, as the rows for _ never turn it round.', f === 0 ? 'Here a short run gave the answer. But no number of steps is enough for all machines.' : 'We could tell because this machine is so small. There is no method that can tell for all machines.'], shown(T)); } return null; };
const bounded = (r) => { const s = int(r, 2, 40), c = int(r, 2, 9), k = int(r, 2, 4), N = s * c * k ** c;
  return proof(PUT, `A machine has ${s} states, ${k} symbols and only ${c} squares of tape. If it runs for more than ${comma(N)} steps, it never stops.`, [
    [`At each moment, everything about it is the state, the place, and the ${c} symbols.`, []],
    [`That makes at most ${s} · ${c} · $${k}^{${c}}$ = ${comma(N)} different situations.`, [0]],
    [`So after more than ${comma(N)} steps, one situation has come up twice.`, [1]],
    ['What a machine does next depends only on its situation.', [0]],
    ['So what came after the first time comes again after the second, over and over. It never stops.', [2, 3]],
  ], ['How many situations are there at all?', 'So with a limited tape one can tell whether a machine stops. The proof breaks when the tape has no end, for then there is no limit to the situations.'], { data: { s, c } }); };
const allTexts = (r) => { const n = int(r, 3, 900);
  return proof(PUT, `There is a yes-or-no question about whole numbers that no program answers, not even one with more than ${n} million lines.`, [
    ['Each program is a text of finite length.', []],
    ['So they can be put in a list by length, and by alphabet for equal lengths: program 1, 2, 3 and so on.', [0]],
    [`Now ask of a number k: “does program k, given k, answer something other than yes?” For k = ${n} the answer is the opposite of what program ${n} says.`, [1]],
    ['So this question has an answer for each k, and every program in the list gives a wrong one, or none, for its own number.', [2]],
    ['All programs are in the list. So no program answers it.', [1, 3]],
  ], ['Programs can be numbered. So a question can be about them.', 'It is Cantor’s idea: go down the diagonal, and turn each entry round.'], { data: { n } }); };

// ---------- The halting problem
const opposite = (r) => { const n = 6, M = range(1, n).map(() => range(1, n).map(() => (r() < 0.5 ? 'H' : 'L'))), D = range(0, n - 1).map((i) => (M[i][i] === 'H' ? 'L' : 'H'));
  return word(`In row i and column j you see what program i does with the text of program j: H if it halts, L if it loops for ever. The program D gets the text of program i. It halts if program i loops on its own text, and loops if program i halts on it. What does D do with the texts 1 to ${n}?`, D.join(''), 'like HLLHHL', ['What counts is the cell where program i gets its own text: row i, column i.', `These cells are ${M.map((row, i) => row[i]).join('')}. D does the opposite: ${D.join('')}.`, 'So D differs from row 1 in column 1, from row 2 in column 2, and so on. It is in no row, however long the table.'], table(range(1, n).map(String), M)); };
const noHalts = (r) => { const n = int(r, 40, 9000);
  return proof(PUT, `Nobody can write a program Halts, be it with ${comma(n)} lines or more, that says for every program P and every input x whether P halts on x.`, [
    [`Suppose somebody has it, with ${comma(n)} lines, and it is always right.`, []],
    ['Then write a program D. It gets the text of a program P, and asks Halts what P does with its own text. If P halts, D loops. If P loops, D halts.', [0]],
    [`D has only a few lines more than ${comma(n)}. So it is a program with a text, and we can give D its own text.`, [1]],
    ['If D halts on its own text, Halts said so, and then D loops. If it loops, Halts said so, and then D halts.', [1, 2]],
    ['Neither is possible. So there is no such program Halts.', [3]],
  ], ['Assume that it exists, and build something that contradicts it.', 'D asks about its own text. That is all the trick there is.'], { data: { n } }); };
const reachesLine = (r) => { const n = int(r, 12, 9000);
  return proof(PUT, `No program can say for every program whether it ever gets to its line ${comma(n)}.`, [
    [`Suppose there were such a program, called Reaches.`, []],
    [`Take any P and x. Build Q: it runs P on x in the lines before ${comma(n)}, and has a line ${comma(n)} straight after that.`, []],
    [`Q gets to its line ${comma(n)} exactly if P halts on x.`, [1]],
    ['So Reaches, asked about Q, tells whether P halts on x.', [0, 2]],
    ['That would settle the halting problem for all P and x. So there is no program Reaches.', [3]],
  ], ['Whoever could do this could also do something we know to be impossible.', 'So no compiler finds all lines that are never reached.'], { data: { n } }); };
const watchdog = (r) => { const n = int(r, 2, 900), N = `${n} million`;
  return flawed(r, `A tool runs each program for ${N} steps. It can be built so that it never says anything wrong, but not so that it always has an answer.`, [
    ['The tool runs a program P on an input x step by step, as an interpreter does.'],
    [`If P stops within ${N} steps, the tool says “halts”. That is always right.`],
    ['If P is still running then, the tool says “don’t know”.', 'If P is still running then, the tool says “loops for ever”.', 'P might stop one step later.'],
    ['So no answer is wrong, but some programs that halt only get a “don’t know”.', 'So no answer is wrong, and every program that halts is recognised.', 'A program that needs more steps than the limit halts too, and it isn’t recognised.'],
    ['A larger limit helps with some of them. But for each limit there is a program that halts later.', 'If the limit is large enough, no program that halts is missed any more.', 'A program can count up to the limit and then stop, for any limit.'],
  ], ['The tool itself would have to run for ever.', 'A program can’t run another program step by step.'], { data: { n } }); };

// ---------- What no checker can do
const decidable = (r) => { const n = int(r, 3, 900), m = int(r, 3, 900), N = comma(n * 10);
  return mark(r, `P is some program of which only the text is given. Tap each question that one fixed method could always answer, for every P, and always finish.`, [
    [`Does P’s text have more than ${N} lines?`, true, 'Counting lines is enough, nothing has to run.'], [`Does P stop on input ${m} within ${N} steps?`, true, 'Run it for that many steps and look.'], ['Is there a “while” in P’s text?', true, 'That is a question about the text, not about what P does.'], [`Does P use more than ${n} variables?`, true, 'That can be read off from the text.'], [`Does P write to its memory during the first ${N} steps on input ${m}?`, true, 'The number of steps is limited. So run it and look.'],
    [`Does P stop on input ${m}?`, false, 'That is the halting problem: there is no limit after which one may give up.'], [`Does P give the result ${m} for some input?`, false, 'It depends on what P computes, not on its text. Rice’s theorem rules it out.'], [`Is P’s result below ${m} for every input?`, false, 'It is about what P computes. Rice’s theorem rules it out.'], ['Do P and a given program Q have the same result for every input?', false, 'It is about what P computes. Rice’s theorem rules it out.'], [`Does P ever get to its line ${n}?`, false, 'Put a program before that line: then this would settle whether it halts.'], ['Does P return its input unchanged, for every input?', false, 'It is about what P computes. Rice’s theorem rules it out.'],
  ], 'Questions about the text, or with a limit on the steps, can be answered. Questions about what a program does in the long run can’t.'); };
const always = (r) => { const c = int(r, 2, 9999);
  return proof(PUT, `No program can say for every program whether it returns ${comma(c)} for each input.`, [
    ['Suppose there were such a program, called Test.', []],
    [`Take any P and x. Write a program Q that ignores its own input. It runs P on x, and then returns ${comma(c)}.`, []],
    [`If P halts on x, Q returns ${comma(c)} for each input. If not, Q never returns anything.`, [1]],
    ['So the answer of Test about Q also says whether P halts on x.', [0, 2]],
    ['Then the halting problem would be solved. So Test can’t exist.', [3]],
  ], [`The number ${comma(c)} plays no part. The same works for any property of what a program computes, if some have it and some don’t.`, 'That is Rice’s theorem.'], { data: { c } }); };
const smallest = (r) => { const c = int(r, 3, 9999);
  return proof(PUT, `There is no perfect compiler that turns each program, also one of ${comma(c)} lines, into the shortest one that does the same.`, [
    ['Suppose there were such a compiler.', []],
    ['All programs that loop for ever, whatever the input, do the same. So it would turn each of them into the same shortest one, a bare endless loop.', [0]],
    [`Take any P and x. Write a program Q that runs P on x and then prints ${comma(c)}, whatever its own input.`, []],
    ['The compiler turns Q into the bare endless loop exactly if P doesn’t halt on x.', [1, 2]],
    ['So looking at its result would settle the halting problem. So there is no such compiler.', [3]],
  ], ['What would the compiler have to do with a program that never ends?', 'So there will always be better compilers to write.'], { data: { c } }); };
const alarms = (r) => { const n = int(r, 2, 9999);
  return flawed(r, `A tool always finishes, and warns about each program that ever divides ${comma(n)} by 0. Then it also warns about some program that never does so.`, [
    [`Take any P without divisions, and any x. Build Q: it runs P on x, and then divides ${comma(n)} by 0.`],
    ['Q divides by 0 exactly if P halts on x.', 'Q divides by 0 exactly if P doesn’t halt on x.', 'The division comes after P. It is only reached if P comes to an end.'],
    ['If the tool warned only about programs that really divide by 0, its answer about Q would settle whether P halts.', 'If the tool warns about Q, we know for certain that P halts on x.', 'The tool may give false alarms. So a single warning proves nothing.'],
    ['That is impossible for all P and x. So the tool gives a false alarm at least once.', 'That is impossible for all P and x. So there is no such tool at all.', 'A tool that warns about every program does finish, and it misses nothing.'],
    ['So real tools have to choose: false alarms, or faults that they miss.', 'So a good enough tool could do without false alarms and still miss nothing.', 'That is just the perfect tool that was ruled out.'],
  ], ['A program can’t contain another program.', 'Division by 0 can be seen in the text of a program.'], { data: { n } }); };

// ---------- Easy to check
const isTour = (V, E, t) => { const c = t.split(' '), ok = (a, b) => E.some(([x, y]) => (x === a && y === b) || (x === b && y === a)); return c.length === V.length + 1 && c[0] === c.at(-1) && new Set(c).size === V.length && c.slice(1).every((b, i) => ok(c[i], b)); };
const goodHint = (r) => { const V = names(6), p = shuffle(r, V), ring = p.map((v, i) => [v, p[(i + 1) % 6]]), more = [], ok = (a, b) => [...ring, ...more].some(([x, y]) => (x === a && y === b) || (x === b && y === a)); for (let i = 0; i < 30 && more.length < int(r, 3, 4); i++) { const [a, b] = sample(r, V, 2); if (!ok(a, b)) more.push([a, b]); }
  const straight = [...ring, ...more].filter(([a, b]) => Math.abs(V.indexOf(a) - V.indexOf(b)) === 3); if (straight.length > 1) return null; const E = [...ring, ...more], str = (t) => [...t, t[0]].join(' '), k = int(r, 0, 5), right = str([...p.slice(k), ...p.slice(0, k)]), bad = new Set();
  for (let i = 0; i < 200 && bad.size < 3; i++) { const t = [...p.slice(k), ...p.slice(0, k)]; const way = bad.size; if (way === 0) { const [i1, i2] = sample(r, range(1, 5), 2); [t[i1], t[i2]] = [t[i2], t[i1]]; } else if (way === 1) t[int(r, 1, 5)] = pick(r, V); else { const j = int(r, 1, 4); t.splice(j, 1); } const x = str(t); if (!isTour(V, E, x)) bad.add(x); } if (bad.size < 3) return null;
  return pickOf(r, 'Somebody says that this graph has a tour through all vertices, each exactly once, and back to the start. Which list proves it?', right, [...bad], ['Two things have to be checked: is each vertex there exactly once, and is each step an edge?', `${right} passes both tests.`, 'In the other lists a vertex is missing or comes twice, or two neighbours in the list have no edge.', 'This check takes a few steps per vertex. To find a tour, no method is known that does so for large graphs.'], graph(V, E)); };
const checkCost = (r) => { const k = int(r, 0, 3);
  if (k === 0) { const n = int(r, 5, 13), m = int(r, n, (n * (n - 1)) / 2); return nums(`A graph has ${n} vertices and ${m} edges. Can the vertices be coloured with 3 colours, so that no edge has the same colour at both ends? How many colourings are there to try? And if somebody shows you one, how many edges do you have to look at?`, [['Colourings to try', 3 ** n], ['Edges to look at', m]], [`Each vertex has 3 choices: $3^{${n}}$ = ${comma(3 ** n)}.`, `For a given colouring look at each edge once: ${m}.`, 'With one more vertex there are three times as many colourings, but only a few more edges.']); }
  if (k === 1) { const n = int(r, 8, 22), t = int(r, 50, 900); return nums(`${n} parcels with whole weights. Do some of them weigh exactly ${t} kg together? How many sets of parcels are there, the empty one included? And if somebody shows you a set, how many additions does the check take at most, if you begin with the first weight?`, [['Sets of parcels', 2 ** n], ['Additions at most', n - 1]], [`Each parcel is in or out: $2^{${n}}$ = ${comma(2 ** n)}.`, `Even with all ${n} in the set, ${n - 1} additions are enough.`, 'So a yes is quickly checked, though it may take long to find.']); }
  if (k === 2) { const n = int(r, 8, 30), c = int(r, 3, 5); return nums(`${n} people, and for each pair we know whether they get on. Are there ${c} who all get on with each other? How many groups of ${c} are there? And if somebody names such a group, how many pairs do you have to look at?`, [[`Groups of ${c}`, choose(n, c)], ['Pairs to look at', (c * (c - 1)) / 2]], [`${c} out of ${n}: ${comma(choose(n, c))} groups.`, `In a group of ${c} there are ${c} · ${c - 1} / 2 = ${(c * (c - 1)) / 2} pairs.`, 'The group itself is the certificate: short, and quickly checked.']); }
  const n = int(r, 5, 11), w = int(r, 20, 900); return nums(`${n} towns, and a limit of ${w} km. Is there a tour that is no longer? Each tour starts in the same town, and both directions count separately. How many tours are there? And if somebody shows you one, how many distances do you have to add up?`, [['Tours', fact(n - 1)], ['Distances', n]], [`After the first town: ${range(1, n - 1).reverse().join(' · ')} = ${comma(fact(n - 1))}.`, `The tour itself has ${n} legs.`, 'Finding seems to need the first number, checking needs only the second.']); };
const HINTS = [
  (r) => { const n = int(r, 200, 900), k = int(r, 12, 60); return [`A graph has ${n} vertices. Are there ${k} that are all joined to each other?`, [[`A list of ${k} such vertices`, true, 'Look at each pair of them.'], [`The ${n - k} vertices outside such a group`, true, 'The others are the group. Look at each pair of those.'], ['The number of edges in the graph', false, 'The same number of edges can be spread in other ways.'], [`A list of all groups of ${k} vertices`, false, 'It would be far too long.'], ['The number of neighbours of each vertex', false, 'Many neighbours needn’t be joined to each other.'], [`${k} vertices with at least ${k - 1} neighbours each`, false, 'Their neighbours may be other vertices.']]]; },
  (r) => { const n = 2 * int(r, 1000, 90000) + 1; return [`Is ${comma(n)} the product of two smaller numbers?`, [['One of the two numbers', true, 'One division checks it.'], ['Both numbers', true, 'One multiplication checks it.'], ['The last digit of the number', false, 'It is odd, and that decides nothing.'], [`A list of all primes below ${comma(n)}`, false, 'It says nothing about this number, and for long numbers it is far too long.'], ['The result of a search that found no factor', false, 'That would speak for a no, and it can’t be checked quickly.']]]; },
  (r) => { const n = int(r, 20, 400), m = int(r, 500, 3000); return [`Can the ${n} vertices of a graph with ${comma(m)} edges be coloured with 3 colours, so that joined ones differ?`, [['A colour for each vertex', true, 'Go through the edges once.'], ['Three groups that hold all vertices, with no edge inside a group', true, 'The groups are the colours. Go through the edges once.'], ['A list of all colourings with 3 colours', false, 'It would be far too long.'], ['The vertices with more than 3 neighbours', false, 'They may exist or not in both cases.'], ['The knowledge that no triangle is in the graph', false, 'Graphs without a triangle may still need 4 colours.']]]; },
  (r) => { const n = int(r, 30, 300), t = int(r, 9000, 90000); return [`Do some of these ${n} numbers add up to exactly ${comma(t)}?`, [['A list of such numbers', true, 'Add them up once.'], ['The numbers that must be left out', true, 'Add up the others.'], ['The sum of all the numbers', false, 'It says nothing about a part of them.'], ['All sums that can be made, in order', false, 'The list can be exponentially long.'], ['Two sums, one just below and one just above', false, 'Nothing needs to lie in between.']]]; },
  (r) => { const n = int(r, 30, 300), m = int(r, 200, 2000); return [`A formula has ${n} variables and ${comma(m)} brackets. Can it be made true?`, [['A value for each variable', true, 'Put them in, and look at each bracket.'], ['A list of the variables that are true', true, 'The others are false. Then look at each bracket.'], ['The table of all values, line by line', false, `It has $2^{${n}}$ lines.`], ['For each bracket, values that make it true', false, 'The values for different brackets may clash.'], ['The number of brackets with each variable', false, 'It doesn’t show how they fit together.']]]; },
];
const whichHint = (r) => { const [ask, facts] = pick(r, HINTS)(r); return mark(r, `${ask} Suppose the answer is yes. Tap what would convince a doubter, with a quick check, for large inputs too.`, facts, 'A certificate must be short and quick to check. For a yes there must be one, and for a no none may pass.'); };
const bothWays = (r) => { const c = int(r, 2, 9), k = int(r, 2, 90);
  return flawed(r, `A method answers a yes-or-no question in at most ${k} · $n^{${c}}$ steps. Then this question is in NP, and so is the opposite question.`, [
    [`Use the method as a checker. It takes no notice of the certificate, and needs ${k} · $n^{${c}}$ steps.`],
    ['For a yes it is convinced by any certificate, even an empty one. For a no nothing convinces it.', 'For a yes it is convinced by any certificate. For a no there may be one that fools it.', 'The checker finds the answer by itself. So no certificate can mislead it.'],
    ['So the question is in NP. In the same way each question in P is.'],
    ['For the opposite question, exchange yes and no at the end. That takes no longer.', 'For the opposite question, try all certificates one after another. That takes no longer.', 'There are exponentially many certificates, and here they aren’t needed.'],
    ['With a question that is only known to be in NP this doesn’t work. A checker may also say no because the certificate is bad.', 'The same exchange works for each question in NP. So its opposite is always in NP, too.', 'A no from the checker may only mean that this certificate was a bad one.'],
  ], ['NP means that a problem can’t be solved in polynomial time.', 'A checker has to try all certificates.'], { data: { c, k } }); };

// ---------- Reductions
const direction = (r) => { const [A, B] = sample(r, 'ABCDEFGHKLMNQRSTUVWXYZ'.split(''), 2), c = int(r, 1, 9);
  return mark(r, `Each question of type ${A} can be translated into one of type ${B} with the same answer, in about ${c === 1 ? 'n' : `$n^{${c}}$`} steps: ${A} ≤ ${B}. Both are yes-or-no questions. Tap what follows.`, [
    [`If ${B} is in P, so is ${A}.`, true, `Translate, and let the method for ${B} answer.`], [`If ${A} is in P, so is ${B}.`, false, `Nothing is known about questions of type ${B} that aren’t translations.`],
    [`If ${A} isn’t in P, ${B} isn’t either.`, true, `For a quick method for ${B} would give one for ${A}.`], [`If ${B} isn’t in P, ${A} isn’t either.`, false, `${A} may be an easy special case of ${B}.`],
    [`If ${A} is NP-hard, so is ${B}.`, true, `Everything in NP goes to ${A}, and from there to ${B}.`], [`If ${B} is NP-hard, so is ${A}.`, false, `An easy question can also be translated into a hard one.`],
    [`If ${B} is in NP, so is ${A}.`, true, `Translate first, and then check the certificate for ${B}.`], [`If ${A} is in NP, so is ${B}.`, false, `${B} may be far harder, with nothing to check.`],
    [`If ${A} is NP-complete and ${B} is in NP, ${B} is NP-complete.`, true, `The hardness comes from ${A}, and being in NP is given.`], [`If ${B} is NP-complete and ${A} is in NP, ${A} is NP-complete.`, false, `Every question in NP can be translated into ${B}, the easy ones too.`],
  ], `${B} is at least as hard as ${A}. Hardness goes along with the arrow, a quick method against it.`); };
const chainCost = (r) => { const a = int(r, 2, 6), b = int(r, 1, a), c = int(r, 1, 6), n = int(r, 3, 40), p = (e) => (e === 1 ? 'n' : `$n^{${e}}$`), q = (e) => (e === 1 ? 'm' : `$m^{${e}}$`); if (n ** b > 1e7) return null;
  return nums(`A question of length n is translated in ${p(a)} steps into one of length ${p(b)}. A method answers questions of length m in ${q(c)} steps. How long is the translated question for n = ${n}? And both together take about n to which power?`, [['Length', n ** b], ['Power of n', Math.max(a, b * c)]], [b > 1 ? `The length is ${n} to the power ${b}: ${comma(n ** b)}.` : `The translated question is as long as the first one: ${n}.`, `Put in m = ${p(b)}: the method takes ${b * c === 1 ? 'n' : `$n^{${b} \\cdot ${c}}$ = $n^{${b * c}}$`} steps. The translation takes ${p(a)}.`, `The larger power counts: ${Math.max(a, b * c)}.`, 'A polynomial in a polynomial is a polynomial. So reductions can be put one behind the other.']); };
const easyFlows = (r) => { const [A, B] = sample(r, SOURCES, 2), a = int(r, 2, 20), c = int(r, 2, 15);
  return proof(PUT, `${A} can be translated into ${B} in at most $n^{${a}}$ steps. If ${B} could be answered in $m^{${c}}$ steps for length m, ${A} would be in P.`, [
    [`Translate the ${A} question x into a ${B} question y, in at most $n^{${a}}$ steps.`, []],
    [`In so many steps no more than $n^{${a}}$ symbols can be written. So y is no longer than that.`, [0]],
    [`So the method for ${B} needs at most $n^{${a} \\cdot ${c}}$ steps for y.`, [1]],
    ['The answer for y is the same as for x, whether it is yes or no.', [0]],
    [`So x is answered correctly, in at most $n^{${a}}$ + $n^{${a * c}}$ steps. That is a polynomial.`, [2, 3]],
  ], ['Two things must be shown: the answer is right, and it doesn’t take too long.', `Read the other way: if ${A} isn’t in P, ${B} isn’t either.`], { data: { a, c } }); };
const collapse = (r) => { const K = pick(r, SOURCES), a = int(r, 2, 60);
  return proof(PUT, `${K} is NP-complete. Somebody solves it in $n^{${a}}$ steps. Then P = NP.`, [
    ['Take any problem X in NP.', []],
    [`As ${K} is NP-complete, X can be translated into ${K} in polynomial time.`, [0]],
    [`Then the new method answers in polynomial time, as $n^{${a}}$ of a polynomial is a polynomial.`, [1]],
    ['So X is in P. X was any problem in NP, so NP lies in P.', [2]],
    ['P lies in NP in any case. So the two are equal.', [3]],
  ], ['Two sets are equal if each lies in the other.', 'So all NP-complete problems stand or fall together.'], { data: { a } }); };
const newHard = (r) => { const K = pick(r, SOURCES), L = pick(r, NEW), a = int(r, 2, 20);
  return proof(PUT, `“${L}” is in NP, and ${K}, which is NP-complete, can be translated into it in $n^{${a}}$ steps. Then “${L}” is NP-complete.`, [
    ['Take any problem X in NP.', []],
    [`As ${K} is NP-complete, there is a translation f from X into ${K}.`, [0]],
    [`Let g be the translation from ${K} into “${L}”. Do first f, then g. Both keep yes a yes and no a no.`, [1]],
    [`The result of f has polynomial length. So g also takes only polynomial time on it.`, [1]],
    [`So X can be translated into “${L}”. As X was any problem in NP, and “${L}” is in NP itself, it is NP-complete.`, [2, 3]],
  ], ['Everything in NP must be translated into the new problem. Which way is already open?', `So one translation is enough, but it must start from the hard problem and lead to the new one.`], { data: { a } }); };
const claimsHard = (r) => { const K = pick(r, SOURCES), L = pick(r, NEW), a = int(r, 2, 9), n = int(r, 20, 90);
  return flawed(r, `“${L}” is NP-complete. (${K} is known to be, and a translation in $n^{${a}}$ steps has been found.)`, [
    [`If the answer is yes, a plan with at most ${n} · n entries shows it, and the plan is checked in polynomial time. So “${L}” is in NP.`],
    [`Take any ${K} question. It is translated into ${/^[AEIOU]/.test(L) ? 'an' : 'a'} “${L}” question, in $n^{${a}}$ steps.`, `Take any “${L}” question. It is translated into a ${K} question, in $n^{${a}}$ steps.`, `That only shows that “${L}” is no harder than ${K}. An easy problem can be translated like that as well.`],
    ['If the first question has the answer yes, so has the second. If the first has the answer no, so has the second.', 'If the first question has the answer yes, so has the second. That is enough.', 'A no could turn into a yes as well. Then the answer to the second question would say nothing.'],
    [`So a quick method for “${L}” would give a quick method for ${K}.`],
    [`Everything in NP can be translated into ${K}, and from there into “${L}”. So it is NP-complete.`, `So nobody will ever solve “${L}” in polynomial time.`, 'That only follows if P and NP are different, and nobody has proved this.'],
  ], [`A certificate must also exist for a no.`, 'A translation must also work backwards, from the new problem to the old one.'], { data: { a, n } }); };

// ---------- Three to a bracket
const sayLit = ([v, s]) => `${s ? '' : '¬'}${v}`;
const connectors = (r) => { const k = int(r, 5, 8), v = names(k).map((x) => x.toLowerCase()), lits = v.map((x) => [x, r() < 0.5]), j = int(r, 1, k), val = v.map((x, i) => (i + 1 === j ? lits[i][1] : !lits[i][1])), n = k - 3, y = range(1, n).map((i) => (i <= j - 2 ? 'T' : 'F'));
  const L = lits.map(sayLit), parts = [`(${L[0]} ∨ ${L[1]} ∨ y₁)`, ...range(2, n).map((i) => `(¬y${'₀₁₂₃₄₅₆'[i - 1]} ∨ ${L[i]} ∨ y${'₀₁₂₃₄₅₆'[i]})`), `(¬y${'₀₁₂₃₄₅₆'[n]} ∨ ${L[k - 2]} ∨ ${L[k - 1]})`];
  return word(`The bracket (${L.join(' ∨ ')}) was split into ${parts.join(' ∧ ')}. The values are ${v.map((x, i) => `${x} = ${val[i] ? 'T' : 'F'}`).join(', ')}. Which values must y₁ to y${'₀₁₂₃₄₅₆'[n]} have, so that all brackets are true?`, y.join(''), `${n} letters T or F, like ${'TFFTF'.slice(0, n)}`, [`Only ${L[j - 1]} is true. So every bracket without it must be made true by a y.`, `Before it, from the left, each y has to be T. Behind it, from the right, each y has to be F.`, `That gives ${y.join('')}.`, 'If no entry were true, the T from the left would meet the F from the right. So the chain can be made true exactly if the long bracket can.']); };
const wires = (r) => { const t = int(r, 3, 6), w = range(1, t).map(() => int(r, 2, 6)), mult = w.reduce((a, b) => a * b, 1), gates = w.reduce((a, b) => a + b - 1, 0) + t - 1, n = w.reduce((a, b) => a + b, 0);
  return nums(`${t} groups of ${and(w)} variables, ${n} in all. The formula says: in at least one group all are true. Multiplied out, it becomes brackets that take one variable from each group. How many? Or give each ∧ and ∨ of two things its own variable, with 3 brackets, and add 1 bracket for the result. How many brackets is that?`, [['Multiplied out', mult], ['With new variables', 3 * gates + 1]], [`Multiplied out: ${w.join(' · ')} = ${comma(mult)}.`, `A group of k needs k − 1 times ∧: ${w.map((x) => x - 1).join(' + ')} = ${n - t}. Joining ${t} groups needs ${t - 1} times ∨.`, `So there are ${gates} new variables, and 3 · ${gates} + 1 = ${3 * gates + 1} brackets.`, 'The first number is a product and grows exponentially. The second is a sum, so this translation is polynomial.']); };
const splitProof = (r) => { const k = int(r, 5, 900);
  return proof(PUT, `A bracket with ${k} entries is split into a chain of ${k - 2} brackets of three, with ${k - 3} new variables y. If all ${k} entries are false, the chain can’t be made true.`, [
    ['The first bracket has two of the entries and y₁. As the entries are false, y₁ must be true.', []],
    ['A middle bracket has “not” the y before it, one entry, and the next y. If the y before is true, the next must be, too.', []],
    [`So all ${k - 3} new variables must be true, one after another.`, [0, 1]],
    ['The last bracket has “not” the last y and two entries. All three are false.', [2]],
    ['So whatever we choose, one bracket stays false.', [3]],
  ], ['Follow what is forced, from the first bracket on.', 'The other half: if some entry is true, take true for each y before it and false for each y after it.'], { data: { k } }); };
const padProof = (r) => { const m = int(r, 3, 900);
  return proof(PUT, `Among ${m} brackets there is one with a single entry a. Replace it by (a ∨ p ∨ q), (a ∨ p ∨ ¬q), (a ∨ ¬p ∨ q) and (a ∨ ¬p ∨ ¬q), with new variables p and q. The formula can be made true exactly as before.`, [
    ['If a is true, all four new brackets are true, whatever p and q are.', []],
    ['Suppose a is false. Then whatever p and q are, one of the four has both its other entries false.', []],
    ['So the four are true together exactly if a is true.', [0, 1]],
    [`p and q are in none of the other ${m - 1} brackets.`, []],
    ['So the values that make the old formula true are just those that make the new one true, with any p and q.', [2, 3]],
  ], ['When are all four true?', 'So brackets that are too short can be filled up, and in 3-SAT each may have exactly three entries.'], { data: { m } }); };
const cookProof = (r) => { const c = int(r, 2, 9), k = int(r, 2, 90);
  return proof(PUT, `A checker for some problem takes at most T = ${k} · $n^{${c}}$ steps. So for each input x there is a formula of polynomial length that can be made true exactly if the answer for x is yes.`, [
    [`In T steps the checker uses at most about T squares of memory.`, []],
    [`So the run is a table of at most T rows and about as many columns. Give each cell its own variables.`, [0]],
    ['Each cell depends only on a few cells in the row above. Some short brackets say that this was done by the rules.', [1]],
    ['More brackets say that the first row holds x, with the certificate left open, and that the last row says yes.', [1]],
    ['So values that make all brackets true are a certificate and a correct run that accepts it. They exist exactly if the answer is yes.', [2, 3]],
  ], ['The formula writes down what a correct run looks like.', 'This is the theorem of Cook and Levin: everything in NP can be translated into SAT.'], { data: { c } }); };
const twoOnly = (r) => { const n = int(r, 20, 900), m = int(r, 20, 5000);
  return flawed(r, `A formula with ${n} variables and ${comma(m)} brackets of two entries: whether it can be made true is decided quickly.`, [
    ['The bracket (a ∨ b) says: if a is false, b is true. And if b is false, a is true.', 'The bracket (a ∨ b) says: if a is true, b is false. And if b is true, a is false.', 'Both may be true at once. The bracket only rules out that both are false.'],
    [`So draw two arrows for each bracket, between ${comma(2 * n)} points, one for each variable and one for its opposite.`],
    ['If a leads to ¬a and ¬a leads to a, the formula can’t be made true.', 'If a leads to ¬a, the formula can’t be made true.', 'Then a must be false, and that may be possible. Only if both lead to each other nothing is left.'],
    ['If that happens for no variable, there are values that fit all arrows. So a few searches in this graph settle it.'],
    ['With three entries this fails. If a is false, all we know is that b or c is true, and that is no arrow.', 'With three entries the same works. If a is false, there is an arrow to b and one to c.', 'If a is false, at least one of b and c must be true, but we don’t know which.'],
  ], [`There are $2^{n}$ choices of values, so no method can be quick.`.replace('{n}', `{${n}}`), 'A bracket with two entries can’t be written with three.'], { data: { n, m } }); };

// ---------- Vertex cover
const gadgetSize = (r) => { const n = int(r, 3, 60), m = int(r, 3, 200);
  return nums(`A 3-SAT formula has ${n} variables and ${m} brackets. For each variable draw one edge, between x and ¬x. For each bracket draw a triangle of its three entries, and join each corner to the same entry above. How many vertices and edges are there? And how many vertices must a cover have at least?`, [['Vertices', 2 * n + 3 * m], ['Edges', n + 6 * m], ['Cover at least', n + 2 * m]], [`Vertices: 2 · ${n} + 3 · ${m} = ${2 * n + 3 * m}.`, `Edges: ${n} for the variables, 3 · ${m} in the triangles, 3 · ${m} in between: ${n + 6 * m}.`, `A cover needs 1 end of each variable’s edge, and 2 corners of each triangle: ${n} + 2 · ${m} = ${n + 2 * m}.`, 'A cover with no more than that exists exactly if the formula can be made true.']); };
const someFormula = (r, v, m) => range(1, m).map(() => sample(r, v, 3).sort().map((x) => [x, r() < 0.5]));
const coverWays = (r) => { const v = ['a', 'b', 'c', 'd'], m = int(r, 3, 4), F = someFormula(r, v, m), val = Object.fromEntries(v.map((x) => [x, r() < 0.5])), t = F.map((c) => c.filter(([x, s]) => val[x] === s).length); if (t.includes(0)) return null; const ways = t.reduce((a, b) => a * b, 1);
  return num(`From ${F.map((c) => `(${c.map(sayLit).join(' ∨ ')})`).join(' ∧ ')} a graph is made: an edge for each variable, a triangle for each bracket, and each corner is joined to the same entry above. The cover takes the true entries for ${v.map((x) => `${x} = ${val[x] ? 'T' : 'F'}`).join(', ')}, and 2 corners of each triangle. In how many ways can the corners be chosen?`, ways, ['One corner of each triangle stays out. Its edge to the entry above must be covered from above.', 'So the corner left out must be a true entry.', `True entries per bracket: ${t.join(', ')}. So there are ${t.join(' · ')} = ${ways} ways.`, 'If a bracket had no true entry, there would be no way. So the small cover exists exactly if the formula can be made true.']); };
const cliqueCover = (r) => { const n = int(r, 8, 400), k = int(r, 3, n - 3);
  return proof(PUT, `G has ${n} vertices. In H there is an edge exactly where G has none. If S is a set of ${k} vertices that are all joined in G, the other ${n - k} cover all edges of H.`, [
    ['In G each two vertices of S are joined.', []],
    ['So in H no two vertices of S are joined.', [0]],
    ['So each edge of H has at least one end outside S.', [1]],
    [`Outside S there are ${n} − ${k} = ${n - k} vertices. So these cover all edges of H.`, [2]],
  ], ['Each step also works backwards. So a cover like that also gives a clique.', 'So Clique can be translated into Vertex Cover: draw the opposite graph, and ask for n − k.'], { data: { n, k } }); };
const indepCover = (r) => { const n = int(r, 8, 400), k = int(r, 3, n - 3);
  return proof(PUT, `C is a set of ${k} of the ${n} vertices of a graph, and each edge has an end in C. Then no two of the other ${n - k} vertices are joined.`, [
    ['Take two vertices u and v outside C.', []],
    ['Suppose there were an edge between u and v.', [0]],
    ['Then this edge would have no end in C.', [0, 1]],
    ['But C has an end of every edge. So there is no edge between u and v.', [2]],
    [`u and v were any two of the ${n - k}. So no two of these are joined.`, [3]],
  ], ['Take two vertices that are left over, and see what an edge between them would mean.', 'So a small cover leaves a large independent set: finding the one is as hard as finding the other.'], { data: { n, k } }); };
const setCover = (r) => { const V = names(6), E = connected(r, V, int(r, 7, 9)), deg = V.map((v) => E.filter((e) => e.includes(v)).length); let best = 7; for (let m = 0; m < 64; m++) { const S1 = V.filter((_, i) => m >> i & 1); if (S1.length < best && E.every(([a, b]) => S1.includes(a) || S1.includes(b))) best = S1.length; } if (!best) return null; const one = (() => { for (let m = 0; m < 64; m++) { const S1 = V.filter((_, i) => m >> i & 1); if (S1.length === best && E.every(([a, b]) => S1.includes(a) || S1.includes(b))) return S1; } return []; })();
  return nums('Vertex Cover is translated into Set Cover: the elements are the edges of the graph, and each vertex gives the set of the edges it touches. How many elements are there, how large is the largest set, and how many sets are needed to cover all elements?', [['Elements', E.length], ['Largest set', Math.max(...deg)], ['Sets needed', best]], [`${E.length} edges, so ${E.length} elements.`, `The largest set belongs to the vertex with the most edges: ${Math.max(...deg)}.`, `${and(one)} touch every edge, and no ${best - 1} vertices do.`, 'Each element lies in just two sets. So Vertex Cover is a special case of Set Cover, and Set Cover is at least as hard.'], graph(V, E)); };

// ---------- The travelling salesman
const oneTwo = (r) => { const n = int(r, 5, 90), all = (n * (n - 1)) / 2, m = int(r, n, Math.min(all - 1, 6 * n)), j = int(r, 1, n - 1);
  return nums(`A graph has ${n} vertices and ${m} edges. Make each vertex a city. Joined cities are 1 apart, all others 2. How many pairs are 2 apart? How long is a tour that uses ${j} of these pairs? And what limit B makes “is there a tour of at most B?” the question for a Hamiltonian cycle?`, [['Pairs 2 apart', all - m], ['Length of the tour', n + j], ['Limit B', n]], [`There are ${n} · ${n - 1} / 2 = ${comma(all)} pairs, and ${m} are 1 apart.`, `A tour has ${n} legs. ${j} of them count 2: ${n} + ${j} = ${n + j}.`, `Only a tour made of edges alone has the length ${n}. So B = ${n}.`]); };
const best12 = (n, ok) => { const f = Array.from({ length: 1 << n }, () => Array(n).fill(99)), from = Array.from({ length: 1 << n }, () => Array(n).fill(-1)); f[1][0] = 0; for (let m = 1; m < 1 << n; m += 2) for (let i = 0; i < n; i++) if (f[m][i] < 99) for (let j = 1; j < n; j++) if (!(m >> j & 1)) { const c = f[m][i] + (ok(i, j) ? 1 : 2), q = m | (1 << j); if (c < f[q][j]) { f[q][j] = c; from[q][j] = i; } } let e = 1; const F = (1 << n) - 1, end = (j) => f[F][j] + (ok(j, 0) ? 1 : 2); for (let j = 1; j < n; j++) if (end(j) < end(e)) e = j; const t = []; for (let m = F, i = e; i >= 0;) { t.push(i); const q = from[m][i]; m ^= 1 << i; i = q; } return [end(e), t]; };
const shortest12 = (r) => { const n = int(r, 6, 8), V = names(n), E = connected(r, V, n + int(r, 0, 3)), ok = (i, j) => E.some(([a, b]) => (a === V[i] && b === V[j]) || (a === V[j] && b === V[i])), [L, t] = best12(n, ok), path = [...t, t[0]].map((i) => V[i]);
  return num('Make each vertex of this graph a city. Joined cities are 1 apart, all others 2. How long is the shortest tour through all of them and back?', L, [`A tour has ${n} legs, so its length is at least ${n}, and ${n} only if all legs are edges.`, L === n ? `${path.join(' ')} uses edges only.` : `${path.join(' ')} uses ${L - n} ${L === n + 1 ? 'pair that is' : 'pairs that are'} not joined, and fewer aren’t possible.`, L === n ? `So the graph has a Hamiltonian cycle, and the shortest tour is ${n}.` : `So the graph has no Hamiltonian cycle. The shortest tour shows this: it is longer than ${n}.`], graph(V, E)); };
const tspProof = (r) => { const n = int(r, 6, 900);
  return proof(PUT, `A graph has ${n} vertices. Joined ones are 1 apart, others 2. If there is a tour of length at most ${n}, the graph has a Hamiltonian cycle.`, [
    [`The tour goes to all ${n} vertices and back. So it has ${n} legs.`, []],
    ['Each leg has the length 1 or 2.', []],
    [`If one leg had the length 2, the tour would have at least the length ${n + 1}.`, [0, 1]],
    ['So all legs have the length 1, that is, all are edges of the graph.', [2]],
    ['So the tour is a cycle of edges through each vertex exactly once.', [3]],
  ], ['How many legs are there, and how long can each be?', `The other half is easy: a Hamiltonian cycle is a tour of length ${n}.`], { data: { n } }); };
const pathProof = (r) => { const n = int(r, 6, 900);
  return proof(PUT, `A graph G has ${n} vertices, v is one of them. Add a copy v′ with the same neighbours, an end s joined only to v, and an end t joined only to v′. If the new graph has a path through all ${n + 3} vertices, G has a Hamiltonian cycle.`, [
    ['s and t have only one neighbour each. So the path must begin and end there.', []],
    ['So the path runs s, v, then all the others, then v′ and t.', [0]],
    ['Cut off s and t. What is left goes from v through all others to v′.', [1]],
    ['The last vertex before v′ is a neighbour of v′. So it is a neighbour of v as well.', [2]],
    ['So go from there straight back to v. That closes a cycle through all vertices of G.', [3]],
  ], ['A path has ends, a cycle doesn’t. What do s and t do?', 'So Hamiltonian Cycle can be translated into Hamiltonian Path.'], { data: { n } }); };
const tourFlaw = (r) => { const n = int(r, 6, 900);
  return flawed(r, `A graph has ${n} vertices. Joined ones are 1 apart, others 2. It has a Hamiltonian cycle exactly if there is a tour of length at most ${n}.`, [
    ['Suppose there is a Hamiltonian cycle. It goes through each vertex once, and only along edges.'],
    [`It has ${n} edges. So as a tour it has the length ${n}.`, `It has ${n - 1} edges. So as a tour it has the length ${n - 1}.`, 'The last leg leads back to the start. So there are as many legs as vertices.'],
    [`Now suppose there is a tour of length at most ${n}. It has ${n} legs of length at least 1.`, 'So a short tour exists. That settles both directions.', 'So far only one direction is shown: from a cycle to a tour. A tour might also exist without a cycle.'],
    ['So no leg has the length 2, and all legs are edges of the graph.', 'So at most one leg has the length 2, and all others are edges.', 'One leg of length 2 already makes the tour too long.'],
    ['So the tour is a Hamiltonian cycle of the graph.'],
  ], ['The distances must keep the triangle rule, and 1 and 2 don’t.', 'A tour may pass through a city twice.'], { data: { n } }); };

// ---------- Subset sum
const vals = (F, v, m, x, s) => Number(v.map((y) => (y === x ? 1 : 0)).join('') + F.map((c) => (c.some(([y, t]) => y === x && t === s) ? 1 : 0)).join(''));
const colText = (F) => F.map((c) => `(${c.map(sayLit).join(' ∨ ')})`).join(' ∧ ');
const columns = (r) => { const v = ['a', 'b', 'c'], m = int(r, 2, 3), F = range(1, m).map(() => v.map((x) => [x, r() < 0.5])), x = pick(r, v), y = pick(r, v.filter((z) => z !== x));
  return nums(`${colText(F)} becomes numbers with ${3 + m} digits. The first three digits stand for a, b, c, the others for the brackets. “x true” has a 1 at x, and a 1 for each bracket with x in it, “x false” the same with ¬x. Which number is “${x} true”, and which is “${y} false”? (Leave out zeros at the front.)`, [[`${x} true`, vals(F, v, m, x, true)], [`${y} false`, vals(F, v, m, y, false)]], [`${x} true: 1 in place ${v.indexOf(x) + 1}, then ${F.map((c) => (c.some(([a, s]) => a === x && s) ? 1 : 0)).join(', ')} for the brackets.`, `${y} false: 1 in place ${v.indexOf(y) + 1}, then ${F.map((c) => (c.some(([a, s]) => a === y && !s) ? 1 : 0)).join(', ')}.`, `The target has the digits 111 and then ${'4'.repeat(m)}. The 1s make sure that each variable is chosen exactly once.`, 'No column can add up to 10. So nothing is ever carried, and each column counts for itself.'], { data: { long: true } }); };
const slack = (r) => { const v = ['a', 'b', 'c'], m = 3, F = range(1, m).map(() => v.map((x) => [x, r() < 0.5])), val = v.map(() => r() < 0.5), t = F.map((c) => c.filter(([, s], i) => s === val[i]).length); if (t.includes(0)) return null;
  const sum = v.reduce((a, x, i) => a + vals(F, v, m, x, val[i]), 0);
  return nums(`${colText(F)} becomes numbers with 6 digits: a 1 in the variable’s column, and a 1 for each bracket the choice makes true. Take ${v.map((x, i) => `${x} = ${val[i] ? 'T' : 'F'}`).join(', ')}. What is the sum? The target is 111444. How much must the extra numbers add? (Each bracket has an extra 1 and an extra 2.)`, [['Sum of the three', sum], ['Extra', 111444 - sum]], [`True entries per bracket: ${t.join(', ')}. So the sum is 111${t.join('')}.`, `The extra numbers fill each column up to 4: ${t.map((x) => 4 - x).join(', ')}.`, 'With 1 and 2 one can add 1, 2 or 3, but never 4.', 'So a bracket without a true entry can’t reach its 4. The target is reached exactly if all brackets are true.'], { data: { long: true } }); };
const pseudo = (r) => { const n = int(r, 20, 900), d = int(r, 15, 60);
  return flawed(r, `Subset Sum for ${n} numbers of ${d} digits: the table with n · t cells doesn’t show that P = NP.`, [
    [`The table has a row for each number, and a column for each sum up to t. So it has n · t cells.`],
    [`The input consists of ${n} numbers of about ${d} digits. So it has about ${comma(n * d)} digits.`, `The input consists of ${n} numbers and t. So its length is about t.`, 'The length of the input is the number of its digits. t itself can be exponentially larger.'],
    [`But t can have the value $10^{${d}}$. So the table has far more cells than any polynomial of the length allows.`, 'n · t is a product of two quantities from the input. So it is a polynomial in the length.', 't is a value, not a length. A digit more makes it ten times larger.'],
    ['For numbers with few digits the table is small, and the method is useful.', 'So the method is useless in practice, too.', 'It depends on the numbers. If t is small, so is the table.'],
    ['So the method is polynomial in the value of t, but not in the length of the input. Nothing follows for P and NP.'],
  ], ['Subset Sum isn’t in NP.', 'A table can’t have more cells than the input has digits.'], { data: { n, d } }); };

// ---------- The classes
const placeIt = (r) => mark(r, 'Suppose that P and NP are different. Tap the statements that are true.', [
  ['“Is there a path of at most k edges from u to v?” is in P.', true, 'Breadth-first search answers it.'], ['“Is there a path of at most k edges from u to v?” is in NP.', true, 'It is in P, and P lies in NP.'], ['“Is this number a prime?” is in P.', true, 'A polynomial test has been known since 2002.'], ['3-SAT is in NP.', true, 'The values of the variables are a certificate.'], ['Vertex Cover can be translated into Clique.', true, 'Each NP problem can be translated into each NP-complete one.'], ['The halting problem is NP-hard.', true, 'A program that tries all values halts exactly if one fits. So SAT can be translated into it.'], ['Finding the shortest tour is NP-hard.', true, 'Its length answers each question with a limit B.'], ['“Is this formula true for all values?” is in co-NP.', true, 'A single set of values that makes it false proves the no.'], ['“Has N a factor from 2 to k?” is in NP and in co-NP.', true, 'A factor proves the yes, the full list of prime factors proves the no.'], ['Some problems in NP are neither in P nor NP-complete.', true, 'Ladner proved this, if P and NP are different.'], ['For 3-SAT with 12 variables one can try all values.', true, 'There are only 4,096 of them. Hardness is about growing inputs.'],
  ['NP means “not polynomial”.', false, 'It means that a yes can be checked in polynomial time.'], ['The halting problem is NP-complete.', false, 'It isn’t in NP. No program decides it at all.'], ['No problem in NP is in P.', false, 'All problems in P are in NP.'], ['Each NP-hard problem is in NP.', false, 'The halting problem isn’t, for example.'], ['Factoring is known to be NP-complete.', false, 'It isn’t, and most experts doubt it: then NP would be the same as co-NP.'], ['3-SAT is in P.', false, 'It is NP-complete. Then P and NP would be equal.'], ['An NP-complete problem can’t be solved for any large input.', false, 'It is about the worst case. Many large inputs are easy.'], ['2-colouring a graph is NP-complete.', false, 'It is the test for a bipartite graph, a simple search.'], ['A graph without a Hamiltonian cycle always has a known short proof of that.', false, 'That would put the problem in co-NP, and nobody knows how.'], ['SAT is harder than each other NP-complete problem.', false, 'Each NP-complete problem can be translated into each other.'],
], null);
const NPC = ['3-SAT', 'Clique', 'Vertex Cover', 'Subset Sum', 'Hamiltonian Cycle', 'the travelling salesman with a limit B', 'SAT'];
const whatIf = (r) => { const hard = r() < 0.55, X = hard ? pick(r, NPC) : 'factoring', c = int(r, 2, 12);
  return mark(r, `Suppose somebody proves that ${X} can be solved in $n^{${c}}$ steps. Tap what follows from this.`, hard ? [
    ['P = NP.', true, `${X[0].toUpperCase() + X.slice(1)} is NP-complete, so everything in NP can be translated into it.`], ['Factoring can be done in polynomial time.', true, 'Factoring is in NP. So it can be translated.'], ['For each problem in NP a no can be checked in polynomial time.', true, 'It could even be found in polynomial time.'], ['Large numbers can no longer be used for safe codes such as RSA, if the constants are small.', true, 'For then they can be factored.'], ['Each NP-complete problem is in P.', true, 'All of them are in NP, and all of that would be in P.'], [`With that method, an input of twice the length takes about ${comma(2 ** c)} times as long.`, true, `$2^{${c}}$ = ${comma(2 ** c)}.`],
    ['The halting problem can be decided.', false, 'It can’t be decided at all, however fast programs are.'], ['Each problem in NP can be solved in the same number of steps.', false, 'The translation makes the input longer. So the power can be larger.'], ['Each NP-hard problem is in P.', false, 'Some aren’t even in NP, such as the halting problem.'], ['P and NP are different.', false, 'Just the opposite.'], ['Each problem can be solved in polynomial time.', false, 'Only those in NP. Some can’t be solved at all.'],
  ] : [
    ['RSA is no longer safe, if the constants are small.', true, 'Its key is hidden only by the difficulty of factoring.'], ['“Has N a factor from 2 to k?” is in P.', true, 'Factor N, and look at the smallest factor.'], [`With that method, numbers with twice as many digits take about ${comma(2 ** c)} times as long.`, true, `$2^{${c}}$ = ${comma(2 ** c)}. The length of the input is the number of digits.`], ['It is still open whether P = NP.', true, 'Nobody has shown that factoring is NP-complete. So it says nothing about the others.'],
    ['P = NP.', false, 'That would only follow if factoring were NP-complete.'], ['3-SAT can be solved in polynomial time.', false, 'Factoring can be translated into 3-SAT, but no translation back is known.'], ['Each problem in NP is in P.', false, 'Factoring is only one problem in NP, and it isn’t known to be NP-complete.'], ['P and NP are different.', false, 'A quick method for one problem can’t show that.'], ['The travelling salesman with a limit B is in P.', false, 'It is NP-complete, and factoring isn’t known to be.'],
  ], null); };
const haltHard = (r) => { const n = int(r, 5, 900);
  return proof(PUT, `The halting problem is NP-hard: SAT, for example with ${n} variables, can be translated into it.`, [
    [`Take a formula. Write a program that tries all values for its variables, here $2^{${n}}$, one after another.`, []],
    ['If some values make the formula true, the program stops. If all have been tried in vain, it loops for ever.', [0]],
    ['So the program halts exactly if the formula can be made true.', [1]],
    ['Only the program’s text has to be written, it needn’t run. That takes polynomial time.', [0]],
    ['So SAT can be translated into the halting problem. As everything in NP goes into SAT, it is NP-hard.', [2, 3]],
  ], ['Does the program that is written down have to be quick?', 'It isn’t NP-complete, for it isn’t in NP: no checker can do what can’t be decided.'], { data: { n } }); };
const factorBoth = (r) => { const d = int(r, 20, 900);
  return proof(PUT, `“Has the number N, with ${d} digits, a prime factor of at most k?” Both a yes and a no can be checked in polynomial time.`, [
    ['For a yes, the certificate is such a factor. One division checks it.', []],
    ['For a no, the certificate is the full list of prime factors of N.', []],
    [`N has ${d} digits. So the list has at most ${comma(Math.floor((d * Math.log(10)) / Math.log(2)) + 1)} entries. Multiply them, and test that each is a prime, in polynomial time.`, [1]],
    ['A number has only one such list. So if none of its entries is at most k, there is no such factor.', [2]],
    ['So the question is in NP and in co-NP.', [0, 3]],
  ], ['What would you show somebody who doubts the no?', 'If factoring were NP-complete, NP and co-NP would be equal. Hardly anybody believes that.'], { data: { d } }); };
const NEEDS = ['Exact for every input', 'Quick for every input', 'Any input is allowed'];
const giveUp = (r) => { const n = int(r, 20, 900), p = int(r, 2, 30), h = int(r, 2, 40);
  const [say, right, why] = pick(r, [
    [`A route for ${n} stops, for any map, always in under ${h} seconds. It is at most ${p + 5}% longer than the shortest one.`, 0, 'It is an approximation. It is quick for all maps, but not exact.'], [`A program finds a team for ${n} jobs with at most twice as many people as needed. It always takes less than ${h} seconds.`, 0, 'It is an approximation with the factor 2.'], [`Simulated annealing runs for ${h} minutes, and gives a good timetable for any ${n} classes. How far it is from the best is unknown.`, 0, 'A heuristic stops in time, but promises nothing about the result.'],
    [`A solver finds the best plan for any ${n} jobs, and proves it. Most plans take ${h} seconds, but one took ${p} days.`, 1, 'Branch and bound, or a SAT solver: always right, but in the worst case slow.'], [`A program tries all choices for ${n} parcels, and cuts off what can’t get better. It is always right, and mostly done in ${h} minutes.`, 1, 'It is exact for all inputs, but there is no good limit for the time.'], [`A SAT solver checks a chip with ${n} thousand brackets. It is never wrong, but now and then we stop it after ${h} hours without an answer.`, 1, 'Exact, and for any formula, but not always quick.'],
    [`A quick method finds the best set of ${n} guards, always in ${h} seconds. But the corridors must form a tree.`, 2, 'It uses the special structure. For all graphs it doesn’t work.'], [`An exact and quick method for formulas with ${n} brackets. Each bracket may have only two entries.`, 2, '2-SAT is in P. It is a special case.'], [`The table for Subset Sum with ${n} numbers gives the exact answer in ${h} seconds, as all numbers are below ${comma(p * 100)}.`, 2, 'It uses that the numbers are small. With long numbers the table would be too large.'],
  ]);
  return fixed(`A problem is NP-complete. ${say} Which wish has been given up?`, NEEDS, right, [why, 'Quick, exact and for every input: with an NP-complete problem no method is known that has all three.', 'In practice one gives up the one that hurts least.']); };

export default [33, 'NP-completeness',
  S('yes-or-no', 'Turn a search into yes or no', 33.1, [1300, 80, halving], [1400, 90, findTour], [1450, 80, digitsLong], [1700, 130, asHard]),
  S('tape-machine', 'Run a machine on paper tape', 33.2, [1350, 110, onTape], [1550, 130, fate], [1750, 120, oneOf(bounded, allTexts)]),
  S('the-contrarian', 'Show that something can’t be computed', 33.3, [1350, 70, opposite], [1700, 130, oneOf(noHalts, reachesLine)], [1850, 130, watchdog]),
  S('no-perfect-checker', 'Know what no checker can do', 33.4, [1500, 100, decidable], [1800, 130, oneOf(always, smallest)], [1950, 140, alarms]),
  S('certificates', 'Check an answer instead of finding it', 33.5, [1300, 70, goodHint], [1400, 80, checkCost], [1500, 60, whichHint], [1800, 130, bothWays]),
  S('which-way', 'Point a reduction the right way', 33.6, [1500, 100, direction], [1600, 80, chainCost], [1750, 130, oneOf(easyFlows, collapse, newHard)], [1900, 140, claimsHard]),
  S('three-to-a-bracket', 'Rewrite any formula with threes', 33.7, [1550, 100, connectors], [1650, 110, wires], [1850, 140, oneOf(splitProof, padProof, cookProof)], [1950, 140, twoOnly]),
  S('covers', 'Build a graph that says the same', 33.8, [1500, 90, gadgetSize], [1650, 110, setCover], [1750, 120, coverWays], [1800, 120, oneOf(cliqueCover, indepCover)]),
  S('round-trips', 'Turn a cycle into a tour', 33.85, [1450, 80, oneTwo], [1600, 120, shortest12], [1750, 120, oneOf(tspProof, pathProof)], [1850, 130, tourFlaw]),
  S('digit-columns', 'Hide logic in the digits of numbers', 33.9, [1600, 100, columns], [1750, 110, slack], [1850, 130, pseudo]),
  S('class-map', 'Know what NP-complete means', 33.95, [1400, 60, giveUp], [1600, 110, placeIt], [1750, 110, whatIf], [1950, 140, oneOf(haltHard, factorBoth)]),
];
