/* Shared by the site and the cabinet: what is kept in this browser and how it is written out. */
(() => {
  const CONTENT = 'tver-atelier:content';
  const BOOK = 'tver-atelier:bookings';
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
  const write = (key, value) => {
    try {
      if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) { return false; }
  };

  /* ---------- photos are heavy, so they go to IndexedDB as plain bytes ---------- */
  let opening = null;
  const open = () => opening || (opening = new Promise((res, rej) => {
    const r = indexedDB.open('tver-atelier', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos');
    r.onsuccess = () => res(r.result);
    r.onerror = () => { opening = null; rej(r.error); };
  }));
  const run = (mode, fn) => open().then((db) => new Promise((res, rej) => {
    const t = db.transaction('photos', mode);
    const q = fn(t.objectStore('photos'));
    t.oncomplete = () => res(q.result);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error);
  }));
  const photos = {
    put: (id, blob) => blob.arrayBuffer().then((buf) => run('readwrite', (s) => s.put({ type: blob.type, buf }, id))),
    url: (id) => run('readonly', (s) => s.get(id)).then((r) => (r ? URL.createObjectURL(new Blob([r.buf], { type: r.type })) : null)),
    keep: (ids) => run('readonly', (s) => s.getAllKeys()).then((all) => Promise.all(all.filter((k) => !ids.includes(k)).map((k) => run('readwrite', (s) => s.delete(k))))),
  };

  /* ---------- prices ---------- */
  const num = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  const price = (item, from = item.from) => (item.price === null ? 'по осмотру' : `${from ? 'от\u00a0' : ''}${num(item.price)}\u00a0₽`);

  /* ---------- days: the atelier lives by Tver time, UTC+3 ---------- */
  const WD = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  const WDS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const now = () => { const d = new Date(); return new Date(d.getTime() + (d.getTimezoneOffset() + 180) * 60000); };
  const two = (n) => String(n).padStart(2, '0');
  const iso = (d) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const dayText = (s, short) => { const d = parse(s); return `${(short ? WDS : WD)[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`; };

  /* ---------- phone and hours ---------- */
  const START = { phone: '+7 (906) 554-11-17', from: 10, to: 20, off: [], closed: [], legal: '' };
  const contacts = () => Object.assign({}, START, (read(CONTENT) || {}).contacts);
  const digits = (s) => { let d = String(s).replace(/\D/g, ''); if (d.length === 11 && /^[78]/.test(d)) d = d.slice(1); return d.length === 10 ? d : null; };
  const phone = (s) => { const d = digits(s); return d ? `+7 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8)}` : String(s).trim(); };
  const tel = (s) => { const d = digits(s); return `tel:${d ? `+7${d}` : String(s).replace(/[^\d+]/g, '')}`; };
  const isOpenDay = (c, d) => !c.off.includes(d.getDay()) && !c.closed.includes(iso(d));

  const WEEK = [1, 2, 3, 4, 5, 6, 0];
  const daysText = (off) => {
    if (!off.length) return 'Ежедневно';
    const runs = [];
    WEEK.forEach((d, i) => {
      if (off.includes(d)) return;
      const last = runs[runs.length - 1];
      if (last && last.to === i - 1) last.to = i; else runs.push({ from: i, to: i });
    });
    const s = runs.map((r) => (r.to - r.from > 1 ? `${WDS[WEEK[r.from]]}–${WDS[WEEK[r.to]]}` : WEEK.slice(r.from, r.to + 1).map((d) => WDS[d]).join(', '))).join(', ');
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  const hours = (c, kind) => {
    const span = `с ${c.from}:00 до ${c.to}:00`;
    const line = `${daysText(c.off)} ${span}`;
    if (kind === 'rest') return c.off.length ? `Выходной: ${WEEK.filter((d) => c.off.includes(d)).map((d) => WD[d]).join(', ')}` : 'Без выходных';
    if (kind === 'full') return c.off.length ? line : `${line}, без выходных`;
    if (kind === 'faq') {
      const sat = !c.off.includes(6), sun = !c.off.includes(0);
      if (!c.off.length) return `Да, ателье открыто каждый день ${span}.`;
      if (sat && sun) return `Да, в субботу и воскресенье ателье открыто ${span}.`;
      if (sat) return `В субботу да, ${span}. Воскресенье выходной.`;
      if (sun) return `В воскресенье да, ${span}. Суббота выходной.`;
      return `Нет, суббота и воскресенье выходные. ${line}.`;
    }
    return line;
  };

  /* ---------- bookings ---------- */
  const bookings = () => read(BOOK) || [];
  const setBookings = (list) => write(BOOK, list.length ? list : null);
  const addBooking = (b) => {
    const list = bookings();
    const item = Object.assign({ id: `${Date.now()}-${Math.round(Math.random() * 1e4)}`, made: iso(now()), status: 'new' }, b);
    list.push(item);
    return setBookings(list) ? item : null;
  };
  const isBusy = (day, time) => /^\d/.test(time) && bookings().some((b) => b.status !== 'no' && b.day === day && b.time === time);
  /* every hour of a day: free, already past or taken */
  const slots = (day) => {
    const c = contacts(), t = now(), today = iso(t) === day, h = t.getHours() + t.getMinutes() / 60;
    if (!isOpenDay(c, parse(day))) return [];
    const out = [];
    for (let i = c.from; i < c.to; i++) { const time = `${i}:00`; out.push({ time, past: today && i <= h, busy: isBusy(day, time) }); }
    return out;
  };

  window.Atelier = { CONTENT, BOOK, read, write, photos, num, price, now, iso, parse, plus, dayText, WD, WDS, WEEK, MONTHS, START, contacts, phone, tel, isOpenDay, hours, bookings, setBookings, addBooking, isBusy, slots };
})();
