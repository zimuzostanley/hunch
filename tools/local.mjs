// npm run local   A private copy of Overlearn with the signed-in programs on
// this machine. Allow only the private copy and these exact production origins.
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { readFile, realpath } from 'node:fs/promises';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIVE } from '../site/ask/local.js';
import { library } from './library.mjs';
import { jobs } from './jobs.mjs';
import { ask, Problem } from './ask-cli.mjs';

const companions = new Set(['https://overboard.coach', 'https://overagain.app', 'https://overhandpoker.pages.dev']);

// Only this one may have the program search the web, and only for a question that says so.
const searches = new Set(['https://overboard.coach']);

// The one-file download is API only. It must never serve the download folder.
const standalone = typeof OVERLEARN_DOWNLOAD !== 'undefined';
const site = standalone ? null : await realpath(new URL('../site/', import.meta.url));
const policy = standalone ? null : (await readFile(join(site, '_headers'), 'utf8')).match(/Content-Security-Policy: (.+)/)[1];
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json' };

async function page(path, mode, res) {
  if (path === '/') path = '/index.html';
  const type = types[extname(path)];
  if (!type || !/^\/[a-zA-Z0-9_./-]+$/.test(path) || path.includes('..')) throw new Problem('Not found.', 404);
  const file = join(site, path);
  if (!file.startsWith(site + sep) || await realpath(file).catch(() => '') !== file) throw new Problem('Not found.', 404);
  let body = await readFile(file);
  if (path === '/index.html') {
    res.setHeader('Content-Security-Policy', policy);
    res.setHeader('Cache-Control', 'no-store');
    body = body.toString().replace('<head>', `<head>\n<meta name="overlearn-local" content="${mode}">`);
  } else {
    // The sandboxed picture frame has an opaque origin. It imports these modules.
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-cache');
  }
  res.setHeader('Content-Type', type + '; charset=utf-8');
  res.end(body);
}

async function read(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 16 * 1024 * 1024) throw new Problem('The question is too large. Try a shorter one.', 413);
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString()); } catch { throw new Problem('Invalid request.'); }
}

export function serve(tail = null) {
  const mode = tail ? 'tailscale' : 'loopback', token = tail ? 'tailscale' : randomBytes(24).toString('base64url');
  const handleJob = jobs();
  let active = 0;
  const server = createServer(async (req, res) => {
    const { address, port } = server.address(), { host, origin } = req.headers;
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Cache-Control', 'no-store');
    const json = (status, data) => res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(data));
    const abort = new AbortController();
    res.on('close', () => abort.abort());
    try {
      // Never trust a forwarded host, IP address or identity header.
      const known = host === `${address}:${port}` || (tail?.dns && host === `${tail.dns}:${port}`);
      if (!known || (tail && !(await tail.allows(req.socket)))) throw new Problem('Access denied.', 403);
      if (!standalone && (req.method === 'GET' || req.method === 'HEAD')) return await page(req.url.split('?')[0], mode, res);
      if (!['/ask-local/check', '/ask-local/answer', '/ask-local/library', '/ask-local/result', '/ask-local/cancel'].includes(req.url)) throw new Problem('Not found.', 404);
      const companion = companions.has(origin);
      if (origin === LIVE || companion) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        if (req.method === 'OPTIONS') {
          res.setHeader('Access-Control-Allow-Methods', 'POST');
          res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Overlearn');
          return res.writeHead(204).end();
        }
      } else if (origin !== `http://${host}`) throw new Problem('Access denied.', 403);
      if (req.method !== 'POST' || req.headers['x-overlearn'] !== token ||
          req.headers['content-type'] !== 'application/json') throw new Problem('Access denied.', 403);
      const route = req.url.slice('/ask-local/'.length);
      const owner = [origin, req.socket.remoteAddress];
      const data = await read(req);
      const run = async signal => {
        if (active >= 4) throw new Problem('Wait for another answer to finish and try again.', 429);
        active++;
        try {
          if (route === 'library') return await library(origin, data, signal);
          const payload = companion ? data?.context : data?.messages;
          return await ask(data?.provider, route === 'check' ? undefined : payload ?? null, signal, companion, !companion && data?.lesson === true, searches.has(origin));
        } finally { active--; }
      };
      if (route === 'result' || route === 'cancel' || (route === 'answer' && data?.job !== undefined)) {
        const [status, value] = await handleJob(route, owner, data?.job, run);
        if (!res.destroyed) json(status, value);
      } else {
        // Compatibility with clients that use disconnect as their stop button.
        json(200, await run(abort.signal));
      }
    } catch (e) {
      req.resume();
      if (!res.destroyed) {
        if (e instanceof Problem) json(e.status, { error: e.message });
        else json(500, { error: 'Couldn’t run the program. Check the installation and try again.' });
      }
    }
  });
  return { server, token };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const tail = process.argv.includes('--tailscale') ? await (await import('./tailscale.mjs')).privateNetwork() : null;
  const { server, token } = serve(tail);
  const host = tail?.ip ?? '127.0.0.1', port = 47831;
  server.on('error', (e) => {
    console.error(e.code === 'EADDRINUSE' ? 'Overlearn is already running or port 47831 is in use.' : e.message);
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    if (!standalone) console.log(`Open Overlearn on your ${tail ? 'Tailscale devices' : 'computer'}\nhttp://${host}:${port}/${tail ? '' : '#connect=' + token}`);
    console.log(`To use your existing progress, open ${LIVE}/#computer=${tail?.dns ?? token}`);
    for (const origin of companions) console.log(`Or open ${origin}/#computer=${tail?.dns ?? token}`);
    console.log('Keep your setup link private. Press Ctrl+C to stop.');
  });
}
