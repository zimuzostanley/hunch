// node test/chats.mjs [screenshot directory]   No credentials and no provider traffic.
import { chromium } from 'playwright';
import { once } from 'node:events';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { serve } from '../tools/local.mjs';

const out = process.argv[2];
if (out) await mkdir(out, { recursive: true });
const { server } = serve();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const home = process.env.URL_LIVE ?? 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch({ channel: 'chrome' });

async function check(phone) {
  const name = phone ? 'phone' : 'desktop', width = phone ? 390 : 1280, height = phone ? 790 : 820;
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: phone, isMobile: phone, colorScheme: phone ? 'light' : 'dark' });
  p.setDefaultTimeout(12000);
  const issues = [];
  p.on('pageerror', (e) => issues.push(e.stack));
  await p.route(/ask-local|api\.anthropic|api\.openai|generativelanguage/, (r) => { issues.push('Unexpected provider call'); return r.abort(); });
  const shot = async (id) => { if (out) await p.screenshot({ path: out + '/' + name + '-' + id + '.png' }); };
  const saved = p.locator('.history-list .row');
  const panel = p.locator('.tutor');
  const header = (label) => panel.locator('header button[aria-label="' + label + '"]');
  const back = () => phone ? p.goBack() : header('Back').click();
  const close = async () => {
    await header('Close').filter({ visible: true }).click();
    await panel.waitFor({ state: 'hidden' });
    await p.waitForFunction(() => !history.state?.asking);
  };
  try {
    await p.goto(home + '#skill-mental--multiply');
    await p.waitForSelector('.work .ask-ai');
    const location = p.url();
    if (phone) {
      await p.evaluate(() => document.fonts.ready);
      for (const w of [320, 360, 375, 430, 460, 540, width]) {
        await p.setViewportSize({ width: w, height });
        const fit = await p.evaluate(() => {
          const nav = document.querySelector('nav'), items = [...nav.children].map((x) => x.getBoundingClientRect());
          return nav.scrollWidth <= innerWidth && items.every((r, i) => r.right <= innerWidth && (!i || r.left >= items[i - 1].right));
        });
        assert.ok(fit, 'navigation fits ' + w);
      }
    }
    await p.click('#chats');
    await p.waitForSelector('.empty-chats');
    await shot('empty');
    await p.click('.empty-chats button');
    await p.waitForSelector('.tutor .why');
    await close();
    // Two independent threads, one of which lost its connection mid-answer.
    await p.evaluate(async () => {
      const store = await import('./ask/store.js');
      await store.ready;
      store.keep({ id: 'lesson linear-algebra/3', title: 'Everything two arrows can reach', link: '#lesson-linear-algebra-3', screen: 'Lesson',
        turns: [{ who: 'you', text: 'Why do the arrows line up?' }, { who: 'ai', said: ['These vectors are parallel.'] }] }, Date.now() - 86400000);
      store.keep({ id: 'example', title: 'Multiply two numbers', screen: 'Question',
        turns: [{ who: 'you', text: 'Can you show me the steps?' }] });
    });
    await p.click('#chats');
    await saved.first().waitFor();
    assert.equal(await saved.count(), 2);
    assert.match(await saved.first().innerText(), /Multiply/);
    await p.reload();
    await saved.first().waitFor();
    assert.equal(await saved.count(), 2);
    await shot('chats');
    await saved.first().click();
    await p.waitForSelector('.again [aria-label="Try again"] svg');
    await back();
    const search = p.getByRole('searchbox', { name: 'Search chats' });
    await search.fill('nothing matches');
    await p.waitForSelector('.nothing:visible');
    await search.fill('PARALLEL');
    assert.equal(await saved.count(), 1);
    await saved.first().click();
    await p.fill('#ask-words', 'Unsent follow-up');
    await header('AI settings').click();
    await p.waitForSelector('.tutor .why');
    await back();
    await p.waitForSelector('#ask-words');
    assert.equal(await p.inputValue('#ask-words'), 'Unsent follow-up');
    await p.reload();
    await p.waitForSelector('#ask-words');
    assert.equal(await p.inputValue('#ask-words'), 'Unsent follow-up');
    assert.equal(await p.textContent('.thread .words'), 'These vectors are parallel.');
    assert.equal(p.url(), location);
    assert.ok(!JSON.stringify(await p.evaluate(() => history.state)).includes('Unsent'));
    await shot('restored');
    await back();
    await saved.first().waitFor();
    await saved.first().click();
    assert.equal(await p.inputValue('#ask-words'), '');
    await back();
    await saved.first().waitFor();
    await p.click('.history-list li:first-child .tool');
    await p.click('.gone button');
    assert.equal(await saved.count(), 2);
    await close();
    await p.reload();
    await p.waitForSelector('.work .ask-ai');
    assert.ok(await panel.isHidden());
    assert.equal(p.url(), location);
    await p.click('nav [href="#skills"]');
    await p.waitForSelector('.subjects');
    await p.click('#chats');
    await saved.last().click();
    await p.reload();
    await p.waitForSelector('#ask-words');
    assert.equal(await p.inputValue('#ask-words'), 'Unsent follow-up');
    await header('Open the lesson').click();
    await p.waitForSelector('.lesson .ask-ai');
    assert.ok(p.url().endsWith('#lesson-linear-algebra-3'));
    assert.deepEqual(issues, []);
    console.log(name, 'navigation, search, draft isolation, reload, Back and original lesson pass');
  } catch (err) {
    await shot('failed');
    console.error(name, issues);
    throw err;
  } finally { await p.close(); }
}
try {
  for (const result of await Promise.allSettled([check(true), check(false)])) if (result.status === 'rejected') throw result.reason;
} finally { await browser.close(); server.close(); }
