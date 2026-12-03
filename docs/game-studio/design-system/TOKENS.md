# Tokens dos jogos

Os valores vivem no `styles.css`, nunca aqui (aqui só o papel de cada um). Regra da trava do sistema visual (`_teste/testa_sistema_visual.js`): cor literal só em bloco de tokens do jogo, isto é, regra no escopo de uma janela do jogo (`#modal-jogo-trilha`, `#modal-jogo-comecar`, `#modal-jogo-fim`, `#modal-jogo-boneco`, `#modal-jogo-album`) cujas declarações são TODAS `--jogo-*`. As regras comuns usam `var(--jogo-...)`. Nada de CSS aninhado, nem `+` ou `~` depois do id do jogo.

## Onde estão

| seção do `styles.css` | o que define |
|---|---|
| `jogos (J2)` | a escala de letra (`--jogo-letra-*`), os papéis de letra (`--jogo-l-*`), as cores base e as do circuito do J4, por visual |
| `jogos (J5)` | duelo e figurinha, por visual |
| `jogos (revisão do tabuleiro)` | estrada, seta, sombra do peão e, no lúdico, as casas em tom claro e as formas mais fortes |

## Papéis

| papel | tokens | regra de uso |
|---|---|---|
| fundo e texto | `--jogo-fundo`, `--jogo-tinta`, `--jogo-apoio`, `--jogo-papel`, `--jogo-fio` | texto 4,5:1 sobre o fundo dele |
| estrada | `--jogo-estrada`, `--jogo-estrada-borda` | mais escura que o fundo; nunca da cor de um jogador |
| sentido | `--jogo-seta` | cerca de 3:1 sobre o leito da estrada |
| casa de assunto | `--jogo-a0..a3` (fundo), `--jogo-a0..a3-forma` (símbolo), `--jogo-a-borda` | fundo claro; símbolo 3:1 ou mais sobre o fundo |
| casas especiais | `--jogo-desafio*`, `--jogo-atalho*`, `--jogo-sorte*`, `--jogo-descanso*`, `--jogo-duelo*`, `--jogo-largada*` | `-forma` é o ícone, `-borda` o contorno |
| ponte | `--jogo-ponte`, `--jogo-ponte-tabua`, `--jogo-ponte-seta` | calma: a opacidade baixa vem da regra `.jt-ponte` |
| peão | cor do papel no `app.js` (`CORES_DOS_PAPEIS`: aluno coral, professora roxo, convidado azul), `--jogo-peao-sombra`, contorno em `--jogo-tinta` | o mais saturado do tabuleiro |
| destino e passos | `--jogo-acesa`, `--jogo-num-fundo`, `--jogo-num-texto` | só durante o dado parado |
| dado | `--jogo-dado-*` | |
| ação | `--jogo-coral` (botão principal), `--jogo-menta` (som ligado) | |

## Contrastes medidos (lúdico, cálculo WCAG de luminância relativa)

| par | antes | depois |
|---|---|---|
| peão da aluna x casa de Frações | 1,0:1 (mesma cor) | 2,15:1, mais o contorno escuro (cerca de 13:1 contra o papel) |
| peão da Nath x casa de desafio | 1,86:1 | 3,31:1, mais o contorno |
| símbolo de assunto x casa | branco sobre cor cheia | 3,55 a 3,82:1 |
| caminho x fundo | 1,23:1 (`#F2DDA9`) | borda da estrada 2,04:1; a estrada não é o único sinal do circuito (as casas e as setas também são) |
| seta x leito da estrada | não existia | 3,07:1 (do meio 3,24:1; sóbrio 5,84:1) |
| anel do destino (cor do jogador) x casa | dourado igual à sorte e ao atalho | 2,15:1 (aluna, casa de Frações) a 3,47:1, com traço de 6 |

Não é declaração de conformidade WCAG integral: são medidas pontuais nos pares que carregam significado.

## Tokens do mundo pintado (03/12/2026)

Seções `jogos (mundo de aventura)` e `jogos (game feel do mundo)` do `styles.css`, só no `#modal-jogo-trilha`.

| papel | tokens | regra |
|---|---|---|
| casa do mundo | `--jogo-base`, `--jogo-traco`, `--jogo-sombra-casa`, `--jogo-m-a0..a3`, `--jogo-m-<tipo>` | base clara com traço de tinta; miolo claro com a forma em cor cheia |
| madeira, ouro, placa, ponte | `--jogo-madeira*`, `--jogo-ouro*`, `--jogo-placa`, `--jogo-ponte-*` | os objetos de tinta por cima da pintura |
| personagem | `--jogo-bicho-traco`, `--jogo-raposa*`, `--jogo-coruja*`, `--jogo-bicho-claro`, `--jogo-bico` | contorno escuro sempre |
| ambiente | `--jogo-amb-*` | translúcidos, peças pequenas |
| luz da volta | `--jogo-luz-tarde-*`, `--jogo-luz-noite-*` | por baixo das casas; no máximo 25% mais escuro |
| painel em aquarela | `--jogo-papel-mundo`, `--jogo-tinta-papel`, `--jogo-sombra-papel` | o texto continua 4,5:1 |
| botão principal no mundo | `--jogo-coral-mundo` `#C4472A`, `--jogo-coral-mundo-sombra` | branco sobre ele: 4,9:1 (o coral claro dava cerca de 2,4:1) |
| confete | `--jogo-confete-0..4` | só volta e fim |
| curvas | `--jogo-curva-estalo`, `--jogo-curva-sai` | a curva vira token porque a prova de transição separa por vírgula |
