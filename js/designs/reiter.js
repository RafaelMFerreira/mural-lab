/* Grupo B · Re-iterações — mantêm a identidade (fita, papel, manuscrito) e atacam os achados
   da crítica Impeccable: ações em ≤ 2 zonas, medida de leitura, escala tipográfica, fechamento da nota. */
(function (M) {
  const P = M.P, esc = M.esc;
  const readingTools = ['zoom', 'theme', 'audio'];

  /* 5 · Original refinado ----------------------------------------------------- */
  M.design({
    num: 5, id: 'refined', group: 'reiter',
    name: 'Original refinado',
    blurb: 'Mesmo esqueleto, sem pontas soltas: ferramentas agrupadas, botões laterais no rodapé, sumário com marcador de fita e painéis no lugar do sumário.',
    layout: (c) => {
      const side = c.state.panel
        ? `<div class="rf-panel"><div class="panel-head"><b>${P.panelTitle[c.state.panel]}</b>${P.btn(c, 'panel-close')}</div>${P.panelContent(c, c.state.panel)}</div>`
        : P.toc(c);
      const hasSide = !!(c.state.panel || c.toc.length);
      return `
      <div class="rf-frame">
        <section class="rf-sheet">
          <header class="rf-top">
            <div class="rf-mini" aria-hidden="true"><span>${esc(c.note.title)}</span></div>
            <div class="rf-tools">${P.btns(c, ['zoom', '|', 'theme', 'audio'])}<span class="sep"></span>${P.btns(c, ['full', 'close'])}</div>
            ${P.progress('rf-progress')}
          </header>
          <div class="rf-scroll" data-scroll="main">
            <div class="rf-grid${hasSide ? '' : ' no-side'}">
              <div class="rf-main">
                ${P.tape(c)}
                ${P.subtitle(c)}
                <div class="rf-meta">${P.statusChip(c)}${P.meta(c)}</div>
                ${P.studyTools(c)}
                ${P.body(c)}
                ${P.endMark(c)}
              </div>
              ${hasSide ? `<aside class="rf-side">${side}</aside>` : ''}
            </div>
          </div>
          <footer class="rf-foot">
            <div class="rf-group">${P.btn(c, 'details', { text: true })}${P.btn(c, 'comments', { text: true, badge: true })}${P.btn(c, 'aside', { text: true, label: 'Abrir ao lado' })}</div>
            <span class="rf-spacer"></span>
            ${P.menu(c, { up: true, text: true })}
            ${P.editBtn(c, 'btn-quiet')}
            ${P.finishBtn(c, 'btn-primary')}
          </footer>
        </section>
      </div>`;
    },
  });

  /* 6 · Caderno ---------------------------------------------------------------- */
  M.design({
    num: 6, id: 'notebook', group: 'reiter',
    name: 'Caderno',
    blurb: 'Papel pautado com margem e espiral. Seções viram abas-índice saindo da borda; detalhes e comentários são abas no topo da folha.',
    layout: (c) => `
      <div class="nb-frame">
        <div class="nb-toptabs" role="toolbar" aria-label="Painéis da nota">
          ${['details', 'comments'].map((k) => P.btn(c, k, { text: true, badge: k === 'comments', cls: 'nb-toptab' })).join('')}
          ${P.btn(c, 'aside', { text: true, label: 'Abrir ao lado', cls: 'nb-toptab' })}
        </div>
        <div class="nb-book">
          <div class="nb-spiral" aria-hidden="true"></div>
          <section class="nb-page">
            <header class="nb-top">
              ${P.crumbs(c, { title: false })}
              <div class="nb-tools">${P.btns(c, [...readingTools, 'full'])}${P.menu(c)}<span class="sep"></span>${P.btn(c, 'close')}</div>
            </header>
            <div class="nb-scroll" data-scroll="main">
              <div class="nb-paper">
                ${P.tape(c)}
                ${P.subtitle(c)}
                <div class="nb-meta">${P.statusChip(c)}${P.meta(c)}</div>
                ${P.studyTools(c)}
                ${P.body(c)}
                ${P.endMark(c)}
              </div>
            </div>
            <div class="nb-stamps">${P.editBtn(c, 'btn-quiet')}${P.finishBtn(c, 'btn-primary')}</div>
            ${P.panel(c, 'postit nb-postit')}
          </section>
          ${c.toc.length ? `<nav class="nb-index" aria-label="Sumário">${c.toc.map((t, i) => `<a href="#${t.id}" class="nb-tab lvl-${t.level}" style="--i:${i}" data-action="goto" data-target="${t.id}" data-toc-target="${t.id}"><span>${esc(t.text)}</span></a>`).join('')}</nav>` : ''}
        </div>
      </div>`,
  });

  /* 7 · Cabeçalho fixo --------------------------------------------------------- */
  M.design({
    num: 7, id: 'masthead', group: 'reiter',
    name: 'Cabeçalho fixo',
    blurb: 'A fita mora no cabeçalho e encolhe ao rolar. Sumário vira trilha de chips horizontal; uma coluna só, sem rodapé.',
    mount: (root) => {
      // mantém o chip atual visível dentro da trilha horizontal
      const strip = root.querySelector('.mh-chips');
      if (!strip) return null;
      let last = null;
      const follow = () => {
        const cur = strip.querySelector('.is-current');
        if (!cur || cur === last) return;
        last = cur;
        strip.scrollTo({ left: cur.offsetLeft - strip.clientWidth / 2 + cur.offsetWidth / 2, behavior: 'smooth' });
      };
      // reage quando o scroll-spy troca .is-current (o evento de scroll chega antes dessa troca)
      const mo = new MutationObserver(follow);
      mo.observe(strip, { subtree: true, attributes: true, attributeFilter: ['class'] });
      requestAnimationFrame(follow);
      return () => mo.disconnect();
    },
    layout: (c) => `
      <div class="mh-frame">
        <section class="mh-sheet">
          <header class="mh-head">
            <div class="mh-row">
              <div class="mh-id">${P.tape(c, 'mh-tape')}<div class="mh-sub">${P.subtitle(c)}<div class="mh-meta">${P.statusChip(c)}${P.meta(c)}</div></div></div>
              <div class="mh-actions">
                ${P.btn(c, 'comments', { badge: true })}${P.btn(c, 'details')}
                ${P.menu(c, { extra: ['zoom', 'theme', 'audio', 'full', 'aside'] })}
                ${P.editBtn(c, 'btn-quiet')}
                ${P.finishBtn(c, 'btn-primary')}
                <span class="sep"></span>${P.btn(c, 'close')}
              </div>
            </div>
            ${c.toc.length || P.studyTools(c) ? `<div class="mh-row2">
              ${c.toc.length ? `<nav class="mh-chips" aria-label="Sumário">${c.toc.map((t) => `<a href="#${t.id}" class="mh-chip lvl-${t.level}" data-action="goto" data-target="${t.id}" data-toc-target="${t.id}">${esc(t.text)}</a>`).join('')}</nav>` : '<span></span>'}
              ${P.studyTools(c)}
            </div>` : ''}
            ${P.progress('mh-progress')}
          </header>
          <div class="mh-scroll" data-scroll="main">
            <div class="mh-col">${P.body(c)}${P.endMark(c)}</div>
          </div>
          ${P.panel(c, 'mh-panel')}
        </section>
      </div>`,
  });

  /* 8 · Painel unificado ------------------------------------------------------- */
  const UN_TABS = [['toc', 'list', 'Sumário'], ['details', 'info', 'Detalhes'], ['comments', 'message', 'Comentários']];
  M.design({
    num: 8, id: 'unified', group: 'reiter',
    name: 'Painel unificado',
    blurb: 'Fita no cabeçalho; Sumário, Detalhes e Comentários num único painel com abas, e as ações da nota no pé desse painel.',
    actions: {
      // neste design "Detalhes"/"Comentários" são abas do painel lateral
      panel: (el, c, api) => {
        const tab = el.dataset.panel || 'toc';
        c.view.closed = c.view.tab === tab && !c.view.closed ? true : false;
        c.view.tab = tab;
        api.render();
      },
      'side-toggle': (el, c, api) => { c.view.closed = !c.view.closed; api.render(); },
      'un-tab': (el, c, api) => { c.view.tab = el.dataset.panel; api.render(); },
    },
    // Esc fecha o painel antes de fechar a nota (como nos outros designs)
    onKey: (e, c, api) => {
      if (e.key !== 'Escape' || c.view.closed || api.state.full) return false;
      c.view.closed = true; api.render(); return true;
    },
    layout: (c) => {
      const tab = c.view.tab || (c.toc.length ? 'toc' : 'details');
      // em telas estreitas o painel vira folha inferior: começa fechado para não cobrir o texto
      if (c.view.closed === undefined) c.view.closed = matchMedia('(max-width: 900px)').matches;
      const closed = !!c.view.closed;
      const tabs = UN_TABS.filter(([k]) => k !== 'toc' || c.toc.length);
      return `
      <div class="un-frame">
        <header class="un-head">
          <div class="un-id">${P.tape(c, 'un-tape')}${P.statusChip(c)}</div>
          <div class="un-tools">
            ${P.menu(c, { extra: ['zoom', 'theme', 'audio', 'aside'] })}
            ${P.btn(c, 'full')}
            <button type="button" class="btn${closed ? '' : ' is-active'}" data-action="side-toggle" aria-pressed="${!closed}" title="${closed ? 'Mostrar painel' : 'Esconder painel'}" aria-label="${closed ? 'Mostrar painel' : 'Esconder painel'}">${M.icon('panelRight')}</button>
            <span class="sep"></span>${P.btn(c, 'close')}
          </div>
          ${P.progress('un-progress')}
        </header>
        <div class="un-body${closed ? ' is-closed' : ''}">
          <div class="un-scroll" data-scroll="main">
            <div class="un-col">${P.subtitle(c)}${P.meta(c, { cls: 'un-meta' })}${P.studyTools(c)}${P.body(c)}${P.endMark(c)}</div>
          </div>
          <aside class="un-side" aria-label="Painel da nota"${closed ? ' hidden' : ''}>
            <div class="un-tabs" role="tablist">${tabs.map(([k, ic, label]) => `<button type="button" role="tab" class="un-tab${tab === k ? ' is-active' : ''}" aria-selected="${tab === k}" data-action="un-tab" data-panel="${k}">${M.icon(ic, 14)}<span>${label}</span>${k === 'comments' ? `<span class="badge">${M.COMMENTS.length}</span>` : ''}</button>`).join('')}</div>
            <div class="un-tabbody">${P.panelContent(c, tab)}</div>
            <div class="un-actions">${P.editBtn(c, 'btn-quiet')}${P.finishBtn(c, 'btn-primary')}</div>
          </aside>
        </div>
      </div>`;
    },
  });
})(window.M);
