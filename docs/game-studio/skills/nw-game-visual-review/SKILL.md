---
name: nw-game-visual-review
description: Revisão visual com evidência para telas de jogo do NW (prints reais do antes e depois, cinza, miniatura, anotação, matriz, critérios de rejeição). Use antes de abrir PR de tela de jogo e para aprovar ou reprovar uma proposta visual.
---

# Revisão visual de jogo

## Procedimento
1. **Prints reais, mesmos estados.** `node _teste/_prints_tabuleiro.js --saida <pasta> --rotulo antes|depois` (dados sintéticos; B01 a B09; 1280 x 800, 800 x 1280, 1024 x 640; três visuais). Para outro jogo, copie o padrão: montar o estado na partida guardada, fechar o aviso, fotografar.
2. **Monte a comparação:** `python -X utf8 docs/game-studio/games/<jogo>/evidence/montar_evidencias.py <antes> <depois>` gera lado a lado, cinza e o antes anotado.
3. **Olhe três vezes:** tamanho real, metade e cinza. Em cinza, o peão da vez e a ação devem ser os mais fortes.
4. **Reavalie cada ISSUE-XX:** corrigido, parcial, pendente ou regressão, com o print que prova.
5. **Procure o que é novo:** peão invisível ou fora da casa, casa desalinhada, texto cortado, painel passando do pé da tela, modal cobrindo a ação, foco perdido, animação em laço.
5a. **Varredura geométrica de sobreposição (obrigatória desde 03/12/2026).** Em tabuleiro ou mapa, ponha cada casa com 1, 2 e 3 personagens, nos três tamanhos de tela, e meça na tela as caixas dos nomes e dos corpos contra as placas das regiões, os símbolos das casas e os nomes das casas vizinhas. Registre o total de achados e cada um por casa e tamanho. Na Trilha foram 252 situações: 57 achados no baseline (a placa "Montanha" coberta por todo personagem na casa 19, os nomes cobrindo "Vale Encantado"), 13 BAIXOS depois, nenhum de corpo. Print avulso não acha isso: o defeito só aparece com a combinação certa de casa, número de personagens e tamanho. Fonte: PR #269, `quality-benchmarks/trilha-de-cartas/BASELINE.md`, seção 5. A ferramenta usada (`audita.js varrer`) ficou fora do repositório; reescrever no padrão de `_teste/_valida_mundo.js` é item do `ROADMAP.md`. Ao corrigir, meça também o lado oposto: a placa que recuava com qualquer nome encostando virou "placa fantasma", que a lente de UI achou pior; ficou recuar só com sobreposição de verdade.
6. **Revisor independente:** prefira um agente que só vê os PNGs (sem código e sem a justificativa do autor). Se a mesma sessão revisar, declare que não foi independente.
7. **Matriz** (`templates/VISUAL_REVIEW.md`): nota com a origem (print, prova, observação, hipótese); N/V nunca vira 0 nem 10.

## Rejeitar
Bonito no mockup e quebrado na tela real; simplificar tirando informação necessária; depender de leitura adulta; arte heterogênea; nota do agente apresentada como prova de qualidade para criança.

## Referências
`templates/VISUAL_REVIEW.md`, `games/trilha-de-cartas/07-REVISAO-FINAL.md` (exemplo), skill externa `gamedev-reviewer` (lida em parte).

## Revisão de conceitos antes do protótipo (acrescentado em 03/12/2026)

Quando o pedido é de salto de qualidade ("não aceite um tabuleiro apenas marginalmente mais bonito"), a revisão acontece DUAS vezes:

1. **Antes de escolher:** ao menos três conceitos visualmente distintos, cada um com a tela inteira em paisagem e em retrato e uma prancha de detalhe (casas, personagens, paleta, técnica). Um crítico cego (só os PNGs, os princípios do app e o pedido literal do dono; sem código e sem o raciocínio do autor) responde três perguntas: algum é só marginalmente mais bonito que o anterior? qual a ordem? o que falta para ser um mundo? O parecer entra no documento **sem edição**.
2. **Depois do protótipo:** o mesmo tipo de crítico vê só os prints novos, as folhas de quadros das gravações e o antes no mesmo tamanho.

Regras:
- Inclua o "antes" (o tabuleiro da main e a rodada anterior) na mesma prancha: sem base de comparação o crítico elogia tudo.
- Inclua um conceito feito por outra técnica (por exemplo, pacote de sprites pronto), para a comparação não ser entre três variações da mesma ideia.
- Animação se revisa por gravação ou folha de quadros, nunca por print parado.
- Parecer de modelo não é opinião de criança. A matriz registra a origem da nota; o playtest com a professora continua sendo o que valida.
- O que o crítico reprovar e não for corrigido fica listado como pendência, com o motivo.
- Tamanho de texto se MEDE, não se estima no olho: a trava do print informa o menor texto visível em px de tela (HTML pelo estilo; SVG pelo tamanho vezes a escala da tela) e quem é ele. Em mapa com `viewBox` o texto encolhe com a tela; o tamanho precisa depender da escala (piso de 12,5 px). Acrescentado em 03/12/2026: o crítico estimou 9 a 10 px a 1024 x 640; depois do conserto a trava mediu 12,9 px.
- Ao conferir transbordo, inclua o estado com tudo aberto ao mesmo tempo (legenda, regra, balão) na menor tela: foi esse estado que revelou o balão empurrado para fora da tela a 1024 x 640.

## Lentes cegas por papel (consolidado em 03/12/2026)

Fonte: PR #269 (comentário "Revisões deste PR") e `quality-benchmarks/trilha-de-cartas/BASELINE.md`, seção 7. FATO: as lentes cegas de UI, de UX e criança e da professora, vendo só prints e folhas com dados sintéticos mais os princípios, marcaram como ALTO três defeitos que as revisões de código não tinham marcado como ALTO (a carta-surpresa cobrindo o personagem que ia andar, o painel adiantando o prêmio, e a tela do fim expondo o erro, esta marcada pelas três lentes). Vizinho do segundo, "números da surpresa antes da carta" já era MÉDIO da revisão adversarial e da lente de front-end. INFERÊNCIA: uma lente por papel (quem vê, quem joga, quem conduz) cobre o que a revisão de código não vê; mantenha as três em toda mudança de tela de jogo.
