# 05. Implementação

Ramo `jogos/revisao-tabuleiro`, a partir de `origin/main` `5b3f5f1`. Só renderização; o motor (`jogos.js`), o formato da partida guardada e o histórico não mudaram.

## Arquivos

| arquivo | o que mudou |
|---|---|
| `app.js` (bloco do circuito, J4) | `ancoraNoCircuito` devolve o centro da casa e o sentido da estrada (`sentidoNaCasa`); saíram `AFASTA_DO_PEAO`, `DESVIO_DA_PONTE` e `outraPontaDaPonte`. `tabuleiroDoCircuito` desenha a estrada (borda e leito, 104 de largura) e as 28 setas; a meta foi para o canto de dentro da largada; o dado fica no centro exato. `desenhoDaPonte` ficou só com o tabuleiro de tábuas e duas setas, com `data-de`. `desenhoDaCasa` não desenha mais a sombra de botão. O peão perdeu a ponta e ganhou sombra e contorno escuro. Dois ou três na mesma casa ficam menores (escala no `transformDoPeao`). `acenderDestino` acende a ponte do atalho. `desenharLadoDoCircuito` mostra a regra só com o cartão "Tirou". |
| `styles.css` | seção nova `jogos (revisão do tabuleiro)`: tokens da estrada, da seta e da sombra do peão nos três visuais; no lúdico, casas de assunto e especiais em tom claro com símbolo forte; regras da estrada, da seta, do contorno, da ponte calma e acesa, da legenda sem caixa. Saíram as regras da água, do corrimão e dos postes. |
| `_teste/testa_jogos_circuito_navegador.js` | seção 5b: o peão dentro da própria casa (deitado e em pé, cinco posições, inclusive casa dividida e ponta de ponte), as 28 setas apontando para a casa seguinte, a estrada por baixo das casas, a regra só com o dado parado e a ponte do atalho acesa. Três venenos novos. |
| `_teste/confere_tudo.sh` | as três linhas `roda` dos venenos novos. |
| `_teste/mapa_provas.tsv` | `docs/*` e `_teste/_prints_tabuleiro.js` sem prova de navegador. |
| `_teste/_prints_tabuleiro.js` | novo: fotografa B01 a B09 com dados sintéticos (ferramenta, não prova). |
| `_teste/versao_publicada.js`, `_teste/testa_versao_publicada.js`, `_teste/testa_publica_cloudflare.js` | `docs/` não sobe ao site (achado da revisão adversarial: sem isso, 50 arquivos de documentação, inclusive o `prototipos.html` com script, iriam para o endereço das crianças e um PR só de documentação subiria a versão publicada). |
| `novidades/jogos-revisao-tabuleiro.txt` | uma linha para a Nathália. |
| `docs/game-studio/**` | esta documentação, os protótipos e as evidências. |

VERSAO (`app.js`) e CACHE (`sw.js`) não mudaram: saem na publicação.

## Rodada de correção (depois das duas revisões)

- O peão da vez ganhou um anel na cor dele (o halo cheio sumia na casa clara), e o destino aceso passou a usar a cor de quem anda (o dourado se confundia com a sorte e o atalho; em cinza, o traço de 6 continua visível).
- "Toque no dado" some com o dado parado (a ação passa a ser a da carta).
- A regra do acerto diz o que a casa vale (dobro no desafio, ponte no atalho, 1 no duelo) e não aparece na sorte, no descanso e na largada.
- `lugarNoCircuito`: o agrupamento dos peões numa casa é uma conta só, usada no repouso e no último pulo; quem pousa numa casa ocupada já pousa menor e de lado, e os parados abrem espaço na hora do pouso.
- Ponte menos apagada (0,8) e com setas maiores; no sóbrio, a estrada e as setas mais claras; no do meio, a seta a 3,24:1.
- A prova das setas mede o vértice no desenho (`getPointAtLength`), e a seção 5b confere a regra por tipo de casa.

## Efeito fora do tabuleiro (declarado)

Os tokens `--jogo-desafio-forma` e `--jogo-atalho*` do lúdico também pintam os selos da carta (`.jt-tag-desafio`, `.jt-tag-atalho`): o selo do desafio passou de letra branca no amarelo (cerca de 1,6:1) para branco no roxo (cerca de 7:1). É melhoria, mas não estava no escopo. As figurinhas (`#modal-jogo-fim`, `#modal-jogo-album`) não mudam: o bloco novo é só do `#modal-jogo-trilha`.

## Compatibilidade

- A partida guardada antes desta versão abre igual: a posição é a mesma, só o desenho mudou.
- A partida linear do J2 e do J3 não usa nada disto (prova 7 do circuito, verde).
- As provas do J1 ao J6 continuam passando sem mudança nas asserções de antes (a prova 5, "o peão na ponta da ponte não fica em cima dela", passa com o peão no centro da casa).

## Desempenho

Elementos novos no SVG: 2 retângulos de estrada, 28 setas, 1 sombra e 1 contorno por peão; saíram por ponte a elipse da água, 2 corrimãos e 10 postes (26 elementos a menos nas duas pontes), a sombra de cada casa (28) e a ponta de cada peão: cerca de 20 nós a menos no total (contagem pelo código, com dois jogadores). O tempo de quadro do pulo não foi medido de novo (a medida do J4 com `--desempenho` segue disponível); a animação continua só com `transform`.
