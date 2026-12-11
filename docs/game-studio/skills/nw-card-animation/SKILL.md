---
name: nw-card-animation
description: A animação de carta nos jogos do NW (virar, acertar, errar, distribuir, ampliar). Use ao criar ou ajustar a virada 3D, o acerto, o erro, a carta aberta ampliada, o objeto de progresso (lanterna) e o modo de movimento reduzido.
---

# A virada e o que vem com ela

Da Clareira dos Vagalumes (`games/jogo-da-memoria/04-ESPECIFICACAO.md`, seções 7 e 9.2; `styles.css`, regras `.jm-*`). Vale junto com a receita de `nw-game-feel`.

## Procedimento
1. **A virada:** `rotateY` de 0 a 180 graus, `perspective` moderada no contêiner da carta (900 px na Clareira, cerca de 5 vezes a carta de 6 pares), `transform-style: preserve-3d`, `backface-visibility: hidden` nas duas faces. Curva que desacelera no fim e não passa do ponto: passar do ponto num giro em Y mostra o verso espelhado por um instante.
2. **A duração:** a pesquisa pede 250 a 350 ms (regra 13, o gesto se repete dezenas de vezes); a Clareira usa 380 ms para abrir e 300 ms para fechar, com uma subida de 6 px no meio. A diferença é hipótese H8: medir no tablet e comparar 250, 300 e 380 ms antes de copiar.
3. **Só `transform` e `opacity` animam.** Sombra estática; só a opacidade dela muda. O cenário pintado nunca se mexe.
4. **O acerto comemora pouco e informa:** um estalo curto das duas cartas, uma luz de cada uma que se encontram e voam até o objeto de progresso, que acende. A carta assenta no estado achado com o selo de quem achou. A festa maior fica para o fim.
5. **O erro é gentil:** a segunda carta termina de virar, uma pausa curta, a borda vira tracejada lilás e as cartas inclinam 2 graus. Sem vermelho, sem X, sem tremor, nenhuma lanterna apaga. As cartas ficam à vista o tempo de ler (2,4 s; 3,6 s com problema ou carta pequena) e voltam com a mesma virada.
6. **A carta aberta ampliada:** abaixo de 150 px de largura, a carta virada na vez cresce até 150 px (escala máxima 1,6), com a origem puxada para dentro da mesa. Ela cobre a vizinha por um momento; o toque continua valendo pela caixa da grade (`nw-card-interaction`).
7. **O objeto de progresso é do mundo:** a lanterna do varal acende na cor e na forma de quem achou; a luz no chão aparece. Nada se perde no erro.
8. **Distribuir:** cada carta sai do lugar do companheiro até o dela, uma a cada 45 ms, com teto de 1 s no total.
9. **Movimento reduzido** (`prefers-reduced-motion` e a opção da partida valem igual): sem giro e sem deslocamento; a face troca por opacidade em 150 ms; o acerto troca o estado e a lanterna acende por opacidade. O resultado da partida é o mesmo, e as expressões do companheiro continuam (são desenho).
10. **Um toque pula a animação, nunca a leitura.** O que a tela faz sozinha termina na hora e deixa a tela igual ao estado.
11. **Tokens de movimento no escopo do jogo** (`--jogo-mem-*`); curvas como tokens, porque uma prova que lê `transition` quebra na vírgula do `cubic-bezier`.

## Critérios
- Webm e folha de quadros da virada, do acerto, do erro e do fim, deitado e em pé; print parado não prova animação.
- Tempo de quadro medido durante a virada e o voo da luz no tablet real (ainda não feito).
- A mesma partida com menos movimento termina igual (ainda sem prova automática no Jogo da Memória).
- A carta continua legível no meio da virada: perspectiva pequena demais deforma a face (pesquisa, M27); conferir na folha de quadros.
- Nada treme, nada pisca, nada fica vermelho no erro; o acerto não segura a vez por mais de 1,2 s.

## Referências
`games/jogo-da-memoria/04-ESPECIFICACAO.md` (seções 4.5, 7, 9.2); `design-system/GAME_FEEL.md`; `research/MEMORIA-E-ASSOCIACAO.md` (regras 13 e 14; M26 e M27); skill `nw-game-feel`.
