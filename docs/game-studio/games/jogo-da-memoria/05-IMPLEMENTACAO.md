# 05. Implementação

Ramo `jogos/memoria-pares`, a partir da main `15a4556` (versão no ar 1.43.226). Plano e decisões da coordenação: `../../DECISIONS.md`, linhas de 10/12/2026. Estado descrito: o commit `7a905f5` (11/12/2026). O polimento das telas (F5b) corre noutro ramo e não está descrito aqui; o que ele vai mudar está no `04-ESPECIFICACAO.md`, seção 0.

## Os commits

| commit | frente | o que entrou |
|---|---|---|
| `502d024` | F1 | o motor puro, `memoria.js` |
| `575b9f7` | F1 | a prova do motor, `_teste/testa_memoria.js` |
| `a3e8da7` | F1 | `MOTOR.md` |
| `355c27c` | F4 | as duas pinturas em `arte/`, o cache no `sw.js`, o `docs/game-studio/design-system/ASSET_MANIFEST.md` |
| `21dd570` | F4 | a tela: `app.js`, `index.html`, `styles.css` |
| `7b58be5` | F4 | a prova do navegador, os prints e o registro no portão |
| `deafbc8` | F4 | `novidades/jogos-memoria-pares.txt` (três itens, só o que a professora nota) |
| `a4b4716` | F4 | o portão rápido e as provas vizinhas passam |
| `8bcf551` | coordenação | o motor: ponto de milhar a partir de 1.000, números do enunciado como leituras, busca exata sobre todas as tentativas |
| `7a905f5` | coordenação | o resumo lista os temas com o nome dos botões marcados |

## Arquitetura: cinco peças com fronteira clara

| peça | onde | o que faz | o que NÃO faz |
|---|---|---|---|
| **gerador** | `memoria.js`: `FAMILIAS` e `gerar(aleatorio, nivel, opcoes)` de cada uma | produz pares candidatos de uma família, com faces descritivas (`expr`, `num`, `frac`, `dec`, `pct`, `qtd`, `fig`, `texto`, `prob`) | não desenha nem decide a mesa |
| **validador** | `memoria.js`: `chaveDaFace`, `leiturasDaFace`, `conferirTabuleiro`, `capacidade` | calcula a chave canônica exata e as leituras plausíveis da face; recusa a mesa com problema e devolve a lista com código | não confia no id do par: a chave sai da face |
| **montador** | `memoria.js`: `montarTabuleiro` | escolhe pares em voltas (um por família por volta), troca o candidato que gera conflito, cai na busca exata se preciso, embaralha pela semente e confere o resultado | nunca devolve uma mesa menor: acima da capacidade lança `poucos_pares` |
| **estado** | `memoria.js`: `novaPartida`, `jogar`, `resumoDaPartida`, `recomendacao` | estado imutável em JSON puro, fases explícitas, recusas com código, `lance` para a tela animar; a hora chega na ação (`em`), sem relógio dentro | não tem DOM nem `Date.now()` |
| **tela** | `app.js`, bloco `jogos (memória)` | desenha a partir do estado, chama `Memoria.jogar` a cada toque e anima o `lance` | não decide par, vez nem fim: pergunta ao motor |

O motor é UMD sem dependência (tem a fração exata e o gerador com semente, o mesmo mulberry32 do `jogos.js`, dentro dele), por isso a prova roda em Node sem navegador. A API está em `MOTOR.md`.

## A tela

- **Entrada pela aula.** O bloco Jogar da janela da aula (`cartaoDaMemoria`) mostra o Jogo da Memória também para quem não tem baralho, quando o motor tem conteúdo para o ano do aluno (`anoDaMemoria`: o ano do cadastro; sem ano ou "Outro", o 5º). Com baralho, a Trilha e a Memória aparecem lado a lado. Uma partida guardada mostra "Continuar". Na Biblioteca, em Jogos, há o teste da Memória, que não grava nada.
- **A janela de começar** (`modal-jogo-comecar`, a mesma da Trilha com outro desenho): temas por grupo, tamanho, nível, quem joga, ajudas recolhidas e a linha "Cenário ilustrado com ajuda de IA."
- **A partida** (`modal-jogo-memoria`, tela cheia): a pintura com o véu, o varal de lanternas no alto, o Lume no toco, as fichas, a grade de cartas 5:6 calculada pela maior carta que cabe (`gradeDaMemoria`, `layoutDaMemoria`), o som, a pausa e a saída.
- **O fim** (`mostrarFimMemoria`): a mesa inteira aberta, o varal aceso, a frase do Lume, "Jogar de novo" e "Resumo da aula". O resumo é uma folha por cima, com as saídas pelo `porTextoNaAula` da Trilha.

## A escolha de temas pela professora (decisão 7)

- Cada família tem `tema` (o nome do botão) e `grupo` (Números e operações; Frações, decimais e porcentagens; Grandezas e medidas; Geometria). `montarTabuleiro` aceita qualquer subconjunto de famílias, de qualquer ano. O ano só recomenda e filtra o padrão; nunca bloqueia.
- **Ao abrir:** vem marcada a última escolha deste aluno (localStorage `jogo-memoria-escolha:<alunoId>`) ou, sem ela, a recomendação do ano (`Memoria.recomendacao`). Um toque em Jogar começa.
- **Temas:** fichas marcáveis por grupo, com "Todos do grupo", "Tirar o grupo" e "Limpar"; a tabuada abre a escolha de quais (de 2 a 10); os temas de outros anos ficam em "Outros anos", recolhidos.
- **Capacidade antes de começar:** `Memoria.capacidade` diz quantos pares a seleção comporta ("Com estes temas cabem até 12 pares."); os tamanhos acima ficam desligados com o motivo. O nível Desafio desliga 10 e 12 pares. Se mesmo assim o motor lançar `poucos_pares`, a tela avisa e não começa.
- **Tamanho e nível são eixos separados:** tamanho em pares (Introdução 3 e 4, Fácil 6, Intermediária 8, Avançada 10 e 12) e nível da matemática (1 Primeiros passos, 2 Do ano, 3 Desafio).

## Corrida: um toque nunca faz o que a regra não deixa

| situação | o que segura | onde |
|---|---|---|
| toque rápido duplo na mesma carta, ou em três cartas | o motor recusa (`MESMA_CARTA`, `DUAS_VIRADAS`); a tela engole a recusa e não desenha nada | `tocarCartaMem` chama `Memoria.jogar` e ignora a exceção |
| toque durante o erro | só esconde o par errado, nunca vira outra carta; uma trava de 150 ms (`travaAte`) segura o toque seguinte | `esconderErroPeloToque` |
| toque durante a distribuição, a espiada ou a festa do fim | pula a animação e não vale como jogada (o clique seguinte é engolido por 700 ms) | `pointerdown` em captura e `pularAnimacaoMem` |
| toque durante o acerto | a vez não fica presa: a partir de 520 ms a próxima carta já pode ser tocada | `achouPar` |
| pausa | os tempos param; o erro não se esconde sozinho na pausa; ao voltar, a leitura do erro recomeça | `pausarMemoria`, `voltarDaPausa` |
| voltar (botão do aparelho) | o primeiro fecha o resumo ou abre a pausa; o segundo fecha, com a partida guardada | o tratamento do Voltar, `modal-jogo-memoria` |
| girar o tablet ou mudar o tamanho | a animação termina na hora e a mesa é refeita pelo estado, sem perder nada | `resize` com espera de 120 ms, `pularAnimacaoMem`, `montarMemoria` |
| aba oculta | o ambiente para (`jm-parado`) | `visibilitychange` |
| todo tempo agendado | morre com a partida: cada `setTimeout` confere se a partida ainda é a mesma | `depoisMem`, `limparTempos` |

O atributo `data-ocupado` da raiz diz se a tela está animando sozinha; as provas leem esse atributo em vez de esperar um tempo fixo.

## Estado salvo: tudo no aparelho, nada novo na nuvem

| chave do localStorage | o que guarda | quando |
|---|---|---|
| `jogo-memoria:<aulaId>` | a partida inteira (tabuleiro, estado do motor, configuração, falas) | a cada lance; apagada quando o texto vai ao relato |
| `jogo-memoria-escolha:<alunoId>` | a última escolha (famílias, tabuadas, pares, nível, quem joga, ajudas) | ao começar (não no modo teste) |
| `jogo-memoria-ultimas:<alunoId>` | as últimas 5 partidas (tentativas, pares, nível), para a recomendação | uma vez por partida concluída |

- **Retomar:** a partida volta na mesma fase. Um par errado guardado em `mostrando_erro` volta como erro, com a leitura recomeçando; o Lume diz "Continuando de onde paramos."
- **Sair:** fecha sem perguntar; o aviso "Partida guardada." traz "Voltar ao jogo" (desfazer em vez de confirmar).
- **Modo teste:** nada é gravado; sair encerra a partida de teste.
- **Nuvem:** nenhuma chave nova sincronizada. O que sobe é só o texto que a professora manda ao relato ou à nota dela, pelo caminho que já existia.

## Integração com o resto do app

- `index.html`: a janela `#modal-jogo-memoria` e o `<script src="memoria.js">` depois do `jogos.js` e antes do `app.js`.
- `sw.js`: `memoria.js` e as duas pinturas na lista ARQUIVOS (sem elas a Memória não abre sem sinal). VERSAO e CACHE não mudam no PR.
- `styles.css`: cores literais só no bloco de tokens `--jogo-mem-*`; a trava do sistema visual passou a incluir `#modal-jogo-memoria` no escopo do jogo. As curvas da carta viraram os tokens `--jogo-mem-curva-sai` e `--jogo-mem-curva-vira` porque a prova da Trilha lia a primeira palavra de cada `transition` e a vírgula do `cubic-bezier` quebrava a leitura (`a4b4716`).
- Provas vizinhas mexidas, e por quê: `_teste/testa_jogos_trilha_navegador.js` (o aluno sintético sem baralho agora vê a Memória no bloco Jogar, antes o bloco não existia para ele); `_teste/testa_vars_definidas.js` (as variáveis que o `layoutDaMemoria` põe com `setProperty` entram na lista de exceções); `_teste/testa_jogos_boneco_navegador.js` (a âncora de um veneno acompanha o seletor dos tokens; o veneno continua visto); `_teste/estatisticas_css.js`.

## O que ficou de fora

- Pares de baralho como segunda fonte (decisão 6): não entrou.
- O cronômetro: não existe, por decisão (regra 9 da pesquisa).
- O celular: a tela não quebra, mas o app só deixa jogar no tablet; com 12 pares a 412 px o varal fica apertado (especificação, seção 5.1).
- O que o motor deixou de fora (divisão com resto, frações em conta, nível recalculado pela face): `MOTOR.md`, última seção.
