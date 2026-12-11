/* _prints_memoria.js (Jogo da Memória, F4: evidências visuais)
 *
 * Fotografa a Clareira dos Vagalumes com dados SINTÉTICOS (a aluna Ana Teste,
 * 5º ano, e a professora Nath), a 1280 x 800, 800 x 1280 e 1024 x 640: a
 * janela de começar, o começo, as cartas para baixo, a primeira virada, as
 * duas viradas, um acerto, um erro, o meio da partida, o fim da criança, o
 * resumo da professora e a mesa de 12 pares. Grava também um webm (e uma
 * folha de quadros) da virada, do acerto, do erro e do fim, e faz a varredura
 * geométrica de sobreposição (cartas entre si, com o varal, o Lume, as fichas
 * e os botões do alto) com 3, 6 e 12 pares nos três tamanhos.
 * Não é prova de comportamento (essa é o testa_memoria_navegador.js), mas
 * sai com código 1 se a varredura achar sobreposição.
 *
 * Uso: node _teste/_prints_memoria.js --saida <pasta> [--sem-video]. Porta 9203.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const H = require('./_bib_navegador.js');
const { pausa, esperar } = H;

const arg = (n, pad) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : pad; };
const SAIDA = arg('--saida', '');
const SEM_VIDEO = process.argv.indexOf('--sem-video') >= 0;
if (!SAIDA) { console.error('falta --saida <pasta>'); process.exit(2); }
fs.mkdirSync(SAIDA, { recursive: true });
const amb = H.criarAmbiente(9203, 'nath_prints_memoria', {});
const AULA = 'aula-ana';
const TAMANHOS = [[1280, 800], [800, 1280], [1024, 640]];

const aberto = (pag, id) => pag.evaluate(i => { const e = document.getElementById(i); return !!(e && e.classList.contains('aberto')); }, id);
const partida = pag => pag.evaluate(a => JSON.parse(localStorage.getItem('jogo-memoria:' + a) || 'null'), AULA);
async function clicar(pag, sel) { await pag.waitForSelector(sel, { visible: true, timeout: 8000 }); await pag.click(sel); }
async function foto(pag, nome, w, h) {
  await pag.addStyleTag({ content: '#aviso { visibility: hidden !important; }' });
  const arq = path.join(SAIDA, nome + '-' + w + 'x' + h + '.png');
  await pag.screenshot({ path: arq });
  console.log('print', arq);
}
async function livre(pag) {
  await esperar('a mesa livre', () => pag.evaluate(() => { const r = document.querySelector('#jogo-memoria'); return r ? r.getAttribute('data-ocupado') : null; }), v => v === 'nao', 10000);
}
function paresDe(p) {
  const e = p.estado, porChave = {};
  e.tabuleiro.cartas.forEach((c, i) => { (porChave[e.chaves[i]] = porChave[e.chaves[i]] || []).push(c.id); });
  return Object.values(porChave);
}
async function abrirAula(pag) {
  if (await aberto(pag, 'modal-aula')) return;
  await H.irParaAba(pag, 'agenda');
  await pag.click('[data-aula-id="' + AULA + '"]');
  await esperar('a aula abriu', () => aberto(pag, 'modal-aula'), Boolean, 8000);
}
/* Abre o começar, marca as opções e joga (quem: sozinho|professora|convidado). */
async function comecar(pag, opcoes) {
  await abrirAula(pag);
  await clicar(pag, '#aula-memoria-botao');
  await esperar('o começar', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 5000);
  if (await pag.$('#mem-usar-recomendacao')) await clicar(pag, '#mem-usar-recomendacao');
  if (opcoes.temas) {
    await clicar(pag, '#mem-limpar');
    for (const t of opcoes.temas) await clicar(pag, '.jmc-tema[data-familia="' + t + '"]');
  }
  if (opcoes.pares) await clicar(pag, '.jmc-tam[data-pares="' + opcoes.pares + '"]');
  if (opcoes.quem) await clicar(pag, '.jmc-quem[data-quem="' + opcoes.quem + '"]');
  if (opcoes.fotoComecar) await foto(pag, opcoes.fotoComecar, opcoes.w, opcoes.h);
  await clicar(pag, '#mem-jogar');
  await esperar('a clareira', () => aberto(pag, 'modal-jogo-memoria'), Boolean, 5000);
}
async function sair(pag) {
  if (await aberto(pag, 'modal-jogo-memoria')) {
    await pag.evaluate(() => { const b = document.querySelector('#jm-sair'); if (b) b.click(); });
    await esperar('fechou', () => aberto(pag, 'modal-jogo-memoria'), v => !v, 5000);
  }
  // a partida guardada sai do aparelho, e a aula fecha para o bloco voltar a Jogar na próxima
  await pag.evaluate(a => localStorage.removeItem('jogo-memoria:' + a), AULA);
  await pag.evaluate(() => { const b = document.querySelector('#modal-aula .fechar'); if (b) b.click(); });
  await esperar('a aula fechou', () => aberto(pag, 'modal-aula'), v => !v, 8000);
}
async function par(pag, a, b, espera) {
  await clicar(pag, '#jm-c-' + a);
  await clicar(pag, '#jm-c-' + b);
  await pausa(espera === undefined ? 1500 : espera);
}
async function erroQualquer(pag) {
  const p = await partida(pag), ps = paresDe(p).filter(x => p.estado.cartas.find(c => c.id === x[0]).estado === 'oculta');
  await clicar(pag, '#jm-c-' + ps[0][0]);
  await clicar(pag, '#jm-c-' + ps[1][0]);
}
async function esconder(pag) { await pausa(700); await pag.evaluate(() => document.querySelector('#jm-mesa').click()); await pausa(500); }

/* A varredura geométrica: cada carta contra as outras, as lanternas, o Lume,
 * as fichas, o balão e os botões do alto (caixas de layout, sem a carta aberta crescida). */
const varrer = pag => pag.evaluate(() => {
  const cx = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
  const cruza = (a, b) => Math.min(a.r, b.r) - Math.max(a.x, b.x) > 0.5 && Math.min(a.b, b.b) - Math.max(a.y, b.y) > 0.5;
  const cartas = Array.from(document.querySelectorAll('#jm-mesa .jm-carta')).map(cx);
  const outros = [];
  // a lanterna pelo corpo (a apagada); o brilho da acesa é luz, sem caixa
  document.querySelectorAll('#jm-varal .jm-lanterna .jm-lt-apagada').forEach((e, i) => outros.push(['lanterna ' + i, cx(e)]));
  const lume = document.querySelector('#jm-lume svg'); if (lume) outros.push(['Lume', cx(lume)]);
  document.querySelectorAll('#jm-lado .jm-fim-tit, #jm-lado .jm-ficha, #jm-lado .jm-fim button').forEach((e, i) => { if (e.getClientRects().length) outros.push(['ficha/botão ' + i, cx(e)]); });
  document.querySelectorAll('#jogo-memoria > .jm-bt').forEach(e => outros.push([e.id, cx(e)]));
  const bl = document.querySelector('#jm-balao'); if (bl && !bl.hidden) outros.push(['balão', cx(bl)]);
  const falhas = [];
  for (let i = 0; i < cartas.length; i++) {
    for (let k = i + 1; k < cartas.length; k++) if (cruza(cartas[i], cartas[k])) falhas.push('carta ' + i + ' x carta ' + k);
    for (const [n, o] of outros) if (cruza(cartas[i], o)) falhas.push('carta ' + i + ' x ' + n);
    const c = cartas[i];
    if (c.x < 0 || c.y < 0 || c.r > innerWidth || c.b > innerHeight) falhas.push('carta ' + i + ' fora da tela');
  }
  // as lanternas entre si, com os botões do alto e com o Lume; as fichas com o Lume
  const lant = outros.filter(o => /^lanterna/.test(o[0])), bts = outros.filter(o => /^jm-/.test(o[0]));
  lant.forEach(([n, o]) => bts.forEach(([m, q]) => { if (cruza(o, q)) falhas.push(n + ' x ' + m); }));
  const fichas = outros.filter(o => /^ficha/.test(o[0])), lu = outros.find(o => o[0] === 'Lume'), balao = outros.find(o => o[0] === 'balão');
  if (lu) fichas.forEach(([n, o]) => { if (cruza(o, lu[1])) falhas.push(n + ' x Lume'); });
  if (balao) fichas.concat(bts).forEach(([n, o]) => { if (cruza(o, balao[1])) falhas.push(n + ' x balão'); });
  return { cartas: cartas.length, outros: outros.length, cw: cartas[0] ? Math.round(cartas[0].w) : 0, falhas };
});

(async () => {
  await amb.subir();
  const pag = await amb.pagina();
  const erros = [];
  pag.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async (aula) => {
    const d = await Store.carregar();
    d.alunos = [{ id: 'ana', nome: 'Ana Teste', ativo: true, precos: [], anoEscolar: '05' }];
    d.series = []; d.resumos = [];
    d.aulas = [{ id: aula, alunoId: 'ana', data: Core.hojeIso(), hora: '10:00', duracaoMin: 60, status: 'realizada', cobravel: true, notaTexto: '', notaPrivada: '', anexos: [] }];
    d.ajustes = d.ajustes || {};
    await Store.salvar(d);
    localStorage.setItem('jogo-memoria-visto', 'sim');
  }, AULA);
  await H.abrirApp(pag, amb.ORIGEM);
  let falhasDaVarredura = 0;

  for (const [w, h] of TAMANHOS) {
    await pag.setViewport({ width: w, height: h, hasTouch: true });
    await H.abrirApp(pag, amb.ORIGEM);
    await pag.evaluate(() => localStorage.removeItem('jogo-memoria-escolha:ana'));
    // a partida de 6 pares com a professora (duas fichas)
    await comecar(pag, { quem: 'professora', fotoComecar: '01-comecar', w, h });
    await pausa(350);
    await foto(pag, '02-comeco', w, h);
    await livre(pag);
    await foto(pag, '03-cartas-para-baixo', w, h);
    let p = await partida(pag), ps = paresDe(p);
    await clicar(pag, '#jm-c-' + ps[0][0]);
    await pausa(600);
    await foto(pag, '04-primeira-virada', w, h);
    await clicar(pag, '#jm-c-' + ps[0][1]);
    await pausa(200);
    await foto(pag, '05-duas-viradas', w, h);
    await pausa(1300);
    await foto(pag, '06-acerto', w, h);
    await clicar(pag, '#jm-c-' + ps[1][0]);
    await clicar(pag, '#jm-c-' + ps[2][0]);
    await pausa(900);
    await foto(pag, '07-erro', w, h);
    await esconder(pag);
    p = await partida(pag); ps = paresDe(p);
    await par(pag, ps[1][0], ps[1][1]);
    await par(pag, ps[2][0], ps[2][1]);
    await erroQualquer(pag); await esconder(pag);
    await foto(pag, '08-meio', w, h);
    const v6 = await varrer(pag);
    console.log('varredura 6 pares ' + w + 'x' + h + ': ' + v6.cartas + ' cartas (' + v6.cw + ' px), ' + v6.outros + ' outros, ' + (v6.falhas.length ? 'FALHAS ' + v6.falhas.slice(0, 8).join('; ') : 'sem sobreposição'));
    falhasDaVarredura += v6.falhas.length;
    p = await partida(pag);
    for (const [a, b] of paresDe(p)) { if (p.estado.cartas.find(c => c.id === a).estado !== 'achada') await par(pag, a, b, 1200); }
    await esperar('o fim', () => pag.evaluate(() => !!document.querySelector('#jm-jogar-de-novo')), Boolean, 8000);
    await pausa(300);
    await foto(pag, '09-fim-crianca', w, h);
    const vf = await varrer(pag);
    if (vf.falhas.length) console.log('varredura no fim ' + w + 'x' + h + ': FALHAS ' + vf.falhas.slice(0, 8).join('; '));
    falhasDaVarredura += vf.falhas.length;
    await clicar(pag, '#jm-ver-resumo');
    await pausa(300);
    await foto(pag, '10-resumo-professora', w, h);
    await clicar(pag, '#jm-res-fechar');
    await esperar('fechou', () => aberto(pag, 'modal-jogo-memoria'), v => !v, 5000);
    // 12 pares, sozinha, no meio
    await comecar(pag, { pares: 12, quem: 'sozinho' });
    await livre(pag);
    p = await partida(pag); ps = paresDe(p);
    for (let k = 0; k < 4; k++) await par(pag, ps[k][0], ps[k][1], 1100);
    await clicar(pag, '#jm-c-' + ps[4][0]);
    await pausa(600);
    await foto(pag, '11-doze-pares', w, h);
    const v12 = await varrer(pag);
    console.log('varredura 12 pares ' + w + 'x' + h + ': ' + v12.cartas + ' cartas (' + v12.cw + ' px), ' + (v12.falhas.length ? 'FALHAS ' + v12.falhas.slice(0, 8).join('; ') : 'sem sobreposição'));
    falhasDaVarredura += v12.falhas.length;
    await sair(pag);
    // 3 pares (a varredura e o print)
    await comecar(pag, { temas: ['solidos_5'], pares: 3, quem: 'sozinho' });
    await livre(pag);
    await foto(pag, '12-tres-pares', w, h);
    const v3 = await varrer(pag);
    console.log('varredura 3 pares ' + w + 'x' + h + ': ' + v3.cartas + ' cartas (' + v3.cw + ' px), ' + (v3.falhas.length ? 'FALHAS ' + v3.falhas.slice(0, 8).join('; ') : 'sem sobreposição'));
    falhasDaVarredura += v3.falhas.length;
    await sair(pag);
  }

  if (!SEM_VIDEO) {
    for (const [w, h] of [[1280, 800], [800, 1280]]) {
      await pag.setViewport({ width: w, height: h, hasTouch: true });
      await H.abrirApp(pag, amb.ORIGEM);
      await comecar(pag, { temas: ['figura_fracao_5', 'fracao_decimal_5'], pares: 4, quem: 'sozinho' });
      // com 4 pares a espiada vem ligada: o vídeo mostra a distribuição, a espiada e depois a virada
      const arq = path.join(SAIDA, 'video-virada-acerto-erro-fim-' + w + 'x' + h);
      const rec = await pag.screencast({ path: arq + '.webm' });
      await livre(pag);
      await pausa(400);
      let p = await partida(pag), ps = paresDe(p);
      await clicar(pag, '#jm-c-' + ps[0][0]); await pausa(700);
      await clicar(pag, '#jm-c-' + ps[1][0]); await pausa(2900);
      await clicar(pag, '#jm-c-' + ps[0][1]); await pausa(500);
      await clicar(pag, '#jm-c-' + ps[0][0]); await pausa(1600);
      await par(pag, ps[1][0], ps[1][1], 1400);
      await par(pag, ps[2][0], ps[2][1], 1400);
      await par(pag, ps[3][0], ps[3][1], 3200);
      await rec.stop();
      try {
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', arq + '.webm', '-vf', 'fps=2,scale=' + (w > h ? 320 : 200) + ':-1,tile=8x5:padding=4:color=white', '-frames:v', '1', arq + '-folha.png']);
      } catch (e) { console.log('sem folha', String(e).slice(0, 160)); }
      console.log('vídeo', arq + '.webm');
      await sair(pag);
    }
  }
  console.log('erros de console: ' + JSON.stringify(erros) + '; erros de página: ' + JSON.stringify(pag.errosDePagina));
  console.log('varredura: ' + falhasDaVarredura + ' sobreposições');
  await amb.encerrar();
  process.exit(falhasDaVarredura || erros.length || pag.errosDePagina.length ? 1 : 0);
})().catch(async e => { console.error(e); try { await amb.encerrar(); } catch (x) { /* fechou */ } process.exit(1); });
