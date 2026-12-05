/* testa_trilha_bonus.js: a trava dos bônus da Trilha em circuito, sem navegador
 *
 * O feedback da professora (04/12/2026), que é a especificação: "Na opção de a
 * professora ficar sempre atrás do aluno, acabou que o aluno pegou muitos
 * bônus de avançar as casas. Nisso, no lugar de responder perguntas, ele só
 * andava. [...] Acho legal ter bônus sim e pode ter essas cartas que só fazem
 * andar, mas não precisa ser tanto. Pode ter, por exemplo, uma carta do tipo
 * 'se acertar, avance mais três casas'."
 *
 * Joga partidas inteiras com o motor de verdade (jogos.js, pela API pública,
 * pelo _simula_ritmo.js), com a semente fixa, a professora na partida com
 * "sempre atrás" ligada, 1 e 2 alunos, 80% de acerto, nos três tamanhos, e
 * reprova DOS DOIS LADOS:
 *   bônus demais   as surpresas que só andam (avançar 1, avançar 2 e rolar de
 *                  novo) por vez do aluno passam de FRACAO_MAXIMA da medida de
 *                  origin/main (SO_ANDAM_DE_ORIGIN, medida com esta mesma
 *                  configuração no jogos.js de a2b6690);
 *   bônus de menos a carta bônus com pergunta não aparece em algum cenário, ou
 *                  alguma das que só andam some, ou elas caem abaixo de
 *                  FRACAO_MINIMA da medida de origin/main (os bônus continuam
 *                  existindo: "acho legal ter bônus sim").
 * E a professora com a opção nunca recebe a carta bônus.
 *
 * Uso: node _teste/testa_trilha_bonus.js [--jogos <caminho de um jogos.js>]
 *   --jogos      o controle positivo: apontada para o jogos.js de origin/main
 *                (git show a2b6690:jogos.js), a trava TEM de reprovar.
 * Venenos (a prova TEM de reprovar, e do lado certo):
 *   --envenenado-bonus-de-origin  os pesos e as surpresas de origin/main (sem a
 *                                 carta bônus; a ajuda puxa para as que só
 *                                 andam): reprova por bônus demais;
 *   --envenenado-sem-bonus        nenhuma surpresa sai: reprova por bônus de menos;
 *   --envenenado-bonus-8-10       os pesos 8/10 (as que só andam quase somem):
 *                                 reprova pelo piso, por bônus de menos.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const Sim = require('./_simula_ritmo.js');

const RAIZ = path.join(__dirname, '..');
const arg = (nome) => { const i = process.argv.indexOf(nome); return i >= 0 ? process.argv[i + 1] : null; };
const OUTRO = arg('--jogos');
const ARQUIVO = OUTRO ? path.resolve(OUTRO) : path.join(RAIZ, 'jogos.js');
const FONTE = fs.readFileSync(ARQUIVO, 'utf8').replace(/\r\n/g, '\n');
const VENENOS = {
  '--envenenado-bonus-de-origin': [
    ["  var SURPRESAS_DO_CIRCUITO = ['avanca1', 'avanca2', 'mais_uma', 'escudo', 'vale3'];", "  var SURPRESAS_DO_CIRCUITO = ['avanca1', 'avanca2', 'mais_uma', 'escudo'];"],
    ['  var PESO_DA_SURPRESA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 5 };', '  var PESO_DA_SURPRESA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 0 };'],
    ['  var PESO_DA_AJUDA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 6 };', '  var PESO_DA_AJUDA = { avanca1: 1, avanca2: 3, mais_uma: 2, escudo: 1, vale3: 0 };']
  ],
  // a revisão adversarial do PR #273: pesos que quase somem com as que só andam (8/10) passavam o piso de 0,20
  '--envenenado-bonus-8-10': [
    ['  var PESO_DA_SURPRESA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 5 };', '  var PESO_DA_SURPRESA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 8 };'],
    ['  var PESO_DA_AJUDA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 6 };', '  var PESO_DA_AJUDA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 10 };']
  ],
  '--envenenado-sem-bonus': [
    ['    if (!opcoes.length) return null;\n    var ajuda = temAjuda(e, id);', '    if (opcoes.length) return null;\n    var ajuda = temAjuda(e, id);']
  ]
};
const LADO_DO_VENENO = { '--envenenado-bonus-de-origin': 'demais', '--envenenado-sem-bonus': 'menos', '--envenenado-bonus-8-10': 'menos' };
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);

/* A medida de origin/main (a2b6690), com a configuração desta trava: 250
 * partidas por cenário, semente 'trava-bonus', 80% de acerto, 1 e 2 alunos,
 * três tamanhos. Rodada com --jogos no jogos.js de a2b6690: SO_ANDAM_CONTAS
 * surpresas que só andam em VEZES_CONTAS vezes do aluno, as contagens inteiras
 * que o simulador soma (revisão adversarial do PR #273: antes a conta era
 * refeita de frações arredondadas e dava 4923). */
const SO_ANDAM_CONTAS = 4929, VEZES_CONTAS = 32113;   // 0,1535 por vez (medido em 05/12/2026)
const SO_ANDAM_DE_ORIGIN = SO_ANDAM_CONTAS / VEZES_CONTAS;
/* O teto e o piso (revisão adversarial do PR #273, medidos com 4 sementes):
 * os pesos 5/6 deste PR dão de 0,43 a 0,46 da medida de origin; os 8/10, que
 * quase somem com as que só andam, de 0,33 a 0,36 e reprovam pelo piso. */
const FRACAO_MAXIMA = 0.5, FRACAO_MINIMA = 0.4;
/* Os venenos rodam com 60 partidas por cenário (o portão rápido tem 15 minutos
 * na CI): o lado que eles quebram fica longe do limite (os pesos de origin
 * dão 1,00 da medida contra o teto de 0,50; sem surpresa, 0 contra o piso de
 * 0,40), e a medida normal é a de 250, a mesma de SO_ANDAM_DE_ORIGIN. */
const PARTIDAS = MODO ? 60 : 250, SEMENTE = 'trava-bonus';

let passes = 0, falhas = 0;
const vistos = [];
function conf(rotulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (ok) passes++; else falhas++;
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo + (ok ? '' : '  [obtido: ' + JSON.stringify(obtido).slice(0, 300) + ' | esperado: ' + JSON.stringify(esperado).slice(0, 200) + ']'));
  return ok;
}
/* A propriedade de um lado: nos venenos que a quebram (a lista dela), ela TEM
 * de falhar; em qualquer outro veneno, TEM de continuar valendo (o 8/10 quebra
 * só o piso; os pesos de origin, o teto e a carta bônus; sem surpresa, o piso
 * e o que precisa existir). */
function lado(qual, rotulo, ok, quebram) {
  if (MODO && quebram.indexOf(MODO) >= 0) { if (!ok) vistos.push(MODO); return conf('VENENO visto (bônus ' + (qual === 'demais' ? 'demais' : 'de menos') + '): ' + rotulo + ', e quebrou', ok, false); }
  return conf(rotulo, ok, true);
}

console.log('\n=== 0. A prova se confere ===');
conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
conf('o controle positivo (--jogos) e o veneno não vêm juntos', !!(OUTRO && MODO), false);
if (!OUTRO) Object.keys(VENENOS).forEach(m => VENENOS[m].forEach(([a]) => conf('a âncora de ' + m + ' aparece uma vez só no jogos.js: ' + a.trim().slice(0, 60), FONTE.split(a).length - 1, 1)));
const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
conf('esta prova não tem travessão', TRAV.test(fs.readFileSync(__filename, 'utf8')), false);
let codigo = FONTE;
if (MODO) VENENOS[MODO].forEach(([a, b]) => { codigo = codigo.split(a).join(b); });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'bonus_'));
fs.writeFileSync(path.join(TMP, 'jogos.js'), codigo);
const J = require(path.join(TMP, 'jogos.js'));
if (MODO) conf('o jogos.js carregado é o envenenado', codigo !== FONTE, true);
if (OUTRO) console.log('   (controle positivo: o jogos.js de ' + ARQUIVO + ')');

console.log('\n=== 1. Os bônus com 80% de acerto, semente fixa, ' + PARTIDAS + ' partidas por cenário ===');
const inicio = Date.now();
const res = Sim.rodarTudo(J, { partidas: PARTIDAS, semente: SEMENTE, acertos: [0.8] });
console.log(Sim.tabelaDosBonus(res, 'os bônus medidos' + (MODO ? ' (' + MODO + ')' : '')).split('\n').map(l => '   ' + l).join('\n'));
console.log('   (' + ((Date.now() - inicio) / 1000).toFixed(1) + ' s)');
const t = Sim.somarBonus(res);
const soAndam = t.soAndam / t.vezes;
console.log('   surpresas que só andam: ' + t.soAndam + ' em ' + t.vezes + ' vezes do aluno (' + soAndam.toFixed(4) + ' por vez); origin/main: ' + SO_ANDAM_CONTAS + ' em ' + VEZES_CONTAS +
  ' (' + SO_ANDAM_DE_ORIGIN.toFixed(4) + '); a razão: ' + (soAndam / SO_ANDAM_DE_ORIGIN).toFixed(3));
/* O instrumento vê: o simulador contou vezes e surpresas (um zero de instrumento passaria no lado "demais"). */
conf('os 6 cenários rodaram e o simulador viu as vezes do aluno', [res.length, t.vezes > PARTIDAS * 60], [6, true]);
/* bônus demais */
lado('demais', 'as surpresas que só andam caem pelo menos a ' + Math.round(FRACAO_MAXIMA * 100) + '% da medida de origin/main (' + soAndam.toFixed(4) + ' contra no máximo ' +
  (FRACAO_MAXIMA * SO_ANDAM_DE_ORIGIN).toFixed(4) + ' por vez)', soAndam <= FRACAO_MAXIMA * SO_ANDAM_DE_ORIGIN, ['--envenenado-bonus-de-origin']);
lado('menos', 'a carta bônus com pergunta sai em todos os cenários (' + res.map(r => r.bonus.cartasBonus).join(', ') + ')', res.every(r => r.bonus.cartasBonus > 0), ['--envenenado-bonus-de-origin', '--envenenado-sem-bonus']);
/* bônus de menos */
lado('menos', 'as que só andam continuam existindo: avançar 1, avançar 2 e rolar de novo aparecem (' + Sim.SO_ANDAM.map(s => s + ' ' + Math.round(t.porTipo[s] || 0)).join(', ') + ')',
  Sim.SO_ANDAM.every(s => (t.porTipo[s] || 0) > 0), ['--envenenado-sem-bonus']);
lado('menos', 'e não caem abaixo de ' + Math.round(FRACAO_MINIMA * 100) + '% da medida de origin/main (' + soAndam.toFixed(4) + ' contra no mínimo ' + (FRACAO_MINIMA * SO_ANDAM_DE_ORIGIN).toFixed(4) + ')',
  soAndam >= FRACAO_MINIMA * SO_ANDAM_DE_ORIGIN, ['--envenenado-sem-bonus', '--envenenado-bonus-8-10']);
/* a professora com a opção nunca recebe a carta bônus */
conf('a professora com "sempre atrás" nunca recebe a carta bônus (' + t.bonusDaProfessora + ')', t.bonusDaProfessora, 0);
conf('e fica sempre 2 casas atrás do aluno mais atrasado, sem chegar (' + res.reduce((s, r) => s + r.professora.violacoes + r.professora.chegou, 0) + ')',
  res.reduce((s, r) => s + r.professora.violacoes + r.professora.chegou, 0), 0);

if (MODO) conf('o veneno ' + MODO + ' foi visto pelo lado ' + LADO_DO_VENENO[MODO], vistos.indexOf(MODO) >= 0, true);
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) { /* o temporário fica */ }
console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
process.exit(falhas ? 1 : 0);
