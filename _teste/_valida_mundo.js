/* _valida_mundo.js (Game Polish da Trilha, 03/12/2026; não é prova do portão, é a bancada de validação): o mundo da Trilha NO APP, com dados sintéticos (Ana Teste e a Nath), para prints,
 * gravações, folhas de quadros, tempo de quadro durante a animação e a sessão longa.
 * Emulação de tablet Android (agente Android, toque, isMobile). Nada aqui é o tablet de verdade.
 *
 *   node _teste/_valida_mundo.js prints <pasta>                       prints em 1280x800, 1024x640 e 800x1280
 *   node _teste/_valida_mundo.js gravar <pasta> [reduzido]            webm e folha a 10 q/s de cada momento animado
 *   node _teste/_valida_mundo.js medir <pasta> <taxa> <larg> <alt>    tempo de quadro DURANTE cada momento, CPU limitada
 *   node _teste/_valida_mundo.js longa <pasta> <minutos>              partida sem parar; heap, nós, ouvintes e som ao longo do tempo
 *
 * Precisa de NODE_PATH com puppeteer-core e de ffmpeg no PATH (folhas). Porta 9190. */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const T = __dirname;
const H = require(path.join(T, '_bib_navegador.js'));
const S = require(path.join(T, '_jogos_sinteticos.js'));
const Jogos = require(path.join(T, '..', 'jogos.js'));
const pausa = ms => new Promise(r => setTimeout(r, ms));
const [modo, pasta] = process.argv.slice(2, 4);
const UA = 'Mozilla/5.0 (Linux; Android 14; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
fs.mkdirSync(pasta, { recursive: true });

/* O baralho da bancada mora em _jogos_sinteticos.js (baralhoDoMundo): a carta
 * aparece em print e em vídeo, então a pergunta tem de ser do assunto da
 * etiqueta. Antes, as 24 cartas eram multiplicações com a etiqueta revezando,
 * e a evidência mostrou "Frações" com "Quanto é 8 x 6?" (13-AUDITORIA-PEDAGOGICA). */
function baralho() { return S.baralhoDoMundo(); }
const BAR = baralho();
const PORID = Object.fromEntries(BAR.cartas.map(c => [c.id, c]));
const AULA = 'aula-ana';
const amb = H.criarAmbiente(9190, 'nath_mundo_valida', {});
const aberto = (pag, id) => pag.evaluate(i => { const e = document.getElementById(i); return !!(e && e.classList.contains('aberto')); }, id);
const partida = pag => pag.evaluate(a => JSON.parse(localStorage.getItem('jogo-partida:' + a)), AULA);
/* A bancada não guarda ElementHandle (pag.$ e waitForSelector devolvem um, que segura o nó e o painel antigo até ser solto): era isso o
 * crescimento de nós e ouvintes da sessão longa (auditoria, 03/12/2026: o app sozinho fica estável). */
const tem = (pag, sel) => pag.evaluate(q => !!document.querySelector(q), sel);
async function clicar(pag, sel) { const h = await pag.waitForSelector(sel, { visible: true, timeout: 8000 }); if (h) await h.dispose(); await pag.click(sel); }
async function esperarQue(pag, fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < (ms || 8000)) { if (await pag.evaluate(fn)) return true; await pausa(60); } return false; }
const trilhaPronta = pag => esperarQue(pag, () => { const t = document.getElementById('modal-jogo-trilha'); return t.classList.contains('aberto') && !!document.querySelector('#jogo-trilha .jt-tabuleiro'); });

async function preparar(pag, w, h, dpr) {
  await pag.emulate({ userAgent: UA, viewport: { width: w, height: h, deviceScaleFactor: dpr || 1, isMobile: true, hasTouch: true, isLandscape: w > h } });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async (bar, aula) => {
    const d = await Store.carregar();
    d.alunos = [{ id: 'ana', nome: 'Ana Teste', anoEscolar: '05', ativo: true, precos: [] }];
    d.series = []; d.resumos = [];
    d.aulas = [{ id: aula, alunoId: 'ana', data: Core.hojeIso(), hora: '9:00', duracaoMin: 60, status: 'realizada', cobravel: true, notaTexto: '', notaPrivada: '', anexos: [] }];
    d.ajustes = d.ajustes || {};
    d.ajustes['jogo:baralho:' + bar.baralho.id] = bar;
    const todas = {}; bar.cartas.forEach(c => { todas[c.id] = 'aprovada'; });
    d.ajustes['jogo:aprovacao:' + bar.baralho.id] = Jogos.mudarAprovacao(bar, null, todas, '2026-11-16T10:00:00.000Z');
    await Store.salvar(d);
  }, BAR, AULA);
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(() => { window.__notas = 0; const C = window.AudioContext || window.webkitAudioContext; if (C) { const o = C.prototype.createOscillator; C.prototype.createOscillator = function () { window.__notas++; return o.apply(this, arguments); }; } });
  await H.irParaAba(pag, 'agenda');
  await pag.click('[data-aula-id="' + AULA + '"]');
  await esperarQue(pag, () => document.getElementById('modal-aula').classList.contains('aberto'));
  await clicar(pag, '#aula-jogar-botao');
  await esperarQue(pag, () => document.getElementById('modal-jogo-comecar').classList.contains('aberto'));
  await clicar(pag, '#corpo-modal-jogo-comecar [data-quem="professora"]');
  await clicar(pag, '#jogo-comecar');
  await trilhaPronta(pag);
  await mexer(pag, "p.estado.semente = 'valida-mundo';");
}
async function novaPartidaNaMesmaPagina(pag) {
  if (await tem(pag, '#jogo-fim-figurinha-pular')) { await pag.click('#jogo-fim-figurinha-pular').catch(() => null); await pausa(300); }
  await clicar(pag, '#jogo-fim-descartar');
  await esperarQue(pag, () => !document.getElementById('modal-jogo-fim').classList.contains('aberto'), 8000);
  await pausa(400);
  if (!(await aberto(pag, 'modal-aula'))) {
    await H.irParaAba(pag, 'agenda');
    await pag.click('[data-aula-id="' + AULA + '"]');
    await esperarQue(pag, () => document.getElementById('modal-aula').classList.contains('aberto'));
  }
  await clicar(pag, '#aula-jogar-botao');
  await esperarQue(pag, () => document.getElementById('modal-jogo-comecar').classList.contains('aberto'));
  const prof = await pag.$('#corpo-modal-jogo-comecar [data-quem="professora"]');
  if (prof && (await pag.evaluate(e => e.getAttribute('aria-pressed'), prof)) !== 'true') await prof.click();
  if (prof) await prof.dispose();
  await clicar(pag, '#jogo-comecar');
  await trilhaPronta(pag);
}
/* mexe na partida guardada (pausa, Continuar depois, troca, Continuar) */
async function mexer(pag, fn) {
  if (await tem(pag, '#jt-carta')) await pag.evaluate(() => history.back()); else await clicar(pag, '#jt-pausar');
  await (await pag.waitForSelector('#jt-pausa', { visible: true, timeout: 5000 })).dispose();
  await clicar(pag, '#jt-continuar-depois');
  await esperarQue(pag, () => !document.getElementById('modal-jogo-trilha').classList.contains('aberto'));
  await pag.evaluate((a, f) => { const p = JSON.parse(localStorage.getItem('jogo-partida:' + a)); (new Function('p', f))(p); localStorage.setItem('jogo-partida:' + a, JSON.stringify(p)); }, AULA, fn);
  await pausa(150);
  await clicar(pag, '#aula-jogar-botao');
  await trilhaPronta(pag);
  await pausa(500);
}
/* a Ana na casa `de`, o dado parado em `valor` (o destino é a posição mais o dado) */
const comDado = (de, valor, extra) => "var e = p.estado; e.posicoes = { ana: " + de + ", professora: Math.max(0, " + de + " - 3) }; e.vez = 0; e.aberta = null; " +
  "var d = " + de + " + " + valor + ", c = d >= e.meta ? 0 : d % 28; e.dado = { valor: " + valor + ", jogadorId: 'ana', de: " + de + ", destino: Math.min(d, e.meta), tipo: d >= e.meta ? 'chegada' : e.circuito[c].tipo, casa: c };" + (extra || '');
async function responder(pag, certo) {
  await (await pag.waitForSelector('#jt-carta', { visible: true, timeout: 8000 })).dispose();
  const p = await partida(pag), c = PORID[p.estado.aberta.cartaId];
  const k = certo ? c.certa : (c.certa + 1) % c.alternativas.length;
  await clicar(pag, '.jt-alt[data-original="' + k + '"]');
}
const MOMENTOS = {
  'parado': { prep: "var e = p.estado; e.posicoes = { ana: 11, professora: 9 }; e.dado = null; e.aberta = null; e.vez = 0;", agir: async () => {}, dura: 3000 },
  'dado': { prep: "var e = p.estado; e.posicoes = { ana: 11, professora: 9 }; e.dado = null; e.aberta = null; e.vez = 0;", agir: async pag => clicar(pag, '#jt-rolar'), dura: 1800 },
  'caminhada-acerto': { prep: comDado(7, 4), agir: async pag => { await clicar(pag, '#jt-abrir-carta'); await pausa(700); await responder(pag, true); }, dura: 4200 },
  'regiao': { prep: comDado(2, 3), agir: async pag => { await clicar(pag, '#jt-abrir-carta'); await pausa(700); await responder(pag, true); }, dura: 4200 },
  'ponte': { prep: comDado(1, 3), agir: async pag => { await clicar(pag, '#jt-abrir-carta'); await pausa(700); await responder(pag, true); }, dura: 4500 },
  'bau': { prep: comDado(1, 2), agir: async pag => clicar(pag, '#jt-andar'), dura: 6000 },   // com a carta-surpresa (vira sozinha e fecha em cerca de 3,4 s)
  'erro': { prep: comDado(8, 2), agir: async pag => { await clicar(pag, '#jt-abrir-carta'); await pausa(700); await responder(pag, false); await pausa(1800); await clicar(pag, '#jt-continuar'); }, dura: 3000 },
  'volta': { prep: comDado(25, 3), agir: async pag => { const t = await partida(pag); if (await tem(pag, '#jt-andar')) await clicar(pag, '#jt-andar'); else { await clicar(pag, '#jt-abrir-carta'); await pausa(700); await responder(pag, true); } }, dura: 7000 },
  'fim': { prep: comDado(53, 3), agir: async pag => { await clicar(pag, '#jt-abrir-carta'); await pausa(700); await responder(pag, true); }, dura: 4000 }
};
const semAviso = pag => pag.evaluate(() => { const a = document.getElementById('aviso'); if (a) a.style.visibility = 'hidden'; });
/* a folha: 10 quadros por segundo a partir do momento da ação, recortada na moldura do mundo (a ação é o que importa) */
async function folha(webm, png, inicio, caixa) {
  const corte = caixa ? 'crop=' + caixa.w + ':' + caixa.h + ':' + caixa.x + ':' + caixa.y + ',' : '';
  try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(Math.max(0, inicio || 0)), '-i', webm, '-vf', corte + 'fps=10,scale=360:-1,tile=6x5:padding=4:color=white', '-frames:v', '1', png]); } catch (e) { console.log('sem folha', png, String(e).slice(0, 120)); }
}

(async () => {
  await amb.subir();
  const pag = await amb.pagina();
  const erros = [];
  pag.on('pageerror', e => erros.push(String(e)));
  // as confirmações do app (descartar o resultado) seriam uma janela nativa que trava a página: aceitas
  pag.on('dialog', d => d.accept().catch(() => null));
  try {
    if (modo === 'prints') {
      await preparar(pag, 1280, 800);
      const estados = [['vez', MOMENTOS.parado.prep], ['dado-parado', comDado(8, 4)], ['dividem-casa', "var e = p.estado; e.posicoes = { ana: 18, professora: 18 }; e.dado = null; e.aberta = null; e.vez = 0;"],
        ['volta-2-tarde', "var e = p.estado; e.posicoes = { ana: 40, professora: 36 }; e.dado = null; e.aberta = null; e.vez = 0;"]];
      for (const [nome, prep] of estados) {
        await mexer(pag, prep);
        for (const [w, h] of [[1280, 800], [1024, 640], [800, 1280]]) {
          await pag.emulate({ userAgent: UA, viewport: { width: w, height: h, deviceScaleFactor: 1, isMobile: true, hasTouch: true, isLandscape: w > h } });
          await pausa(700);
          await semAviso(pag);
          await pag.screenshot({ path: path.join(pasta, nome + '-' + w + 'x' + h + '.png') });
        }
        await pag.emulate({ userAgent: UA, viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: true, hasTouch: true, isLandscape: true } });
        await pausa(300);
      }
      await mexer(pag, comDado(8, 2));
      await clicar(pag, '#jt-abrir-carta');
      await pausa(800);
      await semAviso(pag);
      await pag.screenshot({ path: path.join(pasta, 'carta-aberta-1280x800.png') });
    } else if (modo === 'gravar') {
      const reduzido = process.argv.indexOf('reduzido') >= 0;
      for (const [w, h] of (process.argv.indexOf('retrato') >= 0 ? [[800, 1280]] : [[1280, 800]])) {
        await preparar(pag, w, h);
        if (reduzido) await pag.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
        for (const nome of Object.keys(MOMENTOS)) {
          const m = MOMENTOS[nome];
          await mexer(pag, m.prep);
          const arq = path.join(pasta, nome + (reduzido ? '-reduzido' : '') + '-' + w + 'x' + h);
          // o aviso do app que a prova provoca ao reabrir a partida (Continuar depois e Continuar) não é do jogo: some na gravação
          await pag.addStyleTag({ content: '#aviso { visibility: hidden !important; }' });
          const caixa = await pag.evaluate(() => { const r = document.getElementById('jt-moldura').getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) & ~1, h: Math.round(r.height) & ~1 }; });
          const rec = await pag.screencast({ path: arq + '.webm' });
          const t0 = Date.now();
          await pausa(300);
          await m.agir(pag);
          const inicio = (Date.now() - t0) / 1000 - 0.2;
          await pausa(m.dura);
          await rec.stop();
          await folha(arq + '.webm', arq + '-folha.png', ['dado', 'parado'].indexOf(nome) >= 0 ? 0 : inicio, caixa);
          console.log('gravado', arq);
          if (nome !== 'fim' && await aberto(pag, 'modal-jogo-fim')) { await preparar(pag, w, h); if (reduzido) await pag.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); }
        }
      }
    } else if (modo === 'medir') {
      const [taxa, w, h] = process.argv.slice(4).map(Number);
      await preparar(pag, w, h, 1.5);
      const cdp = await pag.createCDPSession();
      const res = {};
      for (const nome of Object.keys(MOMENTOS)) {
        const m = MOMENTOS[nome];
        await mexer(pag, m.prep);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: taxa });
        await pag.evaluate(() => { window.__q = []; window.__medindo = true; let u = performance.now(); (function q(a) { window.__q.push(a - u); u = a; if (window.__medindo) requestAnimationFrame(q); })(u); });
        await m.agir(pag);
        await pausa(m.dura);
        const t = await pag.evaluate(() => { window.__medindo = false; const t = window.__q.slice(1).sort((x, y) => x - y); return t; });
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
        const q = i => +t[Math.min(t.length - 1, Math.floor(t.length * i))].toFixed(1);
        res[nome] = { quadros: t.length, mediana: q(0.5), p95: q(0.95), p99: q(0.99), pior: +t[t.length - 1].toFixed(1), acima_33ms: t.filter(x => x > 33.4).length };
        console.log(nome, JSON.stringify(res[nome]));
        if (nome !== 'fim' && await aberto(pag, 'modal-jogo-fim')) await preparar(pag, w, h, 1.5);
      }
      const met = await pag.metrics();
      res.memoria = { heap_MB: +(met.JSHeapUsedSize / 1048576).toFixed(2), nos: met.Nodes, ouvintes: met.JSEventListeners, camadas: met.LayoutCount };
      fs.writeFileSync(path.join(pasta, 'medida-' + taxa + 'x-' + w + 'x' + h + '.json'), JSON.stringify(res, null, 1));
    } else if (modo === 'longa') {
      const minutos = Number(process.argv[4] || 20);
      await preparar(pag, 1280, 800, 1.5);
      const cdp = await pag.createCDPSession();
      const serie = [], t0 = Date.now();
      let jogadas = 0, partidas = 1, proxima = 0;
      await clicar(pag, '#jt-som');
      let recargas = 0;
      // cada jogada tem 45 s; se travar, o lugar é registrado (com print) e a página é reaberta (conta como recarga)
      const comTeto = (nome, fn) => Promise.race([fn(), new Promise((_, nao) => setTimeout(() => nao(new Error('TRAVOU em ' + nome)), 45000))]);
      while (Date.now() - t0 < minutos * 60000) {
        try { await comTeto('jogada ' + jogadas, async () => {
        // uma jogada: rolar, abrir a carta ou andar, responder (85% certo), continuar
        // a partida acabou: descarta o resultado e começa outra SEM recarregar a página (a sessão longa mede a mesma página o tempo todo)
        if (await aberto(pag, 'modal-jogo-fim')) { partidas++; await novaPartidaNaMesmaPagina(pag); return; }
        if (await tem(pag, '#jt-rolar:not([disabled])')) await pag.click('#jt-rolar');
        await pausa(1200);
        if (await tem(pag, '#jt-andar')) { await pag.click('#jt-andar'); await pausa(2500); }
        else if (await tem(pag, '#jt-abrir-carta')) {
          await pag.click('#jt-abrir-carta'); await pausa(700);
          const p = await partida(pag);
          if (p && p.estado.aberta && p.estado.aberta.tipo !== 'duelo') {
            await responder(pag, Math.random() < 0.85); await pausa(1500);
            if (await tem(pag, '#jt-continuar')) await pag.click('#jt-continuar');
            await pausa(2500);
          }
        }
        }); } catch (x) {
          console.log(String(x.message || x));
          await pag.screenshot({ path: path.join(pasta, 'travou-' + jogadas + '.png') }).catch(() => null);
          recargas++;
          await preparar(pag, 1280, 800, 1.5);
        }
        jogadas++;
        if (Date.now() - t0 >= proxima) {
          await Promise.race([cdp.send('HeapProfiler.collectGarbage').catch(() => null), pausa(10000)]);
          const met = await pag.metrics(), dom = await cdp.send('Memory.getDOMCounters').catch(() => ({}));
          const som = await pag.evaluate(() => window.__notas);
          serie.push({ min: +((Date.now() - t0) / 60000).toFixed(1), jogadas, partidas, recargas, heap_MB: +(met.JSHeapUsedSize / 1048576).toFixed(2), nos: dom.nodes || met.Nodes,
            ouvintes: dom.jsEventListeners || met.JSEventListeners, documentos: dom.documents, notas_tocadas: som });
          console.log(JSON.stringify(serie[serie.length - 1]));
          fs.writeFileSync(path.join(pasta, 'sessao-longa.json'), JSON.stringify(serie, null, 1));
          proxima += 60000;
        }
      }
    }
  } catch (x) { console.error('FALHOU: ' + (x && x.stack || x)); process.exitCode = 1;
  } finally {
    if (erros.length) { console.log('ERROS DA PÁGINA:\n' + erros.join('\n')); fs.writeFileSync(path.join(pasta, 'erros.txt'), erros.join('\n')); }
    await amb.encerrar();
    process.exit(process.exitCode || 0);
  }
})().catch(e => { console.error(e); process.exit(1); });
