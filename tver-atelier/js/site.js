(() => {
  /* ---------- Tver time (UTC+3), the atelier works every day 10–20 ---------- */
  const tverNow = () => { const d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 180) * 60000); };
  const OPEN = 10, CLOSE = 20;
  const now = tverNow();
  const h = now.getHours() + now.getMinutes() / 60;
  const isOpen = h >= OPEN && h < CLOSE;
  document.querySelectorAll('[data-status]').forEach((el) => {
    el.textContent = isOpen ? 'Сейчас открыто, до 20:00' : (h < OPEN ? 'Сейчас закрыто, откроемся в 10:00' : 'Сейчас закрыто, откроемся завтра в 10:00');
    el.dataset.open = String(isOpen);
  });
  document.querySelectorAll('.hours [data-day]').forEach((el) => el.classList.toggle('is-today', Number(el.dataset.day) === now.getDay()));

  /* ---------- mobile menu ---------- */
  const btn = document.querySelector('.menu-btn');
  const drawer = document.getElementById('drawer');
  if (btn && drawer) {
    const set = (open) => {
      btn.setAttribute('aria-expanded', String(open));
      drawer.hidden = !open;
      document.body.classList.toggle('menu-open', open);
      btn.querySelector('.menu-btn__label').textContent = open ? 'Закрыть' : 'Меню';
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !drawer.hidden) { set(false); btn.focus(); } });
    window.matchMedia('(min-width: 68.01rem)').addEventListener('change', (m) => { if (m.matches) set(false); });
  }

  /* ---------- reviews rail ---------- */
  const rail = document.querySelector('.revs');
  document.querySelectorAll('[data-revs]').forEach((b) => b.addEventListener('click', () => {
    const card = rail.querySelector('.rev');
    rail.scrollBy({ left: Number(b.dataset.revs) * (card.offsetWidth + 32), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }));

  /* ---------- before / after ---------- */
  document.querySelectorAll('[data-slide]').forEach((s) => {
    const r = s.querySelector('input');
    const upd = () => s.style.setProperty('--pos', r.value + '%');
    r.addEventListener('input', upd); upd();
  });

  /* ---------- prices: highlight the section in view ---------- */
  const side = document.querySelectorAll('.side a');
  if (side.length && 'IntersectionObserver' in window) {
    const map = new Map([...side].map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { side.forEach((a) => a.classList.remove('is-here')); const a = map.get(e.target.id); if (a) a.classList.add('is-here'); }
    }), { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.pblock').forEach((b) => io.observe(b));
  }

  /* ---------- works: filter + lightbox ---------- */
  const chips = document.querySelectorAll('.chips button');
  const works = [...document.querySelectorAll('.work')];
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    works.forEach((w) => { w.hidden = !(c.dataset.f === 'all' || w.dataset.cat === c.dataset.f); });
  }));
  const box = document.getElementById('box');
  if (box) {
    const bf = box.querySelector('.box__fig'), bp = box.querySelector('p');
    let cur = 0, opener = null;
    const vis = () => works.filter((w) => !w.hidden);
    const show = (i) => {
      const list = vis(); cur = (i + list.length) % list.length;
      const w = list[cur];
      bf.replaceChildren(...[...w.querySelectorAll('img')].map((im) => { const n = new Image(); n.src = im.src; n.alt = im.alt; return n; }));
      bf.classList.toggle('is-pair', bf.children.length > 1);
      bp.textContent = w.querySelector('figcaption').textContent;
    };
    const close = () => { box.hidden = true; document.body.classList.remove('menu-open'); if (opener) opener.focus(); };
    works.forEach((w) => w.querySelector('button').addEventListener('click', (e) => {
      opener = e.currentTarget; box.hidden = false; document.body.classList.add('menu-open');
      show(vis().indexOf(w)); box.querySelector('.box__x').focus();
    }));
    box.querySelector('.box__x').addEventListener('click', close);
    box.querySelector('.box__p').addEventListener('click', () => show(cur - 1));
    box.querySelector('.box__n').addEventListener('click', () => show(cur + 1));
    box.addEventListener('click', (e) => { if (e.target === box) close(); });
    document.addEventListener('keydown', (e) => {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  /* ---------- booking ---------- */
  const form = document.getElementById('book');
  if (form) {
    const DAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
    const DAYS_FULL = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
    const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const daysBox = form.querySelector('[data-days]'), timesBox = form.querySelector('[data-times]');
    const sum = (k, v) => { form.querySelector(`[data-sum="${k}"]`).textContent = v; };
    const base = tverNow(); base.setHours(0, 0, 0, 0);
    const lastSlot = CLOSE - 1;
    const startOffset = h >= lastSlot ? 1 : 0;
    let html = '';
    for (let i = 0; i < 14; i++) {
      const d = new Date(base); d.setDate(base.getDate() + i + startOffset);
      const off = i + startOffset;
      const newMonth = i === 0 || d.getDate() === 1;
      const MSHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
      const label = off === 0 ? 'сегодня' : (off === 1 ? 'завтра' : DAYS[d.getDay()]);
      const sub = newMonth && off > 1 ? `<small class="mon">${MSHORT[d.getMonth()]}</small>` : `<small>${label}</small>`;
      html += `<div class="opt"><input type="radio" name="day" id="d${i}" value="${d.toISOString().slice(0, 10)}" data-text="${DAYS_FULL[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}" data-off="${off}"${i === 0 ? ' checked' : ''}><label for="d${i}"><b>${d.getDate()}</b>${sub}</label></div>`;
    }
    daysBox.innerHTML = html;
    const renderTimes = () => {
      const day = form.querySelector('input[name="day"]:checked');
      const today = day && day.dataset.off === '0';
      const prev = form.querySelector('input[name="time"]:checked');
      let t = '', first = null;
      for (let hh = OPEN; hh <= lastSlot; hh++) {
        const past = today && hh <= h;
        const v = `${hh}:00`;
        if (!past && first === null) first = v;
        t += `<div class="opt"><input type="radio" name="time" id="t${hh}" value="${v}"${past ? ' disabled' : ''}><label for="t${hh}">${v}</label></div>`;
      }
      t += `<div class="opt opt--any"><input type="radio" name="time" id="tany" value="согласую с мастером"><label for="tany">Любое время</label></div>`;
      timesBox.innerHTML = t;
      const keep = prev && form.querySelector(`input[name="time"][value="${prev.value}"]:not(:disabled)`);
      const pick = keep || form.querySelector(`input[name="time"][value="${first}"]`);
      if (pick) pick.checked = true;
      sync();
    };
    const sync = () => {
      const g = (n) => form.querySelector(`input[name="${n}"]:checked`);
      sum('service', g('service') ? g('service').value : 'не выбрана');
      sum('day', g('day') ? g('day').dataset.text : 'не выбран');
      sum('time', g('time') ? g('time').value : 'не выбрано');
      sum('speed', g('speed') ? g('speed').value : 'не выбран');
    };
    const pre = new URLSearchParams(location.search).get('u');
    if (pre) { const r = form.querySelector(`input[name="service"][data-k="${pre}"]`); if (r) r.checked = true; }
    form.addEventListener('change', (e) => { if (e.target.name === 'day') renderTimes(); else sync(); });
    renderTimes();

    const msg = document.getElementById('form-msg');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.elements.name, phone = form.elements.phone, agree = form.elements.agree;
      [name, phone].forEach((f) => f.removeAttribute('aria-invalid'));
      const digits = phone.value.replace(/\D/g, '');
      let bad = null;
      if (!name.value.trim()) { bad = name; msg.textContent = 'Напишите, как к вам обращаться.'; }
      else if (digits.length < 10) { bad = phone; msg.textContent = 'Проверьте номер телефона: в нём должно быть 10 или 11 цифр.'; }
      else if (!agree.checked) { bad = agree; msg.textContent = 'Отметьте согласие на обработку данных.'; }
      if (bad) { if (bad !== agree) bad.setAttribute('aria-invalid', 'true'); bad.focus(); return; }
      msg.textContent = '';
      const g = (n) => form.querySelector(`input[name="${n}"]:checked`);
      const data = { service: g('service').value, day: g('day').dataset.text, time: g('time') ? g('time').value : '', speed: g('speed').value, name: name.value.trim(), phone: phone.value.trim(), note: form.elements.note.value.trim() };
      const finish = () => {
        form.hidden = true;
        const done = document.getElementById('done');
        done.querySelector('[data-done]').textContent = `${data.name}, ваша заявка: ${data.service.toLowerCase()}, ${data.day}, ${/\d/.test(data.time) ? data.time : 'время согласуете с мастером'}. Ирина позвонит на ${data.phone}, чтобы подтвердить.`;
        done.hidden = false; done.focus();
      };
      /* after launch the request goes to the atelier's Telegram through a bot: set data-endpoint on the form */
      if (form.dataset.endpoint) {
        const b = form.querySelector('button[type="submit"]'); b.setAttribute('aria-busy', 'true');
        fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
          .then((r) => { if (!r.ok) throw new Error(); finish(); })
          .catch(() => { msg.textContent = 'Не получилось отправить. Позвоните нам: +7 (906) 554-11-17.'; })
          .finally(() => b.removeAttribute('aria-busy'));
      } else { finish(); }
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
      map.geoObjects.add(new ymaps.Placemark(c, { hintContent: 'Ателье Ирины Герасимовой', balloonContent: '<b>Ателье Ирины Герасимовой</b><br>Тверь, ул. Бобкова, 14, 1 этаж<br>+7 (906) 554-11-17' }));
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
