/* fotografar_prototipos.js: tira o PNG de cada direção do prototipos.html
 * (1280 x 800) e uma versão em cinza de cada, para julgar a hierarquia pelo
 * valor tonal. Pede o puppeteer-core pelo NODE_PATH do projeto e o Chrome
 * instalado. Uso: node fotografar_prototipos.js */
'use strict';
const path = require('path');
const puppeteer = require('puppeteer-core');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
(async () => {
  const nav = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
  try {
    const pag = await nav.newPage();
    await pag.setViewport({ width: 1280, height: 800 });
    const url = 'file:///' + path.join(__dirname, 'prototipos.html').replace(/\\/g, '/');
    for (const d of ['greybox', 'A', 'B', 'C']) {
      await pag.goto(url + '?d=' + d, { waitUntil: 'load' });
      await pag.screenshot({ path: path.join(__dirname, 'direcao-' + d + '.png') });
      await pag.evaluate(() => { document.documentElement.style.filter = 'grayscale(1)'; });
      await pag.screenshot({ path: path.join(__dirname, 'direcao-' + d + '-cinza.png') });
      console.log('direção ' + d);
    }
  } finally { await nav.close(); }
})().catch(e => { console.error(e); process.exit(1); });
