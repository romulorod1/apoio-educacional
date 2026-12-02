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
