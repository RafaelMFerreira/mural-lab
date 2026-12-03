/* Grupo A · Padrão — inspirados em Notion, Obsidian e Craft.
   Compartilham a classe .g-standard (leitura em sans, tabelas/listas convencionais). */
(function (M) {
  const P = M.P, esc = M.esc;

  /* 1 · Página Notion -------------------------------------------------------- */
  M.design({
    num: 1, id: 'notion', group: 'standard',
    name: 'Página Notion',
    blurb: 'Capa, ícone, propriedades da nota e sumário em “linhas” na borda direita. Ações raras vão para o menu ···.',
    layout: (c) => `
      <div class="nt-frame">
        <header class="nt-bar">
          ${P.crumbs(c)}
          <div class="nt-actions">
            ${P.btn(c, 'edit', { text: true })}
            ${P.btn(c, 'comments', { badge: true })}
            ${P.btn(c, 'details')}
            ${P.btn(c, 'theme')}
            ${P.menu(c, { extra: ['zoom', 'audio', 'full', 'aside', 'finish'] })}
            ${P.btn(c, 'close')}
          </div>
        </header>
        <div class="nt-scroll" data-scroll="main">
          <div class="nt-cover" aria-hidden="true"></div>
          <div class="nt-page">
            <div class="nt-icon" aria-hidden="true">${esc(c.note.title[0])}</div>
            <h1 class="nt-title">${esc(c.note.title)}</h1>
            ${P.subtitle(c)}
            ${P.props(c)}
            ${P.body(c)}
          </div>
        </div>
        ${P.toc(c, { title: '', cls: 'nt-mini' })}
        ${P.panel(c, 'nt-panel')}
      </div>`,
  });

  /* 2 · Side peek ------------------------------------------------------------- */
  M.design({
    num: 2, id: 'peek', group: 'standard',
    mount: (root, c) => {
      const pill = root.querySelector('.pk-current'), sheet = root.querySelector('.pk-sheet');
      if (c.state.panel !== 'toc' || !pill || !sheet) return null;
      const base = root.querySelector('.pk-panel').getBoundingClientRect();
      const r = pill.getBoundingClientRect();
      Object.assign(sheet.style, { top: `${r.bottom - base.top + 6}px`, left: `${r.left - base.left}px`, right: 'auto', width: `${Math.min(r.width, 420)}px` });
      return null;
    },
    name: 'Side peek',
    blurb: 'A nota abre ancorada à direita, com o mural ainda visível. Navega entre notas sem fechar; seção atual sempre no topo.',
    layout: (c) => {
      const { prev, next } = P.neighbors(c);
      return `
      <aside class="pk-panel">
        <header class="pk-bar">
          ${P.btn(c, 'close', { label: 'Fechar painel' })}
          ${P.btn(c, 'full', { label: c.state.full ? 'Voltar ao painel' : 'Abrir como página' })}
          <span class="sep"></span>
          ${P.noteBtn(prev, 'chevronUp', 'Nota anterior')}${P.noteBtn(next, 'chevronDown', 'Próxima nota')}
          <span class="pk-spacer"></span>
          ${P.btn(c, 'edit', { text: true })}
          ${P.btn(c, 'comments', { badge: true })}
          ${P.menu(c, { extra: ['zoom', 'theme', 'audio', 'details', 'aside', 'finish'] })}
        </header>
        <div class="pk-scroll" data-scroll="main">
          <div class="pk-head">
            ${P.tape(c)}
            ${P.subtitle(c)}
            ${P.meta(c)}
          </div>
          ${c.toc.length ? `<button type="button" class="pk-current" data-action="panel" data-panel="toc" aria-label="Ir para seção">${M.icon('list', 14)}${P.currentLabel(c)}${M.icon('chevronDown', 14)}</button>` : ''}
          ${P.body(c, 'pk-body')}
        </div>
        ${P.panel(c, 'pk-sheet')}
      </aside>`;
    },
  });

  /* 3 · Obsidian -------------------------------------------------------------- */
  const groupBy = (list, key) => list.reduce((acc, n) => ((acc[n[key]] = acc[n[key]] || []).push(n), acc), {});
  const obsRight = (c) => {
    const tab = c.state.panel || (c.toc.length ? 'toc' : 'details');
    const tabs = [['toc', 'list', 'Sumário'], ['backlinks', 'link', 'Menções'], ['details', 'info', 'Propriedades'], ['comments', 'message', 'Comentários']];
    const backlinks = M.NOTES.filter((n) => n.id !== c.note.id && n.category === c.note.category);
    const content = tab === 'backlinks'
      ? `<div class="ob-backlinks"><div class="ob-small">${backlinks.length} notas na mesma categoria</div>${backlinks.map((n) => `<button type="button" class="ob-file" data-action="note" data-note="${n.id}">${M.icon('file', 14)}<span>${esc(n.title)}</span></button>`).join('')}</div>`
      : P.panelContent(c, tab);
    return `<aside class="ob-right"><div class="ob-tabs" role="tablist">${tabs.map(([k, ic, label]) => `<button type="button" role="tab" class="btn${tab === k ? ' is-active' : ''}" aria-selected="${tab === k}" data-action="panel" data-panel="${k}" title="${label}" aria-label="${label}">${M.icon(ic)}</button>`).join('')}</div><div class="ob-right-title">${tabs.find((t) => t[0] === tab)[2]}</div><div class="ob-right-body">${content}</div></aside>`;
  };
  M.design({
    num: 3, id: 'obsidian', group: 'standard',
    name: 'Obsidian',
    blurb: 'Explorador de notas à esquerda, abas, painel direito com sumário/menções/propriedades e barra de status.',
    actions: {
      // abas do painel direito só selecionam (clicar na ativa não volta ao Sumário)
      panel: (el, c, api) => { api.state.panel = el.dataset.panel || null; api.state.menu = false; api.render(); },
      // <details> nativo: guarda o estado para sobreviver a re-renders
      'props-toggle': (el, c) => { c.view.propsClosed = el.parentElement.open; },
    },
    layout: (c) => {
      const folders = groupBy(M.NOTES, 'category');
      const tabs = [c.note, ...M.NOTES.filter((n) => n.id !== c.note.id).slice(0, 2)];
      return `
      <div class="ob-frame">
        <nav class="ob-ribbon" aria-label="Atalhos">
          ${['file', 'search', 'grid', 'bookmark'].map((i, k) => `<button type="button" class="btn${k === 0 ? ' is-active' : ''}" data-action="mock" data-label="${['Arquivos', 'Buscar', 'Grafo', 'Favoritos'][k]}" title="${['Arquivos', 'Buscar', 'Grafo', 'Favoritos'][k]}" aria-label="${['Arquivos', 'Buscar', 'Grafo', 'Favoritos'][k]}">${M.icon(i)}</button>`).join('')}
          <span class="ob-ribbon-spacer"></span>
          ${P.btn(c, 'theme')}
        </nav>
        <nav class="ob-explorer" aria-label="Notas">
          <div class="ob-vault">MurALL</div>
          ${Object.entries(folders).map(([cat, notes]) => `<div class="ob-folder"><div class="ob-folder-name">${M.icon('chevronDown', 12)}${esc(cat)}</div>${notes.map((n) => `<button type="button" class="ob-file${n.id === c.note.id ? ' is-active' : ''}" data-action="note" data-note="${n.id}"${n.id === c.note.id ? ' aria-current="page"' : ''}>${M.icon('file', 14)}<span>${esc(n.title)}</span></button>`).join('')}</div>`).join('')}
        </nav>
        <section class="ob-main">
          <div class="ob-tabbar">
            ${tabs.map((n, i) => `<div class="ob-tab${i === 0 ? ' is-active' : ''}"><button type="button"${i === 0 ? ' aria-current="page"' : ''} data-action="note" data-note="${n.id}">${esc(n.title)}</button>${i === 0 ? `<button type="button" class="btn ob-tab-x" data-action="note" data-note="${tabs[1].id}" title="Fechar aba" aria-label="Fechar aba">${M.icon('x', 12)}</button>` : ''}</div>`).join('')}
          </div>
          <div class="ob-viewbar">
            ${P.crumbs(c, { cls: 'ob-crumbs' })}
            <div class="ob-view-actions">${P.btn(c, 'edit', { label: 'Modo edição' })}${P.btn(c, 'full')}${P.menu(c, { extra: ['zoom', 'audio', 'aside'] })}</div>
          </div>
          <div class="ob-scroll" data-scroll="main">
            <div class="ob-doc">
              <h1 class="ob-title">${esc(c.note.title)}</h1>
              ${P.subtitle(c)}
              <details class="ob-props"${c.view.propsClosed ? '' : ' open'}><summary data-action="props-toggle">${M.icon('chevronDown', 12)}Propriedades</summary>${P.props(c)}</details>
              ${P.body(c)}
            </div>
          </div>
        </section>
        ${obsRight(c)}
        <footer class="ob-status">
          <span>${c.stats.words} palavras</span><span>${c.stats.chars} caracteres</span><span>${c.stats.minutes} min de leitura</span>
          <span class="ob-status-spacer"></span>
          ${P.zoom(c)}
          ${P.btn(c, 'finish', { text: true })}
        </footer>
      </div>`;
    },
  });

  /* 4 · Craft ----------------------------------------------------------------- */
  const sectionTitle = (s, c) => (s.heading ? s.heading.text : c.note.title);
  M.design({
    num: 4, id: 'craft', group: 'standard',
    name: 'Craft · seções em cartões',
    blurb: 'Cada seção é um cartão recolhível; trilho de pontos à esquerda; ações agrupadas em uma pílula e “Editar” flutuante.',
    actions: {
      section: (el, c, api) => {
        const col = (c.view.collapsed = c.view.collapsed || {});
        col[el.dataset.sid] = !col[el.dataset.sid];
        api.render();
      },
      'collapse-all': (el, c, api) => {
        const all = c.sections.every((s) => c.view.collapsed && c.view.collapsed[s.id]);
        c.view.collapsed = all ? {} : Object.fromEntries(c.sections.map((s) => [s.id, true]));
        api.render();
      },
    },
    goto: (root, id, c, api) => {
      if (c.view.collapsed && c.view.collapsed[id]) { c.view.collapsed[id] = false; api.render(); }
      api.scrollTo(id);
    },
    layout: (c) => {
      const col = c.view.collapsed || {};
      const allCollapsed = c.sections.every((s) => col[s.id]);
      const multi = c.sections.length > 1;
      return `
      <div class="cr-frame">
        <header class="cr-top">
          ${P.crumbs(c, { title: false })}
          <div class="cr-pill">${P.btns(c, ['zoom', '|', 'theme', 'audio', 'full', '|', 'comments', 'details'])}</div>
          ${P.btn(c, 'close')}
        </header>
        <div class="cr-body${c.toc.length ? '' : ' no-rail'}">
          ${c.toc.length ? `<nav class="cr-rail" aria-label="Sumário">${c.sections.filter((s) => s.heading).map((s) => `<a href="#${s.id}" class="cr-dot" data-action="goto" data-target="${s.id}" data-toc-target="${s.id}"><span class="cr-dot-mark"></span><span class="cr-dot-label">${esc(s.heading.text)}</span></a>`).join('')}</nav>` : ''}
          <div class="cr-scroll" data-scroll="main">
            <div class="cr-doc">
              <header class="cr-head">
                ${P.tape(c, 'cr-tape')}
                ${P.subtitle(c)}
                <div class="cr-head-row">${P.meta(c)}${multi ? `<button type="button" class="btn cr-toggle-all" data-action="collapse-all">${M.icon(allCollapsed ? 'chevronDown' : 'chevronUp', 14)}<span class="btn-text">${allCollapsed ? 'Expandir tudo' : 'Recolher tudo'}</span></button>` : ''}</div>
              </header>
              ${c.sections.map((s) => `
                ${s.lead ? `<div class="cr-lead note-body">${M.renderBlocks(s.lead)}</div>` : ''}
                <section class="cr-card${col[s.id] ? ' is-collapsed' : ''}">
                  ${multi ? `<button type="button" class="cr-card-head" data-action="section" data-sid="${s.id}" aria-expanded="${!col[s.id]}"${s.heading ? ` id="${s.id}" data-heading="${s.id}"` : ''}><span class="cr-card-title">${esc(sectionTitle(s, c))}</span><span class="cr-card-count">${s.blocks.length} ${s.blocks.length === 1 ? 'bloco' : 'blocos'}</span>${M.icon('chevronDown', 16)}</button>` : ''}
                  <div class="cr-card-body note-body">${M.renderBlocks(s.blocks)}</div>
                </section>`).join('')}
            </div>
          </div>
        </div>
        <div class="cr-fab">${P.menu(c, { up: true, extra: ['aside'] })}${P.editBtn(c)}${P.finishBtn(c, 'btn-primary')}</div>
        ${P.panel(c, 'cr-panel')}
      </div>`;
    },
  });
})(window.M);
