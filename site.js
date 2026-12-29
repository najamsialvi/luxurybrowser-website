// Everything that moves on the home page. The page can be read and used without this file too.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.documentElement.classList.add('js');

  // ── the browser at work: pop out the score, go to another tab, the score stays and keeps counting ──
  const win = $('.win');
  if (win) {
    const app = $('.app', win), menu = $('.menu', win), hot = $('.hot-item', win), float = $('.float', win), cur = $('.cur', win), card = $('.v0 .score', win), type = $('.v1 p', win), btn = $('#demo-pause'), ball = $('.ball', win);
    const words = type.textContent.trim();
    let runs = 142, balls = 104, last = ['1', '4', '0', '2'], stop = calm, seen = true;
    const over = () => Math.floor(balls / 6) + '.' + balls % 6;
    const draw = () => $$('.score', win).forEach(s => { $('b', s).textContent = runs + '/3'; $('small', s).textContent = over() + ' overs'; $('.balls', s).replaceChildren(...last.map(x => Object.assign(document.createElement('span'), { textContent: x, className: x === '4' || x === '6' ? 'big' : '' }))); });
    const bowl = () => {
      const r = [0, 1, 1, 2, 4, 1, 0, 6, 1, 2][Math.random() * 10 | 0];
      if (++balls >= 120) { balls = 60; runs = 71; } else runs += r;
      last = [...last, String(r)].slice(-4); draw();
      const a = Math.random() * 6.28, d = r > 3 ? 1 : .25 + r * .22;
      ball.animate([{ transform: 'translate(160px,120px)' }, { transform: `translate(${160 + Math.cos(a) * 140 * d}px,${120 + Math.sin(a) * 100 * d}px)` }], { duration: 900, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' });
    };
    draw();
    const halted = () => stop || !seen || document.hidden;
    const wait = async ms => { for (let t = 0; t < ms;) { await new Promise(r => setTimeout(r, 50)); if (!halted()) t += 50; } };
    const em = () => parseFloat(getComputedStyle(win).fontSize);
    const go = async (el, dx = .5, dy = .5) => { const a = win.getBoundingClientRect(), b = el.getBoundingClientRect(); cur.style.transform = `translate(${(b.x - a.x + b.width * dx) / em()}em,${(b.y - a.y + b.height * dy) / em()}em)`; await wait(1000); };
    const click = async () => { cur.classList.add('hit'); await wait(140); cur.classList.remove('hit'); };
    const lift = () => {
      float.classList.add('on'); const a = card.getBoundingClientRect(), b = float.getBoundingClientRect();
      float.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.width / b.width})`, transformOrigin: '0 0' }, { transform: 'none', transformOrigin: '0 0' }], { duration: calm ? 0 : 750, easing: 'cubic-bezier(.3,1.25,.5,1)' });
    };
    const end = () => { app.dataset.tab = 1; float.classList.add('on'); type.textContent = words; cur.style.visibility = 'hidden'; };
    const label = () => { btn.textContent = stop ? 'Play' : 'Pause'; };
    const run = async () => {
      setInterval(() => halted() || bowl(), 1900);
      for (;;) {
        cur.style.visibility = ''; app.dataset.tab = 0; float.classList.remove('on'); type.textContent = '';
        await wait(1500); await go(card, .62, .35); card.classList.add('pick'); await wait(500); await click();
        menu.classList.add('on'); await wait(450); await go(hot, .4, .5); hot.classList.add('hot'); await wait(350); await click();
        menu.classList.remove('on'); hot.classList.remove('hot'); card.classList.remove('pick'); lift(); await wait(1500);
        await go($$('.tab', win)[1], .5, .5); await click(); app.dataset.tab = 1; await wait(500);
        for (const w of words.split(' ')) { type.textContent += w + ' '; await wait(130); }
        await wait(4200); await go($$('.tab', win)[0], .5, .5); await click();
      }
    };
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(win);
    let started = false; const start = () => { if (!started) { started = true; run(); } };
    btn.onclick = () => { stop = !stop; label(); start(); };
    btn.hidden = false; label(); if (calm) end(); else start();
  }

  // ── the drawing of areas opens its boxes when you reach it ──
  const areas = $('.areas'); if (areas) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { areas.classList.add('seen'); o.disconnect(); } }, { threshold: .45 }).observe(areas);

  // ── screenshots: arrows for the strip, and a viewer with a Close button ──
  const strip = $('.shots');
  if (strip) {
    const links = $$('a', strip); let at = 0;
    $$('.step button').forEach(b => { b.onclick = () => strip.scrollBy({ left: +b.dataset.by * strip.clientWidth * .7, behavior: calm ? 'auto' : 'smooth' }); });
    const box = document.createElement('dialog'); box.className = 'look'; box.setAttribute('aria-label', 'Screenshot');
    box.innerHTML = '<button class="bye" type="button">Close</button><button class="box-nav" type="button" data-by="-1" aria-label="Previous screenshot">\u2039</button><img alt=""><button class="box-nav" type="button" data-by="1" aria-label="Next screenshot">\u203a</button><p></p>';
    document.body.append(box);
    const show = i => { at = (i + links.length) % links.length; const img = $('img', links[at]); $('img', box).src = links[at].href; $('img', box).alt = img.alt; $('p', box).textContent = $('figcaption', links[at].parentElement).textContent; };
    const open = i => { show(i); box.showModal(); document.documentElement.style.overflow = 'hidden'; history.pushState({ look: 1 }, ''); };
    links.forEach((a, i) => a.addEventListener('click', e => { if (e.ctrlKey || e.shiftKey || e.metaKey) return; e.preventDefault(); open(i); }));
    $$('.box-nav', box).forEach(b => { b.onclick = () => show(at + +b.dataset.by); });
    $('.bye', box).onclick = () => box.close();
    box.addEventListener('click', e => { if (e.target === box || e.target.tagName === 'P') box.close(); });     // beside the picture
    box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
    box.addEventListener('close', () => { document.documentElement.style.overflow = ''; if (history.state && history.state.look) history.back(); links[at].focus({ preventScroll: true }); });
    addEventListener('popstate', () => { if (box.open) box.close(); });                                           // the Back button closes it too
    let x0 = null; box.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(at + (d < 0 ? 1 : -1)); });
  }

  // ── the feature wheel, built from the list on the page ──
  const list = $('.more dl');
  if (list) {
    const items = $$('div', list).map(d => ({ name: $('dt', d).textContent, text: $('dd', d).innerHTML })), n = items.length, unit = 360 / n;
    const wheel = document.createElement('div'); wheel.className = 'wheel'; wheel.setAttribute('role', 'group'); wheel.setAttribute('aria-label', 'Features'); let turn = 0;
    const hub = document.createElement('div'); hub.className = 'hub'; hub.setAttribute('aria-live', 'polite');
    const spokes = items.map((it, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'spoke'; b.textContent = it.name; b.onclick = () => { if (!moved) to(i); }; wheel.append(b); return b; });
    wheel.append(hub); let now = -1, moved = false;
    const paint = () => {
      spokes.forEach((b, i) => { const a = i * unit + turn; b.style.transform = `rotate(${a}deg) translateY(-256px) rotate(${-a}deg)`; });
      const k = ((Math.round(-turn / unit) % n) + n) % n;
      if (k !== now) { now = k; spokes.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); hub.innerHTML = '<h3></h3><p></p>'; $('h3', hub).textContent = items[k].name; $('p', hub).innerHTML = items[k].text; }
    };
    const to = i => { let d = -i * unit - turn; d = ((d + 180) % 360 + 360) % 360 - 180; turn += d; paint(); };
    const ang = e => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - r.y - r.height / 2, e.clientX - r.x - r.width / 2) * 180 / Math.PI; };
    let hold = null;
    wheel.addEventListener('pointerdown', e => { hold = { a: ang(e), t: turn }; moved = false; });
    addEventListener('pointermove', e => { if (!hold) return; let d = ang(e) - hold.a; d = ((d + 180) % 360 + 360) % 360 - 180; if (!moved && Math.abs(d) < 3) return; moved = true; wheel.classList.add('drag'); hold.a += d; hold.t += d; turn = hold.t; paint(); });
    const drop = () => { if (!hold) return; hold = null; wheel.classList.remove('drag'); if (moved) { turn = Math.round(turn / unit) * unit; paint(); setTimeout(() => { moved = false; }); } };
    addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    wheel.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const k = (now + d + n) % n; to(k); spokes[k].focus({ preventScroll: true }); });
    list.after(wheel); list.parentElement.parentElement.classList.add('wheel-on'); list.parentElement.classList.add('wheel-on'); paint();
  }

  // ── archery ──
  const play = $('#play-archery');
  if (play) play.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || innerWidth < 720) return; e.preventDefault(); const f = document.createElement('iframe'); f.src = play.getAttribute('href') + 'index.html'; f.title = 'Archery game'; play.replaceWith(f); f.focus(); });

  // ── message form ──
  const form = $('#write');
  form?.addEventListener('submit', async e => {
    e.preventDefault();
    const said = $('#said'), go = $('button', form);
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
