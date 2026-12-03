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

## Mundo vivo: ambiente, câmera e expressão (PROPOSTA de 03/12/2026, vale quando o dono aprovar)

A regra "nada em laço" acima continua valendo para casas, pontes, botões e painel. A proposta abre exceção SÓ para a camada de ambiente e para o personagem. Detalhe e medidas em `games/trilha-de-cartas/11-MUNDO-DE-AVENTURA.md`.

| o quê | como | ciclo | movimento reduzido |
|---|---|---|---|
| ambiente da Floresta | folhas que caem, um pássaro que cruza | 9 s; 26 s | some |
| ambiente do Rio | brilhos na água, a cachoeira, névoa no pé dela, fumaça da cabana | 3,4 s; 1,5 s; 3,6 s; 5 s | some |
| ambiente do Vale Encantado | vagalumes, auras sobre a lagoa e a árvore, cintilar dos cristais | 11 s; 6 s; 4,2 s | a aura fica parada, o resto some |
| ambiente da Montanha | flocos de neve, nuvens no alto | 8 s; 70 s | some |
| o mundo inteiro | sombra de nuvem que atravessa devagar | 95 s | some |
| câmera | o mundo cresce 4,5% e se inclina até 2% na direção de quem joga, em 1,5 s, na troca de vez | por evento | desligada |
| personagem | olha para onde anda; pisca; expressão por estado: esperando, pensando (carta aberta), feliz (acerto, fim), dormindo (descanso) | piscar a cada 5,2 s | sem piscar; a expressão continua |
| passo | pulinho de 300 ms por casa pela curva do caminho, com amassado no pouso | por evento | vai direto |
| ponte | passinhos curtos em linha reta, 1 s, com a ponte acesa | por evento | vai direto |
| tocar numa casa | a ficha dá um pulo de 450 ms e a Pipa diz o que a casa é | por evento | sem pulo; a fala continua |

Regras do laço de ambiente:
- Só `transform` e `opacity`. Sem `will-change`, sem filtro animado, sem `mix-blend-mode` em peça que se mexe.
- Peça pequena. As únicas grandes e translúcidas são a sombra de nuvem e a luz do entardecer.
- Nada pisca: o ciclo mais curto é o da cachoeira (1,5 s) e é deslocamento, não troca de brilho.
- **Para com a carta aberta.** O botão de pausa do topo para tudo. `prefers-reduced-motion` e a opção da partida desligam.
- A luz do entardecer fica POR BAIXO das casas (por cima delas, as casas desbotam: visto no print e corrigido).
- Medir o tempo de quadro com a CPU a 4x e a 6x a cada pintura ou peça nova (`ferramentas/gravar.js medir`).
