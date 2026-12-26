// The small pop-out demo at the top, and the message form. The page works without this file too.
(() => {
  const stack = document.querySelector('.stack');
  if (stack) {
    const note = stack.querySelector('p');
    const set = (bit, out) => {
      const b = bit.querySelector('button'), name = bit.dataset.name;
      (out ? stack : document.querySelector('.slot[data-name="' + name + '"]')).append(bit);
      b.textContent = out ? 'Put back' : 'Pop out'; b.setAttribute('aria-label', b.textContent + ': ' + name);
      note.hidden = !!stack.querySelector('.bit');
    };
    document.querySelectorAll('.bit').forEach(bit => bit.querySelector('button').addEventListener('click', e => {
      const from = bit.getBoundingClientRect(); set(bit, !bit.closest('.stack')); const to = bit.getBoundingClientRect(); e.currentTarget.focus({ preventScroll: true });
      if (!matchMedia('(prefers-reduced-motion:reduce)').matches) bit.animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }));
  }
  const form = document.querySelector('#write');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const said = document.querySelector('#said'), go = form.querySelector('button');
    go.disabled = true; said.textContent = 'Sending\u2026';
    try {
      const r = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.success) throw 0;
      form.reset(); said.textContent = 'Message sent. Thank you.';
    } catch { said.textContent = 'The message was not sent. Check your connection and send it again.'; }
    go.disabled = false;
  });
})();
