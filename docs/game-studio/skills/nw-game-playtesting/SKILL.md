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
1. Use `templates/PLAYTEST.md`; o roteiro da Trilha e a ficha de 1 minuto estão em `games/trilha-de-cartas/08-PLAYTEST-PROFESSORA.md` (seção "Os três instrumentos", abaixo).
2. Primeiro olhar sem explicação: peça para a criança mostrar o personagem (ou o peão) dela, para onde ele vai e o que fazer.
3. Observe uma partida curta: a primeira jogada, um evento (sorte, ponte) e a passagem pela largada.
4. Anote: tempo até achar a ação, pedidos de ajuda (separar "não entendi a tela" de "não sei a conta"), toques errados, confusão de sentido, reação ao erro, vontade de continuar.
5. A professora dá a nota dela para clareza, utilidade na aula, adequação ao nível e controle do ritmo.
6. Registre o resultado no `08-PLAYTEST-PROFESSORA.md` do jogo, sem nomes; atualize a matriz do `07-REVISAO-FINAL.md` trocando N/V por notas com origem "observação humana".

## Critérios para dizer que validou
Pelo menos um aluno do lúdico e a professora; as quatro primeiras perguntas do objetivo respondidas com pouca ajuda; nenhum problema P1 novo. Para dizer que um comportamento é padrão, três fichas ou mais de pelo menos dois alunos (08, seção 1.4); antes disso é pista. Nenhum documento diz que o jogo foi validado pedagogicamente antes das fichas da professora.

## Os três instrumentos (consolidado em 03/12/2026)

Fonte: `games/trilha-de-cartas/08-PLAYTEST-PROFESSORA.md`, reescrito pela frente de pesquisa. A frente recomendou atualizar esta skill sem redigir o texto; o resumo abaixo foi derivado pela consolidação.

| instrumento | quando | onde |
|---|---|---|
| ficha de 1 minuto (14 linhas, três respostas cada) | depois de qualquer aula em que o jogo foi jogado | seção 1 do 08; imagem em `games/trilha-de-cartas/playtest/ficha-de-1-minuto.png`; PDF no Drive do dono (o repositório não guarda PDF) |
| primeiro olhar (as quatro perguntas) | a primeira vez de um aluno | seção 3 do 08 |
| roteiro do tablet, sem aluno | uma vez | `12-GAME-POLISH.md`, seção 11, e `14-CHECKLIST-ANDROID.md` |

Como ler (seção 1.4 do 08):
- **Uma ficha é pista.** Padrão é o que se repete em três fichas ou mais, de pelo menos dois alunos. Defeito de tela (linhas 10 e 13) se corrige assim que aparece.
- **Rejogabilidade se lê da terceira partida em diante** do mesmo aluno (campo "já conhecia o jogo"); a primeira sempre agrada.
- **Cansaço contamina a linha 12** quando o jogo é sempre a última atividade (R34).
- **Três respostas por linha, nunca nota de 0 a 10:** criança pequena marca o valor mais alto para agradar (R33 a R35); a ficha registra o que a professora viu.
- Faixa etária e nível de autonomia mudam o que observar e como ler a linha 10 (seção 2 do 08).
- Mecânica nova troca a linha 9 por "a criança percebeu que estava fazendo conta?" (`research/MECANICAS-PEDAGOGICAS.md`, seção 4).

## Dado de teste e conferidores (consolidado em 03/12/2026)

Fonte: `games/trilha-de-cartas/13-AUDITORIA-PEDAGOGICA.md`, seção 12 (regras 1, 3 e 8; o texto completo das 10 está em `nw-educational-game-design`).
- O baralho de bancada, de print e de vídeo é conteúdo que alguém vai ler: use `S.baralhoCoerente()` ou `S.baralhoDoMundo()`. O "Frações com 8 x 6" que o dono viu veio de um baralho sintético mal rotulado.
- "Passou no conferidor" é forma; o playtest e a revisão semântica dizem do conteúdo.
- Regra automática só vale depois de rodada nos baralhos reais (sem copiá-los para o repositório).

## Validação de jogo animado sem o aparelho (03/12/2026)

`_teste/_valida_mundo.js` abre o app com dados sintéticos, emula tablet Android (agente, toque, isMobile) e faz: prints nos três tamanhos, gravação webm e folha a 10 quadros por segundo de cada momento (a partir da ação, recortada no mundo), tempo de quadro DURANTE cada momento com a CPU limitada, e a sessão longa (heap, nós, ouvintes e notas de som por minuto). Regras: um navegador por vez; o aviso que a própria prova provoca ao reabrir a partida é escondido na gravação; diga sempre o que é emulação e o que só o tablet confirma (roteiro de 10 minutos em `games/trilha-de-cartas/12-GAME-POLISH.md`, seção 11).

**Lição de bancada (PR #269, `quality-benchmarks/trilha-de-cartas/BASELINE.md`, seção 6):** nunca guarde `ElementHandle` do Puppeteer (`page.$`, `waitForSelector`) numa bancada de sessão longa. Cada handle segura o nó e, com ele, o painel antigo inteiro: a medida acusou cerca de 74 nós e 4,7 ouvintes a mais por jogada, que pareciam vazamento do app. Dirija a página por `page.evaluate` ou solte o handle (`dispose`). Antes de afirmar vazamento, rode o A/B: a mesma sequência com e sem handles, coleta de lixo forçada antes de cada medida. Com a bancada corrigida, 6 minutos e 85 jogadas ficaram estáveis (nós de 3.699 para 3.787).
