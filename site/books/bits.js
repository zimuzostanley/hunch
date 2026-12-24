// Binary, hex and memory: from place value to reading a dump of machine code. One file per chapter in bits/, helpers in bits/lib.js.
import { marked } from './bits/mark.js';
import c1 from './bits/c1.js';
import c2 from './bits/c2.js';
import c3 from './bits/c3.js';
import c4 from './bits/c4.js';
import c5 from './bits/c5.js';
import c6 from './bits/c6.js';
import c7 from './bits/c7.js';
import c8 from './bits/c8.js';
import c9 from './bits/c9.js';
export default { id: 'bits', name: 'Binary, hex and memory', chapters: [c1, c2, c3, c4, c5, c6, c7, c8, c9].map(marked) };
