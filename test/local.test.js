// The real HTTP server, with short programs in place of both CLIs. No account or network needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { once } from 'node:events';
import { request } from 'node:http';
import { mkdtemp, writeFile, readFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { serve } from '../tools/local.mjs';
import { allowed } from '../tools/tailscale.mjs';

async function start(t, tail) {
  const { server, token } = serve(tail);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const port = server.address().port, home = 'http://127.0.0.1:' + port;
  const headers = { origin: home, 'content-type': 'application/json', 'x-overlearn': token };
  const post = (data, more = {}, path = '/ask-local/answer', signal) => fetch(home + path, { method: 'POST', headers: { ...headers, ...more }, body: JSON.stringify(data), signal });
  return { home, post, token, headers };
}

test('only paired tabs at approved origins can reach the local programs', async (t) => {
  const { home, post, token, headers } = await start(t);
  const page = await fetch(home);
  assert.match(page.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  const html = await page.text();
  assert.match(html, /overlearn-local/);
  assert.ok(!html.includes(token));
  assert.equal((await fetch(home + '/tools/local.mjs')).status, 404);
  assert.equal((await fetch(home + '/ask-local/check')).status, 404);
  for (const changes of [{ origin: 'null' }, { origin: 'https://other.overboard.workers.dev' }, { 'x-overlearn': '' }, { 'x-overlearn': 'tailscale' }, { 'content-type': 'text/plain' }]) {
    const res = await post({}, changes);
    assert.equal(res.status, 403);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
  }
  const poker = 'https://overhandpoker.pages.dev';
  const options = await fetch(home + '/ask-local/check', { method: 'OPTIONS', headers: { origin: poker } });
  assert.equal(options.headers.get('access-control-allow-origin'), poker);
  assert.equal((await post({}, { origin: 'https://preview.overhandpoker.pages.dev' })).status, 403);
  assert.equal((await post({}, { origin: poker, 'x-overlearn': '' })).status, 403);
  const origin = 'https://overlearn.overboard.workers.dev';
  const preflight = await fetch(home + '/ask-local/check', { method: 'OPTIONS', headers: { origin } });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  assert.equal((await post({}, { origin, 'x-overlearn': '' })).status, 403);
  assert.equal((await post({}, { origin })).status, 400);
  const req = request(home + '/ask-local/check', { method: 'POST', headers: { ...headers, host: 'example.com' } });
  req.end('{}');
  const [res] = await once(req, 'response'); res.resume();
  assert.equal(res.statusCode, 403);
  for (const data of [{ provider: ['codex'] }, { provider: '__proto__' }, { provider: 'sh' }, { provider: 'codex' },
    { provider: 'codex', messages: [{ role: 'system', text: 'x' }] },
    { provider: 'claude-code', messages: [{ role: 'user', text: 'x', images: ['/etc/passwd'] }] }]) {
    assert.equal((await post(data)).status, 400);
  }
});

test('the Tailscale account is checked on the TCP peer, including on API calls', async (t) => {
  const login = 'owner@example.org', socket = { remoteAddress: '100.70.0.5', remotePort: 1234 };
  const node = { Addresses: ['100.70.0.5/32'], User: 2 }, user = { ID: 2, LoginName: login };
  const check = (n, u) => allowed(login, socket, async (addr) => { assert.equal(addr, '100.70.0.5:1234'); return { Node: { ...node, ...n }, UserProfile: { ...user, ...u } }; });
  assert.equal(await check(), true);
  assert.equal(await check({}, { LoginName: 'other@example.org' }), false);
  assert.equal(await check({ Tags: ['tag:other'] }), false);
  assert.equal(await check({ Addresses: ['100.70.0.6/32'] }), false);
  assert.equal(await check({ User: 3 }), false);
  assert.equal(await allowed(login, socket, () => { throw Error('daemon stopped'); }), false);
  let permitted = false;
  const { home, post } = await start(t, { allows: () => permitted });
  const spoof = { 'Tailscale-User-Login': login, 'X-Forwarded-For': socket.remoteAddress };
  assert.equal((await fetch(home, { headers: spoof })).status, 403);
  permitted = true;
  assert.match(await (await fetch(home)).text(), /content="tailscale"/);
  assert.equal((await post({}, { origin: 'https://other.example' })).status, 403);
  permitted = false;
  assert.equal((await post({}, spoof)).status, 403);
  for (const origin of ['https://overboard.coach', 'https://overagain.app', 'https://overhandpoker.pages.dev']) {
    const denied = await post({ provider: 'codex' }, { ...spoof, origin }, '/ask-local/check');
    assert.equal(denied.status, 403);
    assert.equal(denied.headers.get('access-control-allow-origin'), null);
  }
});

const fake = `#!${process.execPath}
const fs = require('fs'), args = process.argv.slice(2);
const codex = process.argv[1].endsWith('/codex');
const config = (f) => process.env.HOME + '/' + f;
const mode = fs.readFileSync(config('mode'), 'utf8');
if (process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY || process.env.CODEX_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) process.exit(3);
if (args.includes('status')) {
  if (codex) console.error(mode === 'key' ? 'Logged in using an API key - secret' : 'Logged in using ChatGPT');
  else console.log(JSON.stringify({loggedIn: true, authMethod: mode === 'key' ? 'api_key' : 'claude.ai', apiProvider: 'firstParty', email:'secret'}));
} else {
  const stdin = fs.readFileSync(0,'utf8');
  const images = args.flatMap((x, i) => x === '--image' ? [fs.readFileSync(args[i+1], 'base64')] : []);
  fs.writeFileSync(config('record'), JSON.stringify({args, stdin, images, cwd:process.cwd(), pid:process.pid}));
  if (mode === 'slow') setTimeout(()=>{}, 30000);
  else if (mode === 'delayed') setTimeout(() => console.log('Recovered.'), 750);
  else if (mode === 'limit') {
    console.log(JSON.stringify({type:'result', is_error:true, result:"You've hit your weekly limit · secret"}));
    process.exitCode=1;
  } else if (mode === 'app') {
    const reply = { text: '', calls: [{name:'count', arguments:JSON.stringify({at:1})}] };
    console.log(JSON.stringify(codex ? reply : {type:'result', is_error:false, structured_output:reply, result:'secret'}));
  } else if (codex) console.log('An answer.');
  else { console.log(JSON.stringify({type:'system',token:'secret'})); console.log(JSON.stringify({type:'result',is_error:false,result:'An answer.'})); }
}`;

test('both programs get the lesson, earlier turns and handwriting, without API keys', { skip: process.platform === 'win32' }, async (t) => {
  const dir = await mkdtemp(join(tmpdir(), 'ask-test-')), before = process.env;
  process.env = { ...before, HOME: dir, TMPDIR: dir, PATH: dir, OPENAI_API_KEY: 'secret', ANTHROPIC_API_KEY: 'secret', ANTHROPIC_AUTH_TOKEN: 'secret', CODEX_API_KEY: 'secret' };
  t.after(async () => { process.env = before; await rm(dir, { recursive: true, force: true }); });
  const mode = (s) => writeFile(join(dir, 'mode'), s);
  const record = async () => JSON.parse(await readFile(join(dir, 'record')));
  const { post } = await start(t);
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const jpeg = '/9j/2Q==';
  const messages = [{ role: 'user', text: 'Earlier question' }, { role: 'assistant', text: 'Previous answer' },
    { role: 'user', text: '<screen>Lesson</screen>\n--dangerous $(echo hello)', images: ['data:image/png;base64,' + png, 'data:image/jpeg;base64,' + jpeg] }];
  for (const provider of ['codex', 'claude-code']) {
    const codex = provider === 'codex';
    const check = () => post({ provider }, {}, '/ask-local/check');
    assert.equal((await check()).status, 503);
    await writeFile(join(dir, codex ? 'codex' : 'claude'), fake, { mode: 0o700 });
    await mode('ok');
    assert.deepEqual(await (await check()).json(), { ready: true });
    await mode('key');
    const rejected = await post({ provider, messages });
    assert.equal(rejected.status, 400);
    assert.doesNotMatch(await rejected.text(), /secret/);
    await mode('ok');
    const result = await post({ provider, messages, system: 'override', args: ['--evil'] });
    assert.deepEqual(await result.json(), { text: 'An answer.' });
    const { args, stdin, images, cwd } = await record();
    await mode('app');
    const context = { system:'Test app --evil', turns:[{role:'user', text:'Test question'}], tools:[], results:[] };
    const origin = codex ? 'https://overboard.coach' : 'https://overagain.app';
    for (const forbidden of [origin + '.example.org', origin.replace('https:', 'http:'), 'null']) {
      assert.equal((await post({provider, context}, {origin:forbidden})).status, 403);
    }
    assert.equal((await post({ provider, context }, {origin, 'x-overlearn':''})).status, 403);
    assert.equal((await post({ provider, messages }, {origin})).status, 400);
    assert.equal((await post({ provider, context })).status, 400);
    const reply = await post({ provider, context }, { origin });
    assert.equal(reply.headers.get('access-control-allow-origin'), origin);
    assert.deepEqual(await reply.json(), { text:'', calls:[{name:'count', input:{at:1}}] });
    const app = await record();
    assert.ok(app.args.includes(codex ? '--output-schema' : '--json-schema'));
    assert.doesNotMatch(app.args.join(' '), /--evil|Test question/);
    assert.match(app.stdin, /Test app --evil.*Test question/);
    assert.ok(!existsSync(app.cwd));
    // Only Overboard may have the web searched, and only for a question that asks for it.
    const searching = (a) => (codex ? a[a.indexOf('--web-search') + 1] === 'live' : a[a.indexOf('--tools') + 1] === 'WebSearch' && a[a.indexOf('--allowedTools') + 1] === 'WebSearch');
    const board = 'https://overboard.coach';
    assert.ok(!searching(app.args) && !searching(args));
    for (const [from, web, expected] of [[board, true, true], [board, undefined, false], [board, 'yes', false], ['https://overagain.app', true, false]]) {
      assert.equal((await post({ provider, context: { ...context, ...(web === undefined ? {} : { web }) } }, { origin: from })).status, 200);
      assert.equal(searching((await record()).args), expected, `${provider} ${from} ${web}`);
    }
    await mode('ok');
    assert.deepEqual(await (await post({ provider }, { origin: board }, '/ask-local/check')).json(), { ready: true, web: true });
    assert.deepEqual(await (await post({ provider }, { origin: 'https://overagain.app' }, '/ask-local/check')).json(), { ready: true });
    assert.doesNotMatch(args.join(' '), /--dangerous|--evil|override/);
    assert.match(stdin, /Earlier question[\s\S]*Previous answer[\s\S]*<screen>Lesson[\s\S]*--dangerous/);
    assert.ok(!existsSync(cwd));
    if (codex) {
      assert.ok(args.includes('read-only') && args.includes('--ephemeral') && args.includes('shell_tool'));
      assert.deepEqual(images, [png, jpeg]);
    } else {
      assert.equal(args[args.indexOf('--tools')+1], '');
      assert.ok(args.includes('--safe-mode') && args.includes('--no-session-persistence'));
      assert.equal(JSON.parse(stdin).message.content[0].source.data, png);
      assert.equal(JSON.parse(stdin).message.content[1].source.media_type, 'image/jpeg');
    }
  }
  await mode('limit');
  const limit = await post({ provider: 'claude-code', messages });
  assert.equal(limit.status, 429);
  const message = await limit.text();
  assert.match(message, /weekly usage limit/);
  assert.doesNotMatch(message, /secret/);
  // A result request may be disconnected without cancelling the worker.
  const id = '7'.repeat(48), job = { provider:'codex', messages, job:id };
  const result = '/ask-local/result', cancel = '/ask-local/cancel';
  const late = { job:'9'.repeat(48) };
  assert.equal((await post(late, {}, cancel)).status,200);
  assert.equal((await post({...job,...late})).status,404);
  await mode('delayed');
  await rm(join(dir, 'record'));
  assert.equal((await post(job)).status,202);
  for (let i=0; i<100 && !existsSync(join(dir,'record')); i++) await wait(20);
  const first = await record();
  assert.equal((await post({job:id},{origin:'https://overboard.coach'},result)).status,404);
  assert.equal((await post({job:id},{'x-overlearn':''},result)).status,403);
  assert.equal((await post({job:'bad'}, {},result)).status,400);
  const broken = new AbortController();
  const interrupted = post({job:id}, {}, result, broken.signal);
  await wait(80);
  broken.abort();
  await assert.rejects(interrupted, {name:'AbortError'});
  assert.equal((await post(job)).status,202);
  assert.deepEqual(await (await post({job:id}, {},result)).json(),{text:'Recovered.'});
  assert.deepEqual(await (await post(job)).json(),{text:'Recovered.'});
  assert.equal((await record()).pid,first.pid);
  await post({job:id}, {}, cancel);
  assert.equal((await post({job:id}, {},result)).status,404);
  await mode('slow');
  await rm(join(dir, 'record'));
  assert.equal((await post(job)).status,202);
  for (let i=0; i<100 && !existsSync(join(dir,'record')); i++) await wait(20);
  const stopped = await record();
  assert.equal((await post({job:id}, {},cancel)).status,200);
  for (let i=0; i<100 && existsSync(stopped.cwd); i++) await wait(30);
  assert.throws(() => process.kill(stopped.pid, 0), { code:'ESRCH' });
  assert.equal((await post({job:id}, {},result)).status,404);
  // Old clients retain the original synchronous request semantics.
  await mode('slow');
  await rm(join(dir, 'record'));
  const stop = new AbortController();
  const waiting = post({ provider: 'codex', messages }, {}, '/ask-local/answer', stop.signal);
  for (let i = 0; i < 100 && !(await readdir(dir)).includes('record'); i++) await wait(30);
  const { cwd, pid } = await record();
  stop.abort();
  await assert.rejects(waiting, { name: 'AbortError' });
  for (let i = 0; i < 100 && existsSync(cwd); i++) await wait(30);
  assert.throws(() => process.kill(pid, 0), { code: 'ESRCH' });
  assert.ok(!existsSync(cwd));
});

test('library downloads require pairing, the right app and a catalogue id', async (t) => {
  const { post } = await start(t);
  const path = '/ask-local/library', origin = 'https://overagain.app';
  for (const [data, headers] of [
    [{kind:'sheet',id:'sample'}, { origin, 'x-overlearn': '' }],
    [{kind:'sheet',id:'sample'}, { origin: 'https://overboard.coach' }],
    [{kind:'player',name:'Sample'}, { origin }],
    [{kind:'player',name:'Sample'}, { origin: 'https://overhandpoker.pages.dev' }],
    [{kind:'sheet',id:'../../host'}, { origin }],
    [{kind:'sheet',id:'https://example.org'}, { origin }],
    [{kind:'url',url:'https://example.org'}, { origin }],
  ]) assert.equal((await post(data, headers, path)).status, 403);
});
