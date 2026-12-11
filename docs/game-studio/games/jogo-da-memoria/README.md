# Jogo da Memória: a Clareira dos Vagalumes (dezembro de 2026)

A segunda família de jogos do NW. É o jogo da memória clássico (virar duas cartas, achar o par), mas o par é por **equivalência matemática**: `3/4` com `0,75`, `1 h` com `60 min`, `7 × 8` com `56`, o cilindro desenhado com a palavra "Cilindro". As cartas ficam numa clareira da floresta da Trilha, à noite, e cada par achado acende uma lanterna do varal.

**Estado (11/12/2026):** jogável no ramo `jogos/memoria-pares` (a partir da main `15a4556`, versão no ar 1.43.226), com provas do motor e do navegador verdes. A revisão independente (F5) e o polimento das telas (F5b) estão em andamento noutros worktrees; o PR do ramo ainda não foi aberto. **Nenhum aluno jogou.** O 08 continua PENDENTE DE VALIDAÇÃO HUMANA.

## Para quem

- **O aluno:** um aluno do 5º ano em aula particular, no tablet, com a professora ao lado. O motor também tem conteúdo do 3º, do 4º e do 6º ano (33 famílias de pares).
- **A professora:** abre o jogo pela aula do aluno, com a configuração do ano já marcada (um toque em Jogar), escolhe os temas se quiser (só tabuada, só frações ou um misto) e, no fim, leva um texto curto ao relato da aula.

## Como se joga

1. A professora abre a aula do aluno e toca em **Jogo da Memória** no bloco Jogar (aparece mesmo sem baralho, quando o motor tem conteúdo para o ano do aluno). A janela de começar vem com a recomendação do ano marcada: no 5º ano, frações, decimais e porcentagens, 6 pares, nível 2.
2. As cartas saem do toco do Lume (o vagalume companheiro) e se espalham na mesa, viradas para baixo.
3. Na vez, a criança vira uma carta e depois outra. Se as duas valem o mesmo, o par fica achado, com o selo de quem achou, e uma lanterna acende; quem acertou joga de novo. Se não valem, as duas ficam à vista para ler e voltam (sozinhas ou com um toque); com dois jogadores, a vez passa.
4. Quando a mesa acaba, o varal está todo aceso e o Lume diz "A clareira acendeu inteira." É o momento da criança: sem nota, sem tentativas, sem quem ganhou.
5. Atrás do botão **Resumo da aula**, a professora vê os pares, as tentativas com a referência de memória perfeita, a duração, os temas, até 3 pares que pediram mais tentativas (com o aviso de que isso não é diagnóstico) e a sugestão para a próxima partida. Ela põe o texto no relato, só na nota dela, ou fecha.

## Onde está no código

| peça | onde |
|---|---|
| motor puro (famílias, chave canônica, leituras, conferidor, partida, resumo, recomendação) | `memoria.js` (UMD, `self.Memoria`); API em `MOTOR.md` |
| a tela (janela de começar, partida, fim, resumo) | `app.js`, bloco `jogos (memória): a Clareira dos Vagalumes`, de `PREFIXO_MEMORIA` em diante |
| a janela da partida | `index.html`, `#modal-jogo-memoria`; o `<script src="memoria.js">` entre `jogos.js` e `app.js` |
| estilo | `styles.css`, tokens `--jogo-mem-*` e regras `.jm-*` no escopo `#modal-jogo-memoria` |
| as pinturas | `arte/memoria-clareira-paisagem.webp`, `arte/memoria-clareira-retrato.webp` (origem e licença em `../../design-system/ASSET_MANIFEST.md`) |
| cache | `sw.js`, lista ARQUIVOS |
| provas | `_teste/testa_memoria.js` (motor), `_teste/testa_memoria_navegador.js` (tela), `_teste/_prints_memoria.js` (prints e varredura de sobreposição) |

## Índice desta pasta

A numeração segue a da Trilha (`../trilha-de-cartas/README.md`), só com o que existe. Não há 02 (diagnóstico de um jogo que já existia): o jogo nasceu agora.

| etapa | arquivo |
|---|---|
| a pesquisa: regras, antipadrões e hipóteses | `01-PESQUISA.md` (resumo) e `../../research/MEMORIA-E-ASSOCIACAO.md` (inteira) |
| os três conceitos de arte e por que a Clareira venceu | `03-DIRECOES-VISUAIS.md` |
| a especificação de arte, tela e game feel, revisada para o implementado | `04-ESPECIFICACAO.md` |
| o motor: API, famílias, integridade | `MOTOR.md` |
| a implementação: arquitetura, corrida, estado salvo, temas | `05-IMPLEMENTACAO.md` |
| as provas, os números e o que não foi provado | `06-TESTES-E-EVIDENCIAS.md` |
| as duas revisões, a matriz e a dívida registrada | `07-REVISAO-FINAL.md` |
| revisão final (matriz e achados da F5) | ainda não escrita: a coordenação escreve o 07 depois da revisão independente |
| o roteiro da primeira partida com a professora | `08-PLAYTEST-PROFESSORA.md` |
| imagens | `evidence/` (prints da tela com a aluna sintética "Ana Teste" e a professora sintética "Nath"; imagens dos conceitos da F3) |

## Skills que nasceram deste jogo

`nw-memory-game-design`, `nw-educational-matching`, `nw-math-pair-validation`, `nw-card-interaction`, `nw-card-animation` e `nw-adaptive-difficulty`, em `../../skills/`. O roteador (`../../skills/nw-game-studio-router/SKILL.md`) diz quando carregar cada uma.
