# 09. Handoff

- **Data / agente / ambiente:** 02/12/2026; Claude Code (Opus), executora independente, com dois revisores independentes (Sonnet cego nos PNGs; Opus adversarial no código); Windows, Chrome via puppeteer-core.
- **Modo e escopo:** FULL_REVIEW; o tabuleiro do circuito da Trilha de Cartas.
- **Ramo / base:** `jogos/revisao-tabuleiro`, base `origin/main` `5b3f5f1`; PR #264 (a cabeça atual está no PR). Worktree `C:\Users\romul\nath-jogos-revisao`.
- **Fase e gate:** todos os gates técnicos cumpridos; falta o playtest humano.
- **Observado:** `02-DIAGNOSTICO.md`.
- **Executado:** `05-IMPLEMENTACAO.md`; provas em `06-TESTES-E-EVIDENCIAS.md`; revisão em `07-REVISAO-FINAL.md`.
- **Decisões:** `../../DECISIONS.md`.

## Próxima ação concreta (em ordem)

1. **Sessão orquestradora:** conferir a bateria do rótulo `pronto` no PR #264; o merge é dela (pelo `merge_seguro`), e a VERSAO e o CACHE saem na publicação.
2. **Rômulo:** mandar à Nathália o roteiro do `08-PLAYTEST-PROFESSORA.md` depois que a versão estiver no ar.
3. **Com o retorno dela:** registrar no `08`, atualizar a matriz do `07`, abrir ISSUE novo no `02` se houver.
4. **Backlog de tela (próximo PR pequeno, se ela confirmar a direção):**
   - ISSUE-11: rastro da última jogada ("Ana +6") no placar até a próxima rolada, para o movimento reduzido;
   - ISSUE-09: o balão da Pipa sem repetir o cartão "Tirou" (mexe na linha de status: prova junto);
   - ISSUE-08: legenda em uma linha a 1280 x 800 (ou só os tipos presentes);
   - largada com dois peões a 1024 x 640 (a bandeira some);
   - tokens mortos `--jogo-agua` e `--jogo-ponte-corrimao`;
   - prova do tamanho do peão no meio do pouso numa casa dividida (achado C da segunda revisão): pôr a Nath numa casa, fazer a Ana pousar nela com movimento normal e comparar a escala computada logo depois do pouso e no fim da animação;
   - no sóbrio, a ponte segue com contraste baixo contra o fundo (cerca de 1,4:1); quem a sinaliza são as setas.
5. **Medir no tablet real** o tempo de quadro do pulo (`--desempenho` da prova do circuito) e o toque.

## Para continuar, carregue

`docs/game-studio/skills/nw-game-studio-router/SKILL.md`, depois `WORK_STATUS.md`, este arquivo e as skills que o roteador indicar para a tarefa (para mexer no tabuleiro: `nw-board-game-layout` e `nw-game-visual-review`).

## Ferramentas prontas

- `node _teste/_prints_tabuleiro.js --saida <pasta> --rotulo antes|depois`
- `python -X utf8 docs/game-studio/games/trilha-de-cartas/evidence/montar_evidencias.py <antes> <depois>`
- `node docs/game-studio/games/trilha-de-cartas/evidence/concepts/gerar_prototipos.js` e `fotografar_prototipos.js`
- `node _teste/testa_jogos_circuito_navegador.js [--envenenado-peao-fora-da-casa | --envenenado-peoes-espalhados | --envenenado-seta-para-tras]`

## Fora do repositório

- Acervo do dono: `G:\My Drive\Skills e Memórias\NW - Educational Game Studio\INDEX.md` (só aponta para cá). A linha no `INDICE.md` do acervo fica para quando o Rômulo pedir a consolidação.
- O J5 e o J6 já estavam na main quando esta revisão começou (#262 e #263); o worktree `nath-jogos-j5` não foi tocado.
