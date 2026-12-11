/* testa_busca.js
 * A busca de assunto, no navegador: acento, e o registro do que não foi achado.
 */
const puppeteer = require('puppeteer-core');
const H = require('./_bib_navegador');
/* O relógio da rodada (segunda, 16/11/2026, 11:00), no processo e na página: a
 * prova não depende do dia em que roda (a virada anual abre sozinha em janeiro). */
const RELOGIO = H.relogioDaRodada('2026-11-16', '11:00');
const path = require('path');
const dados = require('./_prints_dados.js');
const { irParaMes } = require('./_ir_para_mes.js');

const CHROME = (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe');
const URL_APP = 'http://127.0.0.1:8777/index.html';
const espera = ms => new Promise(r => setTimeout(r, ms));

let falhas = 0, passes = 0;
const erros = [];
function conf(rotulo, obtido, esperado) {
  const ok = String(obtido) === String(esperado);
  if (ok) passes++; else { falhas++; erros.push(rotulo + ' | obtido: ' + obtido + ' | esperado: ' + esperado); }
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo +
    (ok ? '' : '  [obtido: ' + obtido + ' | esperado: ' + esperado + ']'));
}
function secao(t) { console.log('\n=== ' + t + ' ==='); }

(async () => {
  const nav = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    defaultViewport: { width: 1280, height: 1000, hasTouch: true }
  });
  const pag = await nav.newPage();
  await RELOGIO.naPagina(pag);
  const errosDePagina = [];
  pag.on('pageerror', e => errosDePagina.push(e.message));
  await require('./_sem_ibge').semIbge(pag);  // o IBGE fica de fora: erro de console de terceiro nao reprova a prova
  pag.on('console', m => { if (m.type() === 'error') errosDePagina.push('console: ' + m.text()); });
  pag.on('dialog', async d => { try { await d.accept(); } catch (e) { /* ok */ } });

  await pag.goto(URL_APP, { waitUntil: 'networkidle0' });
  await espera(1300);
  await RELOGIO.conferir(pag, conf);

  const banco = dados.montar('2026-09');
  await pag.evaluate((b) => new Promise((res) => {
    const req = indexedDB.open('apoio-educacional');
    req.onsuccess = () => {
      const t = req.result.transaction('dados', 'readwrite');
      t.objectStore('dados').put(b, 'principal');
      t.oncomplete = () => res();
    };
  }), banco);
  await pag.evaluate(() => { try { localStorage.removeItem('buscas-vazias'); } catch (e) { /* ok */ } });
  await pag.reload({ waitUntil: 'networkidle0' });
  await espera(1600);

  async function digitar(valor) {
    await pag.evaluate((v) => {
      const e = document.querySelector('#corpo-modal-tema input[type=text]');
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      set.call(e, v);
      e.dispatchEvent(new Event('input', { bubbles: true }));
    }, valor);
    await espera(420);
  }
  const quantos = () => pag.$$eval('#lista-temas .item-tema', es => es.length);

  // abre o seletor de temas a partir de uma aula
  await irParaMes(pag, 2026, 9);
  await espera(700);
  await pag.evaluate(() => {
    document.querySelector('[data-dia="2026-09-02"]').querySelector('.pilula').click();
  });
  await espera(600);
  /* A MESMA lista de temas de matemática, pela porta que restou.
   *
   * Ela morava atrás do botão "Material de aula", que saiu junto com o material
   * autoral. A lista em si não saiu: é a mesma `desenharEscolhaTema`, com o
   * mesmo campo de busca e a mesma anotação de busca sem resultado, e hoje se
   * chega a ela por Escolher o assunto da aula e a linha que abre a grade de
   * Matemática. Desde o T05 (5b8a98f) essa linha não se chama mais só
   * "Matemática": é "Ver todos os assuntos de Matemática (N assuntos)", ou
   * "Abrir o catálogo de Matemática por ano" para aluno fora da escola. */
  await pag.evaluate(() => { document.querySelector('#escolher-assunto').click(); });
  await espera(1800);
  await pag.evaluate(() => {
    const l = Array.from(document.querySelectorAll('#corpo-modal-tema .item-lista'))
      .find(x => x.querySelector('.nome') &&
        /^(Ver todos os assuntos|Abrir o catálogo) de Matemática/.test(x.querySelector('.nome').textContent.trim()));
    if (!l) throw new Error('não achei a linha que abre a grade de Matemática');
    l.click();
  });
  await espera(2200);

  // ================================================================
  secao('1. O acento deixou de atrapalhar');

  const pares = [['divisão', 'divisao'], ['ângulo', 'angulo'], ['área', 'area']];
  for (const [com, sem] of pares) {
    await digitar(com);
    const a = await quantos();
    await digitar(sem);
    const b = await quantos();
    conf('"' + sem + '" acha o mesmo que "' + com + '"', b, a);
    conf('e acha alguma coisa', a > 0, true);
  }

  await digitar('ANGULO');
  conf('maiúscula também não atrapalha', await quantos() > 0, true);

  // ================================================================
  secao('2. O que ela procura e não acha fica registrado');

  await digitar('trigonometria hiperbolica');
  await espera(1600);
  // nao devolve tela vazia: mostra o que existe de trigonometria, e mesmo
  // assim anota que ela procurou um assunto que o banco nao tem
  conf('mostra o que existe de mais perto', await quantos() > 0, true);
  conf('e avisa que nao achou tudo',
    await pag.$eval('#lista-temas', e => /Não achei tudo/.test(e.textContent)), true);

  let registro = await pag.evaluate(() => {
    try { return JSON.parse(localStorage.getItem('buscas-vazias') || '[]'); } catch (e) { return null; }
  });
  conf('a busca vazia foi anotada', registro.length, 1);
  conf('com o termo inteiro', registro[0].termo, 'trigonometria hiperbolica');
  conf('e com a data', /^\d{4}-\d{2}-\d{2}$/.test(registro[0].quando), true);

  // o prefixo de uma palavra não pode virar entrada
  await digitar('logaritmo neperiano');
  await espera(1600);
  registro = await pag.evaluate(() => JSON.parse(localStorage.getItem('buscas-vazias') || '[]'));
  conf('cada busca vira uma entrada só, e não uma por tecla', registro.length, 2);

  await digitar('xy');
  await espera(1600);
  registro = await pag.evaluate(() => JSON.parse(localStorage.getItem('buscas-vazias') || '[]'));
  conf('termo curto demais não é anotado', registro.length, 2);

  await digitar('divisao');
  await espera(1600);
  registro = await pag.evaluate(() => JSON.parse(localStorage.getItem('buscas-vazias') || '[]'));
  conf('busca que achou não é anotada', registro.length, 2);

  // ================================================================
  secao('3. A lista aparece em Ajustes');

  await pag.evaluate(() => document.querySelector('#modal-tema .fechar').click());
  await espera(300);
  await pag.evaluate(() => document.querySelector('#modal-aula .fechar').click());
  await espera(300);
  await pag.evaluate(() => {
    Array.from(document.querySelectorAll('#abas .aba')).find(b => b.dataset.tela === 'ajustes').click();
  });
  await espera(700);

  const texto = await pag.$eval('#buscas-vazias', e => e.textContent);
  conf('mostra o que não foi achado', /trigonometria hiperbolica/.test(texto), true);
  conf('e o segundo termo também', /logaritmo neperiano/.test(texto), true);
  conf('diz que fica só no tablet', /só neste tablet/.test(texto), true);

  await pag.evaluate(() => {
    Array.from(document.querySelectorAll('#buscas-vazias button'))
      .find(b => /Limpar/.test(b.textContent)).click();
  });
  await espera(600);
  conf('dá para limpar',
    await pag.evaluate(() => (localStorage.getItem('buscas-vazias') || '[]') === '[]' ||
      localStorage.getItem('buscas-vazias') === null), true);
  conf('e a tela avisa que está vazia',
    await pag.$eval('#buscas-vazias', e => /Nenhuma busca sem resultado/.test(e.textContent)), true);

  // ================================================================
  secao('4. Erros de página');
  const reais = errosDePagina.filter(e => !/favicon|manifest|sw\.js|ServiceWorker/i.test(e));
  reais.forEach(e => console.log('  ERRO: ' + e));
  conf('nenhum erro de JavaScript', reais.length, 0);

  await nav.close();
  console.log('\n' + '='.repeat(60));
  console.log(passes + ' verificações passaram, ' + falhas + ' falharam.');
  if (falhas) { console.log('\nFALHAS:'); erros.forEach(e => console.log(' - ' + e)); }
  console.log('='.repeat(60));
  process.exit(falhas ? 1 : 0);
})().catch(e => {
  console.error('\nO teste parou com erro:', e.message);
  console.error(e.stack);
  process.exit(1);
});
