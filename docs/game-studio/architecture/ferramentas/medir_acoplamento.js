/* medir_acoplamento.js: as medidas objetivas do DIAGNOSTICO.md (03/12/2026).
 *
 * Ferramenta de leitura, não é prova do portão. Lê jogos.js, app.js e styles.css
 * da raiz do repositório e imprime, em texto:
 *   1. tamanho dos arquivos e dos blocos de jogos (app.js e styles.css);
 *   2. ocorrências de termos (trilha, mundo, casa, circuito...) por arquivo,
 *      separando o bloco de jogos do resto do app.js;
 *   3. cada export do motor (Jogos.X) e quantas vezes o app.js o chama;
 *   4. as funções de topo do bloco de jogos do app.js e o que cada uma toca
 *      (estado global jogoTrilha, DOM, motor, tabela do mundo, região literal);
 *   5. chamadores de funções do mundo (busca por "nome(" menos a definição);
 *   6. literais de região do Mundo Encantado no app.js e no styles.css.
 *
 * Uso: node docs/game-studio/architecture/ferramentas/medir_acoplamento.js [raiz]
 * A contagem é por expressão regular sobre o texto (inclui comentários); onde
 * isso importa, o relatório diz. Sem dependência.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', '..', '..'));
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
// os arquivos têm final CRLF: o \r sai de cada linha (senão "(.*)$" não casa)
const linhas = t => t.split('\n').map(s => s.replace(/\r$/, ''));
const semComentario = t => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');

const jogos = ler('jogos.js'), app = ler('app.js'), css = ler('styles.css');
const L = linhas(app), LC = linhas(css), LJ = linhas(jogos);

function achar(lista, re) { for (let i = 0; i < lista.length; i++) if (re.test(lista[i])) return i; return -1; }
// o bloco de jogos do app.js: do marcador J1 até o marcador "partida"
const iniApp = achar(L, /={5,} jogos \(J1\)/), fimApp = achar(L, /={5,} partida ={5,}/);
if (iniApp < 0 || fimApp < 0) { console.error('ERRO: marcadores do bloco de jogos não achados no app.js'); process.exit(2); }
const bloco = L.slice(iniApp, fimApp), resto = L.slice(0, iniApp).concat(L.slice(fimApp));
// o bloco de jogos do styles.css: da primeira seção "jogos (" até a primeira seção depois dela que não é de jogos (ou o fim)
const iniCss = achar(LC, /^\/\* =+ jogos \(/);
let fimCss = LC.length;
for (let i = iniCss + 1; i < LC.length; i++) if (/^\/\* =+ /.test(LC[i]) && !/jogos \(/.test(LC[i])) { fimCss = i; break; }
const blocoCss = LC.slice(iniCss, fimCss);
if (iniCss < 0) { console.error('ERRO: seção de jogos não achada no styles.css'); process.exit(2); }

const out = [];
const p = s => out.push(s);

p('# Medidas de acoplamento (gerado por medir_acoplamento.js)');
p('');
p('## 1. Tamanhos');
p('| arquivo ou bloco | linhas | bytes |');
p('|---|---|---|');
const bytes = a => Buffer.byteLength(a.join('\n'), 'utf8');
p('| jogos.js | ' + LJ.length + ' | ' + Buffer.byteLength(jogos) + ' |');
p('| app.js inteiro | ' + L.length + ' | ' + Buffer.byteLength(app) + ' |');
p('| app.js, bloco de jogos (linhas ' + (iniApp + 1) + ' a ' + fimApp + ') | ' + bloco.length + ' | ' + bytes(bloco) + ' |');
p('| styles.css inteiro | ' + LC.length + ' | ' + Buffer.byteLength(css) + ' |');
p('| styles.css, seções de jogos (linhas ' + (iniCss + 1) + ' a ' + fimCss + ') | ' + blocoCss.length + ' | ' + bytes(blocoCss) + ' |');
p('');

p('## 2. Ocorrências de termos (regex sem distinguir maiúscula; inclui comentários)');
const TERMOS = [['trilha', /trilha/gi], ['mundo', /mundo/gi], ['casa', /casa/gi], ['circuito', /circuito/gi], ['regiao/regioes', /regi(ao|oes|ão|ões)/gi],
  ['MUNDO_DA_TRILHA', /MUNDO_DA_TRILHA/g], ['jogoTrilha', /jogoTrilha/g], ['CASAS_DO_CIRCUITO', /CASAS_DO_CIRCUITO/g], ['literal 28', /\b28\b/g],
  ['noMundo()', /noMundo\(\)/g], ['#modal-jogo-trilha', /#modal-jogo-trilha/g], ['classe jt-', /\bjt-[a-z]/g]];
const conta = (texto, re) => (texto.match(re) || []).length;
p('| termo | jogos.js | app.js bloco de jogos | app.js fora do bloco | styles.css jogos | styles.css fora |');
p('|---|---|---|---|---|---|');
const cssFora = LC.slice(0, iniCss).concat(LC.slice(fimCss)).join('\n');
TERMOS.forEach(([n, re]) => p('| ' + n + ' | ' + conta(jogos, re) + ' | ' + conta(bloco.join('\n'), re) + ' | ' + conta(resto.join('\n'), re) + ' | ' + conta(blocoCss.join('\n'), re) + ' | ' + conta(cssFora, re) + ' |'));
p('');

p('## 3. O motor (Jogos.X) chamado pelo app.js');
// os nomes exportados: as chaves do objeto devolvido no fim do jogos.js
const ret = semComentario(jogos.slice(jogos.lastIndexOf('return {')));
const exportados = Array.from(new Set((ret.match(/([A-Za-z_][A-Za-z0-9_]*)\s*:/g) || []).map(s => s.replace(/\s*:$/, ''))));
let semUso = [];
const linhasUso = [];
exportados.forEach(nome => {
  const re = new RegExp('Jogos\\.' + nome + '\\b', 'g');
  const dentro = conta(bloco.join('\n'), re), fora = conta(resto.join('\n'), re);
  if (!dentro && !fora) semUso.push(nome);
  else linhasUso.push([nome, dentro, fora]);
});
p('Exports do motor: ' + exportados.length + '. Usados pelo app.js: ' + linhasUso.length + '. Sem uso no app.js (só provas ou internos): ' + semUso.length + '.');
p('');
p('| export | no bloco de jogos | fora do bloco |');
p('|---|---|---|');
linhasUso.sort((a, b) => (b[1] + b[2]) - (a[1] + a[2])).forEach(r => p('| ' + r[0] + ' | ' + r[1] + ' | ' + r[2] + ' |'));
p('');
p('Sem uso no app.js: ' + semUso.join(', '));
p('');

p('## 4. Funções de topo do bloco de jogos do app.js');
// função de topo = linha que começa com exatamente dois espaços e "function nome("; o corpo vai até a próxima declaração de topo
const topo = [];
for (let i = 0; i < bloco.length; i++) {
  const m = /^  function ([A-Za-z_$][A-Za-z0-9_$]*)\s*\(/.exec(bloco[i]);
  if (m) topo.push({ nome: m[1], i });
}
const decl = i => /^  (function |var |const |let |\/\/ -{3,}|\/\/ ={3,})/.test(bloco[i]);
topo.forEach((f, k) => {
  let fim = bloco.length;
  for (let j = f.i + 1; j < bloco.length; j++) if (decl(j)) { fim = j; break; }
  f.corpo = bloco.slice(f.i, fim).join('\n');
  f.linhas = fim - f.i;
});
const flags = {
  estado: /jogoTrilha|jogoComecar|jogoFim/,
  dom: /\$\(|\bel\(|document\.|createElementNS|querySelector|innerHTML|classList|addEventListener/,
  motor: /Jogos\./,
  tabelaDoMundo: /MUNDO_DA_TRILHA|PLACAS_DAS_REGIOES|ICONES_DO_MUNDO|BICHOS_DO_MUNDO/,
  ramoDoMundo: /noMundo\(\)/,
  regiaoLiteral: /'(floresta|rio|vale|montanha)'/,
  persistencia: /localStorage|guardarPartida|gravarJogos|gravarAvatar|db\.ajustes/
};
const somaFlag = {};
Object.keys(flags).forEach(k => { somaFlag[k] = topo.filter(f => flags[k].test(f.corpo)).length; });
p('Funções de topo: ' + topo.length + ' (média ' + (topo.reduce((a, f) => a + f.linhas, 0) / topo.length).toFixed(1) + ' linhas).');
p('');
p('| o que a função toca | funções |');
p('|---|---|');
p('| estado global da janela (jogoTrilha, jogoComecar ou jogoFim) | ' + somaFlag.estado + ' |');
p('| DOM | ' + somaFlag.dom + ' |');
p('| motor (Jogos.) | ' + somaFlag.motor + ' |');
p('| tabela do mundo (MUNDO_DA_TRILHA, PLACAS_DAS_REGIOES, ICONES_DO_MUNDO, BICHOS_DO_MUNDO) | ' + somaFlag.tabelaDoMundo + ' |');
p('| ramo noMundo() (o mesmo código com dois desenhos) | ' + somaFlag.ramoDoMundo + ' |');
p('| literal de região (floresta, rio, vale, montanha) | ' + somaFlag.regiaoLiteral + ' |');
p('| persistência (localStorage, db.ajustes, gravar...) | ' + somaFlag.persistencia + ' |');
const global = /\bdb\.|localStorage|window\./;
const puras = topo.filter(f => !flags.estado.test(f.corpo) && !flags.dom.test(f.corpo) && !global.test(f.corpo));
p('| não tocam DIRETAMENTE estado da janela, DOM, db, localStorage nem window (podem chamar quem toca) | ' + puras.length + ' |');
p('');
p('Maiores funções: ' + topo.slice().sort((a, b) => b.linhas - a.linhas).slice(0, 12).map(f => f.nome + ' (' + f.linhas + ', linha ' + (iniApp + f.i + 1) + ')').join('; ') + '.');
p('');
p('Candidatas a puras: ' + puras.map(f => f.nome).join(', ') + '.');
p('');
p('Funções que leem a tabela do mundo: ' + topo.filter(f => flags.tabelaDoMundo.test(f.corpo)).map(f => f.nome + ' (linha ' + (iniApp + f.i + 1) + ')').join(', ') + '.');
p('');
p('Funções com o ramo noMundo(): ' + topo.filter(f => flags.ramoDoMundo.test(f.corpo)).map(f => f.nome).join(', ') + '.');
p('');

p('## 5. Chamadores de funções do mundo e do circuito (no app.js inteiro, menos a definição)');
const NOMES = ['noMundo', 'regiaoDaCasa', 'lugarDaCasa', 'naCurvaDoMundo', 'casaDoMundo', 'personagemDoMundo', 'bustoDoMundo', 'ponteDoMundo', 'ambienteDoMundo', 'luzDaVolta',
  'tabuleiroDoMundo', 'ajustarMundo', 'tocarNaCasa', 'tocarNoSegredo', 'selosDoMundo', 'passoNoMundo', 'ponteNoMundo', 'animarLanceNoMundo', 'avisoNoMundo', 'fitasDaLargada',
  'festaDoFimNoMundo', 'regioesVistasNoMundo', 'centroDaCasa', 'geometriaDoCircuito', 'tabuleiroDoCircuito', 'animarLance', 'tocarSom', 'desenharBoneco', 'figuraDeJogador',
  'cartaDaTrilha', 'responderCarta', 'retornoDaCarta', 'respostaNaCarta', 'guardarPartida', 'lerPartidaGuardada', 'ehCircuito', 'visualDaTrilha', 'menosMovimento'];
p('| função | chamadas | arquivo da definição |');
p('|---|---|---|');
NOMES.forEach(n => {
  const re = new RegExp('(^|[^A-Za-z0-9_.$])' + n + '\\s*\\(', 'g');
  const defs = conta(app, new RegExp('function ' + n + '\\s*\\(', 'g'));
  const viaJogos = conta(app, new RegExp('Jogos\\.' + n + '\\s*\\(', 'g'));
  const total = conta(app, re) - defs;
  p('| ' + n + ' | ' + (total + viaJogos) + ' | ' + (defs ? 'app.js' : 'jogos.js (via Jogos.)') + ' |');
});
p('');

p('## 6. Literais de região do Mundo Encantado');
const REG = [["'floresta'", /'floresta'/g], ["'rio'", /'rio'/g], ["'vale'", /'vale'/g], ["'montanha'", /'montanha'/g], ['"rio" (CSS)', /"rio"/g], ['"vale" (CSS)', /"vale"/g], ['"montanha" (CSS)', /"montanha"/g],
  ['Floresta', /Floresta/g], ['Vale Encantado', /Vale Encantado/g], ['Montanha', /Montanha/g]];
p('| literal | app.js bloco de jogos | styles.css jogos |');
p('|---|---|---|');
REG.forEach(([n, re]) => p('| ' + n + ' | ' + conta(bloco.join('\n'), re) + ' | ' + conta(blocoCss.join('\n'), re) + ' |'));
p('');
p('Linhas do app.js com literal de região fora da tabela MUNDO_DA_TRILHA:');
const iniTab = achar(L, /var MUNDO_DA_TRILHA = \{/), fimTab = iniTab >= 0 ? iniTab + achar(L.slice(iniTab), /^  \};/) : -1;
L.forEach((ln, i) => {
  if (i >= iniTab && i <= fimTab) return;
  if (/'(floresta|rio|vale|montanha)'|Floresta|Vale Encantado|Montanha/.test(ln)) p('- ' + (i + 1) + ': ' + ln.trim().slice(0, 150).replace(/\|/g, '/'));
});
p('');

p('## 7. O motor por seção (jogos.js)');
const secoes = [];
LJ.forEach((ln, i) => { const m = /^  \/\/ -{10,} (.*)$/.exec(ln); if (m) secoes.push({ nome: m[1].trim(), i }); });
p('| seção | linha | linhas |');
p('|---|---|---|');
secoes.forEach((s, k) => p('| ' + s.nome + ' | ' + (s.i + 1) + ' | ' + ((k + 1 < secoes.length ? secoes[k + 1].i : LJ.length) - s.i) + ' |'));
p('');
process.stdout.write(out.join('\n') + '\n');
