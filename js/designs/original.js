/* 0 · Original — réplica do modal atual (controle). */
(function (M) {
  const P = M.P;
  M.design({
    num: 0, id: 'original', group: 'control',
    name: 'Original',
    blurb: 'Réplica dos prints atuais: toolbar no topo, sumário à direita, botões flutuando fora do modal.',
    layout: (c) => `
      <div class="o-frame">
        <section class="o-modal">
          <header class="o-top">${P.btns(c, ['zoom', 'theme', 'audio', 'full', 'close'], { size: 14 })}</header>
          <div class="o-scroll" data-scroll="main">
            <div class="o-grid${c.toc.length ? '' : ' no-toc'}">
              <div class="o-main">${P.tape(c)}${P.subtitle(c)}${P.body(c)}</div>
              ${c.toc.length ? `<aside class="o-toc">${P.toc(c)}</aside>` : ''}
            </div>
          </div>
          <footer class="o-foot">
            ${P.menu(c, { up: true, align: 'left', text: true, cls: 'o-more' })}
            <span class="o-spacer"></span>
            ${P.finishBtn(c, 'o-finish')}${P.editBtn(c, 'o-edit')}
          </footer>
        </section>
        <div class="o-side">${['details', 'comments', 'aside'].map((k) => P.btn(c, k, { text: true, cls: 'o-side-btn' })).join('')}</div>
        ${P.panel(c, 'o-panel')}
      </div>`,
  });
})(window.M);
