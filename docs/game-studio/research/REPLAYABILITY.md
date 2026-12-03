# Rejogabilidade saudável em jogos pedagógicos infantis

**Estado (03/12/2026): pesquisa e princípios. Nada aqui foi implementado nem validado com aluno.** As hipóteses de produto que saem desta pesquisa estão em `EXPANSAO-TRILHA.md`; as famílias de jogos e o catálogo de mecânicas, em `FAMILIAS-DE-JOGOS.md` e `MECANICAS-PEDAGOGICAS.md`; o protocolo de teste, em `../games/trilha-de-cartas/08-PLAYTEST-PROFESSORA.md`.

Convenção, a mesma dos documentos 11 e 12 da Trilha: **FATO LIDO** (a página foi aberta por um agente de pesquisa em 03/12/2026 e o que se afirma estava nela), **SÓ BUSCA** (só o trecho do resultado de busca), **NÃO ACESSADA**, **INFERÊNCIA** (conclusão minha, com a fonte de onde parte). As fontes novas levam o id **R01 a R37** (seção 2); as que o estúdio já tinha continuam com o id S de `knowledge/SOURCES.md`. Nenhum número foi citado sem ter sido visto na página.

## 0. Em uma página

**A pergunta do dono:** como manter o jogo interessante com a mesma mecânica central, sem cair em retenção compulsiva.

**A resposta em sete frases.**

1. Neste produto a criança não abre o jogo sozinha: quem decide jogar é a professora, dentro de uma aula curta. Então "rejogabilidade" aqui não é tempo de tela nem volta diária. É: **quando ela oferece, o aluno quer; e na quinta partida o jogo ainda tem algo a dizer.**
2. O que mais renova a partida já existe e é pedagógico: **o baralho**. Carta nova, carta que voltou, assunto novo. Tudo o mais é moldura.
3. A variação que funciona muda **a entrada** da partida (personagem, mundo, missão, ordem das cartas) e deixa **a regra** igual (R18, R21, FATO LIDO). A criança reconhece o jogo e encontra uma situação nova.
4. O que sustenta a vontade de voltar é **autonomia, competência e vínculo** (R01, FATO LIDO), e não prêmio. Escolher o bicho, ver que hoje acertou a carta que errou na semana passada, jogar do lado da professora.
5. Prêmio **esperado, tangível e trocado por desempenho** reduz o interesse pela atividade, mais em criança que em adulto (R03, R05, FATO LIDO). Retorno **informativo e inesperado** não reduz. É a régua de toda conquista proposta.
6. O conteúdo tem de estar **na mecânica**, e não no cenário: a fantasia é trocável, a mecânica não (R04, FATO LIDO). Mundos novos renovam a curiosidade, mas não ensinam nada a mais. Quem ensina é a missão que só anda com o acerto e, mais adiante, as mecânicas de habilidade.
7. Vetado sem exceção: ofensiva diária, prêmio por entrar, relógio fabricado, moeda e loja, recompensa sorteada, ranking, vidas, perda de progresso, personagem que cobra ou chora, personagem trancado por desempenho (seção 5).

**O que esta pesquisa NÃO cobre** (seção 7): nenhuma fonte lida trata de aula particular com um adulto conduzindo um jogo para uma ou duas crianças no mesmo tablet. Quase tudo vem de jogo comercial para adulto, de sala de aula ou de pré-escola. Por isso cada hipótese do `EXPANSAO-TRILHA.md` diz o que depende de playtest.

## 1. O que muda por ser aula particular

FATO (de `knowledge/CHILD_UX.md` e do plano dos jogos da coordenação): uma professora, um ou dois alunos por aula, um tablet na mesa, alunos do 2º ano do Fundamental ao 3º do Médio, ela escolhe baralho, tamanho e regra, pausa e encerra. O celular não abre o jogo. Não há conta de criança, propaganda nem compra.

INFERÊNCIA, e é o que organiza o resto:

| em jogo comercial | aqui |
|---|---|
| o jogo precisa trazer o jogador de volta | a aula traz o aluno de volta; o jogo só precisa merecer o tempo que ela lhe dá |
| sessão longa é sucesso | sessão que cabe em 10 a 15 minutos e termina é sucesso; partida que não acaba rouba a aula |
| o sistema decide a dificuldade | a professora decide; o jogo oferece e ela escolhe |
| progressão segura o jogador por meses | o que progride é o que o aluno sabe; o jogo só mostra isso |
| o outro jogador é rival | o outro jogador é a professora ou um colega de mesa |

A métrica honesta de rejogabilidade para este app é a linha 12 da ficha de playtest ("pediu sozinho, aceitou, não quis"), observada por ela, e não um contador dentro do app.

## 2. Fontes desta rodada

LIDO = página aberta e lida pelo agente de pesquisa (texto completo, salvo indicação). As ressalvas contam tanto quanto os achados.

### 2.1 Motivação, recompensa e integração

| id | fonte | URL aberta | estado | o que a página diz | ressalva |
|---|---|---|---|---|---|
| R01 | Ryan e Deci, 2000, American Psychologist 55(1) | https://selfdeterminationtheory.org/SDT/documents/2000_RyanDeci_SDT.pdf | LIDO | três necessidades: competência, autonomia e vínculo; recompensa tangível esperada e contingente ao desempenho mina a motivação intrínseca; ameaça, prazo e meta imposta também; escolha e autodireção aumentam | teórico e de revisão, sem amostra própria |
| R02 | Ryan, Rigby e Przybylski, 2006, Motivation and Emotion | https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf | LIDO | quatro estudos (89, 50 e 58 universitários; 730 jogadores de MMO): autonomia e competência percebidas no jogo se associam a diversão e preferência; no quarto, as três necessidades predizem diversão e intenção de continuar | adultos e jovens adultos; autorrelato; nenhuma criança |
| R03 | Deci, Koestner e Ryan, 1999, Psychological Bulletin 125(6) | https://depts.washington.edu/techdocs/papers/deciExtrinsicRewardsAndIntrinsicMotivation99.pdf | LIDO | meta-análise de 128 estudos: recompensa contingente ao engajamento, à conclusão e ao desempenho reduziu o comportamento de escolha livre (d = -0,40, -0,36 e -0,28); retorno positivo aumentou o interesse (d = 0,33); recompensa tangível tendeu a ser mais danosa para crianças; a inesperada e a não contingente tendem a não afetar | o próprio texto registra a polêmica com Cameron e Pierce (1994), que concluem diferente |
| R04 | Habgood e Ainsworth, 2011, Journal of the Learning Sciences 20(2), versão aceita | https://shura.shu.ac.uk/3556/1/Habgood_Ainsworth_final.pdf | LIDO | Zombie Division (divisão, 7 a 11 anos). Estudo 1: 58 crianças, cerca de 2h30 de jogo com a professora da turma e reflexão guiada; no teste tardio a versão intrínseca superou a extrínseca e o controle. Estudo 2: 16 crianças em escolha livre ficaram 75,7 min na intrínseca contra 10,28 min na extrínseca. Definição: entregar o conteúdo dentro da parte mais divertida, sem interromper, e incorporá-lo na estrutura do mundo, explorado pela mecânica central. O contexto de fantasia costuma ser arbitrário e trocável | um jogo, uma escola, uma matéria; o Estudo 2 tem 16 crianças; os autores citam risco de transferência pior com representação concreta. Substitui a leitura de segunda mão da S05: agora é texto completo |
| R05 | Lepper, relatório final sobre superjustificação (o artigo Lepper, Greene e Nisbett, 1973, não foi aberto) | https://files.eric.ed.gov/fulltext/ED084210.pdf | LIDO (o relatório) | pré-escola, desenho com canetas em hora livre: prêmio combinado antes, prêmio inesperado ou nenhum. Uma a duas semanas depois, quem desenhou para ganhar o prêmio combinado usou o material menos que os outros dois grupos; o inesperado não causou o efeito; vigilância adulta próxima também reduziu o interesse | pré-escolares; os números do artigo só apareceram em busca e não são citados aqui |
| R37 | Greene, Sternberg e Lepper, 1976, JPSP 34(6) | https://eclass.uowm.gr/modules/document/file.php/NURED262/%CE%A0%CE%A1%CE%A9%CE%A4%CE%9F%CE%A4%CE%A5%CE%A0%CE%91%20%CE%91%CE%A1%CE%98%CE%A1%CE%91/Greene%20et%20al%20overjustification%201976.pdf | LIDO (resumo e início) | economia de fichas: o reforço aumentou o tempo na atividade; retirado, dois dos três grupos ficaram abaixo do controle | idade e amostra não conferidas |
| R06 | Malone, 1981, e Malone e Lepper, 1987 | originais NÃO ACESSADOS (403) | secundária: citados dentro da R04 | taxonomia: desafio, controle, fantasia e curiosidade (individuais); competição, cooperação e reconhecimento (entre pessoas). Fantasia intrínseca: relação integral e contínua entre a fantasia e o conteúdo; na extrínseca, a fantasia depende da habilidade, mas não o contrário | os termos da fonte são "intrínseca" e "extrínseca"; "endógena e exógena" não apareceu em nenhuma página aberta |
| R07 | Sailer e Homner, 2020, Educational Psychology Review 32 | https://link.springer.com/article/10.1007/s10648-019-09498-w | LIDO (resumo e a maior parte) | meta-análise de gamificação, 40 experimentos: efeito cognitivo g = 0,49, motivacional 0,36, comportamental 0,25; nos estudos de maior rigor só o cognitivo se manteve (0,42); ficção de jogo e interação social moderam; competição combinada com colaboração foi melhor | heterogeneidade alta; um só estudo com teste tardio; ranking e conquista raramente analisados em separado |
| R08 | Hanus e Fox, 2015, Computers & Education 80 | texto fechado | SÓ BUSCA | turma gamificada com menos motivação e satisfação ao longo do tempo | universitários; não lido; não sustenta decisão sozinho |
| R09 | Mueller e Dweck, 1998, JPSP 75(1) | https://www.columbia.edu/cu/psychology/courses/3615/Readings/Mueller_Dweck.pdf | LIDO | seis estudos com 5º ano: elogio à inteligência, depois de um fracasso, levou a menos persistência e prazer e pior desempenho que elogio ao esforço; no Estudo 5, 38% dos elogiados pela inteligência distorceram a própria nota ao contar para outras crianças, contra 13% e 14% | tarefas novas, aplicadas individualmente |
| R10 | Sisk e outros, 2018, Psychological Science 29(4) | https://englelab.gatech.edu/articles/2018/Sisk,%20Burgoyne%20et%20al.%20(2018)%20-%20Mindset%20and%20Academic%20Achievement.pdf | LIDO | duas meta-análises: relação entre mentalidade e desempenho fraca (r = 0,10) e intervenções com efeito fraco | limita o alcance da R09: não prometer ganho de aprendizagem por "elogiar o esforço" |
| R11 | Yeager e outros, 2019, Nature 573 | https://escholarship.org/content/qt4xx99912/qt4xx99912.pdf | LIDO | intervenção curta no 9º ano dos EUA: efeito pequeno (d = 0,11), concentrado em alunos de menor rendimento | adolescentes |
| R17 | Kienitz, Krebs e Eitel, 2023, Instructional Science 51 | https://link.springer.com/content/pdf/10.1007/s11251-023-09632-w.pdf | LIDO | detalhes interessantes e irrelevantes pioram recordação e compreensão, com efeito pequeno a moderado nas meta-análises que o texto cita; a explicação que melhor se sustentou foi a atenção desviada | adultos; Harp e Mayer (1998) original não aberto |
| (já lida) | Kim e Castelli, 2021, meta-análise de gamificação | https://pmc.ncbi.nlm.nih.gov/articles/PMC8037535 | LIDO em 30/11/2026 (plano dos jogos) | efeito moderado, maior no curto prazo, negativo em intervenções de 1 a 2 anos | |

### 2.2 Design manipulativo e proteção da criança

| id | fonte | URL aberta | estado | o que a página diz | ressalva |
|---|---|---|---|---|---|
| R12 | Zagal, Björk e Lewis, 2013, Foundations of Digital Games | https://gup.ub.gu.se/file/101018 | LIDO | "padrões sombrios" de jogo: usados de propósito para causar experiência negativa sem o consentimento do jogador. Temporais (repetição forçada, "jogar com hora marcada"), monetários e de capital social | conceitual, sem dados de criança |
| R13 | Radesky e outros, 2022, JAMA Network Open 5(6) | https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9206186/fullTextXML | LIDO | apps mais usados por 160 crianças de 3 a 5 anos: só 20% sem desenho manipulativo. Quatro tipos: pressão parassocial (o personagem cobra), pressão de tempo fabricada, restrições de navegação e iscas atraentes | pré-escolares; amostra de conveniência |
| R14 | ICO (Reino Unido), Age Appropriate Design Code, padrões 5 e 13 | https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/5-detrimental-use-of-data/ (e a página `13-nudge-techniques/` do mesmo código) | LIDO | cita laços de recompensa, rolagem contínua, notificações e reprodução automática como estratégias de extensão de engajamento; recompensa não é proibida, mas a criança deve poder sair sem se sentir pressionada ou em desvantagem; recomenda pausa sem perda de progresso e oferta neutra de continuar | norma de dados pessoais do Reino Unido, não é norma pedagógica nem brasileira |
| R15 | Hirsh-Pasek e outros, 2015, PSPI 16(1) | https://pure.psu.edu/en/publications/putting-education-in-educational-apps-lessons-from-the-science-of/ | LIDO (resumo) | quatro pilares de um app educativo: aprendizagem ativa, engajada, significativa e socialmente interativa, dentro de uma meta de aprendizagem | só o resumo |
| R16 | UNICEF, RITEC (bem-estar de crianças em jogos digitais) | https://www.unicef.org/innocenti/reports/responsible-innovation-technology-children | LIDO (página de resumo) | relatório com crianças de seis países; o PDF e a caixa de ferramentas não foram abertos | a lista de dimensões veio só de busca e não é usada aqui |
| R32 | Fairplay, queixa contra o Prodigy, 2021 | https://fairplayforkids.org/prodigy-losing-equation/ | LIDO | em 19/02/2021 a entidade e 21 grupos pediram à FTC que investigasse o jogo de matemática: grátis na escola, empurra a criança a pedir a assinatura; só assinantes ganham certos prêmios, e as pontuações ficam visíveis aos colegas | peça de advocacia: são alegações; desfecho não encontrado |

### 2.3 Rejogabilidade, variação, recompensa e escolha (prática profissional)

| id | fonte | URL aberta | estado | o que a página diz | ressalva |
|---|---|---|---|---|---|
| R18 | "Replayability, Part 2: Game Mechanics", Game Developer | https://www.gamedeveloper.com/design/replayability-part-2-game-mechanics | LIDO | a jogabilidade básica vem antes; variedade entre partidas vem de condições iniciais variáveis, acaso durante a partida, papéis e estratégias diferentes e tamanho do jogo; os jogos mais rejogados são simples de explicar, curtos e sem atrito | coluna de opinião; autoria a confirmar (a página atribui a Ernest Adams, um resultado de busca atribuiu a outro autor) |
| R19 | Bycer, "The Tenets of Replayability", Game Developer | https://www.gamedeveloper.com/design/the-tenets-of-replayability- | LIDO | cinco pilares: escalada de desafio, competição, cooperação, experiência única e randomização; variação pequena já ajuda | opinião; jogos de PC |
| R20 | "Opinion: Expanding the Replay Value of Games", Game Developer | https://www.gamedeveloper.com/game-platforms/opinion-expanding-the-replay-value-of-games | LIDO | três tipos de rejogo: reviver o conteúdo, reavivar o desafio e reimaginar o jogo (caminhos alternativos, segredos) | um jogo de ação |
| R21 | "The 2 types of randomness and how to apply them to your board game", Game Developer | https://www.gamedeveloper.com/game-platforms/the-2-types-of-randomness-and-how-to-apply-them-to-your-board-game | LIDO | aleatoriedade de entrada (o sorteio vem antes da decisão) preserva a agência e sustenta o rejogo; a de saída (o dado decide o resultado) pede parcimônia; cerca de 3 a 5 opções por sorteio | jogadores experientes; o "3 a 5" não foi testado com criança |
| R22 | "Randomness and Game Design", Game Developer | https://gamedeveloper.com/design/randomness-and-game-design | LIDO | a aleatoriedade de saída quebra o laço observar, agir, receber retorno e aprender causa e efeito | posição forte, para jogo de estratégia competitivo |
| R23 | Wang e Sun, 2011, "Game Reward Systems", DiGRA | https://dl.digra.org/index.php/dl/article/download/594/594 | LIDO | oito formas de recompensa: pontuação, experiência, itens, recursos, conquistas, mensagens de retorno, animações ou imagens de enredo, e desbloqueios; desbloqueio mantém a curiosidade; registra que recompensa pode destruir motivação intrínseca | revisão teórica sobre jogo adulto |
| R24 | Hecker, GDC 2010, "Achievements Considered Harmful?" (cobertura) | https://www.gamedeveloper.com/pc/gdc-hecker-s-nightmare-scenario---a-future-of-rewarding-players-for-dull-tasks | LIDO (a cobertura) | alerta de que recompensa extrínseca pode reduzir o interesse genuíno; admite que não havia estudos diretos em jogos | relato de terceiros; palestra não acessada |
| R25 | Meier, GDC 2012, "Interesting Decisions" (cobertura) | https://gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions | LIDO (a cobertura) | decisão interessante tem troca, depende da situação e persiste; dar informação suficiente, sempre dar retorno, cuidar do ritmo; personalizar (dar nome) aumenta o envolvimento | estratégia para adulto |
| R26 | Jenkins, "Game Design as Narrative Architecture" | https://web.mit.edu/~21fms/People/henry3/games&narrative.html | LIDO (resumo) | o designer é arquiteto narrativo; a história embutida fica no espaço e recompensa a exploração; o essencial deve aparecer de forma redundante, porque a pista pode ser perdida | ensaio teórico de 2004 |
| R27 | Harvey Smith sobre narrativa ambiental (entrevista sobre a palestra da GDC 2010 com Worch) | https://niemanstoryboard.org/2011/01/14/harvey-smith-on-environmental-storytelling-and-embedding-narrative/ | LIDO | o jogador interpreta pistas em vez de receber a história; tem de ser possível perder algumas coisas para que achá-las faça sentido | jogo adulto de ação; a palestra não foi acessada |
| R28 | Reuter e outros, 2014, "Game Design Patterns for Collaborative Player Interactions", DiGRA | https://www.kom.tu-darmstadt.de/papers/RWGS14-1.pdf | LIDO | resume Rocha, Mascarenhas e Prada (2008): habilidades complementares, habilidades que só funcionam sobre o outro jogador, metas e sinergias compartilhadas. Resume Zagal, Rick e Hsi (2006): se o time ganha ou perde, todos ganham ou perdem. Resume Garzotto (2007), para jogo educativo infantil: tornar visíveis as ações do outro | os três trabalhos resumidos NÃO foram abertos |
| R29 | Plass e outros, 2013, J. Educational Psychology (nota de imprensa) | https://www.sciencedaily.com/releases/2013/11/131106122025.htm | LIDO (a nota) | jogo de aritmética jogado sozinho, competindo ou colaborando: competir e colaborar geraram mais interesse e orientação para domínio; competir rendeu o melhor desempenho no jogo | um jogo; o artigo não foi aberto |
| R31 | Toca Boca, perfil na Kill Screen | https://www.killscreen.com/secret-smart-kids-entertainment-give-them-toy-not-game/ | LIDO | o estúdio faz brinquedos digitais, e não jogos com metas; a reação do personagem é a recompensa | filosofia declarada, sem evidência de resultado |

### 2.4 Criança, adulto junto e teste

| id | fonte | URL aberta | estado | o que a página diz | ressalva |
|---|---|---|---|---|---|
| R30 | Sesame Workshop, 2012, boas práticas de tablet para pré-escolares (página do Joan Ganz Cooney Center) | https://joanganzcooneycenter.org/?p=19607 | LIDO (resumo) | tocar é o gesto mais intuitivo; arrastar com rapidez e pinçar são mais difíceis; a criança apoia o pulso na borda de baixo; aprende mais com um adulto participando | pré-escolares |
| R33 | Yusoff, 2018, tese (Strathclyde), revisão do Fun Toolkit de Read e MacFarlane | https://stax.strath.ac.uk/downloads/kw52j8423?locale=en | LIDO (trechos) | a escala de carinhas foi mais útil com crianças maiores: muitas pequenas escolhiam os valores altos e os dados variavam pouco; a tabela "de novo, de novo" (sim, talvez, não) é muito adequada às mais novas | fonte secundária; o artigo original não foi aberto |
| R34 | "Practical and Ethical Concerns in Usability Testing with Children" (UCLan) | https://clok.uclan.ac.uk/id/eprint/14915/1/Practical%20and%20Ethical%20Concerns%20in%20Usability%20Testing%20with%20Children.doc | LIDO | 25 crianças de 7 e 8 anos, 5 a 10 minutos de jogo cada: a observação achou 112 ocorrências de problema; as crianças podem ter dado nota alta para agradar o adulto; as cinco que responderam "não" ou "talvez" a jogar de novo foram as últimas do dia (cansaço) | uma escola, um jogo |
| R35 | Bentley UX Center, teste de usabilidade com menores | https://www.bentley.edu/centers/user-experience-center/usabilitytestingwithminors | LIDO (resumo) | observar o comportamento e não só a resposta: uma criança marcou "muito fácil" com dificuldade visível; pais interferiram; os tímidos falaram pouco | relato de um centro de UX, 8 a 14 anos |
| R36 | Druin, 2002, "The Role of Children in the Design of New Technology" | https://drum.lib.umd.edu/bitstream/handle/1903/1028/CS-TR-4058.pdf | LIDO | quatro papéis: usuária, testadora, informante e parceira de design; como testadora dá retorno rápido ("o que gostou, o que foi chato, o que foi difícil"); crianças pequenas têm dificuldade de verbalizar | sem recomendação por idade |

**Procuradas e não lidas** (para a próxima rodada não repetir a tentativa às cegas): Cordova e Lepper 1996 (escolha e personalização em jogo de matemática); Birk e outros 2016 e Turkay e Kinzer 2014 (identificação com o avatar; só busca, sobre adultos); Plass, Homer e Kinzer 2015; Clark, Tanner-Smith e Killingsworth 2016; Hanna, Risden e Alexander 1997; Zagal, Rick e Hsi 2006 no original; Salen e Zimmerman; o relatório do WPI sobre rejogabilidade; Harp e Mayer 1998. **Nenhuma afirmação deste documento depende delas.**

## 3. Os doze conceitos do pedido

Para cada um: o que foi lido, o que eu concluo e como cai na Trilha.

### 3.1 Replayability Design

- **FATO LIDO:** a variedade entre partidas vem de condições iniciais variáveis, acaso na partida, papéis diferentes e tamanho do jogo; os mais rejogados são simples de explicar e curtos (R18). Três tipos de rejogo: reviver, reavivar o desafio, reimaginar (R20).
- **INFERÊNCIA:** a Trilha já tem "simples e curta" (dado, casa, carta; três tamanhos). O que falta é condição inicial variável além do baralho. As alavancas baratas, em ordem: carta nova (existe), personagem escolhido, missão sorteada entre poucas, mundo trocado.
- **Na Trilha:** variar a entrada, nunca a regra. A regra é o que a professora já sabe explicar.

### 3.2 Intrinsic Motivation

- **FATO LIDO:** autonomia, competência e vínculo (R01); em jogos, autonomia e competência percebidas acompanham a diversão e a vontade de continuar (R02, adultos). Recompensa combinada e trocada por desempenho reduz o interesse; em criança mais (R03, R05).
- **INFERÊNCIA:** toda proposta nova responde a uma de três perguntas: dá uma escolha de verdade? mostra que a criança ficou melhor em algo? aproxima da professora ou do colega? Se não responde a nenhuma, é enfeite.
- **Na Trilha:** escolha do bicho e da missão (autonomia); "carta que virou" e figurinha de assunto (competência); missão da dupla e ajuda entre alunos (vínculo).

### 3.3 Intrinsic Integration

- **FATO LIDO:** a versão intrínseca do Zombie Division ensinou mais sob tempo fixo e prendeu mais de sete vezes mais tempo em escolha livre, com 58 e 16 crianças; o conteúdo está na mecânica central e a fantasia é trocável (R04).
- **INFERÊNCIA:** três consequências. (a) Mundo novo não é ganho pedagógico; é ganho de novidade. (b) A Trilha é integração parcial: a pergunta move o peão, mas ainda é uma parada (isso já está escrito em `knowledge/PEDAGOGY.md`). (c) O salto vem de missões que só andam com o acerto do assunto da aula e, depois, de mecânicas de habilidade (`MECANICAS-PEDAGOGICAS.md`, classe B).
- **Ressalva:** a R04 teve reflexão guiada pela professora da turma. A aula particular tem isso de sobra, e é um argumento a favor de manter a professora no centro, e não o jogo.

### 3.4 Game Progression Systems

- **FATO LIDO:** desbloqueio mantém a curiosidade (R23). Efeito de gamificação é maior no curto prazo e chega a negativo em intervenções longas (Kim e Castelli, já lida); nos estudos rigorosos só o efeito cognitivo se sustenta (R07).
- **INFERÊNCIA:** o único eixo de progressão que não envelhece é o do conteúdo: assuntos vistos, cartas dominadas. Progressão de jogo (nível, experiência, árvore) cria dívida: precisa de conteúdo novo para sempre e transforma a aula em manutenção de conta.
- **Na Trilha:** progresso = álbum de figurinhas por assunto (existe) e um diário de viagens (proposto). Sem nível de jogador, sem experiência, sem barra que nunca enche.

### 3.5 Player Agency

- **FATO LIDO:** decisão interessante tem troca, depende da situação e tem consequência que persiste; precisa de informação e de retorno (R25). A aleatoriedade de saída reduz a agência; a de entrada a preserva (R21, R22).
- **INFERÊNCIA:** hoje a criança não decide nada no tabuleiro: o dado decide quanto anda, e a ponte é automática (FATO, `knowledge/PEDAGOGY.md`, linha "decisão"). Há espaço para UMA decisão pequena por jogada, sem alongar a partida. A mais segura é a **escolha de caminho na ponte** ("ponte curta com carta de desafio, ou caminho comum?"), que é uma escolha sobre dificuldade, feita pela criança, com consequência visível.
- **Cuidado:** decisão demais pesa (R25) e leitor iniciante se perde. Uma por partida no lúdico, no máximo; a professora liga ou desliga.

### 3.6 Character Customization

- **FATO LIDO:** só indireto. Personalizar, como dar nome, aumenta o envolvimento (R25, opinião de designer). As fontes específicas (Birk, Turkay) não foram abertas e tratam de adultos.
- **INFERÊNCIA (fraca, e marcada assim):** escolher o bicho é a forma mais barata de autonomia (R01) e ajuda a criança a achar a própria peça. Não há base lida para dizer que isso aumenta a aprendizagem.
- **Na Trilha:** escolha entre bichos prontos, todos liberados. Vestir, comprar roupa e evoluir o bicho ficam fora (seção 5).

### 3.7 Environmental Storytelling

- **FATO LIDO:** a história embutida no espaço recompensa a exploração; o essencial aparece de forma redundante (R26). Tem de ser possível perder uma pista para que achá-la valha (R27).
- **INFERÊNCIA:** os sete segredos tocáveis do mundo (FATO: `MUNDO_DA_TRILHA.segredos`) já são isso. Dá para ir um passo adiante sem custo de regra: o mundo guardar **marcas das viagens** (a bandeira que subiu, a lanterna que a dupla acendeu), para a quinta partida mostrar algo que a primeira não mostrava.
- **Limite firme:** detalhe interessante e irrelevante desvia a atenção e piora a compreensão (R17). A regra do estúdio continua: o mundo para quando a carta abre (documento 12, regra 4).

### 3.8 Meaningful Rewards

- **FATO LIDO:** das oito formas de recompensa da R23, as que não são moeda: mensagem de retorno, animação ou imagem de enredo, desbloqueio. Retorno positivo aumenta o interesse; prêmio combinado reduz (R03). Elogio à inteligência prejudica a persistência depois do erro; ao esforço, não (R09), com a ressalva de que o ganho de aprendizagem por intervenções de mentalidade é fraco (R10, R11).
- **INFERÊNCIA:** recompensa com sentido, aqui, é a que **informa** ("você já sabe 8 cartas de frações", "esta carta você errou e hoje acertou") ou **revela** (um pedaço do mundo, uma fala nova da Pipa), sem ter sido prometida como pagamento.
- **Na Trilha:** ver a régua da seção 4, princípio 5.

### 3.9 Educational Game Loops

- **FATO LIDO:** os quatro pilares: ativa, engajada, significativa, socialmente interativa (R15, resumo). A reflexão guiada fez parte do desenho que funcionou (R04). A criança aprende mais com um adulto junto (R30, pré-escola).
- **INFERÊNCIA:** o laço da aula é maior que o do jogo: **jogar, conversar sobre a carta difícil, voltar a ela**. O jogo serve a esse laço quando entrega à professora, no fim, o que conversar (as cartas que voltaram, o assunto que travou).
- **Na Trilha:** o relato da partida já vai para a aula (FATO). O diário proposto é a versão desse relato para a criança.

### 3.10 Procedural Variation

- **FATO LIDO:** variação pequena já renova (R19); 3 a 5 opções por sorteio (R21, adultos).
- **INFERÊNCIA:** três variações de entrada que não tocam a regra: a missão do dia (sorteada entre as que servem ao baralho), o lugar dos segredos e dos baús de história, a hora do dia do mundo. Variar o traçado ou a distribuição das casas NÃO: é o que as provas do circuito e a simulação de ritmo garantem.

### 3.11 Child-Centered Game Design

- **FATO LIDO:** tocar é o gesto seguro; arrastar rápido é difícil; não pôr alvo na borda de baixo (R30). A reação do personagem pode ser a recompensa (R31). A criança deve poder sair sem pressão (R14). De 7 a 11 anos leem ao pé da letra, e frustração encerra a sessão (NN/g, já lida no plano dos jogos).
- **INFERÊNCIA:** "centrado na criança" numa aula quer dizer: a criança entende sozinha o que aconteceu, e a professora não precisa traduzir a tela.

### 3.12 Cooperative Game Mechanics

- **FATO LIDO:** se o time ganha ou perde, todos ganham ou perdem; habilidades complementares; metas compartilhadas; tornar visível a ação do outro (R28, sobre trabalhos não abertos). Competir e colaborar aumentaram o interesse num jogo de aritmética; competir rendeu mais desempenho no jogo (R29, nota de imprensa). Competição combinada com colaboração foi melhor em gamificação (R07).
- **INFERÊNCIA:** numa mesa com uma professora e um aluno, a competição é desigual por natureza, e o motor já compensa ("a professora fica sempre atrás"). Uma **meta comum** resolve melhor: os dois andam no mesmo tabuleiro, cada um com o seu baralho, e a missão é da dupla. Com dois alunos, a cooperação evita que o mais novo perca sempre. Não é o caso de abolir a corrida: a evidência lida não condena a competição leve, e há aluno que gosta. Por isso é modo, escolhido por ela.
- **Risco conhecido (não confirmado em fonte aberta):** em jogo cooperativo, um jogador pode decidir tudo pelo outro. Aqui cada jogador responde a própria carta, o que limita o problema.

## 4. Os princípios aplicáveis

Dez regras para qualquer proposta de rejogabilidade nos jogos do NW. Cada uma com a origem.

1. **O baralho é a primeira fonte de novidade.** Antes de propor sistema novo, pergunte se uma carta nova não resolve. (FATO do plano dos jogos: o centro do módulo é o baralho.)
2. **Varie a entrada, mantenha a regra.** Personagem, mundo, missão, ordem: sim. Número de casas, pontes, ritmo: não. (R18, R21.)
3. **Toda novidade serve a autonomia, competência ou vínculo.** Se não serve a nenhuma, sai. (R01, R02.)
4. **O conteúdo move o jogo.** Missão, conquista e evento só andam com o acerto do assunto da aula. Nenhuma tarefa paralela. (R04, R06.)
5. **A régua da recompensa.** Pode: informar o que a criança aprendeu, revelar algo do mundo, celebrar esforço, aparecer sem ter sido prometida. Não pode: ser combinada como pagamento ("acerte 5 e ganhe"), ser sorteada, ter raridade, poder ser perdida, depender de voltar amanhã. (R03, R05, R09.)
6. **Progresso é do aluno, comparado só com ele mesmo.** Nunca entre alunos, nunca em pódio. (R09, R32; restrição da skill `nw-educational-game-design`.)
7. **Tudo acaba.** Partida, missão e coleção têm fim visível. A tela do fim devolve a aula. (R14; seção 1.)
8. **A professora liga, escolhe e desliga.** Toda camada nova é opção dela, com um padrão simples, e some com um toque. (FATO de `knowledge/CHILD_UX.md`.)
9. **Nada trancado por desempenho.** Personagem, mundo e missão ficam disponíveis; o que se "descobre" é enredo, e não acesso. Dificuldade nunca vira sinal de fracasso. (R03; pedido do dono, 7.4.)
10. **A novidade vive entre as perguntas.** Com a carta aberta, o mundo para. (R17; documento 12, regra 4.)

## 5. Antipadrões vetados

Cada um com o porquê, a fonte e a forma disfarçada em que costuma voltar. "Vetado" quer dizer: não entra nem como opção desligada.

| # | antipadrão | por que não | fonte | como volta disfarçado | no lugar |
|---|---|---|---|---|---|
| 1 | ofensiva diária e prêmio por entrar | cria obrigação de voltar; o aluno tem aula uma ou duas vezes por semana e perderia sempre | R12 ("jogar com hora marcada"), R14 | "dias seguidos de estudo", "semana perfeita" | o diário registra as viagens feitas, sem contar as que faltaram |
| 2 | evento por tempo limitado, contagem regressiva | pressão de tempo fabricada | R13, R01 (prazo reduz motivação) | "missão da semana que some no domingo" | missão sem data, que cabe numa partida |
| 3 | moeda, loja, compra de item | transforma o acerto em salário (recompensa combinada e trocada por desempenho) | R03, R05, R12; já fora no plano dos jogos | "estrelinhas para trocar por chapéu" | o bicho já vem inteiro; nada se compra |
| 4 | recompensa sorteada e raridade (baú com item raro, carta lendária) | reforço variável é o mecanismo do caça-níquel; nada ensina | R12, R14 | "figurinha surpresa", "baú raro" | o baú de sorte da Trilha dá efeito de jogo imediato e conhecido, nunca item para guardar |
| 5 | ranking, pódio, comparação entre alunos | expõe quem tem dificuldade; elogio de desempenho piora a reação ao erro | R09, R32; restrição do estúdio | "melhor da semana", "recorde da turma" | só a marca anterior do próprio aluno, e só se ele quiser ver |
| 6 | vidas, energia, bloqueio depois do erro | o erro vira castigo e encerra a sessão | NN/g (frustração encerra); documento 12, regra 3 | "3 corações" | errar não custa nada; a carta volta |
| 7 | perder progresso (voltar casas por errar, coleção que se desfaz) | aversão à perda como motor; contradiz "erro sem castigo" | R14 (pausa sem perda) | "ofensiva congelada", "figurinha que apaga" | o que foi conquistado fica (FATO: um erro depois não tira a figurinha) |
| 8 | personagem que cobra, chora ou sente saudade | pressão parassocial | R13 | "a raposa está triste porque você sumiu" | o bicho fica pensativo e animado; nunca triste, nunca culpado |
| 9 | personagem, mundo ou modo trancado por desempenho | associa dificuldade a fracasso; quem mais precisa de motivo para jogar fica com menos | R03; pedido do dono (7.4) | "desbloqueie o urso com 50 acertos" | tudo liberado; a descoberta é de enredo |
| 10 | estrelas de 1 a 3 ou nota no fim da partida | vira avaliação; convida a refazer por nota e a comparar | R09; `knowledge/PEDAGOGY.md` (vencer não é dominar) | "partida perfeita" | o diário diz o que aconteceu, sem nota |
| 11 | cronômetro ligado por padrão, bônus por rapidez | pressa piora a conta e pune quem pensa | R01; plano dos jogos | "bônus relâmpago" | existe como opção desligada e continua assim |
| 12 | coleção sem fim e contador de faltantes ("faltam 37") | completismo: a meta deixa de ser aprender | R12 (repetição forçada) | "álbum com 200 figurinhas" | coleção pequena e ligada ao assunto que o aluno estuda |
| 13 | próxima partida automática, botão de sair escondido | extensão de engajamento | R14 | "revanche em 5, 4, 3" | o fim oferece voltar à aula como ação principal |
| 14 | notificação chamando de volta | idem; e a criança nem tem o aparelho | R14 | lembrete "sua raposa espera" | nenhuma notificação de jogo |
| 15 | mini-jogo de prêmio sem conteúdo ("acertou 5, agora brinque") | é a versão extrínseca da R04: o conteúdo vira pedágio | R04, R06 | "fase bônus" | a diversão é a própria jogada |
| 16 | enfeite que compete com a pergunta | desvia a atenção e piora a compreensão | R17 | "mundo mais vivo" durante a carta | o mundo para com a carta aberta |
| 17 | telemetria de comportamento da criança | privacidade; sem necessidade | restrição do estúdio; R14 | "só para melhorar o jogo" | observação da professora, ficha sem nome |

## 6. A Trilha diante destes princípios (auditoria do que já existe)

FATO do código (`jogos.js`, `app.js`) e dos documentos; a leitura é INFERÊNCIA.

| o que existe | a favor | atenção |
|---|---|---|
| baralho por jogador, carta errada volta em 3 rodadas | princípios 1 e 4; a carta que volta é a melhor "segunda chance" do jogo | a tela avisa que a carta vai voltar ("Esta carta volta daqui a 3 rodadas"); não achei, por busca de texto no `app.js`, nenhum sinal de que a carta que voltou e foi acertada seja mostrada à criança (a confirmar jogando). Se for assim, a conquista mais valiosa do jogo está invisível |
| três tamanhos de partida | princípio 7 | nenhum |
| mundo com regiões, marcos e sete segredos tocáveis | curiosidade (R26, R27); o mundo muda com a volta | os segredos são sempre os mesmos e dizem sempre a mesma frase: na terceira partida acabam |
| figurinhas por assunto (3 cartas diferentes certas; 8 para a dourada) | informa domínio; não se perde; ligada ao conteúdo | é recompensa esperada e ligada ao desempenho (R03). Fica do lado seguro se for apresentada como registro ("você já acertou 3 de frações") e nunca como troca prometida. **Observar no playtest:** a criança joga pela figurinha ou comenta o assunto? |
| casa de sorte (baú) com surpresa | variedade de partida (R18) | é aleatoriedade de saída, mas pequena e sem perda; manter pequena |
| duelo e ajuda entre alunos | vínculo; o duelo vale precisão, e a resposta de cada um fica escondida | competição direta: manter como opção dela |
| "a professora fica sempre atrás" | protege a competência do aluno | a criança pode perceber e desvalorizar a vitória: um modo cooperativo tira o problema em vez de escondê-lo |
| a criança não decide nada no tabuleiro | simples para o leitor iniciante | agência zero (3.5): candidata a uma escolha pequena |
| confete só na volta e no fim; erro sem castigo | proporção; princípio 5 | nenhum |

## 7. Limites desta pesquisa

- **Público:** quase nenhuma fonte lida é de crianças de 7 a 14 anos jogando com um adulto. R04 e R09 são as mais próximas (7 a 11 anos e 5º ano). R02 é de adultos; R13 e R30, de pré-escola; R18 a R27, de jogos comerciais para adultos.
- **Contexto:** nenhuma trata de aula particular, sessão de 10 a 15 minutos, um tablet para dois.
- **Leitura:** várias páginas foram lidas por resumo, cobertura ou fonte secundária, e isso está marcado linha a linha. As não lidas estão listadas e não sustentam nada.
- **Evidência mista:** recompensa nem sempre prejudica (a polêmica está na R03); gamificação tem efeito cognitivo positivo nos estudos rigorosos (R07); competição não se mostrou pior que cooperação num jogo de aritmética (R29). Os vetos da seção 5 se apoiam mais em proteção da criança e no contexto de aula do que em prova de dano de cada mecanismo.
- **Nenhuma medida própria:** nada aqui foi testado com aluno. O protocolo está no `08-PLAYTEST-PROFESSORA.md`.
