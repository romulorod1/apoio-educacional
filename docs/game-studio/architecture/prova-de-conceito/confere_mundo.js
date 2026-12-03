/* confere_mundo.js: prova de conceito do mundo declarativo (03/12/2026).
 *
 * SUPERADA PELO P0 (PR #271, 03/12/2026): a tabela PLACAS_DAS_REGIOES virou o
 * campo opcional `placa` das regiões em MUNDO_DA_TRILHA, e esta prova lê o
 * app.js de hoje mas não acha mais esse nome (sai 2). A trava que vale está no
 * portão: `_teste/testa_mundo_da_trilha.js`. Este arquivo fica como registro do
 * diagnóstico; a parte A (mundo em JSON) é o P1 de arquitetura, item P3.2 do
 * ROADMAP.md.
 *
 * NÃO é prova do portão e NÃO muda o app. Mostra que o Mundo Encantado cabe
 * num arquivo de dados (mundo-encantado.json, mais personagens.json) e que uma
 * trava sem navegador, em menos de um segundo, confere três coisas:
 *   A. o JSON reproduz a tabela que o app usa hoje (MUNDO_DA_TRILHA,
 *      PLACAS_DAS_REGIOES, CASA_RX/RY, ALTO_DO_PERSONAGEM, lidos do app.js);
 *   B. as cópias espalhadas pelo app e pelo CSS (a lista dos selos, o marco da
 *      volta, os marcos do CSS, os tokens da paleta, os estados do personagem)
 *      batem com o JSON;
 *   C. o mundo cabe no percurso do MOTOR (jogos.js): 28 centros, regiões sem
 *      buraco nem sobreposição, cada lugar com o tipo que o motor põe naquela
 *      casa em pelo menos um tamanho, casas que não se cobrem, tudo dentro da
 *      pintura, e a pintura na proporção do sistema de coordenadas.
 *
 * Uso (da raiz do repositório):
 *   node docs/game-studio/architecture/prova-de-conceito/confere_mundo.js
 *   node .../confere_mundo.js --gerar            regrava o JSON a partir do app.js
 *   node .../confere_mundo.js --com-venenos      controle positivo: cada veneno
 *                                                TEM de reprovar (sai 0 só se todos reprovam)
 *   node .../confere_mundo.js --envenenado-<nome> roda com um veneno só (sai 1)
 * Sai 0 quando passa, 1 quando reprova, 2 quando não consegue ler o que precisa.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const AQUI = __dirname;
const RAIZ = path.resolve(AQUI, '..', '..', '..', '..');
const ARQ_MUNDO = path.join(AQUI, 'mundo-encantado.json');
const ARQ_PERS = path.join(AQUI, 'personagens.json');
const args = process.argv.slice(2);

function morrer(msg) { console.error('NÃO CONSEGUI LER: ' + msg); process.exit(2); }
const lerTexto = f => { try { return fs.readFileSync(path.join(RAIZ, f), 'utf8'); } catch (e) { morrer(f + ' (' + e.message + ')'); } };

// ---------------------------------------------------------------- o que o app usa hoje
const app = lerTexto('app.js'), css = lerTexto('styles.css');
const Jogos = require(path.join(RAIZ, 'jogos.js'));

/* Recorta um literal de topo do app.js ("  var NOME = ...;") e avalia só ele,
 * num contexto vazio: as tabelas do mundo são dados puros (números, textos,
 * listas), sem função nem variável de fora. Se um dia deixarem de ser, a
 * avaliação lança e a prova diz que não conseguiu ler (sai 2, nunca verde). */
function literal(nome) {
  const ini = app.indexOf('  var ' + nome + ' = ');
  if (ini < 0) morrer('o literal ' + nome + ' no app.js');
  const abre = app.indexOf('=', ini) + 1;
  // o fim é o primeiro ";" de fim de linha com os colchetes e chaves fechados
  let prof = 0, i = abre, emTexto = null;
  for (; i < app.length; i++) {
    const ch = app[i];
    if (emTexto) { if (ch === '\\') { i++; continue; } if (ch === emTexto) emTexto = null; continue; }
    if (ch === "'" || ch === '"') { emTexto = ch; continue; }
    if (ch === '/' && app[i + 1] === '*') { i = app.indexOf('*/', i) + 1; continue; }
    if (ch === '/' && app[i + 1] === '/') { i = app.indexOf('\n', i); continue; }
    if (ch === '[' || ch === '{') prof++;
    else if (ch === ']' || ch === '}') prof--;
    else if ((ch === ';' || ch === ',') && prof === 0) break;
  }
  try { return vm.runInNewContext('(' + app.slice(abre, i) + ')', Object.create(null), { timeout: 1000 }); } catch (e) { morrer('avaliar ' + nome + ': ' + e.message); }
}
function numero(nome) {
  const m = new RegExp('\\b' + nome + ' = (\\d+(?:\\.\\d+)?)').exec(app);
  if (!m) morrer('o número ' + nome + ' no app.js');
  return Number(m[1]);
}
const MUNDO = literal('MUNDO_DA_TRILHA'), PLACAS = literal('PLACAS_DAS_REGIOES');
const CASA = { rx: numero('CASA_RX'), ry: numero('CASA_RY'), altoDoPersonagem: numero('ALTO_DO_PERSONAGEM') };

// ---------------------------------------------------------------- tabela do app -> esquema declarativo
function doApp() {
  return {
    formato: 1,
    id: 'encantado',
    nome: 'Mundo Encantado',
    percurso: { motor: 'circuito', casas: MUNDO.centros.length },
    composicoes: { paisagem: { arte: MUNDO.arte, w: MUNDO.w, h: MUNDO.h, centros: MUNDO.centros } },
    casa: CASA,
    regioes: MUNDO.regioes.map(r => ({ id: r.id, nome: r.nome, curto: r.curto, em: r.em, a: r.a, de: r.de, ate: r.ate })),
    placas: PLACAS.map(p => ({ texto: p[0], x: p[1], y: p[2] })),
    lugares: Object.keys(MUNDO.lugares).map(Number).sort((a, b) => a - b).map(c => ({ casa: c, tipo: MUNDO.lugares[c][0], nome: MUNDO.lugares[c][1] })),
    segredos: MUNDO.segredos.map(s => ({ x: s[0], y: s[1], r: s[2], fala: s[3] })),
    ambiente: MUNDO.ambiente.map(a => {
      const o = { peca: a[0], x: a[1], y: a[2], atraso: a[3] };
      if (a[4] !== undefined) { o.w = a[4]; o.h = a[5]; }
      if (a[6] !== undefined) o.classe = a[6];
      return o;
    })
  };
}
/* O que o JSON declara a mais (hoje espalhado em código e CSS): ficam no
 * arquivo e a parte B confere cada um contra o lugar onde o app os tem. */
const EXTRAS = {
  marcos: { floresta: { gesto: 'fitas da Largada e tremular da casa 0', ao: ['volta', 'fim'] }, rio: { pecas: ['nevoa', 'queda'], ao: ['regiao'] },
    vale: { classe: 'jt-marco-vale', ao: ['regiao'] }, montanha: { pecas: ['caverna'], ao: ['regiao'] } },
  eventos: {
    regiao: { aviso: '{nome} chegou {regiao.a}!', som: 'regiao', soNaPrimeira: true },
    volta: { aviso: '{nome} completou a volta!', marco: 'floresta', confete: 16, som: 'volta' },
    bau: { anuncio: 'O baú abriu!', som: 'bau' },
    ponte: { som: 'ponte' },
    fim: { aviso: '{nome} completou a viagem!', marco: 'floresta', confete: 28, som: 'chegada' },
    segredo: { brilhos: 6, som: 'segredo' }
  },
  luzDaVolta: ['manha', 'tarde', 'noite'],
  paleta: { seletor: '#modal-jogo-trilha', tokens: ['--jogo-amb-agua', '--jogo-amb-aura', '--jogo-amb-aura-2', '--jogo-amb-branco', '--jogo-amb-branco-2', '--jogo-amb-folha',
    '--jogo-amb-fumaca', '--jogo-amb-passaro', '--jogo-amb-sombra', '--jogo-amb-vaga', '--jogo-amb-vaga-2', '--jogo-luz-tarde-1', '--jogo-luz-tarde-2', '--jogo-luz-tarde-3',
    '--jogo-luz-noite-1', '--jogo-luz-noite-2', '--jogo-marco-luz', '--jogo-marco-luz-2'] },
  personagens: { aluno: 'raposa', convidado: 'raposa', professora: 'coruja' }
};

if (args.indexOf('--gerar') >= 0) {
  const j = Object.assign(doApp(), EXTRAS);
  fs.writeFileSync(ARQ_MUNDO, formatar(j) + '\n', 'utf8');
  console.log('gravado: ' + path.relative(RAIZ, ARQ_MUNDO));
  process.exit(0);
}
/* JSON legível: listas curtas de números numa linha só (os centros ficam 28 pares, não 84 linhas). */
function formatar(o) {
  return JSON.stringify(o, null, 2).replace(/\[\s+(-?\d+(?:\.\d+)?),\s+(-?\d+(?:\.\d+)?)\s+\]/g, '[$1, $2]')
    .replace(/\[\s*((?:\[-?\d+, -?\d+\],?\s*)+)\]/g, (m, dentro) => '[' + dentro.replace(/\s+/g, ' ').trim() + ']')
    .replace(/\{\n\s+"(peca|casa|texto|x)": ([^\n]+)\n((?:\s+"[a-zA-Z]+": [^\n]+\n)+)\s+\}/g, (m) => m.replace(/\n\s+/g, ' '));
}

// ---------------------------------------------------------------- os venenos (o instrumento tem de ver)
/* Cada veneno diz a FALHA que tem de provocar: a da parte C (contra o motor)
 * vale também quando o JSON virar a fonte e a parte A (contra o app) sair. */
const VENENOS = {
  '--envenenado-centro-trocado': j => { const c = j.composicoes.paisagem.centros; const t = c[5]; c[5] = c[6]; c[6] = t; },
  '--envenenado-lugar-de-outro-tipo': j => { j.lugares.find(l => l.casa === 4).tipo = 'sorte'; },
  '--envenenado-regiao-com-buraco': j => { j.regioes[1].de = 6; },
  '--envenenado-casa-por-cima-de-outra': j => { j.composicoes.paisagem.centros[9] = [j.composicoes.paisagem.centros[8][0] + 20, j.composicoes.paisagem.centros[8][1]]; },
  '--envenenado-marco-sem-regiao': j => { delete j.marcos.montanha; },
  '--envenenado-token-que-nao-existe': j => { j.paleta.tokens.push('--jogo-amb-nevoeiro'); },
  '--envenenado-estado-sem-desenho': (j, p) => { p.bichos.raposa.estados.push('bravo'); },
  '--envenenado-parte-que-o-bicho-nao-tem': (j, p) => { p.contrato.partes.push('jt-b-sobrancelha'); }
};
const ESPERADA = {
  '--envenenado-centro-trocado': /FALHA os 28 centros iguais/,
  '--envenenado-lugar-de-outro-tipo': /FALHA o lugar da casa 4 /,
  '--envenenado-regiao-com-buraco': /FALHA as regiões cobrem/,
  '--envenenado-casa-por-cima-de-outra': /FALHA nenhuma casa cobre outra/,
  '--envenenado-marco-sem-regiao': /FALHA um marco por região/,
  '--envenenado-token-que-nao-existe': /FALHA os \d+ tokens da paleta/,
  '--envenenado-estado-sem-desenho': /FALHA os estados de "raposa"/,
  '--envenenado-parte-que-o-bicho-nao-tem': /FALHA o desenho de "raposa" tem as \d+ partes/
};
if (args.indexOf('--com-venenos') >= 0) {
  const { spawnSync } = require('child_process');
  let ruins = 0;
  const limpa = spawnSync(process.execPath, [__filename], { encoding: 'utf8' });
  console.log((limpa.status === 0 ? 'ok   ' : 'FALHA') + ' sem veneno: sai ' + limpa.status + ' (tem de ser 0)');
  if (limpa.status !== 0) { ruins++; process.stdout.write(limpa.stdout + limpa.stderr); }
  Object.keys(VENENOS).forEach(v => {
    const r = spawnSync(process.execPath, [__filename, v], { encoding: 'utf8' });
    const linha = r.stdout.split('\n').filter(l => ESPERADA[v].test(l))[0] || '';
    const bom = r.status === 1 && !!linha;
    if (!bom) ruins++;
    console.log((bom ? 'ok   ' : 'FALHA') + ' ' + v + ': sai ' + r.status + ' (tem de ser 1) e ' + (linha ? 'acusa: ' + linha.slice(6, 150) : 'NÃO acusa a falha esperada ' + ESPERADA[v]));
  });
  console.log(ruins ? ruins + ' controle(s) não se comportou como devia' : 'os ' + (Object.keys(VENENOS).length + 1) + ' controles se comportaram como deviam');
  process.exit(ruins ? 1 : 0);
}

// ---------------------------------------------------------------- a conferência
let J, P;
try { J = JSON.parse(fs.readFileSync(ARQ_MUNDO, 'utf8')); P = JSON.parse(fs.readFileSync(ARQ_PERS, 'utf8')); } catch (e) { morrer('o JSON da prova (' + e.message + ')'); }
const veneno = args.filter(a => /^--envenenado-/.test(a));
veneno.forEach(v => { if (!VENENOS[v]) morrer('veneno desconhecido ' + v); VENENOS[v](J, P); });

let falhas = 0, oks = 0;
const ok = (cond, texto) => { if (cond) { oks++; console.log('ok    ' + texto); } else { falhas++; console.log('FALHA ' + texto); } };
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const aviso = texto => console.log('aviso ' + texto);

// A. o JSON reproduz a tabela do app
console.log('-- A. o JSON reproduz a tabela do app.js');
const A = doApp(), comp = J.composicoes && J.composicoes.paisagem;
ok(!!comp && comp.w === A.composicoes.paisagem.w && comp.h === A.composicoes.paisagem.h && comp.arte === A.composicoes.paisagem.arte, 'sistema de coordenadas e pintura: ' + (comp && comp.w) + ' x ' + (comp && comp.h) + ', ' + (comp && comp.arte));
const difCentros = comp ? comp.centros.map((c, i) => igual(c, A.composicoes.paisagem.centros[i]) ? null : i).filter(x => x !== null) : ['sem centros'];
ok(comp && comp.centros.length === A.composicoes.paisagem.centros.length && !difCentros.length, 'os ' + A.composicoes.paisagem.centros.length + ' centros iguais aos do app (diferentes: ' + (difCentros.join(', ') || 'nenhum') + ')');
ok(igual(J.regioes, A.regioes), 'as ' + A.regioes.length + ' faixas de região iguais às do app (id, nomes, artigos, de, até)');
ok(igual(J.lugares, A.lugares), 'os ' + A.lugares.length + ' lugares iguais aos do app');
ok(igual(J.segredos, A.segredos), 'os ' + A.segredos.length + ' segredos iguais aos do app');
ok(igual(J.ambiente, A.ambiente), 'as ' + A.ambiente.length + ' peças de ambiente iguais às do app');
ok(igual(J.placas, A.placas), 'as ' + A.placas.length + ' placas iguais às do app (hoje fora da tabela, em PLACAS_DAS_REGIOES)');
ok(igual(J.casa, A.casa), 'o tamanho da casa e a altura do personagem iguais aos do app (' + JSON.stringify(A.casa) + ')');

// B. as cópias espalhadas batem com o JSON
console.log('-- B. as cópias espalhadas pelo app e pelo CSS batem com o JSON');
const idsRegiao = []; J.regioes.forEach(r => { if (idsRegiao.indexOf(r.id) < 0) idsRegiao.push(r.id); });
const mSelos = /\[\['floresta', 'Floresta'\][^\n]*?\]\]/.exec(app);
let selos = null;
if (mSelos) { try { selos = vm.runInNewContext('(' + mSelos[0] + ')', Object.create(null)); } catch (e) { selos = null; } }
ok(!!selos && igual(selos.map(s => s[0]), idsRegiao) && selos.every(s => J.regioes.some(r => r.id === s[0] && r.curto === s[1])),
  'a lista dos selos escrita em selosDoMundo é a das regiões do JSON, na ordem e com o nome curto (' + (selos ? selos.map(s => s[0]).join(', ') : 'lista não achada') + ')');
const marcosCss = Array.from(new Set((css.match(/data-marco="([a-z]+)"/g) || []).map(s => s.slice(12, -1))));
const marcosApp = Array.from(new Set((app.match(/avisoNoMundo\([^;]*?, '([a-z]+)'\)/g) || []).map(s => /'([a-z]+)'\)$/.exec(s)[1])));
const marcos = Object.keys(J.marcos || {});
ok(marcos.every(m => idsRegiao.indexOf(m) >= 0) && idsRegiao.every(r => marcos.indexOf(r) >= 0), 'um marco por região, e só de região que existe (marcos: ' + marcos.join(', ') + ')');
ok(marcosCss.every(m => marcos.indexOf(m) >= 0), 'os marcos do CSS (' + marcosCss.join(', ') + ') estão no JSON');
ok(marcosApp.every(m => marcos.indexOf(m) >= 0) && J.eventos && J.eventos.volta.marco === regiao(0).id && J.eventos.fim.marco === regiao(0).id,
  'o marco literal do app na volta e no fim (' + marcosApp.join(', ') + ') é o da região da Largada (' + regiao(0).id + ')');
const pecasCss = new Set((css.match(/\.jt-a-([a-z-]+)/g) || []).map(s => s.slice(6)));
const pecasJson = Array.from(new Set(J.ambiente.map(a => a.peca)));
ok(pecasJson.every(p => pecasCss.has(p)), 'cada tipo de peça de ambiente do JSON tem regra .jt-a-<peça> no CSS (' + pecasJson.length + ' tipos; sem regra: ' + (pecasJson.filter(p => !pecasCss.has(p)).join(', ') || 'nenhum') + ')');
Object.keys(J.marcos || {}).forEach(m => (J.marcos[m].pecas || []).forEach(p => ok(pecasJson.indexOf(p) >= 0, 'a peça "' + p + '" do marco ' + m + ' existe no ambiente')));
const tokensCss = new Set((css.match(/--jogo-[a-z0-9-]+(?=\s*:)/g) || []));
const semToken = (J.paleta && J.paleta.tokens || []).filter(t => !tokensCss.has(t));
ok(J.paleta && J.paleta.tokens.length && !semToken.length, 'os ' + (J.paleta ? J.paleta.tokens.length : 0) + ' tokens da paleta existem no styles.css (faltando: ' + (semToken.join(', ') || 'nenhum') + ')');
const estadosCss = new Set((css.match(/data-ex="([a-z]+)"/g) || []).map(s => s.slice(9, -1)));
const OLHOS = literal('OLHOS_DO_BICHO');
const iniBichos = app.indexOf('  var BICHOS_DO_MUNDO = {'), fimBichos = app.indexOf('\n  };', iniBichos);
const textoBichos = iniBichos >= 0 && fimBichos > iniBichos ? app.slice(iniBichos, fimBichos) : morrer('BICHOS_DO_MUNDO no app.js');
const nomesBichos = (textoBichos.match(/\n    ([a-z]+): '/g) || []).map(s => s.trim().split(':')[0]);
Object.keys(P.bichos).forEach(b => {
  const est = P.bichos[b].estados.filter(s => s !== 'normal');
  const k = nomesBichos.indexOf(b);
  ok(k >= 0, 'o bicho "' + b + '" tem desenho em BICHOS_DO_MUNDO (' + nomesBichos.join(', ') + ')');
  if (k >= 0) {
    // o desenho do bicho: do nome dele até o próximo bicho; o OLHOS_DO_BICHO entra quando ele o usa
    const ini = textoBichos.indexOf('\n    ' + b + ": '"), prox = k + 1 < nomesBichos.length ? textoBichos.indexOf('\n    ' + nomesBichos[k + 1] + ": '") : textoBichos.length;
    let desenho = textoBichos.slice(ini, prox);
    if (/OLHOS_DO_BICHO/.test(desenho)) desenho += OLHOS;
    const faltam = P.contrato.partes.filter(pt => !new RegExp('class="[^"]*\\b' + pt + '\\b').test(desenho));
    ok(!faltam.length, 'o desenho de "' + b + '" tem as ' + P.contrato.partes.length + ' partes que as expressões mostram e escondem (faltando: ' + (faltam.join(', ') || 'nenhuma') + ')');
  }
  ok(est.every(s => estadosCss.has(s)), 'os estados de "' + b + '" (' + est.join(', ') + ') têm regra data-ex no CSS (sem regra: ' + (est.filter(s => !estadosCss.has(s)).join(', ') || 'nenhum') + ')');
});
ok(Object.keys(J.personagens).every(p => P.bichos[J.personagens[p]]), 'cada papel do mundo aponta para um bicho que existe (' + Object.keys(J.personagens).map(p => p + ': ' + J.personagens[p]).join(', ') + ')');

// C. o mundo cabe no percurso do motor
console.log('-- C. o mundo cabe no percurso do motor (jogos.js)');
const N = Jogos.CASAS_DO_CIRCUITO, c = comp.centros;
ok(c.length === N && J.percurso.casas === N, 'o mundo tem ' + c.length + ' centros e o motor ' + N + ' casas');
function regiao(i) { return J.regioes.filter(r => i >= r.de && i <= r.ate)[0] || { id: '(nenhuma)' }; }
const cobertura = Array.from({ length: N }, (_, i) => J.regioes.filter(r => i >= r.de && i <= r.ate).length);
const buracos = cobertura.map((n, i) => n === 0 ? i : null).filter(x => x !== null), duplas = cobertura.map((n, i) => n > 1 ? i : null).filter(x => x !== null);
ok(!buracos.length && !duplas.length, 'as regiões cobrem as casas 0 a ' + (N - 1) + ' uma vez cada (sem região: ' + (buracos.join(', ') || 'nenhuma') + '; em duas: ' + (duplas.join(', ') || 'nenhuma') + ')');
const configs = [];
Object.keys(Jogos.VOLTAS_DO_TAMANHO).forEach(t => [false, true].forEach(d => configs.push({ nome: t + (d ? '+duelo' : ''), casas: Jogos.casasDoCircuito(t, { duelo: d }) })));
J.lugares.forEach(l => {
  const vale = configs.filter(k => k.casas[l.casa] && k.casas[l.casa].tipo === l.tipo).map(k => k.nome);
  ok(vale.length > 0, 'o lugar da casa ' + l.casa + ' ("' + l.nome + '", ' + l.tipo + ') casa com o tipo do motor em ' + vale.length + ' de ' + configs.length + ' configurações' + (vale.length && vale.length < configs.length ? ' (' + vale.join(', ') + ')' : ''));
});
const especiaisSemLugar = [];
configs.forEach(k => k.casas.forEach((x, i) => { if (x.tipo !== 'assunto' && !J.lugares.some(l => l.casa === i && l.tipo === x.tipo) && especiaisSemLugar.indexOf(i + ':' + x.tipo) < 0) especiaisSemLugar.push(i + ':' + x.tipo); }));
if (especiaisSemLugar.length) aviso('casas especiais do motor sem nome de lugar no mundo (a Pipa diz "Casa N, na região"): ' + especiaisSemLugar.join(', '));
const pontes = []; configs.forEach(k => k.casas.forEach((x, i) => { if (x.tipo === 'atalho' && pontes.indexOf(i + '>' + x.ponte) < 0) pontes.push(i + '>' + x.ponte); }));
ok(pontes.every(p => { const [a, b] = p.split('>').map(Number); return c[a] && c[b]; }), 'as pontes do motor (' + pontes.join(', ') + ') ligam casas que têm centro no mundo');
let menor = Infinity, par = '';
for (let i = 0; i < N; i++) for (let k = i + 1; k < N; k++) { const d = Math.hypot(c[i][0] - c[k][0], c[i][1] - c[k][1]); if (d < menor) { menor = d; par = i + ' e ' + k; } }
ok(menor >= 2 * J.casa.rx, 'nenhuma casa cobre outra: a menor distância entre centros é ' + menor.toFixed(1) + ' (casas ' + par + '), e a casa tem ' + (2 * J.casa.rx) + ' de largura');
const fora = c.map((p, i) => (p[0] - J.casa.rx < 0 || p[0] + J.casa.rx > comp.w || p[1] - J.casa.ry < 0 || p[1] + J.casa.ry > comp.h) ? i : null).filter(x => x !== null);
ok(!fora.length, 'toda casa cabe inteira na pintura (fora: ' + (fora.join(', ') || 'nenhuma') + ')');
const foraP = J.placas.filter(p => p.x < 0 || p.x > comp.w || p.y < 0 || p.y > comp.h).length + J.segredos.filter(s => s.x < 0 || s.x > comp.w || s.y < 0 || s.y > comp.h).length;
ok(!foraP, 'placas e segredos dentro da pintura');
const dim = dimensoesWebp(path.join(RAIZ, comp.arte.replace(/^\.\//, '')));
ok(!!dim && Math.abs(dim.w / dim.h - comp.w / comp.h) < 0.001, 'a pintura (' + (dim ? dim.w + ' x ' + dim.h : 'ilegível') + ') tem a proporção do sistema de coordenadas (' + comp.w + ' x ' + comp.h + '): casa e clareira coincidem em qualquer tela');
if (J.ambiente.length > 50) aviso('o ambiente tem ' + J.ambiente.length + ' peças; o orçamento do 12-GAME-POLISH.md, seção 2, diz 50 no total (a medida da seção 12.2 registra 51)');

console.log((falhas ? 'REPROVADO: ' + falhas + ' falha(s), ' : 'APROVADO: ') + oks + ' conferência(s) ok' + (veneno.length ? ' (com ' + veneno.join(' ') + ')' : ''));
process.exit(falhas ? 1 : 0);

/* Largura e altura de um WebP pelo cabeçalho (VP8, VP8L ou VP8X), sem dependência. */
function dimensoesWebp(f) {
  let b;
  try { b = fs.readFileSync(f); } catch (e) { return null; }
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const tipo = b.toString('ascii', 12, 16);
  if (tipo === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (tipo === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (tipo === 'VP8L') { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
  return null;
}
