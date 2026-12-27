(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const box = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  const HOURS = { will: [[17, 30], [19, 0], [20, 30], [22, 0]], sat: [[12, 0], [14, 0], [16, 0]] };
  const REST = ['12-31', '01-01', '01-02', '01-07'];
  const ZONES = [['Europe/Kaliningrad', 'Калининград'], ['Europe/Moscow', 'Москва'], ['Europe/Samara', 'Самара'], ['Asia/Yekaterinburg', 'Екатеринбург'], ['Asia/Omsk', 'Омск'], ['Asia/Krasnoyarsk', 'Красноярск'], ['Asia/Irkutsk', 'Иркутск'], ['Asia/Yakutsk', 'Якутск'], ['Asia/Vladivostok', 'Владивосток'], ['Asia/Magadan', 'Магадан'], ['Asia/Kamchatka', 'Камчатка']];
  const pad = (n) => String(n).padStart(2, '0');
  const cache = {};
  const fmt = (z, o) => cache[z + JSON.stringify(o)] || (cache[z + JSON.stringify(o)] = new Intl.DateTimeFormat('ru-RU', { timeZone: z, ...o }));
  const shift = (z, t) => {
    const p = Object.fromEntries(fmt(z, { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(t)).map((x) => [x.type, x.value]));
    return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - t) / 6e4);
  };
  const now = () => (window.VERA_NOW ? new Date(window.VERA_NOW).getTime() : Date.now());
  function myZone() {
    const saved = box.get('vera-zona');
    if (saved && ZONES.some((z) => z[0] === saved)) return saved;
    let mine = '';
    try { mine = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
    if (ZONES.some((z) => z[0] === mine)) return mine;
    const t = Math.floor(now() / 6e4) * 6e4, off = -new Date(t).getTimezoneOffset();
    const near = ZONES.find((z) => shift(z[0], t) === off);
    return near ? near[0] : 'Europe/Moscow';
  }
  function slots(zone, days = 21) {
    const out = [], t0 = now(), k = new Date(t0 + 7 * 36e5);
    for (let d = 0; d < days; d += 1) {
      const D = new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() + d));
      const w = D.getUTCDay();
      if (w === 0 || REST.includes(`${pad(D.getUTCMonth() + 1)}-${pad(D.getUTCDate())}`)) continue;
      (w === 6 ? HOURS.sat : HOURS.will).forEach(([h, m]) => {
        const t = Date.UTC(D.getUTCFullYear(), D.getUTCMonth(), D.getUTCDate(), h - 7, m);
        if (t < t0 + 3 * 36e5) return;
        const hh = Number(fmt(zone, { hour: 'numeric', hourCycle: 'h23' }).format(t));
        if (hh >= 7 && hh <= 23) out.push(t);
      });
    }
    return out;
  }
  const time = {
    ZONES, myZone, slots, now,
    clock: (t, z) => fmt(z, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t),
    key: (t, z) => fmt(z, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(t),
    date: (t, z) => fmt(z, { day: 'numeric', month: 'long' }).format(t).replace(' ', '\u00a0'),
    num: (t, z) => fmt(z, { day: 'numeric' }).format(t).replace(/\D/g, ''),
    mon: (t, z) => fmt(z, { day: 'numeric', month: 'long' }).format(t).split(' ')[1],
    wd: (t, z) => fmt(z, { weekday: 'long' }).format(t),
    wds: (t, z) => fmt(z, { weekday: 'short' }).format(t),
    near(t, z) {
      const a = this.key(t, z), n = now();
      if (a === this.key(n, z)) return 'сегодня';
      if (a === this.key(n + 864e5, z)) return 'завтра';
      return this.wd(t, z);
    },
  };
  const cap = (s) => s[0].toUpperCase() + s.slice(1);
  window.vera = { $, $$, box, time, cap };

  const burger = $('.burger'), menu = $('.menu');
  if (burger) {
    const set = (o) => { burger.setAttribute('aria-expanded', o); burger.textContent = o ? 'Закрыть' : 'Меню'; menu.classList.toggle('open', o); document.documentElement.classList.toggle('locked', o); };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    matchMedia('(min-width:900px)').addEventListener('change', () => set(false));
  }

  const h1 = $('.hero h1');
  if (h1 && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => document.body.classList.toggle('past', !e.isIntersecting && e.boundingClientRect.top < 0), { rootMargin: '-64px 0px 0px' }).observe(h1);
  } else document.body.classList.add('past');

  const near = $('#near'), soon = $('#soon');
  if (near || soon) {
    const z = myZone(), all = slots(z), days = new Map();
    all.forEach((t) => { const k = time.key(t, z); if (!days.has(k)) days.set(k, []); days.get(k).push(t); });
    const d = [...days.values()];
    if (near && all[0]) {
      near.textContent = `Ближайшее время: ${time.near(all[0], z)}, ${time.clock(all[0], z)}`;
      near.href = `zapis.html?t=${all[0]}`; near.hidden = false;
    }
    if (soon && d.length) {
      soon.innerHTML = d.slice(0, 3).map((l, i) => {
        const t = l[Math.min(i, l.length - 1)];
        return `<li><a class="time" href="zapis.html?t=${t}"><b>${time.clock(t, z)}</b> ${time.near(t, z)}, ${time.date(t, z)}</a></li>`;
      }).join('');
      $('#zone').textContent = `Часовой пояс: ${ZONES.find((x) => x[0] === z)[1]}.`;
    }
  }
})();
