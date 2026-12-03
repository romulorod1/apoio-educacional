# 11. Mundo de aventura: da trilha temática ao mundo ilustrado

**Estado: o dono APROVOU o conceito A (Livro de aventuras), com a pintura de paisagem e a geometria que estão no protótipo, como baseline em 03/12/2026, e pediu que o tabuleiro não seja reformulado de novo.** Nada aqui está no app ainda. O `jogos.js` e o `app.js` não foram tocados. Nenhum PR, merge ou deploy. Ramo `jogos/trilha-tematica` (documentação, ferramentas e evidências). A etapa seguinte (polimento e implementação no app) é de outro agente e começa pela seção 10.

**Nota da consolidação (03/12/2026):** o estado acima é o do dia da aprovação. O mundo entrou no app no PR #266 e o polimento no #267 (`12-GAME-POLISH.md`); o que ainda falta da seção 10 está no `../../ROADMAP.md`.

Data: 02 e 03/12/2026. Base: o commit `9a573da` deste ramo (a trilha temática da rodada anterior, documento 10).

**Resumo.** O tabuleiro da Trilha vira um mundo pintado (aquarela de livro infantil) em que o caminho nasce na própria pintura, no lugar exato das 28 casas; casas, personagens e interface ficam em vetor por cima, e a vida do cenário vem de 50 peças pequenas em CSS. Regras, pedagogia e configurações não mudam. Dois pareceres de crítico cego julgaram o salto qualitativo e não marginal (seções 8.2 e 8.5). O pedido de três direções distintas NÃO foi cumprido: só o A foi pintado; B e C ficaram como prompts prontos (seção 7). O que falta para o polimento está na seção 10.

## 1. O que as skills dizem e como foi aplicado

Nenhuma skill externa foi instalada e nenhum script delas foi executado. Leitura por `gh api` e leitura de texto do plugin local. Convenção do documento inteiro: **FATO LIDO** (a fonte foi aberta e diz aquilo), **SÓ BUSCA** (só o resumo do resultado de busca), **NÃO ACESSADA**, **INFERÊNCIA** (leitura nossa), **MEDIDO** (número tirado por ferramenta nesta rodada).

Repositórios e versões: `gamedev-skills/awesome-gamedev-agent-skills` (Apache-2.0, cabeça `93d39af1870675611f2542b4aa417cd42b2314a0`), `bindaksu/gamedev-skills` (MIT, cabeça `1ec60d3ba6585021c8d16a5c6db77c8c14425d9e`), plugin local `game-studio` 0.1.2 (MIT segundo o `plugin.json`, sem sha). No `bindaksu` NÃO existem skills de diretor de arte, artista de conceito, de ambiente, de personagem nem de animação; as vizinhas mais próximas foram lidas.

### 1.1 Skills externas

| skill | FATO LIDO: o que ela diz | como foi aplicado aqui (ou por que não) |
|---|---|---|
| `create-game-assets` (awesome), com `references/art-direction.md`, `provenance.md`, `raster-pipeline.md` | Geração de imagem é uma ferramenta dentro de um pipeline controlado e não prova que o asset pode ser publicado. O alvo visual vem antes da produção em série e é "contrato, não inspiração". A direção se descreve em eixos observáveis (forma, silhueta, valor, cor com papel, borda, material, luz, densidade, câmera, movimento) e proíbe nome de artista como estilo. O prompt se monta em blocos: papel, sujeito, vista, direção, leitura em escala de jogo, travas e exclusões. Em edição, diz-se o que muda e o que fica, uma variável por passada; se derivar, volta-se à semente aprovada e nunca ao último resultado. Transparência falsa é o defeito clássico. Texto fica no código. Cada asset leva registro de origem, ferramenta, modelo, prompt, licença, edições e responsável; "gerado por modelo" não é licença | **Aplicado.** Os prompts têm três blocos: TRAVAS, MUNDO e ESTILO (`montar_prompts.py`). Só o bloco ESTILO muda entre os conceitos. Cada geração fica registrada em `registro.jsonl` (modelo, tamanho, referências, tempo, consumo, prompt inteiro). Nenhum texto foi pedido ao modelo: placas, nomes e números são do código. Não pedimos transparência ao modelo: tudo que precisa de alfa é SVG ou CSS. A regra "volte à semente" foi confirmada na prática (seção 6.3: iterar sobre o último resultado acumulou lixo) |
| `gamedev-ai-asset-pipeline` (bindaksu), com `rights-and-disclosure.md` | Decidir o que NÃO gerar: letras, logos, ícones de geometria exata são vetor. Sem imagem âncora aprovada por classe, não se roda lote. Cenário em camadas: uma câmera só; fundo vazio aprovado, adereços como edição do fundo. Um registro por tentativa, bytes brutos guardados. Um dono humano aprova a arte: aprovação de agente conta como não aprovada. Registrar a licença por modelo exato e a data de leitura | **Aplicado.** As casas, os ícones de categoria, os personagens e a interface são vetor. Os brutos ficam guardados. **A arte NÃO está aprovada:** quem aprova é o dono (seção 10). **Não aplicado:** adereços por edição e diferença de máscara (não foi preciso: os efeitos são CSS por cima da pintura) |
| `gamedev-technical-artist` (bindaksu) | A ordem de otimização em aparelho móvel é preenchimento primeiro: camadas translúcidas grandes são o pixel mais caro. Regras para 2D gerado: uma câmera, uma escala, sombra em camada própria. Personagem em partes, não combinações pré-assadas | **Aplicado.** Uma imagem opaca por composição, e os efeitos são peças pequenas. As duas únicas peças translúcidas grandes são a sombra de nuvem e a luz do entardecer. O personagem é montado de partes (cabeça, olhos, boca, pedestal), e a expressão troca só olhos e boca |
| `level-design` (awesome), com `pacing-and-flow.md` | Medir, blocar em cinza, checar e só então vestir: arte sobre bloco não validado é o trabalho mais caro. Guia-se sem paredes: luz e contraste, linhas de condução, um marco alto e único, cor ou material consistente para o que é interativo | **Aplicado.** O esboço das 28 casas (o bloco em cinza) veio antes e é ele que guia a pintura. Um marco por região (acampamento, cachoeira, árvore que brilha, picos e caverna). A casa tem sempre a mesma forma e o mesmo aro em todas as regiões |
| `gamedev-level-layout-designer` (bindaksu) | Um marco único visível de cada ponto de decisão; greybox, teste e só então arte, porque arte esconde problema de layout sem resolver | **Aplicado**, mesmo ponto |
| `game-feel` (awesome) | Retorno em três níveis proporcionais ao evento; todo movimento tem curva; amassar e esticar voltando ao repouso; retorno nunca bloqueia a entrada; opção de reduzir movimento; no máximo 3 piscadas por segundo | **Aplicado.** Passo: pulinho de 300 ms com amassado no pouso. Chegar a uma região: aviso. Fim: confete. O ciclo mais rápido do ambiente é o da cachoeira (1,5 s, deslocamento, sem piscar). **Não aplicado:** tremor, câmera lenta, congelamento |
| `game-ui-ux` (awesome) | Cor nunca sozinha; texto com informação de jogo a 4,5:1; elementos críticos dentro da área segura e arte decorativa pode sangrar; o HUD reage a eventos | **Aplicado.** Categoria por cor e forma; jogador por cor, forma do pedestal, bicho e nome; a pintura sangra até a moldura e nada crítico encosta na borda |
| `gamedev-hud-engineer` (bindaksu) | Elementos por frequência de leitura; teto de 5 a 7 persistentes; informação ligada a um lugar do mundo vai no mundo, estado do jogador vai em posição fixa | **Aplicado.** No mundo: casas, destino aceso, passos, nome sob o personagem. No painel: vez, dado, ação, placar |
| `gamedev-ui-designer` (bindaksu) | Tokens semânticos; todos os estados do componente; texto fora da arte; ícone passa por teste de silhueta a 32 px; três formatos lado a lado | **Aplicado em parte.** Os três tamanhos foram fotografados. O teste de silhueta dos ícones a 32 px não foi feito nesta rodada (os ícones são os da rodada anterior) |
| `gamedev-optimization-compatibility` (bindaksu) | Medir sustentado (20 a 30 minutos) no aparelho mais fraco; em Android de 3 a 4 GB o sistema mata o app sob pressão de memória; peso de download é orçamento como o tempo de quadro | **Aplicado em parte.** Peso e memória decodificada foram medidos; o tempo de quadro foi medido no computador com CPU limitada. **Não feito:** medida sustentada no tablet da professora |
| `sprite-pipeline` (plugin local) | Âncora única (base e centro); a tira inteira numa edição só; escala única para a tira | **Aplicado só o princípio da âncora:** o personagem é ancorado na base do pedestal, no centro da casa. Folha de sprites gerada por IA não foi usada (seção 5) |
| `game-ui-frontend` (plugin local) | O campo de jogo vem primeiro; HUD persistente em no máximo 20 a 25% da tela; preferir dica contextual a painel permanente; visual temático e não painel administrativo | **Aplicado em parte.** A legenda virou botão que abre e fecha; a regra aparece só com o dado parado. O painel ocupa cerca de um quarto da largura em paisagem. **Divergência declarada:** mantivemos o painel lateral porque o padrão 4 do `PRINCIPIOS.md` (tablet com painel de apoio) manda no app |
| `web-game-foundations`, `phaser-2d-game` (plugin local) | Estado fora do desenho; assets por chave estável de manifesto; DOM para HUD, camada de jogo separada | **Aplicado.** O estado é um objeto só (`E`); a imagem é escolhida por chave `conceito-orientação`. **Não aplicado:** motor (Phaser). Um motor de jogo para um tabuleiro de 28 casas seria peso sem ganho |
| `game-studio` (plugin local) | Roteador; nada próprio sobre arte | sem uso |

**Lacunas das skills (FATO LIDO, por ausência):** nada lido trata de animação ambiente em CSS, de direção de arte para criança, de avatar expressivo, nem de regras de divulgação de IA para público infantil. O que este documento diz sobre esses pontos é INFERÊNCIA ou vem das fontes da seção 2.

### 1.2 Skills próprias: o que esta rodada muda nelas

| skill | o que dizia | o que passa a dizer (proposta, entra com a aprovação) |
|---|---|---|
| `nw-game-art-direction` | "2D chapado. Nada de emoji, foto ou 3D"; três visuais mudam tokens, não o desenho | o mundo pode ser uma **pintura** (uma imagem por composição), com casas, personagens e interface em vetor por cima; receita de pipeline e checklist "mundo e não tabuleiro temático" |
| `nw-board-game-layout` | estrada mais larga que a casa, por baixo de todas | o caminho pode ser **do mundo** (pintado), desde que a curva lógica e os 28 centros venham do mesmo esboço |
| `nw-game-feel` | "nada em laço" | laço só no ambiente, lento, pausável, parado com a carta aberta; câmera que se inclina para quem joga |
| `nw-child-ux` | peão é letra | personagem expressivo com nome, cor e forma; a expressão conta o estado |
| `nw-game-visual-review` | revisor que só vê PNG | acrescenta: revisão de CONCEITOS antes do protótipo, por crítico cego, e a pergunta "é só marginalmente mais bonito?" |

## 2. Pesquisa na web

Feita por um subagente com busca e leitura de página. Nenhuma imagem foi baixada. Nada de arte, nome, personagem ou forma característica de terceiros entra no projeto. **Limite honesto:** o agente leu texto de páginas; nenhuma imagem dos cinco jogos foi vista por ferramenta. O que se diz sobre o visual deles é o que as páginas dizem em palavras, ou INFERÊNCIA marcada.

### 2.1 Os dez conceitos

| conceito | fonte | FATO LIDO (salvo indicação) | princípio adaptado (INFERÊNCIA) |
|---|---|---|---|
| mapa ilustrado de aventura, livro de histórias | https://news.xbox.com/en-us/?p=4396 | um jogo de plataforma de 2014 foi apresentado como homenagem à era de ouro da ilustração de livros de fadas, com lavagens de cor translúcidas em camadas | uma referência de ilustração única (aquarela e tinta de livro infantil) aplicada a mundo, casas e personagens |
| pintura à mão em jogo | https://gamedeveloper.com/design/q-a-hand-painting-the-watercolor-world-of-i-dordogne-i- | fundos em aquarela pintados à mão; o artista evita animar a aquarela inteira porque o olho não fica confortável; luz e sombra são pintadas na ilustração | **o fundo pintado fica parado; a vida vem de peças pequenas por cima** |
| mapa de saga (overworld casual) | https://gamedeveloper.com/design/gummy-drop-rethinking-the-saga-map e http://www.pocketgamer.biz/how-saga-adventures-make-candy-crush-a-living-breathing-universe/ | o mapa controla ritmo, não só marca progresso; "o mapa evolui, os ambientes mudam"; o mapa é desenhado para caber nos níveis, e não o contrário | **as 28 casas primeiro, a pintura em volta depois**; o mundo muda com a volta (entardecer) |
| narrativa ambiental | https://gamedesignskills.com/game-design/environmental-storytelling/ | NÃO ACESSADA (403). SÓ BUSCA: definição genérica de mostrar sem contar | cada casa especial com um objeto de cenário que explique a regra; fica como hipótese sem fonte lida |
| caminho como parte do mundo | https://www.mariowiki.com/Peach's_Birthday_Cake | num tabuleiro de festa clássico, o tabuleiro é um bolo de dois andares; os atalhos são feitos de biscoito; a largada é uma pilha de pratos | **o caminho é feito do material da região** (terra batida, areia de rio, pedra lilás, neve e degraus) |
| 2.5D e parallax | https://www.slynyrd.com/blog/2019/11/12/pixelblog-23-parallax-scrolling | camadas mais próximas andam mais; o parallax só convence se a cena parada já tem profundidade | primeiro a profundidade parada (pintada); depois um primeiro plano que anda um pouco mais que o mundo |
| cor cria profundidade | https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds | SÓ BUSCA: plano próximo com mais contraste e detalhe | montanhas claras e frias no alto, floresta escura e quente embaixo |
| animação ambiente barata | https://joshwcomeau.com/animation/sprites | folha de sprites com `steps()`; duas folhas em AVIF somaram menos de 30 kB contra mais de 100 kB em GIF; `steps()` lida mal com interrupção | laços curtos em peças pequenas; aqui bastou CSS sem folha de sprites |
| personagem para criança | https://rocketbrush.com/blog/shape-language-in-game-character-design-how-to-make-characters-readable-and-consistent | forma redonda se lê como amigável; a silhueta carrega a maior parte da leitura (regra prática); tem de ler em cinza, de longe e em movimento. A página não trata de criança | cabeças redondas com silhuetas diferentes (orelha pontuda, tufo de coruja); testar em cinza |
| affordance sobre fundo ilustrado | https://gamedeveloper.com/design/6-elements-of-visual-guidance e https://gameaccessibilityguidelines.com/give-a-clear-indication-that-interactive-elements-are-interactive/ | seis elementos de guia visual; contraste de saturação e brilho destaca; o interativo se diferencia de forma consistente por estilo, contraste ou sinal extra | **a casa tem base clara, aro escuro e sombra, sempre iguais; o cenário nunca usa essa forma** |
| pipeline e memória | https://imagecompressor.com/blog/how-browsers-handle-images e https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices | memória decodificada = largura x altura x 4 bytes; AVIF é mais caro de decodificar em aparelho fraco (qualitativo) | o orçamento é em pixels decodificados; WebP para a pintura |

### 2.2 Os cinco jogos: princípios, nunca cópia

| jogo | fonte | FATO LIDO | princípio que adaptamos | o que NÃO copiar |
|---|---|---|---|---|
| Mario Party | https://www.mariowiki.com/Peach's_Birthday_Cake (wiki) e https://mariopartylegacy.com/2024/08/jamboree-deep-dive-board-changes-passing-events-and-more/ (análise de fã). Entrevista de desenvolvedor sobre o desenho dos tabuleiros: não achada | o tabuleiro é um objeto de tema único; a chegada é fixa e visível; o atalho é mais curto e tem custo | o tabuleiro inteiro é UM lugar, e o caminho é do material dele. INFERÊNCIA: a casa mantém a forma entre tabuleiros e o tema muda em volta | personagens, nomes, minijogos, casa que tira progresso, o visual de pista |
| Candy Crush Saga | http://www.pocketgamer.biz/how-saga-adventures-make-candy-crush-a-living-breathing-universe/ e https://www.pocketgamer.biz/the-secret-ingredients-behind-the-art-of-candy-crush-saga/ | o estilo tem regra escrita; cada estação ganha paleta própria; o mapa se transforma com o avanço | **uma região, uma paleta dominante, um material de caminho** (a parte "material" é INFERÊNCIA) | travar em fase difícil, monetização em volta do mapa, tema de doces |
| Rayman Legends e Origins | https://www.cgw.com/Publications/CGW/2012/Volume-35-Issue-5-Aug-Sept-2012-/Fine-Tooning.aspx e https://www.gamedeveloper.com/design/the-evolutionary-process-of-building-i-rayman-origins-i- (a palestra da GDC só teve a descrição lida). Rayman Adventures: nenhuma fonte achada | arte pintada à mão vai direto ao jogo; a imagem plana é separada em peças para animar; biblioteca de padrões reutilizáveis | pintura como base, peças animadas por cima | deformação por esqueleto (pesada para PWA), personagens, traço |
| Super Mario Bros. Wonder | https://www.nintendo.com/sg/interview/aqmx/02.html, `/03.html` e `/04.html` | a animação serve para comunicar o estado do personagem; o corpo aponta para o movimento e o rosto vira para a câmera; quem olha de perto acha detalhe novo; a paisagem muda de forma súbita num momento especial | **o personagem olha para onde anda e mostra o rosto; a expressão conta o estado** (pensando na carta, feliz no acerto, dormindo no descanso); detalhes pequenos para quem observa | o mapa livre em 3D, personagens, a flor |
| Kingdom Rush (o original; sobre o Origins nada foi achado) | https://gameworldobserver.com/?p=888 e https://www.gamedeveloper.com/design/kingdom-rush---the-wonderful-campaign-level-design | processo: ideia, tema, mapa de rotas, esboço, teste e só então arte final; pontos fixos junto à estrada | **rota antes da arte.** INFERÊNCIA: caminho claro sobre cenário mais escuro se lê por valor, sem linha desenhada | densidade de detalhe animado em todo canto, traço, personagens |

**Lacunas declaradas:** iluminação e camadas do Rayman (sem fonte aberta); o caminho pintado do Kingdom Rush Origins (a entrevista pedia login); o desenho dos tabuleiros do Mario Party por quem os fez; Rayman Adventures (nada). As Game Accessibility Guidelines foram lidas só na página citada.

### 2.3 Técnica e licenças

| tema | fonte | FATO LIDO | o que decide |
|---|---|---|---|
| limite de imagem decodificada no Chrome | https://codereview.chromium.org/220993003/ | o limite é proporcional à memória do aparelho, não fixo (mudança de 2014) | não existe número oficial; trabalhar bem abaixo: 5 MB por composição |
| `will-change` e camadas | https://developer.mozilla.org/en-US/docs/Web/CSS/will-change e https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count | "último recurso"; cada camada custa memória | não usamos `will-change`; só `transform` e `opacity` animam |
| WebP e AVIF | https://caniuse.com/webp, https://caniuse.com/avif, https://web.dev/articles/avif-updates-2023 | os dois têm suporte quase universal; AVIF costuma ser menor | WebP na pintura (decodifica mais rápido); AVIF fica como teste futuro |
| Kenney | https://kenney.nl/support | CC0, atribuição não obrigatória, uso comercial permitido | usado só no conceito D; a licença do pacote foi lida no `License.txt` do próprio zip |
| FLUX.2 klein 4B | https://huggingface.co/black-forest-labs/FLUX.2-klein-4B | Apache 2.0, pesos abertos para uso comercial; nada sobre a propriedade das saídas | é o modelo usado |
| FLUX.2 klein 9B | https://huggingface.co/black-forest-labs/FLUX.2-klein-9B | licença NÃO comercial | **não usar o 9B** |
| o modelo no Cloudflare | https://developers.cloudflare.com/workers-ai/models/flux-2-klein-4b/ | a página aponta "Terms and License" para https://bfl.ai/legal/terms-of-service | pegadinha: o link é dos termos do serviço da BFL |
| termos da BFL | https://bfl.ai/legal/terms-of-service | não reivindicam propriedade das saídas; proíbem treinar outro modelo com elas e proíbem apresentar a saída como "inteiramente feita por humano" | **o app tem de dizer em algum lugar que o cenário foi gerado com IA** (decisão do dono, seção 10) |
| Cloudflare Workers AI | https://developers.cloudflare.com/workers-ai/platform/privacy/ | entradas e saídas são conteúdo do cliente; o cliente é dono e responsável; não treinam com isso | |

**O que nenhuma fonte responde:** se a saída é protegível por direito autoral, e qual texto exato vale para o modelo acessado pelo Cloudflare. É questão jurídica. Para um app de uso da professora com os alunos dela o risco prático é baixo (INFERÊNCIA), mas a decisão é do dono.

## 3. Os princípios que guiaram o desenho

Cada um com a origem. São nove, e viram o checklist da skill de direção de arte.

1. **Rota antes da arte.** As 28 casas e a curva nascem num esboço; a pintura é feita em volta delas (level-design; S17; S30).
2. **O fundo pintado fica parado; a vida vem de peças pequenas por cima** (S15; technical-artist).
3. **O caminho é do mundo e é feito do material de cada região:** terra batida na floresta, areia com seixos no rio, pedra lilás no vale, neve e degraus na montanha (S19; INFERÊNCIA a partir de S18).
4. **A casa é uma família só.** Mesma forma, mesmo aro e mesma sombra nas quatro regiões; o cenário nunca usa essa forma (S23, S24; level-design: material consistente para o interativo).
5. **Uma região, uma paleta, um marco.** Reconhecível sem placa (S18; level-layout-designer).
6. **O personagem conta o estado.** Olha para onde anda, mostra o rosto, e a expressão muda com a carta, o acerto e o descanso (S28).
7. **Identidade com três canais:** cor, forma do pedestal e nome escrito. O desenho do bicho é o quarto, nunca o único (game-ui-ux; `ACCESSIBILITY.md`).
8. **O enfeite vive entre as perguntas.** Com a carta aberta o mundo para e escurece (regra da rodada anterior, mantida; fonte: detalhes sedutores, documento 10).
9. **Texto é do código, nunca da pintura** (create-game-assets; ai-asset-pipeline).

## 4. Alternativas à geração por primitivas: o que foi investigado

| alternativa | o que foi feito | resultado | veredito |
|---|---|---|---|
| ilustração gerada por IA | FLUX.2 klein 4B pelo Workers AI, pintando sobre o esboço das 28 casas | um mundo pintado com o caminho no lugar exato das casas. Só o estilo A chegou a ser pintado: a franquia do dia acabou antes dos estilos B e C (seção 6.3) | **adotada para o cenário** (seção 6) |
| pacote de sprites profissional (CC0) | Kenney, Hexagon Pack: 200 objetos e ladrilhos montados por script (`compor_hex.py`) seguindo a mesma curva | limpo e coeso em uma tarde, mas lê como tabuleiro de ladrilhos; sem água, neve nem elemento fantástico no pacote (foram tingidos) | **recusada para o cenário** (conceito D); pacote CC0 continua bom para ícone e interface |
| composição em camadas | cenário, ambiente, percurso, personagens, primeiro plano, luz e interface como camadas separadas | funciona e mede bem (seção 9) | **adotada** (seção 5) |
| folha de sprites | avaliada para o personagem andando e para a água | não foi preciso: o personagem é vetor de partes (a expressão troca olhos e boca), e a água se resolve com brilhos em CSS. Folha gerada por IA desalinha entre quadros (FATO LIDO nas skills) e pediria fundo transparente, o defeito clássico | **não usada**; fica para um personagem pintado, se o dono quiser |
| animação ambiente | peças pequenas em CSS, por região, só `transform` e `opacity` | 50 peças, tempo de quadro medido na seção 9 | **adotada** |
| profundidade simulada (2,5D) | (a) a pintura já traz profundidade (sombra, valor, escala); (b) a câmera se inclina de leve para quem joga; (c) camada de primeiro plano que anda mais que o mundo | (a) e (b) funcionam. (c) com folha em vetor por cima da pintura **destoou e foi retirada**; a camada continua na arquitetura, vazia, à espera de arte pintada | **adotada em parte** |
| cenário em vetor desenhado à mão (o da rodada anterior) | mantido como o "antes" | é o tabuleiro temático que o dono recusou | serve de base de comparação |

## 5. Arquitetura em camadas

De baixo para cima. Só a primeira é imagem; o resto é DOM, SVG e CSS.

| # | camada | o que é | formato | quem mexe |
|---|---|---|---|---|
| 1 | cenário ilustrado | uma pintura opaca por composição (paisagem e, quando houver, retrato) | WebP, 1280 x 1024 (paisagem) e 1024 x 1184 (retrato, previsto) | artista (IA mais curadoria); nunca tem texto |
| 2 | ambiente | cerca de 50 peças pequenas (vagalume, brilho de água, cachoeira, neve, folha, pássaro, fumaça, aura, sombra de nuvem) | `<i>` com CSS, posição em porcentagem | tabela `AMB`, em coordenadas da pintura |
| 3 | luz da volta | o entardecer da volta 2 (um degradê por cima do cenário e POR BAIXO das casas, para as casas não desbotarem) | `div` | regra do jogo |
| 4 | percurso | a curva lógica que passa pelos 28 centros (invisível), as setas de sentido, as duas pontes desenhadas de casa a casa e o brilho delas, e os "segredos" (lugares da pintura que respondem ao toque) | SVG | a tabela de centros |
| 5 | casas interativas | 28 fichas no centro exato de cada clareira pintada: base clara, aro, cor e forma da categoria, ícone da especial; destino aceso e passos numerados | SVG | regra do jogo (tipo da casa vem do motor) |
| 6 | personagens | bicho de partes, pedestal com cor e forma, nome; expressão por estado | SVG | estado da partida |
| 7 | primeiro plano | reservada (vazia por padrão) | SVG ou imagem com alfa | arte futura |
| 8 | interface | painel (vez, dado, ação, regra, placar, legenda, fala) e a carta | DOM, fora do mundo | o app |

**Como as 28 casas se amarram à ilustração.** Existe UMA tabela de 28 centros (`geometria.py`, copiada no protótipo como `MUNDO.paisagem.centros`), num sistema de 1000 x 800. Ela faz três coisas: desenha o esboço que o modelo pinta por cima, posiciona as fichas, e define a curva por onde o personagem anda (Catmull-Rom pelos mesmos pontos). O SVG das casas usa `viewBox="0 0 1000 800"` esticado sobre a imagem, então casa e clareira coincidem em qualquer tamanho de tela. Trocar a pintura sem trocar a tabela é seguro só se a pintura nova vier do mesmo esboço; a conferência é visual (seção 9) e pode virar prova: comparar o centro de cada clareira pintada com o centro da tabela.

**Retrato e paisagem: duas composições, não recorte.** O retrato usa a mesma topologia com os centros multiplicados por 0,8 na horizontal e 1,156 na vertical (800 x 925). Recortar a paisagem cortaria casas. O desenho previsto é o retrato ter pintura própria, feita sobre o esboço do retrato (`esbocos/r2.png`, já pronto). **Nesta rodada a pintura de retrato NÃO foi gerada** (a franquia acabou): o protótipo usa a pintura de paisagem esticada, o que funciona geometricamente (as casas continuam no lugar, porque a transformação é a mesma) e alonga as árvores em 44%. O primeiro crítico cego não reprovou o retrato; o segundo reprovou a pintura esticada (A2, seção 8.5), e a pintura própria de retrato é item do polimento (seção 10, item 2).

**Os três visuais.** O lúdico é a pintura como veio, com bichos e a Pipa. O do meio é a mesma pintura com um filtro de mapa antigo (menos saturação, um pouco de sépia), sem Pipa, sem pássaro, folha e fumaça, e com **emblema de inicial** no lugar do bicho. O sóbrio é a noite: a pintura escurecida (ou uma pintura noturna própria, feita por edição da diurna), só vagalumes, auras e água, e emblema de inicial. A geometria é a mesma nos três.

**Orçamento para PWA fora do ar.** O service worker passa a guardar as pinturas. Regra proposta: no máximo 500 kB por pintura e 1,5 MB para o jogo inteiro; carregar e guardar só as composições do visual em uso (o lúdico em paisagem e retrato primeiro; as outras sob demanda). A decodificação custa largura x altura x 4 bytes: 5,0 MB para a pintura de 1280 x 1024 (e 4,6 MB para uma de retrato de 1024 x 1184), uma de cada vez na tela. Números medidos na seção 9.

## 6. O pipeline de arte com IA

### 6.1 A receita que funcionou

1. **Geometria** (`ferramentas/geometria.py`): os 28 centros num plano de 1000 x 800.
2. **Esboço com cara de pintura tosca** (`esboco2.py`): chão colorido por região, água, desfiladeiro, manchas de árvore, cogumelo, cristal e pinheiro fora do caminho, o caminho fino e irregular, e uma elipse clara por casa.
3. **Prompt de EDIÇÃO, não de descrição** (`montar_prompts.py`): começa por "Repaint the reference image... Keep EXACTLY the same composition", com três blocos: TRAVAS (o que o esboço fixa: o caminho, cada elipse, as duas pontes), MUNDO (o que cada mancha de cor vira, com o material do caminho por região) e ESTILO (a única parte que muda entre os conceitos).
4. **Dois ou três candidatos por estilo** (não há semente) e escolha olhando o mosaico.
5. **Conferência do encaixe:** as fichas por cima da pintura; clareira fora do centro reprova o candidato.
6. **Entrega:** WebP qualidade 82. As peças vivas, as casas e os personagens entram por código.

### 6.2 Os prompts

Os textos inteiros ficam em `_previas/trilha-mundo/ferramentas/prompts/` e, com cada tentativa, em `_previas/trilha-mundo/arte/registro.jsonl`. Nenhum prompt leva nome de jogo, estúdio, personagem ou artista. O bloco de estilo de cada conceito (**só o A foi gerado; o B e o C estão escritos e prontos, e NÃO foram pintados nesta rodada**):

- **A, livro:** "hand-painted children's storybook illustration, soft gouache and watercolor washes with fine brown ink outlines, visible paper texture, warm morning light, rounded chunky friendly shapes, gentle painted shadows that give depth, cozy and inviting".
- **B, maquete:** "photograph of a handcrafted miniature tabletop diorama made of felt, wool, painted clay, real moss, sand, wood and paper; the river and lake are glossy blue resin; the snow is cotton; the crystals are translucent glass lit from inside; soft warm studio light, real cast shadows, shallow tilt-shift depth of field, tactile, charming, toy-like".
- **C, recorte:** "layered paper cut-out art, many stacked layers of colored cut paper with crisp edges and soft drop shadows between the layers that create real depth, bold simplified geometric-organic shapes, flat vivid harmonious colors, subtle paper grain, no outlines, modern, graphic and joyful".

### 6.3 O que falhou (e por quê)

| tentativa | o que saiu | lição |
|---|---|---|
| esboço chapado mais prompt que DESCREVE a cena | pintura linda, com um caminho bonito em OUTRO lugar: o modelo tratou o esboço como sugestão | descrição faz o modelo reimaginar; para travar a geometria o prompt tem de ser de edição |
| o mesmo com o modelo maior (FLUX.2 dev) | também não seguiu o traçado, e **custou 10.308 neurons numa imagem só: a franquia grátis do dia inteiro** | não usar o FLUX.2 dev pelo Workers AI; conferir o cabeçalho `cf-ai-neurons` na primeira chamada de qualquer modelo novo |
| pintar o mundo SEM caminho e depois compor o caminho exato por cima e pedir para integrar | as casas ficaram no lugar exato, mas o relevo de baixo não combinava (o caminho atravessou penhasco e virou passarela) | o mundo tem de nascer junto com o caminho |
| repintar o resultado da passada anterior para "limpar" | cada passada lavou as cores, perdeu clareiras e acumulou sobras | **ao derivar, voltar à semente** (o esboço), nunca iterar sobre o último resultado |
| esboço com caminho largo e contornado | o modelo manteve o traçado exato e pintou um tubo de madeira com bolas: a "faixa sobreposta" que o dono recusou | caminho fino, irregular e sem contorno no esboço; e dizer no prompt "never a uniform band, never a boardwalk" |
| clareira com sombra embaixo no esboço | as clareiras viraram ovos e pedregulhos | elipse chata, sem sombra; pedir "thin FLAT ... level with the ground" |
| folhas em vetor no primeiro plano, por cima da pintura | manchas verdes que parecem sujeira | não misturar vetor decorativo com pintura; primeiro plano só com arte do mesmo estilo |

### 6.4 O que o modelo faz bem e mal

**Bem:** atmosfera, luz e textura de pintura; vegetação, água, cogumelos e cristais; manter composição quando o prompt é de edição; variar de estilo com um bloco só do prompt; rapidez (7 a 12 s por imagem) e custo baixo no klein 4B (135,6 neurons por imagem de 1280 x 1024 com uma referência, MEDIDO no cabeçalho da resposta).

**Mal:** seguir traçado a partir de descrição; contar (o número de clareiras só fica certo porque o esboço as fixa); texto; consistência entre duas imagens geradas à parte (a paisagem e o retrato são parentes, não gêmeas); respeitar a região de cada faixa quando o esboço é ambíguo (o vale saiu verde enquanto o esboço tinha pouco roxo); não repetir a semente (cada chamada é um sorteio).

**Custo desta rodada (MEDIDO, soma do cabeçalho `cf-ai-neurons`):** ver a seção 9.4.

## 7. Os conceitos

**Aviso antes de tudo: o pedido era de pelo menos três direções de arte visualmente distintas, e esta rodada entrega DUAS direções e uma variação.** O motivo é um erro meu de consumo, contado na seção 9.4: um teste com um modelo maior gastou a franquia grátis do dia numa imagem só, e os estilos B (maquete de feltro e massinha) e C (recorte de papel pintado) ficaram escritos e não pintados. Não usei outro gerador para contornar: a única ferramenta de imagem posta à disposição foi o Workers AI com a franquia grátis. O crítico cego apontou a falta com todas as letras (seção 8.2).

**Desfecho (03/12/2026).** Na manhã de 03/12 a terceira sessão tentou pintar B e C; a primeira chamada voltou com HTTP 429 (franquia do dia ainda gasta, 0 neuron consumido). Logo depois o dono **aprovou o A como baseline** e pediu que o tabuleiro não seja reformulado de novo. Por isso **B e C ficam só como prompts** (`ferramentas/prompts/B_diorama.txt`, `C_recorte.txt` e as versões `B_diorama3.txt`, `C_recorte3.txt` para o esboço 3), sem pintura, e a comparação de três direções não será feita. Registro honesto: a escolha do A foi feita contra uma direção de verdade (D) e uma variação (C derivado), não contra três.

Tudo em `_previas/trilha-mundo/conceitos/` (fora do commit, pelo peso). Cada pasta tem `paisagem.png` (1280 x 800), `retrato.png` (800 x 1280) e `detalhe.png` (as oito casas, os dois personagens em quatro expressões, a paleta medida na pintura e a técnica). `comparativo-paisagem.png` e `comparativo-retrato.png` põem os dois "antes" e os conceitos lado a lado.

| conceito | o que é | técnica de produção | estado |
|---|---|---|---|
| **A. Livro de aventuras** | pintura de livro infantil (aquarela, guache e traço a tinta); o caminho é trilha de terra pintada; casas com aro irregular de tinta | IA (FLUX.2 klein 4B) pintando sobre o esboço das 28 casas; casas, pontes, personagens e efeitos em vetor e CSS por cima | pintado em paisagem; retrato com a mesma pintura esticada |
| **C. Recorte de papel (derivado)** | a pintura do A simplificada em cores chapadas com sombra projetada | script (`recorte.py`: mediana, 22 cores, sombra por deslocamento), SEM chamada de IA | é o A com outro acabamento: **não conta como direção própria** |
| **D. Ladrilhos de sprites** | mapa de hexágonos visto de cima, montado com pacote CC0 | script (`compor_hex.py`) com o Hexagon Pack da Kenney, sem IA | completo, paisagem e retrato |
| B. Maquete de mesa | fotografia de maquete artesanal (feltro, massinha, musgo, resina) | o prompt está pronto em `ferramentas/prompts/B_diorama.txt` | **ficou como prompt**: não pintado; encerrado pela aprovação do A em 03/12/2026 |
| C original. Recorte de papel pintado | camadas de papel com sombra entre elas | o prompt está pronto em `ferramentas/prompts/C_recorte.txt` | **ficou como prompt**: não pintado; encerrado pela aprovação do A em 03/12/2026 |

As casas, os personagens e o painel são os mesmos nos três conceitos mostrados; o que muda é o cenário e a pele da ficha. O crítico notou isso como limite: nenhum conceito propõe OUTRA solução para as casas ou para os avatares.

## 8. Comparação, parecer e recomendação

### 8.1 Tabela

Notas de 0 a 10. As cinco primeiras linhas são do **crítico cego** (seção 8.2), só pelas imagens. As duas últimas são minhas, com a origem: MEDIDO quando há número desta rodada, INFERÊNCIA quando não há.

| critério | A. Livro de aventuras | D. Ladrilhos de sprites | C. Recorte (derivado) | origem |
|---|---|---|---|---|
| ludicidade | 8 | 5 | 3 | crítico cego |
| qualidade artística | 8 | 5 | 3 | crítico cego |
| clareza do percurso | 6 | 8 | 5 | crítico cego (antes das correções da seção 8.3) |
| identificação dos jogadores | 7 | 6 | 6 | crítico cego |
| adequação infantil | 9 | 7 | 6 | crítico cego |
| desempenho em Android | 341 kB e 5,0 MB decodificados; quadro medido só para o A (seção 9.3) | 103 kB e 5,0 MB decodificados (a imagem achatada tem o mesmo tamanho) | 207 kB e 5,0 MB | MEDIDO o peso; o tempo de quadro do D e do C é INFERÊNCIA (mesma arquitetura) |
| viabilidade técnica e de manutenção | média: mover uma casa exige regerar a pintura; o estilo depende de um modelo de IA e de curadoria; licença a decidir | alta: determinístico, licença CC0 limpa, reorganiza por script | igual ao A, sem o ganho | INFERÊNCIA |

### 8.2 Primeiro parecer do crítico cego (conceitos), sem edição

Subagente Fable que viu só os PNGs dos conceitos, os dois "antes", o `PRINCIPIOS.md`, o `padroes_benchmark.md` e o pedido literal do dono. Sem código e sem o meu raciocínio. O texto abaixo é o dele, inteiro; a cópia de trabalho está em `_previas/trilha-mundo/pareceres/parecer-1-conceitos.md`.

PARECER CEGO: direção de arte da Trilha de Cartas (conceitos A, C e D)

Base: só as 13 imagens listadas e os dois textos de princípios. Não li código nem outros arquivos. Só recebi A, C e D: não há conceito B no material.

Resumo franco: só o A é mudança qualitativa. O D é uma troca de idioma que não sobe de patamar. O C é o A degradado por um filtro. O conjunto NÃO cumpre "pelo menos três conceitos visualmente distintos": há duas direções (A e D) e uma variação (C).

## 1. Mudança qualitativa ou só mais bonito?

**A, Livro de aventuras: SIM.**
- Deixa de ser área de cor com ícone por cima e passa a ser uma cena pintada única, com luz e planos de profundidade: montanhas nevadas ao fundo, pinheiros no plano médio, capim e flores em primeiro plano.
- Tem coisas que dão vontade de olhar de perto: caverna no centro alto, cachoeira, lago com vitórias-régias, cabana no lago, casa na árvore, barraca junto à largada, veado, coelhos, passarinho.
- O Vale tem cristais, cogumelos luminosos, vaga-lumes e uma árvore grande iluminada.
- O caminho é uma trilha de terra pintada dentro da cena, não a faixa bege de borda dura do mapa em vetor.
- Ressalva: as casas e os personagens continuam vetor chapado sobre aquarela. O salto está no cenário, não nas peças.

**C, Recorte de papel: NÃO.**
- Não se lê como papel recortado. Não há borda nítida de papel nem camadas com sombra legível: o que se vê é uma textura empastada, com cara de camuflagem ou de imagem posterizada.
- Perdeu quase tudo o que o A tem: os animais sumiram, os cristais sumiram, os cogumelos viraram manchas, o Vale é um borrão bege-rosado à direita.
- Contra o mapa em vetor anterior, perde em limpeza e em leitura de região. É regressão, não avanço marginal.

**D, Ladrilhos de sprites: NÃO.**
- É outro idioma (mapa de hexágonos visto de cima), mas reproduz o problema que o dono descreveu: faixas de cor chapada (cinza, roxo, verde, azul) com elementos decorativos espalhados (pedras, cristais, arvorezinhas).
- Não tem profundidade nem personalidade: parece mapa de jogo de estratégia montado com pacote pronto.
- O rio é uma tira azul reta, sem margem e sem ponte. O Vale é uma faixa roxa com cristais, sem cogumelo e sem atmosfera.
- Acerta uma coisa: o caminho é feito do mesmo material do mundo (ladrilho de areia). É o percurso mais legível dos três.

## 2. Os três são distintos entre si?

- **A e D:** sim, claramente distintos (pintura de livro contra mapa de ladrilhos).
- **C:** não. Tem a mesma composição do A, elemento por elemento: cachoeira no mesmo lugar, árvore grande à direita, lago embaixo, ponte na diagonal, montanhas no topo. É o A com outro acabamento, e pior.
- **Personagens, casas e painel lateral** são idênticos nos três. A diferença entre conceitos está só no fundo: nenhum propõe outra solução para as casas pedagógicas ou para os avatares.
- **Veredito:** o pedido de três direções distintas não foi cumprido. Falta uma terceira de verdade, por exemplo diorama em camadas com paralaxe, massinha ou feltro fotografado, ou vetor ilustrado com traço e textura próprios.

## 3. Ranking e notas (só pelo que as imagens mostram)

| Critério | A | D | C |
|---|---|---|---|
| Ludicidade | 8 | 5 | 3 |
| Qualidade artística | 8 | 5 | 3 |
| Clareza do percurso | 6 | 8 | 5 |
| Identificação dos jogadores | 7 | 6 | 6 |
| Adequação infantil | 9 | 7 | 6 |

Ordem: 1º A, 2º D, 3º C.

Desempenho em Android e viabilidade técnica (INFERÊNCIA, não medido):
- **A:** parece uma imagem de fundo única com vetor por cima, o que é barato de desenhar. Os riscos são o peso e a memória da imagem grande, a nitidez em tela densa e o excesso de efeitos em CSS (brilhos, partículas). O retrato parece ser outra pintura ou recomposição, então cada orientação teria a sua. O caminho nasce pintado: mudar a posição das casas exige regerar a arte. Repetir o mesmo estilo por IA em mundos futuros é risco de consistência.
- **C:** mesmo perfil técnico do A, sem o ganho artístico.
- **D:** sprites pequenos, determinístico, licença limpa e fácil de reorganizar. Se cada hexágono for um elemento separado, são centenas de nós: precisaria virar uma imagem achatada. É o mais viável e o menos encantador.

## 4. O melhor colocado (A) em detalhe

**Caminho: parte do mundo, com ressalvas.**
- É trilha de terra pintada, com pedras sob as casas.
- O tom do caminho é quase o do terreno. A paleta do próprio detalhe confirma: Caminho #BCC3A1 contra Floresta #BABA93. Quem segura o percurso são as casas, não a trilha.
- As setas de direção são creme sobre bege, quase invisíveis.
- A cena está em vista de três quartos e o caminho em planta: as casas do topo têm o mesmo tamanho das de baixo, o que achata a profundidade.

**Regiões sem rótulo, uma a uma:**
- **Floresta:** reconhecível, mas está em toda a imagem. Como região delimitada (coluna esquerda e base) não se distingue do resto. Tem animais e barraca, falta clareira marcada.
- **Rio:** fraca. O que se vê é um lago parado com vitórias-régias, mais uma cachoeira. Não há curso de água contínuo nem sensação de movimento. Lê-se "lagoa".
- **Vale Encantado:** a melhor. Cristais, cogumelos luminosos, vaga-lumes, névoa lilás e árvore iluminada. Reconhece-se sem rótulo.
- **Montanha:** reconhecível como pano de fundo (picos com neve, caverna pequena), mas o percurso não sobe. As casas do topo estão no sopé, entre pinheiros. Há montanha na paisagem, não há altitude no caminho.

**Casas: meio integradas.**
- O contorno marrom irregular e a pedra pintada por baixo ajudam.
- O miolo é disco branco com ícone chapado e saturado sobre aquarela suave: lê-se como ficha pousada no tabuleiro. Aceitável para jogo de tabuleiro, mas não é "integrada artisticamente".
- As pedras pintadas não casam com a posição das casas em vetor: sobram meias-luas cinzentas ao lado de várias delas (direita do quadrado verde do topo, raio da direita, casas da base).
- Categoria por cor e forma está preservada: círculo vermelho, triângulo azul, quadrado verde.

**Personagens:**
- Raposa laranja (Ana) e coruja marrom (Nath) se distinguem por espécie, cor e rosto. Em cinza a raposa deve ficar mais clara que a coruja, e os olhos grandes da coruja ajudam. Isso é inferência: não vi a versão em cinza.
- As duas silhuetas têm orelhas pontudas. No placar, em tamanho pequeno, a coruja parece um gato.
- O pedestal "com cor e forma" não se percebe no tamanho de jogo: vira uma mancha colorida sob a cabeça.
- A etiqueta de nome no tabuleiro tem cerca de 9 px: pequena demais.
- São só cabeças sobre pedestal. Falta corpo e postura para serem personagens e não emblemas.
- O painel "Tirou 5!" mostra a raposa mas não escreve o nome de quem tirou.

**Retrato:**
- Funciona. A pintura ocupa bem a altura, as quatro regiões aparecem e "Abrir a carta" fica visível sem rolar.
- A legenda fixa e o balão da pipa disputam a faixa de baixo.
- As duas casas de baú da esquerda (pistas diferentes) ficam ainda mais coladas.

## 5. Defeitos por severidade

**ALTO**
1. **Conjunto com duas direções, não três.** O C é o A filtrado. Correção: descartar o C e produzir uma terceira direção realmente diferente antes de decidir.
2. **A: atalho ilegível.** A ponte de madeira sai de perto da casa "atalho" da base (centro inferior), sobe em diagonal e termina junto à casa na árvore, não numa casa do percurso. A casa "atalho" do alto à direita não tem ligação visível. Correção: cada ponte começa e termina exatamente em casas, pintada na arte ou desenhada em vetor por cima.
3. **A: Rio não se lê como rio.** Lago parado no centro inferior. Correção: curso contínuo da cachoeira até o lago e além, com margens, corredeira e ponte onde o caminho cruza.
4. **A (e C): direção do percurso fraca.** Setas creme sobre trilha bege, e trilha no tom do terreno. Correção: setas com contorno escuro ou pegadas, e trilha mais clara ou com borda.
5. **Provável transbordo na legenda em paisagem.** "Horas e minutos" parece passar da borda direita do cartão, nos três conceitos. Correção: conferir na trava de transbordo, e encurtar o rótulo ou usar uma coluna.

**MÉDIO**
6. **A: pedras pintadas desalinhadas das casas** (meias-luas cinzentas em várias casas). Correção: gerar a pintura sem pedras e desenhar a base em código, ou ajustar as posições à arte.
7. **A: Montanha é cenário, não trecho.** Correção: a fileira do topo passa por rocha, neve e boca de caverna, com casas sobre pedra.
8. **Casas como fichas chapadas.** Correção: dar matéria às casas (pedra, toco, placa de madeira, textura de aquarela), mantendo forma, cor e contorno forte.
9. **Etiqueta de nome com cerca de 9 px e pedestal imperceptível.** Correção: etiqueta com 12 sp no mínimo e pedestal maior, com forma evidente.
10. **Coruja com silhueta de gato.** Correção: cabeça redonda sem tufos pontudos, ou corpo inteiro com asas.
11. **Duas casas de baú coladas à esquerda** (pista externa e pista interna). Correção: afastar as pistas ou pôr vegetação entre elas.
12. **D: hexágonos escuros soltos** (alto à direita e centro do Vale) parecem buraco ou erro. Correção: remover ou dar sentido (caverna, portal).
13. **D: pedestal roxo da Nath some sobre o Vale roxo.** Correção: contorno claro no pedestal.
14. **D: rio sem ponte e sem margem,** interrompido por areia. Correção: sprites de ponte e de margem.
15. **Peão cobre a casa em que está:** a categoria da casa fica escondida. Correção: peão deslocado para cima, com a casa visível embaixo.

**BAIXO**
16. **A: cogumelo cortado no canto inferior esquerdo e bordas da pintura sem respiro.** Correção: vinheta ou margem de papel.
17. **Painel de turno sem o nome.** Correção: "Ana tirou 5!".
18. **"Vale" e "Montanha" em cinza muito claro** na faixa de regiões do placar. Correção: contraste mínimo de 4,5:1 mesmo no estado "ainda não chegou".
19. **D: barraca minúscula e cortada** no canto inferior esquerdo. Correção: reposicionar e ampliar.
20. **Quatro expressões do personagem quase iguais** no tamanho de jogo. Correção: exagerar (olhos, orelhas, postura) ou mostrar a expressão só no painel grande.

## 6. Violações dos princípios de UX

- **Princípio do dono "coisa repetida" (amadorismo):** a frase "Tirou 5! Vai para uma casa de Frações, no Vale Encantado." aparece duas vezes na mesma tela, no painel de turno e no balão da pipa.
- **Padrão 1 (divulgação progressiva) e o mesmo princípio de repetição:** há um botão "Legenda" no topo e a legenda inteira aberta em painel fixo. Fique com um dos dois. Com criança, legenda sempre visível é defensável, mas aí o botão sai.
- **Princípio do transbordo:** o item 5 acima, a confirmar na trava.
- **Padrão 8 (benchmark 2.3, texto mínimo de 12 sp e contraste):** etiquetas de nome dos peões e rótulos cinza-claros de região.
- **Princípio "símbolos também funcionam":** a regra "Acertou: anda o dado. Errou: fica na casa, não volta." virou bloco de texto fixo. O tabuleiro atual usava ícones de certo e de voltar. Leve.
- **Benchmark 3.4 (não depender só da cor):** cumprido nas categorias (cor e forma). Nos jogadores vale por espécie e nome, mas o pedestal não entrega a forma prometida.
- **Padrão 3 (ação principal fixa):** cumprido. "Abrir a carta" está à mão nas duas orientações.

## 7. O que falta para a criança querer explorar

- **Destino.** Um laço não tem onde chegar. Falta um marco que chame (cume, árvore-mãe do Vale, castelo, tesouro), visível de longe e alcançado ao fechar a volta.
- **Mundo que responde.** Imagem parada é cartão-postal. Faltam água que corre, vaga-lume que pisca, bicho que espia quando o peão passa, toque que revela algo. Poucos elementos, não muitos.
- **Descoberta.** Tudo está à vista desde o primeiro segundo. Faltam trechos sob neblina que abrem com o avanço, ou segredos (o que há na caverna, quem mora na casa da árvore).
- **Personagem com corpo que anda,** pula de pedra em pedra e reage ao lugar: frio na montanha, encanto no Vale.
- **Casas que pertencem ao lugar.** O baú numa clareira, o descanso numa rede ou fogueira, o desafio numa pedra rachada por raio, mantendo cor e forma.
- **Caminho com acidentes.** Subir de verdade a montanha, cruzar o rio por ponte, passar por dentro da caverna. Hoje o percurso só contorna a paisagem.
- **Rio que seja rio e Montanha que seja trecho.** Hoje só o Vale passa no teste sem rótulo com folga.

Sou um modelo olhando imagens estáticas, não uma criança de 6 a 12 anos: o juízo sobre "vontade de explorar" é inferência e precisa ser testado com crianças de verdade.



### 8.3 O que foi feito com o parecer

| # do crítico | achado | situação |
|---|---|---|
| ALTO 1 | o conjunto tem duas direções, não três | **não resolvido nesta rodada.** Os prompts de B e C estão prontos; falta franquia (decisão 1 da seção 10) |
| ALTO 2 | atalho ilegível: a ponte pintada não pousa numa casa | **corrigido:** as duas pontes passaram a ser desenhadas em vetor de casa a casa, com o traço da pintura, por cima da ponte pintada |
| ALTO 3 | o Rio lê como lagoa | **não corrigido:** exige pintura nova (o esboço pede um rio corrente e o modelo pintou um lago) |
| ALTO 4 | setas fracas | **corrigido:** seta clara com contorno escuro forte |
| ALTO 5 | transbordo na legenda em paisagem | **corrigido:** o rótulo quebra em duas linhas; em tela baixa a legenda sai quando a regra aparece; a trava de transbordo do `fotografar.js` passou nos 17 prints |
| MÉDIO 6 | pedras pintadas desalinhadas das casas | **não corrigido:** exige pintura nova (pedra menor que a ficha, ou sem pedra) |
| MÉDIO 7 | a Montanha é cenário, não trecho | **não corrigido:** pintura nova |
| MÉDIO 8 | casas como fichas chapadas | **parcial:** aro irregular de tinta. Dar matéria à ficha fica em aberto |
| MÉDIO 9 | nome pequeno e pedestal imperceptível | **corrigido:** nome a 17 unidades (16 px a 1280 x 800), em cima da cabeça; pedestal maior |
| MÉDIO 10 | coruja com silhueta de gato | **corrigido:** cabeça redonda, sem tufos pontudos, com asas |
| MÉDIO 11 | duas casas de baú coladas à esquerda | **não corrigido:** é da geometria (casas 12 e 26); afastar mexe na tabela de centros e na pintura |
| MÉDIO 15 | o personagem cobre a casa | **corrigido:** ele fica na borda de cima e a categoria continua à vista |
| MÉDIO 12 a 14, BAIXO 19 | defeitos do conceito D | não corrigidos: o D não foi o escolhido |
| BAIXO 16 | cogumelo cortado, borda sem respiro | não corrigido |
| BAIXO 17 | painel sem o nome | **corrigido:** "Ana tirou 5!" |
| BAIXO 18 | selos de região muito claros | **corrigido:** sem a opacidade reduzida |
| BAIXO 20 | expressões parecidas no tamanho de jogo | não corrigido: a expressão grande está no cartão da vez |
| UX: frase repetida no painel e no balão | | **não corrigido de propósito:** o balão é a linha de status que o leitor de tela e as provas do J5 leem (`DECISIONS.md`, ISSUE-09) |
| UX: botão Legenda e legenda aberta | | mantido: a legenda abre e fecha pelo botão; aberta por padrão para criança. Decisão do dono |
| o que falta: mundo que responde, descoberta | | **acrescentado:** sete "segredos" (caverna, cachoeira, casa na árvore, cabana, acampamento, árvore do Vale, lago) respondem ao toque com um cintilar e uma fala da Pipa; tocar numa casa diz o que ela é. Nenhuma regra muda |
| o que falta: destino, personagem com corpo, casas que pertencem ao lugar, caminho com acidentes | | em aberto (seção 10) |

### 8.4 Recomendação

**Conceito A, Livro de aventuras**, como direção, com uma condição: **antes de implementar, gerar de novo a pintura** (com o esboço e o prompt já prontos) para corrigir o Rio, a Montanha e as pedras, gerar a pintura de retrato, e pintar os estilos B e C para a comparação ficar completa. Por quê o A:

- É o único que o crítico cego julgou mudança qualitativa, e com folga em ludicidade, arte e adequação infantil.
- O caminho nasce pintado no mundo, no lugar exato das casas: é a resposta direta a "não uma faixa sobreposta".
- Custa uma imagem de 341 kB e nenhuma biblioteca; o resto é o vetor e o CSS que o app já usa.

O que pesa contra, e por isso a decisão é do dono: depende de imagem gerada por IA (licença e aviso, seção 10); qualquer mudança de geometria exige pintura nova; e a comparação foi contra só uma outra direção.

**Decisão do dono, 03/12/2026:** o A está aprovado como baseline, com a pintura e a geometria atuais. A repintura (Rio, Montanha, pedras, retrato) não foi feita nesta rodada e passa a ser item da etapa de polimento (seção 10).

### 8.5 Segundo parecer do crítico cego (protótipo), sem edição

Subagente Fable que viu só os 31 PNG da pasta `validacao/` daquele momento (os "antes", os V01 a V11, os dois COMPARA e as quatro folhas de quadros), o `PRINCIPIOS.md`, o `padroes_benchmark.md` e o pedido literal do dono. Sem código e sem o meu raciocínio. O texto abaixo é o dele, inteiro; a cópia de trabalho está em `_previas/trilha-mundo/pareceres/parecer-2-prototipo.md`. Os números de defeito (A1 a A5, M1 a M11, B1 a B10) são os que a tabela 8.6 usa.

PARECER CEGO: Trilha de Cartas, protótipo "mundo" (crítica de arte e de design de jogo infantil)

Base do parecer: os 31 PNG de C:\Users\romul\nath-jogos-tema\_previas\trilha-mundo\validacao\ (6 "antes", 19 V01 a V11, 2 COMPARA, 4 folhas de quadros) e os dois textos de princípios. Não li código nem abri os .webm.

## 1. Veredito em uma frase

É mudança QUALITATIVA, não marginal: o protótipo troca "peças de interface sobre manchas de cor" por uma ilustração única, pintada, com primeiro plano, plano médio e fundo, na qual o caminho de terra faz parte da pintura; mas o salto é desigual, porque Rio e Vale ficaram ótimos, a Montanha virou só pano de fundo, e casas e personagens continuam sendo vetor chapado colado sobre aquarela.

O que sustenta o "qualitativa", olhando COMPARA-antes-e-depois-paisagem-1280x800.png:
- ANTES-1 é um tabuleiro de escritório: moldura retangular, centro vazio, nenhum lugar.
- ANTES-2 é um mapa de ícones: quatro manchas (verde, lilás, cinza, azul), árvores e cogumelos de biblioteca, faixa bege de largura constante por cima. É exatamente o que o dono descreveu como "formas geométricas e ícones sobrepostos a áreas de cores".
- O novo tem luz (clareira iluminada, brilho do vale), profundidade (capim no primeiro plano, picos nevados ao fundo), e coisas para achar: cervo, coelhos, ratinhos, barraca, cabana no lago, casa na árvore, caverna, cachoeira, cristais, vaga-lumes. Dá vontade de olhar antes de jogar. Os "antes" não dão.

## 2. Atende ao pedido do dono? Ponto a ponto

- Composição artística integrada: ATENDE EM PARTE. O cenário é integrado e tem personalidade. As casas (discos creme com círculo vermelho, triângulo azul, quadrado verde saturados) e os avatares (vetor de contorno grosso) ainda são outra linguagem gráfica por cima da aquarela. A base de pedra ou toco sob cada disco ajuda, mas não resolve.
- Caminho como parte do mundo: ATENDE. A trilha de terra está pintada, tem largura irregular, passa atrás de árvores, e as duas pontes são objetos do mundo (pinguela de tábuas sobre o lago, escada de corda na árvore gigante). As setas brancas ainda são interface, e são pequenas.
- Floresta reconhecível sem rótulo: ATENDE EM PARTE. Há vegetação, clareira e animais de sobra, mas a floresta é o quadro inteiro, então não funciona como região distinta: a coluna da esquerda (que pela barra de regiões pertence a outro trecho) é visualmente tão floresta quanto a largada.
- Rio reconhecível sem rótulo: ATENDE. Cachoeira, lago com vitórias-régias, margens, cabana no píer, ponte. Ressalva: lê mais como lagoa do que como rio, e "movimento" não se julga por imagem parada.
- Vale Encantado reconhecível sem rótulo: ATENDE. É a melhor região: cristais, cogumelos, árvore gigante, névoa lilás, pontos de luz. Reconhecível até em cinza.
- Montanha reconhecível sem rótulo: NÃO ATENDE. Os picos nevados são cenário de fundo. A fileira de cima passa por pinheiros ao pé da serra: o jogador nunca sobe, não pisa em neve, não entra na caverna (a caverna está no meio do quadro, fora do caminho). Em V05 e V09 o painel diz "na Montanha" e a raposa está numa trilha de bosque.
- Personagens no lugar das iniciais, com identificação e acessibilidade: ATENDE. Raposa (Ana) e coruja (Nath) têm silhueta diferente (orelhas pontudas contra cabeça redonda), cor diferente, etiqueta de nome e a mesma figura no placar e no cartão da vez. Sobrevivem ao cinza (V03 cinza) e à miniatura 640x400. Têm expressão: boca de surpresa na carta (V04), olhos fechados e "zz" no descanso (V10). Ressalva: a etiqueta de nome fica pequena demais em 1024x640.
- Casas pedagógicas integradas e reconhecíveis: ATENDE EM PARTE. Reconhecimento: excelente, forma mais cor, legíveis em cinza e em miniatura. Integração artística: pequena. O disco ganhou contorno à mão e pedestal, mas o símbolo é o mesmo ícone chapado dos "antes".
- Retrato e paisagem: ATENDE EM PARTE. Os dois existem e funcionam, mas o retrato aparenta usar a MESMA pintura esticada (ver defeito A2).
- Animação: ATENDE EM PARTE, com evidência insuficiente. As folhas de quadros provam os estados (antes, depois, carta, ponte), não provam o movimento (ver item 3).
- "Vontade de explorar antes de saber a matéria": ATENDE EM PARTE. A vontade de olhar existe. O mundo, pelo que vejo, não responde: nada no cenário reage à chegada do jogador, fora o entardecer da volta 2 (V05), que é um filtro de cor sobre tudo. É um cenário de aventura, ainda não um "mundo interativo".

## 3. O que as folhas de quadros mostram sobre o movimento

- O personagem anda pelo caminho? NÃO DÁ PARA AFIRMAR. Em G1 (12 quadros) e G2 (12 quadros) o personagem aparece sempre parado sobre uma casa: origem, depois destino. Nenhum quadro o pega entre duas casas. A 1,5 quadro por segundo isso é compatível tanto com caminhada casa a casa quanto com salto direto.
- A ponte funciona? Como lógica, sim. G1: Ana na casa da ponte de baixo (quadro 4) e, no quadro seguinte, na casa tracejada do outro lado do lago, com a fala "Ana cruza a Ponte do Rio!". G2: Ana na casa da ponte de cima (quadro 6) e depois no alto da escada de corda (quadro 7), com "Ana cruza a Ponte de Corda!". Nenhum quadro a mostra SOBRE a ponte: a travessia em si não está evidenciada.
- A carta pausa o cenário? O cenário escurece atrás da carta (véu rosado) e os quadros com a carta aberta são idênticos entre si no tabuleiro. Coerente com pausa, mas quadro parado não prova que as animações de ambiente pararam.
- O ambiente vivo se percebe? NÃO, por esta folha. Os 12 quadros de G3 são indistinguíveis no tamanho em que foram montados. Ou o efeito é muito sutil, ou não aparece nesta amostragem. Como evidência, G3 não demonstra nada.
- O movimento reduzido tira o quê? Não dá para dizer. G4 (9 quadros e 3 células pretas vazias) mostra a mesma sequência de estados de G1. Como G1 também não mostra intermediários, as duas folhas ficam iguais: a diferença entre os modos não está evidenciada.
- O dado: em G1 quadro 12 e G2 quadro 1 o dado aparece inclinado, o que sugere animação de rolagem no painel.

O que NÃO dá para julgar por quadro parado: ritmo e duração da caminhada, se há pulinho por casa, suavidade, se a câmera ou o destaque acompanham, se o personagem vira para o lado em que anda, som, se o ambiente incomoda ou distrai, e se a pausa da carta é real. Para fechar esse ponto é preciso uma folha a 8 ou 10 quadros por segundo só do trecho de caminhada e da ponte, e uma folha de G3 com recorte ampliado de uma área (cachoeira ou vaga-lumes) em vez da tela inteira.

## 4. Notas de 0 a 10

| Critério | ANTES-1 (tabuleiro) | ANTES-2 (vetor) | Protótipo novo |
|---|---|---|---|
| Ludicidade | 3 | 5 | 7,5 |
| Qualidade artística | 3 | 5 | 8 |
| Clareza do percurso | 9 | 8 | 6,5 |
| Identificação dos jogadores | 5 | 5 | 8,5 |
| Adequação infantil | 5 | 7 | 8,5 |

Leitura: o ganho artístico e lúdico é grande e real. O preço foi clareza do percurso: o laço agora tem três fileiras que serpenteiam, duas colunas vizinhas na esquerda, e as setas de sentido são pequenas e claras sobre terra clara. Os visuais do meio e sóbrio, avaliados à parte, eu daria 5,5 e 4 em qualidade artística.

## 5. Defeitos por severidade

### ALTO

A1. Texto "LARGADA" transborda e fica ilegível. Todos os V, canto inferior esquerdo do tabuleiro. Em 1280x800 as letras encostam e passam da borda do disco escuro (lê-se "ARGADA" em V01, V03, V05, V10). Em 1024x640 (V01, V03, V11) e na miniatura vira borrão. No sóbrio (V08 paisagem e retrato) o texto amarelo vaza para fora do disco sobre a pintura escura. Em V01 os dois avatares ainda cobrem a casa inteira. Correção: tirar a palavra de dentro do disco (bandeira sozinha no disco, e "Largada" numa plaquinha de madeira pintada ao lado, com 12 px no mínimo), ou aumentar o disco da largada.

A2. Retrato com a pintura aparentemente esticada. V01, V03, V08 retrato, comparados com os de paisagem. O quadro é o mesmo de borda a borda (mesma barraca à esquerda, mesmo cogumelo gigante à direita, mesmos picos) em proporção 1,25 na paisagem e cerca de 0,86 no retrato. Isso só fecha com escala desigual: cabana, cogumelo e cervo ficam visivelmente mais estreitos e altos no retrato. É inferência por comparação de imagens, não medição. Correção: pintura própria para o retrato (ou recomposição em camadas), nunca esticar a arte.

A3. Montanha não existe como lugar. V05, V09, V11: jogador "na Montanha" pisando em trilha de bosque. Correção: levar a fileira de cima para dentro do relevo (trilha em rocha, neve no chão, casa na boca da caverna, ponte de pedra, mudança de paleta para azul frio) ou repintar o terço superior.

A4. Carta contradiz a casa. V04 (paisagem e retrato): o painel diz "Vai para uma casa de Frações", a casa destacada é círculo vermelho, e a carta abre como "carta de Multiplicação: Quanto é 6 x 7?". As gravações repetem a mesma carta em casa de ponte. Se for dado fixo de teste, é defeito do material de validação; se for comportamento, é defeito de produto. Além disso a carta não traz a forma nem a cor da categoria, então o vínculo casa e carta se perde. Correção: cabeçalho da carta com o mesmo símbolo da casa.

A5. Movimento não evidenciado (item 3). O dono pediu gravações das animações como validação. As folhas entregues não mostram nenhum quadro de caminhada, de travessia, de ambiente ou de diferença do modo reduzido. Não é defeito do desenho, é lacuna da prova.

### MÉDIO

M1. Casas e avatares em linguagem diferente do cenário. Todos os V. Ícones saturados e chapados sobre aquarela suave. Correção: manter forma e cor (são o que garante o reconhecimento), mas dar textura de pincel e leve irregularidade ao símbolo, sombra projetada coerente com a luz da pintura, e pedestal por região (toco na floresta, pedra no rio, cristal no vale, rocha com neve na montanha). O quadrado verde já tem borda irregular e mostra o caminho.

M2. Setas de sentido fracas. Todos os V, pior na coluna esquerda (x em torno de 70, entre os dois baús e o quadrado verde) e em cinza. Brancas, pequenas, sobre terra clara. Correção: pegadas ou seta maior em marrom escuro, ou só destacar as próximas casas (os números 1 a 5 já fazem isso bem durante a jogada).

M3. Duas colunas vizinhas confundem o laço. V01 a V11 paisagem, lado esquerdo: baú da coluna externa (x 70, y 435) e baú da subida interna (x 180, y 435) lado a lado, mesmo ícone, trechos diferentes. Correção: afastar, ou separar com um elemento pintado (tronco, rocha, riacho).

M4. Avatar cobre o símbolo da casa onde está. V03 (coruja sobre a lua), V05 (coruja sobre o baú), V09 (coruja sobre a ponte), V06. Correção: ancorar o avatar um pouco acima ou ao lado do disco.

M5. Etiqueta de nome pequena demais em 1024x640. V01, V03 e V11 em 1024: "Ana" e "Nath" com cerca de 9 a 10 px. Os números de passo (1 a 5) também. Correção: piso de 12 px, etiqueta só do jogador da vez se faltar espaço.

M6. Barra de regiões depende só de cor. V03 cinza: não se distingue região percorrida (sublinhado amarelo) de região atual (laranja). E perdeu os ícones que ANTES-2 tinha. Correção: marcador de posição (ponto ou o rostinho do avatar) sobre a região atual, e devolver os ícones.

M7. Visual sóbrio é a pintura infantil escurecida. V08 paisagem e retrato: o cenário some, o caminho fica quase invisível e os discos creme brilham como adesivos no escuro. Coelhos e cervo continuam lá. Correção: arte própria (mapa noturno ou topográfico) ou discos escurecidos com contorno claro, e caminho redesenhado em linha clara.

M8. Visual do meio incoerente. V07: mantém a mesma pintura de livro infantil, mas devolve as iniciais (pino "A", losango "N"), que é justamente o que o dono pediu para superar. O balão de fala fica solto no canto, sem a pipa que falava. O losango "N" tampa a lua da casa. Correção: avatares menos infantis para essa faixa, e balão vira linha de status ou some.

M9. O dado perdeu protagonismo. Em ANTES-1 era o centro do tabuleiro. Agora é um quadrado de 65 px no painel, e no retrato fica longe do mundo, abaixo dele. Para criança de 6 a 9 anos, rolar o dado é o momento alto. Correção: o dado rola sobre o cenário e depois pousa no painel.

M10. Legenda no painel de 1024x640. V01 1024 (legenda aberta) cabe justo; V03 1024 aparece sem legenda, com cartão da vez mais alto. O estado "legenda aberta mais cartão alto" não foi mostrado e, pelas alturas, não caberia. Correção: testar e mostrar esse estado.

M11. Mensagens contraditórias. V05, V06, V07, V09, V10: o cartão diz "Sua vez, Ana!" e o balão pergunta "De quem é a vez?". V10: a raposa dorme com "zz" e o cartão manda "Toque no dado". Correção: uma voz só por estado.

### BAIXO

B1. "Horas e minutos" quebra em duas linhas na legenda de paisagem (V01, V03, V05, V06, V09, V10 em 1280 e V01 em 1024), desalinhando a grade. No retrato cabe em uma linha.
B2. "desafio: +2" ficou mais curto e menos claro que "desafio: vale o dado + 2" dos "antes".
B3. Botão de voltar: o sinal "‹" é minúsculo dentro do círculo, e em 1024x640 o círculo aparenta uns 40 px.
B4. Duas pontes no mesmo lugar: a pinguela pintada até a cabana e a ponte do atalho se cruzam sobre o lago (todos os V, x 600 a 780, y 560 a 660). Polui o ponto mais importante do Rio.
B5. Escada de corda enorme para pular uma única casa (ponte de cima até o quadrado verde, pulando só o triângulo). É regra do motor, mas a promessa visual é maior que o ganho.
B6. Espaço vazio: cartão da vez no retrato (V01, V08 retrato) e rodapé da carta (V04) reservam área em branco.
B7. Entardecer da volta 2 (V05) é um filtro sépia geral, que amarela também as casas e tira contraste dos picos. Funciona como ideia, é pobre como execução.
B8. Rótulos "Nath" e "Ana" encostam um no outro quando dividem a casa (V06, V01).
B9. Sóbrio: abas inativas "Vale" e "Montanha" em cinza sobre azul-marinho, contraste baixo.
B10. G4 termina com três células pretas: folha montada sem preencher.

Não encontrei texto cortado nos cartões do painel, nos botões nem na carta. Acentuação correta em tudo que li, e nenhum travessão nas telas.

## 6. Violações dos princípios de UX lidos

- "Amadorismo é inaceitável: texto que transborda" (PRINCIPIOS.md, palavras do dono): A1 (LARGADA) e B1 (quebra na legenda).
- Trava de transbordo a 360, 390 e 412 px e com fonte a 130% (PRINCIPIOS.md): não há nenhuma imagem nessas larguras nem com fonte ampliada. Não evidenciada. Se o jogo é só de tablet, isso precisa ser declarado como quebra justificada do padrão.
- Padrão 2.3 do benchmark (texto mínimo de 12 sp, contraste 3:1 em ícones): M5 (etiquetas e números em 1024), A1, M2 (setas), B9.
- Padrão 3.4 (cor nunca sozinha): M6 (barra de regiões). Nas casas o padrão está bem cumprido.
- Regra 8 e padrão 2.3 (alvo de 48 dp): B3, a confirmar no aparelho.
- "Símbolos também funcionam" (dono): regressão na barra de regiões, que trocou ícones por texto.
- "Designer cita o número do padrão que aplica e diz quando quebra": nada nas imagens indica isso; não tenho como conferir sem os documentos.
- Cumpridos, para registro: divulgação progressiva (botão Legenda, regra 1), ação principal fixa e à vista em paisagem e retrato (regra 3), painel de apoio no tablet em cerca de 70 por 30 (regra 4).

## 7. O que eu NÃO aprovaria para ir ao app como está

1. A casa da largada com o texto transbordando (A1).
2. O retrato com a pintura esticada (A2).
3. A Montanha como está: é a única das quatro regiões que falha o critério literal do dono, "reconhecível sem rótulo" (A3).
4. Os visuais do meio e sóbrio (M7, M8): hoje são o tema infantil com filtro e com as iniciais de volta. Melhor publicar só o infantil do que esses dois.
5. A carta sem a marca da categoria e trocando o assunto da casa (A4), até esclarecer se é dado de teste.
6. A alegação de que a animação foi validada: as folhas não mostram caminhada, travessia, ambiente nem diferença do movimento reduzido (A5). Antes de aprovar, quero folha com taxa maior do trecho de movimento.
7. Etiquetas de nome e números abaixo de 12 px em 1024x640 (M5).

O que eu aprovaria já: a direção de arte do cenário, o Vale e o Rio, os avatares raposa e coruja com expressão, o destaque numerado das próximas casas, a casa tracejada do atalho, e a legenda recolhível.

Ressalva final: sou um modelo analisando imagens paradas, não uma criança de 6 a 12 anos diante do tablet; o que afirmo sobre "vontade de explorar" é juízo de crítico e precisa de teste com crianças.

### 8.6 O que foi feito com o segundo parecer

"Rodada 2" é o fim da sessão de 02 para 03/12 (antes do checkpoint `653df7c`); "rodada 3" é a manhã de 03/12, depois da aprovação do dono. A prova de cada correção é o print refeito em `_previas/trilha-mundo/validacao/` (os da rodada 2 ficaram em `validacao/rodada2-antes/`), e a trava do `fotografar.js` mede transbordo, erro da página e, desde a rodada 3, o menor texto visível em px de tela.

| # | achado | situação |
|---|---|---|
| A1 | "LARGADA" transborda do disco | **corrigido na rodada 2:** o disco fica só com a bandeira e "Largada" vai numa placa de madeira embaixo. MEDIDO na rodada 3: a placa é o menor texto da tela a 1024 x 640 e tem 12,9 px |
| A2 | retrato com a pintura esticada | **não corrigido:** exige pintura própria de retrato. Vira item da etapa de polimento (seção 10, item 2). O esboço de retrato está pronto (`r2.png`, e `r3.png` com as correções de Montanha e Rio) |
| A3 | Montanha não existe como lugar | **não corrigido:** exige repintar o terço de cima. Etapa de polimento (seção 10, item 2). O esboço 3 (`esboco3.py`) já leva a fileira de cima para rocha e neve, com a boca da caverna atrás da casa 21, SEM mudar os 28 centros |
| A4 | carta sem a marca da categoria; assunto diferente do da casa | **corrigido na rodada 3.** O assunto já vinha da casa de destino desde a rodada 2 (o V04 refeito mostra casa de Frações e carta de Frações). Agora o cabeçalho da carta repete a casa: fundo e borda na cor da categoria, a forma da categoria em tamanho grande e, em casa especial, o ícone dela ao lado (V04 e V04b: raio do desafio mais o quadrado verde de Multiplicação) |
| A5 | movimento não evidenciado | **não feito.** As folhas a 8 ou 10 quadros por segundo da caminhada e da ponte, o recorte ampliado do ambiente e a comparação com movimento reduzido saíram do escopo com a aprovação do dono; ficam como condição de aceite da implementação no app (seção 10, item 5). As gravações da rodada 2 continuam em `validacao/gravacoes/` |
| M1 | casas e avatares em linguagem diferente da pintura | não corrigido; polimento (seção 10, item 3) |
| M2 | setas de sentido fracas | não corrigido nesta rodada (a seta já tem contorno escuro desde o parecer 1); polimento |
| M3 | duas colunas vizinhas na esquerda | não corrigido: pede elemento pintado entre elas (o esboço 3 já tem uma fileira de pedras e um tronco caído ali); polimento |
| M4 | avatar cobre o símbolo da casa | **corrigido na rodada 2:** o personagem fica na borda de cima da casa (prints V03, V06) |
| M5 | nome e números abaixo de 12 px a 1024 x 640 | **corrigido na rodada 3.** O tamanho do texto do mapa passou a depender da escala da tela: nunca menos que 12,5 px (o mínimo de 17 unidades continua nas telas grandes). O nome não encolhe quando dois dividem a casa, e o "z z" do descanso cresceu. MEDIDO pela trava: menor texto 12,9 px a 1024 x 640, 14,9 px no retrato 800 x 1280 e 14,2 a 15,0 px a 1280 x 800, nos 19 prints |
| M6 | barra de regiões só por cor | **corrigido na rodada 2:** marca de visto e ponto na região atual, além da cor |
| M7, M8, B9 | visuais do meio e sóbrio | **orientação do dono, 03/12/2026:** na primeira entrega os visuais do meio e sóbrio ficam com o tabuleiro atual; o mundo pintado é só do lúdico. Motivo: o crítico disse que preferia publicar só o lúdico a publicar esses dois como estão, e fazer arte própria para eles é outra rodada (seção 10, item 4). Os V07 e V08 continuam nos prints só como registro |
| M9 | o dado perdeu protagonismo | não corrigido; polimento |
| M10 | legenda aberta mais cartão alto a 1024 x 640 | **conferido na rodada 3** pela trava de transbordo nos cinco prints a 1024 x 640, incluindo carta aberta (V04b) e balão com legenda (V06). A conferência achou um transbordo real: com a legenda aberta e a Pipa falando, "Volta 1 de 2, no Vale Encantado" quebrava em duas linhas e empurrava o balão para fora da tela. **Corrigido:** o placar usa o nome curto da região, o mesmo dos selos ("no Vale") |
| M11 | duas vozes contraditórias | **corrigido na rodada 3** com uma regra: o cartão da vez diz o que fazer agora; a Pipa só conta o que acabou de acontecer, nunca repete o cartão, nunca pergunta de quem é a vez e nunca dá ordem; sem novidade ela fica calada (o balão sai da tela). O V10 passou a mostrar o descanso na vez da Nath, que é o estado real do jogo; antes o print forçava a raposa dormindo com "Toque no dado" |
| B1 | "Horas e minutos" quebra em duas linhas na legenda | não corrigido; baixo |
| B2 | "desafio: +2" menos claro | não corrigido; baixo |
| B3 | botão de voltar pequeno | não corrigido; vem do app, não do protótipo |
| B4 | duas pontes sobre o lago | não corrigido: a pinguela é da pintura; polimento (o esboço 3 tira o píer) |
| B5 | escada grande para pular uma casa | sem mudança: é regra do motor |
| B6 | espaço vazio no retrato e na carta | não corrigido; baixo |
| B7 | entardecer como filtro geral | não corrigido; polimento |
| B8 | nomes encostam quando dividem a casa | **corrigido na rodada 3:** o nome da Nath sobe uma linha (V06 a 1280 e a 1024) |
| B10 | folha G4 com células pretas | fica com o A5 |
| UX | trava a 360, 390 e 412 px e fonte a 130% | não feito: o jogo é de tablet. Decisão na seção 10, item 7 |

## 9. Medidas

Tudo MEDIDO nesta rodada por ferramenta, salvo onde diz INFERÊNCIA. Máquina: o computador do dono, Chrome sem interface, `deviceScaleFactor` 1. Nada foi medido no tablet da professora.

### 9.1 Peso dos assets por conceito

| conceito | arquivo de entrega | peso | dimensões | decodificada (largura x altura x 4) |
|---|---|---|---|---|
| A. Livro de aventuras (baseline) | `prototipo/arte/A-paisagem.webp` (WebP qualidade 82) | 341.296 bytes | 1280 x 1024 | 5.242.880 bytes (5,0 MiB) |
| C. Recorte (derivado do A) | `prototipo/arte/C-paisagem.webp` | 206.706 bytes | 1280 x 1024 | 5,0 MiB |
| D. Ladrilhos de sprites | `prototipo/arte/D-paisagem.webp` e `D-retrato.webp` | 102.576 e 95.120 bytes | 1280 x 1024 e 1024 x 1184 | 5,0 MiB e 4,6 MiB |
| B e C original | não pintados | | | |

O A cabe na regra proposta da seção 5 (no máximo 500 kB por pintura). Com uma pintura de retrato própria, prevista no polimento, o lúdico somaria cerca de 0,7 MB (INFERÊNCIA: o retrato deve pesar parecido com a paisagem). O protótipo inteiro (`index.html`, com a simulação do jogo, as casas, os personagens e os efeitos) tem 71.554 bytes.

### 9.2 Memória e tamanho da cena

Com o A em paisagem, 1280 x 800, partida no meio (Ana na casa 11, Nath na 9): 399 nós no SVG do mapa, 50 peças de ambiente, 819 nós no DOM, 1,65 a 1,67 MB de heap de JavaScript, e a pintura decodificada de 5,0 MiB. Só uma pintura fica na tela por vez.

### 9.3 Tempo de quadro com a CPU limitada

`ferramentas/gravar.js medir 1280 800 "limpo=1&ana=11&nath=9" <taxa> 600`: 600 quadros seguidos com o ambiente animado (vaga-lumes, cachoeira, brilhos da água, nuvens, flocos), sem jogada em andamento. Limitação da CPU pelo `Emulation.setCPUThrottlingRate` do Chrome.

| CPU | mediana | p95 | p99 | pior | quadros acima de 33,4 ms (de 599) |
|---|---|---|---|---|---|
| 1x | 16,7 ms | 17,1 | 17,3 | 17,4 | 0 |
| 4x | 16,7 ms | 16,8 | 16,9 | 17,0 | 0 |
| 6x | 16,7 ms | 16,9 | 17,1 | 33,4 | 2 |

Leitura: a 60 quadros por segundo o ambiente não pesa nem com a CPU seis vezes mais lenta; os dois quadros longos a 6x são perda isolada de um quadro. **Limites honestos:** a limitação de CPU não simula a GPU nem a banda de memória do tablet, e a medida não inclui a caminhada do personagem; a medida sustentada de 20 a 30 minutos no tablet da professora continua por fazer (seção 10, item 5).

### 9.4 Custo em neurons da rodada

Soma do cabeçalho `cf-ai-neurons` de cada resposta, gravado em `_previas/trilha-mundo/arte/registro.jsonl` (resumo: `python -X utf8 ferramentas/resumo_registro.py`).

| dia | chamadas com imagem | neurons | observação |
|---|---|---|---|
| 02/12/2026 | 6 no FLUX.2 klein 4B | 813,6 (135,6 cada, 1280 x 1024 com uma referência) | uma delas (`A_l3a.png`) é a pintura aprovada |
| 02/12/2026 | 1 no FLUX.2 dev | 10.308,22 | o erro de consumo: uma imagem gastou a franquia grátis do dia inteiro, e não serviu |
| 02/12/2026 | 0 | 0 | 32 chamadas seguintes recusadas com HTTP 429 |
| 03/12/2026, 06:09 | 0 | 0 | 1 chamada (A sobre o esboço 3) recusada com HTTP 429: a franquia ainda não tinha voltado |
| **total** | **7 imagens, 1 usada** | **11.121,82** | |

Lição registrada (seção 6.3 e skill de direção de arte): conferir o cabeçalho de consumo na primeira chamada de qualquer modelo novo, e nunca usar o FLUX.2 dev pelo Workers AI na franquia grátis.

## 10. O que fica para a etapa seguinte e as decisões do dono

Cada item com a minha recomendação. A etapa seguinte (polimento e implementação no app) é de outro agente.

1. **Baseline aprovado.** O conceito A, com a pintura de paisagem e a geometria do protótipo, está aprovado pelo dono (03/12/2026). A geometria (os 28 centros de `geometria.py`) não muda; regras, pedagogia e configurações não mudam. *Recomendação:* implementar a partir de `prototipo/index.html` e de `mundo.json`, com a tabela de centros como fonte única.
2. **Polimento da pintura** (A2, A3, ALTO 3 do parecer 1, M3, B4 e as pedras desalinhadas): pintura própria de retrato (nunca esticar a de paisagem), a Montanha como lugar (a fileira de cima em rocha e neve, com a casa na boca da caverna), o Rio corrente (da cachoeira ao poço, com corredeiras), nada pintado sob as casas, pedras entre as duas colunas da esquerda e sem píer cruzando a ponte. *Recomendação:* uma passada sobre o esboço 3, que já tem tudo isso SEM mexer nos 28 centros (`ferramentas/esboco3.py`, `montar_prompts3.py`, `arte/esbocos/p3.png` e `r3.png`); custa cerca de 6 imagens de 136 neurons (cerca de 820), com dois candidatos por orientação e a conferência de encaixe das fichas. Se a passada nova perder o encanto da atual, fica a atual.
3. **Casas e personagens mais perto da pintura** (M1, parecer 1 MÉDIO 8): textura de pincel no símbolo, sombra coerente com a luz, pedestal por região, mantendo cor, forma e contorno. *Recomendação:* fazer no polimento, em vetor, sem IA.
4. **Visuais do meio e sóbrio:** na primeira entrega ficam com o tabuleiro atual; o mundo pintado é só do visual lúdico (orientação do dono, 03/12/2026). *Recomendação:* manter assim até haver arte própria para eles (mapa noturno ou topográfico); nunca a pintura infantil escurecida nem as iniciais de volta.
5. **Prova do movimento como condição de aceite** (A5, B10): gravações e folhas a 8 ou 10 quadros por segundo da caminhada e da travessia da ponte, recorte ampliado de uma área viva (cachoeira ou vaga-lumes), a mesma jogada com movimento reduzido, em 1280 x 800, 1024 x 640 e 800 x 1280; e a medida sustentada de 20 a 30 minutos no tablet da professora. *Recomendação:* fazer no app real, não no protótipo.
6. **Aviso de IA e licença:** os termos da BFL proíbem apresentar a pintura como inteiramente feita por humano, e nenhuma fonte responde se ela é protegível (seção 2.3). *Recomendação:* uma linha nos créditos do app ("cenário ilustrado com ajuda de IA") e aceitar o risco, que é baixo para o uso da professora com os alunos dela (INFERÊNCIA).
7. **Trava de transbordo em larguras de celular e fonte a 130%:** o jogo é de tablet. *Recomendação:* declarar a quebra justificada das larguras de 360 a 412 px e testar a fonte a 130% no tablet.
8. **A Pipa e a linha de status:** no protótipo vale "uma voz por estado" (M11). No app, o balão é também a linha de status que o leitor de tela e as provas do J5 leem (`DECISIONS.md`, ISSUE-09). *Recomendação:* a regra vale para o que se vê; a implementação mantém o que o leitor de tela precisa sem quebrar as provas do J5.
9. **Legenda aberta por padrão, com botão para fechar:** mantida. *Recomendação:* manter para criança.

