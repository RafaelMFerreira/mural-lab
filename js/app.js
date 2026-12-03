/* Estado, render, delegação de ações, scroll-spy e o seletor de designs. */
(function (M) {
  const $ = (s, el = document) => el.querySelector(s);
  const KEY = 'mural-lab-v1';

  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  const S = (M.state = {
    design: saved.design ?? 0,
    note: saved.note || M.NOTES[0].id,
    themeByNote: saved.themeByNote || {},
    zoom: saved.zoom || 1,
    finished: saved.finished || {},
    favs: saved.favs || [],
    labHidden: !!saved.labHidden,
    full: false, panel: null, menu: false, audio: false, closed: false,
    view: {},
  });

  // #d=3&n=deploy tem prioridade (links diretos)
  const hash = new URLSearchParams(location.hash.slice(1));
  if (hash.has('d')) S.design = +hash.get('d');
  if (hash.has('n') && M.NOTES.some((n) => n.id === hash.get('n'))) S.note = hash.get('n');
  if (!M.DESIGNS.some((d) => d.num === S.design)) S.design = M.DESIGNS[0].num;

  const save = () => {
    try {
      const { design, note, themeByNote, zoom, finished, favs, labHidden } = S;
      localStorage.setItem(KEY, JSON.stringify({ design, note, themeByNote, zoom, finished, favs, labHidden }));
    } catch { /* armazenamento indisponível: segue sem persistir */ }
    history.replaceState(null, '', `#d=${S.design}&n=${S.note}`);
  };

  const currentDesign = () => M.DESIGNS.find((d) => d.num === S.design) || M.DESIGNS[0];

  const ctx = () => {
    const d = currentDesign();
    const note = M.prepareNote(M.NOTES.find((n) => n.id === S.note) || M.NOTES[0]);
    const vk = `${d.id}:${note.id}`;
    return {
      design: d, note, state: S,
      toc: M.tocOf(note), sections: M.sectionsOf(note), stats: M.statsOf(note),
      theme: S.themeByNote[note.id] || note.theme,
      finished: !!S.finished[note.id],
      view: S.view[vk] || (S.view[vk] = {}),
    };
  };

  /* ---------- toast ---------- */
  let toastTimer;
  M.toast = (msg) => {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('is-on'), 2200);
  };

  /* ---------- render ---------- */
  let cleanup = null, lastKey = '', spyOff = null;
  const focusKey = (el) => (el && el.dataset && el.dataset.action ? JSON.stringify(Object.entries(el.dataset).sort()) : null);
  // botões repetidos (ex.: Finalizar no rodapé e no fim da nota) têm o mesmo dataset: guarda qual ocorrência era
  const focusables = () => [...document.querySelectorAll('#modal-host [data-action], #lab [data-action]')];
  const focusRef = (el) => {
    const k = focusKey(el);
    return k ? [k, focusables().filter((x) => focusKey(x) === k).indexOf(el)] : null;
  };

  const render = () => {
    const host = $('#modal-host');
    const c = ctx();
    const d = c.design;
    const key = `${d.id}:${c.note.id}`;
    const scrolls = key === lastKey ? [...host.querySelectorAll('[data-scroll]')].map((el) => [el.dataset.scroll, el.scrollTop, el.scrollLeft]) : [];
    const fk = focusRef(document.activeElement);

    if (key !== lastKey) S.current = null;
    if (cleanup) { cleanup(); cleanup = null; }
    if (spyOff) { spyOff(); spyOff = null; }

    const col = M.COLORS[c.note.color];
    host.innerHTML = S.closed
      ? `<div class="closed-hint"><p>Nota fechada.</p><button type="button" class="btn btn-solid" data-action="reopen">Reabrir “${M.esc(c.note.title)}”</button></div>`
      : `<div class="scrim" data-action="close"></div><div class="mroot d-${d.id} g-${d.group}${S.full ? ' is-full' : ''}${S.panel ? ' has-panel' : ''}" data-theme="${c.theme}" role="dialog" aria-modal="true" aria-label="${M.esc(c.note.title)}" style="--tape:${col.tape};--tape-ink:${col.ink};--accent:${col.accent};--accent-soft:${col.soft};--zoom:${S.zoom}">${d.layout(c)}</div>`;
    document.documentElement.dataset.theme = c.theme;

    const root = $('.mroot', host);
    scrolls.forEach(([name, top, left]) => {
      const el = host.querySelector(`[data-scroll="${name}"]`);
      if (el) { el.scrollTop = top; el.scrollLeft = left; }
    });
    if (root) {
      if (d.mount) cleanup = d.mount(root, c, api) || null;
      spyOff = spy(root);
    }
    lastKey = key;
    renderLab();
    if (fk) {
      const same = focusables().filter((x) => focusKey(x) === fk[0]);
      const el = same[fk[1]] || same[0];
      if (el) el.focus({ preventScroll: true });
    }
    save();
  };

  /* ---------- scroll-spy: marca alvos [data-toc-target] visíveis/atuais e expõe --progress ---------- */
  const mainScroller = (root) => root.querySelector('[data-scroll="main"]') || root.querySelector('[data-scroll]');
  const spy = (root) => {
    const sc = mainScroller(root);
    if (!sc) return null;
    const hs = [...sc.querySelectorAll('[data-heading]')];
    const targets = [...root.querySelectorAll('[data-toc-target]')];
    let raf = 0;
    const update = () => {
      raf = 0;
      const top = sc.scrollTop, h = sc.clientHeight, base = sc.getBoundingClientRect().top;
      const pos = hs.map((el) => el.getBoundingClientRect().top - base + top);
      const visible = new Set();
      let current = hs[0] ? hs[0].dataset.heading : null;
      hs.forEach((el, i) => {
        const start = pos[i], end = i + 1 < hs.length ? pos[i + 1] : sc.scrollHeight;
        if (end > top + 8 && start < top + h - 8) visible.add(el.dataset.heading);
        if (start <= top + h * 0.3) current = el.dataset.heading;
      });
      targets.forEach((t) => {
        t.classList.toggle('is-visible', visible.has(t.dataset.tocTarget));
        t.classList.toggle('is-current', t.dataset.tocTarget === current);
      });
      const max = sc.scrollHeight - h;
      root.style.setProperty('--progress', max > 0 ? (top / max).toFixed(4) : 1);
      // histerese: evita oscilar quando o cabeçalho encolhe e muda a altura rolável
      if (top > 60) root.classList.add('is-scrolled');
      else if (top < 8) root.classList.remove('is-scrolled');
      S.current = current;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    sc.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => { sc.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  };

  const scrollTo = (id) => {
    const root = $('.mroot');
    const sc = root && mainScroller(root), h = root && root.querySelector(`[data-heading="${id}"]`);
    if (!sc || !h) return;
    sc.scrollTo({ top: h.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 16, behavior: 'smooth' });
  };
  const goto = (id) => {
    const root = $('.mroot');
    if (!root) return;
    const d = currentDesign();
    if (d.goto) return d.goto(root, id, ctx(), api);
    scrollTo(id);
  };

  const api = { render, goto, scrollTo, toast: (m) => M.toast(m), state: S };

  /* ---------- áudio (leitura em voz alta real, quando o navegador suporta) ---------- */
  let utter = null; // só a fala atual pode encerrar o estado (eventos de falas canceladas chegam atrasados)
  const stopAudio = () => { utter = null; try { speechSynthesis.cancel(); } catch { /* sem suporte */ } S.audio = false; };
  const toggleAudio = () => {
    if (S.audio) return stopAudio();
    const c = ctx();
    try {
      const u = new SpeechSynthesisUtterance(M.textOf(c.note).slice(0, 4000));
      u.lang = c.note.category === 'Japonês' ? 'ja-JP' : 'pt-BR';
      const done = () => { if (utter !== u) return; utter = null; if (S.audio) { S.audio = false; render(); } };
      u.onend = done; u.onerror = done;
      speechSynthesis.cancel();
      utter = u;
      speechSynthesis.speak(u);
      S.audio = true;
    } catch { M.toast('Leitura em voz alta indisponível neste navegador'); }
  };

  /* ---------- ações (um único lugar para todos os designs) ---------- */
  const item = (el, key) => {
    const b = ctx().note._all[+el.dataset.b];
    return (key ? b[key] : b.items)[+el.dataset.i];
  };
  const designBy = (delta) => {
    const i = M.DESIGNS.indexOf(currentDesign());
    return M.DESIGNS[(i + delta + M.DESIGNS.length) % M.DESIGNS.length].num;
  };
  const switchTo = (patch) => {
    stopAudio();
    Object.assign(S, { panel: null, menu: false, closed: false }, 'design' in patch ? { full: false } : {}, patch);
    render();
  };
  const zoomBy = (d) => { S.zoom = Math.min(1.6, Math.max(0.7, Math.round((S.zoom + d) * 10) / 10)); render(); };

  const H = {
    close: () => { stopAudio(); S.closed = true; S.menu = false; render(); },
    reopen: () => { S.closed = false; render(); },
    'zoom-in': () => zoomBy(0.1),
    'zoom-out': () => zoomBy(-0.1),
    'zoom-reset': () => { S.zoom = 1; render(); },
    theme: () => { const c = ctx(); S.themeByNote[c.note.id] = c.theme === 'dark' ? 'light' : 'dark'; render(); },
    audio: () => { toggleAudio(); render(); },
    full: () => { S.full = !S.full; render(); },
    panel: (el) => { const p = el.dataset.panel || null; S.panel = S.panel === p ? null : p; S.menu = false; render(); },
    menu: () => { S.menu = !S.menu; if (S.menu && $('.mroot .panel')) S.panel = null; render(); },
    finish: () => { const id = ctx().note.id; S.finished[id] = !S.finished[id]; M.toast(S.finished[id] ? 'Nota finalizada' : 'Nota reaberta'); render(); },
    edit: () => M.toast('Abriria o editor (mock)'),
    aside: () => M.toast('Abriria outra nota ao lado (mock)'),
    mock: (el) => M.toast(`${el.dataset.label} (mock)`),
    goto: (el) => {
      if (el.closest('.panel')) { S.panel = null; render(); } // seletor flutuante: fecha antes de rolar
      goto(el.dataset.target);
    },
    check: (el) => {
      const it = item(el); it.done = !it.done;
      el.classList.toggle('is-done', it.done); el.setAttribute('aria-checked', it.done);
    },
    bubble: (el) => {
      const l = item(el, 'lines'); l.open = !l.open;
      el.classList.toggle('is-open', l.open); el.setAttribute('aria-expanded', l.open);
    },
    verb: (el) => {
      const v = item(el); v.open = !v.open;
      el.closest('.b-verb').classList.toggle('is-open', v.open); el.setAttribute('aria-expanded', v.open);
    },
    copy: (el) => {
      const code = el.closest('.b-code').querySelector('code').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject())
        .then(() => M.toast('Código copiado'), () => M.toast('Não foi possível copiar'));
    },
    'expand-all': (el) => {
      const kind = el.dataset.kind, key = kind === 'dialogue' ? 'lines' : 'items';
      const blocks = ctx().note._all.filter((b) => b.t === kind);
      const open = !blocks.every((b) => b[key].every((x) => x.open));
      blocks.forEach((b) => b[key].forEach((x) => { x.open = open; }));
      render();
    },
    note: (el) => switchTo({ note: el.dataset.note }),
    design: (el) => switchTo({ design: +el.dataset.num }),
    'design-prev': () => switchTo({ design: designBy(-1) }),
    'design-next': () => switchTo({ design: designBy(1) }),
    fav: () => { const n = S.design, i = S.favs.indexOf(n); i < 0 ? S.favs.push(n) : S.favs.splice(i, 1); render(); },
    'lab-toggle': () => { S.labHidden = !S.labHidden; render(); },
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    // links de conteúdo são mock: não deixam o "#" apagar o link direto
    const contentLink = e.target.closest('.note-body a:not([data-action])');
    if (contentLink) { e.preventDefault(); return M.toast(`Abriria “${contentLink.textContent}” (mock)`); }
    // clique fora do menu aberto: dentro do modal só fecha o menu; no laboratório segue para a ação
    if (S.menu && !(el && el.closest('.menu-wrap'))) {
      S.menu = false;
      if (!(el && el.closest('#lab'))) return render();
    }
    if (!el || el.tagName === 'FORM') return;
    const fromMenu = !!el.closest('.menu') && !/^zoom-/.test(el.dataset.action);
    if (fromMenu) S.menu = false;
    const a = el.dataset.action;
    if (el.tagName === 'A') e.preventDefault();
    const own = currentDesign().actions;
    if (own && own[a]) own[a](el, ctx(), api);
    else if (H[a]) H[a](el, e);
    if (fromMenu && $('.menu')) render(); // ação do menu que não re-renderizou: fecha o menu
  });

  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-action="comment"]');
    if (!f) return;
    e.preventDefault();
    const input = f.querySelector('input');
    if (!input.value.trim()) return input.focus();
    M.COMMENTS.push({ who: 'Você', when: 'agora', text: input.value.trim() });
    render();
    M.toast('Comentário adicionado');
  });

  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-change="note"]')) switchTo({ note: e.target.value });
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches('input, textarea, select')) {
      if (e.key !== 'Escape') return;
      e.target.blur();
    }
    const d = currentDesign();
    // o design pode consumir a tecla (ex.: Esc fecha a ampliação, ← → viram página)
    if (d.onKey && !S.closed && !S.menu && d.onKey(e, ctx(), api) === true) return;
    if (e.key === 'Escape') {
      if (S.menu) S.menu = false;
      else if (S.panel) S.panel = null;
      else if (S.full) S.full = false;
      else if (!S.closed) { stopAudio(); S.closed = true; }
      return render();
    }
    if (e.key === ']') return switchTo({ design: designBy(1) });
    if (e.key === '[') return switchTo({ design: designBy(-1) });
    // J/K: próxima/anterior seção (atalho de estudo)
    if ((e.key === 'j' || e.key === 'k') && !S.closed) {
      const toc = ctx().toc;
      const i = toc.findIndex((t) => t.id === S.current);
      const t = toc[Math.min(toc.length - 1, Math.max(0, i + (e.key === 'j' ? 1 : -1)))];
      if (t) goto(t.id);
    }
  });

  // link direto colado com a página aberta (#d=5&n=iku)
  window.addEventListener('hashchange', () => {
    const h = new URLSearchParams(location.hash.slice(1)), patch = {};
    const d = +h.get('d'), n = h.get('n');
    if (h.has('d') && d !== S.design && M.DESIGNS.some((x) => x.num === d)) patch.design = d;
    if (n && n !== S.note && M.NOTES.some((x) => x.id === n)) patch.note = n;
    if (Object.keys(patch).length) switchTo(patch);
  });

  /* ---------- barra do laboratório ---------- */
  const renderLab = () => {
    const lab = $('#lab');
    const d = currentDesign();
    document.body.classList.toggle('lab-hidden', S.labHidden);
    const groups = Object.entries(M.GROUPS).map(([g, label]) => {
      const chips = M.DESIGNS.filter((x) => x.group === g).map((x) =>
        `<button type="button" class="lab-chip${x.num === d.num ? ' is-active' : ''}${S.favs.includes(x.num) ? ' is-fav' : ''}" data-action="design" data-num="${x.num}" title="${x.num} · ${M.esc(x.name)}" aria-label="${x.num} · ${M.esc(x.name)}"${x.num === d.num ? ' aria-current="true"' : ''}>${x.num}</button>`).join('');
      return `<div class="lab-group"><span class="lab-group-name">${label}</span><div class="lab-chips">${chips}</div></div>`;
    }).join('');
    const isFav = S.favs.includes(d.num);
    lab.innerHTML = `
      <div class="lab-groups">${groups}</div>
      <div class="lab-now">
        <button type="button" class="lab-icon" data-action="design-prev" title="Design anterior ( [ )" aria-label="Design anterior">${M.icon('chevronLeft')}</button>
        <div class="lab-title"><b>${d.num} · ${M.esc(d.name)}</b><span>${M.esc(d.blurb)}</span></div>
        <button type="button" class="lab-icon" data-action="design-next" title="Próximo design ( ] )" aria-label="Próximo design">${M.icon('chevronRight')}</button>
        <button type="button" class="lab-icon lab-fav${isFav ? ' is-on' : ''}" data-action="fav" aria-pressed="${isFav}" title="${isFav ? 'Remover dos favoritos' : 'Marcar como favorito'}" aria-label="Favorito">${M.icon('heart')}</button>
      </div>
      <div class="lab-right">
        <label class="lab-select"><span>Nota</span><select data-change="note" aria-label="Nota de exemplo">${M.NOTES.map((n) => `<option value="${n.id}"${n.id === S.note ? ' selected' : ''}>${M.esc(n.title)}</option>`).join('')}</select></label>
        <button type="button" class="lab-icon" data-action="lab-toggle" title="Esconder barra" aria-label="Esconder barra">${M.icon('chevronUp')}</button>
      </div>
      <button type="button" class="lab-show" data-action="lab-toggle" title="Mostrar barra de designs">${M.icon('chevronDown')} Designs</button>`;
  };

  render();
})(window.M = window.M || {});
