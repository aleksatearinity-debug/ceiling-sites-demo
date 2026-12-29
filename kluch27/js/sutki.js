window.K27 = (() => {
  const KEY = 'k27', SEL = 'k27-nochi', GO = 'k27-gosti', DOM = 'k27-dom', MY = 'k27-moya';
  const MES = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const MES_IM = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const MES_K = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const DN = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const DN_P = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const NB = '\u00a0';

  const p2 = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const at = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const add = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
  const diff = (a, b) => Math.round((at(b) - at(a)) / 864e5);
  const today = () => { try { return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Novokuznetsk' }); } catch (e) { return iso(new Date()); } };

  const DOMA = {
    big: { name: 'Большой дом', max: 8 },
    small: { name: 'Маленький дом', max: 4 },
    both: { name: 'Оба дома', max: 12 },
  };
  const PRA = [['2026-12-30', '2027-01-08'], ['2027-02-19', '2027-02-23'], ['2027-03-05', '2027-03-08'], ['2027-12-30', '2028-01-09']];
  const ZAN = {
    big: [['2027-01-01', '2027-01-04'], ['2027-01-08', '2027-01-11'], ['2027-01-14', '2027-01-15'], ['2027-01-19', '2027-01-21'], ['2027-01-22', '2027-01-25'], ['2027-01-29', '2027-02-02'], ['2027-02-05', '2027-02-07'], ['2027-02-10', '2027-02-15'], ['2027-02-19', '2027-02-24'], ['2027-02-26', '2027-02-28'], ['2027-03-05', '2027-03-09'], ['2027-03-12', '2027-03-14'], ['2027-03-19', '2027-03-22'], ['2027-03-26', '2027-03-28'], ['2027-04-08', '2027-04-12']],
    small: [['2026-12-30', '2027-01-02'], ['2027-01-08', '2027-01-10'], ['2027-01-12', '2027-01-14'], ['2027-01-21', '2027-01-25'], ['2027-02-01', '2027-02-04'], ['2027-02-12', '2027-02-15'], ['2027-02-20', '2027-02-24'], ['2027-03-05', '2027-03-08'], ['2027-03-17', '2027-03-21'], ['2027-04-08', '2027-04-12']],
  };
  const BASE = () => ({
    price: { big: { bud: 20000, vyh: 25000, pra: 35000 }, small: { bud: 10000, vyh: 13000, pra: 17500 } },
    sale: { from: '2026-12-30', to: '2027-01-08', pct: 20 },
    day: { big: {}, small: {} }, shut: { big: {}, small: {} }, req: null, foto: {},
  });

  let db = BASE();
  const load = () => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null'), b = BASE();
      db = s ? { ...b, ...s, price: { big: { ...b.price.big, ...(s.price || {}).big }, small: { ...b.price.small, ...(s.price || {}).small } }, day: { ...b.day, ...s.day }, shut: { ...b.shut, ...s.shut } } : b;
    } catch (e) { db = BASE(); }
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; } };
  load();

  const between = (d, rs) => rs.some(([a, b]) => d >= a && d < b);
  const parts = (h) => (h === 'both' ? ['big', 'small'] : [h]);
  const kind = (d) => { if (between(d, PRA)) return 'pra'; const w = at(d).getDay(); return w === 5 || w === 6 ? 'vyh' : 'bud'; };
  const saleOk = () => { const s = db.sale; return !!(s && s.pct > 0 && s.from && s.to && s.from <= s.to); };
  const onSale = (d) => saleOk() && d >= db.sale.from && d <= db.sale.to;
  const shut1 = (h, d) => { const o = db.shut[h][d]; return o === undefined ? between(d, ZAN[h]) : !!o; };
  const free = (h, d) => d >= today() && parts(h).every((x) => !shut1(x, d));
  const usable = (h, d) => free(h, d) && (free(h, add(d, 1)) || free(h, add(d, -1)));
  const price = (h, d) => parts(h).reduce((r, x) => {
    const own = db.day[x][d], b = own || db.price[x][kind(d)], n = !own && onSale(d) ? Math.round(b * (100 - db.sale.pct) / 1e3) * 10 : b;
    return { base: r.base + b, now: r.now + n };
  }, { base: 0, now: 0 });
  let low = {};
  const from = (h) => {
    if (low[h]) return low[h];
    let m = Infinity, d = today();
    for (let i = 0; i < 150; i++, d = add(d, 1)) if (free(h, d)) m = Math.min(m, price(h, d).now);
    low[h] = m === Infinity ? parts(h).reduce((s, x) => s + Math.min(...Object.values(db.price[x])), 0) : m;
    return low[h];
  };

  const nights = (s) => Array.from({ length: s.n }, (_, i) => add(s.from, i));
  const end = (s) => add(s.from, s.n);
  const ok = (s) => !!s && !!DOMA[s.h] && s.n >= 2 && s.n <= 30 && nights(s).every((d) => free(s.h, d));

  const valid = (s) => !!s && !!DOMA[s.h] && /^\d{4}-\d\d-\d\d$/.test(s.from) && s.n >= 2 && s.n <= 30 && s.from >= today();
  const readSel = () => { try { const s = JSON.parse(localStorage.getItem(SEL) || 'null'); return valid(s) ? s : null; } catch (e) { return null; } };
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const keep = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return false; } return true; };
  let raw = readSel(), gosti = Number(get(GO)) || 0, my = get(MY), dom = DOMA[get(DOM)] ? get(DOM) : raw ? raw.h : 'big';

  const subs = new Set();
  const emit = () => { low = {}; subs.forEach((f) => f()); };
  const sync = () => { load(); raw = readSel(); gosti = Number(get(GO)) || 0; my = get(MY); dom = DOMA[get(DOM)] ? get(DOM) : dom; emit(); };
  addEventListener('storage', (e) => { if (e.key === null || e.key.startsWith('k27')) sync(); });
  addEventListener('pageshow', (e) => { if (e.persisted) sync(); });

  const canEnd = (h, d) => !!raw && raw.h === h && d > raw.from && !free(h, d) && ok({ h, from: raw.from, n: Math.max(2, diff(raw.from, d)) });
  const tap = (h, d) => {
    const s = raw && raw.h === h && ok(raw) ? raw : null, k = s ? diff(s.from, d) : 0, t = s && k > 0 ? { h, from: s.from, n: Math.max(2, k) } : null;
    if (s && s.p && k === 0) return { s: null };
    if (t && ok(t) && (s.p || !free(h, d))) return { s: t, say: k === 1 ? `Сдаём от${NB}двух ночей` : '' };
    if (s && s.p && k > 30 && nights({ from: s.from, n: k }).every((x) => free(h, x))) return { s, say: `Больше месяца лучше обсудить по${NB}телефону` };
    if (!free(h, d)) return { s: raw, say: `${den(d)} уже занято` };
    if (free(h, add(d, 1))) return { s: { h, from: d, n: 2, p: 1 } };
    const b = add(d, -1);
    return { s: raw, say: `С${NB}${den(d)} свободна одна ночь, а${NB}сдаём от${NB}двух${free(h, b) ? `. Заехать можно ${den(b)}` : ''}` };
  };
  const next = (h, after, min = 2) => {
    let d = after || add(today(), 1), run = 0;
    for (let i = 0; i < 300; i++, d = add(d, 1)) { if (free(h, d)) { run++; if (run >= min) return add(d, 1 - run); } else run = 0; }
    return null;
  };
  const suggest = (h) => { const a = next(h, null, 3); if (a) return { h, from: a, n: 3 }; const b = next(h, null, 2); return b ? { h, from: b, n: 2 } : null; };

  const setDom = (h) => { dom = h; keep(DOM, h); };
  const setSel = (s) => { raw = s; keep(SEL, s ? JSON.stringify(s) : null); if (s) setDom(s.h); emit(); };
  const pick = (h) => { setDom(h); const t = raw && { ...raw, h }; if (t && raw.h !== h && ok(t)) setSel(t); return !!t && !ok(t); };
  const setMy = (id) => { my = id; keep(MY, id); };
  const nope = () => (my && !raw && db.req && db.req.find((x) => x.id === my && x.st === 'no')) || null;
  const mine = () => { const r = my && db.req && db.req.find((x) => x.id === my); return r && r.st !== 'no' && end(r) > today() ? r : null; };
  const g = (h) => Math.max(1, Math.min(DOMA[h].max, gosti || DOMA[h].max));
  const setG = (n) => { gosti = n; keep(GO, n); emit(); };

  const rub = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + '₽';
  const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
  const pl = (n, a, b, c) => { const x = Math.abs(n) % 100, y = x % 10; return x > 10 && x < 20 ? c : y === 1 ? a : y > 1 && y < 5 ? b : c; };
  const noch = (n) => `${n}${NB}${pl(n, 'ночь', 'ночи', 'ночей')}`;
  const gost = (n) => `${n}${NB}${pl(n, 'гость', 'гостя', 'гостей')}`;
  const den = (s) => { const d = at(s); return `${d.getDate()}${NB}${MES[d.getMonth()]}`; };
  const span = (s, k) => {
    const a = at(s.from), b = at(end(s)), M = k ? MES_K : MES;
    return a.getMonth() === b.getMonth() ? `${a.getDate()}–\u2060${b.getDate()}${NB}${M[a.getMonth()]}` : `${a.getDate()}${NB}${M[a.getMonth()]}${NB}–${NB}${b.getDate()}${NB}${M[b.getMonth()]}`;
  };

  const view = (h) => {
    const m = mine();
    if (m && m.h === h && (!raw || (raw.h === h && raw.from === m.from && raw.n === m.n))) return { s: { h, from: m.from, n: m.n }, own: true, my: m, note: '' };
    if (!raw) return { s: suggest(h), own: false, note: '' };
    const t = { ...raw, h };
    if (ok(t)) return { s: t, own: true, note: '' };
    const n = next(h, raw.from, raw.n) || next(h, null, 2), one = parts(h).filter((x) => nights(t).every((d) => free(x, d))); let k = 0; while (n && k < raw.n && free(h, add(n, k))) k++;
    const why = h !== 'both' ? (raw.h === h ? `${span(raw)} уже${NB}заняты` : `На${NB}${span(raw)} этот дом занят`) : `На${NB}${span(raw)} ${one.length ? `свободен только ${one[0] === 'big' ? 'большой' : 'маленький'}${NB}дом` : `оба${NB}дома заняты`}`;
    return { s: null, own: true, alt: n ? { h, from: n, n: k } : null, note: why };
  };
  const bill = (s) => {
    const l = nights(s).map((d) => price(s.h, d)), base = l.reduce((a, x) => a + x.base, 0), now = l.reduce((a, x) => a + x.now, 0), q = g(s.h), e = Math.round(now / q / 10) * 10;
    return { base, now, off: base - now, g: q, each: `${e * q === now ? 'по' : 'примерно по'}${NB}${rub(e)} с${NB}человека` };
  };

  const reqs = () => {
    if (!db.req) {
      const a = next('big', add(today(), 9), 3), b = next('small', add(today(), 4), 2);
      const mk = (id, h, f, n, q, name, via, note, when) => ({ id, h, from: f, n, g: q, name, tel: '8 900 000-00-00', via, note, when, sum: nights({ from: f, n }).reduce((s, d) => s + price(h, d).now, 0), st: 'new' });
      db.req = [a && mk('p1', 'big', a, 3, 7, 'Настя', 'Telegram', 'Приедем вечером после десяти, так можно?', 'сегодня'), b && mk('p2', 'small', b, 2, 3, 'Игорь', 'Звонок', '', 'вчера')].filter(Boolean);
    }
    return db.req;
  };

  const tel = (t) => { const n = String(t).replace(/\D/g, ''), m = n.length === 11 && /^[78]/.test(n) ? n.slice(1) : n.length === 10 && n[0] === '9' ? n : ''; return m && `8 ${m.slice(0, 3)} ${m.slice(3, 6)}-${m.slice(6, 8)}-${m.slice(8)}`; };

  return {
    DOMA, PRA, MES, MES_IM, MES_K, DN, DN_P, NB, iso, at, add, diff, today, saleOk, free, usable, price, from, nights, end, ok, canEnd, tap, next, view, bill,
    rub, num, pl, noch, gost, den, span, shut1, reqs, parts, g, setG, setSel, pick, setMy, mine, nope, tel, sync,
    get db() { return db; }, get raw() { return raw; }, get dom() { return dom; },
    on: (f) => { subs.add(f); return () => subs.delete(f); },
    put: (fn) => { fn(db); const r = save(); emit(); return r; },
    reset: () => { [KEY, SEL, GO, DOM, MY].forEach((k) => keep(k, null)); db = BASE(); raw = null; my = null; dom = 'big'; gosti = 0; emit(); },
  };
})();
