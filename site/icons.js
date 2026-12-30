import { h } from './dom.js';

// Shared controls follow Overboard and Overhand on a 24 x 24 grid.
// Strings are path data. Keep circles as primitives for concentric rings and sliders.
const circle = (cx, cy, r) => ({ cx, cy, r });
const SHAPES = {
  add: ['M12 5v14M5 12h14'],
  context: ['M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4'],
  practice: [circle(12, 12, 8.5), circle(12, 12, 4.5), 'M12 12h.01'],
  skills: ['M12 6.500C10 5 7 4.500 4 5v13c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.500-6 0-8 1.500zM12 6.500v13'],
  progress: ['M4 20h16M6 16v-5M12 16V4M18 16V8'],
  mix: ['M4 7h16M7 12h10M10 17h4'],
  notebook: ['M18.5 10V4H7a2.5 2.5 0 0 0-2.5 2.5V18A2.5 2.5 0 0 1 7 15.5h4M4.5 18A2.5 2.5 0 0 0 7 20.5h4M8.5 8h6M17.5 13v7M14 16.5h7'],
  all: ['M2 12l4 4L15 6M10 14l2 2L22 6'],
  only: ['M4 8.500V5.500A1.500 1.500 0 0 1 5.500 4h3M15.500 4h3A1.500 1.500 0 0 1 20 5.500v3M20 15.500v3a1.500 1.500 0 0 1-1.500 1.500h-3M8.500 20h-3A1.500 1.500 0 0 1 4 18.500v-3', circle(12, 12, 3)],
  prev: ['M15 5l-7 7 7 7'],
  next: ['M9 5l7 7-7 7'],
  play: ['M8 5.500v13l10-6.500z'],
  pause: ['M9 6v12', 'M15 6v12'],
  replay: ['M4.500 12a7.500 7.500 0 1 0 2.600-5.700M4.500 4.500v4.300h4.300'],
  hint: ['M9.500 18h5M10.500 21h3M12 3a6 6 0 0 0-3.500 10.900c.600.500 1 1.200 1 2.100h5c0-.900.400-1.600 1-2.100A6 6 0 0 0 12 3z'],
  example: ['M9.5 8.5h9a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 8 19v-9a1.5 1.5 0 0 1 1.5-1.5z', 'M16 8.5V5a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 4 5v9a1.5 1.5 0 0 0 1.5 1.5H8'],
  watch: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M10.3 8.8v6.4l5-3.2z'],
  show: ['M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z', circle(12, 12, 3)],
  check: ['M5 12.500l4.500 4.500L19 7.500'],
  search: [circle(11, 11, 6), 'M15.500 15.500L20 20'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  copy: ['M8.5 5H7a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 7 20h10a1.5 1.5 0 0 0 1.5-1.5v-12A1.5 1.5 0 0 0 17 5h-1.5', 'M10 3.5h4A1.5 1.5 0 0 1 15.5 5v1.5h-7V5A1.5 1.5 0 0 1 10 3.5z', 'M9 11.5h6', 'M9 15h4'],
  ask: ['M5 5h14v10.500h-7.500L7 19.500v-4H5z'],
  down: ['M5 9l7 7 7-7'],
  chats: ['M4 4.5h16v12H11l-5 4v-4H4zM8 9h8M8 12.5h5'],
  settings: ['M4 7h9M17 7h3M4 17h3M11 17h9', circle(15, 7, 2), circle(9, 17, 2)],
  send: ['M12 19V5M6 11l6-6 6 6'],
  stop: ['M7.500 7.500h9v9h-9z'],
  saved: ['M7 4h10a1 1 0 0 1 1 1v15l-6-4.200L6 20V5a1 1 0 0 1 1-1z'],
  key: ['M8 11.500a4 4 0 1 1 0 8 4 4 0 0 1 0-8z', 'M10.900 12.600L19 4.500', 'M15.500 8l3 3'],
  share: ['M12 15V4M8 7.500L12 3.500l4 4M6 11H5v9h14v-9h-1'],
  open: ['M5 12h14', 'M13 6l6 6-6 6'],
  pen: ['M4.500 19.500l1-4.300L16.200 4.500a1.700 1.700 0 0 1 2.400 0l.9.9a1.700 1.700 0 0 1 0 2.400L8.800 18.500z', 'M14 6.700l3.300 3.300'],
  photo: ['M5.500 5h13A1.500 1.500 0 0 1 20 6.500v11a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500v-11A1.500 1.500 0 0 1 5.500 5z', 'M4 16l4.500-4.500 4 4 2.500-2.500 5 5', 'M15.200 8.200a1.300 1.300 0 1 1 0 2.600 1.300 1.300 0 0 1 0-2.600z'],
  camera: ['M5.500 7.500h2.700l1.500-2.500h4.600l1.500 2.500h2.700A1.500 1.500 0 0 1 20 9v8.500a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500V9a1.500 1.500 0 0 1 1.500-1.500z', 'M12 9.700a3.300 3.300 0 1 1 0 6.600 3.300 3.300 0 0 1 0-6.600z'],
  eraser: ['M8.300 19.500l-4-4a1.500 1.500 0 0 1 0-2.100l8.400-8.400a1.500 1.500 0 0 1 2.100 0l4.700 4.700a1.500 1.500 0 0 1 0 2.100l-7.700 7.700z', 'M8.400 9.300l6.800 6.800', 'M8.300 19.500H20'],
  undo: ['M8.500 5L4.500 9l4 4', 'M4.500 9h9.750a5.250 5.250 0 0 1 0 10.500H9'],
  move: ['M12 4v16', 'M4 12h16', 'M9.500 6.500L12 4l2.500 2.500', 'M9.500 17.500L12 20l2.500-2.500', 'M6.500 9.500L4 12l2.500 2.500', 'M17.500 9.500L20 12l-2.500 2.500'],
  resize: ['M6 6l12 12', 'M6 11V6h5', 'M18 13v5h-5'],
  bin: ['M5 7h14M9.500 7V4.500h5V7M7 7l.8 12.500h8.400L17 7M10.500 10.500v5.500M13.500 10.500v5.500'],
  grow: ['M14 4.500h5.500V10', 'M10 19.500H4.500V14', 'M19.500 4.500l-6 6', 'M4.500 19.500l6-6'],
  shrink: ['M19 10.500h-5.500V5', 'M5 13.500h5.500V19', 'M13.500 10.500l6-6', 'M10.500 13.500l-6 6'],
};
const NS = 'http://www.w3.org/2000/svg';
/** An icon by name. It's hidden from screen readers, so the button it sits in needs words or an aria-label. */
export function icon(name) {
  const el = document.createElementNS(NS, 'svg'); el.setAttribute('viewBox', '0 0 24 24'); el.setAttribute('class', `icon icon-${name}`); el.setAttribute('aria-hidden', 'true');
  for (const shape of SHAPES[name]) {
    const path = typeof shape === 'string';
    const node = document.createElementNS(NS, path ? 'path' : 'circle');
    const attrs = path ? { d: shape } : shape;
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    el.append(node);
  }
  return el;
}
export const icons = Object.keys(SHAPES);

export const tool = (name, label, onclick) => h('button', {
  type: 'button', class: 'tool', title: label, 'aria-label': label, onclick,
}, icon(name));
