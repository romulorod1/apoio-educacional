---
name: nw-educational-matching
description: Como escolher o que forma par num jogo de associação do NW (memória, ligar colunas, dominó de equivalências). Use ao criar ou revisar famílias de pares: representações diferentes da mesma ideia, atalho de superfície, nível sem atalho de algarismos, associação conceitual.
---

# O que forma par

Destilado das famílias do `memoria.js` (33 famílias, do 3º ao 6º ano) e da pesquisa do Jogo da Memória. O par é um exercício de tradução entre representações: é o ponto difícil e valioso (pesquisa, M14 e M15).

## Procedimento
1. **Duas representações diferentes da mesma ideia.** Exemplos que estão no motor:
   - fração e decimal (`3/4` e `0,75`); fração ou decimal e porcentagem (`3/5` e `60%`);
   - frações equivalentes (`3/4` e `9/12`); figura e fração (pizza com 3 de 8 pintadas e `3/8`);
   - conta e resultado (`7 × 8` e `56`); problema curto e resultado;
   - grandeza em duas unidades (`1 h` e `60 min`, `1,5 kg` e `1.500 g`);
   - bloco de cubinhos e o volume ("24 cubinhos"); sólido e nome; sólido e planificação; relógio e hora.
2. **Associação conceitual também vale** (sólido desenhado com o nome), desde que só uma carta da mesa responda à outra.
3. **Cada carta se lê e se nomeia num golpe:** uma conta de uma operação, um número, uma fração, uma grandeza, uma figura. Problema com no máximo 10 palavras, e no máximo 2 problemas por mesa (calcular rouba a memória das posições).
4. **Marque o atalho de superfície.** Um par que se resolve pelos algarismos à vista (`0,35` com `35%`, `3/10` com `0,3`) é `superficie: true` e só sai nos níveis 1 e 2. No nível 3 a equivalência precisa de conta: `7/20` com `0,35`, `3/5` com `60%`.
5. **A cor é do tipo de face, nunca do par.** Todas as pizzas da mesma cor, todos os blocos do mesmo azul; o verso é idêntico em todas as cartas.
6. **Família nova entra pelo nível 1, com a forma mais familiar:** pizza e barra antes de cubinhos; `1/2` e `0,5` antes de `3/20` e `0,15` (pesquisa, regra 20).
7. **Misture famílias a partir de 6 pares,** um par por família por volta, sem dois pares da mesma ideia; no misto, nenhum tema some.
8. **Concepção errada não é par, e também não sai da mesa.** `1/4` com `0,4` é conversa da professora ou carta da Trilha, nunca par "pegadinha". Mas se `1/4` e `0,4` caírem em pares diferentes na mesma mesa, ficam: distinguir é o desafio pedagógico legítimo. O que sai da mesa é só o conflito semântico defensável, a associação que um professor aceitaria como certa (bloco de cubinhos e "Cubo"; 4:00 e 4 h; "meia hora" e 1/2): ali a criança acerta e o jogo diria "Quase". Regra prática: se a professora diria "isso também está certo", separe; se diria "olha de novo", deixe (skill `nw-math-pair-validation`, itens 3a e 3b).
9. **Cada família declara** tópico do banco (`MAT05-04`), anos, tema (o nome do botão), grupo e níveis. O tema é o nome que a professora vê na tela e no resumo, não o título do banco.

## Critérios
- Nenhum par com faces iguais nem com a mesma figura duas vezes.
- Nenhum par de superfície no nível 3 (veneno `--envenenado-superficie-no-3`).
- A figura dá para contar a distância de leitura: toda fatia e todo cubinho com contorno.
- O resumo e a tela mostram o tema com o nome do botão marcado.

## Referências
`games/jogo-da-memoria/MOTOR.md` (famílias por tema, capacidade de cada uma); `research/MEMORIA-E-ASSOCIACAO.md` (regras 1, 3, 5, 20; antipadrões 1 a 3); `research/MECANICAS-PEDAGOGICAS.md` (B02, achar o par); skill `nw-math-pair-validation` para provar que o par é inequívoco.
