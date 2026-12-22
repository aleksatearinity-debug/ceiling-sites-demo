/* The owner's cabinet: bookings, prices, texts and photos. Everything stays in this browser. */
(() => {
  const A = window.Atelier, START = window.ATELIER_START, F = window.ATELIER_FIELDS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const NB = '\u00a0';

  /* h('button.btn', { type: 'button', onclick }, 'text') */
  const h = (name, props = {}, ...kids) => {
    const [tag, ...cls] = name.split('.');
    const n = document.createElement(tag || 'div');
    if (cls.length) n.className = cls.join(' ');
    Object.entries(props || {}).forEach(([k, v]) => {
      if (v === undefined || v === null || v === false) return;
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'hidden' || k === 'open') n[k] = v;
      else n.setAttribute(k, v === true ? '' : v);
    });
    n.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
    return n;
  };
  const icon = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'kab-ico'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', d); s.append(p); return s; };
  const CROSS = 'M6 6l12 12M18 6L6 18', PLUS = 'M12 5v14M5 12h14';

  /* ---------- what is being edited ---------- */
  const load = () => {
    const s = clone(START), v = A.read(A.CONTENT) || {};
    if (v.prices) s.prices = v.prices;
    if (v.rush) s.rush = v.rush;
    if (v.works) s.works = v.works;
    Object.assign(s.texts, v.texts);
    Object.assign(s.contacts, v.contacts);
    Object.keys(v.photos || {}).forEach((k) => { if (s.photos[k]) Object.assign(s.photos[k], v.photos[k]); });
    return s;
  };
  let state = load();
  let saved = clone(state);
  const drafts = new Map(); /* object url of a photo that is chosen but not saved yet -> its bytes */

  /* ---------- top bar: tabs, the save button, the line under them ---------- */
  const note = $('[data-note]'), saves = $$('[data-save]'), end = $('[data-end]'), aside = $('[data-view]'), frame = $('iframe', aside);
  const wide = window.matchMedia('(min-width: 75rem)');
  let tab = 'zayavki', seen = 'index.html', noteTimer = 0;
  const say = (text, { link, bad, keep } = {}) => {
    clearTimeout(noteTimer);
    note.replaceChildren(text, ...(link ? [' ', h('a.lnk', { href: link, target: '_blank' }, 'Посмотреть на сайте')] : []));
    note.classList.toggle('is-bad', !!bad); note.hidden = false;
    if (!keep) noteTimer = setTimeout(() => { note.hidden = true; }, bad ? 9000 : 7000);
  };
  const dirty = () => !same(state, saved);
  const mark = () => { const d = dirty(); saves.forEach((b) => { b.disabled = !d; }); if (d) note.hidden = true; };

  /* ---------- the phone on the right shows the page that is being changed ---------- */
  const view = {
    page: '', sel: '',
    show(page, sel) {
      seen = page + (sel && sel.startsWith('#') ? sel : '');
      this.sel = sel;
      if (!wide.matches) return;
      if (this.page !== page) { this.page = page; frame.src = page; } else this.point();
    },
    point() {
      let el = null;
      try { el = this.sel && frame.contentDocument.querySelector(this.sel); } catch (e) { return; }
      if (!el) return;
      el.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      el.style.outline = '3px solid #d99a86'; el.style.outlineOffset = '6px';
      setTimeout(() => { el.style.outline = ''; el.style.outlineOffset = ''; }, 1800);
    },
  };
  frame.addEventListener('load', () => view.point());
  const lay = () => {
    const show = tab !== 'zayavki' && wide.matches;
    aside.hidden = !show; document.body.classList.toggle('has-view', show);
    if (show && !view.page) view.show({ ceny: 'ceny.html', teksty: 'kontakty.html', foto: 'index.html' }[tab], '');
  };
  wide.addEventListener('change', lay);

  const go = (name, focus) => {
    if (!document.getElementById(name) || !$(`[data-tab="${name}"]`)) name = 'zayavki';
    tab = name;
    $$('[data-tab]').forEach((b) => { const on = b.dataset.tab === name; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; document.getElementById(b.dataset.tab).hidden = !on; if (on && focus) b.focus(); });
    end.hidden = name === 'zayavki';
    note.hidden = true;
    if (location.hash !== `#${name}`) history.replaceState(null, '', `#${name}`);
    if (name === 'zayavki') { aside.hidden = true; document.body.classList.remove('has-view'); renderRequests(); } else {
      view.show({ ceny: 'ceny.html', teksty: 'kontakty.html', foto: 'index.html' }[name], '');
      lay(); growAll();
    }
    window.scrollTo(0, 0);
  };
  $$('[data-tab]').forEach((b, i, all) => {
    b.addEventListener('click', () => go(b.dataset.tab));
    b.addEventListener('keydown', (e) => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); go(all[(i + n + all.length) % all.length].dataset.tab, true); } });
  });
  window.addEventListener('hashchange', () => go(location.hash.slice(1)));

  /* ---------- small parts of the forms ---------- */
  let uid = 0;
  const grow = (t) => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + 2}px`; };
  const growAll = () => $$('.kab-edit textarea').forEach((t) => { if (t.offsetParent) grow(t); });
  const field = (label, control, hint) => { control.id = control.id || `k${++uid}`; return h('div.field', {}, h('label', { for: control.id }, label), control, hint || null); };
  const area = (value, rows, oninput, props = {}) => h('textarea', Object.assign({ rows, value, oninput: (e) => { grow(e.target); oninput(e.target.value); mark(); } }, props));
  const line = (value, oninput, props = {}) => h('input', Object.assign({ type: 'text', value, oninput: (e) => { oninput(e.target.value); mark(); } }, props));
  const select = (options, value, onchange, props = {}) => {
    const s = h('select', Object.assign({ onchange: (e) => { onchange(e.target.value); mark(); } }, props), options.map(([v, t]) => h('option', { value: String(v) }, t)));
    s.value = String(value); return s;
  };
  const dlg = document.getElementById('dlg');
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  const ask = (...kids) => { dlg.replaceChildren(...kids); dlg.showModal(); };

  /* ================================================== bookings */
  const LABEL = { new: 'Новая', ok: 'Подтверждена', no: 'Отменена' };
  const hour = (b) => (/^\d/.test(b.time) ? parseInt(b.time, 10) : 99);
  const setStatus = (id, status, text) => {
    const list = A.bookings();
    const b = list.find((x) => x.id === id);
    if (!b) return renderRequests();
    if (status !== 'no' && b.status === 'no' && A.isBusy(b.day, b.time)) { say(`${b.time} уже занято другой записью.`, { bad: true }); return undefined; }
    b.status = status; A.setBookings(list); renderRequests(); say(text(b));
    return undefined;
  };
  const drop = (id) => { A.setBookings(A.bookings().filter((x) => x.id !== id)); renderRequests(); say('Заявка удалена.'); };
  const timeNote = (b, on) => (hour(b) === 99 ? '' : ` ${b.time} в записи ${on ? 'занято' : 'снова свободно'}.`);

  const card = (b, past) => h('article.req', { 'data-status': b.status },
    h('div.req__when', {}, h('b', {}, hour(b) === 99 ? 'Любое время' : b.time), h('span', {}, A.dayText(b.day))),
    h('div.req__who', {}, h('b', {}, b.name), h('a', { href: A.tel(b.phone) }, b.phone)),
    h('div.req__what', {}, h('b', {}, b.service), b.speed && b.speed !== F.speeds[0] ? h('span', {}, b.speed) : null, b.note ? h('p', {}, b.note) : null),
    h('p.req__status', {}, LABEL[b.status]),
    h('div.req__act', {},
      !past && b.status === 'new' ? h('button.btn', { type: 'button', onclick: () => setStatus(b.id, 'ok', (x) => `Заявка подтверждена.${timeNote(x, true)}`) }, 'Подтвердить') : null,
      !past && b.status !== 'no' ? h('button.chan', { type: 'button', onclick: () => setStatus(b.id, 'no', (x) => `Заявка отменена.${timeNote(x, false)}`) }, 'Отменить') : null,
      !past && b.status === 'no' ? h('button.chan', { type: 'button', onclick: () => setStatus(b.id, 'new', (x) => `Заявка снова в новых.${timeNote(x, true)}`) }, 'Вернуть') : null,
      past || b.status === 'no' ? h('button.chan', { type: 'button', onclick: () => drop(b.id) }, 'Удалить') : null));

  let oldOpen = false;
  const renderRequests = () => {
    const root = document.getElementById('zayavki'), today = A.iso(A.now());
    const list = A.bookings().sort((a, b) => (a.day + String(hour(a)).padStart(2, '0')).localeCompare(b.day + String(hour(b)).padStart(2, '0')));
    const fresh = list.filter((b) => b.status === 'new' && b.day >= today);
    const ok = list.filter((b) => b.status === 'ok' && b.day >= today);
    const old = list.filter((b) => b.status === 'no' || b.day < today);
    const badge = $('[data-new]'); badge.textContent = fresh.length; badge.hidden = !fresh.length;
    const group = (title, items) => (items.length ? h('section.kab-group', {}, h('h2', {}, title), h('div.reqs', {}, items.map((b) => card(b, false)))) : null);
    root.replaceChildren(
      h('div.kab-head', {}, h('h1', {}, 'Заявки'), h('button.chan', { type: 'button', onclick: addByHand }, icon(PLUS), 'Добавить запись')),
      ...[list.length ? null : h('div.kab-empty', {}, h('p', {}, 'Заявок пока нет. Когда клиент запишется на сайте, заявка появится здесь.'), h('a.btn', { href: 'zapis.html', target: '_blank' }, 'Открыть запись на сайте')),
        group('Новые', fresh), group('Подтверждённые', ok),
        old.length ? h('details.kab-old', { open: oldOpen, ontoggle: (e) => { oldOpen = e.target.open; } }, h('summary', {}, `Отменённые и прошедшие: ${old.length}`), h('div.reqs', {}, old.map((b) => card(b, b.day < today)))) : null].filter(Boolean));
  };

  /* a client called by phone: the master puts the time in the same calendar */
  const addByHand = () => {
    const c = A.contacts(), days = [];
    for (let i = 0; i < 30; i++) { const d = A.iso(A.plus(A.now(), i)); if (A.isOpenDay(c, A.parse(d)) && A.slots(d).some((s) => !s.past && !s.busy)) { const x = A.parse(d); days.push([d, `${A.WDS[x.getDay()]}, ${x.getDate()} ${A.MONTHS[x.getMonth()]}`]); } }
    const v = { name: '', phone: '', service: F.services[0], day: days[0] ? days[0][0] : '', time: '' };
    const times = (day) => A.slots(day).filter((s) => !s.past && !s.busy).map((s) => [s.time, s.time]);
    const plain = (options, value, set) => { const s = h('select', { onchange: (e) => set(e.target.value) }, options.map(([a, t]) => h('option', { value: a }, t))); if (value) s.value = value; return s; };
    const time = plain(times(v.day), '', (x) => { v.time = x; }); v.time = time.value;
    const err = h('p.form-msg', { role: 'alert' });
    const name = h('input', { type: 'text', autocomplete: 'off', oninput: (e) => { v.name = e.target.value.trim(); } });
    const phone = h('input', { type: 'tel', inputmode: 'tel', autocomplete: 'off', placeholder: '+7', oninput: (e) => { v.phone = e.target.value; } });
    ask(h('form.kab-form', { novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      if (!v.name) { err.textContent = 'Напишите имя клиента.'; name.focus(); return; }
      if (v.phone.replace(/\D/g, '').length < 10) { err.textContent = 'Проверьте номер: в нём 10 или 11 цифр.'; phone.focus(); return; }
      if (A.isBusy(v.day, v.time)) { err.textContent = 'Это время только что заняли, выберите другое.'; return; }
      A.addBooking({ name: v.name, phone: A.phone(v.phone), service: v.service, speed: F.speeds[0], day: v.day, time: v.time, note: '', status: 'ok' });
      dlg.close(); renderRequests(); say(`Запись добавлена. ${v.time} на сайте уже занято.`);
    } },
      h('h2', {}, 'Новая запись'),
      field('Имя', name), field('Телефон', phone),
      field('Что нужно сделать', plain(F.services.map((s) => [s, s]), v.service, (x) => { v.service = x; })),
      h('div.kab-two.kab-two--day', {},
        field('День', plain(days, v.day, (x) => { v.day = x; time.replaceChildren(...times(x).map(([a, t]) => h('option', { value: a }, t))); v.time = time.value; })),
        field('Время', time)),
      err,
      h('div.actions', {}, h('button.btn', { type: 'submit' }, 'Записать'), h('button.chan', { type: 'button', onclick: () => dlg.close() }, 'Не надо'))));
  };

  /* ================================================== prices */
  const startItem = (id) => { for (const s of START.prices) { const i = s.items.find((x) => x.id === id); if (i) return i; } return null; };
  const priceRow = (sec, item) => {
    const at = () => view.show('ceny.html', `[data-list="${sec.id}"] tbody tr:nth-child(${sec.items.filter((x) => !x.gone).indexOf(item) + 1})`);
    if (item.gone) {
      return h('div.pr.pr--gone', {}, h('span', {}, `Убрали: ${item.name || 'новая услуга'}`), h('button.kab-link', { type: 'button', onclick: (e) => { delete item.gone; e.target.closest('.pr').replaceWith(priceRow(sec, item)); growAll(); mark(); } }, 'Вернуть'));
    }
    const name = area(item.name, 1, (v) => {
      item.name = v.replace(/\n/g, ' ');
      const st = startItem(item.id);
      if (st && st.short) { if (item.name === st.name) item.short = st.short; else delete item.short; }
    }, { class: 'pr__name', 'aria-label': 'Название услуги', placeholder: 'Название услуги', onfocus: at });
    const from = h('button.pr__from', { type: 'button', 'aria-pressed': String(item.from), title: 'Цена «от» или точная', onclick: () => { item.from = !item.from; from.setAttribute('aria-pressed', String(item.from)); mark(); } }, 'от');
    const money = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', value: item.price === null ? '' : A.num(item.price), placeholder: 'по осмотру', 'aria-label': `Цена в рублях: ${item.name}`,
      onfocus: (e) => { at(); e.target.select(); },
      oninput: (e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 7); item.price = d ? Number(d) : null; box.classList.toggle('is-empty', !d); mark(); },
      onblur: (e) => { e.target.value = item.price === null ? '' : A.num(item.price); } });
    const box = h('div.pr__price', {}, from, money, h('span', { 'aria-hidden': 'true' }, '₽'));
    box.classList.toggle('is-empty', item.price === null);
    const del = h('button.pr__del', { type: 'button', 'aria-label': `Убрать услугу: ${item.name}`, title: 'Убрать', onclick: (e) => { item.gone = true; const r = priceRow(sec, item); e.currentTarget.closest('.pr').replaceWith(r); $('button', r).focus(); mark(); } }, icon(CROSS));
    const row = h('div.pr', {}, name, box, del);
    if ('note' in item) row.append(area(item.note, 1, (v) => { item.note = v.replace(/\n/g, ' '); }, { class: 'pr__note', 'aria-label': `Пояснение: ${item.name}` }));
    return row;
  };
  const renderPrices = () => {
    const sec = (s) => {
      const list = h('div.prs', {}, s.items.map((i) => priceRow(s, i)));
      return h('section.kab-group', {}, h('h2', {}, s.title), list,
        h('button.kab-link', { type: 'button', onclick: () => { const i = { id: `n${Date.now()}`, name: '', from: true, price: null }; s.items.push(i); const r = priceRow(s, i); list.append(r); grow($('textarea', r)); $('textarea', r).focus(); mark(); } }, icon(PLUS), 'Добавить услугу'));
    };
    const pct = (key, label) => {
      const inp = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', value: state.rush[key], 'aria-label': `${label}, процентов`, onfocus: (e) => { view.show('ceny.html', '#srochno'); e.target.select(); }, oninput: (e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 3); state.rush[key] = d ? Number(d) : 0; mark(); }, onblur: (e) => { e.target.value = state.rush[key]; } });
      return h('div.pr.pr--pct', {}, h('span', {}, label), h('div.pr__price', {}, h('span', {}, '+'), inp, h('span', { 'aria-hidden': 'true' }, '%')));
    };
    const rush = h('section.kab-group', {}, h('h2', {}, 'Доплата за срочность'), h('div.prs', {}, pct('h2', 'За 2 часа, при клиенте'), pct('d1', 'В течение суток')));
    const parts = state.prices.map(sec); parts.splice(1, 0, rush);
    document.getElementById('ceny').replaceChildren(h('div.kab-head', {}, h('h1', {}, 'Цены')), ...parts);
  };

  /* ================================================== texts, phone, hours */
  const PLACE = { hero: '#h1', sew: '#h-sew', irina: '#h-irina', odd: '#h-odd', pets: '#h-pets' };
  const renderTexts = () => {
    const c = state.contacts;
    const shows = h('p.kab-shows', {}, '');
    const upd = () => { shows.textContent = `На сайте: ${A.hours(c, 'line')}`; };
    const at = () => view.show('kontakty.html', '.facts');
    const hours = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, `${a + i}:00`]);
    const days = h('div.kab-days', { role: 'group', 'aria-label': 'Рабочие дни' }, A.WEEK.map((d) => h('button', { type: 'button', 'aria-pressed': String(!c.off.includes(d)), 'aria-label': A.WD[d], onclick: (e) => {
      const on = c.off.includes(d);
      if (!on && c.off.length === 6) { say('Должен остаться хотя бы один рабочий день.', { bad: true }); return; }
      c.off = on ? c.off.filter((x) => x !== d) : [...c.off, d].sort();
      e.currentTarget.setAttribute('aria-pressed', String(on)); at(); upd(); mark();
    } }, A.WDS[d])));
    const shut = h('div.kab-shut');
    const drawShut = () => shut.replaceChildren(...c.closed.map((d) => h('button', { type: 'button', 'aria-label': `Снова работаем ${A.dayText(d)}`, onclick: () => { c.closed = c.closed.filter((x) => x !== d); drawShut(); mark(); } }, `${A.parse(d).getDate()} ${A.MONTHS[A.parse(d).getMonth()]}`, icon(CROSS))));
    const date = h('input', { type: 'date', min: A.iso(A.now()), 'aria-label': 'Выбрать день, когда ателье не работает', onclick: (e) => { try { e.target.showPicker(); } catch (x) { /* older browsers open it by themselves */ } }, onchange: (e) => { const d = e.target.value; if (d && !c.closed.includes(d)) { c.closed = [...c.closed, d].sort(); drawShut(); mark(); } e.target.value = ''; } });
    upd(); drawShut();
    const first = h('section.kab-group', {}, h('h2', {}, 'Телефон и часы работы'),
      field('Телефон', line(c.phone, (v) => { c.phone = v; }, { type: 'tel', inputmode: 'tel', 'data-phone': '', onfocus: at, onblur: (e) => { c.phone = A.phone(e.target.value); e.target.value = c.phone; mark(); } })),
      h('div.kab-two', {},
        field('Открываемся', select(hours(7, 13), c.from, (v) => { c.from = Number(v); upd(); }, { onfocus: at })),
        field('Закрываемся', select(hours(14, 23), c.to, (v) => { c.to = Number(v); upd(); }, { onfocus: at }))),
      h('div.field', {}, h('span.kab-lab', {}, 'Рабочие дни'), days, shows),
      h('div.field', {}, h('span.kab-lab', {}, 'Не работаем в эти дни'), h('div.chan.kab-date', {}, icon(PLUS), h('span', {}, 'Добавить день'), date), shut));
    const groups = {};
    F.texts.forEach(([key, g, label]) => {
      (groups[g] = groups[g] || []).push(field(label, area(state.texts[key], 1, (v) => { state.texts[key] = v; }, { 'data-text': key, onfocus: () => view.show('index.html', key.endsWith('.title') ? PLACE[key.split('.')[0]] : `[data-t="${key}"], [data-tp="${key}"]`) })));
    });
    const legal = h('section.kab-group', {}, h('h2', {}, 'Подвал сайта'), field('Реквизиты', area(c.legal, 1, (v) => { c.legal = v.trim(); }, { placeholder: 'Статус, фамилия и ИНН', onfocus: () => view.show('index.html', '.foot__grid') })));
    document.getElementById('teksty').replaceChildren(h('div.kab-head', {}, h('h1', {}, 'Тексты')), first, ...Object.entries(groups).map(([g, kids]) => h('section.kab-group', {}, h('h2', {}, g), ...kids)), legal);
  };

  /* ================================================== photos */
  const shrink = async (file) => {
    let src;
    try { src = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) {
      src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image')); i.src = URL.createObjectURL(file); });
    }
    const w = src.width || src.naturalWidth, hh = src.height || src.naturalHeight, k = Math.min(1, 1600 / Math.max(w, hh));
    const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(hh * k);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height);
    const blob = await new Promise((res) => { c.toBlob(res, 'image/jpeg', 0.86); });
    if (!blob) throw new Error('image');
    const url = URL.createObjectURL(blob); drafts.set(url, blob); return url;
  };
  const picker = (text, done) => {
    const input = h('input', { type: 'file', accept: 'image/*', onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return;
      lab.classList.add('is-busy');
      try { done(await shrink(f)); mark(); } catch (x) { say('Это фото не открылось. Попробуйте другое, в формате JPG или PNG.', { bad: true }); }
      lab.classList.remove('is-busy'); e.target.value = '';
    } });
    const lab = h('label.chan.kab-pick', {}, input, h('span', {}, text));
    return lab;
  };
  /* a photo can be a file of the site, a saved one or a fresh draft */
  const paint = (im, src) => {
    if (!src) { im.hidden = true; return; }
    im.hidden = false;
    if (typeof src === 'string') { im.src = src; return; }
    if (src.draft) { im.src = src.draft; return; }
    A.photos.url(src.idb).then((u) => { if (u) im.src = u; }).catch(() => {});
  };

  let side = 'home', openWork = null;
  const pagePhotos = () => {
    const groups = {};
    F.photos.forEach(([key, g, label, w, hh]) => {
      const p = state.photos[key];
      const im = h('img', { alt: '', width: w, height: hh, loading: 'lazy' });
      const back = h('button.kab-link', { type: 'button', onclick: () => { delete p.idb; delete p.draft; draw(); mark(); } }, 'Вернуть прежнее');
      const draw = () => { paint(im, p.draft || p.idb ? { draft: p.draft, idb: p.idb } : p.src); back.hidden = !(p.draft || p.idb); };
      const spot = () => view.show('index.html', key === 'hero' ? '.hero__photo' : `[data-photo="${key}"]`);
      const fig = h('figure.ph', { onclick: spot }, h('div.ph__pic', { style: `aspect-ratio:${w}/${hh}` }, im), h('b', {}, label),
        picker('Заменить фото', (url) => { p.draft = url; delete p.idb; draw(); spot(); }), back);
      if ('cap' in p) fig.append(field('Подпись', area(p.cap, 1, (v) => { p.cap = v.replace(/\n/g, ' '); }, { onfocus: spot })));
      draw();
      (groups[g] = groups[g] || []).push(fig);
    });
    return Object.entries(groups).map(([g, kids]) => h('section.kab-group', {}, h('h2', {}, g), h(`div.phs${kids.length === 1 ? '.phs--one' : ''}`, {}, kids)));
  };
  const onHome = () => state.works.filter((w) => w.home && !w.gone && w.imgs.length === 2).length;
  const workRow = (w) => {
    if (w.gone) return h('div.wk.wk--gone', {}, h('span', {}, `Убрали: ${w.title || 'новая работа'}`), h('button.kab-link', { type: 'button', onclick: (e) => { delete w.gone; e.target.closest('.wk').replaceWith(workRow(w)); mark(); } }, 'Вернуть'));
    const cat = () => (F.cats.find(([k]) => k === w.cat) || ['', ''])[1];
    const thumbs = w.imgs.map(() => h('img', { alt: '', width: 56, height: 72, loading: 'lazy' }));
    const title = h('b', {}, w.title || 'Новая работа'), under = h('span', {}, cat() + (w.home ? ', на главной' : ''));
    const draw = () => { thumbs.forEach((t, i) => paint(t, w.imgs[i])); title.textContent = w.title || 'Новая работа'; under.textContent = cat() + (w.home ? ', на главной' : ''); };
    const spot = () => view.show('raboty.html', `.work:nth-child(${state.works.filter((x) => !x.gone).indexOf(w) + 1})`);
    const body = h('div.wk__body');
    const fill = () => {
      const names = w.imgs.length === 2 ? ['Было', 'Стало'] : ['Фото'];
      const home = w.imgs.length === 2 ? h('label.agree', {}, h('input', { type: 'checkbox', checked: !!w.home, onchange: (e) => {
        if (e.target.checked && onHome() >= 3) { e.target.checked = false; say('На главной помещаются три пары. Сначала снимите галочку с другой.', { bad: true }); return; }
        if (e.target.checked) w.home = true; else delete w.home;
        draw(); mark();
      } }), h('span', {}, 'Показывать на главной')) : null;
      body.replaceChildren(
        h(`div.wk__pics${w.imgs.length === 1 ? '.wk__pics--one' : ''}`, {}, names.map((n, i) => {
          const im = h('img', { alt: '', width: 280, height: 360 });
          const show = () => paint(im, w.imgs[i]); show();
          return h('figure.ph', {}, h('div.ph__pic', { style: 'aspect-ratio:4/5' }, im), h('b', {}, n), picker(w.imgs[i] ? 'Заменить фото' : 'Выбрать фото', (url) => { w.imgs[i] = { draft: url }; show(); draw(); }));
        })),
        field('Название', line(w.title, (v) => { w.title = v; draw(); }, { onfocus: spot, 'data-title': '' })),
        field('Что сделали', area(w.text, 1, (v) => { w.text = v.replace(/\n/g, ' '); }, { onfocus: spot })),
        h('div.kab-two', {}, field('Раздел', select(F.cats, w.cat, (v) => { w.cat = v; draw(); })), field('Когда', line(w.when, (v) => { w.when = v; }))),
        ...(home ? [home] : []),
        h('button.kab-link', { type: 'button', onclick: (e) => { w.gone = true; openWork = null; e.target.closest('.wk').replaceWith(workRow(w)); mark(); } }, icon(CROSS), 'Убрать работу'));
      $$('textarea', body).forEach(grow);
    };
    const det = h('details.wk', { open: openWork === w, ontoggle: (e) => { if (e.target.open) { openWork = w; if (!body.childNodes.length) fill(); $$('textarea', body).forEach(grow); spot(); } else if (openWork === w) openWork = null; } },
      h('summary', {}, h(`span.wk__thumbs${w.imgs.length === 2 ? '.wk__thumbs--two' : ''}`, {}, thumbs), h('span.wk__name', {}, title, under)), body);
    if (openWork === w) fill();
    draw();
    return det;
  };
  const worksList = () => {
    const list = h('div.wks', {}, state.works.map(workRow));
    const add = (n) => {
      const t = A.now(), MON = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
      const w = { id: `w${Date.now()}`, cat: n === 2 ? 'remont' : 'poshiv', title: '', text: '', when: `${MON[t.getMonth()]} ${t.getFullYear()}`, imgs: Array(n).fill(null) };
      state.works.unshift(w); openWork = w; const r = workRow(w); list.prepend(r); mark(); r.scrollIntoView({ block: 'start' });
    };
    return [h('section.kab-group', {}, h('div.kab-add', {}, h('button.chan', { type: 'button', onclick: () => add(1) }, icon(PLUS), 'Новое фото'), h('button.chan', { type: 'button', onclick: () => add(2) }, icon(PLUS), 'Было и стало')), list)];
  };
  const renderPhotos = () => {
    const pick = (k, t) => h('button', { type: 'button', 'aria-pressed': String(side === k), onclick: () => { side = k; renderPhotos(); view.show(k === 'home' ? 'index.html' : 'raboty.html', ''); } }, t);
    document.getElementById('foto').replaceChildren(h('div.kab-head', {}, h('h1', {}, 'Фото'), h('div.chips', { role: 'group', 'aria-label': 'Какие фото' }, pick('home', 'Главная'), pick('works', 'Работы'))), ...(side === 'home' ? pagePhotos() : worksList()));
    growAll();
  };
  const renderAll = () => { renderPrices(); renderTexts(); renderPhotos(); growAll(); };

  /* ================================================== save and reset */
  const check = () => {
    state.prices.forEach((s) => { s.items = s.items.filter((i) => !i.gone && (i.name.trim() || i.price !== null)); s.items.forEach((i) => { i.name = i.name.trim(); }); });
    state.works = state.works.filter((w) => !w.gone && (w.title.trim() || w.imgs.some(Boolean)));
    Object.keys(state.texts).forEach((k) => { state.texts[k] = state.texts[k].trim(); if (!state.texts[k] && k.endsWith('.title')) state.texts[k] = START.texts[k]; });
    const nameless = state.prices.find((s) => s.items.some((i) => !i.name));
    if (nameless) return ['ceny', `Напишите название услуги в разделе «${nameless.title}».`];
    if (A.tel(state.contacts.phone).length < 12) return ['teksty', 'Проверьте телефон: в нём должно быть 10 или 11 цифр.'];
    const bare = state.works.find((w) => w.imgs.some((x) => !x));
    if (bare) { side = 'works'; openWork = bare; return ['foto', bare.imgs.length === 2 ? 'Добавьте оба фото: «Было» и «Стало».' : 'Добавьте фото к новой работе.']; }
    const untitled = state.works.find((w) => !w.title.trim());
    if (untitled) { side = 'works'; openWork = untitled; return ['foto', 'Напишите название новой работы.']; }
    return null;
  };
  const difference = () => {
    const d = {}, part = (a, b) => Object.fromEntries(Object.keys(a).filter((k) => !same(a[k], b[k])).map((k) => [k, a[k]]));
    if (!same(state.prices, START.prices)) d.prices = state.prices;
    if (!same(state.rush, START.rush)) d.rush = state.rush;
    if (!same(state.works, START.works)) d.works = state.works;
    const t = part(state.texts, START.texts), c = part(state.contacts, START.contacts), p = {};
    Object.keys(state.photos).forEach((k) => { const now = state.photos[k], was = START.photos[k], o = {}; if (now.idb) o.idb = now.idb; if ('cap' in now && now.cap !== was.cap) o.cap = now.cap; if (Object.keys(o).length) p[k] = o; });
    if (Object.keys(t).length) d.texts = t;
    if (Object.keys(c).length) d.contacts = c;
    if (Object.keys(p).length) d.photos = p;
    return Object.keys(d).length ? d : null;
  };
  const stored = () => [...Object.values(state.photos).map((p) => p.idb), ...state.works.flatMap((w) => w.imgs.map((x) => x && x.idb))].filter(Boolean);
  const keepDraft = async (o, name) => { if (!o || !o.draft) return; const id = `${name}-${Date.now()}`; await A.photos.put(id, drafts.get(o.draft)); URL.revokeObjectURL(o.draft); drafts.delete(o.draft); delete o.draft; o.idb = id; };
  const save = async () => {
    const wrong = check();
    if (wrong) { renderAll(); go(wrong[0]); say(wrong[1], { bad: true, keep: true }); saves.forEach((b) => { b.disabled = false; }); return; }
    saves.forEach((b) => { b.disabled = true; b.setAttribute('aria-busy', 'true'); });
    try {
      for (const k of Object.keys(state.photos)) await keepDraft(state.photos[k], k);
      for (const w of state.works) for (let i = 0; i < w.imgs.length; i++) await keepDraft(w.imgs[i], `${w.id}-${i}`);
      if (!A.write(A.CONTENT, difference())) throw new Error('full');
      saved = clone(state);
      A.photos.keep(stored()).catch(() => {});
      renderAll(); renderRequests();
      say('Сохранено, на сайте уже новое.', { link: seen });
    } catch (e) { say('Не получилось сохранить: в браузере закончилось место. Попробуйте фото поменьше.', { bad: true, keep: true }); }
    saves.forEach((b) => { b.removeAttribute('aria-busy'); b.disabled = !dirty(); });
  };
  saves.forEach((b) => b.addEventListener('click', save));

  const NAMES = { ceny: 'цены', teksty: 'тексты', foto: 'фото' };
  const reset = (what) => {
    if (what === 'all' || what === 'ceny') { state.prices = clone(START.prices); state.rush = clone(START.rush); }
    if (what === 'all' || what === 'teksty') { state.texts = clone(START.texts); state.contacts = clone(START.contacts); }
    if (what === 'all' || what === 'foto') { state.photos = clone(START.photos); state.works = clone(START.works); }
    dlg.close();
    /* only the chosen part goes back on the site, unsaved edits in other tabs stay as they are */
    const other = clone(state); const s = load();
    const part = what === 'all' ? clone(START) : Object.assign(s, what === 'ceny' ? { prices: state.prices, rush: state.rush } : what === 'teksty' ? { texts: state.texts, contacts: state.contacts } : { photos: state.photos, works: state.works });
    state = part; A.write(A.CONTENT, difference()); saved = clone(state); A.photos.keep(stored()).catch(() => {});
    if (what !== 'all') state = other;
    openWork = null; renderAll(); mark();
    say(what === 'all' ? 'Всё снова как было.' : `${NAMES[what][0].toUpperCase()}${NAMES[what].slice(1)} снова как были.`, { link: seen });
  };
  $('[data-reset]').addEventListener('click', () => ask(h('div.kab-form', {},
    h('h2', {}, 'Вернуть как было?'),
    h('p', {}, 'На сайт вернутся те цены, тексты и фото, с которых всё началось. Заявки останутся.'),
    h('div.kab-choice', {}, h('button.btn', { type: 'button', onclick: () => reset(tab) }, `Вернуть только ${NAMES[tab]}`), h('button.chan', { type: 'button', onclick: () => reset('all') }, 'Вернуть всё'), h('button.chan', { type: 'button', onclick: () => dlg.close() }, 'Не надо')))));

  window.addEventListener('beforeunload', (e) => { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });
  window.addEventListener('storage', (e) => {
    if (e.key === A.BOOK || e.key === null) renderRequests();
    if ((e.key === A.CONTENT || e.key === null) && !dirty()) { state = load(); saved = clone(state); renderAll(); }
  });
  window.addEventListener('resize', growAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(growAll);

  renderRequests(); renderAll(); go(location.hash.slice(1) || 'zayavki'); growAll();
})();
