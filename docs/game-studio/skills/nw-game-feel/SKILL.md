---
name: nw-game-feel
description: Retorno visual e sonoro, animação e ritmo nos jogos do NW. Use ao criar ou ajustar animação de peão, dado, acerto, erro, transição ou som, e ao conferir o modo de movimento reduzido.
---

# Game feel no NW

## Procedimento
1. **Todo toque tem resposta em até 100 ms** (o botão afunda, o dado começa a girar).
2. **A animação conta o que aconteceu:** o peão pula casa a casa pelo caminho que a regra manda; a ponte acende antes do voo.
3. **Curta e pulável.** Um toque pula; nada passa de cerca de 1 s sem a criança pedir. Exceção (03/12/2026): quando o jogo espera o toque da criança (virar a carta-surpresa), o convite fica de 2 a 2,5 s antes de seguir sozinho, e não 1 s; ver "Convite ao toque", abaixo.
4. **Só `transform` e `opacity`.** Meça o tempo de quadro com a CPU limitada a 4x (prova do J4, `--desempenho`).
5. **Movimento reduzido:** respeite `prefers-reduced-motion` e a opção da partida; o peão vai direto, sem giro do dado.
6. **Som opcional,** gerado no aparelho, desligado por padrão, com rótulo à vista; o som do erro é suave.
7. **Nada pisca nem treme.** Sem partículas em laço; confete curto só no lúdico.

## Critérios
Prova de navegador com o pulo do peão e o toque que pula; a mesma partida com movimento reduzido termina igual.

## Referências
`design-system/GAME_FEEL.md` (a tabela do que existe e o backlog), a skill externa `game-feel` (lida em parte), Game Accessibility Guidelines em `knowledge/SOURCES.md`.

## Mundo vivo (proposta de 03/12/2026; no app desde os PRs #266 e #267, exceto a câmera, que não foi levada: `games/trilha-de-cartas/12-GAME-POLISH.md`, seção 10)

A regra 7 ("nada pisca nem treme, sem partículas em laço") passa a ter uma exceção delimitada. Tabela completa em `design-system/GAME_FEEL.md`, seção "Mundo vivo".

- **Laço só no ambiente**, em peças pequenas por cima do cenário pintado, lento, só `transform` e `opacity`. O cenário pintado nunca se mexe.
- **Um ambiente por região** (folha e pássaro; água e cachoeira; vagalume e aura; neve e nuvem): ajuda a reconhecer o lugar sem placa.
- **Para com a carta aberta**, pausa no botão do topo, some no movimento reduzido.
- **Câmera:** inclinação leve para quem joga, na troca de vez. Nunca durante a carta.
- **Personagem expressivo:** a expressão é retorno (pensando, feliz, dormindo) e vale também com movimento reduzido, porque não depende de movimento.
- **Luz que muda com a volta** fica por baixo das casas.
- **Medir a cada mudança:** `node ferramentas/gravar.js medir <larg> <alt> <endereço> <taxa da CPU>`; alvo: mediana de 16,7 ms e p95 abaixo de 20 ms com a CPU a 4x. O número do computador não é o do tablet: medir no aparelho antes de ligar por padrão.
- **Gravar de verdade:** `node ferramentas/gravar.js gravar <saida.webm> ...` (quadros do compositor do Chrome). Print parado não prova animação.

## Receita de Game Polish (03/12/2026, a Trilha no mundo pintado): use em todo jogo novo

Detalhe, números e de onde veio cada decisão: `design-system/GAME_FEEL.md` ("Padrões de game feel") e `games/trilha-de-cartas/12-GAME-POLISH.md`.

1. **Escreva a tabela antes do código:** para cada momento, finalidade (o que a criança entende), animação (duração, curva, o que se move), som (ou silêncio, e por quê), alternativa com menos movimento, custo e a fonte que influenciou. Peça a crítica de um subagente cego antes de implementar: aqui ela registrou 28 achados, 9 deles ALTO (documento 12, seção 9.3; corrigido na consolidação de 03/12/2026, a versão anterior dizia "25 decisões").
2. **Quatro degraus** (toque, lance, lugar, viagem), no máximo 3 canais por evento; o confete é do degrau 3 em diante. Influência: skill externa `game-feel` (níveis proporcionais, 2 a 3 canais) e o texto "over-juicing" (repetição gasta o impacto).
3. **Orçamento escrito:** teto de 3,0 s por jogada para o que segura a vez; aviso e marco nunca seguram; toque pula a animação, nunca a leitura da resposta.
4. **Personagem:** respira e pisca com defasagem; caminhada com antecipação, arco, inclinação e pouso amassado em volta dos pés; olhar para o lado em que anda; expressão por estado, que vale também com menos movimento. Influência: os 12 princípios de animação e a entrevista do Wonder (REF-14: a animação comunica o estado).
5. **Erro gentil:** expressão curiosa, um tom neutro e baixo, a frase diz o que vem (a carta volta) e que nada se perde. Influência: Google "building for kids" (retorno positivo e volta rápida à atividade) e Mueller e Dweck (elogio ao que fez, nunca à pessoa).
6. **Silêncio primeiro:** o jogo tem de funcionar com o som desligado (é o padrão): os números do caminho apagam no pouso, o aviso de lugar é escrito. Som curto, baixo, sem laço, um contexto só que dorme com a aba oculta.
7. **Desempenho:** só transform e opacity; o que anima num SVG próprio, separado do desenho com filtro; tudo para com a carta, a pausa e a aba oculta. Meça DURANTE a animação (não parado), com CPU a 4x e 6x, e uma sessão de 20 a 30 minutos (heap, nós, ouvintes, som). Ferramenta: `_teste/_valida_mundo.js` (medir, gravar, longa), a copiar para o próximo jogo.
8. **Prove o movimento:** gravação e folha a 10 quadros por segundo de cada momento, em paisagem e retrato, e a mesma jogada com menos movimento. Print parado não prova animação.

Na medida de sessão longa, a bancada não guarda `ElementHandle` do Puppeteer (lição do PR #269, detalhe em `nw-game-playtesting`): o crescimento de nós de cerca de 900 por minuto registrado no documento 12, seção 12.3, era da bancada, e não do app.

## O corte de causa e efeito (consolidado em 03/12/2026)

Fonte: PR #269, `quality-benchmarks/trilha-de-cartas/BASELINE.md`, seções 7 e 8 (a carta-surpresa e o painel durante o lance).

Quando um evento interrompe a caminhada (baú, largada, estrela), a animação conta a causa antes do efeito, em três tempos:
1. **Andar até a origem:** o personagem anda até onde a surpresa nasce (o baú, o fim do caminho da largada) e para ali. Os números das casas do prêmio ainda não aparecem.
2. **Mostrar:** o evento acontece no lugar (a tampa abre, a carta sai do baú, vira e fecha), na metade do tabuleiro oposta à de quem anda, para o personagem ficar à vista.
3. **Andar o prêmio:** só então ele anda as casas ganhas.

Durante o lance inteiro **o painel fica congelado** no começo do lance: mostra quem anda, onde a surpresa nasce e o acerto sem o prêmio. A vez passa quando o lance acaba, e nenhum texto (painel, balão, total com "+1") conta o prêmio antes da carta. Com menos movimento, a mesma ordem por esmaecer: o personagem aparece primeiro onde a surpresa nasce e só depois da carta na casa final. Pendências conhecidas deste padrão (a trilha de prêmios ainda soma o "+1" antes da carta, o baú da casa 26 junta duas surpresas): `ROADMAP.md`.

## Convite ao toque da criança (consolidado em 03/12/2026)

Fonte: a mesma, seções 7 e 8. FATO: a primeira versão virava a carta sozinha em 1,3 s e fechava em 1,1 s; as lentes da criança e da professora acharam curto demais para tocar e para ler. Ficou: na vez de um aluno, **a criança toca para virar**, e sem toque a carta vira sozinha em 2,2 s; com o prêmio à vista, um toque fecha, e sem toque fecha em 1,4 s. Na vez da professora, vira logo (0,35 s), porque não há antecipação a construir.

Regra: o tempo de convite ao toque de criança fica na faixa de **2 a 2,5 s**, e não de 1 s; a espera nunca trava a aula (segue sozinha) e o toque durante a caminhada pula tudo e mostra o resultado já virado. Se 2,2 s é a espera certa, só o tablet e a criança confirmam (`games/trilha-de-cartas/14-CHECKLIST-ANDROID.md`).

Relação com o teto de 3,0 s por jogada (item 3 da receita acima): a espera pelo toque é da criança e não conta como animação que segura a vez; com os dois toques dela a carta leva cerca de 2 a 3 s. Sem nenhum toque, a carta inteira leva cerca de 4,6 s (BASELINE, seção 8), acima do teto. FATO: a seção 8 do BASELINE registra os 4,6 s; não achei registro de que o desvio do teto tenha sido discutido. O prêmio à vista por até 1,4 s também passa do teto de 1,2 s por evento do documento 12, seção 1, regra 2. INFERÊNCIA desta consolidação: os tetos valem para o que o jogo impõe; o convite é exceção declarada, e a soma sem toque fica para conferir no tablet. O documento 12 e o `design-system/GAME_FEEL.md` ainda não registram esta exceção.
