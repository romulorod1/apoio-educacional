/* testa_jogos_circuito_navegador.js (módulo de jogos, J4: o dado, os cinco
 * tipos de casa, o circuito com voltas, o peão pulando e o som)
 *
 * De ponta a ponta no navegador, sem nuvem, com a aluna SINTÉTICA Ana Teste
 * (5º ano) e um baralho sintético de 30 cartas aprovado:
 *
 *   1. a janela de começar: o dado e a Média (2 voltas) são o padrão; a regra
 *      de antes (só o prêmio) fica como opção; "Você fica sempre atrás do
 *      aluno" só aparece com Você na partida, e vem ligada; o transbordo;
 *   2. o som: desligado por padrão, com o rótulo à vista; desligado, rolar o
 *      dado não toca nada; ligado, toca (Web Audio), e a escolha fica no
 *      aparelho, fora do banco;
 *   3. a partida média inteira, Ana e Você, com a semente fixa prova-j4-4
 *      (o dado sorteado pelo motor): passa pelo desafio, pelo atalho com a
 *      ponte, pela sorte, pelo descanso, pela surpresa da largada e pelo
 *      cochilo da professora, até a Ana completar as 2 voltas. A cada vez, o
 *      número que a tela mostra é o do motor, a casa que acende é a posição
 *      mais o dado, e a professora fica pelo menos 2 casas atrás da Ana. Um
 *      toque pula o pulo do peão; com o movimento reduzido, o peão vai direto;
 *   4. o fim e o relato: o texto vai para o relato da aula e o histórico da
 *      Ana grava, sem mudar de formato;
 *   5. o peão parado na ponta de uma ponte não fica em cima da ponte;
 *   6. o transbordo da Trilha nova nos três visuais, a 1280 x 800 e 800 x
 *      1280, com a letra a 100% e 130%, e nada de fora do jogo no pé da tela;
 *   7. a partida linear guardada pelo J2 e pelo J3 continua no formato antigo.
 *
 * Veneno (a prova TEM de ver o defeito, e passa dizendo que viu):
 *   --envenenado-tela-mostra-outro  a tela mostra um número no dado e o motor
 *                                   anda outro (app.js).
 *   --envenenado-peao-fora-da-casa  o peão fica fora da casa dele (para o lado
 *                                   de fora do anel, longe das pontes) (app.js);
 *   --envenenado-peoes-espalhados   dois peões na mesma casa saem dela (app.js);
 *   --envenenado-seta-para-tras     as setas da estrada apontam ao contrário.
 * A seção 5b (revisão do tabuleiro, 02/12/2026) é a que mede os três.
 * O ritmo (02/12/2026): a carta da casa de assunto vale o dado (sem o + 1 de
 * antes), a do desafio o dado + 2; e o caso dos 14 da professora (o dado 6 no
 * desafio da casa 6), com a regra, o balão, a legenda e a carta dizendo o
 * dado + 2, e a Ana andando 8 casas. Os prints ritmo-* mostram isso.
 *
 * Opções: --prints <pasta> guarda os prints (dados fictícios); --desempenho
 * mede o tempo de quadro no pulo do peão com o tracing do Chrome e a CPU
 * limitada a 4x. Porta 9185.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const H = require('./_bib_navegador.js');
const S = require('./_jogos_sinteticos.js');
const { conf, secao, esperar, pausa } = H;

const ler = nome => fs.readFileSync(path.join(H.RAIZ, nome), 'utf8').replace(/\r\n/g, '\n');
const FONTES = { app: ['/app.js', ler('app.js')], jogos: ['/jogos.js', ler('jogos.js')], css: ['/styles.css', ler('styles.css')] };
const VENENOS = {
  '--envenenado-tela-mostra-outro': [['app', "texto: 'Tirou ' + e.dado.valor + '!' }),", "texto: 'Tirou ' + (e.dado.valor % 6 + 1) + '!' }),"]],
  // o termômetro escreve o valor ao lado da coluna (o defeito que o dono viu)
  '--envenenado-figura-entrega-resposta': [['jogos', "      s += '<circle class=\"jg-fig-coluna\" cx=\"62\" cy=\"286\" r=\"24\"/>",
    "      s += '<text class=\"jg-fig-texto\" x=\"80\" y=\"' + yv + '\" font-size=\"12\">' + g + '°</text>';\n      s += '<circle class=\"jg-fig-coluna\" cx=\"62\" cy=\"286\" r=\"24\"/>"]]
};
// a revisão do tabuleiro (02/12/2026): o peão longe da casa, os peões que dividem a casa espalhados, a seta ao contrário
VENENOS['--envenenado-peao-fora-da-casa'] = [['app', 'return { x: p.x, y: p.y, angulo: 0, t: sentidoNaCasa(casa, g) };', 'return { x: p.x + (p.x < g.larg / 2 ? -60 : 60), y: p.y + (p.y < g.alt / 2 ? -60 : 60), angulo: 0, t: sentidoNaCasa(casa, g) };']];
VENENOS['--envenenado-peoes-espalhados'] = [['app', '(idx - (n - 1) / 2) * (n > 2 ? 26 : 34) : 0;', '(idx - (n - 1) / 2) * 54 : 0;']];
VENENOS['--envenenado-seta-para-tras'] = [['app', 'var pa = centroDaCasa(i, g), pb = centroDaCasa(i + 1, g), ang', 'var pb = centroDaCasa(i, g), pa = centroDaCasa(i + 1, g), ang']];
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);
const iPrints = process.argv.indexOf('--prints');
const PRINTS = iPrints >= 0 ? process.argv[iPrints + 1] : '';
const DESEMPENHO = process.argv.indexOf('--desempenho') >= 0;
const vistos = [];
function prop(rotulo, ok, venenos) {
  if (MODO && [].concat(venenos || []).indexOf(MODO) >= 0) { if (!ok) vistos.push(MODO); return conf('VENENO visto: ' + rotulo + ', e quebrou', ok, false); }
  return conf(rotulo, ok, true);
}
const trocas = {};
const servidos = { app: FONTES.app[1], jogos: FONTES.jogos[1], css: FONTES.css[1] };
if (MODO) VENENOS[MODO].forEach(([qual, de, para]) => { servidos[qual] = servidos[qual].split(de).join(para); trocas[FONTES[qual][0]] = servidos[qual]; });
const amb = H.criarAmbiente(9185, 'nath_jogos_j4', trocas);

/* ---------- os dados: a Ana e um baralho de 30 cartas, três assuntos ---------- */
const SEMENTE = 'prova-j4-4';
function baralhoCircuito() {
  const d = S.baralhoAna();
  d.baralho.id = 'ana-circuito';
  d.baralho.titulo = 'Frações, horas e multiplicação';
  d.baralho.assuntos = ['Frações', 'Horas e minutos', 'Multiplicação'];
  for (let i = 1; i <= 20; i++) {
    const a = 2 + (i % 7), b = 3 + (i % 5);
    d.cartas.push(S.carta('mu-' + String(i).padStart(2, '0'), 'Multiplicação', i % 2 ? 'numero' : 'alternativas',
      i % 2 ? { comando: 'Calcule', enunciado: a + ' x ' + b, resposta: a * b, conta: a + '*' + b, nivel: i % 4 === 1 ? 'aprofundamento' : 'regular' }
        : { comando: 'Escolha', enunciado: 'Quanto é ' + a + ' x ' + b + '?', alternativas: [String(a * b), String(a * b + 1), String(a * b - 2)], certa: 0,
          nivel: i % 4 === 2 ? 'aprofundamento' : 'regular' }));
  }
  return d;
}
const BAR = baralhoCircuito();
const PORID = Object.fromEntries(BAR.cartas.map(c => [c.id, c]));
const ALUNO = 'ana', AULA = 'aula-ana', AULA_VELHA = 'aula-velha';

/* ---------- ajudas ---------- */
const existe = (pag, s) => pag.evaluate(sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, s);
const texto = (pag, s) => pag.evaluate(sel => { const e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, s);
const attr = (pag, s, a) => pag.evaluate((sel, n) => { const e = document.querySelector(sel); return e ? e.getAttribute(n) : null; }, s, a);
const aberto = (pag, id) => pag.evaluate(i => { const e = document.getElementById(i); return !!(e && e.classList.contains('aberto')); }, id);
const banco = pag => pag.evaluate(async () => { const d = await Store.carregar(); return { ajustes: d.ajustes, aulas: d.aulas }; });
const partida = (pag, aula) => pag.evaluate(a => { try { return JSON.parse(localStorage.getItem('jogo-partida:' + a)); } catch (e) { return null; } }, aula || AULA);
async function clicar(pag, sel) {
  await pag.waitForSelector(sel, { visible: true, timeout: 8000 });
  await pag.click(sel);
}
async function print(pag, nome) {
  if (!PRINTS) return;
  fs.mkdirSync(PRINTS, { recursive: true });
  await pag.screenshot({ path: path.join(PRINTS, nome + '.png') });
}
/* A varredura de transbordo (a mesma das provas do J2 e do J3). */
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
  // a Trilha: o tabuleiro e o painel cabem na altura da tela (nada embaixo, fora da vista)
  const jogo = sel === '#jogo-trilha' ? document.querySelector('#jt-lado') : null;
  if (jogo) {
    const r = jogo.getBoundingClientRect();
    if (r.bottom > innerHeight + 1) falhas.push({ sel: 'div#jt-lado', tipo: 'o painel passa do pé da tela', px: Math.round(r.bottom - innerHeight) });
    const t = document.querySelector('.jt-tabuleiro').getBoundingClientRect();
    if (t.height < 250) falhas.push({ sel: 'svg.jt-tabuleiro', tipo: 'o tabuleiro ficou baixo demais (' + Math.round(t.height) + ' px)', px: 0 });
  }
  return { olhados, textos, falhas };
}, raiz);
async function semTransbordo(pag, raiz, rotulo) {
  const v = await varrer(pag, raiz);
  v.falhas.slice(0, 6).forEach(f => console.log('   TRANSBORDA ' + rotulo + ' | ' + f.sel + ' | ' + f.tipo + ' ' + (f.px || '') + ' px'));
  conf(rotulo + ': sem transbordo (' + v.olhados + ' elementos, ' + v.textos + ' textos olhados)', v.olhados > 5 && v.falhas.length === 0, true);
  return v;
}
/* Nada de fora do jogo aparece por cima da Trilha no pé da tela (a mesma do J3). */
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
    if (f.id === 'aviso' && f.classList.contains('aberto')) continue;
    const cs = getComputedStyle(e);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
    const r = e.getBoundingClientRect();
    const alto = Math.min(r.bottom, H) - Math.max(r.top, H - 14), largo = Math.min(r.right, W) - Math.max(r.left, 0);
    if (alto > 0 && largo > 0) achados.push((e.id ? '#' + e.id : e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0]) + ' (' + Math.round(alto) + ' px de altura à vista)');
  }
  return { olhados, achados };
});
async function letra(pag, escala) {
  await pag.evaluate(e => {
    let s = document.getElementById('prova-letra');
    if (!s) { s = document.createElement('style'); s.id = 'prova-letra'; document.head.appendChild(s); }
    s.textContent = e === 1 ? '' : 'html { font-size: ' + Math.round(e * 100) + '%; }';
  }, escala);
  await pausa(120);
}
async function transbordoEm(pag, raiz, nome, tamanhos) {
  for (const [l, a] of tamanhos) {
    for (const esc of [1, 1.3]) {
      await pag.setViewport({ width: l, height: a, hasTouch: true });
      await letra(pag, esc);
      await pausa(350);
      const rot = nome + ' a ' + l + ' x ' + a + ', letra ' + Math.round(esc * 100) + '%';
      await semTransbordo(pag, raiz, rot);
      if (raiz === '#jogo-trilha') {
        // o aviso de uma ação de antes pode estar no meio da transição de fechar: mede-se o aviso parado
        await pag.waitForFunction(() => {
          const av = document.getElementById('aviso');
          return !av || !av.getAnimations || av.getAnimations({ subtree: true }).every(x => x.playState !== 'running');
        }, { timeout: 4000 }).catch(() => null);
        const v = await foraNoPe(pag);
        conf(rot + ': nada de fora do jogo no pé da tela (' + v.olhados + ' fixos olhados; achados: ' + v.achados.join(', ') + ')', v.olhados > 0 && v.achados.length === 0, true);
      }
    }
  }
  await letra(pag, 1);
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await pausa(350);
}
async function abrirAula(pag, id) {
  await H.irParaAba(pag, 'agenda');
  await pag.click('[data-aula-id="' + id + '"]');
  return (await esperar('a aula abriu', () => aberto(pag, 'modal-aula'), Boolean, 8000)).ok;
}
async function abrirComecar(pag) {
  await clicar(pag, '#aula-jogar-botao');
  return (await esperar('a janela de começar abriu', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 8000)).ok;
}
const trilhaPronta = pag => esperar('a Trilha abriu', () => pag.evaluate(() => {
  const t = document.getElementById('modal-jogo-trilha');
  return t.classList.contains('aberto') && !!document.querySelector('#jogo-trilha .jt-tabuleiro');
}), Boolean, 8000);
/* Continuar depois, mexer na partida guardada (no aparelho) e Continuar. */
async function pausar(pag) {
  // com a carta aberta, o véu cobre a barra: a pausa vem pelo Voltar do aparelho
  if (await existe(pag, '#jt-carta')) await pag.evaluate(() => history.back());
  else await clicar(pag, '#jt-pausar');
  await pag.waitForSelector('#jt-pausa', { visible: true, timeout: 5000 });
}
async function mexerNaPartida(pag, mexer) {
  await pausar(pag);
  await clicar(pag, '#jt-continuar-depois');
  await esperar('a Trilha fechou', () => aberto(pag, 'modal-jogo-trilha'), v => !v, 5000);
  await pag.evaluate((a, fn) => {
    const p = JSON.parse(localStorage.getItem('jogo-partida:' + a));
    (new Function('p', fn))(p);
    localStorage.setItem('jogo-partida:' + a, JSON.stringify(p));
  }, AULA, mexer);
  await pausa(200);
  await clicar(pag, '#aula-jogar-botao');
  await trilhaPronta(pag);
  await pausa(300);
}

/* ---------- responder uma carta, certo, pela tela (o mesmo das provas do J2) ---------- */
async function digitar(pag, valor) {
  for (const ch of String(valor)) await clicar(pag, '.jt-tecla[data-tecla="' + (ch === '.' ? ',' : ch) + '"]');
}
async function responderCerto(pag, c) {
  if (c.tipo === 'alternativas') return clicar(pag, '.jt-alt[data-original="' + c.certa + '"]');
  if (c.tipo === 'vf') return clicar(pag, c.resposta ? '#jt-verdadeiro' : '#jt-falso');
  if (c.tipo === 'numero') {
    const r = String(c.resposta);
    if (r.indexOf('/') >= 0) {
      const [n, d] = r.split('/');
      await clicar(pag, '#jt-caixa-0'); await digitar(pag, n);
      await clicar(pag, '#jt-caixa-1'); await digitar(pag, d);
    } else await digitar(pag, r);
    return clicar(pag, '#jt-conferir');
  }
  if (c.tipo === 'pares') {
    for (let i = 0; i < c.pares.length; i++) {
      await clicar(pag, '.jt-par[data-lado="f"][data-i="' + i + '"]');
      const j = await pag.evaluate(t => { const b = Array.from(document.querySelectorAll('.jt-par[data-lado="v"]')).find(x => x.getAttribute('data-texto') === t); return b ? b.getAttribute('data-i') : null; }, c.pares[i][1]);
      await clicar(pag, '.jt-par[data-lado="v"][data-i="' + j + '"]');
    }
    return clicar(pag, '#jt-conferir');
  }
  if (c.tipo === 'aberta') { await clicar(pag, '#jt-mostrar-resposta'); return clicar(pag, '#jt-acertou'); }
  throw new Error('tipo sem resposta na prova: ' + c.tipo);
}
/* A vez seguinte pronta: o botão Rolar ligado, ou o resultado aberto. */
const vezPronta = (pag, ms) => esperar('a vez seguinte', () => pag.evaluate(() => {
  const f = document.getElementById('modal-jogo-fim');
  if (f && f.classList.contains('aberto')) return 'fim';
  // a carta bônus com pergunta (04/12/2026): a vez segue com a pergunta aberta, e quem joga responde
  if (document.querySelector('#jt-carta #jt-selo-bonus')) return 'bonus';
  const b = document.querySelector('#jt-rolar');
  return b && !b.disabled ? 'vez' : null;
}), Boolean, ms || 10000);
/* O peão: onde ele está (o translate) e se há animação correndo nele. */
const peao = (pag, k) => pag.evaluate(i => {
  const n = document.getElementById('jt-peao-' + i);
  if (!n) return null;
  const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(n.style.transform || '');
  /* animando = animações de DESLOCAMENTO (transform) correndo no peão. Com menos movimento o personagem do mundo
   * esmaece e reaparece na casa nova (só opacidade, 12-GAME-POLISH 9.3): isso não é movimento e não conta. */
  return { x: m ? Number(m[1]) : null, y: m ? Number(m[2]) : null, animando: n.getAnimations ? n.getAnimations().filter(a => a.playState === 'running' &&
    (!a.effect || !a.effect.getKeyframes || a.effect.getKeyframes().some(q => q.transform !== undefined))).length : 0 };
}, k);

(async function () {
  secao('0. A prova se confere');
  conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
  Object.keys(VENENOS).forEach(m => VENENOS[m].forEach(([qual, de]) => conf('a âncora de ' + m + ' aparece uma vez só (' + qual + ')', FONTES[qual][1].split(de).length - 1, 1)));
  if (MODO) conf('o arquivo servido é o envenenado', Object.keys(trocas).length > 0, true);
  const Jogos = require(path.join(H.RAIZ, 'jogos.js'));
  conf('o baralho de prova (30 cartas, três assuntos) passa no conferidor do app', [Jogos.conferirParaGravar(BAR).erros, BAR.cartas.length], [[], 30]);
  const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
  conf('esta prova, o motor e o bloco do J4 no app.js e no styles.css não têm travessão',
    [TRAV.test(ler('_teste/testa_jogos_circuito_navegador.js')), TRAV.test(ler('jogos.js')), TRAV.test(ler('app.js').split('J4: o som (Web Audio')[1].split('function desenharJogoTrilha')[0]),
      TRAV.test(ler('styles.css').split('jogos (J4): o circuito')[1] || 'x')], [false, false, false, false]);
  /* A semente fixa, no motor puro, antes do navegador: a mesma partida que a
   * tela vai jogar (sempre certo, sem dica) passa por tudo e termina. */
  const roteiro = (() => {
    const ids = BAR.cartas.map(c => c.id), info = Object.fromEntries(BAR.cartas.map(c => [c.id, { assunto: c.assunto, nivel: c.nivel }]));
    let e = Jogos.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: ALUNO, nome: 'Ana' }, { id: 'professora', nome: 'Professora' }], monte: ids, cartas: info,
      assuntos: BAR.baralho.assuntos, semente: SEMENTE, professora: 'professora', professoraAtras: true });
    const visto = new Set();
    for (let n = 0; n < 80 && !e.fim; n++) {
      e = Jogos.jogar(e, { tipo: 'rolar' });
      if (e.lance && e.lance.cochilo) { visto.add('cochilo'); continue; }
      if (e.fim) break;
      visto.add(e.dado.tipo);
      if (['sorte', 'descanso', 'largada'].indexOf(e.dado.tipo) >= 0) e = Jogos.jogar(e, { tipo: 'andar' });
      else { e = Jogos.jogar(e, { tipo: 'virar' }); if (e.fim) break; e = Jogos.jogar(e, { tipo: 'responder', resultado: 'certo' }); }
      if (e.lance.ponte) visto.add('ponte');
      if ((e.lance.caminho || []).some(p => !p.voa && p.casa % 28 === 0 && p.casa < e.meta) && e.lance.surpresas.length) visto.add('largada');
      // a carta bônus com pergunta (04/12/2026): abre na mesma vez, e a Ana acerta
      if (!e.fim && e.aberta && e.aberta.tipo === 'bonus') { visto.add('bonus'); e = Jogos.jogar(e, { tipo: 'responder', resultado: 'certo' }); }
    }
    return { visto: Array.from(visto).sort(), fim: e.fim };
  })();
  conf('no motor, a semente ' + SEMENTE + ' passa pelo desafio, pelo atalho com a ponte, pela sorte, pelo descanso, pela largada, pela carta bônus e pelo cochilo, e a Ana completa as voltas',
    [['cochilo', 'desafio', 'atalho', 'ponte', 'sorte', 'descanso', 'largada', 'bonus'].filter(x => roteiro.visto.indexOf(x) < 0), roteiro.fim && roteiro.fim.motivo, roteiro.fim && roteiro.fim.vencedor],
    [[], 'chegada', ALUNO]);

  await amb.subir();
  const pag = await amb.pagina();
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async (bar, aluno, aula, velha) => {
    const d = await Store.carregar();
    const hoje = Core.hojeIso();
    d.alunos = [{ id: aluno, nome: 'Ana Teste', anoEscolar: '05', ativo: true, precos: [] }];
    d.series = [];
    d.aulas = [aula, velha].map((id, i) => ({ id, alunoId: aluno, data: hoje, hora: (9 + i * 2) + ':00', duracaoMin: 60, status: 'realizada', cobravel: true,
      notaTexto: i ? '' : 'Relato que já estava.', notaPrivada: '', anexos: [] }));
    d.resumos = [];
    d.ajustes = d.ajustes || {};
    d.ajustes['jogo:baralho:' + bar.baralho.id] = bar;
    const todas = {};
    bar.cartas.forEach(c => { todas[c.id] = 'aprovada'; });
    d.ajustes['jogo:aprovacao:' + bar.baralho.id] = Jogos.mudarAprovacao(bar, null, todas, '2026-11-16T10:00:00.000Z');
    await Store.salvar(d);
  }, BAR, ALUNO, AULA, AULA_VELHA);
  await H.abrirApp(pag, amb.ORIGEM);
  // conta as notas que o Web Audio toca (a prova do som desligado e ligado)
  await pag.evaluate(() => {
    window.__notas = 0;
    const C = window.AudioContext || window.webkitAudioContext;
    if (C) { const o = C.prototype.createOscillator; C.prototype.createOscillator = function () { window.__notas++; return o.apply(this, arguments); }; }
  });

  // ====================================================================
  secao('1. A janela de começar: o dado é o padrão');
  conf('a aula da Ana abriu', await abrirAula(pag, AULA), true);
  conf('a janela de começar abriu', await abrirComecar(pag), true);
  conf('o padrão: com dado, a Média de 2 voltas; sem Você, sem a opção da professora',
    [await attr(pag, '[data-regra="dado"]', 'aria-pressed'), await attr(pag, '[data-tamanho="media"]', 'aria-pressed'), await texto(pag, '[data-tamanho="media"]'),
      await existe(pag, '#jogo-professora-atras'), await existe(pag, '[data-casas="30"]')],
    ['true', 'true', 'Média · 2 voltas', false, false]);
  await clicar(pag, '#corpo-modal-jogo-comecar [data-quem="professora"]');
  conf('com Você na partida, aparece "Você fica sempre atrás do aluno", ligada', [await texto(pag, '#jogo-professora-atras'), await attr(pag, '#jogo-professora-atras', 'aria-checked')],
    ['Você fica sempre atrás do aluno', 'true']);
  await clicar(pag, '#jogo-professora-atras');
  conf('um toque desliga', await attr(pag, '#jogo-professora-atras', 'aria-checked'), 'false');
  await clicar(pag, '#jogo-professora-atras');
  await clicar(pag, '#corpo-modal-jogo-comecar [data-regra="premio"]');
  conf('a regra de antes (só o prêmio): o tamanho volta a ser em casas, e a opção da professora some (ela é do dado)',
    [await existe(pag, '[data-casas="30"]'), await existe(pag, '[data-tamanho="media"]'), await existe(pag, '#jogo-professora-atras')], [true, false, false]);
  // a última regra fica guardada por aluno, só no aparelho, e a janela abre com ela
  await pag.evaluate(() => { const b = document.querySelector('#modal-jogo-comecar .fechar'); if (b) b.click(); });
  await esperar('a janela de começar fechou', () => aberto(pag, 'modal-jogo-comecar'), v => !v, 5000);
  conf('reaberta, a janela de começar volta com a última regra (Só o prêmio), guardada no aparelho e fora do banco', [await abrirComecar(pag),
    await attr(pag, '[data-regra="premio"]', 'aria-pressed'), await pag.evaluate(a => localStorage.getItem('jogo-regra:' + a), ALUNO),
    Object.keys((await banco(pag)).ajustes).filter(k => /regra/i.test(k))], [true, 'true', 'premio', []]);
  await clicar(pag, '#corpo-modal-jogo-comecar [data-quem="professora"]');
  await clicar(pag, '#corpo-modal-jogo-comecar [data-regra="dado"]');
  conf('de volta ao dado (guardado), a opção volta ligada', [await attr(pag, '#jogo-professora-atras', 'aria-checked'), await pag.evaluate(a => localStorage.getItem('jogo-regra:' + a), ALUNO)],
    ['true', 'dado']);
  await print(pag, 'j4-1-comecar');
  await transbordoEm(pag, '#modal-jogo-comecar .modal', 'a janela de começar', [[1280, 800], [800, 1280], [360, 740], [390, 844], [412, 915]]);

  // ====================================================================
  secao('2. A Trilha em circuito, e o som');
  await clicar(pag, '#jogo-comecar');
  conf('Começar abre o circuito: o dado no meio, a meta à vista, sem o Pegar carta da trilha linear', [(await trilhaPronta(pag)).ok, await existe(pag, '#jt-dado'),
    await pag.evaluate(() => document.querySelector('#jt-meta .jt-t-meta-tit').textContent), await existe(pag, '#jt-pegar'),
    await pag.evaluate(() => document.querySelectorAll('#jogo-trilha .jt-casa').length)],
    [true, true, 'Meta: 2 voltas', false, 28]);
  let p0 = await partida(pag);
  conf('a partida guardada no aparelho é o circuito (versão 2), média, com a professora sempre atrás',
    [p0.versao, p0.estado.modo, p0.estado.voltas, p0.estado.meta, p0.estado.professora, p0.estado.professoraAtras, p0.estado.jogadores.map(j => j.id)],
    [2, 'circuito', 2, 56, 'professora', true, [ALUNO, 'professora']]);
  conf('as casas do tabuleiro são as do motor (28, de seis tipos)', await pag.evaluate(() => Array.from(document.querySelectorAll('#jogo-trilha .jt-casa')).map(c => c.getAttribute('data-tipo')).join(',')),
    Jogos.casasDoCircuito('media').map(c => c.tipo).join(','));
  conf('o som começa desligado, com o rótulo à vista', [await texto(pag, '#jt-som'), await attr(pag, '#jt-som', 'aria-pressed'),
    await pag.evaluate(() => localStorage.getItem('jogo-som'))], ['Som desligado', 'false', null]);
  // a semente fixa: Continuar depois, a semente na partida guardada, Continuar
  await mexerNaPartida(pag, "p.estado.semente = '" + SEMENTE + "';");
  conf('a partida voltou com a semente fixa', (await partida(pag)).estado.semente, SEMENTE);
  await print(pag, 'j4-2-circuito');

  // ====================================================================
  secao('3. A partida média inteira, com a semente fixa');
  const visto = new Set(), mostrado = [], profPerto = [], somDesligado = [], tocou = [], valeODado = [], valeDoBonus = [];
  const casas = k => k + (k === 1 ? ' casa' : ' casas');
  let n = 0, pulou = null, reduzido = null, fim = null;
  while (n++ < 60) {
    const antes = await partida(pag);
    const e = antes.estado;
    if (e.fim) break;
    const jog = e.jogadores[e.vez].id;
    const notasAntes = await pag.evaluate(() => window.__notas);
    // o dado: uma vez pelo toque no dado do tabuleiro, nas outras pelo botão
    if (n === 2) await pag.click('#jt-dado'); else await clicar(pag, '#jt-rolar');
    const rolou = await esperar('o dado parou', () => pag.evaluate(() => {
      if (document.querySelector('#jt-tirou')) return 'dado';
      const b = document.querySelector('#jt-rolar');
      return b && !b.disabled && /cochilo/.test((document.querySelector('#jt-balao') || {}).textContent || '') ? 'cochilo' : null;
    }), Boolean, 5000);
    const depois = (await partida(pag)).estado;
    if (rolou.valor === 'cochilo') {
      visto.add('cochilo');
      conf('vez ' + n + ': a professora tirou um cochilo (sem dado, sem carta) e a vez passou', [jog, depois.dado, depois.aberta, depois.vez, await texto(pag, '#jt-balao')],
        ['professora', null, null, 0, 'Nath tirou um cochilo. Agora é a vez de Ana.']);
      continue;
    }
    if (!rolou.ok) throw new Error('o dado não parou na vez ' + n);
    const valor = depois.dado.valor;
    mostrado.push([await texto(pag, '#jt-tirou-num'), 'Tirou ' + valor + '!']);
    // J6: ao parar, o dado fica frontal e mostra SÓ as pintas da face sorteada (nenhuma pinta lateral)
    const dadoParado = await pag.evaluate(() => ({
      modo: (document.querySelector('#jt-dado-giro') || {}).getAttribute ? document.querySelector('#jt-dado-giro').getAttribute('data-modo') : null,
      pintas: document.querySelectorAll('#jt-dado-giro .jt-t-dado-pinta').length,
      miniPintas: document.querySelectorAll('#jt-tirou .jt-dado-mini .jt-t-dado-pinta').length
    }));
    if (dadoParado.modo !== 'frontal' || dadoParado.pintas !== valor || dadoParado.miniPintas !== valor) {
      conf('vez ' + n + ': dado frontal com só as ' + valor + ' pintas da face sorteada', dadoParado, { modo: 'frontal', pintas: valor, miniPintas: valor });
    }
    const acesa = await pag.evaluate(() => Array.from(document.querySelectorAll('#jogo-trilha .jt-casa.jt-acesa')).map(c => Number(c.getAttribute('data-casa'))));
    const passos = await pag.evaluate(() => document.querySelectorAll('#jt-contagem .jt-num-passo').length);
    if (JSON.stringify(acesa) !== JSON.stringify([Jogos.casaDaPosicao(depois, Math.min(depois.meta, e.posicoes[jog] + valor))]) || passos !== Math.min(valor, depois.meta - e.posicoes[jog])) {
      conf('vez ' + n + ': a casa que acende é a posição mais o dado, e o caminho tem o número de cada passo', [acesa, passos], [[Jogos.casaDaPosicao(depois, e.posicoes[jog] + valor)], valor]);
    }
    if (n <= 3) somDesligado.push(await pag.evaluate(() => window.__notas) - notasAntes);
    const tipo = depois.dado.tipo;
    visto.add(tipo);
    if (n === 3) {
      // o som ligado: a escolha fica no aparelho, fora do banco
      await clicar(pag, '#jt-som');
      conf('um toque liga o som: o rótulo diz, e a escolha fica no aparelho (localStorage), fora do banco',
        [await texto(pag, '#jt-som'), await attr(pag, '#jt-som', 'aria-pressed'), await pag.evaluate(() => localStorage.getItem('jogo-som')),
          Object.keys((await banco(pag)).ajustes).filter(k => /som/i.test(k))], ['Som ligado', 'true', 'ligado', []]);
    }
    const notasPasso = await pag.evaluate(() => window.__notas);
    const kDaVez = depois.jogadores.findIndex(j => j.id === jog);
    if (['sorte', 'descanso', 'largada'].indexOf(tipo) >= 0) {
      await clicar(pag, '#jt-andar');
    } else {
      await clicar(pag, '#jt-abrir-carta');
      await pag.waitForSelector('#jt-carta', { visible: true, timeout: 5000 });
      const id = await attr(pag, '#jt-carta', 'data-carta');
      const vale = await texto(pag, '#jt-premio');
      /* o ritmo (02/12/2026): o acerto vale o dado, o desafio o dado + 2, com o +1 da professora perto, sem passar de 8 nem da meta */
      const extra = Jogos.temAjuda(depois, jog) ? 1 : 0, ate = Math.min(depois.meta - e.posicoes[jog], 8);
      if (tipo === 'desafio') conf('vez ' + n + ': a carta do desafio traz o selo e vale o dado + 2', [await texto(pag, '#jt-selo-desafio'), vale],
        ['Desafio: vale o dado + 2', 'Vale ' + casas(Math.min(ate, valor + 2 + extra))]);
      if (tipo === 'assunto' || tipo === 'chegada') valeODado.push([vale, 'Vale ' + casas(Math.min(ate, valor + extra))]);
      // a ponte vale só se a jogada couber no teto (o ritmo, 02/12/2026); senão a carta vale o dado
      if (tipo === 'atalho') conf('vez ' + n + ': a carta do atalho diz se o acerto cruza a ponte', [await texto(pag, '#jt-selo-atalho'), /cruza a ponte/.test(vale)],
        ['Atalho', Jogos.valeDoAcerto(depois, e.posicoes[jog], valor, 'atalho', false, 0).ponte]);
      await responderCerto(pag, PORID[id]);
      if (n >= 5 && !pulou && reduzido !== 'ligado') {
        // um toque pula o pulo do peão (sem ele, o acerto leva pelo menos 1,2 s)
        await pausa(40);
        const durante = await peao(pag, kDaVez);
        const t0 = Date.now();
        await pag.click('#jt-legenda');   // um toque de verdade, num lugar sem botão
        const r = await vezPronta(pag, 3000);
        pulou = { ms: Date.now() - t0, ok: r.ok, animavaAntes: durante.animando, depois: (await peao(pag, kDaVez)).animando };
      }
    }
    if (reduzido === 'ligado') {
      // com o movimento reduzido, o peão vai direto: nenhuma animação nele, e a vez volta logo
      await pausa(60);
      const pp = await peao(pag, kDaVez), t0 = Date.now(), rr = await vezPronta(pag, 3000);
      reduzido = { animando: pp.animando, ms: Date.now() - t0, ok: rr.ok };
      await pag.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
    }
    if (n === 7 && !reduzido) reduzido = 'esperando';
    let r = await vezPronta(pag, 12000);
    // a carta bônus (04/12/2026): a pergunta abre na mesma vez; ela vale o que o motor anda, e a Ana acerta
    if (r.ok && r.valor === 'bonus') {
      visto.add('bonus');
      const eb = (await partida(pag)).estado, idB = await attr(pag, '#jt-carta', 'data-carta');
      valeDoBonus.push([await texto(pag, '#jt-premio'), 'Vale mais ' + casas(Jogos.valeDaCartaBonus(eb, eb.posicoes[eb.aberta.jogadorId], 'certo', false)), eb.aberta.jogadorId]);
      const antesB = eb.posicoes[eb.aberta.jogadorId];
      await responderCerto(pag, PORID[idB]);
      r = await vezPronta(pag, 12000);
      const depoisB = (await partida(pag)).estado;
      valeDoBonus[valeDoBonus.length - 1].push(depoisB.posicoes[eb.aberta.jogadorId] - antesB);
    }
    if (!r.ok) throw new Error('a vez não voltou depois da jogada ' + n);
    if (n > 3) tocou.push(await pag.evaluate(() => window.__notas) - notasPasso);
    const agora = (await partida(pag)).estado;
    if (agora.registros.some(x => x.ponte)) visto.add('ponte');
    const l = agora.lance;
    if (l && (l.caminho || []).some(p => !p.voa && p.casa % 28 === 0 && p.casa < agora.meta) && (l.surpresas || []).length) {
      visto.add('largada');
      if (!fim) console.log('   a surpresa da largada: ' + await texto(pag, '#jt-balao'));
    }
    // a professora (com a opção) fica pelo menos 2 casas atrás da Ana
    if (agora.posicoes.professora > 0) profPerto.push(agora.posicoes[ALUNO] - agora.posicoes.professora);
    if (r.valor === 'fim') { fim = agora; break; }
    if (reduzido === 'esperando') {
      await pag.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      reduzido = 'ligado';
    }
  }
  console.log('   ' + n + ' vezes; visto: ' + Array.from(visto).sort().join(', ') + '; distância da Ana à professora depois de cada jogada: ' + profPerto.join(' '));
  prop('o número que a tela mostra no dado é sempre o do motor (' + mostrado.length + ' roladas; diferentes: ' + mostrado.filter(m => m[0] !== m[1]).map(m => m.join(' em vez de ')).join('; ') + ')',
    mostrado.length > 8 && mostrado.every(m => m[0] === m[1]), '--envenenado-tela-mostra-outro');
  conf('a carta da casa de assunto (e da chegada) vale o dado, com o +1 da professora perto (' + valeODado.length + ' cartas; diferentes: ' +
    (valeODado.filter(v => v[0] !== v[1]).map(v => v.join(' em vez de ')).join('; ') || 'nenhuma') + ')', valeODado.length > 5 && valeODado.every(v => v[0] === v[1]), true);
  conf('a partida passou pelo desafio, pelo atalho com a ponte, pela sorte, pelo descanso, pela surpresa da largada, pela carta bônus e pelo cochilo',
    ['cochilo', 'desafio', 'atalho', 'ponte', 'sorte', 'descanso', 'largada', 'bonus'].filter(x => !visto.has(x)), []);
  conf('a carta bônus diz o que vale e o acerto anda isso (' + JSON.stringify(valeDoBonus) + ')',
    valeDoBonus.length > 0 && valeDoBonus.every(v => v[0] === v[1] && v[2] === ALUNO && 'Vale mais ' + casas(v[3]) === v[0]), true);
  conf('a professora ficou sempre pelo menos 2 casas atrás da Ana (' + profPerto.length + ' jogadas dela medidas)', profPerto.length > 0 && profPerto.every(d => d >= 2), true);
  conf('desligado, rolar o dado não toca nada (' + somDesligado.join(', ') + ' notas)', somDesligado.length > 0 && somDesligado.every(x => x === 0), true);
  conf('ligado, as jogadas tocam (os passos, o acerto, a sorte: ' + tocou.reduce((a, b) => a + b, 0) + ' notas)', tocou.reduce((a, b) => a + b, 0) > 10, true);
  conf('um toque pula o pulo do peão: ele estava pulando, a vez volta logo e o peão para (' + JSON.stringify(pulou) + ')',
    !!(pulou && pulou.ok && pulou.animavaAntes > 0 && pulou.ms < 700 && pulou.depois === 0), true);
  conf('com o movimento reduzido, o peão vai direto: sem animação, e a vez volta logo (' + JSON.stringify(reduzido) + ')',
    !!(reduzido && reduzido.ok && reduzido.animando === 0 && reduzido.ms < 700), true);
  conf('a Ana completou as 2 voltas', fim && fim.fim, { motivo: 'chegada', vencedor: ALUNO });

  // ====================================================================
  secao('4. O fim e o relato');
  conf('o resultado abriu com a Ana completando as voltas', [await aberto(pag, 'modal-jogo-fim'), await texto(pag, '#titulo-modal-jogo-fim')], [true, 'Ana completou as 2 voltas']);
  await print(pag, 'j4-6-fim');
  const regsDaAna = fim.registros.filter(r => r.jogadorId === ALUNO).length;
  const textoDoFim = await pag.$eval('#jogo-fim-texto', e => e.value);
  await clicar(pag, '#jogo-fim-relato');
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  const noRelato = await esperar('o relato no banco', async () => (await banco(pag)).aulas.find(a => a.id === AULA).notaTexto, v => v === 'Relato que já estava.\n\n' + textoDoFim, 6000);
  conf('o texto do fim entrou no relato da aula, depois do que já estava', noRelato.ok, true);
  const hist = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  const chaves = Object.keys(hist).filter(k => k.indexOf('/') > 0);
  conf('o histórico da Ana gravou no formato de sempre (jogo:historico:<alunoId>, sem sufixo; "<baralho>/<carta>"), só as dela',
    [chaves.length, chaves.every(k => k.indexOf(BAR.baralho.id + '/') === 0 && hist[k].vezes >= 1 && ['certo', 'em_parte', 'errado'].indexOf(hist[k].resultado) >= 0),
      Array.isArray(hist._partidas) && hist._partidas.length, Object.keys((await banco(pag)).ajustes).filter(k => /^jogo:historico:ana./.test(k))],
    [regsDaAna, true, 1, []]);
  conf('a partida saiu do aparelho', await partida(pag), null);

  // ====================================================================
  secao('5. O peão na ponta de uma ponte não fica em cima dela');
  conf('a janela da aula segue aberta, com o Jogar', await existe(pag, '#aula-jogar-botao'), true);
  await abrirComecar(pag);
  await clicar(pag, '#corpo-modal-jogo-comecar [data-quem="professora"]');
  await clicar(pag, '#jogo-comecar');
  await trilhaPronta(pag);
  const pontas = Jogos.casasDoCircuito('media').reduce((l, c, i) => c.tipo === 'atalho' ? l.concat([[i, c.ponte]]) : l, []);
  for (const [de, para] of pontas) {
    await mexerNaPartida(pag, "p.estado.posicoes = { ana: " + de + ", professora: " + para + " };");
    for (const [l, a] of [[1280, 800], [800, 1280]]) {
      await pag.setViewport({ width: l, height: a, hasTouch: true });
      await pausa(400);
      const cobre = await pag.evaluate(() => {
        const decks = Array.from(document.querySelectorAll('#jogo-trilha .jt-t-ponte-deck'));
        return Array.from(document.querySelectorAll('#jogo-trilha .jt-peao')).map(no => {
          const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(no.style.transform || '');
          const cx = Number(m[1]), cy = Number(m[2]), svg = no.ownerSVGElement;
          let dentro = 0;
          for (let i = 0; i < 24; i++) {
            const pt = svg.createSVGPoint(); pt.x = cx + 30 * Math.cos(i * Math.PI / 12); pt.y = cy + 30 * Math.sin(i * Math.PI / 12);
            if (decks.some(d => d.isPointInStroke(pt))) dentro++;
          }
          const c = svg.createSVGPoint(); c.x = cx; c.y = cy;
          if (decks.some(d => d.isPointInStroke(c))) dentro++;
          return no.getAttribute('data-jogador') + ':' + dentro;
        });
      });
      conf('peões nas pontas da ponte ' + de + ' para ' + para + ' a ' + l + ' x ' + a + ': nenhum ponto do peão sobre o tabuleiro da ponte (' + cobre.join(', ') + ')',
        cobre.length === 2 && cobre.every(x => /:0$/.test(x)), true);
      if (de === pontas[0][0] && l === 1280) await print(pag, 'j4-5-peao-na-ponte');
    }
    await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
    await pausa(300);
  }

  // ====================================================================
  secao('5b. (revisão do tabuleiro) O peão mora na casa dele, as setas dão o sentido, a regra vem na hora');
  /* A queixa da professora (02/12/2026): o tabuleiro confuso. O peão ficava do
   * lado de dentro, longe da casa, e entre duas casas quando dividia a casa ou
   * estava perto de ponte; o sentido não aparecia. Mede-se a posição do peão
   * contra o retângulo da PRÓPRIA casa (e não contra uma conta), as setas
   * contra a casa seguinte, e a regra só com o dado parado. */
  const dentroDaCasa = () => pag.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('jogo-partida:aula-ana'));
    const e = p.estado;
    return Array.from(document.querySelectorAll('#jogo-trilha .jt-peao')).map(no => {
      const j = e.jogadores[Number(no.getAttribute('data-k'))];
      const casa = ((e.posicoes[j.id] % 28) + 28) % 28;
      const r = document.querySelector('#jogo-trilha .jt-casa[data-casa="' + casa + '"] [class^="jt-t-c-"]').getBoundingClientRect();
      const c = no.querySelector('.jt-t-peao').getBoundingClientRect();
      const cx = c.x + c.width / 2, cy = c.y + c.height / 2;
      /* No mundo (visual lúdico, 12-GAME-POLISH), o .jt-t-peao é o pedestal, e o
       * personagem fica de pé na borda de cima da clareira para o símbolo da casa
       * continuar à vista (M4 do parecer 2): o pedestal fica sobre a faixa de cima
       * da casa (do topo menos um terço da altura até o centro) e não passa dela
       * de lado mais que um décimo da largura (dois na mesma casa ficam a 21
       * unidades do centro, como no protótipo aprovado; o veneno os põe a 34). Nos outros visuais, o centro do peão dentro da casa dele, e o
       * círculo dele sem passar da casa (folga de 2 px). */
      const mundo = !!no.closest('.jt-mundo');
      const dentro = mundo ? cx > r.left && cx < r.right && cy > r.top - r.height / 3 && cy < r.top + r.height / 2
        : cx > r.left && cx < r.right && cy > r.top && cy < r.bottom;
      const cabe = mundo ? c.left >= r.left - r.width / 10 && c.right <= r.right + r.width / 10
        : c.left >= r.left - 2 && c.right <= r.right + 2 && c.top >= r.top - 2 && c.bottom <= r.bottom + 2;
      return j.id + '@' + casa + ':' + (dentro ? 'dentro' : 'FORA') + (cabe ? '' : ',passa');
    });
  });
  /* Desde o mundo (F1 do Game Polish), o lúdico tem desenho próprio e o do meio
   * e o sóbrio ficam com o tabuleiro de antes: a geometria é medida nos dois
   * caminhos (o lúdico e o do meio, que é o mesmo código do sóbrio), para o
   * tabuleiro de antes não ficar sem prova (revisão adversarial do PR #266). */
  for (const visual of ['ludico', 'meio']) {
  for (const [l, a] of [[1280, 800], [800, 1280]]) {
    await pag.setViewport({ width: l, height: a, hasTouch: true });
    for (const pos of [[11, 9], [0, 0], [18, 18], [4, 25], [8, 22]]) {
      await mexerNaPartida(pag, "p.visual = '" + visual + "'; p.estado.posicoes = { ana: " + pos[0] + ", professora: " + pos[1] + " }; p.estado.dado = null; p.estado.aberta = null; p.estado.vez = 0;");
      const v = await dentroDaCasa();
      prop('no visual ' + visual + ', a ' + l + ' x ' + a + ', Ana na ' + pos[0] + ' e Nath na ' + pos[1] + ': cada peão está dentro da sua casa, sem passar dela (' + v.join(' | ') + ')',
        v.length === 2 && v.every(x => /:dentro$/.test(x)), pos[0] === pos[1] ? ['--envenenado-peao-fora-da-casa', '--envenenado-peoes-espalhados'] : ['--envenenado-peao-fora-da-casa']);
    }
  }
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await pausa(300);
  const setas = await pag.evaluate(() => {
    const centro = i => { const r = document.querySelector('#jogo-trilha .jt-casa[data-casa="' + (i % 28) + '"] [class^="jt-t-c-"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; };
    const lista = Array.from(document.querySelectorAll('#jogo-trilha .jt-setas .jt-t-seta'));
    // cada seta: a ponta (o vértice, que é o meio do comprimento do traço, medido no desenho) fica mais perto da casa seguinte que da anterior
    return { n: lista.length, erradas: lista.map((s, i) => {
      const meio = s.getPointAtLength(s.getTotalLength() / 2), pt = s.ownerSVGElement.createSVGPoint(); pt.x = meio.x; pt.y = meio.y;
      const ponta = pt.matrixTransform(s.getScreenCTM()), a = centro(i), b = centro(i + 1);
      return Math.hypot(ponta.x - b.x, ponta.y - b.y) < Math.hypot(ponta.x - a.x, ponta.y - a.y) ? null : i;
    }).filter(x => x !== null) };
  });
  prop('no visual ' + visual + ', a estrada tem uma seta em cada vão (' + setas.n + ' de 28), e cada uma aponta para a casa seguinte (erradas: ' + (setas.erradas.join(', ') || 'nenhuma') + ')',
    setas.n === 28 && setas.erradas.length === 0, ['--envenenado-seta-para-tras']);
  /* No mundo (lúdico), o caminho contínuo é a própria pintura: ela tem de ter
   * carregado de verdade (1280 x 1024) e ficar por baixo das casas. */
  conf('no visual ' + visual + ', o caminho contínuo está desenhado (no mundo, a pintura carregada; fora dele, a borda e o leito), por baixo das casas', await pag.evaluate(v => {
    const c = document.querySelector('#jogo-trilha .jt-casa'), pint = document.querySelector('#jogo-trilha .jt-mundo-pintura');
    if (v === 'ludico') return !!pint && pint.complete && pint.naturalWidth === 1280 && pint.naturalHeight === 1024 && !!(pint.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
    const b = document.querySelector('#jogo-trilha .jt-t-estrada');
    return !pint && !!b && !!document.querySelector('#jogo-trilha .jt-t-estrada-borda') && !!(b.compareDocumentPosition(c) & Node.DOCUMENT_POSITION_FOLLOWING);
  }, visual), true);
  /* Game Polish (F2): no mundo, o número do caminho em que o personagem pousou
   * apaga (a conta fica visível sem som). A revisão adversarial achou a regra
   * morta depois que os números mudaram de SVG: a prova põe um número pisado
   * onde o app põe os números e lê a opacidade que o CSS dá a ele. */
  if (visual === 'ludico') conf('no mundo, o número do caminho pisado apaga (opacidade 0) e o que falta continua aceso', await pag.evaluate(() => {
    const cont = document.querySelector('#jt-contagem');
    if (!cont) return 'sem #jt-contagem';
    const ns = 'http://www.w3.org/2000/svg', pis = document.createElementNS(ns, 'g'), fal = document.createElementNS(ns, 'g');
    pis.setAttribute('class', 'jt-num-passo jt-num-andando jt-pisado'); fal.setAttribute('class', 'jt-num-passo jt-num-andando');
    cont.appendChild(pis); cont.appendChild(fal);
    const r = [getComputedStyle(pis).opacity, getComputedStyle(fal).opacity];
    pis.remove(); fal.remove();
    return r.join(',');
  }), '0,1');
  }
  await mexerNaPartida(pag, "p.visual = 'ludico';");
  // a regra do acerto e do erro: só com o dado parado; e a ponte acende quando o dado cai no atalho
  conf('com a vez para rolar, a regra não ocupa o painel', await existe(pag, '#jt-lado .jt-regra'), false);
  await mexerNaPartida(pag, "var e = p.estado; e.posicoes = { ana: 1, professora: 0 }; e.vez = 0; e.aberta = null; e.dado = { valor: 3, jogadorId: 'ana', de: 1, destino: 4, tipo: e.circuito[4].tipo, casa: 4 };");
  conf('com o dado parado no atalho: a regra aparece junto do Abrir a carta, e só a ponte do atalho acende',
    [await existe(pag, '#jt-tirou'), await existe(pag, '#jt-lado .jt-regra'), await pag.evaluate(() => Array.from(document.querySelectorAll('#jogo-trilha .jt-ponte.jt-ponte-acesa')).map(p => p.getAttribute('data-de')))],
    [true, true, ['4']]);
  conf('no atalho, a regra diz o que o atalho vale (cruza a ponte)', /Acertou: cruza a ponte/.test(await texto(pag, '#jt-lado .jt-regra') || ''), true);
  /* O ritmo (02/12/2026): o caso dos 14. Da largada, o dado 6 cai no desafio
   * da casa 6: a regra, o balão, a legenda e a carta dizem o dado + 2, e o
   * peão anda 8 casas (antes, o dobro de 6 + 1: 14). */
  await mexerNaPartida(pag, "var e = p.estado; e.posicoes = { ana: 0, professora: 0 }; e.vez = 0; e.aberta = null; e.dado = { valor: 6, jogadorId: 'ana', de: 0, destino: 6, tipo: e.circuito[6].tipo, casa: 6 };");
  const regra14 = await texto(pag, '#jt-lado .jt-regra') || '', balao14 = await texto(pag, '#jt-balao') || '';
  conf('o caso dos 14: o dado 6 no desafio da casa 6; a regra diz "Acertou: anda o dado + 2", o balão "Desafio vale o dado + 2." e a legenda "desafio: vale o dado + 2" (' + regra14 + ' | ' + balao14 + ')',
    [/^Acertou: anda o dado \+ 2\s*Errou: fica na casa, não volta$/.test(regra14), /Tirou 6! Vai para o desafio\. Desafio vale o dado \+ 2\./.test(balao14), await texto(pag, '#jt-legenda .jt-leg[data-tipo="desafio"]')],
    [true, true, 'desafio: vale o dado + 2']);
  await print(pag, 'ritmo-1-dado-6-no-desafio');
  await clicar(pag, '#jt-abrir-carta');
  await pag.waitForSelector('#jt-carta', { visible: true, timeout: 5000 });
  conf('a carta do desafio: o selo "Desafio: vale o dado + 2" e "Vale 8 casas" (eram 14)', [await texto(pag, '#jt-selo-desafio'), await texto(pag, '#jt-premio')], ['Desafio: vale o dado + 2', 'Vale 8 casas']);
  if (PRINTS) await pausa(500);   // a carta termina de entrar antes do print
  await print(pag, 'ritmo-2-carta-do-desafio');
  await responderCerto(pag, PORID[await attr(pag, '#jt-carta', 'data-carta')]);
  await vezPronta(pag, 12000);
  conf('acertou: a Ana anda 8 casas, da largada até a casa 8', (await partida(pag)).estado.posicoes.ana, 8);
  await print(pag, 'ritmo-3-andou-8');
  // a casa de assunto: o acerto anda o dado (sem o + 1 de antes)
  await mexerNaPartida(pag, "var e = p.estado; e.posicoes = { ana: 0, professora: 0 }; e.vez = 0; e.aberta = null; e.dado = { valor: 2, jogadorId: 'ana', de: 0, destino: 2, tipo: e.circuito[2].tipo, casa: 2 };");
  const regraA = await texto(pag, '#jt-lado .jt-regra') || '';
  /* a ponte além do teto: na Média, da casa 26, o dado 6 cai no atalho da casa 4 da 2ª volta; a ponte
   * até a 7 daria 9 casas: a regra diz "anda o dado", a ponte não acende e a carta vale 6 casas */
  await mexerNaPartida(pag, "var e = p.estado; e.posicoes = { ana: 26, professora: 0 }; e.vez = 0; e.aberta = null; e.dado = { valor: 6, jogadorId: 'ana', de: 26, destino: 32, tipo: 'atalho', casa: 4 };");
  const regraP = await texto(pag, '#jt-lado .jt-regra') || '';
  conf('o atalho cuja ponte passaria do teto: a regra diz "Acertou: anda o dado" e nenhuma ponte acende (' + regraP + ')',
    [/^Acertou: anda o dado\s*Errou/.test(regraP), await pag.evaluate(() => document.querySelectorAll('#jogo-trilha .jt-ponte.jt-ponte-acesa').length)], [true, 0]);
  await print(pag, 'ritmo-5-atalho-sem-ponte');
  await clicar(pag, '#jt-abrir-carta');
  await pag.waitForSelector('#jt-carta', { visible: true, timeout: 5000 });
  conf('e a carta desse atalho vale 6 casas, sem a ponte', await texto(pag, '#jt-premio'), 'Vale 6 casas');
  await responderCerto(pag, PORID[await attr(pag, '#jt-carta', 'data-carta')]);
  await vezPronta(pag, 12000);
  await mexerNaPartida(pag, "var e = p.estado; e.posicoes = { ana: 0, professora: 0 }; e.vez = 0; e.aberta = null; e.dado = { valor: 2, jogadorId: 'ana', de: 0, destino: 2, tipo: e.circuito[2].tipo, casa: 2 };");
  conf('na casa de assunto, a regra diz "Acertou: anda o dado" (' + regraA + ')', /^Acertou: anda o dado\s*Errou: fica na casa, não volta$/.test(regraA), true);
  await print(pag, 'ritmo-4-regra-do-assunto');
  await clicar(pag, '#jt-abrir-carta');
  await pag.waitForSelector('#jt-carta', { visible: true, timeout: 5000 });
  conf('a carta da casa de assunto com o dado 2 vale 2 casas', await texto(pag, '#jt-premio'), 'Vale 2 casas');
  await responderCerto(pag, PORID[await attr(pag, '#jt-carta', 'data-carta')]);
  await vezPronta(pag, 12000);
  /* O custo da dica sai da conta do motor (a carta fr-01 é a que tem dica):
   * no assunto com o dado 1, o acerto anda 1 com ou sem a dica; no desafio
   * com o dado 3, a dica tira 1 casa. */
  const comDica = (pos, valor, casa, nivel) => "var e = p.estado; e.posicoes = { ana: " + pos + ", professora: 0 }; e.vez = 0; e.aberta = null; e.voltam = []; e.escudos = {};" +   // sem escudo (o desafio traria a regular)
    " e.monte = ['fr-01'].concat(e.monte.filter(function (x) { return x !== 'fr-01'; })); e.cartas['fr-01'] = { a: 0, n: '" + nivel + "', t: 'alternativas' };" +   // o monte sorteado pode não ter a fr-01: ela entra aqui
    " e.dado = { valor: " + valor + ", jogadorId: 'ana', de: " + pos + ", destino: " + (pos + valor) + ", tipo: e.circuito[" + casa + "].tipo, casa: " + casa + " };";
  await mexerNaPartida(pag, comDica(0, 1, 1, 'regular'));
  await clicar(pag, '#jt-abrir-carta');
  await pag.waitForSelector('#jt-carta', { visible: true, timeout: 5000 });
  conf('no assunto com o dado 1, a carta com dica diz que aqui a dica não tira casa', [await attr(pag, '#jt-carta', 'data-carta'), await texto(pag, '#jt-premio'), await texto(pag, '#jt-dica-custo')],
    ['fr-01', 'Vale 1 casa', 'aqui a dica não tira casa']);
  await responderCerto(pag, PORID['fr-01']);
  await vezPronta(pag, 12000);
  await mexerNaPartida(pag, comDica(3, 3, 6, 'aprofundamento'));
  await clicar(pag, '#jt-abrir-carta');
  await pag.waitForSelector('#jt-carta', { visible: true, timeout: 5000 });
  conf('no desafio com o dado 3, a mesma carta diz que a dica vale 1 casa a menos', [await attr(pag, '#jt-carta', 'data-carta'), await texto(pag, '#jt-dica-custo')], ['fr-01', 'a dica vale 1 casa a menos']);
  await responderCerto(pag, PORID['fr-01']);
  await vezPronta(pag, 12000);
  // a chegada: acertar completa as voltas, e a regra diz isso
  await mexerNaPartida(pag, "var e = p.estado; e.posicoes = { ana: e.meta - 2, professora: 0 }; e.vez = 0; e.aberta = null; e.dado = { valor: 6, jogadorId: 'ana', de: e.meta - 2, destino: e.meta, tipo: 'chegada', casa: 0 };");
  conf('na chegada, a regra diz "Acertou: completa as voltas"', /^Acertou: completa as voltas\s*Errou/.test(await texto(pag, '#jt-lado .jt-regra') || ''), true);
  await mexerNaPartida(pag, "p.estado.dado = null; p.estado.posicoes = { ana: 0, professora: 0 };");
  await mexerNaPartida(pag, "var e = p.estado; var s = e.circuito.findIndex(function (c) { return c.tipo === 'sorte'; }); e.posicoes = { ana: s - 2, professora: 0 }; e.vez = 0; e.aberta = null; " +
    "e.dado = { valor: 2, jogadorId: 'ana', de: s - 2, destino: s, tipo: 'sorte', casa: s };");
  conf('na sorte (sem carta), a regra do acerto não aparece', [await existe(pag, '#jt-tirou'), await existe(pag, '#jt-lado .jt-regra')], [true, false]);
  await mexerNaPartida(pag, "p.estado.dado = null; p.estado.posicoes = { ana: 0, professora: 0 };");

  // ====================================================================
  secao('6. O transbordo da Trilha nova nos três visuais');
  for (const v of ['ludico', 'meio', 'sobrio']) {
    await mexerNaPartida(pag, "p.estado.posicoes = { ana: 11, professora: 3 }; p.estado.dado = null; p.estado.aberta = null; p.estado.vez = 0; p.visual = '" + v + "';");
    conf('o visual ' + v + ' está na janela', await attr(pag, '#modal-jogo-trilha', 'data-visual'), v);
    await transbordoEm(pag, '#jogo-trilha', 'a Trilha (' + v + ', a vez)', [[1280, 800], [800, 1280]]);
    await clicar(pag, '#jt-rolar');
    await esperar('o dado parou', () => existe(pag, '#jt-tirou'), Boolean, 5000);
    await print(pag, 'j4-3-dado-' + v);
    await transbordoEm(pag, '#jogo-trilha', 'a Trilha (' + v + ', o dado parou)', [[1280, 800], [800, 1280]]);
    const casa = (await partida(pag)).estado.dado.tipo;
    if (['assunto', 'desafio', 'atalho', 'chegada'].indexOf(casa) >= 0) {
      await clicar(pag, '#jt-abrir-carta');
      await pag.waitForSelector('#jt-carta', { visible: true });
      await print(pag, 'j4-4-carta-' + v);
      await semTransbordo(pag, '#jt-carta', 'a carta no circuito (' + v + ')');
    }
  }
  // ====================================================================
  secao('8. As figuras da carta não entregam a resposta (a carta da Trilha)');
  /* A figura medida na tela: a altura, os tracinhos, os textos e o rótulo. */
  const medirFigura = (pag, sel) => pag.evaluate(s => {
    const f = document.querySelector(s);
    if (!f) return null;
    const r = f.getBoundingClientRect();
    return { altura: Math.round(r.height), tracos: f.querySelectorAll('.jg-fig-traco').length, textos: Array.from(f.querySelectorAll('text')).map(t => t.textContent),
      rotulo: f.getAttribute('aria-label'), title: f.querySelectorAll('title').length };
  }, sel);
  for (const [l, a] of [[1280, 800], [800, 1280]]) {
    await pag.setViewport({ width: l, height: a, hasTouch: true });
    for (const [cid, tipo] of [['fr-07', 'termometro'], ['fr-06', 'relogio']]) {
      await mexerNaPartida(pag, "p.visual = 'ludico'; p.estado.vez = 0; p.estado.dado = { valor: 1, jogadorId: 'ana', de: p.estado.posicoes.ana, destino: p.estado.posicoes.ana + 1, tipo: 'assunto', casa: 1 };" +
        " p.estado.aberta = { cartaId: '" + cid + "', jogadorId: 'ana', voltou: false, tipo: 'assunto', dado: 1, escudo: false };");
      await pag.waitForSelector('#jt-carta .jg-figura', { visible: true, timeout: 5000 });
      await pausa(300);
      const m = await medirFigura(pag, '#jt-carta .jg-figura');
      const c = PORID[cid], resposta = tipo === 'termometro' ? String(c.figura.graus) : null;
      const cabe = await pag.evaluate(() => { const k = document.querySelector('#jt-carta'); return k.scrollHeight <= k.clientHeight + 1; });
      if (tipo === 'termometro') {
        prop('a ' + l + ' x ' + a + ', o termômetro da carta: ' + m.altura + ' px de altura (220 ou mais), 51 tracinhos, só a escala escrita, nada de "' + resposta + '" (' + JSON.stringify(m.textos) + ', rótulo "' + m.rotulo + '")',
          m.altura >= 220 && m.tracos === 51 && JSON.stringify(m.textos) === JSON.stringify(['°C', '0', '10', '20', '30', '40', '50']) && !/\d/.test(m.rotulo) && m.title === 0,
          '--envenenado-figura-entrega-resposta');
      } else {
        conf('a ' + l + ' x ' + a + ', o relógio da carta: ' + m.altura + ' px de altura (220 ou mais), 60 tracinhos, os 12 números, sem a hora escrita',
          [m.altura >= 220, m.tracos, m.textos.join(','), /\d/.test(m.rotulo)], [true, 60, '1,2,3,4,5,6,7,8,9,10,11,12', false]);
      }
      conf('a ' + l + ' x ' + a + ', a carta com a figura (' + tipo + ') cabe sem rolar, e sem a legenda da professora', [cabe, await existe(pag, '#jt-carta .jg-figura-legenda')], [true, false]);
      if (l === 1280) await print(pag, 'j4-7-figura-' + tipo);
    }
  }
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await pausa(300);
  if (DESEMPENHO) {
    /* O tempo de quadro no pulo do peão: o tracing do Chrome (o painel
     * Desempenho) com a CPU limitada a 4x, do acerto até a vez seguinte. */
    await mexerNaPartida(pag, "p.estado.posicoes = { ana: 1, professora: 0 }; p.estado.dado = null; p.estado.aberta = null; p.estado.vez = 0; p.visual = 'ludico';");
    let medida = null;
    for (let t = 0; t < 6 && !medida; t++) {
      await clicar(pag, '#jt-rolar');
      await esperar('o dado parou', () => existe(pag, '#jt-tirou'), Boolean, 5000);
      if (!(await existe(pag, '#jt-abrir-carta'))) { await clicar(pag, '#jt-andar'); await vezPronta(pag); continue; }
      await clicar(pag, '#jt-abrir-carta');
      await pag.waitForSelector('#jt-carta', { visible: true });
      const id = await attr(pag, '#jt-carta', 'data-carta');
      const cdp = await pag.target().createCDPSession();
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const arq = path.join(os.tmpdir(), 'j4_trace_' + process.pid + '.json');
      await pag.tracing.start({ path: arq, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'blink', 'cc', 'gpu'] });
      await responderCerto(pag, PORID[id]);
      await vezPronta(pag, 20000);
      await pag.tracing.stop();
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const ev = JSON.parse(fs.readFileSync(arq, 'utf8')).traceEvents || [];
      const quadros = ev.filter(x => x.name === 'DrawFrame' || (x.name === 'Graphics.Pipeline' && x.args && x.args.step === 'SubmitCompositorFrame')).map(x => x.ts).sort((a, b) => a - b);
      const int = [];
      for (let i = 1; i < quadros.length; i++) int.push((quadros[i] - quadros[i - 1]) / 1000);
      const ord = int.slice().sort((a, b) => a - b);
      const q = f => ord.length ? ord[Math.min(ord.length - 1, Math.floor(f * ord.length))].toFixed(1) : '?';
      const layouts = ev.filter(x => x.name === 'Layout').length;
      const longas = ev.filter(x => (x.name === 'RunTask' || x.name === 'ThreadControllerImpl::RunTask') && x.dur > 50000).length;
      const andou = (await partida(pag)).estado.registros.slice(-1)[0].andou;
      medida = 'DESEMPENHO (pulo do peão, ' + andou + ' casas, CPU 4x, ' + quadros.length + ' quadros): intervalo mediano ' + q(0.5) + ' ms, p95 ' + q(0.95) + ' ms, maior ' +
        (ord.length ? ord[ord.length - 1].toFixed(1) : '?') + ' ms; ' + layouts + ' layouts; ' + longas + ' tarefas acima de 50 ms';
      console.log('   ' + medida);
      conf('o desempenho foi medido (quadros no trace)', quadros.length > 5, true);
      try { fs.unlinkSync(arq); } catch (x) { /* fica */ }
    }
  }
  await pausar(pag);
  await clicar(pag, '#jt-encerrar');
  await esperar('o resultado abriu', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000);
  await clicar(pag, '#jogo-fim-descartar');
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);

  // ====================================================================
  secao('7. A partida linear guardada pelo J2 e pelo J3 continua no formato antigo');
  await pag.evaluate(() => { const b = document.querySelector('#modal-aula .fechar'); if (b) b.click(); });
  await esperar('a aula fechou', () => aberto(pag, 'modal-aula'), v => !v, 8000);
  await pag.evaluate((aula, aluno, bar) => {
    const ids = bar.cartas.map(c => c.id), premios = {};
    bar.cartas.forEach(c => { premios[c.id] = c.premio; });
    const estado = Jogos.novaPartida({ jogadores: [{ id: aluno, nome: 'Ana' }], monte: ids, premios, casas: 15, inicio: '2026-11-16T10:00:00.000Z', estrelas: true });
    estado.posicoes[aluno] = 4;
    localStorage.setItem('jogo-partida:' + aula, JSON.stringify({ versao: 1, id: 'p:' + aula + ':velha', aulaId: aula, alunoId: aluno, baralhoId: bar.baralho.id, opcao: 'novas_e_erradas',
      papeis: { [aluno]: 'aluno' }, itens: {}, estado, dica: false, menosMovimento: false, visual: 'ludico', bonecos: {} }));
  }, AULA_VELHA, ALUNO, BAR);
  conf('a aula com a partida velha abriu', await abrirAula(pag, AULA_VELHA), true);
  conf('o bloco Jogar oferece Continuar, com a casa da trilha linear', [await texto(pag, '#aula-jogar-botao'), /na casa 4 de 15/.test(await texto(pag, '#aula-jogar') || '')], ['Continuar', true]);
  await clicar(pag, '#aula-jogar-botao');
  await trilhaPronta(pag);
  conf('ela abre na trilha linear de antes: Pegar carta, as estrelas, sem dado nem circuito',
    [await existe(pag, '#jt-pegar'), await existe(pag, '#jt-dado'), await pag.evaluate(() => document.querySelectorAll('#jogo-trilha .jt-casa-estrela').length > 0), (await partida(pag, AULA_VELHA)).versao],
    [true, false, true, 1]);
  /* O som também na trilha linear (lente B): ligado, uma jogada toca; desligado, nada. */
  const jogadaLinear = async () => {
    const antes = await pag.evaluate(() => window.__notas);
    await clicar(pag, '#jt-pegar');
    await pag.waitForSelector('#jt-carta', { visible: true });
    const idVelha = await attr(pag, '#jt-carta', 'data-carta');
    await responderCerto(pag, PORID[idVelha]);
    await esperar('a vez voltou na trilha linear', () => pag.evaluate(() => { const b = document.querySelector('#jt-pegar'); const f = document.getElementById('modal-jogo-fim'); return (b && !b.disabled) || (f && f.classList.contains('aberto')); }), Boolean, 8000);
    return (await pag.evaluate(() => window.__notas)) - antes;
  };
  conf('na trilha linear, o botão do som segue ligado', await texto(pag, '#jt-som'), 'Som ligado');
  const notasLigado = await jogadaLinear();
  await clicar(pag, '#jt-som');
  const notasDesligado = await jogadaLinear();
  conf('na trilha linear, com o som ligado uma jogada toca (' + notasLigado + ' notas: o acerto e os passos); desligado, nada (' + notasDesligado + ')',
    [notasLigado > 2, notasDesligado, await texto(pag, '#jt-som')], [true, 0, 'Som desligado']);
  const velha = await partida(pag, AULA_VELHA);
  conf('a jogada andou pela regra de antes (o prêmio da carta) e a partida segue na versão 1', [velha.versao, velha.estado.modo, velha.estado.posicoes[ALUNO] >= 4 + 1],
    [1, undefined, true]);
  // ====================================================================
  secao('9. As figuras da carta na conferência (a tela Jogos da Biblioteca)');
  if (await aberto(pag, 'modal-jogo-trilha')) {
    await pausar(pag);
    await clicar(pag, '#jt-continuar-depois');
    await esperar('a Trilha fechou', () => aberto(pag, 'modal-jogo-trilha'), v => !v, 5000);
  }
  await pag.evaluate(() => { const b = document.querySelector('#modal-aula .fechar'); if (b) b.click(); });
  await esperar('a aula fechou', () => aberto(pag, 'modal-aula'), v => !v, 8000);
  await H.irParaAba(pag, 'biblioteca');
  await esperar('o atalho Jogos', () => existe(pag, '#bib-jogos-topo, #bib-abrir-jogos'), Boolean, 8000);
  await pag.evaluate(() => { const b = document.querySelector('#bib-jogos-topo, #bib-abrir-jogos'); b.click(); });
  await esperar('a janela abriu', () => existe(pag, '#modal-jogos.aberto .jg-baralho'), v => v === true, 8000);
  await clicar(pag, '#corpo-modal-jogos .jg-baralho[data-baralho="' + BAR.baralho.id + '"]');
  await esperar('as cartas', () => pag.evaluate(() => document.querySelectorAll('#corpo-modal-jogos .jg-carta').length), v => v > 0, 8000);
  const mt = await medirFigura(pag, '#corpo-modal-jogos .jg-carta[data-carta="fr-07"] .jg-figura');
  const mr = await medirFigura(pag, '#corpo-modal-jogos .jg-carta[data-carta="fr-06"] .jg-figura');
  prop('na conferência, o termômetro: ' + mt.altura + ' px (140 ou mais), 51 tracinhos, só a escala escrita (' + JSON.stringify(mt.textos) + ')',
    mt.altura >= 140 && mt.tracos === 51 && JSON.stringify(mt.textos) === JSON.stringify(['°C', '0', '10', '20', '30', '40', '50']) && !/\d/.test(mt.rotulo), '--envenenado-figura-entrega-resposta');
  conf('na conferência, o relógio: 140 px ou mais, 60 tracinhos, os 12 números, sem a hora escrita', [mr.altura >= 140, mr.tracos, mr.textos.join(','), /\d/.test(mr.rotulo)],
    [true, 60, '1,2,3,4,5,6,7,8,9,10,11,12', false]);
  conf('na conferência (e só nela), a legenda discreta com o valor da figura, para a professora conferir',
    [await texto(pag, '#corpo-modal-jogos .jg-carta[data-carta="fr-07"] .jg-figura-legenda'), await texto(pag, '#corpo-modal-jogos .jg-carta[data-carta="fr-06"] .jg-figura-legenda')],
    ['Figura: termômetro em 28 °C', 'Figura: relógio às 3h20']);
  await pag.evaluate(() => { const c = document.querySelector('#corpo-modal-jogos .jg-carta[data-carta="fr-07"]'); if (c) c.scrollIntoView(); });
  await print(pag, 'j4-8-conferencia-figuras');

  // ====================================================================
  secao('10. (J6) Jogo teste direto de Jogos (sem abrir aula) e peão N da Nath');
  const ajustesAntesTeste = JSON.stringify((await banco(pag)).ajustes);
  conf('dentro do baralho aparece o botão Testar este baralho', await existe(pag, '#jogos-testar-baralho'), true);
  await clicar(pag, '#jogos-testar-baralho');
  await esperar('o começar do teste abriu', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 5000);
  conf('a janela de começar abre em modo teste com o aviso e a Nath (N) ligada',
    [await texto(pag, '#titulo-modal-jogo-comecar'), await existe(pag, '#jogo-aviso-teste'), await texto(pag, '#jogo-comecar'), await texto(pag, '[data-quem="professora"] .jc-fig')],
    ['Jogo teste', true, 'Começar teste', 'N']);
  await semTransbordo(pag, '#modal-jogo-comecar .modal', 'o começar do modo teste a 1280 x 800');
  await clicar(pag, '#jogo-comecar');
  await esperar('a Trilha de teste abriu', () => aberto(pag, 'modal-jogo-trilha'), Boolean, 5000);
  /* O teste abre no visual lúdico, que é o mundo: ali o personagem leva o nome
   * escrito (a Nath é a coruja com "Nath"), no lugar da inicial do tabuleiro. */
  conf('a Trilha de teste mostra o selo Modo teste, o dado frontal e o peão da Nath com o nome dela',
    [await texto(pag, '#jt-badge-teste'), await attr(pag, '#jt-dado-giro', 'data-modo'),
     await pag.evaluate(() => Array.from(document.querySelectorAll('#jogo-trilha .jt-peao')).map(g => (g.querySelector('.jt-m-nome') || g).textContent.trim()).sort())],
    ['Modo teste', 'frontal', ['Nath', 'Teste']]);
  await clicar(pag, '#jt-rolar');
  await esperar('o dado do teste parou', () => existe(pag, '#jt-tirou'), Boolean, 5000);
  const faceTeste = await pag.evaluate(() => ({
    face: Number(document.querySelector('#jt-dado-giro').getAttribute('data-face')),
    pintas: document.querySelectorAll('#jt-dado-giro .jt-t-dado-pinta').length,
    modo: document.querySelector('#jt-dado-giro').getAttribute('data-modo')
  }));
  conf('no teste, o dado para frontal com o número exato de pintas', [faceTeste.modo, faceTeste.pintas === faceTeste.face && faceTeste.face >= 1 && faceTeste.face <= 6], ['frontal', true]);
  await pausar(pag);
  await clicar(pag, '#jt-encerrar');
  await esperar('o fim do teste abriu', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000);
  conf('o fim do teste não oferece Pôr no relato e tem Fechar e Testar de novo',
    [await existe(pag, '#jogo-fim-aviso-teste'), await existe(pag, '#jogo-fim-relato'), await existe(pag, '#jogo-fim-teste-fechar'), await existe(pag, '#jogo-fim-teste-novo')],
    [true, false, true, true]);
  await clicar(pag, '#jogo-fim-teste-fechar');
  await esperar('o fim do teste fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  const ajustesDepoisTeste = JSON.stringify((await banco(pag)).ajustes);
  const partidaTesteNoStorage = await pag.evaluate(() => localStorage.getItem('jogo-partida:__teste__'));
  conf('o modo teste não alterou nenhuma chave em db.ajustes nem deixou lixo no localStorage',
    [ajustesDepoisTeste === ajustesAntesTeste, partidaTesteNoStorage], [true, null]);
  // também pela lista de Jogos (botão Testar jogo no rodapé)
  await clicar(pag, '#jogos-voltar');
  await esperar('a lista de Jogos', () => existe(pag, '#jogos-testar'), Boolean, 5000);
  conf('na lista de Jogos, o botão Testar jogo está disponível', await texto(pag, '#jogos-testar'), 'Testar jogo');
  // prévia no modo teste: baralho com 0 aprovadas (para_conferir + 1 fora) permite começar e nunca grava
  const previaOk = await pag.evaluate(async () => {
    const d = await Store.carregar();
    const base = JSON.parse(JSON.stringify(d.ajustes['jogo:baralho:' + Object.keys(d.ajustes).find(k => k.indexOf('jogo:baralho:') === 0).slice('jogo:baralho:'.length)]));
    base.baralho.id = 'previa-zero';
    base.baralho.titulo = 'Baralho em prévia';
    base.cartas = base.cartas.slice(0, 4);
    d.ajustes['jogo:baralho:previa-zero'] = base;
    d.ajustes['jogo:aprovacao:previa-zero'] = Jogos.mudarAprovacao(base, null, { [base.cartas[0].id]: 'fora' });
    await Store.salvar(d);
    return JSON.stringify(d.ajustes);
  });
  await H.abrirApp(pag, amb.ORIGEM);
  await H.irParaAba(pag, 'biblioteca');
  await esperar('atalho Jogos (prévia)', () => existe(pag, '#bib-jogos-topo, #bib-abrir-jogos'), Boolean, 8000);
  await pag.evaluate(() => { const b = document.querySelector('#bib-jogos-topo, #bib-abrir-jogos'); b.click(); });
  await esperar('baralho em prévia na lista', () => existe(pag, '.jg-baralho[data-baralho="previa-zero"]'), Boolean, 8000);
  await clicar(pag, '.jg-baralho[data-baralho="previa-zero"]');
  await esperar('botão testar prévia', () => existe(pag, '#jogos-testar-baralho'), Boolean, 5000);
  await clicar(pag, '#jogos-testar-baralho');
  await esperar('começar prévia abriu', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 5000);
  const btnPreviaHabilitado = await pag.$eval('#jogo-comecar', b => !b.disabled);
  await clicar(pag, '#jogo-comecar');
  await esperar('Trilha em prévia abriu', () => aberto(pag, 'modal-jogo-trilha'), Boolean, 5000);
  const cartasPrevia = await texto(pag, '#jt-monte-conta');
  await pausar(pag);
  await clicar(pag, '#jt-continuar-depois');
  await esperar('Trilha prévia fechou', () => aberto(pag, 'modal-jogo-trilha'), v => !v, 5000);
  const previaDepois = JSON.stringify((await banco(pag)).ajustes);
  conf('modo teste em prévia (0 aprovadas, 1 fora) libera Começar, exclui a fora (3 cartas) e não altera db.ajustes',
    [btnPreviaHabilitado, cartasPrevia, previaDepois === previaOk], [true, '3 cartas no monte', true]);
  // exclusão de aluno em cascata NÃO apaga o boneco salvo da Nath (jogo:avatar:professora)
  const profSobrevive = await pag.evaluate(async () => {
    const d = await Store.carregar();
    d.alunos.push({ id: 'a-temp', nome: 'Temp Teste', ativo: true, precos: [] });
    d.ajustes['jogo:avatar:professora'] = Jogos.mudarAvatar(null, { boneco: Jogos.sortearBoneco('nath-j6') }, new Date());
    d.ajustes['jogo:avatar:a-temp'] = Jogos.mudarAvatar(null, { boneco: Jogos.sortearBoneco('temp-j6') }, new Date());
    await Store.salvar(d);
    const novo = await Store.excluirAlunoEmCascata(d, 'a-temp');
    return { temProf: !!novo.ajustes['jogo:avatar:professora'], temTemp: !!novo.ajustes['jogo:avatar:a-temp'] };
  });
  conf('excluir um aluno em cascata apaga o boneco do aluno e preserva o boneco da Nath (jogo:avatar:professora)',
    profSobrevive, { temProf: true, temTemp: false });
  conf('nenhum erro de página', pag.errosDePagina, []);
  if (MODO) conf('o veneno ' + MODO + ' foi visto', vistos.indexOf(MODO) >= 0, true);
})().then(() => H.fim(amb)(), e => H.fim(amb)(e));
