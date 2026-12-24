// "To 2 decimal places" belongs in a question only when the answer has to be rounded. When every answer comes out exactly,
// plain() takes the words away again, and with them the leeway in checking the answer.
// Whether it does is decided by `raw`, the value before any rounding, which dec() and nums() pass on. An answer without it keeps its words.
const PLACES = '(\\d) decimal places?', SAID = [
  new RegExp(` \\(Round [^()]*${PLACES}\\.?\\)`), new RegExp(` \\(${PLACES}\\)`), new RegExp(` Give (?:your answer|both|answers|\\$\\\\eta\\$) to ${PLACES}\\.`), new RegExp(`,? to ${PLACES}`),
];
const bare = ({ near, raw, ...f }) => f, kept = ({ raw, ...f }) => f;
/** q as it is shown, without the raw values. */
const asked = (q) => (q?.kind === 'num' ? kept(q) : q?.fields ? { ...q, fields: q.fields.map(kept) } : q);

export function plain(q) {
  const said = q?.ask.match(new RegExp(PLACES)); if (!said) return asked(q);
  const unit = 10 ** Math.min(3, Number(said[1])), rounded = q.kind === 'num' ? [q] : (q.fields ?? []).filter((f) => f.near);
  const exact = ({ raw }) => raw !== undefined && Math.abs(raw - Math.round(raw * unit) / unit) <= 1e-11 * Math.max(1, Math.abs(raw));
  if (!rounded.length || !rounded.every(exact)) return asked(q);
  const ask = q.ask.replace(SAID.find((x) => x.test(q.ask)) ?? '', ''); if (/decimal place/.test(ask)) return asked(q);
  // The steps say ≈ before a rounded number. Where that number is an answer, it is exact now.
  let steps = q.steps.join('\n'); for (const { answer } of rounded) { const at = new RegExp(`(?:≈|\\\\approx) ${String(answer).replace('.', '\\.').replace('-', '[-−]')}(?![\\d.]*\\d)`, 'g'); if (steps.match(at)?.length === 1) steps = steps.replace(at, (x) => x.replace(/≈|\\approx/, '=')); }
  return { ...(q.kind === 'num' ? bare(q) : { ...q, fields: q.fields.map(bare) }), ask, steps: steps.split('\n') };
}
