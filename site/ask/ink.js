// A page written by hand: a list of strokes, and of prints for them to go over. A stroke is a flat list: x, y, width, x, y, width, … in pixels of the page it was written on.
// A print is a picture brought to the page, such as the question, a frame of a lesson or a photo: { print: its data address, x, y, w, h, about: what it shows, in words, auto?: it came by itself, photo?: the photo it was }.
// The same few functions draw it on the sheet, in the conversation, and for an AI to read.
export const GRID = 28;
export const isInk = Array.isArray, isPrint = (x) => !Array.isArray(x);
/** How wide a print is on a page of width w: whole squares, and no more than is good to read. */
export const span = (w) => Math.max(8, Math.min(20, Math.floor((w - GRID - 20) / GRID))) * GRID;
// Prints are dark in light mode too, as they are where they come from, so the ink over them is light.
// A photo of a bright page is the exception.
const LIGHT = '#f4f3ee', DARK = '#14171c', BOARD = '#0e1116', art = new WeakMap();
export const withArt = (p, picture) => { art.set(p, picture); return p; }, same = (p, q) => { if (art.has(p)) art.set(q, art.get(p)); return q; };
/** Reads in the pictures of a page that was kept. Until then a print is a plain dark sheet. */
export const load = (page) => Promise.all(page.filter((p) => isPrint(p) && !art.has(p)).map(async (p) => { const im = new Image(); im.src = p.print; try { await im.decode(); art.set(p, im); } catch (e) { console.warn('A print could not be read', e); } }));
const boxes = new WeakMap();
/** Where a stroke is: [left, top, right, bottom], its thickness included. */
export function boxOf(s) {
  if (isPrint(s)) return [s.x, s.y, s.x + s.w, s.y + s.h]; let b = boxes.get(s); if (b) return b; b = [Infinity, Infinity, -Infinity, -Infinity];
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
/** Draws ink in the page's colour beside the prints, and in what shows on them over them: never one on top of the other, so a line that grows bit by bit has no seams. */
export function over(c, prints, colour, ink) {
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = colour; if (!prints.length) { ink(); return; }
  c.save(); for (const p of prints) { c.beginPath(); c.rect(-1e5, -1e5, 2e5, 2e5); c.rect(p.x, p.y, p.w, p.h); c.clip('evenodd'); } ink(); c.restore();
  for (const [on, shows] of [[prints.filter((p) => !p.photo?.bright), LIGHT], [prints.filter((p) => p.photo?.bright), DARK]]) { if (!on.length) continue; c.save(); c.beginPath(); for (const p of on) c.rect(p.x, p.y, p.w, p.h); c.clip(); c.strokeStyle = c.fillStyle = shows; ink(); c.restore(); }
}
export function draw(c, page, colour, top = -Infinity, bottom = Infinity) {
  const seen = page.filter((s) => { const b = boxOf(s); return b[3] >= top && b[1] <= bottom; }), prints = seen.filter(isPrint), strokes = seen.filter(isInk); c.imageSmoothingQuality = 'high';
  for (const p of prints) { const a = art.get(p); if (a) c.drawImage(a, p.x, p.y, p.w, p.h); else { c.fillStyle = BOARD; c.fillRect(p.x, p.y, p.w, p.h); } c.strokeStyle = 'rgb(255 255 255/.12)'; c.lineWidth = 1; c.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1); }
  over(c, prints, colour, () => { for (const s of strokes) { for (let i = 0; i < s.length; i += 3) piece(c, s, i); finish(c, s); } });
}
/** The page with one print, given by its place in the list, put in another place [x, y, w]. What was written on it goes along. */
export function moved(page, at, [x, y, w]) {
  const p = page[at], f = w / p.w, on = (s) => { const [l, t, r, b] = boxOf(s), u = (l + r) / 2, v = (t + b) / 2; return u > p.x && u < p.x + p.w && v > p.y && v < p.y + p.h; };
  return page.map((s, i) => (i === at ? same(p, { ...p, x, y, w, h: p.h * f }) : isInk(s) && on(s) ? s.map((n, k) => Math.round((k % 3 === 0 ? x + (n - p.x) * f : k % 3 === 1 ? y + (n - p.y) * f : n * f) * 100) / 100) : s));
}
/** Whether a stroke passes within r of the line from a to b. */
export function touches(s, a, b, r) {
  if (isPrint(s)) return false; const z = boxOf(s); if (Math.max(a[0], b[0]) + r < z[0] || Math.min(a[0], b[0]) - r > z[2] || Math.max(a[1], b[1]) + r < z[1] || Math.min(a[1], b[1]) - r > z[3]) return false;
  const near = (p, q, w) => { const dx = w[0] - q[0], dy = w[1] - q[1], n = dx * dx + dy * dy, t = n ? Math.max(0, Math.min(1, ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / n)) : 0; return Math.hypot(p[0] - q[0] - t * dx, p[1] - q[1] - t * dy); };
  const side = (p, q, w) => (q[0] - p[0]) * (w[1] - p[1]) - (q[1] - p[1]) * (w[0] - p[0]);
  for (let i = 0; i < s.length; i += 3) {
    const p = [s[i], s[i + 1]], reach = r + s[i + 2] / 2; if (near(p, a, b) <= reach) return true; if (!i) continue; const q = [s[i - 3], s[i - 2]];
    if (near(a, q, p) <= reach || near(b, q, p) <= reach || (side(a, b, p) * side(a, b, q) < 0 && side(q, p, a) * side(q, p, b) < 0)) return true;
  }
  return false;
}

/** Where to cut a long page into pictures: each up to `most` high, and cut where it goes through the least writing, and through a print only if there is no other way. */
export function cuts(ink, most) {
  const [, top, , bottom] = bounds(ink), out = []; let from = top;
  while (bottom - from > most) {
    let best = null; for (let y = from + most; y > from + most * 0.6; y -= 6) { const n = ink.reduce((k, s) => { const b = boxOf(s); return b[1] < y && b[3] > y ? k + (isPrint(s) ? 100 : 1) : k; }, 0); if (!best || n < best[1]) best = [y, n]; if (!n) break; }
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
    const c = el.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, el.width, el.height); c.setTransform(k, 0, 0, k, (EDGE - left) * k, (EDGE - a) * k); draw(c, ink, '#111', a - EDGE, b + EDGE); return ink.some((p) => p.photo) ? el.toDataURL('image/jpeg', 0.9) : el.toDataURL('image/png');
  });
}
