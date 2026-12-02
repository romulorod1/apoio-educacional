/* _prints_tabuleiro.js (revisão do tabuleiro da Trilha, evidências)
 *
 * Tira os prints dos estados de referência B01 a B09 do circuito da Trilha,
 * com dados SINTÉTICOS (a aluna Ana Teste, 5º ano, e a professora Nath, com o
 * baralho de prova do J4), nos tamanhos de tablet e nos três visuais. Serve
 * para o antes e o depois da revisão do tabuleiro (docs/game-studio/games/
 * trilha-de-cartas/evidence). Não é prova: não confere nada, só fotografa.
 *
 * Uso: node _teste/_prints_tabuleiro.js --saida <pasta> --rotulo antes|depois
 * Cada estado é montado direto na partida guardada no aparelho (a mesma via
 * do Continuar depois das provas), então o antes e o depois mostram a MESMA
 * posição. O aviso "A partida ficou guardada" que o Continuar mostra é
 * fechado antes do print, nos dois lados. Porta 9187.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./_bib_navegador.js');
const S = require('./_jogos_sinteticos.js');
const { pausa, esperar } = H;

const arg = (n, pad) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : pad; };
const SAIDA = arg('--saida', '');
const ROTULO = arg('--rotulo', 'antes');
if (!SAIDA) { console.error('falta --saida <pasta>'); process.exit(2); }
fs.mkdirSync(SAIDA, { recursive: true });
const amb = H.criarAmbiente(9187, 'nath_prints_tabuleiro', {});

function baralho() {
  const d = S.baralhoAna();
  d.baralho.id = 'ana-circuito';
  d.baralho.titulo = 'Frações, horas e multiplicação';
  d.baralho.assuntos = ['Frações', 'Horas e minutos', 'Multiplicação'];
  for (let i = 1; i <= 20; i++) {
    const a = 2 + (i % 7), b = 3 + (i % 5);
    d.cartas.push(S.carta('mu-' + String(i).padStart(2, '0'), 'Multiplicação', 'alternativas',
      { comando: 'Escolha', enunciado: 'Quanto é ' + a + ' x ' + b + '?', alternativas: [String(a * b), String(a * b + 1), String(a * b - 2)], certa: 0, nivel: i % 4 === 2 ? 'aprofundamento' : 'regular' }));
  }
  return d;
}
const BAR = baralho();
const ALUNO = 'ana', AULA = 'aula-ana';
const aberto = (pag, id) => pag.evaluate(i => { const e = document.getElementById(i); return !!(e && e.classList.contains('aberto')); }, id);
async function clicar(pag, sel) { await pag.waitForSelector(sel, { visible: true, timeout: 8000 }); await pag.click(sel); }
const trilhaPronta = pag => esperar('a Trilha abriu', () => pag.evaluate(() => {
  const t = document.getElementById('modal-jogo-trilha');
  return t.classList.contains('aberto') && !!document.querySelector('#jogo-trilha .jt-tabuleiro');
}), Boolean, 8000);
async function semAviso(pag) {
  await pag.evaluate(() => { const a = document.getElementById('aviso'); if (a) { a.classList.remove('aberto'); a.style.visibility = 'hidden'; } });
  await pausa(150);
}
/* Mexe na partida guardada e reabre (o Continuar depois). */
async function montar(pag, mexer) {
  if (await pag.$('#jt-carta')) await pag.evaluate(() => history.back()); else await clicar(pag, '#jt-pausar');
  await pag.waitForSelector('#jt-pausa', { visible: true, timeout: 5000 });
  await clicar(pag, '#jt-continuar-depois');
  await esperar('a Trilha fechou', () => aberto(pag, 'modal-jogo-trilha'), v => !v, 5000);
  await pag.evaluate((a, fn) => {
    const p = JSON.parse(localStorage.getItem('jogo-partida:' + a));
    (new Function('p', fn))(p);
    localStorage.setItem('jogo-partida:' + a, JSON.stringify(p));
  }, AULA, mexer);
  await pausa(150);
  await clicar(pag, '#aula-jogar-botao');
  await trilhaPronta(pag);
  await pausa(350);
  await semAviso(pag);
}
async function foto(pag, estado, tela, visual) {
  const nome = estado + '-' + tela + '-' + visual + '-' + ROTULO + '.png';
  await pag.screenshot({ path: path.join(SAIDA, nome) });
  console.log('  ' + nome);
}
const TELAS = { 'tablet-deitado': [1280, 800], 'tablet-em-pe': [800, 1280], 'tablet-pequeno': [1024, 640] };
async function tela(pag, t) { const [w, h] = TELAS[t]; await pag.setViewport({ width: w, height: h, hasTouch: true }); await pausa(450); await semAviso(pag); }
/* O dado parado, montado como o motor monta (a casa é a da posição). */
const comDado = (de, valor) => "var e = p.estado; var dest = Math.min(e.meta, " + de + " + " + valor + "); e.posicoes.ana = " + de + "; e.vez = 0; e.aberta = null; " +
  "e.dado = { valor: " + valor + ", jogadorId: 'ana', de: " + de + ", destino: dest, tipo: dest >= e.meta ? 'chegada' : e.circuito[dest % 28].tipo, casa: dest % 28 };";

(async function () {
  await amb.subir();
  const pag = await amb.pagina();
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async (bar, aluno, aula) => {
    const d = await Store.carregar();
    d.alunos = [{ id: aluno, nome: 'Ana Teste', anoEscolar: '05', ativo: true, precos: [] }];
    d.series = [];
    d.aulas = [{ id: aula, alunoId: aluno, data: Core.hojeIso(), hora: '9:00', duracaoMin: 60, status: 'realizada', cobravel: true, notaTexto: '', notaPrivada: '', anexos: [] }];
    d.resumos = [];
    d.ajustes = d.ajustes || {};
    d.ajustes['jogo:baralho:' + bar.baralho.id] = bar;
    const todas = {};
    bar.cartas.forEach(c => { todas[c.id] = 'aprovada'; });
    d.ajustes['jogo:aprovacao:' + bar.baralho.id] = Jogos.mudarAprovacao(bar, null, todas, '2026-11-16T10:00:00.000Z');
    await Store.salvar(d);
  }, BAR, ALUNO, AULA);
  await H.abrirApp(pag, amb.ORIGEM);
  await H.irParaAba(pag, 'agenda');
  await pag.click('[data-aula-id="' + AULA + '"]');
  await esperar('a aula abriu', () => aberto(pag, 'modal-aula'), Boolean, 8000);
  await clicar(pag, '#aula-jogar-botao');
  await esperar('começar', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 8000);
  await clicar(pag, '#corpo-modal-jogo-comecar [data-quem="professora"]');
  await clicar(pag, '#jogo-comecar');
  await trilhaPronta(pag);
  await pausa(400);
  await semAviso(pag);
  const fixa = "p.estado.semente = 'prova-j4-4'; p.menosMovimento = true;";

  for (const visual of ['ludico', 'meio', 'sobrio']) {
    // B01 e B07: a primeira leitura, os dois peões na largada
    await montar(pag, fixa + "p.visual = '" + visual + "'; p.estado.posicoes = { ana: 0, professora: 0 }; p.estado.vez = 0; p.estado.dado = null; p.estado.aberta = null;");
    for (const t of Object.keys(TELAS)) { await tela(pag, t); await foto(pag, 'B01', t, visual); }
    await tela(pag, 'tablet-deitado');
    // B02: a vez da Ana no meio da partida
    await montar(pag, "p.estado.posicoes = { ana: 11, professora: 9 }; p.estado.vez = 0; p.estado.dado = null; p.estado.aberta = null;");
    for (const t of Object.keys(TELAS)) { await tela(pag, t); await foto(pag, 'B02', t, visual); }
    await tela(pag, 'tablet-deitado');
    // B03: o dado parou e o caminho dobra o canto (de 6, tira 5: passa pelo canto 8)
    await montar(pag, comDado(6, 5) + " e.posicoes.professora = 3;");
    for (const t of Object.keys(TELAS)) { await tela(pag, t); await foto(pag, 'B03', t, visual); }
    await tela(pag, 'tablet-deitado');
    if (visual !== 'ludico') continue;
    // B04: a carta aberta (do mesmo B03)
    await clicar(pag, '#jt-abrir-carta');
    await pag.waitForSelector('#jt-carta', { visible: true, timeout: 5000 });
    await pausa(700);
    await foto(pag, 'B04', 'tablet-deitado', visual);
    // B05: o acerto (responde a certa) e o retorno logo depois
    const alvo = await pag.evaluate(() => {
      const p = JSON.parse(localStorage.getItem('jogo-partida:aula-ana'));
      return p && p.estado.aberta ? p.estado.aberta.cartaId : null;
    });
    const c = BAR.cartas.find(x => x.id === alvo);
    if (c && c.tipo === 'alternativas') await clicar(pag, '.jt-alt[data-original="' + c.certa + '"]');
    else if (c && c.tipo === 'vf') await clicar(pag, c.resposta ? '#jt-verdadeiro' : '#jt-falso');
    else if (c && c.tipo === 'numero') {
      const digitar = async v => { for (const ch of String(v)) await clicar(pag, '.jt-tecla[data-tecla="' + (ch === '.' ? ',' : ch) + '"]'); };
      const r = String(c.resposta);
      if (r.indexOf('/') >= 0) { const [n, d] = r.split('/'); await clicar(pag, '#jt-caixa-0'); await digitar(n); await clicar(pag, '#jt-caixa-1'); await digitar(d); }
      else await digitar(r);
      await clicar(pag, '#jt-conferir');
    } else if (await pag.$('#jt-mostrar-resposta')) { await clicar(pag, '#jt-mostrar-resposta'); await clicar(pag, '#jt-acertou'); }
    await pausa(500);
    await foto(pag, 'B05', 'tablet-deitado', visual);
    await pausa(2500);
    await semAviso(pag);
    await foto(pag, 'B05b', 'tablet-deitado', visual);
    // B06: a volta: de 25, tira 5, cruza a largada
    await montar(pag, comDado(25, 5) + " e.posicoes.professora = 22;");
    await foto(pag, 'B06', 'tablet-deitado', visual);
    // B06b: depois de cruzar: segunda volta, a professora atrás
    await montar(pag, "p.estado.posicoes = { ana: 30, professora: 27 }; p.estado.vez = 0; p.estado.dado = null; p.estado.aberta = null;");
    await foto(pag, 'B06b', 'tablet-deitado', visual);
    // B07b: os dois peões na mesma casa, no meio de um lado
    await montar(pag, "p.estado.posicoes = { ana: 18, professora: 18 }; p.estado.vez = 0;");
    await foto(pag, 'B07', 'tablet-deitado', visual);
    // B09: a última volta
    await montar(pag, "p.estado.posicoes = { ana: 50, professora: 46 }; p.estado.vez = 0; p.estado.ultimaVolta = { jogadorId: 'ana' };");
    await foto(pag, 'B09', 'tablet-deitado', visual);
  }
})().then(() => H.fim(amb)(), e => H.fim(amb)(e));
