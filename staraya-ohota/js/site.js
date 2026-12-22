(() => {
  const root = document.documentElement;
  /* the header becomes a strip of paper once the page has moved */
  const top = document.querySelector('.top'); const over = () => top.classList.toggle('is-over', scrollY > 8); addEventListener('scroll', over, { passive: true }); over();
  /* paper theatre: figures travel with the scroll and step like cut-out puppets */
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const cast = [...document.querySelectorAll('[data-run]')].map((el) => { const r = el.dataset.run.trim().split(/\s+/).map(Number); while (r.length < 6) r.push(0); return { el, r, p: null, y: 0, h: 0 }; });
  let raf = 0, stop = 0;
  const measure = () => { cast.forEach((c) => { const b = c.el.offsetParent.getBoundingClientRect(); c.y = b.top + scrollY + c.el.offsetTop; c.h = c.el.offsetHeight; c.hero = !!c.el.closest('.hero'); }); };
  const frame = () => {
    raf = 0; const vh = innerHeight, u = Math.min(innerWidth / 100, 16); let live = false;
    cast.forEach((c) => {
      const near = c.y < scrollY + vh * 1.3 && c.y + c.h > scrollY - vh * .3; if (!near && c.p !== null) return;
      const t = c.hero ? Math.min(1, scrollY / (vh * .9)) : Math.min(1, Math.max(0, (scrollY + vh - c.y) / (vh + c.h)));
      c.p = c.p === null ? t : c.p + (t - c.p) * .16; if (Math.abs(t - c.p) > .0008) live = true; else c.p = t;
      const [x0, x1, y0, y1, a0, a1] = c.r, m = (a, b) => a + (b - a) * c.p, side = innerWidth > 1000 ? 1 : c.hero ? 0 : .4; c.el.style.transform = `translate3d(${(m(x0, x1) * u * side).toFixed(2)}px,${(m(y0, y1) * u).toFixed(2)}px,0) rotate(${m(a0, a1).toFixed(2)}deg)`;
    });
    if (live) { root.classList.add('is-run'); clearTimeout(stop); stop = setTimeout(() => root.classList.remove('is-run'), 160); raf = requestAnimationFrame(frame); }
  };
  const kick = () => { if (!raf && !still.matches) raf = requestAnimationFrame(frame); };
  if (cast.length && !still.matches) { measure(); kick(); addEventListener('scroll', kick, { passive: true }); addEventListener('resize', () => { measure(); kick(); }); addEventListener('load', () => { measure(); kick(); }); }
  /* the opening run starts when the hounds and the hare are drawn */
  const hero = document.querySelector('.hero');
  if (hero) { const go = () => { hero.classList.add('is-on'); if (!still.matches) { root.classList.add('is-run'); setTimeout(() => root.classList.remove('is-run'), 1700); } }; Promise.race([Promise.all([...hero.querySelectorAll('.f-borzye img,.f-zayac img')].map((i) => i.decode().catch(() => {}))), new Promise((r) => { setTimeout(r, 2500); })]).then(go); }
  /* paper snow over the winter spread: punched dots fall in steps, only while the spread is on screen */
  document.querySelectorAll('canvas.sneg').forEach((cv) => {
    if (still.matches) return; const g = cv.getContext('2d'); let W = 0, H = 0, k = 1, on = false, last = 0, dots = [];
    const size = () => { const r = cv.getBoundingClientRect(); k = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * k; cv.height = H * k; const n = Math.round(Math.min(130, W * H / 7000)); dots = Array.from({ length: n }, (_, i) => ({ x: Math.random() * W, y: Math.random() * H, r: 1.8 + (i % 5) * .85, v: 24 + (i % 7) * 7, a: Math.random() * 6 })); };
    const draw = (t) => { if (!on) return; requestAnimationFrame(draw); if (t - last < 83) return; const dt = Math.min(.1, (t - last) / 1000); last = t; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#f9f3e8'; dots.forEach((d) => { d.y += d.v * dt; d.a += dt; d.x += Math.sin(d.a) * .8; if (d.y > H + 5) { d.y = -5; d.x = Math.random() * W; } g.globalAlpha = Math.min(1, d.y / 70, (H - d.y) / 110); if (g.globalAlpha > 0) { g.beginPath(); g.arc(d.x, d.y, d.r, 0, 6.3); g.fill(); } }); };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { if (!W) size(); requestAnimationFrame(draw); } }).observe(cv); addEventListener('resize', () => { if (W) size(); });
  });
  /* menu */
  const btn = document.querySelector('.burger'), drawer = document.getElementById('drawer');
  if (btn && drawer) {
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню'); drawer.hidden = !open; root.classList.toggle('is-menu', open); };
    btn.addEventListener('click', () => set(drawer.hidden));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) { set(false); btn.focus(); } });
    matchMedia('(min-width:1241px)').addEventListener('change', (m) => { if (m.matches) set(false); });
    addEventListener('pageshow', (e) => { if (e.persisted) set(false); });
  }
  /* pages open at once: the next one is loaded while the finger is still on the link */
  const seen = new Set();
  const warm = (a) => { if (!a || a.origin !== location.origin || !/\.html$/.test(a.pathname) || a.pathname === location.pathname || seen.has(a.pathname)) return; seen.add(a.pathname); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.pathname; document.head.append(l); };
  ['pointerenter', 'touchstart', 'focusin'].forEach((t) => document.addEventListener(t, (e) => { if (e.target.closest) warm(e.target.closest('a[href]')); }, { capture: true, passive: true }));
  (window.requestIdleCallback || ((f) => setTimeout(f, 1200)))(() => document.querySelectorAll('.nav a, .drawer nav a').forEach(warm));
  /* photo viewer */
  const shots = [...document.querySelectorAll('[data-shot]')];
  if (shots.length) {
    const box = document.createElement('div'); box.className = 'box'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Просмотр фото');
    box.innerHTML = '<img alt=""><button type="button" class="box__p" aria-label="Предыдущее фото"><svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8"/></svg></button><button type="button" class="box__n" aria-label="Следующее фото"><svg viewBox="0 0 24 24"><path d="m9 4 8 8-8 8"/></svg></button><button type="button" class="box__x" aria-label="Закрыть"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></button>';
    document.body.append(box);
    const im = box.querySelector('img'); let i = 0;
    const show = (n) => { i = (n + shots.length) % shots.length; im.src = shots[i].dataset.shot; im.alt = shots[i].querySelector('img').alt; };
    const close = () => { box.hidden = true; root.classList.remove('is-menu'); shots[i].focus({ preventScroll: true }); };
    shots.forEach((b, n) => b.addEventListener('click', () => { show(n); box.hidden = false; root.classList.add('is-menu'); box.querySelector('.box__x').focus(); }));
    box.querySelector('.box__p').addEventListener('click', () => show(i - 1)); box.querySelector('.box__n').addEventListener('click', () => show(i + 1)); box.querySelector('.box__x').addEventListener('click', close);
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    let x = null; box.addEventListener('touchstart', (e) => { x = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (x === null) return; const d = e.changedTouches[0].clientX - x; x = null; if (Math.abs(d) > 45) show(i + (d < 0 ? 1 : -1)); });
    document.addEventListener('keydown', (e) => { if (box.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'Tab') { const b = [...box.querySelectorAll('button')], k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } });
  }
  /* plain Yandex map; on phones one finger scrolls the page, two fingers move the map */
  const maps = document.querySelectorAll('[data-map]'); let api;
  const load = () => api || (api = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU'; s.async = true; s.onload = () => (window.ymaps ? ymaps.ready(() => ok(ymaps)) : no()); s.onerror = no; document.head.append(s); }));
  const start = (box) => load().then((Y) => {
    const c = [+box.dataset.lat, +box.dataset.lon];
    const m = new Y.Map(box.querySelector('.map__live'), { center: c, zoom: 14, controls: ['zoomControl'] }, { suppressMapOpenBlock: true, yandexMapDisablePoiInteractivity: true });
    m.behaviors.disable('scrollZoom'); if (matchMedia('(pointer:coarse)').matches) m.behaviors.disable('drag');
    m.geoObjects.add(new Y.Placemark(c, { hintContent: 'Конюшня «Старая Охота»', balloonContent: '<b>Конюшня «Старая Охота»</b><br>Старобелокуриха, Северо-Западная, 13<br>8 923 160-21-12' }, { preset: 'islands#dotIcon', iconColor: '#391b3e' }));
    box.classList.add('is-live');
  }).catch(() => {});
  if (maps.length) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } }), { rootMargin: '300px' }); maps.forEach((m) => io.observe(m)); }
})();
