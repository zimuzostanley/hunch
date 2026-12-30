// The AI that answers: a signed-in program, or the learner's own API key.
// The companies' own libraries do the talking. They are loaded when first needed.
import { APPS, computer, local, paired } from './local.js';
const KEPT = 'overlearn-ai';
/** begins: how a key of theirs starts. ours: the models to start with, best first, chosen by hand; names don't say which is newest or best. */
export const COMPANIES = {
  claude: { name: 'Claude', who: 'Anthropic', begins: /^sk-ant-/, page: 'https://platform.claude.com/keys/api-keys', ours: ['claude-sonnet-5-6', 'claude-opus-5-6'] },
  openai: { name: 'OpenAI', who: 'OpenAI', begins: /^sk-(proj|svcacct)-/, page: 'https://platform.openai.com/api-keys', ours: ['gpt-6.2-sol', 'gpt-6.1-terra', 'gpt-6-luna'] },
  gemini: { name: 'Gemini', who: 'Google', begins: /^(AIza|AQ\.)/, page: 'https://aistudio.google.com/apikey', ours: ['gemini-4-hydrogen', 'gemini-helium', 'gemini-3.8-flash'] },
};
const GOOGLE = 'https://generativelanguage.googleapis.com/v1beta/openai/', LONGEST = 48000;

/** Something to tell the learner in these words. key: it is mended where the key is. */
export class Trouble extends Error { constructor(message, key = false) { super(message); this.key = key; } }

// ---------- What is kept: { company, keys: {}, models: {}, lists: {} }, one entry for each company
let s = { company: null, keys: {}, models: {}, lists: {} }; try { s = { ...s, ...JSON.parse(localStorage.getItem(KEPT)) }; } catch { /* nothing kept, or a private window */ }
const keep = () => { try { localStorage.setItem(KEPT, JSON.stringify(s)); } catch { /* private window: good until the page closes */ } };
export const has = (company) => Object.hasOwn(APPS, company) ? paired() : Object.hasOwn(COMPANIES, company) && !!s.keys[company];
export const inUse = () => has(s.company) ? s.company : null;
export const modelOf = (company) => s.models[company];
export const modelsOf = (company) => s.lists[company] ?? [];
export function use(company) { if (has(company)) { s.company = company; keep(); } }
export function choose(company, id) { s.models[company] = id; keep(); }
/** Forgets a key. What it returns puts everything back. */
export function forget(company) { const was = structuredClone(s); for (const x of ['keys', 'models', 'lists']) delete s[x][company]; if (s.company === company) s.company = Object.keys(s.keys)[0] ?? null; keep(); return () => { s = was; keep(); }; }
export const ownerOf = (key) => Object.keys(COMPANIES).find((c) => COMPANIES[c].begins.test(key)) ?? null;

// ---------- Talking to them
const anthropic = async (key) => { const { default: Anthropic } = await import('../vendor/anthropic.js'); return new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 2 }); };
// Google turns away a browser that sends the library's own headers.
const plain = (url, init) => { const headers = new Headers(init?.headers); for (const n of [...headers.keys()]) if (n.startsWith('x-stainless-')) headers.delete(n); return fetch(url, { ...init, headers }); };
const openai = async (company, key) => { const { default: OpenAI } = await import('../vendor/openai.js'); return new OpenAI({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 2, timeout: 600000, ...(company === 'gemini' ? { baseURL: GOOGLE, fetch: plain } : {}) }); };

/** What went wrong, in words for the learner. */
export function troubleFor(e, company) {
  if (e instanceof Trouble) return e;
  if (Object.hasOwn(APPS, company)) {
    const help = computer() ? 'Check that the helper is running and allow local network access in your browser. For another device, turn on Tailscale. You can also use the private site.' : 'Check the connection and try again.';
    return new Trouble(e instanceof TypeError ? 'Can’t reach your computer. ' + help : e.message, true);
  }
  const { who } = COMPANIES[company], status = e?.status, said = String(e?.error?.error?.message ?? e?.error?.message ?? e?.message ?? '');
  if (e?.name === 'TypeError' && /import/i.test(said)) return new Trouble('That didn’t load. Check your connection.');
  if (status === undefined) { if (!/connect|network|fetch|timed? ?out|load failed/i.test(said)) console.error(e); return new Trouble(navigator.onLine === false ? 'You’re offline.' : `The connection to ${who} was lost.`); }
  // Google reports a bad key with a 400.
  if (status === 401 || status === 403 || /api key not valid|valid api key|api_key_invalid/i.test(said)) return new Trouble(`${who} didn’t accept the key.`, true);
  if (status === 402 || /credit balance|billing|insufficient_quota|exceeded your current quota/i.test(said)) return new Trouble(company === 'gemini' ? 'That’s all this Google key allows for now.' : `Your ${who} account is out of credit.`);
  if (status === 404) return new Trouble(`${who} doesn’t offer that model to your key.`, true);
  if (status === 429 || status >= 500) return new Trouble(`${who} is busy.`);
  return new Trouble(`${who} couldn’t answer that. ${said.replace(/^\d+\s*/, '').slice(0, 160)}`.trim());
}
const unfinished = (company) => new Trouble(`${COMPANIES[company].name} couldn’t finish that answer.`), declined = (company) => new Trouble(`${COMPANIES[company].name} declined to answer that.`);

/** The models a key can use. Asking for them is also how the key is tried. */
async function listed(company, key) {
  const out = [];
  if (company === 'claude') { for await (const m of (await anthropic(key)).models.list()) out.push({ id: m.id, name: m.display_name }); return out; }
  for await (const m of (await openai(company, key)).models.list()) out.push({ id: m.id.replace(/^models\//, ''), made: m.created ?? 0 });
  const good = company === 'openai' ? (x) => /^(gpt-\d|o\d)/.test(x) && !/audio|realtime|transcribe|tts|image|search|instruct/.test(x) : (x) => /^gemini-/.test(x) && !/tts|image|audio|live|embedding/.test(x);
  return out.filter((m) => good(m.id)).sort((a, b) => b.made - a.made || a.id.localeCompare(b.id)).map((m) => ({ id: m.id, name: m.id }));
}
/** Tries a key and, if it works, keeps it and uses it. */
export async function connect(company, key) {
  try {
    const list = await listed(company, key); if (!list.length) throw new Trouble(`${COMPANIES[company].who} offers this key no model that can answer.`, true);
    s.keys[company] = key; s.lists[company] = list; s.company = company;
    if (!list.some((m) => m.id === s.models[company])) s.models[company] = COMPANIES[company].ours.find((id) => list.some((m) => m.id === id)) ?? list[0].id;
    keep();
  } catch (e) { throw troubleFor(e, company); }
}

// Older Claude models refuse these settings.
const EFFORT = /^claude-(fable|mythos|opus|sonnet|haiku)-(5|4-[678])(-|$)/, FALLS_BACK = /^claude-(opus-5|fable-5-|sonnet-5-[56])/;
/** One answer. messages: [{ role, text, images? }], images as data addresses of PNGs or JPEGs. onText gets all of the answer so far, each time there is more. */
export async function talk({ company = inUse(), system, messages, signal, lesson = false, onText = () => {} }) {
  if (Object.hasOwn(APPS, company)) {
    const answer = await local(company, messages, signal, lesson);
    signal?.throwIfAborted();
    onText(answer);
    return answer;
  }
  const key = s.keys[company], model = s.models[company]; if (!key) throw new Trouble('Choose an AI first.', true);
  let text = ''; const more = (x) => { if (x) { text += x; onText(text); } };
  try {
    if (company === 'claude') {
      const stream = (await anthropic(key)).beta.messages.stream({
        model, max_tokens: LONGEST, system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }], messages: messages.map((m) => ({ role: m.role, content: m.images ? [...m.images.map((x) => ({ type: 'image', source: { type: 'base64', media_type: x.slice(5, x.indexOf(';')), data: x.split(',')[1] } })), { type: 'text', text: m.text }] : m.text })),
        ...(EFFORT.test(model) ? { output_config: { effort: 'medium' } } : {}), ...(FALLS_BACK.test(model) ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}),
      }, { signal });
      stream.on("text", (x) => more(x)); const end = await stream.finalMessage();
      if (end.stop_reason === 'refusal') throw declined(company); if (end.stop_reason === 'max_tokens') throw unfinished(company);
    } else if (company === 'openai') {
      for await (const e of await (await openai(company, key)).responses.create({ model, instructions: system, input: messages.map((m) => ({ role: m.role, content: m.images ? [...m.images.map((x) => ({ type: 'input_image', image_url: x, detail: 'high' })), { type: 'input_text', text: m.text }] : m.text })), store: false, stream: true }, { signal })) {
        if (e.type === 'response.output_text.delta') more(e.delta);
        else if (e.type === 'response.refusal.delta') throw declined(company);
        else if (e.type === 'response.incomplete') throw unfinished(company);
        else if (e.type === 'response.failed' || e.type === 'error') throw new Trouble(`OpenAI couldn’t answer that. ${(e.response?.error?.message ?? e.message ?? '').slice(0, 160)}`.trim());
      }
    } else {
      for await (const e of await (await openai(company, key)).chat.completions.create({ model, messages: [{ role: 'system', content: system }, ...messages.map((m) => ({ role: m.role, content: m.images ? [...m.images.map((x) => ({ type: 'image_url', image_url: { url: x } })), { type: 'text', text: m.text }] : m.text }))], stream: true }, { signal })) {
        const c = e.choices?.[0]; more(c?.delta?.content); if (c?.finish_reason === 'length') throw unfinished(company); if (c?.finish_reason === 'content_filter') throw declined(company);
      }
    }
  } catch (e) { signal?.throwIfAborted(); throw troubleFor(e, company); }
  signal?.throwIfAborted(); if (!text.trim()) throw unfinished(company);
  return text.trim();
}
