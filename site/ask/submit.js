import { h } from '../dom.js';
import { icon } from '../icons.js';

// Keep the send target in place and inert for the whole request. A second
// tap there (or another form submit) must never mean "cancel".
export function submitButtons(submit, cancel, abort) {
  const send = h('button', { type:'submit', class:'send', title:submit, 'aria-label':submit,
    // Keep focus until submit. Cancelling pointerdown swallows taps in WebKit.
    onmousedown:e => e.preventDefault() }, icon('send'));
  const stop = abort && h('button', { type:'button', class:'send cancel on', title:cancel, 'aria-label':cancel, onclick:abort }, icon('stop'));
  function update(working, enabled) {
    send.disabled = working || !enabled;
    send.classList.toggle('on', enabled);
    send.classList.toggle('waiting', working);
    if (stop && working) {
      if (!stop.parentElement) send.before(stop);
    } else stop?.remove();
  }
  return { send, update };
}
