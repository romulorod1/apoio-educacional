# 01. Pesquisa: o que sustenta o desenho

Resumo da pesquisa da frente F2 (10/12/2026). A pesquisa inteira, com as 32 fontes (M01 a M32), a convenção LIDO, SÓ BUSCA e MEDIDA NOSSA, as 20 regras, os 15 antipadrões e as 12 hipóteses, está em `../../research/MEMORIA-E-ASSOCIACAO.md`. A simulação das tentativas está em `../../research/simula_memoria.js`.

**Nada aqui foi validado com aluno.** As regras são FATO das fontes mais INFERÊNCIA nossa para o NW; os números que dependem da criança são hipóteses do playtest (seção 4).

## 1. As ideias que decidem o jogo

- **O par ensina só se exigir equivalência.** Par idêntico mede memória de "o que está onde" e mais nada. O par por representações diferentes da mesma ideia é um exercício de tradução, o ponto difícil e valioso (M14, M15, M23).
- **A fluência do jogo precisa da conversa.** No Fractions Tutor, com 428 alunos de 4º e 5º ano, o apoio à fluência só rendeu junto com o apoio à compreensão (M15). O jogo é a metade fluência; a professora, no fim, é a metade compreensão.
- **Errar é, em boa parte, acaso.** Com memória perfeita, 6 pares pedem em média 9,2 tentativas, com 2 a 5 erros inevitáveis (M04, e a nossa simulação M05 com 20.000 partidas por tamanho). Tentativas não diagnosticam matemática.
- **Aos 10 anos a memória visual guarda 3 ou 4 objetos de uma vez** (M09, M11, M13). Por isso 6 pares é o padrão do 5º ano e 8 é o passo seguinte.
- **Calcular rouba a memória das posições** (M12). Toda carta se lê e se nomeia num golpe; problema curto no máximo 2 por mesa.
- **Toque de criança:** alvo de 2 cm ou mais, um gesto só (tocar), resposta em 100 ms, virada curta (M24, M25, S40).

## 2. As regras que o código segue (as 20 estão na pesquisa, seção 3)

| # | regra | onde ficou no NW |
|---|---|---|
| 1 | par por equivalência, faces diferentes | conferidor do motor (`faces_iguais`, `face_repetida`) |
| 2 | 6 pares no 5º ano; 8 é a subida; 10 e 12 só por escolha | `Memoria.recomendacao` e os tamanhos da janela de começar |
| 3 | cada carta se lê num golpe; no máximo 2 problemas por mesa | conferidor (`problemas_demais`) |
| 4 | nível 3 só até 8 pares | a recomendação nunca sugere nível 3 com 10 ou 12 pares; a janela desliga 10 e 12 no nível Desafio |
| 5 | misturar famílias a partir de 6 pares | `montarTabuleiro` escolhe em voltas, um par por família por volta |
| 6 | todo par é inequívoco | chave canônica e leituras plausíveis (`MOTOR.md`) |
| 7 e 8 | a explicação mora na conversa do fim; o par achado fica à vista | o fim da criança deixa a mesa inteira aberta; tocar num par achado o destaca |
| 9 | regra clássica, sem relógio | acerto continua a vez, erro passa; nenhum cronômetro |
| 10 | o par errado fica à vista até o toque, e esse toque só esconde | o toque durante o erro só esconde (ver a divergência no `04-ESPECIFICACAO.md`, seção 0) |
| 13 | virada de 250 a 350 ms, só `transform` e `opacity` | o app vira em 380 ms, valor da especificação; a diferença está registrada como hipótese |
| 15 | o relato não vira nota | `resumoDaPartida` com o aviso "errar também é memória e acaso" |
| 16 | a dificuldade sobe por sugestão, um eixo por vez | `recomendacao` devolve só texto; a professora aceita ou não |
| 17 | espiada opcional, desligada a partir de 6 pares | ajuda recolhida na janela de começar |

## 3. Os antipadrões vetados (os 15 estão na pesquisa, seção 4)

Par idêntico; par "pegadinha" ou ambíguo (`6 × 10` com `60 min`); traço de superfície que entrega o par no nível alto (`0,35` com `35%`); travar cada acerto com "explique por quê"; erro como nota ou estrela; tabuleiro grande por padrão; cronômetro; esconder o par errado em tempo curto demais para ler; reembaralhar depois do erro; carta com texto longo; virada lenta ou tremor; arrastar; espiada obrigatória com contagem; o par achado sumir da mesa; prêmio, moeda ou ranking.

## 4. O que é hipótese (o playtest decide)

H1 a H12 da pesquisa, seção 5, entre elas: 6 pares é o tamanho certo (H1); a criança lê o conteúdo, e não a forma (H2); "diga o que procura" ajuda (H3); a conversa do fim basta, sem travar cada par (H4); a espiada ajuda só no tabuleiro pequeno (H5); o problema curto cabe na carta (H6); 300 ms de virada é a medida certa (H8); o limiar "6 pares em até 12 tentativas" separa quem deve subir (H11); a professora não lê tentativas como desempenho em matemática (H12). O roteiro de observação está no `08-PLAYTEST-PROFESSORA.md`.

**Limite honesto (da própria pesquisa):** quase nenhuma fonte trata de jogo da memória com conteúdo matemático, de aula particular ou de tablet com um adulto ao lado. A ponte entre a pesquisa de representações e o jogo é inferência nossa.
