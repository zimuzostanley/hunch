import { chromium } from 'playwright';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { serve } from '../tools/local.mjs';

const { server } = serve();
server.listen(0,'127.0.0.1');
await once(server,'listening');
const home = process.env.URL_LIVE ?? 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const width of [320,390,1280]) {
    const page = await browser.newPage({ viewport: { width, height: 810 }, hasTouch: width<500, isMobile:width<500, colorScheme:width===1280?'dark':'light' });
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    page.setDefaultTimeout(12000);
    const shot = async id => {
      await page.waitForTimeout(220);
      assert.ok(await page.evaluate(()=>['main','nav','.tutor .thread:not([hidden])'].every(s=>{
        const el=document.querySelector(s); return !el || el.scrollWidth <= el.clientWidth;
      })));
      if (process.argv[2]) await page.screenshot({path:process.argv[2]+'/mix-'+width+'-'+id+'.png'});
    };
    await page.goto(home+'#practice'); await page.waitForSelector('.work');
    const current = await page.locator('.work').getAttribute('data-q');
    assert.deepEqual(await page.locator('nav :is(button,a)').evaluateAll(els=>els.map(el=>{
      const r=el.getBoundingClientRect();
      const svg = el.querySelector('svg[aria-hidden="true"]');
      if (!svg || svg.getBBox().width === 0 || svg.getBBox().height === 0) return null;
      const style = getComputedStyle(svg);
      if (style.width !== '22px' || style.height !== '22px' || style.stroke === 'none') return null;
      return el.title===el.getAttribute('aria-label') && r.width>=44 && r.height>=44 && !el.innerText.trim() ? el.title:null;
    })),['Practice','Skills','Progress','Chats','Settings']);
    await page.click('#key'); await page.waitForSelector('.mix-open'); await shot('settings');
    await page.click('.mix-open');
    await page.getByRole('button',{name:'Only Mental maths'}).click();
    await shot('single');
    assert.equal(await page.locator('.mix-list input:checked').count(),1);
    assert.equal(await page.locator('.mix-list input:checked').getAttribute('aria-disabled'),'true');
    assert.match(await page.locator('.mix-actions b').innerText(),/^1 of \d+ selected$/);
    await page.getByRole('checkbox',{name:'Mental maths'}).press('Space');
    assert.equal(await page.locator('.mix-list input:checked').count(),1);
    await page.getByRole('checkbox',{name:'Word problems'}).check();
    assert.equal(await page.locator('.mix-list input:checked').count(),2);
    await page.getByRole('checkbox',{name:'Word problems'}).uncheck();
    await page.reload(); await page.waitForSelector('.mix-list input:checked');
    assert.equal(await page.locator('.mix-list input:checked').count(),1);
    await page.click('.mix-actions [aria-label="Done"]'); await page.waitForSelector('.mix-open');
    await page.click('.tutor [aria-label="Close"]:visible');
    await page.waitForFunction(()=>!history.state?.asking);
    assert.equal(await page.locator('.work').getAttribute('data-q'),current);
    await page.click('nav [href="#skills"]');
    await page.click('.subjects [href="#subject-words"]');
    assert.equal(await page.isChecked('#mix'),false);
    await page.click('#mix'); assert.equal(await page.isChecked('#mix'),true);
    await page.click('.tools a');await page.waitForSelector('.work[data-s="words"] .practice-source');
    await page.click('.practice-source');await page.waitForSelector('#mix');
    await page.click('#mix');
    await page.click('nav [href="#practice"]');await page.waitForSelector('.work[data-s="mental"]');
    await page.click('nav [href="#skills"]');
    await page.click('.find [aria-label="Practice mix"]');
    await page.click('.mix-actions [aria-label="Select all"]');
    assert.equal(await page.locator('.mix-list input:not(:checked)').count(),0);
    await page.click('.mix-actions [aria-label="Done"]');
    await page.waitForFunction(()=>!history.state?.asking);
    await page.evaluate(()=>localStorage.setItem('overlearn-lesson/test', JSON.stringify({id:'test',title:'A Stoic walk',topic:'Stoicism',steps:[{heading:'What is in our power?'}]})));
    await page.fill('.find input','Stoicism');
    await page.waitForSelector('#found [href="#my-lessons/test"]');await shot('search');
    await page.fill('.find input','Unlistedtopicexample');
    await page.click('.found [href="#my-lessons"]');
    await page.waitForSelector('.courses textarea');
    assert.equal(await page.inputValue('.courses textarea'),'Unlistedtopicexample');
    assert.deepEqual(errors,[]);
    console.log(width,'icons, selection, restore, subject drill, personal search and creation passed');
    await page.close();
  }
  // Hold the one selected subject until after the learner taps Next.
  const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const {promise: held, resolve: release} = Promise.withResolvers();
  await page.route('**/books/bits.js', async route => { await held; await route.continue(); });
  await page.goto(home+'#practice', {waitUntil:'domcontentloaded'});
  await page.click('#key');
  await page.click('.mix-open');
  await page.getByRole('button',{name:'Only Binary, hex and memory'}).click();
  await page.click('.mix-actions [aria-label="Done"]');
  await page.click('.tutor [aria-label="Close"]:visible');
  await page.waitForFunction(()=>!history.state?.asking);
  await page.getByRole('button',{name:'Show me'}).click();
  await page.locator('.panel .go').click();
  await page.waitForSelector('main .wait', {timeout:5000});
  release();
  await page.waitForSelector('.work[data-s="bits"]');
  console.log('Next waits for the selected subject');
} finally { await browser.close(); server.close(); }
