/* testa_jogos.js (módulo de jogos, J1), sem navegador
 *
 * O motor puro (jogos.js) com baralhos SINTÉTICOS (_jogos_sinteticos.js):
 *   1. o conferidor é o porte fiel do jogos/confere_baralho.py: os dois rodam
 *      nos mesmos baralhos (os bons, os 32 com um defeito cada e os 6 que não
 *      podem ser recusados) e dão as MESMAS mensagens, erro por erro e aviso
 *      por aviso; e o que o aplicativo exige a mais para gravar;
 *   2. a correção de cada tipo, dos dois lados (o que vale e o que não vale);
 *   3. a aprovação com o hash do conteúdo (a carta que mudou volta a conferir);
 *   4. o monte: só as aprovadas, as três opções, a semente, as alternativas
 *      embaralhadas com o mapa;
 *   5. o histórico; 6. a partida da Trilha; 7. o resumo; 8. o aluno do baralho.
 *   9. (J2) as casas de estrela com a carta surpresa fixa e a última volta.
 *  10. (J3) o boneco (só das listas, o mal formado recusado e o campo a mais
 *      tolerado), o desenho, o sorteio, o registro e o visual pelo ano escolar.
 *
 * Venenos (a prova TEM de ver o defeito, e passa dizendo que viu):
 *   --envenenado-sem-equivalente   o número compara o texto, e 6/8 não vale 3/4;
 *   --envenenado-volta-na-hora     a carta errada volta na rodada seguinte;
 *   --envenenado-hash-fixo         o hash não olha o conteúdo: a carta mudada
 *                                  continua aprovada;
 *   --envenenado-pares-subconjunto os pares aceitam um par a menos;
 *   --envenenado-sem-embaralhar    as alternativas ficam na ordem do baralho;
 *   --envenenado-id-nao-texto      a trava do id volta a olhar só o texto: id 123
 *                                  e ["a/b"] passam (a lente A, A1).
 *   --envenenado-surpresa-sem-efeito (J2) a estrela marca a surpresa, mas nem
 *                                  avança nem dá a carta a mais;
 *   --envenenado-partida-dobra     (J2) a mesma partida entra duas vezes no histórico;
 *   --envenenado-boneco-cor-livre  (J3) o boneco aceita qualquer texto como cor;
 *   --envenenado-visual-nao-segue-ano (J3) todo ano escolar vira o lúdico.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const S = require('./_jogos_sinteticos.js');

const RAIZ = path.join(__dirname, '..');
const FONTE = fs.readFileSync(path.join(RAIZ, 'jogos.js'), 'utf8').replace(/\r\n/g, '\n');
const VENENOS = {
  '--envenenado-sem-equivalente': ["      if (igual(dado, certo)) return { resultado: 'certo' };\n", "      if (igual(dado, certo) && (typeof resposta !== 'string' || resposta.indexOf('/') < 0 || irredutivel(resposta))) return { resultado: 'certo' };\n"],
  '--envenenado-volta-na-hora': ['var VOLTA_EM_RODADAS = 3;', 'var VOLTA_EM_RODADAS = 1;'],
  '--envenenado-hash-fixo': ["    var s = canonico(c);\n    return fnv(s) + fnv('j1|' + s);", "    var s = 'fixo';\n    return fnv(s) + fnv('j1|' + s);"],
  '--envenenado-pares-subconjunto': ["      return { resultado: JSON.stringify(dados) === JSON.stringify(esperados) ? 'certo' : 'errado' };",
    "      return { resultado: dados.every(function (x) { return esperados.indexOf(x) >= 0; }) ? 'certo' : 'errado' };"],
  '--envenenado-sem-embaralhar': ['        item.ordem = embaralhar(idx, aleatorio);', '        item.ordem = idx;'],
  '--envenenado-id-nao-texto': ['    if (!falso(id) && !idBom) erros.push(', "    if (typeof id === 'string' && id && !idBom) erros.push("],
  // J2: a estrela marca a surpresa, mas o efeito não acontece
  '--envenenado-surpresa-sem-efeito': ["        if (tipoSurpresa === 'avanca') { e.posicoes[jog.id] = Math.min(e.casas, e.posicoes[jog.id] + 1); reg.andou = anda + 1; }\n        else maisUma = true;",
    "        if (false) maisUma = true;"],
  // J2: a mesma partida grava duas vezes no histórico
  '--envenenado-partida-dobra': ['    if (feitas.indexOf(partidaId) >= 0) return { historico: antes, jaEstava: true };', '    if (false) return { historico: antes, jaEstava: true };'],
  // J3: o boneco aceita qualquer texto de cor (a cor deixa de vir da paleta)
  '--envenenado-boneco-cor-livre': ["    if (!b.cores.every(function (c) { return naLista(CORES_DA_ROUPA, c); })) return null;",
    "    if (!b.cores.every(function (c) { return typeof c === 'string'; })) return null;"],
  // J3: o visual não segue o ano (todo ano vira lúdico)
  '--envenenado-visual-nao-segue-ano': ["  function visualPadraoDoAno(ano) { return VISUAL_DO_ANO[String(ano || '')] || null; }",
    "  function visualPadraoDoAno(ano) { return VISUAL_DO_ANO[String(ano || '')] ? 'ludico' : null; }"]
};
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);

let passes = 0, falhas = 0;
const vistos = [];
function conf(rotulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (ok) passes++; else falhas++;
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo + (ok ? '' : '  [obtido: ' + JSON.stringify(obtido).slice(0, 400) + ' | esperado: ' + JSON.stringify(esperado).slice(0, 300) + ']'));
  return ok;
}
/* A propriedade que um veneno quebra: no modo dele, ela TEM de falhar. */
function prop(rotulo, ok, venenos) {
  if (MODO && [].concat(venenos || []).indexOf(MODO) >= 0) { if (!ok) vistos.push(MODO); return conf('VENENO visto: ' + rotulo + ', e quebrou', ok, false); }
  return conf(rotulo, ok, true);
}
const secao = t => console.log('\n=== ' + t + ' ===');

secao('0. A prova se confere');
conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
Object.keys(VENENOS).forEach(m => conf('a âncora de ' + m + ' aparece uma vez só no jogos.js', FONTE.split(VENENOS[m][0]).length - 1, 1));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jogos_'));
let codigo = FONTE;
if (MODO) codigo = FONTE.split(VENENOS[MODO][0]).join(VENENOS[MODO][1]);
const CAMINHO = path.join(TMP, 'jogos.js');
fs.writeFileSync(CAMINHO, codigo);
const J = require(CAMINHO);
if (MODO) conf('o jogos.js carregado é o envenenado', codigo !== FONTE, true);
const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
conf('o jogos.js, o conferidor, o publicador, os sintéticos e esta prova não têm travessão',
  ['jogos.js', 'jogos/confere_baralho.py', 'jogos/publicar_baralhos.py', '_teste/_jogos_sinteticos.js', '_teste/testa_jogos.js']
    .map(f => TRAV.test(fs.readFileSync(path.join(RAIZ, f), 'utf8'))), [false, false, false, false, false]);

// ====================================================================
secao('1. O conferidor: o jogos.js e o confere_baralho.py dizem o mesmo');
const bons = [['Ana', S.baralhoAna()], ['Leo', S.baralhoLeo()], ['grande', S.baralhoGrande(64)]];
const defeitos = S.comDefeito();
const semDef = S.semDefeito();
const todos = bons.map(([n, d]) => ({ nome: 'bom: ' + n, d })).concat(defeitos.map(x => ({ nome: 'defeito: ' + x.nome, d: x.d })), semDef.map(x => ({ nome: 'aceito: ' + x.nome, d: x.d })));
const arquivos = todos.map((x, i) => { const p = path.join(TMP, 'b' + i + '.json'); fs.writeFileSync(p, JSON.stringify(x.d)); return p; });
const PYTHON = process.env.PYTHON || 'python';
const py = spawnSync(PYTHON, ['-X', 'utf8', path.join(RAIZ, 'jogos', 'confere_baralho.py'), '--json'].concat(arquivos), { encoding: 'utf8', timeout: 60000 });
let saidaPy = null;
try { saidaPy = JSON.parse(py.stdout); } catch (e) { saidaPy = null; }
conf('o conferidor em Python rodou e respondeu em JSON (' + arquivos.length + ' baralhos)', !!saidaPy && Object.keys(saidaPy).length, arquivos.length);
if (!saidaPy) console.log((py.stdout || '') + (py.stderr || ''));
// a mensagem da conta ilegível traz o erro do Python (ZeroDivisionError e afins): compara até os dois-pontos
const corta = l => l.map(m => /: conta ilegível: /.test(m) && !/caractere não permitido/.test(m) ? m.replace(/(: conta ilegível:).*$/, '$1') : m);
let iguais = 0;
todos.forEach((x, i) => {
  const js = J.conferirBaralho(x.d), p = saidaPy ? saidaPy[arquivos[i]] : null;
  const ok = !!p && !p.quebrou && JSON.stringify(corta(js.erros)) === JSON.stringify(corta(p.erros)) && JSON.stringify(js.avisos) === JSON.stringify(p.avisos);
  if (ok) iguais++;
  else console.log('   diferença em ' + x.nome + ': js ' + JSON.stringify([js.erros, js.avisos]) + ' | py ' + JSON.stringify(p));
});
conf('os ' + todos.length + ' baralhos: as mesmas mensagens nos dois, erro por erro e aviso por aviso', iguais, todos.length);
// o instrumento vê: os defeitos dão o erro esperado (e só os bons e os aceitos passam limpos)
bons.forEach(([n, d]) => conf('o baralho sintético ' + n + ' passa sem erro (' + d.cartas.length + ' cartas)', J.conferirBaralho(d).erros, []));
defeitos.forEach(x => {
  const r = J.conferirBaralho(x.d), lista = x.tipo === 'aviso' ? r.avisos : r.erros;
  conf('recusa (' + x.tipo + '): ' + x.nome, lista.some(m => m.indexOf(x.espera) === 0), true);
  if (x.tipo === 'aviso') conf('   e o aviso não recusa: ' + x.nome, r.erros, []);
});
semDef.forEach(x => conf('aceita: ' + x.nome, J.conferirBaralho(x.d).erros, []));
conf('o que não é baralho não quebra o conferidor: vira erro', [J.conferirBaralho(null).erros.length > 0, J.conferirBaralho([1]).erros.length > 0,
  J.conferirBaralho({ baralho: 'x', cartas: 'y' }).erros.length > 0, J.conferirBaralho({ formato: 1, baralho: {}, cartas: [7, null] }).erros.length > 0], [true, true, true, true]);

secao('1b. O que o aplicativo exige a mais para gravar');
const ana = S.baralhoAna();
conf('o baralho bom passa', J.conferirParaGravar(ana).erros, []);
conf('formato 2 é recusado', J.conferirParaGravar(Object.assign({}, ana, { formato: 2 })).erros[0], 'formato 2, e o aplicativo lê o formato 1');
conf('sem formato é recusado', J.conferirParaGravar(Object.assign({}, ana, { formato: undefined })).erros[0], 'formato ausente, e o aplicativo lê o formato 1');
const barra = JSON.parse(JSON.stringify(ana)); barra.baralho.id = 'ana/../outro';
conf('id com barra é recusado (vira nome de documento na nuvem)', J.conferirParaGravar(barra).erros.some(e => /^id do baralho com caractere/.test(e)), true);
const acento = JSON.parse(JSON.stringify(ana)); acento.baralho.id = 'frações';
conf('id com acento é recusado', J.conferirParaGravar(acento).erros.some(e => /^id do baralho com caractere/.test(e)), true);
const enorme = JSON.parse(JSON.stringify(ana)); enorme.baralho.fontes = ['x'.repeat(J.TETO_DO_BARALHO)];
conf('o baralho maior que o teto é recusado', J.conferirParaGravar(enorme).erros.some(e => /^baralho grande demais/.test(e)), true);
const arq = J.lerArquivoDeBaralhos(JSON.stringify([S.baralhoAna(), defeitos[0].d, S.baralhoLeo()]));
conf('a lista num arquivo: dois entram e o com defeito é recusado com o motivo', [arq.baralhos.map(b => b.baralho.id), arq.recusas.length, /^travessão em:/.test(arq.recusas[0].erros[0])],
  [['ana-fracoes', 'leo-ciencias'], 1, true]);
conf('o mesmo baralho duas vezes no arquivo: o segundo é recusado', J.lerArquivoDeBaralhos(JSON.stringify([S.baralhoLeo(), S.baralhoLeo()])).recusas[0].erros.slice(-1)[0],
  'o mesmo baralho aparece duas vezes no arquivo: leo-ciencias');
conf('o arquivo que não é JSON vira recusa, sem quebrar', J.lerArquivoDeBaralhos('{ não é json').recusas[0].erros, ['o arquivo não é um JSON válido']);
conf('o arquivo com BOM é lido', J.lerArquivoDeBaralhos('﻿' + JSON.stringify(S.baralhoLeo())).baralhos.length, 1);

secao('1c. O id que não é texto, e o aplicativo e o publicador dizem o mesmo');
const comId = id => { const d = JSON.parse(JSON.stringify(S.baralhoLeo())); d.baralho.id = id; return d; };
const ruinsDeId = [['número', 123], ['lista com barra', ['a/b']], ['lista de pontos', ['..', '..']], ['objeto com toString nulo', { toString: null }], ['texto com barra', 'a/b'], ['verdadeiro', true]];
ruinsDeId.forEach(([nome, id]) => {
  let r = null, lancou = '';
  try { r = J.lerArquivoDeBaralhos(JSON.stringify([comId(id)])); } catch (e) { lancou = e.message; }
  prop('o id ' + nome + ' (' + JSON.stringify(id) + ') é recusado na importação, sem lançar, com o motivo',
    !lancou && !!r && r.baralhos.length === 0 && r.recusas.length === 1 && r.recusas[0].erros.some(e => /^id do baralho com caractere que não serve/.test(e)),
  nome === 'texto com barra' ? [] : '--envenenado-id-nao-texto');
});
const cartaObjeto = JSON.parse(JSON.stringify(S.baralhoLeo())); cartaObjeto.cartas[0].id = { toString: null };
let lancouCarta = '';
let rc = null;
try { rc = J.lerArquivoDeBaralhos(JSON.stringify(cartaObjeto)); } catch (e) { lancouCarta = e.message; }
conf('a carta com id objeto (toString nulo) não faz o conferidor lançar, e é recusada', [lancouCarta, rc && rc.baralhos.length, rc && rc.recusas[0].erros.some(e => /^carta com id que não é texto/.test(e))], ['', 0, true]);
const cartaNumero = JSON.parse(JSON.stringify(S.baralhoLeo())); cartaNumero.cartas[0].id = 7;
conf('a carta com id número é recusada', J.conferirParaGravar(cartaNumero).erros, ['carta com id que não é texto: 7']);
// o publicador (Python) e o jogos.js, nas mesmas entradas: as mesmas mensagens
const enormeUtf16 = JSON.parse(JSON.stringify(S.baralhoLeo())); enormeUtf16.baralho.fontes = ['ç'.repeat(400000) + String.fromCodePoint(0x1F600).repeat(220000)];
const quaseNoTeto = JSON.parse(JSON.stringify(S.baralhoLeo())); quaseNoTeto.baralho.fontes = [String.fromCodePoint(0x1F600).repeat(395000)];
const casosGravar = [['bom', S.baralhoLeo()]].concat(ruinsDeId.filter(x => x[0] !== 'objeto com toString nulo').map(([n, id]) => ['id ' + n, comId(id)]),
  [['id objeto', comId({ a: 1 })], ['formato 2', Object.assign(S.baralhoLeo(), { formato: 2 })], ['formato true', Object.assign(S.baralhoLeo(), { formato: true })],
    ['formato texto', Object.assign(S.baralhoLeo(), { formato: '1' })], ['formato nulo', Object.assign(S.baralhoLeo(), { formato: null })],
    ['sem formato', (() => { const d = S.baralhoLeo(); delete d.formato; return d; })()], ['carta com id número', cartaNumero],
    ['acima do teto em UTF-16', enormeUtf16], ['abaixo do teto em UTF-16 (o emoji conta 2)', quaseNoTeto], ['não é objeto', [1, 2]]]);
const arqCasos = path.join(TMP, 'casos_gravar.json');
fs.writeFileSync(arqCasos, JSON.stringify(casosGravar.map(c => c[1])));
const prog = path.join(TMP, 'gravar.py');
fs.writeFileSync(prog, ['import json, sys', 'sys.path.insert(0, ' + JSON.stringify(path.join(RAIZ, 'jogos')) + ')', 'import publicar_baralhos as p',
  'casos = json.load(open(sys.argv[1], encoding="utf-8"))', 'print(json.dumps([p.conferir_para_gravar(d) for d in casos], ensure_ascii=False))',
  'ok = open(sys.argv[2], "w", encoding="utf-8"); ok.write("{\\"formato\\": NaN, \\"baralho\\": {}}"); ok.close()',
  'b, r = p.ler_baralhos([sys.argv[2]])', 'print(json.dumps([len(b), r], ensure_ascii=False))', ''].join('\n'));
const pg = spawnSync(PYTHON, ['-X', 'utf8', prog, arqCasos, path.join(TMP, 'nan.json')], { encoding: 'utf8', timeout: 60000 });
const linhasPy = (pg.stdout || '').trim().split('\n');
let deGravar = null, deNan = null;
try { deGravar = JSON.parse(linhasPy[0]); deNan = JSON.parse(linhasPy[1]); } catch (e) { console.log((pg.stdout || '') + (pg.stderr || '')); }
conf('o publicador respondeu aos ' + casosGravar.length + ' casos', !!deGravar && deGravar.length, casosGravar.length);
let iguaisGravar = 0;
casosGravar.forEach(([nome, d], i) => {
  const js = J.conferirParaGravar(d).erros, py = deGravar ? deGravar[i] : null;
  if (JSON.stringify(js) === JSON.stringify(py)) iguaisGravar++;
  else console.log('   diferença em ' + nome + ': js ' + JSON.stringify(js).slice(0, 300) + ' | py ' + JSON.stringify(py).slice(0, 300));
});
prop('o jogos.js e o publicador dão as mesmas mensagens nos ' + casosGravar.length + ' casos (id, formato, id da carta, teto em UTF-16)', iguaisGravar === casosGravar.length,
  '--envenenado-id-nao-texto');
conf('o teto conta em unidades UTF-16: o de cima é recusado e o de baixo passa, nos dois',
  [J.conferirParaGravar(enormeUtf16).erros.some(e => /^baralho grande demais/.test(e)), J.conferirParaGravar(quaseNoTeto).erros], [true, []]);
conf('o publicador recusa NaN no arquivo (o JSON do aplicativo não tem NaN)', !!deNan && deNan[0] === 0 && /não é um JSON legível \(ValueError\)/.test(deNan[1][0]), true);

// ====================================================================
secao('2. A correção, dos dois lados');
const C = Object.fromEntries(S.baralhoAna().cartas.map(c => [c.id, c]));
const r = (c, x) => J.corrigir(c, x).resultado;
conf('alternativas: a certa vale, as outras não, e o booleano não é índice',
  [r(C['fr-01'], 0), r(C['fr-01'], 1), r(C['fr-01'], 3), r(Object.assign({}, C['fr-01'], { certa: 1 }), true)], ['certo', 'errado', 'errado', 'errado']);
prop('número: a fração equivalente vale (2/4, 0,5 e 0.5 para 1/2)', [r(C['fr-02'], '1/2'), r(C['fr-02'], '2/4'), r(C['fr-02'], '0,5'), r(C['fr-02'], '0.5'), r(C['fr-02'], ' 1 / 2 ')].join() === ['certo', 'certo', 'certo', 'certo', 'certo'].join(), '--envenenado-sem-equivalente');
conf('número: o valor errado, o vazio, o texto e o número misto não valem', [r(C['fr-02'], '1/3'), r(C['fr-02'], ''), r(C['fr-02'], 'meio'), r(C['fr-02'], '1 1/2'), r(C['fr-02'], '1/0')],
  ['errado', 'errado', 'errado', 'errado', 'errado']);
conf('número com simplificar: só a fração irredutível vale', [r(C['fr-03'], '3/4'), r(C['fr-03'], '6/8'), r(C['fr-03'], '0,75'), r(C['fr-03'], '1/4')], ['certo', 'errado', 'errado', 'errado']);
conf('número com unidade: com ou sem a unidade escrita', [r(C['fr-06'], '180'), r(C['fr-06'], '180 minutos'), r(C['fr-06'], 180), r(C['fr-06'], '18')], ['certo', 'certo', 'certo', 'errado']);
conf('número com aceita: o que está na lista vale', [r(C['fr-09'], '1/2'), r(C['fr-09'], '0,5'), r(C['fr-09'], '0,4')], ['certo', 'certo', 'errado']);
conf('vf: verdadeiro e falso; o texto "true" não vale', [r(C['fr-04'], true), r(C['fr-04'], false), r(C['fr-04'], 'true')], ['certo', 'errado', 'errado']);
const pares = C['fr-05'].pares;
prop('pares: o conjunto exato vale em qualquer ordem; um par a menos, um a mais ou trocado não',
  [r(C['fr-05'], pares.slice().reverse()), r(C['fr-05'], pares.slice(0, 2)), r(C['fr-05'], pares.concat([['2/4', '0,5']])), r(C['fr-05'], [['1/2', '0,25'], ['1/4', '0,5'], ['3/4', '0,75']])].join() === ['certo', 'errado', 'errado', 'errado'].join(), '--envenenado-pares-subconjunto');
conf('aberta: a professora decide', J.corrigir(C['fr-08'], 'qualquer coisa'), { resultado: 'professora', motivo: 'a professora decide' });

// ====================================================================
secao('3. A aprovação, com o hash do conteúdo');
const d0 = S.baralhoAna();
let ap = J.mudarAprovacao(d0, null, { 'fr-01': 'aprovada', 'fr-02': 'aprovada', 'fr-03': 'fora', 'nao-existe': 'aprovada' }, '2026-12-01T10:00:00.000Z');
conf('aprovar e tirar: o estado de cada carta, e a carta que não existe é ignorada', [J.estadoDasCartas(d0, ap)['fr-01'], J.estadoDasCartas(d0, ap)['fr-03'], J.estadoDasCartas(d0, ap)['fr-04'], ap.cartas['nao-existe']],
  ['aprovada', 'fora', 'para_conferir', undefined]);
conf('a contagem', J.contarEstados(d0, ap), { aprovada: 2, fora: 1, para_conferir: 7, total: 10 });
conf('a aprovação de antes não mudou (sem efeito colateral)', J.mudarAprovacao(d0, ap, { 'fr-01': 'para_conferir' }, 'x') !== ap && ap.cartas['fr-01'] === 'aprovada', true);
const d1 = JSON.parse(JSON.stringify(d0)); d1.cartas[1].explicacao = 'Outra explicação, revista.';
prop('republicado com a carta 2 mudada: ela volta a "para conferir"; a 1 continua aprovada e a 3 fora',
  JSON.stringify([J.estadoDasCartas(d1, ap)['fr-02'], J.estadoDasCartas(d1, ap)['fr-01'], J.estadoDasCartas(d1, ap)['fr-03']]) === JSON.stringify(['para_conferir', 'aprovada', 'fora']), '--envenenado-hash-fixo');
const ordemTrocada = JSON.parse(JSON.stringify(d0)); ordemTrocada.cartas = ordemTrocada.cartas.map(c => { const o = {}; Object.keys(c).reverse().forEach(k => { o[k] = c[k]; }); return o; });
conf('as chaves em outra ordem (o baralho que volta da nuvem) não mudam o hash', J.estadoDasCartas(ordemTrocada, ap)['fr-01'], 'aprovada');
const soEstado = JSON.parse(JSON.stringify(d0)); soEstado.cartas[0].estado = 'aprovada';
conf('o campo estado não é conteúdo (não muda o hash)', J.hashDaCarta(soEstado.cartas[0]), J.hashDaCarta(d0.cartas[0]));
conf('o hash tem 16 dígitos hexadecimais', /^[0-9a-f]{16}$/.test(J.hashDaCarta(d0.cartas[0])), true);

// ====================================================================
secao('4. O monte');
const todasAprov = J.mudarAprovacao(d0, null, Object.fromEntries(d0.cartas.map(c => [c.id, 'aprovada'])), 'x');
const apMeio = J.mudarAprovacao(d0, null, { 'fr-01': 'aprovada', 'fr-02': 'aprovada', 'fr-04': 'aprovada', 'fr-05': 'aprovada', 'fr-03': 'fora' }, 'x');
const m1 = J.montarMonte(d0, apMeio, {}, 'novas_e_erradas', 42);
conf('só as aprovadas entram (a fora e as para conferir, não)', m1.cartas.map(x => x.cartaId).sort(), ['fr-01', 'fr-02', 'fr-04', 'fr-05']);
conf('a mesma semente dá o mesmo monte', JSON.stringify(J.montarMonte(d0, todasAprov, {}, 'repetir', 'aula-1')), JSON.stringify(J.montarMonte(d0, todasAprov, {}, 'repetir', 'aula-1')));
const ordens = new Set([1, 2, 3, 4, 5, 6].map(s => J.montarMonte(d0, todasAprov, {}, 'repetir', s).cartas.map(x => x.cartaId).join(',')));
conf('sementes diferentes dão ordens diferentes (6 sementes, mais de 3 ordens)', ordens.size > 3, true);
const altOrdens = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(s => J.montarMonte(d0, todasAprov, {}, 'repetir', s).cartas.find(x => x.cartaId === 'fr-01').ordem.join('')));
prop('as alternativas saem embaralhadas (8 sementes, mais de 2 ordens)', altOrdens.size > 2, '--envenenado-sem-embaralhar');
const it = J.montarMonte(d0, todasAprov, {}, 'repetir', 9).cartas.find(x => x.cartaId === 'fr-01');
conf('o mapa guardado corrige: a posição da certa na tela vira o índice original certo',
  [J.corrigir(C['fr-01'], J.indiceOriginal(it, it.certaNaTela)).resultado, J.corrigir(C['fr-01'], J.indiceOriginal(it, (it.certaNaTela + 1) % 4)).resultado], ['certo', 'errado']);
const H0 = {};
let hist = J.registrarResposta(H0, 'ana-fracoes', 'fr-01', 'certo', '2026-11-20');
hist = J.registrarResposta(hist, 'ana-fracoes', 'fr-02', 'errado', '2026-11-20');
hist = J.registrarResposta(hist, 'ana-fracoes', 'fr-04', 'em_parte', '2026-11-20');
const novas = J.montarMonte(d0, apMeio, hist, 'novas', 1), padrao = J.montarMonte(d0, apMeio, hist, undefined, 1), rep = J.montarMonte(d0, apMeio, hist, 'repetir', 1);
conf('"Só as novas": só a que ele nunca viu', novas.cartas.map(x => x.cartaId), ['fr-05']);
conf('"Novas e as que errou" (o padrão): a nova, a errada e a em parte; a certa fica de fora', [padrao.opcao, padrao.cartas.map(x => x.cartaId).sort()], ['novas_e_erradas', ['fr-02', 'fr-04', 'fr-05']]);
conf('"Pode repetir": todas, a nunca vista primeiro', [rep.cartas.length, rep.cartas[0].cartaId], [4, 'fr-05']);
conf('o monte diz quantas ele não viu e quantas errou', [padrao.aprovadas, padrao.naoVistas, padrao.erradasDaUltima, J.fraseDoQueFalta(padrao)], [4, 1, 2, 'Ainda não viu 1 das 4 cartas.']);
const histTudo = ['fr-01', 'fr-02', 'fr-04', 'fr-05'].reduce((h, id) => J.registrarResposta(h, 'ana-fracoes', id, 'certo', '2026-11-21'), {});
const acabou = J.montarMonte(d0, apMeio, histTudo, 'novas', 1);
conf('quando acabam as novas, o monte vem vazio e diz por quê', [acabou.cartas.length, acabou.vazioPor, J.fraseDoQueFalta(acabou)], [0, 'acabaram_as_novas', 'Já viu todas as 4 cartas aprovadas.']);
conf('sem nenhuma aprovada, o motivo é outro', J.montarMonte(d0, null, {}, 'novas', 1).vazioPor, 'nenhuma_aprovada');
const apVelha = J.mudarAprovacao(d0, null, { 'fr-02': 'aprovada' }, 'x');
prop('a aprovada cujo conteúdo mudou não entra no monte', J.montarMonte(d1, apVelha, {}, 'repetir', 1).cartas.length === 0, '--envenenado-hash-fixo');

// ====================================================================
secao('5. O histórico');
conf('a resposta registrada: vezes, a data em dd/mm/aaaa e o resultado', hist['ana-fracoes/fr-02'], { vezes: 1, ultima: '20/11/2026', resultado: 'errado' });
const h2 = J.registrarResposta(hist, 'ana-fracoes', 'fr-02', 'certo', '21/11/2026');
conf('a segunda vez soma, e o que recebeu não muda', [h2['ana-fracoes/fr-02'], hist['ana-fracoes/fr-02'].vezes], [{ vezes: 2, ultima: '21/11/2026', resultado: 'certo' }, 1]);
let lancou = '';
try { J.registrarResposta(hist, 'ana-fracoes', 'fr-02', 'quase', '2026-11-20'); } catch (e) { lancou = e.message; }
conf('resultado inválido é recusado', lancou, 'resultado inválido: quase');

// ====================================================================
secao('6. A partida da Trilha');
const premios = Object.fromEntries(d0.cartas.map(c => [c.id, c.premio]));
let e = J.novaPartida({ jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'p', nome: 'Professora' }], monte: ['fr-01', 'fr-02', 'fr-04', 'fr-05', 'fr-06', 'fr-10'], premios, casas: 15 });
const congelado = JSON.stringify(e);
let e2 = J.jogar(e, { tipo: 'virar' });
conf('virar: a Ana (a vez) abre a primeira carta, e o estado de antes não muda', [e2.aberta.cartaId, e2.aberta.jogadorId, JSON.stringify(e) === congelado], ['fr-01', 'a', true]);
e2 = J.jogar(e2, { tipo: 'responder', resultado: 'certo', resposta: 0, em: '2026-12-01T15:00:00.000Z' });
conf('acerto anda o prêmio (2), e a vez passa', [e2.posicoes.a, e2.vez, e2.rodada], [2, 1, 1]);
e2 = J.jogar(J.jogar(e2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'errado', resposta: '1/3' });
conf('erro não anda; a carta errada vai para a fila de volta', [e2.posicoes.p, e2.voltam.map(v => v.cartaId)], [0, ['fr-02']]);
e2 = J.jogar(J.jogar(e2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo', dica: true });
conf('acerto com dica anda 1 a menos (prêmio 2, anda 1)', [e2.posicoes.a, e2.rodada], [3, 2]);
e2 = J.jogar(J.jogar(e2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'em_parte' });
conf('em parte anda 1', e2.posicoes.p, 1);
// a carta errada volta 3 rodadas depois: numa partida à parte, a rodada em que cada carta abre
let pv = J.novaPartida({ jogadores: [{ id: 'a' }, { id: 'p' }], monte: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'], casas: 45 });
const aberturas = [];
for (let i = 0; i < 9 && !pv.fim; i++) {
  pv = J.jogar(pv, { tipo: 'virar' });
  aberturas.push([pv.rodada, pv.aberta.cartaId, pv.aberta.voltou]);
  pv = J.jogar(pv, { tipo: 'responder', resultado: aberturas.length === 2 ? 'errado' : 'certo' });
}
const reaberta = aberturas.filter(a => a[1] === 'm2')[1] || null;
console.log('   as aberturas (rodada, carta, voltou): ' + JSON.stringify(aberturas));
prop('a carta errada na rodada 1 volta na rodada 4 (3 rodadas depois), antes do monte', JSON.stringify(reaberta) === JSON.stringify([4, 'm2', true]), '--envenenado-volta-na-hora');
e2 = J.jogar(e2, { tipo: 'virar' });
let erro = '';
try { J.jogar(e2, { tipo: 'virar' }); } catch (x) { erro = x.codigo; }
conf('virar com a carta aberta é recusado', erro, 'CARTA_ABERTA');
erro = '';
try { J.jogar(e, { tipo: 'responder', resultado: 'certo' }); } catch (x) { erro = x.codigo; }
conf('responder sem carta aberta é recusado', erro, 'SEM_CARTA');
// fim pela chegada
let c1 = J.novaPartida({ jogadores: [{ id: 'a', nome: 'Ana' }], monte: Array.from({ length: 20 }, (_, i) => 'x' + i), premios: {}, casas: 15 });
for (let i = 0; i < 8 && !c1.fim; i++) c1 = J.jogar(J.jogar(c1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
conf('fim pela chegada: 15 casas, prêmio 2, na 8ª carta; a posição não passa da chegada', [c1.fim, c1.posicoes.a, c1.registros.length], [{ motivo: 'chegada', vencedor: 'a' }, 15, 8]);
erro = '';
try { J.jogar(c1, { tipo: 'virar' }); } catch (x) { erro = x.codigo; }
conf('depois do fim, nenhuma jogada', erro, 'ACABOU');
// fim do monte, com a fila de volta esvaziada antes
let c2 = J.novaPartida({ jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'b', nome: 'Leo' }], monte: ['x1', 'x2'], premios: { x1: 2, x2: 1 }, casas: 45 });
c2 = J.jogar(J.jogar(c2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'errado' });
c2 = J.jogar(J.jogar(c2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
conf('com o monte vazio, a partida não para: a carta da fila de volta vem', [c2.fim, J.jogar(c2, { tipo: 'virar' }).aberta.cartaId], [null, 'x1']);
c2 = J.jogar(J.jogar(c2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
conf('sem carta no monte nem na fila: fim do monte, com quem está à frente', c2.fim, { motivo: 'monte', vencedor: 'a' });
const c3 = J.jogar(J.jogar(J.novaPartida({ jogadores: [{ id: 'a' }, { id: 'b' }], monte: ['x1', 'x2', 'x3'] }), { tipo: 'virar' }), { tipo: 'tempo' });
conf('fim pelo tempo, com a carta aberta descartada; empate não tem vencedor', [c3.fim, c3.aberta], [{ motivo: 'tempo', vencedor: null }, null]);

// ====================================================================
secao('7. O resumo da partida (o texto do relato, sem IA)');
const regs = [
  { cartaId: 'fr-01', resultado: 'certo', jogadorId: 'a' }, { cartaId: 'fr-04', resultado: 'certo', jogadorId: 'a' },
  { cartaId: 'fr-02', resultado: 'errado', jogadorId: 'a', resposta: '1/3' }, { cartaId: 'fr-06', resultado: 'certo', jogadorId: 'a', dica: true },
  { cartaId: 'fr-10', resultado: 'em_parte', jogadorId: 'a' }, { cartaId: 'fr-06', resultado: 'certo', jogadorId: 'p' }
];
const res = J.resumoDaPartida(regs, d0, { nome: 'Ana', jogadorId: 'a' });
conf('as contas: 5 respostas da Ana, 3 certas, 1 em parte, 1 dica', [res.total, res.certas, res.emParte, res.dicas], [5, 3, 1, 1]);
conf('acerto por assunto', res.porAssunto.map(s => [s.assunto, s.certas, s.total]), [['Frações', 2, 4], ['Horas e minutos', 1, 1]]);
conf('as erradas, com a resposta dada', res.erradas.map(x => [x.cartaId, x.resposta]), [['fr-02', '1/3']]);
conf('o texto sugerido', res.texto, 'Jogamos a Trilha de frações e horas do 5º ano: a Ana acertou 3 de 5 (e 1 em parte). Já domina horas e minutos. Ainda erra em frações.');
conf('sem resposta, o texto diz isso', J.resumoDaPartida([], S.baralhoLeo()).texto, 'Jogamos a Trilha de água e plantas do 3º ano, sem respostas marcadas.');

// ====================================================================
secao('8. O aluno do baralho');
const alunos = [{ id: 'a1', nome: 'Ana Souza', ativo: true }, { id: 'l1', nome: 'Leo', ativo: true }, { id: 'l2', nome: 'Léo Lima', ativo: true }, { id: 'x', nome: 'Ana Velha', ativo: false }];
conf('pelo primeiro nome, um só aluno ativo (a inativa não conta)', J.alunoDoBaralho(S.baralhoAna(), alunos, null), { alunoId: 'a1', como: 'pelo_nome' });
conf('dois alunos com o mesmo nome (o acento não separa): sem aluno, e diz por quê', J.alunoDoBaralho(S.baralhoLeo(), alunos, null), { alunoId: null, como: 'mais_de_um' });
conf('a escolha dela vence o nome', J.alunoDoBaralho(S.baralhoLeo(), alunos, { alunoId: 'l2' }), { alunoId: 'l2', como: 'escolhido' });
conf('a escolha de um aluno que não existe mais cai no nome', J.alunoDoBaralho(S.baralhoAna(), alunos, { alunoId: 'sumiu' }), { alunoId: 'a1', como: 'pelo_nome' });
conf('nenhum aluno com o nome', J.alunoDoBaralho(S.baralhoGrande(5), alunos, null), { alunoId: null, como: 'nenhum' });
conf('as chaves que a exclusão do aluno leva', J.chavesDoAluno('a1'), ['jogo:historico:a1', 'jogo:avatar:a1']);

// ====================================================================
secao('9. O que o J2 acrescentou ao motor: estrelas, carta surpresa fixa e última volta');
conf('as casas de estrela: uma a cada 6, a partir da 5ª, fora das 2 antes da chegada',
  [J.casasDeEstrela(15), J.casasDeEstrela(30), J.casasDeEstrela(45)], [[5, 11], [5, 11, 17, 23], [5, 11, 17, 23, 29, 35, 41]]);
conf('sem a opção, a partida não tem estrela (as partidas do J1 seguem iguais)', J.novaPartida({ jogadores: [{ id: 'a' }], monte: ['x'] }).estrelas, []);
// avançar 1: a 1ª estrela (casa 5). A Ana anda 2, 2 e para na 4; depois 1 (prêmio 1) para na 5 e a surpresa a leva à 6.
let s1 = J.novaPartida({ jogadores: [{ id: 'a', nome: 'Ana' }], monte: ['y1', 'y2', 'y3', 'y4', 'y5'], premios: { y3: 1 }, casas: 15, estrelas: true });
s1 = J.jogar(J.jogar(s1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
s1 = J.jogar(J.jogar(s1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'em_parte' });
conf('em parte para na casa 3: sem estrela, sem surpresa', [s1.posicoes.a, s1.surpresa], [3, null]);
s1 = J.jogar(J.jogar(s1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo', dica: true });
conf('com a dica, a carta de prêmio 1 anda 0: parado não pega estrela', [s1.posicoes.a, s1.surpresa], [3, null]);
s1 = J.jogar(J.jogar(s1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
prop('parou na 1ª estrela (casa 5): a surpresa fixa "avançar 1" leva à casa 6, e o registro conta 3 casas',
  s1.posicoes.a === 6 && s1.surpresa && s1.surpresa.tipo === 'avanca' && s1.surpresa.casa === 5 && s1.registros[3].andou === 3 && s1.registros[3].surpresa === 'avanca',
  '--envenenado-surpresa-sem-efeito');
// mais uma carta: a 2ª estrela (casa 11), com dois jogadores. A Ana chega na 9 e anda 2.
let s2 = J.novaPartida({ jogadores: [{ id: 'a' }, { id: 'p' }], monte: ['z1', 'z2', 'z3', 'z4'], casas: 15, estrelas: true });
s2.posicoes.a = 9;
s2 = J.jogar(J.jogar(s2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
prop('parou na 2ª estrela (casa 11): "mais uma carta" deixa a vez com a Ana, na mesma rodada',
  s2.posicoes.a === 11 && s2.surpresa && s2.surpresa.tipo === 'mais_uma' && s2.vez === 0 && s2.rodada === 1, '--envenenado-surpresa-sem-efeito');
s2 = J.jogar(s2, { tipo: 'virar' });
prop('e a carta seguinte é dela; a surpresa da jogada anterior se apaga', s2.aberta.jogadorId === 'a' && s2.surpresa === null, '--envenenado-surpresa-sem-efeito');
s2 = J.jogar(s2, { tipo: 'responder', resultado: 'errado' });
prop('depois da carta a mais, a vez passa normalmente', s2.vez === 1 && s2.posicoes.a === 11, '--envenenado-surpresa-sem-efeito');
// a última volta: entrar nas 5 últimas casas (15 casas: da 10 em diante)
let u = J.novaPartida({ jogadores: [{ id: 'a' }, { id: 'p' }], monte: ['u1', 'u2', 'u3'], casas: 15 });
u.posicoes.a = 7;
conf('na casa 7 de 15 ainda não é a última volta', J.naUltimaVolta(u), false);
u = J.jogar(J.jogar(u, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
conf('na casa 9, ainda não', [u.posicoes.a, u.ultimaVolta, J.naUltimaVolta(u)], [9, null, false]);
u.vez = 0;
u = J.jogar(J.jogar(u, { tipo: 'virar' }), { tipo: 'responder', resultado: 'em_parte' });
conf('na casa 10 de 15 começa a última volta, marcada uma vez com quem entrou', [u.posicoes.a, u.ultimaVolta, J.naUltimaVolta(u)], [10, { jogadorId: 'a', rodada: 1 }, true]);
// o histórico pela identidade da partida
const regsP = [{ cartaId: 'fr-01', resultado: 'errado', jogadorId: 'a', em: '2026-12-01T13:00:00.000Z' }, { cartaId: 'fr-01', resultado: 'certo', jogadorId: 'a', em: '2026-12-01T13:05:00.000Z' },
  { cartaId: 'fr-02', resultado: 'em_parte', jogadorId: 'a', em: '2026-12-01T13:06:00.000Z' }];
const hp0 = { 'ana-fracoes/fr-02': { vezes: 3, ultima: '20/11/2026', resultado: 'certo' } };
const congeladoH = JSON.stringify(hp0);
const hp1 = J.registrarPartida(hp0, 'partida-1', 'ana-fracoes', regsP, new Date(2026, 11, 1));
conf('a partida entra no histórico: as respostas na ordem, e o id dela em _partidas; o histórico recebido não muda',
  [hp1.jaEstava, hp1.historico['ana-fracoes/fr-01'], hp1.historico['ana-fracoes/fr-02'].vezes, hp1.historico._partidas, JSON.stringify(hp0) === congeladoH],
  [false, { vezes: 2, ultima: '01/12/2026', resultado: 'certo' }, 4, ['partida-1'], true]);
const hp2 = J.registrarPartida(hp1.historico, 'partida-1', 'ana-fracoes', regsP, new Date(2026, 11, 1));
prop('a MESMA partida de novo não entra outra vez (o histórico volta igual, jaEstava)', hp2.jaEstava === true && JSON.stringify(hp2.historico) === JSON.stringify(hp1.historico),
  '--envenenado-partida-dobra');
const hp3 = J.registrarPartida(hp1.historico, 'partida-2', 'ana-fracoes', regsP.slice(0, 1), new Date(2026, 11, 1));
conf('outra partida entra normalmente', [hp3.jaEstava, hp3.historico['ana-fracoes/fr-01'].vezes, hp3.historico._partidas], [false, 3, ['partida-1', 'partida-2']]);
conf('a chave _partidas não é carta: o monte não a lê', J.montarMonte(S.baralhoAna(), J.mudarAprovacao(S.baralhoAna(), null, { 'fr-01': 'aprovada' }, 'x'), hp3.historico, 'novas', 1).naoVistas, 0);
let semId = '';
try { J.registrarPartida({}, '', 'b', []); } catch (x) { semId = x.message; }
conf('sem o id da partida, recusa', semId, 'falta o id da partida');
conf('o resumo sem artigo (o app não sabe se é aluno ou aluna)', J.resumoDaPartida(regs, d0, { nome: 'Ana', jogadorId: 'a', artigo: '' }).texto,
  'Jogamos a Trilha de frações e horas do 5º ano: Ana acertou 3 de 5 (e 1 em parte). Já domina horas e minutos. Ainda erra em frações.');

// ====================================================================
secao('10. (J3) O boneco e o visual por idade');
{   // um bloco: os nomes daqui não cruzam com os das seções de cima
const ANA_B = { pele: 3, cabelo: 'cacheado', corCabelo: '#2B1B14', camisa: 'listrada', cores: ['#FF7A59', '#FFF4DC', '#FFC533'], oculos: 'redondo', acessorio: null };
conf('o boneco da maquete é válido, e o normalizado traz só as partes conhecidas', J.normalizarBoneco(ANA_B),
  { pele: 3, cabelo: 'cacheado', corCabelo: '#2B1B14', camisa: 'listrada', cores: ['#FF7A59', '#FFF4DC', '#FFC533'], oculos: 'redondo', acessorio: null, corAcessorio: null });
conf('campo a mais (de uma versão mais nova) não estraga o boneco: some do normalizado',
  J.normalizarBoneco(Object.assign({}, ANA_B, { sardas: true, expr: 'feliz' })) !== null && !('sardas' in J.normalizarBoneco(Object.assign({}, ANA_B, { sardas: true }))), true);
const malformados = [
  ['pele fora (6)', { pele: 6 }], ['pele não inteira', { pele: 1.5 }], ['pele em texto', { pele: '3' }], ['corte desconhecido', { cabelo: 'moicano' }],
  ['cor de cabelo fora da paleta', { corCabelo: '#123456' }], ['camisa desconhecida', { camisa: 'xadrez' }], ['lisa com duas cores', { camisa: 'lisa', cores: ['#FF7A59', '#FFC533'] }],
  ['listrada com uma cor', { cores: ['#FF7A59'] }], ['listrada com quatro cores', { cores: ['#FF7A59', '#FFC533', '#2DBE8F', '#4DA8FF'] }],
  ['cor de camisa fora da paleta', { cores: ['#FF7A59', 'red'] }], ['cor que tenta escapar do atributo', { cores: ['#FF7A59', '#FFC533" onload="x'] }],
  ['óculos desconhecidos', { oculos: 'escuro' }], ['acessório desconhecido', { acessorio: 'laco' }],
  ['acessório sem cor', { acessorio: 'bone' }], ['acessório com cor fora da paleta', { acessorio: 'fone', corAcessorio: '#000000' }]
];
const recusados = malformados.filter(m => J.normalizarBoneco(Object.assign({}, ANA_B, m[1])) === null).map(m => m[0]);
prop('os ' + malformados.length + ' bonecos mal formados são recusados, um por um (recusados: ' + recusados.length + ')', recusados.length === malformados.length, '--envenenado-boneco-cor-livre');
conf('nem objeto nem boneco: null', [J.normalizarBoneco(null), J.normalizarBoneco('x'), J.normalizarBoneco([])], [null, null, null]);
// todo boneco das listas é válido e desenha; o desenho tem as 9 camadas e o recorte único
let combos = 0, desenhados = 0;
J.CORTES.forEach(cabelo => J.OCULOS.forEach(oculos => J.ACESSORIOS.forEach(acessorio => {
  combos++;
  const b = { pele: combos % 6, cabelo, corCabelo: J.CORES_DO_CABELO[combos % 6], camisa: combos % 2 ? 'lisa' : 'listrada', cores: combos % 2 ? ['#4DA8FF'] : ['#FF7A59', '#FFC533'],
    oculos, acessorio, corAcessorio: acessorio ? '#2DBE8F' : null };
  const svg = J.desenharBoneco(b);
  if (/^<svg[^>]*viewBox="0 0 120 132"/.test(svg) && /clipPath/.test(svg) && /<ellipse cx="60" cy="57"/.test(svg)) desenhados++;
})));
conf('todas as ' + combos + ' combinações de corte, óculos e acessório desenham', desenhados, combos);
const d1 = J.desenharBoneco(ANA_B), d2 = J.desenharBoneco(ANA_B);
conf('dois desenhos do mesmo boneco na mesma tela têm recortes de id diferente', (d1.match(/clipPath id="([^"]+)"/) || [])[1] !== (d2.match(/clipPath id="([^"]+)"/) || [])[1], true);
conf('boneco inválido não desenha nada (fica o círculo com a inicial)', J.desenharBoneco({ pele: 9 }), '');
conf('a expressão feliz e a normal desenham bocas diferentes', J.desenharBoneco(ANA_B, { expr: 'feliz' }) !== J.desenharBoneco(ANA_B).replace(/cam\d+/g, m => m), true);
// sortear
const s1 = J.sortearBoneco('a'), s2 = J.sortearBoneco('a'), s3 = J.sortearBoneco('b', s1);
conf('sortear dá sempre um boneco válido, o mesmo com a mesma semente, e outro diferente do de antes',
  [J.normalizarBoneco(s1) !== null, JSON.stringify(s1) === JSON.stringify(s2), JSON.stringify(J.normalizarBoneco(s3)) !== JSON.stringify(J.normalizarBoneco(s1))], [true, true, true]);
let validosSorteados = 0;
for (let i = 0; i < 200; i++) if (J.normalizarBoneco(J.sortearBoneco('s' + i))) validosSorteados++;
conf('200 sorteios, 200 bonecos válidos', validosSorteados, 200);
// o registro
const r0 = J.mudarAvatar(null, { boneco: ANA_B }, new Date('2026-12-01T12:00:00Z'));
conf('o registro novo: versão, boneco, sem iniciais, visual não escolhido, a hora',
  [r0.versao, J.normalizarBoneco(r0.boneco) !== null, r0.iniciais, r0.visual, r0.atualizadoEm], [1, true, false, null, '2026-12-01T12:00:00.000Z']);
const congeladoA = JSON.stringify(r0);
const r1 = J.mudarAvatar(Object.assign({}, r0, { deOutraVersao: 7 }), { visual: 'sobrio' }, new Date('2026-12-01T12:01:00Z'));
conf('trocar o visual guarda o boneco e o campo de outra versão; o registro recebido não muda',
  [r1.visual, JSON.stringify(r1.boneco) === JSON.stringify(r0.boneco), r1.deOutraVersao, JSON.stringify(r0) === congeladoA], ['sobrio', true, 7, true]);
const r2 = J.mudarAvatar(r1, { iniciais: true });
conf('só as iniciais: o boneco fica guardado', [r2.iniciais, J.normalizarBoneco(r2.boneco) !== null], [true, true]);
// o registro de uma versão mais nova (versão 2): trocar só o visual não regrava o boneco
const v2 = { versao: 2, boneco: Object.assign({}, ANA_B, { cabelo: 'moicano', sardas: true }), iniciais: false, visual: 'meio', novidade: 'x' };
const congeladoV2 = JSON.stringify(v2);
const r3 = J.mudarAvatar(v2, { visual: 'sobrio' }, new Date('2026-12-01T12:02:00Z'));
conf('versão 2: trocar o visual guarda o boneco cru (corte e campo que esta versão não conhece), a versão 2 e o campo a mais; o recebido não muda',
  [r3.visual, JSON.stringify(r3.boneco) === JSON.stringify(v2.boneco), r3.versao, r3.novidade, JSON.stringify(v2) === congeladoV2], ['sobrio', true, 2, 'x', true]);
const r4 = J.mudarAvatar(v2, { iniciais: true });
conf('versão 2: trocar as iniciais também não toca o boneco nem o visual', [JSON.stringify(r4.boneco) === JSON.stringify(v2.boneco), r4.visual, r4.versao], [true, 'meio', 2]);
conf('versão que não é número volta a 1', J.mudarAvatar({ versao: 'x' }, { visual: 'meio' }).versao, 1);
let recusaB = '', recusaV = '';
try { J.mudarAvatar(r0, { boneco: { pele: 1 } }); } catch (x) { recusaB = x.message; }
try { J.mudarAvatar(r0, { visual: 'neon' }); } catch (x) { recusaV = x.message; }
conf('boneco e visual fora das listas não gravam (a tela nunca grava o que não se lê)', [recusaB, recusaV], ['boneco fora das listas', 'visual desconhecido']);
conf('o registro mal formado lido: sem boneco, sem iniciais, sem visual', J.lerAvatar({ boneco: { pele: 'x' }, iniciais: 'sim', visual: 'neon' }), { boneco: null, iniciais: false, visual: null });
// o visual pelo ano: os três lados de cada fronteira
const anos = { '02': 'ludico', '03': 'ludico', '04': 'ludico', '05': 'ludico', '06': 'meio', '07': 'meio', '08': 'meio', '09': 'sobrio', em1: 'sobrio', em2: 'sobrio', em3: 'sobrio', cursinho: 'sobrio' };
const errados = Object.keys(anos).filter(a => J.visualPadraoDoAno(a) !== anos[a]);
prop('cada ano escolar dá o seu visual (' + Object.keys(anos).length + ' anos; errados: ' + errados.join(', ') + ')', errados.length === 0, '--envenenado-visual-nao-segue-ano');
conf('fora da escola, outro e sem ano: nenhum padrão (o lúdico, e ela troca)', [J.visualPadraoDoAno('fora'), J.visualPadraoDoAno('outro'), J.visualPadraoDoAno(''), J.visualDoAluno(null, '')], [null, null, null, 'ludico']);
prop('o escolhido vence o do ano (o aluno do 6º que quer o lúdico tem o lúdico); sem escolha, vale o do ano',
  J.visualDoAluno({ visual: 'ludico' }, '06') === 'ludico' && J.visualDoAluno(null, '06') === 'meio' && J.visualDoAluno({}, 'em2') === 'sobrio', '--envenenado-visual-nao-segue-ano');
// a figura e as iniciais
const lidoB = J.lerAvatar(r0), lidoI = J.lerAvatar(r2);
conf('a figura: boneco; só as iniciais fora do lúdico; no lúdico, o boneco; sem boneco, a inicial',
  [J.figuraDoJogador(lidoB, 'ludico').tipo, J.figuraDoJogador(lidoI, 'sobrio').tipo, J.figuraDoJogador(lidoI, 'meio').tipo, J.figuraDoJogador(lidoI, 'ludico').tipo, J.figuraDoJogador(J.lerAvatar(null), 'meio').tipo],
  ['boneco', 'iniciais', 'iniciais', 'boneco', 'inicial']);
conf('as iniciais do nome inteiro', [J.iniciaisDe('Ana Lima Souza'), J.iniciaisDe('leo'), J.iniciaisDe('  '), J.iniciaisDe('Caio Teste')], ['AS', 'L', '?', 'CT']);
conf('a chave do boneco é a do aluno, sem sufixo, e a exclusão do aluno a conhece', [J.PREFIXO_AVATAR + 'ana', J.chavesDoAluno('ana').indexOf('jogo:avatar:ana') >= 0], ['jogo:avatar:ana', true]);
}

// ====================================================================
if (MODO) conf('o veneno ' + MODO + ' foi visto por alguma propriedade', vistos.indexOf(MODO) >= 0, true);
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) { /* o temporário fica */ }
console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
process.exit(falhas ? 1 : 0);
