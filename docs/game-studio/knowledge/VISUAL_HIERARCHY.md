# Hierarquia visual em tabuleiro (síntese aplicada)

Síntese própria, com as fontes em `SOURCES.md` (S-xx) e as referências em `../references/INDEX.md` (REF-xx). Marcado o que é evidência, heurística ou hipótese.

## O que decide se um tabuleiro "se lê"

1. **Continuidade (Gestalt, heurística consolidada; S11).** O olho junta elementos alinhados numa linha ou curva contínua. Casas separadas por fundo viram itens soltos; casas sobre uma faixa contínua viram um caminho. Decisão NW: estrada mais larga que a casa, por baixo de todas.
2. **Região comum e proximidade (S10, S11).** O que divide uma área ou fica perto é lido como grupo. Decisão NW: meta junto da largada; HUD fora do tabuleiro, no painel.
3. **Valor tonal antes da cor (heurística profissional; INFERÊNCIA aplicada).** Em cinza, a ordem de força deve ser: peão da vez e ação, depois caminho, depois casas, depois decoração. Ferramenta: `evidence/comparisons/*-cinza.png`.
4. **Saturação é orçamento.** Quando tudo é saturado, nada se destaca (S01, S12: mostrar só o relevante). Decisão NW: cor cheia só no peão, na ação e no destino aceso.
5. **Figura e fundo por contorno.** Peça que pode parar sobre qualquer cor precisa de contorno escuro (S06, S08: cor nunca sozinha).
6. **Affordance honesta (S02).** Sombra de botão em casa que não se toca é falsa promessa.
7. **Sentido explícito (REF-01, REF-02, REF-04; hipótese a validar com crianças).** Tabuleiros comerciais de percurso marcam o começo e o sentido; aqui, seta pequena em todo vão.

## Checklist rápido

- [ ] Em miniatura (metade), o anel se fecha num olhar.
- [ ] Em cinza, o peão da vez é o ponto mais forte do tabuleiro.
- [ ] Nenhum peão fica fora ou entre casas.
- [ ] Contei os blocos que competem no painel: no máximo três no estado de vez.
- [ ] Nada decorativo cruza o caminho ou o miolo.
