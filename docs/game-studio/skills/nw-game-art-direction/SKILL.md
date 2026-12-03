---
name: nw-game-art-direction
description: Direção de arte dos jogos do NW (paleta, tokens por visual, gramática de forma, ícones, unidade dos assets). Use ao escolher cores, criar visual por idade, desenhar ícone ou peça nova, ou quando a tela parecer colagem de estilos.
---

# Direção de arte dos jogos do NW

## Fonte canônica
`docs/game-studio/design-system/ART_DIRECTION.md` (gramática e anti-padrões) e `TOKENS.md` (papéis). Os valores vivem só no `styles.css`, nos blocos de tokens do jogo.

## Procedimento
1. **Comece pelo valor tonal.** Olhe a tela em cinza: o peão da vez e a ação principal têm de ser os pontos mais fortes; o caminho, o segundo nível; casas, o terceiro; decoração, quase invisível.
2. **Cor cheia é escassa.** Reserve para o que importa agora. Casa em tom claro com o símbolo forte.
3. **Peça e casa nunca da mesma cor sem contorno.** O peão tem contorno escuro.
4. **Cada sentido com dois canais.** Cor e forma (assunto), cor e ícone (casa especial).
5. **Um estilo por tela.** 2D chapado, cantos arredondados, ícones de traço do próprio app. Nada de emoji, foto ou 3D (exceto o dado girando).
6. **Três visuais, uma estrutura.** O lúdico, o do meio e o sóbrio mudam tokens, não o desenho.
7. **Meça o contraste** dos pares que carregam sentido (símbolo na casa, peão na casa, seta na estrada, texto no fundo). Alvo: 3:1 gráfico, 4,5:1 texto.
8. **Asset de fora** só com licença compatível registrada no `ASSET_MANIFEST.md`.

## Critérios
Passa no cinza; passa na trava `_teste/testa_sistema_visual.js` (cor só em bloco de token do jogo); nenhum anti-padrão do `ART_DIRECTION.md`.

## Exemplo NW
Na revisão de 02/12/2026, as casas do lúdico passaram de cor cheia (7 matizes iguais) para tom claro com símbolo forte, e o peão ganhou contorno: `games/trilha-de-cartas/evidence/comparisons/B03-tablet-deitado-ludico-antes-depois-cinza.png`.

## Referências
REF-05 (Monument Valley: paleta contida), REF-10 (Kenney: família coesa) em `references/INDEX.md`; `create-game-assets` e `gamedev-ui-designer` em `knowledge/EXTERNAL_SKILLS.md`.

## Patamar "mundo ilustrado" (03/12/2026; o conceito A foi aprovado pelo dono como baseline, documento 11, seção 10, item 1, e está no app desde o PR #266, só no visual lúdico)

Use quando o pedido for "mais lúdico", "mais bonito" ou "um mundo", e não só "mais legível". Fonte: `design-system/ART_DIRECTION.md` (seção "Novo patamar") e `games/trilha-de-cartas/11-MUNDO-DE-AVENTURA.md`.

### Receita do cenário pintado (pipeline)

1. **Geometria primeiro.** Uma tabela de centros das casas num plano fixo (na Trilha: 28 centros em 1000 x 800). Ela desenha o esboço, posiciona as casas e define a curva do personagem.
2. **Esboço com cara de pintura tosca:** chão colorido por região, água, marcos como manchas, o caminho fino, irregular e sem contorno, uma elipse chata e clara por casa.
3. **Prompt de EDIÇÃO em três blocos.** TRAVAS ("Repaint the reference image... Keep EXACTLY the same composition", o que cada forma do esboço fixa). MUNDO (o que cada mancha de cor vira e de que material é o caminho em cada região). ESTILO (a única parte que muda entre conceitos). Sempre fechar com as exclusões: sem texto, letra, número, interface, pessoa, nada em cima das casas.
4. **Dois ou três candidatos** e escolha por mosaico. Não há semente.
5. **Conferir o encaixe** com as casas por cima, nos tamanhos reais de tela.
6. **Entregar** em WebP, uma pintura por composição (paisagem e retrato são duas pinturas, do mesmo esboço esticado).
7. **Registrar** cada geração (modelo, prompt, referência, consumo) e lançar o asset no `ASSET_MANIFEST.md`.

### O que deu errado e não deve se repetir

- Prompt que DESCREVE a cena faz o modelo ignorar o traçado. Para travar geometria, só prompt de edição.
- Repintar o resultado anterior degrada. Volte sempre ao esboço.
- Caminho largo e contornado no esboço vira tubo ("faixa sobreposta").
- Vetor decorativo por cima de pintura parece sujeira.
- Modelo novo: confira o consumo na primeira chamada. Um modelo maior gastou a franquia do dia numa imagem.
- Só o FLUX.2 klein 4B tem licença de uso comercial (Apache 2.0). O klein 9B é não comercial.
- Nunca nome de jogo, estúdio, personagem ou artista no prompt.

### Critério novo

Passa no checklist "é um mundo, ou é um tabuleiro temático?" do `ART_DIRECTION.md`, e passa por um crítico cego que responde "é só marginalmente mais bonito?" (skill `nw-game-visual-review`).

## Marcos e placas sobre a pintura (Game Polish, 03/12/2026)

- Marco é luz e movimento sobre o que já está pintado (a névoa da cachoeira, a aura da árvore do Vale, a luz na boca da caverna), nunca vetor decorativo novo; o único objeto novo é a fita de tinta na Largada, uma por volta.
- O nome da região vai em placa de madeira desenhada no código, na entrada da região e longe das casas.
- A luz da volta (tarde, noite) fica por baixo das casas, no máximo 25% mais escura.

## Padrão de personagem e de mundo (consolidado em 03/12/2026)

Derivado pela consolidação de `research/EXPANSAO-TRILHA.md` (seções 2.4 e 3.3 a 3.4) e `architecture/REUSO-MUNDOS-E-PERSONAGENS.md` (seções 1 a 3); a frente de pesquisa recomendou atualizar esta skill sem redigir o texto. É especificação proposta: nenhum bicho ou mundo novo foi feito.

**Personagem: um bicho novo é só desenho.**
- Declara: busto em vetor de partes dentro de 48 x 44 unidades (orelha ou casco até 14 acima), contorno escuro em toda a silhueta, uma cor de corpo, uma clara e no máximo uma de detalhe, nariz ou bico, e **três bocas** na mesma posição (neutra, sorriso aberto, "o").
- Não declara: olhos (são o bloco compartilhado do motor, o que deixa toda expressão valer para todo bicho), animação, som, tamanho, posição, cor do jogador, texto.
- Aceite: em cinza, a 44 px, distingue-se dos outros da tela de escolha; as cinco expressões funcionam sem ajustar os olhos; legível sobre as quatro regiões e nas três formas de base, com 3:1 contra a pintura; sem acessório que sugira gênero, idade ou "nível"; passa na revisão cega (`nw-game-visual-review`).
- Bicho pintado em folha de quadros: não recomendado (multiplica o custo e perde a expressão compartilhada; documento 11, seção 4).

**Mundo: mesma rota, pintura nova.**
- Todo mundo usa **os mesmos 28 centros**: as provas de circuito e de posição continuam valendo e a partida guardada abre em qualquer mundo. Perda aceita: composições muito diferentes não cabem.
- Declara: identidade (nome de até 3 palavras e uma premissa), paleta e material do caminho por região, pinturas de paisagem e de retrato próprias (até 500 kB cada, sem texto, nada sob as casas), quatro regiões na mesma divisão de casas, nome de cada lugar especial, pelo menos 7 segredos, até 50 peças de ambiente (14 por região) do vocabulário comum, a luz das voltas, a narrativa e a linha de créditos com o uso de IA.
- **Não declara** regra, tipo ou posição de casa, pontes, ritmo nem pontuação.
- Aceite: as cinco provas do documento 11 (encaixe das 28 casas, cinza, retrato e paisagem, peso, tempo de quadro), a revisão cega e a **prova da troca** (a mesma partida gravada dá os mesmos lances nos dois mundos).
- Peso: cabem dois mundos com paisagem e retrato no teto de 1,5 MB do jogo (`REUSO-MUNDOS-E-PERSONAGENS.md`, seção 8, INFERÊNCIA supondo o mesmo peso da pintura atual).

**Aviso de IA.** Os termos do modelo proíbem apresentar a pintura como inteiramente feita por humano (documento 11, seções 2.3 e 10, item 6). O app ainda não tem a linha de créditos: decisão aberta no `ROADMAP.md`.
