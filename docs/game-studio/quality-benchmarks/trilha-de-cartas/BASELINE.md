# Trilha de Cartas: baseline de qualidade e o "depois" da auditoria

Data: 03/12/2026. Convenção: **MEDIDO** (número tirado por ferramenta nesta rodada), **FATO LIDO** (lido no código ou no documento), **INFERÊNCIA** (leitura nossa). Dados sempre sintéticos (a aluna Ana Teste e a professora Nath); nenhuma conta real.

## 1. Os dois pontos de comparação

| | commit | o que é |
|---|---|---|
| **baseline** | `6162561` (cabeça do PR #267, F2 do Game Polish; conteúdo igual ao merge `454dce2` da main, 03/12/2026 12:43 UTC) | o mundo pintado com game feel, som, painel em aquarela. Portão do PR #267 verde: portão rápido e as 8 fatias de navegador (FATO LIDO, `gh pr view 267`) |
| **depois** | a cabeça do PR desta auditoria (ramo `jogos/trilha-auditoria-surpresa`) | a carta-surpresa e as correções da auditoria (seção 7) |

Os prints e as gravações do baseline foram tirados de um worktree destacado em `6162561`, para o código da auditoria não vazar no "antes".

## 2. Linha do tempo da evolução artística

| etapa | print | de onde |
|---|---|---|
| 1. tabuleiro retangular (J4, antes da revisão) | ![](img/linha-do-tempo/1-tabuleiro-retangular.jpg) | `games/trilha-de-cartas/evidence/before/B03-tablet-deitado-ludico-before.png` |
| 2. tabuleiro revisado (estrada, setas, peão na casa) | ![](img/linha-do-tempo/2-tabuleiro-revisado.jpg) | `evidence/after/B03-tablet-deitado-ludico-after.png` (documento 07) |
| 3. mapa vetorial (trilha temática, protótipo) | ![](img/linha-do-tempo/3-mapa-vetorial.jpg) | `evidence/concepts/trilha-tematica/prints/depois-meio-da-viagem-deitado.png` (documento 10) |
| 4. conceitos do mundo pintado (A, C, D) | ![](img/linha-do-tempo/4-conceitos.jpg) | `nath-jogos-tema/_previas/trilha-mundo/conceitos/comparativo-paisagem.png` (documento 11; o A foi aprovado) |
| 5. aquarela no app (F1, PR #266) | ![](img/linha-do-tempo/5-aquarela-no-app.jpg) | `nath-jogos-polish/_previas/prints-f1/j4-2-circuito.png` |
| 6. polimento (F2, PR #267, este baseline) | ![](img/linha-do-tempo/6-polimento.jpg) | o print `vez` do baseline |

## 3. Prints do baseline (`img/antes/`)

Bancada `_teste/_valida_mundo.js prints` (mundo, três tamanhos) e `_teste/_prints_tabuleiro.js` (B01 a B09, três visuais), emulação de tablet Android.

| estado | arquivo |
|---|---|
| vez da Ana, deitado 1280 x 800, pequeno 1024 x 640, em pé 800 x 1280 | `mundo-vez-1280x800.jpg`, `mundo-vez-1024x640.jpg`, `mundo-vez-800x1280.jpg` |
| dado parado, dois na mesma casa, volta 2 (tarde), carta aberta | `mundo-dado-parado-1280x800.jpg`, `mundo-dividem-casa-1280x800.jpg`, `mundo-volta-2-tarde-1280x800.jpg`, `mundo-carta-aberta-1280x800.jpg` |
| visual do meio e sóbrio (tabuleiro de antes) | `meio-B03-1280x800.jpg`, `sobrio-B03-1280x800.jpg`, `meio-B03-800x1280.jpg` |
| achados da varredura (seção 5): três na casa da Montanha, três perto do Vale | `achado-montanha-coberta-1280x800.jpg`, `achado-vale-coberto-1280x800.jpg` |
| folhas de quadros (10 por segundo): baú, caminhada, volta, baú com menos movimento | `folha-bau-1280x800.jpg`, `folha-caminhada-1280x800.jpg`, `folha-volta-1280x800.jpg`, `folha-bau-reduzido-1280x800.jpg` |
| gravações (webm, 640 px) | `bau-1280x800.webm`, `volta-1280x800.webm` |

As gravações completas (9 momentos em paisagem, retrato e com menos movimento, 1 a 3,4 MB cada) ficaram fora do repositório, em `nath-jogos-auditoria/_previas/baseline/grav*`.

## 4. Testes

| prova | baseline (`6162561`) | depois (cabeça do PR, MEDIDO nesta máquina) |
|---|---|---|
| portão do CI | verde (PR #267) | ver o PR |
| `testa_jogos.js` (motor) | verde no CI | 321 OK |
| `testa_trilha_ritmo.js` | verde no CI | 46 OK |
| `testa_sistema_visual.js` | verde no CI | 50 OK |
| `testa_jogos_circuito_navegador.js` | verde no CI | 181 OK |
| `testa_jogos_j5_navegador.js` | verde no CI | 116 OK |
| `testa_jogos_trilha_navegador.js` | verde no CI | 98 OK |
| `testa_jogos_boneco_navegador.js` | verde no CI | 150 OK |
| `testa_trilha_surpresa_navegador.js` (nova) | não existia | 37 OK; os 6 venenos vistos, cada um com 38 OK |
| `testa_integridade_pedagogica.js` (do #268, trazido da main) | não existia | 83 OK |
| `testa_jogos_navegador.js` | verde no CI | 10 OK e 1 falha de ambiente: esta máquina não tem JDK 21 para o emulador do Firestore (não é do jogo) |

## 5. Auditoria visual: varredura de sobreposição (MEDIDO)

Ferramenta local `_previas/ferramentas/audita.js varrer` (fora do repositório): cada uma das 28 casas com um, dois e três personagens (Ana, Nath e Convidado), nos três tamanhos, medindo na tela as caixas dos nomes, dos corpos, das placas das regiões e dos símbolos das casas. 252 situações.

| | achados | onde |
|---|---|---|
| baseline | **57** | casa 19: todo personagem ficava em cima da placa "Montanha" (9 + 9 + 9 + 4); casas 7 a 9: com dois ou três, os nomes cobriam "Vale Encantado" (20); a 1024 x 640, nome sobre símbolo de casa vizinha (4), nome sobre nome de casas vizinhas (1), o terceiro nome 3 unidades acima da borda (1) |
| depois | **13**, nenhum de corpo | nome que ENCOSTA na placa do Vale, menos de 6 unidades do mapa (cerca de 5 px), com o Convidado na casa 7 ou a Nath na 9 (7): a placa só recua com sobreposição de verdade, porque a lente de UI achou a placa fantasma pior; a 1024 x 640 e com nomes longos ou três na mesma casa: nome sobre o símbolo de uma casa vizinha (4), nomes de casas vizinhas encostando (1), o terceiro nome do trio da fileira de cima 3 unidades acima da borda (1). Aceitos como BAIXO |

Menor caixa de nome na tela (MEDIDO): 19,7 px a 1280 x 800, 17,5 px a 1024 x 640, 18,7 px a 800 x 1280. Menor corpo de personagem: 51, 39 e 48 px.

## 6. Desempenho e memória (MEDIDO em emulação)

Bancada `_teste/_valida_mundo.js medir`, escala de pixel 1,5, CPU limitada, tempo de quadro DURANTE cada momento. Baseline e depois medidos na mesma hora, na mesma máquina (outras frentes rodavam: a primeira medida do depois, uma hora antes, deu p95 de 33 ms no baú e no 6x em pé até parado, ruído da máquina; a tabela é a segunda).

Mediana / p95 / pior / quadros acima de 33 ms, 1280 x 800, CPU 4x:

| momento | baseline | depois |
|---|---|---|
| parado | 16,7 / 16,8 / 17 / 0 | 16,7 / 16,8 / 17 / 0 |
| dado | 16,7 / 16,8 / 33 / 0 | 16,7 / 16,9 / 50 / 1 |
| caminhada (acerto) | 16,7 / 16,8 / 100 / 2 | 16,7 / 16,8 / 83 / 2 |
| região | 16,7 / 16,8 / 50 / 1 | 16,7 / 16,8 / 67 / 2 |
| ponte | 16,7 / 16,8 / 50 / 2 | 16,7 / 16,8 / 67 / 5 |
| baú (no depois, com a carta-surpresa inteira: entra, espera, vira, fecha, e a caminhada do prêmio) | 16,7 / 16,8 / 34 / 1 | 16,7 / 16,8 / 50 / 2 |
| erro | 16,7 / 16,8 / 83 / 1 | 16,7 / 16,8 / 67 / 2 |
| volta | 16,7 / 16,8 / 33 / 1 | 16,7 / 16,8 / 33 / 2 |
| fim | 16,7 / 16,9 / 67 / 2 | 16,7 / 16,9 / 50 / 3 |

Leitura: o p95 fica em 16,8 a 16,9 ms nos dois, com a carta incluída. Os quadros acima de 33 ms são isolados (1 a 5 por momento) e aparecem nos dois lados.

**Crescimento de nós e ouvintes (o "cerca de 900 nós e 60 ouvintes por minuto" do documento 12, seção 12.3): a causa é a bancada, não o app.** Experimento A/B (`audita.js crescer`), a mesma sequência de jogadas, coleta de lixo forçada antes de cada medida:

| jeito de dirigir a página | início | 10 jogadas | 20 jogadas |
|---|---|---|---|
| sem guardar ElementHandle (tudo por `page.evaluate`) | 3.874 nós, 497 ouvintes | 3.880, 497 | 3.879, 497 |
| como a bancada longa (`pag.$` e `waitForSelector`, nunca soltos) | 3.874, 497 | 4.622, 544 | 5.353, 591 |

Cada ElementHandle do Puppeteer segura o nó e, com ele, o painel antigo inteiro (cerca de 74 nós e 4,7 ouvintes por jogada). Os nós dentro do documento ficaram estáveis (cerca de 2.010) nos dois. Custo do conserto: zero no app; na bancada, soltar os handles (`_valida_mundo.js` corrigido neste PR). A sessão longa refeita com a bancada corrigida está na seção 9. As provas e os prints do depois usam o baralho coerente da bancada (`baralhoDoMundo`, do PR #268); os do baseline, o baralho de antes.

**Peso:** a carta-surpresa não acrescenta nenhum arquivo ao cache (é CSS, SVG e Web Audio); o inventário de assets continua o de `design-system/ASSET_MANIFEST.md` (a pintura `arte/trilha-mundo-paisagem.webp`, 341.296 bytes, é o único arquivo de arte no cache).

## 7. Auditoria de interações e o que foi corrigido

Fontes: a varredura (seção 5), as folhas e gravações, a leitura do código, a revisão adversarial (Fable) e a lente de front-end (Sonnet) sobre o código, e as lentes cegas (UI, UX e criança, professora) sobre os prints. Severidade: ALTO, MÉDIO, BAIXO.

| sev. | achado | decisão |
|---|---|---|
| ALTO | a surpresa (baú, largada, estrela) só aparecia como texto no balão do canto, e no mundo o balão fica calado: quase ninguém via (pedido do dono) | **corrigido:** a carta-surpresa (seção 8) |
| ALTO | a placa "Montanha" ficava exatamente onde para quem está na casa 19: o nome cobria a placa toda vez | **corrigido:** a placa desceu para baixo da casa 19 |
| MÉDIO | com dois ou três na mesma casa, os nomes sobem em degraus e cobriam "Vale Encantado" | **corrigido:** a placa recua (fica quase transparente) enquanto um nome ou corpo está na frente dela; a conta é em unidades do mapa, sem ler layout |
| MÉDIO | durante o lance o cartão dizia "Agora é a vez de" quem joga DEPOIS, e o balão já anunciava a vez seguinte, contra o personagem que ainda anda (e contra a carta-surpresa aberta) | **corrigido:** a vez passa quando o lance acaba; o balão diz "Ana está andando." (calado no mundo) |
| MÉDIO | "Ana completou a volta!" e "completou a viagem!" no alto do mapa cobriam o personagem parado na fileira de cima | **corrigido:** com alguém nas casas 20 a 24, o aviso desce para o pé do mapa |
| MÉDIO | botões da carta (Conferir, Continuar) no colorido: branco sobre coral claro, 2,6:1 (MEDIDO, cálculo WCAG) | **corrigido:** coral escuro do mundo, 4,9:1 |
| MÉDIO | "+1 da professora perto" só aparecia no acerto ("Tirou 3 e anda 4") | **corrigido:** a regra com o dado parado diz "anda o dado + 1 (Nath está perto)" quando o motor de fato dá a casa (o teto da jogada pode cortar) |
| ALTO (três lentes) | a tela do fim mostra à criança o diagnóstico ("Ainda erra em multiplicação", "Onde errou") | **em parte:** os rótulos da tela viram "Para revisar"; o resto é decisão do dono (seção 10) |
| ALTO (lente de UI) | a carta-surpresa no centro cobria o personagem que ia andar | **corrigido:** a carta vai para a metade do tabuleiro oposta à de quem anda |
| ALTO (lente de UX) | com a carta ainda no "?", o painel já mostrava a região e a casa do prêmio, e o "+N casas" somava o prêmio | **corrigido:** até o lance acabar, o painel mostra quem anda onde a surpresa nasce e o acerto sem o prêmio |
| MÉDIO (lentes da criança e da professora) | a carta virava sozinha em 1,3 s e fechava em 1,1 s: a criança não chegava a tocar nem a ler | **corrigido:** 2,2 s para tocar e 1,4 s de prêmio |
| MÉDIO (lentes de UI e da professora) | o verso não dizia de quem era a carta | **corrigido:** nome e cor no verso |
| MÉDIO (lentes de UI e de UX) | na largada, a carta chegava em cima do aviso "completou a volta" e do confete | **corrigido:** a carta espera o aviso ser lido (0,9 s) e o tira da frente |
| MÉDIO (lente de UI) | a placa do Vale ficava quase invisível com um nome só encostando | **corrigido:** recua só com sobreposição de verdade, e para 45% |
| MÉDIO (lente de UX) | "Ana está andando." no balão com a carta aberta | **corrigido:** "Surpresa para Ana!" |
| MÉDIO (revisão adversarial e lente de front-end) | números da surpresa antes da carta; com menos movimento o personagem já na casa final; a carta prometia "Avança 2" quando o motor cortava perto da chegada; o "?" piscava no fim do giro; o ambiente seguia animando; aba oculta; texto vazando a 130%; leitura de layout no mundo; a barra do alto engolida | **corrigidos** (detalhe no PR) |
| BAIXO (lentes) | escudo sem marca no painel depois da carta; "Vale 3" e "Vale 2" com e sem dica sem explicação; "Porque sim, com a conta feita." na carta sintética; o botão apagado pálido no sóbrio; "de" órfão em "Agora é a vez de" a 1024 x 640 | registrados para a próxima rodada (os dois primeiros são de regra e de conteúdo: frente pedagógica) |
| BAIXO | crescimento de nós e ouvintes na sessão longa | **causa achada:** a bancada (seção 6); bancada corrigida |
| BAIXO | a 1024 x 640, nome de personagem encostando no símbolo de uma casa vizinha ou em outro nome (7 casos raros) | aceito (prender o terceiro nome na borda empurrava um nome sobre o outro: pior) |
| BAIXO | toque na barra do alto durante a caminhada (sem carta) continua só pulando a animação, como antes | mantido (comportamento anterior; com a carta aberta, a barra agora vale) |

O que foi conferido sem defeito nas gravações: rolagem do dado, caminhada casa a casa com os números apagando, espera dos outros personagens (respiração só no da vez), ponte, chegada à região, acerto, erro acolhedor (cabeça inclinada), volta (fita e luz), festa do fim, menos movimento (esmaecer) e o som (contexto único, desligado por padrão).

## 8. A carta-surpresa (o pedido do dono)

"Na abertura de baús, surpresas e presentes, eu queria uma carta com interrogação que ao virar mostra o 'prêmio'. Hoje está só no canto e quase não é visto."

| | como ficou |
|---|---|
| onde | por cima do mapa, com um véu leve, na metade do tabuleiro oposta à de quem anda (o personagem fica à vista); nos três visuais, com a pele de cada um (aquarela quente no colorido, verde chapado no do meio, escuro com contorno no sóbrio), e na trilha de prêmios (estrela) |
| verso | de quem é (nome e cor), a origem ("Surpresa do baú!", "Passou pela largada!", "Estrela!"), "?" grande com traço de tinta e, na vez de um aluno, "Toque para virar" |
| frente | o nome com a cor do jogador, uma medalha com ícone grande (seta com "+1" ou "+2", dado, escudo, cartas) e a frase curta ("Avança 2 casas!", "Rola o dado de novo!", "Ganhou um escudo!" com "O próximo desafio vem mais leve.") |
| ordem | o personagem anda até o baú (ou até o fim do caminho da largada), a tampa abre, a carta SAI DO BAÚ e para no centro, vira, fecha, e só então ele anda as casas do prêmio; os números dessas casas só aparecem depois da carta |
| toque ou automático | **na vez de um aluno, a criança toca para virar**; sem toque, vira sozinha em 2,2 s. **Na vez da professora, vira sozinha** em 0,35 s. Com o prêmio à vista, um toque fecha; sem toque, fecha em 1,4 s |
| tempos | entra 320 ms; espera até 2,2 s (professora 0,35 s); vira 420 ms (som no meio); mostra até 1,4 s; sai 220 ms. Sem toque, cerca de 4,6 s (professora 2,7 s); com os dois toques de uma criança, em torno de 2 a 3 s. Na largada, mais até 0,9 s de espera pelo aviso da volta. A primeira versão tinha 1,3 s e 1,1 s: as lentes da criança e da professora acharam curto demais para tocar e para ler |
| pular | o toque durante a caminhada pula tudo e mostra a carta JÁ VIRADA, sem segurar a vez (o Rolar volta na hora; um toque em qualquer lugar a fecha, e o toque no Rolar rola) |
| menos movimento | sem giro nem deslocamento: entra e vira por esmaecer; o personagem aparece primeiro onde a surpresa nasce e só depois da carta na casa final |
| som | um "tchã" de duas notas no virar, abaixo do acerto, pelo botão de som (desligado não toca) |
| leitor de tela | uma região viva anuncia "Surpresa! Ana: Avança 2 casas!"; a carta é um botão (Enter vira e fecha) e recebe o foco enquanto segura a vez |
| balão | a linha de status continua contando a surpresa depois do lance (as provas do J5 seguem iguais) |
| motor | nenhuma regra mudou (`jogos.js` intocado); perto da chegada a carta mostra o que o motor de fato deu |

Por que tocar para virar (e não automático): `nw-child-ux` põe o toque da criança no dado e na carta (é dela), e `nw-game-feel` pede resposta ao toque em até 100 ms e nada além de cerca de 1 s sem a criança pedir: o "?" parado é a antecipação que dá sentido ao prêmio, e a virada sozinha em 2,2 s garante que a aula não pare se ninguém tocar. Na vez da professora não há antecipação a construir: vira logo.

## 9. Depois (`img/depois/`)

| o que | arquivos |
|---|---|
| carta-surpresa no baú: verso, prêmio, depois do prêmio | `surpresa-bau-verso-1280x800.jpg`, `surpresa-bau-premio-1280x800.jpg`, `surpresa-bau-depois-1280x800.jpg` |
| largada, vez da professora, estrela | `surpresa-largada-premio-1280x800.jpg`, `surpresa-professora-premio-1280x800.jpg`, `surpresa-estrela-premio-1280x800.jpg` |
| do meio e sóbrio | `surpresa-meio-verso-1280x800.jpg`, `surpresa-meio-premio-1280x800.jpg`, `surpresa-sobrio-premio-1280x800.jpg` |
| em pé e tablet pequeno | `surpresa-bau-verso-800x1280.jpg`, `surpresa-bau-premio-800x1280.jpg`, `surpresa-bau-premio-1024x640.jpg` |
| menos movimento e depois do pulo | `surpresa-reduzido-premio-1280x800.jpg`, `surpresa-pulo-1280x800.jpg` |
| folhas e gravações da carta | `folha-surpresa-bau-1280x800.jpg`, `folha-surpresa-largada-1280x800.jpg`, `folha-surpresa-reduzido-1280x800.jpg`; `surpresa-bau-1280x800.webm`, `surpresa-meio-1280x800.webm`, `surpresa-reduzido-1280x800.webm` |
| os estados do baseline, depois | `mundo-vez-*.jpg`, `mundo-dado-parado-1280x800.jpg`, `mundo-carta-1280x800.jpg`, `mundo-erro-1280x800.jpg`, `mundo-noite-1280x800.jpg`, `mundo-fim-1280x800.jpg`, `meio-vez-1280x800.jpg`, `sobrio-vez-1280x800.jpg`, `meio-carta-1280x800.jpg` |
| as correções de sobreposição | `correcao-montanha-1280x800.jpg`, `correcao-vale-recua-1280x800.jpg` |

**Sessão longa depois (bancada corrigida, MEDIDO):** 6 minutos, 85 jogadas, 3 partidas na mesma página, som ligado: nós de 3.699 para 3.787 (a troca de partida), ouvintes de 473 para 477, heap de 3,25 para 3,69 MB, 730 notas tocadas, nenhuma recarga. No baseline, com a bancada antiga: 3.955 para 9.390 nós e 502 para 851 ouvintes em 6 minutos (documento 12, seção 12.3).

## 10. Decisões fora do escopo do polimento

1. **A tela do fim mostra à criança o diagnóstico.** As três lentes cegas (UX e criança, professora) marcaram ALTO. Feito aqui só o passo (a) abaixo; o resto não. A tela é a ferramenta da professora (o relato vai para a família, editável, e o texto "Ainda erra em ..." é o relato pedagógico, que é da frente de integridade pedagógica); escondê-lo mudaria o fluxo dela em toda partida e três provas. O momento da criança já existe no mapa (a festa do fim e "Ana completou a viagem!"). Proposta para o dono, em ordem de custo: (a) trocar os rótulos visíveis "Onde errou" e "ainda erra" por "Para revisar" (**feito neste PR**); (b) o fim abre com um cartão da criança e um botão "Ver o resumo da aula" para a professora. Com dois alunos (Convidado), (b) também evita expor o erro de um ao outro (`nw-child-ux`, regra 5).
2. **O +1 da professora perto só aparecia no acerto.** Corrigido: aparece na regra com o dado parado, quando o motor dá a casa.
3. **Botões da carta em coral claro (2,6:1).** Corrigido: 4,9:1 no colorido; o do meio e o sóbrio continuam com o coral deles.

## 11. Peso destas evidências

`img/linha-do-tempo` cerca de 330 kB, `img/antes` cerca de 1,8 MB (556 kB de webm), `img/depois` cerca de 2,6 MB (806 kB de webm): **cerca de 4,7 MB** no total, JPEG de 820 px (qualidade 60) e webm de 640 px (VP9).

## 12. O que só o aparelho confirma

A emulação não simula GPU, memória, calor, bateria, alto-falante nem o dedo: o tempo de quadro do giro 3D no tablet, o volume do "tchã", se a criança descobre que pode tocar a carta e se 2,2 s é a espera certa, a sessão de 20 a 30 minutos no aparelho. Roteiro marcável em `games/trilha-de-cartas/14-CHECKLIST-ANDROID.md`.
