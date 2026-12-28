// Inside the sealed box. The page sends { check: code } or { show: code, rest, wait, big }; the box answers with { faults }, { still }, { height } and { broken }.
import { H, W, mount, painter } from '../lessons/stage.js';
import { h, tex } from '../dom.js';
import { icon } from '../icons.js';
import { onPace, setPace } from '../pace.js';
import { built } from './check.js';
import { shot } from './shot.js';

const tell = (x) => parent.postMessage(x, '*'), LIMIT = 12000;
let playing = null;

function check(code) {
  // From in here a thread can start neither from an address nor as a module, so it starts from a line that brings the checker in.
  const url = URL.createObjectURL(new Blob([`import(${JSON.stringify(new URL('./checker.js', import.meta.url).href)}).catch((e) => postMessage({ failed: String(e) }));`], { type: 'text/javascript' })), w = new Worker(url);
  let timer = 0; const end = (x) => { clearTimeout(timer); w.terminate(); URL.revokeObjectURL(url); tell(x); };
  w.onmessage = ({ data }) => {
    if (data.failed) { end(data); return; } if (data !== 'ready') { end({ faults: data }); return; }
    timer = setTimeout(() => end({ faults: [{ text: 'the code never finishes, or is far too slow', grave: true }] }), LIMIT); w.postMessage(code);
  };
  w.onerror = (e) => end({ failed: e.message || 'the checker did not start' });
}

/** A small picture of how it ends, for the list of saved ones. */
function still(L) {
  try {
    const c = Object.assign(document.createElement('canvas'), { width: W * 0.8, height: H * 0.8 }), x = c.getContext('2d'); x.scale(0.8, 0.8);
    const g = painter(x, { put() {}, trim() {} }), v = { ...Object.fromEntries((L.controls ?? []).map((k) => [k.id, k.value])), ...structuredClone(L.state ?? {}), ...(L.orbit ? { turn: 0, tilt: 0 } : {}) };
    g.begin(); if (L.view) g.view(L.view, L.stretch); L.draw(g, () => 1, v); g.end();
    x.globalCompositeOperation = 'destination-over'; x.globalAlpha = 1; x.fillStyle = '#0e1116'; x.fillRect(0, 0, W, H); tell({ still: c.toDataURL('image/jpeg', 0.7) });
  } catch { /* the list does without */ }
}

/** rest: it stands at its end. wait: it stands at its start until it is told to play. */
function show(code, rest, wait) {
  document.body.replaceChildren();
  let L; try { L = built(code); } catch (e) { tell({ broken: e.message }); return; }
  const draw = L.draw; let told = false; L.draw = (...a) => { try { draw(...a); } catch (e) { if (!told) { told = true; tell({ broken: e.message }); } } };
  const film = mount(document.body, L, { write: () => { const box = document.querySelector('.stagebox'), { beat } = film.now(); tell({ write: { still: shot(box, 1120 / box.clientWidth).toDataURL('image/png'), step: beat + 1, say: L.beats[beat].say } }); } }), say = document.querySelector('.say');
  // The words of every step share one place, unseen but for the one that is said: it is as tall as the longest needs, and the controls never move.
  for (const b of L.beats) say.after(h('p', { class: 'say unsaid', 'aria-hidden': 'true' }, tex(b.say)));
  document.querySelector('.play').append(h('button', { type: 'button', class: 'grow', title: 'Enlarge', 'aria-label': 'Enlarge', onclick: () => tell({ grow: true }) }, icon('grow')));
  // A still picture has nothing to play.
  const one = film.count === 1; document.documentElement.classList.toggle('one', one); playing = wait && !one ? film.play : null;
  if (rest || one) film.seek(film.count - 1); else if (wait) film.pause(); still({ ...L, draw });
}

addEventListener('message', ({ source, data }) => {
  if (source !== parent || !data) return;
  if ('big' in data) document.documentElement.classList.toggle('big', data.big);
  for (const k of ['inset', 'larger']) if (k in data) document.documentElement.classList.toggle(k, data[k]);
  if (data.pace) setPace(data.pace, true);
  if (data.check !== undefined) check(data.check);
  if (data.show !== undefined) show(data.show, data.rest, data.wait);
  if (data.play) { playing?.(); playing = null; }
});
onPace((x) => tell({ pace: x }));
addEventListener('keydown', (e) => { if (e.key === 'Escape') tell({ escape: true }); });
new ResizeObserver(() => tell({ height: Math.ceil(document.body.getBoundingClientRect().height), width: innerWidth })).observe(document.body);
// Labels are drawn with the maths fonts and library, which the page's own script tag brings first.
tell({ ready: true });
