# Diagnóstico arquitetural dos jogos

**Estado (03/12/2026):** só leitura e medida. Nenhuma linha do app mudou. Base: ramo `jogos/mundo-polimento-f2` (PR #267, o mundo em aquarela e o polimento sobre a main), commit `6162561`. Ramo deste trabalho: `jogos/arquitetura-diagnostico`.

**Convenção.** **FATO** vem com caminho e linha (lidos no commit acima). **MEDIDO** sai da ferramenta `ferramentas/medir_acoplamento.js` desta pasta (contagem por expressão regular, comentários incluídos, salvo onde está dito). **INFERÊNCIA** é opinião minha, com o motivo. Antes de dizer "acoplado" ou "desacoplado", contei ocorrências e chamadores.

**Como refazer as medidas:** `node docs/game-studio/architecture/ferramentas/medir_acoplamento.js` (sem dependência, menos de 1 s). A prova de conceito do mundo declarativo roda com `node docs/game-studio/architecture/prova-de-conceito/confere_mundo.js --com-venenos`.

Documentos irmãos: `REUSO-MUNDOS-E-PERSONAGENS.md` (a proposta declarativa) e `REUSO-OUTRAS-FAMILIAS.md` (o que serve a outros jogos).

## 1. Resumo

1. O **motor de regras e o motor pedagógico já são um módulo puro**: `jogos.js`, 1.837 linhas, sem DOM, carregado no navegador e no Node (FATO: `jogos.js:42-45`, o invólucro UMD; `jogos.js:3`, "Puro: sem DOM e sem IndexedDB"). As provas do motor rodam sem navegador (`_teste/testa_jogos.js`, 1.402 linhas, 33 venenos).
2. O **motor de regras é da Trilha e de mais nada**: 28 casas, especiais, pontes e duelos são constantes do módulo (FATO: `jogos.js:914`, `:924`, `:926`, `:939`). Não há "percurso" como dado de entrada.
3. O **motor pedagógico serve a qualquer jogo de cartas**: conferir o baralho, corrigir a resposta, montar o monte, registrar o histórico, contar as figurinhas e escrever o relato não sabem que existe tabuleiro (FATO: `jogos.js:227`, `:400`, `:534`, `:589`, `:656`, `:1339`). Não há BNCC no jogo (MEDIDO: 0 ocorrências de "bncc" em `jogos.js` e em `app.js`), e o assunto da carta é texto livre, sem o id do catálogo de tópicos.
4. A **apresentação é um bloco único de 3.965 linhas no `app.js`** (linhas 35.708 a 39.672, 275 kB), com 224 funções de topo, 70 delas lendo o estado global da janela (`jogoTrilha`, `jogoComecar`, `jogoFim`) e 86 mexendo no DOM (MEDIDO). Mais 1.192 linhas no `styles.css` (linhas 4.809 a 6.000).
5. O **Mundo Encantado já é quase declarativo**: uma tabela de dados de 37 linhas (`MUNDO_DA_TRILHA`, `app.js:37481-37517`) com os 28 centros, as regiões, os lugares, os segredos e as 51 peças de ambiente. O que falta para ser "um mundo trocável" são cópias espalhadas: 21 leituras diretas da tabela em 16 funções, 5 linhas com nome de região escrito à mão fora dela, 3 regras de CSS por id de região, e nenhum campo que diga qual mundo a partida usa (MEDIDO e FATO, seção 5).
6. A **configuração não existe como camada**: as escolhas moram na tela de começar (`desenharComecarJogo`, `app.js:36609`, 115 linhas) e em constantes do motor. "Mundo" é derivado do visual (`noMundo()`, `app.js:37528`: circuito e visual lúdico).
7. **Não há outra família de jogo no app.** J1 a J6 são etapas da mesma Trilha; figurinhas, álbum, duelo, ajuda e ateliê do boneco são partes dela. O que já se reaproveita entre telas é o motor pedagógico, o boneco e o álbum.

## 2. Inventário (MEDIDO)

| arquivo ou bloco | linhas | bytes | o que é |
|---|---|---|---|
| `jogos.js` | 1.837 | 115.782 | motor puro (regras, pedagogia, boneco, figuras da carta) |
| `app.js` inteiro | 39.681 | 2.188.422 | o app todo (agenda, folha, biblioteca, jogos...) |
| `app.js`, bloco de jogos (35.708 a 39.672) | 3.965 | 275.112 | telas: lista de baralhos, começar, Trilha, ateliê, álbum, fim |
| `styles.css`, seções de jogos (4.809 a 6.000) | 1.192 | 118.562 | J1 a J5, revisão do tabuleiro, mundo, game feel |
| `arte/trilha-mundo-paisagem.webp` | | 341.296 | a única pintura (1280 x 1024) |
| `sw.js` | 759 | 45.917 | cache: `./jogos.js` e a pintura (FATO: `sw.js:226`, `:235`) |

O motor por seção (MEDIDO, linhas): frações exatas 116; conferidor 184; correção 70; aprovação e hash 62; monte 81; histórico 49; figurinhas 109; partida linear 134; **circuito 458**; resumo 46; ligação com o aluno 30; **boneco 335**; figuras da carta 98.

## 3. Os quatro sistemas

### 3.1 Motor de regras

| assunto | onde (FATO) | modular? |
|---|---|---|
| turnos e rodadas | `passarAVez`, `jogos.js:795`; `e.vez`, `e.rodada` | sim: genérico para N jogadores |
| jogadores | `novaPartida`, `jogos.js:770` (id e nome); a professora como papel do motor (`jogos.js:982`, `:1022`); aluno e convidado só no app (`partida.papeis`, `app.js:36968-36971`) | sim, com um papel especial (professora) embutido nas regras |
| dado | `sorteio` com semente, `jogos.js:1011`; `facesPossiveis`, `:1071`; rolar, `:1177` | sim: determinístico, retomável |
| movimentação | `andarAte`, `:1092`; `valeDoAcerto`, `:1045`; `andaEmParte`, `:1060`; `andarForaDaVez`, `:1286`; teto de 8, `:973` | sim, mas a conta assume circuito fechado (módulo 28) |
| percurso | `CASAS_DO_CIRCUITO = 28`, `:914`; `ESPECIAIS_DA_MEDIA`, `:926`; `especiaisDoTamanho`, `:928`; `casasDoCircuito`, `:944`; a trilha linear com 15, 30 ou 45 casas, `:777` | **não**: constante do módulo; o estado guarda uma cópia (`e.circuito`, `e.casas`, `:1001`), mas o código usa a constante em 8 lugares (`:762`, `:949`, `:1017`, `:1019`, `:1021`, `:1048`, `:1098`, `:1148`) |
| atalhos | `PONTES = { 4: 7, 18: 20 }`, `:924`; a ponte só vale dentro do teto, `:1047-1052` | não: constante, ligada ao ritmo |
| eventos | o motor descreve o que aconteceu em `e.lance` (`{ jogadorId, de, caminho, surpresas, casa, dado, ponte, outros, duelo, cochilo }`, `:1164-1165`, `:1274-1275`, `:1322`), `e.surpresa` e `e.ultimaVolta` | **sim, e é a melhor costura do código**: a tela anima a partir do lance, sem refazer regra |
| voltas | `VOLTAS_DO_TAMANHO`, `:915`; `voltaDaPosicao`, `:1021`; `e.meta`, `:1001` | sim, sobre o módulo 28 |
| vitória | `fimOuProxima`, `:1153` (chegada ou monte); tempo e encerrar, `:1171`; `lider`, `:862` | sim |
| estado | objeto JSON simples, copiado a cada jogada (`copiar`, `:739`; `jogar`, `:809`, nunca muda o que recebe) | sim |
| persistência | no app, não no motor: `guardarPartida`, `app.js:36472`; `lerPartidaGuardada`, `app.js:36458` | sim (seção 7) |

Mistura dentro do motor (FATO): a **escolha da carta pela casa** (`escolherCarta`, `jogos.js:1122`: assunto pela cor, aprofundamento no desafio, tipo corrigível no duelo) é política pedagógica dentro da seção do circuito. Não atrapalha hoje; é o primeiro ponto a separar se outra mecânica quiser a mesma escolha (INFERÊNCIA).

### 3.2 Motor pedagógico

| assunto | onde (FATO) | modular? |
|---|---|---|
| banco de questões | baralho no formato 1 (`{ formato, baralho, cartas }`); `conferirBaralho`, `jogos.js:227` (porte palavra por palavra de `jogos/confere_baralho.py`); gravado em `db.ajustes['jogo:baralho:<id>']`; publicado por `jogos/publicar_baralhos.py` | sim |
| aprovação humana | cada carta nasce `para_conferir` (`:259`); `hashDaCarta` e `estadoDasCartas`, `:454-473`: a carta que muda de conteúdo volta a "para conferir" | sim |
| seleção de conteúdo | `montarMonte`, `:534` (só as aprovadas; "novas", "novas e as que errou", "repetir"; semente; alternativas embaralhadas com o mapa guardado) | sim |
| assuntos | `baralho.assuntos` (texto); no circuito, no máximo 4 cores (`MAX_ASSUNTOS_NO_CIRCUITO`, `:975`) | sim, mas o assunto é texto livre |
| BNCC | **ausente** (MEDIDO: 0). O catálogo `banco/topicos/` tem ids estáveis (`MAT<ano>-<nn>`) e a habilidade da BNCC está anotada só na matemática (`banco/topicos/LEIA-ME.md`); o baralho não cita esses ids | não existe a ligação |
| dificuldade | `nivel` da carta (`base`, `regular`, `aprofundamento`, `:50`) e `premio` 1 a 3; o desafio pede aprofundamento (`:1132`) | parcial: estática, sem adaptação |
| validação da resposta | `corrigir`, `:400` (alternativas pelo índice, número e fração exata com BigInt, verdadeiro ou falso, pares pelo conjunto; a aberta é a professora quem decide) | sim, e é a peça mais reaproveitável |
| feedback pedagógico | `explicacao` é campo obrigatório (`:247`); a dica custa 1 casa; a tela de retorno (`retornoDaCarta`, `app.js:39276`); o relato por modelo, sem IA (`resumoDaPartida`, `:1339`, com `opcoes.jogo` para outro nome de jogo) | sim no motor; a tela está no app |
| histórico | `registrarResposta`, `:589`; `registrarPartida`, `:613` (idempotente pela identidade da partida); chave `jogo:historico:<alunoId>` com `{ vezes, ultima, resultado, acertou }` por `baralho/carta` | sim: não guarda de que jogo veio |
| progressão | figurinhas por assunto (`figurinhas`, `:656`; 3 cartas certas dão a figurinha, 8 a dourada, `:638`) | sim: lê só o histórico |

### 3.3 Apresentação

Tudo no bloco de jogos do `app.js` e nas seções de jogos do `styles.css`. Três desenhos de tabuleiro convivem (FATO):

| desenho | quando | código |
|---|---|---|
| trilha linear (J2, J3) | regra "só o prêmio da carta" | `tabuleiroDaTrilha`, `app.js:37132` (78 linhas); `andarPeao`, `:39353` |
| circuito de estrada (J4 e a revisão do tabuleiro) | circuito no visual do meio ou sóbrio | `tabuleiroDoCircuito`, `:38137` (71 linhas); `animarLance`, `:38397` (113 linhas) |
| mundo pintado (F1 e F2 do polimento) | circuito no visual lúdico | `tabuleiroDoMundo`, `:37641` (54 linhas); `animarLanceNoMundo`, `:37958` (162 linhas); bloco `:37471-38119` (649 linhas) |

| peça | onde (FATO) | observação |
|---|---|---|
| casas | `desenhoDaCasa`, `:37403`; `casaDoMundo`, `:37558` | o tipo vem do motor; cor e forma do assunto vêm de token |
| personagens | peão da trilha linear (`:37194`) e do circuito (`colocarPeao`, `:38254`); `bustoDoMundo`, `:37592`; bichos `BICHOS_DO_MUNDO`, `:37571` (raposa e coruja, SVG em texto); boneco do aluno `Jogos.desenharBoneco`, `jogos.js:1724` | o bicho é escolhido por papel numa linha (`app.js:37601`) |
| interface | painel `desenharLadoDoCircuito`, `:38567` (150 linhas, a maior depois da animação); a carta `cartaDaTrilha`, `:38911`; a resposta `respostaNaCarta`, `:39135`; `tecladoDaCarta`, `:39182`; `paresDaCarta`, `:39226`; `retornoDaCarta`, `:39276` | as quatro peças de resposta quase não dependem da Trilha (seção 5, item 7) |
| animação | WAAPI nos dois animadores; tempos `MOV_*` em `app.js:37813` | o documento 12 (seção 4) promete tokens `--jogo-mov-*` no CSS; **não existem** (MEDIDO: 0 ocorrências de "jogo-mov" no `styles.css` e no `app.js`; o controle positivo `--jogo-curva-` acha 4) |
| efeitos | confete, aviso, marco, baú, fitas (`:37894-37955`) | |
| áudio | Web Audio sintetizado, `SONS_DO_JOGO`, `:37283` (14 sons); `tocarSom`, `:37306` (30 chamadas, MEDIDO) | dois sons têm ramo `noMundo()` dentro (`:37286`, `:37300`) |
| tokens | blocos `--jogo-*` por visual, só no escopo de uma janela do jogo, com trava (`_teste/testa_sistema_visual.js`) | 18 tokens próprios do mundo (ambiente, luz da volta, marco) |

### 3.4 Configuração

| escolha | onde (FATO) | é dado? |
|---|---|---|
| baralho, quem joga, cartas já usadas | `jogoComecar`, `app.js:36560-36562`; `desenharComecarJogo`, `:36609` | estado da tela |
| modo de jogo | `REGRAS_DA_TRILHA` (`dado` ou `premio`), `:36205`; lembrado por aluno no aparelho (`jogo-regra:<alunoId>`, `:36582`) | lista no app |
| duração | `TAMANHOS_DO_CIRCUITO` (1, 2 ou 3 voltas), `:36206`; `TAMANHOS_DA_TRILHA` (15, 30, 45 casas), `:36200` | lista no app, com par no motor |
| disciplina e assuntos | vêm do baralho (`baralho.materia`, `baralho.assuntos`) | dado do conteúdo |
| visual por idade | `VISUAL_DO_ANO`, `jogos.js:1429`; escolhido por aluno (`jogo:avatar:<alunoId>`) | sim |
| mundo | **nenhum**: `noMundo()` = circuito e visual lúdico (`app.js:37528`); o Mundo Encantado é o único | não |
| personagens | boneco por aluno (ajuste `jogo:avatar:`); bicho por papel fixo no código (`:37601`); cor e forma por papel (`CORES_DOS_PAPEIS`, `:36198`; `FORMA_DO_PAPEL`, `:37568`) | parcial |
| regras opcionais | `professoraAtras` (opção na tela); `duelo: true, ajuda: true` passados SEMPRE (`app.js:36986`), valendo só com 2 alunos ou mais (`jogos.js:986`, `:999`) | parcial |

## 4. O que já é modular e o que está preso à Trilha

| peça | já serve fora da Trilha | preso à Trilha | evidência |
|---|---|---|---|
| conferidor, correção, frações | sim | | `jogos.js:227`, `:400`; MEDIDO: das 144 ocorrências de "casa" no motor, 121 estão nas seções da partida e do circuito; no conferidor, na correção, na aprovação, no monte, no histórico e nas figurinhas são 2, ambas do verbo "casar" (`jogos.js:331`, `:635`), e "circuito" aparece só em dois comentários das figurinhas, que usam a mesma cor e forma do assunto (`:637`, `:707`) |
| monte, aprovação, histórico, figurinhas, relato | sim | | `:454-736`, `:1339` |
| boneco do aluno e visual por idade | sim (já é usado na Trilha, no ateliê, no álbum e no fim) | | `:1405-1738`; `Jogos.desenharBoneco` com 7 chamadas (MEDIDO) |
| figuras da carta (relógio, termômetro) | sim | | `:1740-1801` |
| turno, dado com semente, estado imutável, lance | sim como padrão; o código está dentro do circuito | as funções leem `e.circuito` e o módulo 28 | `:1011`, `:1166` |
| percurso, especiais, pontes, duelos, ritmo | | sim | constantes `:914-975`; trava de ritmo calibrada para elas (`_teste/testa_trilha_ritmo.js`, alvo de 8, 14 e 20 cartas) |
| tela da carta (resposta e retorno) | quase | chama `responderCarta` direto e guarda o rascunho em `jogoTrilha.resposta` | `respostaNaCarta` lê `jogoTrilha` 2 vezes; `tecladoDaCarta`, `paresDaCarta` e `retornoDaCarta`, 0 (contagem por função, linhas 38.865 a 39.380) |
| som | o sintetizador sim | dois sons com ramo do mundo; nomes de som por evento da Trilha | `:37273-37309` |
| mundo pintado | a tabela é dado | as leituras da tabela, os nomes de região e os marcos estão espalhados | seção 5 |
| painel, fim, começar | | sim | `desenharLadoDoCircuito` 150 linhas, `desenharFimDoJogo` 87, `desenharComecarJogo` 115 |

## 5. Acoplamentos medidos

Cada item com a contagem; os chamadores foram contados por busca de `nome(` menos a definição (MEDIDO, seção 5 da saída da ferramenta).

1. **A tabela do mundo é lida direto por 16 funções** (21 ocorrências de `MUNDO_DA_TRILHA`): `geometriaDoCircuito` (`:37323`), `centroDaCasa` (`:37330`), `regiaoDaCasa` (`:37529`, 6 chamadores), `lugarDaCasa`, `naCurvaDoMundo`, `casaDoMundo`, `bustoDoMundo`, `ponteDoMundo`, `ambienteDoMundo`, `tabuleiroDoMundo`, `ajustarMundo`, `tocarNoSegredo`, `selosDoMundo`, `passoNoMundo`, `regioesVistasNoMundo` e `colocarPeao` (`:38254`). Trocar de mundo hoje é trocar a constante ou mexer nas 16.
2. **Nomes de região fora da tabela, em 5 linhas** (MEDIDO, seção 6): `PLACAS_DAS_REGIOES` (`:37525`, separada da tabela); o rótulo de acessibilidade "Floresta, Rio, Vale Encantado e Montanha" (`:37666`); a lista dos selos escrita à mão (`:37805`); o marco `'floresta'` na volta e no fim (`:38015`, `:37940`). Mais um conserto de texto específico do mundo: `regiaoDaCasa(casa).em.replace(' Encantado', '')` (`:38674`).
3. **O CSS conhece as regiões pelo id**: 3 regras `[data-marco="rio"|"vale"|"montanha"]` (`styles.css:5982-5984`), mais 13 tipos de peça de ambiente (`.jt-a-*`, 36 regras) pintados para esta pintura.
4. **O ramo `noMundo()` atravessa a tela**: 24 chamadas em 11 funções (`ligarTrilha`, `geometriaDoCircuito`, `miniCasa`, `exprimirNoMundo`, `tabuleiroDoCircuito`, `rolarDado`, `desenharLadoDoCircuito` com 12 delas, `desenharJogoTrilha`, `peaoPequeno`, `responderCarta` e os sons). É o mesmo painel com dois desenhos, e não dois módulos.
5. **Duas animações do lance em paralelo**: `animarLance` (113 linhas) desvia para `animarLanceNoMundo` (162 linhas) na primeira linha (`:38398`). Cada uma reimplementa o laço dos passos, a ponte, quem anda fora da vez e o fim.
6. **Regra do motor escrita à mão na tela, 5 vezes**: "o dado + 2" e "e mais 2" em `:37737`, `:38212`, `:38562`, `:38653`, `:38925`, e `Jogos.A_MAIS_NO_DESAFIO` não é lido pelo app (MEDIDO: está na lista dos 41 exports sem uso). Se o motor mudar o bônus do desafio, cinco textos mentem; a prova do "caso dos 14" (`_teste/testa_jogos_circuito_navegador.js`) acusa só os que ela lê.
7. **O número 28 escrito no mundo**: `% 28` em `naCurvaDoMundo` (`:37540`) e `passoNoMundo` (`:37821`), além das 18 leituras de `Jogos.CASAS_DO_CIRCUITO` no app.
8. **Estado global da janela**: `jogoTrilha` aparece 317 vezes no bloco, em 70 das 224 funções (MEDIDO). Os campos mais lidos: `partida` (86), `anim` (49), `retorno` (25), `geo` (12). O estado da tela é um objeto só, sem fronteira entre "partida", "animação" e "mundo".
9. **As provas de navegador conhecem o DOM e o texto do código**: 173 seletores `jt-` só na prova do circuito; os venenos são trocas de trecho literal (`VENENOS[...] = [['app', '<trecho>', '<trecho envenenado>']]`, `_teste/testa_jogos_circuito_navegador.js:54-63`), cerca de 13 âncoras no `app.js` e 7 no `jogos.js` somadas as cinco provas de jogos, e cada prova confere que a âncora aparece uma vez só (`:301`). Mover código sem atualizar a âncora reprova alto, o que é bom, mas encarece qualquer refatoração.
10. **Colisão de nome**: "trilha" aparece 486 vezes FORA do bloco de jogos e quer dizer outra coisa (as trilhas de estudo do planejamento, com provas próprias em `_teste/testa_trilha.js`, `testa_trilha_dados.js`, `testa_trilha_listas.js`, `testa_trilha_do_zero_voltar.js`). Busca por "trilha" para medir o jogo mede as duas coisas.

O que NÃO está acoplado (contado): o motor não conhece o mundo (0 ocorrências de "mundo" e de "regi" em `jogos.js`); o mundo não decide regra (a tabela só nomeia; `lugarDaCasa`, `:37534`, devolve o nome só se o tipo da casa no motor bater, e cala se não bater); a partida guardada não guarda nada do mundo (seção 7).

## 6. Os outros "jogos" do app e como reusam o motor

Não há outro jogo. O que existe ao redor da Trilha:

| peça | o que reusa | onde |
|---|---|---|
| lista de baralhos e conferência (J1) | `conferirParaGravar`, `estadoDasCartas`, `mudarAprovacao`, `contarEstados` | `app.js:35708-36179` |
| trilha linear (J2, J3) | `novaPartida` sem `circuito`, `jogar` no ramo linear (`jogos.js:812`), estrelas | `app.js:37111-37241` |
| ateliê do boneco (J3, J6) | `normalizarBoneco`, `mudarAvatar`, `sortearBoneco`, `desenharBoneco`, listas de partes | `app.js:36802-36952` |
| figurinhas e álbum (J5) | `figurinhas`, `figurinhasNovas`, `desenharFigurinha` sobre o histórico | `app.js:36354-36456`; também na ficha do aluno no celular (`secaoFigurinhas`, `:36431`) |
| duelo e ajuda (J5) | ramos do circuito no motor (`responderDuelo`, `jogos.js:1298`) | `app.js:38964-39133` |
| jogo teste (J6) | o mesmo começar, sem gravar (`AULA_DO_TESTE`, `:36208`; `guardarPartida` recusa `teste`, `:36473`) | |

Leitura: o reuso acontece no **motor pedagógico** e no **boneco**; o motor de regras tem dois modos (linear e circuito) no mesmo `jogar` por `if (estado.modo === 'circuito')` (`jogos.js:812`), e não uma interface comum.

## 7. Persistência da partida

| o quê | onde | formato (FATO) |
|---|---|---|
| partida em andamento | `localStorage['jogo-partida:<aulaId>']`, só no aparelho, fora da sincronia (`app.js:36187-36190`, `:36197`) | `{ versao: 1 ou 2, id, teste, previa, aulaId, alunoId, baralhoId, opcao, papeis, itens: { cartaId: { ordem, versos } }, estado, dica, menosMovimento, visual, bonecos }` (`app.js:36992-36999`) |
| estado do circuito (versão 2) | dentro da partida | `{ versao: 2, modo: 'circuito', jogadores, posicoes, vez, rodada, casas: 28, tamanho, voltas, meta, circuito: [28 casas { tipo, ponte, vaga, assunto }], assuntos, cartas: { id: { a, n, t } }, monte, premios, voltam, aberta, dado, lance, registros, fim, inicio, semente, sorteios, escudos, professora, professoraAtras, duelo, ajuda, ajudas, estrelas, surpresa, ultimaVolta }` (`jogos.js:998-1007`) |
| leitura | `lerPartidaGuardada`, `app.js:36458` | aceita só versão 1 sem `modo` ou versão 2 com `modo: 'circuito'`; dá id estável à partida antiga sem id; marca `semBaralho` |
| reconciliação | `abrirTrilha`, `app.js:37025` | tira do monte e da fila a carta que saiu do baralho, que mudou de conteúdo ou que ela tirou do jogo |
| histórico | `db.ajustes['jogo:historico:<alunoId>']`, sobe como registro de ajuste | por carta e, em `_partidas`, os ids das 200 últimas partidas gravadas (idempotência) |
| boneco e visual | `db.ajustes['jogo:avatar:<alunoId>']` | `{ versao: 1, boneco, iniciais, visual, atualizadoEm }`; campo a mais de versão nova é mantido (`jogos.js:1462-1490`) |
| preferências do aparelho | `jogo-som`, `jogo-regra:<alunoId>` | texto |

Compatibilidade (FATO e INFERÊNCIA):
- O **circuito fica fotografado no estado** (`e.circuito`, `jogos.js:1001`): mudar as especiais do motor não muda partida guardada. Foi isso que deixou o ritmo de 02/12/2026 entrar sem migração (INFERÊNCIA pelo código; o commit `a47d3df` mudou as pontes).
- **Nada do mundo é guardado**: o mundo vem do visual. Um campo `mundo` novo e opcional é ignorado pela versão anterior do app (a leitura confere só `versao`, `estado`, `baralhoId`, `alunoId`, `jogadores` e `modo`, `app.js:36463-36464`) e, ausente, vale "encantado". Risco baixo também porque a partida não sai do aparelho.
- O histórico não tem o nome do jogo: um segundo jogo que grave na mesma chave soma nas mesmas figurinhas (é o desejável, INFERÊNCIA), mas não dá para separar "acertou na Trilha" de "acertou na Memória" depois.

## 8. A bancada de validação que já existe

| peça | o que faz | reusável |
|---|---|---|
| `_teste/testa_jogos.js` (1.402 linhas, 33 venenos) | motor puro, sem navegador | sim: o padrão serve a qualquer motor novo |
| `_teste/_simula_ritmo.js` e `testa_trilha_ritmo.js` | joga partidas inteiras com semente e reprova o ritmo dos dois lados (rápido e lento), com venenos | o padrão sim; os alvos são da Trilha |
| provas de navegador (`testa_jogos_*_navegador.js`, cinco arquivos, 3.320 linhas) | tela, acessibilidade, geometria do peão na casa, setas | presas ao DOM da Trilha |
| `_teste/_valida_mundo.js` | prints, gravações, folhas de quadros, tempo de quadro com CPU limitada, sessão longa | sim: é a bancada de game feel; só o roteiro é da Trilha |
| `_teste/_prints_tabuleiro.js`, `_teste/_jogos_sinteticos.js` | dados sintéticos e fotografia de estados | sim |
| `prova-de-conceito/confere_mundo.js` (desta pasta) | o mundo contra o app, o CSS e o motor, sem navegador, menos de 1 s, 45 conferências e 8 venenos | é o embrião da trava do mundo |

## 9. Riscos para qualquer refatoração

1. **Âncoras de veneno** (seção 5, item 9): mexer no texto de `ancoraNoCircuito`, `lugarNoCircuito`, `setaDoCircuito` e nos trechos citados exige mudar as provas no mesmo commit.
2. **Ritmo**: qualquer mudança em casas, especiais ou pontes passa pela trava de ritmo; ela foi calibrada para o percurso atual.
3. **Arquivo único de 39.681 linhas**: dividir o `app.js` mexe em ordem de carga, no cache do service worker e no `mapa_provas.tsv`; o projeto não tem empacotador nem dependência nova (`PROJECT_CONTEXT.md`, "Restrições").
4. **Sessões em paralelo no mesmo bloco**: o bloco de jogos mudou em nove PRs em três dias (FATO pelo `git log --merges`: #259 a #266 entre 01 e 03/12/2026, e o #267 aberto); refatoração grande conflita com o trabalho em curso (INFERÊNCIA).
5. **O visual sóbrio e o do meio dependem do desenho de antes**: não podem quebrar quando o mundo mudar (a prova do circuito mede os dois caminhos, `_teste/testa_jogos_circuito_navegador.js:620`).

## 10. Recomendações (resumo; o detalhe está nos documentos irmãos)

- **P0 (pequeno, sem mudar o que a criança vê):** juntar no objeto do mundo o que hoje está espalhado (placas, selos, marco da largada, rótulo, o `replace(' Encantado')`, o `% 28`) e promover `confere_mundo.js` a trava do portão. Trocar os 5 textos de "+ 2" por `Jogos.A_MAIS_NO_DESAFIO`. Corrigir o documento 12 (os tokens `--jogo-mov-*` não existem) ou criá-los.
- **P1 (quando houver o segundo mundo aprovado):** o mundo como arquivo de dados carregado como o `jogos.js` (`mundos.js`, UMD), um campo `mundo` opcional na partida e a escolha do mundo.
- **P2 (quando houver a segunda família de jogo):** separar a tela da carta (resposta e retorno) da Trilha, com o retorno da resposta por função passada; o som e os tempos de movimento num lugar comum.
- **P3 (só com um segundo percurso real):** o percurso como dado do motor (`e.casas` no lugar da constante, especiais e pontes de entrada), com a simulação de ritmo refeita para ele.
- **Não fazer agora:** motor genérico de tabuleiro, grafo de percursos, divisão do `app.js` em módulos, desenho dos bichos em JSON, barramento de eventos. Os motivos estão na seção 6 de `REUSO-MUNDOS-E-PERSONAGENS.md`.
