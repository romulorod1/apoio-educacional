---
name: nw-card-interaction
description: O toque nas cartas dos jogos do NW (memória, cartas viradas, pares). Use ao programar ou revisar como a carta responde ao toque: dois toques por jogada, toque durante o erro, toque duplo, toque durante animação, pausa, Voltar, sair e retomar, alvo de 2 cm.
---

# O toque na carta

Do Jogo da Memória (`app.js`, bloco `jogos (memória)`; `memoria.js`). A regra mora no motor; a tela só pergunta.

## Procedimento
1. **Um gesto só: tocar.** Nada de arrastar, pinçar ou deslizar (pesquisa, M24 e M25).
2. **Dois toques por jogada.** O primeiro vira uma carta; o segundo vira a outra e resolve o par. A tela manda a ação ao motor (`jogar(estado, { tipo: 'virar', carta, em })`) e anima o `lance` que volta.
3. **O motor recusa com código, e a tela engole a recusa:** a mesma carta duas vezes, a terceira com duas viradas, carta achada, depois do fim. Toque duplo rápido nunca conta par duas vezes nem revela 3 cartas.
4. **Durante o erro, o toque só esconde.** Com o par errado à vista, qualquer toque na mesa fecha as duas e nunca vira outra carta; uma trava curta (150 ms) segura o toque seguinte. Sem toque, o par volta sozinho depois do tempo de leitura.
5. **Toque durante uma animação que a tela faz sozinha** (distribuir, espiar, festa do fim) pula a animação e não vale como jogada; o clique que vem junto é engolido.
6. **A vez não fica presa no acerto:** a próxima carta pode ser tocada assim que o par assenta (520 ms na Clareira).
7. **Resposta em até 100 ms:** a carta afunda e encolhe um pouco antes de virar.
8. **A carta aberta que cresce não rouba o toque:** o toque vale pela caixa da carta na grade, e a vizinha coberta continua tocável.
9. **Pausa** para os tempos; o erro não se esconde na pausa e a leitura recomeça na volta.
10. **Voltar do aparelho:** o primeiro fecha o que está por cima ou abre a pausa; o segundo sai.
11. **Sair sem perguntar,** com "Partida guardada." e um "Voltar ao jogo" (desfazer em vez de confirmar).
12. **Guardar a cada lance** no aparelho; retomar na mesma fase (o par errado volta como erro). Girar o tablet refaz a mesa pelo estado, sem perder nada.
13. **Todo tempo agendado morre com a partida:** cada espera confere se a partida ainda é a mesma.
14. **Alvo:** a carta inteira, com pelo menos 2 cm de lado no tablet e 8 dp de vão; toque na calha não faz nada.
15. **Expor o estado para quem lê a tela:** um atributo como `data-ocupado` diz quando a mesa está livre, e as provas esperam por ele em vez de esperar um tempo fixo.

## Critérios
- Prova do navegador: toques rápidos em várias cartas nunca deixam 3 viradas; o toque durante o erro só esconde; sair e voltar continua igual; girar no meio mantém o estado.
- Falta prova para: pausa com o erro à vista, Voltar do aparelho, recarregar a página (`games/jogo-da-memoria/06-TESTES-E-EVIDENCIAS.md`, seção 5).
- A carta mede 2 cm ou mais no aparelho real (conferir com régua, não só em px).

## Referências
`games/jogo-da-memoria/05-IMPLEMENTACAO.md` (a tabela de corrida e o estado salvo); `research/MEMORIA-E-ASSOCIACAO.md` (regras 10, 11 e 12); skills `nw-child-ux` e `nw-card-animation`.
