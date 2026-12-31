// The editor can disappear without losing the work it started.
import { chromium } from 'playwright';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { serve } from '../tools/local.mjs';

const { server, token } = serve();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const home = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({channel:'chrome'});
const step = {heading:'Example', body:'A short example.', question:'Which is even?', choices:['3','4'], answer:1, why:'4 is twice 2.'};
const lesson = title => JSON.stringify({title, steps:[step,step,step]});
try {
  const context = await browser.newContext({viewport:{width:320,height:730},hasTouch:true,isMobile:true});
  context.setDefaultTimeout(30000);
  const errors = [], uploads = [], cancelled = [];
  context.on('page', page => page.on('pageerror', e => errors.push(e.message)));
  const jobs = new Map();
  const legacy = 'a'.repeat(48);
  jobs.set(legacy, {name:'Original lesson', done:Promise.resolve()});
  await context.route('**/ask-local/*', async route => {
    const req = route.request(), data = req.postDataJSON(), {job} = data;
    assert.equal(req.headers()['x-overlearn'],token);
    if (req.url().endsWith('/answer')) {
      assert.ok(data.lesson);
      const [name] = data.messages[0].text.split('\n\n');
      assert.match(data.messages[0].text, /followUps/);
      const {promise,resolve} = Promise.withResolvers();
      jobs.set(job, {name,done:promise,resolve});
      uploads.push(job);
      return route.fulfill({status:202,json:{pending:true}});
    }
    assert.deepEqual(data, {job});
    const work = jobs.get(job);
    assert.ok(work);
    if (req.url().endsWith('/cancel')) {
      cancelled.push(job);
      work.resolve();
      return route.fulfill({json:{stopped:true}});
    }
    await work.done;
    await route.fulfill({json:{text:lesson(work.name)}}).catch(()=>{});
  });
  let apiCalls = 0;
  const api = Promise.withResolvers();
  await context.route(/api\.anthropic\.com|api\.openai\.com|generativelanguage/, async route => {
    const headers = {'access-control-allow-origin':'*','access-control-allow-headers':'*'};
    if (route.request().method()==='OPTIONS') return route.fulfill({status:204, headers});
    assert.match(route.request().postData(), /followUps/);
    apiCalls++;
    await api.promise;
    const chunks = [{type:'response.output_text.delta',delta:lesson('API lesson')},{type:'response.completed',response:{id:'r',output:[]}}];
    await route.fulfill({headers,contentType:'text/event-stream',body:chunks.map(x=>'data: '+JSON.stringify(x)+'\n\n').join('')});
  });
  let page = await context.newPage();
  await page.goto(home+'/#connect='+token);
  await page.waitForSelector('.work');
  await page.evaluate(id=>{
    localStorage.setItem('overlearn-ai',JSON.stringify({company:'codex',keys:{},models:{},lists:{}}));
    sessionStorage.setItem('pending-answer/lesson',JSON.stringify({id,slot:'lesson',provider:'codex',at:Date.now(),data:{q:'Original topic',refs:[]},resume:false}));
  }, legacy);
  const shelf = name => page.locator('.bookrow a').filter({hasText:name});
  const go = async hash => {
    await page.evaluate(hash=>{location.hash = hash;},hash);
    await page.waitForSelector(hash==='#my-lessons' ? '.lesson-prompt' : '.work');
  };
  const start = async q => {
    const read = page.waitForRequest('**/ask-local/result');
    await page.fill('.lesson-prompt textarea',q);
    await page.press('.lesson-prompt textarea','Enter');
    await read;
  };
  await page.goto(home+'/?legacy=1#my-lessons');
  await shelf('Original lesson').waitFor();
  assert.equal(uploads.length,0);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('pending-answer/lesson')),null);

  await start('A long topic on the history of mathematics');
  await go('#practice');
  await go('#my-lessons');
  await page.locator('.pending-lesson').waitFor();
  if (process.env.SHOTS) await page.screenshot({path:process.env.SHOTS+'/pending.png'});
  assert.ok(await page.evaluate(()=>document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth));
  await start('Second topic');
  await go('#practice');
  jobs.get(uploads[1]).resolve();
  await page.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('overlearn-lesson/')).length===2);
  assert.ok(await page.isVisible('.work'));
  await go('#my-lessons');
  await shelf('Second topic').waitFor();
  assert.equal(await page.locator('.pending-lesson').count(),1);
  await shelf('Original lesson').click();
  await page.waitForSelector('.personal-study');
  jobs.get(uploads[0]).resolve();
  await page.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('overlearn-lesson/')).length===3);
  assert.equal(await page.innerText('.personal-study h1'),'Original lesson');
  await page.click('.personal-study .ask-ai');
  await page.waitForSelector('#ask-words');
  assert.ok(await page.isHidden('.offers'), 'No generic questions for earlier lessons');
  await page.click('.tutor [aria-label="Close"]:visible');
  await page.waitForFunction(()=>!history.state?.asking);
  await go('#my-lessons');
  await shelf('history of mathematics').waitFor();
  await start('Cancelled topic');
  await go('#practice');
  await go('#my-lessons');
  const stopped = page.waitForRequest('**/ask-local/cancel');
  await page.click('[title="Cancel lesson"]');
  await stopped;
  await page.locator('.pending-lesson').waitFor({state:'detached'});
  assert.deepEqual(cancelled,[uploads[2]]);

  await start('Closed tab');
  assert.ok(!await page.evaluate(t=>JSON.stringify(localStorage).includes(t),token));
  await page.close();
  jobs.get(uploads[3]).resolve();
  page = await context.newPage();
  // A new loopback tab must still pair before it can read an existing job.
  await page.goto(home+'/#connect='+token);
  await page.waitForSelector('.work');
  await go('#my-lessons');
  await shelf('Closed tab').waitFor();
  assert.equal(await page.locator('.bookrow').count(),4);
  assert.equal(uploads.length,4);
  assert.equal(apiCalls,0);
  assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('pending-answer/'))),[]);

  await page.evaluate(()=>localStorage.setItem('overlearn-ai', JSON.stringify({company:'openai',keys:{openai:'test'},models:{openai:'test'},lists:{}})));
  await page.reload();
  const requested = page.waitForRequest('https://api.openai.com/**');
  await page.fill('.lesson-prompt textarea','API lesson');
  await page.press('.lesson-prompt textarea','Enter');
  await requested;
  await go('#practice');
  api.resolve();
  await page.waitForFunction(()=>Object.keys(localStorage).filter(k=>k.startsWith('overlearn-lesson/')).length===5);
  await go('#my-lessons');
  await shelf('API lesson').waitFor();
  assert.equal(apiCalls,1);

  // A full store must show a warning and a way to save the generated copy.
  await page.evaluate(()=>{
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key,value) {
      if (key.startsWith('overlearn-lesson/')) throw new DOMException('Full','QuotaExceededError');
      write.call(this,key,value);
    };
    window.restoreStorage = () => { Storage.prototype.setItem = write; };
  });
  await page.fill('.lesson-prompt textarea','A lesson with full storage');
  await page.press('.lesson-prompt textarea','Enter');
  await page.waitForSelector('.personal-study [aria-label="Retry save"]');
  assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('overlearn-lesson/')).length), 5);
  await page.evaluate(()=>window.restoreStorage());
  await page.click('.personal-study [aria-label="Retry save"]');
  await page.reload();
  await page.waitForSelector('.personal-study .ask-ai');
  assert.equal(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('overlearn-lesson/')).length), 6);
  assert.equal(apiCalls,2);
  assert.deepEqual(errors,[]);
  console.log('Original pending lesson, concurrent topics, navigation, cancellation, paired tab recovery API answers and full storage passed');
} finally {
  await browser.close();
  server.close();
}
