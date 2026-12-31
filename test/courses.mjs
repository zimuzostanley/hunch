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
    const errors = [], calls = [], replies = [];
    let failOnce = !real;
    page.on('pageerror',e => errors.push(e.message));
    if (!real) {
      await page.route('https://en.wikipedia.org/**',r=>r.fulfill({headers:{'access-control-allow-origin':'*'},json:{pages:[{key:'Stoicism', title:'Stoicism',excerpt:'A school of <b>philosophy</b>'}]}}));
      await page.route('**/ask-local/answer',r=>{
        const { lesson, messages } = r.request().postDataJSON();
        assert.equal(r.request().headers()['x-overlearn'],token);
        if (!lesson) {
          replies.push(messages);
          return r.fulfill({json:{text:'Follow-up ' + replies.length}});
        }
        assert.match(messages[0].text,/school of philosophy/);
        assert.match(messages[0].text,/"followUps"/);
        assert.doesNotMatch(messages[0].text,/<b>/);
        calls.push(1);
        if (failOnce) {
          failOnce = false;
          return r.fulfill({json:{text:'Unexpected response'}});
        }
        const step = { heading:'A question', body:'An example with $2 + 2$.', question:'What is in your control?', choices:['Your judgment','The weather'],answer:0,why:'Your judgment is yours.' };
        const steps = [
          { ...step, followUps:['What did Stoics mean by judgment?', 'How would Epictetus handle bad weather?'] },
          { ...step, followUps:[] },
          { ...step, followUps:['How would a Stoic measure my progress?'] },
        ];
        return r.fulfill({json:{text:JSON.stringify({title:'Stoicism',steps})}});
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
    await page.fill('.courses textarea','');
    await shot('empty');
    assert.equal(await page.locator('.lesson-prompt textarea').getAttribute('placeholder'), 'Create a lesson');
    assert.ok(await page.getByRole('button',{name:'Create lesson'}).isDisabled());
    assert.ok(await page.isHidden('.wiki-search'));
    assert.equal(await page.locator('.courses .icon-stop').count(),0);
    await page.fill('.courses textarea','Stoicism');
    await page.press('.courses textarea','Shift+Enter');
    assert.equal(await page.inputValue('.courses textarea'),'Stoicism\n');
    await page.fill('.courses textarea','Stoicism');
    await shot('topic');
    if (!real) {
      const { promise, resolve } = Promise.withResolvers();
      await page.route('https://en.wikipedia.org/**', async route => {
        await promise;
        await route.abort();
      }, {times:1});
      await click('Search Wikipedia');
      await page.waitForSelector('.lesson-entry .working');
      assert.equal(await page.locator('.lesson-prompt .icon-stop').count(),0);
      const field = await page.locator('.lesson-prompt textarea').boundingBox();
      const status = await page.locator('.lesson-entry .working').boundingBox();
      assert.ok(status.y >= field.y + field.height);
      assert.equal(await page.locator('.lesson-entry .working').evaluate(el => getComputedStyle(el,'::before').width),'12px');
      assert.equal(await page.locator('.lesson-prompt .waiting').evaluate(el => getComputedStyle(el,'::before').content),'none');
      await shot('waiting');
      resolve();
      await page.waitForSelector('.lesson-prompt .icon-send');
      assert.equal(await page.innerText('.lesson-entry [role=status]'),'Wikipedia unavailable.');
      assert.equal(await page.inputValue('.lesson-prompt textarea'),'Stoicism');
    }
    await click('Search Wikipedia');
    await page.waitForSelector('.references input');
    await shot('new');
    if (phone) await page.press('.lesson-prompt textarea', 'Enter');
    else await click('Create lesson');
    if (!real) {
      await page.waitForSelector('.lesson-entry [aria-label="Try again"]');
      assert.equal(await page.inputValue('.lesson-prompt textarea'),'Stoicism');
      assert.ok(await page.locator('.references input').isChecked());
      await click('Try again');
    }
    await page.waitForSelector('.personal-study, .lesson-entry [aria-label="Try again"]',{timeout:180000});
    if (!await page.isVisible('.personal-study')) throw Error(await page.innerText('.lesson-entry [role=status]'));
    await shot('created');
    assert.equal(await page.locator('[title="Save lesson"]').count(), 0);
    await page.click('.personal-study a[href="#my-lessons"]');
    await page.waitForSelector('.bookrow a');
    await shot('library');
    await page.reload();
    await click('Reuse topic');
    assert.equal(await page.inputValue('.lesson-prompt textarea'),'Stoicism');
    assert.ok(await page.locator('.references input').first().isChecked());
    assert.equal(await page.locator('.bookrow').count(), 1);
    await page.click('.bookrow a');
    await page.waitForSelector('.personal-study .ask-ai');
    await page.reload();
    await page.waitForSelector('.personal-study .answers button');
    await page.locator('.answers button').last().click();
    assert.ok(await page.isVisible('.answers .correct'));
    assert.ok(await page.isVisible('.answers .correct .icon-check'));
    assert.ok(!(await page.innerText('.course-step')).includes('Answer ·'));
    await shot('answered');
    if (!real) {
      assert.ok(await page.isVisible('.answers .missed .icon-close'));
      await page.click('.personal-study .ask-ai');
      if (phone) assert.ok((await page.innerText('.tutor .asked')).includes('The weather'));
      assert.deepEqual(await page.locator('.offers button').allTextContents(),['What did Stoics mean by judgment?', 'How would Epictetus handle bad weather?']);
      await page.locator('.tutor').evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
      await shot('suggestions');
      await page.fill('#ask-words','Why was I wrong?');
      assert.ok(await page.isHidden('.offers'));
      assert.equal(replies.length,0);
      await page.press('#ask-words','Enter');
      await page.getByText('Follow-up 1',{exact:true}).waitFor();
      assert.match(replies[0].at(-1).text,/Step 1 of 3[\s\S]+Learner chose 2\nCorrect choice 1/);
      assert.ok(await page.isHidden('.offers'));
      await shot('follow-up');
      await page.click('.tutor [aria-label="Close"]:visible');
    }
    await click('Next step');
    await page.reload();
    await page.waitForSelector('.course-progress :text("Step 2 of")');
    assert.ok(await page.evaluate(()=>document.querySelector('main').scrollWidth<=document.querySelector('main').clientWidth));
    await page.click('.personal-study .ask-ai');
    await page.waitForSelector('#ask-words');
    if (!real) {
      await page.getByText('Follow-up 1',{exact:true}).waitFor();
      assert.ok(await page.isHidden('.offers'));
      await page.fill('#ask-words','What about this step?');
      await page.press('#ask-words','Enter');
      await page.getByText('Follow-up 2',{exact:true}).waitFor();
      assert.match(replies[1].at(-1).text,/Step 2 of 3/);
      assert.doesNotMatch(replies[1].at(-1).text,/Learner chose|Correct choice/);
      assert.match(replies[1][0].text,/Why was I wrong/);
      if (phone) await page.click('.tutor [aria-label="Close"]:visible');
      await click('Next step');
      if (phone) await page.click('.personal-study .ask-ai');
      const followUp = 'How would a Stoic measure my progress?';
      await page.getByRole('button',{name:followUp,exact:true}).waitFor();
      assert.deepEqual(await page.locator('.offers button').allTextContents(),[followUp]);
      await click(followUp);
      await page.getByText('Follow-up 3',{exact:true}).waitFor();
      assert.equal(replies.length,3);
      const sent = replies[2].at(-1).text;
      assert.match(sent,/Step 3 of 3/);
      assert.ok(sent.endsWith(followUp));
      assert.doesNotMatch(sent,/Study records|otherChats|catalogue/);
      assert.ok(await page.isHidden('.offers'));
    }
    await page.click('.tutor [aria-label="Close"]:visible');
    await page.click('.personal-study a[href="#my-lessons"]');
    await click('Remove');
    await click('Confirm removal');
    await page.reload();
    await page.waitForSelector('.shelf',{state:'attached'});
    assert.ok(await page.isHidden('.shelf'));
    assert.equal(await page.locator('.bookrow').count(),0);
    await page.click('#chats');
    await click('My lessons');
    await page.waitForSelector('.courses textarea');
    await page.click('#chats');
    await click('New chat');
    await click('Make a lesson');
    assert.equal(await page.inputValue('.courses textarea'),'');
    await page.click('#chats');
    await click('New chat');
    await page.fill('#ask-words','Orbital motion');
    await click('Make a lesson');
    assert.equal(await page.inputValue('.courses textarea'),'Orbital motion');
    assert.deepEqual(errors,[]);
    if (!real) assert.equal(calls.length,2);
    console.log(phone?'phone':'desktop',real?'live Codex and Wikipedia':'simulated','lesson, practice, reload, Ask and removal passed');
    await page.close();
  }
} finally { server.close(); await browser.close(); }
