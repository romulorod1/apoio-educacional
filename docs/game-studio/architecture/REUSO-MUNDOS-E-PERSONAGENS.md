# Mundos e personagens declarativos: proposta mínima

**Estado (03/12/2026):** proposta, com prova de conceito fora do app. Nada no app mudou. Base e convenção (FATO, MEDIDO, INFERÊNCIA) iguais às do `DIAGNOSTICO.md`.

**A resposta curta.** O Mundo Encantado já é 90% dado: uma tabela de 37 linhas (`MUNDO_DA_TRILHA`, `app.js:37481-37517`). O que impede um segundo mundo de ser "só arte e configuração" são poucas cópias espalhadas (contadas no `DIAGNOSTICO.md`, seção 5) e a falta de um campo que diga qual mundo a partida usa. A proposta é pequena: um arquivo de dados por mundo, um contrato de personagem, uma trava sem navegador, e o percurso continuando no motor. O que mais custa num mundo novo continua sendo a pintura e a aprovação do dono, e não o código.

## 1. A fronteira: o que é do mundo e o que não é

| camada | dono | muda por mundo? | onde fica |
|---|---|---|---|
| **percurso** (28 casas, tipos, pontes, duelos, voltas, teto, ritmo) | motor (`jogos.js:914-975`) | **não** nesta proposta | código, com a trava de ritmo |
| **mundo** (pintura, sistema de coordenadas, centros das 28 casas, regiões, placas, lugares, segredos, ambiente, marcos, luz da volta) | apresentação | sim | um arquivo de dados por mundo |
| **paleta do mundo** (cores do ambiente, da luz e do marco) | apresentação | sim | `styles.css`, num bloco de tokens com escopo do mundo (a trava do sistema visual só aceita cor literal em bloco de tokens; cor posta por JavaScript fugiria dela) |
| **personagem** (bicho, boneco, estados, partes) | apresentação | não: atravessa mundos | desenho no código; contrato em dados |
| **papel do jogador** (cor e forma do pedestal: aluno coral e redondo, professora roxo e losango, convidado azul e quadrado) | acessibilidade | **nunca**: a criança aprende a forma | código (`CORES_DOS_PAPEIS`, `app.js:36198`; `FORMA_DO_PAPEL`, `:37568`) |

Por que o percurso fica fora (FATO e INFERÊNCIA): a tabela do mundo só **nomeia** o que o motor decide (`lugarDaCasa`, `app.js:37534`, devolve o nome só se o tipo bater). Se o mundo declarasse especiais e pontes, haveria duas fontes de regra. O protótipo já teve isso: o `mundo.json` do protótipo (`_previas/trilha-mundo/ferramentas/mundo.json` no worktree do polimento, 991 bytes, fora do commit) repetia `especiais` e `pontes` do motor, e o ritmo de 02/12/2026 mudou as pontes do motor (commit `a47d3df`, comentário em `jogos.js:919-924`). A cópia teria envelhecido calada.

## 2. O esquema do mundo, com o Mundo Encantado

O arquivo completo, gerado da tabela do app e conferido contra ela, está em `prova-de-conceito/mundo-encantado.json` (247 linhas, 8,5 kB). Abaixo, a forma, com os valores reais encurtados.

```json
{
  "formato": 1,
  "id": "encantado",
  "nome": "Mundo Encantado",
  "percurso": { "motor": "circuito", "casas": 28 },
  "composicoes": {
    "paisagem": {
      "arte": "./arte/trilha-mundo-paisagem.webp", "w": 1000, "h": 800,
      "centros": [[95, 705], [230, 722], [365, 698], "... 28 pares ...", [60, 560]]
    }
  },
  "casa": { "rx": 35, "ry": 31, "altoDoPersonagem": 32 },
  "regioes": [
    { "id": "floresta", "nome": "Floresta", "curto": "Floresta", "em": "na Floresta", "a": "à Floresta", "de": 0, "ate": 4 },
    { "id": "rio", "nome": "Rio", "curto": "Rio", "em": "no Rio", "a": "ao Rio", "de": 5, "ate": 11 },
    { "id": "vale", "nome": "Vale Encantado", "curto": "Vale", "em": "no Vale Encantado", "a": "ao Vale Encantado", "de": 12, "ate": 18 },
    { "id": "montanha", "nome": "Montanha", "curto": "Montanha", "em": "na Montanha", "a": "à Montanha", "de": 19, "ate": 24 },
    { "id": "floresta", "...": "a volta para a Largada", "de": 25, "ate": 27 }
  ],
  "placas": [{ "texto": "Rio", "x": 846, "y": 748 }, { "texto": "Vale Encantado", "x": 652, "y": 386 }, { "texto": "Montanha", "x": 900, "y": 182 }],
  "lugares": [{ "casa": 0, "tipo": "largada", "nome": "o Acampamento da Largada" }, { "casa": 4, "tipo": "atalho", "nome": "a Ponte do Rio" }, "... 14 lugares ..."],
  "segredos": [{ "x": 366, "y": 400, "r": 36, "fala": "A cachoeira! É dela que nasce o Rio." }, "... 7 segredos ..."],
  "ambiente": [{ "peca": "queda", "x": 352, "y": 356, "atraso": 0, "w": 34, "h": 112 }, "... 51 peças, 13 tipos ..."],
  "marcos": { "floresta": { "ao": ["volta", "fim"] }, "rio": { "pecas": ["nevoa", "queda"] }, "vale": { "classe": "jt-marco-vale" }, "montanha": { "pecas": ["caverna"] } },
  "luzDaVolta": ["manha", "tarde", "noite"],
  "paleta": { "seletor": "#modal-jogo-trilha", "tokens": ["--jogo-amb-agua", "... 18 tokens ..."] },
  "personagens": { "aluno": "raposa", "convidado": "raposa", "professora": "coruja" },
  "eventos": { "regiao": { "aviso": "{nome} chegou {regiao.a}!", "som": "regiao" }, "volta": { "marco": "floresta", "confete": 16 }, "...": "opcional, ver a seção 4" }
}
```

| campo | obrigatório | hoje está em (FATO) | quem leria |
|---|---|---|---|
| `composicoes.paisagem` (arte, w, h, centros) | sim | `MUNDO_DA_TRILHA.w/h/arte/centros` | `centroDaCasa`, `naCurvaDoMundo`, `passoNoMundo`, `ponteDoMundo`, `tabuleiroDoMundo`, `ajustarMundo` |
| `composicoes.retrato` | não (a pintura de retrato ainda não existe; o protótipo tinha os centros de retrato, escala 0,8 e 1,156) | ausente; o app mostra a paisagem inteira em pé, sem esticar (12-GAME-POLISH, seção 10) | os mesmos, pela orientação |
| `casa` | sim | `CASA_RX`, `CASA_RY`, `ALTO_DO_PERSONAGEM`, `app.js:37527` | `casaDoMundo`, `ponteDoMundo`, `personagemDoMundo` |
| `regioes` | sim | `MUNDO_DA_TRILHA.regioes` | `regiaoDaCasa` (6 chamadores), `selosDoMundo`, `regioesVistasNoMundo`, o rótulo do mapa |
| `placas` | sim | `PLACAS_DAS_REGIOES`, `app.js:37525` (fora da tabela) | `tabuleiroDoMundo` |
| `lugares` | não (sem nome, a Pipa diz "Casa N, na região") | `MUNDO_DA_TRILHA.lugares` | `lugarDaCasa` |
| `segredos` | não | `MUNDO_DA_TRILHA.segredos` | `tabuleiroDoMundo`, `tocarNoSegredo` |
| `ambiente` | não | `MUNDO_DA_TRILHA.ambiente` (arrays posicionais) | `ambienteDoMundo` |
| `marcos` | sim, um por região | `'floresta'` em `:37940` e `:38015`; `[data-marco]` em `styles.css:5982-5984` | `avisoNoMundo` e o CSS |
| `paleta` | sim | tokens no bloco do `#modal-jogo-trilha` | o CSS; o JSON só nomeia os tokens para a trava conferir |
| `personagens` | sim | uma linha, `app.js:37601` | `bustoDoMundo` |
| `eventos` | **não**: opcional (seção 4) | textos no código | |

**O que o esquema NÃO tem, de propósito:** tipos de casa, pontes, especiais, número de voltas (são do motor); desenho de casa, ponte, bicho ou ícone (são código, e a casa do mundo tem de continuar com a cor e a forma da categoria em qualquer mundo); tempos de animação (são do game feel, `MOV_*`); texto da regra (vem do motor).

## 3. O personagem: contrato em dados, desenho em código

`prova-de-conceito/personagens.json`:

```json
{
  "contrato": {
    "estados": ["normal", "pensa", "feliz", "curioso", "dorme"],
    "partes": ["jt-b-olhar", "jt-b-olhos", "jt-b-boca", "jt-b-feliz", "jt-b-riso", "jt-b-dorme", "jt-b-o"],
    "acoes": ["respira", "pisca", "anda", "atravessa", "acena", "pula"],
    "ancora": { "pedestalY": 0, "alturaDoCorpo": 32, "cabecaY": -25 },
    "pedestalPorPapel": { "aluno": "redondo", "professora": "losango", "convidado": "quadrado" }
  },
  "bichos": { "raposa": { "desenho": "BICHOS_DO_MUNDO.raposa", "estados": ["normal", "pensa", "feliz", "curioso", "dorme"] }, "coruja": { "...": "..." } },
  "boneco": { "desenho": "Jogos.desenharBoneco", "estados": ["normal", "feliz"] }
}
```

Por que o desenho não vira JSON (FATO e INFERÊNCIA): a expressão do bicho é toda CSS. O atributo `data-ex` no personagem mostra e esconde partes com classe fixa (`styles.css:5882-5883`, `:5947-5951`), e as ações (respirar, piscar, andar, atravessar) são as mesmas para qualquer bicho (`passoNoMundo`, `ponteNoMundo`, `app.js:37820-37854`). Um bicho novo é **um desenho SVG com as sete partes** e mais nada; descrever o SVG em JSON só trocaria uma linguagem de desenho por outra pior. O contrato é o que vale como dado, porque é o que a trava confere: a prova de conceito acusa o bicho que não tem uma das partes (veneno `--envenenado-parte-que-o-bicho-nao-tem`).

Achado do contrato (FATO): o boneco do ateliê só desenha dois rostos (`expr: 'feliz'` ou o normal, `jogos.js:1689-1699`); pensa, curioso e dorme caem no normal (`exprimirNoMundo`, `app.js:37876-37879`). Isso é uma diferença real entre o bicho e o boneco que nenhum documento registrava.

## 4. Eventos: o que vale declarar e o que não

O mundo reage a seis acontecimentos que o motor já descreve no `e.lance` (`DIAGNOSTICO.md`, seção 3.1): chegada a região, volta completa, baú, ponte, fim e toque num segredo. A coreografia (tempo, curva, quem anda quando) é do game feel e fica no código. O que muda de mundo para mundo é pouco:

| evento | o que muda por mundo | declarar agora? |
|---|---|---|
| região nova | qual marco faz o gesto (hoje por id de região no CSS) | **sim**, via `marcos` (o CSS já é por região) |
| volta e fim | o marco da Largada | **sim**, derivado: é o marco da região da casa 0 |
| aviso | a frase usa o artigo da região (`regiao.a`), que já é dado | não: o molde é o mesmo em qualquer mundo |
| som | nenhum dos 14 sons é do mundo (são sintetizados, `app.js:37283`) | não |
| confete, baú, ponte | nada | não |

O campo `eventos` da prova de conceito mostra como ficaria se um mundo precisasse de frase própria. **Recomendação: não implementar** até existir esse mundo (seção 6).

## 5. O que mudaria no código

### P0: juntar o que está espalhado (sem mudar o que a criança vê)

| mudança | onde (FATO) | linhas, aprox. |
|---|---|---|
| `PLACAS_DAS_REGIOES` vira `MUNDO_DA_TRILHA.placas` | `app.js:37525`, `:37660` | 2 |
| os selos saem das regiões (id e `curto`), sem a lista escrita à mão | `selosDoMundo`, `:37805` | 1 |
| o rótulo do mapa sai das regiões | `:37666` | 1 |
| o marco da volta e do fim é `regiaoDaCasa(0).id` | `:37940`, `:38015` | 2 |
| o placar usa um campo da região (por exemplo `emCurto: 'no Vale'`) no lugar do `replace(' Encantado', '')` | `:38674`, mais 5 regiões na tabela | 6 |
| `% 28` vira o tamanho da lista de centros | `:37540`, `:37821` | 2 |
| a trava do mundo no portão: as partes B e C de `confere_mundo.js`, lendo a tabela do app | `_teste/testa_mundo.js` novo, uma linha em `_teste/confere_tudo.sh`, entradas no `_teste/mapa_provas.tsv` para `app.js`, `styles.css` e `jogos.js` | cerca de 150 |

**Benefício concreto, agora:** (1) renomear ou acrescentar uma região passa de 6 lugares para 1; (2) se o ritmo mexer de novo nas especiais ou nas pontes, o lugar que perde o tipo hoje some calado (o nome deixa de aparecer, sem erro) e a trava passa a acusar em menos de um segundo, sem navegador; (3) as âncoras de veneno das provas de navegador não são tocadas (conferido: nenhuma das 13 âncoras de `app.js` está nas linhas acima). **Custo:** cerca de 15 linhas no `app.js` e uma prova nova. **Risco:** baixo; o desenho final é o mesmo, e as provas do circuito, do J5 e da Trilha passam a confirmar isso. **Compatibilidade:** nada guardado muda.

Importante: no P0 o JSON **não** entra no repositório como segunda fonte. A parte A da prova de conceito (o JSON igual ao app) existe só para mostrar que o formato é fiel; manter JSON e tabela ao mesmo tempo criaria a cópia que esta proposta quer tirar.

### P1: o mundo como arquivo (quando o dono aprovar um segundo mundo)

| mudança | onde | linhas, aprox. |
|---|---|---|
| `mundos.js`, no mesmo invólucro do `jogos.js` (UMD: navegador e Node), com `Mundos.encantado = { ...o JSON... }` | arquivo novo; `<script>` antes do `app.js` (`index.html:1045-1046`); entrada no `sw.js` ao lado de `./jogos.js` (`sw.js:226`); `mapa_provas.tsv` | 250 de dados, 10 de código |
| `mundoAtual()` no lugar de `MUNDO_DA_TRILHA` nas 16 funções (21 leituras) | lista no `DIAGNOSTICO.md`, seção 5, item 1 | 21 |
| o campo `partida.mundo` (texto), escrito no começar, lido no abrir | `comecarPartida`, `app.js:36992`; `abrirTrilha`, `:37025` | 4 |
| o CSS do ambiente e dos marcos com escopo `[data-mundo="encantado"]` | `styles.css`, seções mundo e game feel (36 regras de `.jt-a-*`, 3 de marco, 18 tokens) | troca de seletor, sem regra nova |
| a trava lê `mundos.js` direto (sem raspar o `app.js`) e roda B e C para cada mundo | `_teste/testa_mundo.js` | 20 |

Por que `mundos.js` e não um `.json` buscado com `fetch` (INFERÊNCIA): o app não tem etapa de build, e o `jogos.js` já mostra o caminho que funciona fora do ar (script no `index.html`, entrada no cache do service worker, prova no Node pelo `require`). Um `fetch` deixaria a abertura da Trilha assíncrona e criaria um caminho de falha sem sinal.

### P2: a escolha do mundo (só com o segundo mundo pronto)

Quem escolhe é decisão do dono (seção 8). O lugar mais barato é a tela de começar (`desenharComecarJogo`, `app.js:36609`), com o último mundo usado lembrado no aparelho como já é a regra (`jogo-regra:<alunoId>`, `:36582`). Alternativa: guardar a preferência no registro do boneco (`jogo:avatar:<alunoId>`): o `mudarAvatar` preserva campo desconhecido (FATO: `jogos.js:1466`), então a versão anterior do app não apaga a escolha.

## 6. O que NÃO fazer agora

| tentação | por que não (FATO ou INFERÊNCIA) |
|---|---|
| percurso como dado (N casas, especiais e pontes por mundo, grafo com bifurcação) | o ritmo é calibrado para este percurso e travado dos dois lados (`_teste/testa_trilha_ritmo.js`: Curta 8, Média 14, Longa 20 cartas, mais ou menos 20%); não existe segundo percurso desenhado nem pedido; o custo está medido no `DIAGNOSTICO.md` (8 usos da constante no motor, 18 no app) e cabe no dia em que existir um |
| desenho de bicho, casa ou ponte em JSON | a expressão é CSS sobre partes com classe; o JSON não acrescenta nada que a trava de partes não confira |
| eventos e sons por mundo | nenhum som e nenhuma frase mudam de mundo hoje (seção 4) |
| dividir o `app.js` em módulos ou criar empacotador | o projeto proíbe dependência nova; o bloco de jogos mudou em nove PRs em três dias; a divisão mexe no cache, na ordem de carga e em cerca de 20 âncoras de veneno |
| um "motor de jogo" genérico para a Trilha e as próximas famílias | não há segunda família; abstrair a partir de um caso só desenha a abstração errada (INFERÊNCIA) |
| mundos para os visuais do meio e sóbrio | decisão do dono em 03/12/2026: o mundo pintado é só do lúdico até haver arte própria (`11-MUNDO-DE-AVENTURA.md`, seção 10, item 4) |

## 7. Compatibilidade com partidas guardadas

- Nada do mundo é guardado hoje (FATO, `DIAGNOSTICO.md`, seção 7). O campo `mundo` do P1 é opcional: ausente, vale "encantado".
- **Qualquer partida abre em qualquer mundo** enquanto todos os mundos tiverem o mesmo percurso: a posição do jogador é absoluta (0 até `voltas x 28`) e cada mundo tem os 28 centros. Um id de mundo desconhecido (partida de uma versão mais nova aberta numa mais velha, ou mundo retirado) cai no Encantado sem perder nada. É o melhor argumento para manter o percurso fora do mundo.
- A versão anterior do app ignora o campo (a leitura confere só `versao`, `estado`, `baralhoId`, `alunoId`, `jogadores` e `modo`, `app.js:36463-36464`).
- A partida não sai do aparelho (`localStorage`, fora da sincronia, `app.js:36187-36190`): não há migração na nuvem.

## 8. Quanto custa um segundo mundo, hoje e depois

Hipótese: mesmo percurso, só no visual lúdico, pintura em paisagem (e depois em retrato), dois bichos que já existem.

| item | hoje (sem P0 nem P1) | depois do P0 e do P1 |
|---|---|---|
| dados do mundo | copiar a tabela de 37 linhas e mais a constante das placas | um arquivo de dados (cerca de 250 linhas no formato legível, 8,5 kB) |
| código no `app.js` | 21 leituras da tabela em 16 funções; 5 linhas com nome de região; o `replace`; 2 `% 28`; a escolha do bicho; o campo na partida; a escolha na tela: **cerca de 35 a 45 pontos em cerca de 20 funções** (INFERÊNCIA pela contagem do `DIAGNOSTICO.md`) | **0**, se o mundo usar só tipos de peça de ambiente que já existem; se tiver peças novas, as regras de CSS delas |
| CSS | 3 regras de marco por id; 36 regras de ambiente pensadas para esta pintura; 18 tokens | as peças novas, se houver, e um bloco de tokens `[data-mundo]` |
| `sw.js` | 1 entrada por pintura | igual |
| provas | as de navegador só medem o Encantado; nenhuma prova confere o mundo contra o motor | `testa_mundo.js` roda B e C no mundo novo em menos de 1 s; uma rodada da prova do circuito com o mundo novo |
| arte | pintura sobre um esboço com os 28 centros: cerca de 6 imagens de 136 neurons (cerca de 820) por orientação, com dois candidatos (`11-MUNDO-DE-AVENTURA.md`, seção 10, item 2), mais curadoria, conferência de encaixe, revisão cega e aprovação do dono | **igual**: é o custo que domina |
| tempo de agente (INFERÊNCIA) | 2 a 3 dias de código, provas e revisão, mais a arte | meio dia de dados e conferência, mais a arte |

**Teto de peso (FATO, `12-GAME-POLISH.md`, seção 2):** 1,5 MB no cache para o jogo inteiro e 500 kB por pintura. A pintura atual tem 341.296 bytes. Dois mundos com paisagem e retrato dão cerca de 4 x 340 kB = 1,36 MB (INFERÊNCIA, supondo o mesmo peso): **cabem dois mundos**. O terceiro exige guardar só o mundo em uso, que é a regra já proposta no documento 11, seção 5.

## 9. Decisões do dono

1. Se haverá segundo mundo, qual, e se ele só troca a pintura e os nomes (esta proposta) ou também o percurso (fora dela).
2. Quem escolhe o mundo: a professora no começar, a criança, ou um rodízio.
3. Fazer o P0 agora (recomendado: é pequeno, não muda o que a criança vê e tira a cópia que mais facilmente envelhece) ou esperar o segundo mundo.
