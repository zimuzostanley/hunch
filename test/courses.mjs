import { chromium } from 'playwright';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { serve } from '../tools/local.mjs';

const real = process.env.LIVE_LESSON === '1';
const { server, token } = serve();
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const home = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({channel:'chrome'});
try {
  for (const phone of real ? [true] : [true, false]) {
    const page = await browser.newPage({viewport:phone ? {width:375,height:812} : {width:1280,height:780},hasTouch:phone});
    page.setDefaultTimeout(15000);
    const errors = [], calls = [];
    page.on('pageerror',e => errors.push(e.message));
    if (!real) {
      await page.route('https://en.wikipedia.org/**',r=>r.fulfill({headers:{'access-control-allow-origin':'*'},json:{pages:[{key:'Stoicism', title:'Stoicism',excerpt:'A school of <b>philosophy</b>'}]}}));
      await page.route('**/ask-local/answer',r=>{
        const { lesson, messages } = r.request().postDataJSON();
        assert.equal(r.request().headers()['x-overlearn'],token);
        assert.ok(lesson);
        assert.match(messages[0].text,/school of philosophy/);
        assert.doesNotMatch(messages[0].text,/<b>/);
        calls.push(1);
        const step = { heading:'A question', body:'An example with $2 + 2$.', question:'What is in your control?', choices:['Your judgment','The weather'],answer:0,why:'Your judgment is yours.' };
        return r.fulfill({json:{text:JSON.stringify({title:'Stoicism',steps:[step,step,step]})}});
      });
    }
    const click = name=>page.getByRole('button',{name,exact:true}).click();
    const shot = async (n) => { if (process.env.SHOTS) await page.screenshot({path:process.env.SHOTS + '/course-'+n+'-'+phone+'.png'}); };
    await page.goto(home+'/#connect='+token);
    await page.waitForSelector('.ask-ai');
    await page.evaluate(()=>localStorage.setItem('overlearn-ai',JSON.stringify({company:'codex',keys:{},models:{},lists:{}})));
    await page.reload();
    await page.click('.ask-ai');
    await page.fill('#ask-words','Create a lesson on Stoicism');
    if (phone) await page.press('#ask-words','Enter');
    else await click('Make a lesson');
    await page.waitForSelector('.courses textarea');
    assert.equal(await page.inputValue('.courses textarea'),'Create a lesson on Stoicism');
    await page.fill('.courses textarea','Stoicism');
    await click('Search Wikipedia');
    await page.waitForSelector('.references input');
    await shot('new');
    await click('Create lesson');
    await page.waitForSelector('.preview, .courses [role=status]:not(:empty):not(:has-text("Writing"))',{timeout:180000});
    if (!await page.isVisible('.preview')) throw Error(await page.innerText('.courses [role=status]'));
    await shot('preview');
    await click('Save lesson');
    await page.waitForSelector('.personal-study .ask-ai');
    await page.reload();
    await page.waitForSelector('.personal-study .answers button');
    await page.locator('.answers button').last().click();
    assert.ok(await page.isVisible('.answers .correct'));
    await click('Next step');
    await page.reload();
    await page.waitForSelector('.course-step :text("Step 2 of")');
    assert.ok(await page.evaluate(()=>document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth));
    await page.click('.personal-study .ask-ai');
    await page.waitForSelector('#ask-words');
    await page.click('.tutor [aria-label="Close"]:visible');
    await page.click('.personal-study a[href="#my-lessons"]');
    await click('Remove');
    await click('Confirm removal');
    await page.reload();
    await page.waitForSelector('.shelf');
    assert.equal(await page.locator('.bookrow').count(),0);
    await page.click('#chats');
    await click('My lessons');
    await page.waitForSelector('.courses textarea');
    assert.deepEqual(errors,[]);
    if (!real) assert.equal(calls.length,1);
    console.log(phone?'phone':'desktop',real?'live Codex and Wikipedia':'simulated','lesson, practice, reload, Ask and removal passed');
    await page.close();
  }
} finally { server.close(); await browser.close(); }
