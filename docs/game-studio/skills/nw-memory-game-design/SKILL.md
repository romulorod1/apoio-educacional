---
name: nw-memory-game-design
description: Desenho de jogo da memória pedagógico no NW (virar duas cartas, achar o par que vale o mesmo). Use ao criar, ajustar ou revisar um jogo de pares: tamanho do tabuleiro, os dois eixos de dificuldade, espiada, vez, fim da criança e resumo da professora.
---

# Jogo da memória pedagógico no NW

Nasceu do Jogo da Memória (Clareira dos Vagalumes, dezembro de 2026). O que é FATO veio da pesquisa ou das provas; os números que dependem da criança são hipóteses do playtest (`games/jogo-da-memoria/08-PLAYTEST-PROFESSORA.md`).

## Procedimento
1. **O par ensina só se exigir equivalência.** As duas faces são representações diferentes da mesma ideia; par idêntico é memória visual pura. O que forma par: skill `nw-educational-matching`. Como provar que o par é inequívoco: `nw-math-pair-validation`.
2. **Tamanho pelo ano, em degraus pequenos.** 3 e 4 pares na estreia e no 3º ano; 6 pares no 5º ano; 8 é a subida; 10 e 12 só por escolha da professora. Aos 10 anos a memória visual guarda 3 ou 4 objetos (pesquisa, M09 e M11).
3. **Dois eixos de dificuldade, sempre separados:**
   - memória: número de pares, espiada, dicas;
   - matemática: o nível da família (1 a 3) e os temas.
   Nunca os dois no máximo: nível 3 só até 8 pares. Na tela, nomes diferentes para cada eixo (o painel cego confundiu "Fácil" do tamanho com "Do ano" do nível).
4. **Regra clássica, sem relógio.** Acerto continua a vez; erro passa a vez quando há mais de um jogador; acaba quando a mesa esvazia. Nenhum cronômetro, nenhum bônus de velocidade.
5. **Espiada inicial é ajuda opcional,** desligada a partir de 6 pares, curta e sem contagem regressiva. Não há estudo que a sustente (pesquisa, seção 2.8).
6. **Erro não é nota.** Com memória perfeita, 6 pares pedem cerca de 9,2 tentativas, com 2 a 5 erros inevitáveis. Nenhuma estrela, nenhuma "partida perfeita", nenhum ranking.
7. **O par achado fica à vista,** legível, com o selo de quem achou, até o fim: é o material da conversa.
8. **O fim da criança é separado do resumo da professora** (decisão D4 da Trilha):
   - a criança vê a mesa aberta, o progresso completo e uma frase curta; sem tentativas, sem quem ganhou;
   - o resumo fica atrás de um botão dela: pares, tentativas com a referência de memória perfeita, duração, temas com o nome que ela marcou, até 3 pares "Para revisar" com o aviso de que não é diagnóstico, e a sugestão da próxima partida;
   - a saída é o relato da aula, a nota dela ou fechar; "Jogar de novo" num toque, nunca sozinho.
9. **A explicação mora na conversa do fim,** e não numa trava a cada acerto. No fim, tocar num par achado o destaca para a professora perguntar "por que valem o mesmo?".
10. **A professora decide com poucos toques:** a configuração do ano já marcada, a última escolha do aluno lembrada, a capacidade dita antes de começar.
11. **Rejogar é sortear de novo** conteúdo e posições com a mesma regra; a mesa nunca muda no meio da partida.

## Critérios
- O par se decide pela equivalência, e nenhum traço de superfície o entrega no nível alto.
- 6 pares é o padrão do 5º ano; a recomendação nunca começa acima de 8.
- A tela da criança não mostra tentativas nem comparação; o resumo diz que errar também é memória e acaso.
- Nenhum modal bloqueia a jogada depois do acerto.
- Tudo o que é número da criança (6 pares, a espiada, o limiar de subir) está marcado como hipótese até as fichas da professora.

## Referências
`research/MEMORIA-E-ASSOCIACAO.md` (20 regras, 15 antipadrões, 12 hipóteses); `games/jogo-da-memoria/README.md`, `games/jogo-da-memoria/04-ESPECIFICACAO.md` e `games/jogo-da-memoria/MOTOR.md`; skills `nw-educational-game-design`, `nw-child-ux`, `nw-replayability`, `nw-adaptive-difficulty`.
