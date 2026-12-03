/* _jogos_sinteticos.js
 *
 * Os baralhos SINTÉTICOS das provas dos jogos (J1), no formato 1: nomes
 * fictícios ("Ana", "Leo") e conteúdo genérico. Os baralhos de verdade têm
 * nome de aluna e nunca entram no repositório. Todos os tipos de carta, as
 * duas figuras e frações. Quem usa: testa_jogos.js (sem navegador),
 * testa_jogos_navegador.js (o publicador, o emulador e a tela) e
 * testa_celular_transbordo.js (a tela no celular).
 */
'use strict';

function carta(id, assunto, tipo, extra) {
  return Object.assign({ id, assunto, nivel: 'regular', tipo, comando: 'Responda', enunciado: '', explicacao: 'Porque sim, com a conta feita.',
    premio: 2, origem: 'ia', estado: 'para_conferir' }, extra || {});
}

/* A Ana, 5º ano, frações e horas: todos os tipos, as duas figuras. */
function baralhoAna() {
  return {
    formato: 1,
    baralho: { id: 'ana-fracoes', titulo: 'Frações e horas do 5º ano', materia: 'Matemática', ano: '5º ano EF', nivel: 'regular',
      assuntos: ['Frações', 'Horas e minutos'], para: 'Ana', motivo: 'Revisão de teste (dado fictício)', fontes: ['lista de prova'],
      confirmar: ['o conteúdo da prova não veio; o baralho cobre o da lista'] },
    cartas: [
      carta('fr-01', 'Frações', 'alternativas', { comando: 'Calcule', enunciado: '1/2 + 1/4', alternativas: ['3/4', '2/8', '1/3', '2/4'], certa: 0,
        dica: 'Deixe os denominadores iguais.', origem: 'lista', de_onde: 'Lista 1, questão 2' }),
      carta('fr-02', 'Frações', 'numero', { comando: 'Calcule', enunciado: '5/6 - 1/3', resposta: '1/2', conta: '5/6-1/3' }),
      carta('fr-03', 'Frações', 'numero', { comando: 'Simplifique', enunciado: '6/8', resposta: '3/4', conta: '6/8', simplificar: true }),
      carta('fr-04', 'Frações', 'vf', { comando: 'Verdadeiro ou falso?', enunciado: '3/4 é maior que 2/3.', resposta: true, origem: 'mao' }),
      carta('fr-05', 'Frações', 'pares', { comando: 'Ligue a fração ao decimal', pares: [['1/2', '0,5'], ['1/4', '0,25'], ['3/4', '0,75']], origem: 'modelo' }),
      carta('fr-06', 'Horas e minutos', 'numero', { comando: 'Quantos minutos?', enunciado: 'Quantos minutos há em 3 horas?', resposta: 180, conta: '3*60',
        unidade: 'minutos', figura: { tipo: 'relogio', h: 3, m: 20 } }),
      carta('fr-07', 'Horas e minutos', 'alternativas', { comando: 'Que temperatura?', enunciado: 'O termômetro marca quanto?', alternativas: ['28 °C', '18 °C', '38 °C'],
        certa: 0, figura: { tipo: 'termometro', graus: 28 } }),
      carta('fr-08', 'Horas e minutos', 'aberta', { comando: 'Explique', enunciado: 'Como você soube que horas eram?', resposta_esperada: 'Olhou o ponteiro pequeno e o grande.' }),
      carta('fr-09', 'Frações', 'numero', { comando: 'Escreva', enunciado: 'Metade de 1', resposta: '0,5', aceita: ['1/2'], conta: '1/2' }),
      carta('fr-10', 'Frações', 'vf', { comando: 'Verdadeiro ou falso?', enunciado: '2/4 é igual a 1/2.', resposta: true, premio: 1, nivel: 'base' })
    ]
  };
}

/* O Leo, 3º ano, ciências: texto puro, sem conta. */
function baralhoLeo() {
  return {
    formato: 1,
    baralho: { id: 'leo-ciencias', titulo: 'Água e plantas do 3º ano', materia: 'Ciências', ano: '3º ano EF', nivel: 'regular',
      assuntos: ['Água', 'Plantas'], para: 'Leo', motivo: 'Revisão (dado fictício)' },
    cartas: [
      carta('ag-01', 'Água', 'alternativas', { comando: 'Escolha', enunciado: 'Onde há mais água na Terra?', alternativas: ['Nos oceanos', 'Nos rios', 'Nas nuvens'], certa: 0 }),
      carta('ag-02', 'Água', 'vf', { comando: 'Verdadeiro ou falso?', enunciado: 'A água do mar é salgada.', resposta: true }),
      carta('ag-03', 'Plantas', 'pares', { comando: 'Ligue', pares: [['raiz', 'puxa a água'], ['folha', 'faz o alimento'], ['flor', 'vira fruto']] }),
      carta('ag-04', 'Plantas', 'alternativas', { comando: 'Escolha', enunciado: 'O que a planta precisa para crescer?', alternativas: ['Luz, água e ar', 'Só água', 'Só terra', 'Nada'], certa: 0 }),
      carta('ag-05', 'Água', 'numero', { comando: 'Calcule', enunciado: 'Um balde tem 10 litros. Quanto há em 3 baldes?', resposta: 30, conta: '3*10', unidade: 'litros' })
    ]
  };
}

/* Um baralho grande, sem aluno (o `para` não casa com ninguém): 64 cartas,
 * para a tela aguentar o tamanho dos de verdade. */
function baralhoGrande(n) {
  n = n || 64;
  const cartas = [];
  for (let i = 1; i <= n; i++) {
    const id = 'g-' + String(i).padStart(2, '0');
    const tipo = i % 16 === 0 ? 'aberta' : ['alternativas', 'numero', 'vf', 'pares'][i % 4];
    const extra = { comando: 'Carta ' + i, enunciado: 'Pergunta genérica número ' + i + ' do baralho grande, com texto de tamanho comum.' };
    if (tipo === 'alternativas') Object.assign(extra, { alternativas: ['Opção ' + i + 'a', 'Opção ' + i + 'b', 'Opção ' + i + 'c'], certa: i % 3 });
    if (tipo === 'numero') Object.assign(extra, { resposta: i * 2, conta: i + '*2' });
    if (tipo === 'vf') Object.assign(extra, { resposta: i % 2 === 0 });
    if (tipo === 'pares') Object.assign(extra, { pares: [['a' + i, 'b' + i], ['c' + i, 'd' + i], ['e' + i, 'f' + i]] });
    if (tipo === 'aberta') Object.assign(extra, { resposta_esperada: 'Uma resposta esperada ' + i });
    cartas.push(carta(id, i % 2 ? 'Assunto um' : 'Assunto dois', tipo, extra));
  }
  return {
    formato: 1,
    baralho: { id: 'grande-64', titulo: 'Baralho grande de prova', materia: 'Matemática', ano: '4º ano EF', nivel: 'regular',
      assuntos: ['Assunto um', 'Assunto dois'], para: 'Ninguém Daqui' },
    cartas
  };
}

/* O baralho COERENTE (integridade pedagógica, 03/12/2026): em cada carta, a
 * pergunta é do assunto da etiqueta, a resposta marcada é a certa e a
 * explicação bate. É o baralho para bancada, print e prova que mostra carta
 * na tela: quem olha a evidência lê a etiqueta e a pergunta juntas, e uma
 * carta de "Frações" perguntando "Quanto é 8 x 6?" vira dúvida sobre o jogo.
 * Cinco assuntos (um a mais que as cores de casa) com seis cartas cada, todos
 * os tipos e a figura do relógio. Quem prova: testa_integridade_pedagogica.js. */
function baralhoCoerente() {
  const c = (id, assunto, tipo, comando, enunciado, extra) => carta(id, assunto, tipo, Object.assign({ comando, enunciado }, extra));
  const F = 'Frações', H = 'Horas e minutos', M = 'Multiplicação', D = 'Divisão', P = 'Perímetro';
  const fundo = { nivel: 'aprofundamento', premio: 3 };
  return {
    formato: 1,
    baralho: { id: 'coerente-5ano', titulo: 'Matemática do 5º ano: baralho coerente de prova', materia: 'Matemática', ano: '5º ano EF', nivel: 'regular',
      assuntos: [F, H, M, D, P], para: 'Ninguém Daqui', motivo: 'Baralho de prova (dado fictício)' },
    cartas: [
      c('fc-1', F, 'alternativas', 'Calcule', '1/2 + 1/4', { alternativas: ['3/4', '2/6', '1/6'], certa: 0, explicacao: 'Com o mesmo denominador: 2/4 + 1/4 = 3/4.' }),
      c('fc-2', F, 'numero', 'Calcule', '5/6 - 1/3', { resposta: '1/2', conta: '5/6-1/3', explicacao: 'A fração 1/3 é igual a 2/6. Então 5/6 - 2/6 = 3/6, que é 1/2.' }),
      c('fc-3', F, 'vf', 'Verdadeiro ou falso?', '3/4 é maior que 2/3.', { resposta: true, explicacao: 'Verdadeiro. Em doze avos, 3/4 é 9/12 e 2/3 é 8/12.' }),
      c('fc-4', F, 'pares', 'Ligue a fração ao decimal', '', { pares: [['1/2', '0,5'], ['1/4', '0,25'], ['3/4', '0,75']], explicacao: 'A metade é 0,5, um quarto é 0,25 e três quartos são 0,75.' }),
      c('fc-5', F, 'alternativas', 'Escolha', 'Qual fração é equivalente a 2/3?', Object.assign({ alternativas: ['4/6', '2/6', '3/2'], certa: 0,
        explicacao: 'Multiplicando o numerador e o denominador de 2/3 por 2, a fração vira 4/6.' }, fundo)),
      c('fc-6', F, 'numero', 'Simplifique', '6/8', { resposta: '3/4', conta: '6/8', simplificar: true, explicacao: 'Dividindo o numerador e o denominador por 2, a fração 6/8 vira 3/4.' }),

      c('hc-1', H, 'numero', 'Transforme em minutos', 'Quantos minutos há em 3 horas?', { resposta: 180, conta: '3*60', unidade: 'minutos', explicacao: 'Cada hora tem 60 minutos: 3 × 60 = 180 minutos.' }),
      c('hc-2', H, 'alternativas', 'Que horas são?', 'O relógio mostra a hora do lanche da tarde. Que horas são?', { alternativas: ['15h20', '15h04', '16h15'], certa: 0,
        figura: { tipo: 'relogio', h: 3, m: 20 }, explicacao: 'O ponteiro pequeno passou do 3 e o grande está no 4, que vale 20 minutos: 15h20.' }),
      c('hc-3', H, 'vf', 'Verdadeiro ou falso?', 'Meia hora tem 30 minutos.', { resposta: true, explicacao: 'Verdadeiro. A hora tem 60 minutos, e a metade de 60 é 30.' }),
      c('hc-4', H, 'pares', 'Ligue os tempos iguais', '', { pares: [['1 hora', '60 minutos'], ['1 minuto', '60 segundos'], ['1 dia', '24 horas']],
        explicacao: 'Uma hora tem 60 minutos, um minuto tem 60 segundos e um dia tem 24 horas.' }),
      c('hc-5', H, 'alternativas', 'A que horas termina?', 'O filme começou às 14h30 e durou 1 hora e 45 minutos. A que horas o filme terminou?', Object.assign({
        alternativas: ['16h15', '15h75', '16h45'], certa: 0, explicacao: '14h30 mais 1 hora dá 15h30. Mais 45 minutos passa das 16 horas: o filme termina às 16h15.' }, fundo)),
      c('hc-6', H, 'numero', 'Quanto tempo durou?', 'A aula começou às 9h10 e terminou às 9h55. Quantos minutos a aula durou?', { resposta: 45, conta: '55-10', unidade: 'minutos',
        explicacao: 'Dos 10 minutos até os 55 minutos da mesma hora: 55 - 10 = 45 minutos.' }),

      c('mc-1', M, 'alternativas', 'Calcule', 'Quanto é 8 x 6?', { alternativas: ['48', '49', '46'], certa: 0, explicacao: 'A multiplicação 8 × 5 dá 40, e com mais um 8 chega a 48.' }),
      c('mc-2', M, 'numero', 'Calcule', 'Quanto é 7 x 9?', { resposta: 63, conta: '7*9', explicacao: 'Pela tabuada da multiplicação, 7 × 9 = 63.' }),
      c('mc-3', M, 'vf', 'Verdadeiro ou falso?', '6 x 7 = 42', { resposta: true, explicacao: 'Verdadeiro. Na tabuada da multiplicação, 6 × 7 = 42.' }),
      c('mc-4', M, 'pares', 'Ligue a multiplicação ao resultado', '', { pares: [['6 x 4', '24'], ['9 x 5', '45'], ['7 x 8', '56']], explicacao: 'Pela tabuada da multiplicação: 6 × 4 = 24, 9 × 5 = 45 e 7 × 8 = 56.' }),
      c('mc-5', M, 'alternativas', 'Resolva', 'Uma caixa tem 12 lápis. Quantos lápis há em 25 caixas?', Object.assign({ alternativas: ['300', '37', '250'], certa: 0,
        explicacao: 'É uma multiplicação: 25 × 12. Em partes, 25 × 10 = 250 e 25 × 2 = 50. Somando, 300.' }, fundo)),
      c('mc-6', M, 'numero', 'Resolva', 'Cada pacote tem 8 figurinhas. Quantas figurinhas há em 5 pacotes?', { resposta: 40, conta: '8*5', unidade: 'figurinhas',
        explicacao: 'São 5 grupos iguais de 8: a multiplicação 5 × 8 dá 40 figurinhas.' }),

      c('dc-1', D, 'alternativas', 'Calcule', 'Quanto é 56 ÷ 7?', { alternativas: ['8', '9', '49'], certa: 0, explicacao: 'A divisão 56 ÷ 7 dá 8, porque 7 × 8 = 56.' }),
      c('dc-2', D, 'numero', 'Calcule', 'Quanto é 36 ÷ 4?', { resposta: 9, conta: '36/4', explicacao: 'A divisão 36 ÷ 4 dá 9, porque 4 × 9 = 36.' }),
      c('dc-3', D, 'vf', 'Verdadeiro ou falso?', '40 ÷ 8 = 5', { resposta: true, explicacao: 'Verdadeiro. Repartindo 40 em 8 partes iguais, cada parte da divisão fica com 5.' }),
      c('dc-4', D, 'pares', 'Ligue a divisão ao resultado', '', { pares: [['24 ÷ 6', '4'], ['45 ÷ 9', '5'], ['63 ÷ 7', '9']], explicacao: 'Cada divisão se confere pela conta de volta: 6 × 4 = 24, 9 × 5 = 45 e 7 × 9 = 63.' }),
      c('dc-5', D, 'alternativas', 'Quantos sobram?', 'São 50 brigadeiros para repartir em caixinhas de 6. Quantos brigadeiros sobram fora das caixinhas?', Object.assign({
        alternativas: ['2', '8', '6'], certa: 0, explicacao: 'A divisão de 50 por 6 enche 8 caixinhas, que levam 48 brigadeiros. Sobram 2.' }, fundo)),
      c('dc-6', D, 'numero', 'Resolva', 'Os 28 alunos vão repartir a turma em equipes de 4. Quantas equipes serão?', { resposta: 7, conta: '28/4', unidade: 'equipes',
        explicacao: 'Repartir em grupos iguais é uma divisão: 28 ÷ 4 = 7 equipes.' }),

      c('pc-1', P, 'alternativas', 'Calcule o perímetro', 'Um quadrado tem lados de 5 cm. Qual é o perímetro do quadrado?', { alternativas: ['20 cm', '25 cm', '10 cm'], certa: 0,
        explicacao: 'O perímetro é a soma dos lados: 5 + 5 + 5 + 5 = 20 cm.' }),
      c('pc-2', P, 'numero', 'Calcule o perímetro', 'Um retângulo tem lados de 8 cm e 3 cm. Qual é o perímetro do retângulo?', { resposta: 22, conta: '2*(8+3)', unidade: 'cm',
        explicacao: 'O perímetro soma os quatro lados: 8 + 3 + 8 + 3 = 22 cm.' }),
      c('pc-3', P, 'vf', 'Verdadeiro ou falso?', 'O perímetro é a soma das medidas dos lados da figura.', { resposta: true, explicacao: 'Verdadeiro. O perímetro é o contorno da figura: a soma de todos os lados.' }),
      c('pc-4', P, 'aberta', 'Explique', 'Como você calcula o perímetro de um triângulo?', { resposta_esperada: 'Soma as medidas dos três lados do triângulo.',
        explicacao: 'O perímetro de qualquer figura é a soma dos lados. No triângulo, são três lados.' }),
      c('pc-5', P, 'alternativas', 'Descubra o lado', 'O perímetro de um quadrado é 36 cm. Quanto mede cada lado do quadrado?', Object.assign({ alternativas: ['9 cm', '6 cm', '18 cm'], certa: 0,
        explicacao: 'O quadrado tem 4 lados iguais, e o perímetro é a soma deles: cada lado mede 9 cm.' }, fundo)),
      c('pc-6', P, 'numero', 'Calcule o perímetro', 'Um triângulo tem lados de 4 cm, 5 cm e 6 cm. Qual é o perímetro do triângulo?', { resposta: 15, conta: '4+5+6', unidade: 'cm',
        explicacao: 'O perímetro é a soma dos lados: 4 + 5 + 6 = 15 cm.' })
    ]
  };
}

/* O baralho da bancada do mundo da Trilha (_valida_mundo.js): 24 cartas de
 * alternativas (a bancada responde certo ou errado sem depender do tipo), com
 * os mesmos ids, o mesmo assunto e o mesmo nível por carta de antes, para as
 * partidas com semente continuarem iguais. O que mudou é a PERGUNTA, que agora
 * é do assunto da etiqueta: a de Frações soma frações, a de Horas e minutos
 * converte tempo e a de Multiplicação multiplica. */
function baralhoDoMundo() {
  const d = baralhoAna();
  d.baralho.id = 'ana-mundo';
  d.baralho.titulo = 'Frações, horas e multiplicação';
  d.baralho.assuntos = ['Frações', 'Horas e minutos', 'Multiplicação'];
  d.cartas = [];
  for (let i = 1; i <= 24; i++) {
    const a = 2 + (i % 7), b = 3 + (i % 5);
    const assunto = ['Multiplicação', 'Frações', 'Horas e minutos'][i % 3];
    let extra;
    if (assunto === 'Multiplicação') {
      extra = { enunciado: 'Quanto é ' + a + ' x ' + b + '?', alternativas: [String(a * b), String(a * b + 1), String(a * b - 2)],
        explicacao: 'Pela tabuada da multiplicação, ' + a + ' × ' + b + ' = ' + (a * b) + '.' };
    } else if (assunto === 'Frações') {
      extra = { enunciado: 'Quanto é ' + a + '/12 + ' + b + '/12?', alternativas: [(a + b) + '/12', (a + b) + '/24', (a + b + 1) + '/12'],
        explicacao: 'Com o mesmo denominador, somam-se os numeradores: ' + a + ' + ' + b + ' = ' + (a + b) + '. A fração é ' + (a + b) + '/12.' };
    } else {
      const min = 60 * a + 5 * b;
      extra = { enunciado: 'Quantos minutos há em ' + a + ' horas e ' + (5 * b) + ' minutos?', alternativas: [String(min), String(100 * a + 5 * b), String(min + 10)],
        explicacao: 'Cada hora tem 60 minutos: ' + a + ' × 60 = ' + (60 * a) + '. Com mais ' + (5 * b) + ' minutos, são ' + min + ' minutos.' };
    }
    d.cartas.push(carta('mu-' + String(i).padStart(2, '0'), assunto, 'alternativas', Object.assign({ comando: 'Escolha', certa: 0, nivel: i % 4 === 2 ? 'aprofundamento' : 'regular' }, extra)));
  }
  return d;
}

/* Os venenos do conferidor: cada baralho tem UM defeito, e o pedaço da
 * mensagem que o conferidor tem de dar (nos dois, o Python e o jogos.js). */
function comDefeito() {
  const base = () => JSON.parse(JSON.stringify(baralhoAna()));
  const lista = [];
  const caso = (nome, mexer, espera, tipo) => { const d = base(); mexer(d); lista.push({ nome, d, espera, tipo: tipo || 'erro' }); };
  caso('travessão', d => { d.cartas[0].dica = 'Some ' + String.fromCharCode(0x2014) + ' depois simplifique.'; }, 'travessão em:');
  caso('meia-risca', d => { d.baralho.titulo = 'Frações ' + String.fromCharCode(0x2013) + ' horas'; }, 'travessão em:');
  caso('nome do aluno na carta', d => { d.cartas[1].enunciado = 'A Ana comeu 1/2 da pizza.'; }, 'fr-02: nome do aluno dentro da carta');
  caso('conta que não bate', d => { d.cartas[1].resposta = '2/3'; }, 'fr-02: conta 5/6-1/3 dá 1/2, resposta diz 2/3');
  caso('negativo antes do 7º ano', d => { d.cartas[1].resposta = '-1/2'; d.cartas[1].conta = '1/3-5/6'; }, 'fr-02: resultado negativo antes do 7º ano');
  caso('duas alternativas com o mesmo valor', d => { d.cartas[0].alternativas = ['3/4', '6/8', '1/3', '2/5']; }, 'fr-01: duas alternativas com o mesmo valor');
  caso('alternativas repetidas', d => { d.cartas[0].alternativas = ['3/4', ' 3/4', '1/3']; }, 'fr-01: alternativas repetidas');
  caso('certa fora da lista', d => { d.cartas[0].certa = 4; }, 'fr-01: certa fora da lista');
  caso('três alternativas a menos', d => { d.cartas[0].alternativas = ['3/4', '1/3']; d.cartas[0].certa = 0; }, 'fr-01: precisa de 3 ou 4 alternativas');
  caso('pares repetidos', d => { d.cartas[4].pares = [['1/2', '0,5'], ['1/4', '0,5'], ['3/4', '0,75']]; }, 'fr-05: texto repetido nos pares');
  caso('pares de menos', d => { d.cartas[4].pares = [['1/2', '0,5'], ['1/4', '0,25']]; }, 'fr-05: pares precisa de 3 a 6 pares de dois');
  caso('abertas demais', d => { d.cartas[3] = Object.assign({}, d.cartas[7], { id: 'fr-04' }); d.cartas[2] = Object.assign({}, d.cartas[7], { id: 'fr-03' }); }, 'abertas demais: 3 de 10');
  caso('prêmio fora', d => { d.cartas[0].premio = 4; }, 'fr-01: prêmio fora de 1 a 3');
  caso('carta já aprovada', d => { d.cartas[0].estado = 'aprovada'; }, 'fr-01: carta nasce para_conferir');
  caso('tipo desconhecido', d => { d.cartas[0].tipo = 'desenho'; }, 'fr-01: tipo desconhecido desenho');
  caso('assunto fora da lista', d => { d.cartas[0].assunto = 'Geometria'; }, 'fr-01: assunto fora da lista do baralho: Geometria');
  caso('figura desconhecida', d => { d.cartas[5].figura = { tipo: 'regua', cm: 3 }; }, 'fr-06: figura desconhecida regua');
  caso('relógio com hora inválida', d => { d.cartas[5].figura = { tipo: 'relogio', h: 13, m: 0 }; }, 'fr-06: relógio com hora inválida');
  caso('termômetro sem graus', d => { d.cartas[6].figura = { tipo: 'termometro' }; }, 'fr-07: termômetro sem graus');
  // J4 (lente A): o valor absurdo é recusado antes de chegar ao desenho
  caso('termômetro fora da faixa', d => { d.cartas[6].figura = { tipo: 'termometro', graus: 1e17 }; }, 'fr-07: termômetro fora de -50 a 150 °C');
  caso('termômetro abaixo da faixa', d => { d.cartas[6].figura = { tipo: 'termometro', graus: -51 }; }, 'fr-07: termômetro fora de -50 a 150 °C');
  caso('aceita ilegível', d => { d.cartas[8].aceita = ['meio']; }, 'fr-09: aceita com valor ilegível meio');
  caso('vf sem booleano', d => { d.cartas[3].resposta = 'true'; }, 'fr-04: vf sem resposta true ou false');
  caso('sem explicação', d => { delete d.cartas[0].explicacao; }, 'fr-01: falta explicacao');
  caso('nível inválido', d => { d.cartas[0].nivel = 'facil'; }, 'fr-01: nível inválido');
  caso('origem inválida', d => { d.cartas[0].origem = 'internet'; }, 'fr-01: origem inválida');
  caso('baralho sem id', d => { delete d.baralho.id; }, 'baralho sem id');
  caso('baralho sem cartas', d => { d.cartas = []; }, 'baralho sem cartas');
  caso('id repetido', d => { d.cartas[1].id = 'fr-01'; }, 'fr-01: id repetido');
  caso('resposta que não é número', d => { d.cartas[1].resposta = 'meio'; }, 'fr-02: resposta não é número');
  caso('conta com divisão por zero', d => { d.cartas[1].conta = '1/0'; }, 'fr-02: conta ilegível:');
  caso('conta com letra', d => { d.cartas[1].conta = '5/6-x'; }, 'fr-02: conta ilegível: caractere não permitido na conta: 5/6-x');
  // os avisos: não recusam, mas são ditos
  caso('número sem conta', d => { delete d.cartas[8].conta; }, 'fr-09: número sem conta (conferir à mão)', 'aviso');
  caso('prêmio 3 sem aprofundamento', d => { d.cartas[0].premio = 3; }, 'fr-01: prêmio 3 sem ser aprofundamento', 'aviso');
  return lista;
}

/* O outro lado: o que o conferidor NÃO pode recusar. Campo a mais na carta e
 * no baralho; negativo no 8º ano; frações diferentes nas alternativas; a
 * vírgula decimal; o Médio contado depois do 9º. */
function semDefeito() {
  const base = () => JSON.parse(JSON.stringify(baralhoAna()));
  const lista = [];
  const caso = (nome, mexer) => { const d = base(); mexer(d); lista.push({ nome, d }); };
  caso('campo a mais na carta e no baralho', d => { d.cartas[0].cor = 'azul'; d.baralho.versao_do_gerador = 7; });
  caso('negativo no 8º ano', d => { d.baralho.ano = '8º ano EF'; d.cartas[1].resposta = '-1/2'; d.cartas[1].conta = '1/3-5/6'; });
  caso('negativo no Médio', d => { d.baralho.ano = '1º ano EM'; d.cartas[1].resposta = '-1/2'; d.cartas[1].conta = '1/3-5/6'; });
  caso('frações diferentes nas alternativas', d => { d.cartas[0].alternativas = ['1/2', '1/3', '2/3', '3/2']; });
  caso('vírgula decimal na resposta e na conta', d => { d.cartas[1].resposta = '0,5'; d.cartas[1].conta = '2,5/5'; });
  caso('sem o para', d => { delete d.baralho.para; });
  return lista;
}

module.exports = { baralhoAna, baralhoLeo, baralhoGrande, baralhoCoerente, baralhoDoMundo, comDefeito, semDefeito, carta };
