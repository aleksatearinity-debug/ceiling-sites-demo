(() => {
  const K = window.K27, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $('[data-daty]'); if (!root) return;
  const grid = $('.fas__g', root), fas = $('.fas', root), form = $('form', root), got = $('.got', root), zay = $('.zay', root), box = $('.schet', zay);
  const first = K.at(K.today()); first.setDate(1);
  const line = $('.fas__v', root);
  const no = $('.daty__n', root), prezh = $('[data-prezh]', form);
  let h = K.dom, off = false, peek = false, say = '', edit = false;
  const go = (x) => { h = x; off = false; say = ''; peek = K.pick(x); };
  const ask = new URLSearchParams(location.search).get('dom');
  go(ask && K.DOMA[ask] ? ask : h);
  if (ask) history.replaceState(null, '', location.pathname + location.hash);
  const cur = () => (off && !K.raw ? { s: null, own: false, note: '' } : K.view(h));
  const s0 = cur().s;
  let view = K.at(s0 ? s0.from : K.raw ? K.raw.from : K.today()); view.setDate(1);

  const cells = new Map(), far = (v) => (v.getFullYear() - first.getFullYear()) * 12 + v.getMonth() - first.getMonth();
  const build = () => {
    const y = view.getFullYear(), m = view.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7;
    $('.tabl .m', root).textContent = K.MES_IM[m]; $('.tabl .g', root).textContent = y;
    grid.textContent = ''; cells.clear();
    for (let d = 1; d <= n; d++) {
      const s = K.iso(new Date(y, m, d, 12)); if (s < K.today()) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'okno'; b.dataset.d = s;
      b.style.gridColumnStart = ((lead + d - 1) % 7) + 1; b.style.gridRowStart = Math.floor((lead + d - 1) / 7) + 1;
      b.innerHTML = `<b><strong>${d}</strong><em></em></b>`; cells.set(s, b); grid.append(b);
    }
    const lo = Math.min(...[...cells.values()].map((b) => +b.style.gridRowStart)); if (lo > 1) cells.forEach((b) => { b.style.gridRowStart = +b.style.gridRowStart - lo + 1; });
    const [p, x] = $$('.fas__m button', root);
    p.disabled = view <= first; x.disabled = far(view) >= 11;
  };
  const paint = () => {
    if (K.raw && !peek && K.raw.h !== h) h = K.raw.h;
    const v = cur(), s = v.s, lit = s ? K.nights(s) : [], out = s ? K.end(s) : ''; let f = null;
    cells.forEach((b, d) => {
      const can = K.usable(h, d), i = lit.indexOf(d), my = i >= 0, may = can || K.canEnd(h, d), p = K.price(h, d).now;
      b.classList.toggle('is-zan', !can && !my); b.classList.toggle('is-vash', my); b.classList.toggle('is-out', d === out); b.classList.toggle('is-may', may);
      b.style.setProperty('--i', my ? i : 0);
      $('em', b).textContent = i === 0 ? 'заезд' : d === out ? 'выезд' : can || my ? K.num(p) : may ? 'до 15:00' : 'занято';
      b.classList.toggle('is-do', may && !can && d !== out);
      b.setAttribute('aria-pressed', my); b.setAttribute('aria-disabled', !may);
      b.setAttribute('aria-label', `${K.den(d)}, ${K.DN_P[K.at(d).getDay()]}, ${i === 0 ? 'заезд, ' : d === out ? 'выезд, ' : ''}${can || my ? K.rub(p) : may ? 'можно выехать до 15:00' : 'занято'}`);
      b.tabIndex = -1; if (!f && my) f = b;
    });
    const t = f || $('.okno.is-may', grid) || grid.firstChild; if (t) t.tabIndex = 0;
    fas.classList.toggle('is-gorit', !!s); line.innerHTML = say; no.textContent = K.nope() ? `На${K.NB}${K.span(K.nope())} не${K.NB}получилось, выберите другие даты` : '';
    $$('.daty__h .perek button', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.h === h));
    const sub = $('button[type=submit]', form), D = K.DOMA[h], it = $('.schet__it', box), z = $('.zay__z', box);
    if (!v.my) edit = edit && !!K.mine();
    sent(v.my && !edit ? v.my : null); prezh.hidden = !(K.raw && K.mine() && K.mine().st === 'new');
    it.hidden = !s;
    if (!s) { $('h2', box).textContent = D.name; z.textContent = v.note || 'Выберите день заезда и день выезда'; $('dl', box).textContent = ''; return; }
    const c = K.bill(s);
    $('h2', box).textContent = `${D.name}, ${K.span(s)}`;
    z.textContent = `Заезд ${K.den(s.from)} с${K.NB}19:00, выезд ${K.den(K.end(s))} до${K.NB}15:00`;
    const r = [[K.noch(s.n), K.rub(c.base)]];
    if (c.off) r.push([`Скидка ${K.db.sale.pct}%`, '−' + K.rub(c.off)]);
    if (h !== 'small') r.push(['Сауна и фурако', K.rub(0)]);
    r.push(['Бельё и полотенца', K.rub(0)]);
    $('dl', box).innerHTML = r.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
    $('strong', it).textContent = K.rub(c.now); $('output', it).textContent = c.g; $('[data-each]', it).textContent = c.each;
    const [m, p] = $$('.shag button', it); m.disabled = c.g <= 1; p.disabled = c.g >= D.max;
  };
  $$('.fas__m button', root).forEach((b, i) => b.addEventListener('click', () => { view.setMonth(view.getMonth() + (i ? 1 : -1)); build(); paint(); }));
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.okno'); if (!b) return;
    const r = K.tap(h, b.dataset.d); say = r.say || ''; if (r.say && r.s === K.raw) { paint(); return; }
    off = !r.s; peek = false; K.setSel(r.s);
  });
  grid.addEventListener('keydown', (e) => {
    const st = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key], b = e.target.closest('.okno'); if (!st || !b) return;
    e.preventDefault(); const d = K.add(b.dataset.d, st); if (d < K.today() || far(K.at(d)) > 11) return;
    if (!cells.has(d)) { view = K.at(d); view.setDate(1); build(); paint(); }
    const n = cells.get(d); if (n) { cells.forEach((x) => { x.tabIndex = -1; }); n.tabIndex = 0; n.focus(); }
  });
  $$('.daty__h .perek button', root).forEach((b) => b.addEventListener('click', () => {
    go(b.dataset.h);
    const c = cur().s; if (c && !K.nights(c).some((d) => cells.has(d))) { view = K.at(c.from); view.setDate(1); build(); }
    paint();
  }));
  const [m, p] = $$('.shag button', box);
  m.addEventListener('click', () => K.setG(K.g(h) - 1)); p.addEventListener('click', () => K.setG(K.g(h) + 1));

  const err = (f, t, into) => {
    const w = into || f.parentNode; let n = $('.err', w);
    if (!t) { if (n) n.remove(); f.removeAttribute('aria-invalid'); return true; }
    if (!n) { n = document.createElement('span'); n.className = 'err'; w.append(n); }
    n.textContent = t; f.setAttribute('aria-invalid', 'true'); return false;
  };
  const tests = {
    name: (f) => err(f, f.value.trim() ? '' : 'Напишите, как к вам обращаться'),
    tel: (f) => err(f, !/\d/.test(f.value) ? 'Напишите номер телефона' : K.tel(f.value) ? '' : 'Проверьте номер, цифр должно быть одиннадцать'),
    ok: (f) => err(f, f.checked ? '' : 'Без согласия мы не сможем вам ответить', f.closest('label').lastElementChild),
  };
  form.addEventListener('input', (e) => { const f = e.target; if (f.getAttribute('aria-invalid') && tests[f.name]) tests[f.name](f); });
  const sent = (r) => {
    form.hidden = !!r; box.hidden = !!r; got.hidden = !r; if (!r) return;
    const yes = r.st === 'ok', how = { Звонок: 'перезвонят вам', Telegram: 'напишут вам в Telegram', MAX: 'напишут вам в MAX' }[r.via];
    const key = r.id + r.st + r.sum + r.from + r.n + r.via; if (got.dataset.k === key) return; got.dataset.k = key;
    got.innerHTML = `<h2>${yes ? `Ждём вас ${K.den(r.from)}` : 'Заявка отправлена'}</h2><p></p><p></p><p></p><p class="got__k"></p>`;
    const ps = $$('p', got);
    ps[0].textContent = `${K.DOMA[r.h].name}, ${K.span(r)}, ${K.noch(r.n)}, ${K.gost(r.g)}. Всего ${K.rub(r.sum)}`;
    ps[1].textContent = yes ? `Даты за${K.NB}вами. Заезд с${K.NB}19:00, адрес: Шерегеш, Ключевая,${K.NB}27` : `Юля или Андрей ${how} и${K.NB}подтвердят даты. Заезд ${K.den(r.from)} с${K.NB}19:00`;
    ps[2].textContent = `Возьмите ${r.h === 'small' ? '' : `купальник и${K.NB}`}продукты. Бельё, полотенца и${K.NB}посуда в${K.NB}доме есть`;
    ps[3].innerHTML = yes ? `Если планы поменялись, позвоните <a class="nw" href="tel:+79095119908">8 909 511-99-08</a>` : '<button type="button" class="lnk">Изменить даты</button>';
    const b = $('.lnk', got); if (b) b.addEventListener('click', () => { edit = true; fill(r); K.setSel({ h: r.h, from: r.from, n: r.n }); $('.okno.is-vash', grid)?.focus({ preventScroll: true }); $('h1').scrollIntoView(); });
  };
  prezh.addEventListener('click', () => { edit = false; say = ''; const r = K.mine(); K.setSel(null); if (r) go(r.h); view = K.at(cur().s.from); view.setDate(1); build(); paint(); got.focus({ preventScroll: true }); got.scrollIntoView({ block: 'center' }); });
  const fill = (r) => { const f = form.elements; if (!r || f.name.value) return; f.name.value = r.name; f.tel.value = r.tel; f.via.value = r.via; f.note.value = r.note; f.ok.checked = true; };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = cur(), s = v.s; if (!s) { say = v.note || 'Выберите день заезда и день выезда'; paint(); fas.scrollIntoView({ block: 'center' }); return; }
    const f = form.elements, bad = ['name', 'tel', 'ok'].filter((n) => !tests[n](f[n])); if (bad.length) { f[bad[0]].focus(); return; }
    const c = K.bill(s), was = K.mine(), id = was && was.st === 'new' ? was.id : 'z' + Date.now();
    K.put((db) => { db.req = [{ id, h, from: s.from, n: s.n, g: c.g, name: f.name.value.trim(), tel: K.tel(f.tel.value), via: f.via.value, note: f.note.value.trim(), t: Date.now(), sum: c.now, st: 'new' }, ...K.reqs().filter((r) => r.id !== id)]; });
    say = ''; edit = false; K.setMy(id); K.setSel(null);
    got.focus({ preventScroll: true });
    const y = got.getBoundingClientRect().top; if (y < 70 || y > innerHeight * 0.5) scrollBy({ top: y - 100, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  const tb = $('[data-ceny] tbody'), sale = $('[data-sale]');
  const price = () => {
    const P = K.db.price, rows = [['bud', 'Будни', 'с воскресенья по четверг'], ['vyh', 'Выходные', 'пятница и суббота'], ['pra', 'Праздники', `Новый год, выходные на${K.NB}23${K.NB}февраля и${K.NB}8${K.NB}марта`]];
    tb.innerHTML = rows.map(([k, t, n]) => `<tr><th scope="row">${t}<small>${n}</small></th><td>${K.rub(P.big[k])}</td><td>${K.rub(P.small[k])}</td><td>${K.rub(P.big[k] + P.small[k])}</td></tr>`).join('');
    const s = K.db.sale; const [a, b] = [K.at(s.from || K.today()), K.at(s.to || K.today())], od = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
    sale.textContent = K.saleOk() && s.to >= K.today() ? `С${K.NB}${od ? a.getDate() : K.den(s.from)} по${K.NB}${K.den(s.to)} скидка ${s.pct}% на${K.NB}любой дом, в${K.NB}календаре цены уже со${K.NB}скидкой` : 'Цена за весь дом, не с человека';
  };
  K.on(() => { paint(); price(); });
  build(); paint(); price(); fill(K.mine()); form.classList.add('is-js');
})();
