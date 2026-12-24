// node --test test/books/linking.test.js   Every answer worked out a second way, from the question's own words, under three seeds.
// CH=3 runs one chapter. DRAWS=200 looks harder. The comparison with gcc, as, ld, readelf and ld.so is in hunch-work/linking/verify, as the tools aren't on every machine.
import book from '../../site/books/linking.js';
import { suite } from './linking/kit.js';
import t1 from './linking/t1.js';
import t2 from './linking/t2.js';
import t3 from './linking/t3.js';
import t4 from './linking/t4.js';
import t5 from './linking/t5.js';
import t6 from './linking/t6.js';
suite(book.chapters.filter((c) => !process.env.CH || String(c.n) === process.env.CH), { ...t1, ...t2, ...t3, ...t4, ...t5, ...t6 });
