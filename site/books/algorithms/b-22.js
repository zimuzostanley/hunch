// Chapter 22: storing graphs, and why the two searches are right.
import { PUT, S, adjacency, and, bfs, byName, comma, components, connected, dfs, digraph, fixed, flawed, graph, int, judge, names, num, nums, oneOf, pick, pickOf, proof, range, reach, s, sample, shuffle, lettered, sum, table, tc, text, tidy, word } from './b-lib.js';

// Letters that no other name in a proof uses: not s, z, C, G, E or V.
const two = (r) => sample(r, 'ABDFHJKLMNPRTUWXY'.split(''), 2), ab = 'Vertices and neighbours are taken in alphabetical order.';
const E = (e) => `${e[0]}→${e[1]}`;

// ---------- Storage
const room = (r) => { const directed = r() < 0.4, V = int(r, 3, 99) * 10 ** int(r, 1, 2), deg = int(r, 2, 9), e = (V * deg) / 2, list = V + (directed ? e : 2 * e), kind = directed ? 'directed' : 'undirected';
  if (r() < 0.5) return nums(`A${directed ? '' : 'n'} ${kind} graph has ${comma(V)} vertices and ${comma(e)} edges. Count one entry for each list’s header and one for each neighbour in a list. How many entries do the adjacency lists hold, and how many does the adjacency matrix hold?`, [['Lists', list], ['Matrix', V * V]], [directed ? `Each edge sits in one list, that of its tail: ${comma(e)} neighbours in all.` : `Each edge sits in two lists, one for each end: $2 \\times ${tc(e)} = ${tc(2 * e)}$ neighbours.`, `With ${comma(V)} headers that makes ${comma(list)}.`, `The matrix has a cell for every pair, edge or no edge: $${tc(V)}^2 = ${tc(V * V)}$.`, 'Lists grow with V + E, the matrix with V² whatever the edges do.'], { data: { V, e, directed } });
  const n = int(r, 9, 240), most = Math.floor((n * n - n) / (directed ? 1 : 2));
  return num(`A${directed ? '' : 'n'} ${kind} graph on ${n} vertices is stored as adjacency lists: one entry for each header and one for each neighbour in a list. What is the largest number of edges for which the lists hold no more entries than the adjacency matrix?`, most, [`The matrix always holds $${n}^2 = ${tc(n * n)}$ entries.`, `The lists hold ${n} headers and ${directed ? 'one entry' : 'two entries'} for each edge.`, `$${n} + ${directed ? '' : '2'}E \\le ${tc(n * n)}$ gives $E \\le ${tc(most)}$.`, directed ? 'That is every ordered pair of different vertices: without loops, lists never hold more entries than the matrix.' : 'That is n(n − 1)/2, the complete graph: without loops, lists never hold more entries. The matrix wins on lookups, not on size.'], { data: { n, directed } }); };
const scans = (r) => { const V = int(r, 2, 30) * 100, d = int(r, 3, 12), e = (V * d) / 2, q = int(r, 2, 40) * 10 * V, bestList = 2 * e, listQ = q * d;
  return nums(`An undirected graph has ${comma(V)} vertices, each of degree ${d}. A program lists the neighbours of every vertex once, and then asks ${comma(q)} times whether some pair is joined. Count entries looked at, with a full scan of one list for each question. How many entries does it look at using lists, and using a matrix?`, [['Lists', bestList + listQ], ['Matrix', V * V + q]], [`Lists, neighbours: the lists have $${tc(V)} \\times ${d} = ${tc(bestList)}$ entries. Lists, questions: ${d} entries each, ${comma(listQ)} in all.`, `Matrix, neighbours: a whole row of ${comma(V)} for each vertex, ${comma(V * V)} in all. Matrix, questions: 1 entry each, ${comma(q)}.`, `Lists ${comma(bestList + listQ)}, matrix ${comma(V * V + q)}.`, 'Lists are good at “who are the neighbours?”, the matrix at “are these two joined?”. Which is better depends on the questions, not only on the graph.'], { data: { V, d, q } }); };

// ---------- Breadth-first search
const queueShapes = (r) => { const k = int(r, 1, 9), run = (...p) => p.flatMap(([d, n]) => Array(n).fill(d)), n = () => int(r, 1, 3);
  const good = pick(r, [run([k, n()], [k + 1, n()]), run([k, n() + 1]), run([k, n() + 1], [k + 1, n() + 1])]);
  const bad = [run([k, n()], [k + 1, n()], [k + 2, n()]), run([k + 1, n()], [k, n()]), run([k, 1], [k + 1, n()], [k, n()]), run([k, n()], [k + 2, n()]), run([k + 1, 1], [k + 2, 1], [k, n()])], show = (a) => a.join(' ');
  return { kind: 'pick', ask: 'Breadth-first search is running on some connected graph. These are the distances of the vertices waiting in the queue, front first. Which row could you see?', ...lettered(r, ['Distances in the queue'], show(good), sample(r, [...new Set(bad.map(show))], 3)), steps: ['A vertex joins at the back with a distance one more than the vertex just taken from the front.', 'So the distances never go down along the queue, and the back is at most 1 more than the front.', `Only ${show(good)} obeys both.`, 'This is the queue invariant: at most two neighbouring rings are ever waiting.'] }; };
const lateMark = (r) => { const V = names(int(r, 6, 7)), Ed = tidy(V, connected(r, V, V.length + int(r, 2, 4))), adj = adjacency(V, Ed); if (reach(adj, V[0]).size < V.length) return null; const start = pick(r, V), q = [start], done = new Set(); let puts = 1; for (const u of q) { if (done.has(u)) continue; done.add(u); for (const v of adj[u]) if (!done.has(v)) { q.push(v); puts++; } } if (puts < V.length + 2) return null;
  return num(`Someone writes breadth-first search so that a vertex is marked as seen only when it is taken from the queue, not when it is put in. A vertex taken out a second time is ignored, and a marked vertex is never put in. Starting from ${start}, with neighbours in alphabetical order, how many times is something put into the queue, the start included?`, puts, [`The queue over time: ${q.join(' ')}.`, `That is ${puts} entries for ${V.length} vertices. Unmarked vertices are put in again by every neighbour that is scanned before they come out.`, 'The first copy to come out still has the right distance, so the answers are right. But the queue can now grow to the number of edges.', 'Marking on the way in is what gives “each vertex enters once”.'], { ...graph(V, Ed), data: { start } }); };
const bfsFlaw = (r) => { const k = int(r, 3, 40), [v, u] = two(r);
  return flawed(r, `In breadth-first search from s, a vertex ${v} whose true distance is ${k} gets the mark ${k}.`, [
    [`No mark is ever too small: every mark is the length of a real path from s, so ${v} is never marked less than ${k}.`],
    [`On a shortest path to ${v}, let ${u} be the vertex just before ${v}. Its true distance is ${k - 1}, and by induction its mark is ${k - 1}.`, `Let ${u} be any neighbour of ${v}. Its true distance is ${k - 1}, and by induction its mark is ${k - 1}.`, `A neighbour of ${v} can be at distance ${k - 1}, ${k} or ${k + 1}. Only the vertex before ${v} on a shortest path is sure to be at ${k - 1}.`],
    [`The queue is in order of distance, so ${u} comes out before any vertex marked ${k} or more.`, `The queue gives back the newest vertex first, so ${u} comes out before any vertex marked ${k} or more.`, 'A queue gives back the oldest entry first. The newest first is a stack, and a stack does not keep the vertices in order of distance.'],
    [`So when ${u} comes out, ${v} is still white or was already marked ${k} by another vertex at distance ${k - 1}.`, `So when ${u} comes out, ${v} is certainly still white, and ${u} becomes its parent.`, `Several vertices at distance ${k - 1} may be joined to ${v}. The first of them to come out marks it, and it need not be ${u}.`],
    [`Either way the mark of ${v} is ${k}, and it is never changed again.`],
  ], ['Induction cannot be used on distances, because the graph may have cycles.', 'The mark of a vertex may be lowered later, when a shorter way is found.'], { data: { k }, moral: 'The order of the queue does the work: near vertices are always dealt with before far ones.' }); };
const queueProof = (r) => { const [v, w] = two(r), k = int(r, 2, 30);
  return proof(PUT, `Taking ${v}, at distance ${k}, from the front keeps the queue sorted by distance, with at most two different distances in it.`, [
    [`Before the step the queue is sorted, ${v} is at its front, and its last entry has distance at most ${k + 1}.`, []],
    [`Every white neighbour of ${v} joins at the back with distance ${k + 1}.`, [0]],
    [`No entry already waiting has a distance above ${k + 1}, so adding ${k + 1} at the back keeps the queue sorted.`, [0, 1]],
    [`The new front ${w} stood behind ${v}, so its distance is at least ${k}.`, [0]],
    [`Front and back therefore differ by at most 1, and the invariant holds again.`, [1, 2, 3]],
  ], [`Start from what is assumed about the queue, then follow what the step changes: the back, and the front.`, `Every distance now lies between ${k} and ${k + 1}. An invariant is proved by showing that one step cannot break it.`], { data: { k } }); };
const oddProof = (r) => { const [x, y] = two(r), k = int(r, 2, 30);
  return proof(PUT, `If breadth-first search finds an edge between ${x} and ${y}, both at distance ${k}, the graph is not bipartite.`, [
    [`Follow parents from ${x} and from ${y} until the two paths first meet, at a vertex z.`, []],
    [`Both paths go down one level at a time, so they have the same length, say m.`, [0]],
    [`They share no vertex but z, so with the edge ${x}${y} they form a cycle.`, [0]],
    [`Its length is m + m + 1, which is odd.`, [1, 2]],
    [`Colours must alternate around a cycle, and that is impossible around an odd one.`, [3]],
  ], ['First build the cycle, then measure it, then say why it is fatal.', 'So one scan of the edges after a search decides the question, in O(V + E): a graph is bipartite exactly when it has no odd cycle.'], { data: { k } }); };

const bfsProof = (r) => { const [v, u] = two(r), k = int(r, 2, 40);
  return proof(PUT, `Breadth-first search from s marks a vertex ${v} at true distance ${k} with ${k}, if it marks every vertex at distance ${k - 1} with ${k - 1}.`, [
    [`Every mark is the length of a real path from s, so ${v} cannot be marked less than ${k}.`, []],
    [`Let ${u} be the vertex before ${v} on a shortest path. Its distance is ${k - 1}, and so is its mark.`, []],
    [`The queue is sorted, so ${u} is taken out before any vertex marked ${k} or more.`, [1]],
    [`When ${u} is taken out, either ${v} is marked already, by a vertex marked ${k - 1} or less, or it is marked now.`, [2]],
    [`So the mark of ${v} is at most ${k}.`, [3]],
    [`It is neither below ${k} nor above ${k}, so it is ${k}.`, [0, 4]],
  ], ['Two bounds make an equality: not too small, and not too large.', 'The lower bound needs only that marks come from real paths. The upper bound needs the order of the queue.'], { data: { k } }); };
const evenProof = (r) => { const n = int(r, 5, 90), k = int(r, 2, 6), c = pick(r, [['red', 'blue'], ['black', 'white'], ['green', 'yellow'], ['pink', 'grey']]);
  return proof(PUT, `Breadth-first search of a connected graph on ${n} vertices finds no edge between two vertices at the same distance. Then the graph is bipartite.`, [
    [`An edge can only join vertices whose distances differ by at most 1, since the nearer one reaches the other in one more step.`, []],
    [`No edge joins two vertices at the same distance, so along every edge the distance changes by exactly 1.`, [0]],
    [`Paint the vertices at even distance ${c[0]} and the others ${c[1]}.`, []],
    [`Along any edge one distance is even and the other odd, so its ends are painted differently.`, [1, 2]],
    [`That is a proper two-colouring, which is what bipartite means.`, [3]],
  ], ['The search gives the colouring, and the missing kind of edge is what makes it work.', 'With several connected pieces, paint each one on its own.'], { data: { n, k } }); };

// ---------- Depth-first search
const stampTable = (V, D, hide = []) => table(['', ...V], [['d', ...V.map((v) => (hide.includes(v) ? '?' : D.d[v]))], ['f', ...V.map((v) => D.f[v])]]);
const forest = (r) => { const n = 5, V = names(n), t = int(r, 1, 2), up = {}, roots = new Set(sample(r, V, t)); const D = { d: {}, f: {} }, P = shuffle(r, V), placed = []; for (const v of P) { if (!roots.has(v) && placed.length) up[v] = pick(r, placed); else roots.add(v); placed.push(v); } let c = 0; const kids = (u) => V.filter((v) => up[v] === u), go = (u) => { D.d[u] = ++c; shuffle(r, kids(u)).forEach(go); D.f[u] = ++c; }; shuffle(r, [...roots]).forEach(go); return { V, D, up, roots: [...roots] }; };
const stamps = (r) => { const { V, D, up, roots } = forest(r), below = (u) => (D.f[u] - D.d[u] - 1) / 2, big = V.filter((v) => below(v) > 0); if (!big.length) return null; const u = pick(r, big), deep = V.filter((v) => up[v] && up[up[v]]), x = pick(r, deep.length ? deep : V.filter((v) => up[v])); if (!x) return null; const depth = (v) => (up[v] ? 1 + depth(up[v]) : 0);
  return nums(`A depth-first search gave these discovery times d and finish times f. How many proper descendants does ${u} have in the search forest, how many proper ancestors does ${x} have, and how many trees are in the forest?`, [[`Below ${u}`, below(u)], [`Above ${x}`, depth(x)], ['Trees', roots.length]], [`Descendants of ${u} open and close inside $[${D.d[u]}, ${D.f[u]}]$. There are ${D.f[u] - D.d[u] - 1} ticks strictly inside, two for each: ${below(u)}.`, `Ancestors of ${x} are the vertices whose interval contains $[${D.d[x]}, ${D.f[x]}]$: ${depth(x) ? and(V.filter((v) => D.d[v] < D.d[x] && D.f[v] > D.f[x])) : 'none'}.`, `Roots are in nobody’s interval: ${and(roots.sort(byName))}. That makes ${s(roots.length, 'tree')}.`, 'The parenthesis theorem: two intervals nest or are disjoint, and nesting means descent.'], stampTable(V, D)); };
const kindByTimes = (r) => { const { V, D } = forest(r), [u, v] = sample(r, V, 2), inside = (a, b) => D.d[b] < D.d[a] && D.f[a] < D.f[b], opts = ['Tree or forward', 'Back', 'Cross', 'No such edge'], right = inside(v, u) ? 0 : inside(u, v) ? 1 : D.f[v] < D.d[u] ? 2 : 3;
  return fixed(`A depth-first search of a directed graph gave these times. What can an edge ${E([u, v])} be, if the graph has one?`, opts, right, [`${u} is open during $[${D.d[u]}, ${D.f[u]}]$, and ${v} during $[${D.d[v]}, ${D.f[v]}]$.`, right === 0 ? `${v} lies inside ${u}, so it is a descendant. The edge is a tree edge if it discovered ${v}, and a forward edge if something else had done so already.` : right === 1 ? `${u} lies inside ${v}, so ${v} is an ancestor, still open when ${u} is explored. The edge points back up.` : right === 2 ? `${v} had already finished when ${u} was discovered, so it is neither above nor below ${u}.` : `${u} finished at ${D.f[u]}, before ${v} was discovered at ${D.d[v]}. But ${u} cannot finish while a neighbour is still white, so the graph has no such edge.`, right === 3 ? 'Disjoint intervals allow edges only from the later one to the earlier one.' : 'The two intervals alone settle it.'], stampTable(V, D)); };
const kindsOn = (r) => { const V = names(6), Ed = digraph(r, V, 9), adj = adjacency(V, Ed, true), D = dfs(V, adj), kinds = Object.entries(D.kind), facts = [], KIND = ['tree', 'back', 'forward', 'cross'];
  for (const [e, k] of kinds) { facts.push([`${E(e)} is a ${k} edge.`, true]); const w = pick(r, KIND.filter((x) => x !== k)); facts.push([`${E(e)} is a ${w} edge.`, false]); }
  for (const [x, y] of [two5(r, V), two5(r, V)]) { const nest = D.d[x] < D.d[y] && D.f[y] < D.f[x]; facts.push([`${y} is discovered and finished while ${x} is still open.`, nest], [`${x} finishes before ${y} does.`, D.f[x] < D.f[y]]); }
  const cyc = components(V, adj).some((c) => c.length > 1), roots = V.filter((v) => !D.pi[v]).length; facts.push([`The search builds ${s(roots, 'tree')}.`, true], [`The search builds ${s(roots === 1 ? 2 : roots - 1, 'tree')}.`, false]);
  return judge(r, (w) => `Depth-first search runs on this graph. ${ab} Which statement is ${w}?`, sample(r, facts, 12), [`Times d/f: ${V.map((v) => `${v} ${D.d[v]}/${D.f[v]}`).join(', ')}.`, `Edges: ${kinds.map(([e, k]) => `${E(e)} ${k}`).join(', ')}.`, `White target: tree. Grey target: back. Black target: forward if it was discovered later than the tail, cross if earlier.${cyc ? '' : ' No back edge, so the graph has no cycle.'}`], graph(V, Ed, true)); };
const two5 = (r, V) => sample(r, V, 2);
const backCount = (r) => { const V = int(r, 5, 60), t = int(r, 1, Math.min(6, V - 3)), extra = int(r, 0, 25), e = V - t + extra; if (extra > ((V - t) * (V - t - 1)) / 2) return null; const ask = int(r, 0, 2), it = `Depth-first search of an undirected graph with no loops or repeated edges`;
  if (ask === 0) return num(`${it} on ${V} vertices and ${e} edges builds ${s(t, 'tree')}. How many edges are back edges?`, extra, [`A forest of ${s(t, 'tree')} on ${V} vertices has $${V} - ${t} = ${V - t}$ edges.`, `In an undirected graph every other edge is a back edge: there are no forward or cross edges.`, `$${e} - ${V - t} = ${extra}$.`, 'The number is the same whatever order the search uses, although which edges are back edges can change.'], { data: { V, t, e } });
  if (ask === 1) return num(`${it} and ${V} vertices finds ${s(extra, 'back edge')} and builds ${s(t, 'tree')}. How many edges does the graph have?`, e, [`Each tree with k vertices has k − 1 edges, so the forest has $${V} - ${t} = ${V - t}$.`, `Every edge is a tree edge or a back edge, since the graph is undirected.`, `$${V - t} + ${extra} = ${e}$.`], { data: { V, t, e } });
  return num(`${it} on ${V} vertices and ${e} edges finds ${s(extra, 'back edge')}. How many connected pieces does the graph have?`, t, [`Edges that are not back edges are tree edges: $${e} - ${extra} = ${e - extra}$.`, `A forest on ${V} vertices with ${e - extra} edges has $${V} - ${e - extra} = ${t}$ trees.`, 'Depth-first search on an undirected graph builds exactly one tree for each connected piece.'], { data: { V, t, e } }); };
const cycleProof = (r) => { const [u, v] = two(r), n = int(r, 3, 20);
  return proof(PUT, `A directed graph contains a cycle of length ${n}. Then every depth-first search of it finds a back edge.`, [
    [`Let ${v} be the first vertex of the cycle that the search discovers, and ${u} the one just before it on the cycle.`, []],
    [`At that moment the other ${n - 1} vertices of the cycle are white, so a white path leads from ${v} round to ${u}.`, [0]],
    [`${v} cannot finish while a white path leads out of it, so ${u} is discovered before ${v} finishes.`, [1]],
    [`So ${v} is still grey when the search at ${u} looks along the edge ${E([u, v])}.`, [2]],
    [`An edge to a grey vertex is a back edge.`, [3]],
  ], ['Choosing the first vertex discovered is the trick: everything else on the cycle is then still white.', 'The other direction is easier. A back edge goes to an ancestor, and the tree path back down closes a cycle.'], { data: { n } }); };
const backProof = (r) => { const [u, v] = two(r), n = int(r, 2, 20);
  return proof(PUT, `Depth-first search of a directed graph finds a back edge ${E([u, v])}, with ${s(n, 'tree edge')} between ${v} and ${u}. Then the graph has a cycle of length ${n + 1}.`, [
    [`The edge met ${v} while it was grey, so the call for ${v} had not returned.`, []],
    [`The call for ${u} was running inside it, so ${v} is an ancestor of ${u}.`, [0]],
    [`So ${s(n, 'tree edge')} lead down from ${v} to ${u}, one after another.`, [1]],
    [`The back edge ${E([u, v])} leads from the end of that path to its start.`, []],
    [`Together these ${n + 1} edges form a cycle.`, [2, 3]],
  ], ['Grey means “still on the stack”, and what is on the stack is exactly the path from the root to where the search stands.', 'So the search can print the cycle it found by following parents back.'], { data: { n } }); };
const noCross = (r) => { const [u, v] = two(r), a = int(r, 1, 9), b = a + int(r, 1, 9);
  return proof(PUT, `In an undirected graph with an edge ${u}${v}, a depth-first search discovers ${u} at time ${a} and ${v} at time ${b}. Then ${v} is a descendant of ${u}.`, [
    [`At time ${a} the vertex ${v} is still white, and it is in the list of ${u}.`, []],
    [`The search cannot leave ${u} before it has looked at every vertex in that list.`, []],
    [`So ${v} is discovered before ${u} finishes.`, [0, 1]],
    [`Its interval therefore starts inside that of ${u}, and by the parenthesis theorem it lies wholly inside.`, [2]],
    [`So ${v} is below ${u}, and the edge is a tree edge or a back edge, never a cross edge.`, [3]],
  ], [`In an undirected graph each edge is in both lists, so whichever end comes first sees the other.`, 'In a directed graph the edge may point the other way, from the later vertex to the earlier one. That is where cross edges come from.'], { data: { a, b } }); };
const onlyOne = (r) => { const n = int(r, 4, 60), [a, b] = two(r);
  return proof(PUT, `A directed graph on ${n} vertices has only one topological order. Then it has a path through all ${n} vertices.`, [
    [`Suppose two neighbours in the order, ${a} and then ${b}, are not joined by an edge.`, []],
    [`Nothing stands between them, so no path leads from ${a} to ${b} either: a path would need vertices in between.`, [0]],
    [`Swapping ${a} and ${b} therefore still leaves every edge pointing forwards.`, [1]],
    [`That would be a second topological order, and there is only one.`, [2]],
    [`So each vertex in the order has an edge to the next, and these ${n - 1} edges are the path.`, [3]],
  ], ['Look at what could be changed: two neighbours without an edge between them can be swapped.', 'The converse is easy, since a path through all vertices fixes their order. So one check of neighbours decides whether an order is the only one.'], { data: { n } }); };
const finishProof = (r) => { const [u, v] = two(r), n = int(r, 5, 90);
  return proof(PUT, `A directed graph on ${n} vertices has no cycle, and has an edge ${E([u, v])}. In any depth-first search ${v} finishes before ${u}.`, [
    [`Look at the colour of ${v} at the moment the search at ${u} looks along the edge.`, []],
    [`If ${v} is grey it is an ancestor of ${u}, and the edge closes a cycle. There are none, so ${v} is not grey.`, [0]],
    [`If ${v} is white, it is discovered now, inside the call for ${u}, and so it finishes first.`, [0]],
    [`If ${v} is black, it has finished already, while ${u} is still open.`, [0]],
    [`In each case that can happen, f[${v}] < f[${u}].`, [1, 2, 3]],
    [`So listing vertices by decreasing finish time puts ${u} before ${v}.`, [4]],
  ], ['A vertex has one of three colours, so three cases cover everything. They can be taken in any order.', 'The only place where “no cycle” is used is the grey case.']); };

// ---------- Topological order
const dag = (r, n, m) => { const V = names(n), Ed = digraph(r, V, m, { acyclic: true }); return { V, Ed, adj: adjacency(V, Ed, true) }; };
const always = (r) => { const { V, Ed, adj } = dag(r, 7, int(r, 6, 8)), R = Object.fromEntries(V.map((v) => [v, reach(adj, v)])), facts = []; for (const a of V) for (const b of V) if (a < b || a > b) facts.push([`${a} comes before ${b}.`, R[a].has(b)]); const direct = new Set(Ed.map(([a, b]) => `${a} comes before ${b}.`)), hard = facts.filter(([t, ok]) => !direct.has(t) && !(ok === false && R[t[t.length - 2]].has(t[0]))); const yes = hard.filter((f) => f[1]), no = hard.filter((f) => !f[1]); if (!yes.length || no.length < 3) return null; const c = pickOf(r, 'Which of these holds in every topological order of this graph?', pick(r, yes)[0], sample(r, no, 3).map((f) => f[0]), null, graph(V, Ed, true)); if (!c) return null; const right = c.options[c.right], [a, b] = [right[0], right[right.length - 2]], B = bfs(adj, a), path = [b]; while (path[0] !== a) path.unshift(B.pi[path[0]]);
  return { ...c, steps: [`An order is forced only when a path forces it. Here ${path.join('→')}, so ${a} is always before ${b}.`, 'For each other pair there is no path either way.', 'Two vertices with no path between them can stand in either order: finish everything that must come before one of them, place it, and only then the other.', 'So “must come before” is reachability, and one topological order shows only one of the possibilities.'] }; };
const countPaths = (r) => { const { V, Ed, adj } = dag(r, int(r, 6, 7), int(r, 10, 12)), D = dfs(V, adj), order = [...D.order].reverse(), from = order.find((v) => adj[v].length > 1); if (!from) return null; const P = Object.fromEntries(V.map((v) => [v, 0])); P[from] = 1; for (const u of order) for (const v of adj[u]) P[v] += P[u]; const to = V.reduce((a, b) => (P[b] > P[a] ? b : a)); if (P[to] < 4 || to === from) return null; const seen = order.slice(order.indexOf(from)).filter((v) => P[v]);
  return num(`This graph has no cycles. How many different paths lead from ${from} to ${to}?`, P[to], [`Take the vertices in topological order, and give each the sum of the counts of the vertices with an edge into it. ${from} starts with 1.`, `Counts: ${seen.map((v) => `${v} ${P[v]}`).join(', ')}.`, `So ${P[to]} paths reach ${to}.`, 'Topological order makes one pass enough: every count is final before it is passed on. The paths can be exponentially many, but the work is O(V + E).'], graph(V, Ed, true)); };
const topoFlaw = (r) => { const [u, v] = two(r), n = int(r, 5, 60);
  return flawed(r, `A directed graph on ${n} vertices with no cycle can be put in topological order by taking out sources (vertices with no edge coming in) one at a time.`, [
    [`There is a source. Otherwise walk backwards along edges for ${n} steps: ${n + 1} vertices are visited, so one repeats, and that gives a cycle.`, `There is a source. Otherwise walk backwards along edges for ${n - 1} steps: ${n} vertices are visited, so one repeats, and that gives a cycle.`, `${n} visits can be to ${n} different vertices. It takes one more step to force a repeat.`],
    [`Put a source ${u} first. No edge comes into it, so no edge can point backwards to it.`, `Put a source ${u} last. No edge comes into it, so no edge can point backwards from it.`, 'Edges leave a source, so what they point to must come later. A source has to stand before those vertices.'],
    [`Remove ${u} with its edges. The rest has no cycle either, since removing things creates no new path.`, `Remove ${u} with its edges. The rest still has the same sources, less ${u}.`, `Removing ${u} can turn some of its neighbours into new sources. What survives is only that there is no cycle.`],
    [`So the rest has a source too, say ${v}. Repeat until nothing is left.`],
    [`An edge that is removed with its tail always points to a vertex placed later, so every edge points forwards.`],
  ], ['A graph with no cycle has exactly one source.', 'The order found would have to be the only one, and it is not.'], { data: { n }, moral: 'Keep a count of incoming edges for each vertex, and this too runs in O(V + E).' }); };

// ---------- Strongly connected components
const sccOf = (V, Ed) => components(V, adjacency(V, Ed, true));
const addEdge = (r) => { const V = names(7), Ed = digraph(r, V, 8), C = sccOf(V, Ed), free = V.flatMap((a) => V.filter((b) => b !== a && !Ed.some((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))).map((b) => [a, b])); const useful = free.filter((e) => tidy(V, [...Ed, e]).length === Ed.length + 1).map((e) => [e, sccOf(V, [...Ed, e]).length]).filter(([, k]) => k < C.length - 1 || (r() < 0.15)); if (!useful.length || C.length < 4) return null; const [e, k] = pick(r, useful), A = adjacency(V, Ed, true), loop = V.filter((x) => reach(A, e[1]).has(x) && reach(A, x).has(e[0]));
  return num(`How many strongly connected components does this graph have after the edge ${E(e)} is added?`, k, [`Before: ${C.map((c) => `{${c.join(', ')}}`).join(' ')}, which is ${C.length}.`, loop.length ? `The new edge joins up everything that ${e[1]} can reach and that can reach ${e[0]}: {${loop.join(', ')}}. All of these now lie on common loops.` : `${e[0]} cannot be reached from ${e[1]}, so the new edge closes no loop and changes nothing.`, `After: ${k}.`, 'In the component graph a new edge merges every component on a path from its head back to its tail.'], { ...graph(V, Ed, true), data: { e } }); };
const secondRoots = (r) => { const V = names(6), Ed = digraph(r, V, 8), adj = adjacency(V, Ed, true), C = sccOf(V, Ed); if (C.length < 2 || C.length > 4 || !C.some((c) => c.length > 1)) return null; const D = dfs(V, adj), by = [...V].sort((a, b) => D.f[b] - D.f[a]), done = new Set(), roots = []; for (const v of by) if (!done.has(v)) { roots.push(v); C.find((c) => c.includes(v)).forEach((x) => done.add(x)); }
  return text(`Strongly connected components are found with two depth-first searches. The first runs on this graph. ${ab} The second runs on the graph with every edge reversed. List the vertices from which the second search starts a new tree, in order.`, roots, 'like C A F', [`Finish times of the first search: ${V.map((v) => `${v} ${D.f[v]}`).join(', ')}.`, `So the second search tries roots in the order ${by.join(' ')}.`, `Each tree takes out one component: ${roots.map((x) => `${x} gives {${C.find((c) => c.includes(x)).join(', ')}}`).join(', ')}.`, 'A vertex already swept up by an earlier tree starts none of its own.'], graph(V, Ed, true)); };
const wrongFix = (r) => { const V = names(6), Ed = digraph(r, V, 8), adj = adjacency(V, Ed, true), C = sccOf(V, Ed), D = dfs(V, adj), trees = (order) => { const done = new Set(); let k = 0; for (const v of order) if (!done.has(v)) { k++; const go = (u) => { done.add(u); for (const w of adj[u]) if (!done.has(w)) go(w); }; go(v); } return k; }, desc = [...V].sort((a, b) => D.f[b] - D.f[a]), asc = [...desc].reverse(), a = trees(desc), b = trees(asc); if (b === C.length || a === C.length) return null;
  return nums(`To save work, someone leaves the edges as they are in the second search. ${ab} Counting trees of the second search, how many “components” are found if roots are tried by decreasing finish time of the first search? By increasing finish time? How many are there really?`, [['Decreasing', a], ['Increasing', b], ['Really', C.length]], [`First search: ${desc.map((v) => `${v} ${D.f[v]}`).join(', ')}, latest finish first.`, `Decreasing order starts in a source component, and with the edges as they are the search runs out into others: ${s(a, 'tree')}.`, `Increasing order looks like a fix, but the vertex that finishes first need not lie in a sink component: ${s(b, 'tree')}.`, `The components are ${C.map((c) => `{${c.join(', ')}}`).join(' ')}: ${C.length}.`, 'Only the largest finish time of a component can be trusted. It marks a source, so the edges must be turned round to fence the search in.'], graph(V, Ed, true)); };
const lemma = (r) => { const [x, y] = two(r), a = int(r, 2, 40), b = int(r, 2, 40);
  return flawed(r, `C and C′ are different strongly connected components, of ${a} and ${b} vertices, and an edge goes from ${x} in C to ${y} in C′. In any depth-first search the latest finish in C is later than the latest finish in C′.`, [
    [`No path leads from C′ back to C. With the edge ${E([x, y])} it would make the two one component.`],
    [`Suppose the search meets C first, at z. Then all ${a + b} vertices are white and can be reached from z along white paths.`, `Suppose the search meets C first. Then it first meets it at ${x}, since that is where the edge leaves.`, `The search can enter C at any of its vertices. Nothing says it is ${x}, and nothing needs to.`],
    [`So all of them become descendants of z and finish before z. The last finish in C is after everything in C′.`, `So all of them become descendants of z, and finish after z does. The last finish in C is after everything in C′.`, 'A descendant finishes before its ancestor: its interval lies inside. Here z is the last of them all to finish.'],
    [`Suppose instead it meets C′ first. It cannot get to C from there, so C is still white when all of C′ has finished.`, `Suppose instead it meets C′ first. Then it goes on to C along the edge, and C′ waits until C has finished.`, `The edge goes from C to C′, so it cannot be used that way, and no path goes back.`],
    [`Every vertex of C then starts later, and finishes later, than every vertex of C′. Both cases give the claim.`],
  ], ['Finish times say nothing about components, only about single vertices.', 'The claim fails when C′ is larger than C, since it then takes longer.'], { data: { a, b }, moral: 'So components, listed by latest finish, come in topological order: sources first.' }); };
const sameParts = (r) => { const [u, v] = two(r), n = int(r, 5, 90);
  return proof(PUT, `Reversing every edge of a directed graph G on ${n} vertices leaves its strongly connected components unchanged.`, [
    [`Take ${u} and ${v} in one component of G. There is a path from ${u} to ${v}, and one from ${v} to ${u}.`, []],
    [`Reversed edge by edge, a path from ${u} to ${v} becomes a path from ${v} to ${u} in the reversed graph.`, [0]],
    [`So the two paths change places, and ${u} and ${v} still reach each other after reversing.`, [1]],
    [`Reversing twice gives G back, so the same argument runs from the reversed graph to G.`, [2]],
    [`The same pairs are joined both ways in both graphs, so the components are the same sets.`, [2, 3]],
  ], ['Show one direction for a pair, then use that reversing twice undoes itself.', 'What does change is which components are sources: they become sinks.']); };
const noLoop = (r) => { const [a, b] = two(r), n = int(r, 3, 12);
  return proof(PUT, `Shrink each strongly connected component to a point. The graph of ${n} points that is left has no cycle.`, [
    [`Suppose it had a cycle, through two different components ${a} and ${b}.`, []],
    [`Then some path of the original graph leads from a vertex of ${a} to one of ${b}, and some path leads back.`, [0]],
    [`Inside a component every vertex reaches every other, so these paths can start and end anywhere in it.`, [1]],
    [`So every vertex of ${a} and every vertex of ${b} reach each other.`, [1, 2]],
    [`Then ${a} and ${b} are parts of one component, against the choice of two different ones.`, [3]],
  ], ['Assume a cycle, and show that its components should have been one.', 'So every directed graph is a DAG of components. That is why topological sort and dynamic programming can be used on any of them.'], { data: { n } }); };

// ---------- Two colours
const levels = (r, V, m) => { const Ed = tidy(V, connected(r, V, m)), adj = adjacency(V, Ed); if (reach(adj, V[0]).size < V.length) return null; return { Ed, adj, B: bfs(adj, V[0]) }; };
const keepTwo = (r) => { const V = names(7), side = Object.fromEntries(V.map((v) => [v, int(r, 0, 1)])), all = shuffle(r, V.flatMap((a, i) => V.slice(i + 1).map((b) => [a, b]))), Ed = all.filter(([a, b]) => side[a] !== side[b]).slice(0, 8), adj = adjacency(V, Ed); if (Ed.length < 8 || reach(adj, 'A').size < 7) return null; const B = bfs(adj, 'A'), free = all.filter((e) => !Ed.some((x) => x.join() === e.join())), ok = free.filter(([a, b]) => side[a] !== side[b]), no = free.filter(([a, b]) => side[a] === side[b]); if (!ok.length || no.length < 3) return null; const right = pick(r, ok), n = (e) => e.join('');
  return pickOf(r, 'This graph is bipartite: its vertices can be given two colours so that every edge joins different colours. Which new edge keeps it bipartite?', n(right), sample(r, no, 3).map(n), [`Search from A. Even distances get one colour, odd distances the other: ${V.filter((v) => B.d[v] % 2 === 0).join(' ')} against ${V.filter((v) => B.d[v] % 2).join(' ')}.`, 'The graph is connected, so once A is coloured there is no choice anywhere.', `${right.join('')} joins the two sides. Each other pair is on the same side, an even distance apart, and an edge there would close an odd cycle.`], graph(V, Ed)); };
const twoWays = (r) => { const V = names(8), cut = int(r, 1, 3), groups = shuffle(r, V).reduce((g, v, i) => { g[i < cut ? i : int(r, 0, cut - 1)].push(v); return g; }, Array.from({ length: cut }, () => [])), Ed = []; for (const g of groups) { if (g.length > 1) Ed.push(...connected(r, g, g.length - 1 + int(r, 0, 1))); } if (Ed.length < 5 || tidy(V, Ed).length < Ed.length) return null; const adj = adjacency(V, Ed), pieces = [], left = new Set(V); for (const v of V) if (left.has(v)) { const c = [...reach(adj, v)]; c.forEach((x) => left.delete(x)); const B = bfs(adj, v), odd = Ed.find(([a, b]) => c.includes(a) && (B.d[a] - B.d[b]) % 2 === 0); pieces.push({ v, c: c.sort(byName), odd }); } const bad = pieces.find((p) => p.odd), ans = bad ? 0 : 2 ** pieces.length;
  return num('Each vertex is painted red or blue, and the two ends of every edge must differ. In how many ways can this be done? (The answer may be 0.)', ans, [`Search each connected piece: ${pieces.map((p) => p.c.join('')).join(', ')}. The first colour in a piece decides all the others in it.`, bad ? `In ${bad.c.join('')} the edge ${bad.odd.join('')} joins two vertices at the same distance from ${bad.v}. That closes an odd cycle, so nothing works: 0.` : `No edge joins two vertices at the same distance from the start, so each piece can be painted in exactly 2 ways.`, ...(bad ? [] : [`$2^{${pieces.length}} = ${ans}$.`])], graph(V, Ed)); };

// ---------- Which search?
const THINGS = [['web pages', 'link'], ['airports', 'direct flight'], ['machines', 'cable'], ['rooms', 'one-way door'], ['modules', 'import'], ['accounts', 'transfer'], ['species', 'feeding link'], ['chat groups', 'invitation']];
const JOBS = [
  ['Breadth-first search', (a, e, n, k) => `Among ${n} ${a}, find the least number of ${e}s from one to each of the others.`, 'The question counts edges on a path, and each edge counts 1. Breadth-first search reaches everything by fewest edges.'],
  ['Topological sort', (a, e, n, k) => `Put ${n} ${a} in a row so that every ${e} points to something later. You are told that this can be done.`, 'A row in which every arrow points forwards is a topological order: decreasing finish time in one depth-first search.'],
  ['Depth-first search, looking for a back edge', (a, e, n, k) => `Decide whether anyone following ${e}s, always the way they point, could come back to where they were among ${n} ${a}.`, 'A directed graph has a cycle exactly when depth-first search meets a grey vertex.'],
  ['Strongly connected components', (a, e, n, k) => `Split ${n} ${a} into the largest groups in which each can get to each other one along ${e}s, always the way they point.`, 'Reaching each other both ways is the definition of a strongly connected component. Two depth-first searches find them all.'],
  ['Breadth-first search, comparing levels', (a, e, n, k) => `Put ${n} ${a} into two sets so that every ${e} joins one of the first set to one of the second, or show that this cannot be done.`, 'That is a two-colouring. Colour by even and odd distance, and look for an edge inside a level.'],
  ['Counts summed in topological order', (a, e, n, k) => `The ${e}s among ${n} ${a} never lead back to where they started. Find in how many ways one can follow them from the first to the last.`, 'With no cycles, the ways to reach a vertex are the sum over the edges into it, and topological order makes one pass enough.'],
];
const whichSearch = (r) => { const [a, e] = pick(r, THINGS), n = comma(int(r, 3, 990) * 100), j = int(r, 0, JOBS.length - 1), [name, say, why] = JOBS[j];
  return pickOf(r, `${say(a, e, n)} Which linear-time method answers this most directly?`, name, sample(r, JOBS.filter((_, i) => i !== j && !(j === 0 && i === 4)), 3).map((x) => x[0]), [why, 'Name the vertices, the edges and what is asked, and leave the story out. Most such questions are one of a handful.'], { data: { j } }); };

export default [22, 'Graph traversal: BFS and DFS',
  S('graph-storage', 'Lists or a matrix', '22.1', [1150, 50, room], [1400, 90, scans]),
  S('bfs-reasoning', 'Why the queue gets it right', '22.2', [1300, 40, queueShapes], [1550, 110, lateMark], [1650, 120, bfsFlaw], [1800, 130, oneOf(queueProof, bfsProof)]),
  S('dfs-times', 'Reading the clock of a search', '22.3', [1350, 60, stamps], [1550, 50, kindByTimes]),
  S('edge-kinds', 'Tree, back, forward, cross', '22.4', [1450, 70, backCount], [1650, 130, kindsOn], [1800, 120, oneOf(cycleProof, backProof, noCross)]),
  S('topological-reasoning', 'What an order must obey', '22.5', [1450, 70, always], [1600, 110, countPaths], [1750, 120, topoFlaw], [1850, 130, oneOf(finishProof, onlyOne)]),
  S('components', 'Strongly connected components', '22.6', [1500, 90, addEdge], [1850, 130, oneOf(sameParts, noLoop)]),
  S('two-searches', 'Two searches find the components', '22.7', [1700, 130, secondRoots], [1900, 130, lemma], [2050, 200, wrongFix]),
  S('two-colours', 'Two colours or an odd cycle', '22.8', [1400, 60, keepTwo], [1600, 80, twoWays], [1800, 120, oneOf(oddProof, evenProof)]),
  S('which-search', 'Which search does it need?', '22.7', [1500, 45, whichSearch]),
];
