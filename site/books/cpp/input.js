// What std::cin does with a text, by the rules: skip white space, take what fits, leave the rest.
const WS = /\s/;
/** A stream over s. read('int' | 'char' | 'double' | 'string', old) returns what the variable holds afterwards. */
export function stream(s) {
  let i = 0; const st = { eof: false, fail: false };
  const self = {
    st, rest: () => s.slice(i), at: () => i, ok: () => !st.fail, clear() { st.eof = st.fail = false; },
    /** The sentry: false when the read never starts, so the variable is left alone. */
    sentry() { if (st.eof || st.fail) { st.fail = true; return false; } while (i < s.length && WS.test(s[i])) i++; if (i >= s.length) { st.eof = st.fail = true; return false; } return true; },
    read(type, old) {
      if (!self.sentry()) return old;
      if (type === 'char') return s[i++];
      if (type === 'string') { let t = ''; while (i < s.length && !WS.test(s[i])) t += s[i++]; if (i >= s.length) st.eof = true; return t; }
      const m = s.slice(i).match(type === 'int' ? /^[+-]?\d+/ : /^[+-]?(?:\d+\.?\d*|\.\d+)/); if (!m) { if (/^[+-]/.test(s.slice(i))) i++; if (i >= s.length) st.eof = true; st.fail = true; return 0; }
      i += m[0].length; if (i >= s.length) st.eof = true; return Number(m[0]);
    },
    getline(old, d = '\n') { if (st.eof || st.fail) { st.fail = true; return old; } let t = ''; for (;;) { if (i >= s.length) { st.eof = true; if (!t) st.fail = true; return t; } const c = s[i++]; if (c === d) return t; t += c; } },
    get() { if (st.eof || st.fail) { st.fail = true; return -1; } if (i >= s.length) { st.eof = st.fail = true; return -1; } return s[i++]; },
    ignore(n = 1, d) { for (let k = 0; k < n && i < s.length; k++) if (s[i++] === d) break; },
  };
  return self;
}
/** The input as a learner reads it: line ends shown as an arrow. */
export const shown = (s) => `\`${s.replace(/\n/g, '↵')}\`${s.includes('\n') ? ' (↵ ends a line)' : ''}`;
