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
