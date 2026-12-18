(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* phone menu */
  var burger = $('.burger'), mnav = $('#mnav');
  function menu(open) {
    if (!burger || !mnav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    mnav.hidden = !open;
  }
  if (burger && mnav) {
    burger.addEventListener('click', function () { menu(mnav.hidden); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
    matchMedia('(min-width: 1000px)').addEventListener('change', function (e) { if (e.matches) menu(false); });
  }

  /* desktop services list: hover and focus, click for touch screens */
  var drop = $('.drop'), dbtn = $('.drop__btn');
  if (drop && dbtn) {
    var setDrop = function (o) { drop.classList.toggle('is-open', o); dbtn.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    dbtn.addEventListener('click', function () { setDrop(!drop.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!drop.contains(e.target)) setDrop(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDrop(false); });
  }

  /* fullscreen photos: arrows, keyboard, swipe */
  var lb = $('#lb');
  if (lb && lb.showModal) {
    var lbImg = $('#lbImg'), lbCap = $('#lbCap'), set = [], at = 0, opener = null;
    var show = function (i) {
      at = (i + set.length) % set.length;
      lbImg.src = set[at].getAttribute('data-full');
      lbImg.alt = set[at].getAttribute('data-alt') || '';
      lbCap.textContent = (at + 1) + ' из ' + set.length + ' · ' + lbImg.alt;
    };
    $$('[data-gallery]').forEach(function (g) {
      var items = $$('button[data-full]', g);
      items.forEach(function (b, i) {
        b.addEventListener('click', function () { set = items; opener = b; show(i); lb.showModal(); });
      });
    });
    $('.lb__prev', lb).addEventListener('click', function () { show(at - 1); });
    $('.lb__next', lb).addEventListener('click', function () { show(at + 1); });
    $('.lb__x', lb).addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__stage')) lb.close(); });
    lb.addEventListener('close', function () { lbImg.removeAttribute('src'); if (opener && !opener.hidden) opener.focus(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(at - 1);
      if (e.key === 'ArrowRight') show(at + 1);
    });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 48) show(at + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* visit request: builds a message the visitor sends themselves */
  var form = $('#pick');
  if (form) {
    var ppl = $('#ppl'), when = $('#when'), msg = $('#msg'), toast = $('#toast'), n = 2, note = toast.textContent;
    var plural = function (k) {
      var a = k % 10, b = k % 100;
      if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return 'человека';
      return 'человек';
    };
    var text = function () {
      var w = $$('input[name="w"]:checked', form).map(function (i) { return i.value; });
      var t = 'Здравствуйте! Хотим приехать в Жуково';
      t += w.length ? ': ' + w.join(', ') + '.' : '.';
      t += ' Нас ' + n + ' ' + plural(n) + '.';
      var d = (when.value || '').trim();
      if (d) t += ' Когда: ' + d + '.';
      return t;
    };
    var render = function () { ppl.textContent = n; msg.textContent = text(); };
    var copy = function () {
      if (!(navigator.clipboard && navigator.clipboard.writeText)) return;
      navigator.clipboard.writeText(text()).then(function () {
        toast.textContent = 'Текст скопирован – вставьте его в сообщение.';
        clearTimeout(toast._t);
        toast._t = setTimeout(function () { toast.textContent = note; }, 5000);
      }).catch(function () {});
    };
    form.addEventListener('change', render);
    when.addEventListener('input', render);
    $$('.step button', form).forEach(function (b) {
      b.addEventListener('click', function () {
        n = Math.max(1, Math.min(40, n + parseInt(b.getAttribute('data-d'), 10)));
        render();
      });
    });
    $('#copyMsg').addEventListener('click', copy);
    $('#vkSend').addEventListener('click', copy);
    render();
  }

  /* map: plain Yandex map, loaded when close to view */
  var el = $('#ymap');
  if (el && 'IntersectionObserver' in window) {
    var touch = matchMedia('(pointer: coarse)').matches;
    var c = [55.105646, 41.700259];
    var init = function () {
      ymaps.ready(function () {
        var m = new ymaps.Map(el, { center: c, zoom: 13, controls: [] }, { suppressMapOpenBlock: false, yandexMapDisablePoiInteractivity: true });
        m.controls.add('zoomControl', { size: 'small', position: { right: 10, top: 10 } });
        m.behaviors.disable('scrollZoom');
        if (touch) m.behaviors.disable('drag');
        m.geoObjects.add(new ymaps.Placemark(c, { hintContent: 'Конное подворье Жуково' }, { preset: 'islands#redIcon' }));
      });
    };
    var near = false, ready = false, started = false;
    var go = function () {
      if (started || !near || !ready) return;
      started = true;
      var s = document.createElement('script');
      s.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';
      s.async = true; s.onload = init;
      document.head.appendChild(s);
    };
    var wake = function () { ready = true; go(); };
    var afterLoad = function () {
      setTimeout(wake, 1800);
      ['scroll', 'touchstart', 'pointerdown', 'keydown'].forEach(function (n) {
        addEventListener(n, wake, { once: true, passive: true });
      });
    };
    if (document.readyState === 'complete') afterLoad(); else addEventListener('load', afterLoad, { once: true });
    new IntersectionObserver(function (en, obs) {
      if (!en.some(function (e) { return e.isIntersecting; })) return;
      obs.disconnect(); near = true; go();
    }, { rootMargin: '300px' }).observe(el);
  }
})();
