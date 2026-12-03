# 10. Trilha temática: pesquisa, catálogo de elementos e protótipo

**Estado: PROPOSTA, aguardando a aprovação do dono.** Nada aqui está no app. Nenhum PR, merge ou deploy foi feito. O ramo é `jogos/trilha-tematica` (só documentação e protótipo).

**Nota da consolidação (03/12/2026):** este documento está na main e ficou como histórico. A proposta foi superada pelo mundo de aventura (`11-MUNDO-DE-AVENTURA.md`), cujo conceito A o dono aprovou e que está no app desde o PR #266.

Data: 02/12/2026. Base: `origin/main` em `5264a10` (já com o ritmo do PR #265).

## 0. O pedido e a resposta em uma página

**A queixa (professora, pelo dono):** "o tabuleiro peca por pouca ludicidade". Hoje é um retângulo de casas com símbolos e cores; "falta um elemento". O exemplo dela é um jogo de tabuleiro digital que passa por cidades, tem uma ilha onde se fica preso e um aeroporto que leva a outro ponto. A ideia do dono: uma trilha com vários S, passando pela floresta e pelo Vale Encantado, com arvorezinhas, gramado, algo que prenda a criança, e animação de verdade.

**A resposta:** o mesmo circuito de 28 casas vira um **mapa de viagem**. A estrada serpenteia por quatro lugares (Floresta, Rio, Vale Encantado, Montanha), cada casa especial ganha um lugar no mapa (o atalho é a Ponte do Rio, a sorte é um baú, o descanso é uma cabana, o desafio é uma pedra ou um pico), o peão anda pela curva da estrada, o cenário tem animação ambiente lenta, e o painel passa a dizer onde a criança está ("Vai para a Ponte do Rio"). O motor não muda na primeira camada.

**O que olhar:**

| o quê | onde |
|---|---|
| protótipo interativo (abrir no navegador) | `evidence/concepts/trilha-tematica/prototipo.html` (cópia em `_previas/trilha-tematica/prototipo.html`) |
| antes e depois, mesmo tamanho | `evidence/concepts/trilha-tematica/prints/antes-tabuleiro-atual-deitado.png` e `depois-meio-da-viagem-deitado.png` |
| em pé, tablet pequeno, sóbrio | mesma pasta `prints/` |
| o peão andando e cruzando a ponte | `prints/peao-andando-folha-de-quadros.png`; o GIF fica fora do repositório, em `_previas/trilha-tematica/prints/animacao/peao-andando-e-ponte.gif` |
| todos os prints (14 estados) | `_previas/trilha-tematica/prints/depois/` (fora do commit) |

O protótipo é um desenho programático em SVG e CSS, com uma simulação que copia as regras do `jogos.js`. Não é o app e não usa o motor real.

## 1. Como as skills tratam ludicidade, percurso, marcos e ritmo

Síntese própria. Nenhuma skill externa foi instalada e nenhum script delas foi executado: só leitura por `gh api` e leitura de texto do plugin local.

Um aviso honesto primeiro: **nenhuma fonte lida trata de "ludicidade" como conceito, nem de mapa serpenteante em SVG, nem de animação ambiente contínua.** O que existe é percurso, marco, ritmo, retorno e direção de arte. A ponte entre isso e "ludicidade infantil" é INFERÊNCIA nossa, marcada como tal.

### 1.1 As nossas (em `docs/game-studio/skills/`)

| skill | o que ela já manda | o que muda com a trilha temática |
|---|---|---|
| `nw-game-studio-router` | começar pelo estado real; gates 0 a 4; protótipo visualizável antes de especificar | este documento é o gate 2 (mockup da escolha) de uma nova rodada |
| `nw-board-game-layout` | greybox antes da arte; uma estrada só, contínua, que fecha o anel; sentido em todo vão; o peão mora na casa; marcos agrupados; "o miolo é respiro"; decoração nunca atravessa o caminho | tudo se mantém, menos "o miolo é respiro": no mapa não há miolo, o cenário mora nas línguas entre as fileiras. A regra passa a ser "cenário nunca cruza a estrada nem encosta em casa" |
| `nw-game-art-direction` | valor tonal primeiro; cor cheia é escassa; um estilo por tela; três visuais, uma estrutura (mudam tokens, não o desenho) | o cenário entra como a camada de menor peso; os três visuais continuam sendo só tokens |
| `nw-game-feel` | resposta em 100 ms; a animação conta o que aconteceu; curta e pulável; só `transform` e `opacity`; movimento reduzido; "nada pisca nem treme, sem partículas em laço" | **conflito declarado:** animação ambiente é laço. A proposta troca a regra por "laço ambiente lento, só no cenário, parado com a carta aberta, desligável" (seção 6) |
| `nw-educational-game-design` | a resposta certa É o movimento; a professora controla o ritmo; nunca punir; sem moeda, loja, ranking | o tema não muda regra na camada 1; as camadas 2 e 3 passam por esta skill e pelo simulador |
| `nw-child-ux` | as seis perguntas (onde estou, para onde vou, de quem é a vez, o que faço, o que aconteceu, como estou indo); não presumir leitura; menos ao mesmo tempo | o mapa dá uma resposta nova a "onde estou": um lugar com nome e desenho |
| `nw-game-visual-review` | prints reais do antes e depois, revisor que só vê PNG, matriz com origem da nota | feito na seção 7 |

O `03-DIRECOES-VISUAIS.md` desta pasta já tinha testado uma direção com cenário (B, "parque com campo") e recusado, porque "devolve decoração ao miolo, exatamente onde a queixa nasceu". Aquela queixa era de **leitura** (confuso, peças soltas). A de agora é de **ludicidade**, e veio depois de a leitura ter sido resolvida. A proposta guarda o que resolveu a leitura (estrada contínua, setas, peão na casa, casa clara com símbolo forte) e acrescenta o que a direção B não tinha: o cenário organizado em lugares, fora do caminho.

### 1.2 As externas (lidas, não instaladas)

Formato: repositório, caminho, sha da cabeça em 02/12/2026.

**gamedev-skills/awesome-gamedev-agent-skills** (Apache-2.0, `93d39af`):
- `skills/disciplines/level-design/SKILL.md` e `references/pacing-and-flow.md`. FATO LIDO: nível é uma sequência de experiências entregues pelo espaço; a ordem é medir, blocar em cinza, listar os "beats" e só então vestir; a intensidade anda em dente de serra, com descanso logo antes do pico; nunca dois picos seguidos; guia-se com luz, linhas e **marcos de silhueta única visíveis de longe**, não com paredes; caminho principal com ramos curtos que reconectam.
- `skills/disciplines/game-feel/SKILL.md`. FATO LIDO: retorno em três faixas proporcionais ao evento; rotina ganha o nível pequeno ou nada; todo movimento tem curva (assentar com ease-out, "pop" com leve ultrapassagem); amassar e esticar preservando a área; retorno nunca bloqueia a entrada; opção de reduzir movimento e no máximo 3 piscadas por segundo.
- `skills/disciplines/create-game-assets/SKILL.md` e `references/art-direction.md`. FATO LIDO: direção de arte como contrato com eixos observáveis (forma, silhueta, valor, papéis de cor); aprovar um "alvo visual" que junta personagem, trecho de cenário e HUD antes de produzir o catálogo; avaliar na miniatura, na escala de trabalho e em contexto; fundos sem emenda e com profundidade intencional.
- `skills/disciplines/game-ui-ux/SKILL.md`. FATO LIDO: cor nunca sozinha; contraste 4,5:1 no texto e 3:1 nos elementos-chave; elemento dentro do mundo (diegético) só para o essencial e com alternativa fora do mundo.
- `skills/disciplines/audio-design/SKILL.md`. FATO LIDO: canais separados para ambiente e efeitos; variações de um mesmo som para não repetir.

**bindaksu/gamedev-skills** (MIT, `1ec60d3`):
- `skills/gamedev-level-layout-designer/SKILL.md`. FATO LIDO: uma ideia nova por vez; ensinar, testar, torcer; preferir **laços a becos**; um marco único visível de cada ponto de decisão; greybox antes da arte, porque arte esconde problema de layout sem corrigir.
- `skills/gamedev-game-feel-designer/SKILL.md`. FATO LIDO: verbo frequente tem retorno curto e sutil, verbo raro tem retorno grande; amassar de 10 a 25% em peças casuais; pouso com amassado de 60 a 100 ms.
- `skills/gamedev-narrative-designer/SKILL.md`. FATO LIDO: a história tem de sobreviver ao "pular": o essencial se infere do estado visual do mundo; para cada espaço, uma linha "o que aconteceu aqui" e três pistas sem texto.
- `skills/gamedev-campaign-designer/SKILL.md`. FATO LIDO: a curva de interesse não fica plana por muito tempo; novidade de espaço levanta a curva; não repetir o mesmo bioma por muitas etapas.
- `skills/gamedev-accessibility-specialist/SKILL.md`. FATO LIDO: reduzir piscadas é independente de reduzir movimento; pausar a qualquer momento; sem leitura com tempo.
- Impróprio para criança e descartado: funil de taxa de vitória, vidas, continues, ofertas, passes, coleções com sorteio (`gamedev-monetization-designer`, `gamedev-meta-progression-designer`), tremor de tela, câmera lenta, números de dano.

**qiuaoru-coder/game-design-agent-skills** (MIT, `29e8c75`):
- `gameplay-mechanism-designer/SKILL.md`. FATO LIDO: o laço precisa devolver um estado mudado e uma decisão mudada, não repetição pura; remover mecânica órfã e ligação decorativa.
- `game-design-reality-check/SKILL.md`. FATO LIDO: transformar "é divertido" em hipótese que pode falhar, com o sinal de fracasso escrito antes; separar observado, derivado e assumido.

**Plugin local** `C:\Users\romul\.codex\.tmp\plugins\plugins\game-studio\skills\` (lido como texto):
- `game-ui-frontend/SKILL.md`. FATO LIDO: proteger o campo de jogo (HUD persistente em no máximo 20 a 25% da tela); movimento só em mudança de estado, recompensa e entrada; respeitar movimento reduzido.
- `phaser-2d-game/SKILL.md` e `web-game-foundations/SKILL.md`. FATO LIDO: estado fora do desenho; a animação deriva do estado; manifesto de assets com chaves estáveis.
- `sprite-pipeline/SKILL.md`. FATO LIDO: âncora única (base e centro) para a peça não "boiar" entre quadros.
- `game-playtest/SKILL.md`. FATO LIDO: print obrigatório; conferir alinhamento, legibilidade do HUD sobre o campo e movimento reduzido.
- `game-studio/SKILL.md`: roteador; nada sobre mapa, marco ou ritmo.

### 1.3 O que sai disso para a Trilha (INFERÊNCIA, com a fonte)

1. **Marco de silhueta única por região** (level-design; level-layout-designer). Cada lugar tem um objeto que só existe lá: o acampamento, a cachoeira, a árvore encantada, o pico.
2. **A casa especial é um lugar** (narrative-designer: o mundo conta a regra sem texto). Ponte, baú, cabana e pico explicam a casa antes da legenda.
3. **Laço que muda a cada volta** (gameplay-mechanism-designer). A segunda volta não pode ser a primeira repetida: o mapa entardece.
4. **Dente de serra** (level-design). O circuito atual já tem descanso antes de desafio em dois pontos: a cabana (9) antes do cristal (15), e o abrigo (23) antes da volta fechar. A região nova a cada 5 a 7 casas levanta a curva de interesse (campaign-designer).
5. **Peso por frequência** (game-feel-designer). O passo do peão é o verbo mais repetido: pulinho curto. Chegar a um lugar novo é raro: aviso maior. Completar a viagem é único: confete.
6. **Alvo visual como contrato** (create-game-assets). Este protótipo é o alvo visual: junta peão, trecho de cada cenário e painel numa tela só, para aprovar antes de produzir.
7. **Hipótese que pode falhar** (reality-check). Seção 8.

## 2. Referências da web

Convenção: FATO LIDO = a página foi aberta e diz aquilo. SÓ BUSCA = só o resumo do resultado de busca foi lido. Nenhuma imagem foi baixada. Nada de arte, nome ou personagem de terceiros entra no projeto.

| referência | link | FATO LIDO | o que ensina (INFERÊNCIA) | o que NÃO copiar |
|---|---|---|---|---|
| Jogo de tabuleiro digital citado pela professora (Business Tour): guia das casas especiais | https://www.magicgameworld.com/?p=8052 (fonte secundária e única; a página da loja não abriu o jogo certo) | a "ilha perdida" prende por 3 rodadas, com saída pagando ou com carta; a casa de "volta ao mundo" deixa ir, na rodada seguinte, a outra casa à escolha, com custo; passar pela largada dá prêmio; a casa de chance dá efeito bom ou ruim | o que prende não é o castigo, é o lugar com regra própria e a escolha (esperar ou gastar; para onde ir) | economia de terrenos e aluguel, cidades, dinheiro, arte, nomes. O desenho do tabuleiro NÃO foi confirmado por fonte lida |
| Jogo do Ganso | https://en.wikipedia.org/wiki/Game_of_the_Goose | 63 casas em espiral; ponte (6) leva à 12; estalagem (19) faz perder a vez; poço (31) e prisão (52) prendem até outro jogador cair ali; labirinto (42) volta à 39; morte (58) volta ao início | o ancestral do gênero já fazia isto: casa especial com lugar, e o nome do lugar explica a regra. A ponte como atalho é dele | casas que mandam voltar ou recomeçar (nossa regra: nunca punir) |
| Candy Land | https://en.wikipedia.org/wiki/Candy_Land | trilha sinuosa de 134 casas; lugares nomeados no caminho; dois atalhos marcados; casas de perder a vez; feito para quem não lê; sem escolha nenhuma | lugares nomeados dão referência ("estou na montanha"); trilha sinuosa cabe num retângulo | nomes, personagens, tema de doces, mecânica de cartas de cor |
| Cobras e Escadas | https://en.wikipedia.org/wiki/Snakes_and_ladders | percurso em vai e volta (boustrofédon); escadas sobem, cobras descem; a versão infantil desenha a causa no pé da escada | o vai e volta é o jeito mais simples de mostrar um percurso longo inteiro numa tela; atalho se entende quando é desenhado como objeto | as cobras (descer é castigo) |
| Jogo da Vida | https://en.wikipedia.org/wiki/The_Game_of_Life | trilha sinuosa que passa por montanhas e prédios em relevo; trechos divididos | a trilha passando POR elementos do cenário é o que dá o ar de viagem | dinheiro, profissões, marca |
| Mapas de fases ("saga map") | https://www.gamedeveloper.com/design/all-the-saga-map-specifications-you-should-know e https://www.gamedeveloper.com/design/characteristics-of-a-few-mobile-game-maps-part-i | o mapa se divide em zonas temáticas; cada zona leva um número medido de nós; a largura da estrada define o tamanho do nó; zona nova precisa combinar com as existentes | a zona é a unidade de tema; densidade de nó medida evita poluição | funil de monetização em volta do mapa. Avatar no mapa e animação ambiente NÃO são tratados nas páginas |
| Mario Party | https://en.wikipedia.org/wiki/Mario_Party | vários tabuleiros temáticos; casas que disparam elementos do mapa; em alguns, teletransporte; um deles tem ciclo de dia e noite | o mapa reage à casa; o tempo do dia como variação barata | personagens, minijogos, casa que tira progresso |
| WCAG 2.2.2 (pausar, parar, ocultar) | https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html | movimento que começa sozinho, dura mais de 5 s e aparece junto de outro conteúdo precisa de mecanismo para pausar, parar ou ocultar | o laço ambiente exige um botão de pausa à vista | |
| WCAG 2.3.1 (três piscadas) | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html | nada pisca mais de 3 vezes por segundo | brilhos pulsam devagar (aqui: ciclo de 3,6 s ou mais) | |
| `prefers-reduced-motion` | https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion | `reduce` é pedido de menos movimento; deslocar ou escalar coisa grande incomoda; o exemplo troca escala por opacidade | com movimento reduzido, o cenário fica parado e o peão vai direto | |
| NN/g, crianças e desenvolvimento físico | https://www.nngroup.com/articles/children-ux-physical-development/ | alvo de 2 cm por 2 cm para os pequenos; tocar é o gesto principal; evitar arrasto de precisão. Não trata de animação | o dado e o botão continuam sendo os únicos alvos; nada no mapa se toca | |
| Detalhes sedutores (Harp e Mayer) | https://en.wikipedia.org/wiki/Seductive_details | elemento interessante que não serve ao objetivo de aprendizagem reduz a lembrança; estudo de 2020 achou efeito parecido com animação decorativa; pior sob carga cognitiva alta | **a animação ambiente para quando a carta abre.** O enfeite vive entre as perguntas, nunca durante | |
| Animar só `transform` e `opacity` | https://web.dev/articles/animations-guide | no exemplo, animar `top/left` perdeu 50% dos quadros e `transform` perdeu 1% | toda animação do protótipo usa só os dois | |
| Ponto ao longo de um caminho | https://developer.mozilla.org/en-US/docs/Web/API/SVGGeometryElement/getPointAtLength | disponível em todos os navegadores desde 2020 | o protótipo calcula o ponto na curva de Bézier direto, sem depender da API | |
| Habgood e Ainsworth 2011 (SÓ BUSCA, resumo) | https://shura.shu.ac.uk/3556 | jogo de matemática para 7 a 11 anos; a versão com o conteúdo dentro da mecânica rendeu mais aprendizagem e mais tempo de jogo livre | o tema ajuda quando a pergunta é parte da ação do lugar; enfeite solto não ensina | |

**Lacunas declaradas (NÃO ACESSADAS):** a página oficial e as wikis do jogo citado pela professora; o jogo da trilha tradicional brasileiro; as Game Accessibility Guidelines sobre movimento de fundo (as duas páginas deram 404); o guia de toque para pré-escolares da Sesame Workshop (só o resumo da busca); nenhum estudo achado que meça narrativa de mapa aumentando motivação de criança. O Jogo do Ganso é citado só como referência de mecânica; a página lida não afirma nada sobre direitos.

## 3. Catálogo de elementos

Impacto é sempre INFERÊNCIA (nenhum teste com criança foi feito). Custo: P (até um dia de trabalho de sessão), M (alguns dias), G (reescreve provas ou motor). Camada: 1 = só visual sobre o motor atual; 2 = pequena mudança de regra ou de dado; 3 = mecânica nova.

| # | elemento | o que é | impacto esperado na criança | custo | risco | camada | no protótipo |
|---|---|---|---|---|---|---|---|
| E01 | **Mapa em quatro regiões** | Floresta (casas 0 a 4 e a descida 25 a 27), Rio (5 a 11), Vale Encantado (12 a 18), Montanha (19 a 24); cada uma com chão de cor própria | "onde estou" vira um lugar; novidade a cada 5 a 7 casas | M | cenário competir com as casas (mitigado: valor tonal baixo) | 1 | sim |
| E02 | **Trilha em S que fecha o laço** | quatro fileiras em vai e volta e a descida pela borda da floresta (seção 4) | o caminho parece viagem, não moldura | M | muda a geometria: provas de posição e de seta precisam ser refeitas | 1 | sim |
| E03 | **Marco de silhueta única por região** | acampamento da largada, cachoeira, árvore encantada, pico nevado | a criança aponta e nomeia; orienta sem ler | P | marco parecer casa (a revisão cega pegou isto com os baús; corrigido) | 1 | sim |
| E04 | **Casa especial com lugar** | tabela da seção 3.1 | a regra da casa se explica pelo desenho (ponte cruza, baú abre, cabana descansa) | P | prometer evento que a regra não dá | 1 | sim |
| E05 | **Nome do lugar na placa e na fala** | placas "Floresta", "Rio", "Vale Encantado", "Montanha"; o painel diz "Vai para a Ponte do Rio"; o placar diz "casa 11, no Rio" | vocabulário para contar a partida; a professora ganha frase pronta | P | texto demais (mitigado: quatro placas, uma por região) | 1 | sim |
| E06 | **Animação ambiente por região** | tabela da seção 3.2 | "o mapa está vivo"; é o pedido literal do dono | M | distração na hora da pergunta; custo no tablet | 1 | sim |
| E07 | **Peão que anda pela estrada** | segue a curva de cada trecho, com pulinho e amassado no pouso; 300 ms por casa; na ponte, passinhos curtos sobre as tábuas | a jogada vira deslocamento que se acompanha com o olho | P | tempo de quadro no aparelho real | 1 | sim |
| E08 | **Evento ao chegar** | o baú da casa abre e solta estrelas; a cabana mostra "z z"; a ponte acende e a casa de pouso fica tracejada; aviso "Chegou ao Vale Encantado!" ao trocar de região | cada lugar responde; raro e maior que o passo | P | aviso cobrir a ação (mitigado: some em 1,9 s, no alto do mapa, sem bloquear) | 1 | sim |
| E09 | **Selos de região no placar** | quatro selos (árvore, ondas, cristal, pico) que acendem quando a aluna passa pela região naquela volta | "como estou indo" por lugares, não só por número | P | virar coleção com cobrança (não é: zera a cada volta, sem prêmio) | 1 | sim |
| E10 | **A volta muda o mapa** | na volta 2 o mapa entardece (uma camada de cor, transição de 1,6 s); numa volta 3, noite com vagalumes e janelas acesas | a segunda volta não é a primeira repetida | P | contraste cair (a revisão cega pegou; a camada baixou de 20% para 13%) | 1 | sim (entardecer) |
| E11 | **Narrativa da viagem** | a Pipa fala o lugar ("A Ana cruza a Ponte do Rio!") e fecha com o roteiro ("Floresta, Rio, Vale Encantado e Montanha, duas vezes") | a partida vira história para recontar | P | mexe no balão, que é a linha de status lida pelas provas do J5 | 1 | sim |
| E12 | **Som do lugar** | passo que sobe de tom, acorde na ponte, sininho no baú, duas notas ao trocar de região; gerado no aparelho, desligado por padrão | segundo canal de retorno | P | barulho na aula (mitigado: já é opcional) | 1 | sim (simples) |
| E13 | **Pouso do atalho visível** | com o dado no atalho, a ponte acende e a casa de chegada ganha contorno tracejado na cor de quem joga | a criança vê para onde a ponte leva antes de responder | P | nenhum relevante | 1 | sim |
| E14 | **Boneco do aluno no mapa** | o avatar do ateliê (J3) no lugar do peão de letra | "sou eu viajando" | M | boneco pequeno demais na casa; hoje o peão é letra de propósito | 1 | não |
| E15 | **Rastro da última jogada** | pegadas claras nas casas por onde o peão acabou de passar, até a próxima rolada | responde "o que aconteceu?" também com movimento reduzido (ISSUE-11 do backlog) | P | mais um elemento sobre a estrada | 1 | não |
| E16 | **Baú com surpresa nomeada** | as quatro surpresas atuais com nome do mundo ("vento a favor" avança 2, "escudo de folhas") | a sorte vira objeto da história | P | nomes confundirem a regra | 1 (só texto) | não |
| E17 | **Segundo mapa** | mesmo percurso com outro tema (praia, espaço, fundo do mar), escolhido na janela de começar | novidade entre partidas; a criança escolhe | M por mapa | manter dois cenários coerentes | 1 | não |
| E18 | **Carimbo do lugar no álbum** | completar uma região cola uma figurinha do lugar no álbum (J5) | meta de médio prazo | M | grava dado (rótulo `risco`); vira coleção | 2 | não |
| E19 | **Cabana com escolha** | no descanso, escolher: descansar (a vez passa e ganha escudo) ou seguir | primeira decisão de caminho da criança | M | muda o ritmo: simulador e trava | 2 | não |
| E20 | **Região do assunto** | cada região concentra um assunto do baralho ("Floresta das Frações") | tema e conteúdo se ligam | M | **não recomendado:** bloqueia a mistura de assuntos na volta; a cor e a forma do assunto já fazem a ligação | 2 | não |
| E21 | **Balão de viagem** (o "aeroporto") | casa que, com acerto, leva a um de dois pousos à escolha, sempre para a frente e dentro do teto | escolha de destino; o momento mais esperado do jogo citado | G | fura o teto de 8 se mal desenhado; novo tipo de casa | 3 | não |
| E22 | **Ilha do Eco** (a "ilha perdida" sem castigo) | casa de ilha: a criança fica uma rodada e responde uma carta extra; acertou, sai com uma casa de bônus | o lugar "especial" que ela pediu, sem prender | G | "ficar preso" contraria "nunca punir"; só entra na versão em que a espera vira chance | 3 | não |
| E23 | **Bifurcação** | dois caminhos por um trecho: o curto com desafio, o longo com baú | decisão real de percurso | G | o circuito vira grafo: motor, geometria e provas | 3 | não |
| E24 | **Guardião da região** | carta de desafio para abrir a passagem à região seguinte | clímax por região | G | pode travar o aluno fraco; precisa de saída garantida | 3 | não |

### 3.1 Casa especial e o lugar dela (camada 1)

As posições e os tipos são os do `jogos.js` da main; nada muda.

| casa | tipo | lugar no mapa | região |
|---|---|---|---|
| 0 | largada | Acampamento da Largada (barraca com bandeira) | Floresta |
| 3 | sorte | Baú da Floresta | Floresta |
| 4 | atalho, ponte até a 7 | Ponte do Rio (tábuas sobre o fio de água que desce da cachoeira) | Floresta para Rio |
| 6 | desafio | Pedra da Cachoeira | Rio |
| 9 | descanso | Cabana do Pescador, à beira da lagoa | Rio |
| 12 | sorte | Baú do Vale | Vale Encantado |
| 15 | desafio | Cristal do Desafio | Vale Encantado |
| 17 | sorte | Baú das Estrelas | Vale Encantado |
| 18 | atalho, ponte até a 20 | Ponte de Corda, sobre o desfiladeiro | Vale para Montanha |
| 21 | desafio | Pico do Desafio | Montanha |
| 23 | descanso | Abrigo da Fogueira | Montanha |
| 26 | sorte | Baú da Descida | Floresta (descida) |

As duas pontes ficam exatamente nas duas curvas fechadas do lado direito: o caminho normal contorna a nascente (casas 5 e 6) ou a ponta do desfiladeiro (casa 19), e a ponte corta a curva. O atalho passa a ter uma razão desenhada. Como a partida curta tira o descanso da 23 e a longa tira a sorte da 17, o desenho da casa segue o tipo que o motor devolve: o abrigo e o cenário ficam, só o símbolo da casa muda. O duelo (casas 10 e 24, com dois alunos) fica onde está, sem lugar próprio nesta camada.

### 3.2 Animação ambiente por região (camada 1)

| região | o que se mexe | ciclo |
|---|---|---|
| Floresta | copas balançam 1,6 grau; a bandeira do acampamento tremula; uma borboleta | 6,5 s; 2,4 s; 11 s |
| Rio | a água cai na cachoeira; ondas correm no fio de água; vitórias-régias boiam; um peixe salta de vez em quando; fumaça na cabana | 1,5 s; 3,2 s; 5 s; 9 s; 5 s |
| Vale Encantado | a árvore encantada respira luz; cogumelos e cristal pulsam; seis vagalumes vagam; estrelinhas piscam | 7 s; 3,6 s; 11 s; 3,6 s |
| Montanha | nuvens derivam; a fogueira do abrigo balança | 46 s; 1,3 s |

Regras: só `transform` e `opacity`; o ciclo mais rápido é o da fogueira (1,3 s, menos de uma oscilação por segundo; o limite é 3 por segundo); **o cenário para quando a carta abre**; o botão de pausa do topo para tudo; `prefers-reduced-motion` e a opção da partida desligam tudo e o peão vai direto.

## 4. O laço: como uma trilha em S fecha

O circuito dá voltas, e uma serpentina simples termina longe de onde começou. A solução adotada: **quatro fileiras em vai e volta, e a descida pela borda.** A largada fica embaixo, à esquerda. A fileira 1 vai para a direita, a 2 volta, a 3 vai, a 4 volta e termina no alto, à esquerda, bem em cima da largada. As três últimas casas (25, 26, 27) descem pela borda da floresta e entregam o peão na largada. Com um número par de fileiras, o fim sempre cai do mesmo lado do começo, e a descida vira parte da história ("a descida da floresta"), com o último baú no meio dela.

Por que não as outras:

| alternativa | por que não |
|---|---|
| portal ou túnel do fim para o começo | o peão some e reaparece; "passou pela largada" perde o desenho; é o teletransporte que confunde quem ainda conta casa a casa |
| caminho de retorno paralelo à serpentina | duas estradas lado a lado: volta o problema de "por onde se anda?" que a revisão de dezembro resolveu |
| espiral | fecha mal no tablet deitado e esconde o centro; as casas de dentro ficam apertadas |
| anel retangular com cenário no miolo (a direção B recusada) | continua sendo moldura; o cenário fica dentro, e não o caminho passando por ele |

**Em pé:** o mesmo desenho é transposto (fileiras viram colunas) com a largada no mesmo canto, embaixo à esquerda. É uma função só (`T`), então as 28 posições, as pontes e o cenário saem da mesma tabela. Limite visto no print: em pé, as línguas ficam estreitas e as montanhas encolhem; o deitado é o formato forte deste mapa.

## 5. Os três visuais

Uma estrutura, três jogos de tokens, como manda o `ART_DIRECTION.md`.

| | lúdico (2º ao 5º) | do meio (6º ao 8º) | sóbrio (9º ao médio) |
|---|---|---|---|
| ideia | mapa de livro ilustrado | mapa de explorador | mapa noturno |
| chão | verde, lilás, cinza-azulado vivos | os mesmos, dessaturados | azul-noite, quase uma cor só |
| cenário | completo | sem nuvem, borboleta, peixe, fumaça e brilho de cogumelo; o resto fica, mais apagado | silhuetas escuras; os únicos pontos de luz são os vagalumes e as janelas |
| animação | completa | só copas, água e vagalumes | só vagalumes e água |
| nomes | "Vale Encantado" | os mesmos (decisão do dono: no do meio pode pedir nomes menos infantis, por exemplo "Vale") | os mesmos |
| mascote e letra | Pipa, Baloo 2 e Nunito | sem Pipa, letra do sistema | sem Pipa, letra do sistema |

O risco conhecido: o plano dos jogos registra que o 6º ao 8º rejeita o visual "de bebê". Se o mapa do meio ainda parecer infantil para eles, a saída é o do meio e o sóbrio ficarem com o anel atual e só o lúdico ganhar o mapa. A geometria seria então por visual, o que hoje não acontece: é decisão do dono (seção 9).

## 6. O que esta proposta reabre nas regras do estúdio

Nenhuma destas regras foi alterada. Elas mudam só se o dono aprovar.

| regra atual | onde | o que a proposta pede |
|---|---|---|
| "O miolo do circuito é vazio de propósito; só o dado e a meta moram ali" | `ART_DIRECTION.md`, `nw-board-game-layout` | não há miolo. O dado vai para o cartão da vez, no painel (grande, 84 px, com o botão Rolar logo abaixo). A meta vai para o placar. **Perda:** o dado deixa de ser o maior alvo no centro da tela |
| "Nada pisca, nada treme, nada em laço" | `GAME_FEEL.md`, `nw-game-feel` | laço permitido só no cenário, lento, parado com a carta aberta, com pausa à vista e desligado no movimento reduzido |
| direção B (cenário) recusada | `DECISIONS.md`, `03-DIRECOES-VISUAIS.md` | o cenário volta, agora fora do caminho e organizado em lugares; a razão da recusa (decoração no miolo, competindo) continua valendo como critério de reprovação |
| "Ponte calma, sem água, corrimão, postes" | `DECISIONS.md` | a Ponte do Rio volta a ter água embaixo, porque agora a água é do mapa e a ponte fica na borda da curva, não cruzando o centro; ela continua mais apagada que a estrada e só acende com o dado no atalho |
| casa quadrada de 88 com estrada de 104 | `04-ESPECIFICACAO-REDESIGN.md` | casa de 68 com estrada de 80 na unidade do desenho (cerca de 57 px na tela a 1280 x 800, contra cerca de 71 px hoje, pela conta da escala do desenho). **Perda calculada:** as casas ficam uns 20% menores, porque a estrada em S é mais comprida que o anel |
| `centroDaCasa(i, g)` num retângulo 9 x 7 | `app.js` | uma tabela de 28 centros e a curva entre eles; `ancoraNoCircuito`, `curvaDaPonte`, a prova de posição do peão e os três venenos da seção 5b do `testa_jogos_circuito_navegador.js` têm de ser refeitos para a curva |

## 7. O protótipo e a revisão cega

### 7.1 O que ele faz

`evidence/concepts/trilha-tematica/prototipo.html`: um arquivo só, 62 KB, sem imagem, sem biblioteca, sem rede (a letra do lúdico vem de `letras/` quando aberto de dentro do repositório; fora dele, cai na letra do sistema).

- As 28 casas com os tipos, as pontes (4 para 7, 18 para 20), o teto de 8, o desafio valendo o dado mais 2 e a professora sempre 2 casas atrás, copiados do `jogos.js`.
- Rolar o dado: a casa de destino acende na cor de quem joga, os passos ganham número, o painel diz o lugar. Abrir a carta (sintética): o mapa escurece e **para**. Acertou: o peão anda casa a casa pela curva. Errou: fica, e a fala diz que a carta volta.
- A Nath joga sozinha depois da Ana. "Jogar sozinho" roda a partida inteira, até o confete.
- Controles do protótipo (barra escura no alto, que NÃO é do jogo): os três visuais, reduzir movimento, entardecer, jogar sozinho. O botão de pausa e o de som, no topo, seriam do jogo.
- Parâmetros de endereço para montar um estado: `?ana=11&nath=9&dado=5&tema=sobrio&mov=reduzido&auto=1&limpo=1`.

Para regerar os prints: `node evidence/concepts/trilha-tematica/fotografar.js <pasta>` (e `--quadros`, `--medir`), com `NODE_PATH` num `node_modules` que tenha `puppeteer-core`, um navegador por vez; depois `python -X utf8 evidence/concepts/trilha-tematica/montar_gif.py <quadros> <saída>`.

### 7.2 Medido

| medida | valor | como |
|---|---|---|
| nós no SVG do mapa | 597 | `fotografar.js --medir` |
| peças com animação ambiente | 64 | idem |
| tempo de quadro, jogando sozinho, CPU limitada a 4x | mediana 16,7 ms; percentil 95 de 16,8 ms; pior 116,6 ms (um engasgo isolado em 360 quadros) | idem, Chrome do computador, 1280 x 800 |
| transbordo no painel, na legenda e no topo | nenhum nos 14 prints (1280 x 800, 1024 x 640, 800 x 1280) | trava dentro do `fotografar.js` |
| peso do protótipo | 62 KB (o HTML inteiro, com a simulação) | `wc -c` |
| imagens de terceiros ou geradas por IA | nenhuma | tudo desenhado no arquivo |

**Não medido:** o tempo de quadro no tablet da professora (o computador com CPU a 4x não é o aparelho); a letra do aparelho a 130%; contraste par a par das casas sobre cada chão; leitor de tela; daltonismo. O pior quadro de 116,6 ms é uma amostra só; não sei se é do protótipo ou do navegador de teste.

### 7.3 Revisão cega (Sonnet, só os PNGs, mais `PRINCIPIOS.md` e `padroes_benchmark.md`)

O revisor não viu código nem este documento. Viu 4 prints do antes, 14 do depois e a folha de quadros. Veredito dele: "o depois é claramente mais lúdico"; "a trilha em si continua legível"; perdeu clareza em três pontos (casas menores, enfeites que imitam casa, informação de progresso que saiu do painel).

| sev. | achado | situação |
|---|---|---|
| ALTO | a legenda dizia "sorte: baú", a casa mostrava um presente e havia baús soltos no cenário, colados nas casas: "a criança vê dois prêmios" | **corrigido:** a casa de sorte É o baú (o símbolo da casa abre e solta as estrelas); os baús soltos saíram; a legenda do descanso deixou de prometer "cabana" |
| MÉDIO | o balão dizia "A viagem começa na Floresta" com a Ana na Montanha | corrigido (era o estado inicial do protótipo, não ligado à posição) |
| MÉDIO | faixas verdes nas laterais com o entardecer; tom lavado | corrigido: chão e entardecer cobrem a moldura inteira; a camada baixou para 13% |
| MÉDIO | o cartão da vez não mostrava a ficha de quem joga; o placar não destacava | corrigido: ficha colorida no título e linha de quem joga destacada |
| MÉDIO | casas menores que no antes; ícones pequenos no tablet pequeno | parcial: a casa subiu de 62 para 68 e o símbolo cresceu 14%; continua menor que hoje (seção 6) |
| MÉDIO | sumiram as barras de volta, a meta e as cartas no monte; a regra em cinza pequeno | corrigido: barras por volta, "Meta: 2 voltas. 30 cartas no monte.", regra em caixa com letra de 16 |
| MÉDIO | a ponte de cima passava sobre "uma lente escura que parece buraco"; não se via onde o atalho pousa | corrigido: desfiladeiro com borda e fio de água; a casa de pouso fica tracejada quando o dado cai no atalho |
| MÉDIO | a placa "Rio" no meio da lagoa, longe da fileira do rio | corrigido: na margem, junto da fileira |
| MÉDIO | em pé: "Floresta" longe da largada; montanhas sumidas atrás da estrada | corrigido em parte: a placa foi para perto da largada e os picos para o meio da faixa; em pé as montanhas seguem pequenas |
| MÉDIO | os selos de região pareciam botões apagados | corrigido: sem caixa, com um traço embaixo (cinza, dourado para visto, coral para "aqui") |
| BAIXO | o dado mostrava 5 antes de rolar | corrigido: "?" até rolar |
| BAIXO | a carta não dizia quem responde | corrigido: "Ana, é com você: carta de Multiplicação" |
| BAIXO | a bandeira do pico lembrava a largada; a largada sem a palavra | corrigido: o pico leva o raio do desafio; a casa da largada tem "LARGADA" |
| BAIXO | setas pequenas, tom sobre tom, deformadas nas curvas | parcial: traço mais grosso; nas curvas fechadas seguem tortas |
| BAIXO | topo: seta de voltar e pausa menores; "Som desligado" sem ícone | não corrigido: o topo do protótipo é esquemático; no app é o topo que já existe |
| BAIXO | o sóbrio "é um modo noturno, não um modo calmo"; legenda fraca | não corrigido: fica para a especificação do sóbrio |
| BAIXO | dois peões na largada cobrem a bandeira | não corrigido: já é item do backlog do tabuleiro atual |

O que ele pediu para **não mudar**: a trilha contínua com setas e a largada escura; os números de passo e o anel na cor do peão; o botão coral sempre no mesmo lugar com a frase completa; o "onde estou" por nome; o encaixe nos três tamanhos sem texto cortado; a carta com respostas grandes.

**Limite desta revisão:** foi uma rodada só, e os prints corrigidos não voltaram ao revisor. Ele não viu movimento (a folha de quadros é parada). E é um modelo olhando imagem, não uma criança: nada aqui prova que a criança vai gostar.

## 8. Recomendação

### Primeira entrega (camada 1): o mapa da viagem, só no visual

O que entra: E01 a E13 (mapa em quatro regiões, trilha em S, marcos, casa com lugar, nomes, animação ambiente, peão pela estrada, eventos, selos, entardecer na volta 2, fala do lugar, som do lugar, pouso do atalho).

O que NÃO entra: nenhuma regra, nenhum tipo de casa, nenhuma posição, nenhum dado gravado. O `jogos.js` não é tocado. O simulador `_teste/_simula_ritmo.js` e a trava `_teste/testa_trilha_ritmo.js` não precisam rodar de novo por causa desta camada (rodam de qualquer jeito na bateria).

Como partir a entrega, para cada parte ser pequena e reversível:

1. **Geometria e greybox.** Os 28 centros, a curva, as pontes, o peão andando pela curva, o dado no painel, em cinza, sem cenário. Refazer a prova de posição do peão, a das setas e a das pontes, com os venenos. É a parte que mexe em prova, e é a que decide se o resto vale.
2. **Chão, marcos e nomes.** As quatro regiões, um marco por região, as placas, a fala do lugar. Tokens novos nos blocos de token do jogo (a trava do sistema visual só aceita cor literal ali).
3. **Animação ambiente e eventos.** Com a prova de tempo de quadro a 4x e a medida no tablet real antes de ligar por padrão.
4. **Selos, entardecer e som.**

Hipóteses que podem falhar (escrever o resultado no `08-PLAYTEST-PROFESSORA.md`, por ano escolar, sem nome):

| hipótese | sinal de fracasso |
|---|---|
| a criança do lúdico diz em que lugar está sem ajuda | aponta o peão mas não nomeia o lugar, ou nomeia o errado |
| ela acha o próprio peão e o dado tão rápido quanto hoje | procura mais, ou toca numa casa ou num enfeite |
| o cenário não atrapalha a pergunta | olha para o mapa com a carta aberta, ou a professora precisa chamar de volta |
| ela pede para jogar de novo, ou comenta o mapa | nenhuma menção ao mapa em duas partidas |
| a professora continua lendo o tabuleiro de relance | ela precisa procurar a casa de destino |

### Roteiro das camadas seguintes

| camada | o que | o que muda no motor | passa por |
|---|---|---|---|
| 1b | E14 boneco no mapa, E15 rastro, E16 surpresa nomeada, E17 segundo mapa | nada | revisão visual |
| 2 | E19 cabana com escolha | `jogar` ganha a escolha no descanso; o escudo já existe como surpresa | `_simula_ritmo.js` (a duração da partida não pode sair do alvo) e `testa_trilha_ritmo.js` |
| 2 | E18 carimbo do lugar no álbum | grava em `db.ajustes`: rótulo `risco`, regra revisada | revisão de dados |
| 3 | E21 balão de viagem | tipo de casa novo; destino sempre para a frente, a no máximo 8 casas (dentro do `TETO_DA_JOGADA`); a professora não usa (ou usa só se continuar 2 atrás) | simulador com o tipo novo, trava de ritmo, `testa_jogos.js` |
| 3 | E22 Ilha do Eco | tipo de casa novo com estado por jogador (uma rodada na ilha); nunca tira casa; saída garantida na rodada seguinte | idem, mais a pergunta pedagógica: "esperar" é castigo? |
| 3 | E23 bifurcação, E24 guardião | o circuito deixa de ser um anel de 28: muda `casasDoCircuito`, a contagem de volta, a regra da professora e toda a geometria | projeto próprio, com mapa pedagógico novo |

A recomendação é só fazer a camada 3 depois de a camada 1 ter sido jogada pela professora com pelo menos um aluno do lúdico. Se o mapa sozinho já resolver a queixa, o balão e a ilha viram enfeite de regra, e a skill de mecânica manda cortar ligação decorativa.

## 9. O que fica para o dono decidir

1. **Aprova o mapa como direção?** É o que libera a camada 1. Sem isto, nada é implementado.
2. **O dado sai do centro e vai para o painel.** É a maior perda de clareza da proposta: hoje ele é o alvo grande no meio.
3. **Casas cerca de 20% menores** (57 px na tela a 1280 x 800, contra 71 px). Aceita, ou prefere menos cenário e casa maior?
4. **Animação em laço no cenário**, contra a regra "nada em laço" do `GAME_FEEL.md`. A proposta: lenta, parada com a carta aberta, com pausa, desligada no movimento reduzido.
5. **Os três visuais ou só o lúdico?** O do meio e o sóbrio podem ficar com o anel atual. Isso cria duas geometrias para manter.
6. **Os nomes:** Floresta, Rio, Vale Encantado, Montanha; Ponte do Rio, Ponte de Corda, Cabana do Pescador, Abrigo da Fogueira, Pedra da Cachoeira, Cristal do Desafio, Pico do Desafio. E se a Nathália quer batizar.
7. **Em pé:** o mapa funciona, mas é mais fraco (montanhas pequenas). Basta, ou o em pé merece desenho próprio?
8. **Camadas 2 e 3:** quais interessam (cabana com escolha, balão de viagem, Ilha do Eco), sabendo que cada uma passa pelo simulador de ritmo.
9. **Imagem gerada por IA para o chão das regiões:** não foi usada e não é necessária. Só vale a pena se o dono quiser um chão pintado em vez de chapado; custaria peso no cache do PWA e uma linha de procedência no `ASSET_MANIFEST.md`.
