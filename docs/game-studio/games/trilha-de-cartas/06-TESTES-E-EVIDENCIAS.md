# 06. Testes e evidências

Todas as rodadas na máquina principal, Chrome 1280 x 800 (e 800 x 1280, 1024 x 640 nos prints), dados sintéticos, um navegador por vez. Data: 02/12/2026.

## Provas automáticas (rodada final, depois da correção)

| prova | resultado |
|---|---|
| `testa_jogos.js` (motor) | 308 ok, 0 falha |
| `testa_sistema_visual.js` (trava de cor e letra) | 50 ok, 0 falha |
| `testa_versao_publicada.js` (o que sobe ao site; `docs/` fora) | 80 ok, 0 falha |
| `testa_provas_tocadas.js` (mapa do CI) | 158 ok, 0 falha |
| `testa_jogos_circuito_navegador.js` (J4, com a seção 5b nova) | 153 ok, 0 falha |
| `testa_jogos_boneco_navegador.js` (J3/J6) | 150 ok, 0 falha |
| `testa_jogos_j5_navegador.js` (duelo, ajuda, figurinhas) | 116 ok, 0 falha |
| `testa_jogos_trilha_navegador.js` (J2, trilha linear) | 99 ok, 0 falha |
| `testa_jogos_navegador.js` (J1, com o JDK 21 portátil no PATH) | 71 ok, 0 falha |

## Venenos (a prova tem de ver o defeito)

| veneno | o defeito | resultado |
|---|---|---|
| `--envenenado-peao-fora-da-casa` (novo) | o peão sai 60 px da casa, para fora do anel | visto 10 vezes, a rodada passa dizendo que viu |
| `--envenenado-peoes-espalhados` (novo) | dois peões na mesma casa saem dela | visto 4 vezes (as duas casas divididas, deitado e em pé) |
| `--envenenado-seta-para-tras` (novo) | as setas apontam ao contrário | visto 1 vez |
| `--envenenado-tela-mostra-outro` (do J4) | a tela mostra outro número do dado | visto, continua valendo |

## O que a seção 5b mede (e não calcula)

- O centro do círculo de cada peão está dentro do retângulo da PRÓPRIA casa (lido do `data-casa` na tela), e o círculo não passa da casa: cinco posições (casa comum, largada dividida, casa 18 dividida, as duas pontas de ponte), deitado e em pé.
- 28 setas, e o vértice de cada uma (o meio do comprimento do traço, `getPointAtLength`) mais perto da casa seguinte que da anterior.
- A estrada vem antes das casas no SVG (por baixo).
- A regra: ausente na vez de rolar; presente com o dado parado; no atalho diz "cruza a ponte"; na sorte não aparece. Só a ponte do atalho acende.

## Evidências visuais

- `evidence/before/` e `evidence/after/`: 12 estados cada, mesmos estados, mesmo tamanho, mesma partida montada (ver `01-BASELINE.md`).
- `evidence/comparisons/`: lado a lado, e B02 em pé e B03 deitado em cinza.
- `evidence/before/B03-tablet-deitado-ludico-anotado.png`: o antes com os ISSUE marcados.
- `evidence/concepts/`: greybox e direções A, B, C (protótipo, não o app).

## O que não foi testado

- Tablet Samsung real (densidade, toque com o dedo, desempenho). Nenhum emulador Android.
- Tempo de quadro do pulo depois da mudança (a opção `--desempenho` da prova do circuito existe; não foi rodada).
- Leitor de tela do Android; simulação de daltonismo.
- Uso por criança: PENDENTE DE VALIDAÇÃO HUMANA (`08-PLAYTEST-PROFESSORA.md`).
