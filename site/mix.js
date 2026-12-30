// The full list is known before all the practice books finish loading.
// Editing one selection must keep preferences for books still on the way.
import { icon } from './icons.js';
import { h } from './dom.js';
import { GROUPS } from './map.js';
import { COUNTS } from './counts.js';
import { subjects } from './core.js';

const groups = GROUPS.map(([label, ids]) => [label, ids.filter(id => COUNTS[id])]).filter(([, ids]) => ids.length);
const ids = groups.flatMap(([, ids]) => ids);
export function practiceMix(state, commit) {
  const selected = () => {
    const on = ids.filter(id => !state().off?.list.includes(id));
    return on.length ? on : ids;
  };
  const includes = id => selected().includes(id);
  const summary = () => {
    const on = selected();
    return on.length === ids.length ? 'All subjects' : on.length === 1 ? subjects[on[0]] : on.length + ' subjects';
  };
  const set = active => {
    if (!active.length) return;
    commit(ids.filter(id => !active.includes(id)));
  };
  const change = (id, checked) => set(checked ? [...selected(), id] : selected().filter(x => x !== id));
  function panel(done) {
    const count = h('b', { role: 'status' });
    const all = h('button', { type: 'button', title: 'Select all', 'aria-label': 'Select all', onclick: () => { set(ids); redraw(); } }, icon('all'));
    const rows = new Map();
    function redraw() {
      const on = selected();
      count.textContent = on.length + ' of ' + ids.length + ' subjects';
      all.disabled = on.length === ids.length;
      for (const [id, {box, only}] of rows) {
        box.checked = on.includes(id);
        only.disabled = box.disabled = on.length === 1 && box.checked;
      }
    }
    const sections = groups.map(([label, list]) => h('section', null, h('h3', null, label), list.map(id => {
      const box = h('input', { type: 'checkbox', onchange: () => { change(id, box.checked); redraw(); } });
      const only = h('button', { type:'button', title: 'Only ' + subjects[id], 'aria-label': 'Only ' + subjects[id], onclick: () => { set([id]); redraw(); } }, icon('only'));
      rows.set(id, {box, only});
      return h('div', null, h('label', null, box, subjects[id]), only);
    })));
    redraw();
    return h('div', {class: 'mix-list'},
      h('p', null, 'Applies to your next question.'),
      h('div', {class:'mix-actions'}, count, all, h('button', {type:'button', title:'Done', 'aria-label':'Done', onclick:done}, icon('check'))), sections);
  }
  return { includes, summary, change, selected, panel };
}
