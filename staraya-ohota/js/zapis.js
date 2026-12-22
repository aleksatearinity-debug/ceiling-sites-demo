(() => {
  const form = document.getElementById('book'); if (!form) return;
  const S = {
    chas: ['Прогулка верхом, час', 2500, 'лошадь', 5], pol: ['Прогулка верхом, 30 минут', 1500, 'лошадь', 5], krug: ['Круг верхом, 5–7 минут', 500, 'лошадь', 5],
    urok: ['Урок для начинающих, 45 минут', 3500, 'урок', 3], deti: ['Урок для детей, 30 минут', 2000, 'урок', 3], foto: ['Лошадь для съёмки, 30 минут', 2000, 'съёмка', 10],
    sani: ['Прогулка в санях', 0, '', 10], troika: ['Русская тройка', 0, '', 10], poni: ['Пони для детей', 0, '', 5], eks: ['Экскурсия по конюшне', 0, '', 15], put: ['«Маленькое путешествие»', 0, '', 2],
  };
  const KEY = 'staraya-ohota:busy', WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'], WS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const MO = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'], MS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const busy = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const rub = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽';
  const now = (() => { const d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 420) * 60000); })(); /* Altai time, UTC+7 */
  const plus = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n), iso = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const HOURS = [10, 11, 12, 13, 14, 15, 16, 17];
  const $ = (s) => form.querySelector(s), days = $('[data-days]'), time = $('[data-time]'), val = (n) => (form.querySelector(`input[name="${n}"]:checked`) || {}).value;
  const people = (n) => `${n}\u00a0${n % 10 === 1 && n % 100 !== 11 ? 'человек' : (n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'человека' : 'человек')}`;
  let count = 1;
  const free = (day) => HOURS.filter((h) => !(day === iso(now) && h <= now.getHours()) && !busy().includes(`${day} ${h}`));
  const list = Array.from({ length: 14 }, (_, i) => plus(i));
  days.innerHTML = list.map((d, i) => { const v = iso(d), off = d.getDay() === 1, none = off || !free(v).length; return `<div class="opt"><input type="radio" name="day" id="d-${v}" value="${v}"${none ? ' disabled' : ''}><label for="d-${v}"><b>${d.getDate()}</b><small>${off ? 'пн' : i === 0 ? 'сегодня' : i === 1 ? 'завтра' : d.getDate() === 1 ? MS[d.getMonth()] : WS[d.getDay()]}</small></label></div>`; }).join('');
  const first = days.querySelector('input:not(:disabled)'); if (first) first.checked = true;
  const drawTime = () => {
    const day = val('day'), was = val('time'), ok = day ? free(day) : [];
    time.innerHTML = HOURS.map((h) => `<div class="opt"><input type="radio" name="time" id="t-${h}" value="${h}"${ok.includes(h) ? '' : ' disabled'}><label for="t-${h}">${h}:00</label></div>`).join('');
    const next = time.querySelector(`input[value="${was}"]:not(:disabled)`) || time.querySelector('input[value="12"]:not(:disabled)') || time.querySelector('input:not(:disabled)'); if (next) next.checked = true;
  };
  const read = () => {
    const [name, price, per, max] = S[val('what')], d = val('day'), t = val('time'); count = Math.min(count, max);
    const dt = d && new Date(...d.split('-').map((x, i) => +x - (i === 1 ? 1 : 0)));
    let sum = 'по запросу', how = 'цену назовёт Екатерина, когда позвонит';
    if (price && per === 'лошадь') { sum = rub(price * count); how = count > 1 ? `${count} ${count < 5 ? 'лошади' : 'лошадей'} по ${rub(price)}` : 'за одну лошадь'; }
    else if (price && per === 'урок') { sum = rub(price * count); how = count > 1 ? `${count} урока по ${rub(price)}` : 'за урок'; }
    else if (price) { sum = rub(price); how = 'за лошадь, костюм и фотограф по запросу'; }
    return { name, max, sum, how, who: people(count), when: dt && t ? `${WD[dt.getDay()]}, ${dt.getDate()} ${MO[dt.getMonth()]}, ${t}:00` : 'выберите день' };
  };
  const less = $('[data-less]'), more = $('[data-more]');
  const draw = () => { const r = read(); [['what', r.name], ['when', r.when], ['who', r.who], ['sum', r.sum], ['how', r.how]].forEach(([k, v]) => { $(`[data-t="${k}"]`).textContent = v; }); $('[data-count]').textContent = r.who; less.disabled = count <= 1; more.disabled = count >= r.max; };
  less.addEventListener('click', () => { count -= 1; draw(); }); more.addEventListener('click', () => { count += 1; draw(); });
  const u = new URLSearchParams(location.search).get('u'); if (S[u]) document.getElementById(`w-${u}`).checked = true;
  form.addEventListener('change', (e) => { if (e.target.name === 'day') drawTime(); draw(); });
  drawTime(); draw();
  const msg = $('[data-msg]'), { name, tel, agree } = form.elements;
  form.addEventListener('submit', (e) => {
    e.preventDefault(); [name, tel].forEach((f) => f.removeAttribute('aria-invalid')); msg.textContent = '';
    const fail = (f, t) => { msg.textContent = t; if (f !== agree) f.setAttribute('aria-invalid', 'true'); f.focus(); };
    let n = tel.value.replace(/\D/g, ''); if (/^[78]/.test(n) && (n.length === 11 || n[1] === '9')) n = n.slice(1);
    if (!name.value.trim()) return fail(name, 'Напишите, как к вам обращаться.');
    if (n.length !== 10) return fail(tel, 'Проверьте номер, в нём должно быть 10 цифр после +7.');
    if (!agree.checked) return fail(agree, 'Отметьте согласие на обработку данных.');
    const r = read(), b = busy(); b.push(`${val('day')} ${val('time')}`); try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (x) { /* private mode */ }
    const done = document.getElementById('done'), put = (k, v) => { done.querySelector(`[data-d="${k}"]`).textContent = v; };
    put('what', r.name); put('when', r.when); put('who', r.who); put('sum', r.sum); const call = done.querySelector('[data-d="call"]'), num = document.createElement('span'); num.className = 'nw'; num.textContent = `+7 ${n.slice(0, 3)} ${n.slice(3, 6)}-${n.slice(6, 8)}-${n.slice(8)}`; call.textContent = `${name.value.trim()}, ждите звонка на `; call.append(num, ', Екатерина подтвердит время.');
    form.hidden = true; done.hidden = false; done.classList.add('is-new'); done.scrollIntoView({ block: 'start' }); done.focus({ preventScroll: true });
    return undefined;
  });
})();
