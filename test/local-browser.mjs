// node test/local-browser.mjs   Browser side of the private copy. The programs
// are simulated at the HTTP boundary. test/local.test.js exercises the other side.
import { chromium } from 'playwright';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { LIVE } from '../site/ask/local.js';
import { serve } from '../tools/local.mjs';
import { SYSTEM, pictureIn } from '../site/ask/brief.js';

const browser = await chromium.launch({ channel: 'chrome' });
async function check(phone) {
  const { server, token } = serve(phone ? { allows: () => true } : null);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const home = 'http://127.0.0.1:' + server.address().port;
  const page = await browser.newPage({ viewport: phone ? { width: 375, height: 812 } : { width: 1280, height: 780 }, hasTouch: phone, isMobile: phone });
  const failures = [], calls = [];
  page.setDefaultTimeout(12000);
  page.on('pageerror', (e) => failures.push(e.message));
  await page.route(/api\.anthropic\.com|api\.openai\.com|generativelanguage/, (r) => { failures.push('Used a paid key'); return r.abort(); });
  let signed = false;
  await page.route('**/ask-local/*', async (route) => {
    const req = route.request(), { provider, messages } = req.postDataJSON();
    assert.equal(req.headers()['x-overlearn'], token);
    assert.equal(req.headers().origin, home);
    if (req.url().endsWith('/result')) return route.fulfill({ status:404, json:{ error:'No answer.' } });
    if (!messages) return signed ? route.fulfill({ json: { ready: true } }) : route.fulfill({ status: 400, json: { error: 'Run codex login.' } });
    calls.push({ provider, messages });
    const last = messages.at(-1).text;
    if (last.endsWith('Wait')) return route.abort();
    if (last.endsWith('Limit')) return route.fulfill({ status: 429, json: { error: 'Weekly usage limit.' } });
    const text = last.endsWith('Draw') ? 'A rotation.\n\n```picture\n' + pictureIn(SYSTEM) + '\n```' : 'Four is $2 + 2$.';
    await route.fulfill({ json: { text } });
  });
  try {
    await page.goto(home + (phone ? '/' : '/#connect=' + token));
    await page.waitForSelector('.ask-ai');
    assert.ok(!page.url().includes('#connect='));
    await page.evaluate(() => {
      localStorage.setItem('overlearn-ai', JSON.stringify({ keys: { claude: 'sk-ant-fake' } }));
      location.hash = '#lesson-linear-algebra-3';
    });
    await page.waitForSelector('.lesson .ask-ai');
    await page.reload();
    await page.click('.lesson .ask-ai');
    const pick = (name) => page.locator('.programs button', { hasText: name }).click();
    const settings = () => page.click('.tutor header [aria-label="AI settings"]');
    const checkHeading = async (provider) => {
      await page.waitForSelector('#ask-words');
      const header = page.locator('.tutor header');
      assert.equal(await header.locator('.heading').innerText(), await header.locator('.name').innerText());
      assert.equal(await header.locator('[aria-label="AI settings"]').getAttribute('title'), 'AI settings (' + provider + ')');
    };
    const send = async (text) => { await page.fill('#ask-words', text); await page.press('#ask-words', 'Enter'); };
    await pick('Codex');
    await page.waitForSelector('.programs .bad:has-text("codex login")');
    signed = true;
    await pick('Codex');
    await checkHeading('ChatGPT via Codex');
    await send('First');
    await page.waitForSelector('.words .katex');
    assert.equal(calls[0].provider, 'codex');
    assert.match(calls[0].messages[0].text, /^<screen>\nLesson: [\s\S]*<\/screen>\n\nFirst$/);
    await settings();
    assert.match(await page.innerText('.programs [aria-pressed=true]'), /Codex/);
    await pick('Claude Code');
    await checkHeading('Claude Code');
    await send('Draw');
    await page.frameLocator('iframe.player').locator('canvas').waitFor();
    assert.equal(calls[1].provider, 'claude-code');
    assert.equal(calls[1].messages[1].text, 'Four is $2 + 2$.');
    await send('Limit');
    await page.waitForSelector('.trouble:has-text("Weekly usage limit")');
    await page.click('.again [aria-label="AI settings"]');
    await pick('Codex');
    await checkHeading('ChatGPT via Codex');
    await send('Wait');
    await page.waitForSelector('.trouble:has-text("reach your computer")');
    await send('Again');
    await page.waitForSelector('.turn:last-child .words .katex');
    assert.equal(calls.at(-1).provider, 'codex');
    assert.deepEqual(calls.map((c) => c.messages.length), [1, 3, 5, 5, 5]);
    assert.ok(!JSON.stringify(calls).includes('sk-ant-fake'));
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('overlearn-ai')));
    assert.equal(saved.company, 'codex');
    assert.deepEqual(saved.keys, { claude: 'sk-ant-fake' });
    assert.deepEqual(failures, []);
    console.log(phone ? 'phone, private network' : 'desktop, private link', 'passes');
  } finally { await page.close(); server.close(); }
}
// Offer a Tailscale computer to an existing browser without ever contacting
// the real website or a peer. Even a valid link needs an explicit choice.
async function pairing() {
  const page = await browser.newPage(), calls = [], host = 'tutor.example.ts.net';
  await page.route('**/*', async (route) => {
    const req = route.request(), { pathname, origin } = new URL(req.url());
    if (origin === LIVE && pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Test</title>' });
    if (origin === LIVE && ['/ask/local.js','/ask/jobs.js'].includes(pathname)) return route.fulfill({ contentType: 'text/javascript', body: await readFile(new URL('../site' + pathname, import.meta.url)) });
    calls.push(req.url());
    return route.abort();
  });
  try {
    for (const link of ['other.example.com', 'sub.example.ts.net.evil.example', 'foo@example.ts.net', host]) {
      await page.goto(LIVE + '/?test=' + link + '#computer=' + link);
      const state = await page.evaluate(async () => {
        const app = await import('/ask/local.js');
        return [app.computer(), app.paired(), location.hash, localStorage.length];
      });
      assert.deepEqual(state, [link === host ? host : '', false, '', 0]);
    }
    assert.deepEqual(calls, []);
    assert.equal(await page.evaluate(async () => {
      const app = await import('/ask/local.js');
      app.disconnect();
      return app.access();
    }), false);
    console.log('setup links pass');
  } finally { await page.close(); }
}
try { await Promise.all([check(true), check(false), pairing()]); } finally { await browser.close(); }
