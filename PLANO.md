# Laboratório de layouts — modal de leitura do MurALL

## 1. Crítica inicial do design atual (estilo Impeccable)

| # | Problema | Por que deixa a tela "solta" |
|---|----------|------------------------------|
| 1 | Botões **Detalhes / Comentários / Ao lado** flutuam **fora** do modal | Parecem um widget separado; o olho não os associa à nota |
| 2 | Toolbar do topo: 7 ícones pequenos, sem rótulo, sem agrupamento | Zoom "100%" (raro) ocupa o mesmo peso de "Fechar" (frequente) |
| 3 | Rodapé com "Mais" na extrema esquerda e ações na extrema direita | Faixa vazia grande; ações primárias longe do conteúdo |
| 4 | "Nesta nota" sem contêiner, destaque em bloco cheio | Bloco pesado compete com o texto; seções visíveis viram uma mancha |
| 5 | Hierarquia tipográfica: rótulos de seção ~9px caixa-alta vs. corpo manuscrito | Saltos de escala grandes; rótulos quase ilegíveis |
| 6 | Metadados (data, tags, categoria) escondidos | O leitor perde contexto ao abrir a nota |
| 7 | Conteúdo rola por baixo do rodapé sem fade | Corte abrupto do texto |

### Direção Impeccable aplicada
- **Modo: Read** — o leitor veio entender a nota. O "mundo" MurALL (fitas, papel, manuscrito, cor da nota) é dono da **moldura**
  (título, trilhos, cabeçalhos, tabelas, código); a **coluna de leitura** fica calma: medida 60–75ch, contraste real, hierarquia clara.
- **Wayfinding sempre intacto**: o leitor sabe onde está (sumário/progresso) e para onde ir — em todos os 12 designs.
- **Craft floor** aplicado nas variações: nada de barra lateral colorida em caixa arredondada (usar tinta/borda inteira),
  nada de emoji/unicode como ícone (SVG único), contraste ≥4.5:1, foco de teclado visível, scrollbar/seleção temáticas,
  uma única animação marcante por design, mais espaço acima do título do que abaixo.
- **Refinamento preserva** (grupo B mantém identidade); **redesign substitui** (grupos A e C trocam o chassi, nunca o conteúdo).
- Os rótulos "1. TABELAS" são conteúdo do usuário (mantidos na réplica); nas variações viram títulos de seção legíveis.

## 2. Arquitetura (reuso máximo)

Sem build, scripts clássicos (abre via `file://` ou servidor local).

```
index.html            switcher + palco + backdrop do mural
css/base.css          tokens, reset, switcher, backdrop, estilo-base dos BLOCOS (via variáveis)
css/original.css      réplica (controle)
css/notion.css        grupo A  (4)
css/reiter.css        grupo B  (4)
css/creative.css      grupo C  (4)
js/icons.js           ícones SVG
js/data.js            5 notas dos prints, como blocos estruturados
js/blocks.js          render de blocos + sumário + seções (compartilhado por TODOS os designs)
js/parts.js           peças de interface compartilhadas (toolbar, sumário, título-fita, menu, painéis…)
js/designs/*.js       cada design = layout(ctx) montado com as peças + hooks opcionais (mount/goto)
js/app.js             estado, delegação de eventos (data-action), scroll-spy, tema, zoom, atalhos
```

- **Conteúdo único**: todos os designs renderizam os mesmos blocos; só mudam o "chassi" e as variáveis CSS.
- **Ações únicas**: qualquer botão usa `data-action="…"`, tratado uma vez no `app.js`.
- **Estado compartilhado**: checklist marcado, acordeão aberto, tema e zoom persistem ao trocar de design.

## 3. Os 13 designs

| # | Grupo | Nome | Ideia central |
|---|-------|------|---------------|
| 0 | Controle | Original | Réplica dos prints |
| 1 | Padrão | Página Notion | Capa, propriedades, sumário em "linhas" na borda, menu ··· |
| 2 | Padrão | Side peek | Painel ancorado à direita, mural visível, navegação entre notas |
| 3 | Padrão | Obsidian | Explorador, abas, painel direito (sumário/backlinks/propriedades), barra de status |
| 4 | Padrão | Craft | Seções em cartões recolhíveis, trilho de sumário à esquerda |
| 5 | Re-iteração | Original refinado | Mesmo esqueleto, toolbar agrupada, trilho lateral interno, metadados |
| 6 | Re-iteração | Caderno | Papel pautado, margem, abas-índice saindo da borda |
| 7 | Re-iteração | Cabeçalho fixo | Cabeçalho que encolhe + sumário em chips horizontais |
| 8 | Re-iteração | Painel unificado | Sumário/Detalhes/Comentários em um painel só, com ações no rodapé dele |
| 9 | Criativo | Colagem | Seções viram papéis colados num quadro de cortiça; clique foca |
| 10 | Criativo | Modo foco | Uma seção por vez, linha do tempo de progresso, ← → |
| 11 | Criativo | Dock + régua | Sem chrome: dock flutuante, régua de seções, comentários na margem |
| 12 | Criativo | Livro aberto | Página dupla paginada, fita-marcador, virar página |

## 4. Ordem de implementação (uma feature por vez, cada uma revisada com `/code-review medium`)

1. Fundação + Original (controle)
2. Grupo Padrão (1–4)
3. Grupo Re-iterações (5–8)
4. Grupo Criativos (9–12)
5. `/code-review high` + crítica final
