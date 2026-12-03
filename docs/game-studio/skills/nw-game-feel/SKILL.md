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

## Mundo vivo (proposta de 03/12/2026; vale quando o dono aprovar)

A regra 7 ("nada pisca nem treme, sem partículas em laço") passa a ter uma exceção delimitada. Tabela completa em `design-system/GAME_FEEL.md`, seção "Mundo vivo".

- **Laço só no ambiente**, em peças pequenas por cima do cenário pintado, lento, só `transform` e `opacity`. O cenário pintado nunca se mexe.
- **Um ambiente por região** (folha e pássaro; água e cachoeira; vagalume e aura; neve e nuvem): ajuda a reconhecer o lugar sem placa.
- **Para com a carta aberta**, pausa no botão do topo, some no movimento reduzido.
- **Câmera:** inclinação leve para quem joga, na troca de vez. Nunca durante a carta.
- **Personagem expressivo:** a expressão é retorno (pensando, feliz, dormindo) e vale também com movimento reduzido, porque não depende de movimento.
- **Luz que muda com a volta** fica por baixo das casas.
- **Medir a cada mudança:** `node ferramentas/gravar.js medir <larg> <alt> <endereço> <taxa da CPU>`; alvo: mediana de 16,7 ms e p95 abaixo de 20 ms com a CPU a 4x. O número do computador não é o do tablet: medir no aparelho antes de ligar por padrão.
- **Gravar de verdade:** `node ferramentas/gravar.js gravar <saida.webm> ...` (quadros do compositor do Chrome). Print parado não prova animação.
