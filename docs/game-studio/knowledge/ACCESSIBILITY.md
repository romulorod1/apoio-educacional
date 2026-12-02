# Acessibilidade nos jogos do NW

Fontes: Game Accessibility Guidelines (S06), WCAG 2.2 (S08), alvo de toque do Android (S07) em `SOURCES.md`. Medidas pontuais; não é declaração de conformidade integral.

| tema | regra NW | estado na Trilha depois da revisão |
|---|---|---|
| cor nunca sozinha | assunto = cor e forma; casa especial = cor e ícone; peão = cor, letra ou boneco, e contorno | cumprido |
| contraste gráfico | 3:1 nos elementos que carregam sentido | símbolos de assunto 3,55 a 3,82:1; seta 3,07:1; peão com contorno escuro; a borda da estrada fica em 2,04:1 contra o fundo (a estrada é reforço, não o único sinal) |
| contraste de texto | 4,5:1 | texto da meta 12,99:1; legenda 7,43:1 (lúdico) |
| alvo de toque | 48 dp, ação principal maior | dado com anel de cerca de 136 px a 1280 x 800; botão Rolar inalterado; as casas não são tocáveis e não parecem botão |
| movimento | respeitar `prefers-reduced-motion` e a opção da partida; nada pisca | mantido; a ponte acende sem pulsar |
| som | opcional, rótulo à vista, desligado por padrão | mantido |
| leitor de tela | o tabuleiro é `role="img"` com rótulo; o balão é `role="status"`; o dado é `role="button"` com Enter e espaço | mantido |
| letra do aparelho a 130% | sem transbordo a 1280 x 800 e 800 x 1280 | prova de transbordo do J4 verde |

Pendente: testar com o leitor de tela do Android no tablet dela; simular daltonismo nos três visuais (a forma já cobre, mas não foi conferido com simulador).
