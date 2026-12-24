// Shared by the chapters from 7 on.
import { choices, int, num, pick, runs, sample, shuffle, spaced, text, whole } from './lib.js';
export const small = (c) => { const l = c.split('\n'); return l.length <= 16 && l.every((x) => x.length <= 46); };
export const main = (ls, top = '') => `${top ? `${top}\n` : ''}int main() {\n${[ls].flat().map((l) => `  ${l}`).join('\n')}\n}`;
export const up = (c) => c.toUpperCase();
export const letters = (r, n) => sample(r, [...'abcdefghkmnrstuvwxyz'], n);
/** A type that leaves a trace: its letter when made, the capital when destroyed. Told in words, compiled from here. */
export const P = `struct P {\n  char c;\n  P(char c) : c(c) { std::cout << c; }\n  P(const P &) = delete;\n  ~P() { std::cout << char(c - 32); }\n};`;
export const P_ASK = 'A `P` prints its small letter when it is made and the capital when it is destroyed. What is printed (C++17)?';
export const trace = (out, steps, code, more = {}) => (small(code) && out.length && out.length < 26 ? text(P_ASK, out, 'characters in order', [...steps, `Printed: ${out}`], code, { std: 17, runs: [[`${P}\n${code}`, out]], ...more }) : null);
/** A type that counts itself: T::made, T::gone. */
export const T = 'struct T {\n  int v = 0;\n  static inline int made = 0, gone = 0;\n  T() { ++made; }\n  T(int v) : v(v) { ++made; }\n  T(const T &o) : v(o.v) { ++made; }\n  ~T() { ++gone; }\n};';
/** Counts calls of operator new in a program of its own. */
export const NEWS = '#include <bits/stdc++.h>\nstatic int news = 0;\nvoid *operator new(std::size_t n) { ++news; return std::malloc(n); }\nvoid operator delete(void *p) noexcept { std::free(p); }\nvoid operator delete(void *p, std::size_t) noexcept { std::free(p); }';
/** A total built from lines, each with what it adds and why: [line, amount, reason]. */
export const total = (ask, start, s, steps, code, src, more = {}) => { const v = s.reduce((a, x) => a + x[1], start); return small(code) && num(ask, v, [...steps, ...s.map((x) => `\`${x[0]}\`: ${x[2]}.`).slice(0, 4), `In all ${v}.`], code, runs(17, src, v, more)); };
/** Options in random places, the right one among them. all: every option there is; at most four are shown. keep: options that must always be seen, as a missing one would tell that it is not the answer. */
export const verdict = (r, ask, all, right, steps, code, data, keep = []) => { const must = [...new Set([right, ...keep])], some = () => { const options = shuffle(r, [...must, ...sample(r, [...new Set(all)].filter((x) => !must.includes(x)), 4 - must.length)]); return { options, right: options.indexOf(right) }; }, c = keep.length ? some() : choices(r, right, all.filter((x) => x !== right), Math.min(4, all.length) - 1); return c && small(code) ? { kind: 'pick', ask, steps, show: { code }, data, ...c } : null; };
export { int, pick, spaced, whole };
