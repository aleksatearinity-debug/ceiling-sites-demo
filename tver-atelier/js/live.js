/* Puts on the page what the owner saved in the cabinet. Runs before the first paint and does nothing if nothing was saved. */
(() => {
  const A = window.Atelier, root = document.documentElement;
  window.addEventListener('storage', (e) => { if (e.key === A.CONTENT || e.key === null) location.reload(); });
  const saved = A.read(A.CONTENT);
  const each = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
  /* short words and numbers stay on one line with the word after them */
  const SHORT = /(^|[\s«(])(и|в|с|к|о|у|а|на|по|из|до|от|не|за|во|со|об|для|без|при|или|но|ни) (?=\S)/gi;
  const typo = (t) => t.replace(SHORT, '$1$2\u00a0').replace(SHORT, '$1$2\u00a0').replace(/(\d) (?=[а-яё])(?!до[ \u00a0])/g, '$1\u00a0');
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.map((k) => (typeof k === 'string' ? typo(k) : k))); return n; };

  /* a photo from the phone replaces the one in the page; the old one stays hidden until the new one is ready */
  const fromStore = (im, id) => {
    im.style.visibility = 'hidden';
    const show = () => { im.style.visibility = ''; };
    A.photos.url(id).then((u) => {
      if (!u) return show();
      if (im.parentElement.tagName === 'PICTURE') im.parentElement.querySelectorAll('source').forEach((s) => s.remove());
      im.removeAttribute('srcset'); delete im.dataset.full;
      im.addEventListener('load', show, { once: true });
      im.loading = 'eager'; im.src = u;
    }).catch(show);
  };

  const image = (src, alt, pair) => {
    const im = new Image();
    im.alt = alt; im.width = pair ? 560 : 720; im.height = pair ? 1120 : 720; im.loading = 'lazy'; im.decoding = 'async';
    if (src.idb) fromStoreLater(im, src.idb); else { im.dataset.full = src.replace('.webp', '-l.webp'); im.src = src; }
    return im;
  };
  const fromStoreLater = (im, id) => { A.photos.url(id).then((u) => { if (u) { im.loading = 'eager'; im.src = u; } }).catch(() => {}); };
  const tile = (w, tall) => {
    if (w.imgs.length === 2) {
      return el('span', `tile tile--pair${tall ? ' tile--tall' : ''}`,
        el('span', '', image(w.imgs[0], `${w.title}, до работы`, true), el('i', '', 'Было')),
        el('span', '', image(w.imgs[1], `${w.title}, после работы`, true), el('i', '', 'Стало')));
    }
    return el('span', 'tile', image(w.imgs[0], w.title, false));
  };

  const apply = () => {
    if (saved.prices) {
      const items = {};
      saved.prices.forEach((s) => s.items.forEach((i) => { items[i.id] = i; }));
      each('[data-list]', (t) => {
        const s = saved.prices.find((x) => x.id === t.dataset.list);
        if (!s) return;
        t.tBodies[0].replaceChildren(...s.items.map((i) => {
          const th = el('th', '', i.name); th.scope = 'row';
          if (i.note) th.append(el('small', '', i.note));
          return el('tr', '', th, el('td', '', A.price(i)));
        }));
      });
      each('[data-row]', (r) => { r.hidden = !items[r.dataset.row]; });
      each('[data-name]', (n) => { const i = items[n.dataset.name]; if (i) n.textContent = typo(i.short || i.name); });
      each('[data-price]', (n) => { const i = items[n.dataset.price]; if (i) n.textContent = A.price(i, n.dataset.from ? true : i.from); });
    }
    if (saved.rush) each('[data-rush]', (n) => { n.textContent = saved.rush[n.dataset.rush]; });
    if (saved.texts) {
      Object.keys(saved.texts).forEach((k) => {
        each(`[data-t="${k}"]`, (n) => { n.textContent = typo(saved.texts[k]); });
        each(`[data-tp="${k}"]`, (n) => { n.replaceChildren(...saved.texts[k].split(/\n\s*\n/).filter((s) => s.trim()).map((s) => el('p', '', s.trim()))); });
      });
    }
    if (saved.contacts) {
      const c = A.contacts();
      each('[data-hours]', (n) => { n.textContent = A.hours(c, n.dataset.hours); });
      each('[data-tel]', (a) => { a.href = A.tel(c.phone); if (a.dataset.tel === 'text') a.textContent = c.phone; });
      each('[data-legal]', (n) => { n.textContent = c.legal; n.hidden = !c.legal; });
    }
    if (saved.photos) {
      Object.keys(saved.photos).forEach((k) => {
        const p = saved.photos[k];
        if (p.idb) each(`[data-photo="${k}"]`, (im) => fromStore(im, p.idb));
        if ('cap' in p) each(`[data-cap="${k}"]`, (n) => { n.textContent = typo(p.cap); n.hidden = !p.cap; });
      });
    }
    if (saved.works) {
      each('[data-gallery]', (g) => g.replaceChildren(...saved.works.map((w) => {
        const b = el('button', '', tile(w)); b.type = 'button'; b.setAttribute('aria-label', `Открыть фото: ${w.title}`);
        const text = w.text ? ` ${w.text.replace(/\.$/, '')}.` : '';
        const f = el('figure', 'work', b, el('figcaption', '', el('b', '', w.title), text, ...(w.when ? [' ', el('span', 'muted', w.when)] : [])));
        f.dataset.cat = w.cat;
        return f;
      })));
      each('[data-trio]', (t) => {
        const home = saved.works.filter((w) => w.home && w.imgs.length === 2).slice(0, 3);
        t.replaceChildren(...home.map((w) => el('figure', 'tcard', tile(w, true), el('figcaption', '', el('b', '', w.title), ` ${w.text || ''}`))));
        const sec = t.closest('section'); if (sec) sec.hidden = !home.length;
      });
    }
  };
  try { if (saved) apply(); } finally { root.classList.remove('is-edited'); }
})();
