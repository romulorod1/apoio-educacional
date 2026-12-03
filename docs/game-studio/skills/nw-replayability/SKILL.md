---
name: nw-replayability
description: Rejogabilidade saudável nos jogos do NW (o que renova a partida sem retenção compulsiva: personagem, mundo, missão, conquista, modo). Use ao propor qualquer coisa "para a criança querer jogar de novo", ao avaliar recompensa, coleção, conquista ou missão, e antes de aceitar uma ideia de engajamento.
---

# Rejogabilidade saudável

Criada em 03/12/2026 pela consolidação, a partir da pesquisa da etapa de infraestrutura. A frente de pesquisa recomendou criar esta skill; os passos abaixo foram DERIVADOS pela consolidação das conclusões dos documentos citados em cada linha, porque a pesquisa não traz uma seção de "texto para a skill". Fonte canônica: `research/REPLAYABILITY.md` (fontes R01 a R37, princípios na seção 4, antipadrões na seção 5) e `research/EXPANSAO-TRILHA.md`. **Nada daqui foi validado com aluno.**

## O que "rejogar" quer dizer aqui
Quem decide jogar é a professora, numa aula curta. Rejogabilidade é: **quando ela oferece, o aluno quer; e na quinta partida o jogo ainda tem algo a dizer.** Não é tempo de tela nem volta diária (`REPLAYABILITY.md`, seções 0 e 1). A medida honesta é a linha 12 da ficha de 1 minuto, da terceira partida do mesmo aluno em diante (`games/trilha-de-cartas/08-PLAYTEST-PROFESSORA.md`, seção 1.4), e nunca um contador dentro do app.

## Procedimento
1. **Pergunte primeiro se uma carta nova resolve.** O baralho é a primeira fonte de novidade e é pedagógica (princípio 1).
2. **Varie a entrada, mantenha a regra.** Personagem, mundo, missão e ordem das cartas podem mudar; número de casas, pontes e ritmo não (princípio 2; R18, R21). Mundo novo usa os mesmos 28 centros (`EXPANSAO-TRILHA.md`, seção 3.3).
3. **Diga a qual necessidade a proposta serve:** autonomia, competência ou vínculo (R01). Se não serve a nenhuma, sai (princípio 3).
4. **O conteúdo move a novidade.** Missão, conquista e evento só andam com o acerto do assunto da aula; nenhuma tarefa paralela (princípio 4; R04).
5. **Passe a recompensa na régua** (princípio 5; R03, R05): pode informar o que a criança aprendeu, revelar algo do mundo, celebrar esforço, aparecer sem ter sido prometida. Não pode ser combinada como pagamento ("acerte 5 e ganhe"), sorteada, rara, perdível, nem depender de voltar amanhã.
6. **Confira os 17 antipadrões vetados** da seção 5 do `REPLAYABILITY.md`, incluindo a coluna "como volta disfarçado". Vetado quer dizer que não entra nem como opção desligada.
7. **Tudo acaba e a professora manda.** Partida, missão e coleção têm fim visível; a tela do fim devolve a aula; toda camada nova é opção dela, com padrão simples (princípios 7 e 8).
8. **Nada trancado por desempenho.** O que se "descobre" é enredo, e não acesso (princípio 9).
9. **O mundo para quando a carta abre** (princípio 10; documento 12, regra 4).
10. **Escreva o que depende de playtest** e o custo (P, M, G) antes de propor código; a ordem recomendada está na seção 7 do `EXPANSAO-TRILHA.md` e no `ROADMAP.md`.

## Missão (se a proposta for uma)
Uma por partida, escolhida pela professora; meta alcançável na maioria das partidas daquele tamanho, conferida por simulação (`_teste/_simula_ritmo.js`); da dupla quando a professora joga; sem tempo, sem perda, sem continuar amanhã; o avanço aparece num objeto do mundo; nunca muda quanto o jogador anda (`EXPANSAO-TRILHA.md`, seção 4.4).

## Critérios
- A proposta diz a necessidade (passo 3), passa na régua (passo 5) e não aparece na tabela de antipadrões.
- Nenhuma tela mostra dois alunos lado a lado nem compara um com o outro (`EXPANSAO-TRILHA.md`, seção 5.4).
- O que só o playtest decide está escrito como "a confirmar", com a linha da ficha que vai responder.

## Anti-padrões (resumo; a tabela completa manda)
Ofensiva diária, prêmio por entrar, relógio fabricado, moeda e loja, recompensa sorteada e raridade, ranking, vidas, perda de progresso, personagem que cobra ou chora, personagem trancado, estrelas de 1 a 3 no fim, cronômetro ligado por padrão, coleção sem fim, próxima partida automática, notificação, mini-jogo de prêmio sem conteúdo, enfeite durante a carta, telemetria de criança.

## Limite honesto
Nenhuma fonte lida trata de aula particular com um adulto conduzindo para uma ou duas crianças; os vetos se apoiam mais em proteção da criança e no contexto de aula do que em prova de dano de cada mecanismo (`REPLAYABILITY.md`, seção 7).

## Referências
`research/REPLAYABILITY.md`, `research/EXPANSAO-TRILHA.md` (hipóteses 7.1 a 7.5 e os mockups em `research/mockups/`), `research/MECANICAS-PEDAGOGICAS.md`, `research/FAMILIAS-DE-JOGOS.md`; skills irmãs `nw-educational-game-design` (o mapa pedagógico) e `nw-child-ux` (o que a criança vê).
