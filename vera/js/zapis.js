(() => {
  const form = document.getElementById('form');
  if (!window.vera || !form) return;
  const { $, $$, box, time: T, cap } = window.vera;
  const TEMY = {"trevoga": "Тревога и стресс", "otnosheniya": "Отношения", "deti": "Дети и подростки", "rabota": "Работа и деньги", "eda": "Отношения с едой", "ozhidanie": "Не получается забеременеть", "drugie": "Жизнь для других"};
  const KEY = 'vera-zapis';
  const st = { t: null, zone: T.myZone(), who: 'Я', tema: '' };
  const temp = {
    get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { return null; } },
    set(v) { try { if (v) sessionStorage.setItem(KEY, JSON.stringify(v)); else sessionStorage.removeItem(KEY); } catch (e) {} },
  };
  const top = () => (window.VERA_TOP ? window.VERA_TOP() : scrollTo(0, 0));

  const zone = $('#zona');
  zone.innerHTML = T.ZONES.map((z) => `<option value="${z[0]}">${z[1]}</option>`).join('');
  zone.value = st.zone;

  let day = null;
  function days() {
    const list = T.slots(st.zone), m = new Map();
    list.forEach((t) => { const k = T.key(t, st.zone); if (!m.has(k)) m.set(k, []); m.get(k).push(t); });
    if (st.t && !list.includes(st.t)) st.t = null;
    if (st.t) day = T.key(st.t, st.zone);
    if (!day || !m.has(day)) day = [...m.keys()][0];
    let mon = '';
    $('#dni').innerHTML = [...m.entries()].slice(0, 10).map(([k, l]) => {
      const mm = T.mon(l[0], st.zone), first = mm !== mon; mon = mm;
      return `<label><input type="radio" name="day" value="${k}"${k === day ? ' checked' : ''}><span><b>${T.num(l[0], st.zone)}${first ? ` ${mm.slice(0, 3)}` : ''}</b>${T.wds(l[0], st.zone)}</span></label>`;
    }).join('');
    $('#chasy').innerHTML = m.get(day).map((t) => `<label><input type="radio" name="time" value="${t}"${t === st.t ? ' checked' : ''}><span>${T.clock(t, st.zone)}</span></label>`).join('');
  }

  const when = (t, z) => `${cap(T.wd(t, z))}, ${T.date(t, z)}, ${T.clock(t, z)}`;
  function sum() {
    const w = $('#s-when');
    w.textContent = st.t ? when(st.t, st.zone) : 'Время пока не выбрано';
    $('#knopka').textContent = st.t ? `Записаться на ${T.date(st.t, st.zone)}, ${T.clock(st.t, st.zone)}` : 'Записаться';
  }

  const say = (id, text) => {
    const e = $(`#e-${id}`), f = $(`#${id}`);
    e.textContent = text; e.hidden = !text;
    if (f) { if (text) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); }
    return !text;
  };

  function done(z) {
    $('#zapis').hidden = true;
    $('#gotovo').hidden = false;
    const city = T.ZONES.find((x) => x[0] === z.zone)[1];
    $('#g-h').textContent = when(z.t, z.zone);
    const p = $('#g-p'), k = document.createElement('span');
    k.className = z.kon.length < 26 ? 'nw' : ''; k.textContent = `(${z.kon})`;
    p.textContent = `${z.name}, я получила вашу запись на первую встречу: 15 минут онлайн, бесплатно. Напишу вам `;
    p.append(k, `, подтвержу время и пришлю ссылку. Часовой пояс: ${city}.`);
    const msg = `Здравствуйте, Вера! Хочу на первую встречу: ${T.wd(z.t, z.zone)}, ${T.date(z.t, z.zone)}, ${T.clock(z.t, z.zone)} (${city}). ${z.tema && TEMY[z.tema] ? `Тема: ${TEMY[z.tema].toLowerCase()}. ` : ''}${z.who === 'Я' ? '' : `На встрече: ${z.who.toLowerCase()}. `}${z.name}, ${z.kon}`;
    $('#g-tg').href = `https://t.me/brazhevskyavera?text=${encodeURIComponent(msg)}`;
    top();
    $('#g-h').focus({ preventScroll: true });
  }

  form.addEventListener('change', (e) => {
    const n = e.target.name;
    if (n === 'tema') st.tema = e.target.value;
    if (n === 'who') st.who = e.target.value;
    if (n === 'day') { day = e.target.value; st.t = null; days(); $(`#dni input[value="${day}"]`).focus(); }
    if (n === 'time') { st.t = Number(e.target.value); say('chasy', ''); }
    if (e.target === zone) { st.zone = zone.value; box.set('vera-zona', st.zone); days(); }
    if (n === 'ok') say('ok', '');
    sum();
  });
  form.addEventListener('input', (e) => { if (e.target.id === 'imya' || e.target.id === 'kontakt') say(e.target.id, ''); });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#imya').value.trim(), kon = $('#kontakt').value.trim();
    const good = [
      say('chasy', st.t ? '' : 'Выберите время встречи'),
      say('imya', name ? '' : 'Напишите, как к вам обращаться'),
      say('kontakt', kon.length > 2 ? '' : 'Напишите, куда вам ответить'),
      say('ok', $('#ok').checked ? '' : 'Без согласия я не могу принять запись'),
    ];
    if (good.includes(false)) {
      const bad = [$('#chasy input'), $('#imya'), $('#kontakt'), $('#ok')][good.indexOf(false)];
      if (bad) bad.focus();
      return;
    }
    const z = { t: st.t, zone: st.zone, tema: st.tema, who: st.who, name, kon };
    temp.set(z);
    done(z);
  });
  $('#zanovo').addEventListener('click', () => {
    temp.set(null);
    $('#gotovo').hidden = true; $('#zapis').hidden = false;
    days(); sum(); top();
  });

  function open(search) {
    const q = new URLSearchParams(search), t = Number(q.get('t')), tema = q.get('tema');
    if (t) st.t = t;
    if (tema && TEMY[tema]) { st.tema = tema; $$('input[name=tema]', form).forEach((i) => { i.checked = i.value === tema; }); }
    const was = temp.get();
    if (was && was.t > T.now() && !t && !tema) { done(was); return; }
    $('#gotovo').hidden = true; $('#zapis').hidden = false;
    days(); sum();
  }
  window.vera.open = open;
  days(); sum(); open(location.search);
})();
