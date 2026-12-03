---
name: nw-board-game-layout
description: Topologia e composição de tabuleiros de percurso do NW (circuito, trilha, voltas). Use ao desenhar ou corrigir um tabuleiro, quando o percurso não se lê, o peão fica ambíguo, o sentido não aparece ou os elementos parecem soltos.
---

# Layout de tabuleiro de percurso

## Escopo
Percurso, casas, sentido, posição do peão, marcos (largada, meta), atalhos, respiro e a relação com o painel. Não cobre cor fina (veja `nw-game-art-direction`) nem a regra do jogo (veja `nw-educational-game-design`).

## Procedimento
1. **Greybox antes da arte.** Desenhe só formas cinza, o percurso e o peão. Se não dá para responder "onde estou, para onde vou, de quem é a vez", a arte não vai salvar.
2. **Uma estrada só.** O caminho é um elemento contínuo, mais largo que a casa, que fecha o anel. As casas são marcos SOBRE ele. Espaço entre casas mostra a estrada, não o fundo.
3. **Sentido em todo vão,** com uma seta pequena e de peso baixo; nos cantos e na largada isto é indispensável.
4. **O peão mora na casa.** Centro da casa, nunca do lado. Dois na mesma casa: menores, lado a lado no sentido da estrada, DENTRO da casa.
5. **Marcos agrupados.** A meta e a contagem de voltas ficam junto da largada (proximidade). O miolo é respiro: só a ação principal (o dado).
6. **Atalhos calmos.** Elemento que cruza o miolo tem peso menor que a estrada e acende só quando é a vez dele.
7. **Mapeamento estável.** Cada casa visual tem `data-casa` = índice lógico; redesenho não muda número, ordem nem tipo das casas sem decisão registrada.
8. **Painel fora do tabuleiro.** Nenhum HUD por cima do percurso; evento modal (a carta) é a única exceção.

## Critérios de qualidade
- Em miniatura (metade) e em cinza, o anel se lê como um caminho fechado e o peão da vez é o ponto mais forte.
- Nenhum peão encosta em ponte nem fica entre duas casas (prova automática de posição).
- O tabuleiro cabe na altura do tablet deitado e em pé com o painel (prova de transbordo).

## Anti-padrões
Peão ao lado da casa apontando para ela; casas com sombra de botão; caminho de fundo mais estreito que a casa; decoração atravessando o miolo; meta flutuando sem relação.

## Exemplo NW
A revisão de 02/12/2026 da Trilha: `games/trilha-de-cartas/02-DIAGNOSTICO.md` (ISSUE-01 a 06) e o antes e depois em `games/trilha-de-cartas/evidence/comparisons/`.

## Referências
`knowledge/VISUAL_HIERARCHY.md`; fichas REF-01, REF-02 e REF-04 em `references/INDEX.md`; as skills externas `level-design` e `gamedev-level-layout-designer` (lidas, não instaladas: `knowledge/EXTERNAL_SKILLS.md`).

## Percurso dentro de um mundo pintado (03/12/2026; aprovado pelo dono com o conceito A, documento 11, seção 10, item 1, e no app desde o PR #266)

Quando o cenário é uma pintura, o percurso deixa de ser uma estrada desenhada por cima. O que continua e o que muda:

- **Continua:** greybox antes da arte (agora o greybox É o esboço que guia a pintura); o personagem mora na casa; `data-casa` igual ao índice lógico; painel fora do tabuleiro; sentido marcado em todo vão.
- **Muda:** o caminho é pintado junto com o mundo, a partir do esboço. A curva lógica (por onde o personagem anda) passa pelos mesmos centros do esboço. Nunca desenhe uma faixa de caminho por cima da imagem.
- **Uma tabela de centros** serve ao esboço, às casas e à curva. Trocar a pintura sem regerá-la do esboço desalinha tudo.
- **Retrato e paisagem são duas composições** com a mesma topologia (centros esticados), cada uma com a sua pintura. Recortar corta casas.
- **Tamanho da casa:** a ficha tem de dar 48 px ou mais no menor tablet (1024 x 640) e cerca de 64 px a 1280 x 800. Sem a faixa de estrada, sobra espaço: a rodada do mapa em vetor tinha encolhido a casa para 57 px, e esta voltou a 63 px.
- **Casa é família:** mesma forma, aro e sombra em todas as regiões; o tema muda em volta. O cenário não pode ter nada com a forma da casa.
- **Atalho com razão desenhada:** a ponte cruza água ou desfiladeiro pintados, cortando a curva que o caminho normal contorna.
- **Tocar na casa** pode dizer o que ela é (explorar sem mudar regra).

Prova que falta escrever quando isto entrar no app: comparar o centro de cada clareira pintada com o centro da tabela, e refazer a prova de posição do personagem para a curva. Atualização de 03/12/2026: a prova de conceito `architecture/prova-de-conceito/confere_mundo.js` confere os 28 centros, o encaixe das casas e o tipo de cada lugar contra o motor, sem navegador; levá-la ao portão é o P0 de arquitetura (`ROADMAP.md`).
