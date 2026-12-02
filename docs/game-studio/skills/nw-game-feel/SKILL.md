---
name: nw-game-feel
description: Retorno visual e sonoro, animação e ritmo nos jogos do NW. Use ao criar ou ajustar animação de peão, dado, acerto, erro, transição ou som, e ao conferir o modo de movimento reduzido.
---

# Game feel no NW

## Procedimento
1. **Todo toque tem resposta em até 100 ms** (o botão afunda, o dado começa a girar).
2. **A animação conta o que aconteceu:** o peão pula casa a casa pelo caminho que a regra manda; a ponte acende antes do voo.
3. **Curta e pulável.** Um toque pula; nada passa de cerca de 1 s sem a criança pedir.
4. **Só `transform` e `opacity`.** Meça o tempo de quadro com a CPU limitada a 4x (prova do J4, `--desempenho`).
5. **Movimento reduzido:** respeite `prefers-reduced-motion` e a opção da partida; o peão vai direto, sem giro do dado.
6. **Som opcional,** gerado no aparelho, desligado por padrão, com rótulo à vista; o som do erro é suave.
7. **Nada pisca nem treme.** Sem partículas em laço; confete curto só no lúdico.

## Critérios
Prova de navegador com o pulo do peão e o toque que pula; a mesma partida com movimento reduzido termina igual.

## Referências
`design-system/GAME_FEEL.md` (a tabela do que existe e o backlog), a skill externa `game-feel` (lida em parte), Game Accessibility Guidelines em `knowledge/SOURCES.md`.
