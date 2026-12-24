// node --test test/books/real-analysis.test.js   Every answer worked out a second way. The checks are in real-analysis/tNN.js.
// CH=3 runs one chapter.
import book from '../../site/books/real-analysis.js';
import a from './real-analysis/part-a.js';
import b from './real-analysis/part-b.js';
import { suite } from './real-analysis/kit.js';
suite(book.chapters.filter((c) => !process.env.CH || String(c.n) === process.env.CH), { ...a, ...b });
