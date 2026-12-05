/* testa_trilha_surpresa_navegador.js (a carta-surpresa da Trilha, 03/12/2026)
 *
 * O pedido do dono: "Na abertura de baús, surpresas e presentes, eu queria uma carta com interrogação que ao virar mostra o
 * prêmio. Hoje está só no canto e quase não é visto." A prova, com a Ana Teste e a Nath (dados sintéticos):
 *   1. o baú (mundo, vez da Ana): a carta aparece no centro com o "?" e ESPERA o toque (não vira sozinha na hora), mas não espera
 *      para sempre; enquanto ela está aberta, o personagem está no baú e o Rolar fica desligado; o toque vira e mostra o prêmio
 *      do motor; o leitor de tela ouve o prêmio; outro toque fecha; só DEPOIS o personagem anda o que a surpresa deu; o balão
 *      (a linha de status das provas do J5) conta a surpresa;
 *   2. sem toque: a carta vira sozinha e fecha sozinha (a aula não para);
 *   3. a vez da professora: vira sozinha logo;
 *   4. menos movimento: nenhum giro (só opacidade) e o prêmio aparece igual;
 *   5. o toque que pula a caminhada mostra a carta já virada, sem segurar a vez;
 *   6. o do meio e o sóbrio têm a carta, com a pele deles; o descanso (sem surpresa) não tem carta;
 *   7. o som: desligado não toca; ligado, o virar toca;
 *   8. a surpresa da largada (mundo) e 9. a estrela da trilha de prêmios: a mesma ordem, carta e depois andar;
 *  8b. a carta bônus com pergunta (feedback da professora, 04/12/2026), no retrato do tablet: a carta vira e mostra "Carta bônus!",
 *      só depois abre a pergunta com o selo e "Vale mais 3 casas", e o acerto anda 3. Com PRINTS_BONUS=<pasta>, os dois prints.
 *
 * Veneno dos dois lados (a prova TEM de ver o defeito):
 *   --envenenado-carta-depois-de-andar   a carta só aparece depois de o personagem andar a surpresa (a causa fica invertida), no
 *                                        mundo e no tabuleiro do meio, no baú e na largada;
 *   --envenenado-estrela-depois-de-andar a mesma coisa na estrela da trilha de prêmios;
 *   --envenenado-ordem-com-menos-movimento com menos movimento o personagem já aparece na casa final antes da carta;
 *   --envenenado-carta-vira-na-hora      a carta vira sozinha sem esperar o toque da criança (sem antecipação);
 *   --envenenado-carta-espera-para-sempre a carta da criança nunca vira sozinha (a aula para);
 *   --envenenado-giro-com-menos-movimento o giro 3D continua com menos movimento;
 *   --envenenado-bonus-abre-antes-da-carta a pergunta da carta bônus abre com a carta-surpresa ainda no "?".
 * Porta 9196.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./_bib_navegador.js');
const S = require('./_jogos_sinteticos.js');
const Jogos = require(path.join(H.RAIZ, 'jogos.js'));
const { conf, secao, esperar, pausa } = H;

const ler = nome => fs.readFileSync(path.join(H.RAIZ, nome), 'utf8');
const APP = ler('app.js').replace(/\r\n/g, '\n');   // o mesmo no Windows (CRLF) e no CI (LF)
const VENENOS = {
  // o corte do mundo e o do tabuleiro do meio põem a carta no fim do caminho: ela vem depois de andar tudo (o prêmio continua certo)
  '--envenenado-carta-depois-de-andar': [['corte = temSurpresa ? caminho.length - passosDaSurpresa(lance) : -1;', 'corte = temSurpresa ? caminho.length : -1;'],
    ['corte = temSurpresa ? caminhoT.length - passosDaSurpresa(lance) : -1;', 'corte = temSurpresa ? caminhoT.length : -1;']],
  // a estrela da trilha de prêmios: a carta só depois de andar tudo
  '--envenenado-estrela-depois-de-andar': [['corte = sur ? Math.max(0, Math.min(passos.length, sur.casa - de)) : -1;', 'corte = sur ? passos.length : -1;']],
  // menos movimento: o personagem já aparece na casa final antes da carta
  '--envenenado-ordem-com-menos-movimento': [['posC[lance.jogadorId] = corte > 0 ? caminho[corte - 1].casa : lance.de;', 'posC[lance.jogadorId] = e.posicoes[lance.jogadorId];']],
  '--envenenado-carta-vira-na-hora': [['MOV_SURPRESA_CONVITE = 2200,', 'MOV_SURPRESA_CONVITE = 0,']],
  '--envenenado-carta-espera-para-sempre': [["        sp.timers.push(setTimeout(sp.virar, prof ? MOV_SURPRESA_CONVITE_PROF : MOV_SURPRESA_CONVITE));\n      }, reduzir",
    "        if (prof) sp.timers.push(setTimeout(sp.virar, MOV_SURPRESA_CONVITE_PROF));\n      }, reduzir"]],
  '--envenenado-giro-com-menos-movimento': [['var e = jogoTrilha.partida.estado, j = jogadorDaTrilha(op.jogadorId), reduzir = menosMovimento();', 'var e = jogoTrilha.partida.estado, j = jogadorDaTrilha(op.jogadorId), reduzir = false;']],
  // a carta bônus (04/12/2026): a pergunta abre junto com o lance, por cima da carta-surpresa ainda no "?"
  '--envenenado-bonus-abre-antes-da-carta': [["duelo ? 'duelo:' + e.aberta.cartaId : bonusEspera ? null :", "duelo ? 'duelo:' + e.aberta.cartaId : false ? null :"]]
};
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);
const trocas = {};
// o veneno precisa existir no app.js (senão a prova passaria sem ter envenenado nada)
const venenoAplicavel = !MODO || VENENOS[MODO].every(([de]) => APP.split(de).length === 2);
if (MODO) trocas['/app.js'] = VENENOS[MODO].reduce((t, [de, para]) => t.split(de).join(para), APP);
const vistos = [];
function prop(rotulo, ok, venenos) {
  if (MODO && [].concat(venenos || []).indexOf(MODO) >= 0) { if (!ok) vistos.push(MODO); return conf('VENENO visto: ' + rotulo + ', e quebrou', ok, false); }
  return conf(rotulo, ok, true);
}
const amb = H.criarAmbiente(9196, 'nath_trilha_surpresa', trocas);
const UA = 'Mozilla/5.0 (Linux; Android 14; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/* o baralho coerente da bancada do mundo (_jogos_sinteticos.js, baralhoDoMundo): a pergunta é do assunto da etiqueta; todas de
 * alternativas, com a certa na posição 0, que a prova escolhe */
function baralho() {
  const d = S.baralhoDoMundo();
  d.baralho.id = 'ana-surpresa';
  return d;
}
const BAR = baralho();
const AULA = 'aula-ana';
const aberto = (pag, id) => pag.evaluate(i => { const e = document.getElementById(i); return !!(e && e.classList.contains('aberto')); }, id);
const partida = pag => pag.evaluate(a => JSON.parse(localStorage.getItem('jogo-partida:' + a)), AULA);
async function clicar(pag, sel) { await pag.waitForSelector(sel, { visible: true, timeout: 8000 }); await pag.click(sel); }
const trilhaPronta = pag => esperar('a Trilha abriu', () => pag.evaluate(() => document.getElementById('modal-jogo-trilha').classList.contains('aberto') && !!document.querySelector('#jogo-trilha .jt-tabuleiro')), Boolean, 8000);

async function preparar(pag) {
  await pag.emulate({ userAgent: UA, viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: true, hasTouch: true, isLandscape: true } });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async (bar, aula) => {
    const d = await Store.carregar();
    d.alunos = [{ id: 'ana', nome: 'Ana Teste', anoEscolar: '05', ativo: true, precos: [] }];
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
  await esperar('a aula abriu', () => aberto(pag, 'modal-aula'), Boolean, 8000);
  await clicar(pag, '#aula-jogar-botao');
  await esperar('a janela de começar', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 8000);
  await clicar(pag, '#corpo-modal-jogo-comecar [data-quem="professora"]');
  await clicar(pag, '#jogo-comecar');
  await trilhaPronta(pag);
}
/* mexe na partida guardada: pausa, Continuar depois, troca, Continuar (o aviso do app que isso provoca fica escondido) */
async function mexer(pag, fn) {
  await clicar(pag, '#jt-pausar');
  await pag.waitForSelector('#jt-pausa', { visible: true, timeout: 5000 });
  await clicar(pag, '#jt-continuar-depois');
  await esperar('a Trilha fechou', () => aberto(pag, 'modal-jogo-trilha'), v => !v, 5000);
  await pag.evaluate((a, f) => { const p = JSON.parse(localStorage.getItem('jogo-partida:' + a)); (new Function('p', f))(p); localStorage.setItem('jogo-partida:' + a, JSON.stringify(p)); }, AULA, fn);
  await pausa(120);
  await clicar(pag, '#aula-jogar-botao');
  await trilhaPronta(pag);
  await pag.addStyleTag({ content: '#aviso { visibility: hidden !important; }' });
  await pausa(300);
}
/* `quem` na casa `de` com o dado parado em `valor`; `sorteios` escolhe a surpresa (semente fixa da prova) */
const comDado = (quem, de, valor, extra) => "var e = p.estado; e.semente = 'prova-surpresa'; e.escudos = {}; var q = '" + quem + "';" +
  " e.posicoes = q === 'ana' ? { ana: " + de + ", professora: 0 } : { ana: " + de + " + 6, professora: " + de + " };" +
  " e.vez = e.jogadores.findIndex(function (j) { return j.id === q; }); e.aberta = null;" +
  " var d = " + de + " + " + valor + "; e.dado = { valor: " + valor + ", jogadorId: q, de: " + de + ", destino: d, tipo: e.circuito[d % 28].tipo, casa: d % 28 };" + (extra || '');
const carta = pag => pag.evaluate(() => {
  const s = document.getElementById('jt-surpresa');
  if (!s) return null;
  const c = s.querySelector('.jt-sp-carta'), r = c.getBoundingClientRect(), mesa = (document.getElementById('jt-moldura') || document.getElementById('jt-mesa')).getBoundingClientRect();
  const giros = s.querySelectorAll('*').length ? Array.from(s.querySelectorAll('.jt-sp-carta, .jt-sp-giro, .jt-sp-verso, .jt-sp-frente')) : [];
  const anims = giros.concat([c]).reduce((t, n) => t.concat(n.getAnimations()), []);
  const temGiro = anims.some(a => a.effect && a.effect.getKeyframes && a.effect.getKeyframes().some(k => /rotateY|translate|scale|rotate/.test(k.transform || '')));
  return { fase: s.getAttribute('data-fase'), origem: s.getAttribute('data-origem'), tipo: s.getAttribute('data-tipo'), bloqueia: s.getAttribute('data-bloqueia'), virada: s.classList.contains('jt-sp-virada'),
    plano: s.classList.contains('jt-sp-plano'), frase: (s.querySelector('.jt-sp-frase') || {}).textContent || '', interroga: !!s.querySelector('.jt-sp-interroga'),
    dentro: r.left >= mesa.left - 1 && r.right <= mesa.right + 1 && r.top >= mesa.top - 1 && r.bottom <= mesa.bottom + 1,
    // a carta não cobre quem anda (a Ana é o peão 0): no máximo um quarto do personagem fica atrás dela
    cobreAna: (() => { const p = document.getElementById('jt-peao-0'); if (!p) return false; const q = p.getBoundingClientRect(); const w = Math.max(0, Math.min(q.right, r.right) - Math.max(q.left, r.left)), h = Math.max(0, Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top)); return w * h > 0.25 * q.width * q.height; })(),
    tamanho: Math.round(r.height), giro: temGiro, verso: getComputedStyle(s.querySelector('.jt-sp-verso')).backgroundImage,
    rolar: !!(document.querySelector('#jt-rolar') && !document.querySelector('#jt-rolar').disabled), anuncio: (document.getElementById('jt-anuncio-surpresa') || {}).textContent || '' };
});
const lugar = (pag, k) => pag.evaluate(i => { const n = document.getElementById('jt-peao-' + i); if (!n) return null; const r = n.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; }, k);
const numeros = pag => pag.evaluate(() => document.querySelectorAll('#jt-contagem .jt-num-passo').length);
const anda = (a, b) => !!(a && b && Math.hypot(b[0] - a[0], b[1] - a[1]) > 15);
const vezPronta = (pag, ms) => esperar('a vez seguinte', () => pag.evaluate(() => { const b = document.querySelector('#jt-rolar'); return !!(b && !b.disabled) && !document.querySelector('#jt-surpresa[data-bloqueia="sim"]'); }), Boolean, ms || 8000);
const tocar = pag => pag.mouse.click(640, 400);

(async function () {
  secao('0. A prova se confere');
  conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
  conf('o veneno pedido existe no app.js (uma vez só)', venenoAplicavel, true);
  await amb.subir();
  const pag = await amb.pagina();
  pag.on('dialog', d => d.accept().catch(() => null));
  await preparar(pag);
  /* o motor, para o prêmio esperado: o mesmo sorteio que a tela vai mostrar. Desde a carta bônus (04/12/2026) os pesos mudaram:
   * a prova procura a conta de sorteios que dá, no baú da casa 3, uma surpresa que anda (seções 1 a 7) e a que dá a carta bônus (10) */
  const sorteioQueDa = quer => pag.evaluate((f, q) => {
    for (let n = 0; n < 120; n++) {
      const p = JSON.parse(localStorage.getItem('jogo-partida:aula-ana'));
      (new Function('p', f.split('__N__').join(String(n))))(p);
      const s = Jogos.jogar(p.estado, { tipo: 'andar' }).lance.surpresas || [];
      if (q === 'anda' ? s.length === 1 && Jogos.ANDA_DA_SURPRESA[s[0]] > 0 : s[0] === 'vale3') return n;
    }
    return -1;
  }, comDado('ana', 1, 2, ' e.sorteios = __N__;'), quer);
  const N_ANDA = await sorteioQueDa('anda'), N_BONUS = await sorteioQueDa('bonus');
  const SORTEIO = ' e.sorteios = ' + N_ANDA + ';';
  const esperado = await pag.evaluate(f => { const p = JSON.parse(localStorage.getItem('jogo-partida:aula-ana')); (new Function('p', f))(p); return Jogos.jogar(p.estado, { tipo: 'andar' }).lance; },
    comDado('ana', 1, 2, SORTEIO));
  conf('o motor dá, no baú da casa 3, uma surpresa que anda (para ver o antes e o depois do passo; sorteio ' + N_ANDA + ') e, noutro sorteio, a carta bônus (' + N_BONUS + ')',
    esperado.surpresas.length === 1 && Jogos.ANDA_DA_SURPRESA[esperado.surpresas[0]] > 0 && N_BONUS >= 0, true);
  const FRASE = { avanca1: 'Avança 1 casa!', avanca2: 'Avança 2 casas!', mais_uma: 'Rola o dado de novo!', escudo: 'Ganhou um escudo!' }[esperado.surpresas[0]];

  secao('1. O baú, na vez da Ana: a carta espera o toque, vira, mostra o prêmio e só então ela anda');
  await clicar(pag, '#jt-som');
  await mexer(pag, comDado('ana', 1, 2, SORTEIO));
  const k = 0, antes = await lugar(pag, k);
  await clicar(pag, '#jt-andar');
  await esperar('a carta apareceu', () => carta(pag), Boolean, 5000);
  const notas0 = await pag.evaluate(() => window.__notas);   // o arpejo do baú tocou antes: daqui em diante, só o virar
  const noBau = await lugar(pag, k), numsNaCarta = await numeros(pag);
  await pausa(700);
  const c1 = await carta(pag);
  conf('a carta está por cima do mapa, sem cobrir a Ana, com o "?" e a origem (o baú)', [c1.dentro, c1.cobreAna, c1.interroga, c1.origem, c1.bloqueia, c1.tamanho > 300], [true, false, true, 'sorte', 'sim', true]);
  prop('a carta da criança espera o toque: 0,7 s depois de aparecer ainda mostra o "?" (' + c1.fase + ')', !c1.virada && c1.fase === 'convite', '--envenenado-carta-vira-na-hora');
  conf('com a carta aberta o Rolar fica desligado (ela segura a vez)', c1.rolar, false);
  conf('enquanto a carta está aberta, o personagem já andou do começo até o baú e está parado (' + JSON.stringify([antes, noBau]) + ')',
    !!(antes && noBau && Math.hypot(noBau[0] - antes[0], noBau[1] - antes[1]) > 20) &&
      !(await pag.evaluate(() => document.getElementById('jt-peao-0').getAnimations().some(a => a.playState === 'running' && a.effect.getKeyframes().some(q => q.transform !== undefined)))), true);
  if (!(await carta(pag)).virada) await tocar(pag);
  await esperar('a carta virou', () => carta(pag).then(c => c && c.fase === 'mostra'), Boolean, 3000);
  const c2 = await carta(pag);
  conf('um toque vira: o prêmio é o do motor (' + c2.frase + ')', [c2.virada, c2.frase], [true, FRASE]);
  prop('com a carta aberta, os números do caminho são só os do dado (' + numsNaCarta + '; o caminho inteiro tem ' + esperado.caminho.length + ')', numsNaCarta === 2, '--envenenado-carta-depois-de-andar');
  conf('o leitor de tela ouve o prêmio (' + c2.anuncio + ')', /^Surpresa! Ana/.test(c2.anuncio) && c2.anuncio.indexOf(FRASE) > 0, true);
  conf('com o som ligado, o virar toca', (await pag.evaluate(() => window.__notas)) - notas0 > 0, true);
  const aindaNoBau = await lugar(pag, k);
  await tocar(pag);
  await esperar('a carta fechou', () => carta(pag), v => !v, 3000);
  const r1 = await vezPronta(pag);
  const depois = await lugar(pag, k);
  prop('só depois de a carta fechar o personagem anda o que a surpresa deu (no baú ' + JSON.stringify(aindaNoBau) + ', depois ' + JSON.stringify(depois) + ')',
    !!(r1.ok && !anda(noBau, aindaNoBau) && anda(aindaNoBau, depois)), '--envenenado-carta-depois-de-andar');
  conf('o balão (a linha de status) conta a surpresa', /Sorte! Surpresa: Ana /.test(await pag.evaluate(() => document.getElementById('jt-balao').textContent)), true);

  secao('2. Sem toque: vira sozinha e fecha sozinha (a aula não para)');
  await mexer(pag, comDado('ana', 1, 2, SORTEIO));
  await clicar(pag, '#jt-andar');
  await esperar('a carta apareceu', () => carta(pag), Boolean, 5000);
  const t0 = Date.now();
  const virou = await esperar('a carta virou sozinha', () => carta(pag).then(c => !!(c && c.virada)), Boolean, 4500), tVirou = Date.now() - t0;
  const fechou = await esperar('a carta fechou sozinha', () => carta(pag), v => !v, 4000);
  const r2 = await vezPronta(pag, 6000);
  prop('sem toque, a carta espera mais de 1,8 s e vira sozinha antes de 3,4 s (' + tVirou + ' ms), fecha sozinha e a vez volta (' + (Date.now() - t0) + ' ms)',
    virou.ok && tVirou > 1800 && tVirou < 3400 && fechou.ok && r2.ok && Date.now() - t0 < 8500, ['--envenenado-carta-espera-para-sempre', '--envenenado-carta-vira-na-hora']);
  // a carta que não vira sozinha (o veneno) fica aberta: dois toques a fecham, para o resto da prova seguir
  for (let i = 0; i < 2 && (await carta(pag)); i++) { await tocar(pag); await pausa(600); }
  await vezPronta(pag, 6000);

  secao('3. A vez da professora: vira sozinha logo');
  await mexer(pag, comDado('professora', 10, 2, ''));
  await clicar(pag, '#jt-andar');
  await esperar('a carta apareceu', () => carta(pag), Boolean, 5000);
  const virouProf = await esperar('a carta da professora virou', () => carta(pag).then(c => !!(c && c.virada)), Boolean, 1500);
  const cp = await carta(pag), semToque = await pag.evaluate(() => !document.querySelector('#jt-surpresa .jt-sp-toque'));
  conf('na vez da professora a carta vira sozinha em menos de 1,5 s, sem "toque para virar"', [virouProf.ok, !!(cp && cp.frase), semToque], [true, true, true]);
  await vezPronta(pag, 6000);

  secao('4. Menos movimento: sem giro, o prêmio aparece igual');
  await pag.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await mexer(pag, comDado('ana', 1, 2, SORTEIO));
  await clicar(pag, '#jt-andar');
  await esperar('a carta apareceu', () => carta(pag), Boolean, 5000);
  const r0 = await carta(pag), noBauR = await lugar(pag, 0);
  await pausa(300);
  await tocar(pag);
  await pausa(40);
  const r3 = await carta(pag);
  prop('com menos movimento a carta não gira nem se desloca (só opacidade): ' + JSON.stringify([r0.giro, r3 && r3.giro, r0.plano]), !r0.giro && !(r3 && r3.giro) && r0.plano, '--envenenado-giro-com-menos-movimento');
  await esperar('virou', () => carta(pag).then(c => !!(c && c.virada)), Boolean, 2000);
  conf('com menos movimento o prêmio aparece igual', (await carta(pag)).frase, FRASE);
  await tocar(pag);
  await vezPronta(pag, 6000);
  const depoisR = await lugar(pag, 0);
  prop('com menos movimento a ordem é a mesma: com a carta aberta o personagem está no baú, e só depois na casa final (' + JSON.stringify([noBauR, depoisR]) + ')',
    anda(noBauR, depoisR), ['--envenenado-ordem-com-menos-movimento', '--envenenado-carta-depois-de-andar']);
  await pag.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);

  secao('5. O toque que pula a caminhada: a carta aparece já virada e não segura a vez');
  await mexer(pag, comDado('ana', 1, 2, SORTEIO));
  await clicar(pag, '#jt-andar');
  await pausa(200);
  await pag.mouse.click(30, 400);
  await pausa(100);
  const c5 = await carta(pag);
  conf('depois do pulo: carta virada, com o prêmio, que não segura a vez (o Rolar volta)', c5 && [c5.virada, c5.frase, c5.bloqueia, c5.rolar], [true, FRASE, 'nao', true]);
  await clicar(pag, '#jt-rolar');
  await pausa(150);
  const rolou = await esperar('o dado parou', () => pag.evaluate(() => !!document.querySelector('#jt-tirou')), Boolean, 5000);
  conf('o toque no Rolar fecha a carta e rola o dado (não é engolido)', [await carta(pag), rolou.ok], [null, true]);

  secao('6. O do meio e o sóbrio, com a pele deles; o descanso não tem carta');
  const peles = [];
  for (const v of ['meio', 'sobrio']) {
    await mexer(pag, comDado('ana', 1, 2, SORTEIO + " p.visual = '" + v + "';"));
    await clicar(pag, '#jt-andar');
    await esperar('a carta apareceu', () => carta(pag), Boolean, 5000);
    await pausa(450);   // a carta sai da casa da sorte em 320 ms: mede depois da entrada
    const cv = await carta(pag), noBauV = await lugar(pag, 0);
    peles.push(cv.verso);
    conf('no visual ' + v + ' a carta aparece no tabuleiro sem cobrir o peão da Ana', [cv.dentro, cv.cobreAna, cv.origem], [true, false, 'sorte']);
    await tocar(pag); await pausa(700); await tocar(pag);
    await vezPronta(pag, 6000);
    prop('no visual ' + v + ' o peão anda a surpresa só depois da carta (' + JSON.stringify([noBauV, await lugar(pag, 0)]) + ')', anda(noBauV, await lugar(pag, 0)), '--envenenado-carta-depois-de-andar');
  }
  conf('cada visual tem a pele dele (o verso muda de cor)', peles[0] !== peles[1], true);
  await mexer(pag, comDado('ana', 6, 3, " p.visual = 'ludico';"));
  conf('a casa 9 é o descanso', (await partida(pag)).estado.dado.tipo, 'descanso');
  await clicar(pag, '#jt-andar');
  await pausa(1800);
  conf('o descanso não tem surpresa e não tem carta', await carta(pag), null);
  await vezPronta(pag, 6000);

  secao('7. O som desligado não toca no virar');
  await clicar(pag, '#jt-som');
  conf('o som está desligado', await pag.$eval('#jt-som', b => b.getAttribute('aria-pressed')), 'false');
  await mexer(pag, comDado('ana', 1, 2, SORTEIO));
  const n0 = await pag.evaluate(() => window.__notas);
  await clicar(pag, '#jt-andar');
  await esperar('a carta apareceu', () => carta(pag), Boolean, 5000);
  await tocar(pag);
  await esperar('virou', () => carta(pag).then(c => !!(c && c.virada)), Boolean, 2000);
  conf('desligado, a carta vira em silêncio', (await pag.evaluate(() => window.__notas)) - n0, 0);
  await tocar(pag);
  await vezPronta(pag, 6000);

  secao('8. A surpresa da largada (mundo): a carta sai da largada e o personagem anda depois');
  await clicar(pag, '#jt-som');
  // o sorteio que dá, na passagem pela largada (Ana na 26, dado 3, acerto), uma surpresa que anda
  const largada = await pag.evaluate(f => {
    for (let n = 0; n < 40; n++) {
      const p = JSON.parse(localStorage.getItem('jogo-partida:aula-ana'));
      (new Function('p', f))(p); p.estado.sorteios = n;
      let x = Jogos.jogar(p.estado, { tipo: 'virar' }); x = Jogos.jogar(x, { tipo: 'responder', resultado: 'certo' });
      const s = x.lance.surpresas || [];
      if (s.length === 1 && Jogos.ANDA_DA_SURPRESA[s[0]] > 0) return { n: n, s: s[0] };
    }
    return null;
  }, comDado('ana', 26, 3, ''));
  conf('o motor dá, numa passagem pela largada, uma surpresa que anda (' + JSON.stringify(largada) + ')', !!largada, true);
  await mexer(pag, comDado('ana', 26, 3, ' e.sorteios = ' + (largada ? largada.n : 0) + ';'));
  await clicar(pag, '#jt-abrir-carta');
  await pag.waitForSelector('.jt-alt[data-original="0"]', { visible: true, timeout: 5000 });
  await pag.click('.jt-alt[data-original="0"]');
  await esperar('a carta apareceu', () => carta(pag), Boolean, 8000);
  const cl = await carta(pag), naLargada = await lugar(pag, 0);
  conf('a carta da largada diz de onde veio', cl.origem, 'largada');
  await tocar(pag); await esperar('virou', () => carta(pag).then(c => !!(c && c.fase === 'mostra')), Boolean, 3000); await tocar(pag);
  await vezPronta(pag, 8000);
  prop('na largada o personagem anda a surpresa só depois da carta (' + JSON.stringify([naLargada, await lugar(pag, 0)]) + ')', anda(naLargada, await lugar(pag, 0)), '--envenenado-carta-depois-de-andar');

  secao('8b. A carta bônus com pergunta (feedback da professora, 04/12/2026): a carta vira, mostra o prêmio, abre a pergunta, e o acerto anda 3');
  /* "Pode ter, por exemplo, uma carta do tipo 'se acertar, avance mais três casas'." No baú da casa 3, o sorteio que dá a carta bônus;
   * no retrato do tablet (800 x 1280), com os prints para a revisão quando PRINTS_BONUS diz a pasta. */
  const PRINTS = process.env.PRINTS_BONUS || '';
  await pag.emulate({ userAgent: UA, viewport: { width: 800, height: 1280, deviceScaleFactor: 1, isMobile: true, hasTouch: true, isLandscape: false } });
  await mexer(pag, comDado('ana', 1, 2, ' e.sorteios = ' + N_BONUS + "; p.visual = 'ludico';"));
  const tocarNaCarta = () => pag.evaluate(() => { const c = document.querySelector('#jt-surpresa .jt-sp-carta'); if (c) c.click(); });
  const perguntaAberta = () => pag.evaluate(() => {
    const c = document.getElementById('jt-carta');
    if (!c) return null;
    const r = c.getBoundingClientRect();
    return { selo: (document.getElementById('jt-selo-bonus') || {}).textContent || '', premio: (document.getElementById('jt-premio') || {}).textContent || '',
      cabe: r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1, balao: (document.getElementById('jt-balao') || {}).textContent || '' };
  });
  const posAna = async () => (await partida(pag)).estado.posicoes.ana;
  await clicar(pag, '#jt-andar');
  await esperar('a carta bônus apareceu', () => carta(pag), Boolean, 5000);
  await pausa(450);
  const b0 = await carta(pag), pergNoVerso = await perguntaAberta();
  const balaoNoVerso = await pag.evaluate(() => (document.getElementById('jt-balao') || {}).textContent || '');
  conf('com o "?" à vista, o balão (a linha de status) não conta o prêmio antes da carta (' + balaoNoVerso + ')', /bônus/i.test(balaoNoVerso), false);
  prop('com a carta-surpresa ainda no "?", a pergunta não abriu (a carta vem antes: ' + JSON.stringify(pergNoVerso) + ')', !pergNoVerso, '--envenenado-bonus-abre-antes-da-carta');
  // o toque vira a carta (a que já virou sozinha, como no veneno carta-vira-na-hora, não leva toque: ele a fecharia)
  if (b0 && !b0.virada) await tocarNaCarta();
  await esperar('a carta bônus virou', () => carta(pag).then(c => !!(c && c.fase === 'mostra')), Boolean, 3000);
  const b1 = await carta(pag);
  const subB = await pag.evaluate(() => (document.querySelector('#jt-surpresa .jt-sp-sub') || {}).textContent || '');
  conf('a carta virada mostra o prêmio da carta bônus (' + b1.frase + ' ' + subB + '), por cima do mapa', [b1.tipo, b1.frase, subB, b1.dentro],
    ['vale3', 'Carta bônus!', 'Se acertar, avança mais 3 casas.', true]);
  prop('com o prêmio à vista, a pergunta ainda não abriu', !(await perguntaAberta()), '--envenenado-bonus-abre-antes-da-carta');
  if (PRINTS) await pag.screenshot({ path: path.join(PRINTS, 'carta-bonus-virada-800x1280.png') });
  await tocarNaCarta();
  await esperar('a carta-surpresa fechou', () => carta(pag), v => !v, 3000);
  const abriu = await esperar('a pergunta bônus abriu', () => perguntaAberta(), Boolean, 5000);
  const pb = await perguntaAberta(), antesDoAcerto = await posAna();
  conf('depois da carta, abre a carta de pergunta com o selo e o que ela vale (' + JSON.stringify(pb) + ')',
    [abriu.ok, pb && pb.selo, pb && pb.premio, pb && pb.cabe, antesDoAcerto], [true, 'Carta bônus', 'Vale mais 3 casas', true, 3]);
  if (PRINTS) await pag.screenshot({ path: path.join(PRINTS, 'pergunta-bonus-800x1280.png') });
  await pag.waitForSelector('.jt-alt[data-original="0"]', { visible: true, timeout: 5000 });
  // o toque na resposta até ela valer (no veneno, a pergunta aberta cedo demais ignora o toque enquanto o lance anda)
  const regsAntes = (await partida(pag)).estado.registros.length;
  for (let i = 0; i < 20 && (await partida(pag)).estado.registros.length === regsAntes; i++) {
    await pag.click('.jt-alt[data-original="0"]').catch(() => null);
    await pausa(300);
  }
  const rb = await vezPronta(pag, 8000);
  const e10 = (await partida(pag)).estado, reg10 = e10.registros[e10.registros.length - 1];
  conf('o acerto da carta bônus anda mais 3 (da casa ' + antesDoAcerto + ' para a ' + e10.posicoes.ana + '), fica no registro como carta bônus, e a vez passa',
    [rb.ok, e10.posicoes.ana - antesDoAcerto, reg10.casa, reg10.resultado, e10.aberta, e10.jogadores[e10.vez].id], [true, 3, 'bonus', 'certo', null, 'professora']);
  await pag.emulate({ userAgent: UA, viewport: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: true, hasTouch: true, isLandscape: true } });

  secao('9. A estrela da trilha de prêmios (a regra de antes): a carta sai da estrela');
  await mexer(pag, "var ids = p.estado.monte.slice(0, 10); var pr = {}; ids.forEach(function (i) { pr[i] = 2; }); var e = Jogos.novaPartida({ jogadores: [{ id: 'ana', nome: 'Ana' }, { id: 'professora', nome: 'Nath' }], monte: ids, premios: pr, casas: 15, estrelas: true });" +
    " var s = e.estrelas[0]; e.posicoes = { ana: s - 2, professora: 0 }; e.aberta = { cartaId: e.monte.shift(), jogadorId: 'ana', voltou: false }; p.estado = e; p.versao = 1; p.visual = 'ludico';");
  const tipoEstrela = await pag.evaluate(() => { const p = JSON.parse(localStorage.getItem('jogo-partida:aula-ana')); return Jogos.jogar(p.estado, { tipo: 'responder', resultado: 'certo' }).surpresa; });
  conf('o motor dá a carta surpresa da estrela que avança (' + JSON.stringify(tipoEstrela) + ')', !!tipoEstrela && tipoEstrela.tipo === 'avanca', true);
  await pag.waitForSelector('.jt-alt[data-original="0"]', { visible: true, timeout: 5000 });
  await pag.click('.jt-alt[data-original="0"]');
  await esperar('a carta apareceu', () => carta(pag), Boolean, 8000);
  const ce = await carta(pag), naEstrela = await lugar(pag, 0);
  conf('a carta da estrela diz de onde veio e o prêmio', [ce.origem, ce.frase], ['estrela', 'Avança 1 casa!']);
  await tocar(pag); await esperar('virou', () => carta(pag).then(c => !!(c && c.fase === 'mostra')), Boolean, 3000); await tocar(pag);
  await esperar('a carta fechou', () => carta(pag), v => !v, 4000);
  await pausa(600);
  prop('na estrela o peão anda o "avança 1" só depois da carta (' + JSON.stringify([naEstrela, await lugar(pag, 0)]) + ')', anda(naEstrela, await lugar(pag, 0)), '--envenenado-estrela-depois-de-andar');

  conf('nenhum erro de página', pag.errosDePagina, []);
  if (MODO) conf('o veneno ' + MODO + ' foi visto', vistos.indexOf(MODO) >= 0, true);
})().then(() => H.fim(amb)(), e => H.fim(amb)(e));
