# Hunch

A maths trainer for adults: chess-puzzle style. It opens on a problem at your level and keeps going, with a rating in seven subjects and 82 skills.

- `site/easy.js`, `sums.js`, `boards.js`, `proofs.js`: the problems, each with its answer and method. No page in them.
- `site/core.js`: skills, judging, ratings, what comes next, merging two devices.
- `site/views.js`: how each kind of problem looks and is answered. `site/app.js`: the app.
- `npm test` works every answer out again a different way, plays every bet 20,000 times and simulates learners at four levels.
- No build step. Published as a private Claude artifact from `site/`, using `db`, `user` and `sample`.

The page works out every answer; Claude only explains.
