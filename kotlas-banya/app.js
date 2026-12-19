(function () {
  var PAGES = ['index.html', 'ceny.html', 'banya.html', 'kuhnya.html', 'kontakty.html'];
  var btn = document.querySelector('.top__menu'), drawer = document.getElementById('drawer');
  var cache = {};

  function dir(path) { return path.slice(0, path.lastIndexOf('/') + 1); }
  function key(url) {
    if (url.origin !== location.origin || dir(url.pathname) !== dir(location.pathname)) return null;
    var p = url.pathname.split('/').pop() || 'index.html';
    return PAGES.indexOf(p) > -1 ? p : null;
  }
  var current = key(location) || 'index.html';

  /* menu */
  function closeMenu(instant) {
    if (instant) { drawer.style.transition = 'none'; }
    drawer.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    if (instant) { void drawer.offsetHeight; drawer.style.transition = ''; }
  }
  btn.addEventListener('click', function () {
    var open = drawer.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* calculator */
  function calc() {
    var form = document.getElementById('calc-form');
    if (!form) return;
    var P = { hour: 1500, tub: 4000, vip: 14000, hookah: 1500, broom: 350, aroma: 400 };
    var N = { hookah: 'Кальян', broom: 'Берёзовый веник', aroma: 'Банный ароматизатор' };
    var count = { hookah: 0, broom: 0, aroma: 0 };
    var lines = document.getElementById('sum-lines'), total = document.getElementById('sum-total');
    function rub(n) { return n.toLocaleString('ru-RU') + ' \u20BD'; }
    function hoursWord(h) { return h + (h < 5 ? ' часа' : ' часов'); }
    function row(name, sum, gift) {
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
      a.textContent = name; b.textContent = sum; li.appendChild(a); li.appendChild(b);
      if (gift) li.className = 'is-gift';
      lines.appendChild(li);
    }
    function draw() {
      var h = +form.elements.hours.value, tub = form.elements.tub.value === '1', sum = 0;
      lines.textContent = '';
      if (h === 6 && tub) {
        sum = P.vip;
        row('VIP: баня + чан, 6 часов', rub(P.vip));
        row('Кальян и веник', 'в подарок', true);
      } else {
        sum = h * P.hour;
        row('Баня, ' + hoursWord(h), rub(h * P.hour));
        if (tub) { sum += P.tub; row('Горячий чан', rub(P.tub)); }
      }
      Object.keys(count).forEach(function (k) {
        if (!count[k]) return;
        sum += count[k] * P[k];
        row(N[k] + (count[k] > 1 ? ', ' + count[k] + ' шт.' : ''), rub(count[k] * P[k]));
      });
      total.textContent = rub(sum);
    }
    form.addEventListener('change', draw);
    form.addEventListener('click', function (e) {
      var b = e.target.closest('.stepper button');
      if (!b) return;
      var box = b.parentNode, k = box.getAttribute('data-key');
      count[k] = Math.max(0, Math.min(9, count[k] + (+b.getAttribute('data-d'))));
      box.querySelector('output').textContent = count[k];
      box.querySelector('[data-d="-1"]').disabled = count[k] === 0;
      box.querySelector('[data-d="1"]').disabled = count[k] === 9;
      draw();
    });
    draw();
  }

  /* map: the stock map, loaded only when a page shows it */
  var leafletWaiters = null;
  function withLeaflet(cb) {
    if (window.L) return cb();
    if (leafletWaiters) { leafletWaiters.push(cb); return; }
    leafletWaiters = [cb];
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'assets/vendor/leaflet.css'; document.head.appendChild(css);
    var js = document.createElement('script'); js.src = 'assets/vendor/leaflet.js';
    js.onload = function () { var w = leafletWaiters; leafletWaiters = null; w.forEach(function (f) { f(); }); };
    document.head.appendChild(js);
  }
  function map() {
    var el = document.getElementById('map');
    if (!el) return;
    withLeaflet(function () {
      if (!el.isConnected || el._leaflet_id) return;
      var pos = [61.26624, 46.66453];
      var touch = window.matchMedia('(pointer: coarse)').matches;
      var m = L.map(el, { scrollWheelZoom: false, dragging: !touch, tap: false }).setView(pos, 16);
      m.attributionControl.setPrefix(false);
      L.Icon.Default.imagePath = 'assets/vendor/images/';
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
      L.marker(pos).addTo(m).bindPopup('Баня на дровах<br>ул. Нахимова, 10');
    });
  }
  function initPage() { calc(); map(); }

  /* instant page switch: every page is fetched once in the background, a tap only swaps the content */
  var main = document.querySelector('main');
  cache[current] = { title: document.title, html: main.innerHTML };
  function store(k, text) {
    var d = new DOMParser().parseFromString(text, 'text/html'), m = d.querySelector('main');
    if (m) cache[k] = { title: d.title, html: m.innerHTML };
  }
  PAGES.forEach(function (k) {
    if (cache[k] || !window.fetch) return;
    fetch(k).then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (t) { store(k, t); }).catch(function () {});
  });
  function mark(k) {
    var links = document.querySelectorAll('.top__nav a, .drawer a');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('href') === k) links[i].setAttribute('aria-current', 'page');
      else links[i].removeAttribute('aria-current');
    }
  }
  function show(k, hash, push) {
    var p = cache[k];
    if (!p) return false;
    closeMenu(true);
    main.innerHTML = p.html;
    document.title = p.title;
    mark(k);
    current = k;
    if (push) history.pushState({ k: k }, '', k + (hash || ''));
    var t = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    if (t) t.scrollIntoView(); else window.scrollTo(0, 0);
    initPage();
    return true;
  }
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.target === '_blank') return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    var k = key(url);
    if (!k) return;
    if (k === current) {
      closeMenu(true);
      if (url.hash) return;
      e.preventDefault();
      window.scrollTo(0, 0);
      return;
    }
    if (!cache[k] || !history.pushState) return;
    e.preventDefault();
    show(k, url.hash, true);
  });
  window.addEventListener('popstate', function () {
    var k = key(location);
    if (!k || k === current) return;
    if (!show(k, location.hash, false)) location.reload();
  });

  initPage();
})();
