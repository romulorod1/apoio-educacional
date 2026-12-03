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

## Receita de Game Polish (03/12/2026, a Trilha no mundo pintado): use em todo jogo novo

Detalhe, números e de onde veio cada decisão: `design-system/GAME_FEEL.md` ("Padrões de game feel") e `games/trilha-de-cartas/12-GAME-POLISH.md`.

1. **Escreva a tabela antes do código:** para cada momento, finalidade (o que a criança entende), animação (duração, curva, o que se move), som (ou silêncio, e por quê), alternativa com menos movimento, custo e a fonte que influenciou. Peça a crítica de um subagente cego antes de implementar: aqui ela mudou 25 decisões, 9 delas graves.
2. **Quatro degraus** (toque, lance, lugar, viagem), no máximo 3 canais por evento; o confete é do degrau 3 em diante. Influência: skill externa `game-feel` (níveis proporcionais, 2 a 3 canais) e o texto "over-juicing" (repetição gasta o impacto).
3. **Orçamento escrito:** teto de 3,0 s por jogada para o que segura a vez; aviso e marco nunca seguram; toque pula a animação, nunca a leitura da resposta.
4. **Personagem:** respira e pisca com defasagem; caminhada com antecipação, arco, inclinação e pouso amassado em volta dos pés; olhar para o lado em que anda; expressão por estado, que vale também com menos movimento. Influência: os 12 princípios de animação e a entrevista do Wonder (REF-14: a animação comunica o estado).
5. **Erro gentil:** expressão curiosa, um tom neutro e baixo, a frase diz o que vem (a carta volta) e que nada se perde. Influência: Google "building for kids" (retorno positivo e volta rápida à atividade) e Mueller e Dweck (elogio ao que fez, nunca à pessoa).
6. **Silêncio primeiro:** o jogo tem de funcionar com o som desligado (é o padrão): os números do caminho apagam no pouso, o aviso de lugar é escrito. Som curto, baixo, sem laço, um contexto só que dorme com a aba oculta.
7. **Desempenho:** só transform e opacity; o que anima num SVG próprio, separado do desenho com filtro; tudo para com a carta, a pausa e a aba oculta. Meça DURANTE a animação (não parado), com CPU a 4x e 6x, e uma sessão de 20 a 30 minutos (heap, nós, ouvintes, som). Ferramenta: `_teste/_valida_mundo.js` (medir, gravar, longa), a copiar para o próximo jogo.
8. **Prove o movimento:** gravação e folha a 10 quadros por segundo de cada momento, em paisagem e retrato, e a mesma jogada com menos movimento. Print parado não prova animação.
