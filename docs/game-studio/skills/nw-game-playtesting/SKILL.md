---
name: nw-game-playtesting
description: Protocolo de teste dos jogos do NW com a professora e os alunos dela, com observação simples e privacidade. Use para preparar, conduzir ou registrar um playtest, ou para decidir se uma mudança de jogo já foi validada.
---

# Playtest com a professora

## Princípios
- Quem conduz e decide é a professora. O agente prepara o roteiro e lê o retorno.
- Nada identificável: sem nome, foto, voz ou print de criança. O registro é o ano escolar e o que aconteceu.
- Amostra pequena dá pista, não prova. Nunca escreva "eficácia demonstrada".
- Sem instrumentação nova no app: observação dela, em papel ou áudio dela.

## Procedimento
1. Use `templates/PLAYTEST.md`; o roteiro da Trilha está em `games/trilha-de-cartas/08-PLAYTEST-PROFESSORA.md`.
2. Primeiro olhar sem explicação: peça para a criança mostrar o peão dela, para onde ele vai e o que fazer.
3. Observe uma partida curta: a primeira jogada, um evento (sorte, ponte) e a passagem pela largada.
4. Anote: tempo até achar a ação, pedidos de ajuda (separar "não entendi a tela" de "não sei a conta"), toques errados, confusão de sentido, reação ao erro, vontade de continuar.
5. A professora dá a nota dela para clareza, utilidade na aula, adequação ao nível e controle do ritmo.
6. Registre o resultado no `08-PLAYTEST-PROFESSORA.md` do jogo, sem nomes; atualize a matriz do `07-REVISAO-FINAL.md` trocando N/V por notas com origem "observação humana".

## Critérios para dizer que validou
Pelo menos um aluno do lúdico e a professora; as quatro primeiras perguntas do objetivo respondidas com pouca ajuda; nenhum problema P1 novo.

## Validação de jogo animado sem o aparelho (03/12/2026)

`_teste/_valida_mundo.js` abre o app com dados sintéticos, emula tablet Android (agente, toque, isMobile) e faz: prints nos três tamanhos, gravação webm e folha a 10 quadros por segundo de cada momento (a partir da ação, recortada no mundo), tempo de quadro DURANTE cada momento com a CPU limitada, e a sessão longa (heap, nós, ouvintes e notas de som por minuto). Regras: um navegador por vez; o aviso que a própria prova provoca ao reabrir a partida é escondido na gravação; diga sempre o que é emulação e o que só o tablet confirma (roteiro de 10 minutos em `games/trilha-de-cartas/12-GAME-POLISH.md`, seção 11).
