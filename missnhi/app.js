(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const WA = '84934733656';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage off */ } },
  };

  // ---------- language ----------
  const LANGS = ['en', 'vi', 'ko', 'ja', 'zh'];
  const T = {
    en: {
      hello: 'Hello Miss Nhi! ',
      msg: (g, d, t, n) => `Hello Miss Nhi! A table for ${g}, ${d} at ${t}, please.${n ? ' Note: ' + n : ''}`,
      today: 'today', tomorrow: 'tomorrow',
      open: (c) => `Open now, until ${c}`, closed: (o) => `Closed now, opens at ${o}`,
      locale: 'en-GB',
      add: 'Add ', remove: 'Remove one ', pp: (x) => `About ${x} per person`, order: (list, total) => ` We'd like to order: ${list} (menu total ${total}).`,
    },
    vi: {
      hello: 'Chào Miss Nhi! ',
      msg: (g, d, t, n) => `Chào Miss Nhi! Mình muốn đặt bàn ${g} người, ${d} lúc ${t}.${n ? ' Ghi chú: ' + n : ''}`,
      today: 'hôm nay', tomorrow: 'ngày mai',
      open: (c) => `Đang mở cửa, đến ${c}`, closed: (o) => `Đã đóng cửa, mở lúc ${o}`,
      locale: 'vi-VN',
      add: 'Thêm ', remove: 'Bớt ', pp: (x) => `Khoảng ${x} mỗi người`, order: (list, total) => ` Mình muốn gọi trước: ${list} (tổng theo thực đơn ${total}).`,
    },
    ko: {
      hello: '안녕하세요 미쓰니! ',
      msg: (g, d, t, n) => `안녕하세요 미쓰니! ${d} ${t}에 ${g}명 테이블 예약하고 싶어요.${n ? ' 요청 사항: ' + n : ''}`,
      today: '오늘', tomorrow: '내일',
      open: (c) => `지금 영업 중, ${c}까지`, closed: (o) => `영업 종료, ${o} 오픈`,
      locale: 'ko-KR',
      add: '추가: ', remove: '빼기: ', pp: (x) => `1인당 약 ${x}`, order: (list, total) => ` 미리 주문할게요: ${list} (메뉴 합계 ${total}).`,
    },
    ja: {
      hello: 'こんにちは、Miss Nhiさん。',
      msg: (g, d, t, n) => `こんにちは、Miss Nhiさん。${d} ${t}に${g}名で予約をお願いします。${n ? 'ご要望：' + n : ''}`,
      today: '今日', tomorrow: '明日',
      open: (c) => `営業中、${c}まで`, closed: (o) => `営業時間外、${o}開店`,
      locale: 'ja-JP',
      add: '追加：', remove: '減らす：', pp: (x) => `1人あたり約${x}`, order: (list, total) => `注文したい料理：${list}（メニュー合計 ${total}）。`,
    },
    zh: {
      hello: '您好 Miss Nhi！',
      msg: (g, d, t, n) => `您好 Miss Nhi！我想订${d} ${t}的${g}人桌。${n ? '备注：' + n : ''}`,
      today: '今天', tomorrow: '明天',
      open: (c) => `营业中，营业至${c}`, closed: (o) => `已打烊，${o}开门`,
      locale: 'zh-CN',
      add: '添加：', remove: '减少：', pp: (x) => `人均约${x}`, order: (list, total) => `想预点：${list}（菜单合计 ${total}）。`,
    },
  };
  const money = (p, l) => {
    const n = p.toLocaleString('en-US');
    if (l === 'vi') return n.replace(/,/g, '.') + 'đ';
    if (l === 'ko') return n + '동';
    if (l === 'ja') return n + 'ドン';
    if (l === 'zh') return n + '越南盾';
    return '₫' + n;
  };
  let lang = 'en';
  const attrs = ['aria-label', 'placeholder', 'content', 'alt'];
  const camel = (s) => s.replace(/-(\w)/g, (m, c) => c.toUpperCase());
  const textEls = () => document.querySelectorAll(LANGS.slice(1).map((l) => `[data-${l}]`).join(','));

  function setLang(next) {
    lang = LANGS.includes(next) ? next : 'en';
    root.lang = lang === 'zh' ? 'zh-Hans' : lang;
    root.dataset.lang = lang;
    textEls().forEach((el) => {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      const v = lang === 'en' ? undefined : el.dataset[lang];
      el.innerHTML = v !== undefined ? v : el.dataset.en;
    });
    attrs.forEach((a) => {
      LANGS.slice(1).forEach((l) => {
        document.querySelectorAll(`[data-${l}-${a}]`).forEach((el) => {
          const enKey = camel('en-' + a);
          if (el.dataset[enKey] === undefined) el.dataset[enKey] = el.getAttribute(a) || '';
          const v = lang === 'en' ? undefined : el.dataset[camel(lang + '-' + a)];
          el.setAttribute(a, v !== undefined ? v : el.dataset[enKey]);
        });
      });
    });
    const sel = document.querySelector('[data-lang-select]');
    if (sel) sel.value = lang;
    const full = document.querySelector('[data-lang-full]'), short = document.querySelector('[data-lang-short]');
    if (full && sel) full.textContent = sel.options[sel.selectedIndex].text;
    if (short) short.textContent = lang.toUpperCase();
    document.querySelectorAll('[data-wa]').forEach((a) => { a.href = `https://wa.me/${WA}?text=${encodeURIComponent(T[lang].hello)}`; });
    document.querySelectorAll('.qty').forEach((q) => {
      q.querySelector('.qty__plus').setAttribute('aria-label', T[lang].add + q.dataset.name);
      q.querySelector('.qty__minus').setAttribute('aria-label', T[lang].remove + q.dataset.name);
    });
    fillDays();
    updateStatus();
    renderOrder();
  }

  // ---------- open now (Da Nang time) ----------
  function danangMinutes() {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const h = +p.find((x) => x.type === 'hour').value; const m = +p.find((x) => x.type === 'minute').value;
    return h * 60 + m;
  }
  function updateStatus() {
    const el = document.querySelector('[data-status]');
    if (!el) return;
    const now = danangMinutes();
    el.textContent = now >= 600 && now < 1435 ? T[lang].open('23:55') : T[lang].closed('10:00');
  }

  // ---------- menu: Food / Drinks ----------
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mtabs = [...document.querySelectorAll('.mtab')];
  function selectTab(tab, focus) {
    mtabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus({ preventScroll: true });
  }
  mtabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t, false));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      selectTab(mtabs[(i + (e.key === 'ArrowRight' ? 1 : mtabs.length - 1)) % mtabs.length], true);
    });
  });

  // ---------- long lists: first six, then "show all" ----------
  document.querySelectorAll('.cat[data-more]').forEach((cat) => {
    cat.classList.add('is-collapsed');
    const btn = cat.querySelector('[data-more-btn]');
    if (btn) btn.addEventListener('click', () => {
      cat.classList.remove('is-collapsed');
      const first = cat.querySelector('.row--more');
      if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
    });
  });

  // ---------- category chips: jump, and show where you are ----------
  document.querySelectorAll('.cats a').forEach((a) => a.addEventListener('click', (e) => {
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }));
  if ('IntersectionObserver' in window) {
    const catIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const row = en.target.closest('.mpanel').querySelector('.cats');
        row.querySelectorAll('a').forEach((a) => {
          const on = a.getAttribute('href') === '#' + en.target.id;
          if (on) {
            a.setAttribute('aria-current', 'true');
            if (a.offsetLeft < row.scrollLeft || a.offsetLeft + a.offsetWidth > row.scrollLeft + row.clientWidth) {
              row.scrollTo({ left: a.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
            }
          } else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('.cat').forEach((c) => catIO.observe(c));

    // header links and the phone section menu follow the section you are in
    const links = [...document.querySelectorAll('.top__nav a, .sheet__links a')];
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => { if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['dishes', 'menu', 'reviews', 'book', 'find'].forEach((id) => { const el = document.getElementById(id); if (el) secIO.observe(el); });

    // back-to-top arrow: only while scrolling up, past the hero
    const toTop = document.querySelector('[data-totop]');
    const heroEl = document.querySelector('.hero');
    let pastHero = false; let lastY = window.scrollY; let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (toTop) {
          if (y < lastY - 6 && pastHero) toTop.classList.add('is-visible');
          else if (y > lastY + 6) toTop.classList.remove('is-visible');
        }
        lastY = y; ticking = false;
      });
    }, { passive: true });
    if (heroEl) new IntersectionObserver(([en]) => {
      pastHero = !en.isIntersecting;
      if (!pastHero) { links.forEach((a) => a.removeAttribute('aria-current')); if (toTop) toTop.classList.remove('is-visible'); }
    }).observe(heroEl);
  }

  // ---------- phone section menu ----------
  const sheet = document.getElementById('nav-sheet');
  const opener = document.querySelector('[data-sheet-open]');
  if (opener && sheet && typeof sheet.showModal === 'function') {
    opener.addEventListener('click', () => sheet.showModal());
    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
    sheet.querySelectorAll('.sheet__links a').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault();
      sheet.close();
      const el = document.getElementById(a.getAttribute('href').slice(1));
      if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }));
  }

  // ---------- booking composer ----------
  const form = document.querySelector('[data-composer]');
  const daySel = form && form.querySelector('[data-day]');
  const timeSel = form && form.querySelector('[data-time]');
  const note = form && form.querySelector('[data-note]');
  const preview = form && form.querySelector('[data-preview]');

  function danangDate(offset) {
    const d = new Date(Date.now() + offset * 864e5);
    return d;
  }
  function fillDays() {
    if (!daySel) return;
    const keep = daySel.selectedIndex;
    daySel.innerHTML = '';
    for (let i = 0; i < 7; i++) {
      const d = danangDate(i);
      let label;
      if (i === 0) label = T[lang].today;
      else if (i === 1) label = T[lang].tomorrow;
      else label = new Intl.DateTimeFormat(T[lang].locale, { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'long', day: 'numeric', month: 'long' }).format(d);
      const o = new Option(label.charAt(0).toUpperCase() + label.slice(1), String(i));
      o.dataset.msg = label;
      daySel.add(o);
    }
    daySel.selectedIndex = keep > 0 ? keep : 0;
  }
  function fillTimes() {
    if (!timeSel) return;
    timeSel.innerHTML = '';
    for (let m = 600; m <= 1380; m += 30) {
      const t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      timeSel.add(new Option(t, t, false, t === '19:00'));
    }
  }
  function message() {
    const g = form.querySelector('input[name="guests"]:checked').value;
    const o = daySel.options[daySel.selectedIndex];
    const d = o ? o.dataset.msg || o.textContent : T[lang].today;
    let m = T[lang].msg(g, d, timeSel.value, note.value.trim());
    const items = orderItems();
    if (items.length) {
      const sep = lang === 'ja' || lang === 'zh' ? '、' : ', ';
      const list = items.map(([id, n]) => (lang === 'ja' || lang === 'zh') ? `${MENU[id].name} ×${n}` : `${n}× ${MENU[id].name}`).join(sep);
      m += T[lang].order(list, money(orderTotal(), lang));
    }
    return m;
  }
  function updatePreview() { if (form && preview) preview.textContent = message(); }
  if (form) {
    fillTimes();
    form.addEventListener('input', updatePreview);
    form.addEventListener('change', () => renderOrder());
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      window.open(`https://wa.me/${WA}?text=${encodeURIComponent(message())}`, '_blank', 'noopener');
    });
  }


  // ---------- order: pick dishes, see the total, send with the booking ----------
  const MENU = {};
  document.querySelectorAll('[data-dish]').forEach((r) => { MENU[r.dataset.dish] = { name: r.dataset.name, price: +r.dataset.price }; });
  let order = {};
  try { order = JSON.parse(store.get('missnhi-order') || '{}') || {}; } catch (e) { order = {}; }
  Object.keys(order).forEach((k) => { if (!MENU[k] || !(order[k] > 0)) delete order[k]; });
  const orderItems = () => Object.entries(order).filter(([, n]) => n > 0);
  const orderTotal = () => orderItems().reduce((s, [id, n]) => s + MENU[id].price * n, 0);
  const guests = () => { const v = form ? form.querySelector('input[name="guests"]:checked').value : '2'; return parseInt(v, 10) || 2; };

  function change(id, d) {
    if (!MENU[id]) return;
    order[id] = Math.max(0, (order[id] || 0) + d);
    if (!order[id]) delete order[id];
    store.set('missnhi-order', JSON.stringify(order));
    renderOrder();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.qty__btn');
    if (!b) return;
    const q = b.closest('.qty');
    change(q.dataset.qty, b.dataset.act === 'inc' ? 1 : -1);
  });

  function renderOrder() {
    document.querySelectorAll('.qty').forEach((q) => {
      const n = order[q.dataset.qty] || 0;
      q.classList.toggle('has', n > 0);
      q.querySelector('.qty__n').textContent = n;
    });
    const items = orderItems();
    const total = orderTotal();
    const count = items.reduce((s, [, n]) => s + n, 0);
    const box = document.querySelector('[data-order]');
    if (box) {
      box.hidden = !items.length;
      const list = box.querySelector('[data-order-list]');
      list.innerHTML = '';
      items.forEach(([id, n]) => {
        const li = document.createElement('li');
        li.className = 'order__item';
        li.innerHTML = `<span class="order__name" lang="vi"></span><div class="qty has" data-qty="${id}"><button type="button" class="qty__btn qty__minus" data-act="dec">&minus;</button><span class="qty__n">${n}</span><button type="button" class="qty__btn qty__plus" data-act="inc">+</button></div><span class="order__line"></span>`;
        li.querySelector('.order__name').textContent = MENU[id].name;
        li.querySelector('.qty__minus').setAttribute('aria-label', T[lang].remove + MENU[id].name);
        li.querySelector('.qty__plus').setAttribute('aria-label', T[lang].add + MENU[id].name);
        li.querySelector('.order__line').textContent = money(MENU[id].price * n, lang);
        list.appendChild(li);
      });
      const t = box.querySelector('[data-order-total]');
      t.value = total; t.textContent = money(total, lang);
      box.querySelector('[data-order-pp]').textContent = T[lang].pp(money(Math.round(total / guests() / 1000) * 1000, lang));
    }
    const pill = document.querySelector('[data-order-pill]');
    const dockEl = document.querySelector('[data-dock]');
    if (pill && dockEl) {
      pill.hidden = !items.length;
      dockEl.toggleAttribute('data-has-order', items.length > 0);
      pill.querySelector('[data-order-count]').textContent = count;
      const sum = pill.querySelector('[data-order-sum]');
      sum.value = total; sum.textContent = money(total, lang);
    }
    updatePreview();
  }

  // ---------- lanterns: little pendulums in a breeze; a touch or a swipe pushes them ----------
  const garland = document.querySelector('[data-garland]');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (garland && !still.matches) {
    const lamps = [...garland.querySelectorAll('.lantern')].map((el, i) => {
      const len = parseFloat(el.style.getPropertyValue('--len')) || 20;
      const w0 = 2 * Math.PI * (1.05 / Math.sqrt((len + 50) / 50)); // longer cord, slower swing
      return { el, tassel: el.querySelector('.lantern__tassel'), i, w0, th: 0, om: 0, ph: 0, pom: 0,
        seed: i * 1.37 + Math.random() * 6, x: 0, shown: true };
    });
    const measure = () => {
      const g = garland.getBoundingClientRect();
      lamps.forEach((l) => {
        const r = l.el.getBoundingClientRect();
        l.shown = r.width > 0 && getComputedStyle(l.el).display !== 'none';
        l.x = r.left + r.width / 2 - g.left; l.top = r.top - g.top; l.bottom = r.bottom - g.top;
      });
    };
    const kick = (l, v) => { l.om += v; };
    const wave = (l, v) => {
      kick(l, v);
      [1, 2].forEach((d) => [-1, 1].forEach((s) => {
        const n = lamps[l.i + d * s];
        if (n && n.shown) setTimeout(() => kick(n, v * (d === 1 ? 0.42 : 0.18)), d * 140);
      }));
    };
    let t = 0, last = 0, raf = 0, visible = false;
    const step = (dt) => {
      t += dt;
      const gust = 0.6 + 0.4 * Math.sin(t * 0.21) * Math.sin(t * 0.13 + 1);
      lamps.forEach((l) => {
        if (!l.shown) return;
        const p = l.x * 0.004; // the breeze reaches lanterns one after another
        const wind = 40 * gust * (Math.sin(t * 0.8 - p + l.seed) + 0.5 * Math.sin(t * 1.9 - p * 1.6 + l.seed * 2) + 0.25 * Math.sin(t * 3.1 + l.seed * 3));
        const acc = -l.w0 * l.w0 * l.th - 2 * 0.07 * l.w0 * l.om + wind;
        l.om += acc * dt; l.th += l.om * dt;
        if (l.th > 28) { l.th = 28; l.om *= -0.4; } else if (l.th < -28) { l.th = -28; l.om *= -0.4; }
        // the tassel hangs below and trails behind the lamp
        const w1 = 2 * Math.PI * 1.7;
        const pacc = -w1 * w1 * l.ph - 2 * 0.12 * w1 * l.pom - 0.9 * acc;
        l.pom += pacc * dt; l.ph = Math.max(-30, Math.min(30, l.ph + l.pom * dt));
      });
    };
    const draw = () => lamps.forEach((l) => {
      if (!l.shown) return;
      l.el.style.transform = `rotate(${l.th.toFixed(2)}deg)`;
      if (l.tassel) l.tassel.style.transform = `rotate(${l.ph.toFixed(2)}deg)`;
    });
    const loop = (now) => {
      let dt = Math.min((now - (last || now)) / 1000, 1 / 20);
      last = now;
      while (dt > 0) { const h = Math.min(dt, 1 / 120); step(h); dt -= h; }
      draw();
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const run = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(loop); } };
    // a swipe across the garland pushes the lanterns it passes, in the swipe's direction
    let px = null, pt = 0;
    garland.addEventListener('pointermove', (e) => {
      const g = garland.getBoundingClientRect(), x = e.clientX - g.left, y = e.clientY - g.top;
      if (px !== null) {
        const v = Math.max(-3, Math.min(3, (x - px) / Math.max(8, e.timeStamp - pt)));
        lamps.forEach((l) => {
          if (!l.shown || y < l.top - 10 || y > l.bottom + 10) return;
          const d = Math.abs(l.x - x);
          if (d < 34) kick(l, v * 14 * (1 - d / 34));
        });
      }
      px = x; pt = e.timeStamp;
    });
    garland.addEventListener('pointerleave', () => { px = null; });
    garland.addEventListener('pointerdown', (e) => {
      const g = garland.getBoundingClientRect(), x = e.clientX - g.left;
      const hit = lamps.filter((l) => l.shown).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
      if (hit && Math.abs(hit.x - x) < 40) wave(hit, (x < hit.x ? 1 : -1) * 70);
      px = x; pt = e.timeStamp;
    });
    let greeted = false;
    const io2 = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (visible) {
        measure(); run();
        if (!greeted && en.intersectionRatio > 0.5) { greeted = true; lamps.forEach((l, k) => l.shown && setTimeout(() => kick(l, 34), k * 110)); }
      }
    }, { threshold: [0, 0.6] });
    io2.observe(garland);
    window.addEventListener('resize', measure);
    document.addEventListener('visibilitychange', run);
  }

  // ---------- phone dock: hidden while the hero buttons are on screen ----------
  const dock = document.querySelector('[data-dock]');
  const own = [document.querySelector('[data-hero-actions]'), form && form.querySelector('button[type="submit"]')].filter(Boolean);
  if (dock && own.length && 'IntersectionObserver' in window) {
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      dock.toggleAttribute('data-hidden', seen.size > 0);
    });
    own.forEach((el) => io.observe(el));
  }

  // ---------- start ----------
  const sel = document.querySelector('[data-lang-select]');
  if (sel) sel.addEventListener('change', () => { setLang(sel.value); store.set('missnhi-lang', lang); });
  const qs = new URLSearchParams(location.search).get('lang');
  const saved = store.get('missnhi-lang');
  const nav = (navigator.language || '').toLowerCase().slice(0, 2);
  setLang(qs || saved || (LANGS.includes(nav) ? nav : 'en'));
  setInterval(updateStatus, 60000);
})();
