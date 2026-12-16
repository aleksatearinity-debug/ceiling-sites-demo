(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = function (n) { return n.toLocaleString('ru-RU').replace(/ /g, ' '); };
  var MAX_URL = 'https://max.ru/';

  /* calculator */
  var rows = $$('.row');
  var state = rows.map(function () { return 0; });
  function render() {
    var total = 0, items = [];
    rows.forEach(function (row, i) {
      var q = state[i], price = +row.dataset.price, unit = row.dataset.unit;
      row.querySelector('output').textContent = q;
      row.classList.toggle('is-on', q > 0);
      row.querySelector('[data-d="-1"]').disabled = q === 0;
      var max = row.dataset.max ? +row.dataset.max : 99;
      row.querySelector('[data-d="1"]').disabled = q >= max;
      if (q > 0) {
        total += q * price;
        items.push({ name: row.dataset.name, q: q, unit: unit, sum: q * price, max: max });
      }
    });
    $('#sum-val').textContent = fmt(total);
    var ul = $('#sum-items');
    ul.innerHTML = items.length ? items.map(function (it) {
      var label = it.max === 1 ? it.name : it.name + ', ' + it.q + (it.unit === 'м²' ? ' м²' : ' шт');
      return '<li><span>' + label + '</span><span>от ' + fmt(it.sum) + ' ₽</span></li>';
    }).join('') : '<li class="sum__empty">Пока ничего не выбрано</li>';
    $('#sum-ok').textContent = '';
    return items;
  }
  rows.forEach(function (row, i) {
    var step = row.dataset.step ? +row.dataset.step : 1;
    $$('.step__b', row).forEach(function (b) {
      b.addEventListener('click', function () {
        var d = +b.dataset.d;
        var max = row.dataset.max ? +row.dataset.max : 99;
        var next = state[i] + d * step;
        state[i] = Math.max(0, Math.min(max, next));
        render();
      });
    });
  });
  if (rows.length) render();

  function message() {
    var items = render();
    var lines = items.map(function (it) {
      return it.max === 1 ? '– ' + it.name : '– ' + it.name + ': ' + it.q + (it.unit === 'м²' ? ' м²' : ' шт');
    });
    return 'Здравствуйте! Хочу заказать химчистку' + (lines.length ? ':\n' + lines.join('\n') : '') + '\nПришлю фото для расчёта.';
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
    }
    try {
      var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); var ok = document.execCommand('copy'); t.remove();
      return Promise.resolve(ok);
    } catch (e) { return Promise.resolve(false); }
  }
  var send = $('#sum-send');
  if (send) send.addEventListener('click', function () {
    var text = message();
    var w = window.open(MAX_URL, '_blank', 'noopener');
    copy(text).then(function (ok) {
      $('#sum-ok').textContent = ok ? 'Список скопирован – вставьте его в чат и приложите фото' : 'Напишите в чат, что нужно почистить, и приложите фото';
    });
    if (!w) location.href = MAX_URL;
  });

  /* before / after */
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('[data-ba]').forEach(function (ba) {
    var range = ba.querySelector('.ba__range'), drag = false, touched = false;
    function set(p) { p = Math.max(0, Math.min(100, p)); ba.style.setProperty('--p', p + '%'); range.value = Math.round(p); }
    function fromX(x) { var r = ba.getBoundingClientRect(); set((x - r.left) / r.width * 100); }
    ba.addEventListener('pointerdown', function (e) { drag = true; touched = true; ba.setPointerCapture(e.pointerId); fromX(e.clientX); });
    ba.addEventListener('pointermove', function (e) { if (drag) fromX(e.clientX); });
    ['pointerup', 'pointercancel'].forEach(function (n) { ba.addEventListener(n, function () { drag = false; }); });
    range.addEventListener('input', function () { touched = true; set(+range.value); });
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en, obs) {
        if (!en[0].isIntersecting) return;
        obs.disconnect();
        var keys = [[0, 50], [0.35, 24], [0.75, 66], [1, 50]], t0 = null;
        function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
        function step(ts) {
          if (touched) return;
          if (!t0) t0 = ts;
          var t = Math.min(1, (ts - t0) / 1900), i = 1;
          while (keys[i][0] < t) i++;
          var a = keys[i - 1], b = keys[i];
          set(a[1] + (b[1] - a[1]) * ease((t - a[0]) / (b[0] - a[0])));
          if (t < 1) requestAnimationFrame(step);
        }
        setTimeout(function () { requestAnimationFrame(step); }, 500);
      }, { threshold: 0.6 }).observe(ba);
    }
  });

  /* bubbles: rise while scrolling (small ones slower, big ones faster), stand still otherwise */
  var bubs = $$('.bub__in');
  if (bubs.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var H = 0, tick = false, root = document.documentElement, speed = [1.5, 1.85, 2.2];
    function measure() { H = bubs[0].offsetHeight / 2 || innerHeight; }
    function paint() {
      tick = false;
      for (var i = 0; i < 3; i++) root.style.setProperty('--r' + (i + 1), -((scrollY * speed[i]) % H) + 'px');
    }
    measure(); paint();
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener('resize', function () { measure(); paint(); });
  }

  /* mobile menu */
  var burger = $('.burger'), mnav = $('#mnav');
  function menu(open) {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
    mnav.hidden = !open;
  }
  if (burger && mnav) {
    burger.addEventListener('click', function () { menu(mnav.hidden); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
    matchMedia('(min-width: 1100px)').addEventListener('change', function (e) { if (e.matches) menu(false); });
  }

  /* hero: what we clean */
  var tabs = $$('.case__tabs [role=tab]');
  function pick(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') pick(tabs[(i + 1) % tabs.length], true);
      if (e.key === 'ArrowLeft') pick(tabs[(i + tabs.length - 1) % tabs.length], true);
    });
  });

  /* map: plain Yandex map, loaded when close to view */
  var el = $('#ymap');
  if (el && 'IntersectionObserver' in window) {
    var touch = matchMedia('(pointer: coarse)').matches;
    var c = [50.6353919, 36.5649083];
    var init = function () {
      ymaps.ready(function () {
        var m = new ymaps.Map(el, { center: c, zoom: 16, controls: [] }, { suppressMapOpenBlock: false, yandexMapDisablePoiInteractivity: true });
        m.controls.add('zoomControl', { size: 'small', position: { right: 10, top: 10 } });
        m.behaviors.disable('scrollZoom');
        if (touch) m.behaviors.disable('drag');
        m.geoObjects.add(new ymaps.Placemark(c, { hintContent: 'Чистый выбор, ул. Крупской, 3г' }, { preset: 'islands#redIcon' }));
      });
    };
    /* the map script is heavy: start it only once the page itself has loaded,
       after a short pause or the first scroll/touch, and when the map is near the screen */
    var near = false, ready = false, started = false;
    function go() {
      if (started || !near || !ready) return;
      started = true;
      var s = document.createElement('script');
      s.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
      s.async = true; s.onload = init;
      document.head.appendChild(s);
    }
    function wake() { ready = true; go(); }
    function afterLoad() {
      setTimeout(wake, 1800);
      ['scroll', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) {
        addEventListener(n, wake, { once: true, passive: true });
      });
    }
    if (document.readyState === 'complete') afterLoad(); else addEventListener('load', afterLoad, { once: true });
    new IntersectionObserver(function (en, obs) {
      if (!en.some(function (e) { return e.isIntersecting; })) return;
      obs.disconnect(); near = true; go();
    }, { rootMargin: '300px' }).observe(el);
  }
})();
