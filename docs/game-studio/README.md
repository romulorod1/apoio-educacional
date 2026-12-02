# Estúdio de jogos do NW (Apoio Educacional)

Ponto de entrada da documentação dos jogos pedagógicos. Comece pela skill roteadora: `skills/nw-game-studio-router/SKILL.md`.

| quero | abra |
|---|---|
| saber onde o trabalho parou | `WORK_STATUS.md` |
| entender o produto, o público e as restrições | `PROJECT_CONTEXT.md` |
| ver as decisões e por quê | `DECISIONS.md` |
| a revisão do tabuleiro da Trilha (antes, diagnóstico, propostas, especificação, depois) | `games/trilha-de-cartas/README.md` |
| o sistema visual dos jogos | `design-system/` (ART_DIRECTION, TOKENS, COMPONENTS, GAME_FEEL, ASSET_MANIFEST) |
| fontes, referências e skills externas | `knowledge/SOURCES.md`, `references/INDEX.md`, `knowledge/EXTERNAL_SKILLS.md` |
| as skills próprias | `skills/` (8 skills no formato SKILL.md com frontmatter `name` e `description`) |
| começar um jogo novo, revisar uma tela, testar com a professora | `templates/` |

## Fonte canônica

- Esta pasta (no repositório) é a fonte canônica do conhecimento de jogos do NW. O acervo pessoal do dono (`G:\My Drive\Skills e Memórias\NW - Educational Game Studio\`) só aponta para cá.
- A coordenação do projeto (`agents-comms-coordination`, no Drive H: do dono) continua mandando no processo (fila, PR, testes) e nos princípios de UX (`design\PRINCIPIOS.md`).
- Repositório público: nada de dado real de aluno aqui. Os prints são de dados sintéticos ("Ana Teste", "Nath").

## Como regerar as evidências

```text
node _teste/_prints_tabuleiro.js --saida <pasta-antes> --rotulo antes     (no commit de antes)
node _teste/_prints_tabuleiro.js --saida <pasta-depois> --rotulo depois   (no commit de depois)
python -X utf8 docs/game-studio/games/trilha-de-cartas/evidence/montar_evidencias.py <pasta-antes> <pasta-depois>
node docs/game-studio/games/trilha-de-cartas/evidence/concepts/gerar_prototipos.js
node docs/game-studio/games/trilha-de-cartas/evidence/concepts/fotografar_prototipos.js
```

Com `NODE_PATH` apontando para os `node_modules` do `_teste` do clone principal (sem junção dentro de worktree) e um navegador por vez (`trava_navegador.py`).
