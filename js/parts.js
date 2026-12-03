/* Peças de interface compartilhadas. Todo design monta seu "chassi" com estas peças,
   e toda ação é um data-action tratado em um só lugar (app.js). */
(function (M) {
  const esc = M.esc;
  const val = (v, ctx) => (typeof v === 'function' ? v(ctx) : v);

  /* Catálogo único de ações: ícone, rótulo, estado ativo. */
  const A = {
    'zoom-out': { icon: 'zoomOut', label: 'Diminuir zoom' },
    'zoom-in': { icon: 'zoomIn', label: 'Aumentar zoom' },
    theme: { icon: (c) => (c.theme === 'dark' ? 'sun' : 'moon'), label: (c) => (c.theme === 'dark' ? 'Tema claro' : 'Tema escuro') },
    audio: { icon: 'headphones', label: (c) => (c.state.audio ? 'Parar leitura' : 'Ouvir nota'), active: (c) => c.state.audio },
    full: { icon: (c) => (c.state.full ? 'minimize' : 'maximize'), label: (c) => (c.state.full ? 'Sair da tela cheia' : 'Tela cheia') },
    close: { icon: 'x', label: 'Fechar' },
    details: { action: 'panel', panel: 'details', icon: 'info', label: 'Detalhes', active: (c) => c.state.panel === 'details' },
    comments: { action: 'panel', panel: 'comments', icon: 'message', label: 'Comentários', active: (c) => c.state.panel === 'comments', badge: () => M.COMMENTS.length },
    toc: { action: 'panel', panel: 'toc', icon: 'list', label: 'Sumário', active: (c) => c.state.panel === 'toc' },
    'panel-close': { action: 'panel', panel: '', icon: 'x', label: 'Fechar painel' },
    aside: { icon: 'plus', label: 'Ao lado' },
    menu: { icon: 'more', label: 'Mais', active: (c) => c.state.menu },
    finish: { icon: 'squareCheck', label: (c) => (c.finished ? 'Finalizada' : 'Finalizar'), active: (c) => c.finished },
    edit: { icon: 'pencil', label: 'Editar' },
    duplicate: { action: 'mock', icon: 'copy', label: 'Duplicar nota' },
    link: { action: 'mock', icon: 'link', label: 'Copiar link' },
    move: { action: 'mock', icon: 'folder', label: 'Mover para…' },
    pin: { action: 'mock', icon: 'pin', label: 'Fixar no mural' },
  };
  M.ACTIONS = A;

  const P = {};

  /* Botão genérico a partir do catálogo. opts: text (mostra rótulo), cls, size, label (sobrescreve) */
  P.btn = (ctx, key, opts = {}) => {
    const a = A[key];
    const label = opts.label || val(a.label, ctx);
    const active = a.active && a.active(ctx);
    const badge = opts.badge && a.badge ? `<span class="badge">${a.badge(ctx)}</span>` : '';
    return `<button type="button" class="btn ${opts.cls || ''}${active ? ' is-active' : ''}" data-action="${a.action || key}"${a.panel !== undefined ? ` data-panel="${a.panel}"` : ''}${a.action === 'mock' ? ` data-label="${esc(label)}"` : ''}${a.active ? ` aria-pressed="${!!active}"` : ''} title="${esc(label)}" aria-label="${esc(label)}">${M.icon(val(a.icon, ctx), opts.size || 16)}${opts.text ? `<span class="btn-text">${esc(label)}</span>` : ''}${badge}</button>`;
  };
  P.btns = (ctx, keys, opts) => keys.map((k) => (k === '|' ? '<span class="sep" aria-hidden="true"></span>' : k === 'zoom' ? P.zoom(ctx, opts) : P.btn(ctx, k, opts))).join('');

  P.zoom = (ctx, opts = {}) =>
    `<span class="zoom-group">${P.btn(ctx, 'zoom-out', { ...opts, text: false })}<button type="button" class="zoom-label" data-action="zoom-reset" title="Restaurar 100%" data-zoom-label>${Math.round(ctx.state.zoom * 100)}%</button>${P.btn(ctx, 'zoom-in', { ...opts, text: false })}</span>`;

  /* Menu "Mais": ações da nota + extras que o design escondeu da tela. */
  P.menu = (ctx, { extra = [], up = false, align = 'right', text = false, cls = '' } = {}) => {
    const keys = [...extra, ...(extra.length ? ['|'] : []), 'duplicate', 'move', 'pin', 'link'];
    const items = keys.map((k) => (k === '|' ? '<hr>' : k === 'zoom' ? `<div class="menu-zoom"><span>Zoom</span>${P.zoom(ctx)}</div>` : P.btn(ctx, k, { text: true, cls: 'menu-item' }))).join('');
    return `<div class="menu-wrap">${P.btn(ctx, 'menu', { text, cls })}${ctx.state.menu ? `<div class="menu ${up ? 'up' : 'down'} ${align}" role="menu">${items}</div>` : ''}</div>`;
  };

  P.tape = (ctx, cls = '') => `<h1 class="tape ${cls}"><span>${esc(ctx.note.title)}</span></h1>`;
  P.subtitle = (ctx) => (ctx.note.subtitle ? `<p class="note-subtitle">${esc(ctx.note.subtitle)}</p>` : '');

  P.body = (ctx, cls = '') => `<article class="note-body ${cls}">${M.renderBlocks(ctx.note.blocks)}</article>`;

  /* Sumário. Cada link é alvo do scroll-spy via data-toc-target. */
  P.toc = (ctx, { title = 'Nesta nota', cls = '' } = {}) =>
    ctx.toc.length
      ? `<nav class="toc ${cls}" aria-label="Sumário da nota">${title ? `<div class="toc-title">${esc(title)}</div>` : ''}<ol class="toc-list">${ctx.toc
          .map((t) => `<li><a href="#${t.id}" class="toc-link lvl-${t.level}" data-action="goto" data-target="${t.id}" data-toc-target="${t.id}">${esc(t.text)}</a></li>`)
          .join('')}</ol></nav>`
      : '';

  P.tags = (ctx) => ctx.note.tags.map((t) => `<span class="chip">${M.icon('tag', 12)}${esc(t)}</span>`).join('');

  /* Linha de metadados compacta */
  P.meta = (ctx, { cls = '' } = {}) => {
    const n = ctx.note;
    return `<div class="meta ${cls}"><span class="meta-item">${M.icon('folder', 13)}${esc(n.category)} / ${esc(n.folder)}</span><span class="meta-item">${M.icon('calendar', 13)}${esc(n.created)}</span><span class="meta-item">${M.icon('clock', 13)}${ctx.stats.minutes} min de leitura</span>${P.tags(ctx)}</div>`;
  };

  /* Propriedades estilo banco de dados (Notion) */
  P.props = (ctx) => {
    const n = ctx.note;
    const row = (icon, k, v) => `<div class="prop"><span class="prop-k">${M.icon(icon, 14)}${k}</span><span class="prop-v">${v}</span></div>`;
    return `<div class="props">${row('folder', 'Categoria', `${esc(n.category)} / ${esc(n.folder)}`)}${row('calendar', 'Criada em', esc(n.created))}${n.due ? row('clock', 'Prazo', esc(n.due)) : ''}${row('tag', 'Tags', P.tags(ctx))}${row('squareCheck', 'Status', `<span class="status ${ctx.finished ? 'is-done' : ''}">${ctx.finished ? 'Finalizada' : 'Em andamento'}</span>`)}</div>`;
  };

  P.details = (ctx) => {
    const n = ctx.note, s = ctx.stats;
    const rows = [['Mural', n.board], ['Categoria', `${n.category} / ${n.folder}`], ['Criada em', n.created], ['Atualizada', n.updated], ['Prazo', n.due || '—'], ['Palavras', s.words], ['Leitura', `${s.minutes} min`]];
    return `<dl class="details">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}<div><dt>Tags</dt><dd class="details-tags">${P.tags(ctx)}</dd></div></dl>`;
  };

  P.comments = () =>
    `<div class="comments">${M.COMMENTS.map((c) => `<div class="comment"><div class="comment-head"><span class="avatar" aria-hidden="true">${esc(c.who[0])}</span><b>${esc(c.who)}</b><span class="comment-when">${esc(c.when)}</span></div><p>${esc(c.text)}</p></div>`).join('')}<form class="comment-form" data-action="comment"><input type="text" placeholder="Escreva um comentário…" aria-label="Novo comentário"><button type="submit" class="btn btn-solid">Enviar</button></form></div>`;

  P.panelContent = (ctx, kind) =>
    kind === 'details' ? P.details(ctx) : kind === 'comments' ? P.comments(ctx) : kind === 'toc' ? P.toc(ctx, { title: '' }) || '<p class="empty">Esta nota não tem seções.</p>' : '';

  P.panelTitle = { details: 'Detalhes', comments: 'Comentários', toc: 'Sumário' };

  /* Painel flutuante genérico (usado quando o design não tem lugar próprio para o painel) */
  P.panel = (ctx, cls = '') =>
    ctx.state.panel
      ? `<aside class="panel ${cls}" aria-label="${P.panelTitle[ctx.state.panel]}"><header class="panel-head"><b>${P.panelTitle[ctx.state.panel]}</b>${P.btn(ctx, 'panel-close', { cls: 'panel-close' })}</header><div class="panel-body">${P.panelContent(ctx, ctx.state.panel)}</div></aside>`
      : '';

  /* Trilha de navegação: Categoria › Pasta › Título */
  P.crumbs = (ctx, { cls = '', title = true } = {}) => {
    const n = ctx.note;
    return `<nav class="crumbs ${cls}" aria-label="Local da nota"><span>${M.icon('folder', 14)}${esc(n.category)}</span>${M.icon('chevronRight', 12)}<span>${esc(n.folder)}</span>${title ? `${M.icon('chevronRight', 12)}<b>${esc(n.title)}</b>` : ''}</nav>`;
  };

  /* Nota anterior/seguinte (navegação entre notas) */
  P.neighbors = (ctx) => {
    const i = M.NOTES.findIndex((n) => n.id === ctx.note.id), L = M.NOTES.length;
    return { prev: M.NOTES[(i - 1 + L) % L], next: M.NOTES[(i + 1) % L] };
  };
  P.noteBtn = (note, icon, label, cls = '') =>
    `<button type="button" class="btn ${cls}" data-action="note" data-note="${note.id}" title="${esc(label)}: ${esc(note.title)}" aria-label="${esc(label)}: ${esc(note.title)}">${M.icon(icon)}</button>`;

  /* Marcadores de seção para o scroll-spy (ex.: mostrar só a seção atual) */
  P.currentLabel = (ctx, cls = '') =>
    `<span class="current-label ${cls}">${ctx.toc.map((t) => `<span data-toc-target="${t.id}">${esc(t.text)}</span>`).join('')}</span>`;

  /* Fio de progresso de leitura (usa --progress do scroll-spy) */
  P.progress = (cls = '') => `<div class="progress ${cls}" aria-hidden="true"><span></span></div>`;

  /* Aceleradores de estudo: aparecem só quando a nota tem diálogo/conjugações */
  P.studyTools = (ctx, cls = '') => {
    const blocksOf = (t) => ctx.note._all.filter((b) => b.t === t);
    const tool = (t, key, on, off, icon) => {
      const bs = blocksOf(t);
      if (!bs.length) return '';
      const all = bs.every((b) => b[key].every((x) => x.open));
      return `<button type="button" class="btn study-btn" data-action="expand-all" data-kind="${t}" aria-pressed="${all}">${M.icon(icon, 14)}<span class="btn-text">${all ? off : on}</span></button>`;
    };
    const html = tool('dialogue', 'lines', 'Mostrar traduções', 'Ocultar traduções', 'eye') + tool('verbs', 'items', 'Expandir todas', 'Recolher todas', 'layers');
    return html ? `<div class="study-tools ${cls}">${html}</div>` : '';
  };

  /* Fechamento da nota: marca de fim + finalizar + próxima nota */
  P.endMark = (ctx, cls = '') => {
    const { next } = P.neighbors(ctx);
    return `<footer class="end-mark ${cls}"><span class="end-tape">fim</span><span class="end-meta">Atualizada ${esc(ctx.note.updated)} · ${ctx.stats.words} palavras</span><div class="end-actions">${P.btn(ctx, 'finish', { text: true, cls: 'btn-finish' })}<button type="button" class="btn" data-action="note" data-note="${next.id}"><span class="btn-text">Próxima: ${esc(next.title)}</span>${M.icon('arrowRight', 14)}</button></div></footer>`;
  };

  P.statusChip = (ctx) => `<span class="status ${ctx.finished ? 'is-done' : ''}">${M.icon(ctx.finished ? 'check' : 'clock', 12)}${ctx.finished ? 'Finalizada' : 'Em andamento'}</span>`;

  P.editBtn = (ctx, cls = '') => P.btn(ctx, 'edit', { text: true, cls: `btn-edit ${cls}` });
  P.finishBtn = (ctx, cls = '') => P.btn(ctx, 'finish', { text: true, cls: `btn-finish ${cls}` });

  M.P = P;

  /* Registro de designs */
  M.DESIGNS = [];
  M.GROUPS = {
    control: 'Controle',
    standard: 'Padrão · Notion/Obsidian',
    reiter: 'Re-iterações',
    creative: 'Criativos',
  };
  M.design = (d) => {
    M.DESIGNS.push(d);
    M.DESIGNS.sort((a, b) => a.num - b.num);
  };
})(window.M = window.M || {});
