/* testa_jogos_j5_navegador.js (módulo de jogos, J5: as figurinhas por
 * assunto, o álbum, a ajuda entre jogadores e a casa de duelo)
 *
 * De ponta a ponta no navegador, sem nuvem, com a aluna SINTÉTICA Ana Teste
 * (5º ano) e um baralho sintético de 18 cartas aprovado, com três assuntos.
 * O histórico de antes já tem 3 cartas de Frações certas (a figurinha
 * conquistada, uma delas no formato de antes do J5) e 2 de Horas e minutos.
 *
 *   1. a janela de começar mostra o álbum ("1 de 3 figurinhas", "Álbum de
 *      Ana"); o álbum abre com a de Frações conquistada (com a data) e as
 *      outras em silhueta, com "faltam N cartas"; o transbordo do álbum nos
 *      três visuais, a 1280 x 800, 800 x 1280, 360, 390 e 412 px, com a letra
 *      a 100% e 130%;
 *   2. uma partida com 2 alunos (a Ana e o Convidado): o tabuleiro tem a casa
 *      de duelo e a legenda dela; a Ana erra uma carta pela tela, a carta
 *      volta para o Convidado com o selo da ajuda, ele acerta, e os dois andam
 *      1 casa a mais (o cartão "Ajuda!" da maquete j4-6);
 *   3. o duelo: a tela dividida, o lado de cima virado para o outro lado; a
 *      resposta da Ana fica escondida ("Respondido. Aguardando o outro lado.")
 *      e continua escondida depois de fechar e abrir a partida; o Convidado
 *      responde, as duas aparecem juntas, e cada acerto anda 1 (ninguém volta);
 *   4. o fim: "Figurinha nova!" (Horas e minutos), curta e pulável, com o
 *      álbum que já a mostra; o transbordo do fim nos três visuais e nos
 *      cinco tamanhos, com letra a 100% e 130%; Pôr no relato grava o
 *      histórico, e a figurinha fica no álbum pela ficha do aluno;
 *   5. o álbum no celular, só para ver, pela ficha do aluno.
 *
 * Veneno (a prova TEM de ver o defeito, e passa dizendo que viu):
 *   --envenenado-resposta-a-vista  o lado de quem já respondeu no duelo mostra
 *                                  a resposta dada (app.js).
 *
 * Opções: --prints <pasta> guarda os prints (dados fictícios). Porta 9193.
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
  '--envenenado-resposta-a-vista': [['app', "resposta = el('p', { class: 'jt-escondida' }, [iconeDoJogo('cadeado'), 'Sua resposta está guardada e escondida. As duas aparecem juntas quando o outro lado responder.']);",
    "resposta = el('p', { class: 'jt-escondida' }, [iconeDoJogo('cadeado'), 'Você respondeu ' + resp.texto + '.']);"]]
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
const amb = H.criarAmbiente(9193, 'nath_jogos_j5', trocas);

/* ---------- os dados: a Ana, um baralho de três assuntos e o histórico de antes ---------- */
function baralhoJ5() {
  const d = S.baralhoAna();
  d.baralho.id = 'ana-j5';
  d.baralho.titulo = 'Frações, horas e multiplicação';
  d.baralho.assuntos = ['Frações', 'Horas e minutos', 'Multiplicação'];
  d.cartas.push(S.carta('h-1', 'Horas e minutos', 'vf', { comando: 'Verdadeiro ou falso?', enunciado: 'Uma hora tem 60 minutos.', resposta: true }));
  d.cartas.push(S.carta('h-2', 'Horas e minutos', 'vf', { comando: 'Verdadeiro ou falso?', enunciado: 'Meia hora tem 20 minutos.', resposta: false }));
  for (let i = 1; i <= 6; i++) {
    const a = 2 + i, b = 3 + (i % 4);
    d.cartas.push(S.carta('mu-' + i, 'Multiplicação', i % 2 ? 'alternativas' : 'vf', i % 2 ?
      { comando: 'Escolha', enunciado: 'Quanto é ' + a + ' x ' + b + '?', alternativas: [String(a * b), String(a * b + 1), String(a * b - 2)], certa: 0 } :
      { comando: 'Verdadeiro ou falso?', enunciado: a + ' x ' + b + ' é ' + (a * b) + '.', resposta: true }));
  }
  return d;
}
const BAR = baralhoJ5();
const PORID = Object.fromEntries(BAR.cartas.map(c => [c.id, c]));
const ALUNO = 'ana', AULA = 'aula-ana';
const HIST0 = {
  // Frações: 3 certas (uma no formato de antes do J5, sem "acertou")
  'ana-j5/fr-01': { vezes: 2, ultima: '03/11/2026', resultado: 'certo', acertou: '03/11/2026' },
  'ana-j5/fr-02': { vezes: 1, ultima: '05/11/2026', resultado: 'certo', acertou: '05/11/2026' },
  'ana-j5/fr-04': { vezes: 1, ultima: '10/11/2026', resultado: 'certo' },
  // Horas e minutos: 2 certas (falta 1)
  'ana-j5/fr-06': { vezes: 1, ultima: '12/11/2026', resultado: 'certo', acertou: '12/11/2026' },
  'ana-j5/fr-07': { vezes: 1, ultima: '12/11/2026', resultado: 'certo', acertou: '12/11/2026' },
  _partidas: ['p:antes']
};

/* ---------- ajudas (as mesmas das provas do J3 e do J4) ---------- */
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
  await pausa(500);   // a entrada (até 480 ms) termina antes do print
  fs.mkdirSync(PRINTS, { recursive: true });
  await pag.screenshot({ path: path.join(PRINTS, nome + '.png') });
}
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
async function letra(pag, escala) {
  await pag.evaluate(e => {
    let s = document.getElementById('prova-letra');
    if (!s) { s = document.createElement('style'); s.id = 'prova-letra'; document.head.appendChild(s); }
    s.textContent = e === 1 ? '' : 'html { font-size: ' + Math.round(e * 100) + '%; }';
  }, escala);
  await pausa(120);
}
const TAMANHOS = [[1280, 800], [800, 1280], [360, 740], [390, 844], [412, 915]];
async function transbordoEm(pag, raiz, nome, tamanhos) {
  for (const [l, a] of tamanhos) {
    for (const esc of [1, 1.3]) {
      await pag.setViewport({ width: l, height: a, hasTouch: true });
      await letra(pag, esc);
      await pausa(300);
      await semTransbordo(pag, raiz, nome + ' a ' + l + ' x ' + a + ', letra ' + Math.round(esc * 100) + '%');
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
const trilhaPronta = pag => esperar('a Trilha abriu', () => pag.evaluate(() => {
  const t = document.getElementById('modal-jogo-trilha');
  return t.classList.contains('aberto') && !!document.querySelector('#jogo-trilha .jt-tabuleiro');
}), Boolean, 8000);
async function pausar(pag) {
  if (await existe(pag, '#jt-carta, #jt-duelo')) await pag.evaluate(() => history.back());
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
const vezPronta = (pag, ms) => esperar('a vez seguinte', () => pag.evaluate(() => {
  const f = document.getElementById('modal-jogo-fim');
  if (f && f.classList.contains('aberto')) return 'fim';
  const b = document.querySelector('#jt-rolar');
  return b && !b.disabled ? 'vez' : null;
}), Boolean, ms || 10000);
/* A vez de `quem`, com o dado que leva a uma casa de assunto `assunto` (o
 * índice da cor) a 2 casas, e a carta `carta` na frente do monte (ou da fila
 * de volta, já na hora). Escrito no estado guardado, que a tela relê. */
function vezNaCasa(quem, assunto, carta, comoVolta) {
  return "const e = p.estado; const q = '" + quem + "'; const alvo = e.circuito.findIndex((c, i) => i >= 3 && i < 22 && c.tipo === 'assunto' && c.assunto === " + assunto + ");" +
    " e.vez = e.jogadores.findIndex(j => j.id === q); e.posicoes[q] = alvo - 2;" +
    " e.dado = { valor: 2, jogadorId: q, de: alvo - 2, destino: alvo, tipo: 'assunto', casa: alvo }; e.aberta = null;" +
    (comoVolta ? " e.voltam = [{ cartaId: '" + carta + "', naRodada: 0 }];" : " e.voltam = []; e.monte = ['" + carta + "'].concat(e.monte.filter(x => x !== '" + carta + "'));");
}

(async function () {
  secao('0. A prova se confere');
  conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
  Object.keys(VENENOS).forEach(m => VENENOS[m].forEach(([qual, de]) => conf('a âncora de ' + m + ' aparece uma vez só (' + qual + ')', FONTES[qual][1].split(de).length - 1, 1)));
  if (MODO) conf('o arquivo servido é o envenenado', Object.keys(trocas).length > 0, true);
  const Jogos = require(path.join(H.RAIZ, 'jogos.js'));
  conf('o baralho de prova (18 cartas, três assuntos) passa no conferidor do app', [Jogos.conferirParaGravar(BAR).erros, BAR.cartas.length], [[], 18]);
  const f0 = Jogos.figurinhas(HIST0, [BAR]);
  conf('no motor, o histórico de antes dá 1 figurinha (Frações) de 3, e faltam 1 carta em Horas e 3 em Multiplicação',
    f0.lista.map(f => [f.assunto, f.ganha, f.faltam]), [['Frações', true, 0], ['Horas e minutos', false, 1], ['Multiplicação', false, 3]]);
  const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
  conf('esta prova, o motor e o bloco do J5 no styles.css não têm travessão',
    [TRAV.test(ler('_teste/testa_jogos_j5_navegador.js')), TRAV.test(ler('jogos.js')), TRAV.test(ler('styles.css').split('jogos (J5)')[1] || 'x')], [false, false, false]);

  await amb.subir();
  const pag = await amb.pagina();
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async (bar, aluno, aula, hist) => {
    const d = await Store.carregar();
    const hoje = Core.hojeIso();
    d.alunos = [{ id: aluno, nome: 'Ana Teste', anoEscolar: '05', ativo: true, precos: [] }];
    d.series = [];
    d.aulas = [{ id: aula, alunoId: aluno, data: hoje, hora: '09:00', duracaoMin: 60, status: 'realizada', cobravel: true, notaTexto: 'Relato que já estava.', notaPrivada: '', anexos: [] }];
    d.resumos = [];
    d.ajustes = d.ajustes || {};
    d.ajustes['jogo:baralho:' + bar.baralho.id] = bar;
    const todas = {};
    bar.cartas.forEach(c => { todas[c.id] = 'aprovada'; });
    d.ajustes['jogo:aprovacao:' + bar.baralho.id] = Jogos.mudarAprovacao(bar, null, todas, '2026-11-16T10:00:00.000Z');
    d.ajustes['jogo:historico:' + aluno] = hist;
    await Store.salvar(d);
  }, BAR, ALUNO, AULA, HIST0);
  await H.abrirApp(pag, amb.ORIGEM);

  // ====================================================================
  secao('1. O álbum pela janela de começar');
  conf('a aula da Ana abriu', await abrirAula(pag, AULA), true);
  await clicar(pag, '#aula-jogar-botao');
  conf('a janela de começar abriu', (await esperar('o começar', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 8000)).ok, true);
  conf('a janela de começar mostra as figurinhas e o botão "Álbum de Ana"', [await texto(pag, '#jogo-album-sub'), await texto(pag, '#jogo-album')], ['1 de 3 figurinhas', 'Álbum de Ana']);
  await clicar(pag, '#jogo-album');
  conf('o álbum abriu por cima do começar', (await esperar('o álbum', () => aberto(pag, 'modal-jogo-album'), Boolean, 5000)).ok, true);
  const itens = await pag.evaluate(() => Array.from(document.querySelectorAll('#jogo-album-grade .jal-item')).map(li => [li.getAttribute('data-assunto'), li.getAttribute('data-estado'),
    Array.from(li.querySelector('.jal-texto').children).map(x => x.textContent.trim()).join(' | '), li.querySelector('svg.jg-fg') ? li.querySelector('svg.jg-fg').getAttribute('data-estado') : null]));
  conf('o álbum: o título, a conta, Frações conquistada com a data da 3ª carta (10/11; com 7 cartas no baralho, sem a dourada), as outras em silhueta com "faltam N cartas"',
    [await texto(pag, '#titulo-modal-jogo-album'), await texto(pag, '#jogo-album-conta'), itens],
    ['Álbum de Ana', '1 de 3 figurinhas', [['Frações', 'ganha', 'Frações | Ganhou em 10/11/2026', 'ganha'],
      ['Horas e minutos', 'falta', 'Horas e minutos | falta 1 carta', 'falta'], ['Multiplicação', 'falta', 'Multiplicação | faltam 3 cartas', 'falta']]]);
  const desenho = await pag.evaluate(() => {
    const g = document.querySelector('.jal-item[data-estado="ganha"] svg.jg-fg'), f = document.querySelector('.jal-item[data-estado="falta"] svg.jg-fg');
    const cor = s => getComputedStyle(s).fill;
    return { ganhaCor: cor(g.querySelector('.jg-fg-a0')), ganhaForma: g.querySelectorAll('.jg-fg-s0').length, falta: f.querySelectorAll('[class^="jg-fg-a"]').length,
      faltaCor: cor(f.querySelector('.jg-fg-sombra')), imagens: document.querySelectorAll('#modal-jogo-album image, #modal-jogo-album img').length };
  });
  conf('o desenho da figurinha é SVG do app: a conquistada na cor do assunto do circuito (lúdico, Frações: coral) com o símbolo; a silhueta sem cor; nenhuma imagem de fora',
    [desenho.ganhaCor, desenho.ganhaForma, desenho.falta, desenho.faltaCor !== desenho.ganhaCor, desenho.imagens], ['rgb(255, 122, 89)', 1, 0, true, 0]);
  await print(pag, 'j5-1-album-ludico');
  await clicar(pag, '#jogo-album-fechar');
  await esperar('o álbum fechou', () => aberto(pag, 'modal-jogo-album'), v => !v, 5000);
  for (const v of ['ludico', 'meio', 'sobrio']) {
    await clicar(pag, '#corpo-modal-jogo-comecar [data-visual="' + v + '"]');
    await pausa(300);
    await clicar(pag, '#jogo-album');
    await esperar('o álbum', () => aberto(pag, 'modal-jogo-album'), Boolean, 5000);
    conf('o álbum no visual ' + v, await attr(pag, '#modal-jogo-album', 'data-visual'), v);
    if (v !== 'ludico') await print(pag, 'j5-1-album-' + v);
    await transbordoEm(pag, '#modal-jogo-album .modal', 'o álbum (' + v + ')', TAMANHOS);
    await clicar(pag, '#jogo-album-fechar');
    await esperar('o álbum fechou', () => aberto(pag, 'modal-jogo-album'), v2 => !v2, 5000);
  }
  await clicar(pag, '#corpo-modal-jogo-comecar [data-visual="ludico"]');
  await pausa(300);

  // ====================================================================
  secao('2. A partida com dois alunos: a casa de duelo e a ajuda');
  await clicar(pag, '#corpo-modal-jogo-comecar [data-quem="convidado"]');
  await clicar(pag, '#jogo-comecar');
  conf('a Trilha abriu', (await trilhaPronta(pag)).ok, true);
  let p = await partida(pag);
  const duelos = p.estado.circuito.map((c, i) => c.tipo === 'duelo' ? i : -1).filter(i => i >= 0);
  conf('a partida com a Ana e o Convidado tem a casa de duelo (média: 2), a ajuda ligada, e o tabuleiro e a legenda mostram o duelo',
    [p.estado.jogadores.map(j => j.id), duelos, p.estado.duelo, p.estado.ajuda,
      await pag.evaluate(() => Array.from(document.querySelectorAll('#jogo-trilha .jt-casa[data-tipo="duelo"]')).map(c => Number(c.getAttribute('data-casa')))),
      await texto(pag, '#jt-legenda .jt-leg[data-tipo="duelo"]')],
    [[ALUNO, 'convidado'], Jogos.DUELOS_DO_TAMANHO.media, true, true, Jogos.DUELOS_DO_TAMANHO.media, 'duelo: os dois respondem']);
  // a Ana erra a fr-10 (Frações, verdadeiro ou falso) pela tela
  await mexerNaPartida(pag, vezNaCasa(ALUNO, 0, 'fr-10', false));
  await clicar(pag, '#jt-abrir-carta');
  await pag.waitForSelector('#jt-carta', { visible: true, timeout: 5000 });
  conf('a carta da Ana é a fr-10, sem selo de ajuda', [await attr(pag, '#jt-carta', 'data-carta'), await existe(pag, '#jt-selo-ajuda')], ['fr-10', false]);
  await clicar(pag, '#jt-falso');
  await clicar(pag, '#jt-continuar');
  await vezPronta(pag);
  p = await partida(pag);
  conf('a Ana errou: ficou na casa, a carta volta e guarda quem errou; a vez é do Convidado', [p.estado.ajudas['fr-10'], p.estado.jogadores[p.estado.vez].id], [ALUNO, 'convidado']);
  // a carta volta para o Convidado (a primeira reaparição para outro jogador)
  await mexerNaPartida(pag, vezNaCasa('convidado', 0, 'fr-10', true) + " e.ajudas = { 'fr-10': '" + ALUNO + "' }; e.posicoes['" + ALUNO + "'] = 12;");
  const antesAjuda = (await partida(pag)).estado;
  await clicar(pag, '#jt-abrir-carta');
  await pag.waitForSelector('#jt-carta', { visible: true, timeout: 5000 });
  conf('a carta volta para o Convidado com o selo da ajuda, e vale a casa a mais', [await attr(pag, '#jt-carta', 'data-carta'), await texto(pag, '#jt-selo-ajuda'), await texto(pag, '#jt-premio')],
    ['fr-10', 'Ajuda: acertou, Ana anda 1 também', 'Vale 3 casas']);   // o dado 2 e a ajuda 1 (o ritmo, 02/12/2026: o acerto anda o dado)
  await print(pag, 'j5-2-carta-da-ajuda');
  await clicar(pag, '#jt-verdadeiro');
  const cartao = await esperar('o cartão da ajuda', () => pag.evaluate(() => { const c = document.querySelector('#jt-ajuda'); return c ? [c.querySelectorAll('.jt-ajuda-par .jg-fig').length,
    c.querySelector('.jt-festa-tit').textContent, c.querySelector('.jt-ajuda-texto').textContent, c.querySelector('.jt-mais').textContent] : null; }), Boolean, 3000);
  await print(pag, 'j5-3-ajuda');
  conf('o cartão "Ajuda!" (a maquete j4-6): os dois peões, quem errou, quem acertou e "+1 casa para os dois"', cartao.valor,
    [2, 'Ajuda!', 'Ana errou. Convidado acertou a mesma carta.', '+1 casa para os dois']);
  await vezPronta(pag);
  const depoisAjuda = (await partida(pag)).estado;
  conf('os dois andaram: o Convidado o dado e mais 1 (3), a Ana 1 fora da vez; o registro diz a ajuda',
    [depoisAjuda.posicoes.convidado - antesAjuda.posicoes.convidado, depoisAjuda.posicoes[ALUNO] - antesAjuda.posicoes[ALUNO], depoisAjuda.registros.slice(-1)[0].ajudou],
    [3, 1, ALUNO]);
  conf('o balão conta a ajuda', /^Ajuda! Ana errou, Convidado acertou a mesma carta: os dois andam 1 casa a mais\./.test(await texto(pag, '#jt-balao') || ''), true);

  // ====================================================================
  secao('3. O duelo: os dois respondem, cada um escondido do outro');
  const casaDuelo = duelos[0];
  await mexerNaPartida(pag, "const e = p.estado; e.vez = 0; e.posicoes = { '" + ALUNO + "': " + (casaDuelo - 3) + ", convidado: 15 }; e.aberta = null; e.voltam = [];" +
    " e.dado = { valor: 3, jogadorId: '" + ALUNO + "', de: " + (casaDuelo - 3) + ", destino: " + casaDuelo + ", tipo: 'duelo', casa: " + casaDuelo + " };" +
    " e.monte = ['h-1'].concat(e.monte.filter(x => x !== 'h-1'));");
  conf('o dado parou no duelo: "Abrir o duelo"', [await texto(pag, '#jt-abrir-carta'), await attr(pag, '#jt-abrir-carta', 'data-casa')], ['Abrir o duelo', 'duelo']);
  await clicar(pag, '#jt-abrir-carta');
  await pag.waitForSelector('#jt-duelo', { visible: true, timeout: 5000 });
  const lados = await pag.evaluate(() => Array.from(document.querySelectorAll('#jt-duelo .jt-metade')).map(m => [m.getAttribute('data-duelista'), m.classList.contains('jt-virada'),
    getComputedStyle(m).transform !== 'none', m.querySelector('.jt-duelo-comando').textContent]));
  conf('a tela dividida: o Convidado em cima, virado para o outro lado da mesa; a Ana embaixo; a mesma carta (h-1) nos dois',
    [await attr(pag, '#jt-duelo', 'data-carta'), lados], ['h-1', [['convidado', true, true, 'Verdadeiro ou falso?'], [ALUNO, false, false, 'Verdadeiro ou falso?']]]);
  await print(pag, 'j5-4-duelo');
  for (const [l, a] of [[1280, 800], [800, 1280]]) {
    await pag.setViewport({ width: l, height: a, hasTouch: true });
    await pausa(300);
    await semTransbordo(pag, '#jt-duelo', 'o duelo a ' + l + ' x ' + a);
    const cabe = await pag.evaluate(() => Array.from(document.querySelectorAll('#jt-duelo .jt-metade')).every(m => m.scrollHeight <= m.clientHeight + 1));
    conf('o duelo a ' + l + ' x ' + a + ': cada lado cabe sem rolar', cabe, true);
  }
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await pausa(300);
  await clicar(pag, '#jt-duelo .jt-metade[data-duelista="' + ALUNO + '"] #jt-d1-verdadeiro');
  await pag.waitForSelector('.jt-metade[data-duelista="' + ALUNO + '"] .jt-guardado', { visible: true, timeout: 3000 });
  const escondida = async () => pag.evaluate(a => {
    const d = document.querySelector('#jt-duelo');
    const meu = d.querySelector('.jt-metade[data-duelista="' + a + '"]'), outro = d.querySelector('.jt-metade[data-duelista="convidado"]');
    return { guardado: (meu.querySelector('.jt-guardado') || {}).textContent || null, semBotao: !meu.querySelector('.jt-alt, button'), texto: meu.querySelector('.jt-metade-resposta').textContent,
      outroResponde: !!outro.querySelector('#jt-d2-verdadeiro'), revela: !!d.querySelector('.jt-duelo-resposta') };
  }, ALUNO);
  const e1 = await escondida();
  prop('a Ana respondeu: o lado dela diz "Respondido. Aguardando o outro lado.", sem botão e sem a resposta à vista; o Convidado ainda responde',
    e1.guardado === 'Respondido. Aguardando o outro lado.' && e1.semBotao && !/verdadeiro/i.test(e1.texto) && e1.outroResponde && !e1.revela, '--envenenado-resposta-a-vista');
  await print(pag, 'j5-5-duelo-escondido');
  // fechar e abrir a partida no meio do duelo: a resposta da Ana continua guardada e escondida
  await mexerNaPartida(pag, '');
  await pag.waitForSelector('#jt-duelo', { visible: true, timeout: 5000 });
  const e2 = await escondida();
  prop('fechada e aberta no meio do duelo, a resposta da Ana continua guardada e escondida', e2.guardado === 'Respondido. Aguardando o outro lado.' && !/verdadeiro/i.test(e2.texto) && e2.outroResponde,
    '--envenenado-resposta-a-vista');
  const antesDuelo = (await partida(pag)).estado;
  await clicar(pag, '#jt-duelo .jt-metade[data-duelista="convidado"] #jt-d2-falso');
  await pag.waitForSelector('#jt-duelo-continuar', { visible: true, timeout: 3000 });
  const revela = await pag.evaluate(() => Array.from(document.querySelectorAll('#jt-duelo .jt-duelo-resposta')).map(r => [r.getAttribute('data-duelista'), r.getAttribute('data-resultado'),
    r.querySelector('.jt-duelo-disse').textContent, r.querySelector('.jt-duelo-chip').textContent]));
  conf('os dois responderam: as duas respostas aparecem juntas, com quem acertou e quem ainda não', revela,
    [[ALUNO, 'certo', 'Ana disse verdadeiro', 'acertou, anda 1'], ['convidado', 'errado', 'Convidado disse falso', 'ainda não']]);
  await print(pag, 'j5-6-duelo-revela');
  await clicar(pag, '#jt-duelo-continuar');
  const fimDuelo = await esperar('o cartão do duelo', () => pag.evaluate(() => Array.from(document.querySelectorAll('#jt-duelo-fim .jt-duelo-linha')).map(l => [l.getAttribute('data-duelista'),
    l.querySelector('.jt-duelo-chip').textContent])), v => v && v.length === 2, 3000);
  conf('o painel mostra o duelo: a Ana +1, o Convidado ainda não', fimDuelo.valor, [[ALUNO, '+1'], ['convidado', 'ainda não']]);
  await vezPronta(pag);
  const depoisDuelo = (await partida(pag)).estado;
  conf('o duelo: a Ana chegou à casa (3) e o acerto anda 1; o Convidado errou e ficou; ninguém voltou; a carta volta (alguém errou)',
    [depoisDuelo.posicoes[ALUNO] - antesDuelo.posicoes[ALUNO], depoisDuelo.posicoes.convidado - antesDuelo.posicoes.convidado, depoisDuelo.voltam.map(v => v.cartaId),
      depoisDuelo.registros.slice(-2).map(r => [r.jogadorId, r.resultado, r.duelo])],
    [4, 0, ['h-1'], [[ALUNO, 'certo', true], ['convidado', 'errado', true]]]);
  conf('o balão conta o duelo', /^Duelo: Ana acertou e anda 1; Convidado, ainda não\./.test(await texto(pag, '#jt-balao') || ''), true);
  conf('a partida guardada não leva mais as respostas escondidas do duelo', (await partida(pag)).duelo, null);

  // ====================================================================
  secao('4. O fim: a figurinha nova, curta e pulável');
  await pausar(pag);
  await clicar(pag, '#jt-encerrar');
  await esperar('o resultado abriu', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000);
  conf('o fim mostra "Figurinha nova!" de Horas e minutos (a 3ª carta certa veio no duelo)', [await texto(pag, '#jogo-fim-figurinha-tit'), await texto(pag, '#jogo-fim-figurinha .jf-fg-nomes'),
    await attr(pag, '#jogo-fim-figurinha svg.jg-fg', 'data-estado')], ['Figurinha nova!', 'Horas e minutos', 'ganha']);
  await print(pag, 'j5-7-fim-figurinha');
  await clicar(pag, '#jogo-fim-album');
  await esperar('o álbum', () => aberto(pag, 'modal-jogo-album'), Boolean, 5000);
  conf('o álbum aberto do fim já mostra a nova (antes de gravar), com a data de hoje', [await texto(pag, '#jogo-album-conta'),
    await attr(pag, '.jal-item[data-assunto="Horas e minutos"]', 'data-estado'), /Ganhou em \d{2}\/\d{2}\/\d{4}/.test(await texto(pag, '.jal-item[data-assunto="Horas e minutos"] .jal-data') || '')],
    ['2 de 3 figurinhas', 'ganha', true]);
  await clicar(pag, '#jogo-album-fechar');
  await esperar('o álbum fechou', () => aberto(pag, 'modal-jogo-album'), v => !v, 5000);
  await clicar(pag, '#jogo-fim-figurinha-pular');
  conf('Pular recolhe a figurinha, e o resto do fim fica', [await existe(pag, '#jogo-fim-figurinha'), await existe(pag, '#jogo-fim-texto')], [false, true]);
  // o fim nos três visuais: fechar, mudar o visual da partida guardada e abrir de novo pelo Ver o resultado
  for (const v of ['ludico', 'meio', 'sobrio']) {
    await pag.evaluate(() => { const b = document.querySelector('#modal-jogo-fim .fechar'); if (b) b.click(); });
    await esperar('o fim fechou', () => aberto(pag, 'modal-jogo-fim'), x => !x, 5000);
    await pag.evaluate((a, vis) => { const pp = JSON.parse(localStorage.getItem('jogo-partida:' + a)); pp.visual = vis; localStorage.setItem('jogo-partida:' + a, JSON.stringify(pp)); }, AULA, v);
    await clicar(pag, '#aula-jogar-botao');
    await esperar('o fim abriu', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000);
    conf('o fim no visual ' + v + ', com a figurinha de novo', [await attr(pag, '#modal-jogo-fim', 'data-visual'), await existe(pag, '#jogo-fim-figurinha')], [v, true]);
    if (v !== 'ludico') await print(pag, 'j5-7-fim-' + v);
    await transbordoEm(pag, '#modal-jogo-fim .modal', 'o fim (' + v + ')', TAMANHOS);
  }
  const textoDoFim = await pag.$eval('#jogo-fim-texto', e => e.value);
  await clicar(pag, '#jogo-fim-relato');
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  const noRelato = await esperar('o relato no banco', async () => (await banco(pag)).aulas.find(a => a.id === AULA).notaTexto, v => v === 'Relato que já estava.\n\n' + textoDoFim, 6000);
  conf('o texto do fim entrou no relato', noRelato.ok, true);
  const hist = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  const ajustes = Object.keys((await banco(pag)).ajustes);
  conf('o histórico gravou a h-1 (Horas e minutos) com a data do primeiro acerto, e nenhuma chave nova (só baralho, aprovação e histórico)',
    [hist['ana-j5/h-1'] && hist['ana-j5/h-1'].resultado, !!(hist['ana-j5/h-1'] && /^\d{2}\/\d{2}\/\d{4}$/.test(hist['ana-j5/h-1'].acertou)), hist['ana-j5/fr-04'].resultado,
      ajustes.filter(k => /^jogo:/.test(k)).sort()],
    ['certo', true, 'certo', ['jogo:aprovacao:ana-j5', 'jogo:avatar:ana', 'jogo:baralho:ana-j5', 'jogo:historico:ana'].filter(k => ajustes.indexOf(k) >= 0)]);
  conf('e nenhuma chave de figurinha ou de álbum foi criada', ajustes.filter(k => /figurinha|album|álbum/i.test(k)), []);

  // ====================================================================
  secao('5. O álbum pela ficha do aluno, no tablet e no celular');
  await pag.evaluate(() => { const b = document.querySelector('#modal-aula .fechar'); if (b) b.click(); });
  await esperar('a aula fechou', () => aberto(pag, 'modal-aula'), v => !v, 8000);
  await H.irParaAba(pag, 'alunos');
  await clicar(pag, '#lista-alunos .item-lista[data-aluno="' + ALUNO + '"]');
  await pag.waitForSelector('#jal-secao', { visible: true, timeout: 8000 });
  conf('a ficha da Ana tem as figurinhas do jogo e o botão do álbum', [await texto(pag, '#jal-secao .ajuda'), await texto(pag, '#jal-abrir')], ['2 de 3 figurinhas', 'Álbum de Ana']);
  await clicar(pag, '#jal-abrir');
  await esperar('o álbum', () => aberto(pag, 'modal-jogo-album'), Boolean, 5000);
  conf('pela ficha, o álbum mostra as duas conquistadas e a silhueta', await pag.evaluate(() => Array.from(document.querySelectorAll('#jogo-album-grade .jal-item')).map(li => li.getAttribute('data-estado'))),
    ['ganha', 'ganha', 'falta']);
  await print(pag, 'j5-8-album-pela-ficha');
  await clicar(pag, '#jogo-album-fechar');
  // o celular: só para ver
  const cel = await amb.pagina();
  if (!Array.isArray(cel.errosDePagina)) { cel.errosDePagina = []; cel.on('pageerror', e => cel.errosDePagina.push(e.message)); }
  await cel.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true });
  await H.abrirApp(cel, amb.ORIGEM);
  conf('o celular abriu no modo celular', await cel.evaluate(() => document.body.classList.contains('modo-celular')), true);
  await clicar(cel, '#cel-abas .cel-aba[data-cel="alunos"]');
  await clicar(cel, '#cel-alunos-lista .cel-aluno-item[data-aluno="' + ALUNO + '"]');
  await cel.waitForSelector('#cel-jal-secao', { visible: true, timeout: 8000 });
  await clicar(cel, '#cel-jal-abrir');
  await esperar('o álbum no celular', () => aberto(cel, 'modal-jogo-album'), Boolean, 5000);
  conf('no celular, o álbum abre só para ver: a conta, as três figurinhas e nenhum botão além dos de fechar', [await texto(cel, '#jogo-album-conta'),
    await cel.evaluate(() => document.querySelectorAll('#jogo-album-grade .jal-item').length),
    await cel.evaluate(() => Array.from(document.querySelectorAll('#modal-jogo-album button')).map(b => b.id || b.className).sort())], ['2 de 3 figurinhas', 3, ['fechar', 'jogo-album-fechar']]);
  await print(cel, 'j5-9-album-celular');
  for (const [l, a] of [[360, 740], [390, 844], [412, 915]]) {
    for (const esc of [1, 1.3]) {
      await cel.setViewport({ width: l, height: a, hasTouch: true, isMobile: true });
      await letra(cel, esc);
      await pausa(300);
      await semTransbordo(cel, '#modal-jogo-album .modal', 'o álbum no celular a ' + l + ' x ' + a + ', letra ' + Math.round(esc * 100) + '%');
    }
  }
  conf('nenhum erro de página', [pag.errosDePagina, cel.errosDePagina], [[], []]);
  if (MODO) conf('o veneno ' + MODO + ' foi visto', vistos.indexOf(MODO) >= 0, true);
})().then(() => H.fim(amb)(), e => H.fim(amb)(e));
