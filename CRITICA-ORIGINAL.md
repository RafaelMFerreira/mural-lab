# Crítica Impeccable — design 0 · Original

> ⚠️ DEGRADED: detector determinístico indisponível (launcher recusado pelo classificador de permissões).
> Avaliação A (design) e B (medições no navegador) rodaram como subagentes isolados.

**Modo:** Read · **Nielsen:** 25/40 (Aceitável) · **Carga cognitiva:** alta (5 falhas no checklist)

## Por que parece "solto"
1. Ações em **4 zonas** (topo-direita, rodapé-esquerda, rodapé-direita, fora do modal) + sumário como 5º foco.
2. **Eixos desalinhados**: fita x=130, texto x=156, topo do sumário y=156 ≠ fita y=125 ≠ h2 y=192.
3. **5 vozes tipográficas**: Caveat (fita), Kalam itálico (h2), Inter 9,6px caixa-alta (seções), Kalam 11px caixa-alta (rodapé), Inter 6,5px (botões laterais).
4. Cabeçalho/rodapé sem borda: o texto é cortado no meio da linha.
5. Coluna sem medida: 83–117 caracteres por linha.

## Medições (Avaliação B)
| Item | Medido | Limite |
|---|---|---|
| Texto dos botões laterais | 6,5px | ≥ 11–12px |
| Rótulos de seção `.b-label` | 9,6px (menor que o corpo de 16px) | ≥ corpo |
| Sumário | 8–11px; itens de 23px de altura | ≥ 12px / ≥ 24px |
| Medida de leitura | 83–117 cpl | 60–75 |
| `--ink-3` no tema claro | 4,1:1 | ≥ 4,5:1 → **corrigido** no token |

## Achados P1
- **F1** ações espalhadas → consolidar em ≤ 2 zonas.
- **F2** Detalhes/Comentários/Ao lado fora da folha → trazer para dentro (abas do trilho ou cabeçalho).
- **F3** hierarquia invertida → seção nunca menor que o corpo (escala ~1,2).
- **F4** sem medida → `max-width ≈ 64ch`.
- **F5** "Editar" é o elemento mais forte numa tela de leitura → rebaixar; destacar a conclusão.
- **F6** quebra no celular.

## Outros achados que guiaram as variações
F8 sumário em bloco saturado ("o que está na tela" × "onde estou") · F13 "Finalizar" ambíguo, status escondido ·
F15 título some ao rolar · F16 sem separação de cabeçalho/rodapé · F17 toolbar de 7 ícones sem grupos ·
F18 painéis cobrem o texto · F20 itálico demais numa fonte já inclinada · F22 diálogo com as duas pessoas à esquerda ·
F23 sem aceleradores de estudo (mostrar traduções, expandir tudo, J/K) · F24 botão copiar invisível no toque ·
F26 notas sem sumário não mostram progresso · F32 a nota termina sem fechamento.

## Perguntas provocativas
1. E se a fita do título morasse no cabeçalho e ancorasse a moldura?
2. Qual é o gesto que **encerra** uma leitura no MurALL — e por que "Editar" grita mais alto que ele?
3. O sumário deve dizer "o que está na tela" ou "onde estou"?
4. O que o Kalam precisa para aguentar 2.000 palavras de procedimento: ~60ch, 17–18px, menos itálico?
