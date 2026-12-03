# Direção de arte dos jogos do NW

Vale para a Trilha de Cartas e para todo jogo novo do módulo. Nasceu da revisão do tabuleiro (02/12/2026); a fonte das regras do app inteiro continua sendo o `design\PRINCIPIOS.md` da coordenação.

## Princípio

A criança não precisa admirar a quantidade de elementos; precisa entender e querer jogar. Cada elemento visual faz ao menos uma destas coisas: ajuda a entender o jogo, cria atmosfera sem competir, ou dá retorno de uma ação.

## Gramática

- **Perspectiva única:** 2D frontal, chapado. Nada de 3D, a não ser o dado girando (só durante a rolagem).
- **Forma:** quadrados de cantos arredondados para casas, círculos para peões, a estrada em retângulo de cantos curvos. Peão nunca tem a mesma forma da casa.
- **Contorno:** o peão tem contorno escuro fino (é a figura). A casa tem borda clara ou da cor do tipo, nunca escura.
- **Sombra:** só no que se move ou se toca (peão, dado, botões). Casa que não se toca não tem sombra de botão.
- **Cor com significado:** a cor cheia é reservada ao que importa agora (peão, ação principal, destino aceso). Casas usam tom claro, e a cor forte fica no símbolo. Cada assunto tem cor E forma (círculo, triângulo, quadrado, losango); cada casa especial tem ícone próprio.
- **Ícones:** os do próprio app (`ICONES_DO_JOGO`), traço de 2 a 2,4 sobre 24, `currentColor`. Nada de emoji no tabuleiro.
- **Letra:** Baloo 2 nos títulos e Nunito no texto, só no lúdico (OFL, em `letras/`); a do sistema no do meio e no sóbrio. Escala do jogo: 16, 20, 24, 28, 34, 40, 46 px em rem.
- **Respiro:** o miolo do circuito é vazio de propósito; só o dado e a meta moram ali.

## Os três visuais por idade

| | lúdico (2º ao 5º) | do meio (6º ao 8º) | sóbrio (9º ao médio) |
|---|---|---|---|
| fundo | creme | claro pontilhado | escuro |
| estrada | areia | bege | azul-noite |
| casa | tom claro do assunto, símbolo forte | idem, mais suave | contorno, fundo translúcido |
| mascote | a Pipa | não | não |

## Anti-padrões (reprovar na revisão)

- Uma cor saturada diferente por casa, todas com o mesmo peso.
- Peão da mesma cor da casa em que pode parar, sem contorno.
- Peça de jogo fora da casa que representa.
- Decoração atravessando o miolo ou o caminho.
- Cartões de painel sempre visíveis com informação que só vale num momento.
- Mistura de estilos (emoji, foto, SVG chapado e 3D na mesma tela).

## Novo patamar: mundo ilustrado (PROPOSTA de 03/12/2026, vale quando o dono aprovar)

Nasceu do pedido "ainda é um tabuleiro temático, e não um mundo de aventura". O estudo, os conceitos, os pareceres e as medidas estão em `games/trilha-de-cartas/11-MUNDO-DE-AVENTURA.md`. Enquanto não for aprovado, a gramática acima continua valendo no app.

### O que muda na gramática

| regra de antes | regra do mundo ilustrado |
|---|---|
| "2D frontal, chapado" | o **cenário** pode ser uma pintura (uma imagem por composição); casas, personagens, efeitos e interface continuam em vetor |
| "um estilo por tela, nada de foto" | um estilo por tela continua valendo: o vetor que fica por cima da pintura imita o traço dela (aro escuro irregular, base clara), e vetor decorativo solto por cima da pintura é proibido |
| "o miolo é respiro" | não há miolo; o respiro é o cenário entre as fileiras, que nunca usa a forma da casa |
| "estrada em retângulo de cantos curvos" | o caminho é do mundo e do material de cada região; a curva lógica vem do mesmo esboço |
| "peão é círculo com letra" | no lúdico, personagem expressivo de partes com pedestal (cor e forma) e nome; no do meio e no sóbrio, emblema de inicial com a mesma cor e forma |
| "três visuais mudam tokens, não o desenho" | continua: a geometria é uma só; o do meio e o sóbrio trocam o tratamento da mesma pintura |

### Checklist: é um mundo, ou é um tabuleiro temático?

Reprove se qualquer resposta for "não".

1. Tirando as casas e os personagens, a imagem que sobra ainda é um lugar que dá vontade de olhar?
2. O caminho tem borda irregular, muda de material com a região e passa POR coisas (ponte sobre água, degrau na pedra)? Faixa de largura constante reprova.
3. Cada região se reconhece sem placa, por paleta, vegetação e um marco que só existe ali?
4. Há profundidade pintada (sombra, o que está perto mais escuro e detalhado, o que está longe mais claro)?
5. As 28 casas são uma família só (mesma forma, aro e sombra), e nada no cenário tem essa forma?
6. Em cinza e em miniatura, a ordem de força é: personagem da vez e destino, depois casas, depois caminho, depois cenário?
7. Categoria por cor E forma; jogador por cor, forma do pedestal E nome escrito?
8. O que se mexe é pequeno, lento, para com a carta aberta, pausa no botão e some no movimento reduzido?
9. Nenhuma letra ou número dentro da pintura?
10. Todo asset está no `ASSET_MANIFEST.md` com origem, ferramenta, licença e peso, e o registro da geração foi guardado?

### Anti-padrões novos

- Faixa ou tubo de caminho por cima de uma imagem.
- Ícones e formas geométricas espalhados sobre áreas de cor ("o tabuleiro temático").
- Folhagem ou enfeite em vetor por cima de pintura.
- Pedir ao modelo de imagem texto, placa, número ou fundo transparente.
- Nome de jogo, estúdio, personagem ou artista em prompt de imagem.
- Repintar o último resultado em vez de voltar ao esboço.
- Aprovar arte por nota de agente: quem aprova a arte é o dono.
