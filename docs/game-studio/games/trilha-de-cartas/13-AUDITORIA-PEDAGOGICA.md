# 13. Auditoria de integridade pedagógica (03/12/2026)

Pedido do dono (seção 4): investigar a carta identificada como Frações com a pergunta "Quanto é 8 × 6?", sem presumir a causa, e ampliar para a correspondência entre disciplina, assunto e pergunta, o ano, a dificuldade, a correção, a resposta única, as alternativas, a ambiguidade, a repetição, a distribuição entre assuntos, a coerência entre a casa e a carta e o retorno ao errar.

Cada afirmação abaixo está marcada como **FATO MEDIDO** (com o comando ou o lugar no código) ou **INFERÊNCIA**.

## 1. Resumo

| pergunta | resposta |
|---|---|
| De onde veio a carta "Frações, Quanto é 8 × 6?" | Do baralho sintético da bancada de validação (`_teste/_valida_mundo.js`, PR #267), que cria 24 multiplicações e reveza a etiqueta entre três assuntos. É dado de teste mal rotulado. |
| Acontece com a professora? | Não por esse caminho: a etiqueta que a carta mostra é o `assunto` da própria carta, e nos 5 baralhos reais (252 cartas) nenhuma multiplicação solta tem etiqueta de outro assunto. Mas a leitura achou 1 carta real fora do assunto com certeza (`hist3-18`) e 3 prováveis. |
| O jogo troca o assunto sozinho? | Em um caso: quando o assunto da casa acaba no monte NO MEIO da partida, a casa dá carta de outro assunto e a tela continua dizendo "Aqui sai uma carta de X". Não acontece na 1ª partida de um baralho; aparece a partir da 3ª seguida. Este PR tira a casa do assunto que já começa a partida sem carta, o que reduz o caso; o texto da tela fica para a frente da tela. |
| Gabarito errado nos baralhos reais | 0 em 252. |
| Defeito de distribuição | O tabuleiro só dava casa aos 4 primeiros assuntos. Em 3 dos 5 baralhos reais havia assunto sem casa. Corrigido neste PR: tem casa todo assunto que tem carta na partida. |

## 2. O caso "Frações com 8 × 6"

**FATO MEDIDO.** A etiqueta da carta na Trilha é montada em `app.js` com `c.assunto` (a `jt-tag` da carta aberta), junto da matéria e do ano do baralho. Ela não vem da casa do tabuleiro.

**FATO MEDIDO.** A bancada montava o baralho assim (`_teste/_valida_mundo.js`, como entrou na main pelo PR #267, commit 454dce2):

```js
for (let i = 1; i <= 24; i++) {
  const a = 2 + (i % 7), b = 3 + (i % 5);
  d.cartas.push(S.carta('mu-' + ..., ['Multiplicação', 'Frações', 'Horas e minutos'][i % 3], 'alternativas',
    { enunciado: 'Quanto é ' + a + ' x ' + b + '?', ... }));
}
```

Com `i = 13`: `a = 8`, `b = 6` e `13 % 3 = 1`, a etiqueta "Frações". É a carta `mu-13`, a da evidência. Das 24 cartas, todas multiplicações, 8 dizem Multiplicação, 8 dizem Frações e 8 dizem Horas e minutos.

**FATO MEDIDO.** O conferidor do formato (`conferirBaralho`) aceita esse baralho: ele confere a forma (o assunto da carta está na lista do baralho), e não o conteúdo. Por isso ninguém viu.

**Reprodução.** `node _teste/testa_integridade_pedagogica.js`, seção 1: monta o baralho com as mesmas linhas, mostra a `mu-13` e prova que o conferidor pedagógico novo o recusa (`mesma_pergunta`: a mesma pergunta em três assuntos) e aceita o mesmo baralho com a etiqueta certa.

**A outra pista (protótipo do diretor de arte, parecer 2, achado A4).** O painel dizia "Vai para uma casa de Frações" e a carta abria como "carta de Multiplicação: Quanto é 6 x 7?". O parecer já perguntava se era dado fixo de teste ou comportamento. **INFERÊNCIA:** no protótipo, que é uma página à parte e não o app, é dado fixo (a mesma carta se repete nas gravações, até em casa de ponte); o código do protótipo não foi lido nesta auditoria. No app existe um caminho real que dá esse mesmo efeito, descrito e medido na seção 6.1.

**Correção.** A bancada passou a usar `S.baralhoDoMundo()` (em `_teste/_jogos_sinteticos.js`): os mesmos 24 ids, o mesmo assunto e o mesmo nível por carta, e a pergunta do assunto da etiqueta (a `mu-13` virou "Quanto é 8/12 + 6/12?"). As outras três bancadas que geram multiplicações (`_prints_tabuleiro.js`, `testa_jogos_circuito_navegador.js`, `testa_jogos_j5_navegador.js`) já usavam a etiqueta "Multiplicação" em todas. As evidências antigas do PR #267 continuam mostrando a carta errada; as próximas saem certas.

## 3. De onde vêm as perguntas

**FATO MEDIDO.** Não existe banco de questões no repositório, nem gerador de pergunta por assunto. As cartas chegam em baralhos no formato 1 (JSON), escritos fora do app (por agente a partir da lista da escola, ou "ia" sem lista de base), conferidos por `jogos/confere_baralho.py` e publicados na conta dela por `jogos/publicar_baralhos.py`. Cada carta nasce `para_conferir` e só entra no monte depois que a professora aprova.

**FATO MEDIDO.** O assunto do baralho é texto livre ("Horas e duração"). Não é um id do índice de assuntos do NW (`banco/topicos`). O índice tem ids e ano por assunto, mas não tem código da BNCC por assunto (há códigos da BNCC só nas notas do grafo de matemática, 42 diferentes), e História e Geografia começam no 4º ano.

**A professora escolhe:** o baralho, as cartas aprovadas, a opção de cartas já usadas, o tamanho e a regra. Nada desta auditoria tira essas escolhas. Não há escolha de assunto por partida hoje: todos os assuntos do baralho entram.

## 4. Método e amostra

**Amostra: o censo.** Os 5 baralhos reais, 252 cartas, todas lidas. Não houve sorteio.

| baralho (id) | matéria e ano | cartas | assuntos | origem das cartas |
|---|---|---|---|---|
| `4ano-mat-recuperacao` | Matemática, 4º ano | 64 | 7 | 48 de lista, 16 de IA |
| `4ano-cie-recuperacao` | Ciências, 4º ano | 52 | 5 | 52 de IA |
| `3ano-hist-trabalho-lazer-patrimonios` | História, 3º ano | 48 | 4 | 48 de lista |
| `3ano-port-frases-m-n-verbos-pronomes` | Língua Portuguesa, 3º ano | 48 | 5 | 48 de lista |
| `3ano-geo-agua-solo-vegetacao` | Geografia, 3º ano | 40 | 4 | 39 de lista, 1 de IA |

Por tipo: 131 de alternativas, 52 de verdadeiro ou falso, 34 de pares, 28 de número, 7 abertas.

**Como foi lido.**
1. Cópia dos baralhos sem `para`, `motivo` e `fontes` (onde há nome de aluno), fora do repositório.
2. Três revisores independentes (agentes que não viram este raciocínio nem o código), com uma rubrica de 9 itens (as 7 perguntas da seção 9, com o nível, as alternativas e a repetição em itens separados): Matemática; Ciências e Geografia; História e Português. Cada um declarou ter lido todas as cartas e refeito as contas.
3. Leitura própria do baralho de Matemática inteiro, e de cada carta com achado de severidade média dos outros baralhos, no texto da carta.
4. Conferidor pedagógico (`jogos/confere_pedagogia.js`) nos 5 baralhos.
5. Partidas simuladas no motor de verdade (`_teste/_simula_casa_carta.js`): 300 partidas por baralho, e 100 séries de 4 partidas seguidas do mesmo aluno, com semente.

**Limites.** Um revisor por baralho (só Matemática teve dois). Os revisores são modelos de linguagem: História e Geografia do 3º ano vêm do livro da escola, que eles não leram, e várias cartas só se sustentam pelo livro. As figuras (relógio e termômetro) foram conferidas pelo dado, não pelo desenho. As partidas simuladas respondem certo com 70% de chance ao acaso: servem para contar cartas e casas, não para dizer como uma criança joga.

## 5. Achados por severidade

### Alta (ensina errado ou gabarito errado)

**FATO MEDIDO.** Nenhum. 0 gabaritos errados em 252 cartas, pelos três revisores e pela releitura de Matemática. O conferidor do formato já recalcula a `conta` de 26 das 28 cartas de número.

### Média

| carta | o problema | certeza |
|---|---|---|
| `hist3-18` | Etiqueta "Lazer ontem e hoje", num baralho de História. A pergunta é "Que palavra é o nome de um estado?" (Fortaleza, praia, Ceará). É de Geografia ou de Português. Veio da lista da escola. | certa |
| `hist3-41` | Etiqueta "Lazer ontem e hoje". A afirmação é sobre o tamanho das câmeras, que é do assunto "Profissões" (o fotógrafo). | provável |
| `mat4-54` | Etiqueta "Multiplicação e divisão em problemas". É tabuada solta (6 × 7, 8 × 4...), sem problema. É o parente real do caso da bancada, com a etiqueta ao menos da operação certa. | provável |
| `port3-35` | Etiqueta "Verbos no passado". A frase é do futuro ("vai trocar"). Serve de contraste, mas a carta não treina o passado. | provável |
| `mat4-35` | A explicação diz "1 hora tem 60 minutos, e não 100", e a afirmação da carta é "Meia hora tem 50 minutos". O 100 não está em lugar nenhum. O gabarito está certo. | certa |
| `port3-29`, `port3-32` | A explicação diz "O M só aparece antes de P e de B". Ao pé da letra é falso (mamãe, amor). O certo: antes de consoante, só antes de P e B. O gabarito está certo. | certa |
| `cie4-07` | Pares: "Passar na peneira" também separa "areia e pregos bem pequenos", e "catar com a mão" também serve a "farinha e feijão". Só o "melhor jeito" e a eliminação resolvem. | provável |
| `geo3-16` | Pares: "Pantanal" ligado a "Tem os três tipos de planta" mistura um lugar com tipos de planta, e o verso serve a quase toda floresta. | provável |
| `hist3-16`, `hist3-17`, `hist3-32`, `hist3-39`, `hist3-46` | Verdadeiro ou falso e alternativas que só valem pelo livro da escola (lazer de operário e de família rica, "só os profissionais sabiam usar as câmeras", "já era noite", as brincadeiras que são patrimônio no Rio). | dúvida: conferir com o livro |

### Baixa (estilo)

**FATO MEDIDO**, pela contagem dos achados dos revisores. São pisos: cada revisor listou no máximo 15 achados de baixa por baralho.
- nível que não bate com a dificuldade: ao menos 16 cartas (por exemplo `mat4-23` e `mat4-36` como aprofundamento, `hist3-12`, `hist3-29`, `cie4-22`);
- dica que entrega a resposta: ao menos 21 cartas (por exemplo `mat4-06`, `mat4-24`, `mat4-45`, `cie4-44`, `geo3-08`, `port3-26`);
- alternativa errada absurda ou certa entregue pelo formato: ao menos 17 cartas (por exemplo `mat4-38`, `hist3-30`, `hist3-34`, `hist3-35`, `geo3-19`, `cie4-28`);
- a mesma resposta decorável em várias cartas: ao menos 18 grupos (a roleta de `mat4-26`, `60`, `61` e `62`; o operador de telefonia em 7 cartas de História; o produtor da cadeia alimentar em 5 de Ciências).

## 6. Números

| item do pedido | nos 252 | como foi medido |
|---|---|---|
| gabarito errado | 0 | leitura (3 revisores, e Matemática duas vezes); `conta` recalculada em 26 cartas |
| mais de uma resposta certa | 0 com certeza; 2 prováveis (`cie4-07`, `geo3-16`); 2 em dúvida (`hist3-17`, `hist3-08`) | leitura |
| ambíguas ou que dependem do livro | 5 de severidade média (as de História acima); ao menos 15 de baixa | leitura |
| fora do assunto da etiqueta | 1 com certeza (`hist3-18`); 3 prováveis (`hist3-41`, `mat4-54`, `port3-35`) | leitura |
| fora do ano | 0 de severidade média. Observações: `mat4-40` (três escolhas na combinação), `cie4-25` (nomes das mudanças de estado), `geo3-24` (ler 400 000 no 3º ano) | leitura |
| explicação imprecisa | 3 (`mat4-35`, `port3-29`, `port3-32`) | leitura |
| alternativas implausíveis ou que entregam | ao menos 17 pela leitura; 6 pelo conferidor (`certa_entregue`) | leitura e `confere_pedagogia.js` |
| erros do conferidor pedagógico | 0 | `node jogos/confere_pedagogia.js <pasta>` |

**Adequação ao ano, contra o índice do NW (INFERÊNCIA, por comparação de títulos feita à mão).** Português do 3º ano: "M antes de P e B" (no índice, `POR04-T10`, 4º ano), "Pronomes pessoais" (`POR04-T17`, 4º ano) e "Verbos no passado" (`POR04-T18`, 4º ano) estão um ano à frente no índice; "Tipos de frase" está no 3º (`POR03-T20`). O baralho segue a prova da escola da aluna, que é a referência de uma professora particular. Matemática do 4º ano: "Chances" casa com `MAT04-11`, "Conversão de unidades de tempo" com `MAT04-10`, "Multiplicação e divisão em problemas" com `MAT04-03` e `MAT04-04`; "Combinações" e "Operação inversa" não têm assunto próprio no índice (são habilidades da BNCC do 4º ano: EF04MA08 pela leitura do revisor, e EF04MA13 de memória do auditor, a confirmar). Ciências do 4º ano: os 5 assuntos têm bloco no índice do 4º ano (`CIE04-T01` a `T25`). História e Geografia do 3º ano: o índice não tem 3º ano.

### 6.1 A casa do tabuleiro e a carta

**FATO MEDIDO** (`jogos.js`, `escolherCarta`): na casa de assunto, o motor pega a primeira carta daquele assunto entre as que voltam e o monte; **se não houver nenhuma, pega a primeira da fila, de qualquer assunto**. A tela diz "Aqui sai uma carta de X" na casa e "uma casa de X" no balão, e a carta mostra a etiqueta verdadeira dela (Y).

**FATO MEDIDO** (simulação, `--partidas 300 --sequencia 4`, um aluno, tamanho médio, 70% de acerto):
- enquanto há carta do assunto da casa, a casa nunca deu carta de outro assunto (0 em 2.983 casas de assunto por baralho);
- na 1ª partida de um baralho: 0% das casas de assunto com carta de outro assunto, nos 5 baralhos;
- com a opção padrão ("novas e as que errou"), o monte encolhe de partida em partida. Na 4ª partida seguida, ANTES deste PR, a troca aparecia em 26,2% (Matemática), 17,9% (Ciências), 32,2% (Português), 35,8% (Geografia) e 54,3% (História) das casas de assunto; em História, 99 de 100 séries tinham ao menos uma. DEPOIS deste PR (o assunto que já começa a partida sem carta não ganha casa, e as casas revezam entre todos os outros): 4,3%, 6,1%, 10,3%, 23,6% e 23,6%. O que sobra é o assunto que acaba no meio da partida.

**INFERÊNCIA.** É o caminho real para "casa de Frações, carta de Multiplicação". Não é erro de dado, e a partida não pode parar por falta de carta. O que falta é a tela dizer a verdade nesse momento ("acabaram as cartas de X; esta é de Y"), ou a janela de começar avisar que o assunto está no fim. Fica para a frente da tela (seção 11).

### 6.2 Distribuição entre os assuntos

**FATO MEDIDO, antes da correção.** `novoCircuito` dava casa só aos 4 primeiros assuntos (`MAX_ASSUNTOS_NO_CIRCUITO = 4`). Nos baralhos reais com mais de 4:

| baralho | assuntos sem casa | parte deles no baralho | parte nas cartas viradas |
|---|---|---|---|
| Matemática (7 assuntos) | Multiplicação e divisão em problemas; Temperaturas; Chances | 40,6% | 14,2% |
| Ciências (5) | Calendário e fases da Lua | 17,3% | 6,3% |
| Português (5) | Texto de reclamação | 14,6% | 4,0% |

**FATO MEDIDO, depois da correção** (as casas revezam entre todos os assuntos com carta na partida): Matemática 13,1%, 12,5% e 13,0% para os três; Ciências 17,3%; Português 16,0%.

**FATO MEDIDO (achado da revisão adversarial, corrigido antes do merge).** A primeira versão da correção dava casa a todo assunto da LISTA do baralho, com ou sem carta na partida. Com 7 assuntos na lista e carta só de 4 deles (a professora aprovou só esses, ou o aluno já acertou os outros), 39% das casas de assunto davam carta de outro assunto desde a primeira jogada; antes do PR era 0%. E com dois alunos (casa de duelo) e 8 assuntos, um assunto ficava sem casa. Hoje: a casa só existe para assunto com carta na partida, e com mais de 4 assuntos a conta das casas ignora as de duelo. As duas coisas têm prova e veneno.

**FATO MEDIDO.** As casas dividem por igual entre os assuntos, e não pela quantidade de cartas: em História, "Profissões" tem 54,2% das cartas e 33,0% das viradas. **INFERÊNCIA:** é desejável (nenhum assunto some), mas o assunto com poucas cartas acaba primeiro.

### 6.3 Repetição numa partida

**FATO MEDIDO** (300 partidas, um aluno, média): 14,7 cartas viradas por partida, 11,1 diferentes; 2,9 cartas voltaram na mesma partida. Toda repetição é a carta errada que volta 3 rodadas depois (regra do jogo). No modelo de resposta ao acaso, uma carta chegou a aparecer 5 vezes; **INFERÊNCIA:** com criança de verdade, que leu a explicação, deve ser menos.

**FATO MEDIDO.** Nenhuma carta repetida dentro de um baralho (mesma pergunta e mesma resposta): 0 em 252.

## 7. O retorno ao errar, hoje

**FATO MEDIDO** (`app.js`, a tela de erro da carta): "Não foi dessa vez, <nome>. A resposta é <a certa>.", a `explicacao` da carta, "Esta carta volta daqui a 3 rodadas. Você não perde casa." e o botão Continuar. Nos pares, a lista dos pares certos. Na aberta, a resposta esperada, e a professora decide.

**FATO MEDIDO.** Toda carta real tem explicação (campo obrigatório): de 8 a 41 palavras, mediana de 15 a 27 por baralho. 157 das 252 têm dica.

**FATO MEDIDO.** A explicação é uma só por carta: é a mesma para qualquer alternativa errada. O formato não tem explicação por alternativa.

**INFERÊNCIA.** O retorno diz o porquê da certa, e não o porquê do erro daquela criança. Uma explicação por alternativa ("você somou em vez de multiplicar") mudaria o formato do baralho: é decisão do dono, e não foi feita aqui.

## 8. Validadores automáticos

### 8.1 O que entrou

- `jogos/confere_pedagogia.js`: o conferidor pedagógico, por cima do conferidor do formato. Linha de comando: `node jogos/confere_pedagogia.js <baralho.json | pasta> [--amostra N --semente S --folha saida.md]`. Sai 1 com erro.
- `_teste/testa_integridade_pedagogica.js`, no `_teste/confere_tudo.sh` (roda no portão rápido), com 17 venenos.
- `_teste/_simula_casa_carta.js`: as partidas simuladas da seção 6.
- `S.baralhoCoerente()` em `_teste/_jogos_sinteticos.js`: o baralho sintético em que a pergunta é do assunto da etiqueta, para bancada e print.

| regra | nível | o que pega |
|---|---|---|
| `gabarito` | erro | o enunciado é só uma conta ("Quanto é 8 x 6?", ou "8 x 6" com o comando de calcular; "6 x 7 = 42"; o par "7 x 8" com "54") e a resposta marcada, que é um número só, não bate |
| `duas_certas` | erro | outra alternativa também dá a conta ("48" e "48 unidades"); dois versos de pares com o mesmo valor |
| `explicacao` | erro | a explicação do verdadeiro ou falso começa com o contrário do gabarito |
| `alternativa_repetida` | erro | iguais sem contar maiúscula, acento e ponto final |
| `mesma_pergunta` | erro | a mesma pergunta, só com outros números, em dois assuntos (o caso da bancada) |
| `carta_repetida`, `assunto_vazio` | erro | a mesma carta duas vezes; assunto sem carta |
| `outro_assunto` | suspeita | pelas palavras, a carta parece de outro assunto do baralho |
| `certa_entregue`, `alternativa_coringa`, `explicacao_sem_resposta`, `explicacao_outra_alternativa` | suspeita | a certa bem mais longa; "nenhuma das anteriores"; a explicação de número que não cita a resposta; a explicação que termina no valor de uma alternativa errada |
| `poucas_cartas`, `sem_desafio`, `mais_assuntos_que_cores`, `mais_assuntos_que_casas` | suspeita | o que faz o assunto acabar cedo, o desafio sem carta, dois assuntos na mesma cor, mais de 14 assuntos (algum fica sem casa) |

O outro lado também é provado: "9 ÷ 6" e "9 + 6" não são a mesma alternativa, "60 minutos" e "60 segundos" não valem o mesmo, a mesma pergunta no mesmo assunto passa, e a conta dentro de um problema com texto não é lida como conta pura. As duas primeiras foram falsos positivos reais, vistos ao rodar nos baralhos dela (`mat4-04`, `mat4-44`, `mat4-47`, `mat4-52`).

A revisão adversarial montou 51 cartas realistas e achou erro falso em baralho certo; cada caso virou propriedade do outro lado: o baralho das quatro operações ("9 + 2", "9 - 2", "9 × 2" não são a mesma pergunta), o ponto de milhar ("1.250 + 250" com "1.500"), o comando que não pede a conta ("17 ÷ 5" com "Qual é o resto da divisão?"), a certa que não é um número só ("3 e sobram 2", "1 1/2"), a hora "9:30", a data "12/10" e a explicação que mostra o caminho. A regra é não acusar o que o conferidor não sabe ler. Limites que ficaram, conhecidos: a conta solta fora do assunto só é vista quando a outra carta tem a mesma forma ("9 x 4" em Frações não casa com "Quanto é 8 x 6?" em Multiplicação); decimal escrito com ponto e três casas ("1.250" querendo dizer 1,25) é lido como milhar; o par "6/3" com "3" não é conferido (a frente a/b com verso inteiro pode ser data); "20 cm" e "20cm" não contam como a mesma alternativa.

### 8.2 O que os validadores NÃO pegam (medido nos baralhos reais)

**FATO MEDIDO.** Nas 252 cartas reais, nenhuma tem o enunciado que é só uma conta, e só 1 carta de pares tem conta na frente. A regra `gabarito` cobre baralho no estilo "Quanto é 8 x 6?" e quase nada do que a professora usa, que são problemas com texto. Ali, o que confere o gabarito é a `conta` da carta de número (26 de 28) e a leitura.

**FATO MEDIDO.** A regra `outro_assunto` levantou 1 suspeita nos baralhos reais (`hist3-27`), que a leitura não confirmou, e não levantou nenhuma das 4 cartas fora do assunto que a leitura achou. A `hist3-18` tem a palavra "lazer" na explicação e passa. Uma versão mais sensível levantou 7 suspeitas, nenhuma confirmada. A regra pega a troca grosseira entre assuntos de vocabulário diferente (a prova troca uma carta de Perímetro com uma de Frações) e mais nada.

**Conclusão.** "A pergunta trata do assunto?", "serve para o ano?" e "a alternativa errada é um erro de criança?" são perguntas de leitura. Por isso existe o procedimento da seção 9, e o ano não é conferido sozinho: casar o assunto com o índice pelo título erra ("Combinações" do 4º ano cai em "Arranjos, permutações e combinações", do 2º ano do médio).

## 9. Revisão semântica por agente (procedimento)

Sem chamada de API dentro do CI. É um passo de quem escreve ou publica o baralho.

1. `node jogos/confere_pedagogia.js <pasta dos baralhos> --amostra 30 --semente <AAAA-MM do dia> --folha <fora do repo>/folha.md`. Baralho novo ou com menos de 80 cartas: `--amostra` igual ao número de cartas (o censo). A amostra tem semente, entra toda carta com erro ou suspeita, e todo assunto de todo baralho tem carta enquanto houver vaga. A folha não leva `para`, `motivo` nem `fontes`.
2. Entregar a folha a um agente que NÃO escreveu as cartas e não viu a conversa de quem escreveu, com a rubrica abaixo. Modelo leve basta para ler; quem decide o que muda é quem responde pelo baralho.
3. Rubrica, por carta (refazer toda conta do zero, sem presumir o gabarito):
   1. a resposta marcada está certa?
   2. há outra resposta defensável (outra alternativa, um verso que serve a duas frentes)?
   3. o enunciado admite duas leituras, falta dado, ou só vale pelo livro da escola?
   4. a pergunta trata do assunto da etiqueta?
   5. serve para o ano do baralho? (a folha mostra os assuntos parecidos do índice do NW, com o ano de lá)
   6. o nível combina com a dificuldade, e as alternativas erradas são erros de criança?
   7. a explicação está certa, bate com o gabarito e ensina o porquê? A dica entrega?
4. O agente devolve uma linha por achado: `baralho/carta | pergunta | severidade | o problema | certeza`. Severidade alta (gabarito errado, ensina errado) e média (duas certas, ambígua, fora do assunto) voltam para quem escreveu; nenhuma carta com achado alto é publicada.
5. Guardar a semente e o resultado junto do baralho (na pasta do aluno, fora do repositório). A mesma semente refaz a mesma amostra.

Nesta auditoria os passos 2 a 4 rodaram como censo, com três agentes; os achados são os da seção 5.

## 10. O que foi corrigido neste PR

1. **Distribuição (`jogos.js`, `novoCircuito`).** As casas de assunto revezam entre todos os assuntos que têm carta na partida (sem o mapa das cartas, entre todos). Até 4 assuntos, o tabuleiro é o de antes, casa por casa. A cor da casa continua sendo o assunto módulo 4.
2. **Legenda (`jogos.js`, `assuntosDaCor`; `app.js`, `legendaDoCircuito`).** A cor que serve a dois assuntos diz os dois ("Horas e duração · Multiplicação e divisão em problemas"), e o assunto sem casa não aparece. Lida do circuito da partida, para a partida guardada antes do PR continuar certa. A regra é uma função pura, com prova e veneno. Na tela, foi vista com 7 assuntos de nome comprido em 1280 × 800, 1024 × 640 e 800 × 1280 (com o separador " / ", do mesmo tamanho): cabe, sem rolagem. Com 9 assuntos ou mais são três nomes por cor, e isso não foi visto na tela.
3. **Dado de teste.** A bancada do mundo (`_teste/_valida_mundo.js`) usa o `S.baralhoDoMundo()`, com a pergunta do assunto da etiqueta; e o `S.baralhoCoerente()` (5 assuntos, todos os tipos) fica para bancada e print novos.

Nenhuma carta real foi alterada: os baralhos dela estão na conta dela e no Drive, e mexer numa carta aprovada a devolve a "para conferir".

## 11. O que fica para decisão

**Da professora (o conteúdo é dela):**
- `hist3-18`: tirar do baralho de História, ou trocar a etiqueta. É a única fora do assunto com certeza.
- `mat4-35`, `port3-29`, `port3-32`: trocar a frase da explicação (sugestões: "Meia hora é a metade de 60 minutos: 30, e não 50."; "Antes de P e de B a gente usa M. Antes das outras consoantes, N.").
- `cie4-07`, `geo3-16`: refazer um par.
- As 5 de História que dependem do livro: conferir com o livro.
- `hist3-41`, `mat4-54`, `port3-35`: mudar a etiqueta ou deixar.

**Do dono:**
- Dizer na tela quando o assunto da casa acabou (seção 6.1). É mudança da tela da Trilha, de outra frente.
- Explicação por alternativa errada (seção 7): muda o formato do baralho.
- Ligar o assunto do baralho a um id do índice do NW (um campo opcional no baralho, com os ids que já existem). Daria o ano e a busca na Biblioteca sem taxonomia nova. Hoje é texto livre.
- Rodar o conferidor pedagógico dentro do `publicar_baralhos.py` (hoje ele é um comando à parte).

## 12. Recomendações para a consolidação das skills

Para virar regra permanente (em `nw-educational-game-design` e `nw-game-playtesting`, que esta frente não editou):

1. **Dado de teste que aparece em evidência é conteúdo.** Baralho de bancada, print ou vídeo usa o `S.baralhoCoerente()` ou o `S.baralhoDoMundo()`, ou passa no `confere_pedagogia.js`. Quem olha a evidência lê a etiqueta e a pergunta juntas.
2. **Dois conferidores antes de publicar baralho:** o do formato e o pedagógico, sem erro; e a revisão semântica da seção 9, por quem não escreveu as cartas.
3. **O conferidor do formato não diz que o conteúdo está certo.** "Passou no conferidor" quer dizer forma.
4. **A casa promete um assunto; a tela não pode prometer o que o monte não tem.** Todo texto que nomeia o assunto da casa precisa do caso "acabou".
5. **Todo assunto com carta na partida tem casa, e só ele.** Mudar o tabuleiro não pode deixar de fora um assunto que tem carta, nem dar casa a um que não tem (a seção 5 da prova reprova os dois lados, com e sem duelo).
6. **Carta que só vale pelo livro da escola leva `confirmar`.** O campo já existe no formato.
7. **Explicação responde à afirmação da carta**, e não a outra versão dela; regra dita ao pé da letra tem de ser verdadeira ao pé da letra.
8. **Medir no dado real antes de confiar na regra.** As duas regras automáticas mais vistosas (gabarito por conta e etiqueta por palavras) quase não alcançam os baralhos de verdade; isso só apareceu ao rodar neles.
9. **A regra que acusa precisa do lado que não acusa.** O conferidor pedagógico saiu da primeira versão recusando um baralho certo das quatro operações. Cada regra de erro entra com o baralho correto mais parecido que ela NÃO pode recusar.
10. **A correção de uma promessa da tela olha o que a partida tem, e não o que o baralho lista.** O monte de uma partida é menor que o baralho (só as aprovadas, só as novas e as erradas).
