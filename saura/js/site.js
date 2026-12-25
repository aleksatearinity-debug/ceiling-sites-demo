(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const menu = $('#menu'), mb = $('.menu-btn');
  if (menu && mb) {
    const set = (on) => { menu.classList.toggle('is-on', on); mb.setAttribute('aria-expanded', on); d.documentElement.style.overflow = on ? 'hidden' : ''; (on ? $('[data-zakryt]', menu) : mb).focus({ preventScroll: true }); };
    mb.addEventListener('click', () => set(true));
    $('[data-zakryt]', menu).addEventListener('click', () => set(false));
    menu.addEventListener('click', (e) => { if (e.target.closest('nav a')) set(false); });
    menu.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') set(false);
      if (e.key !== 'Tab') return;
      const f = $$('a,button', menu), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
    });
    matchMedia('(min-width:901px)').addEventListener('change', (e) => { if (e.matches && menu.classList.contains('is-on')) set(false); });
  }
  const dni = $('[data-dni]');
  if ('IntersectionObserver' in window && !d.body.classList.contains('zap')) {
    if (dni) new IntersectionObserver(([e]) => d.body.classList.toggle('is-nizhe', !e.isIntersecting && e.boundingClientRect.top < 80), { rootMargin: '-60px 0px 0px' }).observe(dni);
  }
  const now = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map((x) => [x.type, x.value])); return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour }; };
  const iso = (x) => `${x.getUTCFullYear()}-${String(x.getUTCMonth() + 1).padStart(2, '0')}-${String(x.getUTCDate()).padStart(2, '0')}`;
  const wd = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  window.saura = { now, iso, wd };
  if (dni) {
    const n = now(), first = n.h < 17 ? 0 : 1, box = $('.dni', dni); box.textContent = '';
    for (let i = first; i < first + 3; i++) {
      const x = new Date(Date.UTC(n.y, n.m - 1, n.d + i)), a = d.createElement('a');
      a.className = 'den'; a.href = `zapis.html?d=${iso(x)}`;
      a.textContent = i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : `${wd[x.getUTCDay()]}, ${x.getUTCDate()}`;
      box.append(a);
    }
    const o = d.createElement('a'); o.className = 'den den--esche'; o.href = 'zapis.html'; o.textContent = 'Позже'; box.append(o);
  }
  const pb = $$('.proc__b');
  if (pb.length) {
    const op = (b, on) => { b.closest('.proc').classList.toggle('is-open', on); b.setAttribute('aria-expanded', on); };
    const ad = () => { const s = location.hash && d.getElementById(location.hash.slice(1)), b = s && $('.proc__b', s); if (b) op(b, true); };
    pb.forEach((b) => b.addEventListener('click', () => op(b, b.getAttribute('aria-expanded') !== 'true')));
    addEventListener('hashchange', ad); ad();
  }
  const sloi = $$('.sloy[data-id]');
  if (sloi.length) {
    const why = JSON.parse($('#zhaloby').textContent), zh = $$('.zh'), out = $('[data-itog]');
    const open = (s, on) => { s.classList.toggle('is-open', on); $('.sloy__btn', s).setAttribute('aria-expanded', on); };
    sloi.forEach((s) => {
      const o = $('.sloy__o', s); s.o = o.innerHTML;
      $('.sloy__btn', s).addEventListener('click', () => { if (s.classList.contains('is-thin')) { s.classList.remove('is-thin'); open(s, true); return; } open(s, !s.classList.contains('is-open')); });
    });
    const pick = (i) => {
      zh.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
      const m = i < 0 ? null : why[i];
      sloi.forEach((s, k) => {
        const r = m && m[s.dataset.id];
        s.classList.toggle('is-thin', !!m && !r); open(s, m ? !!r : k === 0);
        $('.sloy__o', s).innerHTML = r || s.o;
      });
      out.textContent = m ? 'Подходит: ' + sloi.filter((s) => m[s.dataset.id]).map((s) => $('.sloy__im', s).textContent).join(', ') : 'Все процедуры';
    };
    zh.forEach((b, i) => b.addEventListener('click', () => pick(b.getAttribute('aria-pressed') === 'true' ? -1 : i)));
  }
  addEventListener('load', () => setTimeout(() => {
    if (navigator.connection && navigator.connection.saveData) return;
    ['index.html', 'procedury.html', 'masterskaya.html', 'zapis.html'].forEach((h) => { if (location.pathname.endsWith(h)) return; const l = d.createElement('link'); l.rel = 'prefetch'; l.href = h; d.head.append(l); });
  }, 600));
  $$('[data-video]').forEach((v) => {
    if (calm.matches || (navigator.connection && navigator.connection.saveData)) return;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!v.src) { v.src = v.dataset.video + (innerWidth < 720 ? '-m.mp4' : '.mp4'); } v.play().catch(() => {}); } else if (v.src) v.pause();
    }, { rootMargin: '200px' }).observe(v);
  });
  const maps = $$('[data-map]'); let api;
  const load = () => api || (api = new Promise((ok, no) => { const s = d.createElement('script'); s.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU'; s.async = true; s.onload = () => (window.ymaps ? ymaps.ready(() => ok(ymaps)) : no()); s.onerror = no; d.head.append(s); }));
  const start = (box) => load().then((Y) => {
    const c = [+box.dataset.lat, +box.dataset.lon];
    const m = new Y.Map($('.karta__zh', box), { center: c, zoom: 16, controls: ['zoomControl'] }, { suppressMapOpenBlock: true, yandexMapDisablePoiInteractivity: true });
    m.behaviors.disable('scrollZoom'); if (matchMedia('(pointer:coarse)').matches) m.behaviors.disable('drag');
    m.geoObjects.add(new Y.Placemark(c, { hintContent: 'Мастерская «Саура»', balloonContent: '<b>Мастерская эстетики «Саура»</b><br>Кирова, 59<br>+7 927 389-33-48' }));
    box.classList.add('is-live');
  }).catch(() => {});
  if (maps.length && 'IntersectionObserver' in window) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } }), { rootMargin: '300px' }); maps.forEach((m) => io.observe(m)); }
})();
