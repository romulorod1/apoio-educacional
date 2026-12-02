# 04. Especificação do redesenho (direção A, estrada contínua)

Unidade: a coordenada do `viewBox` do SVG do circuito. Deitado: 9 x 7 casas, `larg = 1044`, `alt = 820`. Em pé: 7 x 9, `larg = 820`, `alt = 1044`. O SVG escala com `preserveAspectRatio="xMidYMid meet"` dentro da mesa. Unidade lógica: a casa (0 a 27, `centroDaCasa(i, g)`); unidade visual: 112 de passo, 88 de lado de casa, 104 de estrada.

## Camadas (da menos para a mais saliente), na ordem do SVG

| # | camada | elemento | classe |
|---|---|---|---|
| 0 | fundo | o fundo da janela (token `--jogo-fundo`) | |
| 1 | decoração | nenhuma no tabuleiro (decisão: o miolo é respiro) | |
| 2 | estrada | retângulo de cantos 40 passando pelo centro das casas: borda (114) e leito (104) | `jt-t-estrada-borda`, `jt-t-estrada` |
| 2 | sentido | seta de 8,5 x 15 no meio de cada vão, girada para a casa seguinte | `jt-setas` > `jt-t-seta` |
| 2 | atalhos | ponte de tábuas (26 de largura, tábuas tracejadas), 2 setas de 16 x 22, opacidade 0,8; 1 quando o dado cai no atalho | `jt-ponte[data-de]`, `jt-ponte-acesa` |
| 3 | casas | quadrado 88, raio 22, chapado (sem sombra), símbolo no centro | `jt-casa[data-casa][data-tipo]` |
| 3 | marcos | meta (300 x 92) no canto de dentro ao lado da largada | `#jt-meta` |
| 3 | ação | o dado (110) num anel de raio 84, no centro exato; "Toque no dado" só no lúdico e só quando rolar é a ação (some com o dado parado) | `#jt-dado`, `#jt-toque` |
| 4 | peões | círculo 31 com anel de 7 na cor do jogador, contorno escuro de 2,5 em raio 35,5, sombra elíptica e, na vez, um anel de raio 46 (traço 6) na cor do jogador; EM CIMA da casa | `jt-peao`, `jt-da-vez` |
| 5 | movimento | casa de destino acesa na cor de quem anda (quadrado de 112, preenchimento 0,28 e traço de 6) e o número de cada passo | `jt-acesa`, `#jt-contagem` |
| 6 | HUD | painel à direita (deitado) ou embaixo (em pé), fora do tabuleiro | `#jt-lado` |
| 7 | evento | a carta (véu e cartão) | `#jt-camada` |
| 8 | retorno | festa, duelo, ajuda no painel; confete | |

## Regras do circuito

- Cada casa visual = uma posição lógica: o `data-casa` é o índice; nada mudou em `centroDaCasa`.
- O peão fica no centro da casa da sua posição (`ancoraNoCircuito` devolve o centro e o sentido da estrada ali). Dois na mesma casa: escala 0,72 e desvio de 17 para cada lado no sentido da estrada; três: escala 0,58 e desvio de 26. A conta mora em `lugarNoCircuito`, que o repouso e o último pulo da animação usam igual (o peão não muda de tamanho aos saltos). O peão da vez vai para cima dos outros.
- A ponte sai da borda de dentro da casa (`curvaDaPonte`, inalterada), então o peão no centro nunca encosta no tabuleiro da ponte (prova 5 do circuito).
- A volta se reconhece pela largada (bloco escuro, único) e pela meta ao lado dela; as setas fecham o anel sem numerar casa nenhuma.
- Número de casas, tipos, ordem, pontes, eventos, voltas e aleatoriedade: inalterados. O motor (`jogos.js`) não foi tocado.

## Painel

- Estado "vez": cartão da vez (figura grande e nome), botão Rolar o dado, placar (volta e casa, barras por volta, cartas no monte), balão (com a Pipa no lúdico).
- Estado "dado parado": cartão "Tirou N! Vai para..." com o Abrir a carta (ou a ação da casa), e LOGO ABAIXO a regra do que a casa vale: assunto e chegada "anda o dado e mais 1", desafio "anda o dobro", atalho "cruza a ponte", duelo "quem acertar anda 1"; e "Errou: fica na casa, não volta". Sorte, descanso e largada não têm carta e não mostram a regra. Antes a regra ficava fixa, sempre com o texto do assunto.
- Festa, ajuda e duelo: inalterados.

## Componentes e estados

| componente | estados |
|---|---|
| casa | normal; acesa (destino); com peão em cima (o peão cobre o símbolo: a casa já foi resolvida) |
| ponte | calma (0,55); acesa (1) com o dado no atalho |
| peão | parado; da vez (halo); dividindo casa (menor); pulando (animação, só `transform`); movimento reduzido (vai direto) |
| dado | repouso frontal; girando (cubo); pousou (raios); foco (anel mais grosso) |
| botão Rolar | ligado; desligado durante animação, carta ou retorno |
| legenda | sempre visível, sem caixa |

## Tokens (os novos e os que mudaram; o resto em `design-system/TOKENS.md`)

| token | lúdico | do meio | sóbrio |
|---|---|---|---|
| `--jogo-estrada` | `#EFD8A4` | `#E6DFCF` | `#22324A` |
| `--jogo-estrada-borda` | `#CFA85A` | `#CFC5AE` | `#3A4F69` |
| `--jogo-seta` | `#9A7428` (3,07:1 no leito) | `#847961` (3,24:1) | `#9FB0C4` (5,84:1) |
| `--jogo-peao-sombra` | `rgba(59,42,74,.2)` | `rgba(30,37,48,.16)` | `rgba(0,0,0,.45)` |
| `--jogo-a0..a3` (fundo da casa de assunto) | tons claros `#FFE6DD`, `#DFEEFF`, `#DAF5EA`, `#FDE3EE` (antes cheios) | sem mudança | sem mudança |
| `--jogo-a0..a3-forma` | `#D94A26`, `#1F7AD6`, `#138A63`, `#D03A78` (3,5:1 ou mais na casa) | sem mudança | sem mudança |
| desafio, atalho, descanso, duelo | fundo claro, ícone forte, borda média | sem mudança | sem mudança |
| `--jogo-ponte`, `-tabua`, `-seta` | `#D9B57A`, `#F4E2BC`, `#8A5A00` | sem mudança | sem mudança |

## Responsividade

O mesmo SVG deitado e em pé (a geometria troca 9 x 7 por 7 x 9 pelo tamanho da janela, como antes). O painel fica à direita deitado e embaixo em pé. Alvo de toque: o dado tem anel de raio 84 no viewBox (cerca de 136 px de diâmetro na tela a 1280 x 800, onde o tabuleiro escala por 0,81); o botão Rolar mantém a altura de antes. As casas não se tocam.
