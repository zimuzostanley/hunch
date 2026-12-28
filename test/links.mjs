// node test/links.mjs [out dir]   Links and reloads in a real browser: the same question comes back, a second answer doesn't count, a changed one says so.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import assert from 'node:assert/strict';
const { chromium } = createRequire('/mnt/agent/overboard/package.json')('@playwright/test'), site = new URL('../site', import.meta.url).pathname, out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const TYPES = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', svg: 'image/svg+xml' };
const server = http.createServer((q, r) => { const p = new URL(q.url, 'http://x').pathname, f = site + (p === '/' ? '/index.html' : p); try { const b = fs.readFileSync(f); r.setHeader('content-type', TYPES[f.split('.').pop()] ?? 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const home = process.env.URL_LIVE ?? `http://localhost:${server.address().port}/`, browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const PROBLEM = '.work .field', text = (p) => p.evaluate(() => { const c = document.querySelector('.work .field').cloneNode(true); c.querySelectorAll('.top').forEach((x) => x.remove()); return c.textContent; });
const rated = (p) => p.evaluate(() => { const s = JSON.parse(localStorage.getItem('hunch-2') ?? '{}'); return JSON.stringify(s.subjects ?? {}); });
async function go(kind) {
  const phone = kind === 'phone', errors = [], open = async () => { const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1360, height: 820 }, isMobile: phone, hasTouch: phone, colorScheme: phone ? 'light' : 'dark' }); if (!phone) await ctx.grantPermissions(['clipboard-read', 'clipboard-write']); const p = await ctx.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', (e) => errors.push(e.message)); return p; };
  const p = await open(), shot = async (n, q = p) => { if (out) { await q.waitForTimeout(400); await q.screenshot({ path: `${out}/${kind}-${n}.png` }); } };
  for (const at of ['', '#practice-linear', '#skill-mental--add', '#skill-det', '#skill-order', '#skill-algorithms--two-sum'.replace('two-sum', 'x')]) {
    await p.goto(home + at); await p.reload(); await p.waitForSelector(PROBLEM + ', .subjects'); if (!await p.locator(PROBLEM).count()) continue;
    const url = p.url(), was = await text(p); assert.match(url, /\?q=/, at);
    await p.reload(); await p.waitForSelector(PROBLEM); assert.equal(await text(p), was, `${at}: a reload keeps it`); assert.equal(p.url(), url);
    const other = await open(); await other.goto(url); await other.waitForSelector(PROBLEM); assert.equal(await text(other), was, `${at}: another browser has the same`); await other.context().close();
  }
  await p.goto(`${home}#skill-mental--add`); await p.reload(); await p.waitForSelector(PROBLEM); await shot('question');
  const url = p.url(), was = await text(p), before = await rated(p);
  await p.click('.help button:has-text("Show me")'); await p.waitForSelector('.verdict'); const once = await rated(p); assert.notEqual(once, before, 'the first answer counts');
  await p.reload(); await p.waitForSelector(PROBLEM); assert.equal(await text(p), was); assert.ok(await p.locator('.help button:has-text("Next")').isVisible()); await shot('again');
  await p.click('.help button:has-text("Show me")'); await p.waitForSelector('.verdict'); assert.equal(await rated(p), once, 'the second does not'); assert.match(await p.textContent('.panel'), /answered this one before/); await shot('again-answered');
  await p.click('.panel .go'); await p.waitForFunction((u) => location.href !== u, url); assert.notEqual(await text(p), was, 'Next is a new one');
  // Back leaves; it doesn't walk through every question.
  await p.goto(`${home}#skills`); await p.waitForSelector('.subjects'); await p.evaluate(() => { location.hash = '#skill-det'; }); await p.waitForSelector(PROBLEM); for (let i = 0; i < 2; i++) { await p.click('.help button:has-text("Show me")'); await p.waitForSelector('.verdict'); await p.click('.panel .go'); await p.waitForSelector('.help'); }
  const third = await text(p); await p.goBack(); await p.waitForSelector('.subjects'); assert.match(p.url(), /#skills$/); await p.goForward(); await p.waitForSelector(PROBLEM); assert.equal(await text(p), third, 'forward finds it again');
  // Practice, pressed while practising, keeps the question.
  await p.goto(home); await p.reload(); await p.waitForSelector(PROBLEM); const kept = await text(p); await p.click('nav a[href="#practice"]'); await p.waitForTimeout(200); assert.equal(await text(p), kept); assert.match(p.url(), /\?q=/);
  await p.click('nav a[href="#skills"]'); await p.waitForSelector('.subjects'); await p.click('nav a[href="#practice"]'); await p.waitForSelector(PROBLEM); assert.equal(await text(p), kept, 'and so does going away and back');
  // One that has changed, and ones that make no sense.
  await p.goto(url.replace(/~\w+$/, '~zzzz')); await p.waitForSelector(PROBLEM); assert.match(await p.textContent('.top'), /has changed since/); await shot('changed');
  for (const bad of ['#skill-mental--add?q=99~zz~1', '#practice?q=', '#practice?q=nothing~1~2~3', '#practice?q=~~~', '#skill-mental--add?q=%E0~x', '#practice?q=algebra--nope~0~1~1']) { await p.goto('about:blank'); await p.goto(home + bad); await p.waitForSelector(PROBLEM).catch(() => { throw new Error(`${bad} shows nothing`); }); }
  if (!phone) {
    await p.goto(url); await p.waitForSelector(PROBLEM); await p.click('[aria-label="Share this question"]'); await p.waitForFunction(() => /Link copied/.test(document.querySelector('.top').textContent)); await shot('shared'); assert.equal(await p.evaluate(() => navigator.clipboard.readText()), url);
  }
  await p.goto(`${home}#lesson-algorithms-2`); await p.waitForSelector('.lesson, .subjects'); if (await p.locator('.lesson').count()) { assert.ok(await p.isVisible('[aria-label="Share this lesson"]')); await shot('lesson'); }
  assert.deepEqual(errors, []); await p.context().close(); console.log(kind, 'passes');
}
const r = await Promise.allSettled(['phone', 'desk'].map(go)); for (const x of r) if (x.status === 'rejected') { console.log('FAILED', x.reason.message, x.reason.stack.split('\n').find((l) => /links\.mjs/.test(l))); process.exitCode = 1; } await browser.close(); server.close();
