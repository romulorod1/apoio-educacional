# Pipeline do estúdio (versão 2, 11/12/2026)

Como conduzir um jogo do começo à publicação com qualidade igual ou maior, em menos tempo e com menos tokens. Nasceu da medição da Clareira dos Vagalumes (`EFICIENCIA-2026-12.md`). **Não leia tudo:** o roteador (`skills/nw-game-studio-router/SKILL.md`) diz qual seção abrir.

| seção | abra quando |
|---|---|
| 1. A missão curta | o dono deu só o tipo de jogo, o objetivo e o aluno |
| 2. Fases, portões e caminho crítico | for planejar ou lançar frentes |
| 3. Revisão conceitual antecipada | o contrato do motor estiver escrito, antes de implementar a tela |
| 4. Escopo: profundidade antes de amplitude | for decidir o que entra na versão e quando parar de polir |
| 5. Modelos por complexidade | for lançar um subagente |
| 6. Contexto: o que cada agente carrega | for escrever um brief ou retomar uma sessão |
| 7. Documentação sem frente pesada | chegar a hora de documentar |
| 8. Testes por risco e CI | for decidir o que rodar e onde |
| 9. Indicadores | no começo (marcar o relógio) e no fim (retrospectiva) |

## 1. A missão curta

Basta ao dono dizer **o tipo de jogo, o objetivo pedagógico e o aluno de referência** (por exemplo: "jogo de pares, frações equivalentes, Marcelo"). O resto é desta página.

1. **Pré-voo** (2 min): `powershell -NoProfile -File docs/game-studio/ferramentas/pre_voo.ps1`. Um ATENÇÃO de reinício pendente ou de horário ativo é decisão do dono: avise-o no começo, com o motivo. A missão da Memória perdeu 4h16 para um reinício do Windows Update à 01h29.
2. **Relógio**: anote a hora de início no plano (seção 9).
3. **Recorte** (seção 4): o primeiro uso real é o aluno de referência, num aparelho e numa configuração. Escreva os essenciais e o que fica para depois.
4. **Contrato** (seção 2, fase F1): regras, invariantes e critérios de aceitação. Logo depois vem a **revisão conceitual** (seção 3), antes de qualquer tela.
5. **Frentes paralelas**, com brief fechado (`templates/BRIEF_FECHADO.md`) e o modelo da seção 5.
6. **Versão candidata**: CI completo e revisão adversarial juntos, sobre o mesmo commit.
7. **Merge e publicação** pelo `_teste/merge_seguro.sh`, fumaça em produção e retrospectiva com os indicadores da seção 9.

Decisões ordinárias não sobem ao dono: nome de tema, tamanho de fonte dentro da régua, ordem de frentes, qual prova rodar. Sobem ao dono: dado de aluno, gasto, mexer na máquina dele (Windows Update, apps abertos), mudar o que a professora já usa sem prova de defeito, e o veredito de um playtest.

## 2. Fases, portões e caminho crítico

Medida da Memória (horário de Brasília). É a referência de cada fase:

| fase | o que entrega | quem | Memória | caminho crítico? |
|---|---|---|---|---|
| F0 recorte e plano | escopo, essenciais, plano em arquivo | coordenação | 22h16 a 22h21 | sim |
| F1 contrato e motor | `MOTOR.md` com API, regras e invariantes; motor puro com prova | Opus | 63 min, junto com F2 e F3 | sim |
| F1r revisão conceitual | achados sobre o contrato (seção 3) | Fable, independente | **não existia** | sim, 30 a 45 min, e evita a reprova da F5 |
| F2 pesquisa dirigida | só o que falta para decidir | Sonnet | 15 min (Opus) | não |
| F3 direção de arte | conceitos e escolha | Fable | 35 min | não, até a F4 |
| F4 tela integrada | jogável no tablet, prova de navegador, prints | Opus com brief fechado | 97 min; jogável à 00h07 (1h51 de missão) | sim |
| F5 revisão adversarial | nota, falhas críticas, achados | Fable | reprovou com 75,5 (C1), o que deixou 1h25 de conserto, polimento e revisão diferencial | sim |
| F6 versão candidata | CI completo e revisão diferencial no mesmo commit | CI e Fable | CI 40 min, mais 40 de repetição por causa do IBGE | sim |
| F7 merge e publicação | merge, main, publicação, fumaça | coordenação | 20 min (main 18,2 e publicação 1,6) | sim |
| F8 documentação e retrospectiva | docs, skills, lições, indicadores | Sonnet, durante as esperas | 13 min de agente; a correção das contas foi depois | não |

**Regras do caminho crítico:**
- Paralelize só o que é independente em arquivo, recurso e decisão. F1, F2 e F3 independem. F4 depende do contrato da F1 (não do motor pronto: com a API escrita, a tela pode começar contra ela).
- Na fila de um recurso (o navegador, a máquina), conta o recurso e não o agente. Duas provas de navegador cabem juntas com 1.800 MB livres (`trava_navegador.py`, duas vagas); a terceira espera.
- Espera de CI ou de revisão é hora de documentação e relatório (F8), nunca de ociosidade.
- A revisão diferencial e o CI completo rodam juntos sobre o mesmo commit; o merge exige os dois.
- **Checkpoint em arquivo a cada portão**: o plano da coordenação (ou o `WORK_STATUS.md`) diz o commit, o que passou e o próximo passo. Uma sessão que cai retoma do arquivo, sem reconstruir contexto.
- Commit local que só existe na máquina se perde junto com a máquina: empurre o ramo de trabalho a cada portão (repositório público: só ramos da missão, nunca dado privado).

## 3. Revisão conceitual antecipada

A revisão adversarial foi a atividade de maior retorno da Memória: achou o C1 (cubinhos com "Cubo") e os N1, B6 e M10, que 1,3 milhão de tabuleiros não viram. A F1r adianta a parte conceitual dela para **depois do contrato e antes da tela**, quando o conserto custa uma linha de especificação e não uma rodada de CI.

O revisor (Fable, contexto novo, sem as conclusões do autor) recebe o contrato (`games/<jogo>/MOTOR.md` ou equivalente) e responde por escrito:

1. **Equivalência, conflito defensável ou concepção errada?** Para cada par de representações: a professora diria "isso também está certo" (conflito, separa) ou "olha de novo" (desafio legítimo, fica)? (lição 22)
2. **Direção dos conflitos**: cada conflito vale nos dois sentidos? Dois itens do mesmo tipo convivem? (lição 23)
3. **Independência da prova**: a expectativa dos testes sai das mesmas definições do motor? Se sim, escreva à parte a tabela do que um professor aceitaria. (lição 24)
4. **Controle positivo válido**: o tabuleiro "certo" do controle contém algum dos defeitos procurados?
5. **Venenos**: há versão deliberadamente errada do motor que a prova precisa reprovar? Qual?
6. **Invariantes e contratos**: o que a tela pode assumir do motor (capacidade, determinismo, tamanhos), e o que acontece no limite (poucos pares, tema único, ano sem conteúdo)?
7. **Ambiguidades pedagógicas e casos extremos**: leitura dupla de um texto, número do enunciado que vira resposta, unidade, arredondamento.
8. **Critérios de aceitação**: cada um é verificável por prova ou por print?

Saída: achados com gravidade. Crítico bloqueia a F4 até o contrato mudar. Ao fim da missão, a **revisão final** continua obrigatória, **diferencial** quando já houve uma revisão aprovada da versão anterior (o diff, os achados abertos e as áreas que o diff toca), e integral quando o motor ou a regra pedagógica mudam de natureza.

## 4. Escopo: profundidade antes de amplitude

- **Profundidade de qualidade** (o primeiro uso real impecável) vem antes de **amplitude** (anos, famílias, modos). A Memória entregou 33 famílias do 3º ao 6º ano; o primeiro uso é Marcelo em Matemática. A amplitude custou capacidade, conflitos e prova de 1,3 milhão de tabuleiros. Ela é extensão registrada, não requisito da versão 1, salvo ordem do dono.
- **Essenciais** da versão 1: o que o aluno de referência faz numa aula; o que a professora precisa para decidir; segurança dos dados; recuperação de erro.
- **Bloqueador de publicação**: falha crítica (matemática errada, dado perdido, criança sem saída, privacidade), nota abaixo de 85 na revisão independente, prova vermelha. Falha crítica não se compensa com nota alta noutra dimensão.
- **Dívida técnica** (vai ao `ROADMAP.md` com gatilho): o resto, inclusive achados médios da revisão que não tocam o aluno de referência.
- **Parada do polimento**: com 85 ou mais, sem crítico e sem bloqueador, publica. Mais uma rodada de polimento só com evidência do playtest ou com achado de revisão; gosto da sessão não reabre a tela.
- **Extensibilidade sem abstração especulativa**: estrutura de dados que aceita a próxima família, sem código para ela.
- Hipótese de produto (ludicidade, engajamento) se valida no playtest real, não com mais uma rodada interna. Não mude a Trilha nem a Clareira por hipótese não verificada.

## 5. Modelos por complexidade

A regra é o custo de uma decisão errada, não o tamanho da tarefa. Vale para qualquer ferramenta (Claude Code, Codex, Antigravity): troque o nome do modelo pela classe.

| classe | modelo hoje (Claude) | para |
|---|---|---|
| julgamento | Fable | revisão adversarial e conceitual, direção de arte, decisão pedagógica ambígua, desempate de evidências contraditórias |
| executor forte | Opus (esforço alto na coordenação, padrão no resto) | coordenação, arquitetura, motor pedagógico, integração de tela com brief fechado, conserto com causa incerta |
| executor leve | Sonnet | pesquisa dirigida, implementação e conserto com especificação fechada, testes bem especificados, documentação, painel visual cego, medições |

**Começa no mais barato que dá conta e sobe com evidência:**
- falhou duas vezes no mesmo critério de aceitação, ou o conserto quebrou outra prova: sobe uma classe;
- incerteza conceitual (o agente pergunta "é par ou não é?", "qual regra vale?"): julgamento;
- evidências que se contradizem (prova verde e print errado, duas fontes divergentes): julgamento;
- mexe em contrato entre componentes ou no motor: executor forte;
- o critério exige gosto (arte, ludicidade): julgamento.

**E desce:** brief que cabe em uma página, com arquivos, critério e prova definidos, vai ao executor leve.

**Continuidade:** não troque um agente perto de concluir só para economizar; o contexto dele vale mais que a diferença de preço. Troque na fronteira de uma fase, com checkpoint em arquivo.

Medida da Memória (`EFICIENCIA-2026-12.md`, seção 2): as duas revisões em Fable levaram 32 chamadas cada e acharam o que 1,3 milhão de tabuleiros não viu. A documentação em Opus levou 96 chamadas e chegou a 318 mil tokens de contexto: é a candidata natural ao executor leve, em contextos menores.

## 6. Contexto: o que cada agente carrega

**Camadas, da mais barata para a mais cara:**
1. Sempre carregado: `CLAUDE.md` e o índice da memória (uma linha por memória). Uma linha nova lá custa em toda sessão: só entra o que muda decisão.
2. Roteador do estúdio: escolhe skill e documento pela tarefa.
3. Uma seção de um documento, não o documento inteiro (este arquivo tem índice por seção).
4. A skill da área, com as referências que ela aponta carregadas só se a tarefa pedir.
5. Material de referência (pesquisa, evidências, histórico): só por ponteiro e trecho.

**Brief fechado** (`templates/BRIEF_FECHADO.md`): objetivo, arquivos que pode tocar, critério de aceitação verificável, provas a rodar, o que NÃO fazer, ponteiros (caminho e seção) em vez de texto copiado, e o formato da resposta (curta: o que mudou, commits, provas, pendências). Diretriz e brief trazem só o delta: o que já é prática da casa não se repete, aponta-se.

**Um agente, um contexto pequeno:** o contexto relido a cada chamada é o custo dominante. Na Memória, o cache lido somou 252 milhões de tokens contra 1,4 milhão de saída. Uma frente que passa de uns 150 mil tokens de contexto ou de umas 80 chamadas deve fechar um checkpoint e continuar num agente novo, que lê o checkpoint e não a conversa.

**Retomada:** a sessão que cai retoma pelo plano em arquivo (fase, commit, próximo passo), não pela transcrição.

**Higiene do conhecimento:**
- um fato num lugar só: regra na skill, caso no documento do jogo, lição no `knowledge/LICOES-DO-CICLO.md`, preferência do dono na memória, e os outros apontam;
- memória que contradiz outra: a mais nova vence e a velha sai (ou é reescrita com data); memória duplicada se funde;
- skill com finalidade e "quando usar" no topo; referência complementar por ponteiro;
- documento de jogo cita a skill; a skill não copia o documento.

## 7. Documentação sem frente pesada

Medida da Memória: a frente de documentação (Opus) fez 96 chamadas, 35 edições, 18 escritas e 54 comandos, com o contexto crescendo de 42 para 318 mil tokens e 88 mil tokens de saída. O diário de bordo tinha registrado 202 chamadas e 214 mil de saída porque contou linhas repetidas do registro. O custo vem de muito texto autoral num contexto só, que cresce a cada edição.

- **Três entregas separadas**, cada uma num agente pequeno: (a) a pasta do jogo; (b) skills (só o delta de regra); (c) lições (uma linha por lição na tabela).
- **Executor leve por padrão**, com brief fechado que aponta as fontes (relatórios de revisão, `git log`, saídas de prova). O julgamento (o que é lição, o que é regra) fica com a coordenação, em uma lista curta no brief.
- **Escrita em bloco**: um Write por documento, revisado uma vez. Nada de dezenas de Edits.
- **O que um script gera, o agente não transcreve**: commits e PRs (`git log --format`), tempos de CI (`ferramentas/tempos_do_ci.py`), indicadores dos agentes (`ferramentas/medir_missao.py`), placares das provas (a última linha de cada saída).
- **Prints conferidos por quem os produz**, na hora (varredura de sobreposição e olho no PNG); a documentação só os referencia.
- **Referência em vez de reprodução**: documento de jogo aponta para o `MOTOR.md` do jogo, skill aponta para o documento.
- **Durante as esperas**: o relatório e a retrospectiva começam com o CI rodando e fecham depois da fumaça em produção.
- Sem marcadores do tipo "preencher depois" que exijam passada final em vários arquivos. O que só se sabe no fim vai num lugar só (o relatório).

## 8. Testes por risco e CI

| momento | o que roda | onde |
|---|---|---|
| durante a frente | a prova do componente tocado (motor: `--rapido`; tela: a prova de navegador do jogo) | local, com a trava |
| defeito achado | o defeito vira prova antes do conserto (controle: a prova reprova no código antigo) | local |
| cada push no PR | portão rápido (sem navegador) e as provas de navegador do mapa (nível 1) | CI |
| motor tocado | prova inteira e venenos (`motor-memoria-inteiro`) | CI |
| versão candidata (`pronto`) | bateria inteira em 12 fatias, junto com a revisão diferencial | CI |
| merge na main | nível 3: reaproveita rápido, motor e bateria quando a evidência do tree testado confere; senão, roda tudo | CI |
| publicação | conferência no ar e fumaça em produção (perfil novo, sem login, aluno sintético) | CI e local |

**Novidades desta versão** (PR #275):
- **Evidência do tree testado** (`_teste/arvore_da_main.js`): para cada prova, um check verde do GitHub Actions, de uma rodada do `portao.yml` de PR que guardou o tree testado (job `arvore-testada`), igual ao da main. Na dúvida, roda.
- **Doze fatias**, com a tabela remedida pelos logs (`node _teste/remede_tempos_do_portao.js --grava <rodadas verdes>`). Remeça quando as fatias de uma rodada divergirem mais de 3 min entre si.
- **Serviço de terceiro fora da prova determinística**: o IBGE é recusado dentro da página (`_teste/_sem_ibge.js`) e a trava `testa_sem_ibge` cobra isso de toda prova nova que abre o Chrome e conta erro de console. A forma da resposta do IBGE continua provada sem rede (`testa_dinheiro`, seção 12).
- **Duas vagas de navegador** na máquina (`trava_navegador.py`): a segunda só com 1.800 MB livres na hora; `--sozinho` para prints grandes, emulador e medições de tempo.

**O que preservar sempre:** provas completas do motor; matriz independente de conflitos; controles positivos; versões deliberadamente defeituosas (venenos); amostra examinada semanticamente; painel visual cego; persistência e não duplicação **com conteúdos iguais** e com identificadores distintos (o N1 da Memória escapou porque a prova só tinha textos diferentes).

## 9. Indicadores

Registre no plano, sem painel nem telemetria: só contagem, nada do texto dos prompts.

| indicador | de onde |
|---|---|
| início, jogável (Time to Playable), versão candidata (Time to RC), publicado e conferido (Time to Release), encerramento (Time to Close) | o plano em arquivo, uma linha por marco |
| caminho crítico, esperas e retrabalho | o plano, mais `ferramentas/tempos_do_ci.py <ramo>` |
| chamadas, contexto (inicial, máximo, final), tokens por classe, edições, por agente | `python -X utf8 docs/game-studio/ferramentas/medir_missao.py <pasta-da-sessão> --desde <UTC> --ate <UTC>` |
| minutos de CI | `ferramentas/tempos_do_ci.py` |
| memória da máquina | `pre_voo.ps1` no começo; a medição da seção 2 do relatório como referência |
| nota da revisão, falhas críticas, quando cada defeito apareceu, regressões, aprovação na primeira revisão | relatórios de revisão |
| playtest | `templates/PLAYTEST.md`, quando houver |
| intervenções do dono, perguntas de decisão ordinária, quedas e retomadas | o plano (anote na hora; o registro da sessão mistura mensagem do dono com texto de sistema) |

**Não some classes diferentes**: contexto final, entrada nova, cache lido, cache criado e saída são números de natureza diferente; o custo faturável depende do preço de cada classe em cada modelo. Tempo de um agente (do primeiro ao último registro) não é tempo da missão. A retrospectiva compara com a tabela de referência (`EFICIENCIA-2026-12.md`, seção 2).
