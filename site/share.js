// A problem as plain text, to paste into any AI: what is asked, what the picture shows, where the learner stands, and how to help.
// Until it has been answered, nothing in the text gives the answer away.
import { exact } from './core.js';

const rowsOf = (m) => (Array.isArray(m[0]) ? m : [[m[0], m[1]], [m[2], m[3]]]);
export const grid = (m) => `$\\begin{pmatrix}${rowsOf(m).map((r) => r.join(' & ')).join(' \\\\ ')}\\end{pmatrix}$`;
const cell = (x) => String(x).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const at = (p, digits = 5) => `(${p.map((x) => (typeof x === 'number' ? Number(x.toPrecision(digits)) : x)).join(', ')})`;
const listed = (list) => list.map((x, i) => `${i + 1}. ${x}`).join('\n');

/** What a picture shows, in words. */
export function described(show) {
  if (!show) return '';
  if (show.matrix) return grid(show.matrix);
  if (show.code) return `\`\`\`\n${show.code}\n\`\`\``;
  if (show.table) { const { head, rows } = show.table; return [head, head.map(() => '---'), ...rows].map((r) => `| ${r.map(cell).join(' | ')} |`).join('\n'); }
  if (show.graph) {
    const { nodes, edges, directed } = show.graph, name = Object.fromEntries(nodes.map((n) => [n.id, n.label ?? n.id]));
    return [directed ? 'A directed graph.' : 'An undirected graph.', `Edges${edges.some((e) => e[2] !== undefined) ? ', with the number written on each' : ''}: ${edges.map(([a, b, w]) => `${name[a]}${directed ? '→' : '–'}${name[b]}${w === undefined ? '' : ` (${w})`}`).join(', ') || 'none'}.`,
      `Where the vertices are drawn, as (right, down) from 0 to 1: ${nodes.map((n) => `${name[n.id]} ${at([Math.round(n.x * 100) / 100, Math.round(n.y * 100) / 100])}`).join(', ')}.`].join('\n');
  }
  if (show.plot) {
    const { x, y, curves = [], points = [] } = show.plot, some = (c) => (c.length <= 60 ? c : Array.from({ length: 41 }, (_, i) => c[Math.round((i * (c.length - 1)) / 40)]));
    return [`A plot with x from ${x[0]} to ${x[1]} and y from ${y[0]} to ${y[1]}.`, ...(curves.length > 12 && curves.every((c) => c.length < 4) ? [`Short strokes, each from one end to the other: ${curves.map((c) => `${at(c[0], 3)}–${at(c.at(-1), 3)}`).join(' ')}`] : curves.map((c, i) => `Curve${curves.length > 1 ? ` ${i + 1}` : ''} through ${some(c).map((x) => at(x, 4)).join(' ')}`)), points.length ? `Marked points: ${points.map(([a, b, t]) => `${t ? `${t} ` : ''}${at([a, b])}`).join(', ')}.` : ''].filter(Boolean).join('\n');
  }
  return '';
}

/** The question itself, with everything the screen shows and nothing it hides. */
export function asked(q) {
  const ask = typeof q.ask === 'string' ? q.ask : q.ask?.rows ? grid(q.ask.rows) : '', said = [ask, q.say ? `${q.say} …` : ''].filter(Boolean).join('\n');
  if (q.kind === 'flaw') return `Claim: ${q.claim}\n\nThis proof may have a mistake in it. Which is the first line that doesn't follow, or does every line hold?\n\n${listed(q.lines)}\n\nReasons on offer for what is wrong:\n${q.because.map((x) => `- ${x}`).join('\n')}`;
  if (q.kind === 'next') return `Claim: ${q.claim}\n\nThe proof so far:\n\n${listed(q.lines)}\n\nWhich line carries it on?\n${q.opts.map((x) => `- ${x}`).join('\n')}`;
  if (q.kind === 'order') return `Claim: ${q.claim}\n\nPut these lines in an order that makes a proof. They are mixed up here:\n\n${q.mix.map((n) => `- ${q.lines[n]}`).join('\n')}`;
  if (q.kind === 'cards') return `Matrix cards: ${q.cards.map(grid).join(', ')}. Use ${q.k} of them, one after the other, to take ${q.starts.map((x) => at(x)).join(' and ')} to ${q.goals.map((x) => at(x)).join(' and ')}. Which cards, in which order?`;
  if (q.kind === 'forge' && q.was) return `Find the matrix that undoes ${grid(q.was)}.`;
  if (q.kind === 'forge') return `Find the 2 by 2 matrix that takes ${q.starts.map((p, i) => `${at(p)} to ${at(q.goals[i])}`).join(' and ')}.${said ? `\n${said}` : ''}`;
  if (q.kind === 'bet') return `A bet: "${q.ask}". If it happens, a stake of £100 wins £${Math.round(q.pays * 100)} on top of the stake; otherwise the stake is lost. Is it worth taking, and how much of your money would you put on it?`;
  // Only what the screen shows: where the target ends up, the mirror image and the unturned lines stay hidden.
  if (q.kind === 'aim') return `${said}${q.eigen ? ` The matrix: ${grid(q.m)}` : ''}\n(Answered by turning an arrow at the origin, angles from the positive x-axis: ${q.bearingOnly ? 'only the angle counts' : 'angle and distance count'}.)`;
  const form = q.kind === 'nums' ? `Wanted: ${q.fields.map((f) => f.label).join('; ')}.` : q.kind === 'pick' ? q.options.map((x) => `- ${x}`).join('\n') : q.kind === 'text' && q.hint ? `Form of the answer: ${q.hint}.` : q.kind === 'num' && q.unit ? `Unit: ${q.unit}.` : '';
  return [said, form].filter(Boolean).join('\n\n');
}

/** The question in a line or two: what is asked, without the choices or the lines to pick from. */
export function inShort(q) {
  const ask = typeof q.ask === 'string' ? q.ask : q.ask?.rows ? grid(q.ask.rows) : '';
  if (['flaw', 'next', 'order'].includes(q.kind)) return `${{ flaw: 'Which line is wrong, if any?', next: 'Which line comes next?', order: 'Put the proof in order.' }[q.kind]} ${q.claim}`;
  if (q.kind === 'cards') return `Pick ${['', 'one matrix', 'two matrices', 'three matrices', 'four matrices'][q.k]}, in order, to take ${q.starts.map((x) => at(x)).join(' and ')} to ${q.goals.map((x) => at(x)).join(' and ')}.`;
  return (['pick', 'num', 'nums', 'text'].includes(q.kind) && [ask, q.say ? `${q.say} …` : ''].filter(Boolean).join(' ')) || asked(q);
}

const number = (x, near) => exact(x, near ?? 1e-6);
function answerOf(q) {
  if (q.kind === 'num') return `${number(q.answer, q.near)}${q.unit ? ` ${q.unit}` : ''}`;
  if (q.kind === 'nums') return q.fields.map((f) => `${f.label}: ${number(f.answer, f.near)}`).join('; ');
  if (q.kind === 'pick') return q.options[q.right];
  if (q.kind === 'text') return String(q.answer);
  if (q.kind === 'flaw') return q.bad < 0 ? 'every line holds' : `line ${q.bad + 1}: ${q.because[q.right]}`;
  if (q.kind === 'next') return q.opts[q.right];
  if (q.kind === 'order') return `the proof reads\n${listed(q.lines)}`;
  if (q.kind === 'forge') return grid(q.m);
  if (q.kind === 'aim') return `${[...new Set(q.answers.map((a) => Math.round(a)))].join('° or ')}°${q.bearingOnly ? '' : `, ${Math.round(q.range * 10) / 10} away`}`;
  if (q.kind === 'bet') return q.edge < 0 ? 'pass, it loses on average' : 'worth taking, with a modest part of the money';
  return '';
}
function givenOf(q, g) {
  if (q.kind === 'num') return number(g);
  if (q.kind === 'nums') return q.fields.map((f, i) => `${f.label}: ${typeof g[i] === 'number' ? number(g[i]) : g[i]}`).join('; ');
  if (q.kind === 'pick') return q.options[g];
  if (q.kind === 'next') return q.opts[g];
  if (q.kind === 'flaw') return g.line < 0 ? 'every line holds' : `line ${g.line + 1}: ${q.because[g.because]}`;
  if (q.kind === 'order') return `this order\n${listed(g.map((n) => q.lines[n]))}`;
  if (q.kind === 'forge') return Array.isArray(g) ? grid(g) : JSON.stringify(g);
  if (q.kind === 'cards') return `${g.map((i) => grid(q.cards[i])).join(', then ')}`;
  if (q.kind === 'bet') return g ? `stake ${Math.round(g * 100)}% of my money` : 'pass';
  if (q.kind === 'aim') return `${g.angle}°${q.bearingOnly ? '' : `, ${g.range} away`}`;
  return typeof g === 'string' ? g : JSON.stringify(g);
}

/** A lesson as text. where: { subject, chapter }, now: { beat (from 0), sliders: [[label, value]] }. */
export function lessonForAI(lesson, where, now) {
  return `${[
    'I\'m watching a short animated lesson in Overlearn, a practice app for maths and computer science. Please help me understand it.',
    ...lessonNow(lesson, where, now, 'Each step has a moving picture, which you can\'t see. Work out from the words what it shows, and ask me if you need to know.'),
    '## How to help me\n\nStart with one short question: is there a step I don\'t follow, do I want the whole idea told another way, or do I want to go deeper? Then wait for my reply.\n- If I\'m stuck: explain that step with the smallest example that shows it, one idea at a time, and check with a question that I have it.\n- If I want to go deeper: prove what the lesson only shows, say what breaks without each assumption and where it is used, and then give me a problem to try.\n- If something in the lesson looks wrong to you, say so and show why.\nWrite maths in LaTeX.',
  ].join('\n\n')}\n`;
}
/** Only the facts: what the lesson is, what it says, and where the learner is. */
export function lessonNow(lesson, where, now, note = 'Each step has a moving picture, which you can\'t see.') {
  const last = now.beat === lesson.beats.length - 1, sliders = last && now.sliders?.length ? `\nThe sliders under the picture stand at: ${now.sliders.map(([l, x]) => `${l} = ${x}`).join(', ')}.` : '';
  return [
    `Lesson: ${lesson.title}${where.subject ? `\nTopic: ${[where.subject, where.chapter].filter((x, i, a) => x && a.indexOf(x) === i).join(' > ')}` : ''}`,
    `## What the lesson says, step by step\n\n${note}\n\n${listed(lesson.beats.map((b) => b.say))}`,
    `## Where I am\n\nI'm at step ${now.beat + 1} of ${lesson.beats.length}.${sliders}`,
  ];
}

/**
 * The whole text. where: { subject, chapter, skill, rating (mine), last (earlier results here, 1 right, 0 wrong) }.
 * state: { done, given (null when it was only shown), right, hints (how many worked steps were seen) }.
 */
export function forAI(q, where, state) {
  const out = ['I\'m working on this problem in Overlearn, a practice app for maths and computer science. Please help me with it.', ...problemNow(q, where, state)], { done } = state;
  out.push(`## How to help me\n\nStart with one short question: am I stuck, do I want ${done ? 'another explanation' : 'a hint'}, or do I want to go deeper? Then wait for my reply.\n- If I'm stuck: find the exact step where I lose the thread. Take one idea at a time with small numbers, and let me do the next step myself.\n- If I want to go deeper: show why the method works, what breaks without each assumption, where it is used, and then give me a harder problem of the same kind.\n- Check your own working. If you disagree with the site, say so and show why.\nWrite maths in LaTeX.`);
  return `${out.join('\n\n')}\n`;
}
/** Only the facts: the problem, and where the learner stands with it. */
export function problemNow(q, where, state) {
  const picture = described(q.show), { done, given, right, hints = 0 } = state, last = where.last ?? [], out = [];
  out.push(`Topic: ${[where.subject, where.chapter, where.skill].filter((x, i, a) => x && a.indexOf(x) === i).join(' > ')}\nLevel: ${q.rating}. My rating in this subject: ${where.rating}. (About 1000 is a first step, 2000 is hard.)${last.length > 1 ? `\nMy last ${last.length} tries at this skill: ${last.map((x) => (x > 0 ? 'right' : 'wrong')).join(', ')}.` : ''}`);
  out.push(`## The problem\n\n${asked(q)}${picture ? `\n\n${picture}` : ''}`);
  if (!done) out.push(`## Where I am\n\nI haven't answered yet, so don't tell me the answer unless I ask for it.${hints ? ` I've seen these hints:\n\n${listed(q.steps.slice(0, hints))}` : ''}`);
  else {
    const answer = answerOf(q);
    out.push(`## Where I am\n\n${given === null || given === undefined ? 'I asked to see the solution.' : `My answer: ${givenOf(q, given)}\nThat was ${right ? 'right' : 'wrong'}.`}${answer && !right ? `\nThe right answer: ${answer}` : ''}`);
    out.push(`## The site's solution\n\n${listed(q.steps)}`);
  }
  return out;
}
