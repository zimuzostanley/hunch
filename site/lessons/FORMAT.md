# Writing a lesson

A lesson is a short silent film in the spirit of 3Blue1Brown: **one idea, seen moving**, then handed over to touch. It answers "why is this true?" or "what is this really?", not "what are the rules?". They live in `site/lessons/<book id>.js`. A chapter can have several, one for each big idea: key them `21`, `21.1`, `21.2`, in the order to watch them (the decimal ones need quotes: `'21.1'`). A skill can name the lesson it goes with: `lesson: '21.1'` beside its `id`.

```js
import { during, mix } from './stage.js';
export default {
  21: {
    title: 'What a determinant measures',
    view: [-1, 6, -1, 4.25],                       // left, right, bottom, top
    beats: [
      { say: 'A matrix moves every point of the plane. Watch one square of area 1.' },
      { say: '...' },
    ],
    controls: [{ id: 'a', label: '$a$', min: -2, max: 3, step: 0.1, value: 2 }],   // optional sliders at the end
    drag: [{ at: (v) => v.p, set: (v, [x, y]) => { v.p = [x, y]; } }],             // optional handles at the end
    state: { p: [2, 1] },                           // starting values for drag
    draw(g, at, v) { const move = at(1); /* ... */ },
  },
};
```

`draw(g, at, v)` paints the whole picture from nothing each time. `at(i)` is how far beat `i` has got: 0 before it, easing to 1, then 1 for good. So build everything from it: `g.arrow(o, p, { upto: at(0) })`, `const m = mix([1,0,0,1], [2,1,0,1], at(2))`. `during(at(3), 0.5, 1)` staggers things inside one beat. Never keep state outside, use time, or call `Math.random` (use `seeded` from `../books/kit.js`).

The tools are the methods of `painter` in `stage.js`; read them. The stage is 400 x 300. Colours: `ink soft faint blue yellow red green pink`. Give each a job and keep it all lesson.

## What makes a good one
- **5 to 8 beats.** Each is one or two short sentences (under 190 characters) saying what to notice, and something visibly moves or appears in *every* beat because of what's said.
- **Start from a concrete thing or a puzzle**, not a definition. Let the formula arrive late, as a name for what was just seen.
- **Morph, don't cut.** The same object should turn into the next one. Fade out what's finished with.
- **Something to discover at the end**: sliders or handles that keep the maths true live, with numbers updating, and a last caption saying what to try ("Drag the arrows until the area is 0").
- Uncrowded. Labels at least 12 px, never on top of each other or off the stage (keep 12 px from the edge), nothing essential shown by colour alone.
- Correct: compute what's drawn (areas, sums, paths) rather than faking it.
- Plain exact words, British spelling. No jokes, hype, exclamation marks, em dashes, or "let's". TeX goes between dollar signs in `say` and `label`; `g.tex` takes bare TeX.

## Checks
`node test/lesson.mjs <book id>` runs every lesson at many moments and control settings, and fails on NaN, bad TeX, text off the stage, colliding labels, or a beat where nothing changes. `node tools/shoot.mjs <book id> <out dir> [chapter...]` photographs every beat and the end state into one sheet per lesson. **Look at every sheet** with the Read tool and fix what looks wrong, crowded or dull.
