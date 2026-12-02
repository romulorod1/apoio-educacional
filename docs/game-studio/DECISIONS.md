# Decisões

A mais recente vence; a anterior fica registrada com a data.

| data | decisão | por quê | alternativa recusada |
|---|---|---|---|
| 02/12/2026 | Revisar o tabuleiro existente (direção A, estrada contínua), sem mudar regra, motor, número de casas nem dados | a queixa é de leitura, e os quatro P1 se resolvem na renderização; menor custo e menor risco | B (parque com cenário) devolve decoração ao miolo; C (cantos curvos) custa mais e mexe na geometria e nas provas |
| 02/12/2026 | O peão fica em cima da casa, no centro; dois na mesma casa ficam menores lado a lado dentro dela | a ponta do peão apontando de fora era a única pista da casa; criança pequena não lê isso | manter o peão do lado de dentro com uma linha até a casa (mais um elemento) |
| 02/12/2026 | Seta pequena em TODO vão da estrada, e não só nas bifurcações | o circuito não tem bifurcação além das pontes, mas o sentido some na largada e nos cantos; a seta é pequena (8,5 x 15) e de peso baixo. Diverge da linha 8 da tabela do `knowledge/SOURCES.md` ("setas só nas bifurcações"), de propósito | setas só na largada e nos cantos (deixa o meio dos lados sem sentido) |
| 02/12/2026 | No lúdico, casas de assunto em tom claro e símbolo forte | 7 matizes cheias com o mesmo peso; o peão sumia na casa da mesma cor (contraste 1,0:1) | tirar a cor dos assuntos (perde a associação cor e assunto que o placar e a legenda usam) |
| 02/12/2026 | Contorno escuro no peão | figura e fundo sobre qualquer casa, nos três visuais | só aumentar o halo |
| 02/12/2026 | Ponte calma (sem água, corrimão, postes), acesa só com o dado no atalho | pesava mais que o caminho e cruzava o miolo | tirar a ponte e deixar só o ícone (a criança perde o "para onde a ponte leva") |
| 02/12/2026 | A meta vai para o lado da largada; o dado fica sozinho no centro | proximidade: volta se conta na largada; o centro é da ação | meta no painel (mais um cartão lá) |
| 02/12/2026 | A regra do acerto e do erro aparece só com o dado parado | instrução na hora da necessidade; tira um cartão fixo do painel e resolve o corte do balão a 1024 x 640 | regra fixa |
| 02/12/2026 | O balão da Pipa não muda nesta rodada, mesmo repetindo o cartão "Tirou" (ISSUE-09) | o balão é a linha de status (`role="status"`) que o leitor de tela e as provas do J5 leem | trocar a frase (fica no backlog, com prova junto) |
| 02/12/2026 | Destino aceso e anel da vez na cor do jogador | a revisão cega apontou o dourado igual ao da sorte e do atalho e o peão da vez sem destaque; a cor do jogador liga o destino ao peão | um alvo pulsante (movimento a mais) |
| 02/12/2026 | `docs/` fora do site publicado | a revisão adversarial achou que `docs/` subiria ao site das crianças; a regra mora no `ehDoSite` | mover a pasta para `_docs` (o caminho foi pedido na ordem de trabalho) |
| 02/12/2026 | Nenhuma skill externa instalada; as próprias citam as externas com link e síntese | as externas não são para tabuleiro 2D infantil em SVG; instalar é risco sem ganho | instalar o pacote via `npx skills` |
| 02/12/2026 | Documentação canônica no repositório, em `docs/game-studio/`; o acervo do dono só aponta | uma fonte só, sem sincronização dos dois lados | duplicar no Drive |
