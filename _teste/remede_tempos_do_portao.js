/* remede_tempos_do_portao.js
 *
 * Remede a tabela _teste/tempos_do_portao.tsv a partir dos logs de rodadas
 * VERDES da bateria inteira no CI, pela mesma conta escrita no cabecalho da
 * tabela: o carimbo de tempo de cada linha de resultado menos o da linha
 * anterior, no log de cada fatia.
 *
 *   node _teste/remede_tempos_do_portao.js <id da rodada> [...]          mostra
 *   node _teste/remede_tempos_do_portao.js --grava <id da rodada> [...]  regrava a tabela
 *
 * Com mais de uma rodada, vale a MEDIANA de cada prova. Prova que nao apareceu
 * em nenhum log mantem o tempo antigo (e, se for nova, a mediana do
 * divide_portao). Fatia vermelha, cancelada ou pulada nao entra: a prova que
 * reprovou no meio mede o tempo de uma falha, nao o dela.
 *
 * Por que existe: a tabela de 09/11/2026 previa 32,9 min por fatia e a rodada
 * do PR #274 (11/12/2026) levou de 37,3 a 44,7 min. Provas novas sem tempo
 * entram com a mediana e as que cresceram nao se mexem: a divisao gulosa so e
 * tao boa quanto a tabela.
 *
 * Usa o `gh api` (GH_TOKEN ou o login do gh). So le.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { leTempos, mediana, nomesDoPortao, divide, FATIAS_DA_BATERIA } = require('./divide_portao');

const REPO = process.env.GITHUB_REPOSITORY || 'romulorod1/apoio-educacional';
const TABELA = path.join(__dirname, 'tempos_do_portao.tsv');

/* Pura. texto: o log de uma fatia; nomes: os nomes que o portao lista.
 * Devolve { nome: segundos } das provas com linha de resultado no log. */
function temposDoLog(texto, nomes) {
  const ordenados = nomes.slice().sort((a, b) => b.length - a.length);
  const out = {};
  let anterior = null;
  texto.split(/\r?\n/).forEach(l => {
    const m = /^(\d{4}-\d\d-\d\dT[\d:.]+Z) (.*)$/.exec(l);
    if (!m) return;
    const ts = Date.parse(m[1]);
    const resto = m[2];
    if (/^=== com navegador ===/.test(resto)) { anterior = ts; return; }
    if (anterior === null) return;
    const r = /^ {2}(\S+) {2,}(.*)$/.exec(resto);
    if (!r) return;
    const nome = ordenados.find(n => r[2] === n || r[2].indexOf(n + ' ') === 0);
    if (!nome) return;
    out[nome] = Math.max(0, (ts - anterior) / 1000);
    anterior = ts;
  });
  return out;
}

/* Pura. medidas: lista de { nome: s }; antiga: a tabela atual. */
function novaTabela(medidas, antiga, nomes) {
  const nova = {};
  const medidos = new Set();
  nomes.forEach(n => {
    const v = medidas.map(m => m[n]).filter(x => typeof x === 'number');
    if (v.length) { nova[n] = Math.round(mediana(v)); medidos.add(n); }
    else if (Object.prototype.hasOwnProperty.call(antiga, n)) nova[n] = antiga[n];
  });
  return { nova, medidos };
}

function gh(args, bruto) {
  const s = execFileSync('gh', ['api'].concat(args), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
  return bruto ? s : JSON.parse(s);
}

function principal(argv) {
  const grava = argv[0] === '--grava';
  const ids = argv.filter(a => /^\d+$/.test(a));
  if (!ids.length) { console.log('uso: node _teste/remede_tempos_do_portao.js [--grava] <id da rodada> [...]'); return 2; }
  const nomes = nomesDoPortao();
  const antiga = leTempos();
  const medidas = [];
  const usadas = [];
  ids.forEach(id => {
    const jobs = gh(['repos/' + REPO + '/actions/runs/' + id + '/jobs?per_page=100&filter=latest']).jobs
      .filter(j => /^portao-navegador \(fatia \d+ de \d+\)$/.test(j.name));
    const verdes = jobs.filter(j => j.conclusion === 'success');
    console.log('rodada ' + id + ': ' + verdes.length + ' de ' + jobs.length + ' fatias verdes entram');
    verdes.forEach(j => {
      const t = temposDoLog(gh(['repos/' + REPO + '/actions/jobs/' + j.id + '/logs'], true), nomes);
      medidas.push(t);
      const soma = Object.keys(t).reduce((a, k) => a + t[k], 0);
      console.log('  ' + j.name + ': ' + Object.keys(t).length + ' provas, ' + (soma / 60).toFixed(1) + ' min medidos');
    });
    if (verdes.length) usadas.push(id);
  });
  if (!medidas.length) { console.log('nenhuma fatia verde: a tabela fica como esta'); return 1; }
  const { nova, medidos } = novaTabela(medidas, antiga, nomes);
  const semTempo = nomes.filter(n => !Object.prototype.hasOwnProperty.call(nova, n));
  console.log(medidos.size + ' provas medidas; ' + (nomes.length - medidos.size - semTempo.length) +
    ' com o tempo antigo; ' + semTempo.length + ' sem tempo (recebem a mediana)');
  [['antiga', antiga], ['nova', nova]].forEach(([rot, tab]) => {
    const r = divide(nomes, tab, FATIAS_DA_BATERIA);
    const min = r.tempos.map(s => s / 60);
    console.log('previsto com a tabela ' + rot + ': fatias de ' + Math.min(...min).toFixed(1) + ' a ' + Math.max(...min).toFixed(1) + ' min');
  });
  if (grava) {
    const hoje = new Date().toISOString().slice(0, 10);
    const cab = [
      '# Tempo medido de cada prova de navegador no CI, em segundos: mediana das fatias verdes',
      '# das rodadas ' + usadas.join(', ') + ' (remedida em ' + hoje + ' por _teste/remede_tempos_do_portao.js),',
      '# carimbo de tempo entre uma linha de resultado e a anterior no log de cada fatia. Nome<TAB>segundos.',
      '# Prova que nao esta aqui recebe a mediana da tabela (divide_portao.js). Prova que nao apareceu',
      '# nos logs manteve o tempo anterior. Para remedir: node _teste/remede_tempos_do_portao.js --grava <id>.'
    ];
    const linhas = nomes.filter(n => Object.prototype.hasOwnProperty.call(nova, n)).map(n => n + '\t' + nova[n]);
    fs.writeFileSync(TABELA, cab.concat(linhas).join('\n') + '\n');
    console.log('gravada: ' + TABELA);
  }
  return 0;
}

if (require.main === module) process.exit(principal(process.argv.slice(2)));
module.exports = { temposDoLog, novaTabela };
