---
name: nw-game-studio-router
description: Ponto de entrada para qualquer tarefa nos jogos pedagógicos do NW Apoio Educacional (Trilha de Cartas, Jogo da Memória e jogos futuros). Use quando a tarefa for criar, revisar, corrigir ou testar um jogo, tabuleiro, carta, par, peão, painel de jogo, visual por idade, rejogabilidade ou família de jogo nova, ou quando o dono pedir um jogo com uma frase (tipo de jogo, objetivo pedagógico, aluno de referência); ele escolhe as poucas skills, documentos e seções do pipeline a carregar.
---

# Roteador do estúdio de jogos do NW

## Quando usar
Primeira leitura de qualquer sessão que vai mexer em jogo do NW. Não carregue as outras skills todas: este roteador diz quais.

## Missão curta ("jogo de pares, frações equivalentes, Marcelo")
Com o tipo de jogo, o objetivo pedagógico e o aluno de referência, conduza sozinho pelo `process/PIPELINE.md`, seção 1: pré-voo da máquina, relógio, recorte, contrato com revisão conceitual antecipada, frentes paralelas com brief fechado, versão candidata com CI e revisão juntos, merge, publicação, fumaça e indicadores. Abra cada seção do pipeline só quando chegar a ela.

## Primeiro, o estado real
1. `git fetch` e `git log origin/main`: o que já entrou (J1 a J6 em 02/12/2026; depois a revisão do tabuleiro #264, o ritmo #265, o mundo em aquarela #266, o game polish #267, a integridade pedagógica #268 e a carta-surpresa com a auditoria #269). O Jogo da Memória (Clareira dos Vagalumes) veio no PR #274 (ramo `jogos/memoria-pares`) (motor `memoria.js`, a tela no `app.js`; estado em `games/jogo-da-memoria/README.md`).
2. `docs/game-studio/WORK_STATUS.md` (onde parou) e `docs/game-studio/ROADMAP.md` (o que vem, P0 a P3, e as decisões abertas).
3. A coordenação do projeto, fora do repositório: `00-LEIA-PRIMEIRO.md`, `design\PRINCIPIOS.md`, `design\jogos\` (no Drive H: do dono). Ela manda mais que estas skills.

## Tabela de roteamento

| a tarefa | carregue | documentos |
|---|---|---|
| o tabuleiro está confuso, layout, percurso | `nw-board-game-layout`, `nw-game-visual-review` | `design-system/COMPONENTS.md`, `games/<jogo>/04-*` |
| cor, estilo, asset novo, visual por idade, personagem ou mundo novo | `nw-game-art-direction` | `design-system/ART_DIRECTION.md`, `TOKENS.md`, `ASSET_MANIFEST.md`, `research/EXPANSAO-TRILHA.md` (seções 2.4 e 3.4) |
| criança não entende, texto, toque, acessibilidade, tela de resultado | `nw-child-ux` | `knowledge/CHILD_UX.md`, `ACCESSIBILITY.md` |
| regra, carta, baralho, objetivo de aprendizagem, mecânica nova | `nw-educational-game-design` | `knowledge/PEDAGOGY.md`, `games/trilha-de-cartas/13-AUDITORIA-PEDAGOGICA.md`, `research/MECANICAS-PEDAGOGICAS.md` |
| "para a criança querer jogar de novo": personagem, mundo, missão, conquista, coleção, modo | `nw-replayability`, `nw-educational-game-design` | `research/REPLAYABILITY.md`, `research/EXPANSAO-TRILHA.md` |
| animação, som, retorno, evento que interrompe a caminhada | `nw-game-feel` | `design-system/GAME_FEEL.md`, `games/trilha-de-cartas/12-GAME-POLISH.md` |
| antes e depois, aprovar uma tela, sobreposição | `nw-game-visual-review` | `templates/VISUAL_REVIEW.md`, `quality-benchmarks/trilha-de-cartas/BASELINE.md` |
| testar com a professora, bancada de validação | `nw-game-playtesting` | `templates/PLAYTEST.md`, `games/<jogo>/08-*`, `games/trilha-de-cartas/14-CHECKLIST-ANDROID.md` |
| mexer no código do mundo, segundo mundo, reuso, outra família | (nenhuma skill: arquitetura) | `architecture/DIAGNOSTICO.md`, `architecture/REUSO-MUNDOS-E-PERSONAGENS.md`, `architecture/REUSO-OUTRAS-FAMILIAS.md`, `research/FAMILIAS-DE-JOGOS.md` |
| jogo da memória ou outro jogo de pares: tamanho, eixos de dificuldade, espiada, fim da criança e resumo | `nw-memory-game-design` | `games/jogo-da-memoria/README.md`, `research/MEMORIA-E-ASSOCIACAO.md` |
| o que forma par (representações, superfície, associação conceitual), família nova de pares | `nw-educational-matching` | `games/jogo-da-memoria/MOTOR.md` |
| par ambíguo, gerador, conferidor, capacidade, `poucos_pares`, prova do motor de pares | `nw-math-pair-validation` | `games/jogo-da-memoria/MOTOR.md`, `games/jogo-da-memoria/06-TESTES-E-EVIDENCIAS.md` |
| toque na carta: toque duplo, toque durante o erro, pausa, Voltar, retomar | `nw-card-interaction` | `games/jogo-da-memoria/05-IMPLEMENTACAO.md` |
| virada de carta, acerto, erro, carta ampliada, menos movimento | `nw-card-animation`, `nw-game-feel` | `games/jogo-da-memoria/04-ESPECIFICACAO.md` (seções 7 e 9.2) |
| sugestão da próxima partida (tamanho, nível), recomendação por ano | `nw-adaptive-difficulty` | `games/jogo-da-memoria/MOTOR.md` |
| jogo novo | todas, nesta ordem: pedagogia, rejogabilidade, layout, arte, UX, feel, revisão (cada uma quando a fase pedir, não todas de uma vez) | `process/PIPELINE.md` (seções 1 e 2), `templates/GAME_BRIEF.md`, `research/FAMILIAS-DE-JOGOS.md` |
| planejar frentes, caminho crítico, checkpoints, retomar sessão que caiu | (processo) | `process/PIPELINE.md`, seções 2 e 6 |
| revisar o contrato do motor antes da tela (revisão conceitual antecipada) | `nw-math-pair-validation` quando for de pares | `process/PIPELINE.md`, seção 3 |
| o que entra na versão, quando parar de polir, bloqueador ou dívida | (processo) | `process/PIPELINE.md`, seção 4 |
| qual modelo para um subagente, quando subir ou descer de classe | (processo) | `process/PIPELINE.md`, seção 5; `templates/BRIEF_FECHADO.md` |
| documentar o jogo, atualizar skills e lições sem frente pesada | (processo) | `process/PIPELINE.md`, seção 7 |
| o que testar e onde, CI, publicação, tempo das fatias, serviço de terceiro na prova | `nw-game-playtesting` para o playtest | `process/PIPELINE.md`, seção 8 |
| medir a missão e fazer a retrospectiva | (processo) | `process/PIPELINE.md`, seção 9; `ferramentas/medir_missao.py`, `ferramentas/tempos_do_ci.py`; referência em `process/EFICIENCIA-2026-12.md` |

## Regras do projeto que vencem qualquer skill
- Repositório público: nada de dado real de aluno no código, em doc ou em print. Use os sintéticos (`_teste/_jogos_sinteticos.js`, "Ana Teste", "Leo"); o baralho que aparece em evidência é coerente (`S.baralhoCoerente()`, `S.baralhoDoMundo()`).
- pt-BR com acento completo e sem travessão.
- Ramo e worktree próprios; PR contra a main; `novidades/<ramo>.txt` quando o PR muda o que sobe ao site (`docs/` não sobe); VERSAO e CACHE não mudam no PR; o rótulo `pronto` só na cabeça final.
- Navegador de teste só com a trava (`trava_navegador.py`, script da máquina do dono, fora do repositório): duas vagas, a segunda só com 1.800 MB livres; `--sozinho` para prints grandes, emulador e medição de tempo. O modelo de cada subagente segue `process/PIPELINE.md`, seção 5, salvo ordem de trabalho diferente.

## Checkpoints
Gate 0 baseline com prints reais; Gate 1 diagnóstico com ISSUE-XX; Gate 2 mockup visualizável da escolha; Gate 3 especificação; Gate 4 provas verdes, varredura de sobreposição e prints do depois. Atualize o `WORK_STATUS.md` a cada gate.
