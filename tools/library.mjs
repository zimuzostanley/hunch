// The computer can retrieve two types of public document. Callers supply
// catalogue identifiers, never URLs, headers, paths or commands.
import { inflateRawSync } from 'node:zlib';
import { Problem } from './ask-cli.mjs';

const MB = 1024 * 1024;
const games = 'https://www.pgnmentor.com';
const archive = 'https://archive.org';
const denied = () => new Problem('This item is not available for import.', 403);
async function bytes(url, signal, limit, fetcher, follow = false) {
  for (let i = 0; i < 4; i++) {
    const r = await fetcher(url, { credentials: 'omit', redirect: 'manual', signal });
    if (follow && [301, 302, 303, 307, 308].includes(r.status)) {
      await r.body?.cancel();
      const next = new URL(r.headers.get('location'), url);
      if (next.protocol !== 'https:' || next.username || next.password || next.port ||
          !/^(?:[a-z0-9-]+\.)*archive\.org$/.test(next.hostname) ||
          !/^\/(?:\d+\/)?(?:items|download)\//.test(next.pathname)) throw denied();
      url = next.href; continue;
    }
    if (r.status !== 200 || !r.body) throw new Problem('The archive could not deliver that file. Try another result.', 502);
    let size = 0;
    const chunks = [];
    for await (const b of r.body) {
      if ((size += b.length) > limit) throw new Problem('That file is too large to import.', 413);
      chunks.push(b);
    }
    return Buffer.concat(chunks);
  }
  throw denied();
}

// PGN Mentor's player downloads each contain one PGN. Read it in memory.
export function unzip(file) {
  if (file.length < 32 || file.readUInt32LE(0) !== 0x04034b50 || file.readUInt16LE(6) & 9) throw denied();
  const size = file.readUInt32LE(18), n = file.readUInt16LE(26), at = 30 + n + file.readUInt16LE(28);
  if (size + at > file.length || !/^[\w .-]+\.pgn$/i.test(file.toString('utf8', 30, 30 + n))) throw denied();
  const data = file.subarray(at, at + size);
  const raw = file.readUInt16LE(8) === 8 ? inflateRawSync(data, { maxOutputLength: 10 * MB }) : data;
  if (raw.length !== file.readUInt32LE(22)) throw denied();
  const text = raw.toString();
  return text.includes('\uFFFD') ? new TextDecoder('windows-1252').decode(raw) : text;
}
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]/g, '');
let directory;
async function player(name, signal, fetcher) {
  if (typeof name !== 'string' || name.length > 80 || plain(name).length < 2) throw new Problem('Choose a player by name.');
  if (!directory || directory.expires < Date.now()) {
    const html = (await bytes(games + '/files.html', signal, 2 * MB, fetcher)).toString();
    const entries = [...html.matchAll(/<a href="players\/(\w+)\.zip">[^<]+\.pgn<\/a>[^\n]{0,420}?<td>([^<,]+), [\d,]+ games/gi)]
      .map(([, slug, title]) => ({ slug, title }));
    if (!entries.length) throw new Problem('Could not read the PGN Mentor directory.', 502);
    directory = { entries, expires: Date.now() + 3600000 };
  }
  const full = plain(name), last = plain(name.trim().split(/\s+/).at(-1));
  const exact = directory.entries.find(({ slug, title }) => plain(slug) === full || plain(title) === full);
  const matches = exact ? [exact] : directory.entries.filter(({ slug, title }) =>
    plain(slug) === last || plain(title.split(' ').at(-1)) === last);
  if (!matches.length) throw new Problem('No PGN Mentor archive for that player. Try the other player or a family name.');
  if (matches.length > 1) throw new Problem('Specify a player by full name. ' + matches.map((m) => m.title).join(', '));
  const { slug, title } = matches[0];
  const pgn = unzip(await bytes(games + '/players/' + slug + '.zip', signal, 5 * MB, fetcher));
  return { slug, title, pgn };
}

const publicDomain = /^https?:\/\/creativecommons\.org\/publicdomain\/mark\/1\.0\/?$/;
const sheet = /sheet music|piano music|piano scores|notated music|american-sheet-mus/i;
async function score(id, signal, fetcher) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9][\w.-]{1,160}$/.test(id)) throw denied();
  const info = JSON.parse((await bytes(archive + '/metadata/' + id, signal, MB, fetcher)).toString());
  const m = info.metadata;
  // Recheck the specific edition immediately before retrieving any score.
  if (m?.identifier !== id || m.mediatype !== 'texts' || m['access-restricted-item'] ||
      typeof m.licenseurl !== 'string' || !publicDomain.test(m.licenseurl) ||
      !/^\d{4}(?:-|$)/.test(String(m.date)) || +String(m.date).slice(0, 4) < 1500 ||
      +String(m.date).slice(0, 4) > 1930 || !sheet.test(String(m.subject))) throw denied();
  const original = info.files.filter((f) => !f.private && typeof f.name === 'string' && !/[\/\\?#]/.test(f.name));
  const pdf = original.find((f) => f.source === 'original' && /\.pdf$/i.test(f.name));
  // Library of Congress scans use 001.jpg, 0001.jpg or a common
  // collection prefix followed by .0001.jpg. Exclude covers and thumbnails.
  const images = original.flatMap(file => {
    const m = /^([A-Za-z0-9_.-]+\.)?(\d{3,4})\.jpg$/i.exec(file.name);
    return m ? [{ file, prefix: m[1], number: Number(m[2]) }] : [];
  }).sort((a, b) => a.number - b.number);
  const files = pdf ? [pdf] : images.map(x => x.file);
  if (!files.length || files.length > 24 ||
      (!pdf && !images.every((x,i) => x.number === i + 1 && x.prefix === images[0].prefix)) ||
      files.some(f => !Number.isSafeInteger(+f.size) || +f.size <= 0) ||
      files.reduce((sum, f) => sum + Number(f.size), 0) > 24 * MB)
    throw new Problem('No suitable PDF or short set of scanned pages. Open the source to inspect the edition.');
  const pages = [];
  const fetchPage = async file => {
    const part = await bytes(archive + '/download/' + id + '/' + encodeURIComponent(file.name), signal, +file.size, fetcher, true);
    if (part.length !== +file.size || (pdf ? part.toString('ascii', 0, 5) !== '%PDF-' : part[0] !== 255 || part[1] !== 216)) throw denied();
    return part.toString('base64');
  };
  for (let i = 0; i < files.length; i += 3) {
    pages.push(...await Promise.all(files.slice(i, i + 3).map(fetchPage)));
  }
  return { type: pdf ? 'pdf' : 'images', pages };
}

export async function library(origin, input, stop, fetcher = fetch) {
  const signal = AbortSignal.any([stop, AbortSignal.timeout(60000)]);
  try {
    if (origin === 'https://overboard.coach' && input?.kind === 'player') return await player(input.name, signal, fetcher);
    if (origin === 'https://overagain.app' && input?.kind === 'sheet') return await score(input.id, signal, fetcher);
    throw denied();
  } catch (e) {
    if (e instanceof Problem) throw e;
    throw new Problem('The archive did not respond with a readable file. Try again later.', 502);
  }
}
