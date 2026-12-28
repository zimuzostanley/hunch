// Writing by hand, as strokes. A stroke is a flat list: x, y, width, x, y, width, … in pixels of the page it was written on.
// The same few functions draw it on the sheet, in the conversation, and for an AI to read.
export const GRID = 28;
const boxes = new WeakMap();
/** Where a stroke is: [left, top, right, bottom], its thickness included. */
export function boxOf(s) {
  let b = boxes.get(s); if (b) return b; b = [Infinity, Infinity, -Infinity, -Infinity];
  for (let i = 0; i < s.length; i += 3) { const r = s[i + 2] / 2; b[0] = Math.min(b[0], s[i] - r); b[1] = Math.min(b[1], s[i + 1] - r); b[2] = Math.max(b[2], s[i] + r); b[3] = Math.max(b[3], s[i + 1] + r); }
  boxes.set(s, b); return b;
}
export const bounds = (ink) => ink.map(boxOf).reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])], [Infinity, Infinity, -Infinity, -Infinity]);

const mid = (s, i) => [(s[i - 3] + s[i]) / 2, (s[i - 2] + s[i + 1]) / 2];
/** The part of a stroke that the point at i (an index into the list) settles: a curve through the point before it. It never changes later, so ink can go down as the pen moves. */
export function piece(c, s, i) {
  c.beginPath(); if (i === 0) { c.arc(s[0], s[1], s[2] / 2, 0, 7); c.fill(); return; }
  const to = mid(s, i); c.lineWidth = s[i - 1]; if (i === 3) c.moveTo(s[0], s[1]); else c.moveTo(...mid(s, i - 3)); if (i === 3) c.lineTo(...to); else c.quadraticCurveTo(s[i - 3], s[i - 2], ...to); c.stroke();
}
/** The last half step, once the pen is up. */
export function finish(c, s) { const n = s.length; if (n < 6) return; c.beginPath(); c.lineWidth = s[n - 1]; c.moveTo(...mid(s, n - 3)); c.lineTo(s[n - 3], s[n - 2]); c.stroke(); }
export function draw(c, ink, colour, top = -Infinity, bottom = Infinity) {
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = colour;
  for (const s of ink) { const b = boxOf(s); if (b[3] < top || b[1] > bottom) continue; for (let i = 0; i < s.length; i += 3) piece(c, s, i); finish(c, s); }
}
/** Whether a stroke passes within r of the line from a to b. */
export function touches(s, a, b, r) {
  const z = boxOf(s); if (Math.max(a[0], b[0]) + r < z[0] || Math.min(a[0], b[0]) - r > z[2] || Math.max(a[1], b[1]) + r < z[1] || Math.min(a[1], b[1]) - r > z[3]) return false;
  const near = (p, q, w) => { const dx = w[0] - q[0], dy = w[1] - q[1], n = dx * dx + dy * dy, t = n ? Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / n)) : 0; return Math.hypot(p[0] - q[0] - t * dx, p[1] - q[1] - t * dy); };
  const side = (p, q, w) => (q[0] - p[0]) * (w[1] - p[1]) - (q[1] - p[1]) * (w[0] - p[0]);
  for (let i = 0; i < s.length; i += 3) {
    const p = [s[i], s[i + 1]], reach = r + s[i + 2] / 2; if (near(p, a, b) <= reach) return true; if (!i) continue; const q = [s[i - 3], s[i - 2]];
    if (near(a, q, p) <= reach || near(b, q, p) <= reach || (side(a, b, p) * side(a, b, q) < 0 && side(q, p, a) * side(q, p, b) < 0)) return true;
  }
  return false;
}

/** Where to cut a long page into pictures: each up to `most` high, and cut where it goes through the least writing. */
export function cuts(ink, most) {
  const [, top, , bottom] = bounds(ink), out = []; let from = top;
  while (bottom - from > most) {
    let best = null; for (let y = from + most; y > from + most * 0.6; y -= 6) { const n = ink.filter((s) => { const b = boxOf(s); return b[1] < y && b[3] > y; }).length; if (!best || n < best[1]) best = [y, n]; if (!n) break; }
    out.push([from, best[0]]); from = best[0];
  }
  out.push([from, bottom]); return out;
}
// What the companies' models see without shrinking it, along the longer side.
const LONG = 1568, EDGE = 22;
/** The page for an AI to read: dark on white, without the squares, close to the writing, in one picture or more from the top down. */
export function pictures(ink) {
  const [left, , right] = bounds(ink), w = right - left + 2 * EDGE;
  return cuts(ink, Math.max(1000, w * 1.3)).map(([a, b]) => {
    const t = b - a + 2 * EDGE, k = Math.min(2, LONG / Math.max(w, t)), el = document.createElement('canvas'); el.width = Math.ceil(w * k); el.height = Math.ceil(t * k);
    const c = el.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, el.width, el.height); c.setTransform(k, 0, 0, k, (EDGE - left) * k, (EDGE - a) * k); draw(c, ink, '#111', a - EDGE, b + EDGE); return el.toDataURL('image/png');
  });
}
