/* testa_integridade_pedagogica.js (integridade pedagógica dos jogos), sem navegador
 *
 * Prova o conferidor pedagógico (jogos/confere_pedagogia.js), a amostra da
 * revisão semântica e o que o motor (jogos.js) faz com os assuntos, tudo com
 * baralhos SINTÉTICOS (_jogos_sinteticos.js). Os baralhos de verdade têm nome
 * de aluno no cabeçalho e não entram no repositório.
 *
 *   1. o caso "carta de Frações com Quanto é 8 x 6?": o baralho da bancada que
 *      gerou a evidência (cartas de multiplicação com a etiqueta revezando
 *      entre três assuntos) é recusado, e o mesmo baralho com a etiqueta certa
 *      passa;
 *   2. o baralho coerente passa sem erro e sem suspeita em carta;
 *   3. um defeito por vez no baralho coerente, e a regra que o acusa: gabarito
 *      errado (alternativas, número, verdadeiro ou falso, pares), duas certas,
 *      alternativa repetida, a mesma pergunta em dois assuntos, etiqueta
 *      trocada, carta repetida, assunto sem carta, explicação que contradiz;
 *   4. o outro lado: o que NÃO pode ser recusado (sinais de conta diferentes,
 *      o mesmo número com unidade diferente, a mesma pergunta no mesmo
 *      assunto, a conta dentro de um problema com texto);
 *   5. o motor: todo assunto do baralho tem casa (5 e 7 assuntos), sai em
 *      partidas simuladas com semente, e a casa de assunto dá carta do assunto
 *      dela enquanto houver;
 *   6. a amostra: a mesma semente dá a mesma amostra em qualquer ordem de
 *      arquivo, outra semente dá outra, toda carta com suspeita entra, todo
 *      assunto entra, e a folha de revisão não leva o nome do aluno;
 *   7. o índice de assuntos do NW (banco/topicos) é lido, e a sugestão de
 *      assunto parecido só devolve id que existe lá;
 *   8. a linha de comando: sai 1 com erro e 0 sem.
 *
 * Venenos (a prova TEM de ver o defeito, e passa dizendo que viu). No
 * conferidor pedagógico:
 *   --envenenado-gabarito-cego         não compara a conta com a alternativa certa;
 *   --envenenado-duas-certas-cego      não vê a outra alternativa que dá a conta;
 *   --envenenado-mesma-pergunta-cega   não vê a mesma pergunta em dois assuntos;
 *   --envenenado-alternativa-so-exata  só o texto exato conta como repetida;
 *   --envenenado-etiqueta-cega         nunca desconfia da etiqueta;
 *   --envenenado-recusa-unidade        (o outro lado) "60 minutos" e "60 segundos" viram o mesmo valor;
 *   --envenenado-recusa-sinais         (o outro lado) "9 ÷ 6" e "9 + 6" viram a mesma alternativa;
 *   --envenenado-molde-sem-sinal       (o outro lado) "8 + 6" e "8 × 6" viram a mesma pergunta;
 *   --envenenado-milhar-decimal        (o outro lado) "1.250" é lido como 1,25;
 *   --envenenado-conta-ignora-comando  (o outro lado) "17 ÷ 5" com o comando "Qual é o resto?" é cobrado como 17/5;
 *   --envenenado-amostra-sem-semente   a amostra ignora a semente;
 *   --envenenado-amostra-esquece-suspeita a carta com suspeita não entra na amostra.
 * No motor:
 *   --envenenado-so-quatro-assuntos    só os 4 primeiros assuntos têm casa;
 *   --envenenado-casa-sem-carta        o assunto sem carta na partida ganha casa;
 *   --envenenado-duelo-come-vaga       com duelo e mais de 4 assuntos, a casa segue a vaga e um assunto fica sem casa;
 *   --envenenado-legenda-so-quatro     a legenda só diz os 4 primeiros assuntos;
 *   --envenenado-casa-ignora-assunto   a casa de assunto dá a primeira carta do monte.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const RAIZ = path.join(__dirname, '..');
const S = require('./_jogos_sinteticos.js');

const ARQ_P = path.join(RAIZ, 'jogos', 'confere_pedagogia.js'), ARQ_J = path.join(RAIZ, 'jogos.js');
const VENENOS = {
  '--envenenado-gabarito-cego': [ARQ_P, "if (vals[c.certa] !== null && vals[c.certa] !== conta) erro('gabarito'", "if (false) erro('gabarito'"],
  '--envenenado-duas-certas-cego': [ARQ_P, 'if (i !== c.certa && vals[i] === conta && vals[c.certa] === conta)', 'if (false)'],
  '--envenenado-mesma-pergunta-cega': [ARQ_P, "if (nomes.length > 1) erro('mesma_pergunta'", "if (false) erro('mesma_pergunta'"],
  '--envenenado-alternativa-so-exata': [ARQ_P, 'const planos = alts.map(planoComSinais), vistos = Object.create(null);', 'const planos = alts.map(String), vistos = Object.create(null);'],
  '--envenenado-etiqueta-cega': [ARQ_P, 'function pareceDeOutro(p) { return ', 'function pareceDeOutro(p) { return false && '],
  '--envenenado-recusa-unidade': [ARQ_P, 'const puro = t => { const v = valorDaConta(String(t)); return v !== null ? v : valorBr(String(t)); };',
    'const puro = t => { const v = valorDaConta(String(t)); return v !== null ? v : valorSolto(String(t)); };'],
  '--envenenado-recusa-sinais': [ARQ_P, 'const planos = alts.map(planoComSinais), vistos = Object.create(null);', 'const planos = alts.map(plano), vistos = Object.create(null);'],
  '--envenenado-molde-sem-sinal': [ARQ_P, "  return planoComSinais(semMilhar(String(s === undefined", "  return plano(semMilhar(String(s === undefined"],
  '--envenenado-milhar-decimal': [ARQ_P, 'function semMilhar(t) { return String(t).replace(', 'function semMilhar(t) { return String(t); String(t).replace('],
  '--envenenado-conta-ignora-comando': [ARQ_P, "  else if (typeof comando === 'string' && comando.trim() && !COMANDO_DE_CONTA.test(comando.trim())) return null;", ''],
  '--envenenado-amostra-sem-semente': [ARQ_P, 'const sorteio = gerador(semente);', "const sorteio = gerador('fixa');"],
  '--envenenado-amostra-esquece-suspeita': [ARQ_P, 'r.erros.concat(r.suspeitas).forEach(a => { if (a.carta !== null', '[].forEach(a => { if (a.carta !== null'],
  '--envenenado-so-quatro-assuntos': [ARQ_J, 'var daVez = comCarta.length ? comCarta : assuntos.map(function (_, i) { return i; });',
    'var daVez = assuntos.slice(0, 4).map(function (_, i) { return i; });'],
  '--envenenado-casa-sem-carta': [ARQ_J, 'var daVez = comCarta.length ? comCarta : assuntos.map(function (_, i) { return i; });',
    'var daVez = assuntos.map(function (_, i) { return i; });'],
  '--envenenado-duelo-come-vaga': [ARQ_J, 'daVez[(daVez.length > CORES_DE_ASSUNTO ? ordem : c.vaga) % daVez.length]', 'daVez[c.vaga % daVez.length]'],
  '--envenenado-legenda-so-quatro': [ARQ_J, "if (vistos['a' + i] && nome) cores[i % CORES_DE_ASSUNTO].push(nome);", 'if (i < CORES_DE_ASSUNTO && nome) cores[i].push(nome);'],
  '--envenenado-casa-ignora-assunto': [ARQ_J, 'escolhida = achar(function (x) { return info(x).a === casa.assunto; });', 'escolhida = undefined;']
};
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);
if (desconhecidos.length) { console.error('veneno desconhecido: ' + desconhecidos.join(', ')); process.exit(2); }
const MODO = process.argv.filter(a => VENENOS[a])[0] || null;

/* Carrega um módulo do repositório pelo TEXTO, com a troca do veneno quando
 * ele é o alvo. O conferidor pedagógico recebe o motor que a prova carregou
 * (o envenenado, se for o caso), e não o do disco. */
function fonte(arq) {
  let codigo = fs.readFileSync(arq, 'utf8');
  if (MODO && VENENOS[MODO][0] === arq) {
    const de = VENENOS[MODO][1], para = VENENOS[MODO][2];
    if (codigo.split(de).length !== 2) { console.error('o veneno ' + MODO + ' não achou o trecho (uma vez só) em ' + path.basename(arq)); process.exit(2); }
    codigo = codigo.replace(de, () => para);
  }
  return codigo;
}
function carregarMotor() {
  const m = { exports: {} };
  new Function('module', 'exports', fonte(ARQ_J))(m, m.exports);
  return m.exports;
}
const J = carregarMotor();
function carregarConferidor() {
  const m = { exports: {} };
  const pedir = alvo => (path.basename(String(alvo)) === 'jogos.js' ? J : require(alvo));
  const semMain = { main: null };
  new Function('require', 'module', 'exports', '__dirname', '__filename', fonte(ARQ_P))(Object.assign(pedir, semMain), m, m.exports, path.dirname(ARQ_P), ARQ_P);
  return m.exports;
}
const P = carregarConferidor();
const Sim = require('./_simula_casa_carta.js');

let passes = 0, falhas = 0;
const vistos = [];
/* A propriedade. Com `veneno`, é ela quem tem de cair quando aquele veneno
 * está ligado; nesse modo, cair é passar ("viu o veneno"). */
function prop(nome, ok, veneno) {
  const alvo = !!MODO && [].concat(veneno || []).indexOf(MODO) >= 0;
  if (alvo) {
    if (!ok) { vistos.push(MODO); passes++; console.log('  OK    (viu o veneno) ' + nome); }
    else { falhas++; console.log('  FALHA (não viu o veneno ' + MODO + ') ' + nome); }
    return;
  }
  if (ok) { passes++; console.log('  OK    ' + nome); } else { falhas++; console.log('  FALHA ' + nome); }
}
const regras = (r, onde) => r[onde || 'erros'].map(a => a.regra + (a.carta ? ':' + a.carta : ''));
const tem = (r, regra, carta, onde) => r[onde || 'erros'].some(a => a.regra === regra && (carta === undefined || a.carta === carta));
const copia = x => JSON.parse(JSON.stringify(x));
const bom = () => S.baralhoCoerente();
const carta = (d, id) => d.cartas.filter(c => c.id === id)[0];
const mexido = f => { const d = bom(); f(d); return P.conferir(d); };

// ==================================================================== 1. o caso
console.log('1. o caso: carta de Frações com "Quanto é 8 x 6?"');
/* O baralho da bancada que gerou a evidência (_teste/_valida_mundo.js, PR
 * #267), montado com as mesmas linhas de lá: 24 multiplicações, com a
 * etiqueta revezando entre três assuntos. A carta mu-13 é a da evidência. */
function baralhoDaBancada(etiqueta) {
  const d = S.baralhoAna();
  d.baralho.id = 'ana-mundo';
  d.baralho.titulo = 'Frações, horas e multiplicação';
  d.baralho.assuntos = ['Frações', 'Horas e minutos', 'Multiplicação'];
  d.cartas = [];
  for (let i = 1; i <= 24; i++) {
    const a = 2 + (i % 7), b = 3 + (i % 5);
    d.cartas.push(S.carta('mu-' + String(i).padStart(2, '0'), etiqueta(i), 'alternativas',
      { comando: 'Escolha', enunciado: 'Quanto é ' + a + ' x ' + b + '?', alternativas: [String(a * b), String(a * b + 1), String(a * b - 2)], certa: 0, nivel: i % 4 === 2 ? 'aprofundamento' : 'regular' }));
  }
  return d;
}
const daBancada = baralhoDaBancada(i => ['Multiplicação', 'Frações', 'Horas e minutos'][i % 3]);
const rBancada = P.conferir(daBancada);
prop('o baralho da bancada passa no conferidor do formato (por isso ninguém viu)', J.conferirBaralho(daBancada).erros.length === 0);
prop('nele, a carta mu-13 tem a etiqueta Frações e a pergunta "Quanto é 8 x 6?" (a da evidência)',
  daBancada.cartas.filter(c => c.id === 'mu-13').map(c => c.assunto + '|' + c.enunciado).join() === 'Frações|Quanto é 8 x 6?');
prop('as 24 cartas são multiplicações, e só 8 têm a etiqueta Multiplicação (8 dizem Frações e 8 dizem Horas e minutos)',
  ['Multiplicação', 'Frações', 'Horas e minutos'].map(a => daBancada.cartas.filter(c => c.assunto === a && /^Quanto é \d+ x \d+\?$/.test(c.enunciado)).length).join() === '8,8,8');
prop('o conferidor pedagógico recusa: a mesma pergunta em Frações, Horas e minutos e Multiplicação',
  rBancada.erros.some(a => a.regra === 'mesma_pergunta' && /Frações/.test(a.texto) && /Horas e minutos/.test(a.texto) && /Multiplicação/.test(a.texto)),
  '--envenenado-mesma-pergunta-cega');
prop('com a etiqueta certa (tudo Multiplicação), o mesmo baralho não tem esse erro', !tem(P.conferir(baralhoDaBancada(() => 'Multiplicação')), 'mesma_pergunta'));
prop('no baralho coerente, "Quanto é 8 x 6?" está em Multiplicação', bom().cartas.filter(c => c.enunciado === 'Quanto é 8 x 6?').map(c => c.assunto).join() === 'Multiplicação');
/* O baralho que a bancada usa HOJE: o mesmo id, assunto e nível por carta (as
 * partidas com semente não mudam), e a pergunta do assunto da etiqueta. */
const doMundo = S.baralhoDoMundo(), rMundo = P.conferir(doMundo);
prop('o baralho da bancada de hoje (baralhoDoMundo) passa nos dois conferidores, sem erro e sem suspeita',
  J.conferirBaralho(doMundo).erros.length === 0 && rMundo.erros.length === 0 && rMundo.suspeitas.length === 0);
prop('nele, cada carta tem o id, o assunto e o nível da carta de antes',
  doMundo.cartas.map(c => [c.id, c.assunto, c.nivel].join()).join(';') === daBancada.cartas.map(c => [c.id, c.assunto, c.nivel].join()).join(';'));
prop('nele, a mu-13 continua de Frações e agora soma frações; e toda multiplicação tem a etiqueta Multiplicação',
  doMundo.cartas.filter(c => c.id === 'mu-13').map(c => c.assunto + '|' + c.enunciado).join() === 'Frações|Quanto é 8/12 + 6/12?' &&
  doMundo.cartas.filter(c => / x /.test(c.enunciado)).every(c => c.assunto === 'Multiplicação'));
prop('a bancada (_valida_mundo.js) monta o baralho por S.baralhoDoMundo(), e não tem mais a etiqueta revezando',
  (() => {
    const arq = path.join(__dirname, '_valida_mundo.js');
    if (!fs.existsSync(arq)) return false;
    // sem os comentários (de linha e de bloco): o que sobra é o código
    const codigo = fs.readFileSync(arq, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(l => l.replace(/\r$/, '').replace(/^\s*\/\/.*$/, ''));
    const uma = alvo => codigo.filter(l => l === alvo).length === 1;
    return uma('function baralho() { return S.baralhoDoMundo(); }') && uma('const BAR = baralho();') &&
      codigo.filter(l => /\bBAR\s*=[^=]/.test(l)).length === 1 && !codigo.some(l => /\]\[i % 3\]|S\.carta\(/.test(l));
  })());

// ==================================================================== 2. o baralho bom
console.log('2. o baralho coerente passa');
const rBom = P.conferir(bom(), { banco: P.lerBanco() });
prop('o conferidor do formato aceita o baralho coerente', J.conferirBaralho(bom()).erros.length === 0);
prop('sem erro nenhum (' + regras(rBom).join(', ') + ')', rBom.erros.length === 0, ['--envenenado-recusa-unidade', '--envenenado-molde-sem-sinal']);
prop('sem suspeita em carta nenhuma (' + regras(rBom, 'suspeitas').join(', ') + ')', rBom.suspeitas.filter(a => a.carta).length === 0);
prop('a única suspeita é do baralho: mais assuntos (5) que cores de casa (4)', regras(rBom, 'suspeitas').join() === 'mais_assuntos_que_cores');

// ==================================================================== 3. um defeito por vez
console.log('3. um defeito por vez, e a regra que o acusa');
prop('gabarito errado em alternativas (8 x 6 marcado 49)', tem(mexido(d => { carta(d, 'mc-1').certa = 1; }), 'gabarito', 'mc-1'), '--envenenado-gabarito-cego');
prop('gabarito errado em número (7 x 9 com resposta 64 e a conta 8*8, que o conferidor do formato aceita)',
  (() => { const d = bom(); Object.assign(carta(d, 'mc-2'), { resposta: 64, conta: '8*8', explicacao: 'Dá 64.' }); return J.conferirBaralho(d).erros.length === 0 && tem(P.conferir(d), 'gabarito', 'mc-2'); })());
prop('gabarito errado em verdadeiro ou falso (6 x 7 = 42 marcado falso), e a explicação que diz o contrário',
  (() => { const r = mexido(d => { carta(d, 'mc-3').resposta = false; }); return tem(r, 'gabarito', 'mc-3') && tem(r, 'explicacao', 'mc-3'); })());
prop('gabarito errado em pares (7 x 8 ligado a 54)', tem(mexido(d => { carta(d, 'mc-4').pares[2] = ['7 x 8', '54']; }), 'gabarito', 'mc-4'));
prop('duas certas: "48" e "48 unidades" (o conferidor do formato não vê)',
  (() => { const d = bom(); carta(d, 'mc-1').alternativas = ['48', '49', '48 unidades']; return J.conferirBaralho(d).erros.length === 0 && tem(P.conferir(d), 'duas_certas', 'mc-1'); })(),
  '--envenenado-duas-certas-cego');
prop('duas certas em pares: dois versos com o mesmo valor (0,5 e 0,50)',
  tem(mexido(d => { carta(d, 'fc-4').pares = [['1/2', '0,5'], ['2/4', '0,50'], ['3/4', '0,75']]; }), 'duas_certas', 'fc-4'));
prop('alternativa repetida sem contar maiúscula e ponto ("20 cm" e "20 CM."), que o conferidor do formato aceita',
  (() => { const d = bom(); carta(d, 'pc-1').alternativas = ['20 cm', '20 CM.', '10 cm']; return J.conferirBaralho(d).erros.length === 0 && tem(P.conferir(d), 'alternativa_repetida', 'pc-1'); })(),
  ['--envenenado-alternativa-so-exata', '--envenenado-recusa-sinais']);
prop('pergunta fora do assunto: uma multiplicação com a etiqueta Frações',
  tem(mexido(d => { d.cartas.push(S.carta('fc-7', 'Frações', 'alternativas', { comando: 'Calcule', enunciado: 'Quanto é 9 x 4?', alternativas: ['36', '35', '13'], certa: 0, explicacao: 'Dá 36.' })); }), 'mesma_pergunta'),
  '--envenenado-mesma-pergunta-cega');
const trocada = (() => { const d = bom(); carta(d, 'fc-1').assunto = 'Perímetro'; carta(d, 'pc-2').assunto = 'Frações'; return P.conferir(d); })();
prop('etiqueta trocada entre uma carta de Frações e uma de Perímetro: a de Perímetro vira suspeita', tem(trocada, 'outro_assunto', 'pc-2', 'suspeitas'), '--envenenado-etiqueta-cega');
prop('carta repetida (a mesma pergunta e a mesma resposta com outro id)', tem(mexido(d => { d.cartas.push(Object.assign(copia(carta(d, 'mc-2')), { id: 'mc-2b' })); }), 'carta_repetida', 'mc-2b'));
prop('assunto do baralho sem nenhuma carta', tem(mexido(d => { d.baralho.assuntos.push('Área'); }), 'assunto_vazio'));
prop('explicação que termina no valor de uma alternativa errada vira suspeita (e não erro: a que mostra o caminho termina num número do enunciado)',
  (() => { const r = mexido(d => { carta(d, 'dc-1').explicacao = 'A divisão 56 ÷ 7 dá 9.'; }); return tem(r, 'explicacao_outra_alternativa', 'dc-1', 'suspeitas') && !tem(r, 'explicacao', 'dc-1'); })());
prop('explicação de número que não cita a resposta vira suspeita; a que cita, não',
  tem(mexido(d => { carta(d, 'mc-2').explicacao = 'É só olhar a tabuada.'; }), 'explicacao_sem_resposta', 'mc-2', 'suspeitas') && !tem(rBom, 'explicacao_sem_resposta', undefined, 'suspeitas'));
prop('a conta solta fora do assunto: "9 x 4" com o comando Calcule em Frações, igual à "7 x 9" de Multiplicação',
  tem(mexido(d => {
    Object.assign(carta(d, 'mc-2'), { enunciado: '7 x 9' });
    d.cartas.push(S.carta('fc-7', 'Frações', 'numero', { comando: 'Calcule', enunciado: '9 x 4', resposta: 36, conta: '9*4', explicacao: 'Dá 36.' }));
  }), 'mesma_pergunta'), '--envenenado-mesma-pergunta-cega');
prop('o que o conferidor do formato recusa vira erro "conferidor" (e para aí)', regras(mexido(d => { delete carta(d, 'mc-1').explicacao; })).join() === 'conferidor');
prop('suspeitas: certa bem mais longa, alternativa coringa, assunto com poucas cartas e baralho sem desafio',
  (() => {
    const r = mexido(d => {
      carta(d, 'pc-1').alternativas = ['20 cm, porque o perímetro soma os quatro lados', '25 cm', '10 cm'];
      carta(d, 'pc-5').alternativas = ['9 cm', '6 cm', 'Nenhuma das anteriores'];
      d.cartas = d.cartas.filter(c => c.assunto !== 'Divisão' || c.id === 'dc-1').map(c => Object.assign(c, c.nivel === 'aprofundamento' ? { nivel: 'regular', premio: 2 } : {}));
    });
    return tem(r, 'certa_entregue', 'pc-1', 'suspeitas') && tem(r, 'alternativa_coringa', 'pc-5', 'suspeitas') && tem(r, 'poucas_cartas', undefined, 'suspeitas') && tem(r, 'sem_desafio', undefined, 'suspeitas');
  })());

// ==================================================================== 4. o outro lado
console.log('4. o que não pode ser recusado');
/* O veneno que suja o próprio baralho coerente: toda propriedade que parte
 * dele limpo cai junto, e cair é ver o veneno. */
const SUJAM_O_BOM = ['--envenenado-molde-sem-sinal'];
const propDoBom = (nome, ok, veneno) => prop(nome, ok, SUJAM_O_BOM.concat(veneno || []));
const semErro = f => { const d = bom(); f(d); const r = P.conferir(d); return r.erros.length === 0 ? true : (console.log('        ' + regras(r).join(', ')), false); };
propDoBom('alternativas que só mudam o sinal da conta ("9 ÷ 6", "9 + 6", "9 × 6", "9 - 6")',
  semErro(d => { d.cartas = d.cartas.filter(c => c.id !== 'hc-4'); d.cartas.push(S.carta('dc-7', 'Divisão', 'alternativas', { comando: 'Qual conta desfaz?', enunciado: 'Um número dividido por 6 deu 9. Qual conta descobre esse número?',
    alternativas: ['9 ÷ 6', '9 + 6', '9 × 6', '9 - 6'], certa: 2, explicacao: 'A multiplicação desfaz a divisão: 9 × 6 = 54.' })); }), '--envenenado-recusa-sinais');
prop('pares com o mesmo número e unidade diferente (60 minutos e 60 segundos; 1 hora, 1 minuto e 1 dia)',
  (() => { const d = bom(); d.cartas = d.cartas.filter(c => c.assunto === 'Horas e minutos'); d.baralho.assuntos = ['Horas e minutos']; return !tem(P.conferir(d), 'duas_certas'); })(), '--envenenado-recusa-unidade');
/* O baralho das quatro operações: a mesma moldura, sinais diferentes. */
const quatro = (() => {
  const ops = [['Adição', '+', (a, b) => a + b], ['Subtração', '-', (a, b) => a - b], ['Multiplicação', '×', (a, b) => a * b], ['Divisão', '÷', (a, b) => a]];
  const cartas = [];
  ops.forEach((o, k) => { for (let j = 0; j < 6; j++) {
    const b = 2 + j, a = o[1] === '÷' ? b * (3 + j) : 9 + j, r = o[1] === '÷' ? 3 + j : o[2](a, b);
    cartas.push(S.carta('q' + k + '-' + j, o[0], 'alternativas', { comando: 'Calcule', enunciado: 'Quanto é ' + a + ' ' + o[1] + ' ' + b + '?', alternativas: [String(r), String(r + 1), String(r + 3)], certa: 0,
      nivel: j === 0 ? 'aprofundamento' : 'regular', explicacao: 'A conta ' + a + ' ' + o[1] + ' ' + b + ' dá ' + r + '.' }));
  } });
  return { formato: 1, baralho: { id: 'quatro-operacoes', titulo: 'As quatro operações', materia: 'Matemática', ano: '3º ano EF', nivel: 'regular', assuntos: ops.map(o => o[0]) }, cartas };
})();
prop('o baralho das quatro operações ("Quanto é 9 + 2?", "9 - 2", "9 × 2", "6 ÷ 2") passa sem erro e sem suspeita (' + regras(P.conferir(quatro)).join(', ').slice(0, 80) + ')',
  J.conferirBaralho(quatro).erros.length === 0 && P.conferir(quatro).erros.length === 0 && P.conferir(quatro).suspeitas.length === 0, '--envenenado-molde-sem-sinal');
prop('somar frações e somar inteiros não são a mesma pergunta ("1/2 + 1/4" em Frações e "3 + 4" em Adição)',
  P.molde('1/2 + 1/4') !== P.molde('3 + 4') && P.molde('Quanto é 8 x 6?') === P.molde('Quanto é 12 × 25?') && P.molde('Quanto é 8 x 6?') !== P.molde('Quanto é 8 + 6?'), '--envenenado-molde-sem-sinal');
const novaCarta = (extra, f) => semErro(d => { d.cartas = d.cartas.filter(c => c.id !== 'hc-4'); d.cartas.push(S.carta('nv-1', 'Multiplicação', 'alternativas', Object.assign({ comando: 'Calcule', certa: 0, explicacao: 'Com a conta feita.' }, extra))); if (f) f(d); });
propDoBom('ponto de milhar: "Quanto é 1.250 + 250?" com a certa "1.500"; e as afirmações "1.500 + 500 = 2.000" e "1.200 é maior que 999."',
  novaCarta({ enunciado: 'Quanto é 1.250 + 250?', alternativas: ['1.500', '1.400', '1.550'] }) &&
  [P.verdadeDaAfirmacao('1.500 + 500 = 2.000'), P.verdadeDaAfirmacao('1.200 é maior que 999.'), P.contaDoEnunciado('Quanto é 1.250 + 250?'), P.valorSolto('2.700 litros'), P.valorSolto('0,5')].join() === 'true,true,1500,2700,1/2',
  '--envenenado-milhar-decimal');
propDoBom('o comando manda: "17 ÷ 5" com "Qual é o resto da divisão?" e a certa 2; "3/4" com "Como se lê esta fração?"; "1/4" com "Qual é o dobro?"',
  novaCarta({ comando: 'Qual é o resto da divisão?', enunciado: '17 ÷ 5', alternativas: ['2', '3', '5'] }) &&
  novaCarta({ comando: 'Como se lê esta fração?', enunciado: '3/4', alternativas: ['três quartos', 'quatro terços', 'três quatros'] }) &&
  novaCarta({ comando: 'Qual é o dobro?', enunciado: '1/4', alternativas: ['1/2', '1/8', '2/8'] }), '--envenenado-conta-ignora-comando');
propDoBom('o comando que manda calcular é o verbo sozinho: "Calcule o resto da divisão", "Escolha o dobro da fração" e "Resolva e arredonde" não cobram o valor da conta',
  novaCarta({ assunto: 'Divisão', comando: 'Calcule o resto da divisão', enunciado: '17 ÷ 5', alternativas: ['2', '3', '5'] }) &&
  novaCarta({ assunto: 'Frações', comando: 'Escolha o dobro da fração', enunciado: '1/4', alternativas: ['1/2', '1/8', '2/8'] }) &&
  novaCarta({ assunto: 'Divisão', comando: 'Resolva e arredonde para a dezena', enunciado: '38 + 43', alternativas: ['80', '81', '90'] }), '--envenenado-conta-ignora-comando');
prop('e o verbo sozinho cobra: "Quanto é?", "Quanto dá?", "Qual é o resultado?", "Some" e "Calcule" com "9 x 7" e a certa 64 são erro; "Quanto é 45:5?" com a certa 8 também',
  ['Quanto é?', 'Quanto dá?', 'Qual é o resultado?', 'Multiplique', 'Calcule', ''].every(cmd =>
    tem(mexido(d => { Object.assign(carta(d, 'mc-1'), { comando: cmd || undefined, enunciado: '9 x 7', alternativas: ['64', '63', '16'] }); if (!cmd) carta(d, 'mc-1').comando = 'Calcule'; }), 'gabarito', 'mc-1')) &&
  [P.contaDoEnunciado('9 x 7', 'Quanto é?'), P.contaDoEnunciado('9 x 7', 'Quanto dá?'), P.contaDoEnunciado('9 x 7', 'Some'), P.contaDoEnunciado('9 x 7', 'Qual é o dobro?'),
    P.contaDoEnunciado('Quanto é 45:5?'), P.contaDoEnunciado('9:30 + 0:45')].join() === '63,63,63,,9,', ['--envenenado-gabarito-cego', '--envenenado-conta-ignora-comando']);
prop('somar decimais não é a mesma pergunta que somar inteiros ("Quanto é 12 + 9?" e "Quanto é 0,5 + 0,25?"); o milhar é inteiro',
  P.molde('Quanto é 12 + 9?') !== P.molde('Quanto é 0,5 + 0,25?') && P.molde('Quanto é 1.250 + 250?') === P.molde('Quanto é 12 + 9?'), '--envenenado-milhar-decimal');
propDoBom('a certa que não é um número só não é acusada: "3 e sobram 2", "1 1/2", "Quarenta e oito"; e a hora "9:30 + 0:45" não é conta',
  novaCarta({ assunto: 'Divisão', enunciado: 'Quanto é 17 ÷ 5?', alternativas: ['3 e sobram 2', '2 e sobram 3', '3 e sobra 1'] }) &&
  novaCarta({ assunto: 'Frações', enunciado: '3/4 + 3/4', alternativas: ['1 1/2', '6/8', '3/8'] }) &&
  novaCarta({ enunciado: 'Quanto é 6 x 8?', alternativas: ['Quarenta e oito', 'Quarenta e seis', 'Cinquenta e seis'] }) &&
  novaCarta({ enunciado: '9:30 + 0:45', alternativas: ['10:15', '9:75', '10:05'] }) &&
  [P.valorSolto('3 e sobram 2'), P.valorSolto('1 1/2'), P.valorSolto('15h20'), P.valorSolto('48 balas'), P.valorSolto('R$ 6'), P.valorDaConta('9:30 + 0:45'), P.valorDaConta('45 : 5')].join() === ',,,48,6,,9');
propDoBom('pares que não são conta: a hora "1:30" com "90 minutos" e a data "12/10" com "10"',
  semErro(d => { carta(d, 'hc-4').pares = [['1:30', '90 minutos'], ['12/10', '10'], ['2:00', '120 minutos']]; }));
propDoBom('a explicação que mostra o caminho ("O dobro é duas vezes: 2 × 15.") não é erro',
  novaCarta({ comando: 'Escolha', enunciado: 'Qual é o dobro de 15?', alternativas: ['30', '15', '45'], explicacao: 'O dobro é duas vezes: 2 × 15.' }));
prop('4 assuntos não levantam "mais assuntos que cores"; 15 levantam "mais assuntos que casas"',
  !tem(P.conferir(quatro), 'mais_assuntos_que_cores', undefined, 'suspeitas') &&
  tem(P.conferir((() => { const d = bom(); for (let i = 0; i < 10; i++) { d.baralho.assuntos.push('Extra ' + i); d.cartas.push(S.carta('ex-' + i, 'Extra ' + i, 'vf', { comando: 'Verdadeiro ou falso?', enunciado: 'A afirmação extra de letra ' + 'abcdefghij'[i] + ' vale.', resposta: true })); } return d; })()), 'mais_assuntos_que_casas', undefined, 'suspeitas'));
/* Nunca lança: o que o conferidor do formato ACEITA e derrubava uma regra. */
const semLancar = d => { try { const r = P.conferir(d); return Array.isArray(r.erros) && Array.isArray(r.suspeitas); } catch (e) { return false; } };
prop('nunca lança: `assuntos` em texto (o conferidor do formato aceita) vira o erro "conferidor"',
  (() => { const d = bom(); d.baralho.assuntos = 'Frações Horas e minutos Multiplicação Divisão Perímetro'; return J.conferirBaralho(d).erros.length === 0 && semLancar(d) && regras(P.conferir(d)).join() === 'conferidor'; })());
prop('nunca lança: assunto chamado "constructor", "toString" ou "__proto__"; alternativa "constructor"; baralho que não é objeto',
  ['constructor', 'toString', '__proto__'].every(nome => { const d = bom(); d.baralho.assuntos[0] = nome; d.cartas.forEach(c => { if (c.assunto === 'Frações') c.assunto = nome; }); return semLancar(d) && !tem(P.conferir(d), 'conferidor'); }) &&
  (() => { const d = bom(); carta(d, 'pc-1').alternativas = ['20 cm', 'constructor', '10 cm']; return semLancar(d) && !tem(P.conferir(d), 'alternativa_repetida'); })() &&
  [undefined, null, 7, 'x', [], { baralho: 1, cartas: 2 }].every(semLancar) && (() => { try { P.amostra([undefined, { baralho: {} }, bom()], 3, 's'); return true; } catch (e) { return false; } })());
prop('texto enorme no enunciado não trava (40 mil espaços em menos de 1 segundo)',
  (() => { const d = bom(); carta(d, 'mc-1').enunciado = 'Quanto é 8' + ' '.repeat(40000) + 'x 6?'; const t0 = Date.now(); P.conferir(d); return Date.now() - t0 < 1000; })());
propDoBom('a mesma pergunta, com outros números, no MESMO assunto', semErro(d => { d.cartas = d.cartas.filter(c => c.id !== 'hc-4'); d.cartas.push(S.carta('mc-7', 'Multiplicação', 'alternativas', { comando: 'Calcule', enunciado: 'Quanto é 9 x 4?',
  alternativas: ['36', '35', '13'], certa: 0, explicacao: 'A multiplicação 9 × 4 dá 36.' })); }));
prop('a conta dentro de um problema com texto não é lida como conta pura', [P.contaDoEnunciado('Uma caixa tem 12 lápis. Quantos lápis há em 25 caixas?'),
  P.contaDoEnunciado('O filme começou às 14h30 e durou 1 hora.'), P.contaDoEnunciado('3/4 é maior que 2/3.')].join() === ',,');
prop('a conta pura é lida com x, ×, ÷, dois-pontos, fração e vírgula', [P.contaDoEnunciado('Quanto é 8 x 6?'), P.contaDoEnunciado('7 × 8 ='), P.contaDoEnunciado('Calcule: 36 ÷ 4'),
  P.contaDoEnunciado('1/2 + 1/4'), P.contaDoEnunciado('(120 - 45) : 5'), P.contaDoEnunciado('0,5 + 1,5')].join() === '48,56,9,3/4,15,2');
prop('a afirmação de conta: igualdade e comparação', [P.verdadeDaAfirmacao('6 x 7 = 42'), P.verdadeDaAfirmacao('6 x 7 = 43'), P.verdadeDaAfirmacao('3/4 é maior que 2/3.'),
  P.verdadeDaAfirmacao('2/4 é igual a 1/2.'), P.verdadeDaAfirmacao('A água do mar é salgada.')].join() === 'true,false,true,true,');
prop('os baralhos sintéticos da Ana e do Leo não têm erro pedagógico', P.conferir(S.baralhoAna()).erros.length === 0 && P.conferir(S.baralhoLeo()).erros.length === 0);

// ==================================================================== 5. o motor
console.log('5. o motor: todo assunto tem casa, e a casa dá carta do assunto dela');
/* Um baralho de k assuntos com n cartas cada (só a forma; o conteúdo não importa aqui). */
function baralhoDeAssuntos(k, n) {
  const assuntos = [];
  for (let a = 0; a < k; a++) assuntos.push('Assunto ' + (a + 1));
  const cartas = [];
  assuntos.forEach((a, i) => { for (let j = 0; j < n; j++) cartas.push(S.carta('a' + i + '-' + j, a, 'vf', { comando: 'Verdadeiro ou falso?', enunciado: 'Afirmação ' + j + ' do assunto ' + (i + 1) + '.', resposta: true, nivel: j === 0 ? 'aprofundamento' : 'regular' })); });
  return { formato: 1, baralho: { id: 'k' + k, titulo: k + ' assuntos', materia: 'Matemática', ano: '5º ano EF', nivel: 'regular', assuntos }, cartas };
}
[4, 5, 7].forEach(k => {
  const d = baralhoDeAssuntos(k, 10);
  const partida = J.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: 'aluno', nome: 'Teste' }], monte: [], cartas: {}, assuntos: d.baralho.assuntos, semente: 'x' });
  const comCasa = {};
  partida.circuito.forEach(c => { if (c.tipo === 'assunto') comCasa[c.assunto] = (comCasa[c.assunto] || 0) + 1; });
  prop(k + ' assuntos: todos têm casa no tabuleiro (' + Object.keys(comCasa).length + ' de ' + k + '), e nenhum tem mais que uma casa a mais que outro',
    Object.keys(comCasa).length === k && Math.max.apply(null, Object.values(comCasa)) - Math.min.apply(null, Object.values(comCasa)) <= 1,
    k > 4 ? '--envenenado-so-quatro-assuntos' : undefined);
  const s = Sim.medir(d, { partidas: 60, semente: 'prova-' + k, motor: J });
  const menor = Math.min.apply(null, d.baralho.assuntos.map(a => s.porAssunto[a] / s.viradas));
  prop(k + ' assuntos, 60 partidas: o assunto que menos sai tem ' + (100 * menor).toFixed(1) + '% das cartas (o mínimo aceito é a metade da parte igual, ' + (50 / k).toFixed(1) + '%)',
    s.viradas > 0 && menor >= 0.5 / k, k > 4 ? '--envenenado-so-quatro-assuntos' : undefined);
  prop(k + ' assuntos: a casa de assunto nunca dá carta de outro assunto enquanto há carta do dela (' + s.casaOutroComCartaNoMonte + ' em ' + s.casasDeAssunto + ' casas)',
    s.casasDeAssunto > 100 && s.casaOutroComCartaNoMonte === 0, '--envenenado-casa-ignora-assunto');
});
/* A aprovação parcial: o baralho tem 7 assuntos na lista, e a partida só tem
 * carta de 4 deles (ela aprovou só esses, ou o aluno já acertou os outros). */
const parcial = baralhoDeAssuntos(7, 10);
parcial.cartas = parcial.cartas.filter(c => ['Assunto 1', 'Assunto 3', 'Assunto 4', 'Assunto 6'].indexOf(c.assunto) >= 0);
const sParcial = Sim.medir(parcial, { partidas: 60, semente: 'parcial', motor: J });
prop('7 assuntos na lista e carta só de 4: nenhuma casa pede assunto sem carta (' + sParcial.casaOutroAssunto + ' cartas de outro assunto em ' + sParcial.casasDeAssunto + ' casas; sem casa: ' + sParcial.semCasa.join(', ') + ')',
  sParcial.casasDeAssunto > 100 && sParcial.casaOutroAssunto === 0 && sParcial.semCasa.join() === 'Assunto 2,Assunto 5,Assunto 7', ['--envenenado-casa-sem-carta', '--envenenado-so-quatro-assuntos', '--envenenado-casa-ignora-assunto']);
prop('sem carta nenhuma informada, todos os assuntos têm casa (a partida montada sem o mapa das cartas)',
  new Set(J.novaPartida({ circuito: true, jogadores: [{ id: 'a', nome: 'A' }], monte: [], assuntos: ['A', 'B', 'C', 'D', 'E'], semente: 'x' }).circuito.filter(c => c.tipo === 'assunto').map(c => c.assunto)).size === 5, '--envenenado-so-quatro-assuntos');
/* Com dois alunos, as casas de duelo ocupam vagas de assunto. */
const doisAlunos = [{ id: 'aluno', nome: 'Teste' }, { id: 'convidado', nome: 'Convidado' }];
const casasPor = (k, duelo, tamanho) => {
  const nomes = []; for (let a = 0; a < k; a++) nomes.push('Assunto ' + (a + 1));
  const e = J.novaPartida({ circuito: true, tamanho: tamanho || 'media', jogadores: duelo ? doisAlunos : doisAlunos.slice(0, 1), monte: [], cartas: {}, assuntos: nomes, semente: 'x', duelo: true });
  const n = {}; e.circuito.forEach(c => { if (c.tipo === 'assunto') n[c.assunto] = (n[c.assunto] || 0) + 1; });
  return { e, n, duelos: e.circuito.filter(c => c.tipo === 'duelo').length };
};
const comDuelo = [5, 6, 7, 8, 11, 12, 13, 14].map(k => { const r = casasPor(k, true); const v = Object.values(r.n); return r.duelos > 0 && v.length === k && Math.max.apply(null, v) - Math.min.apply(null, v) <= 1; });
prop('com duelo (2 alunos), de 5 a 14 assuntos: todos têm casa, e nenhum tem mais que uma casa a mais que outro (' + comDuelo.join() + ')', comDuelo.every(Boolean), ['--envenenado-duelo-come-vaga', '--envenenado-so-quatro-assuntos']);
prop('nos três tamanhos, com e sem duelo, de 1 a 14 assuntos: todo assunto tem casa',
  ['curta', 'media', 'longa'].every(t => [false, true].every(d => { for (let k = 1; k <= 14; k++) if (Object.keys(casasPor(k, d, t).n).length !== k) return false; return true; })),
  ['--envenenado-duelo-come-vaga', '--envenenado-so-quatro-assuntos']);
prop('até 4 assuntos, a casa que não virou duelo pede o mesmo assunto com e sem duelo (a cor do tabuleiro não muda)',
  [1, 2, 3, 4].every(k => { const a = casasPor(k, false).e.circuito, b = casasPor(k, true).e.circuito; return b.every((c, i) => c.tipo !== 'assunto' || c.assunto === a[i].assunto); }));
/* A legenda (app.js) escreve o que Jogos.assuntosDaCor devolve. */
const e7 = casasPor(7, false).e;
prop('a legenda com 7 assuntos: cada cor diz os assuntos que dividem a casa dela',
  JSON.stringify(J.assuntosDaCor(e7)) === JSON.stringify([['Assunto 1', 'Assunto 5'], ['Assunto 2', 'Assunto 6'], ['Assunto 3', 'Assunto 7'], ['Assunto 4']]), ['--envenenado-legenda-so-quatro', '--envenenado-so-quatro-assuntos']);
prop('a legenda da partida guardada antes (7 assuntos na lista, casas só dos 4 primeiros) diz os 4 dela; o assunto sem casa não aparece; sem assunto, nada',
  (() => {
    const antiga = JSON.parse(JSON.stringify(e7)); antiga.circuito.forEach(c => { if (c.tipo === 'assunto') c.assunto = c.assunto % 4; });
    const semCartaDo2 = J.novaPartida({ circuito: true, jogadores: doisAlunos.slice(0, 1), monte: ['x', 'y'], cartas: { x: { assunto: 'A', nivel: 'regular', tipo: 'vf' }, y: { assunto: 'C', nivel: 'regular', tipo: 'vf' } }, assuntos: ['A', 'B', 'C'], semente: 'x' });
    return JSON.stringify(J.assuntosDaCor(antiga)) === JSON.stringify([['Assunto 1'], ['Assunto 2'], ['Assunto 3'], ['Assunto 4']]) &&
      JSON.stringify(J.assuntosDaCor(semCartaDo2)) === JSON.stringify([['A'], [], ['C'], []]) &&
      JSON.stringify(J.assuntosDaCor({ assuntos: [], circuito: e7.circuito })) === JSON.stringify([[], [], [], []]) && JSON.stringify(J.assuntosDaCor(null)) === JSON.stringify([[], [], [], []]);
  })(), ['--envenenado-casa-sem-carta', '--envenenado-legenda-so-quatro', '--envenenado-so-quatro-assuntos']);
prop('a legenda do app usa Jogos.assuntosDaCor (uma chamada, em legendaDoCircuito)',
  (() => {
    const app = fs.readFileSync(path.join(RAIZ, 'app.js'), 'utf8').split('\n').map(l => l.replace(/\r$/, ''));
    const i = app.findIndex(l => /^  function legendaDoCircuito\(e\) \{$/.test(l));
    const corpo = i < 0 ? [] : app.slice(i, i + 14).filter(l => !/^\s*(\/\*|\*|\/\/)/.test(l));
    return corpo.filter(l => l.indexOf('Jogos.assuntosDaCor(e).forEach(') >= 0).length === 1 && !corpo.some(l => /e\.assuntos\[/.test(l));
  })());
/* O que continua acontecendo, e a auditoria mede: quando o assunto da casa
 * ACABA no monte, a casa dá carta de outro assunto (a partida não para). */
const curto = Sim.medir(baralhoDeAssuntos(4, 2), { partidas: 40, semente: 'curto', motor: J, acerto: 1 });
prop('com 2 cartas por assunto, o assunto acaba e a casa dá carta de outro (' + curto.casaOutroAssunto + ' vezes), sempre sem carta do dela disponível',
  curto.casaOutroAssunto > 0 && curto.casaOutroComCartaNoMonte === 0, '--envenenado-casa-ignora-assunto');

// ==================================================================== 6. a amostra
console.log('6. a amostra da revisão semântica');
const comSuspeita = (() => { const d = bom(); d.baralho.id = 'com-suspeita'; carta(d, 'fc-1').assunto = 'Perímetro'; carta(d, 'pc-2').assunto = 'Frações'; return d; })();
const tres = [bom(), comSuspeita, Object.assign(baralhoDeAssuntos(3, 8), {})];
const chaves = l => l.map(i => i.baralho + '/' + i.carta);
const am1 = P.amostra(tres, 20, 'semente-a'), am2 = P.amostra(tres.slice().reverse(), 20, 'semente-a'), am3 = P.amostra(tres, 20, 'semente-b');
prop('a amostra tem o tamanho pedido (20) e nenhuma carta repetida', am1.length === 20 && new Set(chaves(am1)).size === 20);
prop('a mesma semente dá a mesma amostra, com os arquivos em qualquer ordem', chaves(am1).join() === chaves(am2).join());
prop('outra semente dá outra amostra', chaves(am1).join() !== chaves(am3).join(), '--envenenado-amostra-sem-semente');
prop('a carta com suspeita entra sempre, com o motivo', am1.some(i => i.baralho === 'com-suspeita' && i.carta === 'pc-2' && i.porque === 'outro_assunto') &&
  P.amostra(tres, 1, 'qualquer').some(i => i.carta === 'pc-2'), ['--envenenado-amostra-esquece-suspeita', '--envenenado-etiqueta-cega']);
const pares = {};
tres.forEach(d => d.baralho.assuntos.forEach(a => { pares[d.baralho.id + '|' + a] = false; }));
am1.forEach(i => { const d = tres.filter(x => x.baralho.id === i.baralho)[0]; pares[i.baralho + '|' + carta(d, i.carta).assunto] = true; });
prop('todo assunto de todo baralho tem carta na amostra (13 pares, 20 cartas)', Object.keys(pares).length === 13 && Object.keys(pares).every(k => pares[k]));
prop('pedir mais cartas do que existem devolve todas, uma vez cada', P.amostra([bom()], 999, 's').length === 30);
const folha = P.folhaDeRevisao(tres, am1, { banco: P.lerBanco() });
prop('a folha traz cada carta da amostra, com o gabarito, e não leva o `para` do baralho', chaves(am1).every(k => folha.indexOf('## ' + k) >= 0) && /\[CERTA\]/.test(folha) && folha.indexOf('Ninguém Daqui') < 0);
prop('a folha não tem travessão', folha.indexOf(String.fromCharCode(0x2013)) < 0 && folha.indexOf(String.fromCharCode(0x2014)) < 0);

// ==================================================================== 7. o índice do NW
console.log('7. o índice de assuntos do NW (banco/topicos)');
const banco = P.lerBanco();
const idsDoBanco = {};
banco.topicos.forEach(t => { if (t.id) idsDoBanco[t.id] = true; });
prop('o índice é lido (' + banco.topicos.length + ' assuntos, matemática e as outras matérias)', banco.topicos.length > 1000 && banco.topicos.some(t => t.materia === 'matematica') && banco.topicos.some(t => t.materia === 'ciencias'));
const sug = P.topicosParecidos(banco, 'Matemática', 'Frações', 5);
prop('"Frações" em Matemática sugere assuntos de fração do índice, com o id e o ano de lá (' + sug.map(t => t.id).join(', ') + ')',
  sug.length > 0 && sug.every(t => idsDoBanco[t.id] && /fra[cç]/i.test(t.titulo) && typeof t.ano === 'number'));
prop('a matéria "Língua Portuguesa" cai em português; matéria que o índice não tem não sugere nada',
  P.topicosParecidos(banco, 'Língua Portuguesa', 'Tipos de frase', 1).some(t => /^POR/.test(t.id)) && P.topicosParecidos(banco, 'Culinária', 'Bolo', 3).length === 0);

// ==================================================================== 8. a linha de comando
console.log('8. a linha de comando');
if (!MODO) {
  const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'integridade-'));
  try {
    fs.writeFileSync(path.join(TMP, 'bom.json'), JSON.stringify(bom()), 'utf8');
    fs.writeFileSync(path.join(TMP, 'ruim.json'), JSON.stringify(daBancada), 'utf8');
    const roda = args => spawnSync(process.execPath, [ARQ_P].concat(args), { encoding: 'utf8' });
    const rb = roda([path.join(TMP, 'bom.json'), '--amostra', '5', '--semente', 'cli', '--folha', path.join(TMP, 'folha.md')]);
    prop('o baralho coerente sai 0, com a amostra e a folha gravada', rb.status === 0 && /amostra \(5 cartas/.test(rb.stdout) && fs.existsSync(path.join(TMP, 'folha.md')));
    const rr = roda([path.join(TMP, 'ruim.json')]);
    prop('o baralho da bancada sai 1 e diz o erro', rr.status === 1 && /ERRO\s+mesma_pergunta/.test(rr.stdout));
    prop('sem arquivo sai 2', roda([]).status === 2);
  } finally { try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) { /* o temporário fica */ } }
}

// ====================================================================
if (MODO) prop('o veneno ' + MODO + ' foi visto por alguma propriedade', vistos.indexOf(MODO) >= 0);
console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
process.exit(falhas ? 1 : 0);
