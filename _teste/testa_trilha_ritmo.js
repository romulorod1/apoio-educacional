/* testa_trilha_ritmo.js: a trava de ritmo da Trilha em circuito, sem navegador
 *
 * O feedback da professora (02/12/2026), que é a especificação: "o tabuleiro,
 * o dado e a quantidade de passos estão de tal forma que a criança avança
 * muito rápido (a criança andou 14 casas na primeira rodada)".
 *
 * Joga partidas inteiras com o motor de verdade (jogos.js, pela API pública,
 * pelo _simula_ritmo.js) com a semente fixa, a professora na partida com
 * "sempre atrás" ligada, 1 e 2 alunos, 80% de acerto, nos três tamanhos, e
 * reprova se o ritmo sair do alvo, DOS DOIS LADOS:
 *   rápido demais  uma jogada sem surpresa passa de 8 casas; a média do
 *                  acerto passa de 4,5 casas; as cartas até a chegada ficam
 *                  abaixo de 80% do alvo;
 *   lento demais   as cartas até a chegada passam de 120% do alvo; a média do
 *                  acerto fica abaixo de 2,5 casas.
 * O alvo de cartas do aluno que chega: Curta 8, Média 14, Longa 20 (±20%).
 * E a regra da professora: depois de CADA ação, ela fica pelo menos 2 casas
 * atrás do aluno mais atrasado, e nunca chega.
 *
 * Venenos (a prova TEM de reprovar, e do lado certo):
 *   --envenenado-ritmo-antigo     a regra de antes (o acerto anda o dado + 1, o
 *                                 desafio o dobro de dado + 1, as pontes de 7
 *                                 casas, sem teto): reprova por rápido demais;
 *   --envenenado-ritmo-lentissimo o acerto anda 1 casa e nunca cruza a ponte:
 *                                 reprova por lento demais.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const Sim = require('./_simula_ritmo.js');

const RAIZ = path.join(__dirname, '..');
const FONTE = fs.readFileSync(path.join(RAIZ, 'jogos.js'), 'utf8').replace(/\r\n/g, '\n');
const VENENOS = {
  '--envenenado-ritmo-antigo': [
    ['  var TETO_DA_JOGADA = 8, A_MAIS_NO_DESAFIO = 2, A_MENOS_EM_PARTE = 1;', '  var TETO_DA_JOGADA = 99, A_MAIS_NO_DESAFIO = 2, A_MENOS_EM_PARTE = 0;'],
    ["    if (tipo === 'desafio') base = d + A_MAIS_NO_DESAFIO - (dica ? 1 : 0);", "    if (tipo === 'desafio') base = 2 * (d + 1) - (dica ? 1 : 0);"],
    ['    else base = Math.max(1, d - (dica ? 1 : 0));    // assunto: o acerto anda pelo menos 1, mesmo com a dica', '    else base = d + 1 - (dica ? 1 : 0);'],
    ['  var PONTES = { 4: 7, 18: 20 };', '  var PONTES = { 4: 11, 18: 25 };']
  ],
  '--envenenado-ritmo-lentissimo': [
    ['      if (outra > destino && outra - pos <= TETO_DA_JOGADA) return', '      if (false) return'],
    ['    return { anda: Math.max(0, Math.min(e.meta - pos, TETO_DA_JOGADA, base + mais)), ponte: false };', '    return { anda: Math.max(0, Math.min(e.meta - pos, 1)), ponte: false };']
  ]
};
const LADO_DO_VENENO = { '--envenenado-ritmo-antigo': 'rapido', '--envenenado-ritmo-lentissimo': 'lento' };
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);

const ALVO_DE_CARTAS = { curta: 8, media: 14, longa: 20 };
const TOLERANCIA = 0.2, TETO = 8, ACERTO_MIN = 2.5, ACERTO_MAX = 4.5;
/* 250 partidas por cenário: a revisão mediu 20 sementes com 120 e a Curta foi
 * de 6,5 a 7,1 cartas, a 0,1 do piso (6,4) na pior. Com 250 o erro da média
 * cai para cerca de 0,1 carta. A regra fica do lado rápido do alvo (Curta
 * perto de -15%, Média -13%, Longa -7%): é o que o dado de 1 a 6 com o acerto
 * andando o dado dá; está dito no PR. */
const PARTIDAS = 250, SEMENTE = 'trava-ritmo';

let passes = 0, falhas = 0;
const vistos = [];
function conf(rotulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (ok) passes++; else falhas++;
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo + (ok ? '' : '  [obtido: ' + JSON.stringify(obtido).slice(0, 300) + ' | esperado: ' + JSON.stringify(esperado).slice(0, 200) + ']'));
  return ok;
}
/* A propriedade de um lado: no veneno desse lado, ela TEM de falhar; no do
 * outro lado, TEM de continuar valendo (o veneno lento não pode passar por
 * rápido, nem o contrário). */
function lado(qual, rotulo, ok) {
  if (MODO && LADO_DO_VENENO[MODO] === qual) { if (!ok) vistos.push(MODO); return conf('VENENO visto (' + (qual === 'rapido' ? 'rápido' : 'lento') + ' demais): ' + rotulo + ', e quebrou', ok, false); }
  return conf(rotulo, ok, true);
}

console.log('\n=== 0. A prova se confere ===');
conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
Object.keys(VENENOS).forEach(m => VENENOS[m].forEach(([a]) => conf('a âncora de ' + m + ' aparece uma vez só no jogos.js: ' + a.trim().slice(0, 60), FONTE.split(a).length - 1, 1)));
const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
conf('esta prova e o simulador não têm travessão', ['_teste/testa_trilha_ritmo.js', '_teste/_simula_ritmo.js'].map(f => TRAV.test(fs.readFileSync(path.join(RAIZ, f), 'utf8'))), [false, false]);
let codigo = FONTE;
if (MODO) VENENOS[MODO].forEach(([a, b]) => { codigo = codigo.split(a).join(b); });
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'ritmo_'));
fs.writeFileSync(path.join(TMP, 'jogos.js'), codigo);
const J = require(path.join(TMP, 'jogos.js'));
if (MODO) conf('o jogos.js carregado é o envenenado', codigo !== FONTE, true);

console.log('\n=== 1. O ritmo com 80% de acerto, semente fixa, ' + PARTIDAS + ' partidas por cenário ===');
const inicio = Date.now();
const res = Sim.rodarTudo(J, { partidas: PARTIDAS, semente: SEMENTE, acertos: [0.8] });
console.log(Sim.tabela(res, 'ritmo medido' + (MODO ? ' (' + MODO + ')' : '')).split('\n').map(l => '   ' + l).join('\n'));
console.log('   (' + ((Date.now() - inicio) / 1000).toFixed(1) + ' s)');
conf('os 6 cenários rodaram (1 e 2 alunos, curta, média e longa) e toda partida terminou pela chegada de um aluno',
  [res.length, res.reduce((t, r) => t + r.semChegada + r.professora.chegou, 0)], [6, 0]);
res.forEach(r => {
  const c = r.cenario, nome = c.alunos + (c.alunos === 1 ? ' aluno, ' : ' alunos, ') + c.tamanho;
  const alvo = ALVO_DE_CARTAS[c.tamanho], cartas = r.cartasAteChegada.media;
  const min = alvo * (1 - TOLERANCIA), max = alvo * (1 + TOLERANCIA);
  /* rápido demais */
  lado('rapido', nome + ': nenhuma jogada sem surpresa passa de ' + TETO + ' casas (a maior: ' + r.jogadaSemSurpresa.max + ')', r.jogadaSemSurpresa.max <= TETO);
  lado('rapido', nome + ': o acerto anda em média até ' + ACERTO_MAX + ' casas (' + r.acerto.media + ')', r.acerto.media <= ACERTO_MAX);
  lado('rapido', nome + ': as cartas até a chegada não ficam abaixo de ' + min.toFixed(1) + ' (alvo ' + alvo + ' -20%: ' + cartas + ')', cartas >= min);
  /* lento demais */
  lado('lento', nome + ': as cartas até a chegada não passam de ' + max.toFixed(1) + ' (alvo ' + alvo + ' +20%: ' + cartas + ')', cartas <= max);
  lado('lento', nome + ': o acerto anda em média pelo menos ' + ACERTO_MIN + ' casas (' + r.acerto.media + ')', r.acerto.media >= ACERTO_MIN);
  /* a regra da professora, depois de cada ação */
  conf(nome + ': a professora fica sempre pelo menos 2 casas atrás do aluno mais atrasado e nunca chega (' + r.professora.violacoes + ' violações, ' + r.professora.chegou + ' chegadas)',
    [r.professora.violacoes, r.professora.chegou], [0, 0]);
});
/* O instrumento vê: o simulador mede jogadas e cartas de verdade (controle
 * positivo contra um zero que passaria em todo limite de máximo). */
conf('o simulador viu jogadas, acertos e surpresas em todos os cenários', res.every(r => r.jogada.max > 0 && r.acerto.media > 0 && r.jogadaComSurpresa.n > 0 && r.cartasAteChegada.media > 0), true);

if (MODO) conf('o veneno ' + MODO + ' foi visto pelo lado ' + LADO_DO_VENENO[MODO], vistos.indexOf(MODO) >= 0, true);
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) { /* o temporário fica */ }
console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
process.exit(falhas ? 1 : 0);
