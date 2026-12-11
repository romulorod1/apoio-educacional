/* testa_sem_ibge.js (sem navegador)
 *
 * Trava: toda prova de navegador do portao que abre o proprio Chrome
 * (puppeteer .launch) e ESCUTA erro de pagina ou de console tem de deixar o IBGE
 * de fora (_sem_ibge.js, ou o padrao antigo da casa: um fetch que recusa 'ibge'
 * dentro da pagina). Sem isso, a prova reprova quando o servico do IBGE responde
 * sem CORS, como a fatia 3 do PR #274 em 11/12/2026 (40 min de repeticao no
 * caminho critico). As provas pelo criarAmbiente do _bib_navegador ficam de
 * fora: o amb.pagina ja recusa o IBGE.
 *
 * Controles: um texto de prova sem o bloqueio reprova; com ele, passa; uma prova
 * que nao escuta erro nao e cobrada.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let passes = 0, falhas = 0;
function conf(rotulo, obtido, esperado) {
  const ok = String(obtido) === String(esperado);
  if (ok) passes++; else falhas++;
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo + (ok ? '' : '  [obtido: ' + obtido + ' | esperado: ' + esperado + ']'));
}

/* Pura: '' se o texto esta em dia, ou o motivo. */
function defeito(texto) {
  const abre = /\.launch\(/.test(texto);
  const escuta = /\.on\('pageerror'/.test(texto) || /type\(\) === 'error'/.test(texto);
  if (!abre || !escuta) return '';
  if (/_sem_ibge/.test(texto)) return '';
  if (/indexOf\('ibge'\)/.test(texto)) return '';
  // interceptacao que derruba todo pedido de fora (testa_mudou_de_endereco_navegador)
  if (/setRequestInterception\(true\)/.test(texto) && /\.abort\('internetdisconnected'\)/.test(texto)) return '';
  return 'abre o Chrome, escuta erro e nao deixa o IBGE de fora';
}

console.log('\n=== 1. Controles do instrumento ===');
const semBloqueio = "const b = await puppeteer.launch({});\nconst pag = await b.newPage();\npag.on('pageerror', e => x.push(e));\n";
conf('controle: prova que escuta erro sem bloquear o IBGE reprova', defeito(semBloqueio) !== '', true);
conf('controle: com o _sem_ibge passa', defeito(semBloqueio + "await require('./_sem_ibge').semIbge(pag);\n"), '');
conf('controle: com o padrao antigo da casa passa', defeito(semBloqueio + "if (String(url).indexOf('ibge') >= 0) return Promise.reject(1);\n"), '');
conf('controle: escuta so console de erro tambem e cobrada', defeito("puppeteer.launch();\npag.on('console', m => { if (m.type() === 'error') e.push(1); });\n") !== '', true);
conf('controle: interceptacao que corta a internet inteira passa', defeito(semBloqueio + "await pag.setRequestInterception(true);\nreq.abort('internetdisconnected');\n"), '');
conf('controle: interceptacao sem cortar a internet nao basta', defeito(semBloqueio + 'await pag.setRequestInterception(true);\n') !== '', true);
conf('controle: prova que nao escuta erro nao e cobrada', defeito("puppeteer.launch();\nawait pag.goto(u);\n"), '');

console.log('\n=== 2. As provas de navegador do portao ===');
const RAIZ = path.join(__dirname, '..');
const lista = execFileSync('sh', [path.join(__dirname, 'confere_tudo.sh'), '--listar'], { encoding: 'utf8', cwd: RAIZ, stdio: ['ignore', 'pipe', 'pipe'] });
const arqs = Array.from(new Set(lista.split(/\r?\n/).map(l => /^ {2}arq +\d+ (\S+\.js)$/.exec(l)).filter(Boolean).map(m => m[1])));
conf('o instrumento ve as provas do portao (mais de 100 arquivos)', arqs.length > 100, true);
let cobradas = 0;
const ruins = [];
arqs.forEach(a => {
  const t = fs.readFileSync(path.join(RAIZ, a), 'utf8');
  if (/\.launch\(/.test(t) && (/\.on\('pageerror'/.test(t) || /type\(\) === 'error'/.test(t))) cobradas++;
  const d = defeito(t);
  if (d) ruins.push(a + ': ' + d);
});
console.log('  ' + arqs.length + ' arquivos no portao; ' + cobradas + ' abrem o Chrome e escutam erro');
conf('o instrumento acha provas cobradas (o e2e entre elas)', cobradas >= 10, true);
ruins.forEach(r => console.log('  ' + r));
conf('nenhuma prova cobrada depende do IBGE', ruins.length, 0);

console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
process.exit(falhas ? 1 : 0);
