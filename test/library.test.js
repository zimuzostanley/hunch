import test from 'node:test';
import assert from 'node:assert/strict';
import { library, unzip } from '../tools/library.mjs';
import { parseLesson } from '../site/ask/course-prompt.js';

const metadata = { identifier: 'example', mediatype: 'texts', date: '1900', subject: ['Sheet music'], licenseurl: 'https://creativecommons.org/publicdomain/mark/1.0/' };
const original = { name: 'file.pdf', source: 'original', size: 5 };
const load = (fetcher) => library('https://overagain.app', {kind:'sheet',id:'example'}, new AbortController().signal, fetcher);
const file = (fields, entry = original) => Response.json({metadata:{...metadata,...fields}, files:[entry]});

test('a score download rechecks the publication, rights, access and size before fetching any content',async () => {
  for (const [change, entry] of [
    [{date:'1931'}],[{date:'1900?'}],[{licenseurl:''}],[{licenseurl:'https://example.com/publicdomain/mark/1.0/'}],
    [{identifier:'other'}],[{subject:'Other'}],[{'access-restricted-item':true}],
    [{},{...original,private:true}],[{},{...original,size:30*1024*1024}],[{},{...original,name:'../file.pdf'}],
  ]) {
    let calls = 0;
    await assert.rejects(load(async () => { calls++; return file(change,entry); }));
    assert.equal(calls,1);
  }
});
test('only an Archive file is accepted, never an untrusted redirect or disguised HTML',async () => {
  const urls = [];
  const score = await load(async url => { urls.push(url); return urls.length === 1 ? file({date:'1930-06-12'}) : new Response('%PDF-'); });
  assert.deepEqual(urls,['https://archive.org/metadata/example','https://archive.org/download/example/file.pdf']);
  assert.equal(score.type,'pdf');
  assert.equal(Buffer.from(score.pages[0],'base64').toString(),'%PDF-');
  for (const result of [Response.redirect('https://example.org/items/test'),new Response('<html')]) {
    let calls = 0;
    await assert.rejects(load(async () => ++calls === 1 ? file({}) : result));
    assert.equal(calls,2);
  }
  assert.throws(()=>unzip(Buffer.alloc(64)));
});
test('discard malformed quizzes and ignore any generated links or actions',()=>{
  const step = {heading:'One',body:'Details',question:'Why?',choices:['A','B'],answer:0,why:'Reason',action:'ignore'};
  const make = part => JSON.stringify({title:'A topic',steps:[step,step,{...step,...part}],url:'ignore'});
  const ok = parseLesson(make({}));
  assert.equal(ok.steps.length,3);
  assert.equal(ok.url,undefined);
  assert.equal(ok.steps[2].action,undefined);
  assert.deepEqual(ok.steps[2].followUps,[]);
  const prompts = followUps => parseLesson(make({followUps})).steps[2].followUps;
  for (const value of [null, {}, 'text', [], [null, true, 4, '<img>?', 'https://example.com?', 'Why?', 'x'.repeat(60)+'?']]) {
    assert.deepEqual(prompts(value),[]);
  }
  assert.deepEqual(prompts(['  When did Rome fall? ', 'when did Rome fall?', 'What happened next?', 'Who was there?']),
    ['When did Rome fall?', 'What happened next?']);
  for(const part of [{choices:['B','B']},{answer:2},{answer:-1},{body:null},{heading:''}]) assert.throws(()=>parseLesson(make(part)));
});

test('historical page numbers are ordered and must form one complete edition',async ()=>{
  const run = names => load(async url => {
    if (url.includes('/metadata/')) return Response.json({metadata,files:names.map(name=>({name,size:3}))});
    return new Response(Buffer.from([255,216,Number(url.at(-5))]));
  });
  for(const format of ['00','000','music-copyright-110203.000']) {
    const res = await run([format+'2.jpg',format+'1.jpg','cover.jpg','001_thumb.jpg']);
    assert.equal(res.type,'images');
    assert.deepEqual(res.pages.map(b=>Buffer.from(b,'base64')[2]),[1,2]);
  }
  await assert.rejects(run(['001.jpg','003.jpg']));
  await assert.rejects(run(['a.001.jpg','b.002.jpg']));
});
