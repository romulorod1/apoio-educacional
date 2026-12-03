# 14. Checklist no aparelho (tablet e celular da Nathália)

Data: 03/12/2026. Para quem: a Nathália ou o Rômulo, com o app atualizado e um aluno de teste (o "Testar este baralho" da Biblioteca, que não grava nada). Visual colorido, salvo onde o item pede outro.

Marque cada item com [x] quando conferir, ou escreva o que viu. Um "não" vira conserto; anote o momento e, se der, tire um print.

**O que foi medido aqui e o que só o aparelho confirma.** Esta máquina não tem aparelho Android. Tudo o que está em `quality-benchmarks/trilha-de-cartas/BASELINE.md` foi medido em EMULAÇÃO: Chrome sem interface, agente de Android 14, toque, `isMobile`, escala de pixel 1 e 1,5, CPU limitada a 4x e 6x. A emulação não simula a GPU, a memória, o calor, a bateria, o alto-falante nem o dedo. Os itens marcados com **(só o aparelho)** não têm medida aqui.

## Tablet Samsung da aula

### Instalação e atualização do PWA
- [ ] O app abre pelo ícone da tela inicial (sem barra do navegador).
- [ ] Depois de publicada a versão nova, ao abrir o app aparece o aviso de atualização e, aceito, a versão do rodapé muda. Anote a versão: ______
- [ ] Com o Wi-Fi desligado, o app abre e a Trilha começa (a pintura do mapa está no aparelho). **(só o aparelho)**

### Leitura e toque (deitado)
- [ ] O mapa aparece inteiro de uma vez, sem casas sobre fundo vazio. Tempo até aparecer: ____ s **(só o aparelho)**
- [ ] O nome de cada personagem e as placas (Rio, Vale Encantado, Montanha, Largada) se leem a um braço de distância.
- [ ] Com alguém parado na casa logo abaixo da placa "Montanha", a placa continua legível; com dois ou três na mesma casa, os nomes não ficam um em cima do outro e a placa do Vale fica clarinha (recua) enquanto um nome está na frente dela.
- [ ] O dado, o botão Rolar e as respostas da carta respondem ao primeiro toque, sem toque duplo.
- [ ] Os botões da carta (Conferir, Continuar) são coral escuro com letra branca, fáceis de ler.

### Fluidez (deitado)
- [ ] O bichinho anda casa a casa sem engasgo; os números do caminho apagam quando ele passa. Algum tranco? ____ **(só o aparelho)**
- [ ] A ponte e o baú animam sem travar. **(só o aparelho)**

### A carta-surpresa (o pedido novo)
- [ ] Ao cair no baú, a tampa abre e uma carta com "?" sai dele e para por cima do mapa, do lado oposto ao do bichinho (ele continua à vista).
- [ ] A criança toca e a carta vira mostrando o prêmio com desenho grande ("Avança 2 casas!", "Rola o dado de novo!", "Ganhou um escudo!").
- [ ] Sem ninguém tocar, ela vira sozinha em cerca de 2 segundos e some pouco mais de 1 segundo depois. A criança tem tempo de tocar? ____
- [ ] Só depois de a carta sumir o bichinho anda as casas do prêmio.
- [ ] Na vez da professora a carta vira sozinha, sem esperar.
- [ ] Ao passar pela Largada também aparece a carta (a surpresa da largada).
- [ ] O tempo da carta não atrapalha a aula (anote se pareceu longo): ____
- [ ] Com o som ligado, ouve-se um "tchã" curto no virar; com o som desligado, nada.
- [ ] Visual do meio e sóbrio (trocar no começar): a carta aparece com a cor do visual.

### Som (volume do tablet em 50%)
- [ ] Passo, acerto, erro, baú e a carta: algum alto demais? baixo / bom / alto: ____ **(só o aparelho)**
- [ ] Sem música nem som de fundo; o botão "Som ligado / desligado" está à vista.

### Retrato e paisagem
- [ ] Girar para em pé: o mapa não estica, o painel fica embaixo, nenhum texto cortado; o bichinho não pula de lugar.
- [ ] Girar com a carta-surpresa aberta: ela continua no meio ou some sem travar o jogo.

### Acessibilidade
- [ ] Pausar, ligar "Menos movimento", jogar até o baú: a carta não gira, o prêmio aparece por esmaecer; o bichinho some e aparece na casa nova.
- [ ] (Se usar leitor de tela) o prêmio da carta é lido em voz alta.

### Partida de 20 a 30 minutos, aquecimento e bateria
- [ ] Jogar uma partida média inteira (ou 25 minutos seguidos). Bateria no começo: ___ % no fim: ___ % **(só o aparelho)**
- [ ] O tablet esquentou? não / morno / quente **(só o aparelho)**
- [ ] Ficou mais lento no fim do que no começo? **(só o aparelho)** Na emulação os nós da página ficaram estáveis por 20 jogadas (BASELINE.md, seção 6).
- [ ] Sair pelo botão de início com o bichinho andando e voltar: o jogo volta parado e inteiro, o som volta se estava ligado.

### Se der para ligar o tablet ao computador (cabo USB, depuração remota do Chrome)
- [ ] Repetir a medida de tempo de quadro na caminhada, na ponte e na carta-surpresa (aba Performance). É a única medida que vale como prova de Android.

## Celular da Nathália

O celular não abre a Trilha (o jogo é de tablet: `podeJogarAqui`). No celular, confira só:
- [ ] O app instala e atualiza como no tablet (aviso de versão nova, versão no rodapé).
- [ ] Na ficha do aluno, o álbum de figurinhas abre e se lê em pé.
- [ ] Na aula aberta no celular não aparece o bloco Jogar (o jogo é do tablet), e nada quebra no lugar dele.
