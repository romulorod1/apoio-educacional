# Retorno e movimento (game feel)

O que já existe no jogo (J4 a J6) e foi mantido na revisão:

| momento | retorno | duração | movimento reduzido |
|---|---|---|---|
| rolar | o dado tomba em perspectiva e pousa de frente com um quique; som de chacoalhar (se ligado) | cerca de 760 ms + 240 ms | sem giro |
| dado parado | a casa de destino acende; números 1, 2, 3 no caminho; raios no dado | até abrir a carta | igual, sem transição |
| acerto | o peão pula casa a casa (arco de 180 a 220 ms por casa); "Mandou bem, Ana!" no painel; confete curto no lúdico | proporcional às casas | o peão vai direto |
| atalho | o peão voa pela ponte | | direto |
| erro | "Essa carta volta daqui a 3 rodadas"; som suave de "ainda não" (nunca de erro) | | igual |
| largada | surpresa (sempre boa) | | igual |

Regras:
- Um toque pula qualquer animação.
- Só `transform` e `opacity` animam (o tablet é modesto; a prova do J4 mede o tempo de quadro com a CPU a 4x).
- Nada pisca, nada treme, nada em laço. A ponte acende com transição de 200 ms, sem pulsar.
- Som desligado por padrão, com rótulo à vista.
- Nunca punir: o erro não volta casa e o retorno não humilha.

Backlog (não implementado): deixar um rastro da última jogada ("Ana +6") no placar até a próxima rolada, para a pergunta "o que aconteceu?" continuar respondida com o movimento reduzido (ISSUE-11).
