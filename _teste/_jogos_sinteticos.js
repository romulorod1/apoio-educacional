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

module.exports = { baralhoAna, baralhoLeo, baralhoGrande, comDefeito, semDefeito, carta };
