# Crítica final (Impeccable · Avaliação A) — designs 1–12

> Feita no navegador, com o desktop em 1116×891 e o celular em 375×812. Para cada design olhei uma nota escura e uma clara, com medições por script: caracteres por linha, escala dos títulos, contraste e elementos cortados.
> ⚠️ O detector automático do Impeccable não rodou, porque o launcher foi bloqueado. Esta crítica é só a análise de design.

## Ranking

Critérios do P1 do original (marcados ✓ ou ✗ na tabela):

- **2 zonas:** ações em no máximo 2 zonas.
- **≤75ch:** linhas de no máximo 75 caracteres.
- **Seção ≥ corpo:** título de seção maior ou igual ao corpo do texto.
- **Editar discreto:** "Editar" não é o elemento mais forte.
- **Nada fora da folha:** nada flutuando fora da folha.

| # | Design | Nielsen /40 | 2 zonas | ≤75ch | Seção ≥ corpo | Editar discreto | Nada fora da folha |
|---|---|---|---|---|---|---|---|
| 1 | **7 · Cabeçalho fixo** | 33 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 2 | **5 · Original refinado** | 32 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 3 | **8 · Painel unificado** | 32 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 4 | 2 · Side peek | 30 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 5 | 1 · Página Notion | 29 | ✓ | ✗ (80) | ✓ | ✓ | ✓ |
| 6 | 3 · Obsidian | 28 | ✗ (5) | ✓ | ✓ | ✓ | ✓ |
| 7 | 6 · Caderno | 28 | ✗ (3) | ✓ | ✓ | ✓ | ✗ |
| 8 | 4 · Craft | 27 | ✓ | ✓ | ✓ | ✓ após correção | ~ |
| 9 | 10 · Modo foco | 27 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 10 | 11 · Dock + régua | 27 | ✓ | ✓ | ✓ | ✓ | ✗ (régua) |
| 11 | 12 · Livro aberto | 24 → ~28 após correção | ✓ | ✓ | ✓ | ✓ | ✓ |
| 12 | 9 · Colagem | 22 | ✓ | ✓ após correção | ✓ | ✓ | ✓ |

**Top 3 recomendado:**

1. **7 · Cabeçalho fixo.** É o mais "amarrado": a fita, as ações e o sumário em chips ficam numa faixa só que nunca some.
2. **5 · Original refinado.** É a evolução mais segura: você reconhece a própria tela, agora sem as pontas soltas.
3. **8 · Painel unificado.** É o melhor para quem usa muito Detalhes e Comentários.

Os destaques fora do top 3:

- **2:** o melhor do grupo padrão, mas perde a identidade do MurALL.
- **12:** o mais bonito.
- **9:** o mais criativo, mas também o mais "solto" por natureza.

## Defeitos encontrados e o que foi feito

| ID | Prioridade | Onde | Problema | Status |
|---|---|---|---|---|
| F1 | P1 | 5 · celular | "Finalizar" cortado no rodapé | Corrigido: em telas ≤520px, Mais e Editar ficam só com ícone |
| F2 | P1 | 12 | Página em branco e lista de verbos cortada (bloco com `overflow` virava "monolítico" nas colunas) | Corrigido: a lista agora quebra entre as páginas (iku: de 6 para 4 páginas) |
| F3 | P1 | 12 · celular | O caminho da pasta ficava por baixo do zoom; Editar e Finalizar saíam da tela | Corrigido: o caminho é cortado, o zoom some e a barra de páginas vira só texto |
| F4 | P2 | 12 | Código cortado na coluna | Corrigido: o código quebra a linha |
| F5 | P2 | todos | A seta do balão caía sozinha numa linha; o texto do lado B ficava alinhado à direita | Corrigido: o balão virou grade (texto \| seta) e o texto fica sempre à esquerda |
| F6 | P2 | 2 | O sumário abria longe do botão; "Mais" se empilhava sobre o painel | Corrigido: o sumário abre logo abaixo da pílula, e abrir "Mais" fecha os painéis flutuantes (vale para todos os designs) |
| F7 | P2 | 1–4 · tema claro | O cinza `--ink-3` dava 3,67–4,12:1 | Corrigido: `#6b6963` (cerca de 5:1) |
| F8 | P2 | 6 | As abas do índice caíam para 2,34:1 | Corrigido: mínimo de 5,45:1 |
| F9 | P2 | 7 | Texto cinza sobre o cabeçalho tingido | Corrigido: usa `--ink-2` (11:1 medido) |
| F10 | P2 | 4 | "Editar" preto sólido era o elemento mais forte | Corrigido: Editar ficou discreto e Finalizar passou a ser o destaque |
| F11 | P2 | 9 | Linha de 96 caracteres; no celular os controles cobriam cerca de 22% da tela | Corrigido: medida de 64ch e controles numa faixa de 50px. **A ordem de leitura em colunas continua igual** |
| F12 | P2 | 11 | Marcadores da régua quase invisíveis | Melhorado: 3px e mais contraste. A régua continua fora da folha |
| F13 | P2 | 1 | Alvos de 10px na mini-régua | Corrigido: 24px de altura |
| F14 | P3 | todos | `.b-mini` com 9px e `.b-code-lang` com 10px | Corrigido: os dois com 11px |
| F15 | P3 | 3 | Painel "sem seções" vazio | Corrigido: abre em Propriedades |
| — | — | 2 e 11 · celular | Botões fora da tela | Corrigido: no Side peek some "Abrir como página"; no dock somem zoom, áudio, tela cheia e "ao lado" |
| F16 | P3 | 10 | Editar, Detalhes e Comentários só aparecem em "Mais" | Mantido de propósito (foco) |
| F17 / F18 | P3 | 9 / 7 | Controles visíveis sob a ampliação; anel de foco amarelo sobre o botão amarelo | Não alterado |
