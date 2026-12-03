# Componentes de tabuleiro

Cada componente: função, onde mora no código, estados e o que não pode faltar. Os tamanhos estão em `games/trilha-de-cartas/04-ESPECIFICACAO-REDESIGN.md`.

| componente | função (pergunta do jogador que responde) | código | estados | obrigatório |
|---|---|---|---|---|
| estrada | "por onde se anda?" | `tabuleiroDoCircuito`, `.jt-t-estrada*` | fixo | contínua, mais larga que a casa, fecha o anel |
| seta do sentido | "para onde vou?" | `.jt-t-seta` | fixo | uma por vão; nunca maior que o símbolo da casa |
| casa | "o que acontece aqui?" | `desenhoDaCasa`, `.jt-casa` | normal, acesa, coberta pelo peão | símbolo único por tipo; cor nunca sozinha |
| largada | "onde começa e onde se conta a volta?" | tipo `largada` | fixo | o único bloco escuro; a meta ao lado |
| meta | "quanto falta?" | `#jt-meta` | fixo | perto da largada, fora do caminho |
| ponte (atalho) | "onde dá para cortar caminho?" | `desenhoDaPonte`, `.jt-ponte` | calma, acesa | sai da borda da casa; nunca cobre peão |
| peão | "onde estou?" | `jt-peao` | parado, da vez, dividindo casa, pulando | em cima da casa; contorno escuro; halo na vez |
| dado | "o que faço agora?" | `#jt-dado` | repouso, girando, pousou, foco | no centro, alvo grande, com botão equivalente |
| passos e destino | "para onde o dado me leva?" | `acenderDestino` | só com o dado parado | o número de cada passo e a casa acesa |
| cartão da vez | "de quem é a vez?" | `#jt-vez` | | figura grande e o nome |
| cartão "Tirou" | "o que aconteceu e o que faço?" | `#jt-tirou` | | número, casa de destino, ação, regra |
| placar | "como estou indo?" | `#jt-placar` | | volta e casa, barra por volta |
| balão | voz da Pipa e linha de status | `#jt-balao` | | `role="status"` |
| legenda | "o que é cada casa?" | `#jt-legenda` | | sem caixa, cor de apoio |
| carta | a pergunta | `#jt-camada` | aberta, respondida, retorno | cobre o tabuleiro de propósito |

## Para um jogo novo

Reaproveite: estrada, seta, peão (com contorno), dado, cartão da vez, placar, carta. Crie só o que a mecânica pede, e passe cada componente novo pelas perguntas da primeira coluna: se não responde a nenhuma, é decoração e vai para a camada 1.

## Componentes do mundo pintado (visual lúdico do circuito, 03/12/2026)

| componente | função | código | estados | obrigatório |
|---|---|---|---|---|
| moldura do mundo | "onde é a viagem?" | `tabuleiroDoMundo`, `.jt-moldura` | luz da manhã, da tarde (volta 2), da noite (volta 3); marco celebrando | a pintura nunca estica; a moldura cabe na mesa (`ajustarMundo`, com `ResizeObserver`) |
| casa do mundo | "o que acontece aqui?" | `casaDoMundo`, `.jt-casa-mundo` | normal, destino (anel tracejado de convite), tocada, baú aberto, Largada que tremula | elipse com base de pedra, cor e forma da categoria; o personagem fica na borda de cima |
| placa | "que lugar é este?" | `placaDoMundo`, campo opcional `placa` das regiões em `MUNDO_DA_TRILHA` (Rio, Vale e Montanha; a Floresta não tem placa) | fixa | texto do código, nunca da pintura; nunca abaixo de 12,5 px na tela |
| personagem | "onde estou e como estou?" | `personagemDoMundo`, `bustoDoMundo` | parado (respira, pisca), da vez (anel), andando (olha e se inclina), pensa, feliz, curioso, dorme, acena | pedestal na cor e forma do papel; nome escrito que não encolhe e não sai do mapa |
| aviso do mundo | "cheguei num lugar novo" | `avisoNoMundo`, `#jt-aviso-mundo` | escondido, visível 1,3 s | uma linha; não segura a vez |
| dado do painel | "o que faço agora?" | `dadoDoPainel`, `#jt-dado` | "?" na vez de rolar, girando, pousou, convite aos 8 s | tocável e com o botão Rolar ao lado; mesmo canto em todos os estados |
| selos das regiões | "como vai a viagem?" | `selosDoMundo` | visto (✓), aqui (●) | marca além da cor |
