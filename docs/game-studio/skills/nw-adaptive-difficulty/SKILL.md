---
name: nw-adaptive-difficulty
description: A recomendação da próxima partida nos jogos do NW. Use ao sugerir tamanho, nível ou temas a partir das últimas partidas: referência de memória perfeita, folgas para subir e descer, só sugestão em texto, nada muda sozinho, nunca nível 3 com 10 ou 12 pares.
---

# Recomendar a próxima partida

Do `Memoria.recomendacao` (`memoria.js`) e da tela do resumo do Jogo da Memória. A professora decide; o app só sugere.

## Procedimento
1. **Ponto de partida pelo ano escolar** que o app já guarda (`anoEscolarCadastrado`):
   - 3º ano: tabuada, metade e terço, relógio; 4 pares; nível 1;
   - 4º ano: multiplicação, divisão, frações equivalentes; 6 pares; nível 1;
   - 5º ano: frações, decimais e porcentagens; 6 pares; nível 2;
   - 6º ano: frações equivalentes, fração e decimal, porcentagem; 8 pares; nível 2;
   - sem ano: o padrão do 5º.
   O ano recomenda e filtra o padrão; nunca bloqueia outro tema.
2. **Depois, a última escolha do aluno** vence a recomendação do ano na abertura (guardada no aparelho).
3. **A régua é a memória perfeita, não a nota.** Referência de tentativas com memória perfeita, por conta exata: 3 pares 4,3; 4 pares 5,9; 6 pares 9,2; 8 pares 12,4; 10 pares 15,6; 12 pares 18,8.
4. **Subir:** se a última partida, completa, ficou até 30% acima da referência, sugerir o próximo tamanho, até 8 pares. Com 6 pares, isso é até 11 tentativas (9,2 × 1,3 = 11,96); a pesquisa propunha "até 12", e a conta do motor deixa o 12 de fora. **Em 8 pares, sobe o nível** (até o 3); 10 e 12 pares nunca são sugeridos, só escolhidos pela professora. Até `f2b91bd` a sugestão de nível nunca saía (0 em 969 combinações: o ramo exigia "sem tamanho acima" e "até 8 pares" ao mesmo tempo); consertado em `b5c7901`, com prova que exige a sugestão de nível em 8 pares e a ausência de 10 e 12.
5. **Descer:** a partir de 2,2 vezes a referência, sugerir o tamanho abaixo.
6. **Um eixo por vez.** Nunca sobe tamanho e nível juntos.
7. **Nunca o nível 3 com 10 ou 12 pares** na sugestão (nem para descer de 12 para 10 no nível 3). A professora ainda pode escolher; o motor aceita.
8. **Só texto, transparente:** "A última partida teve 8 tentativas para 6 pares; com memória perfeita, a referência é de cerca de 9,2. Sugestão: subir para 8 pares." Com um botão para usar na próxima; nada muda sozinho, nada muda no meio da partida.
9. **As últimas partidas ficam no aparelho** (as 5 mais recentes, sem dado novo na nuvem); o modo teste não conta.
10. **O que não entra na conta:** dicas, erros de memória por jogador, quem ganhou. Com dois jogadores, a sugestão usa só as jogadas da criança (pares e tentativas dela, levados à escala da mesa); com menos de 2 pares da criança (ou de um terço da mesa), não há sugestão: um par de sorte não vira "subir" (revisão F5c, M10).

## Critérios
- Prova do motor: a recomendação de cada ano, a sugestão de subir e de descer, e nunca o nível 3 com 10 ou 12 pares.
- O texto nunca chama tentativa de erro de matemática nem de nota.
- Os limiares (30% e 2,2 vezes) estão marcados como hipótese H11 até as fichas da professora.

## Referências
`games/jogo-da-memoria/MOTOR.md` (referência do acaso e recomendação); `research/MEMORIA-E-ASSOCIACAO.md` (regras 2, 4 e 16; M04 e M05; H11); `research/simula_memoria.js`; skill `nw-memory-game-design`.
