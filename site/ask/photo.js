// Photos: taken with the camera, chosen from what is on the device, or pasted. Each is made as small as an AI needs it, turned the right way up,
// and written anew, which leaves behind what a camera adds, such as the place where it was taken. A photo: { src, w, h, bright: ink over it has to be dark }.
import { h } from '../dom.js';
import { icon } from '../icons.js';

const LONG = 1568;
export const MOST = 4;
/** Reads one file. Throws where the browser can't. */
export async function read(file) {
  const url = URL.createObjectURL(file), im = new Image();
  try {
    im.src = url; await im.decode(); const k = Math.min(1, LONG / Math.max(im.naturalWidth, im.naturalHeight)), c = h('canvas', { width: Math.max(1, Math.round(im.naturalWidth * k)), height: Math.max(1, Math.round(im.naturalHeight * k)) }), g = c.getContext('2d', { alpha: false });
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
    const s = h('canvas', { width: 32, height: 32 }), t = s.getContext('2d'); t.drawImage(c, 0, 0, 32, 32); const d = t.getImageData(0, 0, 32, 32).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    return { src: c.toDataURL('image/jpeg', 0.86), w: c.width, h: c.height, bright: sum / 1024 > 115 };
  } finally { URL.revokeObjectURL(url); }
}
/** The pictures among what was pasted. */
export const pasted = (e) => [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith('image/'));

/**
 * The button that adds photos. got(files) is called with what was taken or chosen.
 * A phone or tablet is asked which of the two it is to be, as Android's own picker leaves out the camera. Apple's asks by itself, and a computer only has files.
 */
export function photoButton(got) {
  const own = () => matchMedia('(pointer:coarse)').matches && !/Mac|iPhone|iPad/.test(navigator.userAgent);
  const input = (more) => h('input', { type: 'file', accept: 'image/*', hidden: true, tabIndex: -1, ...more, onchange: (e) => { const files = [...e.target.files]; e.target.value = ''; if (files.length) got(files); } });
  const files = input({ multiple: true }), camera = input({}); camera.setAttribute('capture', 'environment');
  const pick = (name, label, from) => h('button', { type: 'button', class: 'tool', title: label, 'aria-label': label, onclick: () => { show(false); from.click(); } }, icon(name));
  const both = h('div', { class: 'both', role: 'group', 'aria-label': 'Add a photo', hidden: true }, pick('camera', 'Take a photo', camera), pick('photo', 'Choose a photo', files));
  const b = h('button', { type: 'button', class: 'tool', title: 'Add a photo', 'aria-label': 'Add a photo', onclick: () => { if (own()) show(both.hidden); else files.click(); } }, icon('photo'));
  const el = h('div', { class: 'photo', onkeydown: (e) => { if (e.key === 'Escape' && !both.hidden) { e.preventDefault(); e.stopPropagation(); show(false); b.focus({ preventScroll: true }); } } }, b, both, files, camera);
  const away = (e) => { if (!el.contains(e.target)) show(false); };
  function show(on) { both.hidden = !on; b.setAttribute('aria-expanded', String(on)); document[on ? 'addEventListener' : 'removeEventListener']('pointerdown', away, true); }
  return el;
}
