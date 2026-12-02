# 01. Baseline: o tabuleiro como estava

Data: 02/12/2026. Base: `origin/main` em `5b3f5f1` (merge do #263, J6). Ramo de trabalho: `jogos/revisao-tabuleiro`, worktree `C:\Users\romul\nath-jogos-revisao`.

## Estado real do projeto (descoberto, não presumido)

- A ordem de trabalho dizia que o J5 estava parado sem PR. **Não está:** o J5 (figurinhas, ajuda, duelo) entrou pelo #262 e o J6 (bonecos novos, peão N da Nath, dado frontal, jogo teste) pelo #263. A revisão parte da main com J1 a J6.
- Stack: PWA em JavaScript puro, sem framework. Motor puro em `jogos.js` (1.791 linhas), telas da Trilha no `app.js` (bloco J2 a J6, cerca de linhas 36.000 a 38.700), estilos no `styles.css` (seções `jogos (J1)` a `jogos (J5)`), tokens de cor por visual nos blocos `#modal-jogo-trilha[data-visual=...]`.
- O tabuleiro do circuito é um único SVG gerado em `tabuleiroDoCircuito(e)`. A geometria é `geometriaDoCircuito()` e `centroDaCasa(i, g)`: 9 x 7 casas com o tablet deitado, 7 x 9 em pé, 28 casas, a largada no canto de baixo à esquerda, sentido anti-horário na tela (para a direita na fileira de baixo, sobe pela direita).
- A partida fica só no aparelho (`localStorage`, chave `jogo-partida:<aulaId>`, versão 2 para o circuito). Posição é um inteiro de 0 até a meta (28 x voltas); a casa é `posição % 28`, a volta é `floor(posição / 28) + 1`. O histórico vai para `db.ajustes['jogo:historico:<alunoId>']`. Nada disso foi tocado.
- O jogo só abre no tablet (`podeJogarAqui` exige `!modoCelular`): o celular não é alvo do tabuleiro.

## Fluxo atual (mapa simplificado)

Aula da aluna, botão Jogar → janela de começar (quem joga, regra com dado ou só o prêmio, tamanho curto, médio ou longo, "a professora fica sempre atrás") → Trilha: vez de um jogador → toque no dado (no centro) ou no botão Rolar → o dado gira e para; a casa de destino acende e as casas do caminho ganham o número do passo → Abrir a carta (ou Ir para a sorte, Descansar) → a carta cobre a tela; a criança responde, o app corrige (aberta: a professora marca) → acerto: o peão pula casa a casa (dado + 1; desafio o dobro; atalho cruza a ponte); erro: fica, a carta volta em 3 rodadas → próxima vez. Passar pela largada dá uma surpresa; a partida acaba quando alguém completa as voltas, o monte acaba ou ela encerra → janela de fim e texto no relato da aula.

## Execução e provas antes de mexer

| prova | resultado na main |
|---|---|
| `testa_jogos_circuito_navegador.js` (com `--prints`) | 134 passaram, 0 falharam |
| `testa_sistema_visual.js` | 50 passaram, 0 falharam |

Nenhuma falha anterior ao trabalho.

## Evidências visuais (reais, do app rodando)

Ferramenta nova: `_teste/_prints_tabuleiro.js` monta cada estado direto na partida guardada no aparelho (a mesma via do Continuar depois que as provas usam) e fotografa. Dados sintéticos: a aluna "Ana Teste" (5º ano) e a professora "Nath", o baralho de prova do J4. O aviso "A partida ficou guardada" que o Continuar mostra foi escondido antes de cada print, nos dois lados (antes e depois). Chrome 1280 x 800, 800 x 1280 e 1024 x 640, `menosMovimento` ligado para o print não pegar o peão no ar.

| ID | Estado | Onde |
|---|---|---|
| B01 | primeira leitura, os dois peões na largada | `evidence/before/B01-*` |
| B02 | vez da Ana no meio da partida (casa 11, Nath na 9) | `B02-*` |
| B03 | dado parado, caminho dobrando o canto (de 6, tira 5) | `B03-*` e `B03-...-anotado.png` |
| B04 | carta aberta | `B04-*` |
| B05 | depois do acerto (com movimento reduzido) | `B05b-*` |
| B06 | dado que cruza a largada (de 25, tira 5) | `B06-*` |
| B07 | os dois peões na mesma casa (18, a do atalho) | `B07-*` |
| B08 | tela menor: tablet em pé e 1024 x 640 | `B02-tablet-em-pe-*`, `B01-tablet-pequeno-*` |
| B09 | última volta | `B09-*` |

O conjunto completo (34 prints do antes, 34 do depois) é regenerado com `node _teste/_prints_tabuleiro.js --saida <pasta> --rotulo antes|depois`; o subconjunto que vai no repositório é montado com `evidence/montar_evidencias.py`.

## Limitações

- Não houve teste no tablet Samsung real nem em emulador Android: as medidas são do Chrome de mesa com toque ligado. Densidade de pixels do aparelho não verificada.
- O estado de festa do acerto (o cartão "Mandou bem") só aparece durante a animação; com o movimento reduzido ele não fica na tela, e o print B05 mostra o depois.
- Não há gravação em vídeo; o movimento foi conferido pelas provas automáticas (pulo casa a casa, voo na ponte, toque que pula a animação).
