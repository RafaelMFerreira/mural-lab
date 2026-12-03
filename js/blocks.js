/* Render de blocos compartilhado por TODOS os designs + utilitários de nota (sumário, seções, estatísticas). */
(function (M) {
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
  const strip = (html) => String(html).replace(/<[^>]+>/g, ' ');
  M.esc = esc;

  /* ---------- normalização: ids de títulos + índice de blocos interativos ---------- */
  M.prepareNote = (note) => {
    if (note._ready) return note;
    // registro plano: blocos interativos aninhados em listas também ganham índice (data-b)
    const all = [];
    const visit = (it) => { if (it && typeof it === 'object') { (it.blocks || []).forEach(walk); (it.children || []).forEach(visit); } };
    const walk = (b) => { b._i = all.push(b) - 1; (b.items || []).forEach(visit); };
    note.blocks.forEach(walk);
    note._all = all;
    let h = 0;
    note.blocks.forEach((b) => {
      if (b.t === 'h1' || b.t === 'h2' || b.t === 'label') {
        b.id = `${note.id}-s${h++}`;
        b.level = b.t === 'label' ? 2 : 1;
        if (b.toc === undefined) b.toc = true;
      }
    });
    note._ready = true;
    return note;
  };

  /* Sumário: títulos marcados como toc. Só é exibido com 2+ entradas. */
  M.tocOf = (note) => {
    const items = note.blocks.filter((b) => b.id && b.toc).map((b) => ({ id: b.id, text: b.text, level: b.level }));
    return items.length >= 2 ? items : [];
  };

  /* Seções: corta nos títulos do nível mais profundo do sumário; títulos de nível superior
     viram "abertura" da seção seguinte. Sem sumário → uma seção com tudo. */
  M.sectionsOf = (note) => {
    const toc = M.tocOf(note);
    if (!toc.length) return [{ id: `${note.id}-all`, heading: null, blocks: note.blocks }];
    const deepest = Math.max(...toc.map((t) => t.level));
    const sections = [];
    let cur = { id: `${note.id}-intro`, heading: null, blocks: [] };
    note.blocks.forEach((b) => {
      if (b.id && b.toc && b.level === deepest) {
        if (cur.heading || cur.blocks.length) sections.push(cur);
        cur = { id: b.id, heading: b, blocks: [] };
      } else cur.blocks.push(b);
    });
    sections.push(cur);
    // seção de abertura só com títulos (ex.: "O que temos?") é anexada à seguinte
    if (sections.length > 1 && !sections[0].heading && sections[0].blocks.every((b) => b.id)) {
      const [intro, next] = sections.splice(0, 2);
      sections.unshift({ ...next, lead: intro.blocks });
    }
    return sections;
  };

  M.textOf = (note) => {
    const text = [note.title];
    const walk = (b) => {
      if (b.text) text.push(b.text);
      if (b.html) text.push(strip(b.html));
      if (b.code) text.push(b.code);
      (b.items || []).forEach((it) => {
        if (typeof it === 'string') return text.push(it);
        ['text', 'html', 'jp', 'pt', 'use', 'title'].forEach((k) => it[k] && text.push(strip(it[k])));
        (it.examples || []).forEach((e) => text.push(strip(e.jp), strip(e.pt)));
        (it.children || []).forEach(walk);
        (it.blocks || []).forEach(walk);
      });
      (b.lines || []).forEach((l) => text.push(l.jp, l.pt));
      (b.rows || []).forEach((r) => text.push(r.join(' ')));
    };
    note.blocks.forEach(walk);
    return text.join(' ').replace(/\s+/g, ' ');
  };

  M.statsOf = (note) => {
    const all = M.textOf(note);
    const words = (all.match(/[\p{L}\p{N}]+/gu) || []).length;
    return { words, chars: all.replace(/\s+/g, '').length, minutes: Math.max(1, Math.round(words / 200)) };
  };

  /* ---------- realce de código (leve, para SQL/PowerShell/bash) ---------- */
  const TOKENS = /('(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)*\b)|(\b(?:INSERT|INTO|VALUES|SELECT|FROM|WHERE|UPDATE|SET|DELETE|AND|OR)\b)|((?:^|\s)--?[A-Za-z][\w-]*)|(\b[a-zA-Z_]\w*(?=\())/g;
  const CLS = ['str', 'num', 'kw', 'flag', 'fn'];
  const highlight = (code) => {
    let out = '', last = 0, m;
    TOKENS.lastIndex = 0;
    while ((m = TOKENS.exec(code))) {
      out += esc(code.slice(last, m.index));
      const g = m.slice(1).findIndex((x) => x !== undefined);
      out += `<span class="tk-${CLS[g]}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + esc(code.slice(last));
  };

  /* ---------- renderizadores ---------- */
  const chev = () => M.icon('chevronRight', 14);
  const heading = (tag, cls) => (b) => `<${tag} class="${cls}" id="${b.id}" data-heading="${b.id}">${esc(b.text)}</${tag}>`;

  const olItems = (items, prefix, start0) =>
    items.map((it, i) => {
      const n = prefix ? `${prefix}.${start0 ? i : i + 1}` : `${i + 1}`;
      const kids = it.children ? `<ol class="b-ol b-ol-sub">${olItems(it.children, n, it.start0)}</ol>` : '';
      const extra = it.blocks ? M.renderBlocks(it.blocks) : '';
      return `<li><span class="b-num">${n}.</span><div class="b-li">${it.html}${extra}${kids}</div></li>`;
    }).join('');

  const R = {
    h1: heading('h2', 'b-h1'),
    h2: heading('h2', 'b-h2'),
    label: heading('h3', 'b-label'),
    p: (b) => `<p class="b-p">${b.html}</p>`,
    divider: () => '<hr class="b-hr">',
    quote: (b) => `<blockquote class="b-quote">${b.html}</blockquote>`,
    callout: (b) => `<div class="b-callout">${M.icon('info', 18)}<div>${b.html}</div></div>`,
    symbols: (b) => `<div class="b-symbols">${b.items.map((s) => `<span>${esc(s)}</span>`).join('')}</div>`,
    table: (b) => `<div class="b-table-wrap"><table class="b-table"><thead><tr>${b.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows
      .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
    checklist: (b) => `<ul class="b-check">${b.items.map((it, i) => `<li><button type="button" class="b-check-item${it.done ? ' is-done' : ''}" role="checkbox" aria-checked="${it.done}" data-action="check" data-b="${b._i}" data-i="${i}"><span class="b-box">${M.icon('check', 14)}</span><span class="b-check-text">${esc(it.text)}</span></button></li>`).join('')}</ul>`,
    ol: (b) => `<ol class="b-ol">${olItems(b.items, '', false)}</ol>`,
    ul: (b) => `<ul class="b-ul">${b.items.map((t) => `<li>${t}</li>`).join('')}</ul>`,
    code: (b) => `<div class="b-code"><div class="b-code-bar"><span class="b-code-lang">${esc(b.lang || '')}</span><button type="button" class="b-code-copy" data-action="copy" title="Copiar código" aria-label="Copiar código">${M.icon('copy', 14)}</button></div><pre><code>${highlight(b.code)}</code></pre></div>`,
    cards: (b) => `<div class="b-cards">${b.items.map((c) => `<div class="b-card" data-color="${c.color}"><div class="b-card-title">${esc(c.title)}</div><div class="b-card-text">${esc(c.text)}</div></div>`).join('')}</div>`,
    dialogue: (b) => `<div class="b-dialogue">${b.lines.map((l, i) => `<div class="b-line side-${l.s}"><div class="b-who">${esc(b.people[l.s])}</div><button type="button" class="b-bubble${l.open ? ' is-open' : ''}" data-action="bubble" data-b="${b._i}" data-i="${i}" aria-expanded="${!!l.open}" title="Mostrar tradução"><span class="b-jp">${esc(l.jp)}</span><span class="b-tr">${esc(l.pt)}</span><span class="b-chev">${chev()}</span></button></div>`).join('')}</div>`,
    verbs: (b) => `<div class="b-verbs">${b.items.map((v, i) => `<div class="b-verb${v.open ? ' is-open' : ''}"><button type="button" class="b-verb-head" data-action="verb" data-b="${b._i}" data-i="${i}" aria-expanded="${!!v.open}"><span class="b-verb-jp">${esc(v.jp)}</span><span class="b-verb-tags">${esc(v.tags)}</span><span class="b-chev">${chev()}</span></button><div class="b-verb-body"><div class="b-mini">Uso</div><p>${v.use}</p>${v.examples.length ? `<div class="b-mini">Exemplos</div><ol class="b-examples">${v.examples.map((e) => `<li><div class="b-jp">${e.jp}</div><div class="b-ex-pt">${e.pt}</div></li>`).join('')}</ol>` : ''}</div></div>`).join('')}</div>`,
  };

  M.renderBlock = (b) => (R[b.t] ? R[b.t](b) : '');
  M.renderBlocks = (blocks) => blocks.map(M.renderBlock).join('');
  M.renderSection = (s, { withHeading = true } = {}) =>
    (s.lead ? M.renderBlocks(s.lead) : '') + (withHeading && s.heading ? M.renderBlock(s.heading) : '') + M.renderBlocks(s.blocks);
})(window.M = window.M || {});
