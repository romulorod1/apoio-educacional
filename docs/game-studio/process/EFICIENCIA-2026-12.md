# Eficiência do estúdio: baseline, diagnóstico e intervenção (11/12/2026)

Intervenção de DevEx na fábrica de jogos, a partir da medição da Clareira dos Vagalumes (Jogo da Memória, PR #274). Não houve jogo novo e nada mudou no que a professora vê. O método revisado está em `PIPELINE.md`; aqui ficam a medida, o diagnóstico, o que foi feito e o que se espera.

Legenda: **fato** é o que foi medido ou lido na fonte; **estimativa** é uma conta sobre fatos; **hipótese** é o que ainda pede validação.

## TL;DR

1. **O que nos atrasava.** Das 10h41 da missão:
   - **4h16** foram máquina parada: o Windows Update reiniciou o computador à 01h29, e só a volta do dono, às 05h45, retomou o trabalho (fato).
   - Na cauda da publicação, **58 min** eram evitáveis: uma fatia repetida por causa do IBGE (40 min) e a main repetindo provas que já tinham passado no mesmo tree (18,2 min) (fato).
   - A primeira revisão adversarial reprovou (75,5, com falha crítica de matemática), e consertar, polir e revalidar custou **1h25** (fato).
2. **O que foi corrigido.**
   - A main reaproveita o portão rápido, o motor e a bateria quando há evidência verificável do tree testado.
   - A bateria roda em 12 fatias, com os tempos remedidos.
   - O IBGE saiu das provas determinísticas, com uma trava que impede a volta.
   - A trava do navegador ganhou duas vagas, com piso de memória.
   - Um pré-voo detecta reinício pendente e horário ativo curto.
   - O medidor de agentes passou a deduplicar, e com isso corrigiu as contas do diário.
   - Há um pipeline revisado: revisão conceitual antecipada, modelos por complexidade, documentação enxuta e indicadores.
3. **Quanto ganhamos comprovadamente** (fato):
   - Duas provas de navegador juntas levaram 113 s, contra 175 s em série (35% menos), e ficaram verdes.
   - A bateria em 12 fatias e o reaproveitamento na main se medem neste próprio PR (seção 6).
4. **Quanto esperamos no próximo jogo** (estimativa):
   - A cauda da versão candidata até a publicação cai de 107 para cerca de 30 a 35 min.
   - Com a mesma complexidade e sem máquina parada, o ciclo fica em torno de 5h15, contra 6h25 de tempo ativo na Memória.
   - A revisão conceitual antecipada pode tirar mais cerca de 1 h, mas isso ainda é hipótese.
5. **Limitações que ficam.**
   - A máquina tem 7,7 GB de RAM.
   - Reinício do Windows exige ação do dono.
   - Uma amostra só de CI.
   - O gatilho `pull_request_target` do `guarda-merge` falha na partida (9 de 9) e não foi investigado.
   - As intervenções do dono não se medem pelo registro.
6. **Como começar o próximo jogo.** Diga só o tipo de jogo, o objetivo pedagógico e o aluno de referência. O roteador (`skills/nw-game-studio-router`) manda o agente ao `PIPELINE.md`, seção 1, que começa pelo pré-voo.

## 1. Linha do tempo da Memória (fato, horário de Brasília)

| marco | hora | desde o início |
|---|---|---|
| início da missão | 10/12, 22h16 | 0 |
| F1 motor, F2 pesquisa e F3 arte em paralelo | 22h21 a 23h24 | |
| jogável no tablet (Time to Playable, commit 21dd570) | 00h07 | 1h51 |
| F5 revisão adversarial lançada | 01h25 | |
| **reinício automático do Windows Update** (MoUsoCoreWorker, KB5143579; o horário ativo acaba à 01h) | **01h29** | |
| retomada (mensagem do dono) | 05h45 | parada de 4h16 |
| F5 reprova (75,5, C1); diretriz do dono; consertos, polimento, docs, F5c | 05h45 a 07h10 | |
| versão candidata (Time to RC, bddb071) | 07h10 | 8h54 (4h38 ativas) |
| bateria inteira; a fatia 3 reprova pelo IBGE; repetição verde | 07h11 a 08h37 | |
| merge (6a4853a) | 08h37 | |
| portão na main (18,2 min) e publicação (1,6 min) | 08h37 a 08h57 | |
| **no ar** (Time to Release) | **08h57** | **10h41 (6h25 ativas)** |

Fontes: commits do ramo (`git log`), tempos do CI (`ferramentas/tempos_do_ci.py`), registro da sessão (`ferramentas/medir_missao.py`) e o log de Sistema do Windows (eventos 1074, 13 e 12 às 01h29).

## 2. Agentes da Memória (fato, `medir_missao.py`, janela 01h16 a 11h57 UTC)

| frente | modelo | chamadas | duração do agente (min) | contexto máximo | saída | cache lido | edições | escritas | comandos |
|---|---|---|---|---|---|---|---|---|---|
| coordenação (sessão principal) | Opus | 411 | 634,7 | 365.789 | 296.884 | 89.366.931 | 34 | 41 | 286 |
| F1 motor | Opus | 63 | 63,3 | 361.242 | 242.429 | 15.808.528 | 24 | 12 | 44 |
| F2 pesquisa | Opus | 74 | 14,9 | 240.506 | 56.012 | 11.772.132 | 0 | 3 | 22 |
| F3 direção de arte | Fable | 84 | 35,1 | 366.937 | 172.868 | 19.820.490 | 19 | 21 | 50 |
| F4 tela | Opus | 216 | 97,3 | 366.649 | 240.042 | 47.097.994 | 2 | 33 | 179 |
| F5 revisão adversarial | Fable | 32 | 272,0 (inclui a parada) | 304.562 | 62.051 | 6.091.099 | 0 | 4 | 24 |
| F5 painel cego | Sonnet | 5 | 2,2 | 86.833 | 17.224 | 247.306 | 0 | 1 | 1 |
| F7 documentação | Opus | 96 | 13,2 | 317.567 | 88.340 | 21.728.517 | 35 | 18 | 54 |
| F5b polimento | Opus | 150 | 48,9 | 365.738 | 168.141 | 33.868.038 | 33 | 23 | 106 |
| F5c revisão diferencial | Fable | 32 | 31,1 | 308.752 | 91.371 | 6.240.823 | 0 | 8 | 27 |
| painel cego dos prints polidos | Sonnet | 7 | 1,7 | 86.580 | 12.069 | 409.445 | 0 | 1 | 2 |

Somas por classe (cada classe é de natureza diferente; não se somam entre si):

| classe | total |
|---|---|
| chamadas | 1.170 |
| saída | 1.447.431 |
| cache lido | 252.451.303 |
| cache criado | 5.606.467 |
| entrada nova | 2.454 |

O custo faturável depende do preço de cada classe em cada modelo e não foi calculado.

**Correção de medida (fato).** O registro do Claude Code repete a mesma resposta, e o mesmo bloco de ferramenta, em mais de uma linha. O instrumento usado no diário de bordo somava linhas. Para a frente de documentação, ele deu 202 chamadas, 214 mil tokens de saída e 70 edições; deduplicando pelo id, os números certos são 96, 88.340 e 35. As proporções entre frentes ficaram de pé; os números absolutos do diário estavam cerca de 2,2 vezes acima. O `medir_missao.py` já deduplica.

**O que isso mostra:**
- O custo dominante é o **contexto relido**: 252 milhões de tokens de cache lido contra 1,4 milhão de saída.
- As frentes que passaram de 300 mil tokens de contexto (F1, F3, F4, F5b, F7, coordenação) são as que mais pesam.
- As revisões em Fable, com 32 chamadas cada, foram as de maior retorno por chamada: acharam o C1 e o N1, que a bateria não via.

## 3. Diagnóstico: o que atrasou a publicação e o que só consumiu

**No caminho crítico (fato):**

| causa | tempo | evitável? |
|---|---|---|
| reinício do Windows Update fora do horário ativo, e a sessão parada até a volta do dono | 4h16 | sim, com o pré-voo e a pausa das atualizações (decisão do dono) |
| ciclo da reprova da F5: conserto do C1, polimento, documentação, revisão diferencial | cerca de 1h25 | em parte: a revisão conceitual antecipada pega a classe do C1 antes da tela (hipótese) |
| F4, a tela integrada (a maior frente) | 97 min | não; é o trabalho |
| repetição da fatia 3 por CORS do IBGE (a prova contava erro de console de terceiro) | 40 min mais cerca de 6 de espera | sim (corrigido) |
| portão da main repetindo o rápido (18,2 min) e o motor (15,7 min) já aprovados no mesmo tree | 18,2 min | sim (corrigido) |
| desequilíbrio das 8 fatias: 37,3 a 44,7 min, com a tabela de tempos de 09/11 cobrindo 277 de 627 provas | cerca de 4 a 5 min | sim (corrigido) |

**Consumo fora do caminho crítico (fato):**
- O motor repetido na main (15,7 min de runner) andava em paralelo com o rápido, que era mais longo; não atrasava, mas gastava.
- A pesquisa em Opus (15 min) e a documentação em Opus (96 chamadas, contexto de 318 mil) seriam do executor leve.
- A bateria inteira gasta cerca de 320 min de runner por versão candidata. O repositório é público e o runner padrão não cobra.

**Memória da máquina (fato, medido em 11/12/2026):**

| item | medida |
|---|---|
| RAM física | 7,7 GB |
| CPU | i5-1235U, 12 threads |
| disponível sem navegador (com esta sessão aberta) | cerca de 2,3 GB |
| Chrome de prova | 380 a 500 MB privados |
| processos Node da prova | 150 a 300 MB |
| uma sessão do Claude Code | cerca de 410 MB |

| cenário | tempo de parede | disponível mínimo | resultado |
|---|---|---|---|
| e2e sozinho | 64 s | 1.834 MB | 101/0 |
| prova da Memória sozinha | 111 s | 1.662 MB | 88/0 |
| as duas juntas | 113 s (175 s em série) | 881 MB | verdes |

**Diagnóstico de memória:** não é consumo excessivo das provas. São três coisas:
- **memória física pequena**: 8 GB;
- **base alta do sistema e de apps alheios à missão**: cerca de 5,4 GB ocupados antes de qualquer prova (serviços do Windows, Defender, WebView do Edge, app do Copilot);
- **um uso conservador demais da folga que existe**: uma vaga só, mesmo com 2 GB livres.

A segunda vaga corrige o terceiro ponto. O primeiro é decisão de hardware do dono (opção, não recomendação de compra), e o segundo é dele também (quais apps ficam abertos).

## 4. O que foi implementado (PR #275)

| item | arquivo | prova |
|---|---|---|
| nível 3 com evidência verificável para rápido, motor e bateria | `_teste/arvore_da_main.js`, job `arvore-testada` e `needs` no `portao.yml` | `testa_arvore_da_main` 52/0: cada evidência faltando recusa sozinha (outro app, outro workflow, rodada de push, outro repositório, sem artefato, artefato expirado, tree testado diferente da cabeça); controle positivo; ligação no yml |
| 12 fatias e a constante única | `divide_portao.js` (`FATIAS_DA_BATERIA`), `portao.yml` | `testa_pedacos_do_portao` 37/0, `testa_provas_tocadas` 161/0 (a matriz do yml é 1..N) |
| tempos remedidos pelos logs | `remede_tempos_do_portao.js`, `tempos_do_portao.tsv` | `testa_remede_tempos` 13/0; previsão de 26,6 a 26,7 min por fatia |
| IBGE fora das provas determinísticas | `_sem_ibge.js` em 11 provas | `testa_sem_ibge` 10/0; controle: sem o bloqueio no e2e, a trava reprova; e2e 101/0 |
| duas vagas de navegador com piso de memória | `C:\Users\romul\bin\trava_navegador.py` (máquina do dono; cópia anterior ao lado, `.antes-2vagas-20261211`) | 13/0: vaga 2 recusada sem folga, concedida com folga, `--sozinho` espera as duas e bloqueia a terceira |
| pré-voo | `ferramentas/pre_voo.ps1` | acusa uma missão começada às 22h (horário ativo 7h a 1h) e libera a das 8h |
| indicadores por agente e de CI | `ferramentas/medir_missao.py`, `ferramentas/tempos_do_ci.py` | a correção da seção 2, conferida no arquivo bruto |
| método | `PIPELINE.md`, `templates/BRIEF_FECHADO.md`, roteador | (documentação) |

Nenhum check obrigatório foi desligado. Os jogos e o app ficaram como estavam, e a proteção da main também. Nenhum gasto foi feito.

## 5. Estimativas para o próximo jogo

| item | antes (Memória) | depois | natureza |
|---|---|---|---|
| bateria inteira na versão candidata | 37,3 a 44,7 min (8 fatias) | cerca de 27 min | estimativa pela tabela remedida; medida na seção 6 |
| portão da main depois do merge | 18,2 min | cerca de 1 min (só o `portao-arvore`), quando a evidência confere | medida na seção 6 |
| repetição por serviço de terceiro | 40 min (1 vez) | 0 nas 12 provas que contam erro de console | por construção; a frequência da falha não é conhecida |
| cauda da versão candidata até o ar | 107 min | 30 a 35 min | estimativa |
| parada da máquina | 4h16 | 0 se o dono pausar as atualizações quando o pré-voo avisar | depende do dono |
| ciclo da reprova adversarial | cerca de 1h25 | menor, com a revisão conceitual antecipada | hipótese |
| tokens da documentação | 96 chamadas, contexto até 318 mil, em Opus | executor leve em três contextos pequenos | hipótese: a meta de 30% se mede no próximo jogo com o `medir_missao.py` |
| ciclo total, mesma complexidade | 10h41 (6h25 ativas) | cerca de 5h15 sem parada; 4h30 a 5h com a revisão antecipada | estimativa, depois hipótese |

A meta conservadora de 7 a 8 horas cabe na estimativa com folga, desde que a máquina não pare. Um ciclo de 5 a 6 horas é viável na conta, mas só se confirma no próximo jogo.

## 6. Resultados medidos neste PR

Medidos depois do merge, porque o caminho da main só existe depois dele. Estão no comentário de fechamento do PR #275 (`gh pr view 275 --comments`):
- a duração real das 12 fatias na cabeça final, comparada com a previsão de 26,6 a 26,7 min;
- o log do `portao-arvore` no merge: qual caminho tomou e por quê;
- a duração do portão na main e da publicação, comparadas com os 18,2 e 1,6 min do #274.

Não ficam aqui para não abrir mais uma rodada de CI só por um parágrafo. A próxima frente que tocar este arquivo traz os números para cá (P1.15).

## 7. Pendências (para o `ROADMAP.md`)

**P1, experimentar no próximo ciclo:**
- revisão conceitual antecipada (`PIPELINE.md`, seção 3) e a medida de quantos achados ela adianta;
- documentação no executor leve com brief fechado, medida contra a tabela da seção 2;
- remedir os tempos depois de três baterias em 12 fatias;
- investigar o `startup_failure` do `guarda-merge` no `pull_request_target` (9 de 9 rodadas; o veredito ainda sai pelos outros gatilhos);
- trocar as esperas fixas das provas de navegador por condição verificável (cerca de 20 na prova da Memória).

**P2, registrar:**
- o IBGE recusado também nas páginas que as provas abrem direto pelo navegador do `criarAmbiente` (hoje só o `amb.pagina` recusa);
- uma conferência real e não bloqueante da resposta do IBGE, fora das provas determinísticas;
- fixar a imagem do runner (`ubuntu-24.04`) para que o ambiente entre na identidade da evidência;
- no PR, pular o motor no evento `labeled` quando a mesma cabeça já o tem verde no mesmo tree (economiza minutos de runner, não tempo);
- opção de hardware: memória de 8 para 16 GB, se o aparelho aceitar (decisão e gasto do dono; a medida da seção 3 é o argumento);
- versões deliberadamente defeituosas também nas provas de navegador; dividir o `app.js` (já no P1.9 do Jogo da Memória).
