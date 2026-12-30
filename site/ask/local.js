import { runJob, forgetJobs } from './jobs.js';
// The signed-in programs belong to the person running tools/local.mjs.
// A link can offer a computer. Only an explicit choice in AI setup can select it.
export const APPS = { codex: 'ChatGPT via Codex', 'claude-code': 'Claude Code' };
export const LIVE = 'https://overlearn.overboard.workers.dev';
const privateSite = globalThis.document?.querySelector?.('meta[name="overlearn-local"]')?.content;
const live = globalThis.location?.origin === LIVE;
const kept = 'overlearn-local', code = /^[\w-]{32}$/;
export const tailName = /^[a-z0-9-]{1,63}\.[a-z0-9-]{1,63}\.ts\.net$/;

function fromLink(prefix) {
  if (!location.hash.startsWith(prefix)) return '';
  const value = location.hash.slice(prefix.length);
  history.replaceState(history.state, '', location.pathname);
  return value;
}

let current = '', offer = '';
if (privateSite === 'tailscale') current = 'tailscale';
if (privateSite === 'loopback') {
  const token = fromLink('#connect=');
  if (code.test(token)) current = token;
  try {
    if (current) sessionStorage.setItem(kept, current);
    else current = sessionStorage.getItem(kept) ?? '';
  } catch { /* private window */ }
}
if (live) {
  offerComputer(fromLink('#computer='));
  try {
    const token = sessionStorage.getItem(kept), name = localStorage.getItem(kept);
    if (code.test(token)) current = token;
    else if (tailName.test(name)) current = name;
  } catch { /* private window */ }
}

// This field is an alternative to opening the setup link, never an arbitrary endpoint.
export function offerComputer(input) {
  const target = input.trim().replace(LIVE + '/#computer=', '');
  if (!live || (!code.test(target) && !tailName.test(target))) return false;
  offer = target;
  return true;
}

export const invited = () => !!offer;
export const access = () => !!(privateSite || offer || current);
export const paired = () => !!current;
export function computer() {
  const target = offer || current;
  if (!live || !target) return '';
  return tailName.test(target) ? target : 'this computer';
}
export function disconnect() {
  if (offer) { offer = ''; return; }
  current = '';
  forgetJobs();
  try { sessionStorage.removeItem(kept); localStorage.removeItem(kept); } catch { /* private window */ }
}

export async function local(provider, messages, signal, lesson = false, task) {
  const target = messages ? current : offer || current;
  if (!target) throw new Error('Open the private link printed by npm run local.');
  const tail = tailName.test(target);
  const base = !live ? '' : tail ? `http://${target}:47831` : 'http://127.0.0.1:47831';
  const post = (route, body, signal) => fetch(base + '/ask-local/' + route, {
    method: 'POST', credentials: 'omit', redirect: 'error', mode: live ? 'cors' : 'same-origin', signal,
    ...(live ? { targetAddressSpace: tail ? 'local' : 'loopback' } : {}),
    headers: { 'Content-Type': 'application/json', 'X-Overlearn': tail ? 'tailscale' : target },
    body: JSON.stringify(body), keepalive: route === 'cancel',
  });
  const res = messages
    ? await runJob(post, { provider, messages, ...(lesson ? { lesson } : {}) }, signal, task)
    : await post('check', { provider }, signal);
  if (res.status === 403) throw new Error(tail || privateSite === 'tailscale' ? 'Check your Tailscale sign-in.' : 'Open the latest private link printed by npm run local.');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'The program couldn’t answer.');
  if (messages ? !data.text?.trim() : !data.ready) throw new Error('The program didn’t reply.');
  return data.text;
}

// Called only after the sign-in check finishes and the learner is still on the setup screen.
export function accept() {
  if (!offer) return;
  const target = offer;
  offer = '';
  disconnect();
  current = target;
  try { (tailName.test(target) ? localStorage : sessionStorage).setItem(kept, target); } catch { /* private window */ }
}
