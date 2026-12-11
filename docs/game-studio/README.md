# Estúdio de jogos do NW (Apoio Educacional)

Ponto de entrada da documentação dos jogos pedagógicos. Comece pela skill roteadora: `skills/nw-game-studio-router/SKILL.md`.

| quero | abra |
|---|---|
| saber onde o trabalho parou | `WORK_STATUS.md` |
| saber o que vem, em P0 a P3, e as decisões abertas | `ROADMAP.md` |
| entender o produto, o público e as restrições | `PROJECT_CONTEXT.md` |
| ver as decisões e por quê | `DECISIONS.md` |
| as lições do ciclo da Trilha e do Jogo da Memória, com fato e inferência separados | `knowledge/LICOES-DO-CICLO.md` |
| o caso da Trilha (revisão do tabuleiro, mundo de aventura, game polish, auditoria pedagógica, checklist no aparelho) | `games/trilha-de-cartas/README.md` |
| o Jogo da Memória (Clareira dos Vagalumes): pesquisa, conceitos, especificação, motor, implementação, provas, playtest | `games/jogo-da-memoria/README.md` |
| o baseline de qualidade e o "depois" da auditoria | `quality-benchmarks/trilha-de-cartas/BASELINE.md` |
| rejogabilidade, expansão da Trilha, famílias de jogos, mecânicas pedagógicas, memória e associação | `research/README.md` |
| a arquitetura dos jogos e o reuso (mundos, personagens, outras famílias) | `architecture/DIAGNOSTICO.md`, `architecture/REUSO-MUNDOS-E-PERSONAGENS.md`, `architecture/REUSO-OUTRAS-FAMILIAS.md` |
| o sistema visual dos jogos | `design-system/` (ART_DIRECTION, TOKENS, COMPONENTS, GAME_FEEL, ASSET_MANIFEST) |
| fontes, referências e skills externas | `knowledge/SOURCES.md`, `references/INDEX.md`, `knowledge/EXTERNAL_SKILLS.md`; as fontes R01 a R37 da pesquisa estão em `research/REPLAYABILITY.md`, seção 2 |
| as skills próprias | `skills/` (15 skills no formato SKILL.md com frontmatter `name` e `description`; a `nw-replayability` desde 03/12/2026; as seis do Jogo da Memória desde 11/12/2026: `nw-memory-game-design`, `nw-educational-matching`, `nw-math-pair-validation`, `nw-card-interaction`, `nw-card-animation`, `nw-adaptive-difficulty`) |
| começar um jogo novo com uma frase, planejar frentes, escolher modelo, documentar, medir | `process/PIPELINE.md` (por seção); a medida que o originou em `process/EFICIENCIA-2026-12.md` |
| começar um jogo novo, revisar uma tela, testar com a professora, escrever um brief | `templates/` (`BRIEF_FECHADO.md` para subagente) |
| conferir a máquina antes de uma missão longa, medir agentes e CI | `ferramentas/` (`pre_voo.ps1`, `medir_missao.py`, `tempos_do_ci.py`) |

## Fonte canônica

- Esta pasta (no repositório) é a fonte canônica do conhecimento de jogos do NW. O acervo pessoal do dono (`G:\My Drive\Skills e Memórias\NW - Educational Game Studio\`) só aponta para cá.
- A coordenação do projeto (`agents-comms-coordination`, no Drive H: do dono) continua mandando no processo (fila, PR, testes) e nos princípios de UX (`design\PRINCIPIOS.md`).
- Repositório público: nada de dado real de aluno aqui. Os prints são de dados sintéticos ("Ana Teste", "Nath").
- O que mora fora do repositório, de propósito: o PDF da ficha de 1 minuto (Drive do dono, pasta `Simulacoes`; a trava de privacidade recusa PDF no repositório) e as ferramentas locais de auditoria do PR #269 (`audita.js`, item P1.3 do `ROADMAP.md`).

## Como regerar as evidências

```text
node _teste/_prints_tabuleiro.js --saida <pasta-antes> --rotulo antes     (no commit de antes)
node _teste/_prints_tabuleiro.js --saida <pasta-depois> --rotulo depois   (no commit de depois)
python -X utf8 docs/game-studio/games/trilha-de-cartas/evidence/montar_evidencias.py <pasta-antes> <pasta-depois>
node docs/game-studio/games/trilha-de-cartas/evidence/concepts/gerar_prototipos.js
node docs/game-studio/games/trilha-de-cartas/evidence/concepts/fotografar_prototipos.js
node _teste/_valida_mundo.js prints|gravar|medir|longa <pasta> ...        (o mundo; uso completo no cabeçalho do arquivo)
node docs/game-studio/architecture/ferramentas/medir_acoplamento.js        (medidas da arquitetura, sem navegador)
node docs/game-studio/architecture/prova-de-conceito/confere_mundo.js      (prova de conceito; na main f958ee9 reprova as placas, ver ROADMAP P0.1)
python -X utf8 docs/game-studio/research/mockups/gerar_mockups.py
node _teste/_prints_memoria.js --saida <pasta>                             (o Jogo da Memória: prints, webm e varredura de sobreposição)
node docs/game-studio/research/simula_memoria.js                          (a referência de tentativas com memória perfeita)
python -X utf8 docs/game-studio/games/trilha-de-cartas/playtest/gerar_ficha.py <pasta-fora-do-repositório>
```

Com `NODE_PATH` apontando para os `node_modules` do `_teste` do clone principal (sem junção dentro de worktree) e um navegador por vez (`trava_navegador.py`, script da máquina do dono, fora do repositório).
