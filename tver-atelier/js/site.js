(() => {
  const A = window.Atelier;
  const hours = A.contacts();

  /* ---------- open or closed right now, by Tver time ---------- */
  const now = A.now();
  const h = now.getHours() + now.getMinutes() / 60;
  const status = () => {
    if (A.isOpenDay(hours, now)) {
      if (h < hours.from) return [false, `Закрыто, откроемся в ${hours.from}:00`];
      if (h < hours.to) return [true, `Открыто до ${hours.to}:00`];
    }
    for (let i = 1; i < 60; i++) {
      const d = A.plus(now, i);
      if (A.isOpenDay(hours, d)) return [false, `Закрыто, откроемся ${i === 1 ? 'завтра' : `${d.getDate()} ${A.MONTHS[d.getMonth()]}`} в ${hours.from}:00`];
    }
    return [false, 'Закрыто'];
  };
  document.querySelectorAll('[data-status]').forEach((el) => { const [open, text] = status(); el.textContent = text; el.dataset.open = String(open); });

  /* ---------- mobile menu ---------- */
  const btn = document.querySelector('.menu-btn');
  const drawer = document.getElementById('drawer');
  if (btn && drawer) {
    const set = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      drawer.hidden = !open;
      document.documentElement.classList.toggle('menu-open', open);
      btn.querySelector('.menu-btn__label').textContent = open ? 'Закрыть' : 'Меню';
      btn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) { set(false); btn.focus(); } });
    window.matchMedia('(min-width: 68.01rem)').addEventListener('change', (m) => { if (m.matches) set(false); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) set(false); });
  }

  /* ---------- a button goes down under a finger even at a quick tap, and stays down long enough to be seen; a swipe over it does not count ---------- */
  const press = '.btn, .chan, .tags a, .side a, .chips button, .score a, .work button, .board__pic, .menu-btn, .drawer nav a, .top__tel, .hero__open a, .lnk, .foot a, .faq summary, .opt label, .big-tel';
  let held = null, since = 0, wait = 0;
  const down = () => { clearTimeout(wait); wait = 0; if (held) { since = performance.now(); held.classList.add('is-down'); } };
  const free = (tap) => { if (!held) return; if (tap && wait) down(); clearTimeout(wait); wait = 0; const el = held; held = null; setTimeout(() => el.classList.remove('is-down'), Math.max(0, 190 - (performance.now() - since))); };
  document.addEventListener('pointerdown', (e) => {
    const el = e.button ? null : e.target.closest(press); if (!el || el.disabled) return;
    if (held) held.classList.remove('is-down'); held = el; if (e.pointerType === 'touch') wait = setTimeout(down, 55); else down();
  }, { passive: true });
  document.addEventListener('pointerup', () => free(true), { passive: true });
  document.addEventListener('pointercancel', () => free(false), { passive: true });
  window.addEventListener('pageshow', () => document.querySelectorAll('.is-down').forEach((el) => el.classList.remove('is-down')));

  /* ---------- before / after ---------- */
  document.querySelectorAll('[data-slide]').forEach((s) => {
    const r = s.querySelector('input');
    const upd = () => { s.style.setProperty('--pos', `${r.value}%`); s.style.setProperty('--p', r.value); };
    r.addEventListener('input', upd); upd();
  });

  /* ---------- prices: highlight the section in view ---------- */
  const side = document.querySelectorAll('.side a');
  if (side.length && 'IntersectionObserver' in window) {
    const map = new Map([...side].map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const a = map.get(e.target.id); if (a) a.classList.toggle('is-here', e.isIntersecting);
    }), { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.pblock').forEach((b) => io.observe(b));
  }

  /* ---------- works: filter, "show more", viewer ---------- */
  const chips = document.querySelectorAll('.chips button');
  const works = [...document.querySelectorAll('.work')];
  const more = document.querySelector('[data-more]');
  const FIRST = window.matchMedia('(max-width: 44rem)').matches ? 8 : 16;
  let filter = 'all', whole = false;
  const sift = () => {
    const fit = works.filter((w) => filter === 'all' || w.dataset.cat === filter);
    const cut = whole || fit.length <= FIRST ? fit.length : FIRST;
    works.forEach((w) => { w.hidden = true; });
    fit.slice(0, cut).forEach((w) => { w.hidden = false; });
    if (more) more.hidden = cut === fit.length;
  };
  chips.forEach((c) => {
    const n = works.filter((w) => c.dataset.f === 'all' || w.dataset.cat === c.dataset.f).length;
    c.hidden = n === 0;
    c.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      filter = c.dataset.f; whole = false; sift();
    });
  });
  if (more) more.querySelector('button').addEventListener('click', () => { whole = true; sift(); const next = works.filter((w) => !w.hidden)[FIRST]; if (next) next.querySelector('button').focus({ preventScroll: true }); });
  if (works.length) sift();

  const box = document.getElementById('box');
  if (box) {
    const bf = box.querySelector('.box__fig'), bp = box.querySelector('p');
    let cur = 0, opener = null;
    const vis = () => works.filter((w) => !w.hidden);
    const show = (i) => {
      const list = vis(); cur = (i + list.length) % list.length;
      const w = list[cur];
      bf.replaceChildren(...[...w.querySelectorAll('img')].map((im) => { const n = new Image(); n.alt = im.alt; n.style.backgroundImage = `url("${im.currentSrc || im.src}")`; n.src = im.dataset.full || im.src; return n; }));
      bf.classList.toggle('is-pair', bf.children.length > 1);
      bp.replaceChildren(...[...w.querySelector('figcaption').childNodes].map((n) => n.cloneNode(true)));
    };
    const close = () => { box.hidden = true; document.documentElement.classList.remove('menu-open'); if (opener) opener.focus(); };
    works.forEach((w) => w.querySelector('button').addEventListener('click', (e) => {
      opener = e.currentTarget; box.hidden = false; document.documentElement.classList.add('menu-open');
      show(vis().indexOf(w)); box.querySelector('.box__x').focus();
    }));
    box.querySelector('.box__x').addEventListener('click', close);
    box.querySelector('.box__p').addEventListener('click', () => show(cur - 1));
    box.querySelector('.box__n').addEventListener('click', () => show(cur + 1));
    box.addEventListener('click', (e) => { if (e.target === box || e.target === bf) close(); });
    let x0 = null;
    box.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 48) show(cur + (d < 0 ? 1 : -1)); });
    document.addEventListener('keydown', (e) => {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'Tab') { const b = [...box.querySelectorAll('button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
    });
  }

  /* ---------- booking ---------- */
  const form = document.getElementById('book');
  if (form) {
    const SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const daysBox = form.querySelector('[data-days]'), timesBox = form.querySelector('[data-times]');
    const picked = (n) => form.querySelector(`input[name="${n}"]:checked`);
    const sum = (k, v) => { form.querySelector(`[data-sum="${k}"]`).textContent = v; };
    const free = (day) => A.slots(day).filter((s) => !s.past && !s.busy);

    const today = A.plus(now, 0);
    const first = A.isOpenDay(hours, now) && h >= hours.to - 1 ? 1 : 0;
    const days = Array.from({ length: 14 }, (_, i) => A.plus(today, i + first));
    const renderDays = () => {
      const keep = picked('day') && picked('day').value;
      daysBox.innerHTML = days.map((d, i) => {
        const off = i + first, value = A.iso(d);
        const label = off === 0 ? 'сегодня' : (off === 1 ? 'завтра' : A.WDS[d.getDay()]);
        const month = (i === 0 || d.getDate() === 1) && off > 1;
        return `<div class="opt"><input type="radio" name="day" id="d${i}" value="${value}"${free(value).length ? '' : ' disabled'}><label for="d${i}"><b>${d.getDate()}</b><small${month ? ' class="mon"' : ''}>${month ? SHORT[d.getMonth()] : label}</small></label></div>`;
      }).join('');
      const same = keep && daysBox.querySelector(`input[value="${keep}"]:not(:disabled)`);
      const next = same || daysBox.querySelector('input:not(:disabled)');
      if (next) next.checked = true;
    };
    const renderTimes = () => {
      const day = picked('day'), prev = picked('time') && picked('time').value;
      const list = day ? A.slots(day.value) : [];
      timesBox.innerHTML = list.map((s) => `<div class="opt"><input type="radio" name="time" id="t${parseInt(s.time, 10)}" value="${s.time}"${s.past || s.busy ? ' disabled' : ''}${s.busy ? ` aria-label="${s.time}, занято"` : ''}><label for="t${parseInt(s.time, 10)}"${s.busy ? ' title="Занято"' : ''}>${s.time}</label></div>`).join('')
        + (list.length ? '<div class="opt opt--any"><input type="radio" name="time" id="tany" value="любое время"><label for="tany">Любое время</label></div>' : '');
      const same = prev && timesBox.querySelector(`input[value="${prev}"]:not(:disabled)`);
      const next = same || timesBox.querySelector('input:not(:disabled)');
      if (next) next.checked = true;
      sync();
    };
    const sync = () => {
      const day = picked('day'), time = picked('time');
      sum('service', picked('service') ? picked('service').value : 'не выбрана');
      sum('day', day ? A.dayText(day.value) : 'не выбран');
      sum('time', time ? time.value : 'не выбрано');
      sum('speed', picked('speed') ? picked('speed').value : 'не выбран');
    };
    const redraw = () => { renderDays(); renderTimes(); };

    const pre = new URLSearchParams(location.search).get('u');
    if (pre) { const r = [...form.querySelectorAll('input[name="service"]')].find((x) => x.dataset.k === pre); if (r) r.checked = true; }
    form.addEventListener('change', (e) => { if (e.target.name === 'day') renderTimes(); else sync(); });
    window.addEventListener('storage', (e) => { if (e.key === A.BOOK || e.key === null) redraw(); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) redraw(); });
    redraw();

    const msg = document.getElementById('form-msg');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name, phone = form.elements.phone, agree = form.elements.agree;
      [name, phone].forEach((f) => f.removeAttribute('aria-invalid'));
      const digits = phone.value.replace(/\D/g, '');
      let bad = null;
      if (!name.value.trim()) { bad = name; msg.textContent = 'Напишите, как к вам обращаться.'; }
      else if (digits.length < 10 || digits.length > 11) { bad = phone; msg.textContent = 'Проверьте номер телефона: в нём должно быть 10 или 11 цифр.'; }
      else if (!agree.checked) { bad = agree; msg.textContent = 'Отметьте согласие на обработку данных.'; }
      if (bad) { if (bad !== agree) bad.setAttribute('aria-invalid', 'true'); bad.focus(); return; }
      const day = picked('day'), time = picked('time');
      if (!day || !time) { msg.textContent = 'Выберите день и время.'; return; }
      if (A.isBusy(day.value, time.value)) { redraw(); msg.textContent = 'Это время только что заняли, выберите другое.'; return; }
      msg.textContent = '';
      const b = A.addBooking({ name: name.value.trim(), phone: A.phone(phone.value), service: picked('service').value, speed: picked('speed').value, day: day.value, time: time.value, note: form.elements.note.value.trim() });
      if (!b) { msg.textContent = `Не получилось отправить. Позвоните нам: ${hours.phone}.`; return; }
      form.hidden = true;
      const done = document.getElementById('done');
      done.querySelector('[data-done]').textContent = `${b.name}, ваша заявка: ${b.service.toLowerCase()}, ${A.dayText(b.day)}, ${/^\d/.test(b.time) ? b.time : 'время согласуете с мастером'}. Ирина позвонит на ${b.phone}, чтобы подтвердить.`;
      done.hidden = false; done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'center' });
    });
  }

  /* ---------- map: plain Yandex map, no ad panel, one finger scrolls the page ---------- */
  const maps = document.querySelectorAll('[data-map]');
  let api = null;
  const loadApi = () => api || (api = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
    s.async = true;
    s.onload = () => (window.ymaps ? window.ymaps.ready(() => res(window.ymaps)) : rej(new Error('no ymaps')));
    s.onerror = rej;
    document.head.appendChild(s);
  }));
  const initMap = (box) => {
    const canvas = box.querySelector('.map-canvas');
    const c = [Number(box.dataset.lat), Number(box.dataset.lon)];
    loadApi().then((ymaps) => {
      const map = new ymaps.Map(canvas, { center: c, zoom: 16, controls: ['zoomControl'] }, { suppressMapOpenBlock: true, yandexMapDisablePoiInteractivity: true });
      map.behaviors.disable('scrollZoom');
      if (matchMedia('(pointer: coarse)').matches) {
        map.behaviors.disable('drag');
        const hint = box.querySelector('.map-hint');
        if (hint) {
          hint.hidden = false;
          let t = setTimeout(() => hint.classList.add('is-gone'), 3500);
          canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            hint.classList.remove('is-gone'); clearTimeout(t);
            t = setTimeout(() => hint.classList.add('is-gone'), 2500);
          }, { passive: true });
        }
      }
      map.geoObjects.add(new ymaps.Placemark(c, { hintContent: 'Ателье Ирины Герасимовой', balloonContent: `<b>Ателье Ирины Герасимовой</b><br>Тверь, ул. Бобкова, 14, 1 этаж<br>${hours.phone.replace(/[<>&]/g, '')}` }));
      box.classList.add('is-live');
    }).catch(() => {});
  };
  if (maps.length) {
    if ('IntersectionObserver' in window) {
      const mio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { initMap(e.target); mio.unobserve(e.target); } }), { rootMargin: '300px 0px' });
      maps.forEach((m) => mio.observe(m));
    } else maps.forEach(initMap);
  }
})();
