# Jogo da Memória por equivalência: pesquisa e regras de desenho

**Estado (10/12/2026): pesquisa e regras. Nada aqui foi validado com aluno.** Escrito para virar `docs/game-studio/research/MEMORIA-E-ASSOCIACAO.md`. Não contém dado de aluno.

Convenção, a mesma de `REPLAYABILITY.md`: **LIDO** (a página ou o PDF foi aberto nesta rodada e o que se afirma estava nele), **SÓ BUSCA** (só o trecho do resultado de busca ou uma fonte secundária), **NÃO ACESSADA**, **MEDIDA NOSSA** (cálculo feito aqui, reproduzível). Em cada fonte, **FATO** é o que a fonte diz e **INFERÊNCIA** é a nossa leitura para o NW. As fontes novas levam o id **M01 a M32**; as que o estúdio já tinha continuam com o id de origem: S01 a S56 em `knowledge/SOURCES.md`, R01 a R37 em `research/REPLAYABILITY.md`, B02 em `research/MECANICAS-PEDAGOGICAS.md`. Data de acesso de todas: 10/12/2026.

## 1. Resumo em 10 linhas

1. O jogo da memória clássico mede memória de "o que está onde"; a matemática só entra se o par exigir reconhecer que duas representações dizem a mesma coisa (M14, M15). Par idêntico não ensina matemática.
2. Emparelhar representações sem explicar cria fluência, mas a fluência só rendeu aprendizagem quando veio junto com a explicação das conexões (M15, Fractions Tutor, 428 alunos de 4º e 5º ano). A professora é quem faz a explicação acontecer, no fim e não a cada par.
3. Aos 10 anos a memória visual de trabalho guarda poucos objetos de uma vez (cerca de dobra de 5 para 10 anos, M09; adulto em torno de 4, M11). Por isso 6 pares é o padrão do 5º ano, 8 é o passo seguinte, e 10 ou 12 são opção.
4. Mesmo com memória perfeita, 6 pares pedem em média 9,2 tentativas, com 2 a 5 erros inevitáveis por acaso (M04, M05). **O número de erros não diagnostica a matemática.**
5. Cada carta precisa ser lida e nomeada num golpe: calcular durante o jogo rouba atenção da memória das posições (M12) e o adulto coordena "o que está onde" falando por dentro (M06).
6. Misturar famílias e representações no mesmo tabuleiro é intercalar, o que tem boa evidência em matemática escolar (M20, M15).
7. Só toque, carta grande (2 cm ou mais), resposta em até 100 ms, virada de 250 a 350 ms, sem tremor e com opção de reduzir movimento (M24, M25, S40, S49).
8. A regra clássica fica: acerto continua a vez, erro passa, sem relógio (M01, R18). O par errado fica aberto até a criança tocar.
9. A espiada inicial não tem estudo que a sustente; pela capacidade de memória ela ajuda só em tabuleiro pequeno. Fica como ajuda opcional e hipótese de playtest.
10. Rejogar vem de sortear conteúdo e posições com a mesma regra; dificuldade sobe por sugestão transparente, um eixo por vez, decidida pela professora.

## 2. Fontes

### 2.1 Concentration: história, regra e o que a partida mede

| id | fonte | link | estado | FATO | INFERÊNCIA para o NW |
|---|---|---|---|---|---|
| M01 | "Concentration (card game)", Wikipedia (verbete colaborativo) | https://en.wikipedia.org/wiki/Concentration_(card_game) | LIDO | Nomes: Memory, Pelmanism, Pexeso, Pairs. Regra: quem acerta fica com o par e joga de novo; quem erra desvira e passa a vez; vence quem tem mais pares. Variações por regra de combinação (só o valor, cores opostas), por baralho duplo e por grade (Pexeso 8 x 8, 32 pares) | A regra clássica já é conhecida pela criança: manter. As variações históricas mudam o critério de par, e é exatamente o que o NW faz (par por equivalência) |
| M02 | "kaiawase", JAANUS (dicionário de arte japonesa), Columbia University | https://projects.mcah.columbia.edu/jaanus/node/3498 | LIDO | Jogo de conchas da nobreza do período Heian: vira-se concha por concha procurando o par; cada metade traz motivo igual e, em alguns jogos, a primeira parte de um poema de 32 sílabas numa concha e a segunda parte na outra | Há precedente antigo de par por complemento, e não por identidade: a ideia do NW tem raiz no próprio gênero |
| M03 | Ravensburger memory, 1959 (fichas de catálogo: boardgamematcher, memozor) | https://boardgamematcher.com/game/memory | SÓ BUSCA | Edição de 1959 da Ravensburger ("Bilder memory"); a marca "memory" é dela | Só contexto histórico; não sustenta regra |
| M04 | Velleman e Warrington, "Matching expectations" (publicado como "What to Expect in a Game of Memory", American Mathematical Monthly, 2013) | https://arxiv.org/abs/1208.4854 | LIDO (resumo) | Com jogo ótimo e memória perfeita, o número esperado de jogadas tende a (3 - 2 ln 2)n + 7/8 - 2 ln 2, cerca de 1,61n para n pares; o número esperado de acertos "sem querer" é ln 2 | Uma parte dos erros é inevitável: vem do acaso de descobrir cartas, e não da memória nem da matemática |
| M05 | Simulação do jogo solitário (este estudo), 20.000 partidas por tamanho | `simula_memoria.js`, junto deste arquivo | MEDIDA NOSSA | Memória perfeita, estratégia de M04. Tentativas (média; 10% e 90%; máximo): 3 pares 4,3 (4; 5; 5); 4 pares 5,9 (5; 7; 7); **6 pares 9,2 (8; 10; 11)**; 8 pares 12,4 (12; 13; 15); 10 pares 15,6 (15; 17; 18); 12 pares 18,9 (18; 20; 22). A média bate com a fórmula de M04 até a segunda casa. Sem memória nenhuma: 6 pares 35,6; 8 pares 63,2 | Com 6 pares, uma criança de memória perfeita erra de 2 a 5 vezes só por acaso. A diferença entre uma criança atenta e uma distraída aparece; a diferença entre saber e não saber a matemática, não |
| M06 | Washburn, Gulledge e Martin, 2003, International Journal of Comparative Psychology 16(4) | https://escholarship.org/uc/item/4s20c2x3 | LIDO | O Concentration exige reconhecer a imagem e lembrar onde está o par; a dificuldade se ajusta mudando o número de pares; foi usado de pré-escolares a idosos, com diferenças de idade "inconsistentes". Hipótese dos autores: o humano usa a memória verbal para coordenar "o que está onde" | Carta que a criança consegue nomear em voz baixa ("cinquenta e seis", "três quartos") é carta que ela consegue lembrar onde está. Conteúdo difícil de nomear pesa duas vezes |
| M07 | Schumann-Hengsteler, 1996, Journal of Genetic Psychology 157 (resumo de divulgação na AllPsych e citação em M06) | https://allpsych.com/?p=86061 | SÓ BUSCA (secundária) | 5 e 10 anos contra adultos: adultos um pouco melhores, por estratégia mais eficiente de explorar cartas novas; as crianças de 5 anos cometeram menos erros espaciais | Criança não é "pior" no jogo da memória; o adulto ganha por estratégia. Com a professora jogando, o placar não mede a criança |
| M08 | Chou e Wang, 2021, Journal of Research in Education Sciences 66(3) | https://doaj.org/article/b93d32ee923149de9bb0d56c8b44fdc8 | SÓ BUSCA (página deu 403) | 80 crianças de 4 a 6 anos: o desempenho no Concentration se associa à memória visuoespacial de curto prazo e de trabalho, além da idade | O jogo mede memória visuoespacial; reforça M05 |

### 2.2 Memória visuoespacial de 8 a 11 anos: quantas cartas

| id | fonte | link | estado | FATO | INFERÊNCIA para o NW |
|---|---|---|---|---|---|
| M09 | Riggs, McTaggart, Simpson e Freeman, 2006, Journal of Experimental Child Psychology 95(1) | https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=%22Changes%20in%20the%20capacity%20of%20visual%20working%20memory%22&format=json | LIDO (resumo) | Tarefa de detecção de mudança com 60 crianças de 5, 7 e 10 anos: "the capacity of visual working memory approximately doubles between 5 and 10 years of age". (Uma revisão posterior resume como cerca de 1,5 a 3,8 itens: SÓ BUSCA) | Aos 10 anos a criança segura de 3 a 4 objetos visuais de uma vez. Um tabuleiro de 12 cartas já é várias vezes isso: o jogo funciona porque a criança reencontra as cartas, e não porque guarda todas |
| M10 | Gathercole, Pickering, Ambridge e Wearing, 2004, Developmental Psychology 40(2) | https://eprints.whiterose.ac.uk/id/eprint/5942/ | LIDO (resumo) | Crianças de 4 a 15 anos: todas as medidas de memória de trabalho crescem de forma parecida e linear com a idade; a estrutura em componentes existe desde os 6 anos | O tamanho padrão deve subir com o ano escolar, em degraus pequenos |
| M11 | Luck e Vogel, 1997, Nature 390 | https://www.nature.com/articles/36846 | SÓ BUSCA | Adulto guarda cerca de 4 objetos na memória visual de trabalho, como objetos integrados | Teto de referência; a criança de 10 anos está perto dele (M09) |
| M12 | Barrouillet, Gavens, Vergauwe, Gaillard e Camos, 2009, Developmental Psychology 45(2) | https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=%22Working%20memory%20span%20development%22%20AND%20Barrouillet&format=json | LIDO (resumo) | Modelo de partilha de recursos no tempo, 5 a 14 anos: enquanto a atenção processa, os traços guardados decaem e precisam ser reativados; "the reactivation process is efficient from age 7 onward" e melhora até a adolescência | Fazer conta durante a partida toma o tempo que manteria as posições. Carta que exige cálculo longo deixa o jogo mais difícil por dois caminhos |
| M13 | Cowan, 2010, "The Magical Mystery Four", Current Directions in Psychological Science 19(1) | https://www.psychologicalscience.org/journals/current-directions/0963721409359277/ | SÓ BUSCA | Limite central de 3 a 5 blocos no adulto | Mesmo teto de M11, por outro caminho |

### 2.3 Representações, recuperação e associação

| id | fonte | link | estado | FATO | INFERÊNCIA para o NW |
|---|---|---|---|---|---|
| M14 | Ainsworth, 2006, "DeFT", Learning and Instruction 16(3); conteúdo lido na versão de oficina de Ainsworth e Van Labeke | https://www.iwm-tuebingen.de/workshops/visualization/ainsworth.pdf | LIDO (versão de oficina) | Múltiplas representações servem para complementar, restringir a interpretação e construir compreensão; a tarefa própria de aprender com várias representações é relacioná-las, e "a very large number of studies have observed that learners find translating between representations difficult". Dimensões de desenho: quantas representações, forma, tradução entre elas, ordem | O par por equivalência é um exercício de tradução, que é o ponto difícil e valioso. Escolher poucas formas por partida e ensinar a ler cada uma antes de misturar |
| M15 | Rau e Matthews, 2017, "How to make 'more' better?", ZDM Mathematics Education 49 (versão de autor) | https://web.education.wisc.edu/pmatthews/wp-content/uploads/sites/35/2012/11/Rau_Matthews_ZDM_2017.pdf | LIDO | Quatro princípios para frações: explicar cada representação; fluência por muitos exemplos; explicar as conexões; fluência nas conexões. Cita jogos "in which students compete with one another as they try to find matching representations" como fluência implícita, e diz que essa fluência deve vir com retorno imediato, variação sistemática e apoio à compreensão. No Fractions Tutor (428 alunos de 4º e 5º ano), o apoio à fluência só funcionou combinado com o apoio à compreensão; trocar de representação a cada atividade rendeu mais que trocar a cada 6 ou 36 | É a fonte mais próxima do NW. O jogo da memória é a metade "fluência"; a metade "compreensão" é a conversa com a professora. Sem ela, a fonte diz que a fluência não rendeu |
| M16 | Rau, Aleven e Rummel, 2017, Instructional Science 45(3) | https://doi.org/10.1007/s11251-017-9403-7 | SÓ BUSCA (título e currículo) | Título: competências de dar sentido melhoram a fluência perceptiva, "but not vice versa" | Ordem: a criança precisa saber ler a pizza e o 0,75 antes de o jogo acelerar essa leitura. Família nova entra em nível 1 |
| M17 | Kellman e outros, 2008, "Perceptual learning and the technology of expertise", Pragmatics & Cognition 16(2) | https://kellmanlab.psych.ucla.edu/wp-content/uploads/sites/357/2025/09/kellman_et_al_2008.pdf | LIDO | Módulos de aprendizagem perceptiva treinam reconhecer, discriminar e mapear estruturas entre representações; com 76 alunos de 7º ano em frações, ganhos significativos que persistiram no pós-teste 9 semanas depois; os autores os propõem como complemento à aula | Muitos pares curtos, variados e com retorno imediato são um formato com base em matemática escolar, desde que complementem a aula |
| M18 | Agarwal, Nunes e Blunt, 2021, Educational Psychology Review 33(4), revisão de prática de recuperação em escolas | https://doi.org/10.1007/s10648-021-09595-9 | LIDO (referência pela Crossref); números SÓ BUSCA | Números da busca: 49 tamanhos de efeito, 57% com benefício médio ou grande | Lembrar ativamente o equivalente ("procuro o 56") é prática de recuperação, e não só memória de posição |
| M19 | Karpicke, 2025, "Retrieval-based learning", Learning and Memory: A Comprehensive Reference, 3ª ed. (versão de autor) | https://learninglab.psych.purdue.edu/downloads/2025/2025_Karpicke_Retrieval_Based_Learning_Review.pdf | LIDO (trechos) | O ato de recuperar, mesmo sem retorno, produz aprendizagem; estudos recentes estabeleceram que a prática de recuperação "works well with children" | Pedir que a criança diga o que procura antes de virar a segunda carta transforma a jogada em recuperação |
| M20 | Rohrer, Dedrick, Hartwig e Cheung, 2020, Journal of Educational Psychology 112(1), ficha do What Works Clearinghouse | https://ies.ed.gov/ncee/wwc/Study/88770 | LIDO (ficha) | Ensaio randomizado por turma, 787 alunos de 7º ano: prática intercalada contra prática em bloco, médias 62,17 e 37,60 no teste 43 dias depois; atende ao padrão do WWC sem ressalvas | Misturar famílias no tabuleiro é intercalar. A evidência é de exercícios escritos, e não de jogo: transferência nossa |

### 2.4 Carga cognitiva e integração intrínseca

| id | fonte | link | estado | FATO | INFERÊNCIA para o NW |
|---|---|---|---|---|---|
| M21 | Sweller, 2010, "Element interactivity and intrinsic, extraneous, and germane cognitive load", Educational Psychology Review 22 | https://doi.org/10.1007/s10648-010-9128-5 | SÓ BUSCA (resumo) | A carga depende de quantos elementos precisam ser processados juntos; a interatividade pode ser essencial à tarefa (intrínseca) ou criada pela forma de apresentar (estranha) | Na carta, a matemática é carga intrínseca; enfeite, texto longo e notação incomum são carga estranha somada à memória das posições. Já temos S12, S13 e R17 no mesmo sentido |
| M22 | Habgood, Ainsworth e Benford, 2005, "Endogenous fantasy and learning in digital games", Simulation & Gaming 36(4) | https://shura.shu.ac.uk/3866 | SÓ BUSCA | A fantasia "endógena" não é boa base de desenho; propõem integrar o conteúdo pelas mecânicas, pelo fluxo e pelas representações, entregando-o nas partes mais divertidas sem interromper o fluxo | Aplicado a pares: a matemática está no próprio critério de par (integração parcial a forte). Tela que interrompe cada par para perguntar algo é integração extrínseca colada |
| M23 | Cutting e Iacovides, 2022, "Learning by doing: Intrinsic Integration directs attention to increase learning in games", Proceedings of the ACM on HCI (CHI PLAY) | https://eprints.whiterose.ac.uk/id/eprint/189921/ | LIDO (resumo) | Estudo pré-registrado, 210 participantes: a versão intrinsecamente integrada ensinou mais; o mecanismo foi a atenção (o jogador olha o que a tarefa exige e ignora o resto); sem efeito em motivação nem em carga | Se der para achar o par por um traço de superfície (mesma cor, mesmo algarismo, mesmo desenho), a atenção vai para a superfície. O par tem de exigir a equivalência |

Também valem aqui, já no acervo: **R04** (Zombie Division, texto completo: integração intrínseca ensinou mais e prendeu mais) e **B02** (a mecânica "Achar o par", com o risco de memorizar posição sem ler).

### 2.5 Toque e motricidade de 8 a 11 anos

| id | fonte | link | estado | FATO | INFERÊNCIA para o NW |
|---|---|---|---|---|---|
| M24 | Anthony, Brown, Tate, Nias, Brewer e Irwin, "Designing smarter touch-based interfaces for educational contexts" (versão de autor, 2013; Personal and Ubiquitous Computing) | https://lisa-anthony.com/wp-content/uploads/2013/04/anthony-et-al-jpuc2013.pdf | LIDO | Mais de 10.000 toques de quase 70 pessoas a partir de 7 anos. O grupo de 7 a 10 anos errou em média 30% dos alvos "pequenos" (0,25 polegada, cerca de 6 mm) e cerca de metade dos "muito pequenos"; toques involuntários no lugar do alvo anterior ("holdovers"); quase todos os erros em alvos afastados da borda caíram na calha entre o alvo e a borda; arrastar é difícil para criança; adultos percebem atraso a partir de 25 a 40 ms | Carta muito maior que 6 mm. Toque que cai no lugar da carta anterior ou na calha não pode virar outra carta nem contar erro |
| M25 | Liu, "Design for Kids Based on Their Stage of Physical Development", Nielsen Norman Group, 08/07/2018 | https://www.nngroup.com/articles/children-ux-physical-development/ | LIDO | Alvo de pelo menos 2 cm x 2 cm para crianças pequenas (o adulto: 1 cm); de 9 a 12 anos a motricidade fina está bem desenvolvida; "around the age of 11" a criança usa a mesma gama de interações do adulto; permitir tocar onde se pede arrastar | Para todo o público do NW (do 2º ano ao médio), 2 cm de carta é piso seguro. O único gesto é tocar |

Também valem: **S06** (alvos grandes e espaçados), **S07** (48 dp com 8 dp de espaço), **S08** (WCAG 2.5.8 e 2.5.5), **R30** (tocar é o gesto mais intuitivo; pulso na borda de baixo).

### 2.6 Game feel e virada de carta; apps de referência

| id | fonte | link | estado | FATO | INFERÊNCIA para o NW |
|---|---|---|---|---|---|
| M26 | DeSandro, "Intro to CSS 3D transforms: Card flip" | https://3dtransforms.desandro.com/card-flip | LIDO | Receita de referência: `perspective: 600px` no contêiner, `transform-style: preserve-3d`, `backface-visibility: hidden` nas faces, `transition: transform 1s` | A técnica é esta; a duração de 1 s é de demonstração e é longa para um gesto repetido dezenas de vezes (S40) |
| M27 | MDN, propriedade `perspective` | https://developer.mozilla.org/en-US/docs/Web/CSS/perspective | LIDO | "Large values of perspective cause a small transformation; small values of perspective cause a large transformation" | Perspectiva pequena demais deforma a carta e atrapalha a leitura no meio da virada; usar valor moderado e conferir no tablet |
| M28 | Lingokids memory, jogo físico com a Ravensburger | https://lingokids.com/games/ravensburguer-memory-game-for-kids | LIDO | 64 cartas, 32 palavras curtas em inglês, a partir de 3 anos; regra clássica de virar duas | Um app infantil de referência escolheu o jogo da memória clássico como produto de vocabulário: a mecânica é aceita por quem desenha para criança |
| M29 | Duolingo, Match Madness (descrição de terceiros, Lingoly) | https://lingoly.io/duoling-match-madness/ | LIDO (fonte de terceiros) | Duas colunas abertas (língua estudada e língua de base), casar os pares em pouco tempo, ganha pontos de experiência | Padrão "casar pares com as cartas abertas e relógio": treina fluência rápida, mas não é jogo da memória e traz pressão de tempo (R13). Não copiar o relógio |
| M30 | Khan Academy Kids, página da App Store | https://apps.apple.com/US/app/id1378467217 | SÓ BUSCA | App de 2 a 8 anos; um personagem cuida de quebra-cabeças e memória | Nenhuma descrição oficial do jogo de pares foi achada; não usar como evidência de desenho |

Também valem: **S40** (100 a 500 ms; o que é frequente deve ser mais curto), **S41** (tokens de duração e curva), **S46** (animar só `transform` e `opacity`), **S49** (reduzir movimento troca deslocamento por esmaecer), **S42** (retorno positivo no erro e volta rápida), e o `design-system/GAME_FEEL.md` (resposta ao toque em 100 ms; nada treme, nada pisca).

### 2.7 Dificuldade, erro e recompensa

| id | fonte | link | estado | FATO | INFERÊNCIA para o NW |
|---|---|---|---|---|---|
| M31 | Wilson, Shenhav, Straccia e Cohen, 2019, "The Eighty Five Percent Rule for optimal learning", Nature Communications 10 | https://doi.org/10.1038/s41467-019-12552-4 | LIDO (resumo) | Para aprendizes por gradiente em classificação binária, o erro de treino ótimo é cerca de 15,87%: a dificuldade intermediária acelera o aprendizado | Sustenta só a ideia geral de "nem fácil nem difícil". O número não se transfere para o jogo da memória, onde o erro é em grande parte acaso (M05) |
| M32 | Metcalfe, 2017, "Learning from Errors", Annual Review of Psychology 68 | https://doi.org/10.1146/annurev-psych-010416-044022 | LIDO (resumo) | Errar e receber correção melhora a aprendizagem, sobretudo quando o aluno tinha certeza; o retorno rende mais com análise do raciocínio; erros informam o professor; tolerância ao erro favorece a exploração | O erro útil é o de matemática, analisado com a professora. O erro de memória do jogo é outro objeto: não se mistura um com o outro no relato |

Também valem: **R01** e **R03** (recompensa combinada reduz o interesse), **R09** (elogio ao esforço), **R13** (pressão de tempo fabricada), **S55** e **S56**.

### 2.8 Procuradas e não lidas

Gellatly, Jones e Best (1988, desenvolvimento da habilidade no Concentration), Baker-Ward e Ornstein (1988), os textos originais de Schumann-Hengsteler (1996a e b), o texto completo de Agarwal e outros (2021), de Sweller (2010) e de Riggs e outros (2006), Anthony e outros (2019, síntese do projeto), Woodward e outros (2016). **Nenhum estudo sobre a espiada inicial foi achado**, nem descrição oficial dos jogos de pares do Khan Academy Kids e do app Lingokids. Nenhuma regra abaixo depende só delas.

## 3. Regras de desenho para o NW

Cada regra diz o que conferir. "Motor" é o `memoria.js` da frente F1; "tela" é a frente F4.

1. **O par é por equivalência e as duas faces são representações diferentes.** Nunca figura com a mesma figura, nem número com o mesmo número. *Conferir:* o conferidor do motor recusa par de faces iguais (já pedido na F1). *Fonte:* M14, M15, M23; precedente M02.

2. **Tamanho padrão do 5º ano: 6 pares (12 cartas). Sugestão de subida: 8 pares. Estreia, 2º e 3º ano: 3 ou 4 pares. 10 e 12 pares só por escolha da professora.** Porque a criança de 10 anos guarda 3 a 4 objetos visuais de uma vez (M09, M11), a capacidade cresce aos poucos com a idade (M10), e 6 pares com memória perfeita já pedem 9,2 tentativas em média (M04, M05). *Conferir:* `recomendacao({ ano: '05' })` devolve 6 pares; nenhum ano começa acima de 8. INFERÊNCIA no número exato: calibrar no playtest (H1).

3. **Cada carta se lê e se nomeia num golpe.** Uma conta de uma operação, um número, uma fração, um decimal, uma porcentagem, uma grandeza com unidade ou uma figura. Problema curto (`prob`) com no máximo 10 palavras, só a partir do nível 2 e no máximo 2 por tabuleiro. *Conferir:* o motor conta faces `prob` por tabuleiro e o número de palavras. *Fonte:* M06 (coordenar "o que está onde" passa por nomear), M12 (processar rouba a manutenção), M21, R17. O limite de 2 é INFERÊNCIA (H6).

4. **Não somar os dois eixos de dificuldade no máximo.** Nível 3 da família só com até 8 pares; 10 e 12 pares só com nível até 2. *Conferir:* `montarTabuleiro` recusa a combinação ou a tela não a oferece. *Fonte:* M12 (cálculo e memória disputam o mesmo tempo de atenção), M16 (dar sentido vem antes da fluência). INFERÊNCIA na fronteira exata.

5. **Misturar ao menos 2 famílias ou 2 tipos de representação quando houver 6 pares ou mais, sem dois pares da mesma ideia.** *Conferir:* contagem de famílias por tabuleiro na prova do motor. *Fonte:* M15 (trocar de representação a cada atividade rendeu mais), M20 (intercalar), M17 (exemplos variados).

6. **Todo par é inequívoco e o retorno é imediato e certo.** Nenhuma leitura plausível liga cartas de pares diferentes (por exemplo `6 × 10` com `60 min`, ou `1/2`, `0,5` e `50%` juntos). *Conferir:* os venenos da F1. *Fonte:* M15 (retorno imediato sobre a correção da conexão), M23 (a atenção vai para o que decide o par).

7. **A explicação mora na conversa, e não numa trava.** O par fecha sozinho, como no jogo clássico. No fim, a tela mostra os pares lado a lado e destaca até 3 para a professora perguntar "por que combinam?". *Conferir:* nenhum modal bloqueia a jogada depois do acerto; o fim lista os pares. *Fonte:* M15 (fluência só rendeu junto com compreensão), R04 (reflexão guiada), M22 (não interromper o fluxo). Ajusta a B02, que propunha travar cada par: hipótese H4.

8. **O par achado fica à vista, legível e esmaecido, até o fim.** Não some da mesa. *Conferir:* carta `achada` continua desenhada com as duas faces legíveis. *Fonte:* M14 e M15 (as conexões são o conteúdo; o fim precisa delas para a conversa). INFERÊNCIA (H9).

9. **Regra clássica, sem relógio.** Acerto continua a vez; erro passa a vez quando há mais de um jogador; a partida acaba quando a mesa esvazia. Nenhum cronômetro por padrão, nenhum bônus de velocidade. *Conferir:* motor da F1; a configuração padrão não tem tempo. *Fonte:* M01, R18, R01, R13, M29 (o padrão com relógio fica fora).

10. **O par errado fica aberto até a criança tocar, e esse toque só esconde.** Durante `mostrando_erro`, qualquer toque fecha o par e não vira carta nova. *Conferir:* na prova do motor, `virar` com duas cartas abertas é recusado; na tela, o toque nessa fase chama `esconder`. *Fonte:* M24 (toque involuntário no lugar do alvo anterior), S06 (ritmo do jogador).

11. **Carta com pelo menos 2 cm de lado no tablet de referência e pelo menos 8 dp entre cartas; toque na calha não faz nada.** Com 12 pares o tabuleiro ainda cabe nesse piso. *Conferir:* medir com régua na tela do tablet e no print. *Fonte:* M25 (2 cm), M24 (erros de 30% em 6 mm; erros na calha), S07.

12. **Um gesto só: tocar.** Nada de arrastar, pinçar ou deslizar. *Fonte:* M24, M25, R30.

13. **A carta começa a responder em até 100 ms depois do toque e vira em 250 a 350 ms**, com `rotateY`, curva que desacelera no fim, troca de face na metade da volta, só `transform` e `opacity`, e perspectiva moderada (de partida, cerca de 3 a 4 vezes a largura da carta: INFERÊNCIA a conferir no tablet). Com "reduzir movimento", a face troca por esmaecer de cerca de 200 ms. O par errado volta com a mesma virada; nada treme. *Conferir:* medir no aparelho (gravação de tela) e no código dos tokens. *Fonte:* S40 (100 a 500 ms; frequente pede curto), M26, M27, S46, S49, `GAME_FEEL.md`.

14. **Acerto comemora pouco e informa.** Um retorno curto (até cerca de 400 ms) e o par esmaecido; a festa maior fica para o fim da mesa. *Fonte:* S40, S35 e S36 (excesso de efeito gasta o impacto), R03 (retorno informativo não reduz o interesse).

15. **O relato não transforma erro de memória em nota de matemática.** Mostra pares, tentativas e tópicos, com a frase de que errar no jogo da memória é memória e acaso. Os pares que pediram mais tentativas depois de vistos (até 3) aparecem como assunto de conversa, nunca como diagnóstico. Sem estrelas, sem "partida perfeita". *Conferir:* texto do `resumoDaPartida`. *Fonte:* M04 e M05 (2 a 5 erros inevitáveis com 6 pares), M07 (o adulto ganha por estratégia), M32 (erro útil é o analisado), R09.

16. **A dificuldade sobe por sugestão transparente, um eixo por vez, e nunca desce sozinha.** Ponto de partida para a sugestão "subir para 8 pares": terminar 6 pares com no máximo 12 tentativas (o percentil 90 da memória perfeita é 10). A professora decide; nada muda no meio da partida. *Conferir:* `recomendacao` com `ultimas`. *Fonte:* M05, M31 (só a ideia de dificuldade intermediária), R01 (autonomia). O limiar é INFERÊNCIA (H11).

17. **A espiada inicial é ajuda opcional, e não o padrão.** Desligada a partir de 6 pares; oferecida para 3 e 4 pares e para os anos iniciais, curta, sem contagem regressiva na tela. *Fonte:* nenhuma pesquisa direta (2.8). INFERÊNCIA a partir de M09 e M11: uma espiada mostra todas as cartas, mas a criança retém só 3 ou 4, então o ganho é maior no tabuleiro pequeno; e a contagem regressiva é pressão de tempo (R13). Hipótese H5.

18. **Sugerir à professora o "diga o que procura".** No texto de instrução para ela: depois da primeira carta, a criança diz o equivalente que procura ("quanto é 7 × 8?") antes de virar a segunda. O app não exige. *Fonte:* M18, M19 (recuperação ativa), M06 (nomear ajuda a memória). INFERÊNCIA (H3).

19. **Rejogar = sortear de novo conteúdo e posições com a mesma regra.** Cada partida nova tem semente nova; o conteúdo vem do ano e dos tópicos; o modo dupla (a professora e o aluno limpam a mesa juntos, sem placar) é opção. *Conferir:* duas partidas seguidas não repetem o mesmo tabuleiro. *Fonte:* R18, R21 (variar a entrada, manter a regra), M15 (variação sistemática), `FAMILIAS-DE-JOGOS.md` (memória cooperativa natural).

20. **Uma família nova entra pelo nível 1, com a forma mais familiar.** Pizza e barra antes de cubinhos; `1/2` e `0,5` antes de `3/20` e `0,15`. *Fonte:* M16 (dar sentido antes da fluência), M14 (aprender a ler cada representação).

## 4. Antipadrões a evitar

| # | antipadrão | por que não | fonte | no lugar |
|---|---|---|---|---|
| 1 | par idêntico (a mesma figura duas vezes) | vira memória visual pura; a matemática some | M14, M23 | par por equivalência (regra 1) |
| 2 | par "pegadinha" por concepção errada (`1/4` com `0,4`) ou ambíguo (`6 × 10` com `60 min`) | a criança não sabe o que é par, e o retorno deixa de ser certo | M15, venenos da F1 | concepção errada é conversa da professora ou carta da Trilha, e não par |
| 3 | traço de superfície que entrega o par (mesma cor por par, o mesmo algarismo nas duas faces, como `0,75` e `75%` em nível alto) | a atenção vai para a superfície | M23 | cor por tipo de face, e não por par; no nível alto preferir faces sem algarismo em comum |
| 4 | travar cada acerto com "explique por que" | interrompe o fluxo e transforma a jogada em prova | M22, R04 | conversa no fim (regra 7) |
| 5 | contar erros como nota, estrelas por tentativas, "partida perfeita" | os erros são em boa parte acaso | M04, M05, R09 | relato sem nota (regra 15) |
| 6 | tabuleiro grande por padrão (20 cartas ou mais) | passa muito da capacidade aos 10 anos e alonga a aula | M09, M05 | 6 pares no 5º ano (regra 2) |
| 7 | cronômetro, modo relâmpago, colunas abertas contra o relógio como padrão | pressão de tempo fabricada; outro jogo | R13, R01, M29 | sem relógio (regra 9) |
| 8 | esconder o par errado sozinho em tempo fixo curto | a criança não termina de ler a carta | S06, M24 | fica aberto até o toque (regra 10) |
| 9 | reembaralhar as cartas depois de um erro, ou cartas que trocam de lugar | apaga o que a criança lembrou; só sobra sorte | M05 (sem memória, 6 pares viram 35,6 tentativas) | a mesa só muda quando a partida acaba |
| 10 | carta com texto longo, conta de duas operações, notação incomum | carga estranha somada à memória das posições | M12, M21, R17 | regra 3 |
| 11 | virada de 500 ms ou mais, tremor no erro, brilho piscando | o gesto se repete dezenas de vezes por partida | S40, `GAME_FEEL.md` | regra 13 |
| 12 | arrastar a carta para o par, pinçar para ampliar | gesto difícil para criança | M24, M25 | tocar (regra 12) |
| 13 | espiada obrigatória com contagem regressiva | pressão de tempo; ganho pequeno em tabuleiro grande | R13, M09 | regra 17 |
| 14 | o par achado some da mesa | o fim fica sem o que conversar | M15 | regra 8 |
| 15 | prêmio por par, moeda, ranking entre alunos | já vetados no estúdio | R03, R05, R12, `REPLAYABILITY.md` seção 5 | regras 14 e 15 |

## 5. O que é hipótese para o playtest com a professora

Cada hipótese diz o que observar, para a ficha de 1 minuto (`games/trilha-de-cartas/08-PLAYTEST-PROFESSORA.md`) ganhar linhas próprias do jogo da memória.

| # | hipótese | o que observar |
|---|---|---|
| H1 | 6 pares é o tamanho certo para o primeiro aluno do 5º ano | duração da partida (esperado: 2 a 5 minutos, INFERÊNCIA de M05 com 6 a 10 s por tentativa); termina sem cansar; pede outra |
| H2 | a criança lê o conteúdo, e não só a forma | depois de virar a primeira, ela nomeia o valor ("três quartos") e vai direto à carta certa quando já a viu? Ou vira ao acaso? |
| H3 | "diga o que procura" ajuda sem arrastar o ritmo | tempo por tentativa com e sem; ela fala sozinha depois de algumas rodadas? |
| H4 | a conversa do fim basta, sem travar cada par | quantos dos 3 pares destacados ela explica; quanto tempo leva; a professora quer a trava em algum caso? |
| H5 | a espiada ajuda no pequeno e atrapalha no grande | 4 pares com e sem espiada (3º ano); com 6 pares ela pede a espiada? A espiada vira teste de memória e aflige? |
| H6 | problema curto cabe na carta | tempo de leitura da carta `prob`; ela esquece as posições enquanto lê? |
| H7 | as figuras são lidas sem contar parte por parte | ela conta os pedaços da pizza um a um? Se sim, a família está acima do nível dela |
| H8 | 300 ms de virada é a medida certa | a professora ou a criança acham lento ou brusco? Comparar 250 e 350 ms |
| H9 | o par esmaecido à vista ajuda | a criança se confunde com cartas já achadas? Usa o par achado para raciocinar ("se 1/2 é 0,5, então...")? |
| H10 | jogar em dupla com a professora é melhor que alternar a vez em disputa | a professora precisa "errar de propósito"? A criança percebe? O modo cooperativo tira o problema? |
| H11 | o limiar "6 pares em até 12 tentativas" separa quem deve subir | registrar as tentativas das primeiras partidas e comparar com a sensação da professora |
| H12 | o relato com a ressalva sobre erro é entendido | a professora lê "tentativas" como desempenho em matemática? O texto precisa mudar? |

**Limites desta pesquisa.** Quase nenhuma fonte trata de jogo da memória com conteúdo matemático, de aula particular ou de tablet com um adulto ao lado. A ponte entre a pesquisa de representações (M14 a M17) e o jogo é INFERÊNCIA nossa, apoiada por uma frase de M15 que cita jogos de pares. Os números de memória (M09 a M13) vêm de tarefas de laboratório, e não do jogo. A evidência de intercalar (M20) vem de exercícios escritos. Nada aqui foi medido com aluno; o primeiro playtest decide os números das regras 2, 3, 4, 13, 16 e 17.
