# Hunch

Commit to an answer, then see the truth. Mental arithmetic, word problems, trigonometry, matrices, chance and proofs, in five-minute sessions with levels that rise.

- `site/core.js` and `site/more.js`: all the maths, no page in it. `npm test` checks it.
- `site/stage.js`: the boards you answer on. `site/app.js`: the app. No build step.
- Published as a private Claude artifact from `site/`. Uses `db` and `user` (progress) and `sample` (Ask about this).

The page works out every answer; Claude only explains. The look and flow follow Overboard.
