---
name: nw-game-visual-review
description: Revisão visual com evidência para telas de jogo do NW (prints reais do antes e depois, cinza, miniatura, anotação, matriz, critérios de rejeição). Use antes de abrir PR de tela de jogo e para aprovar ou reprovar uma proposta visual.
---

# Revisão visual de jogo

## Procedimento
1. **Prints reais, mesmos estados.** `node _teste/_prints_tabuleiro.js --saida <pasta> --rotulo antes|depois` (dados sintéticos; B01 a B09; 1280 x 800, 800 x 1280, 1024 x 640; três visuais). Para outro jogo, copie o padrão: montar o estado na partida guardada, fechar o aviso, fotografar.
2. **Monte a comparação:** `python -X utf8 docs/game-studio/games/<jogo>/evidence/montar_evidencias.py <antes> <depois>` gera lado a lado, cinza e o antes anotado.
3. **Olhe três vezes:** tamanho real, metade e cinza. Em cinza, o peão da vez e a ação devem ser os mais fortes.
4. **Reavalie cada ISSUE-XX:** corrigido, parcial, pendente ou regressão, com o print que prova.
5. **Procure o que é novo:** peão invisível ou fora da casa, casa desalinhada, texto cortado, painel passando do pé da tela, modal cobrindo a ação, foco perdido, animação em laço.
6. **Revisor independente:** prefira um agente que só vê os PNGs (sem código e sem a justificativa do autor). Se a mesma sessão revisar, declare que não foi independente.
7. **Matriz** (`templates/VISUAL_REVIEW.md`): nota com a origem (print, prova, observação, hipótese); N/V nunca vira 0 nem 10.

## Rejeitar
Bonito no mockup e quebrado na tela real; simplificar tirando informação necessária; depender de leitura adulta; arte heterogênea; nota do agente apresentada como prova de qualidade para criança.

## Referências
`templates/VISUAL_REVIEW.md`, `games/trilha-de-cartas/07-REVISAO-FINAL.md` (exemplo), skill externa `gamedev-reviewer` (lida em parte).
