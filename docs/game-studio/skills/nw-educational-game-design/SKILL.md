---
name: nw-educational-game-design
description: Desenho pedagógico dos jogos do NW (objetivo de aprendizagem, ligação entre a pergunta e a mecânica, retorno, dificuldade, o que a professora observa). Use ao mudar regra, criar tipo de carta ou casa, propor jogo novo ou avaliar se o jogo ensina.
---

# Desenho pedagógico de jogos no NW

## Procedimento
1. **Preencha o mapa** (o da Trilha está em `knowledge/PEDAGOGY.md`): objetivo, mecânica, vínculo, decisão, retorno, dificuldade, avaliação. Campo sem evidência fica "a validar".
2. **Integração intrínseca como direção** (Habgood e Ainsworth 2011): a habilidade deve ser a ação que faz o jogo andar, não uma interrupção. Na Trilha, a pergunta É o movimento (acertou anda), e o desafio dobra o passo. Não force toda atividade a abandonar perguntas explícitas.
3. **A professora controla o ritmo:** ela escolhe o baralho, o tamanho, a regra (dado ou só prêmio), pausa e encerra; ela marca a resposta aberta.
4. **Dificuldade por jogador:** cada jogador pode ter o seu baralho; desafio usa carta de aprofundamento.
5. **Retorno que ensina:** a carta errada volta depois de 3 rodadas; a explicação está na carta.
6. **Vitória não é domínio.** O relato da aula registra acertos por assunto para ela observar.

## Restrições
Sem compra, propaganda, ranking público, ofensiva diária, pressão por tempo, exposição de erro. Sem telemetria de criança. Diversão genuína, mas o aprendizado manda.

## Ideias para jogos futuros (não implementadas)
Frações ao dividir provisões; geometria ao construir pontes; operações ao comprar materiais; leitura ao seguir pistas. Cada uma passa pelo mapa do passo 1 antes de virar tela. O catálogo completo (M01 a M14, L01 a L05, B01 a B06) e as dez famílias estão em `research/MECANICAS-PEDAGOGICAS.md` e `research/FAMILIAS-DE-JOGOS.md`.

## Referências
`knowledge/PEDAGOGY.md`, `knowledge/SOURCES.md` (MDA, Habgood e Ainsworth; só os resumos foram acessíveis), REF-06 (DragonBox), a skill externa `gameplay-mechanism-designer` (lida).

## Integridade pedagógica do conteúdo (consolidado em 03/12/2026)

Fonte: `games/trilha-de-cartas/13-AUDITORIA-PEDAGOGICA.md`, seção 12 (recomendações da frente de integridade pedagógica, PR #268). O documento traz 10 regras e as 10 entram aqui, com o número de lá entre parênteses (a 4 e a 10 juntas no item 4); o item 10 abaixo vem da seção 10 do mesmo documento.

1. **Dado de teste que aparece em evidência é conteúdo** (regra 1). Baralho de bancada, print ou vídeo usa `S.baralhoCoerente()` ou `S.baralhoDoMundo()` (de `_teste/_jogos_sinteticos.js`), ou passa no `jogos/confere_pedagogia.js`. O caso "Frações com 8 x 6" foi dado de teste mal rotulado (seção 2).
2. **Dois conferidores antes de publicar baralho** (regra 2): o do formato e o pedagógico, sem erro, mais a revisão semântica da seção 9, por quem não escreveu as cartas.
3. **"Passou no conferidor" quer dizer forma** (regra 3), não conteúdo certo.
4. **A tela não promete o que o monte não tem** (regras 4 e 10). Todo texto que nomeia o assunto da casa precisa do caso "acabou", e a promessa olha o monte da partida (só as aprovadas, só as novas e as erradas), não o baralho inteiro. Pendente na tela: `ROADMAP.md`.
5. **Todo assunto com carta na partida tem casa, e só ele** (regra 5). Mudar o tabuleiro não pode tirar a casa de um assunto com carta nem dar casa a um sem carta; a prova reprova os dois lados.
6. **Carta que só vale pelo livro da escola leva `confirmar`** (regra 6).
7. **A explicação responde à afirmação da carta** (regra 7); regra dita ao pé da letra tem de ser verdadeira ao pé da letra.
8. **Meça no dado real antes de confiar na regra automática** (regra 8): o gabarito por conta e a etiqueta por palavras quase não alcançam os baralhos de verdade (seção 8.2).
9. **A regra que acusa precisa do lado que não acusa** (regra 9): cada regra de erro entra com o baralho correto mais parecido que ela NÃO pode recusar.
10. **Carta real não se altera por agente** (seção 10: mexer numa carta aprovada a devolve a "para conferir"). As decisões de conteúdo são da professora (seção 11).

## Mecânicas: integração e classes (consolidado em 03/12/2026)

Derivado pela consolidação de `research/MECANICAS-PEDAGOGICAS.md` (seções 1, 2 e 4) e `research/FAMILIAS-DE-JOGOS.md` (seção 0); a frente de pesquisa recomendou atualizar esta skill sem redigir o texto. Tudo é hipótese, sem teste com aluno.

- **Teste das três perguntas** antes de chamar uma mecânica de intrínseca: tirando o conteúdo, o jogo para? o gesto repetido é a habilidade? o mundo mostra por que deu errado?
- **Duas classes.** Classe A (de baralho: Trilha, Memória, Sprint, Duelo) serve a qualquer matéria no dia em que ela escreve a carta, com integração fraca a parcial. Classe B (de habilidade: repartir, balança, reta numérica) ensina pela ação, um conteúdo por mecânica, com conferente exato do motor (frações e `calcula` do `jogos.js`), nunca comparação de texto. A biblioteca precisa das duas.
- **Caminho de entrada de mecânica nova:** ficha de uma página com o mapa do passo 1 e as três perguntas; protótipo em papel ou cinza jogado pela professora; primeiro como evento numa casa de desafio da Trilha; playtest com a ficha de 1 minuto; só então arte e game feel.
- **Família nova** termina em 5 a 15 minutos e devolve a aula; dá à professora um papel dentro do jogo; nasce como evento da Trilha quando couber.
- **Rejogabilidade** tem skill própria: `nw-replayability`. O que vale aqui: a novidade nunca é tarefa paralela ao conteúdo.
