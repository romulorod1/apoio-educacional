/* testa_memoria.js (Jogo da Memória, F1: o motor puro), sem navegador
 *
 * Roda: node _teste/testa_memoria.js            (a prova inteira)
 *       node _teste/testa_memoria.js --rapido   (poucas sementes)
 *       node _teste/testa_memoria.js --todos-os-venenos  (cada veneno do
 *            código em processo próprio, rápido: cada um TEM de ser visto)
 *
 * O que se prova:
 *   1. as famílias: tópico do banco, título do tópico igual ao do banco, tema
 *      e grupo; e todo candidato de toda família é matematicamente certo pelo
 *      SEGUNDO CÁLCULO desta prova (frações em BigInt, unidades em outra base:
 *      segundos, milímetros, gramas e mililitros; problemas lidos pelas
 *      palavras, sem olhar a conta guardada na carta);
 *   2. tabuleiros com sementes: cada família sozinha, todos os pares de duas
 *      famílias, os mistos de cada ano, o recomendado e mistos sorteados, em
 *      todos os tamanhos; até a capacidade o tabuleiro sai e passa no
 *      conferidor E no segundo cálculo; acima dela sai 'poucos_pares'
 *      declarado, nunca um tabuleiro menor; o 5º ano com 6 e 8 pares nunca
 *      cai em 'poucos_pares'; no misto, nenhum tema some;
 *   3. os venenos de tabuleiro feitos à mão que o conferidor TEM de recusar,
 *      com o controle positivo (o tabuleiro certo passa);
 *   4. a partida: concluir, errar e esconder, toque duplo, terceira carta,
 *      mesma carta, depois do fim, dois jogadores, estado congelado, a mesma
 *      semente, JSON de ida e volta, erros de memória, dica; a combinação pela
 *      chave (ids trocados), nos dois sentidos; e a referência de memória
 *      perfeita medida por partidas simuladas;
 *   5. o resumo e a recomendação (nunca o nível 3 com 10 ou 12 pares);
 *   6. os textos: sem travessão e com acento.
 *
 * Venenos do código (a prova TEM de ver o defeito, e passa dizendo que viu):
 *   --envenenado-sem-leituras       a carta só lê a própria chave (60 min e 6 × 10 passam);
 *   --envenenado-par-pelo-id        a partida casa pelo id do par, não pela chave;
 *   --envenenado-hora-de-100        o motor acha que 1 h são 100 min (e gera o par);
 *   --envenenado-aceita-tres        a chave em 3 cartas deixa de ser chave repetida;
 *   --envenenado-terceira-carta     com o par errado à mostra, vira a terceira;
 *   --envenenado-superficie-no-3    o nível 3 volta a ter 0,35 com 35%;
 *   --envenenado-problemas-sem-teto o tabuleiro aceita mais de 2 cartas de problema;
 *   --envenenado-memoria-nao-conta  o erro de memória nunca conta;
 *   --envenenado-capacidade-otimista a capacidade diz sempre 12;
 *   --envenenado-menor-calado       sem pares, sai um tabuleiro menor em vez do erro.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RAIZ = path.join(__dirname, '..');
const FONTE = fs.readFileSync(path.join(RAIZ, 'memoria.js'), 'utf8').replace(/\r\n/g, '\n');
const VENENOS = {
  '--envenenado-sem-leituras': [['    // a magnitude ingênua: o número que a criança lê na carta\n', '    return r;\n']],
  '--envenenado-par-pelo-id': [['      var certo = e.chaves[i1] === e.chaves[i];', '      var certo = e.tabuleiro.cartas[i1].par === e.tabuleiro.cartas[i].par;']],
  '--envenenado-hora-de-100': [["h: ['tempo', q(60)]", "h: ['tempo', q(100)]"], ["[['1 h', '60 min'], ['2 h', '120 min']", "[['1 h', '100 min'], ['2 h', '120 min']"]],
  '--envenenado-aceita-tres': [["      else if (l.length > 2) problema('chave_repetida'", "      else if (l.length > 3) problema('chave_repetida'"]],
  '--envenenado-terceira-carta': [["      if (e.fase === 'mostrando_erro' || e.viradas.length >= 2) throw", '      if (false) throw']],
  '--envenenado-superficie-no-3': [
    ['      3: fixo(function () { return fracPct([[2, 5], [3, 5], [4, 5]].concat(irredutiveis([20, 25, 8]))); })',
      '      3: fixo(function () { return fracPct([[2, 5], [3, 5], [4, 5]].concat(irredutiveis([20, 25, 8]))).concat(decPct([[35, 100], [45, 100], [7, 100]])); })'],
    ['&& !(nivel === 3 && c.superficie);', ';'],
    ['        if ((a.nivel === 3 || b.nivel === 3) && superficie(a.face, b.face)) {', '        if (false) {']],
  '--envenenado-problemas-sem-teto': [['  var MAX_CARTAS_DE_PROBLEMA = 2;', '  var MAX_CARTAS_DE_PROBLEMA = 12;']],
  '--envenenado-memoria-nao-conta': [['      var memoria = !certo && e.cartas[j1].vistas > 0;', '      var memoria = false;']],
  '--envenenado-capacidade-otimista': [['    if (testemunho.length < TETO_DE_PARES) {', '    if (false) {']],
  '--envenenado-sem-marcas': [['    for (var k = 0; k < c.conflitos.length; k++) if (usado[c.conflitos[k]]) return false;\n', ''],
    ['        if (!y || x.k === y.k) return;\n        x.marcas.evita', '        if (true) return;\n        x.marcas.evita']],
  '--envenenado-menor-calado': [
    ['    if (n > cap) throw', '    if (false) throw'],
    ["    if (melhor.length < n) {\n      throw Object.assign(erroDeJogada('poucos_pares'", "    if (false) {\n      throw Object.assign(erroDeJogada('poucos_pares'"],
    ['tabuadas: p.opcoes.tabuadas, pares: n, nivelMax', 'tabuadas: p.opcoes.tabuadas, pares: melhor.length, nivelMax']]
};
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const RAPIDO = !!MODO || process.argv.indexOf('--rapido') !== -1;
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);

// ==================================================================== todos os venenos, cada um no seu processo
if (process.argv.indexOf('--todos-os-venenos') !== -1) {
  let ruins = 0;
  for (const m of Object.keys(VENENOS)) {
    const r = spawnSync(process.execPath, [__filename, m], { encoding: 'utf8', timeout: 600000 });
    const saida = (r.stdout || '') + (r.stderr || '');
    // visto = a linha final do modo veneno passou; as outras falhas são efeito colateral (contadas, não decisivas)
    const visto = /^ {2}OK +o veneno .* foi visto por alguma propriedade$/m.test(saida);
    const linhas = saida.split('\n').filter(l => /VENENO visto/.test(l)).length;
    const colaterais = saida.split('\n').filter(l => /^ {2}FALHA/.test(l)).length;
    console.log((visto ? '  OK   ' : '  FALHA') + ' ' + m + ': ' + linhas + ' propriedades marcadas quebraram, ' + colaterais + ' falhas colaterais');
    if (!visto) ruins++;
  }
  // controle: sem veneno nenhum, a marca de "visto" não pode aparecer (senão o critério passaria sempre)
  const limpo = spawnSync(process.execPath, [__filename, '--rapido'], { encoding: 'utf8', timeout: 600000 });
  const marcaSemVeneno = /^ {2}OK +o veneno .* foi visto por alguma propriedade$/m.test(limpo.stdout || '');
  console.log((!marcaSemVeneno && limpo.status === 0 ? '  OK   ' : '  FALHA') + ' controle: a prova sem veneno passa (saída ' + limpo.status + ') e não traz a marca de veneno visto');
  if (marcaSemVeneno || limpo.status !== 0) ruins++;
  console.log('\n' + (Object.keys(VENENOS).length - ruins) + ' venenos vistos, ' + ruins + ' não vistos ou controle falho.');
  process.exit(ruins ? 1 : 0);
}

let passes = 0, falhas = 0;
const vistos = [];
function conf(rotulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (ok) passes++; else falhas++;
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo + (ok ? '' : '  [obtido: ' + JSON.stringify(obtido).slice(0, 500) + ' | esperado: ' + JSON.stringify(esperado).slice(0, 300) + ']'));
  return ok;
}
/* A propriedade que um veneno quebra: no modo dele, ela TEM de falhar. */
function prop(rotulo, ok, venenos) {
  if (MODO && [].concat(venenos || []).indexOf(MODO) >= 0) { if (!ok) vistos.push(MODO); return conf('VENENO visto: ' + rotulo + ', e quebrou', ok, false); }
  return conf(rotulo, ok, true);
}
const secao = t => console.log('\n=== ' + t + ' ===');
/* O fim da prova: o veredito do veneno e a contagem. Uma exceção no meio
 * (um veneno pode desmontar a prova adiante) vira falha e também fecha aqui. */
let TMP = null;
function fechar() {
  if (MODO) conf('o veneno ' + MODO + ' foi visto por alguma propriedade', vistos.indexOf(MODO) >= 0, true);
  try { if (TMP) fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) { /* o temporário fica */ }
  console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
  process.exit(falhas ? 1 : 0);
}
process.on('uncaughtException', e => { conf('a prova chegou ao fim sem exceção (' + (e.codigo || '') + ' ' + e.message + ')', false, true); fechar(); });
function erroDe(fn) { try { fn(); return null; } catch (e) { return e.codigo || ('sem código: ' + e.message); } }

secao('0. A prova se confere');
conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
Object.keys(VENENOS).forEach(m => VENENOS[m].forEach(([de], i) => conf('a âncora ' + (i + 1) + ' de ' + m + ' aparece uma vez só no memoria.js', FONTE.split(de).length - 1, 1)));
TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'memoria_'));
let codigo = FONTE;
if (MODO) VENENOS[MODO].forEach(([de, para]) => { codigo = codigo.split(de).join(para); });
const CAMINHO = path.join(TMP, 'memoria.js');
fs.writeFileSync(CAMINHO, codigo);
const M = require(CAMINHO);
if (MODO) conf('o memoria.js carregado é o envenenado', codigo !== FONTE, true);
const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
const DOC = path.join(RAIZ, 'docs', 'game-studio', 'games', 'jogo-da-memoria', 'MOTOR.md');
conf('o memoria.js, esta prova e o MOTOR.md não têm travessão',
  [path.join(RAIZ, 'memoria.js'), __filename, DOC].map(f => fs.existsSync(f) ? TRAV.test(fs.readFileSync(f, 'utf8')) : 'falta ' + path.basename(f)), [false, false, false]);

// ==================================================================== o segundo cálculo (independente do motor)
/* Frações em BigInt. Nada aqui chama o motor: os números saem do texto que a
 * carta mostra, e as unidades vão para outra base (segundos, milímetros,
 * gramas, mililitros). */
const Z = BigInt(0), U = BigInt(1);
function gcd(a, b) { a = a < Z ? -a : a; b = b < Z ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; }
function R(n, d) { n = BigInt(n); d = d === undefined ? U : BigInt(d); if (d === Z) throw new Error('zero'); if (d < Z) { n = -n; d = -d; } const g = gcd(n, d) || U; return [n / g, d / g]; }
const rMul = (a, b) => R(a[0] * b[0], a[1] * b[1]);
const rDiv = (a, b) => R(a[0] * b[1], a[1] * b[0]);
const rAdd = (a, b) => R(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const rSub = (a, b) => R(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const rTxt = a => a[0] + '/' + a[1];
/* "12.345" ou "1000" ou "0,75" (o ponto só separa milhar). */
function numero(s) {
  if (!/^[0-9.]+(,[0-9]+)?$/.test(s)) throw new Error('não é número: ' + s);
  const [int, frac = ''] = s.split(',');
  if (int.indexOf('.') >= 0 && !/^\d{1,3}(\.\d{3})+$/.test(int)) throw new Error('ponto fora do milhar: ' + s);
  return R(int.replace(/\./g, '') + frac, '1' + '0'.repeat(frac.length));
}
function numeroOuFracao(s) { const m = s.split('/'); return m.length === 2 ? R(m[0], m[1]) : numero(s); }
const EM_BASE = { dia: ['tempo', 86400], dias: ['tempo', 86400], h: ['tempo', 3600], min: ['tempo', 60], s: ['tempo', 1],
  km: ['comp', 1000000], m: ['comp', 1000], cm: ['comp', 10], mm: ['comp', 1], kg: ['massa', 1000], g: ['massa', 1], L: ['cap', 1000], mL: ['cap', 1], cubinhos: ['vol', 1] };
const POR_EXTENSO = { 'meia hora': ['tempo', R(1800)], 'meio litro': ['cap', R(500)], 'meio quilo': ['massa', R(500)] };
const FRACAO_FALADA = { 'Metade': R(1, 2), 'Um terço': R(1, 3), 'Um quarto': R(1, 4), 'Dois terços': R(2, 3), 'Três quartos': R(3, 4) };
const NOME_DO_SOLIDO = { 'Cubo': 'cubo', 'Bloco retangular': 'bloco', 'Pirâmide de base quadrada': 'piramide', 'Prisma de base triangular': 'prisma', 'Cilindro': 'cilindro', 'Cone': 'cone', 'Esfera': 'esfera' };
/* O problema lido pelas palavras (a conta guardada na carta não é usada). */
const LEITURA_DO_PROBLEMA = [
  [/^(\d+) times com (\d+) jogadores\. Quantos jogadores\?$/, (a, b) => rMul(a, b)],
  [/^(\d+) caixas com (\d+) bombons\. Quantos bombons\?$/, (a, b) => rMul(a, b)],
  [/^(\d+) gatos\. Quantas patas ao todo\?$/, a => rMul(a, R(4))],
  [/^(\d+) aranhas\. Quantas patas ao todo\?$/, a => rMul(a, R(8))],
  [/^(\d+) figurinhas divididas entre (\d+) amigos\. Quantas para cada um\?$/, (a, b) => rDiv(a, b)],
  [/^(\d+) alunos em grupos de (\d+)\. Quantos grupos\?$/, (a, b) => rDiv(a, b)],
  [/^Tinha (\d+) bolinhas e ganhou (\d+)\. Quantas tem agora\?$/, (a, b) => rAdd(a, b)],
  [/^Na escola, (\d+) meninas e (\d+) meninos\. Quantas crianças\?$/, (a, b) => rAdd(a, b)],
  [/^Tinha (\d+) balas e comeu (\d+)\. Quantas sobraram\?$/, (a, b) => rSub(a, b)],
  [/^Um ônibus com (\d+) pessoas\. Desceram (\d+)\. Quantas ficaram\?$/, (a, b) => rSub(a, b)]
];
function conta(t) {
  let m = /^(\S+) (×|÷|\+|−) (\S+)$/.exec(t);
  if (m) { const a = numero(m[1]), b = numero(m[3]); return { '×': rMul, '÷': rDiv, '+': rAdd, '−': rSub }[m[2]](a, b); }
  m = /^(\d+)% de (\S+)$/.exec(t);
  if (m) return rMul(R(m[1], 100), numero(m[2]));
  throw new Error('conta que a prova não lê: ' + t);
}
/* { dim, v: 'n/d' ou nome } calculado do zero. */
function valorIndependente(f) {
  let m;
  switch (f.k) {
    case 'expr': return { dim: 'num', v: rTxt(conta(f.t)) };
    case 'num': case 'dec': return { dim: 'num', v: rTxt(numero(f.t)) };
    case 'frac': return { dim: 'num', v: rTxt(R(f.n, f.d)) };
    case 'pct': m = /^(.+)%$/.exec(f.t); return { dim: 'num', v: rTxt(rDiv(numero(m[1]), R(100))) };
    case 'qtd': {
      if (POR_EXTENSO[f.t]) return { dim: POR_EXTENSO[f.t][0], v: rTxt(POR_EXTENSO[f.t][1]) };
      const i = f.t.lastIndexOf(' '), u = EM_BASE[f.t.slice(i + 1)];
      if (!u) throw new Error('unidade que a prova não conhece: ' + f.t);
      return { dim: u[0], v: rTxt(rMul(numeroOuFracao(f.t.slice(0, i)), R(u[1]))) };
    }
    case 'hora': m = /^(\d+):(\d\d)$/.exec(f.t); return { dim: 'hora', v: String((Number(m[1]) % 12) * 60 + Number(m[2])) };
    case 'texto':
      if (FRACAO_FALADA[f.t]) return { dim: 'num', v: rTxt(FRACAO_FALADA[f.t]) };
      if (NOME_DO_SOLIDO[f.t]) return { dim: 'forma', v: NOME_DO_SOLIDO[f.t] };
      throw new Error('texto que a prova não lê: ' + f.t);
    case 'prob':
      for (const [re, fn] of LEITURA_DO_PROBLEMA) { m = re.exec(f.t); if (m) return { dim: 'num', v: rTxt(fn(...m.slice(1).map(x => R(x)))) }; }
      throw new Error('problema que a prova não lê: ' + f.t);
    case 'fig':
      if (f.fig === 'pizza' || f.fig === 'barra') return { dim: 'num', v: rTxt(R(f.n, f.d)) };
      if (f.fig === 'cubos') return { dim: 'vol', v: rTxt(R(f.a * f.b * f.c)) };
      if (f.fig === 'solido' || f.fig === 'planificacao') return { dim: 'forma', v: f.nome };
      if (f.fig === 'relogio') return { dim: 'hora', v: String((f.h % 12) * 60 + f.m) };
  }
  throw new Error('face que a prova não lê: ' + JSON.stringify(f));
}
const chaveInd = f => { const x = valorIndependente(f); return x.dim + '=' + x.v; };
/* O número que a criança lê na carta, sem conta nenhuma (a regra da magnitude, refeita). */
function numeroAVista(f) {
  if (['expr', 'num', 'dec', 'frac', 'prob'].includes(f.k) || (f.k === 'fig' && (f.fig === 'pizza' || f.fig === 'barra'))) return valorIndependente(f).v;
  if (f.k === 'pct') return rTxt(numero(f.t.slice(0, -1)));
  if (f.k === 'qtd' && !POR_EXTENSO[f.t]) return rTxt(numeroOuFracao(f.t.slice(0, f.t.lastIndexOf(' '))));
  return null;
}
/* O atalho de superfície, refeito: os algarismos que passam de uma carta para a outra. */
function algarismos(f) {
  const limpa = s => s.replace(/[^0-9]/g, '').replace(/^0+/, '').replace(/0+$/, '') || '0';
  if (f.k === 'dec' || f.k === 'pct') return limpa(f.t);
  if (f.k === 'frac' && /^10+$/.test(String(f.d))) return limpa(String(f.n));
  return null;
}
const deSuperficie = (a, b) => algarismos(a) !== null && algarismos(a) === algarismos(b);
/* O número escrito como a escola: ponto de milhar a partir de 1.000, em todo lugar. */
function formatoEscolar(s) {
  const int = s.split(',')[0], valor = Number(int.replace(/\./g, ''));
  return valor >= 1000 ? /^\d{1,3}(\.\d{3})+$/.test(int) : /^\d+$/.test(int);
}
/* Os números escritos num enunciado, como texto e como valor. */
function numerosDoTexto(t) {
  return (String(t).match(/\d+(?:\.\d{3})*(?:,\d+)?/g) || []).map(s => ({ s, v: rTxt(numero(s)) }));
}

/* A MATRIZ DE CONFLITOS SEMÂNTICOS, escrita à mão e à parte das leituras do motor.
 * Conflito semântico NÃO é equivalência: são duas cartas de pares diferentes que
 * uma criança (ou um professor) poderia razoavelmente juntar. O motor só as
 * separa; nunca vira par. Fica de fora, de propósito, o que é concepção errada
 * (contar a parte não pintada, 1/5 lido como 0,5): separar isso tiraria do jogo o
 * que vale a pena exercitar. E os operandos de conta (o 4 de 32 ÷ 4 com outro 4),
 * que na tabuada se repetem sempre. Volume com sólido e hora com duração estão logo
 * acima; números de enunciado, na conferência das cartas de problema. */
const MEIO_POR_EXTENSO = { 'meia hora': 1, 'meio litro': 1, 'meio quilo': 1 };
function oQueAPalavraDiz(c) {
  if (c.face.k === 'texto' && FRACAO_FALADA[c.face.t]) return rTxt(FRACAO_FALADA[c.face.t]);
  if (c.face.k === 'qtd' && MEIO_POR_EXTENSO[c.face.t]) return '1/2';
  return null;
}
function conflitoSemantico(a, b, vi) {
  const nb = numeroAVista(b.face), vb = vi.get(b);
  // a fração dita por palavra (Metade, meia hora, meio litro) com o mesmo número escrito noutro par
  const pa = oQueAPalavraDiz(a);
  if (pa && (nb === pa || oQueAPalavraDiz(b) === pa)) return '"' + a.face.t + '" com ' + (b.face.t || JSON.stringify(b.face));
  // a hora cheia do relógio com o número da hora
  const hora = a.face.k === 'hora' ? a.face.t.split(':').map(Number) : (a.face.k === 'fig' && a.face.fig === 'relogio' ? [a.face.h, a.face.m] : null);
  if (hora && hora[1] === 0 && nb === hora[0] + '/1') return 'a hora ' + hora[0] + ':00 com o número ' + hora[0];
  // a porcentagem de uma quantidade: o p% casa com p/100 de outro par, e os números escritos com o mesmo número
  const m = a.face.k === 'expr' ? /^(\S+)% de (\S+)$/.exec(a.face.t) : null;
  if (m) {
    const pct = rTxt(rDiv(numero(m[1]), R(100))), escritos = [rTxt(numero(m[1])), rTxt(numero(m[2]))];
    if (vb.dim === 'num' && vb.v === pct) return a.face.t + ' com ' + (b.face.t || JSON.stringify(b.face)) + ' (a porcentagem)';
    if (escritos.includes(nb)) return a.face.t + ' com ' + (b.face.t || JSON.stringify(b.face)) + ' (o número escrito)';
  }
  return null;
}
/* O tabuleiro conferido do zero. Devolve a lista de defeitos (vazia se bom). */
function defeitosDoTabuleiro(tab, pedido) {
  const d = [], cartas = tab.cartas;
  if (cartas.length !== 2 * pedido.pares) d.push('cartas: ' + cartas.length + ' para ' + pedido.pares + ' pares');
  const porValor = {}, porPar = {};
  // o valor de cada carta, calculado uma vez (null se a prova não lê a face)
  const vi = new Map();
  for (const c of cartas) { try { vi.set(c, valorIndependente(c.face)); } catch (e) { vi.set(c, null); d.push(e.message); } }
  const kDe = c => vi.get(c) ? vi.get(c).dim + '=' + vi.get(c).v : '?';
  for (const c of cartas) {
    if (!vi.get(c)) continue;
    const k = kDe(c);
    (porValor[k] = porValor[k] || []).push(c);
    (porPar[c.par] = porPar[c.par] || []).push(c);
  }
  for (const k of Object.keys(porValor)) {
    const l = porValor[k];
    if (l.length !== 2) { d.push('o valor ' + k + ' está em ' + l.length + ' cartas'); continue; }
    if (l[0].par !== l[1].par) d.push('o valor ' + k + ' junta pares diferentes do motor');
    if (JSON.stringify(l[0].face) === JSON.stringify(l[1].face)) d.push('par com faces iguais: ' + k);
    if ((l[0].nivel === 3) && deSuperficie(l[0].face, l[1].face)) d.push('superfície no nível 3: ' + k);
  }
  for (const p of Object.keys(porPar)) if (porPar[p].length !== 2) d.push('o par ' + p + ' tem ' + porPar[p].length + ' cartas');
  const faces = new Set(), textos = new Set(), mags = {};
  for (const c of cartas) {
    const j = JSON.stringify(c.face);
    if (faces.has(j)) d.push('face repetida ' + j); faces.add(j);
    const t = c.face.k === 'frac' ? c.face.n + '/' + c.face.d : c.face.t;
    if (t !== undefined) { if (textos.has(t)) d.push('texto repetido ' + t); textos.add(t); }
    const n = vi.get(c) ? numeroAVista(c.face) : null, k = kDe(c);
    if (n !== null) { if (mags[n] && mags[n] !== k) d.push('o número ' + n + ' aparece em pares diferentes (' + mags[n] + ' e ' + k + ')'); mags[n] = mags[n] || k; }
    if (c.face.k === 'prob' && c.face.t.split(/\s+/).length > 10) d.push('problema com mais de 10 palavras: ' + c.face.t);
    if (['num', 'dec'].includes(c.face.k) && !formatoEscolar(c.face.t)) d.push('número fora do formato: ' + c.face.t);
    if (c.face.k === 'expr' && /[×÷+−]/.test(c.face.t) && !c.face.t.split(' ').filter((x, i) => i !== 1).every(formatoEscolar)) d.push('conta fora do formato: ' + c.face.t);
    if (c.face.k === 'qtd' && /^[\d.,]+ /.test(c.face.t) && !formatoEscolar(c.face.t.split(' ')[0])) d.push('medida fora do formato: ' + c.face.t);
    if (c.face.k === 'prob') for (const x of numerosDoTexto(c.face.t)) {
      if (!formatoEscolar(x.s)) d.push('enunciado fora do formato: ' + c.face.t);
      for (const o of cartas) {
        if (o === c || !vi.get(o) || kDe(o) === k) continue;
        const ot = o.face.k === 'frac' ? o.face.n + '/' + o.face.d : o.face.t;
        if (numeroAVista(o.face) === x.v || ot === x.s) d.push('o número ' + x.s + ' do enunciado "' + c.face.t + '" é a carta ' + ot + ' de outro par');
      }
    }
    if (c.nivel > pedido.nivelMax) d.push('nível ' + c.nivel + ' acima de ' + pedido.nivelMax);
    if (pedido.familias && !pedido.familias.includes(c.familia)) d.push('família fora: ' + c.familia);
    if (pedido.topicos && !pedido.topicos.includes(c.topico)) d.push('tópico fora: ' + c.topico);
    if (pedido.tabuadas && c.familia === 'tabuada' && c.face.k === 'expr') {
      const m = /^(\d+) (×|÷) (\d+)$/.exec(c.face.t);
      const ok = m && (m[2] === '×' ? pedido.tabuadas.includes(+m[1]) || pedido.tabuadas.includes(+m[3]) : pedido.tabuadas.includes(+m[3]));
      if (!ok) d.push('tabuada fora: ' + c.face.t);
    }
  }
  if (cartas.filter(c => c.face.k === 'prob').length > 2) d.push('mais de 2 cartas de problema');
  const lidas = cartas.filter(c => vi.get(c));
  const formas = lidas.filter(c => vi.get(c).dim === 'forma').map(c => vi.get(c).v);
  if (formas.includes('cubo') && formas.includes('bloco')) d.push('cubo e bloco retangular no mesmo tabuleiro');
  // o relógio lido com os ponteiros trocados não pode cair na hora de outro par
  const horas = new Set(lidas.filter(c => vi.get(c).dim === 'hora').map(c => vi.get(c).v));
  for (const c of lidas) {
    if (c.face.k === 'fig' && c.face.fig === 'relogio' && c.face.m % 5 === 0) {
      const trocada = String(((c.face.m / 5) % 12) * 60 + (c.face.h % 12) * 5);
      if (trocada !== vi.get(c).v && horas.has(trocada)) d.push('relógio com ponteiros trocados vira outra hora do tabuleiro');
    }
  }
  // Associações que um professor aceitaria, escritas aqui À PARTE das leituras do
  // motor (o bloco de cubinhos é um sólido; a hora do relógio se lê como duração):
  // uma ausência na lista do motor não se esconde atrás da mesma lista na prova.
  const ehBlocoOuCubo = c => vi.get(c).dim === 'forma' && (vi.get(c).v === 'cubo' || vi.get(c).v === 'bloco');
  const ehCubinhos = c => c.face.k === 'fig' && c.face.fig === 'cubos';
  const minutosDaHora = c => c.face.k === 'hora' ? Number(c.face.t.split(':')[0]) * 60 + Number(c.face.t.split(':')[1])
    : (c.face.k === 'fig' && c.face.fig === 'relogio' ? c.face.h * 60 + c.face.m : null);
  const minutosDaDuracao = c => { if (vi.get(c).dim !== 'tempo') return null; const [n, q] = vi.get(c).v.split('/').map(Number); return n / q / 60; };
  for (const a of lidas) for (const b of lidas) {
    if (a === b || kDe(a) === kDe(b)) continue;
    if (ehCubinhos(a) && ehBlocoOuCubo(b)) d.push('cubinhos e um sólido de outro par na mesma mesa (' + vi.get(b).v + ')');
    const h = minutosDaHora(a), t = minutosDaDuracao(b);
    if (h !== null && t !== null && h === t) d.push('a hora ' + (a.face.t || a.face.h + ':' + String(a.face.m).padStart(2, '0')) + ' e a duração de ' + t + ' min em pares diferentes');
    const conflito = conflitoSemantico(a, b, vi);
    if (conflito) d.push('conflito semântico entre pares diferentes: ' + conflito);
  }
  return d;
}

// ==================================================================== 1. as famílias
secao('1. As famílias e os candidatos, pelo segundo cálculo');
const BANCO = JSON.parse(fs.readFileSync(path.join(RAIZ, 'banco', 'topicos', 'matematica.json'), 'utf8'));
const TOPICOS = {};
(function andar(x) {
  if (Array.isArray(x)) x.forEach(andar);
  else if (x && typeof x === 'object') { if (typeof x.id === 'string' && /^MAT\d\d-\d\d$/.test(x.id)) TOPICOS[x.id] = x; Object.values(x).forEach(andar); }
})(BANCO);
const FAMS = M.FAMILIAS.map(f => f.id);
const ruinsDeFamilia = M.FAMILIAS.filter(f => !(f.id && TOPICOS[f.topico] && f.anos.includes(TOPICOS[f.topico].serie) && f.tema && M.GRUPOS.includes(f.grupo) &&
  f.titulo && f.assunto && f.exemplo && typeof f.gerar === 'function' && f.niveis.length && f.niveis.every(n => [1, 2, 3].includes(n)))).map(f => f.id);
conf(FAMS.length + ' famílias, todas com tópico do banco (do ano), tema, grupo, título, assunto, exemplo e níveis', ruinsDeFamilia, []);
conf('os títulos dos tópicos no motor são os do banco', Object.keys(M.TITULOS_DOS_TOPICOS).filter(t => !TOPICOS[t] || TOPICOS[t].pt.titulo !== M.TITULOS_DOS_TOPICOS[t]), []);
conf('todo tópico das famílias tem título no motor', M.FAMILIAS.filter(f => !M.TITULOS_DOS_TOPICOS[f.topico]).map(f => f.id), []);
const porAno = {};
M.FAMILIAS.forEach(f => f.anos.forEach(a => { (porAno[a] = porAno[a] || []).push(f.id); }));
conf('há famílias do 3º, 4º, 5º e 6º ano', ['03', '04', '05', '06'].map(a => (porAno[a] || []).length > 0), [true, true, true, true]);
conf('o 5º ano é o mais rico', Object.keys(porAno).every(a => porAno[a].length <= porAno['05'].length), true);
conf('a tabuada existe como família própria, com tema "Tabuada"', M.familia('tabuada') && M.familia('tabuada').tema, 'Tabuada');
{
  let total = 0, errados = [], superficie3 = [], marcaErrada = 0;
  const sementes = RAPIDO ? 3 : 25;
  for (const f of M.FAMILIAS) for (const n of [1, 2, 3]) for (let s = 0; s < sementes; s++) {
    for (const c of f.gerar(M.gerador('cand' + s), n, s % 2 ? { tabuadas: [3, 7] } : {})) {
      total++;
      let ia, ib;
      try { ia = chaveInd(c.a); ib = chaveInd(c.b); } catch (e) { errados.push(f.id + ': ' + e.message); continue; }
      if (ia !== ib) errados.push(f.id + ' n' + n + ': ' + M.descreverFace(c.a) + ' (' + ia + ') não vale ' + M.descreverFace(c.b) + ' (' + ib + ')');
      if (c.superficie !== deSuperficie(c.a, c.b)) marcaErrada++;
      if (n === 3 && deSuperficie(c.a, c.b)) superficie3.push(f.id + ': ' + M.descreverFace(c.a) + ' e ' + M.descreverFace(c.b));
    }
  }
  prop(total + ' candidatos de todas as famílias e níveis: cada par vale o mesmo pelo segundo cálculo', errados.length === 0, ['--envenenado-hora-de-100']);
  if (errados.length) console.log('        ' + errados.slice(0, 5).join('\n        '));
  conf('a marca `superficie` de cada candidato confere com a refeita pela prova', marcaErrada, 0);
  prop('nenhum candidato do nível 3 é de superfície (0,35 com 35%, 3/10 com 0,3)', superficie3.length === 0, ['--envenenado-superficie-no-3']);
  if (superficie3.length) console.log('        ' + superficie3.slice(0, 3).join('\n        '));
  conf('existem pares de superfície nos níveis 1 e 2 (ali eles ajudam a ver a ligação)',
    M.familia('porcentagem_5').gerar(M.gerador(1), 2).some(c => c.superficie), true);
}

// ==================================================================== 2. tabuleiros com sementes
secao('2. Tabuleiros com sementes: até a capacidade sai e confere; acima, poucos_pares declarado');
const TAMS = M.TAMANHOS.map(t => t.pares);
const S_SOZINHA = RAPIDO ? 30 : 2000, S_DUPLA = RAPIDO ? 2 : 10, S_ACIMA = RAPIDO ? 3 : 40, S_ANO = RAPIDO ? 30 : 2000, S_RECOMENDADO = RAPIDO ? 50 : 5000, S_MISTO = RAPIDO ? 5 : 60;
const contagem = { tabuleiros: 0, poucos: 0, combinacoes: 0 };
const defeitos = [], calados = [], inesperados = [], acimaQueSaiu = [], poucosDeclarados = [];
const temaSumiu = [];
/* Roda uma seleção em todos os tamanhos e níveis. */
function rodar(rotulo, selecao, sementes, opcoesDeRodada) {
  const o = opcoesDeRodada || {};
  for (const nivelMax of (o.niveis || [1, 2, 3])) {
    let cap;
    try { cap = M.capacidade(selecao, nivelMax); } catch (e) { inesperados.push(rotulo + ' capacidade: ' + (e.codigo || e.message)); continue; }
    for (const pares of (o.tamanhos || TAMS)) {
      contagem.combinacoes++;
      const dentro = pares <= cap, n = dentro ? sementes : Math.min(sementes, S_ACIMA);
      let poucos = 0;
      for (let s = 0; s < n; s++) {
        const pedido = Object.assign({}, selecao, { pares, nivelMax, semente: rotulo + ':' + s });
        let tab;
        try { tab = M.montarTabuleiro(pedido); } catch (e) {
          if (e.codigo === 'poucos_pares') { poucos++; contagem.poucos++; if (!(e.achados < pares && e.pedidos === pares)) inesperados.push(rotulo + ': poucos_pares sem a contagem'); continue; }
          inesperados.push(rotulo + ' ' + pares + ' pares n' + nivelMax + ': ' + (e.codigo || e.message)); continue;
        }
        contagem.tabuleiros++;
        if (!dentro) acimaQueSaiu.push(rotulo + ' ' + pares + ' pares n' + nivelMax + ' (capacidade ' + cap + ')');
        const confere = M.conferirTabuleiro(tab);
        if (confere.length) defeitos.push(rotulo + ': o conferidor recusou o que o motor montou: ' + confere[0].texto);
        const d = defeitosDoTabuleiro(tab, { pares, nivelMax, familias: selecao.familias, topicos: selecao.topicos, tabuadas: selecao.tabuadas });
        if (d.length) defeitos.push(rotulo + ' ' + pares + ' pares n' + nivelMax + ' semente ' + s + ': ' + d[0]);
        if (tab.cartas.length !== 2 * pares) calados.push(rotulo + ': ' + tab.cartas.length + ' cartas para ' + pares + ' pares');
        // nenhum tema some: com pares para todos, cada família escolhida aparece
        if (o.equilibrio && selecao.familias && pares >= selecao.familias.length) {
          const capSo = o.capSozinha[nivelMax];
          const faltam = selecao.familias.filter(id => capSo[id] > 0 && !tab.cartas.some(c => c.familia === id));
          if (faltam.length) temaSumiu.push(rotulo + ' ' + pares + ' pares n' + nivelMax + ': ' + faltam.join(', '));
        }
      }
      if (dentro && poucos) inesperados.push(rotulo + ' ' + pares + ' pares n' + nivelMax + ': poucos_pares em ' + poucos + ' de ' + n + ' sementes, dentro da capacidade ' + cap);
      if (!dentro) poucosDeclarados.push({ rotulo, pares, nivelMax, cap, poucos, de: n });
    }
  }
}
const inicio = Date.now();
const capSozinha = { 1: {}, 2: {}, 3: {} };
for (const id of FAMS) for (const n of [1, 2, 3]) capSozinha[n][id] = M.capacidade({ familias: [id] }, n);
for (const id of FAMS) rodar('só ' + id, { familias: [id] }, S_SOZINHA);
const dSozinha = Date.now() - inicio;
for (let i = 0; i < FAMS.length; i++) for (let j = i + 1; j < FAMS.length; j++) rodar(FAMS[i] + '+' + FAMS[j], { familias: [FAMS[i], FAMS[j]] }, S_DUPLA, { equilibrio: true, capSozinha });
for (const ano of ['03', '04', '05', '06']) rodar('ano ' + ano, { ano }, S_ANO);
for (const ano of ['03', '04', '05', '06']) rodar('recomendado ' + ano, { topicos: M.RECOMENDADO[ano].topicos }, ano === '05' ? S_RECOMENDADO : S_ANO);
const sorteio = M.gerador('mistos da prova');
for (let k = 0; k < (RAPIDO ? 6 : 40); k++) {
  const tam = 3 + Math.floor(sorteio() * 3), ids = M.embaralhar(FAMS, sorteio).slice(0, tam);
  rodar('misto ' + ids.join('+'), { familias: ids }, S_MISTO, { equilibrio: true, capSozinha });
}
rodar('tabuadas 6, 7 e 8', { familias: ['tabuada'], tabuadas: [6, 7, 8] }, S_SOZINHA);
rodar('tabuada do 2', { familias: ['tabuada'], tabuadas: [2] }, S_DUPLA * 10);
const duracao = Math.round((Date.now() - inicio) / 1000);
console.log('        ' + contagem.tabuleiros + ' tabuleiros montados em ' + contagem.combinacoes + ' combinações (família, nível, tamanho), ' + contagem.poucos +
  ' poucos_pares, em ' + duracao + ' s (sozinhas: ' + Math.round(dSozinha / 1000) + ' s)');
prop('todo tabuleiro montado passa no conferidor e no segundo cálculo (valor, par, faces, textos, números à vista, nível, tópico, problemas, superfície)',
  defeitos.length === 0, ['--envenenado-sem-leituras', '--envenenado-hora-de-100', '--envenenado-superficie-no-3', '--envenenado-problemas-sem-teto', '--envenenado-sem-marcas']);
if (defeitos.length) console.log('        ' + defeitos.slice(0, 6).join('\n        '));
prop('nenhum tabuleiro menor calado: todo tabuleiro tem 2 cartas por par pedido', calados.length === 0, ['--envenenado-menor-calado']);
{
  // a reserva do montador: para cada família sozinha e cada dupla, em cada nível, a composição
  // que provou a capacidade monta um tabuleiro com exatamente a capacidade, e ele passa nos dois cálculos
  const ruins = [];
  let vistas = 0;
  const selecoes = FAMS.map(id => [id]);
  for (let i = 0; i < FAMS.length; i++) for (let j = i + 1; j < FAMS.length; j++) selecoes.push([FAMS[i], FAMS[j]]);
  for (const ids of selecoes) for (const nv of [1, 2, 3]) {
    const cap = M.capacidade({ familias: ids }, nv);
    if (cap < M.PISO_DE_PARES) continue;
    let tab;
    try { tab = M.testemunho({ familias: ids, pares: cap, nivelMax: nv, semente: 'reserva' }); } catch (e) { ruins.push(ids.join('+') + ' n' + nv + ': ' + (e.codigo || e.message)); continue; }
    vistas++;
    const d = defeitosDoTabuleiro(tab, { pares: cap, nivelMax: nv, familias: ids });
    if (tab.cartas.length !== 2 * cap || M.conferirTabuleiro(tab).length || d.length) ruins.push(ids.join('+') + ' n' + nv + ': ' + (d[0] || 'cartas ' + tab.cartas.length));
  }
  console.log('        ' + vistas + ' reservas conferidas (famílias sozinhas e em dupla, três níveis)');
  prop('a reserva (a composição que provou a capacidade) é um tabuleiro válido com a capacidade inteira', vistas > 0 && ruins.length === 0, ['--envenenado-capacidade-otimista', '--envenenado-sem-marcas']);
  if (ruins.length) console.log('        ' + ruins.slice(0, 6).join('\n        '));
}
prop('dentro da capacidade, nenhuma semente cai em poucos_pares nem em outro erro', inesperados.length === 0, ['--envenenado-capacidade-otimista']);
if (inesperados.length) console.log('        ' + inesperados.slice(0, 6).join('\n        '));
prop('acima da capacidade, toda semente sai em poucos_pares declarado (' + poucosDeclarados.length + ' combinações)', acimaQueSaiu.length === 0 &&
  poucosDeclarados.every(p => p.poucos === p.de), ['--envenenado-menor-calado', '--envenenado-problemas-sem-teto']);
if (acimaQueSaiu.length) console.log('        ' + acimaQueSaiu.slice(0, 4).join('\n        '));
conf('no misto, nenhum tema some quando o tamanho comporta todos', temaSumiu, []);
conf('toda capacidade calculada é exata (nenhuma busca bateu no limite)', M.buscasCortadas(), []);
const recomendado5 = poucosDeclarados.filter(p => (p.rotulo === 'recomendado 05' || p.rotulo === 'ano 05') && (p.pares === 6 || p.pares === 8));
conf('o 5º ano (o misto do ano e o recomendado) com 6 e 8 pares nunca cai em poucos_pares, em nenhum nível', recomendado5, []);
conf('só tabuada sai com 6, 8, 10 e 12 pares em todo nível', [1, 2, 3].map(n => capSozinha[n].tabuada), [12, 12, 12]);
conf('só problemas: no máximo 2 cartas de problema por tabuleiro, então 2 pares', [1, 2, 3].map(n => capSozinha[n].problemas_5), [2, 2, 2]);
conf('só sólidos do 6º: 6 pares (o cubo também é bloco retangular, os dois não saem juntos)', capSozinha[1].solidos_6, 6);
// as combinações de uma família só que dão poucos_pares, por capacidade
const resumoPoucos = {};
poucosDeclarados.filter(p => p.rotulo.startsWith('só ')).forEach(p => {
  const k = p.rotulo.slice(3) + ' n' + p.nivelMax;
  resumoPoucos[k] = 'cabem ' + p.cap;
});
console.log('        famílias sozinhas que não chegam a 12 pares (capacidade por nível):');
FAMS.forEach(id => { const c = [1, 2, 3].map(n => capSozinha[n][id]); if (c.some(x => x < 12)) console.log('          ' + id + ': ' + c.join(' / ')); });
{
  const a = M.montarTabuleiro({ ano: '05', pares: 8, nivelMax: 2, semente: 'igual' }), b = M.montarTabuleiro({ ano: '05', pares: 8, nivelMax: 2, semente: 'igual' });
  const c = M.montarTabuleiro({ ano: '05', pares: 8, nivelMax: 2, semente: 'outra' });
  conf('a mesma semente dá o mesmo tabuleiro; outra semente, outro', [JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a) === JSON.stringify(c)], [true, false]);
  conf('pedido fora da regra é recusado com código', [erroDe(() => M.montarTabuleiro({ ano: '05', pares: 13 })), erroDe(() => M.montarTabuleiro({ ano: '05', nivelMax: 4 })),
    erroDe(() => M.montarTabuleiro({ familias: ['nao_existe'] })), erroDe(() => M.montarTabuleiro({})), erroDe(() => M.montarTabuleiro({ familias: ['tabuada'], tabuadas: [1, 11] }))],
  ['tamanho', 'nivel', 'familia_desconhecida', 'sem_familias', 'tabuadas']);
  conf('o ano nunca bloqueia: família do 3º com a do 6º monta', M.montarTabuleiro({ familias: ['relogio_3', 'volume_6'], pares: 8, nivelMax: 2, semente: 1, ano: '05' }).cartas.length, 16);
}

// ==================================================================== 3. venenos de tabuleiro feitos à mão
secao('3. Venenos de tabuleiro: o conferidor TEM de recusar (e o certo passa)');
const F = {
  num: t => ({ k: 'num', t }), expr: t => ({ k: 'expr', t }), frac: (n, d) => ({ k: 'frac', n, d }), dec: t => ({ k: 'dec', t }), pct: t => ({ k: 'pct', t }),
  qtd: (t, n, d, unidade) => ({ k: 'qtd', t, valor: { n, d }, unidade }), cubos: (a, b, c) => ({ k: 'fig', fig: 'cubos', a, b, c }),
  pizza: (n, d) => ({ k: 'fig', fig: 'pizza', n, d }), solido: nome => ({ k: 'fig', fig: 'solido', nome }), texto: t => ({ k: 'texto', t })
};
function tabuleiroDeMao(pares, pedido) {
  const cartas = [];
  pares.forEach(([a, b, familia, nivel], i) => {
    const f = M.familia(familia);
    [a, b].forEach(face => cartas.push({ id: 'c' + (cartas.length + 1), par: 'p' + (i + 1), face, familia, topico: f.topico, nivel }));
  });
  return { versao: 1, jogo: 'memoria', semente: null, pedido: Object.assign({ topicos: null, familias: null, ano: '05', tabuadas: null, pares: pares.length, nivelMax: 2 }, pedido || {}), cartas };
}
const CERTOS = [
  [F.frac(1, 2), F.dec('0,5'), 'fracao_decimal_5', 1],
  [F.expr('7 × 8'), F.num('56'), 'contas_5', 1],
  [F.cubos(2, 2, 2), F.qtd('8 cubinhos', 8, 1, 'cubinhos'), 'volume_5', 1],
  [F.pizza(1, 4), F.frac(1, 4), 'figura_fracao_5', 1],
  [F.qtd('1 h', 1, 1, 'h'), F.qtd('60 min', 60, 1, 'min'), 'tempo_5', 1],
  [F.solido('cilindro'), F.texto('Cilindro'), 'solidos_5', 1]
];
const PAR_CUBO = [F.solido('cubo'), F.texto('Cubo'), 'solidos_5', 1], PAR_BLOCO = [F.solido('bloco'), F.texto('Bloco retangular'), 'solidos_5', 2];
const RELOGIO_4 = [{ k: 'fig', fig: 'relogio', h: 4, m: 0 }, { k: 'hora', t: '4:00' }, 'relogio_3', 1];
const codigos = tab => [...new Set(M.conferirTabuleiro(tab).map(p => p.codigo))].sort();
conf('controle positivo: o tabuleiro certo feito à mão passa', codigos(tabuleiroDeMao(CERTOS)), []);
conf('controle positivo: o relógio 4:00 sem 4 h na mesa passa', codigos(tabuleiroDeMao(CERTOS.concat([RELOGIO_4]))), []);
const MEIA_HORA = [F.qtd('meia hora', 1, 2, 'h'), F.qtd('30 min', 30, 1, 'min'), 'tempo_5', 1];
const PCT_DE = [F.expr('50% de 90'), F.num('45'), 'porcentagem_6', 1];
conf('controle positivo: meia hora sem 1/2 nem 0,5 na mesa passa', codigos(tabuleiroDeMao(CERTOS.slice(1).concat([MEIA_HORA]))), []);
conf('controle positivo: 50% de 90 sem 1/2, 50 nem 90 na mesa passa', codigos(tabuleiroDeMao(CERTOS.slice(1).concat([PCT_DE]))), []);
conf('controle positivo: Cubo sem cubinhos na mesa passa', codigos(tabuleiroDeMao([CERTOS[0], CERTOS[1], CERTOS[3], CERTOS[4], PAR_CUBO])), []);
const PROB16 = { k: 'prob', t: '16 figurinhas divididas entre 4 amigos. Quantas para cada um?', conta: '16 ÷ 4' };
conf('controle positivo: o mesmo problema sem 16 nem 4 × 4 na mesa passa', codigos(tabuleiroDeMao(CERTOS.slice(0, 4).concat([[PROB16, F.num('4'), 'problemas_5', 1], [F.expr('5 × 5'), F.num('25'), 'contas_5', 1]]))), []);
const venenosDeMao = [
  ['3 × 4 e 6 × 2 no mesmo tabuleiro', tabuleiroDeMao(CERTOS.concat([[F.expr('3 × 4'), F.num('12'), 'contas_5', 1], [F.expr('6 × 2'), F.expr('24 ÷ 2'), 'contas_5', 1]])), ['chave_repetida', 'nao_concluivel']],
  ['1/2 e 0,5 com 50%', (() => { const t = tabuleiroDeMao(CERTOS); t.cartas.push({ id: 'c99', par: 'p1', face: F.pct('50%'), familia: 'porcentagem_5', topico: 'MAT05-06', nivel: 1 }); t.pedido.pares = 6; return t; })(),
    ['chave_repetida', 'nao_concluivel', 'numero_de_cartas']],
  ['60 min com 6 × 10', tabuleiroDeMao(CERTOS.concat([[F.expr('6 × 10'), F.expr('120 ÷ 2'), 'contas_5', 1]])), ['leitura_ambigua']],
  ['1 L e 1.000 mL com 1 km e 1.000 m', tabuleiroDeMao(CERTOS.slice(0, 4).concat([[F.qtd('1 L', 1, 1, 'L'), F.qtd('1.000 mL', 1000, 1, 'mL'), 'capacidade_massa_5', 1],
    [F.qtd('1 km', 1, 1, 'km'), F.qtd('1.000 m', 1000, 1, 'm'), 'comprimento_5', 2]])), ['leitura_ambigua']],
  ['carta sem par', (() => { const t = tabuleiroDeMao(CERTOS); t.cartas.pop(); return t; })(), ['nao_concluivel', 'numero_de_cartas', 'sem_par']],
  ['par com faces iguais', tabuleiroDeMao(CERTOS.concat([[F.num('12'), F.num('12'), 'contas_5', 1]])), ['face_repetida', 'faces_iguais']],
  ['nível acima do pedido', tabuleiroDeMao(CERTOS, { nivelMax: 1 }).cartas.length && (() => { const t = tabuleiroDeMao(CERTOS, { nivelMax: 1 }); t.cartas.slice(0, 2).forEach(c => { c.nivel = 2; }); return t; })(), ['nivel_acima']],
  ['tópico fora do pedido', tabuleiroDeMao(CERTOS, { topicos: ['MAT05-04', 'MAT05-09', 'MAT05-03', 'MAT05-10', 'MAT05-08'] }), ['topico_fora']],
  ['três cartas de problema', tabuleiroDeMao(CERTOS.slice(0, 3).concat([
    [{ k: 'prob', t: '3 gatos. Quantas patas ao todo?', conta: '3 × 4' }, F.num('12'), 'problemas_5', 1],
    [{ k: 'prob', t: '4 times com 11 jogadores. Quantos jogadores?', conta: '4 × 11' }, F.num('44'), 'problemas_5', 1],
    [{ k: 'prob', t: 'Tinha 25 balas e comeu 6. Quantas sobraram?', conta: '25 − 6' }, F.num('19'), 'problemas_5', 1]])), ['problemas_demais']],
  ['superfície no nível 3', tabuleiroDeMao(CERTOS.concat([[F.dec('0,35'), F.pct('35%'), 'porcentagem_5', 3]]), { nivelMax: 3 }), ['superficie_no_nivel_alto']],
  ['tabuada fora das pedidas', tabuleiroDeMao([[F.expr('6 × 7'), F.num('42'), 'tabuada', 2], [F.expr('3 × 3'), F.num('9'), 'tabuada', 1]], { tabuadas: [6, 7], familias: ['tabuada'] }), ['tabuada_fora']],
  ['cubo com bloco retangular', tabuleiroDeMao([CERTOS[0], CERTOS[1], CERTOS[3], CERTOS[4], PAR_CUBO, PAR_BLOCO]), ['leitura_ambigua']],
  ['cubinhos 2 × 2 × 2 com Cubo', tabuleiroDeMao(CERTOS.concat([PAR_CUBO])), ['leitura_ambigua']],
  ['cubinhos com Bloco retangular', tabuleiroDeMao(CERTOS.slice(0, 5).concat([PAR_BLOCO])), ['leitura_ambigua']],
  ['meia hora com 1/2 e 0,5', tabuleiroDeMao(CERTOS.concat([MEIA_HORA])), ['leitura_ambigua']],
  ['relógio 4:00 com o número 4', tabuleiroDeMao(CERTOS.concat([RELOGIO_4, [F.expr('2 × 2'), F.num('4'), 'contas_5', 1]])), ['leitura_ambigua']],
  ['50% de 90 com 1/2 e 0,5', tabuleiroDeMao(CERTOS.concat([PCT_DE])), ['leitura_ambigua']],
  ['relógio 4:00 com 4 h', tabuleiroDeMao(CERTOS.concat([RELOGIO_4, [F.qtd('4 h', 4, 1, 'h'), F.qtd('240 min', 240, 1, 'min'), 'tempo_5', 2]])), ['leitura_ambigua']],
  ['o 16 do enunciado com 16 e 4 × 4', tabuleiroDeMao(CERTOS.slice(0, 4).concat([[PROB16, F.num('4'), 'problemas_5', 1], [F.expr('4 × 4'), F.num('16'), 'contas_5', 1]])), ['leitura_ambigua']]
];
for (const [nome, tab, esperado] of venenosDeMao) {
  const obtido = codigos(tab);
  const venenos = { '60 min com 6 × 10': '--envenenado-sem-leituras', '1 L e 1.000 mL com 1 km e 1.000 m': '--envenenado-sem-leituras', '1/2 e 0,5 com 50%': '--envenenado-aceita-tres',
    'três cartas de problema': '--envenenado-problemas-sem-teto', 'superfície no nível 3': '--envenenado-superficie-no-3' }[nome];
  prop('veneno "' + nome + '": recusado com ' + esperado.join(', ') + ' (obtido: ' + obtido.join(', ') + ')', JSON.stringify(obtido) === JSON.stringify(esperado), venenos ? [venenos] : []);
}
conf('a partida não começa com tabuleiro recusado', erroDe(() => M.novaPartida({ tabuleiro: venenosDeMao[0][1], jogadores: [{ id: 'a' }] })), 'TABULEIRO_INVALIDO');

// ==================================================================== 4. a partida
secao('4. A partida');
function congelar(o) { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(congelar); } return o; }
const TAB = M.montarTabuleiro({ ano: '05', pares: 6, nivelMax: 2, semente: 'partida' });
/* Os pares pela prova (segundo cálculo), não pelo motor. */
function paresPelaProva(tab) {
  const g = {};
  tab.cartas.forEach(c => { (g[chaveInd(c.face)] = g[chaveInd(c.face)] || []).push(c.id); });
  return Object.values(g);
}
const PARES = paresPelaProva(TAB);
const nova = (jog, extra) => congelar(M.novaPartida(Object.assign({ tabuleiro: TAB, jogadores: jog || [{ id: 'ana', nome: 'Ana' }], inicio: '2026-12-10T14:00:00Z' }, extra || {})));
const J = (e, a) => congelar(M.jogar(e, a));
{
  let e = nova(), lances = [];
  const antes = JSON.stringify(e);
  PARES.forEach((p, i) => { e = J(e, { tipo: 'virar', carta: p[0] }); lances.push(e.lance.tipo); e = J(e, { tipo: 'virar', carta: p[1], em: i === PARES.length - 1 ? '2026-12-10T14:06:00Z' : undefined }); lances.push(e.lance.tipo); });
  conf('concluir: 6 pares virados certos dão par, par... e fim', lances.join(' '), 'virou par virou par virou par virou par virou par virou fim');
  conf('no fim: fase fim, 6 pares da Ana em 6 tentativas, sem erro de memória', [e.fase, e.pares.ana, e.tentativas, e.errosDeMemoria, e.cartas.every(c => c.estado === 'achada')], ['fim', 6, 6, 0, true]);
  conf('depois do fim, toda ação é recusada', [erroDe(() => M.jogar(e, { tipo: 'virar', carta: PARES[0][0] })), erroDe(() => M.jogar(e, { tipo: 'esconder' }))], ['ACABOU', 'ACABOU']);
  conf('o estado congelado não mudou (Object.freeze profundo, e o JSON igual)', JSON.stringify(nova()) === antes, true);
  const r = M.resumoDaPartida(e);
  conf('resumo: 6 pares, 6 tentativas, 6 minutos, tópicos com título do banco', [r.pares, r.tentativas, r.duracao, r.topicos.every(t => Object.values(M.TITULOS_DOS_TOPICOS).includes(t))], [6, 6, '6 minutos', true]);
  console.log('        relato: ' + r.texto);
}
{
  let e = nova();
  const [a, b] = [PARES[0][0], PARES[1][0]];
  e = J(e, { tipo: 'virar', carta: a });
  conf('mesma carta duas vezes (toque duplo na primeira) é recusada', erroDe(() => M.jogar(e, { tipo: 'virar', carta: a })), 'MESMA_CARTA');
  e = J(e, { tipo: 'virar', carta: b });
  conf('errar: a segunda errada deixa o par à mostra', [e.fase, e.lance.tipo, e.viradas.length, e.tentativas], ['mostrando_erro', 'errou', 2, 1]);
  prop('terceira carta com o par errado à mostra é recusada', erroDe(() => M.jogar(e, { tipo: 'virar', carta: PARES[2][0] })) === 'DUAS_VIRADAS', ['--envenenado-terceira-carta']);
  conf('toque duplo na segunda carta é recusado', erroDe(() => M.jogar(e, { tipo: 'virar', carta: b })), 'MESMA_CARTA');
  e = J(e, { tipo: 'esconder' });
  conf('esconder fecha as duas e volta a escolher (um jogador, a vez fica)', [e.fase, e.lance.tipo, e.cartas.filter(c => c.estado !== 'oculta').length, e.vez, e.lance.passouAVez], ['escolhendo_primeira', 'escondeu', 0, 0, false]);
  conf('esconder sem par errado à mostra é recusado; ação desconhecida também', [erroDe(() => M.jogar(e, { tipo: 'esconder' })), erroDe(() => M.jogar(e, { tipo: 'pular' })), erroDe(() => M.jogar(e, { tipo: 'virar', carta: 'c999' }))],
    ['NADA_A_ESCONDER', 'ACAO', 'CARTA_DESCONHECIDA']);
  // achar um par e tocar de novo: nunca conta duas vezes
  e = J(e, { tipo: 'virar', carta: PARES[3][0] }); e = J(e, { tipo: 'virar', carta: PARES[3][1] });
  conf('toque duplo na carta achada é recusado e o par conta uma vez', [erroDe(() => M.jogar(e, { tipo: 'virar', carta: PARES[3][1] })), e.pares.ana], ['CARTA_ACHADA', 1]);
  // erro de memória: a já foi vista; vira o par de a e depois outra carta
  e = J(e, { tipo: 'virar', carta: PARES[0][1] }); e = J(e, { tipo: 'virar', carta: PARES[4][0] });
  prop('erro de memória: virou o par de uma carta já vista e não foi buscá-la', e.errosDeMemoria === 1 && e.lance.erroDeMemoria === true, ['--envenenado-memoria-nao-conta']);
  e = J(e, { tipo: 'esconder' });
  e = J(e, { tipo: 'virar', carta: PARES[0][1] }); e = J(e, { tipo: 'virar', carta: PARES[0][0] });
  conf('o par conhecido achado depois de uma volta a mais conta 1 tentativa extra', e.porPar[e.chaves[e.cartas.findIndex(c => c.id === PARES[0][0])]].extra, 1);
  const m = JSON.parse(JSON.stringify(e)), x1 = M.jogar(e, { tipo: 'virar', carta: PARES[5][0] }), x2 = M.jogar(m, { tipo: 'virar', carta: PARES[5][0] });
  conf('JSON de ida e volta (localStorage): a partida continua igual', JSON.stringify(x1), JSON.stringify(x2));
  const vistasA = e.cartas.find(c => c.id === PARES[0][0]).vistasAntes;
  conf('por par, quantas vezes cada carta foi vista antes de achada', vistasA, 1);
}
{
  let e = nova([{ id: 'ana', nome: 'Ana' }, { id: 'prof', nome: 'Nathália', papel: 'professora' }]);
  e = J(e, { tipo: 'virar', carta: PARES[0][0] }); e = J(e, { tipo: 'virar', carta: PARES[0][1] });
  const depoisDoAcerto = e.vez;
  e = J(e, { tipo: 'virar', carta: PARES[1][0] }); e = J(e, { tipo: 'virar', carta: PARES[2][0] }); e = J(e, { tipo: 'esconder' });
  conf('dois jogadores: no acerto a vez fica; no erro, ao esconder, passa', [depoisDoAcerto, e.vez, e.lance.passouAVez, e.lance.vez], [0, 1, true, 'prof']);
  e = J(e, { tipo: 'encerrar', em: '2026-12-10T14:03:00Z' });
  const r = M.resumoDaPartida(e);
  conf('encerrada: fim com motivo e o resumo diz quantos dos pares', [e.fim.motivo, r.completa, r.pares], ['encerrada', false, 1]);
  console.log('        relato: ' + r.texto);
}
{
  let e = nova(null, { dicas: 1 });
  e = J(e, { tipo: 'virar', carta: PARES[0][0] });
  conf('dica sem o par visto é recusada', erroDe(() => M.jogar(e, { tipo: 'dica' })), 'SEM_DICA');
  e = J(e, { tipo: 'virar', carta: PARES[1][0] }); e = J(e, { tipo: 'esconder' });
  e = J(e, { tipo: 'virar', carta: PARES[1][1] }); e = J(e, { tipo: 'dica' });
  conf('dica acende o par já visto e conta; a segunda passa do limite', [e.lance.tipo, e.lance.carta, e.dicas.usadas, erroDe(() => M.jogar(e, { tipo: 'dica' }))], ['dica', PARES[1][0], 1, 'SEM_DICA']);
}
{
  // a combinação pela chave: ids de par trocados entre dois pares não mudam nada
  const t = JSON.parse(JSON.stringify(TAB));
  const a = t.cartas.find(c => c.id === PARES[0][0]), b = t.cartas.find(c => c.id === PARES[1][0]);
  [a.par, b.par] = [b.par, a.par];
  conf('ids de par trocados: o conferidor não olha o id (o tabuleiro vale)', M.conferirTabuleiro(t), []);
  let e = M.novaPartida({ tabuleiro: t, jogadores: [{ id: 'a' }] });
  e = M.jogar(e, { tipo: 'virar', carta: PARES[0][0] }); e = M.jogar(e, { tipo: 'virar', carta: PARES[0][1] });
  const certo = e.lance.tipo;
  let f2 = M.novaPartida({ tabuleiro: t, jogadores: [{ id: 'a' }] });
  const mesmoId = t.cartas.filter(c => c.par === a.par).map(c => c.id);
  f2 = M.jogar(f2, { tipo: 'virar', carta: mesmoId[0] }); f2 = M.jogar(f2, { tipo: 'virar', carta: mesmoId[1] });
  prop('par pela chave: com os ids trocados, as cartas de mesmo valor casam e as de mesmo id (valor diferente) não', certo === 'par' && f2.lance.tipo === 'errou', ['--envenenado-par-pelo-id']);
  // a face trocada por uma equivalente (1/2 vira 2/4) continua casando
  const t2 = tabuleiroDeMao(CERTOS); t2.cartas[0].face = F.frac(2, 4);
  let g = M.novaPartida({ tabuleiro: t2, jogadores: [{ id: 'a' }] });
  g = M.jogar(g, { tipo: 'virar', carta: 'c1' }); g = M.jogar(g, { tipo: 'virar', carta: 'c2' });
  conf('equivalência: 2/4 casa com 0,5', g.lance.tipo, 'par');
}
{
  // partidas inteiras simuladas: memória perfeita (mede a referência) e memória falha (invariantes)
  const simular = (tab, perfeita, al, jogadores) => {
    let e = M.novaPartida({ tabuleiro: tab, jogadores: jogadores || [{ id: 'a' }] });
    const visto = {}, chave = {}; tab.cartas.forEach(c => { chave[c.id] = chaveInd(c.face); });
    const conhecidoPar = () => { const g = {}; Object.keys(visto).forEach(id => { if (e.cartas.find(c => c.id === id).estado === 'oculta') (g[chave[id]] = g[chave[id]] || []).push(id); }); return Object.values(g).find(l => l.length === 2); };
    let passos = 0;
    while (e.fase !== 'fim' && passos++ < 2000) {
      if (e.fase === 'mostrando_erro') { e = M.jogar(e, { tipo: 'esconder' }); continue; }
      const ocultas = e.cartas.filter(c => c.estado === 'oculta').map(c => c.id), novas = ocultas.filter(id => !visto[id]);
      let id;
      if (e.fase === 'escolhendo_primeira') {
        const k = perfeita ? conhecidoPar() : null;
        id = k ? k[0] : (novas.length ? novas[Math.floor(al() * novas.length)] : ocultas[Math.floor(al() * ocultas.length)]);
      } else {
        const primeira = e.viradas[0], par = ocultas.find(x => chave[x] === chave[primeira] && visto[x]);
        if (perfeita && par) id = par;
        else { const pool = (perfeita ? novas : ocultas).filter(x => x !== primeira); id = pool.length ? pool[Math.floor(al() * pool.length)] : ocultas.find(x => x !== primeira); }
      }
      if (!perfeita && al() < 0.05) { try { M.jogar(e, { tipo: 'virar', carta: id }); } catch (x) { /* o toque duplo da criança */ } }
      e = M.jogar(e, { tipo: 'virar', carta: id }); visto[id] = 1;
    }
    return e;
  };
  const al = M.gerador('simulação');
  let soma = 0, n = RAPIDO ? 200 : 3000, errosPerfeita = 0;
  for (let s = 0; s < n; s++) { const e = simular(M.montarTabuleiro({ ano: '05', pares: 6, nivelMax: 2, semente: 'sim' + s }), true, al); soma += e.tentativas; errosPerfeita += e.errosDeMemoria; }
  const media = soma / n;
  conf('memória perfeita em ' + n + ' partidas de 6 pares: média ' + media.toFixed(2) + ' tentativas, perto da referência ' + M.referenciaDeTentativas(6) + ' (e zero erro de memória)',
    [Math.abs(media - 9.16) < (RAPIDO ? 0.6 : 0.2), errosPerfeita], [true, 0]);
  conf('a referência por tamanho (3 a 12 pares)', TAMS.map(M.referenciaDeTentativas), [4.3, 5.9, 9.2, 12.4, 15.6, 18.8]);
  let quebras = [];
  for (let s = 0; s < (RAPIDO ? 30 : 400); s++) {
    // quatro famílias sorteadas, só as combinações em que cabem 8 pares
    let fams, nivelMax = 1 + (s % 3);
    do { fams = M.embaralhar(FAMS, al).slice(0, 4); } while (M.capacidade({ familias: fams }, nivelMax) < 8);
    const tab = M.montarTabuleiro({ familias: fams, pares: 8, nivelMax, semente: 'falha' + s });
    let e;
    try { e = simular(tab, false, al, [{ id: 'a' }, { id: 'b' }]); } catch (x) { quebras.push(x.codigo || x.message); continue; }
    const tent = e.registros.length, pares = e.pares.a + e.pares.b;
    if (e.fase !== 'fim' || pares !== 8 || e.tentativas !== tent || e.errosDeMemoria > tent || e.tentativasPorJogador.a + e.tentativasPorJogador.b !== tent) quebras.push('invariante');
  }
  conf('partidas com memória falha, dois jogadores e toques duplos: terminam com todos os pares e contas fechadas', quebras, []);
}

// ==================================================================== 5. resumo e recomendação
secao('5. Resumo e recomendação');
{
  const r5 = M.recomendacao({ ano: '5º' });
  conf('5º ano: frações, decimais e porcentagens, 6 pares, nível até 2, sem cronômetro', [r5.config.topicos, r5.config.pares, r5.config.nivelMax, r5.config.cronometro, r5.sugestao],
    [['MAT05-03', 'MAT05-04', 'MAT05-06'], 6, 2, false, null]);
  const ult = (tentativas, pares, nivelMax) => ({ completa: true, tentativas, paresNoTabuleiro: pares, config: { pares, nivelMax } });
  const sobe = M.recomendacao({ ano: '05', ultimas: [ult(10, 6, 2)] });
  conf('poucas tentativas sobre a referência: sugere subir para 8 pares, em texto, e a configuração não muda sozinha',
    [sobe.sugestao && sobe.sugestao.tipo, sobe.sugestao && sobe.sugestao.pares, sobe.config.pares], ['subir', 8, 6]);
  console.log('        ' + sobe.sugestao.texto);
  conf('muitas tentativas: sugere descer', M.recomendacao({ ano: '05', ultimas: [ult(22, 6, 2)] }).sugestao.tipo, 'descer');
  conf('na faixa do meio, nenhuma sugestão', M.recomendacao({ ano: '05', ultimas: [ult(14, 6, 2)] }).sugestao, null);
  const altas = [];
  for (const p of TAMS) for (const nv of [1, 2, 3]) for (let t = p; t <= 4 * p; t++) {
    const s = M.recomendacao({ ano: '05', ultimas: [ult(t, p, nv)] }).sugestao;
    if (s && s.nivelMax === 3 && s.pares >= 10) altas.push(p + ' pares n' + nv + ' ' + t + ' tentativas');
  }
  conf('a recomendação nunca sugere o nível 3 com 10 ou 12 pares', altas, []);
  const oito = M.recomendacao({ ano: '05', ultimas: [ult(10, 8, 2)] }).sugestao;
  conf('em 8 pares com poucas tentativas, a sugestão é subir o nível (não ir a 10 pares)', [oito && oito.tipo, oito && oito.pares, oito && oito.nivelMax], ['nivel', 8, 3]);
  const grandes = [];
  for (const p of TAMS) for (const nv of [1, 2, 3]) for (let t = p; t <= 4 * p; t++) {
    const s = M.recomendacao({ ano: '05', ultimas: [ult(t, p, nv)] }).sugestao;
    if (s && s.tipo === 'subir' && s.pares > 8) grandes.push(p + ' pares n' + nv + ' ' + t + ' tentativas: ' + s.pares);
  }
  conf('a sugestão nunca sobe para 10 ou 12 pares (só por escolha da professora)', grandes, []);
  const dupla = M.recomendacao({ ano: '05', ultimas: [Object.assign(ult(10, 6, 2), { jogadores: 2, crianca: { pares: 2, tentativas: 8 } })] }).sugestao;
  conf('com dois jogadores, a sugestão olha o ritmo da criança (2 pares em 8 tentativas = 24 para 6 pares: descer), não as 10 da mesa (que diriam subir)',
    [dupla && dupla.tipo, dupla && /^Na última partida, a criança achou 2 pares em 8 tentativas/.test(dupla.texto)], ['descer', true]);
  const sorte = [[1, 1], [1, 2], [0, 3]].map(([pp, tt]) => M.recomendacao({ ano: '05', ultimas: [Object.assign(ult(6, 6, 2), { jogadores: 2, crianca: { pares: pp, tentativas: tt } })] }).sugestao);
  conf('com dois jogadores, criança com menos de 2 pares (ou de um terço da mesa) não leva sugestão: um par de sorte não vira subir', sorte, [null, null, null]);
  conf('a configuração inicial de nenhum ano é nível 3 com 10 ou 12 pares', Object.values(M.RECOMENDADO).filter(r => r.nivelMax === 3 && r.pares >= 10), []);
  conf('montarTabuleiro aceita o nível 3 com 12 pares quando pedido', M.montarTabuleiro({ ano: '05', pares: 12, nivelMax: 3, semente: 1 }).cartas.length, 24);
  // o relato nunca vira nota
  const textos = [];
  for (let s = 0; s < 40; s++) {
    const tab = M.montarTabuleiro({ ano: '05', pares: 6, nivelMax: 2, semente: 'relato' + s });
    let e = M.novaPartida({ tabuleiro: tab, jogadores: [{ id: 'a', nome: 'Ana' }], inicio: '2026-12-10T14:00:00Z' });
    const al = M.gerador(s);
    while (e.fase !== 'fim') {
      if (e.fase === 'mostrando_erro') { e = M.jogar(e, { tipo: 'esconder' }); continue; }
      const oc = e.cartas.filter(c => c.estado === 'oculta').map(c => c.id);
      e = M.jogar(e, { tipo: 'virar', carta: oc[Math.floor(al() * oc.length)], em: '2026-12-10T14:09:00Z' });
    }
    textos.push(M.resumoDaPartida(e));
  }
  // palavra por palavra (o \b do JavaScript não vê letra acentuada): "bombons" não é "bom"
  const NOTA = ['nota', 'ótimo', 'ótima', 'bom', 'boa', 'ruim', 'fraco', 'fraca', 'excelente', 'parabéns', 'média', 'desempenho', 'abaixo', 'acima', 'pontos'];
  const palavras = t => t.toLowerCase().split(/[^a-z0-9à-ú]+/);
  conf('o relato nunca transforma tentativas em nota', textos.filter(r => palavras(r.texto).some(p => NOTA.includes(p))).map(r => r.texto), []);
  conf('os pares que pediram mais tentativas: no máximo 3, com o aviso de que não é diagnóstico', textos.every(r => r.dificeis.length <= 3 && /não é diagnóstico/.test(r.aviso)), true);
  conf('algum relato traz os pares que pediram mais tentativas', textos.some(r => r.dificeis.length > 0 && /Pediram mais tentativas/.test(r.texto)), true);
  console.log('        relato: ' + textos.find(r => r.dificeis.length).texto);
  global.TEXTOS_DE_RELATO = textos;
}

// ==================================================================== 6. textos
secao('6. Textos: sem travessão e com acento');
{
  const todos = [];
  M.FAMILIAS.forEach(f => todos.push(f.titulo, f.tema, f.grupo, f.assunto, f.exemplo));
  M.TAMANHOS.forEach(t => todos.push(t.nome));
  todos.push(M.AVISO_DOS_ERROS);
  Object.values(M.TITULOS_DOS_TOPICOS).forEach(t => todos.push(t));
  for (const f of M.FAMILIAS) for (const n of f.niveis) f.gerar(M.gerador(n), n).forEach(c => todos.push(M.descreverFace(c.a), M.descreverFace(c.b)));
  global.TEXTOS_DE_RELATO.forEach(r => todos.push(r.texto, r.aviso));
  [() => M.montarTabuleiro({ ano: '05', pares: 13 }), () => M.montarTabuleiro({ familias: ['problemas_5'], pares: 4 }), () => M.jogar(null, null)].forEach(fn => { try { fn(); } catch (e) { todos.push(e.message); } });
  venenosDeMao.forEach(([, tab]) => M.conferirTabuleiro(tab).forEach(p => todos.push(p.texto)));
  [1, 2].forEach(k => { const s = M.recomendacao({ ano: '05', ultimas: [{ completa: true, tentativas: k === 1 ? 9 : 25, paresNoTabuleiro: 6, config: { pares: 6, nivelMax: 2 } }] }).sugestao; todos.push(s.texto); });
  conf(todos.length + ' textos do motor sem travessão', todos.filter(t => TRAV.test(t)), []);
  const SEM_ACENTO = /\b(nao|voce|fracao|fracoes|numero|numeros|introducao|intermediaria|avancada|piramide|planificacao|planificacoes|relogio|subtracao|adicao|divisao|multiplicacao|tres|terco|tercos|solido|solidos|memoria|sugestao|nivel|referencia|ultima|diagnostico|onibus|criancas|operacoes|medidas de capacidade e massa ja|ja)\b/i;
  // as chaves internas ("solido:cubo") que o conferidor cita são código, não texto
  conf('nenhum texto do motor de-acentuado', todos.map(t => t.replace(/\b[a-z]+:[^\s,)]+/g, '')).filter(t => SEM_ACENTO.test(t)).slice(0, 5), []);
  conf('os textos levam acento (Introdução, Frações, Pirâmide, relógio, Memória)', ['Introdução', 'Frações', 'Pirâmide', 'relógio', 'Memória'].every(p => todos.some(t => t.indexOf(p) >= 0)), true);
}

// ====================================================================
fechar();
