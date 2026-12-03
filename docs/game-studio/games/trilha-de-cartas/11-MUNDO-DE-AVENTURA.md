# 11. Mundo de aventura: da trilha temática ao mundo ilustrado

**Estado: PROPOSTA, aguardando a aprovação do dono.** Nada aqui está no app. O `jogos.js` e o `app.js` não foram tocados. Nenhum PR, merge ou deploy. Ramo `jogos/trilha-tematica` (documentação, ferramentas e evidências).

Data: 02 e 03/12/2026. Base: o commit `9a573da` deste ramo (a trilha temática da rodada anterior, documento 10).

<!-- RESUMO -->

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

**Retrato e paisagem: duas composições, não recorte.** O retrato usa a mesma topologia com os centros multiplicados por 0,8 na horizontal e 1,156 na vertical (800 x 925). Recortar a paisagem cortaria casas. O desenho previsto é o retrato ter pintura própria, feita sobre o esboço do retrato (`esbocos/r2.png`, já pronto). **Nesta rodada a pintura de retrato NÃO foi gerada** (a franquia acabou): o protótipo usa a pintura de paisagem esticada, o que funciona geometricamente (as casas continuam no lugar, porque a transformação é a mesma) e alonga as árvores em 44%. O crítico cego não reprovou o retrato; ainda assim é reserva, não padrão.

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

Tudo em `_previas/trilha-mundo/conceitos/` (fora do commit, pelo peso). Cada pasta tem `paisagem.png` (1280 x 800), `retrato.png` (800 x 1280) e `detalhe.png` (as oito casas, os dois personagens em quatro expressões, a paleta medida na pintura e a técnica). `comparativo-paisagem.png` e `comparativo-retrato.png` põem os dois "antes" e os conceitos lado a lado.

| conceito | o que é | técnica de produção | estado |
|---|---|---|---|
| **A. Livro de aventuras** | pintura de livro infantil (aquarela, guache e traço a tinta); o caminho é trilha de terra pintada; casas com aro irregular de tinta | IA (FLUX.2 klein 4B) pintando sobre o esboço das 28 casas; casas, pontes, personagens e efeitos em vetor e CSS por cima | pintado em paisagem; retrato com a mesma pintura esticada |
| **C. Recorte de papel (derivado)** | a pintura do A simplificada em cores chapadas com sombra projetada | script (`recorte.py`: mediana, 22 cores, sombra por deslocamento), SEM chamada de IA | é o A com outro acabamento: **não conta como direção própria** |
| **D. Ladrilhos de sprites** | mapa de hexágonos visto de cima, montado com pacote CC0 | script (`compor_hex.py`) com o Hexagon Pack da Kenney, sem IA | completo, paisagem e retrato |
| B. Maquete de mesa | fotografia de maquete artesanal (feltro, massinha, musgo, resina) | o prompt está pronto em `ferramentas/prompts/B_diorama.txt` | **não gerado** |
| C original. Recorte de papel pintado | camadas de papel com sombra entre elas | o prompt está pronto em `ferramentas/prompts/C_recorte.txt` | **não gerado** |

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

<!-- PARTE-B -->
