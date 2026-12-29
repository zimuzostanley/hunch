// Only the two installed programs handle account credentials. Give each question
// a fresh directory and send the conversation over stdin, never through a shell.
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SYSTEM } from '../site/ask/brief.js';
import { APPS } from '../site/ask/local.js';

// Only these errors may be shown to the browser. Even a status command can
// print identifying information, a partial key or a local path.
export class Problem extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

function run(bin, args, cwd, signal, input = '') {
  signal.throwIfAborted();
  // Leave API keys, alternative providers, nested sessions and shell hooks behind.
  const env = {};
  for (const k of ['PATH', 'HOME', 'USER', 'LANG', 'TMPDIR', 'CODEX_HOME', 'CLAUDE_CONFIG_DIR', 'XDG_CONFIG_HOME', 'SystemRoot', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA'])
    if (process.env[k]) env[k] = process.env[k];
  return new Promise((resolve, reject) => {
    // The npm launcher for Codex starts a second process. Stop the whole group.
    const group = process.platform !== 'win32';
    const child = spawn(bin, args, { cwd, env, detached: group, windowsHide: true });
    let stdout = '', stderr = '', failure;
    function stop(error) {
      if (failure) return;
      failure = error;
      try { if (group && child.pid) process.kill(-child.pid, 'SIGKILL'); else child.kill('SIGKILL'); } catch { /* already closed */ }
    }
    const abort = () => stop(signal.reason);
    signal.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(() => stop(new Problem(`${bin} took too long. Try again.`, 504)), input ? 300000 : 15000);
    child.stdin.on('error', () => {}); // A missing program or rejected option can close stdin early.
    child.stdin.end(input);
    child.stdout.setEncoding('utf8').on('data', (x) => {
      stdout += x;
      if (stdout.length > 2_000_000) stop(new Problem('The answer was too long. Try a shorter question.'));
    });
    child.stderr.setEncoding('utf8').on('data', (x) => { stderr = (stderr + x).slice(-8192); });
    child.on('error', (e) => { failure = new Problem(e.code === 'ENOENT' ? `Install ${bin === 'codex' ? 'Codex CLI' : 'Claude Code'} on this computer first.` : `Couldn’t start ${bin}.`, 503); });
    child.on('close', (code) => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      if (failure) reject(failure);
      else resolve({ code, stdout, stderr });
    });
  });
}

const cleanClaude = ['--safe-mode', '--setting-sources', ''];
async function signedIn(provider, cwd, signal) {
  if (provider === 'codex') {
    const { code, stdout, stderr } = await run('codex', ['login', 'status'], cwd, signal);
    if (code === 0 && /^Logged in using ChatGPT\b/im.test(stdout + '\n' + stderr)) return;
    throw new Problem('Run “codex login” in a terminal and sign in with ChatGPT.');
  }
  const { code, stdout } = await run('claude', [...cleanClaude, 'auth', 'status', '--json'], cwd, signal);
  let auth;
  try { auth = JSON.parse(stdout); } catch { /* incompatible CLI */ }
  if (code === 0 && auth?.loggedIn && auth.authMethod === 'claude.ai' && auth.apiProvider === 'firstParty' && !auth.apiKeySource) return;
  throw new Problem('Run “claude auth login” in a terminal and sign in with your Claude account.');
}

function checkLimit(provider, diagnostic) {
  const period = /weekly limit/i.test(diagnostic) ? 'weekly ' : '';
  if (/usage limit|rate.limit|weekly limit|hit your .*limit|out of usage credits|quota exceeded/i.test(diagnostic)) {
    throw new Problem(`${APPS[provider]} has reached its ${period}usage limit. Try again later or choose another AI.`, 429);
  }
}

const instructions = SYSTEM + '\n\nAnswer the final learner message in the conversation below. Use only the conversation and its attached images. Never use tools or inspect this computer.';
const png = 'data:image/png;base64,';
function transcript(messages) {
  if (!Array.isArray(messages) || !messages.length || messages.length % 2 !== 1) throw new Problem('Expected a conversation ending in a question.');
  const images = [], lines = [];
  for (const [i, m] of messages.entries()) {
    if (m?.role !== (i % 2 ? 'assistant' : 'user') || typeof m.text !== 'string' || (m.images !== undefined && (i % 2 || !Array.isArray(m.images)))) throw new Problem('Invalid conversation.');
    lines.push(i % 2 ? 'Tutor:' : 'Learner:');
    for (const image of m.images ?? []) {
      if (typeof image !== 'string' || !image.startsWith(png + 'iVBORw0KGgo') || !/^[A-Za-z0-9+/]+={0,2}$/.test(image.slice(png.length))) throw new Problem('Expected a PNG of your handwriting.');
      if (images.length >= 20) throw new Problem('Try sending fewer pages of handwriting at once.');
      images.push(image.slice(png.length));
      lines.push(`[Attached image ${images.length}]`);
    }
    lines.push(m.text, '');
  }
  return { text: lines.join('\n'), images };
}

async function codex({ text, images }, cwd, signal) {
  const file = join(cwd, 'tutor.txt');
  await writeFile(file, instructions);
  const args = ['-a', 'never', 'exec', '--ephemeral', '--skip-git-repo-check', '--sandbox', 'read-only',
    '--ignore-user-config', '--no-subagents', '--no-read-memories', '--web-search', 'disabled',
    '-c', 'forced_login_method="chatgpt"', '-c', 'project_doc_max_bytes=0', '-c', 'model_instructions_file=' + JSON.stringify(file)];
  for (const feature of ['shell_tool', 'view_image', 'image_generation', 'apps', 'plugins', 'remote_plugin', 'hooks', 'browser_use', 'computer_use']) args.push('--disable', feature);
  for (const [i, data] of images.entries()) {
    const path = join(cwd, `${i}.png`);
    await writeFile(path, Buffer.from(data, 'base64'));
    args.push('--image', path);
  }
  const { code, stdout, stderr } = await run('codex', [...args, '-'], cwd, signal, text);
  if (code === 0) return stdout;
  checkLimit('codex', stderr);
}

async function claude({ text, images }, cwd, signal) {
  const content = images.map((data) => ({ type: 'image', source: { type: 'base64', media_type: 'image/png', data } }));
  content.push({ type: 'text', text });
  const input = JSON.stringify({ type: 'user', message: { role: 'user', content } }) + '\n';
  const { code, stdout } = await run('claude', [...cleanClaude, '-p', '--tools', '', '--strict-mcp-config',
    '--disable-slash-commands', '--no-chrome', '--permission-mode', 'dontAsk', '--no-session-persistence',
    '--system-prompt', instructions, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'], cwd, signal, input);
  if (stdout.trim()) {
    const end = JSON.parse(stdout.trim().split('\n').at(-1));
    if (end.type === 'result' && end.is_error) checkLimit('claude-code', end.result);
    if (code === 0 && end.type === 'result' && !end.is_error && end.stop_reason !== 'max_tokens') return end.result;
  }
}

/** A check only asks the program how it is signed in. Check again for every answer. */
export async function ask(provider, messages, signal) {
  if (typeof provider !== 'string' || !Object.hasOwn(APPS, provider)) throw new Problem('Choose Codex or Claude Code.');
  const prompt = messages === undefined ? null : transcript(messages);
  const cwd = await mkdtemp(join(tmpdir(), 'overlearn-'));
  try {
    await signedIn(provider, cwd, signal);
    if (!prompt) return { ready: true };
    const text = await (provider === 'codex' ? codex : claude)(prompt, cwd, signal);
    if (typeof text !== 'string' || !text.trim()) throw new Problem(`${APPS[provider]} couldn’t answer. Check your connection and usage limits, and make sure the program is up to date.`, 502);
    return { text: text.trim() };
  } finally { await rm(cwd, { recursive: true, force: true }); }
}
