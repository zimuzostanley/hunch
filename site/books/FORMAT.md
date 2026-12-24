# Writing a book for Hunch

Hunch is a rated maths trainer for an adult who wants to get genuinely strong. It must never run out: every problem is **generated from random numbers or random structure**, never drawn from a written list. One file per book, `site/books/<id>.js`, and one test, `test/books/<id>.test.js`.

```js
import { int, pick, poly, choices, frac } from './kit.js';
export default {
  id: 'calculus', name: 'Calculus',
  chapters: [
    { n: 22, title: 'Integration by substitution', skills: [
      { id: 'inner-power', name: 'Spot the inside function', rungs: [
        [1250, 40, (r) => { /* ... */ return { kind: 'num', ask: '...', answer: 12, steps: ['...', '...'] }; }],
        [1600, 70, (r) => { /* harder */ }],
      ] },
    ] },
  ],
};
```

`rungs` are `[rating, seconds, make]`, easiest first. `make(r)` returns a problem, or `null` to be called again. Never call `Math.random`.

## What a problem is

Every problem has `kind`, `ask` (the question, under 340 characters), and `steps` (1 to 6 short lines: the method on *these* numbers, ending at the answer). Optional `show` puts a picture or code under the question. Any string can hold TeX between dollar signs, `$\int_0^3 x^2\,dx$`. It's KaTeX: remember to double backslashes in JS. A literal dollar sign isn't allowed; use £. Code inside a sentence goes between backticks.

| kind | also needs |
|---|---|
| `num` | `answer` (a number), optional `unit`, `near` (allowed error; give it, and say "to 2 decimal places" in `ask`, whenever the answer isn't short and exact), `say` ("The remainder is") |
| `nums` | `fields: [{ label, answer, near? }]`, 2 to 4 of them: vectors, a pair of eigenvalues, slope and intercept. If order is ambiguous, say which comes first |
| `text` | `answer` (a string), optional `base: 16`, `8` or `2` (a number: its own keypad, compared by value, prefix and leading zeros ignored) with `bytes: true` when it's a run of bytes in order, optional `accept: [...]`, `hint` (the form to type it in, e.g. "like 10.0.4.0/22"). Compared ignoring case and spaces. Only for short unambiguous strings: binary, hex, an IP address, a word of ciphertext, a node order like `A C B D` |
| `pick` | spread `...choices(r, right, wrongs)`: 4 options, exactly one right, wrong ones made from real mistakes |
| `order` | `claim`, `lines` in a correct order (4 to 6). If some lines can come in either order, add `needs`: for each line, the indexes of the lines it must follow, like `[[], [0], [0], [1, 2]]`. Without it only the given order counts, so check that no other order is a valid proof |
| `flaw` | `claim`, `lines` (3 to 6), `bad` (index of the first line that fails, or -1), `because` (3 short reasons), `right` (index of the true reason; use -1 when `bad` is -1, with 3 plausible wrong reasons) |

`show` is one of
- `{ matrix: [[1, 2], [3, 4]] }`
- `{ code: 'for i in ...' }` (monospace, lines under 46 characters, under 16 lines)
- `{ table: { head: ['x', 'P'], rows: [[1, '1/6']] } }` (at most 6 columns)
- `{ graph: { directed: false, nodes: [{ id: 'A', x: 0, y: 0 }], edges: [['A', 'B', 4]] } }` (x and y from 0 to 1, laid out so labels don't collide; third item is the weight)
- `{ plot: { x: [lo, hi], y: [lo, hi], curves: [[[x, y], ...]], points: [[x, y, 'label']] } }`

## What makes a good one

- **It tests the chapter's idea**, as the book teaches it. Read the chapter first (definitions, focus and trap boxes, worked examples, exercises) and use its notation. If a chapter is history or practice, find what can be computed or reasoned about in it.
- **It can't be answered by recall or by spotting a pattern in the options.** Vary the structure, not only the numbers.
- **Difficulty is honest.** 1000: a prepared student in 20 seconds. 1300: needs the method. 1600: several steps or an insight. 1900: a hard exam question. 2200+: hard for a strong graduate. Aim most rungs at 1200 to 1900, with some above 2000 in every book. Nothing babyish.
- **Doable by hand** or in the head, on a phone. Choose numbers that come out cleanly.
- **Prefer `num`, `nums` and `text` to `pick`**: producing an answer teaches more than recognising one. At most about a third `pick`.
- **Wording is plain and exact**, British spelling, short sentences, no exclamation marks, no jokes, no names of characters, no streaks or praise. Never use an em dash. Say every convention the answer depends on (tie-breaks, 0- or 1-indexing, natural log).
- **No giveaway.** `ask` must not contain the answer; option lengths shouldn't reveal it.
- `near` must be generous enough for sensible hand rounding, and tight enough that a wrong method fails.

## Checks that must pass

`node test/book.mjs <id>` checks the format, that TeX compiles, and that problems don't repeat: at least 85% of 400 draws of every rung must be different.

Your own `test/books/<id>.test.js` must check **answers independently**: work each one out a second way (brute force, numerical integration, simulation, a direct algorithm on the data in the problem), reading the problem's own `ask` or `show`, not the generator's internals, wherever practical. Attach hidden raw data as `data: {...}` on the problem if parsing the words is impractical. Aim to cover every skill; list any you couldn't in a comment. Keep it under 30 seconds.
