# Overlearn

Maths and computer science practice for adults. It opens on a problem at your level and keeps going, with a chess-style rating in each subject, and teaches the ideas with moving lessons.

Try it at https://overlearn.overboard.workers.dev

- `site/easy.js`, `sums.js`, `boards.js`, `proofs.js`: the problems, each with its answer and method. No page in them.
- `site/core.js`: skills, judging, ratings, what comes next, merging two devices.
- `site/views.js`: how each kind of problem looks and is answered. `site/app.js`: the app.
- `site/sketch.js`: the picture that draws itself after a mental maths or word problem, worked out from the question. A test checks each one against the answer.
- `site/books`: one file per textbook, chapter by chapter. `site/lessons`: the moving lessons and their player. Each has a `FORMAT.md`.
- `npm test` works every answer out again a different way, plays every bet 20,000 times and simulates learners at four levels.
- `node tools/pools.mjs --write` counts how many different problems each skill can make and lists the ones that never run out in `site/deep.js`, which puts the ∞ beside them. Run it after changing a book.
- `site/ask`: asking an AI about any problem or lesson, with your own key, and the pictures it makes. `brief.js` is what the AI is told, `check.js` looks a picture over before anyone sees it, `box.html` is the sealed frame it runs in (no network, no access to the page), `panel.js` is the chat. `node test/ask.mjs` runs it all in a browser against made-up AI companies; `node tools/trial.mjs` puts real questions to a real one.
- `site/vendor`: the AI companies' own libraries, each packed into one file by `node tools/vendor.mjs`.
- No build step: serve `site/` with the headers in `site/_headers`. Progress, keys and chats stay in your browser.

The page works out every answer; the AI only explains.
