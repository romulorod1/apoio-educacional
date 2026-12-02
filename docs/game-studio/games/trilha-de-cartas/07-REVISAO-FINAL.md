# 07. Revisão final

## Quem revisou

- **Revisão visual cega (independente):** um agente Sonnet que viu SÓ os PNGs do antes e do depois (sem código, sem esta documentação, sem a justificativa do autor). Primeira rodada, sobre o primeiro depois.
- **Revisão adversarial do código (independente):** um agente Opus que comparou o ramo com a main, sem editar nada.
- **Passagem do autor:** a mesma sessão que implementou conferiu os prints finais. Não é independente, e está dito.

## O que a revisão cega disse do primeiro depois

- As seis perguntas da criança: no antes, só "de quem é a vez" tinha "sim"; no depois, onde estou, para onde vou, de quem é a vez e o que faço viraram "sim"; "o que aconteceu" igual ao antes; "como estou indo" parcial.
- A queixa: "confuso", "peças isoladas" e "circuito que não se comunica" resolvidos; "elementos demais" resolvido em parte.
- Notas por imagem (clareza; consistência; usabilidade em tablet): antes 4, 6, 5; depois 8, 8, 7.
- Veredito: seguir para a professora, com correções. As correções pedidas e o que foi feito:

| apontado (P2) | feito |
|---|---|
| destino aceso no mesmo dourado da sorte e do atalho, fraco em cinza | destino na cor de quem anda, com traço de 6 |
| peão da vez sem destaque | anel na cor do jogador em volta do peão da vez |
| "Toque no dado" com a ação já sendo "Abrir a carta" | o rótulo some com o dado parado |
| pontes apagadas demais, setas minúsculas | opacidade 0,8, setas maiores |
| sóbrio: estrada e setas quase invisíveis | estrada e setas mais claras (seta 5,84:1) |
| legenda em duas linhas | espaçamento menor; ainda quebra a 1280 em "descanso" (pendente, P3) |
| largada com dois peões a 1024 x 640 esconde a bandeira | não mudado: a largada segue reconhecível pelo bloco escuro (P3, pendente) |
| peão cobre o símbolo da casa | de propósito (a casa já foi resolvida) |

A segunda rodada da revisão cega sobre o depois corrigido NÃO foi feita (economia de uso); os prints finais estão em `evidence/after/` para quem quiser repetir.

## O que a revisão adversarial achou, e o que foi feito

| achado | gravidade | feito |
|---|---|---|
| `docs/` subiria ao site das crianças (50 arquivos, inclusive um HTML com script) e contaria para a versão publicada | importante | `docs/` fora no `ehDoSite`, com caso na prova da versão publicada e na lista de proibidos do `testa_publica_cloudflare` |
| a regra "anda o dado e mais 1" aparecia também no desafio, no atalho, no duelo, na sorte e no descanso, onde é falsa ou não vale | importante (pré-existente, agravado) | a regra diz o que a casa vale e some onde não há carta; prova na 5b |
| o peão mudava de tamanho aos saltos ao chegar ou sair de casa dividida | menor | `lugarNoCircuito`, usado no repouso e no último pulo |
| a prova das setas supunha o vértice em (4, 0) | menor | mede `getPointAtLength` no desenho |
| comentários velhos (ponta, desvio, ponte acesa com a carta) | menor | corrigidos |
| selos da carta (desafio, atalho) mudaram de cor sem declarar | menor | declarado no `05-IMPLEMENTACAO.md` |
| seta do do meio a 2,97:1 | menor | 3,24:1 |
| três peões passam um pouco da casa; peões que dividem a casa se cobrem um terço | menor | registrado, não mudado (três jogadores é raro; a casa de 88 não cabe três peões de 60 sem encolher mais) |
| tokens mortos (`--jogo-agua`, `--jogo-ponte-corrimao`) | menor | não removidos (blocos antigos; sem efeito) |
| fundos claros parecidos (desafio e descanso; assunto azul e duelo) | menor | registrado; quem diferencia é o ícone e a borda (o descanso tem borda tracejada) |

## Segunda rodada da revisão adversarial (sobre a correção, cabeça 5f0753e)

Confirmou os achados 1, 2, 3, 4, 6 e 8 corrigidos e conferiu sem defeito o movimento reduzido, a casa de partida dividida, o duelo e a ajuda com `outros`, o pular animação e o anel da vez. Três achados menores novos:

| achado | feito |
|---|---|
| A. o voo da ponte ainda trocava de tamanho no fim ao pousar em casa dividida | a escala é interpolada nos quadros do voo |
| B. no duelo, "Errou: fica na casa" não vale para quem rolou (ele anda até a casa do duelo) | no duelo: "Errou: não anda mais, e ninguém volta" |
| C. o tamanho do peão no pouso (durante a animação) não tem prova | pendente: a 5b mede o repouso (dentro da casa, menor), não o meio da animação |

Veredito dela: aprova com ressalvas (as três acima, todas menores).

## Os ISSUE do diagnóstico

| ISSUE | situação | prova |
|---|---|---|
| 01 peão fora da casa | corrigido | B02, B07; seção 5b com veneno |
| 02 sem sentido | corrigido | B01; seção 5b com veneno |
| 03 casas soltas | corrigido | miniatura e cinza |
| 04 cor saturada igual; peão da cor da casa | corrigido no lúdico (o do meio e o sóbrio já eram contidos) | B03 cinza; contrastes no `TOKENS.md` |
| 05 pontes pesadas | corrigido | B03, B06 |
| 06 meta solta | corrigido | B01 |
| 07 painel cheio | corrigido | B02 |
| 08 legenda em caixa | parcial (sem caixa; ainda quebra em duas linhas a 1280) | B01 |
| 09 balão repete o cartão | pendente (backlog) | |
| 10 balão cortado a 1024 x 640 | corrigido | B01 pequeno |
| 11 "o que aconteceu" some com movimento reduzido | pendente (backlog) | B05b |
| 12 aviso de retomada cobre a fileira de baixo | pendente (fora do tabuleiro) | |
| 13 duas formas de rolar | mantido de propósito | |

Nenhum P0 ou P1 confirmado ficou aberto.

## Matriz (seção 9), triagem antes de playtest

Origem das notas: P = print real; T = prova automática; H = hipótese. N/V = não verificado (não vira 0 nem 10).

| critério (peso) | antes | depois (implementado) |
|---|---|---|
| clareza visual e hierarquia (20) | 4 (P, revisão cega) | 8 (P, revisão cega e autor) |
| diversão e engajamento (20) | N/V | N/V |
| integração pedagógica (20) | N/V | N/V (as regras não mudaram) |
| compreensão infantil (15) | N/V | N/V |
| consistência artística (10) | 6 (P) | 8 (P) |
| usabilidade em tablet (10) | 5 (P) | 7 (P, T: transbordo e posição) |
| game feel e feedback (5) | N/V | N/V |
| cobertura de pesos | 40 | 40 |
| parcial normalizada (sobre 100, só nos 40 avaliados) | 47,5 | 77,5 |

A meta de 85 vale para a matriz completa, depois do playtest. Esta nota é triagem técnica e visual, não prova de qualidade para criança.

## Gates de aceitação

| gate | situação |
|---|---|
| circuito e sentido compreensíveis, inclusive na volta | cumprido nos prints; a validar com criança |
| peão ativo, turno e ação identificáveis | cumprido nos prints |
| caminho não encoberto por decoração ou HUD | cumprido |
| hierarquia demonstrável em print | cumprido (cinza) |
| significado consistente; cor nunca sozinha | cumprido |
| tablet deitado, em pé e menor | cumprido no Chrome; tablet real não testado |
| alvos de toque; sem sobreposição não intencional | cumprido; peões que dividem casa se cobrem em parte (registrado) |
| regras e voltas preservadas | cumprido (motor intocado; provas do J1 ao J6 verdes) |
| build e provas com resultado real | cumprido (`06-TESTES-E-EVIDENCIAS.md`) |
| licenças e nenhum dado real | cumprido (`ASSET_MANIFEST.md`; só sintéticos) |
| nenhum P0/P1 aberto | cumprido |
| antes e depois, especificação, fontes, retomada | cumprido |
| playtest | **PENDENTE DE VALIDAÇÃO HUMANA** |
