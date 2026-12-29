(() => {
  const K = window.K27, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], NB = K.NB;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const cel = (t) => { const s = String(t).replace(/[\s\u00a0₽]/g, '').replace(/[.,](?=\d{3}(\D|$))/g, '').split(/[.,]/)[0]; return /^[1-9]\d{3,5}$/.test(s) ? Number(s) : 0; };
  const NOPE = `Впишите цену цифрами, например${NB}25${NB}000`;
  const near = (e) => { const r = e.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 60) e.scrollIntoView({ block: r.height > innerHeight * 0.6 ? 'start' : 'nearest' }); };

  const vhod = $('.vhod'), main = $('.kab__m');
  const enter = () => { vhod.hidden = true; main.hidden = false; try { sessionStorage.setItem('k27-vhod', '1'); } catch (e) { return; } };
  $('form', vhod).addEventListener('submit', (e) => { e.preventDefault(); enter(); $('h1', main).focus(); });
  try { if (sessionStorage.getItem('k27-vhod')) enter(); } catch (e) { vhod.hidden = false; }

  const tabs = $$('.vkl button'), pans = $$('[role=tabpanel]'), sum = $('.kab__s');
  const pick = (i, f) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; pans[k].hidden = k !== i; }); sum.hidden = i !== 0; if (f) tabs[i].focus(); };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); pick((i + s + tabs.length) % tabs.length, true); } });
  });

  const who = (x, d) => K.reqs().find((r) => r.st === 'ok' && K.parts(r.h).includes(x) && d >= r.from && d < K.end(r));
  const each = (r, f) => K.nights(r).forEach((d) => K.parts(r.h).forEach((x) => f(x, d)));
  const free = (r) => K.nights(r).every((d) => K.free(r.h, d));
  const set = (id, a) => K.put((db) => {
    const r = K.reqs().find((x) => x.id === id); if (!r) return;
    if (a === 'ok') { if (!free(r)) return; r.st = 'ok'; each(r, (x, d) => { db.shut[x][d] = 1; }); return; }
    const was = r.st; r.st = a; if (was === 'ok') each(r, (x, d) => { if (!who(x, d)) db.shut[x][d] = 0; });
  });
  const when = (r) => {
    if (!r.t) return r.when;
    const o = { timeZone: 'Asia/Novokuznetsk' }, d = new Date(r.t), day = d.toLocaleDateString('sv-SE', o), at = d.toLocaleTimeString('ru-RU', { ...o, hour: '2-digit', minute: '2-digit' });
    return day === K.today() ? `сегодня в${NB}${at}` : day === K.add(K.today(), -1) ? `вчера в${NB}${at}` : K.den(day);
  };
  const link = (r) => {
    const t = K.tel(r.tel), n = '+7' + t.replace(/\D/g, '').slice(1); if (!t) return `<span>${esc(r.tel)}</span>`;
    const a = `<a class="lnk nw" href="tel:${n}">${t}</a>`; if (r.via !== 'Telegram') return a;
    const m = r.st === 'ok' ? `Здравствуйте, ${r.name}! Ждём вас ${K.den(r.from)} с 19:00. Шерегеш, Ключевая, 27` : `Здравствуйте, ${r.name}! Получили вашу заявку на ${K.span(r).replace('\u2060', '')}`;
    return `${a}<a class="lnk" href="https://t.me/${n}?text=${encodeURIComponent(m)}" target="_blank" rel="noopener">Написать в${NB}Telegram</a>`;
  };
  const ul = $('.zv'), cnt = $('.vkl sup');
  const drawReq = () => {
    const l = K.reqs(), n = l.filter((r) => r.st === 'new').length;
    cnt.textContent = n || '';
    sum.textContent = n ? `${n}${NB}${K.pl(n, 'новая заявка', 'новые заявки', 'новых заявок')}. После подтверждения ночи закроются на${NB}сайте` : 'Новых заявок нет';
    ul.innerHTML = l.map((r) => {
      const id = `data-id="${r.id}"`, b = r.id[0] === 'b', bt = (a, t, c = 'lnk') => `<button type="button" class="${c}" data-a="${a}" ${id}>${t}</button>`, busy = `<span class="is-no">Эти ночи уже заняты</span>`;
      const act = r.st === 'new' ? `${free(r) ? bt('ok', 'Подтвердить', 'btn') : busy}${link(r)}${bt('no', 'Отказать')}`
        : r.st === 'ok' ? `<span class="is-ok">${b ? 'Записано' : 'Подтверждено'}, ночи закрыты</span>${link(r)}${bt(b ? 'no' : 'new', 'Отменить бронь')}`
          : `<span class="is-no">${b ? 'Бронь отменена' : 'Отказали'}</span>${link(r)}${b ? (free(r) ? bt('ok', 'Вернуть бронь') : busy) : bt('new', 'Вернуть заявку')}`;
      const how = b ? '' : `<span>${r.via === 'Звонок' ? 'просит позвонить' : `просит написать в${NB}${r.via}`}</span>`;
      return `<li><h2>${esc(r.name)}, ${K.span(r)}</h2><p class="zv__p">${K.rub(r.sum)}</p><p class="zv__i"><span>${K.DOMA[r.h].name}</span><span>${K.noch(r.n)}</span>${r.g ? `<span>${K.gost(r.g)}</span>` : ''}${how}<span>${b ? 'записали' : 'пришла'} ${esc(when(r))}</span></p>${r.note ? `<p class="zv__n">«${esc(r.note)}»</p>` : ''}<p class="zv__k">${act}</p></li>`;
    }).join('');
  };
  ul.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; set(b.dataset.id, b.dataset.a); const n = $(`[data-id="${b.dataset.id}"]`, ul); if (n) n.focus({ preventScroll: true }); });

  const box = $('.kd'), grid = $('.fas__g', box), res = $('.kd__r', box), say = $('.fas__v', box), tip = $('.kd__t', box), fc = $('[data-f=price]', box), fb = $('[data-f=bron]', box), old = $('[data-old]', fc);
  let h = 'big', mode = 'shut', msg = '', view = K.at(K.add(K.today(), 5)); view.setDate(1);
  const first = K.at(K.today()); first.setDate(1);
  const far = (v) => (v.getFullYear() - first.getFullYear()) * 12 + v.getMonth() - first.getMonth();
  const lit = new Set(), cells = new Map();
  const own = (d) => K.db.day[h][d];
  const build = () => {
    const y = view.getFullYear(), m = view.getMonth(), n = new Date(y, m + 1, 0).getDate(), lead = (new Date(y, m, 1).getDay() + 6) % 7;
    $('.tabl .m', box).textContent = K.MES_IM[m]; $('.tabl .g', box).textContent = y;
    grid.textContent = ''; cells.clear();
    for (let d = 1; d <= n; d++) {
      const s = K.iso(new Date(y, m, d, 12)); if (s < K.today()) continue;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'okno is-may'; b.dataset.d = s; b.tabIndex = cells.size ? -1 : 0;
      b.style.gridColumnStart = ((lead + d - 1) % 7) + 1; b.style.gridRowStart = Math.floor((lead + d - 1) / 7) + 1;
      b.innerHTML = `<b><strong>${d}</strong><em></em></b>`; cells.set(s, b); grid.append(b);
    }
    const lo = Math.min(...[...cells.values()].map((b) => +b.style.gridRowStart)); if (lo > 1) cells.forEach((b) => { b.style.gridRowStart = +b.style.gridRowStart - lo + 1; });
    const [p, x] = $$('.fas__m button', box); p.disabled = view <= first; x.disabled = far(view) >= 11;
  };
  const paint = () => {
    let one = false;
    cells.forEach((b, d) => {
      const z = K.shut1(h, d), v = lit.has(d), r = who(h, d), o = !z && !K.usable(h, d); one = one || o;
      b.classList.toggle('is-zan', z && !v); b.classList.toggle('is-vash', v); b.classList.toggle('is-svoya', !z && !!own(d));
      $('em', b).textContent = r ? r.name : z ? 'занято' : K.num(K.price(h, d).now);
      b.setAttribute('aria-pressed', mode === 'shut' ? z : v); b.setAttribute('aria-label', `${K.den(d)}, ${r ? `бронь, ${r.name}` : z ? 'занято' : `свободно, ${K.rub(K.price(h, d).now)}`}`);
    });
    $$('[data-h]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.h === h));
    $$('[data-m]', box).forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === mode));
    fc.hidden = mode !== 'price'; fb.hidden = mode !== 'bron'; old.hidden = ![...lit].some(own);
    say.innerHTML = msg || (lit.size ? `Выбрано: ${K.noch(lit.size)}. <button type="button" class="lnk" data-go>${mode === 'bron' ? 'Вписать имя' : 'Вписать цену'}</button>` : '');
    tip.innerHTML = {
      shut: `Нажмите на${NB}ночь, чтобы закрыть её или снова открыть. Тёмные ночи гости не${NB}забронируют${one ? `, одну ночь между бронями тоже: сдаём от${NB}двух` : ''}`,
      price: `Отметьте ночи и${NB}впишите цену, скидка на${NB}неё не${NB}действует. Ваши цены подчёркнуты`,
      bron: `Отметьте ночи, о${NB}которых договорились по${NB}телефону`,
    }[mode];
  };
  const tell = (t) => { msg = t; paint(); near(say); };
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('.okno'); if (!b) return; const d = b.dataset.d, r = who(h, d); msg = '';
    if (r) { lit.clear(); tell(`${esc(r.name)}, ${K.span(r)}, ${K.rub(r.sum)}. <button type="button" class="lnk" data-x="${r.id}">Отменить бронь</button>`); return; }
    if (mode === 'shut') { K.put((db) => { db.shut[h][d] = K.shut1(h, d) ? 0 : 1; }); return; }
    if (mode === 'bron' && K.shut1(h, d)) { tell(`${K.den(d)} уже занято`); return; }
    if (lit.has(d)) lit.delete(d); else lit.add(d); paint();
  });
  grid.addEventListener('keydown', (e) => {
    const st = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 }[e.key], b = e.target.closest('.okno'); if (!st || !b) return;
    e.preventDefault(); const d = K.add(b.dataset.d, st); if (d < K.today() || far(K.at(d)) > 11) return;
    if (!cells.has(d)) { view = K.at(d); view.setDate(1); build(); paint(); }
    cells.forEach((x) => { x.tabIndex = -1; }); const n = cells.get(d); n.tabIndex = 0; n.focus();
  });
  say.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) { const f = mode === 'bron' ? fb.elements.kto : fc.elements.cena; near(res); f.focus({ preventScroll: true }); return; } const b = e.target.closest('[data-x]'); if (!b) return; const r = K.reqs().find((x) => x.id === b.dataset.x); msg = `Бронь отменили, ночи свободны. ${r && r.id[0] === 'b' ? `Вернуть её можно в${NB}заявках` : 'Заявка снова новая'}`; set(b.dataset.x, r && r.id[0] === 'b' ? 'no' : 'new'); $('[aria-pressed=true]', box).focus({ preventScroll: true }); });
  $$('.fas__m button', box).forEach((b, i) => b.addEventListener('click', () => { view.setMonth(view.getMonth() + (i ? 1 : -1)); msg = ''; build(); paint(); }));
  const clear = () => { lit.clear(); msg = ''; };
  $$('[data-h]', box).forEach((b) => b.addEventListener('click', () => { h = b.dataset.h; clear(); paint(); }));
  $$('[data-m]', box).forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; clear(); paint(); }));
  fc.addEventListener('submit', (e) => {
    e.preventDefault(); const f = fc.elements.cena, v = cel(f.value), l = [...lit];
    if (!l.length) { tell('Сначала отметьте ночи'); return; } if (!v) { tell(NOPE); f.focus(); return; }
    lit.clear(); fc.reset(); msg = `Теперь ${K.rub(v)} за${NB}ночь, изменили ${K.noch(l.length)}`; K.put((db) => l.forEach((d) => { db.day[h][d] = v; })); near(say);
  });
  old.addEventListener('click', () => { const l = [...lit].filter(own); lit.clear(); msg = `Вернули обычную цену, изменили ${K.noch(l.length)}`; K.put((db) => l.forEach((d) => { delete db.day[h][d]; })); $('[data-m=price]', box).focus({ preventScroll: true }); });
  fb.addEventListener('submit', (e) => {
    e.preventDefault(); const f = fb.elements, l = [...lit].sort();
    if (!l.length) { tell('Сначала отметьте ночи'); return; }
    if (K.diff(l[0], l[l.length - 1]) !== l.length - 1) { tell('Ночи одной брони должны идти подряд'); return; }
    if (l.some((d) => K.shut1(h, d))) { lit.clear(); tell('Эти ночи уже заняты, отметьте другие'); return; }
    if (!f.kto.value.trim()) { tell('Впишите имя гостя'); f.kto.focus(); return; }
    const r = { id: 'b' + Date.now(), h, from: l[0], n: l.length, g: 0, name: f.kto.value.trim(), tel: K.tel(f.nomer.value) || f.nomer.value.trim() || 'номера нет', via: 'Звонок', note: '', t: Date.now(), sum: l.reduce((s, d) => s + K.price(h, d).now, 0), st: 'ok' };
    lit.clear(); fb.reset(); msg = `Записали: ${esc(r.name)}, ${K.span(r)}`; K.put((db) => { db.req = [r, ...K.reqs()]; each(r, (x, d) => { db.shut[x][d] = 1; }); }); near(say);
  });

  const ck = $('.ck tbody'), sk = $('.sk'), soh = $('.soh'); let t;
  const said = (e, ok, tx) => { $$('#p3 .soh').forEach((x) => { x.textContent = ''; }); e.textContent = tx || (ok ? 'Сохранено, на сайте новая цена' : 'Не сохранилось, в браузере нет места'); e.classList.toggle('is-no', !ok || !!tx); clearTimeout(t); if (ok && !tx) t = setTimeout(() => { e.textContent = ''; }, 6000); near(e); };
  const pra = K.PRA.filter(([, b]) => b > K.today()).slice(0, 3).map(([a, b]) => K.span({ from: a, n: K.diff(a, b) - 1 })).join(', ');
  const drawPrice = () => {
    if (document.activeElement && document.activeElement.closest('.ck, .sk')) return;
    const P = K.db.price;
    ck.innerHTML = [['bud', 'Будни', 'с воскресенья по четверг'], ['vyh', 'Выходные', 'пятница и суббота'], ['pra', 'Праздники', pra]].map(([k, n, s]) => `<tr><th scope="row">${n}<small>${s}</small></th>${['big', 'small'].map((x) => `<td data-d="${K.DOMA[x].name}"><input inputmode="numeric" data-p="${x}.${k}" value="${K.num(P[x][k])}" aria-label="${n}, ${K.DOMA[x].name.toLowerCase()}, ₽"><span class="soh" aria-live="polite"></span></td>`).join('')}</tr>`).join('');
    const s = K.db.sale; $('[name=pct]', sk).value = s.pct || 0; $('[name=from]', sk).value = s.from || ''; $('[name=to]', sk).value = s.to || '';
  };
  ck.addEventListener('change', (e) => {
    const f = e.target, v = cel(f.value), p = f.dataset.p, [x, k] = p.split('.'), at = () => $(`[data-p="${p}"]`, ck).nextElementSibling;
    if (!v) { said(at(), false, NOPE); return; }
    f.value = K.num(v); const ok = K.put((db) => { db.price[x][k] = v; }); said(at(), ok);
  });
  sk.addEventListener('change', (e) => {
    const f = e.target; let v = f.value;
    if (f.name === 'pct') { v = Math.max(0, Math.min(90, Math.round(parseFloat(v.replace(',', '.')) || 0))); f.value = v; }
    const s = { ...K.db.sale, [f.name]: v }, ok = K.put((db) => { db.sale = s; });
    said(soh, ok, s.pct && !(s.from && s.to) ? 'Впишите обе даты, без них скидка не работает' : s.pct && s.from > s.to ? 'Скидка заканчивается раньше, чем начинается' : '');
    if (ok && !soh.classList.contains('is-no')) soh.textContent = s.pct ? 'Сохранено, скидка уже на сайте' : 'Сохранено, скидки на сайте нет';
  });

  const ft = $('.ft');
  const drawFt = () => $$('li', ft).forEach((li) => { const im = $('img', li), u = K.db.foto[li.dataset.s]; if (im.dataset.now !== (u ? u.slice(-24) : '')) { im.src = u || im.dataset.src; im.dataset.now = u ? u.slice(-24) : ''; } $('[data-b]', li).hidden = !u; });
  const ftell = (li, tx, no) => { $$('.soh', ft).forEach((x) => { x.textContent = ''; }); const e = $('.soh', li); e.textContent = tx; e.classList.toggle('is-no', !!no); near(e); };
  ft.addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0], li = e.target.closest('li'); if (!f) return;
    try {
      const im = await createImageBitmap(f), k = Math.min(1, 1300 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const u = c.toDataURL('image/jpeg', 0.8), was = K.db.foto[li.dataset.s];
      if (K.put((db) => { db.foto[li.dataset.s] = u; })) ftell(li, 'Фото на сайте поменялось'); else { K.put((db) => { if (was) db.foto[li.dataset.s] = was; else delete db.foto[li.dataset.s]; }); ftell(li, 'Фото слишком большое, попробуйте другое', 1); }
    } catch (x) { ftell(li, 'Этот файл не открылся как фото', 1); }
    e.target.value = '';
  });
  ft.addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (!b) return; const li = b.closest('li'); K.put((db) => { delete db.foto[li.dataset.s]; }); ftell(li, 'Вернули прежнее фото'); $('input', li).focus({ preventScroll: true }); });

  const r1 = $('[data-reset]'), r2 = $('.sbr__v');
  r1.addEventListener('click', () => { r2.hidden = false; r1.hidden = true; $('button', r2).focus(); });
  $$('button', r2).forEach((b, i) => b.addEventListener('click', () => { r2.hidden = true; r1.hidden = false; if (!i) { clear(); K.reset(); drawPrice(); pick(0); scrollTo({ top: 0 }); $('h1', main).focus({ preventScroll: true }); } else r1.focus(); }));

  const all = () => { drawReq(); paint(); drawPrice(); drawFt(); };
  build(); pick(0); K.on(all); all();
})();
