// Chapters 22 to 44 of the second pass. Each part is [chapter, title, ...skills]; a chapter already in the book gets the skills added.
import { FILM } from './films.js';
import b22 from './b-22.js';
import b23 from './b-23.js';
import b24 from './b-24.js';
import b25 from './b-25.js';
import b26 from './b-26.js';
import b27 from './b-27.js';
import b28 from './b-28.js';
import b29 from './b-29.js';
import b30 from './b-30.js';
import b31 from './b-31.js';
import b32 from './b-32.js';
import b33 from './b-33.js';
import b34 from './b-34.js';
import b35 from './b-35.js';
import b36 from './b-36.js';
import b37 from './b-37.js';
import b38 from './b-38.js';
import b39 from './b-39.js';
import b40 from './b-40.js';
import b41 from './b-41.js';
import b42 from './b-42.js';
import b43 from './b-43.js';
import b43b from './b-43b.js';
import b44 from './b-44.js';

/** Which lesson teaches each of the first-pass skills of these chapters. */
Object.assign(FILM, { bfs: '22', dfs: '22.3', topological: '22.5', 'mst-trace': '23.2', 'mst-reasoning': '23.4' });
Object.assign(FILM, { dijkstra: '24', 'bellman-ford': '24.2' });
Object.assign(FILM, { 'floyd-warshall': '25', 'johnson': '25.6' });
Object.assign(FILM, { 'max-flow': '26', 'matching': '26.5' });
Object.assign(FILM, { 'strassen': '27.2', 'lu': '27.3' });
Object.assign(FILM, { 'lp-corners': '28.3', 'duality': '28.6' });
Object.assign(FILM, { 'dft': '29.4', 'convolution': '29.7' });
Object.assign(FILM, { 'euclid': '30', 'modular-power': '30.5', 'rsa': '30.7' });
Object.assign(FILM, { 'prefix-function': '31.4', 'rabin-karp': '31.2' });
Object.assign(FILM, { 'orientation': '32.1', 'convex-hull': '32' });
Object.assign(FILM, { 'reductions': '33', 'hard-graphs': '33.8' });
Object.assign(FILM, { 'approx-cover': '34.2', 'random-and-trim': '34.6', 'approx-tsp': '34' });
Object.assign(FILM, { 'work-span': '35', 'parallel-recurrences': '35.7' });
Object.assign(FILM, { 'k-means': '36', 'gradient-descent': '36.3', 'perceptron': '36.6' });
Object.assign(FILM, { 'finite-sums': '37.5', 'series-and-bounds': '37' });
Object.assign(FILM, { 'counting': '38', 'probability': '38.5' });
Object.assign(FILM, { 'walks': '39.4', 'degrees-and-logs': '39.3' });

export default [b22, b23, b24, b25, b26, b27, b28, b29, b30, b31, b32, b33, b34, b35, b36, b37, b38, b39, b40, b41, b42, b43, b43b, b44];
