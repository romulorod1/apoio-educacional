/* testa_jogos_boneco_navegador.js (módulo de jogos, J3: o boneco, os três
 * visuais por idade e a letra do jogo)
 *
 * De ponta a ponta no navegador, sem nuvem, com três alunos SINTÉTICOS, um
 * de cada faixa (Ana Teste, 5º ano; Leo Teste, 7º ano; Caio Teste, 2º ano do
 * médio), cada um com um baralho sintético aprovado:
 *
 *   1. a Ana (lúdico): a janela de começar traz o boneco (sem boneco, a
 *      inicial) e o visual que sai do ano; "Montar o boneco" abre o ateliê;
 *      pele, cabelo, cor, camisa listrada de 3 cores, óculos, fone com cor e
 *      "Sortear um visual"; Pronto GRAVA em 'jogo:avatar:<alunoId>'; o
 *      convidado escolhe um boneco que vale só na partida e NÃO grava; na
 *      Trilha, o boneco no peão, na vez e no placar, e a Pipa; a letra do jogo
 *      na carta (46 px no comando, e 130% dela com a letra do aparelho em
 *      130%); o boneco no fim;
 *   2. o Leo (do meio): o visual do 7º ano, sem a Pipa e com o fundo claro; o
 *      primeiro toque no peão abre o ateliê; "Só as iniciais" grava e o peão
 *      passa a mostrar as iniciais;
 *   3. o Caio (sóbrio): o fundo escuro, sem a Pipa, a letra menor na carta; o
 *      aluno troca o visual com um toque e a troca grava junto do boneco, e
 *      vence o padrão do ano na próxima abertura;
 *   4. a escala do jogo não vaza: na janela da aula (fora do jogo), toda letra
 *      é um degrau do sistema (12 a 24 px);
 *   5. o transbordo: a janela de começar com o boneco e o ateliê a 1280 x
 *      800, 800 x 1280 e 360, 390 e 412 px; a Trilha nos três visuais a 1280 x
 *      800 e 800 x 1280; tudo com a letra a 100% e a 130%. Na Trilha, também
 *      que nada de fora do jogo (o aviso fechado, uma barra fixa de outra tela)
 *      aparece por cima no pé da tela, com o controle do recuo antigo do aviso.
 *
 * Venenos (a prova TEM de ver o defeito, e passa dizendo que viu):
 *   --envenenado-boneco-nao-grava      Pronto fecha o ateliê, mas o boneco do
 *                                      aluno não vai para o banco (app.js);
 *   --envenenado-convidado-grava       o boneco do convidado vai para o banco
 *                                      como se fosse de um aluno (app.js);
 *   --envenenado-visual-nao-segue-ano  todo ano escolar vira o lúdico (jogos.js);
 *   --envenenado-escala-vaza           os tokens do jogo vão para o :root e o
 *                                      título do bloco Jogar, na janela da aula,
 *                                      usa a letra do comando da carta (styles.css);
 *                                      a trava sem navegador também reprova.
 *
 * Opções: --prints <pasta> guarda os prints das telas (dados fictícios). Porta 9171.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./_bib_navegador.js');
const S = require('./_jogos_sinteticos.js');
const { conf, secao, esperar, pausa } = H;

const ler = nome => fs.readFileSync(path.join(H.RAIZ, nome), 'utf8').replace(/\r\n/g, '\n');
const FONTES = { app: ['/app.js', ler('app.js')], jogos: ['/jogos.js', ler('jogos.js')], css: ['/styles.css', ler('styles.css')] };
const VENENOS = {
  '--envenenado-boneco-nao-grava': [['app', '      db.ajustes[chave] = novo;\n', '      void novo;\n']],
  '--envenenado-convidado-grava': [['app', "    if (a.quem !== 'aluno') {\n      if (a.aoPronto) a.aoPronto(boneco);", "    if (false) {\n      if (a.aoPronto) a.aoPronto(boneco);"]],
  '--envenenado-visual-nao-segue-ano': [['jogos', "  function visualPadraoDoAno(ano) { return VISUAL_DO_ANO[String(ano || '')] || null; }",
    "  function visualPadraoDoAno(ano) { return VISUAL_DO_ANO[String(ano || '')] ? 'ludico' : null; }"]],
  '--envenenado-escala-vaza': [
    ['css', '#modal-jogo-trilha, #modal-jogo-comecar, #modal-jogo-fim, #modal-jogo-boneco, #modal-jogo-album, #modal-jogo-memoria {\n  --jogo-letra-16:', ':root, #modal-jogo-trilha, #modal-jogo-comecar, #modal-jogo-fim, #modal-jogo-boneco, #modal-jogo-album, #modal-jogo-memoria {\n  --jogo-letra-16:'],
    ['css', '.ja-titulo { font-weight: var(--peso-forte); color: var(--navy); }', '.ja-titulo { font-weight: var(--peso-forte); color: var(--navy); font-size: var(--jogo-l-comando); }']]
};
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);
const iPrints = process.argv.indexOf('--prints');
const PRINTS = iPrints >= 0 ? process.argv[iPrints + 1] : '';
const vistos = [];
function prop(rotulo, ok, venenos) {
  if (MODO && [].concat(venenos || []).indexOf(MODO) >= 0) { if (!ok) vistos.push(MODO); return conf('VENENO visto: ' + rotulo + ', e quebrou', ok, false); }
  return conf(rotulo, ok, true);
}
const trocas = {};
const servidos = { app: FONTES.app[1], jogos: FONTES.jogos[1], css: FONTES.css[1] };
if (MODO) VENENOS[MODO].forEach(([qual, de, para]) => { servidos[qual] = servidos[qual].split(de).join(para); trocas[FONTES[qual][0]] = servidos[qual]; });
const amb = H.criarAmbiente(9171, 'nath_jogos_j3', trocas);

/* ---------- os dados: três alunos, um de cada faixa, cada um com um baralho ---------- */
const BAR_ANA = S.baralhoAna();
const BAR_LEO = S.baralhoLeo();
const BAR_CAIO = (() => { const d = S.baralhoLeo(); d.baralho.id = 'caio-revisao'; d.baralho.titulo = 'Revisão do médio'; d.baralho.para = 'Caio'; d.baralho.ano = '2º ano EM'; return d; })();
const ALUNOS = [{ id: 'ana', nome: 'Ana Teste', anoEscolar: '05' }, { id: 'leo', nome: 'Leo Teste', anoEscolar: '07' }, { id: 'caio', nome: 'Caio Teste', anoEscolar: 'em2' }];
const ESCALA_DO_SISTEMA = [12, 14, 16, 20, 24];

/* ---------- ajudas ---------- */
const existe = (pag, s) => pag.evaluate(sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, s);
const texto = (pag, s) => pag.evaluate(sel => { const e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, s);
const attr = (pag, s, a) => pag.evaluate((sel, n) => { const e = document.querySelector(sel); return e ? e.getAttribute(n) : null; }, s, a);
const aberto = (pag, id) => pag.evaluate(i => { const e = document.getElementById(i); return !!(e && e.classList.contains('aberto')); }, id);
const letraDe = (pag, s) => pag.evaluate(sel => { const e = document.querySelector(sel); return e ? parseFloat(getComputedStyle(e).fontSize) : null; }, s);
const banco = pag => pag.evaluate(async () => { const d = await Store.carregar(); return { ajustes: d.ajustes }; });
const chavesDeBoneco = aj => Object.keys(aj || {}).filter(k => k.indexOf('jogo:avatar:') === 0).sort();
const partida = (pag, aula) => pag.evaluate(a => { try { return JSON.parse(localStorage.getItem('jogo-partida:' + a)); } catch (e) { return null; } }, aula);
async function clicar(pag, sel) {
  await pag.waitForSelector(sel, { visible: true, timeout: 8000 });
  await pag.click(sel);
}
async function print(pag, nome) {
  if (!PRINTS) return;
  fs.mkdirSync(PRINTS, { recursive: true });
  await pag.screenshot({ path: path.join(PRINTS, nome + '.png') });
}
/* A varredura de transbordo (a mesma da prova do J2): nada rola de lado, nada
 * passa da borda e nenhum texto sai da caixa; diz quanto olhou. */
const varrer = (pag, raiz) => pag.evaluate(sel => {
  const W = window.innerWidth;
  const visivel = e => { const r = e.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none'; };
  const nome = e => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  const base = document.querySelector(sel);
  const falhas = [];
  let olhados = 0, textos = 0;
  if (!base) return { olhados: 0, textos: 0, falhas: [{ sel: sel, tipo: 'a janela não existe' }] };
  for (const e of base.querySelectorAll('*')) {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
    if (!visivel(e)) continue;
    olhados++;
    const campo = /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName);
    if (!campo && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1) falhas.push({ sel: nome(e), tipo: 'rola de lado', px: e.scrollWidth - e.clientWidth });
    const r = e.getBoundingClientRect();
    if (r.right > W + 1) falhas.push({ sel: nome(e), tipo: 'passa da borda', px: Math.round(r.right - W) });
    if (r.left < -1) falhas.push({ sel: nome(e), tipo: 'passa da borda esquerda', px: Math.round(-r.left) });
  }
  const andar = document.createTreeWalker(base, NodeFilter.SHOW_TEXT);
  for (let n = andar.nextNode(); n; n = andar.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const pai = n.parentElement;
    if (!pai || pai.closest('svg') || /^(OPTION|SCRIPT|STYLE)$/.test(pai.tagName) || !visivel(pai)) continue;
    const g = document.createRange(); g.selectNodeContents(n);
    const rt = g.getBoundingClientRect();
    if (rt.width <= 0) continue;
    textos++;
    const rp = pai.getBoundingClientRect();
    const sai = Math.max(rt.right - rp.right, rp.left - rt.left, rt.right - W);
    if (sai > 1) falhas.push({ sel: nome(pai), tipo: 'o texto "' + n.nodeValue.trim().slice(0, 24) + '" sai da caixa', px: Math.round(sai) });
  }
  const doc = document.documentElement.scrollWidth - W;
  if (doc > 1) falhas.push({ sel: 'html', tipo: 'a página rola de lado', px: doc });
  return { olhados, textos, falhas };
}, raiz);
async function semTransbordo(pag, raiz, rotulo) {
  const v = await varrer(pag, raiz);
  v.falhas.slice(0, 6).forEach(f => console.log('   TRANSBORDA ' + rotulo + ' | ' + f.sel + ' | ' + f.tipo + ' ' + (f.px || '') + ' px'));
  conf(rotulo + ': sem transbordo (' + v.olhados + ' elementos, ' + v.textos + ' textos olhados)', v.olhados > 5 && v.falhas.length === 0, true);
  return v;
}
/* Nada de fora do jogo aparece por cima da Trilha na faixa de baixo da tela
 * (os 14 px do pé): um elemento fixo de outra tela (o aviso fechado, uma barra)
 * com z-index acima do da janela e caixa nessa faixa. Diz quantos olhou. */
const foraNoPe = pag => pag.evaluate(() => {
  const modal = document.getElementById('modal-jogo-trilha');
  const zModal = parseInt(getComputedStyle(modal).zIndex, 10) || 0;
  const W = innerWidth, H = innerHeight, achados = [];
  let olhados = 0;
  for (const e of document.body.querySelectorAll('*')) {
    if (modal.contains(e) || e.contains(modal)) continue;
    let f = e;
    while (f && f !== document.body && getComputedStyle(f).position !== 'fixed') f = f.parentElement;
    if (!f || f === document.body) continue;
    olhados++;
    if ((parseInt(getComputedStyle(f).zIndex, 10) || 0) <= zModal) continue;
    if (f.id === 'aviso' && f.classList.contains('aberto')) continue;   // o aviso no ar é de propósito
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
    const r = e.getBoundingClientRect();
    const alto = Math.min(r.bottom, H) - Math.max(r.top, H - 14), largo = Math.min(r.right, W) - Math.max(r.left, 0);
    if (alto > 0 && largo > 0) achados.push((e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]) + ' (' + Math.round(alto) + ' px de altura à vista)');
  }
  return { olhados, achados };
});
/* O aviso de uma ação de antes pode estar no meio da transição de fechar (uns
 * 200 ms descendo pelo pé da tela): a medida é do aviso parado, aberto ou
 * fechado. Sem isso, o CI pegou o aviso de passagem (J4, fatia 3). */
const avisoParado = pag => pag.waitForFunction(() => {
  const a = document.getElementById('aviso');
  return !a || !a.getAnimations || a.getAnimations({ subtree: true }).every(x => x.playState !== 'running');
}, { timeout: 4000 }).catch(() => null);
async function nadaDeForaNoPe(pag, rotulo) {
  await avisoParado(pag);
  const v = await foraNoPe(pag);
  conf(rotulo + ': nada de fora do jogo aparece no pé da tela (' + v.olhados + ' elementos fixos de fora olhados; achados: ' + v.achados.join(', ') + ')', v.olhados > 0 && v.achados.length === 0, true);
}
async function letra(pag, escala) {
  await pag.evaluate(e => {
    let s = document.getElementById('prova-letra');
    if (!s) { s = document.createElement('style'); s.id = 'prova-letra'; document.head.appendChild(s); }
    s.textContent = e === 1 ? '' : 'html { font-size: ' + Math.round(e * 100) + '%; }';
  }, escala);
  await pausa(120);
}
const TAMANHOS = { tablet: [[1280, 800], [800, 1280]], celular: [[360, 740], [390, 844], [412, 915]] };
/* A janela aberta, em cada tamanho e com a letra a 100% e a 130% (a janela
 * aberta segura o modo do aparelho). Volta a 1280 x 800 e 100% no fim. */
async function transbordoEm(pag, raiz, nome, tamanhos, antes) {
  for (const [l, a] of tamanhos) {
    for (const esc of [1, 1.3]) {
      await pag.setViewport({ width: l, height: a, hasTouch: true });
      await letra(pag, esc);
      await pausa(300);
      if (antes) await antes();
      await semTransbordo(pag, raiz, nome + ' a ' + l + ' x ' + a + ', letra ' + Math.round(esc * 100) + '%');
      if (raiz === '#jogo-trilha') await nadaDeForaNoPe(pag, nome + ' a ' + l + ' x ' + a + ', letra ' + Math.round(esc * 100) + '%');
    }
  }
  await letra(pag, 1);
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await pausa(300);
}
async function abrirAula(pag, id) {
  await H.irParaAba(pag, 'agenda');
  await pag.click('[data-aula-id="' + id + '"]');
  return (await esperar('a aula abriu', () => aberto(pag, 'modal-aula'), Boolean, 8000)).ok;
}
async function fecharAula(pag) {
  await pag.evaluate(() => { const b = document.querySelector('#modal-aula .fechar'); if (b) b.click(); });
  await esperar('a aula fechou', () => aberto(pag, 'modal-aula'), v => !v, 8000);
}
async function abrirComecar(pag) {
  await clicar(pag, '#aula-jogar-botao');
  return (await esperar('a janela de começar abriu', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 8000)).ok;
}
async function iniciar(pag) {
  // J4: esta prova usa a trilha linear, que segue como a regra "Só o prêmio da carta"
  await clicar(pag, '#corpo-modal-jogo-comecar [data-regra="premio"]');
  await clicar(pag, '#corpo-modal-jogo-comecar [data-casas="15"]');
  await clicar(pag, '#jogo-comecar');
  return (await esperar('a Trilha abriu', () => pag.evaluate(() => {
    const t = document.getElementById('modal-jogo-trilha'), c = document.getElementById('modal-jogo-comecar');
    return t.classList.contains('aberto') && !c.classList.contains('aberto') && !!document.querySelector('#jt-pegar');
  }), Boolean, 8000)).ok;
}
async function encerrarEDescartar(pag) {
  // com a carta aberta, o véu cobre a barra: a pausa vem pelo Voltar do aparelho
  if (await existe(pag, '#jt-carta')) await pag.evaluate(() => history.back());
  else await clicar(pag, '#jt-pausar');
  await clicar(pag, '#jt-encerrar');
  await esperar('o resultado abriu', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000);
}
async function descartar(pag) {
  await clicar(pag, '#jogo-fim-descartar');
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  await pausa(300);
}
async function abrirAtelieCom(pag, sel) {
  await clicar(pag, sel);
  return (await esperar('o ateliê abriu', () => aberto(pag, 'modal-jogo-boneco'), Boolean, 5000)).ok;
}
async function pronto(pag) {
  await clicar(pag, '#jb-pronto');
  await esperar('o ateliê fechou', () => aberto(pag, 'modal-jogo-boneco'), v => !v, 5000);
  await pausa(400);
}
const luminancia = (pag, sel) => pag.evaluate(s => {
  const e = document.querySelector(s); if (!e) return null;
  const m = getComputedStyle(e).backgroundColor.match(/[\d.]+/g).map(Number);
  const c = m.slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}, sel);
/* As letras de uma janela de fora do jogo: todo texto visível, o tamanho dele. */
const letrasDe = (pag, sel) => pag.evaluate(s => {
  const base = document.querySelector(s); const out = {};
  if (!base) return null;
  const andar = document.createTreeWalker(base, NodeFilter.SHOW_TEXT);
  for (let n = andar.nextNode(); n; n = andar.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const p = n.parentElement; if (!p || p.closest('svg')) continue;
    const r = p.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) continue;
    const cs = getComputedStyle(p); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    const t = Math.round(parseFloat(cs.fontSize) * 10) / 10;
    (out[t] = out[t] || []).push((p.id ? '#' + p.id : p.className || p.tagName).toString().slice(0, 30));
  }
  return out;
}, sel);

(async function () {
  secao('0. A prova se confere');
  conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
  Object.keys(VENENOS).forEach(m => VENENOS[m].forEach(([qual, de]) => conf('a âncora de ' + m + ' aparece uma vez só (' + qual + ')', FONTES[qual][1].split(de).length - 1, 1)));
  if (MODO) conf('o arquivo servido é o envenenado', Object.keys(trocas).length > 0, true);
  const Jogos = require(path.join(H.RAIZ, 'jogos.js'));
  [BAR_ANA, BAR_LEO, BAR_CAIO].forEach(b => conf('o baralho de prova ' + b.baralho.id + ' passa no conferidor do app', Jogos.conferirParaGravar(b).erros, []));
  const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
  conf('esta prova e o bloco do J3 no styles.css não têm travessão',
    [TRAV.test(ler('_teste/testa_jogos_boneco_navegador.js')), TRAV.test(ler('styles.css').split('jogos (J3): o boneco')[1] || 'x')], [false, false]);
  if (MODO === '--envenenado-escala-vaza') {
    /* o mesmo veneno, visto também pela trava sem navegador (o portão rápido) */
    const E = require('./estatisticas_css.js');
    const lido = E.lerCss(servidos.css), p = E.tamanhosPorEscopo(lido);
    const fora = Object.keys(p.sistema).filter(t => ['.75rem', '.875rem', '1rem', '1.25rem', '1.5rem'].indexOf(t) < 0);
    prop('a trava sem navegador não acha letra fora da escala fora do jogo (achou: ' + fora.join(', ') + ')', fora.length === 0, '--envenenado-escala-vaza');
  }

  await amb.subir();
  const pag = await amb.pagina();
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async (alunos, baralhos) => {
    const d = await Store.carregar();
    const hoje = Core.hojeIso();
    d.alunos = alunos.map(a => Object.assign({ ativo: true, precos: [] }, a));
    d.series = [];
    d.aulas = alunos.map((a, i) => ({ id: 'aula-' + a.id, alunoId: a.id, data: hoje, hora: (9 + i * 2) + ':00', duracaoMin: 60, status: 'realizada', cobravel: true,
      notaTexto: '', notaPrivada: '', anexos: [] }));
    d.resumos = [];
    d.ajustes = d.ajustes || {};
    baralhos.forEach(b => {
      d.ajustes['jogo:baralho:' + b.baralho.id] = b;
      const todas = {};
      b.cartas.forEach(c => { todas[c.id] = 'aprovada'; });
      d.ajustes['jogo:aprovacao:' + b.baralho.id] = Jogos.mudarAprovacao(b, null, todas, '2026-11-16T10:00:00.000Z');
    });
    await Store.salvar(d);
  }, ALUNOS, [BAR_ANA, BAR_LEO, BAR_CAIO]);
  await H.abrirApp(pag, amb.ORIGEM);

  // ====================================================================
  secao('4. A escala do jogo não vaza para fora (a janela da aula)');
  conf('a aula da Ana abriu', await abrirAula(pag, 'aula-ana'), true);
  conf('o bloco Jogar está na janela (o lugar onde o veneno põe a letra do jogo)', await existe(pag, '#aula-jogar .ja-titulo'), true);
  for (const esc of [1, 1.3]) {
    await letra(pag, esc);
    const l = await letrasDe(pag, '#modal-aula .modal');
    const tam = Object.keys(l || {}).map(Number);
    const fora = tam.filter(t => !ESCALA_DO_SISTEMA.some(d => Math.abs(d * esc - t) < 0.6));
    console.log('   letras na janela da aula a ' + Math.round(esc * 100) + '%: ' + tam.sort((a, b) => a - b).join(', ') + (fora.length ? ' | fora: ' + fora.map(t => t + ' (' + l[t].slice(0, 3).join(', ') + ')').join('; ') : ''));
    conf('a janela da aula tem texto medido (' + tam.length + ' tamanhos)', tam.length >= 3, true);
    prop('na janela da aula, letra a ' + Math.round(esc * 100) + '%: toda letra é um degrau do sistema (12 a 24 px), nenhuma do jogo', fora.length === 0, '--envenenado-escala-vaza');
  }
  await letra(pag, 1);
  if (MODO === '--envenenado-escala-vaza') { conf('nenhum erro de página', pag.errosDePagina, []); conf('o veneno ' + MODO + ' foi visto', vistos.indexOf(MODO) >= 0, true); return; }

  // ====================================================================
  secao('1. A Ana (5º ano): o visual lúdico e o boneco que grava');
  conf('a janela de começar abriu', await abrirComecar(pag), true);
  conf('o visual sai do ano escolar: o 5º ano é o Colorido (lúdico)', await attr(pag, '#corpo-modal-jogo-comecar [data-visual="ludico"]', 'aria-pressed'), 'true');
  conf('a frase do visual diz o ano', /5º ano/.test(await texto(pag, '#jogo-frase-visual') || ''), true);
  conf('sem boneco, a inicial de hoje, e o botão Montar o boneco', [await attr(pag, '.jc-boneco[data-quem="aluno"] .jg-fig', 'data-figura'),
    await texto(pag, '.jc-boneco[data-quem="aluno"] .jg-fig'), await texto(pag, '#jogo-boneco-aluno')], ['inicial', 'A', 'Montar o boneco']);
  await semTransbordo(pag, '#modal-jogo-comecar .modal', 'a janela de começar com o boneco a 1280 x 800');
  await print(pag, 'j3-1-comecar');
  await transbordoEm(pag, '#modal-jogo-comecar .modal', 'a janela de começar com o boneco', TAMANHOS.tablet.slice(1).concat(TAMANHOS.celular));

  conf('Montar o boneco abre o ateliê, no lúdico', [await abrirAtelieCom(pag, '#jogo-boneco-aluno'), await attr(pag, '#modal-jogo-boneco', 'data-visual'),
    await texto(pag, '#titulo-modal-jogo-boneco'), await texto(pag, '#jb-nome')], [true, 'ludico', 'Monte o seu boneco', 'Ana']);
  conf('as quatro abas, como na maquete (Cabelo e camisa aberta)', await pag.evaluate(() => Array.from(document.querySelectorAll('.jb-aba')).map(b => b.textContent + (b.getAttribute('aria-selected') === 'true' ? '*' : ''))),
    ['Pele', 'Cabelo e camisa*', 'Óculos', 'Acessórios']);
  conf('onze cortes, oito cores de cabelo e os três tipos de camisa', [await pag.evaluate(() => document.querySelectorAll('.jb-op[data-op^="cabelo-"]').length),
    await pag.evaluate(() => document.querySelectorAll('.jb-cor-cabelo').length), await pag.evaluate(() => document.querySelectorAll('[data-camisa]').length)], [11, 8, 3]);
  conf('no lúdico, sem "Só as iniciais" (é dos mais velhos)', await existe(pag, '.jb-alterna'), false);
  await print(pag, 'j3-2-atelie-ludico');
  await transbordoEm(pag, '#modal-jogo-boneco .modal', 'o ateliê (Cabelo e camisa)', TAMANHOS.tablet.concat(TAMANHOS.celular));
  // as outras abas no tamanho mais apertado
  for (const aba of ['pele', 'oculos', 'acessorio']) {
    await clicar(pag, '#jb-aba-' + aba);
    await transbordoEm(pag, '#modal-jogo-boneco .modal', 'o ateliê (aba ' + aba + ')', [[360, 740]]);
  }
  // sortear muda o desenho
  const antesDoSorteio = await pag.$eval('#jb-palco', e => e.innerHTML.replace(/cam\d+/g, ''));
  await clicar(pag, '#jb-sortear');
  const depoisDoSorteio = await pag.$eval('#jb-palco', e => e.innerHTML.replace(/cam\d+/g, ''));
  conf('"Sortear um visual" troca o boneco', antesDoSorteio !== depoisDoSorteio && /<svg/.test(depoisDoSorteio), true);
  // monta o boneco da maquete: pele 4, cacheado preto, listrada de 3 cores, óculos redondos, fone azul
  await clicar(pag, '#jb-aba-pele'); await clicar(pag, '[data-op="pele-3"]');
  await clicar(pag, '#jb-aba-cabelo'); await clicar(pag, '[data-op="cabelo-cacheado"]'); await clicar(pag, '.jb-cor-cabelo[data-cor="#2B1B14"]');
  await clicar(pag, '[data-camisa="3"]');
  await clicar(pag, '.jb-cor-camisa-1[data-cor="#FF7A59"]'); await clicar(pag, '.jb-cor-camisa-2[data-cor="#FFF4DC"]'); await clicar(pag, '.jb-cor-camisa-3[data-cor="#FFC533"]');
  await clicar(pag, '#jb-aba-oculos'); await clicar(pag, '[data-op="oculos-redondo"]');
  await clicar(pag, '#jb-aba-acessorio'); await clicar(pag, '[data-op="acessorio-fone"]'); await clicar(pag, '.jb-cor-acessorio[data-cor="#4DA8FF"]');
  const ESPERADO = { pele: 3, cabelo: 'cacheado', corCabelo: '#2B1B14', camisa: 'listrada', cores: ['#FF7A59', '#FFF4DC', '#FFC533'], oculos: 'redondo', acessorio: 'fone', corAcessorio: '#4DA8FF' };
  const antesDoPronto = chavesDeBoneco((await banco(pag)).ajustes);
  conf('antes do Pronto, nada gravou (o ateliê é rascunho)', antesDoPronto, []);
  await print(pag, 'j3-3-atelie-montado');
  await pronto(pag);
  const bAna = (await banco(pag)).ajustes['jogo:avatar:ana'];
  prop('Pronto GRAVA o boneco em jogo:avatar:ana, sem sufixo, com as escolhas feitas',
    !!bAna && JSON.stringify(Jogos.normalizarBoneco(bAna.boneco)) === JSON.stringify(ESPERADO) && bAna.iniciais === false, '--envenenado-boneco-nao-grava');
  if (MODO === '--envenenado-boneco-nao-grava') { conf('nenhum erro de página', pag.errosDePagina, []); conf('o veneno ' + MODO + ' foi visto', vistos.indexOf(MODO) >= 0, true); return; }
  conf('a janela de começar mostra o boneco e oferece trocar', [await attr(pag, '.jc-boneco[data-quem="aluno"] .jg-fig', 'data-figura'), await texto(pag, '#jogo-boneco-aluno')],
    ['boneco', 'Trocar o boneco']);
  // o convidado
  await clicar(pag, '.jc-chip[data-quem="convidado"]');
  conf('com o convidado, a linha dele aparece, sem boneco', [await existe(pag, '#jogo-boneco-convidado'), await attr(pag, '.jc-boneco[data-quem="convidado"] .jg-fig', 'data-figura')], [true, 'inicial']);
  conf('Escolher boneco abre o ateliê do convidado', [await abrirAtelieCom(pag, '#jogo-boneco-convidado'), await attr(pag, '#modal-jogo-boneco', 'data-quem'), await texto(pag, '#jb-nome')],
    [true, 'convidado', 'Convidado']);
  await clicar(pag, '#jb-sortear');
  await pronto(pag);
  const chavesConv = chavesDeBoneco((await banco(pag)).ajustes);
  prop('o boneco do convidado NÃO grava: no banco, só o boneco da Ana (' + chavesConv.join(', ') + ')', JSON.stringify(chavesConv) === JSON.stringify(['jogo:avatar:ana']),
    '--envenenado-convidado-grava');
  if (MODO === '--envenenado-convidado-grava') { conf('nenhum erro de página', pag.errosDePagina, []); conf('o veneno ' + MODO + ' foi visto', vistos.indexOf(MODO) >= 0, true); return; }
  conf('o convidado aparece com o boneco dele na janela de começar', await attr(pag, '.jc-boneco[data-quem="convidado"] .jg-fig', 'data-figura'), 'boneco');
  await transbordoEm(pag, '#modal-jogo-comecar .modal', 'a janela de começar com os dois bonecos', TAMANHOS.tablet.concat(TAMANHOS.celular));
  // a Trilha lúdica
  conf('Começar abre a Trilha', await iniciar(pag), true);
  const pAna = await partida(pag, 'aula-ana');
  conf('a partida guarda o visual e o boneco do convidado (no aparelho)', [pAna.visual, !!(pAna.bonecos && Jogos.normalizarBoneco(pAna.bonecos.convidado))], ['ludico', true]);
  conf('e o banco continua só com o boneco da Ana', chavesDeBoneco((await banco(pag)).ajustes), ['jogo:avatar:ana']);
  conf('a Trilha no visual lúdico, com os dois bonecos no peão', [await attr(pag, '#modal-jogo-trilha', 'data-visual'),
    await pag.evaluate(() => Array.from(document.querySelectorAll('.jt-peao')).map(g => g.getAttribute('data-figura') + ':' + !!g.querySelector('svg')))],
    ['ludico', ['boneco:true', 'boneco:true']]);
  conf('o boneco na vez e no placar; a Pipa e o balão', [await attr(pag, '#jt-vez .jg-fig', 'data-figura'),
    await pag.evaluate(() => Array.from(document.querySelectorAll('#jt-placar .jg-fig')).map(f => f.getAttribute('data-figura'))),
    await existe(pag, '.jt-fala .jt-pipa'), await texto(pag, '#jt-balao')], ['boneco', ['boneco', 'boneco'], true, 'Sua vez, Ana! Toque em Pegar carta.']);
  conf('o tabuleiro lúdico: o cenário à vista e as casas coloridas', [await existe(pag, '.jt-cenario'),
    await pag.evaluate(() => getComputedStyle(document.querySelector('.jt-t-c0')).fill)], [true, 'rgb(255, 122, 89)']);
  await print(pag, 'j3-4-trilha-ludica');
  /* O instrumento vê: com o recuo de antes (140 por cento), o aviso fechado e
   * baixo (o "O boneco ficou guardado." de agora há pouco) espia no pé da tela. */
  await pag.evaluate(() => { const a = document.getElementById('aviso'); a.classList.remove('aberto'); a.style.transition = 'none'; a.style.transform = 'translateX(-50%) translateY(140%)'; });
  await pausa(100);
  const controlePe = await foraNoPe(pag);
  await pag.evaluate(() => { const a = document.getElementById('aviso'); a.style.transform = ''; a.style.transition = ''; });
  await pausa(100);
  conf('controle: com o recuo antigo do aviso (140%), a conferência do pé acha o aviso espiando (' + controlePe.achados.join(', ') + ')', controlePe.achados.some(x => /^#aviso/.test(x)), true);
  await nadaDeForaNoPe(pag, 'a Trilha lúdica a 1280 x 800, com o recuo de agora');
  await transbordoEm(pag, '#jogo-trilha', 'a Trilha lúdica', TAMANHOS.tablet);
  await clicar(pag, '#jt-pegar');
  await pag.waitForSelector('#jt-carta');
  await pausa(300);
  const l100 = await letraDe(pag, '.jt-comando');
  await letra(pag, 1.3);
  const l130 = await letraDe(pag, '.jt-comando');
  await letra(pag, 1);
  conf('a letra do jogo na carta: o comando com 46 px, e 130% dela com a letra do aparelho em 130%', [l100, Math.round(l130 * 10) / 10], [46, 59.8]);
  const resp = await pag.evaluate(() => { const b = document.querySelector('.jt-alt, .jt-tecla, .jt-juiz button, .jt-par, #jt-mostrar-resposta'); return b ? parseFloat(getComputedStyle(b).fontSize) : null; });
  conf('o botão de resposta na escala do jogo, de 28 a 46 px (' + resp + ')', resp >= 28 && resp <= 46, true);
  await print(pag, 'j3-5-carta-ludica');
  await transbordoEm(pag, '#jogo-trilha', 'a Trilha lúdica com a carta aberta', TAMANHOS.tablet);
  await encerrarEDescartar(pag);
  conf('no fim, o boneco da Ana', await attr(pag, '#jogo-fim-quem .jg-fig', 'data-figura'), 'boneco');
  await print(pag, 'j3-6-fim');
  await descartar(pag);
  await fecharAula(pag);

  // ====================================================================
  secao('2. O Leo (7º ano): o visual do meio e o primeiro toque no peão');
  conf('a aula do Leo abriu', await abrirAula(pag, 'aula-leo'), true);
  conf('a janela de começar abriu', await abrirComecar(pag), true);
  prop('o visual sai do ano escolar: o 7º ano é o Claro (do meio)', await attr(pag, '#corpo-modal-jogo-comecar [data-visual="meio"]', 'aria-pressed') === 'true', '--envenenado-visual-nao-segue-ano');
  if (MODO === '--envenenado-visual-nao-segue-ano') { conf('nenhum erro de página', pag.errosDePagina, []); conf('o veneno ' + MODO + ' foi visto', vistos.indexOf(MODO) >= 0, true); return; }
  conf('Começar abre a Trilha', await iniciar(pag), true);
  conf('a Trilha do meio: sem a Pipa, o balão sem mascote, sem cenário, o fundo claro e o peão com a inicial', [await attr(pag, '#modal-jogo-trilha', 'data-visual'),
    await existe(pag, '.jt-pipa'), await texto(pag, '#jt-balao'), await existe(pag, '.jt-cenario'), (await luminancia(pag, '#jogo-trilha')) > 0.8, await attr(pag, '#jt-peao-0', 'data-figura')],
    ['meio', false, 'Vez de Leo. Toque em Pegar carta.', false, true, 'inicial']);
  conf('a inicial do placar guarda os 20 px do J2, e o círculo da vez, a borda de 6 px (lente B do #260)',
    [await letraDe(pag, '#jt-placar .jg-fig'), await pag.evaluate(() => getComputedStyle(document.querySelector('#jt-vez .jg-fig')).borderTopWidth)], [20, '6px']);
  conf('a letra do meio não é a Baloo 2 (é a do sistema)', /Baloo/.test(await pag.evaluate(() => getComputedStyle(document.querySelector('.jt-vez-nome')).fontFamily)), false);
  await print(pag, 'j3-7-trilha-meio');
  await transbordoEm(pag, '#jogo-trilha', 'a Trilha do meio', TAMANHOS.tablet);
  // o primeiro toque no peão abre o ateliê
  const caixaPeao = await pag.$eval('#jt-peao-0 .jt-t-peao', e => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await pag.mouse.click(caixaPeao.x, caixaPeao.y);
  const abriuPeao = await esperar('o ateliê abriu pelo peão', () => aberto(pag, 'modal-jogo-boneco'), Boolean, 4000);
  conf('o primeiro toque no peão abre o ateliê, no visual do meio, com "Só as iniciais"', [abriuPeao.ok, await attr(pag, '#modal-jogo-boneco', 'data-visual'),
    await texto(pag, '#titulo-modal-jogo-boneco'), await existe(pag, '.jb-alterna'), await texto(pag, '#jb-pronto')], [true, 'meio', 'Seu boneco', true, 'Salvar']);
  await print(pag, 'j3-8-atelie-meio');
  await transbordoEm(pag, '#modal-jogo-boneco .modal', 'o ateliê do meio', TAMANHOS.tablet);
  await clicar(pag, '.jb-alterna [data-iniciais="true"]');
  conf('"Só as iniciais" mostra as iniciais no lugar do boneco', await texto(pag, '#jb-palco-iniciais'), 'LT');
  await pronto(pag);
  const bLeo = (await banco(pag)).ajustes['jogo:avatar:leo'];
  prop('Salvar grava o do Leo, com as iniciais e o boneco guardado', !!bLeo && bLeo.iniciais === true && !!Jogos.normalizarBoneco(bLeo.boneco), '--envenenado-boneco-nao-grava');
  conf('o peão passa a mostrar as iniciais', [await attr(pag, '#jt-peao-0', 'data-figura'), await texto(pag, '#jt-peao-0')], ['iniciais', 'LT']);
  await encerrarEDescartar(pag);
  await descartar(pag);
  await fecharAula(pag);

  // ====================================================================
  secao('3. O Caio (2º ano do médio): o sóbrio, e a troca que grava');
  conf('a aula do Caio abriu', await abrirAula(pag, 'aula-caio'), true);
  conf('a janela de começar abriu', await abrirComecar(pag), true);
  prop('o visual sai do ano escolar: o médio é o Escuro (sóbrio)', await attr(pag, '#corpo-modal-jogo-comecar [data-visual="sobrio"]', 'aria-pressed') === 'true', '--envenenado-visual-nao-segue-ano');
  conf('Começar abre a Trilha', await iniciar(pag), true);
  conf('a Trilha sóbria: sem a Pipa, o fundo escuro, as casas de contorno', [await attr(pag, '#modal-jogo-trilha', 'data-visual'), await existe(pag, '.jt-pipa'),
    (await luminancia(pag, '#jogo-trilha')) < 0.05, await pag.evaluate(() => getComputedStyle(document.querySelector('.jt-t-c0')).fill)], ['sobrio', false, true, 'rgb(23, 34, 49)']);
  await print(pag, 'j3-9-trilha-sobria');
  await transbordoEm(pag, '#jogo-trilha', 'a Trilha sóbria', TAMANHOS.tablet);
  await clicar(pag, '#jt-pegar');
  await pag.waitForSelector('#jt-carta');
  await pausa(300);
  conf('no sóbrio, a carta com a letra menor: o comando com 28 px', await letraDe(pag, '.jt-comando'), 28);
  await transbordoEm(pag, '#jogo-trilha', 'a Trilha sóbria com a carta aberta', TAMANHOS.tablet);
  await print(pag, 'j3-10-carta-sobria');
  await encerrarEDescartar(pag);
  await descartar(pag);
  // o aluno troca o visual com um toque, e a troca grava
  conf('a janela de começar abriu de novo', await abrirComecar(pag), true);
  conf('o ateliê do Caio abre no sóbrio', [await abrirAtelieCom(pag, '#jogo-boneco-aluno'), await attr(pag, '#modal-jogo-boneco', 'data-visual'), await texto(pag, '#jb-pronto')],
    [true, 'sobrio', 'Salvar']);
  await print(pag, 'j3-11-atelie-sobrio');
  await transbordoEm(pag, '#modal-jogo-boneco .modal', 'o ateliê sóbrio', [[1280, 800], [360, 740]]);
  await clicar(pag, '#jb-voltar');
  await esperar('o ateliê fechou', () => aberto(pag, 'modal-jogo-boneco'), v => !v, 5000);
  await pausa(300);
  conf('Voltar no ateliê não grava nada', chavesDeBoneco((await banco(pag)).ajustes), ['jogo:avatar:ana', 'jogo:avatar:leo']);
  await clicar(pag, '#corpo-modal-jogo-comecar [data-visual="ludico"]');
  await pausa(500);
  const bCaio = (await banco(pag)).ajustes['jogo:avatar:caio'];
  conf('a troca de visual grava em jogo:avatar:caio (sem boneco ainda)', [bCaio && bCaio.visual, bCaio && bCaio.boneco], ['ludico', null]);
  await pag.evaluate(() => { const b = document.querySelector('#modal-jogo-comecar .fechar'); if (b) b.click(); });
  await esperar('a janela fechou', () => aberto(pag, 'modal-jogo-comecar'), v => !v, 5000);
  conf('reaberta, a janela traz o escolhido, que vence o padrão do ano', [await abrirComecar(pag), await attr(pag, '#corpo-modal-jogo-comecar [data-visual="ludico"]', 'aria-pressed')], [true, 'true']);
  await pag.evaluate(() => { const b = document.querySelector('#modal-jogo-comecar .fechar'); if (b) b.click(); });
  await pausa(300);

  conf('nenhum erro de página', pag.errosDePagina, []);
  if (MODO) conf('o veneno ' + MODO + ' foi visto por alguma propriedade', vistos.indexOf(MODO) >= 0, true);
})().then(() => H.fim(amb)(), e => H.fim(amb)(e));
