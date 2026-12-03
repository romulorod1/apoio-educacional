# Famílias de jogos futuras

**Estado (03/12/2026): mapa de possibilidades. Nenhuma família foi prototipada nem testada.** O catálogo das mecânicas citadas (M01 a M14, L01 a L05, B01 a B06) está em `MECANICAS-PEDAGOGICAS.md`; a pesquisa, em `REPLAYABILITY.md`.

Convenção: **FATO** (código, documentos do estúdio ou fonte lida), **INFERÊNCIA** (proposta minha). Ano escolar aproximado, a confirmar com a professora.

## 0. Em uma página

A pergunta deste documento não é "que jogos bonitos dá para fazer", e sim: **em cada família, qual é o gesto que já é o conteúdo?** (R04, FATO LIDO: o que ensina é a mecânica central, e a fantasia é trocável.)

| família | gesto que é o conteúdo | integração possível | cabe na aula curta | custo | quando |
|---|---|---|---|---|---|
| memória | lembrar e relacionar duas representações | parcial | muito bem (5 minutos) | baixo | **primeira** |
| associação | classificar por um critério | parcial a forte | muito bem | baixo | **primeira** |
| matemática contextualizada | repartir, medir, estimar, dar troco | **forte** | bem, em rodadas | médio | **segunda**, como evento da Trilha |
| quebra-cabeças | equilibrar, ordenar, cobrir | **forte** | bem | médio | segunda |
| construção | montar algo que só fica de pé com a conta certa | **forte** | bem, em um desafio por vez | médio a alto | terceira |
| interpretação textual | achar no texto a frase que prova | **forte** | bem, com textos curtos | médio (o custo é o texto) | terceira |
| investigação | juntar pistas e decidir | forte | média (pede 10 a 15 minutos) | médio a alto | terceira, junto com a anterior |
| raciocínio lógico | deduzir, prever, saber o que sabe | forte | bem | médio | depois |
| administração de recursos | planejar com orçamento | **forte** | **mal, se for jogo longo**; bem como desafio de uma rodada | alto | depois, só em formato curto |
| aventuras narrativas | escolher e ver a consequência | parcial a forte | média | alto (texto e cenas) | por último |

**Três regras para qualquer família** (INFERÊNCIA, a partir dos princípios do `REPLAYABILITY.md`):

1. **Nasce como evento da Trilha quando couber.** Uma casa de desafio abre a mecânica por uma rodada. Reaproveita personagens, mundo, som, registro e a ficha de playtest, e mostra se a mecânica diverte antes de pagar por um jogo inteiro.
2. **Termina em 5 a 15 minutos e devolve a aula.** Família que só funciona em sessão longa ou que precisa continuar amanhã não entra.
3. **A professora é jogadora, e não fiscal.** O desenho dá a ela um papel dentro do jogo (quem lê a pista, quem segue a instrução, quem é a cliente da loja), porque a evidência mais próxima do nosso caso teve um adulto conduzindo a reflexão (R04) e porque a criança aprende mais com o adulto junto (R30, pré-escola).

## 1. O que toda família herda

FATO, do que já existe no ramo:

| peça | de onde vem | o que poupa |
|---|---|---|
| personagens com expressões e movimento prontos | `BICHOS_DO_MUNDO`; padrão em `EXPANSAO-TRILHA.md`, seção 2.4 | a "cara" do retorno: pensando, feliz, ainda não |
| tokens de movimento, quatro degraus de retorno, regras de som | `12-GAME-POLISH.md`, seções 3 e 4; `design-system/GAME_FEEL.md` | não redesenhar o prazer de jogar |
| o baralho, o editor, a conferência e o histórico por carta | `jogos.js` (J1, J2, J6) | toda mecânica de baralho |
| aritmética exata de frações e avaliador de expressão | `jogos.js` (`fr`, `soma`, `mul`, `calcula`) | o conferente das mecânicas de matemática |
| três visuais por idade | `knowledge/CHILD_UX.md` | o cuidado com o aluno mais velho |
| erro sem castigo, mundo que para quando a criança pensa | documento 12, regras 3 e 4 | as duas regras que mais protegem a aula |
| ficha de 1 minuto | `games/trilha-de-cartas/08-PLAYTEST-PROFESSORA.md` | o teste de cada jogo novo |

## 2. As dez famílias

### 2.1 Memória

- **O que é:** cartas viradas; achar o par.
- **Integração:** parcial. O par certo é uma relação do conteúdo (fração e desenho, palavra e tradução, verbo e tempo, conta e resultado). O que a criança exercita é **reconhecer que duas representações dizem a mesma coisa**, e isso é conteúdo de verdade em frações, horas e vocabulário.
- **Para ser mais que decoreba:** o par só fecha depois que a criança diz, para a professora, por que combina. É a reflexão guiada dentro da regra.
- **Mecânicas:** B02. **Ano:** 2º ao 6º.
- **Na aula:** 5 minutos, um ou dois alunos, cooperativo natural (a dupla limpa a mesa junta, sem placar).
- **Reuso:** FATO: o tipo de carta `pares` já existe no motor e a Memória de pares já está no plano dos jogos.
- **Riscos:** memorizar posição sem ler; tabuleiro grande demais para o pequeno (8 a 12 cartas no lúdico).
- **Veredito:** primeira família nova. Custo baixo, valor claro para os pequenos.

### 2.2 Associação

- **O que é:** ligar, agrupar, classificar.
- **Integração:** parcial a forte. Quando o conteúdo **é** um critério (substantivo ou adjetivo, par ou ímpar, ângulo agudo ou obtuso, fração maior ou menor que meio), classificar é a habilidade.
- **Exemplo:** os bichos guardam as provisões em três baús com rótulo; uma provisão não cabe em nenhum, e a criança precisa dizer isso.
- **Mecânicas:** B03, B04. **Ano:** 2º ao 8º, mudando o critério.
- **Na aula:** rodadas de 2 minutos; serve de aquecimento.
- **Reuso:** carta com alternativas vira item; a conferência é a do motor.
- **Riscos:** arrastar por eliminação (incluir o item intruso); arrastar é mais difícil que tocar para os pequenos (R30): aceitar "toque no item, toque no baú".
- **Veredito:** primeira leva, junto com a memória. As duas usam o baralho que ela já tem.

### 2.3 Quebra-cabeças

- **O que é:** um estado a atingir com peças e regras dadas.
- **Integração:** forte, quando a regra do quebra-cabeça é a regra matemática ou linguística.
- **Exemplos do pedido e outros:** a balança que só equilibra com a igualdade certa (M04); cobrir o cercado com ladrilhos para descobrir a área (M09); pôr os parágrafos do diário em ordem pelos conectivos (L02).
- **Ano:** 3º ao 8º.
- **Na aula:** um quebra-cabeça por vez, de 1 a 3 minutos; dificuldade escolhida por ela.
- **Reuso:** cabe numa casa de desafio da Trilha.
- **Riscos:** quebra-cabeça resolvido por tentativa (pedir a previsão antes: "quanto você acha que falta?"); a balança não serve a números negativos.
- **Veredito:** segunda leva. A balança é a candidata, porque atravessa do "número que falta" (3º ano) à equação (7º e 8º).

### 2.4 Investigação

- **O que é:** um mistério pequeno; pistas; uma conclusão que precisa de prova.
- **Integração:** forte para leitura (a prova está no texto) e para matemática de dados (a prova está na tabela ou no gráfico).
- **Exemplo do pedido:** interpretação textual investigando mistérios. Quem apagou a fogueira do Abrigo? Três bilhetes curtos; a criança marca no texto a frase que sustenta a resposta (L01). Outro: achar o tesouro pela coordenada (M12); conferir o palpite contando (M14).
- **Ano:** 3º ao 9º.
- **Na aula:** 10 a 15 minutos; **a melhor família para a professora jogar junto** (ela lê uma pista, o aluno lê outra, os dois discutem).
- **Reuso:** os moradores e os lugares do mundo já têm nome e história (FATO: os segredos e os lugares de `MUNDO_DA_TRILHA`); a missão "Quem sumiu?" do `EXPANSAO-TRILHA.md` é a versão mínima.
- **Riscos:** o custo é o texto: precisa ser curto, correto, com uma resposta só e conferido por ela (o mesmo portão de aprovação das cartas geradas); pista escondida na ilustração e não no texto anula o conteúdo.
- **Veredito:** terceira leva, começando pela missão dentro da Trilha.

### 2.5 Construção

- **O que é:** montar algo que só funciona se a medida estiver certa.
- **Integração:** forte. O mundo responde com a consequência: a ponte alcança ou não alcança.
- **Exemplo do pedido:** geometria construindo pontes (M08). Outros: a horta em canteiros retangulares (M03); o cercado de mesma cerca e área maior (M09).
- **Ano:** 3º ao 7º.
- **Na aula:** um desafio de construção por rodada, de 2 a 4 minutos.
- **Reuso:** as duas pontes da Trilha são o lugar natural: "para atravessar, monte a ponte" como variação da casa de atalho.
- **Riscos:** física realista é cara e distrai (a ponte só precisa caber); arrastar peças com precisão é difícil no toque (peças que encaixam sozinhas); a transferência do concreto para a conta escrita não é automática (R04, ressalva): fechar cada desafio mostrando a conta que a criança acabou de fazer.
- **Veredito:** terceira leva. É a família que melhor mostra o que "intrínseco" quer dizer, e a mais cara de acertar.

### 2.6 Administração de recursos

- **O que é:** planejar com quantidade limitada.
- **Integração:** forte: orçamento, troco, proporção e divisão com resto são o próprio jogo.
- **Exemplos do pedido:** multiplicação organizando uma fazenda (M03); educação financeira administrando uma loja (M06); planejar a expedição (M07).
- **Ano:** 3º ao 7º.
- **Na aula:** **só em formato de uma rodada** ("equipe a expedição com 20 moedas"). O formato clássico do gênero (fazenda que cresce por dias, loja que rende) é o que mais se apoia em volta diária, espera e acúmulo, que são antipadrões vetados (`REPLAYABILITY.md`, seção 5, itens 1, 3 e 12).
- **Reuso:** a professora como cliente da loja é um papel pronto.
- **Riscos:** o dinheiro do jogo virar moeda persistente (ele nasce e some dentro da rodada); a criança otimizar o jogo sem fazer a conta (pedir a previsão antes de confirmar).
- **Veredito:** depois, e só curto. É a família em que o gênero comercial mais puxa para o lado errado.

### 2.7 Interpretação textual

- **O que é:** ler e agir sobre o que leu.
- **Integração:** forte quando a ação depende de uma leitura fina: seguir a instrução, consertar a placa, escolher o conectivo que muda a cena.
- **Exemplos:** L03 (consertar a placa), L04 (dar a instrução para a professora seguir no mapa), L05 (a palavra que muda o desfecho).
- **Ano:** 3º ao 8º.
- **Na aula:** bem; textos de 2 a 4 linhas.
- **Reuso:** as placas e as falas do mundo são texto do código (FATO), e por isso podem ser trocadas sem repintar.
- **Riscos:** tela pequena e texto longo; erro inventado ensinar o erro (usar erros reais, escolhidos por ela); correção automática de texto aberto não existe (FATO: a resposta aberta é marcada pela professora, e continua assim).
- **Veredito:** terceira leva, junto com a investigação: as duas dependem do mesmo insumo, texto curto conferido.

### 2.8 Raciocínio lógico

- **O que é:** deduzir a partir de regras; prever; avaliar a própria certeza.
- **Integração:** forte para sequências, padrões, probabilidade simples e lógica de "se, então".
- **Exemplos:** os dois baús de pedras e qual abrir (M13); "tenho certeza" antes de ver a resposta (B06); descobrir a regra da sequência de pedras do Rio.
- **Ano:** 4º ao médio. **É a família que melhor serve ao aluno mais velho**, no visual sóbrio, sem bicho.
- **Na aula:** rodadas curtas.
- **Riscos:** probabilidade virar jogo de azar com prêmio (nada se ganha além de ver se a previsão estava certa); enigma de pegadinha, que frustra (de 7 a 11 anos as crianças leem ao pé da letra: NN/g, já lida pelo estúdio).
- **Veredito:** depois. Vale um estudo próprio para o 9º ano e o médio, onde a Trilha lúdica não alcança.

### 2.9 Matemática contextualizada

- **O que é:** a conta dentro de uma situação em que ela é necessária.
- **Integração:** **forte: é o exemplo central do pedido.** Frações dividindo alimentos entre personagens (M01); encher o cantil (M02); a reta numérica nas pedras do Rio (M05); a receita na proporção (M10); o relógio da viagem (M11).
- **Ano:** 2º ao 7º.
- **Na aula:** muito bem, em rodadas de 1 a 3 minutos, e **como evento da Trilha**: a casa de desafio da região abre a situação daquele lugar (repartir a torta no Acampamento, saltar as pedras no Rio).
- **Reuso:** o conferente exato de frações já existe (FATO).
- **Riscos:** virar só "problema com desenho" (o gesto tem de ser repartir, e não tocar na alternativa certa); ficar preso a um contexto só (variar o todo: torta, fita, jarra, grupo); a etapa de mostrar a notação no fim é o que liga o gesto à conta da escola.
- **Veredito:** segunda leva, e a de maior valor pedagógico por custo. Começar por M01 e M03.

### 2.10 Aventuras narrativas

- **O que é:** uma história em que as escolhas e as respostas mudam o caminho.
- **Integração:** parcial a forte. Forte quando a escolha é linguística ou matemática por natureza (L05; decidir a rota pelo mapa e pela distância). Parcial quando a história é só o fio entre perguntas.
- **Ano:** 3º ao 8º.
- **Na aula:** média. Uma aventura em capítulos pede continuar na aula seguinte, o que é aceitável **se cada capítulo fechar sozinho** e nada se perder por demorar a voltar.
- **Reuso:** as missões do `EXPANSAO-TRILHA.md` são aventuras de uma partida. É por elas que esta família começa, sem jogo novo.
- **Riscos:** o mais alto custo de conteúdo (texto, cenas, ramos); a história competir com a pergunta (R17: detalhe interessante e irrelevante atrapalha); ramo demais que ninguém vê.
- **Veredito:** por último como jogo próprio. Antes disso, a narrativa entra pelas missões e pelos segredos do mundo.

## 3. O caminho recomendado

INFERÊNCIA, para decidir com a professora depois do primeiro playtest da Trilha:

1. **Agora, sem jogo novo:** a Trilha com missões (aventura mínima) e, numa casa de desafio, **uma** mecânica de habilidade como evento (M01, repartir).
2. **Primeira família nova:** memória e associação, sobre o baralho que já existe.
3. **Segunda:** matemática contextualizada e quebra-cabeças, promovendo a jogo próprio os eventos que funcionaram dentro da Trilha.
4. **Terceira:** investigação e interpretação textual, quando houver um conjunto de textos curtos conferidos por ela.
5. **Depois:** construção em jogo próprio, raciocínio lógico para os mais velhos, administração de recursos em formato de uma rodada, aventura em capítulos.

O que decide a ordem de verdade não está neste documento: é o que a professora disser que mais se repete como dificuldade nos alunos dela.
