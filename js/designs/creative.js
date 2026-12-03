/* Grupo C · Criativos — fora da caixa, mas com wayfinding intacto. */
(function (M) {
  const P = M.P, esc = M.esc;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sectionTitle = (s, c) => (s.heading ? s.heading.text : c.note.title);
  const indexOfSection = (c, id) => c.sections.findIndex((s) => s.id === id || (s.lead || []).some((b) => b.id === id));

  /* 9 · Colagem ----------------------------------------------------------------- */
  const piece = (s, i, c, big = false) => `
    <article class="cl-piece${big ? ' is-big' : ''}" style="--r:${[-1.6, 1.1, -0.6, 1.8, -1.2, 0.7][i % 6]}deg;--t:${[-6, 8, -3, 5][i % 4]}deg">
      <span class="cl-washi" aria-hidden="true"></span>
      ${big ? '' : `<button type="button" class="cl-zoom" data-action="piece" data-sid="${s.id}" title="Ampliar “${esc(sectionTitle(s, c))}”" aria-label="Ampliar “${esc(sectionTitle(s, c))}”">${M.icon('focus', 16)}</button>`}
      <div class="note-body">${big ? M.renderSection(s).replace(/ id="[^"]+"| data-heading="[^"]+"/g, '') : M.renderSection(s)}</div>
    </article>`;
  const pieceStep = (c, api, d) => {
    const i = indexOfSection(c, c.view.focus);
    c.view.focus = c.sections[clamp(i + d, 0, c.sections.length - 1)].id;
    c.view.anim = true;
    api.render();
  };
  M.design({
    num: 9, id: 'collage', group: 'creative',
    name: 'Colagem',
    blurb: 'Cada seção é um papel colado num quadro de cortiça. Os papéis são o próprio sumário; clique em ampliar para ler um de perto.',
    actions: {
      piece: (el, c, api) => { c.view.focus = el.dataset.sid; c.view.anim = true; api.render(); },
      'piece-close': (el, c, api) => { c.view.focus = null; api.render(); },
      'piece-step': (el, c, api) => pieceStep(c, api, +el.dataset.d),
    },
    mount: (root, c) => {
      c.view.anim = false; // anima só na transição, não em re-renders (tema, zoom…)
      if (!c.view.focus) return null;
      // ampliação é modal: o quadro por trás fica inerte e o foco vai para a ampliação
      root.querySelectorAll('.cl-board, .cl-controls, .cl-postit').forEach((el) => { el.inert = true; });
      const target = root.querySelector('.cl-focus-bar .btn');
      if (target && !root.querySelector('.cl-focus').contains(document.activeElement)) target.focus({ preventScroll: true });
      return null;
    },
    onKey: (e, c, api) => {
      if (!c.view.focus) return false;
      if (e.key === 'Escape') { c.view.focus = null; api.render(); return true; }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { pieceStep(c, api, e.key === 'ArrowRight' ? 1 : -1); return true; }
      return false;
    },
    layout: (c) => {
      const fi = c.view.focus ? indexOfSection(c, c.view.focus) : -1;
      const single = c.sections.length === 1;
      return `
      <div class="cl-frame">
        <div class="cl-board" data-scroll="main">
          <header class="cl-head">
            <div class="cl-title">${P.tape(c, 'cl-tape')}${P.subtitle(c)}<div class="cl-meta">${P.statusChip(c)}${P.meta(c)}</div>${P.studyTools(c)}</div>
          </header>
          <div class="cl-grid${single ? ' is-single' : ''}">${c.sections.map((s, i) => piece(s, i, c)).join('')}</div>
          <div class="cl-end">${P.endMark(c)}</div>
        </div>
        <aside class="cl-controls" aria-label="Ações da nota">
          <div class="cl-row">${P.btns(c, ['zoom'])}</div>
          <div class="cl-row">${P.btns(c, ['theme', 'audio', 'full', 'details', 'comments'])}</div>
          <div class="cl-row">${P.menu(c, { extra: ['aside'] })}${P.editBtn(c, 'btn-quiet')}${P.btn(c, 'close')}</div>
          <div class="cl-row">${P.finishBtn(c, 'btn-primary cl-finish')}</div>
        </aside>
        ${P.panel(c, 'postit cl-postit')}
        ${fi >= 0 ? `
          <div class="cl-focus" role="dialog" aria-modal="true" aria-label="${esc(sectionTitle(c.sections[fi], c))}">
            <button type="button" class="cl-focus-bg" data-action="piece-close" aria-label="Fechar ampliação" tabindex="-1"></button>
            <button type="button" class="cl-step prev" data-action="piece-step" data-d="-1" ${fi === 0 ? 'disabled' : ''} aria-label="Seção anterior">${M.icon('chevronLeft', 22)}</button>
            ${piece(c.sections[fi], fi, c, true).replace('cl-piece is-big', `cl-piece is-big${c.view.anim ? ' is-entering' : ''}`)}
            <button type="button" class="cl-step next" data-action="piece-step" data-d="1" ${fi === c.sections.length - 1 ? 'disabled' : ''} aria-label="Próxima seção">${M.icon('chevronRight', 22)}</button>
            <div class="cl-focus-bar"><span>${fi + 1} / ${c.sections.length}</span><button type="button" class="btn" data-action="piece-close">${M.icon('x', 14)}<span class="btn-text">Voltar ao quadro</span></button></div>
          </div>` : ''}
      </div>`;
    },
  });

  /* 10 · Modo foco -------------------------------------------------------------- */
  const focusGo = (c, api, i) => {
    const n = clamp(i, 0, c.sections.length - 1);
    c.view.dir = n >= (c.view.i || 0) ? 1 : -1;
    c.view.i = n;
    c.view.anim = true;
    api.render();
  };
  M.design({
    num: 10, id: 'focus', group: 'creative',
    name: 'Modo foco',
    blurb: 'Uma seção por vez, em letra grande. Linha do tempo de seções no topo, ← → para avançar e “Ver tudo” para voltar à leitura contínua.',
    actions: {
      slide: (el, c, api) => focusGo(c, api, +el.dataset.i),
      'slide-step': (el, c, api) => focusGo(c, api, (c.view.i || 0) + +el.dataset.d),
      'focus-all': (el, c, api) => { c.view.all = !c.view.all; api.render(); },
    },
    goto: (root, id, c, api) => {
      if (c.view.all) return api.scrollTo(id);
      focusGo(c, api, indexOfSection(c, id));
    },
    mount: (root, c) => { c.view.anim = false; return null; },
    onKey: (e, c, api) => {
      if (c.view.all) return false;
      if (['ArrowRight', 'PageDown', 'j'].includes(e.key)) { focusGo(c, api, (c.view.i || 0) + 1); return true; }
      if (['ArrowLeft', 'PageUp', 'k'].includes(e.key)) { focusGo(c, api, (c.view.i || 0) - 1); return true; }
      return false;
    },
    layout: (c) => {
      const n = c.sections.length, i = clamp(c.view.i || 0, 0, n - 1), s = c.sections[i];
      const all = !!c.view.all;
      const prev = c.sections[i - 1], next = c.sections[i + 1];
      return `
      <div class="fc-frame">
        <header class="fc-top">
          <div class="fc-id">${P.tape(c, 'fc-tape')}</div>
          <nav class="fc-timeline" aria-label="Seções">
            ${c.sections.map((x, k) => `<button type="button" class="fc-seg${k < i ? ' is-done' : ''}${k === i && !all ? ' is-current' : ''}" data-action="slide" data-i="${k}" title="${esc(sectionTitle(x, c))}" aria-label="${k + 1}. ${esc(sectionTitle(x, c))}"${k === i ? ' aria-current="step"' : ''}><span></span></button>`).join('')}
          </nav>
          <div class="fc-tools">
            <button type="button" class="btn${all ? ' is-active' : ''}" data-action="focus-all" aria-pressed="${all}">${M.icon(all ? 'focus' : 'list', 16)}<span class="btn-text">${all ? 'Modo foco' : 'Ver tudo'}</span></button>
            ${P.btn(c, 'theme')}
            ${P.menu(c, { extra: ['zoom', 'audio', 'full', 'details', 'comments', 'aside'] })}
            ${P.btn(c, 'close')}
          </div>
        </header>
        ${all ? `
          <div class="fc-scroll" data-scroll="main"><div class="fc-col">${P.subtitle(c)}${P.studyTools(c)}${P.body(c)}${P.endMark(c)}</div></div>` : `
          <div class="fc-scroll" data-scroll="main">
            <section class="fc-slide${c.view.anim ? ' is-entering' : ''}${c.view.dir === -1 ? ' from-left' : ''}" aria-live="polite">
              <div class="fc-count">${i + 1} <span>/ ${n}</span></div>
              <h2 class="fc-heading">${esc(sectionTitle(s, c))}</h2>
              ${i === 0 ? P.subtitle(c) + P.studyTools(c) : ''}
              <div class="note-body">${M.renderSection(s, { withHeading: false })}</div>
              ${i === n - 1 ? P.endMark(c) : ''}
            </section>
          </div>
          <footer class="fc-nav">
            ${prev ? `<button type="button" class="fc-navbtn" data-action="slide-step" data-d="-1">${M.icon('arrowLeft', 16)}<span><small>Anterior</small>${esc(sectionTitle(prev, c))}</span></button>` : '<span></span>'}
            <span class="fc-hint">use ← →</span>
            ${next ? `<button type="button" class="fc-navbtn next" data-action="slide-step" data-d="1"><span><small>Próxima</small>${esc(sectionTitle(next, c))}</span>${M.icon('arrowRight', 16)}</button>` : `${P.finishBtn(c, 'btn-primary')}`}
          </footer>`}
        ${P.panel(c, 'fc-panel')}
      </div>`;
    },
  });

  /* 11 · Dock + régua ------------------------------------------------------------ */
  M.design({
    num: 11, id: 'dock', group: 'creative',
    name: 'Dock + régua',
    blurb: 'Sem moldura: a folha flutua. Todas as ações num dock no rodapé, régua de seções na lateral e comentários escritos na margem.',
    mount: (root) => {
      const sc = root.querySelector('[data-scroll="main"]');
      const ticks = [...root.querySelectorAll('.dk-tick')];
      if (!sc || !ticks.length) return null;
      const place = () => {
        const total = sc.scrollHeight, base = sc.getBoundingClientRect().top - sc.scrollTop;
        ticks.forEach((t) => {
          const h = sc.querySelector(`[data-heading="${t.dataset.target}"]`);
          if (h) t.style.top = `${((h.getBoundingClientRect().top - base) / total) * 100}%`;
        });
      };
      place();
      const ro = new ResizeObserver(place);
      ro.observe(sc.firstElementChild);
      return () => ro.disconnect();
    },
    layout: (c) => {
      const margin = c.state.panel === 'comments';
      return `
      <div class="dk-frame">
        ${c.toc.length ? `<nav class="dk-ruler" aria-label="Sumário"><span class="dk-fill" aria-hidden="true"></span>${c.toc.map((t) => `<a href="#${t.id}" class="dk-tick lvl-${t.level}" data-action="goto" data-target="${t.id}" data-toc-target="${t.id}"><span class="dk-tip">${esc(t.text)}</span></a>`).join('')}</nav>` : `<div class="dk-ruler is-plain" aria-hidden="true"><span class="dk-fill"></span></div>`}
        <div class="dk-scroll" data-scroll="main">
          <div class="dk-stage${margin ? ' has-margin' : ''}">
            <article class="dk-paper">
              ${P.tape(c)}
              ${P.subtitle(c)}
              <div class="dk-meta">${P.statusChip(c)}${P.meta(c)}</div>
              ${P.studyTools(c)}
              ${P.body(c)}
              ${P.endMark(c)}
            </article>
            ${margin ? `<aside class="dk-margin" aria-label="Comentários">${M.COMMENTS.map((m, i) => `<div class="dk-note" style="--r:${i % 2 ? 1.5 : -1.2}deg"><b>${esc(m.who)}</b> · <span>${esc(m.when)}</span><p>${esc(m.text)}</p></div>`).join('')}<form class="comment-form dk-form" data-action="comment"><input type="text" placeholder="Anotar na margem…" aria-label="Novo comentário"><button type="submit" class="btn btn-solid">${M.icon('plus', 14)}</button></form></aside>` : ''}
          </div>
        </div>
        <div class="dk-dock" role="toolbar" aria-label="Ações da nota">
          ${P.zoom(c)}<span class="sep"></span>
          ${P.btns(c, ['theme', 'audio', 'full'])}<span class="sep"></span>
          ${P.btns(c, ['details', 'comments', 'aside'], { badge: true })}<span class="sep"></span>
          ${P.menu(c, { up: true, align: 'right' })}
          ${P.editBtn(c, 'btn-quiet')}${P.finishBtn(c, 'btn-primary')}
          <span class="sep"></span>${P.btn(c, 'close')}
        </div>
        ${c.state.panel && !margin ? P.panel(c, 'dk-pop') : ''}
      </div>`;
    },
  });

  /* 12 · Livro aberto ------------------------------------------------------------ */
  const GAP = 72;
  M.design({
    num: 12, id: 'book', group: 'creative',
    name: 'Livro aberto',
    blurb: 'A nota é diagramada em página dupla. Vire as páginas com ← → ou pelas bordas; o sumário da 1ª página mostra o número de cada seção.',
    actions: {
      'page-step': (el, c, api) => api.book && api.book.go((c.view.page || 0) + +el.dataset.d),
    },
    goto: (root, id, c, api) => api.book && api.book.goHeading(id),
    onKey: (e, c, api) => {
      if (!api.book) return false;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { api.book.go((c.view.page || 0) + 1); return true; }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { api.book.go((c.view.page || 0) - 1); return true; }
      return false;
    },
    mount: (root, c, api) => {
      const vp = root.querySelector('.bk-viewport'), flow = root.querySelector('.bk-flow');
      const label = root.querySelector('.bk-pages'), seek = root.querySelector('.bk-seek');
      const prev = root.querySelector('.bk-turn.prev'), next = root.querySelector('.bk-turn.next');
      let spreads = 1, colW = 0, W = 0, cols = 2;
      const pageOf = (el) => Math.max(0, Math.floor((el.getBoundingClientRect().left - flow.getBoundingClientRect().left + 1) / (colW + GAP)));
      const markCurrent = () => {
        const p = c.view.page || 0;
        // "onde estou": a 1ª seção que começa nesta página dupla; senão, a última iniciada antes dela
        let cur = null, before = null;
        root.querySelectorAll('.bk-flow [data-heading]').forEach((h) => {
          const sp = Math.floor(pageOf(h) / cols);
          if (sp === p && !cur) cur = h.dataset.heading;
          if (sp < p) before = h.dataset.heading;
        });
        cur = cur || before;
        root.querySelectorAll('[data-toc-target]').forEach((t) => t.classList.toggle('is-current', t.dataset.tocTarget === cur));
        S.current = cur;
      };
      const S = api.state;
      const go = (i, animate = true) => {
        c.view.page = clamp(i, 0, spreads - 1);
        flow.style.transition = animate ? '' : 'none';
        flow.style.transform = `translateX(${-c.view.page * (W + GAP)}px)`;
        const first = c.view.page * cols + 1, total = spreads * cols;
        label.textContent = cols === 1 ? `Página ${first} de ${total}` : `Páginas ${first}–${first + 1} de ${total}`;
        seek.max = spreads - 1; seek.value = c.view.page;
        prev.disabled = c.view.page === 0; next.disabled = c.view.page === spreads - 1;
        root.style.setProperty('--progress', spreads > 1 ? c.view.page / (spreads - 1) : 1);
        markCurrent();
      };
      const layout = () => {
        if (!flow.isConnected) return;
        W = vp.clientWidth;
        cols = W < 620 ? 1 : 2; // celular: uma página por vez
        colW = (W - GAP * (cols - 1)) / cols;
        root.classList.toggle('is-single-page', cols === 1);
        flow.style.columnWidth = `${colW}px`;
        flow.style.columnGap = `${GAP}px`;
        flow.style.height = `${vp.clientHeight}px`;
        spreads = Math.max(1, Math.ceil((flow.scrollWidth + GAP) / (W + GAP)));
        root.querySelectorAll('.bk-pn').forEach((pn) => {
          const h = flow.querySelector(`[data-heading="${pn.dataset.for}"]`);
          if (h) pn.textContent = pageOf(h) + 1;
        });
        go(c.view.page || 0, false);
      };
      api.book = {
        go,
        goHeading: (id) => {
          const h = flow.querySelector(`[data-heading="${id}"]`);
          if (h) go(Math.floor(pageOf(h) / cols));
        },
      };
      const onSeek = () => go(+seek.value);
      // abrir conjugação/tradução muda a altura do texto: re-pagina mantendo a página
      const onToggle = (e) => { if (e.target.closest('[data-action="bubble"], [data-action="verb"]')) requestAnimationFrame(layout); };
      seek.addEventListener('input', onSeek);
      flow.addEventListener('click', onToggle);
      const ro = new ResizeObserver(layout);
      ro.observe(vp);
      layout();
      if (document.fonts) document.fonts.ready.then(layout);
      return () => { ro.disconnect(); seek.removeEventListener('input', onSeek); flow.removeEventListener('click', onToggle); api.book = null; };
    },
    layout: (c) => `
      <div class="bk-frame">
        <header class="bk-top">
          ${P.crumbs(c, { title: false })}
          <div class="bk-tools">${P.btns(c, ['zoom', '|', 'theme', 'audio', 'full'])}${P.menu(c, { extra: ['details', 'comments', 'aside'] })}<span class="sep"></span>${P.btn(c, 'close')}</div>
        </header>
        <div class="bk-spread">
          <button type="button" class="bk-turn prev" data-action="page-step" data-d="-1" aria-label="Página anterior">${M.icon('chevronLeft', 22)}</button>
          <div class="bk-book">
            <span class="bk-ribbon" aria-hidden="true"></span>
            <div class="bk-viewport">
              <div class="bk-flow note-body">
                <div class="bk-cover">
                  ${P.tape(c, 'bk-tape')}
                  ${P.subtitle(c)}
                  <div class="bk-meta">${P.statusChip(c)}${P.meta(c)}</div>
                  ${c.toc.length ? `<nav class="bk-toc" aria-label="Sumário"><div class="bk-toc-title">Sumário</div>${c.toc.map((t) => `<a href="#${t.id}" class="bk-toc-item lvl-${t.level}" data-action="goto" data-target="${t.id}" data-toc-target="${t.id}"><span>${esc(t.text)}</span><i aria-hidden="true"></i><span class="bk-pn" data-for="${t.id}"></span></a>`).join('')}</nav>` : ''}
                  ${P.studyTools(c)}
                </div>
                ${M.renderBlocks(c.note.blocks)}
                ${P.endMark(c)}
              </div>
            </div>
          </div>
          <button type="button" class="bk-turn next" data-action="page-step" data-d="1" aria-label="Próxima página">${M.icon('chevronRight', 22)}</button>
        </div>
        <footer class="bk-foot">
          <span class="bk-pages" aria-live="polite"></span>
          <input type="range" class="bk-seek" min="0" max="0" value="0" aria-label="Ir para página">
          <div class="bk-actions">${P.editBtn(c, 'btn-quiet')}${P.finishBtn(c, 'btn-primary')}</div>
        </footer>
        ${P.panel(c, 'bk-panel')}
      </div>`,
  });
})(window.M);
