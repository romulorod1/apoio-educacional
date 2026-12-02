# 02. Diagnóstico: por que o tabuleiro confunde

Base: os prints reais do antes (`evidence/before/`), vistos em tamanho real, em miniatura (metade) e em cinza (`evidence/comparisons/*-cinza.png`), mais a leitura do código que gera cada elemento. Visual principal analisado: o lúdico (2º ao 5º ano), que é o que a professora usa com as crianças menores; o do meio e o sóbrio foram conferidos nos mesmos estados.

O print anotado é `evidence/before/B03-tablet-deitado-ludico-anotado.png`.

## A queixa, confrontada com a tela

| queixa da professora | confirmado? | onde se vê |
|---|---|---|
| tabuleiro confuso | sim | o peão não fica na casa (ISSUE-01) e o sentido não aparece (ISSUE-02) |
| elementos visuais demais | sim, mas o problema é peso igual e não só quantidade | 28 casas de cor cheia (ISSUE-04), pontes com água, corrimão e postes (ISSUE-05), quatro cartões no painel (ISSUE-07) |
| componentes colocados isolados | sim | as casas são botões soltos com sombra, sem caminho visível entre elas (ISSUE-03); a meta flutua no miolo (ISSUE-06) |
| o circuito fechado não se comunica | sim | sem estrada contínua, sem seta, e as pontes cruzam o miolo e parecem o caminho principal (ISSUE-02, 03, 05) |

A hipótese do dono (competição entre elementos e falta de hierarquia) se confirmou. Além dela apareceram dois problemas que não são de "excesso": a posição ambígua do peão (ISSUE-01) e o peão da mesma cor da casa (parte do ISSUE-04).

## Classificação dos elementos (antes)

| elemento | categoria | decisão |
|---|---|---|
| peão do jogador da vez, vez no painel, botão Rolar e dado | primário | evidenciar |
| casa de destino acesa e números do passo | primário (contextual ao dado) | manter |
| casas e seus símbolos | secundário permanente | baixar o peso (cor clara, símbolo forte) |
| estrada, sentido, largada | secundário permanente | criar ou reforçar: é a estrutura |
| meta e "passou pela largada" | secundário | juntar à largada |
| placar (volta, casa, barras) | secundário | manter no painel |
| regra "acertou anda, errou fica" | contextual | mostrar só com o dado parado |
| pontes | contextual (só importam no atalho) | calmas, acendem na vez delas |
| legenda | secundário de consulta | sem caixa, cor de apoio |
| água, corrimão, postes da ponte; sombra de botão nas casas | decorativo que compete | tirar |
| balão da Pipa repetindo o cartão "Tirou" | redundante | registrado, não mudado (ISSUE-09) |

## Problemas (ISSUE-XX)

| ID | estado | região | sintoma | impacto na criança | causa provável (no código) | hipótese alternativa | sev. | proposta | validação | confiança |
|---|---|---|---|---|---|---|---|---|---|---|
| ISSUE-01 | B02, B03, B06, B07 | peões | o peão fica do lado de dentro, a 78 px do centro da casa; perto de ponte, desvia mais 46 px de lado; dois peões ficam entre duas casas | "onde estou?" sem resposta direta; em B07 os peões da casa 18 parecem estar na 17 | `ancoraNoCircuito` com `AFASTA_DO_PEAO` e `DESVIO_DA_PONTE`; a ponta do peão é a única pista | a ponta basta para adultos; criança pequena não lê a ponta | P1 | peão EM CIMA da casa, centrado; dois na mesma casa ficam menores lado a lado dentro dela | print B02, B07; prova da ponte | alta |
| ISSUE-02 | B01 | largada e cantos | nenhuma seta; da largada (canto) dá para ir para cima ou para a direita | "para onde vou?" depende de explicação | não existe marcador de sentido no SVG | os números do passo mostram o sentido depois de rolar | P1 | seta pequena na estrada entre cada duas casas | print B01; teste com a professora | alta |
| ISSUE-03 | todos | o anel de casas | casas com sombra de botão e espaço entre elas; o caminho de fundo (`jt-t-caminho`, 58 px, `#F2DDA9`) fica quase todo coberto e tem contraste 1,23:1 com o fundo | as casas parecem botões soltos para tocar (e não se tocam) | `desenhoDaCasa` desenha `jt-t-sombra`; o caminho é mais estreito que a casa | | P1 | estrada contínua mais larga que a casa (borda e leito), casa chapada sem sombra | print em miniatura e em cinza | alta |
| ISSUE-04 | todos (lúdico) | casas | 7 matizes de cor cheia com o mesmo peso nas 28 casas; o peão da aluna é coral como a casa de Frações (contraste 1,0:1) e o da Nath é roxo como o desafio (1,86:1) | nada se destaca; o peão some na casa da mesma cor | tokens `--jogo-a0..a3`, `--jogo-desafio`, `--jogo-atalho` cheios no lúdico | as cores ajudam a decorar o assunto | P1 | casa em tom claro e o símbolo em cor forte (contraste do símbolo 3,5:1 ou mais); o peão é o mais saturado do tabuleiro, com contorno escuro | cálculo de contraste; print em cinza | alta |
| ISSUE-05 | todos | miolo | duas pontes largas (40 px) com água, corrimão, postes e setas, atravessando o miolo na diagonal | parecem o caminho principal; competem com o dado | `desenhoDaPonte` | as crianças podem gostar da ponte | P1 | ponte calma (tábuas, 26 px, meio apagada) que acende quando o dado cai no atalho | print B03 e B06 | média |
| ISSUE-06 | todos | miolo | o cartão "Meta: 2 voltas" flutua a 66% da largura, sem relação com nada | a meta não se liga à largada, de onde se contam as voltas | posição fixa em `tabuleiroDoCircuito` | | P2 | a meta ao lado da largada, no canto de dentro sem ponte | print B01 | média |
| ISSUE-07 | todos | painel | quatro cartões sempre visíveis com o mesmo peso (vez, regra, placar, balão) | a criança não sabe onde olhar | `desenharLadoDoCircuito` desenha a regra sempre | a regra fixa ajuda a lembrar | P2 | a regra só aparece com o dado parado, junto do Abrir a carta | print B02 e B03 | média |
| ISSUE-08 | todos | legenda | caixa branca de pílula larga que quebra em duas linhas e concorre com a fileira de baixo | mais um bloco de mesmo peso | `.jt-legenda` com fundo de papel | | P2 | legenda sem caixa, cor de apoio, miniatura menor | print | média |
| ISSUE-09 | B03 | painel | o balão da Pipa repete o "Tirou 5! Vai para..." do cartão | texto em dobro | `fraseDoCircuito` é também a linha de status para leitor de tela | o balão é a voz da Pipa | P2 | não mudado: mexer no balão mexe na linha de status que as provas leem; fica no backlog | | média |
| ISSUE-10 | B01 a 1024 x 640 | pé do painel | o balão da Pipa sai cortado embaixo | perde a instrução | painel mais alto que a tela pequena (os quatro cartões) | | P2 | consequência do ISSUE-07 | print B01 pequeno | alta |
| ISSUE-11 | B05 | painel | com movimento reduzido, o "o que aconteceu" some: o balão já diz a vez do próximo | Q5 do objetivo fica sem resposta | o cartão de festa só vive durante a animação | | P2 | não mudado nesta rodada; proposta no backlog (linha "última jogada" no placar) | | média |
| ISSUE-12 | retomada | pé da tela | o aviso "A partida ficou guardada" cobre a fileira de baixo ao retomar | casas encobertas por alguns segundos | aviso geral do app (`#aviso`), fora do tabuleiro | | P3 | fora do escopo do tabuleiro; registrado | | alta |
| ISSUE-13 | todos | ação | duas formas de rolar (o dado no meio e o botão Rolar) | | decisão do J4: o dado é o alvo grande para a criança, o botão é a alternativa acessível | | obs. | mantido de propósito | | alta |

## O que NÃO é problema de layout (registrado à parte)

- A regra tem muitas peças para o 2º ano (5 tipos de casa, ponte, surpresa da largada, desafio em dobro, a professora atrás). A tela não esconde isso; é decisão pedagógica. A professora pode escolher "só o prêmio" na janela de começar.
- A carta aberta cobre o tabuleiro inteiro por desenho (é o evento modal da camada 7). Não foi tratado como defeito.
