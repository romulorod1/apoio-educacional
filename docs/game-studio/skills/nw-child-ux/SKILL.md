---
name: nw-child-ux
description: UX infantil para os jogos do NW, do 2º ano do Fundamental ao Médio, no tablet da professora. Use ao decidir texto, instrução, alvo de toque, retorno de erro, quantidade de informação na tela ou adaptação por idade.
---

# UX infantil no NW

## Contexto real
Uma professora particular com um ou dois alunos, o tablet na mesa, aula de 60 minutos. O jogo é conduzido por ela; a criança toca no dado e responde a carta. Três visuais por idade (lúdico 2º ao 5º, do meio 6º ao 8º, sóbrio 9º ao médio), escolhidos pelo ano do cadastro e trocáveis.

## Procedimento
1. **As seis perguntas.** Para cada tela: onde está meu peão, para onde vai, de quem é a vez, o que faço agora, o que aconteceu, como estou indo. Cada uma precisa de uma resposta visível sem a professora explicar.
2. **Instrução na hora da necessidade.** A regra do acerto aparece com o dado parado, não num manual antes. Frases curtas ("Sua vez, Ana!"), verbo no imperativo gentil.
3. **Não presumir leitura.** No lúdico, ícone e forma levam o sentido; o texto confirma. Nunca só cor.
4. **Toque.** Ação de 48 dp ou mais; a ação principal (o dado) bem maior. Coisa que não se toca não parece botão.
5. **Erro sem castigo.** Errar não volta casa; a carta volta depois; o som do erro é suave. Nunca expor o erro de uma criança para outra.
6. **Menos ao mesmo tempo.** Informação permanente, contextual e decorativa: só a primeira fica sempre; a segunda aparece no momento; a terceira não compete.

## Critérios
- Uma criança do 2º ano acha o próprio peão e o dado sem ajuda (validar com a professora, nunca supor).
- Nenhum texto obrigatório abaixo de 16 px; o texto de ação no tamanho de botão do jogo.
- Funciona com a letra do aparelho a 130% (prova de transbordo).

## Anti-padrões
Tempo limite; texto pequeno; pop-up que cobre a ação; ranking entre alunos; moeda, loja ou ofensiva diária; coleta de dado de criança sem necessidade.

## Referências
`knowledge/CHILD_UX.md`, `knowledge/ACCESSIBILITY.md`, `knowledge/SOURCES.md` (NN/g, Game Accessibility Guidelines), REF-07 e REF-08 em `references/INDEX.md`.

## Personagem no lugar da inicial (proposta de 03/12/2026; o que foi decidido está na seção seguinte)

- **No lúdico**, o peão vira um personagem expressivo (bicho de cabeça redonda, silhueta própria por jogador). Ele responde a "onde estou" e a "o que aconteceu": pensa com a carta aberta, comemora no acerto, dorme no descanso.
- **A identificação nunca depende do desenho.** Três canais sempre juntos: a cor do jogador, a forma do pedestal (redondo para um, losango para o outro) e o **nome escrito** embaixo do personagem. Em cinza e para daltônico, forma e nome bastam.
- **No do meio e no sóbrio**, emblema de inicial com a mesma cor e forma (o 6º ao 8º rejeita visual "de bebê").
- **O mesmo personagem no painel** (cartão da vez e placar), para ligar o mapa ao painel sem ler.
- **A decidir pelo dono:** bicho fixo por papel, bicho escolhido pela criança, ou o boneco do ateliê que ela já monta. O boneco do ateliê é dela e seria o mais forte; o risco é ficar pequeno demais na casa.
- **Texto do nome:** 15 unidades do desenho, cerca de 14 px a 1280 x 800. Fica abaixo do mínimo de 16 px de texto obrigatório; por isso o nome também está sempre no painel, a 19 px. Não tire um dos dois.
- **Tocar numa casa** explica a casa pela voz da Pipa. É exploração, não regra; não abre janela e não cobre a ação.
- **Mundo bonito não pode custar a pergunta:** com a carta aberta, o mundo para e escurece. Observar no playtest se a criança olha para o mapa durante a carta.

## Personagem no app (Game Polish, 03/12/2026; o que ficou)

- Decidido no app: o **boneco do ateliê** quando existe; sem boneco, o **bicho do papel** (raposa para aluno e convidado, coruja para a professora). Pedestal na cor e na forma do papel e nome sempre escrito.
- Expressões em uso: pensa (carta aberta), feliz (acerto e fim), **curioso** no erro (cabeça inclinada, nunca triste nem rindo), dorme (descanso), acena (a vez chegou). Todas valem com menos movimento.
- **Uma voz por estado:** a Pipa fica calada quando só repetiria o cartão (as quatro lentes cegas da F1 acusaram a repetição); o balão continua para o leitor de tela.
- **A região precisa de nome no mapa:** a criança de 7 anos não ligava "no Rio" a um lugar sem placa (lente da criança). Placa de texto do código, nunca da pintura.

## A tela de resultado tem um momento da criança (consolidado em 03/12/2026)

Fonte: PR #269, `quality-benchmarks/trilha-de-cartas/BASELINE.md`, seções 7 e 10. As três lentes cegas (UX e criança, professora) marcaram ALTO: a tela do fim mostrava à criança o diagnóstico ("Ainda erra em multiplicação", "Onde errou").

- **Recomendação da consolidação, aguardando a decisão D4 do `ROADMAP.md`** (a tela do fim é também a ferramenta da professora, e mudá-la muda o fluxo dela: BASELINE, seção 10): a tela de resultado precisa de um momento da criança separado da tela da professora. O que é dela (o que fez, o que descobriu, a carta que errou antes e acertou hoje) vem primeiro e sem nota; o resumo pedagógico (acertos por assunto, o que revisar, o relato para a família) é da professora, atrás de um toque dela.
- Com dois alunos, a separação é também a regra 5 ("nunca expor o erro de uma criança para outra").
- Estado no app: só os rótulos viraram "Para revisar" (PR #269). A tela separada é decisão aberta, com recomendação no `ROADMAP.md`.

## Escolha, progresso e idade (consolidado em 03/12/2026)

Derivado pela consolidação de `research/REPLAYABILITY.md` (seções 4 a 6), `research/EXPANSAO-TRILHA.md` (seções 2, 5.4 e 6) e do 08 (seção 2); a frente de pesquisa recomendou atualizar esta skill sem redigir o texto. Hipóteses, a confirmar no playtest.

- **Uma escolha pequena da criança** (o bicho, depois talvez a ponte) dá a agência que hoje é zero; nunca trancada por desempenho.
- **Progresso comparado só com ela mesma.** Nenhuma tela mostra dois alunos lado a lado; na partida de dois, o diário é um por jogador, visto na vez de cada um, ou um só da dupla quando a missão é da dupla (`EXPANSAO-TRILHA.md`, seção 5.4).
- **Personagem nunca triste, culpado ou com saudade** (antipadrão 8 do `REPLAYABILITY.md`).
- **Do 6º ano em diante,** observar o "isso é de criança"; o diário e as conquistas viram lista curta no visual do meio e no sóbrio.
- **Texto digitado pela criança no tablet** (dar nome ao bicho) fica adiado: é lento e abre a porta para nome real na tela.
- Toque da criança que segura o jogo (virar a carta-surpresa) tem convite de 2 a 2,5 s antes de seguir sozinho; ver `nw-game-feel`.
