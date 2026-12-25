(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const f = $('[data-zapis]'); if (!f) return;
  const { now, iso, wd } = window.saura, U = JSON.parse($('#uslugi').textContent), KEY = 'saura-zapis';
  const mes = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const Mes = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const den = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const D = (s) => new Date(s + 'T00:00:00Z'), ord = ['u', 'd', 't', 'k'], sh = Object.fromEntries($$('[data-shag]').map((e) => [e.dataset.shag, e]));
  let st = {}; try { st = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {  } };
  const n = now(), today = iso(new Date(Date.UTC(n.y, n.m - 1, n.d))), hoursOf = (s) => { const a = []; for (let h = 9; h < 20; h++) a.push([h, !(s === today && h < n.h + 2)]); return a; };
  const free = (s) => s >= today && hoursOf(s).some((x) => x[1]);
  const last = iso(new Date(Date.UTC(n.y, n.m - 1, n.d + 41)));
  const q = new URLSearchParams(location.search);
  if (q.get('u') && (U[q.get('u')] || q.get('u') === 'ne-znayu')) { st.u = q.get('u'); st.ok = 0; }
  if (/^\d{4}-\d\d-\d\d$/.test(q.get('d') || '')) { st.d = q.get('d'); st.ok = 0; }
  if (st.d && (!free(st.d) || st.d > last)) { delete st.d; delete st.t; st.ok = 0; }
  if (st.t && st.d && !hoursOf(st.d).find((x) => x[0] === st.t && x[1])) { delete st.t; st.ok = 0; }
  if (location.search) history.replaceState(null, '', location.pathname);
  const txt = {
    u: () => (st.u === 'ne-znayu' ? 'Подскажет Елена' : U[st.u][0] + (U[st.u][1] ? ', ' + U[st.u][1] : '')),
    d: () => { const x = D(st.d); return `${x.getUTCDate()} ${mes[x.getUTCMonth()]}, ${den[x.getUTCDay()]}`; },
    t: () => `${st.t}:00`,
  };
  const kal = $('[data-kal]');
  const month = (y, m) => {
    const a = new Date(Date.UTC(y, m, 1)), days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), off = (a.getUTCDay() + 6) % 7;
    let h = `<p class="kal__m">${Mes[a.getUTCMonth()]}</p><div class="kal__n" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 0].map((i) => `<span>${wd[i]}</span>`).join('')}</div><div class="kal__d">`;
    const from = y === n.y && m === n.m - 1 ? n.d - ((new Date(Date.UTC(y, m, n.d)).getUTCDay() + 6) % 7) : 1 - off;
    for (let i = from; i <= days; i++) {
      if (i < 1) { h += '<span></span>'; continue; }
      const s = iso(new Date(Date.UTC(y, m, i))), ok = free(s) && s <= last;
      h += ok ? `<label class="d"><input type="radio" name="d" value="${s}" aria-label="${i} ${mes[a.getUTCMonth()]}, ${den[D(s).getUTCDay()]}"><span>${i}</span></label>` : `<span class="d d--net">${i}</span>`;
    }
    return h + '</div>';
  };
  kal.innerHTML = month(n.y, n.m - 1) + '<div style="height:18px"></div>' + month(n.m === 12 ? n.y + 1 : n.y, n.m % 12);
  const box = $('[data-chasy]'), leg = $('legend', box);
  const hours = () => { box.innerHTML = ''; box.append(leg); hoursOf(st.d || '9999').forEach(([h, ok]) => box.insertAdjacentHTML('beforeend', ok ? `<label class="chas"><input type="radio" name="t" value="${h}"${st.t === h ? ' checked' : ''}><span>${h}:00</span></label>` : `<span class="chas chas--net">${h}:00</span>`)); };
  let cur = 'u';
  const draw = () => {
    ord.forEach((k) => {
      const e = sh[k], done = k !== 'k' && st[k] !== undefined, on = k === cur && !st.ok, b = $('.shag__btn', e), i = ord.indexOf(k);
      e.classList.toggle('is-open', on); e.classList.toggle('is-done', done); e.classList.toggle('is-thin', false);
      b.setAttribute('aria-expanded', on); b.disabled = !!st.ok || !(done || ord.slice(0, i).every((x) => st[x] !== undefined));
      $('[data-v]', e).innerHTML = done && !on ? `${txt[k]()}<small>изменить</small>` : '';
    });
    $('[data-otpr]').textContent = st.d && st.t ? `Записаться на ${D(st.d).getUTCDate()} ${mes[D(st.d).getUTCMonth()]}, ${st.t}:00` : 'Записаться';
    d.body.classList.toggle('is-gotovo', !!st.ok);
    if (st.ok) {
      $('[data-g-kogda]').textContent = `${D(st.d).getUTCDate()} ${mes[D(st.d).getUTCMonth()]}, ${st.t}:00`;
      $('[data-g-chto]').textContent = txt.u();
      $('[data-g-tel]').textContent = `${st.imya}, Елена свяжется с вами по номеру ${st.tel} и подтвердит время.`;
    }
    save();
  };
  const next = () => ord.find((k) => k === 'k' || st[k] === undefined);
  const go = (k, scroll = true) => {
    cur = k; if (k === 't') hours(); draw();
    if (!scroll) return;
    const e = sh[k], top = parseFloat(getComputedStyle(d.documentElement).getPropertyValue('--top')) || 60;
    let y = e.getBoundingClientRect().top;
    ord.slice(0, ord.indexOf(k)).forEach((x) => { y -= $('.sloy__in', sh[x]).offsetHeight; });
    if (y < top - 20 || y > innerHeight * .42) scrollTo({ top: Math.max(0, scrollY + y - top - 4), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  };
  f.addEventListener('change', (e) => {
    const { name, value } = e.target;
    if (name === 'u') st.u = value;
    if (name === 'd') { st.d = value; if (st.t && !hoursOf(value).find((x) => x[0] === st.t && x[1])) delete st.t; }
    if (name === 't') st.t = +value;
    if (['u', 'd', 't'].includes(name)) { save(); if (!keyb) go(next()); else draw0(); }
  });
  let keyb = false; const draw0 = () => { ord.forEach((k) => sh[k].classList.toggle('is-done', k !== 'k' && st[k] !== undefined)); };
  f.addEventListener('keydown', (e) => { keyb = /^Arrow/.test(e.key) || e.key === ' '; if (e.key === 'Enter' && e.target.type === 'radio') { e.preventDefault(); if (st[e.target.name] === undefined) { e.target.checked = true; e.target.dispatchEvent(new Event('change', { bubbles: true })); } keyb = false; go(next()); const t = $('input,button', $('.sloy__in', sh[cur])); if (t) t.focus({ preventScroll: true }); } });
  f.addEventListener('pointerdown', () => { keyb = false; });
  $$('.shag__btn', f).forEach((b) => b.addEventListener('click', () => { const k = b.closest('[data-shag]').dataset.shag; if (k !== cur) go(k, false); }));
  const tel = $('#tel'), im = $('#imya');
  const fmt = (v) => { let x = v.replace(/\D/g, ''); if (!x) return v.trim().startsWith('+') ? '+' : ''; if (x[0] === '8') x = '7' + x.slice(1); if (x[0] !== '7') x = x.length <= 10 && x[0] === '9' ? '7' + x : x; if (x[0] !== '7') return '+' + x.slice(0, 15); x = x.slice(0, 11); return '+7' + (x.length > 1 ? ' ' + x.slice(1, 4) : '') + (x.length > 4 ? ' ' + x.slice(4, 7) : '') + (x.length > 7 ? '-' + x.slice(7, 9) : '') + (x.length > 9 ? '-' + x.slice(9, 11) : ''); };
  tel.addEventListener('input', (e) => { if (e.inputType && e.inputType.startsWith('delete')) return; tel.value = fmt(tel.value); });
  im.value = st.imya || ''; tel.value = st.tel || '';
  [im, tel].forEach((x) => x.addEventListener('input', () => { st[x.id] = x.value; save(); $('#e-' + x.id).textContent = ''; x.removeAttribute('aria-invalid'); }));
  f.sogl.addEventListener('change', () => { $('#e-sogl').textContent = ''; });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const miss = ['u', 'd', 't'].find((k) => st[k] === undefined); if (miss) { go(miss); return; }
    const bad = [], err = (x, id, t) => { $('#e-' + id).textContent = t; if (t) { x.setAttribute('aria-invalid', 'true'); bad.push(x); } else x.removeAttribute('aria-invalid'); };
    err(im, 'imya', im.value.trim().length < 2 ? 'Как к вам обращаться?' : '');
    const c = tel.value.replace(/\D/g, ''); err(tel, 'tel', !c ? 'Нужен номер, чтобы подтвердить запись' : c.length < 11 ? 'В номере не хватает цифр' : '');
    err(f.sogl, 'sogl', f.sogl.checked ? '' : 'Без согласия записать нельзя');
    if (bad.length) { bad[0].focus(); return; }
    st.imya = im.value.trim(); st.tel = tel.value; st.ok = 1; draw(); scrollTo({ top: 0 }); $('[data-gotovo]').focus({ preventScroll: true });
  });
  $('[data-izm]').addEventListener('click', () => { st.ok = 0; go('u'); scrollTo({ top: 0 }); });
  $('[data-ics]').addEventListener('click', () => {
    const p = (x) => String(x).padStart(2, '0'), day = st.d.replace(/-/g, ''), name = st.u === 'ne-znayu' ? 'Визит' : U[st.u][0];
    const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Saura//RU', 'BEGIN:VEVENT', `UID:${day}${st.t}@saura-penza`, `DTSTAMP:${day}T000000Z`, `DTSTART:${day}T${p(st.t - 3)}0000Z`, `DTEND:${day}T${p(st.t - 2)}0000Z`, `SUMMARY:${name}\\, мастерская «Саура»`, 'LOCATION:Пенза\\, ул. Кирова\\, 59', 'DESCRIPTION:Телефон +7 927 389-33-48', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = 'saura.ics'; d.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  $$('input[name=u]', f).forEach((x) => { x.checked = x.value === st.u; });
  $$('input[name=d]', f).forEach((x) => { x.checked = x.value === st.d; });
  if (!st.ok) go(next(), false); else draw();
})();
