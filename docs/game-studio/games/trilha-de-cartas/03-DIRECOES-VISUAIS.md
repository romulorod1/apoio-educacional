# 03. Três direções visuais para o mesmo jogo

Todas com a MESMA topologia e as mesmas regras do circuito médio: 28 casas (a sequência vem de `Jogos.casasDoCircuito('media')`), largada no canto de baixo à esquerda, as pontes 4 para 11 e 18 para 25, a Ana na casa 11 (a vez) e a Nath na 9. São protótipos programáticos (SVG), não o app: `evidence/concepts/prototipos.html?d=greybox|A|B|C`, gerado por `gerar_prototipos.js` e fotografado por `fotografar_prototipos.js`, com os ícones do próprio `app.js`. O painel do lado é esquemático.

## Greybox primeiro

`evidence/concepts/direcao-greybox.png`: só forma, cinza e sentido. A pergunta: sem cor nenhuma, dá para responder onde estou, para onde vou e de quem é a vez? Sim: a estrada contínua fecha o anel, as setas pequenas dão o sentido, o peão em cima da casa diz a casa, e o halo diz a vez. A topologia se sustenta sem a arte; a arte só pode reforçar.

## As três direções

| | A. Estrada contínua | B. Parque com campo | C. Livro ilustrado |
|---|---|---|---|
| imagem | `direcao-A.png` | `direcao-B.png` | `direcao-C.png` |
| ideia | corrigir o tema atual: as casas viram marcos sobre UMA estrada, cor só no símbolo | o miolo vira um campo com manchas e árvores; casas brancas de contorno colorido | estrada de cantos bem curvos, casas redondas, tons de aquarela |
| mapa do circuito | retângulo 9 x 7, cantos de raio 40 | igual ao A | os cantos viram curva: as 4 casas de canto saem 30 px para dentro |
| sentido | seta em cada vão da estrada | igual | seta em cada vão, mais suave |
| casa inicial | largada escura, o único bloco escuro | idem, verde-escuro | idem, marrom |
| peão | em cima da casa, halo na vez, contorno escuro | igual | igual |
| turno e ação | painel à direita (vez, Rolar, placar) | igual | igual |
| eventos | a carta continua cobrindo a tela | igual | igual |
| respiro | o miolo fica vazio, só o dado | o miolo tem decoração (manchas e árvores) | miolo vazio |
| cores | fundo creme; casa clara do assunto; símbolo forte | fundo verde; casas brancas; contorno da cor do assunto | creme e aquarela; menos saturado |
| letra | a atual (Baloo 2 e Nunito no lúdico; do sistema nos outros) | igual | igual |
| celular e tablet | o jogo só abre no tablet; em pé, a mesma estrada 7 x 9 | igual | os cantos curvos pedem outra conta de posição em pé |
| esforço | baixo: troca o desenho do SVG e tokens; regras, geometria lógica e provas ficam | médio: tudo do A mais o cenário por visual | alto: muda a geometria da tela (cantos), a animação do peão e as provas de posição |

## Comparação (matriz da seção 9, notas de triagem sobre o protótipo, sem playtest)

Notas de 0 a 10, vindas de screenshot do protótipo e da leitura do custo. Diversão, integração pedagógica e compreensão infantil ficam N/V: um quadro parado não prova isso.

| critério (peso) | A | B | C |
|---|---|---|---|
| clareza visual e hierarquia (20) | 8 | 7 | 8 |
| diversão e engajamento (20) | N/V | N/V | N/V |
| integração pedagógica (20) | N/V | N/V | N/V |
| compreensão infantil (15) | N/V | N/V | N/V |
| consistência artística (10) | 8 | 7 | 8 |
| usabilidade em tablet (10) | 8 | 8 | 6 |
| game feel e feedback (5) | N/V | N/V | N/V |
| cobertura de pesos | 40 | 40 | 40 |
| pontuação parcial normalizada (sobre 100, só nos 40 avaliados) | 80 | 72 | 75 |

## Escolha: A, estrada contínua

- Resolve os quatro P1 com o menor desvio do que já foi aprovado pelo dono nas maquetes do J3 e do J4 (mesmo tema, mesmos ícones, mesmos três visuais).
- Não muda a geometria lógica: a casa i continua em `centroDaCasa(i, g)`, então a animação, as pontes e as provas de posição seguem.
- B foi recusada nesta rodada porque devolve decoração ao miolo, exatamente onde a queixa nasceu; o campo pode voltar depois, como camada 1 bem apagada, se a professora sentir falta de "paisagem".
- C foi recusada porque o ganho de leitura é parecido com o de A e o custo é o maior (muda a tela em pé, a animação do peão e as provas). As casas redondas também se confundem com o peão redondo.

O que se leva de B e C para o futuro: as casas de contorno (B) funcionam bem no sóbrio, que já é assim; a aquarela (C) é uma direção de arte possível para um jogo novo de crianças pequenas.
