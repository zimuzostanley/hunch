// Chapters 14 to 22. The checks are in ./checks.js; the book is split so that each run stays short.
import test from 'node:test';
import { check } from './checks.js';
import { everyOne } from './wide.js';
check(14, 22);
test('every argument and proof of the wide files, by itself', () => everyOne(4243 + 1000003 * Number(process.env.SEED ?? 0)));
