---
name: nw-math-pair-validation
description: Validação matemática de pares e de mesas nos jogos do NW. Use ao criar ou mudar um gerador de pares, um conferidor ou a prova dele: chave canônica, frações exatas, leituras plausíveis, números de enunciado, formato pt-BR, capacidade, poucos_pares, prova por partição com muitas sementes e venenos com controle positivo.
---

# Validação matemática de pares

Do `memoria.js` e do `_teste/testa_memoria.js` (dezembro de 2026). Um par matematicamente errado ou ambíguo é falha crítica: não se compensa com nota.

## Procedimento
1. **Chave canônica calculada da face:** dimensão mais valor exato, em inteiros (`n:3/4`, `tempo:60` em minutos, `cap:1000` em mL, `comp:100` em cm). Duas cartas são par **se e somente se** as chaves são iguais; o id do par é só etiqueta.
2. **Fração exata, nunca ponto flutuante.** Racional irredutível em inteiros; decimal só se for finito.
3. **Leituras plausíveis:** a chave mais o que uma criança leria. A magnitude ingênua do número à vista ("60 min" e "6 × 10" leem 60; "1 L" e "1 km" leem 1); o cubo que também é bloco; o relógio com os ponteiros trocados. **Os números escritos num enunciado também são leituras:** "16 figurinhas entre 4 amigos" não divide a mesa com "16" nem com "4 × 4". Nenhuma leitura liga cartas de pares diferentes.
4. **Mesa válida:** cada chave em exatamente 2 cartas; faces do par diferentes; nenhuma face repetida; nenhuma leitura ambígua; tópicos, tabuadas e nível dentro do pedido; o número de cartas pedido; no máximo 2 problemas; nenhum par de superfície no nível 3; concluível. O conferidor devolve a lista de problemas com código, vazia se vale.
5. **Formato da escola, igual em tudo:** vírgula decimal, ponto de milhar a partir de 1.000 em conta, resultado, medida e enunciado ("1.000 − 290", "1.000 mL"); sinais `×`, `÷` e `−` (U+2212), nunca hífen nem travessão.
6. **Capacidade declarada antes:** quantos pares distintos e sem ambiguidade a seleção comporta, para a tela avisar e desligar o tamanho maior. Acima dela, o erro `poucos_pares` (com `achados` e `pedidos`), **nunca uma mesa menor calada**.
7. **Abaixo da capacidade, montar nunca falha:** se as voltas não bastam, a busca exata usa os candidatos de **todas** as tentativas, e não só da última.
8. **Prova por partição, com muitas sementes:** cada família sozinha, todo par de duas famílias, o misto e o recomendado de cada ano, mistos sorteados, todos os níveis e tamanhos. Toda semente cai em exatamente um balde: mesa que sai e confere, ou `poucos_pares` declarado acima da capacidade. Nenhuma escapa.
9. **Segundo cálculo independente:** a prova não usa a chave do motor. Frações em BigInt, unidades em outra base (segundos, milímetros, gramas, mililitros), problemas lidos pelas palavras.
10. **Venenos com controle positivo:** mesas feitas à mão que o conferidor TEM de recusar (`3 × 4` com `6 × 2`; `1/2`, `0,5` e `50%`; `60 min` com `6 × 10`; o 16 do enunciado), cada uma com a mesa certa que passa. Venenos do código, cada um no seu processo, e o controle sem veneno sem a marca de "visto".
11. **Rode a prova inteira quando o motor mudar.** A rápida (poucas sementes) não achou a falha de 6,4% que a inteira achou.
12. **Confira uma amostra à mão.** A amostra de 12 mesas da coordenação achou o ponto de milhar divergente e o 16 do enunciado, que a prova não cobrava.

## Critérios
- Prova inteira sem defeito; o 5º ano com 6 e 8 pares nunca em `poucos_pares`.
- Todo veneno visto; o controle positivo passa.
- Nenhuma busca de capacidade bate no limite de corte.

## Referências
`games/jogo-da-memoria/MOTOR.md` (a regra de integridade); `games/jogo-da-memoria/06-TESTES-E-EVIDENCIAS.md` (números e venenos); `_teste/testa_memoria.js`; `knowledge/LICOES-DO-CICLO.md` (lições do Jogo da Memória).
