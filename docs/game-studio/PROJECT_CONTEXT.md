# Contexto do projeto (para quem chega agora)

## Produto
NW Apoio Educacional: PWA em JavaScript puro da professora particular Nathália (agenda, folha escrita à mão, fechamento mensal, biblioteca). Produção em Cloudflare Pages; dados no aparelho e no Firebase. O módulo de jogos (J1 a J6, novembro e dezembro de 2026) tem um jogo: a **Trilha de Cartas**.

## Dispositivos
- Tablet Samsung (o jogo só abre nele; `podeJogarAqui` exige que não seja o modo celular). Deitado e em pé.
- Medidas de teste: 1280 x 800, 800 x 1280 e 1024 x 640 no Chrome com toque ligado. Sem teste no aparelho real nesta revisão.

## Público
Alunos do 2º ano do Fundamental ao 3º do Médio, um ou dois por aula; três visuais por idade (lúdico, do meio, sóbrio). A professora conduz.

## Stack do jogo
- `jogos.js`: motor puro (baralho, conferidor, partida, circuito, dado com semente, avatar). Provado em `_teste/testa_jogos.js`.
- `app.js`: telas (começar, Trilha, ateliê do boneco, álbum, fim), num bloco único de cerca de 4.000 linhas perto da linha 36.000; o mundo pintado (`MUNDO_DA_TRILHA`) vale só no visual lúdico. Mapa do bloco e acoplamentos em `architecture/DIAGNOSTICO.md`.
- `styles.css`: seções `jogos (J1)` a `jogos (J5)` e `jogos (revisão do tabuleiro)`, com tokens por visual.
- Provas de navegador: `testa_jogos_navegador`, `_trilha_`, `_boneco_`, `_circuito_`, `_j5_` (`_teste/`). Fotografia de estados: `_teste/_prints_tabuleiro.js`.
- Persistência: a partida em andamento no `localStorage` do aparelho; histórico e boneco em `db.ajustes`.

## Restrições que mandam
- Repositório público: nenhum dado real de aluno em código, doc ou print.
- pt-BR com acento completo e sem travessão em todo texto.
- Processo: ramo e worktree próprios a partir da main; PR com `novidades/<ramo>.txt` quando muda o que sobe ao site (`docs/` não sobe); VERSAO e CACHE não mudam no PR; `pronto` só na cabeça final; o merge é da sessão orquestradora; rótulo `risco` quando grava dado.
- A trava do sistema visual aceita cor literal só em bloco de tokens do jogo e a escala de letra do jogo só nas janelas do jogo.
- Sem dependência nova, sem framework, sem serviço pago. Arte desenhada no código.
- Máquina com pouca memória: um navegador de teste por vez. O modelo de cada subagente é o que a ordem de trabalho mandar (`DECISIONS.md`, 03/12/2026).
