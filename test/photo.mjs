// node test/photo.mjs [out dir]   Photos: taken, chosen and pasted, beside words and on the sheet, and what each company is sent.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import assert from 'node:assert/strict';
const { chromium } = createRequire('/mnt/agent/overboard/package.json')('@playwright/test'), site = new URL('../site', import.meta.url).pathname, out = process.argv[2]; if (out) fs.mkdirSync(out, { recursive: true });
const rules = fs.readFileSync(`${site}/_headers`, 'utf8').split(/\n(?=\/)/).map((b) => { const [path, ...l] = b.trim().split('\n'); return [path, l.map((x) => x.trim().split(/:\s(.*)/s).slice(0, 2))]; }), TYPES = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json' };
const server = http.createServer((q, r) => { const path = new URL(q.url, 'http://x').pathname, f = site + (path === '/' ? '/index.html' : path); for (const [p, l] of rules) if (p === path || p === '/*') for (const [k, v] of l) r.setHeader(k, v); try { const b = fs.readFileSync(f); r.setHeader('content-type', TYPES[f.split('.').pop()] ?? 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const home = process.env.URL_LIVE ?? `http://localhost:${server.address().port}/`, browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const sse = (l) => l.map((e) => `${e.type ? `event: ${e.type}\n` : ''}data: ${typeof e === 'string' ? e : JSON.stringify(e)}\n\n`).join(''), WORDS = 'You circled the middle of it.';

async function play(page, asked) {
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await page.route(/api\.anthropic\.com|api\.openai\.com|generativelanguage/, async (r) => {
    const q = r.request(), url = q.url(); if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (/models/.test(url)) return r.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify(/anthropic/.test(url) ? { data: [{ type: 'model', id: 'claude-sonnet-5-6', display_name: 'Claude Sonnet 5.6', created_at: '2026-10-01T00:00:00Z' }], has_more: false } : { object: 'list', data: [{ id: /openai/.test(url) && !/google/.test(url) ? 'gpt-6.2-sol' : 'models/gemini-4-hydrogen', object: 'model', created: 1 }] }) });
    asked.push(q.postDataJSON()); const send = (l) => r.fulfill({ status: 200, headers: cors, contentType: 'text/event-stream', body: sse(l) });
    if (/anthropic/.test(url)) return send([{ type: 'message_start', message: { id: 'm', type: 'message', role: 'assistant', model: 'x', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } }, { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } }, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: WORDS } }, { type: 'content_block_stop', index: 0 }, { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 1 } }, { type: 'message_stop' }]);
    if (/responses/.test(url)) return send([{ type: 'response.output_text.delta', delta: WORDS, item_id: 'i', output_index: 0, content_index: 0, sequence_number: 0 }, { type: 'response.completed', response: { id: 'r', output: [] }, sequence_number: 1 }]);
    return send([{ id: 'c', object: 'chat.completion.chunk', choices: [{ index: 0, delta: { content: WORDS } }] }, { id: 'c', object: 'chat.completion.chunk', choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] }, '[DONE]']);
  });
}

/** A photo as a phone makes it: lying on its side, with a note of which way is up and where it was taken. */
async function photo(p, { w = 2400, h = 1800, ground = '#f3f0e6', ink = '#1c2a55', words = '3x + 5 = 20', turned = false }) {
  const b = Buffer.from((await p.evaluate(([w, h, ground, ink, words]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = ground; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.font = `${h / 9}px serif`; for (let i = 0; i < 4; i++) g.fillText(words, w * 0.08, h * (0.2 + i * 0.2)); return c.toDataURL('image/jpeg', 0.9); }, [w, h, ground, ink, words])).split(',')[1], 'base64');
  if (!turned) return b; const tiff = Buffer.from('4d4d002a00000008' + '0002' + '01120003000000010006 0000'.replace(/ /g, '') + '010f00020000000a00000026' + '00000000' + Buffer.from('HOME-51N4\0').toString('hex'), 'hex'), body = Buffer.concat([Buffer.from('Exif\0\0'), tiff]), head = Buffer.from([0xff, 0xe1, (body.length + 2) >> 8, (body.length + 2) & 255]);
  return Buffer.concat([b.subarray(0, 2), head, body, b.subarray(2)]);
}
const sizeOf = (b) => { if (b[0] === 0x89) return [b.readUInt32BE(16), b.readUInt32BE(20)]; for (let i = 2; i < b.length;) { const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } };

async function go([kind, scheme, w, t, company]) {
  const asked = [], errors = [], touch = kind !== 'desk', ctx = await browser.newContext({ viewport: { width: w, height: t }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 2, colorScheme: scheme }), p = await ctx.newPage(); p.setDefaultTimeout(12000); p.on('pageerror', (e) => errors.push(e.stack)); p.on('console', (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text())); await play(p, asked);
  const shot = async (n) => { if (out) { await p.waitForTimeout(350); await p.screenshot({ path: `${out}/${kind}-${scheme}-${n}.png` }); } }, wait = (ms) => p.waitForTimeout(ms), waiting = () => p.locator('.tray>div').count(), prints = () => p.locator('.marks>div').count(), answered = (n) => p.waitForFunction((n) => document.querySelectorAll('.answer').length === n && !document.querySelector('.state'), n), pen = '.composer [aria-label="Write by hand"]';
  const sent = () => { const b = asked.at(-1), m = (b.messages ?? b.input).at(-1).content, url = (x) => (x.source ? `data:${x.source.media_type};${x.source.type},${x.source.data}` : x.image_url?.url ?? x.image_url); return { images: m.slice(0, -1).map(url).map((x) => { const [, type, data] = /^data:(image\/\w+);base64,(.+)$/s.exec(x); const b = Buffer.from(data, 'base64'); assert.equal(type, b[0] === 0x89 ? 'image/png' : 'image/jpeg', 'it is what it says it is'); return b; }), text: m.at(-1).text }; };
  /** Adds files by the button in a place, by way of the camera or the album where one is asked. */
  const add = async (where, files, by = 'Choose a photo') => { const chooser = p.waitForEvent('filechooser'); await p.click(`${where} [aria-label="Add a photo"]`); if (touch) await p.click(`${where} [aria-label="${by}"]`); const c = await chooser; assert.equal(await c.element().getAttribute('capture'), touch && by === 'Take a photo' ? 'environment' : null); await c.setFiles(files.map((buffer, i) => ({ name: `${i}.jpg`, mimeType: 'image/jpeg', buffer }))); };
  const ring = (x, y, r = 24) => p.evaluate(([x, y, r]) => { const s = document.querySelector('.leaf'); s.setPointerCapture = () => {}; const f = (n, i) => s.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'pen', clientX: x + r * Math.cos(i / 6.2), clientY: y + r * Math.sin(i / 6.2), pressure: 0.6, buttons: n === 'pointerup' ? 0 : 1 })); f('pointerdown', 0); for (let i = 1; i < 40; i++) f('pointermove', i); f('pointerup', 39); }, [x, y, r]);
  const at = (x, y) => p.evaluate(([x, y]) => { const s = document.querySelector('.leaf'), b = s.getBoundingClientRect(), k = s.width / b.width, d = s.getContext('2d').getImageData(Math.round((x - b.left - 4) * k), Math.round((y - b.top - 4) * k), Math.round(8 * k), Math.round(8 * k)).data; let low = 255, high = 0; for (let i = 0; i < d.length; i += 4) { low = Math.min(low, d[i + 1]); high = Math.max(high, d[i + 1]); } return [low, high]; }, [x, y]);
  await p.goto(`${home}#skill-linear-algebra--graph-matrices`); await p.waitForSelector('.work .ask-ai'); await p.click('.work .ask-ai'); await p.fill('#ask-key', { claude: 'sk-ant-good', openai: 'sk-proj-good', gemini: 'AIzagood' }[company]); await p.click('.keyform .go'); await p.waitForSelector('.below:not([hidden])');
  // The context control on the left and the three tools on the right
  // share one baseline. Check the actual text area between the buttons.
  {
    const {buttons, room, words, left, right} = await p.evaluate(() => {
      const i = document.querySelector('#ask-words'), style = getComputedStyle(i), rect = i.getBoundingClientRect();
      const g = document.createElement('canvas').getContext('2d'); g.font = style.font;
      const left = rect.left + i.clientLeft + parseFloat(style.paddingLeft);
      const right = rect.left + i.clientLeft + i.clientWidth - parseFloat(style.paddingRight);
      const buttons = [...document.querySelectorAll('.line .photo>.tool,.line>.tool,.line>.send')].map(b => b.getBoundingClientRect().toJSON());
      return {buttons, room:right-left, words:g.measureText(i.placeholder).width, left, right};
    });
    assert.equal(buttons.length, 4);
    for (const b of buttons) {
      assert.equal(b.y, buttons[0].y);
      assert.ok(b.width >= 44 && b.height >= 44);
    }
    assert.ok(buttons[0].right <= left && buttons[1].left >= right);
    assert.equal(buttons[1].right,buttons[2].left);
    assert.equal(buttons[2].right,buttons[3].left);
    assert.ok(words <= room, `${words} in ${room}`);
  }
  await shot('1-row'); assert.ok(!await p.evaluate(() => document.querySelector('.composer .send').classList.contains('on')));
  const page = await photo(p, { turned: true }), night = await photo(p, { ground: '#101418', ink: '#e8e8e8', words: 'if (p == NULL)', w: 1600, h: 1000 });
  if (touch) { await p.click('.composer [aria-label="Add a photo"]'); await shot('2-which'); for (const b of await p.locator('.composer .both .tool').all()) { const q = await b.boundingBox(); assert.ok(q.x >= 0 && q.x + q.width <= w && q.y > 0 && q.width >= 44 && q.height >= 44); } await p.keyboard.press('Escape'); assert.ok(await p.isHidden('.composer .both')); assert.ok(await p.isVisible('.tutor .composer'), 'only that was closed'); await p.click('.composer [aria-label="Add a photo"]'); await p.touchscreen.tap(w / 2, 200); assert.ok(await p.isHidden('.composer .both'), 'a tap elsewhere closes it'); }
  // ---------- Beside words. It is upright, small enough, and tells nobody where it was taken
  await add('.composer', [page], 'Take a photo'); await p.waitForSelector('.tray img'); assert.ok(await p.evaluate(() => document.querySelector('.composer .send').classList.contains('on')), 'a photo alone can be sent'); await p.fill('#ask-words', 'Is this right?'); await shot('3-waiting');
  await add('.composer', [night]); await p.waitForFunction(() => document.querySelectorAll('.tray>div').length === 2); await p.click('[aria-label="Take photo 2 off"]'); assert.equal(await waiting(), 1);
  await p.reload(); await p.waitForSelector('.tutor .composer'); await p.waitForSelector('.tray img'); assert.equal(await waiting(), 1, 'kept over a reload');
  await p.fill('#ask-words', 'Is this right?'); await p.click('.composer .send'); await answered(1); { const s = sent(); assert.equal(s.images.length, 1); assert.deepEqual(sizeOf(s.images[0]), [1176, 1568], 'upright'); assert.ok(!s.images[0].includes('HOME-51N4')); assert.match(s.text, /Is this right\?\n\n\(With the photo above\.\)$/); if (out) fs.writeFileSync(`${out}/${kind}-${scheme}-sent-1.jpg`, s.images[0]); } assert.equal(await waiting(), 0); await shot('4-answered');
  { const q = await p.locator('.you img').boundingBox(); assert.ok(Math.abs(q.height / q.width - 4 / 3) < 0.02 && q.height <= 301, JSON.stringify(q)); }
  // ---------- Alone, and two at once; what can't be read; more than there is room for
  await add('.composer', [Buffer.from('this is no picture')]); await p.waitForFunction(() => /can’t be read/.test(document.querySelector('.below').textContent)); assert.equal(await waiting(), 0); await shot('5-unreadable');
  await add('.composer', [page, night, night, night, page]); await p.waitForFunction(() => document.querySelectorAll('.tray>div').length === 4); assert.match(await p.textContent('.below'), /4 photos at most/); { const l = await p.locator('.tray .off').last().boundingBox(); assert.ok(l.x + l.width <= w); } await shot('6-four'); for (const n of [4, 3]) await p.click(`[aria-label="Take photo ${n} off"]`); assert.doesNotMatch(await p.textContent('.below'), /at most/);
  await p.click('.composer .send'); await answered(2); { const s = sent(); assert.equal(s.images.length, 2); assert.match(s.text, /\(I sent the 2 photos above\.\)$/); } await shot('7-two');
  // ---------- On the sheet: from beside the words, and back if nothing was written
  await add('.composer', [page]); await p.waitForSelector('.tray img'); await p.click(pen); await p.waitForSelector('.pad:not([hidden])'); await wait(600); assert.equal(await prints(), 2, 'the question and the photo'); assert.ok(await p.locator('.pad .send').isEnabled(), 'a photo is enough'); await p.click('.pad [aria-label=Close]'); await p.waitForSelector('.pad', { state: 'hidden' }); assert.equal(await waiting(), 1, 'back beside the words'); await wait(400);
  await p.click(pen); await p.waitForSelector('.pad:not([hidden])'); await wait(600); assert.equal(await prints(), 2);
  await add('.pad', [night], 'Take a photo'); await p.waitForFunction(() => document.querySelectorAll('.marks>div').length === 3); await wait(500); const last = await p.locator('.marks>div').last().boundingBox(); assert.ok(last.y > 40 && last.y < t - 120 && last.x + last.width <= w, JSON.stringify(last)); await shot('8-dark-photo');
  await ring(last.x + last.width * 0.75, last.y + 40, 20); await wait(80); assert.ok((await at(last.x + last.width * 0.75 + 20, last.y + 40))[1] > 200, 'light ink on a dark photo');
  await p.click('.pad [aria-label=Undo]'); await p.click('.pad [aria-label=Undo]'); await wait(80); assert.equal(await prints(), 2, 'one step back takes the photo away');
  await p.mouse.move(w / 2, t / 2); await wait(100); const paper = await p.locator('.marks>div').nth(1).boundingBox(), x = paper.x + paper.width * 0.8, y = Math.max(paper.y + 30, 130); await ring(x, y, 22); await wait(80); assert.ok((await at(x + 22, y))[0] < 90, 'dark ink on a bright photo'); await shot('9-bright-photo');
  await p.click('.pad .send'); await answered(3); { const s = sent(); assert.ok(s.images.length >= 1); assert.match(s.text, /Printed on it, from the top down: the question; a photo of mine\./); if (out) s.images.forEach((x, i) => fs.writeFileSync(`${out}/${kind}-${scheme}-sent-2-${i}.jpg`, x)); } assert.equal(await waiting(), 0); await shot('10-sheet');
  // ---------- Pasted
  if (!touch) { await p.evaluate(async (b) => { const d = new DataTransfer(); d.items.add(new File([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))], 'x.jpg', { type: 'image/jpeg' })); document.querySelector('#ask-words').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, night.toString('base64')); await p.waitForSelector('.tray img'); assert.equal(await waiting(), 1); }
  // A photo in the conversation can be written on.
  await p.locator('.you .photos button').first().click(); await p.waitForSelector('.pad:not([hidden])'); await wait(400); assert.ok(await prints() >= 1);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepEqual(errors.filter((e) => !/photo could not/.test(e)), []); await ctx.close(); console.log(kind, scheme, company, 'passes');
}
const r = await Promise.allSettled([['tablet', 'light', 1422, 950, 'claude'], ['phone', 'dark', 390, 844, 'openai'], ['desk', 'dark', 1360, 820, 'gemini']].map((x) => (process.env.OTHER ? [x[0], x[1] === 'dark' ? 'light' : 'dark', ...x.slice(2)] : x)).map(go)); for (const x of r) if (x.status === 'rejected') { console.log('FAILED', x.reason.message.slice(0, 700), x.reason.stack.split('\n').filter((l) => /photo\.mjs/.test(l)).join(' ')); process.exitCode = 1; } await browser.close(); server.close();
