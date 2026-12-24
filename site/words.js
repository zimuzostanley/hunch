// Turning text into the words that search compares. The index builder and the search itself both use this, so they always agree.

const COMMANDS = new Map(Object.entries({ int: 'integral', iint: 'integral', oint: 'integral', sum: 'sum', prod: 'product', lim: 'limit', det: 'determinant', gcd: 'gcd', sqrt: 'root', zeta: 'zeta', Gamma: 'gamma', infty: 'infinity', binom: 'binomial' }));
/** Plain words out of text with $formulas$ in it. A formula gives up only the few signs that people have words for. */
export const plain = (text) => String(text).replace(/\$[^$]*\$/g, (f) => ` ${[...f.matchAll(/\\(?:text|mathrm|operatorname)\{([^}]*)\}|\\([A-Za-z]+)/g)].map((m) => m[1] ?? COMMANDS.get(m[2]) ?? '').join(' ')} `);

/** Lower case, no accents, split wherever a letter or digit ends. "C++" stays one word. */
export const wordsOf = (text) => plain(text).replaceAll('^', ' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\b[ld][’'](?=[a-z])/g, '').replace(/[’']s?(?![a-z])/g, '').replace(/[’']/g, '').match(/c\+\+|[\p{L}\p{N}]+/gu) ?? [];

const ODD = new Map(Object.entries({ matrices: 'matrix', vertices: 'vertex', indices: 'index', vertexes: 'vertex', halves: 'half', series: 'series', axes: 'axis', bases: 'basis', analyses: 'analysis', proofs: 'prove', proof: 'prove', proven: 'prove', maxima: 'maximum', minima: 'minimum', data: 'data', taught: 'teach', caches: 'cache', hypotheses: 'hypothesis' }));
/** One form for words that differ only in their ending: graph, graphs; prove, proves, proving. */
export function stem(word) {
  let w = ODD.get(word) ?? word;
  if (w.length > 3 && /[^su]s$/.test(w)) w = w.replace(/ies$/, 'y').replace(/(ss|sh|ch|x|zz)es$/, '$1').replace(/([^su])s$/, '$1');
  const cut = w.replace(/(ing|ed|ness)$/, '');
  if (cut !== w && cut.length > 2 && /[aeiouy]/.test(cut)) w = cut.replace(/([^aeiouls])\1$/, '$1');
  return w.length > 3 ? w.replace(/e$/, '') : w;
}

/** Words too common to say anything. A search made only of these still counts them. */
export const COMMON = new Set('a an and are as at be but by can do does for from has have how if in into is it its no not of on one or so than that the their them then there these they this to two up was what when where which who why will with you your'.split(' '));
/** Words people type around the thing they mean. They help to order what is found, but never hide it. */
export const FILLER = 'problem question exercise example lesson skill topic theorem practice practise learn train explain understand basics introduction'.split(' ');
