# 06. Testes e evidências

Os números abaixo são os registrados nos commits do ramo `jogos/memoria-pares` e no diário do plano da coordenação (`BRIEF_MEMORIA_00_PLANO.md`, no Drive do dono), de 10 e 11/12/2026, na máquina principal do dono (Windows, pouca memória, um navegador por vez, Chrome em emulação). Esta documentação não rodou prova nenhuma: só transcreve. Dados sempre sintéticos: a aluna "Ana Teste" (5º ano), o aluno "Leo Teste" (sem ano) e a professora "Nath".

## 1. As provas e o que cada uma prova

| prova | o que prova | como roda |
|---|---|---|
| `_teste/testa_memoria.js` (motor, sem navegador) | (1) toda família tem tópico do banco, tema e grupo, e todo candidato é matematicamente certo por um **segundo cálculo** que não usa o motor (frações em BigInt, unidades em outra base: segundos, milímetros, gramas, mililitros; problemas lidos pelas palavras, sem a conta guardada na carta); (2) cada família sozinha, todos os pares de duas famílias, o misto e o recomendado de cada ano e mistos sorteados, em todos os níveis e tamanhos: até a capacidade a mesa sai e passa no conferidor e no segundo cálculo, acima dela sai `poucos_pares` declarado; o 5º ano com 6 e 8 pares nunca cai em `poucos_pares`; no misto nenhum tema some; (3) os venenos de mesa feitos à mão; (4) a partida: concluir, errar e esconder, toque duplo, terceira carta, mesma carta, depois do fim, dois jogadores, estado congelado (`Object.freeze` profundo), mesma semente, JSON de ida e volta, erros de memória, dica, a combinação pela chave com ids trocados; a referência de memória perfeita conferida por partidas simuladas; (5) o resumo e a recomendação (nunca o nível 3 com 10 ou 12 pares); (6) nenhum texto com travessão e o pt-BR com acento | `node _teste/testa_memoria.js` (inteira, mais de 10 minutos); `--rapido` (segundos, a que vai no portão `_teste/confere_tudo.sh`); `--todos-os-venenos` (cerca de 260 s) |
| `_teste/testa_memoria_navegador.js` (tela, porta 9201) | de ponta a ponta, sem nuvem: o bloco Jogar sem baralho (a Ana pelo ano, o Leo pelo padrão do 5º); a recomendação marcada; só a tabuada com as tabuadas escolhidas, depois um misto; o aviso de capacidade (só Sólidos: 6 pares, os maiores desligados com o motivo); o nível Desafio desliga 10 e 12; uma partida de 6 pares com erros e acertos (o toque durante o erro só esconde; uma lanterna por par); toques rápidos em várias cartas nunca deixam 3 viradas; sair e voltar; girar de 1280 x 800 para 800 x 1280 no meio, com o mesmo estado; o som; o fim da criança sem números; o resumo atrás de um toque; "Pôr no relato" põe o texto no relato (campo e banco) e apaga a partida do aparelho; 4 pares com a espiada; "Jogar de novo" num toque; o recomeço no meio da animação; 12 pares até o fim; "Só na nota minha"; o modo teste sem gravar nada; a linha Temas do resumo com os nomes dos botões (desde `7a905f5`); nenhum erro de página nem de console | `node _teste/testa_memoria_navegador.js`, pela trava do navegador; no portão inteiro (CI), não no `--rapido` |
| `_teste/_prints_memoria.js` (porta 9203) | não é prova de comportamento: fotografa os estados nos três tamanhos, grava o webm e faz a **varredura geométrica de sobreposição** (cartas entre si e com o varal, o Lume, as fichas e os botões do alto) com 3, 6 e 12 pares em 1280 x 800, 800 x 1280 e 1024 x 640; sai com código 1 se achar sobreposição | `node _teste/_prints_memoria.js --saida <pasta>` |

Registro no portão: `_teste/confere_tudo.sh` roda o `--rapido` do motor e a prova do navegador; `_teste/mapa_provas.d/testa_memoria_navegador.tsv` liga a prova do navegador a `app.js`, `index.html`, `styles.css` e `sw.js`. O `memoria.js` e as pinturas seguem na bateria inteira (`a4b4716`).

## 2. Os números medidos

| medida | resultado | de onde |
|---|---|---|
| famílias de pares | 33, do 3º ao 6º ano (5 no 3º, 8 no 4º, 13 no 5º, 9 no 6º; a tabuada conta nos três primeiros) | diário do plano; lido do `memoria.js` nesta documentação |
| mesas geradas e conferidas pela prova inteira do motor (F1) | 1.343.960, sem defeito | diário do plano (F1 entregue) |
| venenos de mesa feitos à mão | 13 recusados com o código esperado, mais 2 controles positivos (a mesa certa passa; o mesmo problema sem 16 nem 4 × 4 passa) | `_teste/testa_memoria.js`, seção 3 |
| venenos do código | 10, cada um no seu processo, cada um visto, com o controle sem veneno | `_teste/testa_memoria.js`, cabeçalho; commit `575b9f7` |
| prova do navegador | 59 ok, 0 falha (F4); 60 ok, 0 falha depois de `7a905f5` | diário do plano |
| provas vizinhas depois da integração | Trilha 98 ok, 0 falha; boneco 150 ok, 0 falha | diário do plano (F4 entregue) |
| `comprimento_6` com `problemas_5`, 8 pares | `poucos_pares` em 32 de 500 sementes antes de `8bcf551` (6,4%, com a capacidade dizendo que cabia); 0 de 2.000 depois | commit `8bcf551` |
| referência de memória perfeita | 6 pares: 9,2 tentativas (conta exata por estados no motor; a prova confere com 3.000 partidas simuladas; a simulação da pesquisa, com 20.000 partidas, deu 9,2). Pelo motor: 3 pares 4,3; 4 pares 5,9; 8 pares 12,4; 10 pares 15,6; 12 pares 18,8 | `MOTOR.md`; `../../research/MEMORIA-E-ASSOCIACAO.md`, M05 |
| prints refeitos depois dos consertos | 0 sobreposições na varredura, 0 erros de console | diário do plano |
| tempo das provas do motor | inteira: mais de 10 minutos; venenos: 260 s | `_teste/confere_tudo.sh`, comentário de 11/12/2026 |

## 3. Os venenos

**De mesa (o conferidor TEM de recusar):** `3 × 4` e `6 × 2` na mesma mesa; `1/2` e `0,5` com `50%`; `60 min` com `6 × 10`; `1 L` e `1.000 mL` com `1 km` e `1.000 m`; carta sem par; par com faces iguais; nível acima do pedido; tópico fora do pedido; três cartas de problema; par de superfície no nível 3 (`0,35` com `35%`); tabuada fora das pedidas; cubo com bloco retangular; o 16 do enunciado com as cartas `16` e `4 × 4`.

**Do código (a prova TEM de ver o defeito):** a carta só lê a própria chave; a partida casa pelo id do par; 1 h vale 100 min; a chave em 3 cartas deixa de ser repetida; com o par errado à mostra, vira a terceira; o nível 3 volta a ter superfície; a mesa aceita mais de 2 problemas; o erro de memória nunca conta; a capacidade diz sempre 12; sem pares, sai uma mesa menor em vez do erro.

## 4. As imagens (`evidence/`)

Prints do app no ramo, com dados sintéticos, convertidos para JPG de qualidade 82. São os prints feitos depois dos consertos de 11/12/2026, ANTES do polimento das telas (F5b).

| arquivo | estado |
|---|---|
| `evidence/tela-01-comecar-1280x800.jpg` | a janela de começar, com a recomendação do 5º ano marcada |
| `evidence/tela-02-partida-1280x800.jpg` | o meio da partida, com dois jogadores |
| `evidence/tela-03-erro-1280x800.jpg` | um par errado à vista (borda tracejada lilás, o Lume curioso) |
| `evidence/tela-04-fim-crianca-1280x800.jpg` | o fim da criança: o varal aceso, a mesa aberta, "Jogar de novo" |
| `evidence/tela-05-resumo-professora-1280x800.jpg` | o resumo da aula, com a sugestão "Próxima: 8 pares?" |
| `evidence/tela-06-doze-pares-1024x640.jpg` | 12 pares na menor tela, com a carta aberta que cresce |
| `evidence/tela-07-erro-retrato-800x1280.jpg` | o erro no tablet em pé |

O jogo inteiro, os vídeos (webm) e a folha de quadros da virada, do acerto, do erro e do fim estão fora do repositório, no scratchpad da sessão de coordenação; regerar com `_teste/_prints_memoria.js`.

## 5. O que NÃO foi provado

- **Nada com criança.** Nenhum aluno jogou; o 08 está PENDENTE DE VALIDAÇÃO HUMANA. As 12 hipóteses da pesquisa e as 14 da especificação continuam abertas.
- **Nada no tablet real.** Tudo é emulação no computador: o tempo de quadro durante a virada e o voo da luz com a pintura de 4,1 MB decodificada (hipótese 11 da especificação), o reflexo do verso âmbar numa sala clara, o volume dos sons e o tamanho físico da carta (a regra de 2 cm foi conferida em px, não com régua no aparelho).
- **A animação não tem prova automática de tempo.** O webm e a folha de quadros foram olhados; nenhuma prova mede os 380 ms da virada nem os 2,4 s da leitura do erro.
- **A virada de 380 ms** segue a especificação, e não a faixa de 250 a 350 ms da regra 13 da pesquisa. É hipótese H8.
- **A amostra conferida à mão** foi de 12 mesas (a coordenação); o resto da matemática é o segundo cálculo da prova, que pode compartilhar uma premissa errada com o motor (por exemplo, sobre o que uma criança lê numa carta).
- **O leitor de tela não foi conferido:** a prova do navegador não lê o rótulo das cartas nem a região `aria-live`, e nada foi ouvido com TalkBack (busca por "aria" na prova: só os botões da janela de começar e o do som).
- **Pausa, Voltar e recarregar:** a prova usa a pausa só para recomeçar a partida; não prova que o erro fica à vista durante a pausa, o botão Voltar do aparelho nem recarregar a página no meio ("sair e voltar" reabre a janela, sem recarregar).
- **Esperas fixas:** a prova do navegador tem 13 esperas de tempo fixo (`await pausa(...)`) ao lado das esperas por condição (`data-ocupado`, `esperar`). Uma prova com espera fixa pode passar por sorte; a taxa de falha no código limpo não foi medida.
- **Menos movimento não tem prova no navegador:** a busca por "menos movimento", "reduced" e "menosMovimento" na prova não acha nada. O caminho existe no código (`menosMovimentoMem`), mas não foi exercitado por prova.

## Depois da revisão

- **Prova inteira do motor** (commit `b5c7901`, motor da matriz de conflitos e da reserva): 1.343.900 tabuleiros em 10.998 combinações (família, nível, tamanho), 14.740 `poucos_pares` declarados acima da capacidade, 1.682 reservas conferidas nas duas contas, em 1.059 s; 111 passaram, 0 falharam. Venenos de código (`--todos-os-venenos`): 11 vistos, 0 não vistos. Controle: a tabela de conflitos acusa 1.679 conflitos no motor de `f2b91bd` e zero no consertado.
- **Revisões:** F5 reprovou (75,5, falha crítica C1); a F5c, diferencial, aprovou com consertos (86,5, nenhuma falha crítica). Detalhe em `07-REVISAO-FINAL.md`.
- **Polimento (F5b)** juntado: a prova de navegador passou de 60 para 88 verificações; as novas falham no código anterior (60 passaram e 22 falharam na cópia de `7a905f5`). A3 medido com 0 px² de cobertura nas três medidas com 12 pares.
- **Depois de juntar tudo** (cabeça do PR #274): Memória no navegador 88/0, Trilha no navegador 99/0, motor `--rapido` 112/0. Os consertos de N1, B6 e M10 entraram com caso próprio na prova, que falha no código anterior (controle: 86 passaram e 2 falharam).
- **Prints** de `evidence/` trocados pelos polidos (`tela-01` a `tela-07`).
- **CI:** o job `motor-memoria-inteiro` roda a prova inteira e os venenos quando o PR mexe no `memoria.js`, na prova ou no `banco/topicos/matematica.json`.
