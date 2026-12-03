# Expansão da Trilha de Cartas: cinco hipóteses de produto

**Estado (03/12/2026): hipóteses. Nada foi implementado, e nada aqui tem validação pedagógica.** Cada hipótese diz o que precisa de playtest antes de virar código. A pesquisa que as sustenta está em `REPLAYABILITY.md` (fontes R01 a R37, princípios da seção 4, antipadrões da seção 5).

Convenção: **FATO** (lido no código do ramo `jogos/mundo-polimento-f2` ou nos documentos do estúdio), **INFERÊNCIA** (proposta minha). Custo em três tamanhos, sempre INFERÊNCIA: **P** (horas, sem arte nova), **M** (dias, com prova e revisão visual), **G** (uma etapa inteira, com arte pintada ou mudança no motor).

**Fronteira com a arquitetura.** Outra frente escreve `docs/game-studio/architecture/` (a pasta não existia neste ramo quando este documento foi escrito). Este documento diz **o que** um personagem, um mundo e uma missão precisam declarar, do ponto de vista do produto e da criança. **Como** o código carrega, guarda em cache e separa o motor do tema é assunto de lá. Onde os dois se tocam, este documento cita e não decide: seções 2.6 e 3.6.

## 0. Em uma página

| # | hipótese | valor pedagógico | valor lúdico | valor para a professora | custo | risco | veredito |
|---|---|---|---|---|---|---|---|
| 7.1 | personagens selecionáveis | baixo (nenhum direto) | alto | médio (o aluno acha a própria peça; quebra o gelo) | P a M | baixo | **fazer primeiro**, com 6 bichos |
| 7.2 | biblioteca de mundos | baixo (a fantasia é trocável, R04) | alto no lúdico, nulo nos outros dois visuais | baixo a médio | G por mundo | médio (peso, arte, cópia) | **um mundo de prova**, depois decidir |
| 7.3 | missões | **alto, se a missão só andar com o acerto** | alto | alto (dá um porquê à partida e à carta de desafio) | M | médio (meta mal calibrada frustra) | **fazer em segundo**, começando por uma missão da dupla |
| 7.4 | conquistas saudáveis | médio (torna visível o que o aluno aprendeu e a persistência) | médio | alto (assunto de conversa no fim) | P a M | médio (vira prêmio combinado se for mal apresentada) | **diário da viagem** e "cartas que viraram" |
| 7.5 | modos | médio | médio | **alto** (menos toques para começar; cabe na aula) | P para predefinições, M para cooperativo | baixo | **predefinições já**; cooperativo junto com 7.3 |

**A ordem que eu recomendo** (seção 7): predefinições de partida e personagens, depois missão cooperativa com diário, depois um mundo de prova. Os mundos ficam por último porque são o item mais caro e o de menor valor pedagógico, e porque só o visual lúdico os enxerga.

**Três mockups para decidir** (desenhados em vetor por script, sem IA; `mockups/gerar_mockups.py`):

| tela | arquivo | o que ajuda a decidir |
|---|---|---|
| escolha de personagem | `mockups/escolha-de-personagem.png` | quantos bichos por tela, tudo liberado, a professora por último |
| missão da viagem | `mockups/missao-da-viagem.png` | missão da dupla, ligada ao assunto, sem relógio, dispensável |
| diário da viagem | `mockups/diario-da-viagem.png` | fim de partida sem nota e sem pódio; a ação principal devolve a aula |

## 1. O que o motor já permite (FATO)

| o que existe | onde | serve a |
|---|---|---|
| o mundo inteiro numa tabela só: tamanho, pintura, 28 centros, regiões, nomes dos lugares, segredos tocáveis, peças de ambiente | `MUNDO_DA_TRILHA` no `app.js` (o nome aparece em 17 linhas) | 7.2: um segundo mundo é outra tabela com a mesma forma |
| dois bichos como texto SVG de partes, com olhos compartilhados e expressões trocadas por atributo (`data-ex`) | `BICHOS_DO_MUNDO`, `OLHOS_DO_BICHO` no `app.js`; regras em `styles.css` | 7.1: bicho novo é uma entrada nova na tabela |
| o bicho hoje vem do papel: raposa para aluno e convidado, coruja para a professora | `bustoDoMundo` | 7.1: falta a escolha |
| avatar por aluno (o boneco do ateliê) guardado por chave própria | `jogo:avatar:<aluno>`; `Jogos.figuraDoJogador` | 7.1: já há lugar para lembrar a preferência |
| respiração, piscar, antecipação, pulo, pouso e virar o corpo são do motor, aplicados a grupos que envolvem o desenho | `personagemDoMundo`; tokens em `12-GAME-POLISH.md`, seção 4 | 7.1: nenhum bicho novo precisa de animação própria |
| três tamanhos (1, 2 ou 3 voltas), baralho por jogador, até 4 assuntos com cor no circuito | `jogos.js` (`VOLTAS_DO_TAMANHO`, `MAX_ASSUNTOS_NO_CIRCUITO`) | 7.5 |
| partida sem professora é aceita pelo motor (o papel é opcional) | `novoCircuito` | 7.5: o modo individual não pede regra nova (se a tela oferece, a confirmar) |
| duelo e ajuda entre alunos, cada um com a sua opção | `jogos.js`, J5 | 7.5 |
| histórico por carta: vezes, última data, último resultado e data do primeiro acerto | `registrarResposta` | 7.4: dá para saber que uma carta errada antes foi acertada hoje |
| figurinhas por assunto (3 cartas diferentes certas; 8 para a dourada), que um erro depois não tira | `figurinhas`, `figurinhasNovas` | 7.4: a coleção ligada ao conteúdo já existe |
| cada lance guarda de onde saiu, o caminho, a casa, o dado e a ponte | `e.lance` | 7.3: uma missão pode ser contada sobre os lances, sem mexer na regra |
| simulador de ritmo | `_teste/_simula_ritmo.js` | 7.3: calibrar a meta de uma missão antes do playtest |
| o mundo pintado vale só no visual lúdico; o do meio e o sóbrio usam o tabuleiro | decisão do dono, documento 11, seção 10 | 7.1 e 7.2 só aparecem para quem usa o lúdico |

## 2. Hipótese 7.1: biblioteca de personagens

### 2.1 A proposta

Antes da partida, o aluno escolhe com quem vai viajar, entre seis bichos (raposa, coelho, urso, gato, tartaruga, coruja). Um toque e "Começar". A professora fica com a coruja por padrão e pode trocar. Todos liberados desde a primeira partida. Mockup: `mockups/escolha-de-personagem.png`.

### 2.2 Avaliação

| critério | avaliação |
|---|---|
| valor pedagógico | nenhum direto. INFERÊNCIA: indireto, por autonomia (R01) e por reduzir a ajuda "qual é o meu?" (linha 3 da ficha de playtest). Não há fonte lida que ligue escolha de avatar a aprendizagem em criança (as que existem tratam de adultos e não foram abertas) |
| valor lúdico | alto para o 2º ao 5º ano. É a primeira escolha que a criança faz no jogo, que hoje não lhe dá nenhuma |
| valor para a professora | médio: conversa de abertura, e dois alunos deixam de ser "as duas raposas" (FATO: aluno e convidado recebem o mesmo bicho hoje) |
| custo | P por bicho no padrão de vetor (seção 2.4); M para a tela de escolha, a gravação da preferência e as provas |
| risco | escolher demora e come a aula (limite: uma tela, seis opções); briga pelo mesmo bicho entre dois alunos (permitir repetido: a cor e a forma da base distinguem); o do meio e o sóbrio não mostram bicho (FATO), então a tela só aparece no lúdico |
| precisa de playtest antes | não para construir; sim para ampliar. Observar: tempo até escolher; se a criança acha o próprio bicho no mapa mais rápido do que hoje; se dois alunos se confundem |
| o motor já permite | quase tudo (seção 1). Falta: a tabela ter mais entradas, a escolha por jogador, e lembrar a preferência |

### 2.3 Quais bichos, e por quê só seis

INFERÊNCIA: seis cabem numa tela com alvos grandes, e são poucos o bastante para a escolha levar segundos. A lista do pedido tem sete e "outros"; proponho começar por seis e deixar o **cachorro** como sétimo, porque a silhueta dele (orelha caída) é a mais difícil de separar do urso e do gato em 44 px. O critério de entrada é a **silhueta**, e não a popularidade:

| bicho | o que o distingue em cinza | atenção |
|---|---|---|
| raposa | orelhas triangulares altas, bochechas claras | já existe |
| coruja | discos claros em volta dos olhos, bico | já existe; é a da professora por padrão |
| coelho | orelhas compridas | a mais fácil de achar no mapa |
| urso | orelhas redondas, focinho claro | |
| gato | orelhas triangulares baixas, bigodes | perto da raposa: diferenciar pela cor fria e pelos bigodes |
| tartaruga | casco atrás da cabeça | a única com forma atrás; boa para quem gosta de "devagar" |
| cachorro (depois) | orelhas caídas | só entra se passar no teste de silhueta |

### 2.4 Padrão de personagem (especificação)

Objetivo do padrão: **um bicho novo é só desenho.** Movimento, som, expressão e regras de tela vêm prontos e iguais para todos.

**A. O que o personagem declara**

| campo | regra |
|---|---|
| `id` e `nome` | uma palavra, minúscula sem acento no id; o nome aparece escrito na tela de escolha |
| desenho do busto | vetor de partes, centrado em (0, 0), dentro de uma caixa de 48 x 44 unidades (a cabeça), com orelhas ou casco subindo até 14 unidades acima da caixa. Só a cabeça: o corpo é a base (pedestal) |
| traço | contorno escuro em toda a silhueta (classe de traço do motor), para figura e fundo sobre qualquer região |
| cores | uma cor de corpo, uma cor clara (focinho, peito), no máximo uma terceira de detalhe. Contraste de 3:1 entre a silhueta e a pintura das quatro regiões, conferido em cinza |
| olhos | **não se desenham**: são o bloco compartilhado do motor, na mesma posição em todos. É o que permite uma expressão valer para qualquer bicho |
| nariz ou bico | livre, entre os olhos e a boca |
| três bocas, na mesma posição | neutra, sorriso aberto e boca em "o". O motor mostra uma por vez |
| o que NÃO declara | animação, som, tamanho, posição no mapa, cor do jogador, texto |

**B. Estados mínimos (a "folha de animação")**

Como o personagem é vetor de partes, a folha é uma tabela de estados, e não uma grade de quadros. A coluna "quem faz" mostra por que o custo por bicho é baixo.

| estado | quando | o que se vê | quem faz |
|---|---|---|---|
| espera | parado, na vez ou fora dela | respira e pisca; o da vez tem o anel na cor dele | motor |
| caminhada | depois do dado | encolhe, pula em arco de casa em casa, vira o corpo para o lado em que anda, pousa amassando | motor |
| chegada | última casa | pouso mais fundo e poeira | motor |
| pensando | carta aberta | olhos para cima, boca em "o" | motor troca; o bicho fornece a boca em "o" |
| comemoração | acerto, volta, fim | olhos felizes, sorriso aberto, pulinho | motor troca; o bicho fornece o sorriso |
| em parte | resposta parcial | sorriso pequeno | motor troca; boca neutra |
| ainda não (erro) | resposta errada | olhos abertos, sobrancelha para cima, aceno de cabeça. **Nunca triste** | motor |
| surpresa | baú, ponte, região nova, segredo | cabeça inclinada, olhos para o lado, boca em "o" | motor troca |
| descanso | casa de descanso | olhos fechados e "z z" | motor |
| movimento reduzido | preferência do aparelho ou da partida | as mesmas expressões, sem deslocamento | motor |

INFERÊNCIA: os dez estados acima cobrem o que o pedido chama de espera, caminhada, comemoração, surpresa e expressões de retorno pedagógico, e são os que o documento 12 já especificou momento a momento. O personagem novo entrega **um desenho e três bocas**.

**C. E se um dia o personagem for pintado (folha de quadros)**

FATO (documento 11, seção 4): folha de quadros gerada por IA desalinha entre os quadros e pede fundo transparente, e por isso não foi usada. Se o dono quiser bicho pintado, o padrão seria: uma grade de células iguais (128 x 128), o pé do bicho na mesma linha de base em todas, uma linha por estado (espera 4 quadros, caminhada 6, comemoração 4, surpresa 2, pensando 2, descanso 2), tocada com `steps()` (S21). **Não recomendo**: multiplica o custo por bicho pelo número de quadros, e perde a expressão compartilhada.

**D. Aceite de um bicho novo**

1. Em cinza, a 44 px de altura, distingue-se de todos os outros da tela de escolha.
2. As cinco expressões (neutra, pensando, feliz, surpresa, dormindo) funcionam sem ajuste nos olhos.
3. Fica legível sobre as quatro regiões e nas três formas de base.
4. Sem acessório que sugira gênero, idade ou "nível".
5. Passa pela revisão visual cega do estúdio (`skills/nw-game-visual-review`).

### 2.5 O que fica fora (vetado ou adiado)

- Trancar bicho por desempenho, por tempo ou por sorte (antipadrão 9). A "descoberta de personagens" do pedido é atendida de outro jeito na seção 5: habitantes do mundo que se encontram, e não peças que se liberam.
- Roupa, acessório comprável, bicho que evolui (antipadrões 3 e 12).
- Dar nome ao bicho: adiado. É barato e a R25 sugere que envolve, mas texto digitado por criança no tablet é lento e abre a porta para nome real na tela.

### 2.6 Ponto de contato com a arquitetura

A tabela de personagens é dado de tema, e não de motor. O produto pede: (a) a escolha é por jogador e por partida; (b) a preferência do aluno pode ser lembrada no mesmo lugar do avatar; (c) nenhum dado novo vai para a nuvem sem regra revisada (`PRINCIPIOS.md`, regras de sempre). O resto é da frente de arquitetura.

## 3. Hipótese 7.2: biblioteca de mundos

### 3.1 A proposta

O mesmo jogo, a mesma rota de 28 casas, em outro lugar: fundo do mar, espaço, dinossauros. A professora (ou o aluno, se ela deixar) escolhe o mundo antes da partida.

### 3.2 Avaliação

| critério | avaliação |
|---|---|
| valor pedagógico | **baixo, e é melhor dizer isso.** FATO LIDO (R04): o contexto de fantasia é arbitrário e trocável; o que ensina é a mecânica. Um mundo novo não ensina frações melhor. Exceção possível: mundo cujo tema É o conteúdo (Corpo Humano), que traz outro risco (ver 3.5) |
| valor lúdico | alto para quem usa o lúdico: novidade, curiosidade, segredos novos (R26, R27) |
| valor para a professora | baixo a médio: casar o mundo com o interesse do aluno ("ele ama dinossauro") é uma ferramenta de vínculo; mais uma escolha antes de começar é um custo |
| custo | **G por mundo**: rota, pintura de paisagem e de retrato, conferência do encaixe das 28 casas, ambiente, marcos, segredos, nomes, falas, revisão cega. FATO (documentos 11 e 12): a pintura atual consumiu a franquia diária de geração, e a de retrato não chegou a ser feita |
| risco | peso no aparelho (FATO: o teto proposto é 1,5 MB para o jogo inteiro e 500 kB por pintura; mais mundos pedem carregar sob demanda ou rever o teto); qualidade desigual entre mundos; semelhança com jogos conhecidos; **nenhum efeito para o visual do meio e o sóbrio** (FATO: o mundo pintado é só do lúdico), ou seja, do 6º ano em diante o aluno não vê a novidade |
| precisa de playtest antes | **sim.** Antes de pintar o segundo mundo, saber pela ficha (linhas 5 e 6) se as regiões e os eventos do mundo atual despertam interesse, e se o interesse cai ao longo das partidas. Se o Mundo Encantado ainda rende na quinta partida, o segundo mundo pode esperar |
| o motor já permite | a forma (uma tabela). Falta: as referências diretas à tabela passarem a perguntar "qual é o mundo desta partida", e as classes de ambiente serem um vocabulário comum |

### 3.3 A decisão que barateia tudo: mesma rota, pintura nova

FATO (documento 11, seção 5): uma tabela de 28 centros desenha o esboço que o modelo pinta, posiciona as casas e define a curva da caminhada; trocar a pintura sem trocar a tabela é seguro se a pintura nova vier do mesmo esboço.

INFERÊNCIA: todos os mundos devem usar **os mesmos 28 centros**. Ganhos: as provas de circuito e de posição continuam valendo sem tocar; a professora e o aluno reconhecem o jogo (princípio 2: varia a entrada, não a regra); o custo de um mundo cai para arte e texto. Perda: os mundos têm a mesma "forma" de caminho, o que limita composições muito diferentes (um foguete que sobe em linha reta não cabe). Aceito a perda.

### 3.4 Padrão de mundo (o que um mundo precisa declarar)

Derivado do que `MUNDO_DA_TRILHA` já declara (FATO) mais o que a narrativa e os marcos pedem (documentos 11 e 12).

| bloco | o que declara | limite |
|---|---|---|
| identidade | `id`, nome, uma frase de premissa ("uma viagem de submarino até o navio afundado"), ícone de escolha | nome de até 3 palavras |
| direção de arte | a referência de ilustração única, a paleta de cada região, o material do caminho em cada região | um mundo, um traço; caminho feito do material do lugar (princípio 3 do documento 11) |
| pinturas | paisagem e retrato próprios, sem texto, sem nada pintado sob as casas | até 500 kB cada; retrato nunca esticado da paisagem |
| geometria | **não declara**: usa os 28 centros comuns | se um dia declarar, traz a própria prova de posição |
| regiões | quatro, na mesma divisão de casas das atuais: nome, nome curto, as formas "em" e "a" para as falas, um marco e o gesto de chegada do marco | a ordem conta uma viagem com começo e volta para casa |
| lugares | um nome para cada casa especial por tipo (as de sorte, as duas pontes, os desafios, os descansos, os duelos; hoje são 14 nomes) | o tipo vem do motor; o mundo só dá o nome e o objeto (baú vira concha, ponte vira corrente marinha) |
| segredos | pelo menos 7 lugares da pintura que respondem ao toque, cada um com uma fala curta | fala de uma linha; nenhuma dá vantagem no jogo |
| ambiente | até 50 peças no total e 14 por região, tiradas de um vocabulário comum (brilho, partícula que cai, partícula que sobe, criatura que cruza, aura, sombra que passa) com no máximo duas peças próprias do mundo | só `transform` e `opacity`; para com a carta aberta |
| luz das voltas | como o mundo muda na volta 2 e na volta 3 | muda a luz, nunca a posição das casas |
| som | não declara instrumentos: usa a paleta de sons do jogo; pode declarar o timbre do passo | sem música e sem laço de ambiente (decisão do documento 12) |
| narrativa | a premissa, quem os viajantes são ali, o que se acha em cada região, as falas da Pipa para chegada, baú, ponte, volta e fim | texto é do código, nunca da pintura |
| missões | quais missões da seção 4 fazem sentido ali e com que nomes | a contagem é a mesma; só o nome e o objeto mudam |
| créditos | a linha de autoria da arte, incluindo o uso de IA quando houver | exigência já registrada no documento 11, seção 10, item 6 |
| **não pode declarar** | regra, tipo ou posição de casa, pontes, ritmo, pontuação, qualquer coisa que mude o resultado de uma jogada | é o que mantém "sem duplicar a lógica" |

Aceite de um mundo: as cinco provas do documento 11 (encaixe das 28 casas, cinza, retrato e paisagem, peso, tempo de quadro) e a revisão cega; mais uma nova, **a prova da troca**: a mesma partida gravada, jogada nos dois mundos, dá exatamente os mesmos lances.

### 3.5 Os dez mundos do pedido, um a um

INFERÊNCIA em todas as linhas. "Regiões" é só uma sugestão de viagem em quatro tempos.

| mundo | regiões sugeridas | a favor | atenção |
|---|---|---|---|
| Mundo Encantado (atual) | Floresta, Rio, Vale Encantado, Montanha | existe e foi aprovado | segredos fixos: dar a eles mais de uma fala rende mais que um mundo novo |
| **Fundo do Mar** | Praia, Recife, Navio Afundado, Abismo Luminoso | paleta muito diferente da atual; ambiente fácil (bolhas, peixes, luz); neutro para qualquer idade do lúdico | personagens de terra debaixo d'água pedem um capacete ou bolha (um detalhe a mais por bicho: resolver com uma camada comum, e não por bicho) |
| **Expedição Espacial** | Base de Lançamento, Lua, Cinturão de Asteroides, Planeta Anelado | agrada também ao 5º e 6º ano; fundo escuro dá contraste às casas; pode servir de base para um visual do meio | o mesmo capacete; fundo escuro precisa de nova conferência de contraste |
| Terra dos Dinossauros | Pântano, Vale dos Gigantes, Vulcão, Ninho | interesse forte do 2º ao 4º ano | dinossauro assusta alguns pequenos: traço redondo, nada de dentes à mostra |
| Ilha dos Piratas | Praia, Selva, Caverna, Navio | a missão do tesouro nasce pronta | armas e caveira: trocar por mapa, luneta e papagaio |
| Safari | Savana, Rio, Baobá, Acampamento | muitos habitantes para "encontrar" | bichos como personagens andando entre bichos: definir quem é viajante e quem é morador; nada de caça |
| Reino Medieval | Vila, Floresta, Ponte do Castelo, Torre | pontes e torres casam com as casas especiais | perto do mundo atual na paleta; menor novidade |
| Cidade dos Exploradores | Praça, Mercado, Museu, Estação | **o único que serve ao aluno mais velho**; casa com a mecânica da loja (M06) | pede outro traço; é quase um visual novo, não só um mundo |
| Mundo dos Doces | Colina de Biscoito, Rio de Chocolate, Floresta de Pirulitos, Castelo | apelo imediato | o mais parecido com jogos conhecidos (risco de cópia, REF-04 do estúdio é referência, não modelo); tema de guloseima numa aula com criança: perguntar à professora antes |
| Viagem pelo Corpo Humano | Boca, Coração, Pulmões, Cérebro | o único em que o cenário é conteúdo de ciências | se o mundo ensina, precisa estar certo: pede revisão de conteúdo que os outros não pedem; e contradiz a regra de que o enfeite não compete com a pergunta quando a carta é de matemática |

**Recomendação:** se houver segundo mundo, **Fundo do Mar**; terceiro, **Expedição Espacial**. Os dois têm paleta e ambiente muito diferentes do atual, não trazem tema delicado e cobrem interesses distintos. A Cidade dos Exploradores merece um estudo à parte, como caminho para dar ao visual do meio algo equivalente ao mundo pintado.

### 3.6 Ponto de contato com a arquitetura

O produto pede três garantias, e a forma de cumpri-las é da outra frente: (a) trocar de mundo não muda nenhum lance (a prova da troca); (b) só o mundo em uso fica guardado no aparelho, ou o teto de 1,5 MB é revisto de propósito; (c) uma partida começada num mundo termina nele, mesmo depois de atualizar o app.

## 4. Hipótese 7.3: missões e objetivos especiais

### 4.1 A proposta

Uma missão é um **objetivo de partida com história**, que só anda com o acerto das cartas. A professora liga (ou não) ao montar a partida. Mockup: `mockups/missao-da-viagem.png`.

Uma missão declara: nome, premissa de uma ou duas frases, **o que conta** (sempre um fato da partida ligado a carta), a meta ajustada ao tamanho da partida, se é da dupla ou de cada um, o objeto do mundo que mostra o avanço, e o que acontece no fim. Não tem prazo, não tira nada de ninguém, e a partida termina do mesmo jeito com ou sem ela.

### 4.2 Seis missões, do pedido para a mesa

| missão | o que conta | o que faz pelo conteúdo | pedido que atende |
|---|---|---|---|
| **Lanternas da trilha** (da dupla) | cada carta certa, de qualquer jogador, acende uma | meta comum: a professora joga do lado do aluno | desafio cooperativo |
| **Mapa do tesouro** | um pedaço do mapa por assunto em que o jogador acertou ao menos uma carta (FATO: até 4 assuntos por circuito) | convida a passar por todos os assuntos, e não só pelo favorito | encontrar tesouro |
| **Cristais do Vale** | cada carta de desafio certa (FATO: o desafio puxa carta de aprofundamento) vale um cristal | dá um motivo para querer a carta difícil, sem punir quem erra | recuperar cristais |
| **Volta ao mundo** | um carimbo por região em que o jogador acertou uma carta | liga o lugar ao acerto; conversa com o diário | atravessar regiões; completar expedição |
| **Cartas perdidas** | cada carta que o aluno tinha errado e hoje acertou (FATO: o histórico permite saber) | celebra a persistência, que é o que mais importa na revisão | celebrar esforço |
| **Quem sumiu?** | uma pista por região, entregue no primeiro acerto ali; no fim, as pistas juntas dizem onde está o morador perdido | o enredo recompensa a exploração (R26); as pistas são falas, e não regra | encontrar personagem perdido |

### 4.3 Avaliação

| critério | avaliação |
|---|---|
| valor pedagógico | alto **com uma condição**: o contador é o acerto do assunto da aula (princípio 4). FATO LIDO (R04): o conteúdo na mecânica central ensinou mais e prendeu mais. INFERÊNCIA: a missão não chega a ser integração intrínseca plena (a pergunta continua sendo carta), mas tira o "para quê" de fora do jogo e o põe na história |
| valor lúdico | alto: é a variação de entrada que mais muda a sensação da partida sem mudar a regra (R18, R20) |
| valor para a professora | alto: escolher "Cristais" numa semana de aprofundamento e "Cartas perdidas" numa de revisão é uma decisão pedagógica dela, em um toque |
| custo | M para a primeira (contagem sobre os lances, o cartão de abertura, o objeto no mundo, o fim); P para cada missão seguinte que reutilize o mesmo cartão |
| risco | meta difícil demais frustra, fácil demais não existe (calibrar pelo simulador de ritmo antes de mostrar a alguém); mais uma coisa na tela para o leitor iniciante (um só objeto de missão, no painel, nunca sobre o mapa); missão não cumprida parecer derrota (o texto do fim diz "ficou para a próxima viagem", sem tela de perda) |
| precisa de playtest antes | **sim, e é o item que mais depende dele.** Uma missão só, com a professora e um aluno do lúdico. Observar: a criança lembra da missão no meio da partida sem ser lembrada? comenta o avanço? a pergunta passa a parecer mais "parte do jogo" (linha 9 da ficha)? a partida fica mais longa? |
| o motor já permite | contar sobre os lances e sobre o histórico sem tocar em `jogar` (INFERÊNCIA a partir da forma do lance; a confirmar pela arquitetura). Falta: guardar a missão na partida, o cartão de abertura, o indicador e o fecho |

### 4.4 Regras de desenho de missão

1. **Uma missão por partida**, escolhida pela professora entre as que servem àquele baralho e àquele número de jogadores. Sorteio entre 3 quando ela não quiser escolher (R21: poucas opções).
2. **Meta alcançável na maioria das partidas** daquele tamanho, conferida por simulação. A missão é para dar direção, e não para barrar.
3. **Da dupla sempre que houver professora na mesa.** Individual só entre alunos e só se ela quiser.
4. **Nada de tempo, nada que se perca, nada que continue amanhã** (antipadrões 1, 2 e 7). O que sobra para o dia seguinte é o diário.
5. **O avanço aparece num objeto do mundo** (lanternas, pedaços de mapa), e não num número solto.
6. **A missão nunca muda quanto o jogador anda.** Quem decide o movimento é a regra de sempre.

## 5. Hipótese 7.4: conquistas e recompensas saudáveis

### 5.1 A régua

Do `REPLAYABILITY.md`, princípio 5. Uma conquista pode **informar** o que a criança aprendeu, **revelar** algo do mundo, **celebrar esforço**, e aparecer sem ter sido prometida. Não pode ser combinada como pagamento, sorteada, rara, perdível, nem depender de voltar amanhã. Nunca compara alunos.

### 5.2 O que proponho

| conquista | o que é | por que passa na régua | pedido que atende |
|---|---|---|---|
| **Diário da viagem** | a tela do fim, para a criança: por onde passou, as cartas que viraram, a missão, uma descoberta. Mockup: `mockups/diario-da-viagem.png` | só relata o que aconteceu; sem nota, sem estrelas | certificado simbólico; progresso individual |
| **Cartas que viraram** | a contagem das cartas erradas antes e acertadas hoje, com destaque maior que o do acerto comum | celebra persistência (R09), e é um fato do conteúdo | celebrar esforço e persistência |
| **Carimbos de região** | um carimbo por região visitada no diário; o conjunto das viagens forma um passaporte pequeno | exploração; finito (4 por mundo) | medalhas de exploração |
| **Livro de descobertas** | os segredos do mundo que a criança tocou, com a fala de cada um; os moradores que ela encontrou (o pescador, os sapos) | curiosidade; finito (7 por mundo); nenhum efeito no jogo | coleções ilustradas; descoberta de personagens |
| **Figurinhas de assunto** | já existem | informam domínio; não se perdem | coleção |
| **Certificado do assunto** | quando a figurinha fica dourada, uma página do diário com o nome do assunto e a data | simbólico, na tela, para ela mostrar a quem quiser; nada de imprimir (regra do `PRINCIPIOS.md`) | certificado simbólico |

### 5.3 Avaliação

| critério | avaliação |
|---|---|
| valor pedagógico | médio. Torna visível a carta que voltou e foi vencida, que hoje não aparece em lugar nenhum para a criança (a confirmar jogando), e dá à professora o assunto da conversa de fechamento |
| valor lúdico | médio: o prazer é de rever, e não de ganhar |
| valor para a professora | alto: o diário é o resumo que ela mostraria de qualquer jeito, pronto e sem número que envergonhe |
| custo | P para "cartas que viraram" no fim da partida (a conta sai do histórico de antes e de depois, como já se faz com as figurinhas novas); M para o diário e o livro de descobertas |
| risco | **virar prêmio combinado.** Se a professora (ou a tela) disser "acerte para ganhar o carimbo", cai no caso em que a recompensa reduz o interesse (R03, R05). A tela nunca anuncia a conquista antes; ela aparece no fim. Outro risco: "ficou para a próxima" soar como falta (testar o texto) |
| precisa de playtest antes | sim, uma coisa só: a criança olha o diário? Se ninguém olha, não vale a tela. Observar também se o aluno mais velho acha infantil (provável: no visual do meio e no sóbrio o diário vira uma lista curta) |
| o motor já permite | histórico por carta e figurinhas. Falta: lembrar regiões visitadas e segredos tocados por aluno (dado novo, local; nuvem só com regra revisada) |

### 5.4 Sobre comparação e dificuldade

- Nenhuma tela mostra dois alunos lado a lado. Na partida de dois alunos, o diário é um por jogador, visto na vez de cada um, ou um só da dupla quando a missão é da dupla.
- A carta de aprofundamento errada não gera nenhum registro visível para a criança. Só o acerto dela conta, e conta como coragem (missão dos Cristais).
- O mesmo vale para a professora: o relato da aula continua com os acertos por assunto, que é para ela.

## 6. Hipótese 7.5: modos de jogo

### 6.1 O que já existe e o que é novo

| modo do pedido | hoje (FATO) | o que falta |
|---|---|---|
| professora e aluno | existe; ela fica 2 casas atrás por regra | modo cooperativo como alternativa a "deixar ganhar" |
| dois ou mais alunos | existe, com duelo e ajuda opcionais | nada de regra |
| individual | o motor aceita partida sem professora; o plano dos jogos previu o "Sprint de revisão" para os mais velhos | confirmar se a tela oferece; para o aluno sozinho, a missão dá o objetivo que o adversário daria |
| cooperativo | não existe | a missão da dupla é o cooperativo leve, sem mudar regra (seção 4). Cooperativo pleno (um peão só, da equipe) mexe no motor e fica para depois |
| partida rápida e completa | curta, média e longa (1, 2 e 3 voltas) | saber quanto dura cada uma na mesa real (linha 11 da ficha). Se a curta passar de 10 minutos, estudar uma "rápida" de meia volta, que é mudança de regra e precisa de prova |
| revisão de um assunto | basta escolher um baralho de um assunto | um atalho que monte isso |
| revisão multidisciplinar | até 4 assuntos com cor no circuito; cada jogador com o seu baralho | um atalho que junte baralhos |

### 6.2 A proposta: três predefinições na tela de começo

INFERÊNCIA: o ganho maior de 7.5 não é modo novo, é **começar em dois toques**. Três botões no alto da montagem da partida, cada um preenchendo as opções que já existem (ela ainda pode mexer em tudo):

| predefinição | o que preenche | para quando |
|---|---|---|
| **Rápida** | curta, sem duelo, missão das Lanternas | sobram 10 minutos |
| **Aula** | média, o baralho do assunto da aula, missão à escolha | a partida é a atividade |
| **Revisão** | curta ou média, baralhos misturados, opção "novas e erradas", missão das Cartas perdidas | véspera de prova |

### 6.3 Avaliação

| critério | avaliação |
|---|---|
| valor pedagógico | médio: a predefinição de Revisão põe a carta errada no centro |
| valor lúdico | médio |
| valor para a professora | **alto**: menos decisões antes de começar; a aula é curta |
| custo | P para as predefinições (são só valores de opções que já existem); M para o cooperativo, que vem com a seção 4 |
| risco | baixo; esconder opções que ela usa (as predefinições preenchem, não escondem) |
| precisa de playtest antes | não para as predefinições. Sim para decidir se existe uma "rápida" menor que a curta: depende da duração medida na mesa |
| o motor já permite | tudo, menos o cooperativo pleno |

## 7. Ordem recomendada e decisões do dono

| ordem | o quê | por quê | depende de |
|---|---|---|---|
| 1 | **playtest do que já existe**, com a ficha de 1 minuto | sem isso, tudo abaixo é palpite | a professora |
| 2 | predefinições de partida (7.5) | maior valor para ela, menor custo | nada |
| 3 | seis personagens e a tela de escolha (7.1) | barato, visível, dá a primeira escolha à criança | padrão de personagem aceito |
| 4 | "cartas que viraram" no fim da partida (7.4) | barato, e é a conquista mais ligada ao aprender | nada |
| 5 | uma missão da dupla, a das Lanternas (7.3), com o diário da viagem (7.4) | maior valor pedagógico e lúdico juntos | calibrar por simulação; playtest de uma missão |
| 6 | mais missões; livro de descobertas; segredos com mais de uma fala | renovam sem arte nova | retorno do item 5 |
| 7 | um mundo de prova, Fundo do Mar (7.2) | o mais caro e o de menor valor pedagógico | retorno das linhas 5 e 6 da ficha; a separação entre motor e tema feita pela arquitetura |
| depois | uma decisão pequena da criança no tabuleiro (escolher a ponte); cooperativo pleno; mundo para o visual do meio | mexem na regra ou pedem arte nova | prova e simulação de ritmo |

**Decisões que são do dono:**

1. Os mundos novos valem o custo, sabendo que não ensinam mais e que só o lúdico os vê?
2. A coruja continua sendo a da professora por padrão, ou ela escolhe como o aluno?
3. O diário e as conquistas ficam só no tablet (recomendado) ou acompanham o histórico do aluno para onde ele for? A segunda opção pede regra de dados revisada.
4. O tema de guloseimas e o do corpo humano entram na lista? Recomendo perguntar à professora.
5. Missão ligada por padrão ou desligada por padrão? Recomendo desligada até o playtest de uma missão, e depois ligada na predefinição "Rápida".
