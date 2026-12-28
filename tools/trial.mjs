// node tools/trial.mjs <out dir> [model] [from] [to]   Asks a real AI (through the claude command) what a learner might, about real problems and lessons, exactly as the Ask panel would. Writes the answers, and the pictures' code.
// node tools/trial.mjs <out dir> film   Puts those pictures in site/lessons/zztrial.js, for shoot.mjs to photograph. Not for publishing.
import { createRequire } from 'node:module'; import { execFile } from 'node:child_process'; import fs from 'node:fs';
const katex = createRequire(import.meta.url)('katex'); globalThis.document ??= { compatMode: 'CSS1Compat' };
const { SYSTEM, mend, parts, told } = await import('../site/ask/brief.js'), { look } = await import('../site/ask/check.js'), core = await import('../site/core.js'), { lessons, load, loadLessons } = await import('../site/books/index.js'), { lessonNow, problemNow } = await import('../site/share.js'), { typeset } = await import('../site/mathify.js');
const [out, model = 'claude-sonnet-5-6', from = 0, to = 99] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
if (model === 'film') {
  const films = fs.readdirSync(out).filter((f) => /^\d[\d.]*\.js$/.test(f)), body = films.map((f) => `'${f.slice(0, -3)}': (() => {\n${fs.readFileSync(`${out}/${f}`, 'utf8')}\n})(),`).join('\n');
  fs.writeFileSync(new URL('../site/lessons/zztrial.js', import.meta.url), `import { clamp, mix, during, ease } from './stage.js'; import { space } from './space.js';\nexport default {\n${body}\n};\n`); process.exit();
}
await load(core.addBook); await loadLessons();
let seed = 7; const dice = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const pick = (sub, word) => Object.values(core.skills).filter((k) => k.subject === sub && (!word || new RegExp(word, 'i').test(k.name + k.id))).map((k) => typeset(core.make(k.id, Math.min(1, k.rungs.length - 1), dice))).find((q) => ['num', 'pick', 'text', 'nums'].includes(q.kind) && typeof q.ask === 'string');
const lesson = (word) => Object.entries(lessons).find(([, L]) => new RegExp(word, 'i').test(L.title));
// [what it's about, whether it has been answered, what is said, one message after another]
const ASKS = [
  [['complex-analysis', 'maximum'], false, 'Give me the worked example.', 'The example is super confusing. Show clearer working, and also diagrams.'],
  [['complex-analysis', 'maximum'], false, 'Work this one out for me, all the steps.'],
  [['number-theory', ''], true, 'Explain the solution, one step at a time.'],
  [['linear', 'eigen'], false, 'Show me a worked example.'],
  [['linear', 'determinant'], false, 'I have no idea how to start.'],
  [['chance', 'bayes'], false, 'Is it about a half? I just want to check mine.'],
  [['algebra', 'chain|slope'], true, 'Why does that work?', 'Draw me a picture of it.'],
  [['mental', 'percent'], false, 'Is there a trick for this?'],
  [['number-theory', ''], true, 'Go deeper.'],
  [['bits', 'hex'], false, 'Draw me a picture of it.'],
  [['graphs', ''], true, 'Make something so I can see the algorithm run.'],
  [['statistics', ''], true, 'Explain it more simply.', 'Show me with sliders.'],
  [['signals', ''], true, 'Connect this to vectors for me, with a picture.'],
  [['complex-analysis', ''], true, 'Draw me a picture of it.'],
  [['topology', ''], true, 'I can’t picture this at all. In 3D please.'],
  [['finance', ''], false, 'Give me something to play with so I get it.'],
  ['span|reach', true, 'Now in 3D, with three arrows I can move.', 'Make the arrows start flat in one plane.'],
  ['eigen', true, 'Why should I care about these?'],
  ['fourier', true, 'Show me sines adding up to a square wave.'],
  ['integral|area', true, 'Draw how the sums turn into the area, let me choose how many bars.'],
  ['cache|memory', true, 'Draw me a picture of it.'],
  ['bell|normal|limit', true, 'Show me why averages of anything end up like this.'],
];
const asked = (messages) => (messages.length === 1 ? messages[0].text : `${messages.map((m) => `[${m.role === 'user' ? 'THEM' : 'YOU'}]\n${m.text}`).join('\n\n')}\n\n[YOU]`);
const ai = (messages) => new Promise((ok, no) => {
  const c = execFile('claude', ['-p', '--model', model, '--no-session-persistence', '--tools', '', '--output-format', 'json', '--system-prompt', SYSTEM], { maxBuffer: 1e8, timeout: 300000, cwd: out }, (e, o) => (e ? no(e) : ok(JSON.parse(o))));
  c.stdin.end(asked(messages));
});
function about(what, done) {
  if (!Array.isArray(what)) { const [key, L] = lesson(what); return [key, lessonNow(L, { subject: key }, { beat: 1, sliders: [] }).join('\n\n')]; }
  const q = pick(...what), k = core.skills[q.skill];
  return [q.skill, problemNow(q, { subject: core.subjects[k.subject], chapter: k.chapter, skill: k.name, rating: 1300, last: [1, 0] }, { done, given: null, right: false, hints: 0 }).join('\n\n')];
}
await Promise.all(ASKS.map(async ([what, done, ...says], i) => {
  const [name, screen] = about(what, done), turns = [], log = []; if (i < from || i >= to) return;
  for (const text of says) {
    turns.push({ who: 'you', text }); const messages = told(turns, screen), found = [];
    let a = await ai(messages), secs = a.duration_ms / 1000, cost = a.total_cost_usd, tries = 0, faults = []; const { words, code: first } = parts(a.result); let code = first;
    if (code !== null) for (tries = 1; ; tries++) {
      faults = look(code, katex); found.push(faults.map((f) => f.text)); if (!faults.length || tries === 3) break;
      messages.push({ role: 'assistant', text: a.result }, { role: 'user', text: mend(faults) }); a = await ai(messages); secs += a.duration_ms / 1000; cost += a.total_cost_usd; code = parts(a.result).code ?? code;
    }
    if (code !== null) fs.writeFileSync(`${out}/${i}${turns.length > 2 ? '.1' : ''}.js`, code);
    turns.push({ who: 'ai', text: words, ...(code !== null ? { picture: { title: 'x', code } } : {}) });
    log.push(`THEM: ${text}\nAI (${Math.round(secs)} s, $${cost.toFixed(3)}${tries ? `, picture in ${tries}${faults.length ? ' STILL WRONG' : ''}` : ''}): ${words}`); if (tries > 1) log.push(`  found: ${JSON.stringify(found)}`);
    console.log(i, name, `${Math.round(secs)} s $${cost.toFixed(3)}`, tries ? `picture, ${tries} tries ${faults.length ? `STILL WRONG ${JSON.stringify(faults)}` : ''}` : 'words');
  }
  fs.writeFileSync(`${out}/${i}.txt`, `# ${i} ${name}\n${screen}\n\n${log.join('\n\n')}\n`);
}));
