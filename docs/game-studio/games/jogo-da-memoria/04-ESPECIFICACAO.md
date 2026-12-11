# 04. Clareira dos Vagalumes: especificação de arte, tela e game feel do Jogo da Memória

Data: 10/12/2026. Frente F3. Para o executor da F4 (tela e integração). Cópia da especificação da pasta de coordenação, revisada em 11/12/2026 para o que foi de fato implementado (seção 0). A escolha do conceito está em `03-DIRECOES-VISUAIS.md`.

**Onde estão os arquivos citados.** Os caminhos com barra invertida (`img\`, `prototipo\`, `ferramentas\`, `arte\`) são relativos à pasta da F3 no Drive do dono: `agents-comms-coordination\design\jogos\memoria\conceitos\`. Não estão no repositório, de propósito (o protótipo, as ferramentas de medida e os brutos da pintura). Os lado a lado e a partida vencedora foram copiados para `evidence/conceito-*.jpg`; as pinturas entregues estão em `arte/` na raiz do repositório.

## 0. O que mudou na implementação (revisão de 11/12/2026)

Conferido no código do ramo `jogos/memoria-pares` em `7a905f5` (`app.js`, `styles.css`, `memoria.js`). Onde o app difere do texto abaixo, vale o app; a linha abaixo diz o que mudou e por quê.

| seção | a especificação dizia | o app faz | por quê |
|---|---|---|---|
| 4.2 | ponto de milhar só acima de 9.999 | ponto de milhar a partir de 1.000 em conta, resultado e medida ("1.000 − 290", "1.000 mL") | a conferência à mão da coordenação (12 tabuleiros) achou "1000 − 290" divergindo de "8.000 mL"; conserto `8bcf551` |
| 7.3 | no meio do giro a carta sobe (escala 1,06) | no meio do giro a carta sobe 6 px (`translateY`), sem escala; abre em 380 ms e fecha em 300 ms | escolha da F4; o tempo e a curva são os da especificação |
| 7.5 | um toque numa carta oculta durante o erro devolve as duas e vira a tocada 120 ms depois (hipótese 4) | o toque durante o erro só esconde, nunca vira outra carta; uma trava de 150 ms segura o toque seguinte | regra 10 da pesquisa e pedido do brief da F4: o toque que fecha o erro não pode virar a terceira carta |
| 7.11 | `vira` 620 e 930 Hz; `volta` 500 Hz; `lanterna` 1.318 e 1.760 Hz senoidal; `dica` 1.046 e 1.318 Hz | `memVira` 988 e 1.319 Hz; `memVolta` 740 Hz; `memLanterna` 784, 1.047 e 1.319 Hz triangular; `memDica` 1.319 e 1.760 Hz; `memAinda` igual (440 Hz) | ajuste de ouvido da F4; os ganhos continuam hipótese (seção 12, linha 12) |
| 8.2 | tópicos com o nome do banco de tópicos; botões "Levar ao relato" e "Fechar" | linha **Temas** com os nomes dos botões que a professora marcou; linha "Por jogador" com dois jogadores; a sugestão "Próxima: 8 pares?" com "Usar na próxima"; botões "Fechar sem pôr", "Só na nota minha", "Pôr no relato" e "Jogar de novo" | o título do banco ("Frações e decimais: a mesma ideia") não batia com o que ela marcou (conserto `7a905f5`); as saídas são as da Trilha (`porTextoNaAula`) |
| 3 | a dica só existe quando a professora a liga | a janela de começar já vem com "dicas do Lume ligadas" (ajudas recolhidas) | brief da F4; a professora desliga se quiser |

**Polimento (F5b), juntado antes do merge:** a frase do erro diz "Não é par." e, com dois jogadores, de quem é a vez, e a ficha diz o mesmo; as figuras ocupam 87% da largura útil da carta; a mesa usa mais da tela e a carta aberta não cobre nada das vizinhas (com 12 pares ela amplia menos, e a letra do problema fica com 13 px em 1024 x 640, dívida M9); o fim da criança tem o título "Clareira acesa!"; no fim, tocar num par achado acende a parceira e o Lume diz que as duas valem o mesmo; o "Resumo da aula" é botão secundário de 48 px; a janela de começar não repete a lista dos temas; a virada leva 300 ms (a pesquisa pede de 250 a 350), e a trava do toque no acerto, 410 ms.

**Como ler.** O protótipo em `prototipo\` é a referência viva de desenho: abra `prototipo\index.html?c=clareira&v=partida&pares=6` (troque `pares` de 3 a 12, `v` por `cartas` ou `expressoes`, `estado` por `inicio` ou `fim`, e acrescente `cinza=1` para a prova do valor tonal). Tocar numa carta do protótipo vira a carta em 3D. Os valores abaixo saíram dele. O que é FATO foi medido ou fotografado; o que é HIPÓTESE está marcado e reunido na seção 12.

O protótipo usa o prefixo `--mm-` e as classes `.carta`, `.c-*`. No app, os valores vão para um bloco de tokens `--jogo-mem-*` no escopo da janela do jogo (sugestão: `#modal-jogo-memoria`), como manda o `TOKENS.md`. O nome da janela e das classes é decisão da F4.

## 1. Nome e conceito

**Nome do jogo:** Jogo da Memória (no menu e no relato). **Nome do mundo:** Clareira dos Vagalumes.

**Em uma frase:** anoiteceu na floresta da Trilha, as cartas estão espalhadas numa clareira, e cada par de cartas que valem o mesmo acende uma lanterna do varal, até a clareira inteira ficar acesa.

Imagens de referência:
- partida, tablet deitado: `img\clareira-partida-1280x800.png`
- partida, tablet em pé: `img\clareira-partida-800x1280.png`
- cartas de perto: `img\clareira-cartas.png`
- começo e fim: `img\clareira-inicio-1280x800.png`, `img\clareira-fim-1280x800.png`
- 12 pares: `img\clareira-12pares-1280x800.png`, `img\clareira-12pares-800x1280.png`, `img\clareira-12pares-1024x640.png`
- 3 pares: `img\clareira-3pares-1280x800.png`

## 2. O tema integrado à progressão

**O varal de lanternas é o placar, a barra de progresso e a história, num objeto só.**

- O varal atravessa o alto da tela, entre a copa da esquerda e a da direita. Tem exatamente uma lanterna por par da partida (3 a 12).
- Par achado: a próxima lanterna, da esquerda para a direita, acende. Ela acende com a **forma e a cor do papel de quem achou**, as mesmas da Trilha: redonda com tampa coral para o aluno, losango com tampa roxa para a professora, quadrada com tampa azul para o convidado. Sozinho, todas saem redondas e corais.
- Cada lanterna acesa derrama uma mancha de luz morna no chão, logo abaixo. A clareira vai clareando de verdade. Com todas acesas, a cena inteira fica mais quente (é o fim).
- Lanterna apagada é visível (papel cinza-azulado com frisos): a criança vê quanto falta. Tudo acaba, e o fim está à vista desde o começo.
- Não há prêmio, moeda, estrela nem nota. Nada é sorteado, nada se perde, nada depende de voltar amanhã. A recompensa informa o que a criança fez (quantas acendeu) e revela o mundo (a clareira acesa), como pede a régua da `nw-replayability`.
- Com dois jogadores o varal é um só: a clareira é dos dois. Quem achou mais se lê contando formas, sem tabela de comparação.

O que **não** entra: lanterna que apaga no erro, lanterna "especial" ou rara, contagem regressiva, sequência de acertos.

## 3. O companheiro: Lume, o vagalume

Desenho original em SVG, no `prototipo\temas.js`, função `lume(expr)`. Folha de expressões: `img\clareira-lume-expressoes.png`.

**Desenho.** Caixa de 120 x 130 unidades. Cabeça redonda cor de ameixa (`#5B4A8A`, queixo mais claro `#7C69B0`), contorno escuro `#241733` de 2,8 em toda a silhueta, olhos brancos grandes com pupila escura, duas antenas com ponta amarela, duas asas translúcidas azuladas, e o abdômen amarelo (`#FFD95A`) que é a lanterna dele, com um brilho em degradê por trás. Sem acessório que sugira gênero, idade ou nível.

**Onde mora.** Pousado num toco, no canto de baixo da coluna lateral (tablet deitado) ou à direita da faixa de cima (em pé). É do mesmo tamanho nos dois: cerca de 144 x 156 px a 1280 x 800.

**Expressões** (todas valem com menos movimento, porque são desenho, e não animação):

| expressão | quando | desenho |
|---|---|---|
| espera | quase o tempo todo | olhos abertos, sorriso pequeno |
| pensa | uma carta virada, esperando a segunda | olhos para cima e para o lado, boca reta |
| feliz | par achado (1,2 s) e fim | olhos em arco, boca aberta, brilho maior |
| curioso | as duas não combinaram | cabeça inclinada 9 graus, uma sobrancelha, boca em "o". Nunca triste, nunca rindo |

**Quando fala.** Uma voz por estado, e silêncio na maior parte do tempo. O balão é um papel creme com traço de tinta, ao lado dele, e nunca cobre a mesa. Todo texto do balão vai também para a região `aria-live`.

| momento | fala | regra |
|---|---|---|
| primeira partida no aparelho, ou toque no "?" | "Ache as duas cartas que valem a mesma coisa." | uma vez; depois some |
| vez de um aluno, depois de 8 s sem toque | "Sua vez. Pode virar qualquer uma." | no máximo uma vez por vez |
| 1º erro da partida | "Quase. Olhe bem as duas antes de virarem." | |
| 2º erro | "Ainda não. Guarde onde cada uma ficou." | |
| do 3º erro em diante | calado, só a expressão curiosa | a frase repetida gasta |
| 3 erros seguidos do mesmo aluno, com dica ligada | "Quer uma luz? Toque em mim." | no máximo duas vezes por partida |
| par achado | calado na maioria; em 1 a cada 3, uma destas: "Valem o mesmo.", "Fechou.", "Essa você guardou bem.", "Mais uma acesa." | elogia o que foi feito, nunca a pessoa |
| par achado depois de 2 ou mais erros com uma das duas cartas | "Agora foi. Você lembrou onde estava." | sempre fala: é a conquista mais ligada ao aprender |
| partida retomada | "Continuando de onde paramos." | |
| fim | "A clareira acendeu inteira. Foram vocês." (sozinho: "A clareira acendeu inteira. Foi você.") | |

Nunca diz: "Errou", "Que pena", "Você é inteligente", "Parabéns, campeão", nem cobra, chora ou tem saudade.

**A dica é a luz dele.** O Lume é um botão (alvo de 144 x 156 px, rótulo "Pedir uma luz ao Lume"). Só existe quando a professora deixou a dica ligada na partida.
- Com uma carta virada: ele voa até a mesa e acende um halo sobre **a fileira** (linha ou coluna, a que tiver menos cartas ocultas) onde está o par, por 1,6 s. Fala: "O par está nesta fileira."
- Sem carta virada: "Vire uma primeiro. Eu ajudo com a segunda."
- A dica não vira a carta e não conta como tentativa. Ela é contada no resumo da professora.

**Relação com a Trilha.** As fichas dos jogadores usam o boneco do ateliê ou os bichos da Trilha (raposa para aluno e convidado, coruja para a professora), com o pedestal na cor e na forma do papel e o nome escrito. A Pipa não aparece neste jogo: uma voz por tela.

## 4. A carta

Referência: `img\clareira-cartas.png` e as classes `.carta` no `prototipo\memoria-arte.css`.

| item | valor |
|---|---|
| proporção | 5 de largura por 6 de altura, sempre |
| canto | 16 px, levemente irregular como o papel da Trilha (`15px 18px 16px 19px`); 10 px no celular |
| borda | 3 px. Frente: tinta `#5A4433`. Verso: `#6B3F14` |
| espessura aparente | lombo de 6 px sob a carta (`box-shadow: 0 6px 0`), mais escuro que a face: `#C9B792` na frente, `#8F5A1C` no verso. Carta achada: 2 px (ela assenta no chão) |
| sombra no chão | uma elipse borrada sob a carta (`rgba(6,18,24,.55)`), estática; só a opacidade muda (35% na achada). Sem `filter` animado |
| textura | nenhuma na carta. O grão de papel é da cena, por baixo. A face é lisa para a matemática ler limpa |
| frente | creme `#FFFBF0`, tinta `#3B2A4A` |
| alvo de toque | a carta inteira |

### 4.1 O verso (todos idênticos, sem pista)

Papel de lanterna âmbar `#F2B04A`, um friso interno de 1,8 a 6,5% da borda, uma malha regular de folhinhas `#C97F1E` e, no centro, um medalhão escuro com uma centelha de quatro pontas creme sobre um halo amarelo.

Regras de integridade do verso:
- É **um desenho só**, o mesmo SVG em todas as cartas, simétrico em meia-volta.
- Não leva número, cor de assunto, marca de família, desgaste, mancha nem variação aleatória.
- A carta em repouso não tem inclinação própria. A inclinação só existe no estado "ainda não", e some quando a carta volta.
- A posição na grade vem do motor (`montarTabuleiro`), e a tela não reordena.

### 4.2 A tipografia da matemática

Letra: **Baloo 2**, peso 700, algarismos alinhados (`font-variant-numeric: lining-nums`), `line-height: 1`, sem quebra de linha. `cw` é a largura da carta.

| face | tamanho | regras |
|---|---|---|
| número, decimal, porcentagem (`56`, `0,75`, `50%`) | 0,30 × cw | vírgula decimal sem espaço; ponto de milhar a partir de 1.000, como o motor entrega (seção 0); `%` colado ao número |
| conta (`7 × 8`, `144 ÷ 12`) | 0,30 × cw, ou 1,75 × cw ÷ (número de caracteres) quando isso for menor | sinais de verdade: `×` (U+00D7), `÷` (U+00F7), `+`, `−` (U+2212). Cada sinal com 0,16 em de respiro de cada lado, peso 600, na tinta de apoio `#7A4A2A`. Nunca `x`, `*`, `/` nem hífen |
| fração empilhada (`3/8`) | 0,29 × cw | numerador sobre denominador, centrados; barra horizontal de `max(3px, 0,075em)` na cor do texto, da largura do maior dos dois mais 0,44 em; altura de linha 0,98. Nunca na forma `3/8` em linha |
| número misto | inteiro a 0,29 × cw, à esquerda da fração, com 0,12 em de vão | |
| grandeza com unidade curta (`60 min`, `1 h`, `1,5 kg`) | número a 0,30 × cw, ou 1,9 × cw ÷ (número de caracteres) quando isso for menor (`1.500 g`); unidade a 62% disso, na tinta de apoio, com 0,22 em de vão | |
| grandeza com unidade longa (`24 cubinhos`) | número a 0,30 × cw e a unidade embaixo, a 0,17 × cw | regra: unidade com mais de 4 letras desce para a segunda linha |
| nome (`Cilindro`, `Cone`) | 0,235 × cw; 0,17 × cw com mais de 9 letras | |
| problema curto (até 10 palavras) | 0,125 × cw, peso 700, altura de linha 1,08, com quebra de linha | é a menor letra do jogo: ver 4.3 |

### 4.3 O tamanho mínimo da letra

MEDIDO no protótipo (`ferramentas\fotografa.js` imprime a menor letra de cada foto):

| tela | pares | carta | número e conta | unidade longa e nome longo | problema curto |
|---|---|---|---|---|---|
| 1280 x 800 | 6 | 171 x 205 | 51 px | 29 px | 21 px |
| 1280 x 800 | 12 | 128 x 154 | 38 px (conta de 8 sinais: 28 px) | 22 px | **16 px** |
| 800 x 1280 | 12 | 119 x 143 | 36 px | 20 px | 15 px |
| 1024 x 640 | 12 | 96 x 115 | 29 px | 16 px | 12 px |

**Regra:** nenhuma matemática abaixo de 16 px com a carta virada. A 1280 x 800 com 12 pares o piso é exatamente 16 px, no problema curto. Abaixo de 128 px de carta (a 1280 x 800 com 8 e 10 pares, por 1 px; em pé com 9 e 12 pares; a 1024 x 640 de 8 pares em diante) vale a regra da **carta aberta que cresce** (seção 7.3): a carta virada na vez cresce até ter 150 px de largura, o que leva o problema curto a quase 19 px. A carta achada volta ao tamanho da grade; tocar nela a faz crescer de novo, junto com o par.

### 4.4 As figuras

Funções em `prototipo\figuras.js`. Um traço só para todas: caixa de 100 x 100 unidades, contorno de tinta `#3B2A4A` de 2,6 com juntas redondas, no máximo três tons por figura, sem degradê e sem sombra. A figura ocupa 74% da largura da carta.

| figura | como |
|---|---|
| pizza (`pizza(n, d)`) | prato creme `#F3E3C0`; `d` fatias iguais a partir do alto, no sentido do relógio; `n` pintadas de `#E4572E`, as outras em `#FFFBF0`. Toda fatia tem contorno, para dar para contar |
| barra (`barra(n, d)`) | `d` partes iguais lado a lado, `n` pintadas, mesmas cores |
| cubinhos (`cubos(a, b, c)`) | vista isométrica de 30 graus; todas as arestas de todos os cubinhos visíveis são desenhadas, para a criança poder contar; topo `#BFE6FF`, lado esquerdo `#5AA9E6`, lado direito `#2F6FB5`. No máximo 4 por aresta |
| sólidos (`solido(nome)`) | verde-menta em três tons (`#C9F2E3`, `#5CC9A7`, `#2E9C7C`); aresta escondida em tracejado fino. Prontos: cilindro, cubo, cone, pirâmide de base quadrada, esfera. Faltam o bloco retangular e o prisma de base triangular, no mesmo traço |
| planificação | faces em `#C9F2E3` com uma destacada em `#5CC9A7`; pronta a do cubo |
| relógio (`relogio(h, m)`) | mostrador creme, 12 marcas (as de 3 em 3 mais grossas), ponteiro das horas grosso de tinta, o dos minutos mais fino em `#C4472A` |

Cuidado de integridade: a cor da figura não pode combinar com o par dela nem com a família (todas as pizzas são da mesma cor, todos os blocos do mesmo azul).

### 4.5 Os estados

| estado | classe no protótipo | o que se vê |
|---|---|---|
| oculta | (nenhuma) | verso, lombo de 6 px, sombra cheia |
| tocada | `.tocada` | afunda 4 px e encolhe a 97%, em 90 ms. É a resposta ao toque, antes de virar |
| virada (na vez) | `.virada` e `.aberta` | frente creme, lombo de 6 px e um anel amarelo `#FFE27A` de 4 px a 7 px da borda: é a carta "em jogo" |
| achada | `.virada.achada` | frente mais quente `#FFF1C9`, borda dourada `#B98A2B`, lombo de 2 px, 95,5% do tamanho, sombra a 35%. No canto de cima, à direita, o **selo de quem achou**: a forma do papel na cor do papel (círculo coral, losango roxo, quadrado azul), com contorno de tinta e uma marca de tinta dentro. A matemática continua com o mesmo tamanho e contraste: a professora usa a carta achada para conversar |
| erro ("ainda não") | `.virada.erro` | a borda vira tracejada, lilás `#7C6BD6`, e as duas cartas inclinam 2 graus, uma para cada lado. Sem vermelho, sem X, sem tremer. Ver 7.5 |

## 5. A grade

A carta é sempre 5:6. A grade é a de maior carta que cabe na mesa, e fileira incompleta só vence quando deixa a carta pelo menos 22% maior. A tabela abaixo saiu de `ferramentas\tabela_grade.js`, que repete a conta do protótipo. Formato: colunas x linhas, carta em px, vão em px.

| pares | cartas | 1280 x 800 | 800 x 1280 | 1024 x 640 | celular 412 x 915 | celular 915 x 412 |
|---|---|---|---|---|---|---|
| 3 | 6 | 3 x 2, 264 x 317, vão 20 | 2 x 3, 246 x 295, vão 20 | 3 x 2, 197 x 236, vão 20 | 2 x 3, 176 x 211, vão 16 | 3 x 2, 123 x 148, vão 14 |
| 4 | 8 | 4 x 2, 212 x 254, vão 19 | 3 x 3, 236 x 283, vão 20 | 4 x 2, 167 x 200, vão 15 | 2 x 4, 130 x 156, vão 14 | 4 x 2, 123 x 148, vão 14 |
| 5 | 10 | 5 x 2, 169 x 203, vão 15 | 3 x 4, 180 x 216, vão 20 | 5 x 2, 133 x 160, vão 12 | 2 x 5, 103 x 124, vão 12 | 5 x 2, 124 x 149, vão 12 |
| 6 | 12 | 4 x 3, 171 x 205, vão 19 | 3 x 4, 180 x 216, vão 20 | 4 x 3, 129 x 155, vão 14 | 3 x 4, 122 x 146, vão 11 | 6 x 2, 114 x 137, vão 10 |
| 7 | 14 | 5 x 3, 169 x 203, vão 15 | 4 x 4, 175 x 210, vão 16 | 5 x 3, 130 x 156, vão 12 | 3 x 5, 104 x 125, vão 11 | 7 x 2, 96 x 115, vão 10 |
| 8 | 16 | 4 x 4, 127 x 152, vão 14 | 4 x 4, 175 x 210, vão 16 | 4 x 4, 96 x 115, vão 11 | 4 x 4, 89 x 107, vão 10 | 8 x 2, 83 x 100, vão 10 |
| 9 | 18 | 6 x 3, 140 x 168, vão 13 | 3 x 6, 119 x 143, vão 13 | 6 x 3, 110 x 132, vão 10 | 3 x 6, 85 x 102, vão 10 | 6 x 3, 80 x 96, vão 10 |
| 10 | 20 | 5 x 4, 127 x 152, vão 14 | 4 x 5, 144 x 173, vão 16 | 5 x 4, 96 x 115, vão 11 | 4 x 5, 89 x 107, vão 10 | 7 x 3, 80 x 96, vão 10 |
| 11 | 22 | 6 x 4, 128 x 154, vão 13 | 5 x 5, 139 x 167, vão 13 | 6 x 4, 96 x 115, vão 10 | 4 x 6, 85 x 102, vão 10 | 8 x 3, 80 x 96, vão 10 |
| 12 | 24 | 6 x 4, 128 x 154, vão 13 | 4 x 6, 119 x 143, vão 13 | 6 x 4, 96 x 115, vão 10 | 4 x 6, 85 x 102, vão 10 | 8 x 3, 80 x 96, vão 10 |

Com 5, 7 e 11 pares (e 10 no celular deitado) a última fileira fica incompleta: ela é alinhada à esquerda, como no protótipo. A grade é centralizada na mesa.

### 5.1 O lugar de cada coisa

**Tablet deitado (1280 x 800 e 1024 x 640).** Foto: `img\clareira-partida-1280x800.png`, `img\clareira-partida-1024x640.png`.
- **Faixa do alto, 96 px:** o botão de sair no canto esquerdo (22 px da borda), o varal de lanternas no meio (de x = 104 até a largura menos 262, pendurado em y = 12, com barriga de 18 px e as lanternas 30 px abaixo da curva), e à direita o som ("Som desligado", com rótulo) e a pausa. Sem título do jogo: o varal é a marca da tela.
- **Mesa:** de x = 30 até 22 px antes da coluna lateral; de y = 110 até 28 px da base.
- **Coluna lateral:** largura de 24,5% da tela, entre 250 e 320 px, a 8 px da direita. De cima para baixo: as fichas dos jogadores (a 26 px do topo da coluna), um vazio de propósito, o balão do Lume e o Lume no toco (o centro do toco a 86 px da base).

**Tablet em pé (800 x 1280).** Foto: `img\clareira-partida-800x1280.png`.
- A mesma faixa do alto, com o varal entre os botões.
- **Faixa do companheiro, 206 px:** as fichas à esquerda (300 px de largura), o balão no meio com o bico para a direita, o Lume no toco à direita.
- **Mesa:** de 26 px a 26 px das bordas, até 30 px da base.

**Celular** (o app só deixa jogar no tablet; isto existe para a tela não quebrar). Fotos: `img\clareira-12pares-celular-412x915.png`, `img\clareira-12pares-celular-915x412.png`.
- Faixa do alto de 78 px; o som perde o rótulo abaixo de 700 px de largura (o rótulo continua no `aria-label`).
- Fichas compactas (bicho, nome e número), sem a segunda linha. Lume a 80 px, sem toco.
- Em pé, as lanternas encolhem até 50% para caber entre os botões. PENDENTE: com 12 pares a 412 px o varal fica apertado; se um dia o celular puder jogar, o varal desce para a faixa do companheiro.

### 5.2 As fichas dos jogadores

Uma por jogador: o bicho ou o boneco no pedestal do papel, o nome, uma linha pequena ("é a sua vez", "espera a vez") e o número de pares achados. A ficha de quem joga é clara e cheia; a de quem espera é translúcida. Sozinho, só há uma ficha. Nunca há coroa, medalha, "vencendo" nem comparação além dos dois números.

### 5.3 Os botões

| botão | onde | tamanho | rótulo para o leitor de tela |
|---|---|---|---|
| sair | alto, à esquerda | 52 x 52 | "Sair do jogo". Sai sem perguntar: a partida fica guardada no aparelho e um aviso curto diz "Partida guardada." (desfazer em vez de confirmar) |
| som | alto, à direita | 174 x 52 com rótulo; 52 x 52 sem | "Som desligado. Toque para ligar." O som nasce desligado |
| pausa | alto, canto direito | 52 x 52 | "Pausar". Para o ambiente e o tempo da partida; as cartas ficam como estão |
| Lume (dica) | o próprio personagem | 144 x 156 | "Pedir uma luz ao Lume". Só quando a dica está ligada |

## 6. A cena (pintada em aquarela desde a F3b)

**Decisão de 10/12/2026 (F3b):** a coordenação pediu a pintura, e a pintura ficou melhor que o vetor. Lado a lado: `img\lado-a-lado-partida-1280x800.png`, `img\lado-a-lado-partida-800x1280.png`, `img\lado-a-lado-12pares-1280x800.png` e, em cinza, `img\lado-a-lado-cinza-1280x800.png`. As fotos da versão em vetor ficaram em `img\vetor\`. O vetor continua no protótipo com `fundo=vetor`, só para comparar.

### 6.1 Arquivos

| arquivo | tamanho | peso | uso |
|---|---|---|---|
| `arte\memoria-clareira-paisagem.webp` | 1280 x 800 | 105.610 bytes; 4,1 MB decodificada | tablet deitado (e celular deitado, cortada) |
| `arte\memoria-clareira-retrato.webp` | 800 x 1280 | 110.028 bytes; 4,1 MB decodificada | tablet em pé (e celular em pé, cortada) |

São duas pinturas parentes, e não gêmeas: cada uma foi pintada sobre o esboço da própria orientação. Entram em `arte/` no repositório e no cache do service worker. Só uma é decodificada por vez.

### 6.2 Camadas, de trás para a frente

1. **A pintura**, cobrindo a tela (`background-size: cover`, centrada). Ela traz o céu, os pinheiros de longe, os arbustos, os troncos de perto, os galhos do alto, os cogumelos, as samambaias e **o toco do Lume**. Não traz lanterna, carta, texto nem personagem.
2. **O véu** (CSS, nunca na pintura): um degradê radial centrado na mesa, com o raio igual à largura e à altura da grade, na cor `#081A22`, a 40% até 72% do raio e caindo a 20% na borda. Sem o véu o verso âmbar dá só 1,6 a 1,7:1 contra os pontos mais claros do musgo; com ele dá 3,2 a 3,4:1 (seção 10).
3. **A luz das lanternas acesas** no chão (elipse amarela, 60% da opacidade que tinha no vetor).
4. **Vagalumes do ambiente**, no máximo 6, só fora da mesa.
5. **O varal e as lanternas** (SVG).
6. **O Lume**, pousado no toco pintado.
7. As cartas, as fichas, o balão e os botões.

Saem da cena em vetor, porque a pintura já os traz: o céu, os pinheiros, a elipse do chão, os tufos, a moldura de troncos e copas, as samambaias, o toco e o grão de papel. Com isso **os dois filtros SVG deixam de existir**, e a hipótese 11 da seção 12 fica mais leve (ainda é para medir no aparelho).

### 6.3 Onde o Lume pousa

O topo do toco, em px da pintura: **(1130, 716)** na paisagem e **(692, 270)** no retrato. A tela converte esse ponto com a mesma conta do `cover` (escala = o maior entre largura da tela ÷ largura da pintura e altura da tela ÷ altura da pintura; a sobra é cortada por igual dos dois lados). No protótipo: `PINT.ponto` em `memoria-arte.js`. No celular o Lume não usa o toco, e a pintura cortada pode mostrar só parte dele.

### 6.4 Regras

- Nada em vetor decorativo por cima da pintura (folha, tufo, pedra): parece sujeira. Por cima dela só vai o que é jogo (cartas, varal, Lume, interface) e luz.
- A ficha de quem espera ganha fundo escuro próprio (`rgba(8,26,34,.62)`), para o texto claro não depender do que está pintado atrás.
- A pintura nunca se mexe. O que se mexe fica num SVG por cima.
- Nenhuma letra ou número dentro da pintura (conferido olhando as duas).
- Trocar a pintura exige refazer a medida do véu (`ferramentas\entrega_pintura.py`) e as fotos.

### 6.5 Aviso de IA

Os termos do modelo proíbem apresentar a pintura como inteiramente feita por humano. Este jogo leva, no pé da tela de começar, a mesma linha discreta que a D3 do `ROADMAP.md` recomenda para a Trilha: **"Cenário ilustrado com ajuda de IA."** Letra de apoio, 15 px, sem botão.

## 7. Game feel

Só `transform` e `opacity` animam. Todo toque responde em até 100 ms. Um toque pula qualquer animação, nunca a leitura. Curvas: `--jogo-curva-estalo: cubic-bezier(.3, 1.6, .5, 1)` e `--jogo-curva-sai: cubic-bezier(.2, .8, .2, 1)`, as da Trilha.

| # | momento | o que a criança entende | animação | som | com menos movimento |
|---|---|---|---|---|---|
| 7.1 | distribuir | "o jogo começou, as cartas são estas" | cada carta sai do toco do Lume até o lugar dela: translação mais escala de 0,6 a 1 e opacidade de 0 a 1, 260 ms, curva sai, uma a cada 45 ms (a cada 28 ms com mais de 16 cartas). Total: 755 ms com 12 cartas, 904 ms com 24. Teto de 1 s | `distribui`: um toque baixo por carta, no máximo 6 | todas aparecem juntas por opacidade, 200 ms |
| 7.2 | espiada inicial (se a professora ligou) | "olhe antes de começar" | as cartas viram em onda (30 ms entre uma e outra), ficam o tempo que o motor mandar e voltam em onda | `vira` uma vez na ida e `volta` uma vez na volta | viram e voltam por troca de face em 150 ms |
| 7.3 | tocar e virar | "esta é a carta que eu escolhi" | toque: afunda 4 px e encolhe a 97% em 90 ms. Virada: `rotateY` de 0 a 180 graus em 380 ms, `cubic-bezier(.45, .05, .3, 1)`, com `perspective: 900px` no botão; no meio do giro a carta sobe (escala 1,06) e pousa. Aberta na vez: anel amarelo. **Carta aberta que cresce:** se a carta tiver menos de 150 px de largura, a carta aberta cresce até 150 px (escala máxima 1,6), com a origem da transformação puxada para dentro da mesa, para não sair dela | `vira`: dois toques secos, 50 ms cada | a face troca por opacidade em 150 ms, sem giro; o anel aparece igual |
| 7.4 | acerto | "estas duas valem o mesmo, e eu acendi uma lanterna" | 0 a 140 ms: as duas cartas dão um estalo (escala 1 a 1,08 e volta, curva estalo). 140 a 440 ms: uma luz pequena sai do centro de cada carta e as duas **se encontram** no meio do caminho entre elas. 440 a 520 ms: viram uma luz só (escala 1 a 1,5 a 1). 520 a 900 ms: a luz voa em arco até a próxima lanterna (curva sai). 900 a 1.150 ms: a lanterna acende (a camada acesa vai de opacidade 0 a 1 em 250 ms, com estalo de escala 1,18) e a mancha de luz no chão aparece em 400 ms. As cartas assentam no estado achado entre 520 e 760 ms e ganham o selo. O Lume fica feliz por 1,2 s. **A vez não fica presa:** a partir de 520 ms a próxima carta já pode ser tocada | `acerto` no estalo (os dois tons da Trilha) e `lanterna` quando ela acende (sino de duas notas) | sem estalo e sem voo: as cartas trocam para o estado achado e a lanterna acende por opacidade em 200 ms |
| 7.5 | erro ("ainda não") | "estas não valem o mesmo; deu tempo de ler; nada se perdeu" | a segunda carta termina de virar (380 ms) e as duas ficam 200 ms paradas. Depois a borda vira tracejada lilás e cada uma inclina 2 graus para um lado (120 ms). O Lume fica curioso. **As cartas ficam à vista 2,4 s** (3,6 s se uma delas for um problema curto ou se a carta tiver menos de 128 px). Um toque em qualquer lugar da mesa devolve as duas na hora; no app, esse toque só esconde e nunca vira a carta tocada (seção 0). A volta: 300 ms cada, a segunda 60 ms depois da primeira. Nada treme, nada pisca, nada fica vermelho, nenhuma lanterna apaga, nenhum número diminui | `ainda`: um tom só, neutro e baixo (o da Trilha). Na volta, `volta` | sem inclinação: só a borda tracejada; a volta é por opacidade em 150 ms |
| 7.6 | troca de vez | "agora é a outra pessoa" | a ficha de quem joga fica cheia e a outra translúcida, por opacidade, 200 ms. Sem aviso que cobre a tela | silêncio | igual |
| 7.7 | dica | "o Lume mostrou onde procurar" | o Lume sai do toco e voa até a fileira (400 ms, curva sai); um halo amarelo cobre a fileira por 1,6 s (opacidade 0 a 35% em 200 ms, e some em 300 ms); o Lume volta | `dica`: duas notas baixas | o halo aparece e some por opacidade; o Lume não voa |
| 7.8 | fim | "acabou, e a clareira está acesa por causa de vocês" | a última lanterna acende como as outras. 300 ms de espera. As lanternas dão um estalo em onda, da esquerda para a direita (70 ms entre uma e outra). Uma luz sobe de cada carta, devagar, e some (1,6 s, opacidade e translação). O Lume fica feliz e fala. Só então a coluna lateral troca as fichas pelos botões do fim (seção 8). Total: 1,6 s. Sem confete: a festa deste mundo é luz | `chegada`: a fanfarra de seis notas da Trilha | as lanternas já estão acesas; o Lume fica feliz; os botões aparecem em 600 ms |
| 7.9 | ambiente | "é um lugar vivo, e calmo" | no máximo 6 vagalumes, só fora da mesa, cada um num vaivém de 7 a 11 s (translação de até 24 px e opacidade de 40 a 100%), com defasagem. O Lume respira (escala vertical até 1,025 em 3,2 s) e pisca a cada 5,2 s. Tudo para com as duas cartas do erro à vista, na pausa e com a aba oculta | silêncio: sem música e sem som em laço | os vagalumes somem; o Lume não respira nem pisca; as expressões continuam |

### 7.10 Orçamento

- Nada segura a vez por mais de 1,2 s, fora o tempo de leitura do erro, que é da criança e acaba no toque.
- No máximo 3 canais por evento: as cartas, um objeto do mundo (lanterna ou Lume) e um som.
- Sem partículas em laço, sem tremor, sem piscar. O estalo é um vai e volta só.

### 7.11 Sons

Sintetizados no aparelho, como os da Trilha (`SONS_DO_JOGO` e a função `nota(ctx, frequência, início, duração, onda, ganho)` no `app.js`). Desligados por padrão. O jogo inteiro se entende sem som. Os ganhos são HIPÓTESE, a calibrar no tablet a 50% de volume.

| som | quando | receita | duração | ganho de pico |
|---|---|---|---|---|
| `distribui` | cartas saindo do toco | até 6 toques senoidais, 700 Hz variando 4%, um a cada 90 ms | 30 ms cada | 0,02 |
| `vira` | carta vira | dois toques senoidais, 620 Hz e 930 Hz, com 45 ms entre eles | 50 ms cada | 0,03 |
| `volta` | carta volta | um toque senoidal de 500 Hz | 50 ms | 0,02 |
| `acerto` | par achado | **o mesmo da Trilha**: 660 Hz e 880 Hz, triangular | 290 ms | 0,08 |
| `lanterna` | a lanterna acende | sino de duas notas, 1.318 Hz e 1.760 Hz, senoidal (a receita do `segredo`) | 300 ms | 0,03 |
| `ainda` | não combinou | **o mesmo da Trilha no mundo**: um tom de 440 Hz, senoidal. Nunca dois tons descendo | 280 ms | 0,035 |
| `dica` | o Lume acende a fileira | 1.046 Hz e 1.318 Hz, senoidal | 240 ms | 0,025 |
| `toque` | botões | **o mesmo da Trilha** | 50 ms | 0,025 |
| `chegada` | fim | **o mesmo da Trilha**: a fanfarra de seis notas | cerca de 1,1 s | 0,07 |

## 8. O fim

Foto: `img\clareira-fim-1280x800.png`. Segue a decisão D4 do `docs\game-studio\ROADMAP.md`: o momento da criança vem primeiro e sem nota; o resumo da professora fica atrás de um toque dela.

### 8.1 O momento da criança (a própria tela da partida)

- Não abre janela. A mesa continua ali, com todos os pares à vista, e o varal inteiro aceso.
- O Lume, feliz, diz: "A clareira acendeu inteira. Foram vocês."
- As fichas trocam a segunda linha por "acendeu 4 lanternas". Não há "venceu", nota, estrela, porcentagem, tempo nem número de tentativas.
- **Os pares viram material de conversa:** tocar numa carta achada faz ela e o par dela crescerem lado a lado por 2 s (ou até outro toque), com o anel amarelo. É o momento em que a professora pergunta "por que estas duas valem o mesmo?".
- Se houve par achado depois de dois ou mais erros, o Lume acrescenta uma linha: "Você tinha errado esta e depois lembrou.", e o par pulsa uma vez. É a conquista mais ligada ao aprender, e é da criança.
- Dois botões na coluna lateral, sob as fichas: **"Jogar de novo"** (principal, tijolo `#C4472A` com texto branco, 60 px de altura) e **"Resumo da aula"** (discreto, só contorno, 48 px). Nenhum deles começa sozinho: não há próxima partida automática.

### 8.2 O resumo da professora (atrás do botão "Resumo da aula")

Uma folha de papel creme por cima da cena, no padrão dos painéis da Trilha no mundo. É dela: a criança pode estar ao lado, então o tom é de registro, e não de boletim.

- pares achados e tamanho do tabuleiro;
- tentativas (viradas de duas cartas) e duração;
- os temas trabalhados, com o nome dos botões que a professora marcou (no app desde `7a905f5`; a especificação pedia o nome do banco de tópicos, seção 0);
- **pares que pediram mais tentativas:** a lista dos pares com 2 ou mais erros, cada um desenhado em miniatura com as duas faces lado a lado e o número de tentativas; o título é "Para revisar", nunca "Onde errou";
- dicas pedidas;
- com dois jogadores, a divisão por jogador só aparece dentro deste resumo;
- botões: "Levar ao relato" (o caminho da Trilha) e "Fechar". No app: "Fechar sem pôr", "Só na nota minha", "Pôr no relato" e "Jogar de novo" (seção 0).

## 9. Tokens

Bloco de tokens no escopo da janela do jogo, todas as declarações com o prefixo `--jogo-mem-`, e as regras comuns usando `var(...)`. Valores do protótipo (lá com o prefixo `--mm-`).

### 9.1 Cor

| papel | token | valor | regra |
|---|---|---|---|
| véu sobre a pintura | `--jogo-mem-veu`, `--jogo-mem-veu-borda` | `rgba(8,26,34,.40)`, `rgba(8,26,34,.20)` | degradê radial na mesa; é o que garante o 3:1 do verso |
| céu (só na versão em vetor) | `--jogo-mem-ceu-1`, `-2`, `-3` | `#122B45`, `#17404D`, `#1D4A3B` | degradê vertical |
| árvores de longe | `--jogo-mem-longe-1`, `-2` | `#245A69`, `#1E4E5E` | mais claras que a moldura |
| chão da clareira | `--jogo-mem-chao`, `--jogo-mem-chao-beira` | `#366E4D`, `#2F6247` | o verso tem de dar 3:1 contra o centro |
| moldura de perto | `--jogo-mem-perto-1`, `-2`, `-3` | `#0D2231`, `#0F2A38`, `#153746` | o mais escuro da tela |
| lanterna apagada | `--jogo-mem-lanterna`, `--jogo-mem-lanterna-traco` | `#3C5A63`, `#0E1F2B` | visível, sem brilho |
| lanterna acesa | `--jogo-mem-luz`, `--jogo-mem-luz-miolo`, `--jogo-mem-luz-traco` | `#FFD95A`, `#FFF7D6`, `#6B3F14` | a tampa leva a cor do papel de quem achou |
| brilho e luz no chão | `--jogo-mem-brilho`, `--jogo-mem-poca` | `rgba(255,226,122,.75)`, `rgba(255,233,160,.30)` | degradê radial até transparente |
| verso | `--jogo-mem-verso`, `--jogo-mem-verso-borda`, `--jogo-mem-verso-lombo`, `--jogo-mem-verso-folha` | `#F2B04A`, `#6B3F14`, `#8F5A1C`, `#C97F1E` | idêntico em todas |
| frente | `--jogo-mem-face`, `--jogo-mem-face-borda`, `--jogo-mem-face-lombo` | `#FFFBF0`, `#5A4433`, `#C9B792` | |
| tinta da matemática | `--jogo-mem-tinta`, `--jogo-mem-tinta-apoio` | `#3B2A4A`, `#7A4A2A` | a de apoio é do sinal da conta e da unidade |
| carta achada | `--jogo-mem-achada`, `--jogo-mem-achada-borda` | `#FFF1C9`, `#B98A2B` | |
| ainda não | `--jogo-mem-ainda` | `#7C6BD6` | lilás; nunca vermelho |
| carta em jogo e dica | `--jogo-mem-foco` | `#FFE27A` | anel e halo |
| sombra da carta | `--jogo-mem-sombra` | `rgba(6,18,24,.55)` | |
| botões do alto, balão, ficha da vez | `--jogo-mem-papel`, `--jogo-mem-papel-traco`, `--jogo-mem-papel-lombo` | `#FBF4E2` (balão `#FFFCF4`), `#5A4433`, `#2A1C12` | os mesmos papéis do mundo da Trilha |
| ficha de quem espera | `--jogo-mem-ficha`, `--jogo-mem-ficha-borda`, `--jogo-mem-texto-claro` | `rgba(8,26,34,.62)`, `rgba(255,246,224,.45)`, `#FFF6E0` | fundo escuro próprio, sobre a pintura |
| ação principal | reusar `--jogo-coral-mundo`, `--jogo-coral-mundo-sombra` | `#C4472A`, `#7E2A16` | o botão do fim |
| papel do jogador | reusar `CORES_DOS_PAPEIS` do `app.js` | coral, roxo, azul | selo, tampa da lanterna, pedestal |
| Lume | `--jogo-mem-lume`, `--jogo-mem-lume-claro`, `--jogo-mem-lume-luz`, `--jogo-mem-lume-traco`, `--jogo-mem-lume-asa` | `#5B4A8A`, `#7C69B0`, `#FFD95A`, `#241733`, `#CFE9FF` a 55% | |
| toco | reusar `--jogo-madeira`, `--jogo-madeira-2` | | |
| figuras | `--jogo-mem-fig-pintada`, `--jogo-mem-fig-vazia`, `--jogo-mem-fig-prato`, `--jogo-mem-cubo-1`, `-2`, `-3`, `--jogo-mem-solido-1`, `-2`, `-3` | `#E4572E`, `#FFFBF0`, `#F3E3C0`, `#BFE6FF`, `#5AA9E6`, `#2F6FB5`, `#C9F2E3`, `#5CC9A7`, `#2E9C7C` | |

### 9.2 Movimento

| token | valor | uso |
|---|---|---|
| resposta ao toque | 90 ms | a carta afunda |
| `--jogo-mem-mov-vira` | 380 ms, `cubic-bezier(.45, .05, .3, 1)` | virar |
| `--jogo-mem-mov-volta` | 300 ms, a segunda carta 60 ms depois | voltar |
| `--jogo-mem-mov-estalo` | 140 ms, `--jogo-curva-estalo` | acerto nas cartas |
| `MEM_MOV_ENCONTRO` | 300 ms | as duas luzes se encontram |
| `MEM_MOV_VOO` | 380 ms, `--jogo-curva-sai` | a luz vai à lanterna |
| `MEM_MOV_ACENDE` | 250 ms a lanterna, 400 ms a luz no chão | |
| `MEM_MOV_DISTRIBUI` | 260 ms por carta, 45 ms entre cartas (28 ms acima de 16 cartas), teto de 1 s | |
| `MEM_LER_ERRO` | 2.400 ms; 3.600 ms com problema curto ou carta menor que 128 px | as duas cartas à vista |
| `MEM_PAUSA_ERRO` | 200 ms | antes de marcar o "ainda não" |
| `MEM_MOV_DICA` | voo de 400 ms, halo de 1,6 s | |
| `MEM_MOV_FESTA` | 1,6 s (600 ms com menos movimento) | fim |
| `MEM_CONVITE` | 8 s sem toque na vez de um aluno | o Lume convida uma vez |
| perspectiva | 900 px | no botão da carta |
| respira e pisca | 3,2 s e 5,2 s | Lume, os tempos da Trilha |
| troca de face com menos movimento | 150 ms, só opacidade | |

## 10. Acessibilidade

**Contraste** (MEDIDO por `ferramentas\contraste.js`, luminância relativa do WCAG; saída completa em `ferramentas\contraste-saida.txt`. As linhas "contra o chão pintado" foram medidas na própria pintura entregue por `ferramentas\entrega_pintura.py`, saída em `arte\medida-da-entrega.txt`; o balão e a ficha da vez são opacos e não dependem da pintura). Não é declaração de conformidade integral: são os pares que carregam sentido.

| par | razão | alvo |
|---|---|---|
| matemática na carta | 12,57:1 | 4,5 |
| matemática na carta achada | 11,56:1 | 4,5 |
| sinal da conta e unidade na carta (e na achada) | 7,15:1 (6,58:1) | 4,5 |
| verso contra o chão pintado, com o véu a 40%: no ponto mais claro do miolo (2% mais claros) e na mediana | paisagem 3,37:1 e 4,13:1; retrato 3,24:1 e 3,70:1. Sem o véu: 1,71:1 e 1,62:1 no ponto mais claro | 3 |
| frente contra o chão pintado, com o véu, no ponto mais claro | paisagem 6,17:1; retrato 5,94:1 | 3 |
| borda do "ainda não" contra a carta | 4,12:1 | 3 |
| anel da carta em jogo contra o chão pintado, com o véu, no ponto mais claro | paisagem 4,98:1; retrato 4,80:1 | 3 |
| selo da professora contra a carta achada | 3,40:1 | 3 |
| selo do aluno contra a carta achada | 2,28:1, por isso todo selo tem contorno de tinta a 8,09:1 | 3 pelo contorno |
| marca dentro do selo (aluno e professora) | 6,17:1 e 4,15:1 | 3 |
| texto do balão; ficha da vez; ficha de quem espera | 12,67:1; 11,84:1; a de quem espera tem fundo escuro próprio sobre a pintura (texto `#FFF6E0` sobre `#081A22` a 62%: acima de 10:1 mesmo sobre o ponto mais claro da pintura, por conta, e não por medida na foto) | 4,5 |
| lanterna acesa contra o céu | 10,52:1 | 3 |
| botão principal do fim | 4,90:1 | 4,5 |
| pizza pintada contra a não pintada | 3,56:1, e toda fatia tem contorno | 3 |

**Nunca só cor.** Achada: cor, tamanho, lombo e selo. Quem achou: cor e forma. Ainda não: cor, traço tracejado e inclinação. Lanterna acesa: cor, brilho e forma. A prova do cinza está em `img\clareira-partida-cinza-1280x800.png`.

**Toque.** A menor carta nas medidas de tablet tem 96 x 115 px (12 pares a 1024 x 640), com vão de 10 px. No celular, 80 x 96 px. Todo botão tem 52 px ou mais. O mínimo de 44 px é respeitado em todas as linhas da tabela da seção 5.

**Leitor de tela.**
- A mesa é uma grade (`role="grid"`), e cada carta é um botão com a posição no rótulo.
- Oculta: "Carta para baixo, linha 2, coluna 3."
- Virada: "Carta virada: 3 sobre 8." A fração se lê "3 sobre 8", a conta "7 vezes 8" e "144 dividido por 12", a porcentagem "50 por cento", a grandeza por extenso ("60 minutos", "1 hora", "1 vírgula 5 quilo"). A figura diz o que mostra: "Pizza com 3 de 8 fatias pintadas", "Bloco de cubinhos: 2 por 3 por 4", "Desenho de um sólido" (sem dizer o nome, que é a resposta do par).
- Achada: "Par achado por Ana: 3 sobre 8."
- Uma região `aria-live="polite"` anuncia o que aconteceu: "Não combinou: 1 sobre 2 e 60 minutos. As cartas voltam." e "Par achado. Lanterna 3 de 6 acesa." O texto do balão do Lume também vai para ela.
- O varal tem um rótulo só: "3 de 6 lanternas acesas."
- O rótulo vem do motor (as faces são descritivas), e não do desenho: a função `face` do `prototipo\figuras.js` mostra a forma.

**Teclado e foco.** Setas andam pela grade; Enter ou espaço vira; o foco é um anel de 4 px no amarelo do foco, o mesmo da carta em jogo, com 4,8:1 ou mais contra o chão pintado.

**Menos movimento.** `prefers-reduced-motion` e a opção da partida valem igual: a coluna "com menos movimento" da seção 7. O resultado da partida é o mesmo.

**Letra do aparelho a 130%.** As fichas, o balão e os botões têm de passar na trava de transbordo. A matemática das cartas é dimensionada pela largura da carta, e não pela letra do aparelho: fica como está.

## 11. Assets e licença

| asset | arquivo | origem e ferramenta | licença | peso | SHA-256 |
|---|---|---|---|---|---|
| cenário da Clareira, paisagem | `arte\memoria-clareira-paisagem.webp` (1280 x 800) | gerado por IA em 10/12/2026: Cloudflare Workers AI, modelo `@cf/black-forest-labs/flux-2-klein-4b`, com o esboço `arte\esbocos\clareira-p4.png` como única referência e o prompt de edição `ferramentas\prompts\clareira_noite_paisagem_final.txt`; escolhido entre 6 candidatos; convertido para WebP qualidade 80. Registro da chamada em `arte\registro.jsonl`, linha `clareira_p_f.png` | a do cenário da Trilha no `ASSET_MANIFEST.md`: modelo Apache 2.0, lida lá em 02/12/2026 e **não relida nesta rodada**; o Workers AI trata a saída como conteúdo do cliente; os termos proíbem apresentar a saída como inteiramente feita por humano. Protegibilidade por direito autoral: decisão do dono, como na Trilha | 105.610 bytes | `80e48553457e9918db4724bcf7fa08325b148b4b29fd596ceb0391c61a8f158c` |
| o bruto da paisagem | `arte\brutos\clareira_p_f.png` (fora do commit) | idem, antes da conversão | idem | 784.056 bytes | `cfc9d6041e4a9aca8d3ce742d32e727bea30e9c4a59bcdad0e6fe0bbc78edbc9` |
| cenário da Clareira, retrato | `arte\memoria-clareira-retrato.webp` (800 x 1280) | idem, com o esboço `arte\esbocos\clareira-r4.png` e o prompt `ferramentas\prompts\clareira_noite_retrato.txt`; escolhido entre 2 candidatos; linha `clareira_r_b.png` do registro | idem | 110.028 bytes | `47c0d1a442fdf2d4e154b0b4fa48eb8f1d34b86e094b5fa58d5f2f1d6a1690a5` |
| o bruto do retrato | `arte\brutos\clareira_r_b.png` (fora do commit) | idem | idem | 780.656 bytes | `be5fb71228e2e68834d544918997bc355a501030723654d296afea865b3712c7` |
| esboços que guiam a pintura | `ferramentas\esboco_clareira.py` gera `clareira-p4.png` e `clareira-r4.png` (versão 4) | desenhados por script, sem IA | do projeto | | |
| varal, lanternas, verso, selo, figuras | SVG no próprio protótipo | desenhados no código | do projeto | sem arquivo | |
| Lume | SVG no próprio protótipo | desenho original | do projeto | sem arquivo | |
| raposa e coruja das fichas | `BICHOS_DO_MUNDO` no `app.js` | os bichos da Trilha | do projeto | sem arquivo | |
| letras Baloo 2 e Nunito | `letras\` | as do app | OFL 1.1 | | |
| sons | Web Audio | sintetizados no aparelho | sem arquivo | | |

**Custo da pintura (MEDIDO, soma do cabeçalho `cf-ai-neurons` no `arte\registro.jsonl`):** 8 chamadas, todas com HTTP 200, 887,08 neurons no total (109,55 por imagem com uma referência; 114,89 com duas), dentro da franquia grátis do dia. Nenhum 429.

**Gerados e não usados** (ficam em `arte\brutos\` como registro): `clareira_p_a.png` (com a pintura da Trilha como segunda referência: linda, e ignorou a composição), `clareira_p_b.png` (composição certa, clara demais), `clareira_p_c.png` (copiou as bolhas do esboço), `clareira_p_d.png` (pôs uma árvore grande na coluna das fichas), `clareira_p_e.png` (boa; ficou como reserva: tem galhos que descem sobre a mesa), `clareira_r_a.png` (mudou o toco de lugar).

**O que se aprendeu com a pintura** (para a skill `nw-game-art-direction`):
- A pintura da Trilha como segunda imagem de referência fez o modelo reimaginar a cena inteira. O estilo veio melhor por escrito, com o esboço como única referência.
- O esboço chapado demais é copiado ao pé da letra (as bolhas viram bolhas). O que funcionou: chão com luz suave sem borda dura, moitas em tufos e uma fileira de arbustos ao pé dos pinheiros.
- Dizer no prompt o que cada forma do esboço vira e, no retrato, dizer onde o toco NÃO está.

Nenhum personagem ou marca de terceiros. A pintura da Trilha (`arte\referencia\estilo-trilha.jpg`) só foi enviada ao modelo em duas tentativas descartadas. Ao entrar no app, lançar estas linhas no `docs\game-studio\design-system\ASSET_MANIFEST.md`.

## 12. O que é hipótese e depende do playtest

Nada disto foi visto por um aluno. Cada linha diz o que observar.

| # | hipótese | o que observar na aula |
|---|---|---|
| 1 | Um menino de 10 anos não acha a Clareira e o Lume "de criança pequena" | a reação na primeira tela; se ele comenta o vagalume; se pede outro tema |
| 2 | Acender lanternas dá vontade de terminar, mesmo sendo mais calmo que um gol | se ele olha para o varal depois de um par; se conta quantas faltam |
| 3 | 2,4 s (3,6 s nos problemas) dá para ler as duas cartas do erro sem arrastar a partida | se ele toca antes para dispensar; se a professora pede mais tempo para conversar |
| 4 | Tocar numa carta oculta durante o erro deve devolver as duas e já virar a tocada | se isso causa virada sem querer |
| 5 | A carta aberta que cresce resolve a leitura com 10 a 12 pares | se ele aproxima o rosto do tablet; se confunde a carta crescida com outra coisa |
| 6 | O placar por lanternas (formas) basta, sem destaque de quem tem mais | se a criança compara; se a professora sente falta de um "quem ganhou" |
| 7 | A dica por fileira ajuda sem entregar | se ele pede dica toda vez; se a professora prefere desligar |
| 8 | O Lume calado do 3º erro em diante é melhor que frase a cada erro | se a criança olha para ele; se a professora repete a frase por ele |
| 9 | Tocar no par achado, no fim, vira conversa de matemática | se a professora usa; quanto tempo ficam nisso |
| 10 | O verso âmbar não cansa nem ofusca num tablet com brilho alto, numa sala clara, e o véu de 40% não apaga a pintura | a cena é escura: conferir reflexo e brilho no aparelho real; se o miolo parecer um buraco preto, baixar o véu e clarear o verso |
| 11 | A cena pintada (uma imagem de 4,1 MB decodificada, sem filtro SVG) mantém 16,7 ms de quadro no tablet durante a virada e o voo da luz | medir no aparelho com a ferramenta da Trilha, durante a animação |
| 12 | Os ganhos dos sons servem a 50% de volume | ouvir no tablet |
| 13 | Do 6º ano em diante (visual do meio) o mesmo mundo serve sem o rosto do Lume: ele vira só um ponto de luz, e as frases ficam | não foi desenhado; decidir depois do primeiro playtest |
| 14 | A Jogada Ensaiada como segundo tema, escolhido pela criança, aumenta a vontade de jogar de novo | perguntar ao primeiro aluno qual dos dois ele escolheria (as imagens estão em `img\`) |

## 13. Para o executor: o que copiar e o que não copiar do protótipo

- **Copiar:** as funções de desenho (`Figuras.*`, `lume`, `lanterna`, o verso, o selo), de `cenaClareira` só o ramo da pintura (luz, vagalumes e varal), a função `grade`, a conta do `cover` (`PINT.ponto`), o véu, os valores de cor e as medidas.
- **Não copiar:** o posicionamento absoluto em px calculado uma vez (no app, recalcular ao girar e ao mudar de tamanho); o estado fixo da foto; o prefixo `--mm-`; as cores literais fora do bloco de tokens.
- O protótipo vira a carta com uma curva que passa do ponto (`cubic-bezier(.3, 1.25, .5, 1)`, 420 ms). **Vale a desta especificação** (380 ms, `cubic-bezier(.45, .05, .3, 1)`, com a subida de escala no meio): passar do ponto num giro em Y mostra o verso espelhado por um instante.
- Os temas Jogada Ensaiada e Bicho Secreto ficam no protótipo só como registro da comparação.
- Antes de implementar o game feel, peça a crítica cega da tabela da seção 7, como manda a receita da `nw-game-feel`.
