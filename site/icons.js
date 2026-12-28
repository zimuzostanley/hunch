// One set of thin line icons, drawn on a 24 x 24 grid in the colour of the text beside them.
const LINES = {
  prev: ['M15 5l-7 7 7 7'],
  next: ['M9 5l7 7-7 7'],
  play: ['M8.5 5.5v13l10-6.5z'],
  pause: ['M9 6v12', 'M15 6v12'],
  replay: ['M5 12a7 7 0 1 0 2.3-5.2', 'M5 4.2v4.3h4.3'],
  hint: ['M9.6 17.5h4.8', 'M10.6 20.5h2.8', 'M12 3.5a5.7 5.7 0 0 0-3.4 10.3c.7.5 1 1.1 1 1.9v1.8h4.8v-1.8c0-.8.3-1.4 1-1.9A5.7 5.7 0 0 0 12 3.5z'],
  example: ['M9.5 8.5h9a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 8 19v-9a1.5 1.5 0 0 1 1.5-1.5z', 'M16 8.5V5a1.5 1.5 0 0 0-1.5-1.5h-9A1.5 1.5 0 0 0 4 5v9a1.5 1.5 0 0 0 1.5 1.5H8'],
  watch: ['M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17z', 'M10.3 8.8v6.4l5-3.2z'],
  show: ['M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z', 'M12 9.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z'],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  search: ['M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13z', 'M15.3 15.3l4.7 4.7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  copy: ['M8.5 5H7a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 7 20h10a1.5 1.5 0 0 0 1.5-1.5v-12A1.5 1.5 0 0 0 17 5h-1.5', 'M10 3.5h4A1.5 1.5 0 0 1 15.5 5v1.5h-7V5A1.5 1.5 0 0 1 10 3.5z', 'M9 11.5h6', 'M9 15h4'],
  ask: ['M12 4c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.1-2.900-.4L4.800 20l1.200-3.600C4.400 15.100 3.500 13.200 3.500 11c0-3.900 3.800-7 8.500-7z'],
  down: ['M5 9l7 7 7-7'],
  more: ['M5.200 12h.01', 'M12 12h.01', 'M18.800 12h.01'],
  send: ['M12 19V5.500', 'M6 11.500l6-6 6 6'],
  stop: ['M7.500 7.500h9v9h-9z'],
  saved: ['M7 4h10a1 1 0 0 1 1 1v15l-6-4.200L6 20V5a1 1 0 0 1 1-1z'],
  key: ['M8 11.500a4 4 0 1 1 0 8 4 4 0 0 1 0-8z', 'M10.900 12.600L19 4.500', 'M15.500 8l3 3'],
  share: ['M12 15V3.800', 'M7.800 8L12 3.800 16.200 8', 'M5.500 12.500v7h13v-7'],
  open: ['M5 12h14', 'M13 6l6 6-6 6'],
  pen: ['M4.500 19.500l1-4.300L16.200 4.500a1.700 1.700 0 0 1 2.400 0l.9.9a1.700 1.700 0 0 1 0 2.400L8.800 18.500z', 'M14 6.700l3.300 3.300'],
  eraser: ['M8.300 19.500l-4-4a1.500 1.500 0 0 1 0-2.100l8.400-8.400a1.500 1.500 0 0 1 2.100 0l4.700 4.700a1.500 1.500 0 0 1 0 2.100l-7.700 7.700z', 'M8.400 9.300l6.800 6.800', 'M8.300 19.500H20'],
  undo: ['M8.500 5L4.500 9l4 4', 'M4.500 9h9.750a5.250 5.250 0 0 1 0 10.500H9'],
  bin: ['M4.500 7h15', 'M9 7V4.500h6V7', 'M6.500 7l.8 12.500h9.400L17.500 7'],
  grow: ['M14 4.500h5.500V10', 'M10 19.500H4.500V14', 'M19.500 4.500l-6 6', 'M4.500 19.500l6-6'],
  shrink: ['M19 10.500h-5.500V5', 'M5 13.500h5.500V19', 'M13.500 10.500l6-6', 'M10.500 13.500l-6 6'],
};
const NS = 'http://www.w3.org/2000/svg';
/** An icon by name. It's hidden from screen readers, so the button it sits in needs words or an aria-label. */
export function icon(name) {
  const el = document.createElementNS(NS, 'svg'); el.setAttribute('viewBox', '0 0 24 24'); el.setAttribute('class', `icon icon-${name}`); el.setAttribute('aria-hidden', 'true');
  for (const d of LINES[name]) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); el.append(p); }
  return el;
}
export const icons = Object.keys(LINES);
