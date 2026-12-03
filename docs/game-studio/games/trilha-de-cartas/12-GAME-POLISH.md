# 12. Game Polish: do mundo bonito ao jogo prazeroso

**Estado (03/12/2026): especificado, criticado (9.3) e implementado em duas fatias: F1 no PR #266 (o mundo no app) e F2 no PR seguinte (game feel, som, painel e desempenho; a F2 e a F3 do plano foram juntas, porque cada som é do mesmo momento da animação e as lentes precisam ver os dois).** Base: o baseline A aprovado pelo dono (documento 11, seção 10) e o ramo `jogos/mundo-polimento`. Regras, ritmo e pedagogia do `jogos.js` não mudam (28 casas, especiais, pontes 4 para 7 e 18 para 20, teto de 8, professora 2 atrás, voltas). O mundo pintado vale só no visual lúdico; o do meio e o sóbrio continuam com o tabuleiro atual.

**O pedido, em uma linha:** transformar um jogo visualmente bonito em um jogo prazeroso de jogar, com refinamento e não excesso: toda animação, som ou peça nova tem uma finalidade que a criança entende ou sente.

Convenção (a mesma do documento 11): **FATO LIDO**, **SÓ BUSCA**, **INFERÊNCIA**, **MEDIDO**. As fontes de cada recomendação estão na seção 9 e em `knowledge/SOURCES.md`.

## 1. As cinco regras que decidem tudo

1. **Proporção.** O retorno cresce com o tamanho do acontecimento, em quatro degraus (seção 3). Um acerto comum não ganha a festa do fim. (skill externa `game-feel`: retorno em níveis proporcionais ao evento, 2 a 3 canais por evento; `nw-game-feel` regra 2.)
2. **Nunca atrasar o jogo.** Nenhum evento passa de 1,2 s, salvo a caminhada (até 1,9 s com 8 casas) e o fim (até 2,2 s); um toque em qualquer lugar pula tudo, e o toque que pula não vale como clique (já é assim desde o J4). (`nw-game-feel` regra 3; `game-feel` externa: retorno nunca bloqueia a entrada.)
3. **O erro nunca é castigo.** Nada treme, nada fica vermelho cheio, nenhum som grave ou de "buzina", o personagem não fica triste: fica pensativo e animado para a próxima. A frase diz o que acontece agora (a carta volta) e encoraja. (`nw-game-feel` regra 6; `knowledge/CHILD_UX.md`, "erro sem castigo"; pesquisa da seção 9.)
4. **O mundo para quando a criança pensa.** Com a carta aberta, a pausa aberta, a aba oculta ou o movimento reduzido, nenhum laço anda. (`GAME_FEEL.md`, "Mundo vivo"; princípio 8 do documento 11, detalhes sedutores.)
5. **Legibilidade vence enfeite.** Texto do jogo com contraste 4,5:1, símbolos 3:1, alvo de toque de 48 dp, cor nunca sozinha (PRINCIPIOS.md, padrão 8; benchmark 2.3 e 3.4; `game-ui-ux` externa).

## 2. Orçamento

| recurso | teto | por quê |
|---|---|---|
| efeitos de EVENTO ao mesmo tempo | 3 (por exemplo: personagem andando, aviso de região, marco celebrando) | mais que isso disputa o olhar; a criança perde "o que aconteceu" (INFERÊNCIA, `game-feel` externa: 2 a 3 canais) |
| peças de ambiente (laço) | 50 no total, no máximo 14 por região; todas pequenas, salvo a sombra de nuvem e a luz da volta | medido no protótipo: 50 peças a 16,7 ms com CPU a 6x (documento 11, 9.3) |
| duração de evento | 1,2 s; caminhada até 1,9 s; fim até 2,2 s | rodada de 2 jogadores dura pouco; a professora conduz |
| tempo de resposta ao toque | 100 ms (o botão afunda, o dado se encolhe para pular) | `nw-game-feel` regra 1; `gamedev-ux-designer`: retorno em até 100 ms |
| piscar | nada acima de 3 vezes por segundo; nenhum flash de tela | WCAG 2.3.1, citado na `game-feel` externa |
| som: volume | pico de ganho 0,12 (acerto e festa); 0,03 a 0,06 nos sons de passo e toque; erro abaixo do acerto | o tablet fica na mesa, a 40 cm, com a professora falando (INFERÊNCIA) |
| som: duração | até 0,4 s por som de evento; fanfarra do fim até 1,2 s | fadiga de repetição (seção 9) |
| som: simultâneo | 2 sons de evento no máximo; o passo cede ao acerto | |
| som: silêncio | sem música e sem som de ambiente em laço; silêncio com a carta aberta e na pausa; desligado por padrão | o jogo é de aula: a voz é da professora (INFERÊNCIA) |
| peso novo no cache | 1,5 MB no máximo para o jogo inteiro; 500 kB por pintura | documento 11, seção 5 |
| memória decodificada | uma pintura por vez na tela (5,0 MB a 1280 x 1024) | documento 11, 9.2 |
| tempo de quadro DURANTE a animação | mediana de 16,7 ms e p95 abaixo de 20 ms com CPU a 4x; a 6x, p95 abaixo de 34 ms | `nw-game-feel`, seção Mundo vivo |

## 3. Os quatro degraus do retorno

| degrau | acontecimento | canais (no máximo 3, mais o texto) |
|---|---|---|
| 1. toque | botão, casa, segredo, dado | movimento curto do próprio alvo; som de toque (se ligado); fala da Pipa quando informa |
| 2. lance | dado parado, acerto, em parte, erro, ponte, baú, descanso | personagem (expressão e corpo); destino ou objeto do mundo; som curto |
| 3. lugar | chegar a uma região nova, completar uma volta | marco da região; aviso no alto do mundo; som de dois a quatro tons |
| 4. viagem | fim da partida | todos os personagens felizes; confete curto; fanfarra; depois a tela do fim |

O confete deixa de sair em todo acerto (era assim desde o J2) e fica para a volta completa e o fim. Motivo: proporção. Um acerto comum já tem o personagem feliz pulando, o som e o painel "Mandou bem".

## 4. Tokens de movimento (reutilizáveis nos próximos jogos)

Valem em `app.js` (constantes `MOV_*`) e em `styles.css` (bloco de tokens `--jogo-mov-*` do `#modal-jogo-trilha`).

| token | valor | uso |
|---|---|---|
| `instante` | 100 ms, `cubic-bezier(.2,.8,.2,1)` | botão afundando, dado se encolhendo ao toque |
| `curto` | 200 ms, mesma curva | aparecer e sumir de selo, número de passo, cartão do painel |
| `pulo` | 300 ms por casa (até 6 casas); 1800 / n ms com 7 ou 8 casas, nunca abaixo de 220 ms | caminhada casa a casa |
| `antecipa` | 90 ms | o personagem se encolhe antes de sair e antes da ponte |
| `pouso` | 140 ms, amassa 14% (último pulo 18%) | volta ao repouso |
| `ponte` | 900 ms, `ease-in-out` | travessia, com 4 passinhos |
| `estalo` | 350 ms, `cubic-bezier(.3,1.6,.5,1)` (passa do ponto e volta) | tampa do baú, casa tocada |
| `aviso` | entra em 220 ms, fica 1,3 s, sai em 300 ms | aviso de região, de volta |
| `respira` | 3,2 s em laço, escala vertical 1 a 1,025 | personagem parado |
| `pisca` | a cada 5,2 s | olhos do personagem |
| `festa` | 1,4 s | confete da volta e do fim |

Curva padrão de entrada: desacelerando (`ease-out`); de saída: acelerando; de deslocamento: `ease-in-out`. Nada linear, salvo a água e as nuvens (laço contínuo).

**Onde cada token mora no código (P0 de arquitetura, 03/12/2026, PR #271).** No `styles.css`, no bloco de tokens do `#modal-jogo-trilha`, existem os 5 que o CSS usa: `--jogo-mov-curto` (200ms: número do caminho e cartão do painel), `--jogo-mov-estalo` (.35s: tampa do baú), `--jogo-mov-aviso` (220ms: o aviso entra e sai), `--jogo-mov-respira` (3.2s) e `--jogo-mov-pisca` (5.2s). A trava `_teste/testa_mundo_da_trilha.js` reprova token usado sem definição, definido sem uso e definido fora do bloco. Os tempos do JavaScript continuam nas constantes `MOV_*` do `app.js`, sem token de CSS. Diferenças entre a tabela acima e o código que o P0 conferiu (já existiam antes dele e ele não as mudou; a lista não cobre a tabela inteira): `instante` não tem uso; `ponte` anda em 1000 ms (`MOV_PONTE`), não 900; `antecipa` e `pouso` não são 90 e 140 ms, são 14% da duração de cada passo (cerca de 42 ms num passo de 300 ms, em `passoNoMundo`), e o amassado é 12% (18% no último pulo), não 14%; o aviso sai em 220 ms (a mesma transição da entrada), não 300; a casa tocada anima em 300 ms, e só a tampa do baú usa os 350 ms do `estalo`. A `festa` confere: o confete do fim dura 1,4 s (`confeteNoMundo(28, 1400)`, que escreve a duração no estilo de cada pedaço e vence o `1s` da regra `.jt-confete-mundo`), e o da volta 1 s; a tela do fim espera 1600 ms (`MOV_FESTA_FIM`).

## 5. Momento a momento

Colunas: **finalidade** (o que a criança entende ou sente), **animação**, **som**, **movimento reduzido**, **custo**, **influência** (skill ou fonte, caminho e resumo).

| momento | finalidade | animação | som | movimento reduzido | custo | influência |
|---|---|---|---|---|---|---|
| personagem parado | "é um bicho vivo, e é a vez dele" | respira (`respira`) e pisca (`pisca`); o da vez tem o anel na cor dele, que pulsa devagar (2,4 s) | nenhum | parado; o anel fica aceso sem pulsar | 2 a 4 elementos SVG pequenos | `GAME_FEEL.md` Mundo vivo (personagem); entrevista de animação do documento 11 (S28: a animação comunica o estado) |
| personagem andando | "ele anda pelo caminho que a regra mandou, casa por casa, contando" | antecipação (`antecipa`), arco pela curva pintada (`pulo`), corpo vira para o lado em que anda (espelho em 120 ms), sombra no chão encolhe quando ele sobe, pouso amassado (`pouso`) | um "toc" curto por casa, tom subindo a cada casa (a criança ouve a conta) | vai direto à casa final; o número de passos continua escrito | WAAPI em um `g`; sombra em outro | 12 princípios: antecipação, arco, amassar e esticar, desacelerar (seção 9); `game-feel` externa (todo movimento tem curva); protótipo do documento 11 |
| personagem chegando | "chegou; é aqui" | último pouso mais amassado (18%) e duas bolinhas de poeira que somem em 300 ms | o último "toc" um tom acima | sem poeira | 2 `i` por 300 ms | princípio de "follow-through" (seção 9) |
| expressões | "ele pensa, fica feliz, descansa" | troca de olhos e boca: pensando (carta aberta), feliz (acerto e fim), contente (em parte), animado (erro: olhos abertos e sobrancelha para cima, nunca triste), dormindo (descanso) | nenhum | iguais (não dependem de movimento) | troca de classe | `nw-child-ux` (a expressão conta o estado); pesquisa de feedback não punitivo (seção 9) |
| dado rolando | "o dado é meu e é agora" (o dado volta a ser protagonista, achado M9 do parecer 2) | toque: encolhe (`instante`); tomba em perspectiva com desaceleração (cerca de 650 ms); pousa com quique; o número cresce 15% e volta; a casa de destino acende e os números de passo aparecem um a um (40 ms de intervalo) mostrando o caminho | chacoalhar com batidas cada vez mais espaçadas e um "toc" de pouso | sem tombo: a face aparece direto, destino e números juntos | troca de SVG em 7 quadros (já existe) | `nw-game-feel` regra 1 e 2; parecer 2, M9 |
| chegada a uma região | "cheguei num lugar novo da viagem" | aviso no alto do mundo ("Chegou ao Rio!", `aviso`), o marco da região faz o gesto dele uma vez (seção 6), o selo da região no painel ganha o visto | dois tons subindo | aviso e selo, sem gesto do marco | 1 aviso, 1 marco | `level-design` externa (marco alto e único orienta); Candy Crush (S18: cada região com paleta, o mapa celebra o avanço) |
| baú (casa de sorte) | "achei um tesouro!" | o personagem pousa, a tampa abre com estalo (`estalo`), três estrelas sobem (500 ms), o painel diz a surpresa; o baú fecha quando o personagem sai | arpejo curto de 4 notas | tampa aberta sem estalo, estrelas paradas | 1 `g` | protótipo do documento 11; `game-feel` (degrau 2) |
| ponte | "posso cortar caminho porque acertei" | a ponte acende (200 ms), o personagem se encolhe (`antecipa`), atravessa em linha com 4 passinhos (`ponte`), uma luz pequena corre na frente dele, pouso no outro lado | "toc" de madeira por passinho, mais baixo que o passo | vai direto; a ponte fica acesa 400 ms | WAAPI no personagem e na luz | parecer 2 (a travessia tem de ser vista); `nw-game-feel` regra 2 |
| acerto | "acertei, e é isso que me faz andar" | na carta: a opção certa fica verde com ✓; fora: o personagem fica feliz, dá um pulinho no lugar (240 ms) e sai andando | dois tons subindo (já existe) | igual, sem pulinho | baixo | PEDAGOGY (a resposta certa É o movimento); `game-feel` (degrau 2) |
| em parte | "quase tudo certo; ando um pouco" | personagem contente (sorriso pequeno), anda o dado menos 1 | um tom só, médio | igual | baixo | regra do motor (A_MENOS_EM_PARTE) |
| erro | "ainda não, e tudo bem: a carta volta" | na carta: a certa aparece em verde, a escolhida com borda suave (sem vermelho cheio); o personagem fica animado e acena com a cabeça (300 ms); nada volta casa | dois tons descendo em tom maior, mais baixo que o acerto | igual, sem aceno | baixo | `nw-game-feel` regra 6; seção 9 (feedback formativo, mentalidade de crescimento) |
| volta completa | "dei uma volta inteira no mundo" | a bandeira do acampamento sobe e tremula (1 s), a luz do mundo muda (entardecer na volta 2, noite estrelada na 3), confete curto (`festa`, 16 pedaços) | quatro tons subindo | bandeira já em cima; luz troca sem transição; sem confete | 1 marco, 1 camada de luz, 16 peças por 1,4 s | documento 11 (o mundo muda com a volta, S18) |
| fim da partida | "completamos a viagem!" | todos os personagens felizes e pulando, confete (`festa`, 28 pedaços), e só então a tela do fim (até 2,2 s, pulável) | fanfarra de 6 notas, 1,2 s | personagens felizes parados, sem confete; a tela do fim vem em 600 ms | 28 peças por 1,4 s | `game-feel` (degrau 4) |
| toque numa casa | "o que é esta casa?" | a casa dá um estalo de escala (300 ms) e a Pipa diz o que ela é e o que vale | "plim" muito baixo | sem estalo; a fala continua | 1 `g` | documento 11, 8.3 (o mundo responde) |
| toque num segredo do cenário | "o mundo tem coisas para descobrir" | 6 brilhos no lugar (1 s) e a fala da Pipa; não responde com carta aberta nem durante a caminhada | sino muito baixo | só a fala | 6 `i` por 1 s | parecer 1, "o que falta para explorar" |
| botões | "meu toque funcionou" | afundam 3 px com a sombra encolhendo (`instante`); desabilitado fica com opacidade e sem sombra | nenhum (o som é do que o botão faz) | igual | CSS | `nw-game-feel` regra 1; benchmark 2.3 |
| painel | "o que aconteceu e o que faço agora" | o cartão novo entra subindo 8 px com opacidade (`curto`); a barra de voltas enche em 400 ms; o selo da região ganha o visto com estalo | nenhum | troca sem transição | CSS | `game-ui-ux` externa (o HUD reage a eventos); `gamedev-hud-engineer` |

## 6. Marcos por região

Um por região, com função escrita. Todos em camadas por cima da pintura (a pintura não muda), com o traço de tinta da própria pintura e sem vetor decorativo solto (lição do documento 11, 6.3: vetor por cima de pintura parece sujeira; por isso cada marco é luz, movimento ou um objeto pequeno de tinta, como as pontes, que funcionaram).

| região | marco | orienta | conta história | celebra a chegada |
|---|---|---|---|---|
| Floresta | o Acampamento da Largada (barraca pintada) com uma bandeira de tinta no mastro | é onde se conta a volta | "a barraca espera a volta dos viajantes" (segredo) | a bandeira sobe e tremula na volta completa |
| Rio | a cachoeira (pintada) e o curso de água | o brilho da água corre num sentido só, da cachoeira para o lago (o Rio lê como rio, e não como lagoa: ALTO 3 do parecer 1, sem repintar) | "é dela que nasce o Rio" (segredo) | a névoa da cachoeira cresce e um peixinho salta do lago, uma vez |
| Vale Encantado | a árvore mais velha do Vale (pintada) | a aura dela é a luz mais forte do mapa | "ela acende quando anoitece" (segredo) | a aura acende forte por 1,2 s e os vagalumes se juntam em volta |
| Montanha | o cume com a caverna (pintados) e uma bandeirinha de tinta no pico | a neve cai só no alto, e mais forte com alguém na Montanha (a Montanha vira lugar pelo clima, sem repintar: A3 do parecer 2) | "dizem que o eco responde a tabuada" (segredo) | a bandeirinha do cume desenrola e a neve rodopia uma vez |

A conferência é visual (print em 1280 x 800 e 800 x 1280) e pelo crítico cego: se um marco parecer colado, ele sai.

## 7. A linguagem da aquarela na interface

Discreto e sem perder contraste. Nada disso muda texto, tamanho de alvo nem ordem de leitura.

| peça | o que muda | o que NÃO muda |
|---|---|---|
| cartões do painel | fundo de papel (creme claro, com grão de papel muito leve), borda de tinta marrom de 2 px com cantos levemente desiguais, sombra macia quente | texto escuro 4,5:1 ou mais; espaçamento |
| botão principal | o coral continua; a sombra de baixo vira tinta (marrom escuro) | tamanho, rótulo, contraste do texto branco sobre coral |
| carta | a mesma moldura de papel e tinta; cabeçalho na cor da categoria (já existe) | as opções, o tamanho da letra e as cores de certo e de "ainda não" |
| placar | as barras de volta viram uma trilha de terra que enche com a cor do jogador | a barra continua barra; o texto da volta |
| selos de região | ícone pequeno de cada região (folha, gota, cristal, pico) ao lado do nome, com visto e ponto da região atual | cor nunca sozinha (M6 do parecer 2) |
| moldura do mundo | borda de madeira pintada (já existe) | |

## 8. Desempenho

- Só `transform` e `opacity` animam; nada de `will-change` permanente; nenhum filtro animado.
- A pintura entra com `decoding="async"` e `img.decode()` antes de aparecer, para não travar o primeiro quadro.
- Laços do ambiente param (`animation-play-state: paused`) com a carta, a pausa e a aba oculta (`visibilitychange`); somem no movimento reduzido.
- O som: um `AudioContext` só, criado no primeiro toque, suspenso com a aba oculta e retomado no toque seguinte; cada nota com envelope (sem clique) e desligada logo depois.
- Medir o tempo de quadro DURANTE a caminhada, a ponte, o baú e a volta, com a CPU a 4x e 6x, em 1280 x 800, 1024 x 640 e 800 x 1280, e uma sessão de 20 a 30 minutos medindo heap, nós do DOM e ouvintes.

## 9. Conhecimento complementar (fontes)

Pesquisa desta etapa (subagente de pesquisa, 03/12/2026). Skills externas lidas por `gh api`, só leitura, cabeça `93d39af1870675611f2542b4aa417cd42b2314a0` do `gamedev-skills/awesome-gamedev-agent-skills`; plugin local `game-studio` lido como texto. LIDO = página aberta (o leitor devolve um resumo da página); BUSCA = só o resultado de busca.

### 9.1 Skills

| skill (caminho) | o que diz (resumo nosso) | o que decidiu aqui |
|---|---|---|
| `skills/disciplines/game-feel/SKILL.md` e `references/feedback-recipes.md` | 2 a 3 canais por evento; três níveis (pequeno: só um "tique"; médio: 6 a 12 partículas; grande: 20 a 40); "excesso em ação rotineira enjoa e esconde o que importa; passo ganha o nível pequeno ou nada"; pop de amassar e esticar volta ao repouso em cerca de 180 ms com passar do ponto de 10%; cancelar a animação anterior da mesma propriedade e travar no valor de repouso; nunca bloquear a entrada; flash no máximo 3 por segundo | os quatro degraus (seção 3); confete só na volta e no fim; passo com "toc" baixo; a poeira do pouso com 2 peças; toda animação do personagem cancela a anterior e termina no repouso |
| `skills/disciplines/game-ui-ux/SKILL.md` e `references/layout-and-flow.md` | texto 4,5:1; cor nunca sozinha (vale para certo, errado e em parte); alvo de cerca de 9 mm; HUD movido a evento; pilha de telas com o topo recebendo a entrada; reduzir movimento e reduzir flash | certo com ✓ e verde, "ainda não" com ↺ e borda suave, em parte com meia-lua; o painel só muda em evento |
| `skills/disciplines/level-design/SKILL.md` e `references/pacing-and-flow.md` | ritmo em dente de serra; marco alto e único orienta; mostrar o próximo objetivo antes de chegar; telegrafar o irreversível | um marco por região, visível antes de chegar; a ponte acende antes da travessia |
| `skills/disciplines/create-game-assets/SKILL.md`, `references/art-direction.md`, `raster-pipeline.md` | estados do personagem derivam de uma pose-semente com âncora nos pés e escala única; avaliar em três distâncias; texto no código | o bicho de partes ancorado no pedestal; expressões só trocam olhos e boca |
| plugin `game-ui-frontend/SKILL.md` | "movimento poucos e significativos; forte só para mudança de estado, recompensa, perigo e onboarding"; HUD persistente em até 20 a 25% da tela; dica transitória em vez de caixa fixa | aviso de região transitório; painel lateral mantido (padrão 4 do PRINCIPIOS, divergência já declarada no documento 11) |
| plugin `game-playtest/SKILL.md` e `references/playtest-checklist.md` | print é obrigatório em jogo visual; conferir a animação de acerto e erro, a sobreposição do HUD, a troca de orientação, o movimento reduzido e a pausa ao perder o foco | o roteiro de validação da seção 11 e as folhas de quadros |
| plugin `web-game-foundations/SKILL.md` | estado fora do desenho; manifesto de assets por chave estável | a tabela de centros como fonte única; a pintura por chave `orientação` |
| plugin `sprite-pipeline/SKILL.md` | âncora base e centro; escala única | âncora do personagem no pedestal |

### 9.2 Web

| tema | fonte | o que diz | decisão |
|---|---|---|---|
| excesso de "juice" | LIDO https://www.gamedeveloper.com/design/6-mistakes-that-ll-drain-the-juice-out-of-your-game e https://wayline.io/blog/the-perils-of-over-juicing | cena parada parece morta (respiração sutil); o que importa recebe mais, o resto encolhe; repetição gasta o impacto; propõe tirar tudo e ver se ainda diverte | respiração do personagem; degraus; o acerto perde o confete |
| game feel | LIDO https://arxiv.org/abs/2011.09201 (Pichlmair e Johansen); BUSCA "Juice it or lose it" (GDC 2012) e Swink | juice é polimento de amplificação a serviço da clareza | |
| 12 princípios | LIDO https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation e https://ixdf.org/literature/article/ui-animation-how-to-apply-disney-s-12-principles-of-animation-to-ui-design | volume constante no amassar; antecipação; continuidade; desacelerar nos extremos; "moving hold" (respirar) evita personagem morto; exagero com contenção | caminhada com antecipação, arco e pouso; respiração |
| duração de animação | LIDO https://www.nngroup.com/articles/animation-duration/ | 100 a 500 ms; retorno simples cerca de 100 ms; a partir de 500 ms começa a arrastar; entrada um pouco mais longa que a saída; mais comum errar para longo | tokens `instante` 100, `curto` 200, `aviso` com saída mais curta |
| tokens de movimento | LIDO https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md | durações de 50 a 1000 ms; curvas padrão `cubic-bezier(0.2,0,0,1)`, desacelerar `(0.05,0.7,0.1,1)`; a duração cresce com a distância | a curva `curto` e a caminhada que acelera com mais casas |
| criança e retorno | LIDO https://developers.google.com/building-for-kids/designing-engaging-apps | só som e visual essenciais; som, imagem e texto juntos; no erro, retorno positivo, volta rápida à atividade e dica visual apontando a certa | o erro mostra a certa e volta logo; nada de texto que acusa |
| som em jogo infantil | LIDO https://www.gamedeveloper.com/audio/the-sound-of-money-down-the-potty-common-audio-mistakes-in-kids-games | erros: música em laço sem fim, frases repetidas, erro gritado; recomenda retorno gentil e variado e silêncio depois de inatividade | sem música; erro baixo e em tom maior |
| variação de tom | LIDO https://www.gamedeveloper.com/audio/the-power-of-pitch-shifting | variar o tom a cada execução reduz a fadiga; 1,06 é um semitom | passo sobe de tom a cada casa e varia levemente |
| feedback que não pune | BUSCA Hattie e Timperley (2007); Mueller e Dweck (1998) | bom retorno diz para onde vai e o que vem; elogiar esforço e estratégia, nunca inteligência | frases de acerto falam do que a criança fez ("Mandou bem"), nunca "inteligente"; o erro diz o que vem ("volta daqui a 3 rodadas") |
| microinterações | LIDO https://builtin.com/design-ux/microinteractions (Saffer, segunda mão; a O'Reilly recusou) | gatilho, regras, retorno, laços e modos | o segundo toque seguido no mesmo segredo é mais discreto (modo) |
| desempenho | LIDO https://web.dev/articles/animations-guide, https://developer.mozilla.org/en-US/docs/Web/CSS/will-change, https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode, https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event, https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion | só `transform` e `opacity`; `will-change` é último recurso; `decode()` antes de mostrar; pausar na aba oculta; no movimento reduzido, trocar deslocamento por esmaecer | seção 8 |
| áudio no Chrome | LIDO https://developer.chrome.com/blog/autoplay, https://developer.mozilla.org/en-US/docs/Web/API/AudioParam/setTargetAtTime, https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/suspend, https://padenot.github.io/web-audio-perf/ | contexto nasce suspenso e retoma no gesto; rampa exponencial não chega a 0; `suspend()` poupa CPU; latência de 12 a 150 ms em Android barato | contexto único, retomado no toque, suspenso na aba oculta; envelope com ataque curto; o som acompanha o movimento sem exigir sincronia fina |
| marcos | LIDO https://cs.wellesley.edu/~pmwh/mvmap/papers/open_world_elements/open_world_elements.html e https://www.gamedeveloper.com/design/environmental-storytelling-creating-immersive-3d-worlds-using-lessons-learned-from-the-theme-park-industry (Carson) | jogadores se orientam por marcos ("perto da torre"); marco bom é fixo e visível de longe; contar por causa e efeito; um detalhe rico no fim do caminho atrai | seção 6 |

Não abertos: m3.material.io (só JavaScript), O'Reilly (403), o PDF da UCL sobre retorno de erro em jogos de leitura (ilegível), a palestra "Juice it or lose it". Não achamos fonte forte de animação de personagem para crianças de 6 a 12 nem padrão publicado de volume para som de interface infantil: os números de volume deste documento são INFERÊNCIA.

## 9.3 O que a crítica mudou (subagente Fable, 03/12/2026, viu só esta especificação, o PRINCIPIOS, o benchmark e o pedido)

O crítico achou 9 itens ALTO. **Esta seção vence as tabelas acima onde elas divergirem.**

| # | achado | decisão |
|---|---|---|
| A1 | sem regra de encadeamento: caminhada, ponte, baú, aviso e volta podiam passar de 6 s numa jogada | **teto de 3,0 s por jogada para o que segura a vez** (caminhada, ponte, baú, volta, fim). Só o degrau mais alto toca inteiro; os menores viram estado final sem animação (por exemplo, numa volta completa o aviso de região não aparece: a volta já diz). O aviso e o gesto do marco NÃO seguram a vez: o dado já aceita toque com eles na tela |
| A2 | o `aviso` (1,82 s) e a `festa` (1,4 s) furavam o teto de 1,2 s | o aviso não bloqueia e o toque no dado o dispensa; a festa da volta cai para 1,0 s; o fim é a exceção declarada |
| A3 | o jogo desenhado com som, mas o som vem desligado | tudo funciona em silêncio: cada número de passo apaga quando o personagem pousa nele (a contagem fica visível); o botão de som continua à vista, com 48 dp |
| A4 | o destino aceso antes da pergunta vira perda no erro | antes da resposta o destino é **convite** (anel tracejado e suave); o acerto o acende cheio; no erro ele esmaece em 400 ms, sem som; no "em parte", o último número apaga antes de sair |
| A5 | "um toque pula tudo" pode pular a leitura da resposta certa | o pulo vale só para animação; a carta errada continua com o botão Continuar (já é assim desde o J4) |
| A6 | o toque que pula é engolido e parece travamento | só sequências que seguram a vez (caminhada, ponte, fim) engolem o toque; aviso e marco nunca |
| A7 | a luz da volta pode tirar contraste das casas | a camada de luz fica POR BAIXO das casas, dos personagens e dos números; escurecimento máximo de 25%; contraste das casas medido nas três luzes |
| A8 | CPU limitada a 6x é emulação, não tablet | dito com todas as letras no relatório: o aceite final é no tablet (roteiro da seção 11); a emulação é o que dá para medir aqui |
| A9 | animar `transform` de um `g` num SVG grande repinta o SVG inteiro no Chrome (INFERÊNCIA do crítico) | os personagens moram num SVG próprio, por cima do SVG das casas, promovido a camada própria; as casas (com o filtro de tinta) nunca repintam durante a caminhada. Conferir com a marcação de repintura |
| A10 | a trava de transbordo a 360, 390 e 412 px não aparece | a Trilha é só de tablet (o celular não abre o jogo, `CHILD_UX.md`): quebra justificada já declarada no documento 11, item 7; a trava roda a 1280 x 800, 1024 x 640 e 800 x 1280 com letra a 100% e 130% |
| M | o aviso de região repete 4 vezes por volta | aviso completo só na primeira chegada de cada aluno a cada região; depois, só o gesto do marco e o selo; a professora não dispara aviso |
| M | falta a troca de vez | o anel da vez passa para o outro personagem, o cartão da vez toma a cor dele, e ele acena (300 ms) |
| M | falta antecipação no baú | quando o dado revela o baú como destino, ele balança uma vez; ao pousar, 150 ms de espera antes da tampa |
| M | falta variação | 3 frases por resultado, sorteadas sem repetir a anterior; o "toc" do passo varia de tom |
| M | som do erro: dois tons descendo é "errou" universal | erro: um tom único, neutro e baixo; em parte: dois tons com subida pequena, menor que a do acerto |
| M | expressão do erro: aceno lê "sim" e alegria logo depois do erro soa como deboche | erro: cabeça inclinada, olhar curioso (300 ms), depois atento; nunca sorriso aberto |
| M | a resposta errada depende de cor | etiquetas escritas "Sua resposta" e "Resposta certa" além da cor (sem ✕) |
| M | as frases não estão escritas | acerto: "Mandou bem, Ana!", "Isso aí, Ana!", "Boa, Ana!"; em parte: "Quase tudo, Ana! Anda 2."; erro: "Ainda não. Essa carta volta daqui a 3 rodadas.", "Tudo bem, ela volta daqui a 3 rodadas.". Elogio ao que a criança fez, nunca à pessoa |
| M | 300 ms por casa é rápido para contar aos 6 anos | 380 ms de 1 a 3 casas; 300 ms de 4 a 6; 1800 / n ms com 7 ou 8 (o teto de 1,9 s continua) |
| M | marcos: duas bandeiras enfraquecem o "único"; peixe é sprite novo | Floresta: a bandeira do acampamento ganha uma fita por volta completa (a história se acumula); Montanha: luz na boca da caverna (casa com o segredo do eco), sem bandeirinha; Rio: névoa e brilho que corre, sem peixe |
| M | a aura do Vale disputa com o destino | hierarquia: destino e vez acima de gesto de marco, gesto acima de ambiente; a aura em repouso é a mais fraca |
| M | neve e brilho por cima das casas | o ambiente mora ABAIXO do SVG das casas: nada passa por cima de casa, número ou personagem |
| M | movimento reduzido: "vai direto" é teletransporte | o personagem esmaece na casa de saída e aparece na de chegada (200 ms, só opacidade), e os números do caminho ficam 450 ms |
| M | retrato com pintura própria pede coordenadas próprias | sim: a tabela de centros do retrato é a da paisagem transformada (0,8 e 1,156), e marcos e segredos usam a mesma transformação. Enquanto não houver pintura própria, o retrato mostra a composição de paisagem inteira, SEM esticar |
| M | branco sobre coral sem medida; barra de volta só por cor | medir e registrar em `TOKENS.md`; a barra de volta continua barra, com o personagem na ponta |
| B | luz que corre na ponte não tem finalidade; neve que muda com alguém na Montanha ninguém lê | cortadas |
| B | dado sem convite | parado há 8 s na vez de um aluno, ele balança uma vez (não em laço) |
| B | piscar e respirar iguais em todos | defasagem própria por personagem |

## 9.4 O que as revisões da F1 (PR #266) acharam e o que foi feito

Lentes cegas (Sonnet, só prints e PRINCIPIOS): UI visual, UX do fluxo, professora, criança de 7 a 10. Lente de front-end (Sonnet, lê o código). Revisão adversarial (Fable, compara com o commit pai): **aprova**, com achados MÉDIO e BAIXO.

| achado (quem) | decisão |
|---|---|
| em pé, o painel pulava entre "vez" e "Tirou": o mapa descia 60 px e o botão mudava de lugar (UI, UX, professora) | **corrigido:** no mundo, a ação fica fora do cartão, sempre no mesmo lugar (à direita em pé, embaixo do cartão deitado), e o painel em pé tem altura fixa |
| o botão coral com texto branco dava cerca de 2,4:1 (UI) | **corrigido no mundo:** coral mais escuro, `#C4472A`, 4,9:1 (cálculo WCAG) |
| o dado parado mostrava a face 5 antes de rolar, que parecia resultado (UI, UX, professora) | **corrigido:** na vez de rolar a face mostra "?"; o dado do painel também é tocável |
| a Pipa repetia o cartão ("Sua vez", "Tirou 4! Vai para...") (UI, UX, professora, criança) | **corrigido no mundo:** a Pipa fica calada quando só repetiria o cartão; o balão continua no DOM, escondido, para o leitor de tela e as provas (ISSUE-09) |
| as regiões do placar não se ligavam a um lugar do mapa (UX, professora, criança, UI) | **corrigido:** placas de madeira com o nome do Rio, do Vale Encantado e da Montanha na entrada de cada região (texto do código, nunca da pintura) |
| dois na mesma casa ficavam quase um em cima do outro (UI, UX, criança) | **corrigido antes das lentes** (o veneno da prova achou): a 21 unidades do centro, com o segundo nome uma linha acima; com três, os nomes em três degraus e presos dentro do mapa (adversarial) |
| o do meio e o sóbrio ficaram sem prova de geometria quando o lúdico ganhou desenho próprio (adversarial) | **corrigido:** a seção 5b da prova do circuito roda no lúdico e no do meio |
| a luz da volta só mudava ao reabrir (adversarial, front-end) | **corrigido:** acompanha a volta a cada jogada |
| o filtro de tinta ficava em grupos que animam (front-end) | **corrigido:** só no que fica parado (base das casas, ponte, setas) |
| girar o tablet refazia o mundo e cortava a caminhada (front-end) | **corrigido:** no mundo, girar só ajusta a moldura |
| o som dormia com a aba oculta e não voltava (adversarial, front-end) | **corrigido:** volta com a aba, se estiver ligado |
| menos movimento não zerava cinco transições (front-end) | **corrigido** |
| o foco do teclado se perdia ao rolar pelo dado (adversarial) | **corrigido:** vai para a ação do dado parado |
| a carta "translúcida" e o fim "desbotado" (todas as lentes) | **não é defeito:** o print da prova pega a entrada da carta no meio; os prints da validação esperam assentar |
| o aviso "A partida ficou guardada..." cobrindo o mapa (todas) | **não é do jogo:** é o aviso do app que a prova provoca ao reabrir a partida (Continuar depois e Continuar em seguida); no uso real ele aparece fora do jogo |
| a tela do fim é da professora, sem momento da criança; "já domina" com 2 cartas (UX, professora) | fora desta etapa (tela de fim e texto do relato não são do mundo); a F2 põe a festa do fim no mapa antes dela. Registrado para o dono |
| baú, expressões e aviso de região sem uso na F1 (front-end) | ganchos da F2, que vem em cima deste ramo |
| casas e segredos não alcançáveis por teclado e leitor de tela (front-end) | registrado: o toque nas casas e nos segredos é enfeite que só fala; o jogo inteiro continua pelos botões |
| 50 peças animadas sob um recorte arredondado (front-end) | medir na F2 (tempo de quadro durante a animação, CPU a 4x e 6x) antes de mudar |

## 9.5 O que as revisões da F2 (PR #267) acharam e o que foi feito

Lentes cegas (Sonnet, só folhas de quadros e quadros das gravações): UI e game feel; UX do fluxo e criança de 7 a 10 (as duas no mesmo agente, para economizar, em seções separadas); professora. Lente de front-end (lê o código). Revisão adversarial (Fable): aprova (e6214ad), reprova (f782a1c, um ALTO), aprova (2555e71).

| achado (quem) | decisão |
|---|---|
| "Volta completa!" no alto parecia ser de quem estava perto do aviso (UI, UX) | **corrigido:** o aviso diz quem ("Ana completou a volta!", "Ana chegou ao Rio!") |
| o aviso de região nunca aparecia (UI, UX, front-end) | **corrigido:** as regiões vistas nasciam no meio do lance, já com a posição nova; agora nascem com a partida aberta |
| o fim dizia "Agora é a vez de Ana" com o botão apagado e a festa caindo (UI, UX, professora, criança) | **corrigido:** o cartão da vez vira "Ana completou a viagem!", o aviso diz o mesmo, e com menos movimento a festa fica 1,4 s no mapa antes do resultado |
| os selos mostravam a região de quem jogaria depois, sem dizer de quem (UX, professora) | **corrigido:** acompanham quem anda e levam o nome |
| o cartão "Tirou" não dizia de quem era o dado (UX) | **corrigido:** "Ana vai para..." |
| a Pipa repetia o acerto e o erro (UI, UX, professora) | **corrigido:** calada quando o cartão ou a carta já dizem |
| com menos movimento o personagem "pulava" sem marca (UI) | **corrigido:** os números do caminho ficam 450 ms e ele esmaece na casa nova |
| a placa do Vale era coberta pelo nome de quem parava embaixo (UI, UX) | **corrigido:** mudou de lugar |
| a luz da tarde tirava contraste (UI) | **corrigido:** mais leve (ainda por baixo das casas) |
| respirar e piscar em SVG acordam todo quadro (front-end, ALTO) | **corrigido:** só no personagem da vez, e parados durante o lance |
| leitura de layout no quadro do pouso (front-end) | **corrigido:** reinício em dois quadros, sem ler layout |
| os números do caminho no SVG das casas, com filtro (front-end) | **corrigido:** passaram para o SVG dos personagens; **a revisão adversarial achou o ALTO que isso criou** (as regras ficaram no SVG antigo e os números não apagavam): corrigido, e a prova do circuito passou a ler a opacidade de um número pisado |
| o leitor de tela não ouvia os eventos (front-end) | **corrigido:** anúncio persistente do aviso e do baú |
| relógios do mundo não limpos no caminho do resultado (front-end) | **corrigido** |
| pausar no lance da chegada (adversarial) | **corrigido:** vai ao resultado |
| sons e "em parte" mudavam fora do mundo (adversarial) | **corrigido:** fora do mundo, os de antes |
| "Porque sim, com a conta feita." no erro (professora, criança) | **não é do app:** é a explicação da carta sintética da bancada |
| "Tirou 3" e anda 4 (professora) | **regra do motor:** com a professora 3 casas ou menos atrás, o aluno ganha 1 casa no acerto (documento de ritmo); a tela já mostra "+4 casas" no acerto. Decisão do dono se a regra deve aparecer antes da carta |
| o fim leva à janela da professora, com diagnóstico que a criança pode ler (UX, criança) | fora desta etapa (tela de fim e texto do relato); registrado para o dono |
| as fichas e as expressões são pequenas a 40 px (UI) | aceito como atmosfera; a expressão grande está no cartão da vez |
| 51 peças e o recorte arredondado (front-end) | medido (seção 12): a 4x, p95 abaixo de 17 ms; a 6x em pé, perde quadros: se o tablet confirmar, reduzir o ambiente em pé |

## 10. Decisões e o que fica para o dono

- O confete sai do acerto comum e fica para a volta e o fim (proporção).
- O dado do mundo fica no painel, no mesmo canto do cartão da vez e do "Tirou" (é o lugar de sempre: a criança aprende onde rolar); a pintura não ganha um dado por cima.
- A câmera que se inclina para quem joga (protótipo) não foi levada ao app: com o painel e a moldura fixos, ela mexeria o mapa inteiro a cada vez, o canal mais caro e o menos informativo.
- A pintura de retrato não foi gerada (HTTP 429 às 06:24, franquia do dia ainda gasta, sem consumo). O retrato mostra a composição de paisagem inteira, sem esticar. A tentativa pode ser refeita depois das 21:00 (a franquia volta à 00:00 UTC), com o mesmo esboço `r2.png` e o prompt `A_livro2.txt`; a decisão de usar é do dono.
- Sem música e sem som de ambiente.
- A pintura de retrato própria: uma passada, no máximo 1.500 neurons; se perder o encanto, fica a de paisagem adaptada.

## 11. Roteiro de 10 minutos no tablet real (o que a emulação não prova)

Quem: a Nathália ou o Rômulo, no tablet Samsung da aula, com o app atualizado. Dados: um aluno de teste (o "Testar este baralho" da Biblioteca, que não grava nada), visual colorido.

| min | o que fazer | o que observar | anotar |
|---|---|---|---|
| 0 a 1 | abrir a Trilha deitada | o mapa aparece inteiro de uma vez (sem casas sobre fundo verde vazio); o bichinho respira | tempo até o mapa aparecer |
| 1 a 3 | rolar e jogar três vezes, acertando | o bichinho anda casa por casa sem engasgar; os números apagam quando ele passa; o baú abre se cair na sorte | algum tranco? (sim ou não, e em que momento) |
| 3 a 4 | errar uma carta de propósito | a carta mostra a certa; o bichinho só inclina a cabeça; nada volta | a criança entenderia que não perdeu nada? |
| 4 a 5 | ligar o som (botão no alto) com o volume do tablet em 50% | dá para ouvir o passo, o acerto e o erro sem incomodar? algum som alto demais? | os três volumes: baixo, bom ou alto |
| 5 a 6 | girar o tablet para em pé e voltar | o mapa não estica; o painel fica embaixo; nada corta; o bichinho não pula de lugar | algum texto cortado? |
| 6 a 7 | jogar até cruzar uma ponte e chegar a uma região nova | a ponte acende e o bichinho atravessa; aparece "Chegou ao Rio!" no alto do mapa sem atrapalhar o dado | o aviso atrapalhou? |
| 7 a 8 | apertar o botão de início (sair do app) com o bichinho andando e voltar | o jogo volta parado e inteiro; o som volta (se estava ligado) | voltou igual? |
| 8 a 9 | Pausar, ligar "Menos movimento", voltar ao jogo e jogar uma vez | nada se desloca; o bichinho some e aparece na casa nova; o resto igual | ficou claro para onde ele foi? |
| 9 a 10 | jogar sem parar até completar uma volta | a luz do mapa muda; a fita aparece na Largada; uma festa curta | o tablet esquentou ou ficou lento? |

Para quem puder ligar o tablet ao computador (depuração remota do Chrome por cabo USB): repetir a medida da seção 12 com o "Performance" do DevTools no próprio aparelho, caminhada e ponte. É a única medida de quadro que vale como prova de Android.

## 12. Medidas (MEDIDO em emulação, 03/12/2026)

Máquina: o computador do dono, Chrome sem interface pelo `_teste/_valida_mundo.js`, emulação de tablet Android (agente Android 14, toque, `isMobile`), **escala de pixel 1,5** (a do tablet de 1920 x 1200 em 1280 x 800 CSS), CPU limitada pelo `Emulation.setCPUThrottlingRate`. O tempo de quadro foi medido DURANTE cada momento (do toque até o fim da animação), com `requestAnimationFrame`. **Nada aqui é o tablet:** a limitação de CPU não simula a GPU, a memória nem o calor do aparelho.

### 12.1 Tempo de quadro durante a animação (ms): mediana, p95, pior, quadros acima de 33 ms

| momento | 1280x800, CPU 4x | 1280x800, CPU 6x | 1024x640, CPU 4x | 800x1280, CPU 4x | 800x1280, CPU 6x |
|---|---|---|---|---|---|
| parado (ambiente) | 16,7 / 16,8 / 33 / 1 | 16,7 / 16,9 / 33 / 0 | 16,7 / 16,8 / 17 / 0 | 16,7 / 16,8 / 17 / 0 | 16,7 / 33,1 / 67 / 7 |
| dado | 16,7 / 16,9 / 34 / 2 | 16,7 / 33,4 / 83 / 5 | 16,7 / 16,9 / 33 / 1 | 16,7 / 16,9 / 50 / 1 | 16,7 / 33,1 / 50 / 4 |
| caminhada (acerto, 5 casas) | 16,7 / 16,8 / 100 / 1 | 16,7 / 33,1 / 100 / 10 | 16,7 / 16,9 / 83 / 1 | 16,7 / 16,8 / 67 / 3 | 16,7 / 33,2 / 150 / 7 |
| chegada a região | 16,7 / 16,9 / 67 / 1 | 16,7 / 16,9 / 100 / 4 | 16,7 / 16,9 / 50 / 2 | 16,7 / 16,8 / 50 / 2 | 16,7 / 33,3 / 134 / 7 |
| ponte | 16,7 / 16,9 / 83 / 3 | 16,7 / 16,9 / 83 / 8 | 16,7 / 16,9 / 50 / 1 | 16,7 / 16,8 / 67 / 2 | 16,7 / 33,4 / 150 / 19 |
| baú | 16,7 / 16,8 / 50 / 1 | 16,7 / 33,5 / 100 / 16 | 16,7 / 16,8 / 34 / 1 | 16,7 / 16,9 / 33 / 0 | 16,7 / 16,9 / 67 / 3 |
| erro | 16,7 / 16,9 / 50 / 3 | 16,7 / 16,9 / 117 / 8 | 16,7 / 16,8 / 67 / 4 | 16,7 / 16,9 / 67 / 3 | 16,7 / 33,2 / 83 / 8 |
| volta completa | 16,7 / 16,9 / 50 / 1 | 16,7 / 33,4 / 67 / 15 | 16,7 / 16,8 / 50 / 1 | 16,7 / 16,9 / 33 / 1 | 16,7 / 33,4 / 67 / 18 |
| fim | 16,7 / 16,9 / 67 / 4 | 16,7 / 33,2 / 133 / 7 | 16,7 / 16,9 / 50 / 3 | 16,7 / 16,9 / 67 / 2 | 16,7 / 33,4 / 133 / 17 |

Leitura: **com a CPU 4x, todo momento fica na mediana de 16,7 ms e no p95 abaixo de 17 ms** (o alvo era p95 abaixo de 20). Com 6x, o p95 chega a 33 ms em metade dos momentos (meio quadro perdido de cada 20) e o retrato a 6x perde quadros até parado: é o caso mais pesado (moldura de 800 px de largura em escala 1,5, cerca de 1200 px físicos de pintura e ambiente). Os piores quadros isolados (83 a 150 ms) caem no redesenho do painel no começo e no fim do lance (INFERÊNCIA pela posição no tempo), não na caminhada. **Ação se o tablet confirmar o retrato pesado:** cortar o ambiente pela metade em pé, e medir sem o recorte arredondado da moldura (achado da lente de front-end).

**Depois das correções da lente de front-end** (respirar e piscar só no personagem da vez e parados no lance, números do caminho no SVG dos personagens, reinício sem ler layout), re-medido no caso mais pesado: **em pé, CPU 6x**, o p95 caiu de 33 ms para 17 ms em parado, dado, caminhada, região, erro, volta e fim (ponte e baú seguem em 33 ms); deitado a 4x, tudo com p95 abaixo de 17 ms.

| momento (800x1280, CPU 6x, depois) | mediana / p95 / pior / acima de 33 ms |
|---|---|
| parado | 16,7 / 16,9 / 50 / 1 |
| dado | 16,7 / 16,9 / 50 / 2 |
| caminhada | 16,7 / 16,9 / 117 / 6 |
| região | 16,7 / 17,0 / 100 / 9 |
| ponte | 16,7 / 33,3 / 117 / 11 |
| baú | 16,7 / 33,3 / 84 / 4 |
| erro | 16,7 / 16,9 / 133 / 5 |
| volta | 16,7 / 16,9 / 67 / 4 |
| fim | 16,7 / 17,0 / 133 / 7 |

### 12.2 Peso e memória

| item | MEDIDO |
|---|---|
| peso novo no cache | 341.296 bytes (a pintura); o resto é código no `app.js` e no `styles.css` |
| pintura decodificada | 1280 x 1024 x 4 = 5,0 MiB, uma só na tela |
| peças de ambiente | 51 (50 do protótipo e a luz da caverna) |

### 12.3 Sessão longa (MEDIDO em emulação; parcial)

Bancada `_teste/_valida_mundo.js longa`: a mesma página jogando sem parar (rolar, abrir, responder 85% certo, continuar; ao fim da partida, descartar e começar outra sem recarregar), som ligado, coleta de lixo forçada antes de cada medida, uma medida por minuto.

| visual | minutos | jogadas | partidas | heap JS | nós do DOM (todos) | nós no documento | ouvintes | notas tocadas |
|---|---|---|---|---|---|---|---|---|
| lúdico (o mundo) | 0,1 a 6,0 | 72 | 4 | 3,24 a 3,76 MB | 3.955 a 9.390 | 2.007 a 2.053 | 502 a 851 | 12 a 791 |
| do meio (o tabuleiro de antes, controle) | 0,1 a 5,1 | 58 | 3 | 3,19 a 3,59 MB | 3.598 a 7.696 | 1.625 a 1.668 | 502 a 801 | 10 a 658 |

Leitura:
- **O som continuou funcionando** a sessão inteira (as notas sobem a cada minuto) e a página não travou nem deu erro.
- **Os nós no documento ficam estáveis** (cerca de 2.000): o mundo não acumula peças na tela.
- **Os nós totais e os ouvintes crescem com o jogo** (cerca de 900 nós e 60 ouvintes por minuto de jogo, e param quando o jogo para), e **crescem igual no tabuleiro de antes (do meio), que esta etapa não tocou** (salvo o transform dos peões, que passou a levar `scale(1)` sempre, com o mesmo desenho): é comportamento anterior ao polimento, provavelmente nós destacados do painel que a coleta forçada do Chrome não recolhe na hora (INFERÊNCIA). O heap de JavaScript cresce pouco (0,1 MB por minuto). Fica como investigação à parte, com instantâneo de memória, antes de afirmar vazamento.
- **Limite honesto:** a meta era 20 a 30 minutos. As rodadas de 25 minutos pararam na troca de partida da bancada (o descarte do resultado e o começar de novo pela tela), sem relação com o jogo; a bancada ganhou teto de 45 s por jogada e registro de onde trava. Os 6 minutos contínuos acima cobrem 4 partidas. A sessão de 20 a 30 minutos fica para o tablet (roteiro da seção 11) ou para uma bancada que comece cada partida pelo modo teste.

