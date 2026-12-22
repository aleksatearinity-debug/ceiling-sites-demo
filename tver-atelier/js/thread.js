/* One thread runs through the whole page, as on the atelier's VK cover: it curls over the first screen, goes through the needle in the spool,
   leaves the spool as a real thread, becomes a clothes line, then the dog's leash, and ends in a needle at the map. It is drawn while the page is scrolled.
   The things at the edge of the green cloth slide out of it a little at the same time. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const secs = [...document.querySelectorAll('[data-thread]')];
  if (!secs.length || !('IntersectionObserver' in window)) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let seed = 7;
  const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); };

  /* points -> a smooth path */
  const smooth = (p) => {
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c;
      d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d;
  };
  /* a line that curls like handwriting, from (x0, y0) to (x1, y1) with n loops */
  const curls = (x0, y0, x1, y1, n, r) => {
    const out = [], pitch = (x1 - x0) / n;
    for (let k = 0; k < n; k++) {
      const q = r * rnd(0.7, 1.25), w = Math.sign(pitch) * Math.max(Math.abs(pitch) / 6.283 * rnd(1.55, 1.95), q * 0.95);
      for (let i = 0; i < 12; i++) {
        const f = (i / 12) * 6.283;
        out.push([x0 + pitch * (k + i / 12) + w * Math.sin(f), y0 + (y1 - y0) * ((k + i / 12) / n) - q * (1 - Math.cos(f))]);
      }
    }
    out.push([x1, y1]); return out;
  };
  /* a loose line straight down the margin */
  const down = (x, y0, y1, amp) => {
    const n = Math.max(2, Math.round((y1 - y0) / 170)), out = [];
    for (let i = 1; i <= n; i++) out.push([x + (i === n ? 0 : rnd(-amp, amp)), y0 + ((y1 - y0) * i) / n]);
    return out;
  };

  const outs = [...document.querySelectorAll('.out[data-drift]')].map((el) => ({ el, by: Number(el.dataset.drift) }));
  const still_ = document.querySelector('.out--still');
  /* a point of the still life in the coordinates of the page: the share of its width and height */
  const spot = (name) => {
    if (!still_ || !still_.offsetWidth) return null;
    const c = getComputedStyle(still_), q = still_.getBoundingClientRect(), h = still_.firstElementChild.offsetHeight / 1.3, [a, b] = still_.dataset[name].split(' ').map(Number);
    return [q.left + a * q.width, q.top + (b - Number(c.getPropertyValue('--cut'))) * h];
  };
  let parts = [], needle = null;
  const build = () => {
    seed = 7;
    parts.forEach((p) => p.svg.remove()); parts = [];
    const W = document.documentElement.clientWidth, wide = W >= 1100;
    const wrap = document.querySelector('.sec > .container'), box = wrap.getBoundingClientRect(), pad = parseFloat(getComputedStyle(wrap).paddingLeft) || 0;
    const L = Math.max(16, box.left + pad - 46), R = Math.min(W - 16, box.right - pad + 46);
    let x = -14, was = null;                                             /* where the thread left the previous section */
    secs.forEach((s, n0) => {
      const b = s.getBoundingClientRect(), up = was === null ? 0 : Math.min(0, was - b.top), H = b.height, kind = s.dataset.thread, loc = (el) => { const r = el.getBoundingClientRect(); return { l: r.left - b.left, t: r.top - b.top, r: r.right - b.left, b: r.bottom - b.top, w: r.width, h: r.height }; };
      let p = []; was = b.bottom;
      if (kind === 'head') p = curls(-14, wide ? 44 : 30, W + 14, wide ? 38 : 26, Math.max(4, Math.round(W / (wide ? 170 : 92))), wide ? 17 : 10);
      else if (kind === 'rope') {                                         /* a short line for clothes inside a block */
        const f = [...s.querySelectorAll('figure')].filter((e) => e.offsetWidth).map(loc), y = f[0].t - f[0].w * 0.302;
        p = [[-12, y - 12]]; f.forEach((r, i) => { p.push([r.l + r.w / 2, y]); if (f[i + 1]) p.push([(r.r + f[i + 1].l) / 2, y + 6]); }); p.push([b.width + 12, y - 10]);
      } else if (kind === 'hero') {
        const e0 = spot('eye'), eye = e0 && [e0[0] - b.left, e0[1] - b.top];
        p = wide ? [...curls(-14, 72, W * 0.36, 64, Math.round(W * 0.36 / 118), 25), [W * 0.42, 78], [W * 0.49, 52], [W * 0.56, 34], ...curls(W * 0.5 + (R - W * 0.5) * 0.4, 60, W * 0.5 + (R - W * 0.5) * 0.64, 50, 1, 24), [W * 0.5 + (R - W * 0.5) * 0.83, 66], [R - 18, 44], [R + 6, 150], ...(eye ? [...down(R, 150, eye[1] - 150, 10), [R - 4, eye[1] - 84], [R - 60, eye[1] - 46], [eye[0] + 70, eye[1] - 44], [eye[0] + 16, eye[1] - 26], [eye[0], eye[1]]] : down(R, 150, H, 12))]
          : (() => {                                                      /* on a phone the thread is tied to the ring of the shears */
            const k = loc(s.querySelector('.cut')), rx = k.l + k.w * 0.737, ry = k.t + k.h * 0.25;
            return [[rx - 3, ry + 5], [rx + 9, ry - 1], [rx + 26, ry - 12], ...curls(rx + 50, 30, W + 14, 27, Math.max(3, Math.round((W - rx) / 92)), 10)];
          })();
        x = wide ? R : -14;
      } else if (!wide) {
        const row = s.querySelector('.looks');
        if (kind === 'line' && row.scrollWidth > row.clientWidth + 4) {      /* on a phone the clothes are a row that is moved with a finger, the line moves with them */
          const f = [...row.querySelectorAll('figure')], y = f[0].offsetTop - f[0].offsetWidth * 0.302, q = [[-14, y - 7]];
          f.forEach((e, i) => { q.push([e.offsetLeft + e.offsetWidth / 2, y]); if (f[i + 1]) q.push([(e.offsetLeft + e.offsetWidth + f[i + 1].offsetLeft) / 2, y + 5]); }); q.push([row.scrollWidth, y - 7]);
          parts.extra = [{ s: row, q }];
        } else if (kind === 'line') {
          const f = [...s.querySelectorAll('.looks figure')].map(loc), rows = [...new Set(f.map((r) => Math.round(r.t)))];
          rows.forEach((t, i) => {
            const row = f.filter((r) => Math.round(r.t) === t), y = t - row[0].w * 0.302, q = [[-14, y - 6]];
            row.forEach((r, n) => { q.push([r.l + r.w / 2, y]); if (row[n + 1]) q.push([(r.r + row[n + 1].l) / 2, y + 5]); });
            q.push([W + 14, y - 7]);
            if (i) parts.extra = (parts.extra || []).concat([{ s, q }]); else p = q;
          });
        } else if (kind === 'leash') {
          const d = loc(s.querySelector('.ink--dog')), neck = [[d.l - d.w * 0.1, d.t + d.h * 0.3], [d.l + d.w * 0.16, d.t + d.h * 0.51], [d.l + d.w * 0.4, d.t + d.h * 0.545]];
          p = d.t < 160 ? [[W + 14, 18], [W * 0.84, 28], [d.l - 2, 34], ...neck]
            : [[W + 14, 22], [d.l + d.w * 0.7, 44], [d.l + d.w * 0.98, d.t * 0.42], [d.l + d.w * 0.5, d.t * 0.72], [d.l + d.w * 0.04, d.t - 26], ...neck];
        } else if (kind === 'end') {
          p = [...curls(-14, 40, W * 0.42, 36, 2, 13), [W * 0.5, 30]];
        } else p = curls(-14, 46, W + 14, 42, Math.max(3, Math.round(W / 110)), 12);
      } else if (kind === 'down') {
        const t0 = n0 === 1 && spot('tail'), t = t0 && [t0[0] - b.left, t0[1] - b.top];
        p = t ? [t, [t[0] + 30, t[1] + 9], [t[0] * 0.4 + x * 0.6, t[1] + 7], [x - 16, t[1] + 44], [x + 3, t[1] + 128], ...down(x, t[1] + 128, H, 12)] : [[x, up], ...down(x, up, H, 12)];
      }
      else if (kind === 'cross') {
        const to = x > W / 2 ? L : R, dir = Math.sign(to - x), a = x + dir * 90, z = to - dir * 120;
        p = [[x, up], [x + dir * 6, 34], [x + dir * 40, 62], ...curls(a, 74, z, 66, Math.max(3, Math.round(Math.abs(z - a) / 230)), 20), [to - dir * 40, 74], [to, 124], ...down(to, 124, H, 12)];
        x = to;
      } else if (kind === 'line') {
        const f = [...s.querySelectorAll('.looks figure')].map(loc), y = f[0].t - f[0].w * 0.302;
        p = [[x, 0], [x - 3, y * 0.45], [x + 2, y - 60], [x + 22, y - 12]];
        f.forEach((r, i) => { p.push([r.l + r.w / 2, y]); if (f[i + 1]) p.push([(r.r + f[i + 1].l) / 2, y + 7]); });
        const e = f[f.length - 1]; p.push([e.r + 2, y + 10], [e.r + 16, y + 90], [e.r + 11, e.t + e.h * 0.55], [e.r + 26, e.b - 30], [e.r + 90, e.b + 26], [R - 60, e.b + 20], [R, e.b + 80], ...down(R, e.b + 80, H, 8));
        x = R;
      } else if (kind === 'leash') {
        const d = loc(s.querySelector('.ink--dog')), nx = d.l + d.w * 0.4, ny = d.t + d.h * 0.545, to = R;
        p = [[x, 0], [x + 8, 24], [x + 60, 52], ...curls(x + 120, 58, d.l - 60, 50, 2, 22), [d.l + d.w * 0.35, 60], [d.l + d.w * 0.95, 130], [d.l + d.w * 0.4, d.t - 110], [d.l - 4, d.t - 20], [d.l + d.w * 0.02, d.t + d.h * 0.4], [nx, ny]];
        p.cut = [[to, H - 60], [to, H]]; x = to;
      } else if (kind === 'end') {
        const m = loc(s.querySelector('.sewn--map')), to = x > W / 2 ? 1 : -1, g = m.l - 26;
        p = [[x, up], [x + 2, 24], [x - to * 50, 44], ...curls(x - to * 120, 52, g - 60, 40, 3, 18), [g - 10, 62], [g + 6, 150], [g - 8, m.t + m.h * 0.42], [g + 2, m.t + m.h * 0.6], [g - 22, m.t + m.h * 0.71], [g - 34, m.t + m.h * 0.63], [g - 12, m.t + m.h * 0.625], [m.l + 4, m.t + m.h * 0.7]];
      }
      const add = (sec, q) => {
        const svg = document.createElementNS(NS, 'svg'), path = document.createElementNS(NS, 'path');
        svg.setAttribute('class', 'thread'); svg.setAttribute('aria-hidden', 'true'); path.setAttribute('d', smooth(q));
        const low = sec.classList.contains('on-brand') ? null : path.cloneNode();                    /* on the light cloth the thread is real, so it has a shadow */
        if (low) { low.setAttribute('class', 'thread__low'); svg.append(low); }
        svg.append(path); if (sec.classList.contains('looks')) svg.style.width = `${sec.scrollWidth}px`; sec.prepend(svg); parts.push({ svg, path, low, sec, len: path.getTotalLength(), last: kind === 'end' }); return path;
      };
      if (p.length > 1) add(s, p);
      (parts.extra || []).forEach((e) => add(e.s, e.q)); parts.extra = null;
      if (kind === 'end') {
        const q = parts[parts.length - 1], a = q.path.getPointAtLength(q.len - 6), z = q.path.getPointAtLength(q.len), g = Math.atan2(z.y - a.y, z.x - a.x);
        if (!needle) { needle = document.createElement('i'); needle.className = 'ink ink--needle'; needle.setAttribute('aria-hidden', 'true'); }
        const w = wide ? 118 : 96; needle.style.cssText = `width:${w}px;left:${z.x - w * 0.05}px;top:${z.y - w * 0.052}px;transform-origin:5% 50%;rotate:${g}rad;color:var(--color-ink);z-index:2`; s.append(needle);
      }
    });
    draw();
  };
  const draw = () => {
    const vh = window.innerHeight;
    if (!still) outs.forEach((o) => { const k = Math.min(1, Math.max(0, (vh - o.el.getBoundingClientRect().top) / vh)); if (o.k !== k) { o.k = k; o.el.style.setProperty('--slide', `${((k * 2 - 1) * o.by).toFixed(1)}px`); } });
    parts.forEach((p) => {
      if (still) return;
      const r = p.sec.getBoundingClientRect(), k = Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (r.height + vh * 0.12)));
      const on = /^he/.test(p.sec.dataset.thread) ? 1 : Math.min(1, k * 1.25);
      [p.path, p.low].forEach((q) => { if (q) { q.style.strokeDasharray = `${p.len} ${p.len}`; q.style.strokeDashoffset = String(p.len * (1 - on)); } });
      if (p.last && needle) needle.style.opacity = on > 0.985 ? '1' : '0';
    });
  };
  document.addEventListener('touchstart', () => {}, { passive: true });                              /* without it Safari on a phone does not show a button going down */
  let tick = 0, timer = 0, width = 0;
  window.addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; draw(); }); }, { passive: true });
  const again = () => { clearTimeout(timer); timer = setTimeout(build, 120); };
  window.addEventListener('resize', () => { if (document.documentElement.clientWidth !== width) { width = document.documentElement.clientWidth; again(); } });
  if ('ResizeObserver' in window) { let h = 0; new ResizeObserver(([e]) => { const n = Math.round(e.contentRect.height); if (Math.abs(n - h) > 4) { h = n; again(); } }).observe(document.querySelector('main')); }
  width = document.documentElement.clientWidth;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build); else build();
})();
