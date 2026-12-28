// node test/shot.mjs [out dir]   The pictures taken of questions and lessons (site/ask/shot.js), against what the browser itself shows: one of every kind of question and picture there is.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs';
const { chromium } = createRequire('/mnt/agent/overboard/package.json')('@playwright/test'), site = new URL('../site', import.meta.url).pathname, out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const TYPES = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json' }, server = http.createServer((q, r) => { const path = new URL(q.url, 'http://x').pathname; try { const b = fs.readFileSync(site + (path === '/' ? '/index.html' : path)); r.setHeader('content-type', TYPES[path === '/' ? 'html' : path.split('.').pop()] ?? 'x/y'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const core = await import('../site/core.js'), books = await import('../site/books/index.js'); await books.loadAll(core.addBook, () => {});
const kinds = {}; for (const k of Object.values(core.skills)) k.rungs.forEach((_, i) => { const q = core.make(k.id, i); (kinds[`${q.kind} ${q.show ? q.show.kind ?? Object.keys(q.show)[0] : '-'}`] ??= []).push(k.id); });
// Two of each kind, from far apart, and a few with much maths.
const ids = [...new Set([...Object.values(kinds).flatMap((l) => [l[0], l[Math.floor(l.length * 0.6)]]), ...Object.keys(core.skills).filter((_, i) => i % 97 === 5)])];
const films = Object.keys(books.lessons); const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const jobs = [...ids.map((id) => [`#skill-${id.replace('/', '--')}`, '.work .field']), ...films.filter((_, i) => i % 40 === 3).map((k) => [`#lesson-${k.replace('/', '-')}`, '.lesson .stagebox'])]; let worst = [], n = 0; console.log(jobs.length, 'to compare');
await Promise.all(Array.from({ length: 5 }, async (_, lane) => {
  const ctx = await browser.newContext({ viewport: { width: 760, height: 1900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }), p = await ctx.newPage(); p.on('pageerror', (e) => { console.log('ERROR', e.message); process.exitCode = 1; });
  for (let i = lane; i < jobs.length; i += 5) {
    const [link, what] = jobs[i]; if (i === lane) await p.goto(`http://localhost:${server.address().port}/${link}`); else await p.evaluate((l) => { document.querySelector('main').replaceChildren(); location.hash = l; }, link); try { await p.waitForSelector(what, { timeout: 8000 }); } catch { console.log('not there', link); process.exitCode = 1; continue; } await p.evaluate(() => document.fonts.ready); await p.evaluate(() => document.querySelector('.work .top')?.style.setProperty('visibility', 'hidden')); await p.waitForTimeout(120);
    const box = await p.locator(what).boundingBox(), shown = (await p.locator(what).screenshot({ animations: 'disabled' })).toString('base64');
    const [off, mine] = await p.evaluate(async ([what, shown]) => {
      const { shot } = await import('/ask/shot.js'), el = document.querySelector(what), c = shot(el, 2), im = new Image(); im.src = `data:image/png;base64,${shown}`; await im.decode(); const w = Math.min(c.width, im.width), t = Math.min(c.height, im.height), read = (x) => { const k = Object.assign(document.createElement('canvas'), { width: Math.floor(w / 2), height: Math.floor(t / 2) }), g = k.getContext('2d'); g.fillStyle = '#0e1116'; g.fillRect(0, 0, w, t); g.drawImage(x, 0, 0, w, t, 0, 0, k.width, k.height); return g.getImageData(0, 0, k.width, k.height).data; }, a = read(c), b = read(im), W = Math.floor(w / 2), T = Math.floor(t / 2);
      // A dot counts as wrong where nothing within two dots of it looks alike, in either picture: a line that rounds the other way is no fault, a word that is missing is.
      const lone = (x, y) => { let n = 0; for (let j = 2; j < T - 2; j++) for (let i = 2; i < W - 2; i++) { const p = (j * W + i) * 4; let best = 999; for (let v = -2; v < 3 && best > 130; v++) for (let u = -2; u < 3; u++) { const q = p + (v * W + u) * 4; best = Math.min(best, Math.abs(x[p] - y[q]) + Math.abs(x[p + 1] - y[q + 1]) + Math.abs(x[p + 2] - y[q + 2])); } if (best > 130) n++; } return n; }, bad = Math.max(lone(a, b), lone(b, a)); return [bad / (W * T), c.toDataURL()];
    }, [what, shown]); n++; worst.push([off, link]); if (off > 0.0025 && !process.exitCode) process.exitCode = 1;
    if (out) { const f = link.replace(/\W+/g, '_'); fs.writeFileSync(`${out}/${f}.shown.png`, Buffer.from(shown, 'base64')); fs.writeFileSync(`${out}/${f}.mine.png`, Buffer.from(mine.split(',')[1], 'base64')); }
  }
  await ctx.close();
}));
worst.sort((a, b) => b[0] - a[0]); console.log(`${n} compared, of ${Object.keys(kinds).length} kinds; ${worst.filter((x) => x[0] > 0.0025).length} differ. The furthest off:`); for (const [o, l] of worst.slice(0, 12)) console.log((o * 100).toFixed(3) + '%', l); await browser.close(); server.close();
