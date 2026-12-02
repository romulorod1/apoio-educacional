/* fotografar.js: prints do protótipo da trilha temática (não é o app).
 *
 * Uso: node fotografar.js <pasta-de-saida> [--so <prefixo>] [--quadros]
 * NODE_PATH aponta para um node_modules com puppeteer-core. Um navegador por
 * vez nesta máquina: rode com a trava (trava_navegador.py pega / solta).
 * Abre o prototipo.html por file://, sem rede e sem dado de aluno.
 */
'use strict';
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const SAIDA = process.argv[2];
if (!SAIDA) { console.error('falta a pasta de saída'); process.exit(2); }
const arg = n => { const i = process.argv.indexOf(n); return i >= 0 ? (process.argv[i + 1] || '') : null; };
const SO = arg('--so');
const QUADROS = process.argv.includes('--quadros');
fs.mkdirSync(SAIDA, { recursive: true });
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE = pathToFileURL(path.join(__dirname, 'prototipo.html')).href;
const pausa = ms => new Promise(r => setTimeout(r, ms));

const TELAS = { deitado: [1280, 800], pequeno: [1024, 640], 'em-pe': [800, 1280] };
/* nome, tela, parâmetros, e o que fazer antes do print */
const FOTOS = [
  ['T01-largada', 'deitado', 'limpo=1&parado=1', null],
  ['T01-largada', 'pequeno', 'limpo=1&parado=1', null],
  ['T01-largada', 'em-pe', 'limpo=1&parado=1', null],
  ['T02-dado-parado-ponte', 'deitado', 'limpo=1&parado=1&ana=1&dado=3', 'rolar'],
  ['T03-meio-da-viagem', 'deitado', 'limpo=1&parado=1&ana=11&nath=9&dado=5', 'rolar'],
  ['T03-meio-da-viagem', 'pequeno', 'limpo=1&parado=1&ana=11&nath=9&dado=5', 'rolar'],
  ['T03-meio-da-viagem', 'em-pe', 'limpo=1&parado=1&ana=11&nath=9&dado=5', 'rolar'],
  ['T04-carta-aberta', 'deitado', 'limpo=1&parado=1&ana=11&nath=9&dado=5', 'carta'],
  ['T05-montanha-volta-2', 'deitado', 'limpo=1&parado=1&ana=49&nath=45&tarde=1', null],
  ['T06-mesma-casa', 'deitado', 'limpo=1&parado=1&ana=14&nath=14', null],
  ['T07-visual-do-meio', 'deitado', 'limpo=1&parado=1&tema=meio&ana=11&nath=9', null],
  ['T08-visual-sobrio', 'deitado', 'limpo=1&parado=1&tema=sobrio&ana=11&nath=9', null],
  ['T09-movimento-reduzido', 'deitado', 'limpo=1&mov=reduzido&ana=11&nath=9', null],
  ['T10-com-controles', 'deitado', 'ana=20&nath=16', null]
];

(async () => {
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-first-run', '--disable-extensions', '--allow-file-access-from-files', '--force-prefers-reduced-motion=0'] });
  const erros = [];
  try {
    const pag = await nav.newPage();
    pag.on('pageerror', e => erros.push(String(e)));
    pag.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
    if (process.argv.includes('--medir')) {
      /* medidas para o documento: nós do SVG, peças animadas e tempo de quadro com a CPU a 4x */
      await pag.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
      const cdp = await pag.createCDPSession();
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await pag.goto(BASE + '?limpo=1&ana=1&dado=6&auto=1&semente=3', { waitUntil: 'load' });
      const m = await pag.evaluate(() => new Promise(fim => {
        const t = []; let u = performance.now();
        (function q(a) { t.push(a - u); u = a; if (t.length < 360) requestAnimationFrame(q); else {
          t.shift(); t.sort((x, y) => x - y);
          fim({ nos: document.querySelectorAll('#mapa *').length, animadas: document.querySelectorAll('#mapa .amb').length,
            mediana: +t[Math.floor(t.length / 2)].toFixed(1), p95: +t[Math.floor(t.length * .95)].toFixed(1), pior: +t[t.length - 1].toFixed(1) });
        } })(u);
      }));
      console.log('MEDIDA (CPU 4x, 360 quadros, jogando sozinho): ' + JSON.stringify(m));
    } else if (!QUADROS) {
      for (const [nome, tela, q, acao] of FOTOS) {
        const arq = nome + '-' + tela + '.png';
        if (SO && !arq.startsWith(SO)) continue;
        const [w, h] = TELAS[tela];
        await pag.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: true });
        await pag.goto(BASE + '?' + q, { waitUntil: 'load' });
        await pag.evaluate(() => document.fonts.ready);
        await pausa(350);
        if (acao === 'rolar' || acao === 'carta') { await pag.click('#dado'); await pausa(1100); }
        if (acao === 'carta') { await pag.click('#acao'); await pausa(400); }
        /* trava de transbordo: nada passa do pé nem da lateral da tela */
        const sobra = await pag.evaluate(() => {
          const r = [];
          document.querySelectorAll('#lado *, #legenda, header *').forEach(e => {
            const b = e.getBoundingClientRect();
            if (b.width && (b.bottom > innerHeight + 1 || b.right > innerWidth + 1)) r.push(e.id || e.className || e.tagName);
            if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') r.push('corta: ' + (e.id || e.tagName));
          });
          return r;
        });
        await pag.screenshot({ path: path.join(SAIDA, arq) });
        console.log(arq + (sobra.length ? '  TRANSBORDO: ' + sobra.join(', ') : '  ok'));
      }
    } else {
      /* sequência de quadros: a Ana rola 3 na casa 1, acerta e cruza a ponte */
      await pag.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
      await pag.goto(BASE + '?limpo=1&ana=1&dado=3&auto=1&semente=3', { waitUntil: 'load' });
      await pag.evaluate(() => document.fonts.ready);
      for (let k = 0; k < 64; k++) {
        await pag.screenshot({ path: path.join(SAIDA, 'q' + String(k).padStart(3, '0') + '.png') });
        await pausa(90);
      }
      console.log('64 quadros');
    }
  } finally { await nav.close(); }
  if (erros.length) { console.log('ERROS DA PÁGINA:\n' + erros.join('\n')); process.exit(1); }
})();
