# Overlearn

A maths and computer science trainer for adults. It opens on a problem at your level and keeps going, with a chess-style rating in each subject, and teaches the ideas with moving lessons.

Try it at https://overlearn.overboard.workers.dev

- `site/easy.js`, `sums.js`, `boards.js`, `proofs.js`: the problems, each with its answer and method. No page in them.
- `site/core.js`: skills, judging, ratings, what comes next, merging two devices.
- `site/views.js`: how each kind of problem looks and is answered. `site/app.js`: the app.
- `site/sketch.js`: the picture that draws itself after a mental maths or word problem, worked out from the question. A test checks each one against the answer.
- `site/books`: one file per textbook, chapter by chapter. `site/lessons`: the moving lessons and their player. Each has a `FORMAT.md`.
- `npm test` works every answer out again a different way, plays every bet 20,000 times and simulates learners at four levels.
- `node tools/pools.mjs --write` counts how many different problems each skill can make and lists the ones that never run out in `site/deep.js`, which puts the ∞ beside them. Run it after changing a book.
- No build step: serve `site/`. On the web, progress stays in your browser. As a Claude artifact it also follows your account, and you can ask Claude about a problem.

The page works out every answer; Claude only explains.
