---
name: nw-game-art-direction
description: Direção de arte dos jogos do NW (paleta, tokens por visual, gramática de forma, ícones, unidade dos assets). Use ao escolher cores, criar visual por idade, desenhar ícone ou peça nova, ou quando a tela parecer colagem de estilos.
---

# Direção de arte dos jogos do NW

## Fonte canônica
`docs/game-studio/design-system/ART_DIRECTION.md` (gramática e anti-padrões) e `TOKENS.md` (papéis). Os valores vivem só no `styles.css`, nos blocos de tokens do jogo.

## Procedimento
1. **Comece pelo valor tonal.** Olhe a tela em cinza: o peão da vez e a ação principal têm de ser os pontos mais fortes; o caminho, o segundo nível; casas, o terceiro; decoração, quase invisível.
2. **Cor cheia é escassa.** Reserve para o que importa agora. Casa em tom claro com o símbolo forte.
3. **Peça e casa nunca da mesma cor sem contorno.** O peão tem contorno escuro.
4. **Cada sentido com dois canais.** Cor e forma (assunto), cor e ícone (casa especial).
5. **Um estilo por tela.** 2D chapado, cantos arredondados, ícones de traço do próprio app. Nada de emoji, foto ou 3D (exceto o dado girando).
6. **Três visuais, uma estrutura.** O lúdico, o do meio e o sóbrio mudam tokens, não o desenho.
7. **Meça o contraste** dos pares que carregam sentido (símbolo na casa, peão na casa, seta na estrada, texto no fundo). Alvo: 3:1 gráfico, 4,5:1 texto.
8. **Asset de fora** só com licença compatível registrada no `ASSET_MANIFEST.md`.

## Critérios
Passa no cinza; passa na trava `_teste/testa_sistema_visual.js` (cor só em bloco de token do jogo); nenhum anti-padrão do `ART_DIRECTION.md`.

## Exemplo NW
Na revisão de 02/12/2026, as casas do lúdico passaram de cor cheia (7 matizes iguais) para tom claro com símbolo forte, e o peão ganhou contorno: `games/trilha-de-cartas/evidence/comparisons/B03-tablet-deitado-ludico-antes-depois-cinza.png`.

## Referências
REF-05 (Monument Valley: paleta contida), REF-10 (Kenney: família coesa) em `references/INDEX.md`; `create-game-assets` e `gamedev-ui-designer` em `knowledge/EXTERNAL_SKILLS.md`.
