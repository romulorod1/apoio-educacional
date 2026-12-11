# Jogo da Memória: o motor (F1)

**Estado (11/12/2026):** motor puro em `memoria.js` (F1, 10/12/2026), com a tela da F4 por cima (`05-IMPLEMENTACAO.md`). Consertos de 11/12/2026 no `8bcf551`: o ponto de milhar a partir de 1.000, os números do enunciado como leituras e a busca exata sobre todas as tentativas (seção "A regra de integridade"). Prova: `node _teste/testa_memoria.js` (a inteira, mais de 10 minutos), `--rapido` (poucas sementes, a que vai no portão) e `--todos-os-venenos` (cada veneno do código no seu processo, cerca de 260 s).

## API

`memoria.js` é UMD: no navegador `self.Memoria`, no Node `require('./memoria.js')`. Não depende do `jogos.js`: a fração exata e o gerador com semente (o mesmo mulberry32) estão dentro, pequenos. Sem DOM e sem relógio: a hora chega na ação (`em`) e no `inicio`.

| função | o que faz |
|---|---|
| `FAMILIAS`, `familia(id)`, `familiasDoAno(ano)` | as famílias de pares; cada uma com `id`, `topico`, `anos`, `tema`, `grupo`, `titulo`, `assunto`, `exemplo`, `niveis` e `gerar(aleatorio, nivel, opcoes)` |
| `capacidade(selecao, nivelMax)` (ou `paresPossiveis`) | quantos pares distintos e sem ambiguidade a seleção comporta, até 12 ("com só Sólidos cabem no máximo 6 pares") |
| `montarTabuleiro({ familias \| topicos \| ano, tabuadas, pares, nivelMax, semente })` | o tabuleiro; determinístico pela semente; acima da capacidade lança o erro `poucos_pares` (com `achados` e `pedidos`), nunca um tabuleiro menor |
| `conferirTabuleiro(tab)` | a lista de problemas (`{ codigo, texto, cartas }`), vazia se ele vale |
| `novaPartida({ tabuleiro, jogadores: [{ id, nome, papel }], dicas, espiadaMs, inicio })` | a partida; recusa tabuleiro que não passa na conferência |
| `jogar(estado, acao)` | `virar` (com `carta` e `em`), `esconder`, `dica`, `encerrar`; não muda o estado recebido; recusa com `codigo`: `MESMA_CARTA`, `DUAS_VIRADAS`, `CARTA_ACHADA`, `ACABOU`, `ACAO`, `NADA_A_ESCONDER`, `SEM_DICA`, `CARTA_DESCONHECIDA` |
| `resumoDaPartida(estado)` | pares, tentativas, referência de memória perfeita, erros de memória, duração, tópicos (títulos do banco), vistas por par, até 3 pares que pediram mais tentativas, o aviso e o texto do relato. A linha Temas do resumo na tela não usa os títulos do banco: usa o `tema` de cada família na mesa, o nome do botão que a professora marcou (`7a905f5`) |
| `recomendacao({ ano, ultimas })` | a configuração inicial do ano e uma sugestão só em texto; nada muda sozinho |
| `chaveDaFace`, `leiturasDaFace`, `descreverFace`, `superficie` | a chave canônica, as leituras plausíveis, a face em palavras (relato e leitor de tela) e o atalho de superfície |

A partida tem `fase` (`escolhendo_primeira`, `escolhendo_segunda`, `mostrando_erro`, `fim`), cada carta `oculta`, `virada` ou `achada`, e `e.lance` (`virou`, `par`, `errou`, `escondeu`, `dica`, `fim`) para a tela animar. No acerto quem acertou continua; no erro, o `esconder` fecha o par e passa a vez. Conta tentativas, pares por jogador, erros de memória (o par da primeira carta já tinha sido visto e a segunda não foi ele), vistas de cada carta antes de achada e, por par, as tentativas extras depois de as duas cartas terem sido vistas. O estado é JSON puro (vai para o localStorage).

`CONFIG_PADRAO`: 6 pares, nível até 2, sem cronômetro, sem dica, `espiadaMs` 1500. `TAMANHOS`: 3 e 4 (Introdução), 6 (Fácil), 8 (Intermediária), 10 e 12 (Avançada).

## Famílias, por tema

A professora escolhe os temas: só tabuada, só frações ou um misto. `montarTabuleiro` aceita qualquer subconjunto de famílias, de qualquer ano; o ano só serve para a recomendação e o filtro padrão da tela. No misto, cada família põe no máximo um par por volta, então nenhum tema some quando o tamanho comporta todos. A escolha dela (uma família só) vence a mistura.

| família | tema | grupo | tópico | anos | capacidade sozinha (nível 1 / 2 / 3) |
|---|---|---|---|---|---|
| tabuada | Tabuada | Números e operações | MAT03-04 | 3º, 4º, 5º | 12 / 12 / 12 |
| adicao_3, subtracao_3 | Adição, Subtração | Números e operações | MAT03-02, MAT03-03 | 3º | 12 |
| relogio_3 | Relógio | Grandezas e medidas | MAT03-11 | 3º | 12 |
| metade_3 | Metade, terço e quarto | Frações, decimais e porcentagens | MAT03-06 | 3º | 3 / 5 / 5 |
| multiplicacao_4, divisao_4 | Multiplicação, Divisão | Números e operações | MAT04-03, MAT04-04 | 4º | 12; divisão 8 / 12 / 12 |
| equivalentes_4, fracao_decimal_4 | Frações equivalentes, Fração e decimal | Frações, decimais e porcentagens | MAT04-05, MAT04-06 | 4º | 3 / 6 / 11; 5 / 12 / 12 |
| tempo_N, comprimento_N, capacidade_massa_N | Medidas: tempo, comprimento, capacidade e massa | Grandezas e medidas | MAT04-10, MAT05-10, MAT06-17 | 4º, 5º, 6º | de 4 a 12 (a tabela sai na prova) |
| fracao_decimal_5, porcentagem_5 | Fração e decimal, Porcentagem | Frações, decimais e porcentagens | MAT05-04, MAT05-06 | 5º | 7 / 12 / 12; 4 / 11 / 12 |
| equivalentes_5, figura_fracao_5 | Frações equivalentes, Fração de figura | Frações, decimais e porcentagens | MAT05-03 | 5º | 3 / 11 / 12; 5 / 12 / 12 |
| contas_5, problemas_5 | Contas, Problemas | Números e operações | MAT05-02 | 5º | 12; problemas 2 |
| volume_5 | Volume | Grandezas e medidas | MAT05-09 | 5º | 5 / 9 / 12 |
| solidos_5, planificacoes_5 | Sólidos, Planificações | Geometria | MAT05-08 | 5º | 4 / 6 / 6; 0 / 4 / 5 |
| contas_6, equivalentes_6, fracao_decimal_6, porcentagem_6, volume_6, solidos_6 | Contas, Frações equivalentes, Fração e decimal, Porcentagem, Volume, Sólidos | os quatro | MAT06-02, 05, 07, 08, 12, 16 | 6º | sólidos 6; os outros de 8 a 12 |

A tabuada aceita `tabuadas: [6, 7, 8]` (de 2 a 10): níveis 1 e 2 são a multiplicação das escolhidas, o 3 é a divisão delas. Sem escolha, o nível 1 é a do 2, 3, 4, 5 e 10; o 2, a do 6 ao 9; o 3, a divisão de todas.

## A regra de integridade

- **Chave canônica** calculada da face: dimensão mais valor exato, em inteiros (`n:3/4`, `tempo:60` em minutos, `cap:1000` em mL, `massa:1000` em g, `comp:100` em cm, `vol:24`, `hora:510`, `solido:cubo`). Duas cartas são par **se e somente se** as chaves são iguais; o id do par é só etiqueta.
- **Leituras plausíveis**: a chave, a magnitude ingênua do número à vista ("60 min" e "6 × 10" leem 60; "1 L" e "1 km" leem 1), o cubo que também é bloco retangular e o relógio com os ponteiros trocados (3:00 lido como 12:15). Desde `8bcf551`, **os números escritos num problema também são leituras**: "16 figurinhas divididas entre 4 amigos" lê 16 e 4, e por isso não divide a mesa com a carta "16" nem com "4 × 4" (veneno com controle positivo na prova). Nenhuma leitura pode ligar cartas de pares diferentes. Desde `b5c7901`, também "Metade", "meia hora", "meio litro" e "meio quilo" leem 1/2, e o relógio na hora cheia lê o número da hora.
- **Marcas de mão única** (`marcasDaFace`, desde `f2b91bd` e generalizadas em `b5c7901`): toda face TEM a sua chave e as suas leituras; algumas EVITAM o que outra tem. O bloco de cubinhos evita "Cubo" e "Bloco retangular"; o enunciado do problema evita os números que escreve; "50% de 90" evita 1/2, 0,5, 50 e 90. Dois blocos de cubinhos, dois problemas com o mesmo número e dois "50% de" convivem. Posto como leitura simétrica, o conflito some com temas inteiros da mesa. **Conflito semântico não é equivalência** (o motor só separa, nunca vira par) **e não é concepção errada**: contar a parte não pintada ou ler 1/5 como 0,5 fica na mesa, porque é o desafio que vale exercitar.
- **Tabuleiro válido**: cada chave em exatamente 2 cartas; faces do par com representações diferentes; nenhuma face nem texto repetido; nenhuma leitura ambígua; famílias, tópicos, tabuadas e nível dentro do pedido; número de cartas igual ao pedido; no máximo 2 cartas de problema (calcular rouba a memória das posições); nenhum par de superfície no nível 3; concluível.
- **Nível 3 sem atalho de superfície**: o par que se resolve pelos algarismos ("0,35" com "35%", "3/10" com "0,3") vem marcado `superficie: true` e só sai nos níveis 1 e 2. No 3: "7/20" com "0,35", "3/5" com "60%".
- **Números** no formato da escola: vírgula decimal e ponto de milhar a partir de 1.000, igual em conta, resultado, medida e enunciado ("1.000 − 290", "1.000 mL"). Até `8bcf551` a conta só levava ponto acima de 9.999, e "1000 − 290" divergia de "8.000 mL" (achado da amostra de 12 tabuleiros conferida à mão pela coordenação). O sinal de menos é o da matemática (U+2212), não travessão.
- **Capacidade**: as voltas e, se não chegam a 12, a busca exata pelo maior conjunto sem ficha em comum (guardada por seleção). A prova confere que nenhuma busca bate no limite. Desde `b5c7901` a composição que provou a capacidade fica guardada como **reserva** (`testemunho(pedido)` a devolve para a prova): se o sorteio não fechar abaixo da capacidade, a mesa sai dela. A garantia passa a valer por construção; a prova confere 1.682 reservas nas duas contas.
- **Montar abaixo da capacidade nunca falha**: `montarTabuleiro` tenta as voltas até 8 vezes e, se não basta, faz a busca exata sobre os candidatos de **todas** as tentativas, com as famílias intercaladas. Até `8bcf551` a busca olhava só os candidatos da última tentativa, e a prova inteira achou `comprimento_6` com `problemas_5` em 8 pares caindo em `poucos_pares` em 32 de 500 sementes (6,4%), com a capacidade dizendo que cabiam; depois do conserto, 0 de 2.000.
- **Referência do acaso**: com memória perfeita, 6 pares dão cerca de 9,2 tentativas (conta exata por estados; a prova confere com 3.000 partidas simuladas). O relato nunca transforma tentativas em nota. A sugestão de subir usa folga de 30% sobre a referência, a de descer começa em 2,2 vezes, e nenhuma sugestão chega ao nível 3 com 10 ou 12 pares (`montarTabuleiro` aceita se ela pedir). Desde `b5c7901`, até 8 pares a sugestão sobe o tamanho; em 8 pares sobe o nível; 10 e 12 pares nunca são sugeridos. Com dois jogadores, a sugestão usa só as jogadas da criança, e só quando ela achou pelo menos 2 pares e um terço da mesa.

## O que a prova cobre

O segundo cálculo da prova não usa o motor: frações em BigInt, unidades em outra base (segundos, milímetros, gramas, mililitros) e problemas lidos pelas palavras, sem a conta guardada na carta. Roda cada família sozinha, todos os pares de duas famílias, o misto de cada ano, o recomendado de cada ano e mistos sorteados, em todos os níveis e tamanhos: até a capacidade, todo tabuleiro sai e confere; acima, toda semente dá `poucos_pares`. Mais os venenos de tabuleiro feitos à mão (com o controle positivo), a partida inteira e os venenos de código. Desde `b5c7901`, a **matriz de conflitos semânticos** fica escrita à mão na prova (`conflitoSemantico`), à parte das leituras do motor: contra o motor de `f2b91bd` ela acusa 1.679 conflitos no `--rapido`; contra o atual, zero. No CI, o job `motor-memoria-inteiro` roda a prova inteira e os venenos quando o PR mexe no `memoria.js`, na prova ou no `banco/topicos/matematica.json`.

## O que ficou de fora, e por quê

- **A tela**: o motor só descreve as faces; o desenho é da F4 (`05-IMPLEMENTACAO.md`).
- **Pares de baralho (tipo `pares`) como segunda fonte**, para as outras matérias: a decisão 6 do plano deixou para depois do núcleo, e não entrou.
- **Divisão com resto** (MAT04-04): a carta de resultado teria duas partes; só a divisão exata entrou.
- **Frações em conta** (MAT06-06, "1/4 + 2/4"): a face de conta lê um número de cada lado; fica para quando a tela desenhar fração empilhada dentro da conta.
- **Nível pelo conteúdo**: o conferidor confia no nível que a carta declara (confere que a família tem o nível e que ele cabe no pedido), não recalcula o nível pela face.
- **Os operandos da conta como leitura** ("10 × 5" mostra 10): só o resultado conta como magnitude. Ler os operandos travaria a tabuada sozinha abaixo de 12 pares.
- **`espiadaMs`**: o motor só guarda; é o tempo que a tela espera antes de mandar o `esconder` sozinha.
