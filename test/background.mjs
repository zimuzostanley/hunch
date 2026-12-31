// A phone tab is allowed to disappear at any time after the upload.
import { chromium } from 'playwright';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { serve } from '../tools/local.mjs';

const { server, token } = serve();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const home = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage({ viewport:{width:375,height:812}, isMobile:true, hasTouch:true });
  const errors = [], sent = [], stopped = [], pending = new Map();
  page.setDefaultTimeout(12000);
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/api\.anthropic\.com|api\.openai\.com|generativelanguage/, route => {
    errors.push('Paid request');
    return route.abort();
  });
  await page.route('**/ask-local/*', async route => {
    const req = route.request(), data = req.postDataJSON(), { job } = data;
    assert.equal(req.headers()['x-overlearn'], token);
    if (req.url().endsWith('/answer')) {
      assert.match(job, /^[a-f0-9]{48}$/);
      assert.equal(pending.has(job), false);
      sent.push(job);
      pending.set(job, { polls:0, lesson:data.lesson });
      if (sent.length === 2) return route.abort(); // lost acknowledgement
      return route.fulfill({status:202, json:{pending:true}});
    }
    assert.deepEqual(Object.keys(data), ['job']);
    if (req.url().endsWith('/cancel')) {
      stopped.push(job);
      return route.fulfill({json:{stopped:true}});
    }
    const task = pending.get(job);
    assert.ok(task);
    if (++task.polls === 1 || sent.length === 3) return route.abort();
    const step = {heading:'A question',body:'An example.',question:'What is in your control?',choices:['Your judgment','The weather'],answer:0,why:'Your judgment is yours.'};
    const text = task.lesson ? JSON.stringify({title:'Stoicism',steps:[step,step,step]}) : 'Recovered answer ' + sent.length;
    return route.fulfill({json:{text}});
  });
  await page.goto(home+'/#connect='+token);
  await page.waitForSelector('.work');
  await page.evaluate(()=>localStorage.setItem('overlearn-ai',JSON.stringify({company:'codex',keys:{},models:{},lists:{}})));
  await page.reload();
  await page.click('#chats');
  await page.getByRole('button',{name:'New chat',exact:true}).click();
  const field = page.locator('#ask-words');
  async function twice(selector) {
    const target = page.locator(selector);
    const before = stopped.length;
    const box = await target.boundingBox();
    const tap = () => page.touchscreen.tap(box.x + box.width/2, box.y + box.height/2);
    const polling = page.waitForRequest('**/ask-local/result');
    await tap();
    assert.ok(await target.isDisabled());
    await tap();
    await polling;
    assert.equal(stopped.length, before);
  }
  await field.fill('What is a basis?');
  await twice('.composer button[type=submit]');
  await page.reload();
  await page.getByText('Recovered answer 1',{exact:true}).waitFor();
  await page.reload();
  await page.getByText('Recovered answer 1',{exact:true}).waitFor();
  assert.equal(sent.length,1);
  await field.fill('One more example');
  await field.press('Enter');
  await page.getByText('Recovered answer 2',{exact:true}).waitFor();
  await field.fill('Stop this one');
  await twice('.composer button[type=submit]');
  const cancel = page.waitForRequest('**/ask-local/cancel');
  await page.tap('.composer [title=Stop]');
  await cancel;
  await page.waitForSelector('.trouble');
  assert.deepEqual(stopped,[sent[2]]);
  await page.reload();
  await page.waitForSelector('.again');
  await page.goto(home+'/?course=1#my-lessons');
  await page.fill('.lesson-prompt textarea','Stoicism');
  await twice('.lesson-prompt button[type=submit]');
  assert.equal(await page.locator('.lesson-prompt .icon-stop').count(), 0);
  await page.reload();
  await page.waitForSelector('.bookrow a:has-text("Stoicism")');
  await page.tap('.bookrow a');
  await page.waitForSelector('.personal-study .ask-ai');
  assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('pending-answer/'))),[]);
  assert.equal(sent.length,4);
  assert.deepEqual(stopped,[sent[2]]);
  assert.deepEqual(errors,[]);
  assert.deepEqual(await page.evaluate(()=>Object.keys(sessionStorage).filter(k=>k.startsWith('pending-answer/'))),[]);
  console.log('Phone double taps, lost upload acknowledgement, dropped reads, reloads, explicit Stop and lesson recovery passed');
} finally {
  await browser.close();
  server.close();
}
