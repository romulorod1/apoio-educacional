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

## Mundo vivo: ambiente, câmera e expressão (03/12/2026; o mundo entrou no app no PR #266; a câmera que se inclina NÃO foi levada ao app)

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

## Padrões de game feel (Game Polish, 03/12/2026): o que vale para os próximos jogos

Fonte e motivo de cada número: `games/trilha-de-cartas/12-GAME-POLISH.md` (seções 2 a 6, a pesquisa na 9 e a crítica na 9.3). Implementação de referência: `animarLanceNoMundo`, `passoNoMundo`, `ponteNoMundo`, `festaDoFimNoMundo`, `exprimirNoMundo` e `SONS_DO_JOGO` no `app.js`; a seção "game feel do mundo" no `styles.css`.

### Os quatro degraus do retorno (proporção)

| degrau | quando | canais (no máximo 3, mais o texto) | exemplo na Trilha |
|---|---|---|---|
| 1. toque | botão, casa, segredo, dado | o próprio alvo se mexe; som de toque baixo; fala só se informa | a casa tocada dá um estalo e a Pipa diz o que ela é |
| 2. lance | dado parado, acerto, em parte, erro, ponte, baú, descanso | personagem; objeto do mundo; som curto | a tampa do baú abre; o personagem inclina a cabeça no erro |
| 3. lugar | região nova, volta completa | marco do lugar; aviso de uma linha; dois a quatro tons | a névoa da cachoeira cresce; a fita nova na Largada |
| 4. viagem | fim da partida | todos felizes; confete; fanfarra | a festa do fim antes da tela do resultado |

Confete só nos degraus 3 (volta) e 4 (fim). O acerto comum já tem personagem feliz, som e painel.

### Tokens de movimento

Constantes `MOV_*` no `app.js` e curvas `--jogo-curva-*` no `styles.css`.

| token | valor | uso |
|---|---|---|
| resposta ao toque | 100 ms | botão afunda, dado encolhe |
| `curto` | 200 ms, sai desacelerando | cartão novo do painel, números do caminho (um a cada 40 ms) |
| `MOV_PASSO_POUCAS` / `MOV_PASSO` / mínimo | 380 ms (1 a 3 casas), 300 ms (4 a 6), 1800 / n com 7 ou 8, nunca abaixo de 220 ms | um passo de casa em casa |
| antecipação, arco e pouso dentro do passo | encolhe até 14% do tempo; arco de 22 unidades com inclinação de 6 graus para o lado em que anda; pouso amassado 12% (18% no último) aos 86% | o corpo gira e amassa em volta dos pés, nunca do centro |
| `MOV_PONTE` | 1000 ms: encolhe 10%, quatro passinhos de 8 unidades, pouso 16% | a travessia |
| `MOV_BAU_ESPERA` e `MOV_BAU` | 150 ms de espera e 650 ms de tampa aberta antes da surpresa andar | o baú |
| `--jogo-curva-estalo` | `cubic-bezier(.3, 1.6, .5, 1)`, 300 a 350 ms | o que passa do ponto e volta: tampa, casa tocada |
| `MOV_AVISO` | entra em 220 ms, fica 1,3 s, sai em 220 ms; não segura a vez | aviso de região e de volta |
| respira e pisca | 3,2 s (escala vertical até 1,025) e a cada 5,2 s; defasagem por personagem | personagem parado |
| `MOV_FESTA_FIM` | 1,6 s (600 ms com menos movimento) | a festa antes da tela do fim |
| `MOV_CONVITE_DO_DADO` | 8 s parado na vez de rolar: o dado balança uma vez | convite, nunca laço |

### Regras que custaram para aprender

- **Teto de 3,0 s por jogada** para o que segura a vez; o aviso e o gesto do marco não seguram (o dado aceita o toque com eles na tela).
- **Só o degrau mais alto toca inteiro.** Na volta completa o aviso de região não aparece.
- **O aviso de região é da primeira chegada de cada aluno**; depois, só o gesto do marco. A professora não dispara aviso.
- **A conta fica visível sem som:** os números do caminho apagam quando o personagem pousa em cada um.
- **O erro não é triste:** cabeça inclinada e olhar curioso, nunca sorriso aberto (alegria logo depois do erro soa como deboche) nem aceno (lê "sim"). Som de erro: um tom só, neutro e baixo.
- **O destino antes da resposta é convite** (anel tracejado); no erro ele some devagar, sem som.
- **Menos movimento não é teletransporte:** o personagem esmaece e aparece na casa nova (só opacidade, 200 ms).
- **Personagens num SVG próprio**, por cima do SVG das casas, para a caminhada não repintar as casas com o filtro de tinta; o filtro só no que fica parado.
- **Toda animação do personagem é cancelada no fim do lance** (um toque pula) e termina no repouso; nada fica no meio.

### Sons (Web Audio, sintetizados no aparelho, desligados por padrão)

| som | o que é | duração | ganho de pico |
|---|---|---|---|
| passo | um "toc" que sobe um semitom a cada casa e varia 1,5% | 60 ms | 0,045 |
| toque e segredo | "plim" baixo; sino de duas notas | 50 a 300 ms | 0,025 a 0,03 |
| acerto | dois tons subindo | 290 ms | 0,08 |
| em parte | dois tons com subida pequena | 280 ms | 0,06 |
| erro (e cochilo) | um tom só, neutro | 280 ms | 0,035 |
| ponte | quatro batidas de madeira | 800 ms | 0,035 |
| baú | arpejo de quatro notas | 330 ms | 0,055 |
| região | dois tons | 340 ms | 0,06 |
| volta | quatro tons subindo | 460 ms | 0,07 |
| descanso | dois tons calmos | 600 ms | 0,035 |
| fim | fanfarra de seis notas (já existia) | cerca de 1,1 s | 0,07 |

Sem música e sem som de ambiente em laço. O contexto de áudio é um só, acorda no primeiro toque, dorme com a aba oculta e volta com ela. **Os volumes são INFERÊNCIA:** calibrar no tablet a 50% de volume (roteiro em `games/trilha-de-cartas/12-GAME-POLISH.md`, seção 11).
