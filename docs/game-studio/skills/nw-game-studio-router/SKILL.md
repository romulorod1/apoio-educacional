---
name: nw-game-studio-router
description: Ponto de entrada para qualquer tarefa nos jogos pedagógicos do NW Apoio Educacional (Trilha de Cartas e jogos futuros). Use quando a tarefa for criar, revisar, corrigir ou testar um jogo, tabuleiro, carta, peão, painel de jogo ou visual por idade; ele escolhe as poucas skills e documentos a carregar.
---

# Roteador do estúdio de jogos do NW

## Quando usar
Primeira leitura de qualquer sessão que vai mexer em jogo do NW. Não carregue as outras skills todas: este roteador diz quais.

## Primeiro, o estado real
1. `git fetch` e `git log origin/main`: o que já entrou (J1 a J6 em 02/12/2026, mais o PR da revisão do tabuleiro).
2. `docs/game-studio/WORK_STATUS.md` e o `09-HANDOFF.md` do jogo.
3. A coordenação do projeto, fora do repositório: `00-LEIA-PRIMEIRO.md`, `design\PRINCIPIOS.md`, `design\jogos\` (no Drive H: do dono). Ela manda mais que estas skills.

## Tabela de roteamento

| a tarefa | carregue | documentos |
|---|---|---|
| o tabuleiro está confuso, layout, percurso | `nw-board-game-layout`, `nw-game-visual-review` | `design-system/COMPONENTS.md`, `games/<jogo>/04-*` |
| cor, estilo, asset novo, visual por idade | `nw-game-art-direction` | `design-system/ART_DIRECTION.md`, `TOKENS.md`, `ASSET_MANIFEST.md` |
| criança não entende, texto, toque, acessibilidade | `nw-child-ux` | `knowledge/CHILD_UX.md`, `ACCESSIBILITY.md` |
| regra, carta, objetivo de aprendizagem | `nw-educational-game-design` | `knowledge/PEDAGOGY.md` |
| animação, som, retorno | `nw-game-feel` | `design-system/GAME_FEEL.md` |
| antes e depois, aprovar uma tela | `nw-game-visual-review` | `templates/VISUAL_REVIEW.md` |
| testar com a professora | `nw-game-playtesting` | `templates/PLAYTEST.md`, `games/<jogo>/08-*` |
| jogo novo | todas, nesta ordem: pedagogia, layout, arte, UX, feel, revisão | `templates/GAME_BRIEF.md` |

## Regras do projeto que vencem qualquer skill
- Repositório público: nada de dado real de aluno no código, em doc ou em print. Use os sintéticos (`_teste/_jogos_sinteticos.js`, "Ana Teste", "Leo").
- pt-BR com acento completo e sem travessão.
- Ramo e worktree próprios; PR contra a main; `novidades/<ramo>.txt`; VERSAO e CACHE não mudam no PR; o rótulo `pronto` só na cabeça final.
- Um navegador de teste por vez (`trava_navegador.py`), sem subagente Fable.

## Checkpoints
Gate 0 baseline com prints reais; Gate 1 diagnóstico com ISSUE-XX; Gate 2 mockup visualizável da escolha; Gate 3 especificação; Gate 4 provas verdes e prints do depois. Atualize o `WORK_STATUS.md` a cada gate.
