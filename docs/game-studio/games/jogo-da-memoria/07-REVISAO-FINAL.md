# Jogo da Memória: a revisão final

Duas revisões independentes, com a mesma régua: matriz ponderada de 0 a 100, mínimo 85, e falha crítica que não se compensa com nota (par matematicamente errado ou ambíguo, perda de dado da aula, travamento, dado real de aluno exposto, regressão na Trilha). Os relatórios completos ficam na pasta de coordenação do Drive do dono (`agents-comms-coordination\design\jogos\memoria\revisao\`), fora do repositório.

## As duas passadas

| | F5 (cabeça `7a905f5`) | F5c, diferencial (motor em `fa8d5d5`, tela em `745f5e4`) |
|---|---|---|
| Veredito | reprova | aprova com consertos |
| Nota | 75,5 | 86,5 |
| Falha crítica | C1: o bloco de cubinhos e "Cubo" na mesma mesa (o jogo dizia "Quase" para uma associação correta) | nenhuma |
| Painel cego dos prints (só as telas, sem código) | 7,0 de 10 | 7,9 de 10 |

## A matriz da F5c

| Critério | Peso | F5 | F5c |
|---|---|---|---|
| Pedagogia e integridade matemática | 20 | 13 | 18,5 |
| Sensação de jogo | 20 | 15 | 16,5 |
| Arte | 15 | 13 | 13,5 |
| UX da criança | 15 | 11 | 12,5 |
| Integridade funcional | 10 | 8 | 8 |
| Usabilidade para a professora | 10 | 7,5 | 8,5 |
| Desempenho e acessibilidade | 5 | 3,5 | 4,5 |
| Rejogabilidade | 5 | 4,5 | 4,5 |
| **Total** | 100 | **75,5** | **86,5** |

## O que foi consertado antes do merge

- **C1 e A1** (cubinhos com sólido; hora com duração e com o número da hora): consertados no motor, com a matriz de conflitos semânticos escrita à parte na prova. O revisor reproduziu com instrumento próprio: 0 ocorrências em 32.280 mesas, contra 2.508 e 164 no motor antigo.
- **A2** (a partida acabada não se perde nem entra duas vezes) e **N1**, o furo que a F5c achou nele (duas partidas com o mesmo texto: a segunda era dada como posta sem entrar no relato). A guarda passou a ser pela identidade da partida.
- **A3** (carta aberta cobrindo a vizinha em 12 pares): 0 px² de cobertura nas quatro medidas conferidas.
- **M4** (aviso de não diagnóstico no relato), **M5** e **M10** (a sugestão usa só as jogadas da criança, e só com pelo menos 2 pares e um terço da mesa), **M7** (leitor de tela), **B6** (a ficha da vez diz o mesmo que o Lume durante o erro).

Os consertos de N1, B6 e M10 entraram depois da F5c e voltaram ao mesmo revisor para revalidação na cabeça do PR.

## O que fica para depois (dívida registrada, nenhum bloqueia)

Ver `ROADMAP.md`, P1.9. Em resumo:

- **M9:** com 12 pares, a letra do problema fica com 13 px em 1024 x 640 (a especificação pede 16). Custo do critério de zero cobertura.
- **M6, parcial:** na mesa parada do fim nada mostra qual carta vai com qual; o toque acende a parceira.
- **M8, parcial:** a lista de temas da janela de começar é cortada pelo rodapé; "Introdução" e "Avançada" nomeiam dois tamanhos cada; o botão Jogar tem a cor das seleções (painel cego).
- **M11:** o resumo anterior pendente fica invisível enquanto há partida em andamento (não se perde). "Começar de novo" na pausa descarta a partida em andamento.
- **M1 e M2:** a prova de navegador segue sem venenos de código e com esperas fixas (20).
- **Baixos:** "50% de x" com "meia hora"; a sugestão de descer de 12 para 10 pares nos níveis 1 e 2; a base do job de CI no push é `HEAD^`; decimal de quatro casas no 6º ano; pares triviais da tabuada.

## O que só a criança real responde

A sensação de jogo (movimento e som) foi julgada por quadros e código, não por uma criança jogando. A legibilidade a distância, o tempo de leitura do erro, se o toque no fim ensina e se a sugestão acerta o ritmo do Marcelo são hipóteses até o playtest com a professora (`08-PLAYTEST-PROFESSORA.md`).
