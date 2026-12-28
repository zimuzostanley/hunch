// A sharp picture of something on the page: its words, maths, drawings and canvases, drawn again on a canvas from where the browser put them.
// The page's own fonts are used, so nothing is fetched, and it works in the sealed box as well.
const clear = (c) => !c || c === 'none' || c === 'transparent' || /,\s*0\)$|\/\s*0\)$/.test(c);
const px = (s) => parseFloat(s) || 0;

/** k: pixels of the picture to one of the page. w: how much of its width to take. */
export function shot(root, k = 2, w = Infinity) {
  const at = root.getBoundingClientRect(), el = Object.assign(document.createElement('canvas'), { width: Math.round(Math.min(w, at.width) * k), height: Math.round(at.height * k) }), g = el.getContext('2d');
  g.setTransform(k, 0, 0, k, -at.left * k, -at.top * k);
  // What is only out of sight behind a chat is still wanted.
  const behind = getComputedStyle(root).visibility !== 'visible'; look(root, 1); return el;

  function look(x, o) {
    const s = getComputedStyle(x); if (s.display === 'none' || x.classList.contains('katex-mathml')) return; o *= Number(s.opacity); if (!o) return;
    const r = x.getBoundingClientRect(), seen = behind || s.visibility === 'visible'; g.save(); g.globalAlpha = o;
    if (seen && s.display !== 'contents') box(x, s);
    if (s.overflowX !== 'visible' && s.display !== 'inline' && s.display !== 'contents') { g.beginPath(); g.rect(r.left, r.top, r.width, r.height); g.clip(); }
    if (x.localName === 'svg') for (const c of x.children) drawing(c, o);
    else if (x.localName === 'canvas' || x.localName === 'img') { const w = x.naturalWidth ?? x.width, t = x.naturalHeight ?? x.height; if (seen && w && t) { const f = s.objectFit === 'contain' ? Math.min(r.width / w, r.height / t) : 0, a = f ? w * f : r.width, b = f ? t * f : r.height; g.drawImage(x, r.left + (r.width - a) / 2, r.top + (r.height - b) / 2, a, b); } }
    else { if (seen && s.display === 'list-item' && s.listStyleType !== 'none') bullet(x, s, r); for (const c of x.childNodes) if (c.nodeType === 1) look(c, o); else if (c.nodeType === 3 && seen) words(c, s); }
    g.restore();
  }
  function box(x, s) {
    const sides = ['Top', 'Right', 'Bottom', 'Left'].map((n) => [s[`border${n}Style`] === 'none' ? 0 : px(s[`border${n}Width`]), s[`border${n}Color`]]); if (clear(s.backgroundColor) && !sides.some(([w, c]) => w && !clear(c))) return;
    for (const r of x.getClientRects()) {
      const round = Math.min(px(s.borderTopLeftRadius), r.width / 2, r.height / 2), [t, e, b, l] = sides; if (!clear(s.backgroundColor)) { g.fillStyle = s.backgroundColor; g.beginPath(); g.roundRect(r.left, r.top, r.width, r.height, round); g.fill(); }
      if (round && t[0] && sides.every(([w, c]) => w === t[0] && c === t[1])) { g.strokeStyle = t[1]; g.lineWidth = t[0]; g.setLineDash([]); g.beginPath(); g.roundRect(r.left + t[0] / 2, r.top + t[0] / 2, r.width - t[0], r.height - t[0], round); g.stroke(); continue; }
      for (const [[w, c], ...a] of [[t, r.left, r.top, r.width, t[0]], [e, r.right - e[0], r.top, e[0], r.height], [b, r.left, r.bottom - b[0], r.width, b[0]], [l, r.left, r.top, l[0], r.height]]) if (w && !clear(c)) { g.fillStyle = c; g.fillRect(...a); }
    }
  }
  function letters(s) { g.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; }
  /** Each word where it stands. One that is broken over two lines goes letter by letter. */
  function words(node, s) {
    const text = node.data; if (!/\S/.test(text) || clear(s.color)) return; letters(s); g.fillStyle = s.color; const m = g.measureText('x'), up = m.fontBoundingBoxAscent, all = up + m.fontBoundingBoxDescent, range = document.createRange();
    const put = (from, to) => { range.setStart(node, from); range.setEnd(node, to); const rs = [...range.getClientRects()].filter((r) => r.width); if (!rs.length) return; if (rs.length > 1 && to - from > 1) { for (let i = from; i < to; i += text.codePointAt(i) > 0xffff ? 2 : 1) put(i, i + (text.codePointAt(i) > 0xffff ? 2 : 1)); return; } const r = rs[0], t = text.slice(from, to); g.fillText(s.textTransform === 'uppercase' ? t.toUpperCase() : t, r.left, r.top + (r.height - all) / 2 + up); };
    for (const w of text.matchAll(/\S+/g)) put(w.index, w.index + w[0].length);
  }
  function bullet(x, s, r) {
    letters(s); g.fillStyle = s.color; const m = g.measureText('x'), line = px(s.lineHeight) || px(s.fontSize) * 1.2, y = r.top + px(s.paddingTop) + (line - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
    if (s.listStyleType === 'decimal') { const t = `${[...x.parentNode.children].indexOf(x) + 1}.`; g.fillText(t, r.left - g.measureText(`${t} `).width, y); } else { const f = px(s.fontSize); g.beginPath(); g.arc(r.left - f * 0.62, y - f * 0.3, f * 0.17, 0, 7); g.fill(); }
  }
  /** One shape or word of an SVG drawing. */
  function drawing(x, o) {
    if (['defs', 'clipPath', 'title', 'desc', 'style'].includes(x.localName)) return; const s = getComputedStyle(x); if (s.display === 'none' || (!behind && s.visibility !== 'visible')) return; o *= Number(s.opacity); g.save();
    const base = x.getScreenCTM?.(), clip = /url\("?#([^")]+)/.exec(s.clipPath)?.[1], n = (a) => px(x.getAttribute(a)), P = new Path2D();
    const into = () => { if (base) g.transform(base.a, base.b, base.c, base.d, base.e, base.f); };
    if (clip) { g.save(); into(); const p = new Path2D(); for (const q of root.querySelector(`[id="${clip}"]`)?.children ?? []) { const v = (a) => px(q.getAttribute(a)); p.rect(v('x'), v('y'), v('width'), v('height')); } const m = g.getTransform(); g.restore(); const was = g.getTransform(); g.setTransform(m); g.clip(p); g.setTransform(was); }
    if (x.localName === 'g' || x.localName === 'svg') { for (const c of x.children) drawing(c, o); g.restore(); return; }
    into(); const ink = (paint, more) => { g.globalAlpha = o * Number(more); return !clear(paint); };
    if (x.localName === 'text' || x.localName === 'tspan') {
      letters(s); g.textAlign = { middle: 'center', end: 'right' }[s.textAnchor] ?? 'left'; g.textBaseline = { middle: 'middle', central: 'middle', hanging: 'hanging' }[s.dominantBaseline] ?? 'alphabetic';
      if (ink(s.stroke, s.strokeOpacity)) { g.strokeStyle = s.stroke; g.lineWidth = px(s.strokeWidth); g.lineJoin = 'round'; g.strokeText(x.textContent, n('x') + n('dx'), n('y') + n('dy')); } if (ink(s.fill, s.fillOpacity)) { g.fillStyle = s.fill; g.fillText(x.textContent, n('x') + n('dx'), n('y') + n('dy')); } g.restore(); return;
    }
    if (x.localName === 'path') P.addPath(new Path2D(x.getAttribute('d'))); else if (x.localName === 'line') { P.moveTo(n('x1'), n('y1')); P.lineTo(n('x2'), n('y2')); } else if (x.localName === 'rect') P.roundRect(n('x'), n('y'), n('width'), n('height'), n('rx')); else if (x.localName === 'circle') P.arc(n('cx'), n('cy'), n('r'), 0, 2 * Math.PI); else if (x.localName === 'ellipse') P.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, 2 * Math.PI);
    else if (/^poly/.test(x.localName)) { x.getAttribute('points').trim().split(/[\s,]+/).map(Number).forEach((v, i, all) => { if (i % 2) P[i === 1 ? 'moveTo' : 'lineTo'](all[i - 1], v); }); if (x.localName === 'polygon') P.closePath(); }
    if (x.localName !== 'line' && ink(s.fill, s.fillOpacity)) { g.fillStyle = s.fill; g.fill(P, s.fillRule); }
    if (ink(s.stroke, s.strokeOpacity) && px(s.strokeWidth)) { g.strokeStyle = s.stroke; g.lineWidth = px(s.strokeWidth); g.lineCap = s.strokeLinecap; g.lineJoin = s.strokeLinejoin; g.setLineDash(s.strokeDasharray === 'none' ? [] : s.strokeDasharray.split(/[\s,]+/).map(px)); g.stroke(P); }
    g.restore();
  }
}
