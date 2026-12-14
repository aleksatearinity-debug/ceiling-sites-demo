(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const B = window.ADOBO_BUILDER;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  let lang = 'en';

  /* ---------- language ---------- */
  const LANGS = ['en', 'vi', 'ko', 'ru', 'ja'];
  const UI = {
    en: { titles: ['Your burrito', 'Your tacos', 'Your burrito bowl', 'Your salad'], labels: ['Toppings', 'Salsa', 'Sauce', 'Premium'], extra: ' (extra protein)', open: 'Open now', opens: 'Opens at 11:00', copied: 'Copied', pasted: 'Order copied, paste it in the chat' },
    ko: { titles: ['나의 부리토', '나의 타코', '나의 부리토 볼', '나의 샐러드'], labels: ['토핑', '살사', '소스', '프리미엄'], extra: ' (단백질 추가)', open: '지금 영업 중', opens: '11:00에 오픈', copied: '복사되었어요', pasted: '주문이 복사되었어요. 채팅창에 붙여넣으세요' },
    vi: { titles: ['Burrito của bạn', 'Taco của bạn', 'Burrito bowl của bạn', 'Salad của bạn'], labels: ['Topping', 'Salsa', 'Sốt', 'Thêm'], extra: ' (thêm nhân)', open: 'Đang mở cửa', opens: 'Mở cửa lúc 11:00', copied: 'Đã sao chép', pasted: 'Đã sao chép đơn, dán vào khung chat nhé' },
    ru: { titles: ['Ваш буррито', 'Ваши тако', 'Ваш буррито-боул', 'Ваш салат'], labels: ['Добавки', 'Сальса', 'Соус', 'Премиум'], extra: ' (двойная начинка)', open: 'Открыто сейчас', opens: 'Откроется в 11:00', copied: 'Скопировано', pasted: 'Заказ скопирован, вставьте его в чат' },
    ja: { titles: ['あなたのブリトー', 'あなたのタコス', 'あなたのブリトーボウル', 'あなたのサラダ'], labels: ['トッピング', 'サルサ', 'ソース', 'プレミアム'], extra: '（具材追加）', open: '営業中', opens: '11:00開店', copied: 'コピーしました', pasted: '注文をコピーしました。チャットに貼り付けてください' },
  };
  const NAMES = window.ADOBO_NAMES || {};
  const store = {
    get() { try { return localStorage.getItem('adobo-lang'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('adobo-lang', v); } catch (e) { /* storage off */ } },
  };
  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  function swap(attr, prop) {
    $$(`[data-ko${attr ? '-' + attr : ''}]`).forEach((el) => {
      const enKey = attr ? 'en' + cap(attr) : 'en';
      if (el.dataset[enKey] === undefined) el.dataset[enKey] = prop === 'text' ? el.textContent : (el.getAttribute(prop) || '');
      const key = attr ? lang + cap(attr) : lang;
      const v = lang === 'en' ? el.dataset[enKey] : (el.dataset[key] || el.dataset[enKey]);
      if (prop === 'text') el.textContent = v; else el.setAttribute(prop, v);
    });
  }
  function quotes() {
    $$('.quote').forEach((q) => {
      const tr = $('.quote__trans', q);
      if (!tr) return;
      tr.textContent = q.dataset.orig === lang ? '' : (tr.dataset['tr' + cap(lang)] || '');
    });
  }
  function setLang(next, save) {
    lang = LANGS.includes(next) ? next : 'en';
    root.lang = lang;
    swap('', 'text');
    swap('alt', 'alt');
    swap('aria', 'aria-label');
    swap('title', 'title');
    quotes();
    const cur = $('#lang-cur');
    if (cur) cur.textContent = lang.toUpperCase();
    $$('.lang__opt').forEach((o) => { if (o.dataset.lang === lang) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
    if (save) {
      store.set(lang);
      try { const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u); } catch (e) { /* file url */ }
    }
    openState();
    renderSummary(false);
  }
  const toggle = $('#lang-toggle');
  const langMenu = $('#lang-menu');
  function closeLang(focus) {
    if (!langMenu || langMenu.hidden) return;
    langMenu.hidden = true; toggle.setAttribute('aria-expanded', 'false');
    if (focus) toggle.focus();
  }
  toggle?.addEventListener('click', () => {
    const open = langMenu.hidden;
    langMenu.hidden = !open; toggle.setAttribute('aria-expanded', String(open));
    if (open) ($('.lang__opt[aria-current="true"]', langMenu) || $('.lang__opt', langMenu)).focus();
  });
  $$('.lang__opt').forEach((o) => o.addEventListener('click', (e) => { e.preventDefault(); setLang(o.dataset.lang, true); closeLang(true); }));
  document.addEventListener('click', (e) => { if (langMenu && !langMenu.hidden && !e.target.closest('.lang')) closeLang(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLang(true);
    if (langMenu && !langMenu.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      const opts = $$('.lang__opt', langMenu); const i = opts.indexOf(document.activeElement);
      e.preventDefault(); opts[(i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length].focus();
    }
  });

  /* ---------- open now (Da Nang time) ---------- */
  function openState() {
    const el = $('#open-state');
    if (!el) return;
    let h = null;
    try {
      h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', hour12: false }).format(new Date()));
    } catch (e) { /* old browser */ }
    if (h === null || Number.isNaN(h)) return;
    const open = h >= 11 && h < 23;
    el.textContent = open ? UI[lang].open : UI[lang].opens;
    LANGS.forEach((L) => { el.dataset[L] = open ? UI[L].open : UI[L].opens; });
  }

  /* ---------- menu tabs ---------- */
  const menu = $('#menu');
  const tabs = $$('.tab');
  function selectTab(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      if (on) panel.removeAttribute('data-inactive'); else panel.setAttribute('data-inactive', '');
    });
    menu.dataset.tab = tab.id === 'tab-drinks' ? 'drinks' : 'food';
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(t));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      selectTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
    });
  });

  /* ---------- builder ---------- */
  const form = $('#builder');
  const find = (list, v) => list.find((x) => x[0] === v);
  const names = { burrito: ['burrito', '부리토'], tacos: ['tacos', '타코'], bowl: ['burrito bowl', '부리토 볼'], salad: ['salad', '샐러드'] };
  const imgs = { burrito: ['base-burrito-280.webp', 280, 275], tacos: ['base-tacos-340.webp', 340, 268], bowl: ['base-bowl-340.webp', 340, 262], salad: ['base-salad-340.webp', 340, 268] };

  function state() {
    const fd = new FormData(form);
    const base = fd.get('base') || 'burrito';
    const prot = find(B.proteins, fd.get('protein')) || B.proteins[0];
    const rice = find(B.rice, fd.get('rice'));
    const beans = find(B.beans, fd.get('beans'));
    const pick = (name, list) => fd.getAll(name).map((v) => find(list, v)).filter(Boolean);
    const s = {
      base, prot, rice, beans, double: fd.get('double') === '1',
      toppings: pick('toppings', B.toppings), salsas: pick('salsa', B.salsas),
      sauces: pick('sauce', B.sauces), premium: pick('premium', B.premium),
    };
    s.total = prot[3] + (s.double ? prot[4] : 0) + (rice ? rice[3] : 0) + s.premium.reduce((a, p) => a + p[3], 0);
    return s;
  }
  const L = (item) => (lang === 'en' ? item[1] : ((NAMES[item[1]] || {})[lang] || item[1]));
  const E = (item) => item[1];
  function lines(s, label) {
    const join = (arr, f) => arr.map(f).join(', ');
    const out = [];
    out.push([null, L(s.prot) + (s.double ? UI[lang].extra : '')]);
    if (s.rice) out.push([null, L(s.rice)]);
    if (s.beans) out.push([null, L(s.beans)]);
    if (s.toppings.length) out.push([label.top, join(s.toppings, L)]);
    if (s.salsas.length) out.push([label.salsa, join(s.salsas, L)]);
    if (s.sauces.length) out.push([label.sauce, join(s.sauces, L)]);
    if (s.premium.length) out.push([label.prem, join(s.premium, L)]);
    return out;
  }
  function orderText(s) {
    const join = (arr) => arr.map(E).join(', ');
    const parts = [`Hi Adobo! I'd like to order: ${names[s.base][0]} with ${E(s.prot)}${s.double ? ' (extra protein)' : ''}.`];
    if (s.rice) parts.push(`Rice: ${E(s.rice)}`);
    if (s.beans) parts.push(`Beans: ${E(s.beans)}`);
    if (s.toppings.length) parts.push(`Toppings: ${join(s.toppings)}`);
    if (s.salsas.length) parts.push(`Salsa: ${join(s.salsas)}`);
    if (s.sauces.length) parts.push(`Sauce: ${join(s.sauces)}`);
    if (s.premium.length) parts.push(`Premium: ${join(s.premium)}`);
    parts.push(`Menu total: ${s.total}k`);
    return parts.join('\n');
  }
  let last = null;
  function renderSummary(animate) {
    if (!form) return;
    const s = state();
    const [top, salsa, sauce, prem] = UI[lang].labels;
    const label = { top, salsa, sauce, prem };
    const list = $('#sum-list');
    list.replaceChildren(...lines(s, label).map(([k, v]) => {
      const li = document.createElement('li');
      if (k) { const b = document.createElement('b'); b.textContent = k + ': '; li.append(b); }
      li.append(v);
      return li;
    }));
    const title = $('#sum-title');
    title.textContent = UI[lang].titles[['burrito', 'tacos', 'bowl', 'salad'].indexOf(s.base)];
    const im = $('#sum-img');
    const [src, w, h] = imgs[s.base];
    if (!im.src.endsWith(src)) { im.src = 'assets/' + src; im.width = w; im.height = h; }
    const total = $('#total');
    total.textContent = s.total + 'k';
    if (animate && last !== s.total) { total.classList.remove('bump'); void total.offsetWidth; total.classList.add('bump'); }
    last = s.total;
    const ex = $('#extra-price');
    if (ex) ex.textContent = '+' + s.prot[4] + 'k';
    const at = $('#actbar-total');
    if (at) at.textContent = s.total + 'k';
    // limits
    $$('fieldset[data-limit]', form).forEach((fs) => {
      const max = Number(fs.dataset.limit);
      const boxes = $$('input[type="checkbox"]', fs);
      const n = boxes.filter((b) => b.checked).length;
      boxes.forEach((b) => { b.disabled = !b.checked && n >= max; });
    });
  }
  if (form) {
    form.addEventListener('change', () => renderSummary(true));
    form.addEventListener('submit', (e) => e.preventDefault());
  }

  /* ---------- order dialog ---------- */
  const dlg = $('#order-dialog');
  const msgBox = $('#order-msg');
  const ta = $('#order-text');
  const status = $('#order-status');
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      try { ta.select(); return document.execCommand('copy'); } catch (e2) { return false; }
    }
  }
  function openOrder(withBuild) {
    if (withBuild && form) {
      ta.value = orderText(state());
      msgBox.hidden = false;
    } else {
      msgBox.hidden = true;
      ta.value = '';
    }
    status.textContent = '';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else window.location.href = 'tel:+84766733289';
  }
  $$('[data-order]').forEach((b) => b.addEventListener('click', () => openOrder(b.dataset.order === 'build')));
  $('#copy-order')?.addEventListener('click', async () => {
    const ok = await copy(ta.value);
    status.textContent = ok ? UI[lang].copied : '';
  });
  $$('[data-messenger]', dlg).forEach((a) => a.addEventListener('click', () => {
    if (!msgBox.hidden && ta.value) {
      copy(ta.value);
      status.textContent = UI[lang].pasted;
    }
  }));
  dlg?.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

  /* ---------- mobile bar: show the build's order button while the builder is on screen ---------- */
  const buildSec = $('#build');
  const barOrder = $('#actbar-order');
  if (buildSec && barOrder && 'IntersectionObserver' in window) {
    const barMap = $('#actbar-map');
    new IntersectionObserver((entries) => {
      entries.forEach((en) => { barOrder.hidden = !en.isIntersecting; if (barMap) barMap.hidden = en.isIntersecting; });
    }, { rootMargin: '-30% 0px -30% 0px' }).observe(buildSec);
  }

  /* ---------- long lists: first six, then "show all" ---------- */
  $$('.cat[data-more]').forEach((cat) => {
    cat.classList.add('is-collapsed');
    const btn = $('.more', cat);
    btn?.addEventListener('click', () => {
      const first = $('.item--more', cat);
      cat.classList.remove('is-collapsed');
      btn.hidden = true;
      if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
    });
  });

  /* ---------- phone menu sheet ---------- */
  const sheet = $('#nav-sheet');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  $('#nav-open')?.addEventListener('click', () => { if (sheet && typeof sheet.showModal === 'function') sheet.showModal(); });
  $$('.sheet__links a', sheet || document).forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    sheet.close();
    go(a.getAttribute('href').slice(1));
  }));

  /* ---------- where am I: section links and menu categories ---------- */
  if ('IntersectionObserver' in window) {
    const links = $$('.nav__links a, .sheet__links a');
    const secIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => { if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['menu', 'build', 'reviews', 'info', 'visit'].forEach((id) => { const el = document.getElementById(id); if (el) secIO.observe(el); });
    // clear the highlight in the hero; the back-to-top arrow shows only while scrolling up past the hero
    const heroEl = $('.hero');
    const toTop = $('#totop');
    let pastHero = false;
    let lastY = window.scrollY;
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < lastY - 6 && pastHero) toTop?.classList.add('is-visible');
        else if (y > lastY + 6) toTop?.classList.remove('is-visible');
        lastY = y; ticking = false;
      });
    }, { passive: true });
    new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((a) => a.removeAttribute('aria-current'));
        pastHero = !en.isIntersecting;
        if (!pastHero) toTop?.classList.remove('is-visible');
      });
    }).observe(heroEl);

    const catIO = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const panel = en.target.closest('.panel');
        const row = $('.cats', panel);
        $$('a', row).forEach((a) => {
          const on = a.getAttribute('href') === '#' + en.target.id;
          if (on) {
            a.setAttribute('aria-current', 'true');
            const left = a.offsetLeft - row.offsetLeft - 16;
            if (a.offsetLeft < row.scrollLeft || a.offsetLeft + a.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
          } else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    $$('.cat').forEach((c) => catIO.observe(c));
  }

  /* ---------- start ---------- */
  const qp = new URLSearchParams(location.search).get('lang');
  const nav = (navigator.language || '').slice(0, 2).toLowerCase();
  const initial = qp || store.get() || (LANGS.includes(nav) ? nav : 'en');
  setLang(initial, false);
})();
