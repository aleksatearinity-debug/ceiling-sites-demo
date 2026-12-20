(() => {
  'use strict';

  /* ---------- open / closed, by Moscow time ---------- */
  const schedule = { 0: null, 1: [9, 18], 2: [9, 18], 3: [9, 18], 4: [9, 18], 5: [9, 18], 6: [9, 14] };
  const dayIn = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'];
  const moscowNow = () => {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Moscow', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
  };
  const statusText = () => {
    const { day, minutes } = moscowNow();
    const today = schedule[day];
    if (today && minutes >= today[0] * 60 && minutes < today[1] * 60) {
      return { state: 'open', text: `Сейчас открыто, до ${today[1]}:00` };
    }
    if (today && minutes < today[0] * 60) {
      return { state: 'closed', text: `Сейчас закрыто, откроемся сегодня в ${today[0]}:00` };
    }
    for (let i = 1; i <= 7; i += 1) {
      const d = (day + i) % 7;
      if (schedule[d]) {
        const when = i === 1 ? 'завтра' : dayIn[d];
        return { state: 'closed', text: `Сейчас закрыто, откроемся ${when} в ${schedule[d][0]}:00` };
      }
    }
    return { state: 'closed', text: 'Сейчас закрыто' };
  };
  const paintStatus = () => {
    const s = statusText();
    document.querySelectorAll('[data-status]').forEach((el) => { el.textContent = s.text; el.dataset.state = s.state; });
    const { day } = moscowNow();
    document.querySelectorAll('[data-hours] [data-days]').forEach((el) => {
      el.classList.toggle('is-today', el.dataset.days.split(',').map(Number).includes(day));
    });
  };
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---------- mobile menu ---------- */
  const menu = document.querySelector('.menu');
  if (menu) {
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
    document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    const mq = window.matchMedia('(min-width: 900px)');
    mq.addEventListener('change', () => { if (mq.matches) menu.open = false; });
  }

  /* ---------- before / after ---------- */
  document.querySelectorAll('[data-compare]').forEach((box) => {
    const range = box.querySelector('input[type="range"]');
    const set = () => box.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', set);
    set();
  });

  const pairs = {
    boots: { before: 'ba-boots-before', after: 'ba-boots-after', title: 'Замшевые сапоги', text: 'Вывели соль и деликатно прокрасили замшу.', altB: 'Замшевые сапоги до: белые разводы от соли', altA: 'Те же сапоги после: соль выведена, замша прокрашена' },
    adidas: { before: 'ba-adidas-before', after: 'ba-adidas-after', title: 'Кроссовки adidas', text: 'Сделали химчистку и покрас.', altB: 'Красные замшевые кроссовки adidas до химчистки: выцветшие и грязные', altA: 'Те же кроссовки после химчистки и покраса: ровный яркий цвет' },
  };
  const srcset = (n) => `assets/img/${n}-480.webp 480w, assets/img/${n}-800.webp 800w, assets/img/${n}-1080.webp 1080w`;
  document.querySelectorAll('[data-pair-switch]').forEach((group) => {
    const box = document.getElementById(group.dataset.pairSwitch);
    const caption = document.querySelector(`[data-caption="${group.dataset.pairSwitch}"]`);
    group.querySelectorAll('[data-pair]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = pairs[btn.dataset.pair];
        if (!p || !box) return;
        group.querySelectorAll('[data-pair]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        const b = box.querySelector('.compare-before');
        const a = box.querySelector('.compare-after');
        b.srcset = srcset(p.before); b.src = `assets/img/${p.before}-800.webp`; b.alt = p.altB;
        a.srcset = srcset(p.after); a.src = `assets/img/${p.after}-800.webp`; a.alt = p.altA;
        const range = box.querySelector('input[type="range"]');
        range.value = 50; box.style.setProperty('--pos', '50%');
        if (caption) { caption.querySelector('h3').textContent = p.title; caption.querySelector('p').textContent = p.text; }
      });
    });
  });

  /* ---------- map: Yandex JS API, no ad panel; one finger scrolls the page ---------- */
  const maps = document.querySelectorAll('[data-map]');
  let apiPromise = null;
  const loadApi = () => {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
      s.async = true;
      s.onload = () => (window.ymaps ? window.ymaps.ready(() => resolve(window.ymaps)) : reject(new Error('no ymaps')));
      s.onerror = reject;
      document.head.appendChild(s);
    });
    return apiPromise;
  };
  const initMap = (box) => {
    const canvas = box.querySelector('.map-canvas');
    const coords = [Number(box.dataset.lat), Number(box.dataset.lon)];
    loadApi().then((ymaps) => {
      const map = new ymaps.Map(canvas, { center: coords, zoom: 16, controls: ['zoomControl'] }, { suppressMapOpenBlock: true, yandexMapDisablePoiInteractivity: true });
      map.behaviors.disable('scrollZoom');
      const touch = window.matchMedia('(pointer: coarse)').matches;
      if (touch) {
        map.behaviors.disable('drag');
        const hint = box.querySelector('.map-hint');
        if (hint) {
          hint.hidden = false;
          let t = setTimeout(() => hint.classList.add('is-gone'), 4000);
          canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length !== 1) return;
            hint.classList.remove('is-gone');
            clearTimeout(t);
            t = setTimeout(() => hint.classList.add('is-gone'), 2500);
          }, { passive: true });
        }
      }
      map.geoObjects.add(new ymaps.Placemark(coords, { hintContent: 'Дом быта 33, ул. Комсомольская, 157', balloonContent: '<b>Дом быта 33</b><br>г. Ковров, ул. Комсомольская, 157<br>+7 (904) 591-46-87' }, { iconLayout: 'default#image', iconImageHref: 'assets/pin.svg', iconImageSize: [44, 56], iconImageOffset: [-22, -54] }));
      box.classList.add('is-live');
    }).catch(() => { /* the static map stays */ });
  };
  if (maps.length) {
    if ('IntersectionObserver' in window) {
      const mio = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { initMap(en.target); mio.unobserve(en.target); } });
      }, { rootMargin: '300px 0px' });
      maps.forEach((m) => mio.observe(m));
    } else {
      maps.forEach(initMap);
    }
  }

  /* ---------- gallery: filter + lightbox ---------- */
  const gallery = document.querySelector('[data-gallery]');
  if (gallery) {
    const items = [...gallery.querySelectorAll('.work')];
    const count = document.querySelector('[data-gallery-count]');
    const plural = (n) => { const m10 = n % 10; const m100 = n % 100; if (m10 === 1 && m100 !== 11) return 'работа'; if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'работы'; return 'работ'; };
    const showCount = () => { const n = items.filter((i) => !i.hidden).length; if (count) count.textContent = `Показано: ${n} ${plural(n)}`; };
    document.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        document.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        items.forEach((it) => { it.hidden = f !== 'all' && it.dataset.kind !== f; });
        showCount();
      });
    });
    showCount();

    const dlg = document.querySelector('[data-lightbox]');
    if (dlg && typeof dlg.showModal === 'function') {
      const fig = dlg.querySelector('figure');
      let img = fig.querySelector('img');
      if (!img) { img = document.createElement('img'); img.decoding = 'async'; fig.appendChild(img); }
      const kind = dlg.querySelector('[data-lb-kind]');
      const title = dlg.querySelector('[data-lb-title]');
      const text = dlg.querySelector('[data-lb-text]');
      let current = 0;
      const visible = () => items.filter((i) => !i.hidden);
      const open = (it) => {
        const v = visible(); current = v.indexOf(it);
        const link = it.querySelector('.work-open');
        img.src = link.getAttribute('href');
        img.alt = link.querySelector('img').alt;
        kind.textContent = it.querySelector('.work-kind').textContent;
        title.textContent = it.querySelector('h3').textContent;
        text.textContent = it.querySelector('.work-body p:last-child').textContent;
        if (!dlg.open) dlg.showModal();
      };
      const step = (d) => { const v = visible(); if (!v.length) return; current = (current + d + v.length) % v.length; open(v[current]); };
      items.forEach((it) => it.querySelector('.work-open').addEventListener('click', (e) => { e.preventDefault(); open(it); }));
      dlg.querySelector('[data-lb-prev]').addEventListener('click', () => step(-1));
      dlg.querySelector('[data-lb-next]').addEventListener('click', () => step(1));
      dlg.querySelector('[data-lb-close]').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
    }
  }

  /* ---------- first screen: a finished piece on studio paper, turns back to «до» ---------- */
  const stage = document.querySelector('[data-stage]');
  if (stage) {
    const items = [...stage.querySelectorAll('[data-item]')];
    const title = stage.querySelector('[data-stage-title]');
    const text = stage.querySelector('[data-stage-text]');
    const segs = [...stage.querySelectorAll('[data-state-btn]')];
    let idx = 0;
    let touched = false;
    const setState = (st) => {
      stage.dataset.state = st;
      segs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stateBtn === st)));
    };
    const show = (i) => {
      idx = (i + items.length) % items.length;
      items.forEach((it, k) => {
        const on = k === idx;
        it.hidden = !on;
        it.classList.toggle('is-in', on);
        if (on) it.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; });
      });
      title.textContent = items[idx].dataset.title;
      text.textContent = items[idx].dataset.text;
      setState('after');
    };
    const user = () => { touched = true; };
    stage.querySelector('[data-stage-flip]').addEventListener('click', () => { user(); setState(stage.dataset.state === 'before' ? 'after' : 'before'); });
    segs.forEach((b) => b.addEventListener('click', () => { user(); setState(b.dataset.stateBtn); }));
    stage.querySelector('[data-stage-prev]').addEventListener('click', () => { user(); show(idx - 1); });
    stage.querySelector('[data-stage-next]').addEventListener('click', () => { user(); show(idx + 1); });
    setState('after');
    // warm the next pieces once the page is idle
    window.addEventListener('load', () => setTimeout(() => items.slice(1).forEach((it) => it.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; })), 1200));
    // one quiet demonstration: the piece shows how it came in, then returns
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTimeout(() => { if (!touched) setState('before'); }, 1600);
      setTimeout(() => { if (!touched) setState('after'); }, 3400);
    }
  }

  /* ---------- one reveal, content visible without it ---------- */
  const rise = document.querySelectorAll('.rise');
  if (rise.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rise.forEach((el) => io.observe(el));
  } else {
    rise.forEach((el) => el.classList.add('is-in'));
  }
})();
