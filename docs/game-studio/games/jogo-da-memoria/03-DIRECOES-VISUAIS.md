# 03. Três conceitos de arte e a escolha

Frente F3, 10/12/2026. Fonte: a comparação da direção de arte, `COMPARACAO.md`, na pasta de coordenação do Drive do dono (`agents-comms-coordination\design\jogos\memoria\conceitos\`). As imagens dos três conceitos e o protótipo (`prototipo\index.html`) ficaram lá; aqui estão só os lado a lado e a partida vencedora (`evidence/conceito-*.jpg`).

**FATO:** são conceitos fotografados em emulação, num protótipo só. **AVALIAÇÃO:** as notas, de uma avaliadora, sobre imagem parada. Nenhum aluno viu estas telas.

## Como foi feito

- Um protótipo só, com a mesma estrutura de tela e o mesmo estado de partida nos três temas: 6 pares, dois achados (um pelo aluno, um pela professora), duas cartas à vista que não combinam e seis para baixo. A comparação é da arte, e não da sorte do print.
- Os mesmos pares do 5º ano nos três: pizza com 3/8 pintado e `3/8`, bloco 2 × 3 × 4 e "24 cubinhos", `1/2` e `50%`, `1 h` e `60 min`, `7 × 8` e `56`, cilindro e "Cilindro".
- Tudo em SVG e CSS, com a Baloo 2 e a Nunito do app.

## Os três conceitos

| | 1. Clareira dos Vagalumes | 2. Jogada Ensaiada | 3. Bicho Secreto |
|---|---|---|---|
| mundo | a floresta da Trilha, à noite | o gramado de futebol visto de cima | um fliperama de pixels |
| o que avança a cada par | uma lanterna do varal acende, com a cor e a forma de quem achou | um passe; o último par é o gol | um bloco do monitor revela um bicho |
| companheiro | Lume, um vagalume (a luz dele é a dica) | Capi, uma capivara técnica | Bit, um robozinho |

## As notas (de 1 a 5)

| critério | Clareira | Jogada | Bicho Secreto |
|---|---|---|---|
| qualidade artística | 4 | 3 | 3 |
| ludicidade | 4 | 5 | 4 |
| faixa etária (3º ao 6º) | 4 | 3 | 4 |
| legibilidade matemática | 5 | 4 | 4 |
| hierarquia visual (prova do cinza) | 5 | 3 | 4 |
| facilidade de toque | 5 | 5 | 5 |
| identidade própria | 4 | 4 | 3 |
| consistência com o NW e a Trilha | 5 | 3 | 2 |
| desempenho no tablet | 4 | 5 | 5 |
| viabilidade (JS puro, CSS, SVG) | 4 | 4 | 4 |
| **soma** | **44** | **39** | **38** |

A justificativa de cada nota está na `COMPARACAO.md`.

## Por que a Clareira venceu

1. **A matemática manda na tela.** O chão é escuro e calmo, e a carta virada é o ponto mais claro. Em cinza, a ordem de força fica certa sem ajuste; na Jogada, o verso escuro de borda branca ficou mais forte que a carta virada.
2. **O progresso é um objeto do mundo, com fim à vista.** Um varal com uma lanterna por par responde a "quanto falta" e "quem achou", sem placar de painel e sem prêmio.
3. **É o mesmo mundo da Trilha:** traço, tokens, a raposa e a coruja nas fichas, os sons.
4. **Escala sem redesenho** de 3 a 12 pares, deitado, em pé e a 1024 x 640 (fotografado no protótipo).
5. **O companheiro tem função:** a dica é o Lume iluminar uma fileira; ele fica quase sempre calado.

Das outras duas, a Clareira levou o tom de time da Jogada ("Foram vocês.", um varal só para os dois) e a carta grossa, com lombo, do Bicho Secreto.

## Depois da escolha: a pintura (F3b, 10/12/2026)

A comparação foi feita com os três em vetor. A coordenação olhou a Clareira ao lado da Trilha pintada, achou o fundo em vetor chapado e pediu a pintura, pelo mesmo caminho da Trilha (edição sobre esboço, com IA). Ficou melhor:

| imagem | o que mostra |
|---|---|
| `evidence/conceito-lado-a-lado-partida-1280x800.jpg` | vetor e pintura, tablet deitado |
| `evidence/conceito-lado-a-lado-partida-800x1280.jpg` | vetor e pintura, tablet em pé |
| `evidence/conceito-lado-a-lado-12pares-1280x800.jpg` | vetor e pintura com 12 pares |
| `evidence/conceito-lado-a-lado-cinza-1280x800.jpg` | os dois em cinza (a hierarquia continua) |
| `evidence/conceito-clareira-partida-1280x800.jpg` | a partida vencedora, já pintada, no protótipo |

Com a pintura, a nota de qualidade artística sobe de 4 para 5 e a de desempenho continua 4 (saem dois filtros SVG, entra uma imagem de 4,1 MB decodificada). O vencedor não muda. O contraste do verso contra o chão pintado só passa de 3:1 com o véu de CSS de 40% (MEDIDO; `04-ESPECIFICACAO.md`, seção 10). Por causa da pintura, a janela de começar leva "Cenário ilustrado com ajuda de IA." Arquivos, prompts, custo (887,08 neurons em 8 chamadas) e licença: `04-ESPECIFICACAO.md`, seções 6 e 11, e `../../design-system/ASSET_MANIFEST.md`.

## O que ficou como opção futura (não decidido)

- **A Jogada Ensaiada como segundo tema,** escolhido pela criança, se o playtest mostrar que o aluno pede futebol (custo estimado P a M; hipótese 14 da especificação).
- **O Lume sem rosto para o 6º ano** em diante (hipótese 13 da especificação; não desenhado).

## Limites desta comparação

- Uma avaliadora só, sobre imagem parada; movimento, som e a reação de uma criança de 10 anos não foram medidos.
- A Jogada e o Bicho Secreto só foram desenhados deitados com 6 pares; o retrato, os 12 pares e o celular só no vencedor.
- Ludicidade e faixa etária são as notas mais frágeis: só o playtest decide.
