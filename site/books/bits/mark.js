// Puts backticks round code in a sentence: instructions, registers, C expressions, type names and byte sequences.
// Text already in backticks or between dollar signs is left alone, and so are single 0x and 0b numbers, which the app sets itself.
const REG = '(?:[re](?:ax|bx|cx|dx|si|di|bp|sp|ip)|r(?:8|9|1[0-5])[dwb]?|[abcd][lhx]|[sd]il|[xw](?:[12]?\\d|30|zr)|xmm\\d+|sp|lr)';
const OPS = '(?:movabs|movzx|movsxd?|movz|movk|movn|mov|lea|add|adds|sub|subs|and|or|xor|not|neg|negs|shl|shr|sar|sal|rol|ror|lsl|lsr|asr|imul|mul|cmp|cmn|test|tst|push|pop|uxt[bhw]|sxt[bhw]|ldrsw|ldr[bh]?|str[bh]?|ldp|stp|adrp?|cbn?z|tbn?z|csel|cset|eor|orr|ubfx|sbfx|bfi|madd|msub|bic|j\\w{1,2}|b\\.\\w\\w|set\\w{1,2}|call|bl)';
const FIRST = `(?:${REG}(?!\\w)|(?:[dq]?word ptr |byte ptr )?\\[[^\\]\`$]*\\]!?)`, ARG = `(?:${FIRST}|(?:lsl )?[-−#]*(?:0x[\\da-fA-F]+|\\d+)|(?:eq|ne|l[eto]|g[et]|h[is]|:lo12:\\w+)(?!\\w))`;
const ATOM = '(?:[~(−-]*(?:0x[\\da-fA-F]+|\\d+|(?!(?:and|the|[Ss]o|top|bottom|half|of|or|is|with|by|each)(?!\\w))[A-Za-z_]\\w*)\\)*)', BITOP = '(?:&|\\||\\^|<<|>>)', ANYOP = `(?:${BITOP}|[+−×-])`;
const PARTS = [
  `(?:[\\da-f]{2})(?: [\\da-f]{2})+(?![\\da-f]*\\w)`, // byte sequence
  `[01]{2,}(?: [01]{2,})+(?!\\w)`, // bits in groups
  `${OPS} ${FIRST}(?:, ${ARG})+(?!\\w)`, // instruction
  `(?:${ATOM} ${ANYOP} )*${ATOM} ${BITOP} ${ATOM}(?: ${ANYOP} ${ATOM})*`, // C expression with a bit operator
  `${BITOP} [0F](?!\\w)`,
  `\\[${REG}[^\\]\`$]*\\]`,
  `~\\(?[a-zA-Z0]\\w*\\)?`,
  `(?:xxd|hexdump|od|objdump|gcc)(?: -\\w[\\w-]*(?:\\w*\\d+)?)+(?!\\w)`,
  `x/\\d*[bhwg][xds](?!\\w)`,
  `[pq] \\+ [\\dijkn]+(?!\\w)`,
  `(?:u?int(?:8|16|32|64)_t|size_t|(?:int|char|void|long) \\*+)(?!\\w)`,
  `(?:O|PROT|MAP|CLONE|S|AT|E)_[A-Z]+(?!\\w)`,
  `(?:movzx|movsx|movsxd|bswap|uxt[bhw]|sxt[bhw]|ldrsw|adrp|cbz|cbnz|tbz|tbnz|csel|cset|ccmp|idiv|cdqe?|cqo|comisd|cvtt?s[id]2s[di]|movz|movk|chmod|umask|ntohl|htonl|hexdump|gdb|objdump|xxd|memcpy|memmove|strcpy|strlen|endbr64|syscall|j(?:n?[abglez]e?|n?[szoc]))(?!\\w)`,
  `${REG}(?!\\w)`,
];
const RE = new RegExp(`(?<![\\w.$\`~])(?:${PARTS.map((p) => `(${p})`).join('|')})`, 'g');
/** Drops a bracket at either end that has no partner. */
const trim = (s) => { let a = 0, b = s.length; for (;;) { let n = 0, low = 0; for (const c of s.slice(a, b)) { if (c === '(') n++; if (c === ')') n--; low = Math.min(low, n); } if (low < 0 && s[b - 1] === ')') b--; else if (n > 0 && s[a] === '(') a++; else return [a, b]; } };
const one = (s) => s.split(/(`[^`]*`|\$[^$]*\$)/).map((part, i) => (i % 2 ? part : part.replace(RE, (m) => {
  if (/^(?:be|ad|ed|fa)(?: (?:be|ad|ed|fa))*$/.test(m)) return m;
  const [a, b] = trim(m); return `${m.slice(0, a)}\`${m.slice(a, b).replace(/−/g, '-')}\`${m.slice(b)}`;
}))).join('').replace(/`((?:[^`])*)`/g, (m, x) => `\`${x.replace(/−/g, '-')}\``);
export const mark = (s) => (typeof s === 'string' ? one(s) : s);
const KEYS = ['steps', 'options', 'lines', 'because'];
const problem = (q) => { if (!q) return q; const out = { ...q, ask: mark(q.ask) }; if (q.claim) out.claim = mark(q.claim); if (q.hint) out.hint = mark(q.hint); for (const k of KEYS) if (q[k]) out[k] = q[k].map(mark); return out; };
/** A chapter whose problems come out marked. */
export const marked = (ch) => ({ ...ch, skills: ch.skills.map((s) => ({ ...s, rungs: s.rungs.map(([a, b, f, ...more]) => [a, b, (...x) => problem(f(...x)), ...more]) })) });
