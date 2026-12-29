(() => {
  const K = window.K27, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;

  const top = $('.top'), menu = $('#menu'), open = $('.top__menu');
  const onScroll = () => top && top.classList.toggle('is-down', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (menu && open) {
    const rest = $$('body > *').filter((n) => n !== menu && n.tagName !== 'SCRIPT');
    const set = (v) => {
      menu.hidden = !v; open.setAttribute('aria-expanded', v); root.style.overflow = v ? 'hidden' : '';
      rest.forEach((n) => { n.inert = v; });
      (v ? $('button', menu) : open).focus({ preventScroll: true });
    };
    open.addEventListener('click', () => set(true));
    $('button', menu).addEventListener('click', () => set(false));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) root.style.overflow = ''; });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) set(false); });
    matchMedia('(min-width: 981px)').addEventListener('change', (e) => { if (e.matches && !menu.hidden) set(false); });
    addEventListener('pageshow', () => { if (!menu.hidden) set(false); });
  }

  const draw = [], all = () => draw.forEach((f) => f());
  let h = K.dom, off = false, peek = K.pick(h), say = '';
  const cur = () => (off && !K.raw ? { s: null, own: false, note: '' } : K.view(h));
  draw.push(() => { if (K.raw && !peek && K.raw.h !== h) h = K.raw.h; });

  const chip = $('[data-chosen]');
  if (chip) {
    chip.addEventListener('click', () => { if (K.raw) { peek = false; K.setSel(K.raw); } });
    draw.push(() => {
      const s = K.raw && K.ok(K.raw) && !K.view(K.raw.h).my ? K.raw : null;
      chip.classList.toggle('is-vash', !!s); top.classList.toggle('is-daty', !!s);
      chip.innerHTML = s ? `<span>${K.span(s, 1)},${K.NB}</span>${K.rub(K.bill(s).now)}` : '';
    });
  }

  draw.push(() => {
    const f = K.db.foto || {};
    $$('[data-foto]').forEach((im) => {
      const u = f[im.dataset.foto] || '', src = $$('source', im.closest('picture') || im);
      if ((im.dataset.svoe || '') === (u && String(u.length) + u.slice(-24))) return;
      if (u && !im.dataset.svoe) { im.dataset.o = im.getAttribute('src'); im.dataset.os = im.getAttribute('srcset') || ''; src.forEach((x) => { x.dataset.o = x.srcset; }); }
      if (u) { im.removeAttribute('srcset'); src.forEach((x) => { x.srcset = u; }); im.src = u; im.dataset.svoe = String(u.length) + u.slice(-24); }
      else { src.forEach((x) => { x.srcset = x.dataset.o; }); im.src = im.dataset.o; if (im.dataset.os) im.srcset = im.dataset.os; delete im.dataset.svoe; }
    });
    $$('[data-ot]').forEach((e) => { e.textContent = K.rub(K.from(e.dataset.ot)); });
  });

  const hero = $('.hero');
  if (hero) {
    const t = $('h1', hero), p = $('.hero__txt p', hero); let was = null, turn = 0;
    draw.push(() => {
      const v = h === 'small' ? 'small' : 'big', s = cur().s, n = s ? s.n : 0, key = s ? `${v}${s.from}${n}` : `${v}-`;
      if (hero.dataset.t !== h) { hero.dataset.t = h; t.innerHTML = t.dataset[h]; p.innerHTML = p.dataset[h]; }
      if (v === 'small') $$('.hero__m [data-src]', hero).forEach((im) => { im.src = im.dataset.src; im.removeAttribute('data-src'); });
      hero.dataset.h = v; hero.classList.toggle('is-svoe', !!(K.db.foto || {}).glav);
      if (key === was) return;
      hero.style.setProperty('--gb', Math.round((n - 1) / 2)); hero.style.setProperty('--gc', Math.max(0, n - 1));
      hero.style.setProperty('--st', `${was === null ? Math.min(380, Math.round(1140 / Math.max(1, n - 1))) : Math.min(130, Math.round(600 / Math.max(1, n - 1)))}ms`);
      if (was !== null) { turn = turn === 1 ? 2 : 1; hero.dataset.r = turn; }
      hero.classList.toggle('is-temno', !s); was = key;
    });
  }

  const box = $('[data-nochi]');
  if (box) {
    const row = $('.nochi__row', box), sum = $('.nochi__sum strong', box), txt = $('.nochi__sum p > span', box), go = $('.nochi__sum .btn', box), ot = $('.nochi__ot', box);
    const cells = new Map();
    const build = () => {
      const t = K.today(); row.textContent = ''; cells.clear();
      const fr = document.createDocumentFragment();
      for (let i = 0; i < 92; i++) {
        const d = K.add(t, i), dt = K.at(d), b = document.createElement('button');
        b.type = 'button'; b.className = 'okno'; b.dataset.d = d; b.tabIndex = -1;
        const mark = i === 0 || dt.getDate() === 1 ? ` ${K.MES_K[dt.getMonth()]}` : '';
        b.innerHTML = `<i>${K.DN[dt.getDay()]}${mark}</i><b><strong>${dt.getDate()}</strong><span></span></b>`;
        cells.set(d, b); fr.append(b);
      }
      row.append(fr);
    };
    const paint = () => {
      const v = cur(), s = v.s, lit = s ? K.nights(s) : [], out = s ? K.end(s) : '';
      let first = null;
      cells.forEach((b, d) => {
        const can = K.usable(h, d), i = lit.indexOf(d), my = i >= 0, may = can || K.canEnd(h, d), p = K.price(h, d).now;
        b.classList.toggle('is-zan', !can && !my); b.classList.toggle('is-vash', my); b.classList.toggle('is-out', d === out); b.classList.toggle('is-may', may);
        b.style.setProperty('--i', my ? i : 0);
        $('span', b).textContent = i === 0 ? 'заезд' : d === out ? 'выезд' : can || my ? K.num(p) : may ? `до${K.NB}15:00` : 'занято';
        b.setAttribute('aria-pressed', my); b.setAttribute('aria-disabled', !may);
        b.setAttribute('aria-label', `${K.den(d)}, ${K.DN_P[K.at(d).getDay()]}, ${i === 0 ? 'заезд, ' : d === out ? 'выезд, ' : ''}${can || my ? K.rub(p) : may ? 'можно выехать до 15:00' : 'занято'}`);
        b.tabIndex = -1; if (i === 0) first = b;
      });
      (first || $('.okno.is-may', row) || row.firstChild).tabIndex = 0;
      $$('.perek button', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.h === h));
      ot.textContent = `${h === 'both' ? 'Оба дома' : 'Весь дом'} от${K.NB}${K.rub(K.from(h))} за${K.NB}ночь`;
      const c = s && K.bill(s), d = c && c.off ? `, <span class="nw">скидка ${K.db.sale.pct}%</span>` : '';
      sum.innerHTML = s ? `${K.rub(v.my ? v.my.sum : c.now)}<small>за${K.NB}${K.noch(s.n)}</small>` : `от${K.NB}${K.rub(K.from(h))}<small>за${K.NB}ночь</small>`;
      go.textContent = v.my ? 'Моя заявка' : s ? 'Забронировать' : 'Все даты'; go.href = s ? 'daty.html#zayavka' : 'daty.html';
      const no = K.nope();
      txt.innerHTML = say || (no ? `На${K.NB}<span class="nw">${K.span(no)}</span> не${K.NB}получилось, выберите другие даты` : v.my ? `<span class="nw">${K.span(s)}</span>, ${v.my.st === 'ok' ? 'даты за вами' : 'заявка отправлена'}` : s ? `${v.own ? '' : 'свободно '}<span class="nw">${K.span(s)}</span>${d}` : v.note || `сдаём от${K.NB}двух ночей`);
    };
    const show = (smooth) => {
      const s = cur().s; if (!s) return;
      const a = cells.get(s.from), z = cells.get(K.end(s)) || cells.get(K.add(s.from, s.n - 1)); if (!a || !z) return;
      const o = row.firstChild.offsetLeft, cw = a.offsetWidth + 3, l = a.offsetLeft - o, r = z.offsetLeft - o + cw, w = row.clientWidth;
      let to = null;
      if (l < row.scrollLeft) to = l - cw; else if (r > row.scrollLeft + w) to = Math.min(l, Math.ceil((r - w) / cw) * cw);
      if (to !== null) row.scrollTo({ left: Math.max(0, to), behavior: smooth && !calm.matches ? 'smooth' : 'auto' });
    };
    row.addEventListener('click', (e) => {
      const b = e.target.closest('.okno'); if (!b) return;
      const r = K.tap(h, b.dataset.d); say = r.say || ''; if (r.say && r.s === K.raw) { all(); return; }
      off = !r.s; peek = false; K.setSel(r.s);
    });
    row.addEventListener('keydown', (e) => {
      const st = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key], b = e.target.closest('.okno'); if (!st || !b) return;
      e.preventDefault(); const n = cells.get(K.add(b.dataset.d, st)); if (n) { b.tabIndex = -1; n.tabIndex = 0; n.focus(); }
    });
    const nav = $$('.nochi__nav button', box);
    const step = (k) => row.scrollBy({ left: k * 7 * (row.firstChild.offsetWidth + 3), behavior: calm.matches ? 'auto' : 'smooth' });
    nav[0].addEventListener('click', () => step(-1)); nav[1].addEventListener('click', () => step(1));
    const lim = () => { nav[0].disabled = row.scrollLeft < 8; nav[1].disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 8; };
    row.addEventListener('scroll', lim, { passive: true });
    $$('.perek button', box).forEach((b) => b.addEventListener('click', () => {
      h = b.dataset.h; off = false; say = ''; peek = K.pick(h); all(); show(true);
    }));
    go.addEventListener('click', () => { const v = cur(), s = v.s; if (s && !v.my && (!K.raw || K.raw.h !== h)) K.setSel({ h, from: s.from, n: s.n }); });
    build(); draw.push(paint); all(); show(false); lim(); setTimeout(lim, 400);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && row.firstChild.dataset.d !== K.today()) { build(); K.sync(); show(false); } });
  }

  const sch = $('[data-schet]');
  if (sch) {
    const nol = $('.nol__t', sch), np = $('.nol__p', sch), [m, p] = $$('.shag button', sch);
    draw.push(() => {
      const v = cur(), s = v.s || v.alt, t = $('.schet__in', sch), k = h === 'small' ? 'small' : 'big';
      nol.innerHTML = nol.dataset[k]; np.innerHTML = np.dataset[k];
      t.hidden = !s; if (!s) return;
      const c = K.bill(s);
      $('h3', sch).textContent = `${K.DOMA[h].name}, ${v.s ? '' : 'свободно '}${K.span(s)}`;
      const r = [[K.noch(s.n), K.rub(c.base)]];
      if (c.off) r.push([`Скидка ${K.db.sale.pct}%`, '−' + K.rub(c.off)]);
      if (h !== 'small') r.push(['Сауна', K.rub(0)], ['Фурако', K.rub(0)]);
      r.push(['Бельё и полотенца', K.rub(0)], ['Парковка у дома', K.rub(0)]);
      $('dl', sch).innerHTML = r.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
      $('.schet__it strong', sch).textContent = K.rub(c.now); $('output', sch).textContent = c.g; $('[data-each]', sch).textContent = c.each;
      $('.schet__it .btn', sch).textContent = v.my ? 'Моя заявка' : 'Забронировать';
      m.disabled = c.g <= 1; p.disabled = c.g >= K.DOMA[h].max;
    });
    m.addEventListener('click', () => K.setG(K.g(h) - 1)); p.addEventListener('click', () => K.setG(K.g(h) + 1));
    $('.schet__it .btn', sch).addEventListener('click', () => { const v = cur(), s = v.s || v.alt; if (s && !v.my && (!v.s || !K.raw || K.raw.h !== h)) K.setSel({ h, from: s.from, n: s.n }); });
  }

  $$('[data-dom]').forEach((a) => {
    const x = a.dataset.dom, t = $('.dom2__s', a);
    draw.push(() => {
      const m = !K.raw && K.mine(), my = m && K.parts(m.h).includes(x) ? m : null, s = K.raw || my || cur().s || cur().alt, f = !s || !!my || K.nights(s).every((d) => K.free(x, d));
      a.classList.toggle('is-temno', !f);
      if (!s) { t.textContent = `От ${K.rub(K.from(x))} за${K.NB}ночь`; return; }
      if (my) { t.innerHTML = `<b>${K.span(my)}</b>, ${my.st === 'ok' ? 'даты за вами' : 'ваша заявка отправлена'}`; return; }
      if (f) { t.innerHTML = `<b>${K.span(s)} свободен</b>, ${K.rub(K.nights(s).reduce((q, d) => q + K.price(x, d).now, 0))} за${K.NB}${K.noch(s.n)}`; return; }
      const n = K.next(x, s.from, 2); let k = 0; while (n && k < s.n && K.free(x, K.add(n, k))) k++;
      t.textContent = `На${K.NB}${K.span(s)} не${K.NB}получится${n ? `, свободен ${K.span({ from: n, n: k })}` : ''}`;
    });
  });

  if (hero) addEventListener('load', () => setTimeout(() => $$('.hero__m [data-src]', hero).forEach((im) => { im.src = im.dataset.src; im.removeAttribute('data-src'); }), 1200));

  $$('.okna').forEach((ul) => {
    const li = $$('li', ul), n = li.length;
    const size = () => ul.style.setProperty('--aw', `${Math.ceil((ul.clientWidth - (n - 1) * 4) * 5 / (4 + n))}px`);
    const pick = (i) => li.forEach((x, k) => { x.classList.toggle('is-on', k === i); $('button', x).setAttribute('aria-expanded', k === i); });
    li.forEach((x, i) => $('button', x).addEventListener('click', () => pick(i)));
    size(); addEventListener('resize', size); pick(0);
  });

  $$('[data-map]').forEach((m) => {
    const c = [Number(m.dataset.lat), Number(m.dataset.lon)], live = $('.karta__c', m), tip = $('.karta__p', m);
    const start = () => {
      const s = document.createElement('script'); s.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU'; s.async = true;
      s.onload = () => window.ymaps && window.ymaps.ready(() => {
        const y = new window.ymaps.Map(live, { center: c, zoom: 13, controls: ['zoomControl'] }, { suppressMapOpenBlock: true, yandexMapDisablePoiInteractivity: true });
        y.behaviors.disable('scrollZoom');
        if (matchMedia('(pointer: coarse)').matches) {
          y.behaviors.disable('drag'); let t;
          live.addEventListener('touchmove', (e) => { if (e.touches.length !== 1) return; tip.classList.add('is-vid'); clearTimeout(t); t = setTimeout(() => tip.classList.remove('is-vid'), 1400); }, { passive: true });
        }
        y.geoObjects.add(new window.ymaps.Placemark(c, { hintContent: 'Ключевая, 27' }));
        m.classList.add('is-live');
      });
      document.head.append(s);
    };
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '400px' }); io.observe(m); } else start();
  });

  K.on(all); all();
})();
