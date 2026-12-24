// node --test test/books/bits.test.js   Every answer worked out a second way, from the question's own words, under three seeds.
// CH=3 runs one chapter. DRAWS=400 looks harder. The comparison with real assemblers and tools is a separate script, as they aren't on every machine.
import book from '../../site/books/bits.js';
import t1 from './bits/t1.js';
import t2 from './bits/t2.js';
import t3 from './bits/t3.js';
import t4 from './bits/t4.js';
import t5 from './bits/t5.js';
import t6 from './bits/t6.js';
import t7 from './bits/t7.js';
import t8 from './bits/t8.js';
import t9 from './bits/t9.js';
import { suite } from './bits/kit.js';
suite(book.chapters.filter((c) => !process.env.CH || String(c.n) === process.env.CH), { ...t1, ...t2, ...t3, ...t4, ...t5, ...t6, ...t7, ...t8, ...t9 });
