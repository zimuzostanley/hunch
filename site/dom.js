// The smallest pieces of the page: an element, and words with maths in them. Nothing here knows about problems, so a lesson can be shown on its own.
export function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === false || v === null) continue;
    if (k.startsWith('on')) el[k] = v; else if (k in el && k !== 'style') el[k] = v; else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(3).filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
/** A hyphen before a number is a minus sign, unless it's an option of a command, as in kill -9. */
export const minus = (t) => t.replace(/(?<!\b(?:kill|head|tail|nice|gzip|zip|ls|diff|git \w+)\s)(?<=[\s(\[{,=:+×÷·→≤≥<>|])-(?=\.?\d)/g, '−');
/** Numbers such as 0x7f3a, and code between backticks, stand in even-width type. */
const digits = (t) => t.split(/(`[^`]+`|\b0[xb][0-9a-fA-F_]+\b)/).map((x, i) => (i % 2 ? h('span', { class: x.length < 21 ? 'hexa whole' : 'hexa' }, x.replace(/`/g, '')) : minus(i ? x : ` ${x}`).slice(i ? 0 : 1))).filter((x) => x !== '');
/** Straight quotes become opening and closing ones. Maths and code between backticks keep theirs. */
export const quotes = (t) => (t.includes('"') ? t.split(/(\$[^$]*\$|`[^`]*`)/).map((x, i) => (i % 2 ? x : x.replace(/"/g, (_, at) => (/[\s([{–—/]/.test(at ? x[at - 1] : i ? 'x' : ' ') ? '“' : '”')))).join('') : t);
/** Text with $TeX$ in it, as nodes. */
export function tex(text) {
  const parts = quotes(String(text)).split('$');
  return parts.flatMap((part, i) => {
    if (!(i % 2)) return digits((i ? part.replace(TAIL, '') : part).replace(/([0-9a-f]{4}):(?=[0-9a-f]{4})/g, '$1:\u200b'));
    // A full stop or comma stays with the maths before it.
    const el = h('span', { class: 'tex' }), end = parts[i + 1]?.match(TAIL)?.[0]; try { globalThis.katex.render(airy(part), el, { throwOnError: false }); } catch { el.textContent = part; } if (end) el.append(end); return el;
  });
}
const TAIL = /^[.,;:?!)”]+(?=\s|$)/;
/** TeX never breaks a line inside \left( … \right). In a long formula the outer brackets become plain ones, so that it fits on a phone. */
export const loose = (t) => {
  if (t.length < 45 || !t.includes('\\left(') || t.includes('\\begin')) return t;
  let out = '', deep = 0;
  for (let i = 0; i < t.length; i++) {
    if (!deep && t.startsWith('\\left(', i)) {
      let open = 0, end = -1; for (const m of t.slice(i).matchAll(/\\(left|right)(?![a-zA-Z])/g)) { open += m[1] === 'left' ? 1 : -1; if (!open) { end = i + m.index; break; } }
      if (end > 0 && t.startsWith('\\right)', end)) {
        const inner = t.slice(i + 6, end), tall = /\\([dt]?frac|sum|int|prod|left|binom)(?![a-zA-Z])/.test(inner), power = /^\^(\{[^{}]*\}|\w)/.exec(t.slice(end + 7))?.[0] ?? '';
        out += `${tall ? '\\Bigl(' : '('}${inner}${tall ? '\\Bigr)' : ')'}${power}`; i = end + 6 + power.length; if (/^\s*(\\left)?\(/.test(t.slice(i + 1))) out += '\\allowbreak '; continue;
      }
    }
    if (t[i] === '\\') { out += t[i] + (t[++i] ?? ''); continue; }
    deep += { '{': 1, '}': -1 }[t[i]] ?? 0; out += t[i];
  }
  return out;
};
/** A long list may break after its commas. */
const airy = (raw) => { const t = loose(raw); if (t.length < 26 || t.includes('\\begin') || t.includes('\\left')) return t; let deep = 0, out = ''; for (let i = 0; i < t.length; i++) { if (t[i] === '\\') { out += t[i] + (t[++i] ?? ''); continue; } deep += { '{': 1, '}': -1 }[t[i]] ?? 0; out += t[i] === ',' && !deep ? ',\\allowbreak ' : t[i]; } return out; };

/** Something that may be too wide: its cut edge fades for as long as there is more that way. */
export function edged(el) {
  const see = () => el.classList.toggle('cut', el.scrollWidth - el.clientWidth - el.scrollLeft > 2);
  el.addEventListener('scroll', see, { passive: true }); new ResizeObserver(see).observe(el); return el;
}
export const scrolls = (...inside) => edged(h('div', { class: 'under scroll' }, ...inside));
