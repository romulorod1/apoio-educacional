# Reuso da Trilha em outras famílias de jogos

**Estado (03/12/2026):** levantamento, sem mudança no app. Base e convenção (FATO, MEDIDO, INFERÊNCIA) iguais às do `DIAGNOSTICO.md`. As famílias são as da seção 9 do pedido do dono: memória, associação, quebra-cabeças, investigação, construção, recursos, interpretação textual, lógica, matemática contextualizada e aventuras narrativas.

**A resposta curta.** O que vale ouro para qualquer família já está pronto e testado sem navegador: o **motor pedagógico** (conferir o baralho, aprovar carta por carta, montar o monte, corrigir, guardar o histórico, contar figurinhas e escrever o relato), o **boneco** e o **padrão do motor de regras** (estado imutável, semente, um "lance" que conta o que aconteceu para a tela animar). O que está preso à Trilha é a tela: a carta, o som e os tempos de movimento moram no bloco do `app.js` e chamam funções da Trilha pelo nome. A extração deles é pequena e só vale quando a segunda família começar.

## 1. Os componentes

| componente | onde (FATO) | já serve como está | falta para servir | custo da extração (INFERÊNCIA pelas contagens) |
|---|---|---|---|---|
| **conferidor do baralho** | `conferirBaralho`, `jogos.js:227`; o par em Python `jogos/confere_baralho.py`, comparado pela prova (`_teste/testa_jogos.js:159`) | sim, para os 5 tipos: alternativas, número, verdadeiro ou falso, pares, aberta | tipo novo (ordenar, completar, imagem) exige mudar os DOIS conferidores e o `FORMATO_DO_BARALHO.md` da coordenação | médio por tipo novo: duas implementações e a prova de paridade |
| **aprovação carta por carta** | `hashDaCarta`, `estadoDasCartas`, `mudarAprovacao`, `jogos.js:454-497`; a tela da conferência, `app.js:35979-36122` | sim | nada | zero |
| **seleção do conteúdo** | `montarMonte`, `jogos.js:534` (aprovadas, novas, erradas, repetir, semente, alternativas embaralhadas) | sim | a escolha por casa (`escolherCarta`, `jogos.js:1122`) está dentro do circuito; outra mecânica que queira "carta do assunto X" ou "carta difícil" copia ou extrai | pequeno: 25 linhas puras |
| **correção** | `corrigir`, `jogos.js:400`, com frações exatas em BigInt (`:66-180`) | sim; é a peça mais reaproveitável | correção de texto livre continua com a professora (a aberta) | zero |
| **histórico e idempotência** | `registrarResposta`, `registrarPartida`, `jogos.js:589-627`; chave `jogo:historico:<alunoId>` | sim; toda família que grava resultado por carta entra nas mesmas figurinhas | não registra de que jogo veio (separar estatística por jogo exigiria um campo novo, opcional) | pequeno, só se pedirem |
| **figurinhas e álbum** | `figurinhas`, `jogos.js:656`; `albumDoAluno`, `app.js:36368`; o álbum também na ficha do celular (`:36431`) | sim: é a progressão entre jogos, lê só o histórico | nada | zero |
| **relato da partida** | `resumoDaPartida`, `jogos.js:1339`, com `opcoes.jogo` ("Jogamos a Memória de...") | sim | nada | zero |
| **figuras da carta** | `desenharFigura`, `jogos.js:1760` (relógio e termômetro graduados, sem entregar a resposta) | sim | outras figuras (régua, balança, gráfico, mapa) | pequeno por figura, no motor puro |
| **tela da carta** (pergunta, resposta, retorno) | `cartaDaTrilha`, `app.js:38911`; `respostaNaCarta`, `:39135`; `tecladoDaCarta`, `:39182`; `paresDaCarta`, `:39226`; `retornoDaCarta`, `:39276` | **quase**: o teclado já aceita `{ prefixo, rotulo, aoConferir }` e o duelo o reusa com outro retorno (`app.js:39047`) | as outras peças chamam `responderCarta(` (7 vezes) e `desenharCamadaDaTrilha()` (4 vezes) pelo nome, e o rascunho fica em `jogoTrilha.resposta` (2 vezes); `cartaDaTrilha` lê o prêmio e o selo do circuito | pequeno: passar `aoResponder` e `redesenhar` como no teclado; cerca de 13 pontos; a âncora de veneno `var original = Jogos.indiceOriginal({ ordem: ordem }, pos);` (prova da Trilha) muda junto |
| **feedback** | o retorno "certo" e "ainda não" (`retornoDaCarta`); as regras de erro sem castigo e os quatro degraus (`12-GAME-POLISH.md`, seções 1 e 3; `design-system/GAME_FEEL.md`) | as regras sim (são documento); a tela é a da carta | nada além da tela da carta | junto com a tela da carta |
| **áudio** | `SONS_DO_JOGO`, `nota`, `acordarSom`, `tocarSom`, `app.js:37242-37309` (14 sons sintetizados, sem arquivo) | o sintetizador sim | 2 sons têm `noMundo()` dentro (`:37286`, `:37300`); o botão de som está na janela da Trilha | pequeno: o sintetizador sai como está; a variação do mundo vira parâmetro |
| **tempos e curvas de movimento** | `MOV_*`, `app.js:37813`; `--jogo-curva-estalo`, `--jogo-curva-sai` no CSS | os valores sim (`12-GAME-POLISH.md`, seção 4) | os tokens `--jogo-mov-*` que o documento 12 promete **não existem** (MEDIDO: 0); os tempos estão só no JavaScript da Trilha | pequeno: criar os tokens num bloco comum do jogo |
| **boneco e ateliê** | `normalizarBoneco` a `desenharBoneco`, `jogos.js:1405-1738` (puro); ateliê, `app.js:36802-36952` | sim; já é usado em quatro telas | os rostos além de feliz e normal (`REUSO-MUNDOS-E-PERSONAGENS.md`, seção 3) | zero para usar; pequeno para rostos novos |
| **bichos e contrato de personagem** | `BICHOS_DO_MUNDO`, `app.js:37571`; contrato em `prova-de-conceito/personagens.json` | o contrato sim | o desenho mora dentro do bloco do mundo | pequeno |
| **padrão do motor de regras** | `jogar(estado, acao)` sem mexer no que recebe (`jogos.js:809`); `sorteio` com semente (`:1011`); `e.lance` (`:1164`); `erroDeJogada` com código (`:740`) | como padrão, sim | não há interface comum: linear e circuito dividem `jogar` por `if` (`:812`) | não extrair: copiar o padrão num motor novo é mais barato que generalizar |
| **persistência da partida** | `guardarPartida` e `lerPartidaGuardada`, `app.js:36458-36487` (`jogo-partida:<aulaId>`, fora da sincronia) | o padrão sim | a leitura aceita só os modos da Trilha (`:36464`); uma família nova pede outro `modo` ou outro prefixo | pequeno |
| **mundo, regiões, segredos, avisos** | `app.js:37471-38119` | para aventuras narrativas, sim (é o andaime de lugar e história) | ver `REUSO-MUNDOS-E-PERSONAGENS.md` | P0 e P1 daquele documento |
| **bancada de validação** | `_teste/testa_jogos.js` (motor puro, 33 venenos); `_teste/_simula_ritmo.js` com `testa_trilha_ritmo.js` (partidas inteiras com semente, reprova rápido e lento); `_teste/_valida_mundo.js` (prints, gravações, tempo de quadro com CPU limitada, sessão longa); `_teste/_jogos_sinteticos.js`; `prova-de-conceito/confere_mundo.js` | o padrão sim; os alvos são da Trilha | um simulador de ritmo para a mecânica nova (duração da partida, cartas por partida) | médio: cada família precisa do seu alvo de ritmo |

## 2. Por família

Tamanho: P (dias de agente, reusa quase tudo), M (motor de regras novo pequeno e tela nova), G (conteúdo ou formato novo e motor novo). Todos INFERÊNCIA, pelo que existe.

| família | o que já serve | o que falta | tamanho |
|---|---|---|---|
| **memória** (achar pares virando cartas) | o tipo `pares` do formato (3 a 6 pares por carta, `jogos.js:302-309`) já dá as peças; histórico, figurinhas, relato, boneco, som | o motor da mecânica (virar, lembrar, combinar), a grade de cartas, o ritmo (quantos pares por partida) | M |
| **associação** (ligar colunas) | `pares` e a tela `paresDaCarta` prontos, com versos embaralhados guardados (`partida.itens[...].versos`) | pouco além da tela da carta extraída e de uma moldura de jogo | P |
| **quebra-cabeças** | boneco, som, feedback, histórico | peças e encaixe: nenhum tipo do formato descreve isso; conteúdo novo e motor novo | G |
| **investigação** (pistas até a resposta) | a carta `aberta` com a professora decidindo; o mundo (lugares, segredos que respondem ao toque) | pista encadeada (uma carta abre a outra): o formato não liga cartas entre si | G |
| **construção** | boneco e ateliê (o padrão "montar escolhendo de listas fixas", `normalizarBoneco`) | o que se constrói e a regra de quando a construção avança | G |
| **recursos** (ganhar e gastar) | o motor de regras como padrão (estado imutável, lance) | economia, balanço e um simulador de ritmo próprio | G |
| **interpretação textual** | alternativas, verdadeiro ou falso, aberta; o relato | **texto-base compartilhado por várias cartas**: o formato não tem (os campos conferidos estão em `jogos.js:234` e `:247`; campo a mais não é recusado, mas nada o mostra) e o texto longo pede tela de leitura | M |
| **lógica** | alternativas, número, verdadeiro ou falso; a semente | tipo "ordenar" (sequência) não existe; desafios gerados por regra precisariam de gerador no motor | M |
| **matemática contextualizada** | o que há de mais forte: número com conta conferida, fração exata, figuras de relógio e termômetro, unidade (`lerDigitado`, `jogos.js:372`) | figuras novas (régua, dinheiro, balança, gráfico); o contexto vem do enunciado | P a M |
| **aventuras narrativas** | o mundo pintado inteiro (regiões, lugares, segredos, avisos, marcos, luz da volta) e o circuito como espinha | a história (texto por região, escolhas); se houver escolha de caminho, o percurso deixa de ser um anel e o motor muda | M a G |

## 3. Lacunas do motor pedagógico (valem para todas)

| lacuna | FATO | consequência |
|---|---|---|
| sem BNCC e sem o id do tópico | 0 ocorrências de "bncc" em `jogos.js` e `app.js`; o assunto da carta é texto livre (`jogos.js:256`); o catálogo `banco/topicos/` tem ids estáveis que o baralho não cita | não dá para dizer "este aluno já viu a habilidade X em qualquer jogo"; as figurinhas casam por texto sem acento (`jogos.js:635-669`) |
| dificuldade estática | `nivel` de 3 valores e `premio` de 1 a 3 (`:50`, `:257`) | nenhuma adaptação ao aluno; o "desafio" só pede aprofundamento |
| um baralho por partida | `comecarPartida` monta o monte de um baralho só (`app.js:36953-36962`) | revisão misturada de vários baralhos exige mudar o começar |
| conteúdo novo passa por dois conferidores | o JavaScript e o Python dizem o mesmo, palavra por palavra (`jogos.js:8-10`) | todo tipo novo custa em dobro, de propósito (é a garantia de que o publicador e o tablet aceitam o mesmo) |

Recomendação para as lacunas: nenhuma agora. A ligação com o id do tópico (um campo opcional `topico` na carta, conferido contra `banco/topicos/`) é a que mais rende quando houver segunda família, porque é ela que junta o progresso entre jogos (INFERÊNCIA).

## 4. O que extrair, e quando

O gatilho é a segunda família entrar em especificação. Antes disso, extrair é especulação (não se sabe o que a família nova pede da carta). Na ordem:

1. **A tela da carta** (pergunta, resposta, retorno) com `aoResponder` e `redesenhar` passados, como o `tecladoDaCarta` já faz para o duelo. Cerca de 13 pontos de mudança; uma âncora de veneno muda junto; as provas da Trilha e do J5 confirmam que nada mudou para a criança.
2. **O som** num bloco próprio, com a variação do mundo como parâmetro (2 sons).
3. **Os tokens de movimento** no CSS (`--jogo-mov-*`, que o documento 12 já cita) e as constantes `MOV_*` lidas de um lugar só.
4. **A escolha da carta por critério** (`escolherCarta`) como função pura separada do circuito, se a família nova quiser "carta do assunto X" ou "carta difícil".

Não extrair: o motor de regras (cada família tem o seu, copiando o padrão), o painel da Trilha, a tela de começar (cada jogo pergunta coisas diferentes; reaproveitar as peças de escolha, não a tela).

## 5. Roteiro (P0 a P3)

| prioridade | o quê | por quê | custo |
|---|---|---|---|
| **P0** | os 5 textos com "+ 2" lendo `Jogos.A_MAIS_NO_DESAFIO`; o documento 12 corrigido sobre os tokens `--jogo-mov-*` (ou os tokens criados); o P0 do mundo (`REUSO-MUNDOS-E-PERSONAGENS.md`, seção 5) | regra e documento que já divergem ou vão divergir calados | menos de um dia |
| **P1** | ao especificar a segunda família, o brief usa a tabela da seção 2 e já nasce com motor puro no padrão do `jogos.js`, prova sem navegador com venenos e alvo de ritmo | o que fez a Trilha dar certo foi o motor puro e testado | parte do brief |
| **P2** | as extrações da seção 4, na primeira PR da segunda família, não antes | só ela diz o que a carta precisa | pequeno |
| **P3** | o id do tópico na carta (e, se a professora quiser, a BNCC por ele); estatística por jogo no histórico | progresso entre jogos | médio: formato, dois conferidores, publicador |
