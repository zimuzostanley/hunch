# Going deep: the second pass on a book

The reader is a technically strong adult who wants to master the whole subject through this app. The measure: **someone who has only used the app opens any page of the source book and finds it obvious**. They rejected an earlier version as basic, childish and "a stupid game".

Read `FORMAT.md` here, `../lessons/FORMAT.md`, and the existing files for your book. Keep what's good: skill ids already in use hold people's progress, so don't rename or remove one without a strong reason (improve its rungs instead).

## Read the whole book
Read every chapter's source in full, not only headings and examples: definitions, theorems, proofs, worked examples, warnings, exercises. Work chapter by chapter: read it, plan it, write its lessons and skills, check them, then go on. Save as you go so that nothing is lost.

## Problems
For each chapter, ask what someone who has mastered it can do, and cover all of it:
- **Every section** is exercised by at least one skill, and every named theorem, definition and warning is needed to solve something.
- **Every end-of-chapter exercise** becomes easy for someone who has done the skills. Where one isn't, add what's missing.
- **Mix the kinds of thinking.** Aim for at most half plain computation. The rest: build or order a proof (`order`), find the flaw in an argument (`flaw`), choose the counterexample or the true statement (`pick`), work backwards from the answer, decide which method applies, predict what changes when something is altered, read a graph or a picture (`show`), estimate, and problems that combine this chapter with earlier ones.
- **A real ladder** in each chapter: from a first contact with the idea (about 1000 to 1200) to something that would stretch a strong graduate (1900 to 2300). Rate by insight needed, never by length of arithmetic. Keep numbers friendly enough for paper.
- **Generated, never a list.** Proof and flaw problems need variety too: vary the claim, the objects, the order, and which step is broken. The checker counts.
- **Steps teach.** They say why, show the line where the work happens, and end by naming the idea. A wrong `pick` answer should come from a real misconception, and the steps should say why it is tempting.
- Give maths in LaTeX. Use graphs, plots, tables and code wherever they make the question clearer.

## Lessons
One for each big idea, not one per chapter: usually two to five in a rich chapter, fewer in a thin one. Together, a chapter's lessons should teach the chapter to someone who hasn't read it. Every important theorem should have its "why" shown moving. Don't tell people a step is true when the picture could show it. End each with something real to discover by dragging or sliding. Never write down to the reader: no "an arrow is an instruction", no primary-school beats.

Tie each skill to the lesson that teaches it with `lesson: '21.1'`.

## Coverage
Fill in `coverage/<book>.json`: every section and subsection of the source maps to the skills and lessons that really teach it, or to a `skip` with an honest reason (front matter, pure history, a list of tools). Get the keys from `node test/coverage.mjs --list <book>`. Don't claim coverage that isn't there: a reviewer will sample sections and try to answer the book's exercises from the app alone.

## Checks, all of which must pass
- `node test/book.mjs <book>`: format, TeX, variety.
- `node --test test/books/<book>.test.js`: every rung's answer worked out a second, independent way. For proofs and flaws, check the claim itself numerically or by brute force where possible, and that exactly one line is broken where you say so. Keep the whole file under a minute.
- `node test/lesson.mjs <book>` and `node tools/shoot.mjs <book> <scratch>/shots <chapter>...`; look at every sheet with Read.
- `node test/coverage.mjs <book>`.
- Then read at least three samples of every rung as a sceptical expert, solving before looking.

## Working rules
- Only touch your own files: `site/books/<book>.js`, `site/lessons/<book>.js`, `test/books/<book>.test.js`, `coverage/<book>.json`. If a book outgrows one file, put the parts in `site/books/<book>/` and `site/lessons/<book>/` and import them. Tell the main agent if a shared file needs changing.
- Keep shell commands short and plain, because complicated ones stop the user with permission prompts: write scripts with the Write tool into your scratch folder `/mnt/agent/tmp/hunch-work/<book>` and run them with a one-line command. No heredocs or inline programs.
- Don't delete files you didn't create, commit, or start other agents. If a command is denied, carry on without it and say so.
- Note every mistake you find in the source book, with file, line and the correction.
