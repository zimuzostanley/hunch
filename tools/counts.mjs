// node tools/counts.mjs: how many skills each subject has, saved to site/counts.js, so the Skills page is right before the books are in.
import { writeFileSync } from 'node:fs';
import { addBook, skills } from '../site/core.js';
import { load } from '../site/books/index.js';
await load(addBook); const n = {}; for (const k of Object.values(skills)) n[k.subject] = (n[k.subject] ?? 0) + 1;
writeFileSync(new URL('../site/counts.js', import.meta.url), `// Written by tools/counts.mjs.\nexport const COUNTS = ${JSON.stringify(n)};\n`); console.log('counted', Object.keys(n).length, 'subjects');
