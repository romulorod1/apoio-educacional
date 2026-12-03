# Catálogo de mecânicas pedagógicas

**Estado (03/12/2026): catálogo de hipóteses. Nada aqui foi implementado nem testado com aluno.** As famílias de jogos que usam estas mecânicas estão em `FAMILIAS-DE-JOGOS.md`; a pesquisa que sustenta os critérios está em `REPLAYABILITY.md` (as fontes são citadas pelo id de lá).

A finalidade, nas palavras do pedido: construir, aos poucos, **uma biblioteca de mecânicas pedagógicas, e não uma biblioteca de interfaces bonitas**. Por isso cada linha diz o que a criança FAZ, e por que fazer isso já é exercitar o conteúdo.

Convenção: **FATO** (do código ou de fonte lida), **INFERÊNCIA** (proposta minha). O ano escolar é aproximado pela progressão usual do currículo brasileiro e fica **a confirmar com a professora** em todas as linhas.

## 1. O critério: o teste das três perguntas

Uma mecânica só entra neste catálogo como "intrínseca" se passar nas três. O critério é uma tradução prática da definição de Habgood e Ainsworth (R04, FATO LIDO: o conteúdo é entregue dentro da parte mais divertida do jogo, sem interromper, e está incorporado na estrutura do mundo, como representação que a mecânica central explora).

1. **Tirando o conteúdo, o jogo para?** Se o jogo continua igual trocando frações por verbos, o conteúdo é passageiro e não motor. Isso não é defeito (é o que torna a Trilha útil para qualquer matéria), mas é integração fraca.
2. **O gesto que a criança repete é a habilidade?** Repartir, medir, comparar, ordenar, estimar, inferir. Se o gesto é "tocar na alternativa", a habilidade está na cabeça e o jogo só confere.
3. **O mundo mostra por que deu errado?** A ponte que não alcança a outra margem ensina mais que um "ainda não". O retorno vem da consequência, sem castigo e com nova tentativa.

## 2. Duas classes de mecânica (a decisão que organiza a biblioteca)

| | classe A: mecânica de baralho | classe B: mecânica de habilidade |
|---|---|---|
| o que é | um jogo que serve a qualquer carta | um jogo em que a ação é o conteúdo |
| exemplos | Trilha de Cartas, Memória de pares, Sprint, Duelo | repartir, balança, reta numérica, loja, ponte |
| de onde vem o conteúdo | do baralho que a professora escreveu, tirou das listas ou conferiu | de um gerador de situações com parâmetros (FATO: o `jogos.js` já tem aritmética exata de frações e o avaliador `calcula`, que servem de conferente) |
| integração | fraca a parcial (a pergunta é uma parada, ainda que mova o peão) | forte |
| alcance | todas as matérias, todos os anos, no mesmo dia em que ela escreve a carta | um conteúdo por mecânica |
| custo de um conteúdo novo | minutos (um baralho) | uma mecânica nova: dias, mais prova e playtest |
| risco principal | "brócolis com chocolate": o jogo vira embrulho | a representação concreta não se transfere para a conta escrita (R04, ressalva dos autores) |

INFERÊNCIA: a biblioteca precisa das duas. A classe A é o que a professora usa toda semana, porque acompanha a matéria da escola do aluno. A classe B entra onde ela vê a mesma dificuldade se repetir (frações, tabuada, troco, área), e é onde o jogo ensina por si. Uma mecânica de classe B pode ser um **evento dentro da Trilha** (o "Desafio da ponte" numa casa de desafio) antes de virar jogo próprio: é o caminho mais barato para testar.

## 3. O catálogo

Colunas: **mecânica** (o que a criança faz), **ensina por si** (o que se exercita só por jogar), **ano** (aproximado, a confirmar), **exemplo** (com os personagens e os mundos da Trilha, para reaproveitar a arte), **riscos**. A coluna **família** aponta para o `FAMILIAS-DE-JOGOS.md`.

### 3.1 Matemática

| id | mecânica | ensina por si | ano | exemplo | riscos | família |
|---|---|---|---|---|---|---|
| M01 | **Repartir em partes iguais**: arrastar ou cortar um todo entre personagens | fração como divisão e como parte de um todo; equivalência (2/4 e 1/2 dão o mesmo pedaço) | 4º a 6º | a raposa, a coruja e o coelho dividem 2 tortas no Acampamento; a criança corta e entrega, e cada bicho mostra quanto recebeu | ficar só na pizza (variar o todo: tortas, fitas, jarras, grupos de maçãs); a transferência para a escrita a/b precisa de uma etapa que mostre a notação | construção, matemática contextualizada |
| M02 | **Encher e medir**: completar recipientes com medidas fracionárias | soma e comparação de frações de denominadores diferentes; fração maior que 1 | 5º e 6º | encher o cantil da viagem com copos de 1/2, 1/3 e 1/4 sem transbordar | virar tentativa e erro sem pensar: limitar o número de copos e pedir a previsão antes | matemática contextualizada |
| M03 | **Arranjo retangular**: organizar itens em fileiras e colunas | multiplicação como área; comutativa (3 x 4 e 4 x 3 são o mesmo canteiro girado); divisão como "quantas fileiras" | 2º a 4º | plantar a horta do Vale: 12 mudas em canteiros retangulares de todas as formas possíveis | contar de um em um em vez de multiplicar: esconder parte do canteiro para forçar a conta | administração de recursos, construção |
| M04 | **Balança**: equilibrar dois pratos | igualdade como equilíbrio; valor desconhecido; operação inversa | 3º a 5º (número que falta); 7º e 8º (equação) | a ponte de corda só abre com os dois lados da balança iguais; um saco fechado vale "?" | a metáfora quebra com números negativos; dizer isso em vez de forçar | quebra-cabeças, raciocínio lógico |
| M05 | **Reta numérica viva**: andar ou saltar até o número | ordem, distância, soma e subtração como deslocamento; decimais e frações na reta; negativos | 2º a 7º, conforme o conjunto | o personagem pula pedras no Rio: "salte 3/4"; a pedra certa aguenta, a errada balança e ele volta para a margem | escala confusa: marcar poucas referências e deixar estimar | aventura, matemática contextualizada |
| M06 | **Loja e troco**: comprar com orçamento, dar troco | adição e subtração com decimais; estimativa; comparação de preço por unidade | 3º a 6º | o mercado da Cidade dos Exploradores: equipar a expedição com 20 moedas; depois a criança é o lojista e dá o troco | virar "ganhar dinheiro" (ver antipadrões: sem moeda persistente; o dinheiro é da missão e some no fim) | administração de recursos |
| M07 | **Planejar a expedição**: distribuir recursos por dias ou pessoas | multiplicação, divisão com resto, proporcionalidade simples | 4º a 7º | 3 viajantes, 5 dias, 2 pães por dia cada: quantos levar? o que fazer com o resto? | texto demais para o leitor iniciante: usar ícones e a professora lê | administração de recursos |
| M08 | **Construir a ponte**: escolher e combinar peças para vencer um vão | medida de comprimento; soma de medidas; no nível seguinte, perímetro, área e ângulos de triângulo | 3º a 7º | vão de 7 m, tábuas de 2 m e 3 m: quais usar? a ponte curta demais não alcança a outra margem | física realista é cara e distrai: a ponte só precisa caber ou não caber | construção |
| M09 | **Cobrir o terreno**: ladrilhar uma região com peças | área como contagem de unidades; perímetro contra área; figuras compostas | 4º a 6º | cercar e gramar o cercado dos bichos: mesma cerca, cercado maior? | confundir área e perímetro é o conteúdo, e não um defeito: mostrar os dois números lado a lado | construção, quebra-cabeças |
| M10 | **Receita na proporção**: ajustar ingredientes | razão e proporção; fração de quantidade; dobro e metade | 5º a 7º | a sopa da Cabana do Pescador é para 2; hoje são 6 viajantes | números feios cedo demais: começar em dobro e metade | matemática contextualizada |
| M11 | **Relógio e roteiro**: montar a agenda da viagem | leitura de horas, duração, soma de intervalos | 2º a 4º | o barco sai às 14h15 e a travessia dura 40 min: a que horas chega? ponteiros que a criança gira | relógio analógico é difícil de girar no toque: alvo grande e encaixe de 5 em 5 minutos | matemática contextualizada |
| M12 | **Mapa de coordenadas**: achar e marcar pontos | par ordenado; plano cartesiano; deslocamento | 5º a 7º | o tesouro está em (4, 2); depois a criança esconde o dela e dita a coordenada para a professora achar | inverter x e y é o erro esperado: o retorno mostra onde caiu | investigação |
| M13 | **Aposta de sorte justa**: prever e conferir | probabilidade como razão; mais provável, menos provável | 5º a 8º | dois baús: um com 2 pedras azuis em 5, outro com 3 em 10; qual abrir para tirar azul? | não pode virar jogo de azar com prêmio: a previsão é o conteúdo, e nada se ganha além de ver se acertou | raciocínio lógico |
| M14 | **Estimar antes de contar**: dar um palpite e ver a distância | senso numérico, ordem de grandeza, arredondamento | 2º a 6º | quantos vagalumes no Vale? o palpite vira uma marca na reta e a contagem mostra a que distância ficou | premiar só o exato mata a estimativa: celebrar a proximidade | investigação |

### 3.2 Língua portuguesa e leitura

| id | mecânica | ensina por si | ano | exemplo | riscos | família |
|---|---|---|---|---|---|---|
| L01 | **Juntar pistas**: ler trechos curtos e decidir qual hipótese eles sustentam | inferência; informação explícita contra implícita; localizar evidência no texto | 3º a 9º | quem apagou a fogueira do Abrigo? três bilhetes, e a criança marca NO TEXTO a frase que prova | texto longo no tablet cansa: bilhetes de 2 a 4 linhas; a pista tem de estar no texto, e não na ilustração | investigação, interpretação textual |
| L02 | **Ordenar a história**: pôr quadros ou parágrafos em sequência | coesão, conectivos temporais e causais, estrutura narrativa | 2º a 6º | o diário da viagem perdeu a ordem: arrumar 4 páginas; os conectivos ("depois", "por isso") são a pista | mais de uma ordem aceitável: o gerador precisa de textos com uma ordem só, ou a professora confere | quebra-cabeças, aventura |
| L03 | **Consertar a placa**: achar e corrigir o erro num texto do mundo | ortografia, concordância, pontuação em contexto | 3º a 7º | a placa da Ponte do Rio diz "Os viajante passa aqui": tocar na palavra e escolher o conserto | erro inventado pode ensinar o erro: usar erros reais e frequentes, escolhidos pela professora | investigação |
| L04 | **Dar a instrução**: escrever ou montar um comando que outro executa | clareza, verbo no imperativo, sequência; no nível seguinte, texto instrucional | 3º a 6º | a criança monta o caminho em palavras ("vire à esquerda na cachoeira") e a professora, de olhos no mapa, segue | depende da dupla: é a mecânica mais social e a que mais pede a professora | aventura, construção |
| L05 | **Escolher a palavra pela consequência**: completar a fala e ver a cena mudar | sentido de conectivos e de tempos verbais; vocabulário em contexto | 4º a 8º | "Vou atravessar, ___ o rio esteja cheio": com "embora" o bicho atravessa, com "porque" ele hesita | cena para cada opção é cara: limitar a 2 desfechos por frase | aventura, interpretação textual |

### 3.3 Mecânicas de baralho (classe A), para qualquer matéria

| id | mecânica | o que faz pelo conteúdo | ano | exemplo | riscos | família |
|---|---|---|---|---|---|---|
| B01 | **Responder para andar** (a Trilha, FATO: já existe) | prática com retorno imediato; a carta errada volta 3 rodadas depois | 2º ao médio | a Trilha de Cartas | integração parcial: a pergunta ainda é uma parada (FATO, `knowledge/PEDAGOGY.md`) | percurso |
| B02 | **Achar o par** (FATO: o tipo de carta `pares` já existe no motor) | relação entre duas representações (fração e desenho, palavra e tradução, verbo e tempo) | 2º a 6º | Memória de pares | memorizar a posição sem ler o conteúdo: par só fecha se a criança disser por que combina, com a professora | memória, associação |
| B03 | **Ligar e classificar**: arrastar itens para grupos | categoria e critério (substantivo ou adjetivo; par ou ímpar; vertebrado ou não) | 2º a 8º | os bichos guardam as cartas em três baús com rótulo | arrastar por eliminação: incluir itens que não cabem em nenhum grupo | associação |
| B04 | **Ordenar cartas**: pôr em ordem por um critério | ordem numérica, cronológica, alfabética, de tamanho | 2º a 9º | linha do tempo no caminho da Trilha | ordem com empate | quebra-cabeças |
| B05 | **Responder em dupla** (FATO: duelo e ajuda entre alunos já existem) | explicar ao outro; conferir a resposta do outro | 4º ao médio | a casa de duelo, com a precisão valendo e não a pressa | exposição de quem erra: o motor já esconde a resposta de cada um | cooperação |
| B06 | **Apostar no que sabe**: antes de ver a resposta, dizer quanto tem de certeza | metacognição (saber o que sabe) | 6º ao médio | "tenho certeza" anda 1 a mais se acertar e nada a menos se errar | virar aposta: nunca perder casa por errar | raciocínio lógico |

## 4. Como uma mecânica entra na biblioteca (processo)

1. **Ficha de uma página** com o mapa pedagógico da skill `nw-educational-game-design` (objetivo, mecânica, vínculo, decisão, retorno, dificuldade, avaliação) e as três perguntas da seção 1 respondidas por escrito.
2. **Protótipo em papel ou em caixa cinza**, sem arte, jogado uma vez pela professora. Se não diverte sem arte, a arte não salva (S36, já lida pelo estúdio: tirar tudo e ver se diverte).
3. **Como evento da Trilha primeiro**, quando couber: uma casa de desafio abre a mecânica por uma rodada. Reaproveita personagens, mundo, som e registro.
4. **Conferente exato**: toda mecânica de classe B tem a resposta calculada pelo motor (frações exatas do `jogos.js`), nunca por comparação de texto.
5. **Playtest com a ficha de 1 minuto** (`games/trilha-de-cartas/08-PLAYTEST-PROFESSORA.md`), trocando a linha 9 pela pergunta desta biblioteca: "a criança percebeu que estava fazendo conta?".
6. Só então arte, som e game feel, com os tokens que já existem (`design-system/`, `12-GAME-POLISH.md`).

## 5. Prioridade sugerida (INFERÊNCIA, a decidir com a professora)

| ordem | mecânica | por quê |
|---|---|---|
| 1 | B02 Achar o par | já está no plano dos jogos (Memória de pares), o tipo de carta existe, custo baixo |
| 2 | M01 Repartir e M03 Arranjo retangular | frações e multiplicação são os assuntos mais citados nos documentos do projeto; são os exemplos mais sólidos de integração forte; cabem como evento da Trilha |
| 3 | M05 Reta numérica viva | serve do 2º ao 7º ano mudando só o conjunto numérico; reaproveita o "andar pelo caminho" que a Trilha já anima |
| 4 | L01 Juntar pistas | a primeira de leitura; depende de textos curtos conferidos pela professora |
| 5 | M06 Loja e troco, M08 Construir a ponte | maior custo de tela; esperar o retorno das anteriores |

O que este catálogo NÃO afirma: que qualquer uma destas mecânicas ensina mais que a carta. Só o uso em aula, observado por ela, pode dizer.
