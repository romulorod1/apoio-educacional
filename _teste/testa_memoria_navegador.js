/* testa_memoria_navegador.js (Jogo da Memória, F4: a tela e a integração)
 *
 * De ponta a ponta no navegador, sem nuvem, com alunos SINTÉTICOS ("Ana
 * Teste", do 5º ano, e "Leo Teste", sem ano), nenhum baralho:
 *
 *   1. o bloco Jogar da aula mostra o Jogo da Memória para quem não tem
 *      baralho (a Ana, pelo ano; o Leo, sem ano, pelo padrão do 5º);
 *   2. a janela de começar abre com a recomendação do ano marcada; só a
 *      tabuada (com as tabuadas escolhidas), depois um misto; o aviso de
 *      capacidade (só Sólidos: 6 pares, os maiores desligados com o motivo);
 *      o nível Desafio desliga 10 e 12;
 *   3. uma partida inteira de 6 pares pela tela, com erros e acertos: o par
 *      errado fica à vista com a frase do Lume, o toque durante o erro só
 *      esconde (nunca vira outra carta); as lanternas acendem uma por par;
 *      toques rápidos em várias cartas nunca deixam 3 viradas; sair e voltar
 *      (a partida continua igual); girar de 1280 x 800 para 800 x 1280 no
 *      meio (o mesmo estado, a mesa refeita); o som liga e desliga;
 *   4. o fim: o momento da criança (sem números) e o resumo da aula atrás de
 *      um toque; "Pôr no relato" põe o texto no relato (campo e banco) e
 *      apaga a partida do aparelho;
 *   5. 4 pares (com a espiada) até o fim e "Jogar de novo" num toque; o
 *      recomeço no meio da animação (nada sobra da partida velha);
 *   6. 12 pares até o fim; "Só na nota minha";
 *   7. o modo teste da Biblioteca não grava nada (nem no aparelho nem no banco);
 *   8. nenhum erro de página nem de console.
 *
 * Porta 9201. Roda: node _teste/testa_memoria_navegador.js
 */
'use strict';
const path = require('path');
const fs = require('fs');
const H = require('./_bib_navegador.js');
const { conf, secao, esperar, pausa } = H;

const amb = H.criarAmbiente(9201, 'nath_jogos_memoria', {});
const AULA = 'aula-ana', ALUNO = 'ana';
const iPrints = process.argv.indexOf('--prints');
const PRINTS = iPrints >= 0 ? process.argv[iPrints + 1] : '';

const existe = (pag, s) => pag.evaluate(sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, s);
const texto = (pag, s) => pag.evaluate(sel => { const e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, s);
const aberto = (pag, id) => pag.evaluate(i => { const e = document.getElementById(i); return !!(e && e.classList.contains('aberto')); }, id);
const partida = (pag, aula) => pag.evaluate(a => { try { return JSON.parse(localStorage.getItem('jogo-memoria:' + a)); } catch (e) { return null; } }, aula || AULA);
const banco = pag => pag.evaluate(async () => { const d = await Store.carregar(); return { ajustes: d.ajustes, aulas: d.aulas }; });
const chavesDoAparelho = pag => pag.evaluate(() => Object.keys(localStorage).filter(k => /^jogo-memoria/.test(k)).sort().map(k => k + '=' + localStorage.getItem(k).length));
async function clicar(pag, sel) {
  await pag.waitForSelector(sel, { visible: true, timeout: 8000 });
  // o toque só vale no elemento que está por cima: espera um aviso (ou uma folha) sair da frente
  for (const t0 = Date.now(); Date.now() - t0 < 15000; await pausa(150)) {
    const porCima = await pag.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.scrollIntoView({ block: 'nearest' });
      const r = e.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!x && (x === e || e.contains(x)); }, sel).catch(() => false);
    if (porCima) break;
  }
  await pag.click(sel);
}
async function print(pag, nome) {
  if (!PRINTS) return;
  fs.mkdirSync(PRINTS, { recursive: true });
  await pag.screenshot({ path: path.join(PRINTS, nome + '.png') });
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
/* A mesa livre: nada animando sozinho (distribuição, espiada, festa). */
async function livre(pag) {
  const r = await esperar('a mesa livre', () => pag.evaluate(() => { const r = document.querySelector('#jogo-memoria'); return r ? r.getAttribute('data-ocupado') : null; }), v => v === 'nao', 10000);
  return r.ok;
}
/* Os pares da partida guardada: [[idA, idB], ...] pela chave do motor. */
function paresDe(p) {
  const e = p.estado, porChave = {};
  e.tabuleiro.cartas.forEach((c, i) => { (porChave[e.chaves[i]] = porChave[e.chaves[i]] || []).push(c.id); });
  return Object.values(porChave);
}
const estadoDaCarta = (p, id) => p.estado.cartas.find(c => c.id === id).estado;
const domVirada = pag => pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta.virada:not(.achada)').length);
const lanternasAcesas = pag => pag.evaluate(() => document.querySelectorAll('#jm-varal .jm-lanterna.acesa').length);
async function jogarPar(pag, a, b) {
  await clicar(pag, '#jm-c-' + a);
  await clicar(pag, '#jm-c-' + b);
  const n = (await partida(pag)).estado.cartas.filter(c => c.estado === 'achada').length / 2;
  await esperar('o par assentou e a lanterna acendeu', () => pag.evaluate((x, k) => { const e = document.getElementById('jm-c-' + x);
    return !!(e && e.classList.contains('achada')) && document.querySelectorAll('#jm-varal .jm-lanterna.acesa').length === k; }, b, n), Boolean, 4000);
  await pausa(250);
}
/* Joga até o fim os pares que faltam (memória perfeita), pela tela. */
async function terminar(pag, aula) {
  const p = await partida(pag, aula);
  for (const [a, b] of paresDe(p)) {
    if (estadoDaCarta(p, a) === 'achada') continue;
    await jogarPar(pag, a, b);
  }
}
async function comecarPeloBloco(pag) {
  await clicar(pag, '#aula-memoria-botao');
  await esperar('o começar abriu', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 5000);
}
async function jogar(pag) {
  await clicar(pag, '#mem-jogar');
  await esperar('a clareira abriu', () => aberto(pag, 'modal-jogo-memoria'), Boolean, 5000);
  return livre(pag);
}
const pendentes = pag => pag.evaluate(a => JSON.parse(localStorage.getItem('jogo-memoria-pendentes:' + a) || '[]').map(x => x.id + ':' + (x.posta || '')), AULA);
const pressionado = (pag, sel) => pag.evaluate(s => Array.from(document.querySelectorAll(s)).filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.getAttribute('data-pares') || b.getAttribute('data-nivel') || b.getAttribute('data-quem') || b.getAttribute('data-familia') || b.getAttribute('data-tabuada')), sel);

(async () => {
  await amb.subir();
  const pag = await amb.pagina();
  const doConsole = [];
  pag.on('console', m => { if (m.type() === 'error') { doConsole.push(m.text()); console.log('   (console: ' + m.text() + ')'); } });
  pag.on('pageerror', e => console.log('   (erro de página: ' + e.message + ')'));
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async (aula) => {
    const d = await Store.carregar();
    const hoje = Core.hojeIso();
    d.alunos = [{ id: 'ana', nome: 'Ana Teste', ativo: true, precos: [], anoEscolar: '05' }, { id: 'leo', nome: 'Leo Teste', ativo: true, precos: [] }];
    d.series = [];
    d.aulas = [
      { id: aula, alunoId: 'ana', data: hoje, hora: '10:00', duracaoMin: 60, status: 'realizada', cobravel: true, notaTexto: 'Relato que já estava.', notaPrivada: '', anexos: [] },
      { id: 'aula-leo', alunoId: 'leo', data: hoje, hora: '14:00', duracaoMin: 60, status: 'realizada', cobravel: true, notaTexto: '', notaPrivada: '', anexos: [] }
    ];
    d.resumos = [];
    d.ajustes = d.ajustes || {};
    await Store.salvar(d);
  }, AULA);
  await H.abrirApp(pag, amb.ORIGEM);

  // ====================================================================
  secao('1. O bloco Jogar mostra a Memória sem baralho');
  conf('a aula do Leo (sem ano, sem baralho) abriu', await abrirAula(pag, 'aula-leo'), true);
  conf('o Leo vê só a Memória (pelo padrão do 5º ano), sem a Trilha', [await existe(pag, '#aula-jogar #aula-memoria-botao'), await existe(pag, '#aula-jogar-botao')], [true, false]);
  await fecharAula(pag);
  conf('a aula da Ana abriu', await abrirAula(pag, AULA), true);
  conf('a Ana vê a Memória com o botão Jogar e o desenho dela', [await texto(pag, '#aula-memoria .ja-titulo'), await texto(pag, '#aula-memoria-botao'),
    await existe(pag, '#aula-memoria .ja-desenho')], ['Jogo da Memória', 'Jogar', true]);

  // ====================================================================
  secao('2. A janela de começar');
  await comecarPeloBloco(pag);
  const rec = await pag.evaluate(() => {
    const r = Memoria.recomendacao({ ano: '05' });
    return { pares: r.config.pares, nivel: r.config.nivelMax, fams: Memoria.FAMILIAS.filter(f => r.config.topicos.indexOf(f.topico) >= 0 && f.anos.indexOf('05') >= 0).map(f => f.id).sort() };
  });
  conf('o título e o desenho da Memória', [await texto(pag, '#titulo-modal-jogo-comecar'), await existe(pag, '#mem-jogo .jc-desenho')], ['Jogo da Memória com Ana', true]);
  conf('a recomendação do 5º ano já vem marcada (temas, ' + rec.pares + ' pares, nível ' + rec.nivel + ', sozinho)',
    [(await pressionado(pag, '.jmc-tema')).sort(), await pressionado(pag, '.jmc-tam'), await pressionado(pag, '#mem-nivel .opcao-seg'), await pressionado(pag, '.jmc-quem')],
    [rec.fams, [String(rec.pares)], [String(rec.nivel)], ['sozinho']]);
  conf('a frase do cartão Jogo diz o ano e que o recomendado já vem marcado', await texto(pag, '#mem-recomendacao'), 'Para o 5º ano. Já vem marcado o recomendado.');
  const cartaoJogo = await texto(pag, '#mem-jogo'), nomesRec = await pag.evaluate(ids => ids.map(id => Memoria.familia(id).tema), rec.fams);
  conf('nenhuma lista de temas no cartão Jogo (' + nomesRec.join(', ') + ' só na linha dos temas e nas fichas)',
    [nomesRec.filter(n => cartaoJogo.indexOf(n) >= 0), /Recomendado:/.test(cartaoJogo)], [[], false]);
  const alvos = await pag.evaluate(() => Array.from(document.querySelectorAll('#mem-limpar, .jmc-link')).map(b => Math.round(b.getBoundingClientRect().height)));
  conf('"Limpar", "Todos do grupo" e "Tirar o grupo" com alvo de 48 px ou mais (' + alvos.join(', ') + ')', [alvos.length >= 3, alvos.every(h => h >= 48)], [true, true]);
  conf('o aviso da ilustração com IA no rodapé', await texto(pag, '#mem-aviso-ia'), 'Cenário ilustrado com ajuda de IA.');
  conf('outros anos ficam recolhidos', [await pag.evaluate(() => document.querySelector('#mem-outros-anos').getAttribute('aria-expanded')), await existe(pag, '[data-ano="04"]')], ['false', false]);
  // só a tabuada
  await clicar(pag, '#mem-limpar');
  conf('sem tema, Jogar fica desligado e a frase diz por quê', [await pag.evaluate(() => document.querySelector('#mem-jogar').disabled), await texto(pag, '#mem-capacidade')], [true, 'Marque ao menos um tema.']);
  await clicar(pag, '.jmc-tema[data-familia="tabuada"]');
  await clicar(pag, '.jmc-tab[data-tabuada="7"]');
  await clicar(pag, '.jmc-tab[data-tabuada="8"]');
  conf('só a tabuada, com a do 7 e a do 8', [await pressionado(pag, '.jmc-tema'), await pressionado(pag, '.jmc-tab'), await texto(pag, '#mem-tabuadas .jc-frase')],
    [['tabuada'], ['7', '8'], 'Só as tabuadas do 7 e 8.']);
  const capTab = await pag.evaluate(() => Memoria.capacidade({ familias: ['tabuada'], tabuadas: [7, 8], nivelMax: 2 }));
  conf('a capacidade da tela é a do motor (' + capTab + ' pares)', (await texto(pag, '#mem-capacidade')).indexOf(String(Math.min(capTab, 12))) >= 0, true);
  // um misto
  await clicar(pag, '.jmc-tema[data-familia="porcentagem_5"]');
  conf('o misto: tabuada e porcentagem marcadas', (await pressionado(pag, '.jmc-tema')).sort(), ['porcentagem_5', 'tabuada']);
  // o aviso de capacidade
  await clicar(pag, '#mem-limpar');
  await clicar(pag, '.jmc-tema[data-familia="solidos_5"]');
  const capSol = await pag.evaluate(() => Memoria.capacidade({ familias: ['solidos_5'], nivelMax: 2 }));
  const desligados = await pag.evaluate(() => Array.from(document.querySelectorAll('.jmc-tam')).filter(b => b.disabled).map(b => b.getAttribute('data-pares') + ':' + /cabem no máximo/.test(b.getAttribute('aria-label'))));
  conf('só Sólidos: a frase diz a capacidade do motor (' + capSol + ' pares)', await texto(pag, '#mem-capacidade'), 'Com só Sólidos cabem no máximo ' + capSol + ' pares.');
  conf('os tamanhos acima da capacidade ficam desligados, com o motivo', desligados, [8, 10, 12].filter(n => n > capSol).map(n => n + ':true'));
  await clicar(pag, '#mem-nivel [data-nivel="3"]');
  await clicar(pag, '.jmc-tema[data-familia="porcentagem_5"]');
  await clicar(pag, '.jmc-tema[data-familia="contas_5"]');
  const desl3 = await pag.evaluate(() => Array.from(document.querySelectorAll('.jmc-tam')).filter(b => b.disabled).map(b => b.getAttribute('data-pares')));
  conf('no nível Desafio, 10 e 12 pares ficam desligados', desl3.indexOf('10') >= 0 && desl3.indexOf('12') >= 0, true);
  await print(pag, 'm-comecar-escolhas');
  await clicar(pag, '#mem-usar-recomendacao');
  conf('"Usar a recomendação" volta tudo num toque', [(await pressionado(pag, '.jmc-tema')).sort(), await pressionado(pag, '.jmc-tam'), await pressionado(pag, '#mem-nivel .opcao-seg')],
    [rec.fams, [String(rec.pares)], [String(rec.nivel)]]);
  await clicar(pag, '#mem-ajudas');
  conf('as ajudas: a espiada vem desligada com 6 pares, as dicas ligadas',
    [await pag.evaluate(() => document.querySelector('#mem-espiada').getAttribute('aria-checked')), await pag.evaluate(() => document.querySelector('#mem-dicas').getAttribute('aria-checked'))], ['false', 'true']);

  // ====================================================================
  secao('3. A partida de 6 pares pela tela');
  conf('Jogar abriu a clareira e a mesa ficou livre', await jogar(pag), true);
  let p = await partida(pag);
  conf('a partida foi guardada no aparelho, com 12 cartas e 1 jogador', [!!p, p && p.estado.cartas.length, p && p.estado.jogadores.length], [true, 12, 1]);
  conf('a mesa tem 12 cartas e o varal 6 lanternas apagadas', [await pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta').length),
    await pag.evaluate(() => document.querySelectorAll('#jm-varal .jm-lanterna').length), await lanternasAcesas(pag)], [12, 6, 0]);
  conf('a última escolha ficou guardada para a Ana, fora da sincronia', await pag.evaluate(() => !!localStorage.getItem('jogo-memoria-escolha:ana')), true);
  await print(pag, 'm-partida-inicio');
  let pares = paresDe(p);
  // o primeiro erro
  const [a0, b0] = pares[0], [a1] = pares[1], [a2] = pares[2];
  await clicar(pag, '#jm-c-' + a0);
  conf('a primeira carta virou (a marca da carta aberta)', await pag.evaluate(id => document.getElementById('jm-c-' + id).className, a0), 'jm-carta virada aberta');
  await clicar(pag, '#jm-c-' + a1);
  const erro = await esperar('o par errado à mostra', () => pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta.erro').length), v => v === 2, 3000);
  const fraseErro1 = await texto(pag, '#jm-balao');
  conf('o par errado fica à vista (borda de "ainda não") e o Lume diz que não é par e para guardar onde estão (sozinha: sem vez de ninguém)',
    [erro.ok, /^Não é par/.test(fraseErro1 || ''), /Guarde|Lembre/.test(fraseErro1 || ''), /vez de/.test(fraseErro1 || '')], [true, true, true, false]);
  await print(pag, 'm-partida-erro');
  await clicar(pag, '#jm-c-' + a2);
  await pausa(450);
  p = await partida(pag);
  conf('o toque durante o erro só esconde: as duas voltaram e a terceira NÃO virou', [p.estado.fase, estadoDaCarta(p, a0), estadoDaCarta(p, a1), estadoDaCarta(p, a2), await domVirada(pag)],
    ['escolhendo_primeira', 'oculta', 'oculta', 'oculta', 0]);
  // o segundo erro: a parceira da primeira aparece (agora o par 1 é conhecido, e achá-lo depois custa uma tentativa a mais)
  await clicar(pag, '#jm-c-' + b0);
  await clicar(pag, '#jm-c-' + a2);
  await esperar('o segundo par errado à mostra', () => pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta.erro').length), v => v === 2, 3000);
  const fraseErro2 = await texto(pag, '#jm-balao');
  conf('a frase do segundo erro também diz "Não é par", e varia', [/^Não é par/.test(fraseErro2 || ''), fraseErro2 !== fraseErro1], [true, true]);
  await pag.evaluate(() => document.querySelector('#jm-mesa').click());
  await pausa(450);
  conf('tocar na mesa durante o erro também só esconde', (await partida(pag)).estado.fase, 'escolhendo_primeira');
  await clicar(pag, '#jm-c-' + a0);
  await clicar(pag, '#jm-c-' + b0);
  const segura = await pag.evaluate(id => document.getElementById('jm-c-' + id).className, b0);
  conf('no acerto, a segunda carta abre antes de virar achada', segura, 'jm-carta virada aberta');
  await esperar('a lanterna acendeu', () => lanternasAcesas(pag), v => v === 1, 4000);
  await pausa(250);
  p = await partida(pag);
  conf('o par achado: as duas cartas achadas e a primeira lanterna acesa', [estadoDaCarta(p, a0), estadoDaCarta(p, b0), await lanternasAcesas(pag)], ['achada', 'achada', 1]);
  // toques rápidos em várias cartas
  const ocultas = p.estado.cartas.filter(c => c.estado === 'oculta').map(c => c.id);
  const chave = id => p.estado.chaves[p.estado.tabuleiro.cartas.findIndex(c => c.id === id)];
  const x = ocultas[0], y = ocultas.find(o => chave(o) !== chave(x)), z = ocultas.find(o => o !== x && o !== y), w = ocultas.find(o => o !== x && o !== y && o !== z);
  await pag.evaluate(ids => ids.forEach(id => document.getElementById('jm-c-' + id).click()), [x, y, z, w]);
  await pausa(150);
  p = await partida(pag);
  const viradasJa = p.estado.cartas.filter(c => c.estado === 'virada').length;
  const naTela = await pag.evaluate(() => Array.from(document.querySelectorAll('#jm-mesa .jm-carta.virada:not(.achada)')).map(b => b.getAttribute('data-carta') + ' ' + b.className));
  if (naTela.length !== 2) console.log('   na tela: ' + JSON.stringify(naTela) + '; no estado: ' + JSON.stringify(p.estado.cartas.filter(c => c.estado === 'virada').map(c => c.id)) + '; tocadas: ' + [x, y, z, w].join(','));
  conf('quatro toques de uma vez: no máximo 2 viradas, no estado e na tela', [viradasJa, naTela.length, p.estado.fase], [2, 2, 'mostrando_erro']);
  await esperar('o erro à mostra', () => pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta.erro').length), v => v === 2, 3000);
  const esconde = await esperar('o par errado esconde sozinho', async () => (await partida(pag)).estado.fase, v => v === 'escolhendo_primeira', 6000);
  conf('sem toque, o par errado esconde sozinho depois da leitura', esconde.ok, true);
  await jogarPar(pag, pares[1][0], pares[1][1]);
  // girar no meio
  await clicar(pag, '#jm-c-' + pares[2][0]);
  const antes = await partida(pag);
  await pag.setViewport({ width: 800, height: 1280, hasTouch: true });
  await esperar('a mesa refeita em pé', () => pag.evaluate(() => document.querySelector('#jogo-memoria').getAttribute('data-orient')), v => v === 'retrato', 3000);
  await pausa(300);
  const depoisGiro = await partida(pag);
  const telaGiro = await pag.evaluate(() => ({ viradas: document.querySelectorAll('#jm-mesa .jm-carta.virada.aberta').length, achadas: document.querySelectorAll('#jm-mesa .jm-carta.achada').length,
    acesas: document.querySelectorAll('#jm-varal .jm-lanterna.acesa').length, w: document.querySelector('#jm-mesa').getBoundingClientRect().width }));
  conf('girar para 800 x 1280: o mesmo estado e a mesma tela (1 aberta, 4 achadas, 2 acesas), a mesa cabe na largura',
    [JSON.stringify(depoisGiro.estado) === JSON.stringify(antes.estado), telaGiro.viradas, telaGiro.achadas, telaGiro.acesas, telaGiro.w <= 800], [true, 1, 4, 2, true]);
  await print(pag, 'm-partida-retrato');
  await clicar(pag, '#jm-c-' + pares[2][1]);
  await esperar('o par assentou', () => pag.evaluate(i => document.getElementById('jm-c-' + i).classList.contains('achada'), pares[2][1]), Boolean, 4000);
  await pausa(560);
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await esperar('a mesa refeita deitada', () => pag.evaluate(() => document.querySelector('#jogo-memoria').getAttribute('data-orient')), v => v === 'paisagem', 3000);
  await pausa(300);
  // o som
  const somAntes = await pag.evaluate(() => document.querySelector('#jm-som').getAttribute('aria-pressed'));
  await clicar(pag, '#jm-som');
  await clicar(pag, '#jm-som');
  conf('o som: vem desligado, liga e desliga, e a escolha fica no aparelho',
    [somAntes, await pag.evaluate(() => document.querySelector('#jm-som').getAttribute('aria-pressed')), await pag.evaluate(() => localStorage.getItem('jogo-som')), await texto(pag, '#jm-som')],
    ['false', 'false', 'desligado', 'Som desligado']);
  // sair e voltar
  const meio = await partida(pag);
  await clicar(pag, '#jm-sair');
  await esperar('a clareira fechou', () => aberto(pag, 'modal-jogo-memoria'), v => !v, 4000);
  conf('saiu: a partida continua guardada e o bloco diz Continuar', [JSON.stringify((await partida(pag)).estado) === JSON.stringify(meio.estado), await texto(pag, '#aula-memoria-botao'),
    /3 de 6 lanternas/.test(await texto(pag, '#aula-memoria-sub'))], [true, 'Continuar', true]);
  await clicar(pag, '#aula-memoria-botao');
  await esperar('a clareira reabriu', () => aberto(pag, 'modal-jogo-memoria'), Boolean, 4000);
  await pausa(300);
  conf('voltou: as mesmas 6 cartas achadas e 3 lanternas acesas', [await pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta.achada').length), await lanternasAcesas(pag)], [6, 3]);
  await print(pag, 'm-partida-meio');

  // ====================================================================
  secao('4. O fim e o resumo da aula');
  await terminar(pag);
  const fimOk = await esperar('o momento da criança', () => existe(pag, '#jm-jogar-de-novo'), Boolean, 6000);
  conf('o fim: todas as lanternas acesas e os dois botões (Jogar de novo e Resumo da aula)', [fimOk.ok, await lanternasAcesas(pag), await texto(pag, '#jm-ver-resumo')], [true, 6, 'Resumo da aula']);
  conf('o momento da criança não mostra tentativas nem nota', await pag.evaluate(() => /tentativa|nota|erro/i.test(document.querySelector('#jogo-memoria').innerText)), false);
  await print(pag, 'm-fim');
  // o fechamento: o título na coluna da direita, acima do placar, com a fonte de título
  const titulo = await pag.evaluate(() => {
    const t = document.querySelector('#jm-lado .jm-fim-tit'), f = document.querySelector('#jm-lado .jm-ficha'), n = document.querySelector('#jm-lado .jm-ficha-nome');
    if (!t) return null;
    return { texto: t.textContent, acima: !!f && t.getBoundingClientRect().bottom <= f.getBoundingClientRect().top, fonte: getComputedStyle(t).fontFamily === getComputedStyle(n).fontFamily };
  });
  conf('o fim tem o título "Clareira acesa!" acima do placar, com a fonte de título', titulo, { texto: 'Clareira acesa!', acima: true, fonte: true });
  // o Resumo da aula: secundário legível (contraste de 4,5:1 ou mais, fundo opaco), 48 px ou mais, separado do Jogar de novo
  const resumoBt = await pag.evaluate(() => {
    const cor = s => { const m = s.match(/[\d.]+/g).map(Number); return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
    const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
    const b = document.querySelector('#jm-ver-resumo'), cs = getComputedStyle(b), fundo = cor(cs.backgroundColor), letra = cor(cs.color);
    const l1 = lum(fundo), l2 = lum(letra), r = b.getBoundingClientRect(), j = document.querySelector('#jm-jogar-de-novo').getBoundingClientRect();
    return { altura: Math.round(r.height), opaco: fundo.a === 1, contraste: Math.round((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05) * 100) / 100, vao: Math.round(r.top - j.bottom), texto: b.textContent };
  });
  conf('o "Resumo da aula": 48 px ou mais, fundo opaco com contraste de 4,5:1 ou mais (' + resumoBt.contraste + ':1) e 20 px ou mais abaixo do Jogar de novo (' + resumoBt.vao + ' px)',
    [resumoBt.altura >= 48, resumoBt.opaco, resumoBt.contraste >= 4.5, resumoBt.vao >= 20, resumoBt.texto], [true, true, true, true, 'Resumo da aula']);
  // o fim que ensina: tocar numa carta achada acende a parceira, e só ela, e o Lume diz as duas
  {
    const pf = await partida(pag), [pa, pb] = paresDe(pf)[0], [qa, qb] = paresDe(pf)[1];
    const descr = await pag.evaluate((s, ids) => ids.map(id => Memoria.descreverFace(s.estado.tabuleiro.cartas.find(c => c.id === id).face)), pf, [pa, pb, qa, qb]);
    const acesas = () => pag.evaluate(() => Array.from(document.querySelectorAll('#jm-mesa .jm-carta.acende')).map(b => b.getAttribute('data-carta')));
    await clicar(pag, '#jm-c-' + pa);
    const a1 = await acesas(), fala1 = await texto(pag, '#jm-balao');
    const esperado1 = (descr[0] + ' e ' + descr[1] + ' valem o mesmo.');
    conf('no fim, tocar numa carta achada acende a parceira e só ela, e o Lume diz as duas', [a1, fala1], [[pb], esperado1.charAt(0).toUpperCase() + esperado1.slice(1)]);
    await clicar(pag, '#jm-c-' + qb);
    conf('tocar em outra carta troca o destaque', await acesas(), [qa]);
    const apagou = await esperar('o destaque apaga sozinho', acesas, v => v.length === 0, 3000);
    conf('o destaque dura cerca de 1,5 s e apaga sozinho', apagou.ok, true);
  }
  await clicar(pag, '#jm-ver-resumo');
  p = await partida(pag);
  conf('o resumo: os pares, as tentativas com a referência do acaso, a duração e os temas', [/6 de 6/.test(await texto(pag, '#jm-res-pares')),
    /Com memória perfeita, 6 pares dão cerca de 9,2 tentativas/.test(await texto(pag, '#jm-res-tentativas')), !!(await texto(pag, '#jm-res-duracao')), !!(await texto(pag, '#jm-res-temas'))], [true, true, true, true]);
  const temasDosBotoes = await pag.evaluate(a => {
    const vistos = [], salvo = JSON.parse(localStorage.getItem('jogo-memoria:' + a));
    salvo.estado.tabuleiro.cartas.forEach(c => { const t = Memoria.familia(c.familia).tema; if (vistos.indexOf(t) < 0) vistos.push(t); });
    return vistos;
  }, AULA).catch(e => { console.log('    (não li o tabuleiro salvo: ' + e.message + ')'); return null; });
  const linhaTemas = await texto(pag, '#jm-res-temas');
  conf('a linha Temas usa o nome dos botões da janela de começar (nenhum título do banco)',
    !!temasDosBotoes && temasDosBotoes.length > 0 && temasDosBotoes.every(t => linhaTemas.indexOf(t) >= 0) && !/primeiros passos|a mesma ideia|mesmo denominador/.test(linhaTemas), true);
  conf('os pares que pediram mais tentativas, com o aviso de que não é diagnóstico', [await existe(pag, '#jm-res-revisar'), /não é diagnóstico|não são diagnóstico|não diagnostica/i.test(await texto(pag, '#jm-resumo'))], [true, true]);
  const sugerido = await pag.evaluate(() => document.querySelector('#jm-res-texto').value);
  conf('o texto sugerido para o relato é o do motor', /^Jogamos a Memória de /.test(sugerido), true);
  await print(pag, 'm-resumo');
  await clicar(pag, '#jm-res-relato');
  await esperar('a clareira fechou', () => aberto(pag, 'modal-jogo-memoria'), v => !v, 6000);
  const campo = await pag.evaluate(() => document.querySelector('#campo-nota-texto').value);
  const gravou = await esperar('o relato gravado no banco', async () => ((await banco(pag)).aulas.find(a => a.id === AULA) || {}).notaTexto || '', v => v.indexOf(sugerido) >= 0, 8000);
  conf('Pôr no relato: o texto no campo da aula (junto do que já estava) e no banco', [campo.indexOf('Relato que já estava.') === 0, campo.indexOf(sugerido) > 0, gravou.ok], [true, true, true]);
  conf('a partida saiu do aparelho e o bloco volta a Jogar', [await partida(pag), await texto(pag, '#aula-memoria-botao')], [null, 'Jogar']);

  // ====================================================================
  secao('5. 4 pares, Jogar de novo e o recomeço no meio da animação');
  await comecarPeloBloco(pag);
  conf('a janela abre com a última escolha da Ana', /última escolha de Ana/.test(await texto(pag, '#mem-recomendacao')), true);
  await clicar(pag, '.jmc-tam[data-pares="4"]');
  await clicar(pag, '#mem-ajudas');
  conf('com 4 pares, a espiada vem ligada', await pag.evaluate(() => document.querySelector('#mem-espiada').getAttribute('aria-checked')), 'true');
  await clicar(pag, '#mem-jogar');
  await esperar('a clareira abriu', () => aberto(pag, 'modal-jogo-memoria'), Boolean, 5000);
  const espiou = await esperar('a espiada mostra as cartas', () => pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta.espiada').length), v => v === 8, 4000);
  conf('a espiada inicial vira as 8 cartas por um instante', espiou.ok, true);
  await livre(pag);
  conf('depois da espiada, todas para baixo', await domVirada(pag), 0);
  await terminar(pag);
  await esperar('o fim', () => existe(pag, '#jm-jogar-de-novo'), Boolean, 6000);
  const velha = await partida(pag);
  await clicar(pag, '#jm-jogar-de-novo');
  await pausa(100);
  let nova = await partida(pag);
  conf('Jogar de novo, num toque: outra partida de 4 pares, do zero', [nova.id !== velha.id, nova.estado.cartas.length, nova.estado.tentativas, nova.estado.fase], [true, 8, 0, 'escolhendo_primeira']);
  // a acabada, cujo resumo não foi para a aula, fica guardada na aula; recarregar no meio não a perde
  conf('Jogar de novo sem pôr: a partida acabada fica guardada na aula, sem destino ainda', await pendentes(pag), [velha.id + ':']);
  await H.abrirApp(pag, amb.ORIGEM);
  conf('recarregar no meio da partida nova: a acabada continua guardada e a nova continua na vaga', [await pendentes(pag), ((await partida(pag)) || {}).id], [[velha.id + ':'], nova.id]);
  conf('a aula reabriu depois de recarregar', await abrirAula(pag, AULA), true);
  await clicar(pag, '#aula-memoria-botao');
  await esperar('a clareira reabriu', () => aberto(pag, 'modal-jogo-memoria'), Boolean, 4000);
  await livre(pag);
  // o recomeço no meio da distribuição e no meio de um par
  await clicar(pag, '#jm-pausar');
  await clicar(pag, '#jm-recomecar');
  await livre(pag);
  nova = await partida(pag);
  const pq = paresDe(nova)[0];
  await clicar(pag, '#jm-c-' + pq[0]);
  await clicar(pag, '#jm-c-' + pq[1]);
  await pag.evaluate(() => document.querySelector('#jm-pausar').click());
  await clicar(pag, '#jm-recomecar');
  await pausa(1300);
  const outra = await partida(pag);
  conf('recomeçar no meio do par: partida nova, nada achado, nenhuma luz sobrando', [outra.id !== nova.id, outra.estado.cartas.every(c => c.estado === 'oculta'),
    await pag.evaluate(() => document.querySelectorAll('#jogo-memoria .jm-luz, #jogo-memoria .jm-sobe').length), await lanternasAcesas(pag)], [true, true, 0, 0]);
  await clicar(pag, '#jm-sair');
  await esperar('a clareira fechou', () => aberto(pag, 'modal-jogo-memoria'), v => !v, 4000);
  await clicar(pag, '#aula-memoria-botao');
  await esperar('a clareira reabriu', () => aberto(pag, 'modal-jogo-memoria'), Boolean, 4000);
  await terminar(pag);
  await esperar('o fim', () => existe(pag, '#jm-ver-resumo'), Boolean, 6000);
  await clicar(pag, '#jm-ver-resumo');
  conf('o resumo mostra a partida de agora e a anterior, cada uma com o seu Pôr no relato',
    [await existe(pag, '#jm-res-relato'), await pag.evaluate(() => Array.from(document.querySelectorAll('#jm-res-anteriores .jm-res-anterior')).map(x => x.getAttribute('data-partida'))),
      await existe(pag, '#jm-res-anteriores .jm-res-ant-relato')], [true, [velha.id], true]);
  const textoAnterior = await pag.evaluate(() => document.querySelector('#jm-res-anteriores textarea').value.trim());
  const vezesNoRelato = async t => ((((await banco(pag)).aulas.find(a => a.id === AULA) || {}).notaTexto || '').split(t).length - 1);
  // dois toques seguidos em "Pôr no relato" da anterior: entra uma vez só
  await pag.evaluate(() => { const b = document.querySelector('#jm-res-anteriores .jm-res-ant-relato'); b.click(); b.click(); });
  await esperar('a anterior marcada como posta', () => pendentes(pag), v => v[0] === velha.id + ':relato', 8000);
  await esperar('o relato da anterior gravado', () => vezesNoRelato(textoAnterior), v => v >= 1, 8000);
  conf('dois toques em Pôr no relato da anterior: o texto entra uma vez só e ela aparece como posta, sem botão de pôr',
    [await vezesNoRelato(textoAnterior), await existe(pag, '#jm-res-anteriores .jm-res-ant-posta'), await existe(pag, '#jm-res-anteriores .jm-res-ant-relato')], [1, true, false]);
  // pôr, recarregar e abrir o resumo de novo: continua posta e nada duplica
  await H.abrirApp(pag, amb.ORIGEM);
  conf('a aula reabriu depois de recarregar', await abrirAula(pag, AULA), true);
  conf('depois de recarregar, o bloco diz Ver o resumo', await texto(pag, '#aula-memoria-botao'), 'Ver o resumo');
  await clicar(pag, '#aula-memoria-botao');
  await esperar('o fim reaberto', () => existe(pag, '#jm-ver-resumo'), Boolean, 6000);
  await clicar(pag, '#jm-ver-resumo');
  conf('reaberto, o resumo mostra a anterior como posta, sem botão de pôr, e o relato tem o texto dela uma vez',
    [await existe(pag, '#jm-res-anteriores .jm-res-ant-posta'), await existe(pag, '#jm-res-anteriores .jm-res-ant-relato'), await vezesNoRelato(textoAnterior)], [true, false, 1]);
  await clicar(pag, '#jm-res-fechar');
  await esperar('a clareira fechou', () => aberto(pag, 'modal-jogo-memoria'), v => !v, 4000);
  conf('Fechar sem pôr a de agora: a partida sai do aparelho, a lista da aula some e o relato só ganhou a anterior',
    [await partida(pag), await pendentes(pag), ((await banco(pag)).aulas.find(a => a.id === AULA).notaTexto.match(/Jogamos/g) || []).length], [null, [], 2]);
  // N1 (revisão F5c): duas partidas com o MESMO texto entram as duas. A guarda contra pôr duas
  // vezes é pela identidade da partida, não pelo conteúdo (Tabuada, 4 pares, 4 tentativas, em
  // menos de 1 minuto sai igual). Aqui a de agora leva o texto idêntico ao da anterior, já no relato.
  await comecarPeloBloco(pag);
  await clicar(pag, '.jmc-tam[data-pares="4"]');
  await clicar(pag, '#mem-jogar');
  await esperar('a clareira abriu', () => aberto(pag, 'modal-jogo-memoria'), Boolean, 5000);
  await livre(pag);
  await terminar(pag);
  await esperar('o fim', () => existe(pag, '#jm-ver-resumo'), Boolean, 6000);
  await clicar(pag, '#jm-ver-resumo');
  await pag.evaluate(t => { const a = document.querySelector('#jm-res-texto'); a.value = t; a.dispatchEvent(new Event('input', { bubbles: true })); }, textoAnterior);
  await clicar(pag, '#jm-res-relato');
  await esperar('a clareira fechou', () => aberto(pag, 'modal-jogo-memoria'), v => !v, 6000);
  const duas = await esperar('o relato com o texto duas vezes', () => vezesNoRelato(textoAnterior), v => v >= 2, 8000);
  conf('duas partidas com o mesmo texto: o relato tem o texto duas vezes (uma por partida)', [duas.ok, await vezesNoRelato(textoAnterior)], [true, 2]);

  // ====================================================================
  secao('6. 12 pares até o fim');
  await comecarPeloBloco(pag);
  await clicar(pag, '#mem-usar-recomendacao').catch(() => null);
  // com problemas curtos (a carta de texto mais longo) entre os temas
  await clicar(pag, '#mem-limpar');
  for (const t of ['problemas_5', 'contas_5', 'porcentagem_5', 'fracao_decimal_5']) await clicar(pag, '.jmc-tema[data-familia="' + t + '"]');
  await clicar(pag, '.jmc-tam[data-pares="12"]');
  await clicar(pag, '.jmc-quem[data-quem="professora"]');
  conf('12 pares marcados, com a professora', [await pressionado(pag, '.jmc-tam'), await pressionado(pag, '.jmc-quem')], [['12'], ['professora']]);
  conf('Jogar abriu a mesa de 24 cartas', [await jogar(pag), await pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta').length)], [true, 24]);
  await print(pag, 'm-12-pares');
  // com dois jogadores, a frase do erro diz de quem é a vez agora
  {
    const p12 = await partida(pag), ps12 = paresDe(p12);
    await clicar(pag, '#jm-c-' + ps12[0][0]);
    await clicar(pag, '#jm-c-' + ps12[1][0]);
    await esperar('o erro com dois jogadores', () => pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta.erro').length), v => v === 2, 3000);
    const f2 = await texto(pag, '#jm-balao');
    conf('com dois jogadores, a frase do erro diz "Não é par" e o nome de quem joga a seguir (Nath)', [/^Não é par/.test(f2 || ''), /Agora é a vez de Nath\.$/.test(f2 || '')], [true, true]);
    // a ficha diz o mesmo que o Lume: durante o erro, a vez já aparece com quem joga a seguir
    const fichasNoErro = await pag.evaluate(() => [...document.querySelectorAll('#jm-fichas .jm-ficha')].map(f => f.querySelector('.jm-ficha-nome').textContent + ': ' + f.querySelector('.jm-ficha-sub').textContent + (f.classList.contains('agora') ? ' (agora)' : '')));
    conf('durante o erro, a ficha mostra a vez com Nath, como o Lume diz', fichasNoErro.filter(t => /é a sua vez/.test(t)).map(t => t.split(':')[0]), ['Nath']);
    await pag.evaluate(() => document.querySelector('#jm-mesa').click());
    await esperar('o erro escondeu', async () => (await partida(pag)).estado.fase, v => v === 'escolhendo_primeira', 3000);
  }
  /* A carta aberta ampliada não cobre nada de outra carta: 12 pares nas três medidas, com uma carta de
   * problema. Primeiro uma carta aberta sozinha; depois ela e a vizinha (na linha e na coluna) abertas no
   * erro. A caixa desenhada de cada aberta (com a ampliação e a inclinação) cruza 0 px² com a caixa do
   * conteúdo (o texto ou a figura) de todas as outras cartas e 0 px² com a outra aberta. */
  const medirCobertura = ids => pag.evaluate(abertas => {
    const caixa = r => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
    const cruza = (a, b) => { const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t); return w > 0 && h > 0 ? w * h : 0; };
    const conteudo = c => {
      let u = null;
      c.querySelectorAll('.jm-c-miolo > *').forEach(x => { const r = x.getBoundingClientRect(); if (!r.width) return; u = u ? { l: Math.min(u.l, r.left), t: Math.min(u.t, r.top), r: Math.max(u.r, r.right), b: Math.max(u.b, r.bottom) } : caixa(r); });
      return u;
    };
    const poses = abertas.map(id => caixa(document.getElementById('jm-c-' + id).querySelector('.jm-c-pose').getBoundingClientRect()));
    let sobreConteudo = 0, conteudos = 0;
    document.querySelectorAll('#jm-mesa .jm-carta').forEach(c => {
      if (abertas.indexOf(c.getAttribute('data-carta')) >= 0) return;
      const k = conteudo(c);
      if (!k) return;
      conteudos++;
      poses.forEach(p => { sobreConteudo += cruza(p, k); });
    });
    const b0 = document.getElementById('jm-c-' + abertas[0]).getBoundingClientRect();
    return { sobreConteudo: Math.round(sobreConteudo), entreAbertas: poses.length > 1 ? Math.round(cruza(poses[0], poses[1])) : 0, conteudos,
      cw: Math.round(b0.width), aberta: Math.round(poses[0].r - poses[0].l) };
  }, ids);
  let comProblema = 0;
  for (const [vw, vh] of [[1024, 640], [800, 1280], [1280, 800]]) {
    await pag.setViewport({ width: vw, height: vh, hasTouch: true });
    await esperar('a mesa refeita', () => pag.evaluate(w => window.innerWidth === w, vw), Boolean, 3000);
    await pausa(450);   // o giro refaz a mesa 120 ms depois do último resize
    for (const dir of ['linha', 'coluna']) {
      const ev = (await partida(pag)).estado, cols = await pag.evaluate(() => new Set(Array.from(document.querySelectorAll('#jm-mesa .jm-carta')).map(b => b.style.left)).size);
      const prob = ev.tabuleiro.cartas.map(c => c.face.k === 'prob');
      const cand = [];
      for (let i = 0; i < ev.cartas.length; i++) {
        const k = dir === 'linha' ? i + 1 : i + cols;
        if (k >= ev.cartas.length || (dir === 'linha' && Math.floor(i / cols) !== Math.floor(k / cols))) continue;
        if (ev.cartas[i].estado !== 'oculta' || ev.cartas[k].estado !== 'oculta' || ev.chaves[i] === ev.chaves[k]) continue;
        cand.push({ ids: prob[k] && !prob[i] ? [ev.tabuleiro.cartas[k].id, ev.tabuleiro.cartas[i].id] : [ev.tabuleiro.cartas[i].id, ev.tabuleiro.cartas[k].id], prob: prob[i] || prob[k] });
      }
      cand.sort((x, y) => y.prob - x.prob);
      const par2 = cand[0];
      if (par2.prob) comProblema++;
      await clicar(pag, '#jm-c-' + par2.ids[0]);
      await pausa(300);
      const uma = await medirCobertura([par2.ids[0]]);
      await clicar(pag, '#jm-c-' + par2.ids[1]);
      await esperar('as duas vizinhas no erro', () => pag.evaluate(() => document.querySelectorAll('#jm-mesa .jm-carta.erro').length), v => v === 2, 3000);
      await pausa(300);
      const duas = await medirCobertura(par2.ids);
      conf('12 pares a ' + vw + 'x' + vh + ' (carta de ' + uma.cw + ' px, aberta com ' + uma.aberta + ' px' + (par2.prob ? ', com uma carta de problema' : '') + '), na ' + dir +
        ': a aberta sozinha e as duas abertas no erro cobrem 0 px² do conteúdo das outras ' + duas.conteudos + ' cartas e 0 px² uma da outra',
        [uma.sobreConteudo, duas.sobreConteudo, duas.entreAbertas, duas.conteudos >= 22], [0, 0, 0, true]);
      await pag.evaluate(() => document.querySelector('#jm-mesa').click());
      await esperar('o erro escondeu', async () => (await partida(pag)).estado.fase, v => v === 'escolhendo_primeira', 3000);
      await pausa(200);
    }
  }
  conf('as medidas da carta aberta passaram por uma carta de problema', comProblema > 0, true);
  await esperar('a mesa refeita deitada', () => pag.evaluate(() => window.innerWidth === 1280 && document.querySelector('#jogo-memoria').getAttribute('data-orient') === 'paisagem'), Boolean, 3000);
  await pausa(300);
  await terminar(pag);
  await esperar('o fim', () => existe(pag, '#jm-ver-resumo'), Boolean, 6000);
  conf('12 lanternas acesas', await lanternasAcesas(pag), 12);
  // a fala do fim fica; com a fala longa e dois jogadores, ela não cobre o título, o placar nem os botões
  const noFim = await pag.evaluate(() => {
    const b = document.querySelector('#jm-balao');
    if (!b || b.hidden) return { fala: 0, cobertos: -1, resumoPorCima: false };
    const r = b.getBoundingClientRect(), cruza = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
    const alvos = Array.from(document.querySelectorAll('#jm-lado .jm-fim-tit, #jm-lado .jm-ficha, #jm-lado .jm-fim button')).filter(e => e.getClientRects().length);
    const bt = document.querySelector('#jm-ver-resumo').getBoundingClientRect(), topo = document.elementFromPoint(bt.left + bt.width / 2, bt.top + bt.height / 2);
    return { fala: b.textContent.length, cobertos: alvos.filter(e => cruza(r, e.getBoundingClientRect())).map(e => e.id || e.className), resumoPorCima: !!topo && !!topo.closest('#jm-ver-resumo') };
  });
  conf('no fim, com a fala longa do Lume, o balão não cobre o título, as fichas nem os botões, e o Resumo da aula recebe o toque',
    [noFim.fala > 60, noFim.cobertos, noFim.resumoPorCima], [true, [], true]);
  await clicar(pag, '#jm-ver-resumo');
  // dois toques seguidos em "Só na nota minha": entra uma vez só
  await pag.waitForSelector('#jm-res-nota', { visible: true, timeout: 8000 });
  await pag.evaluate(() => { const b = document.querySelector('#jm-res-nota'); b.click(); b.click(); });
  await esperar('a clareira fechou', () => aberto(pag, 'modal-jogo-memoria'), v => !v, 6000);
  const notaOk = await esperar('a nota só dela gravada', async () => ((await banco(pag)).aulas.find(a => a.id === AULA) || {}).notaPrivada || '', v => /Jogamos a Memória/.test(v), 8000);
  await pausa(600);
  conf('Só na nota minha, com dois toques: o texto vai para a nota privada uma vez só',
    [notaOk.ok, ((((await banco(pag)).aulas.find(a => a.id === AULA) || {}).notaPrivada || '').match(/Jogamos/g) || []).length], [true, 1]);
  await fecharAula(pag);

  // ====================================================================
  secao('7. O modo teste da Biblioteca não grava nada');
  const aparelhoAntes = await chavesDoAparelho(pag), bancoAntes = JSON.stringify(await banco(pag));
  await H.irParaAba(pag, 'biblioteca');
  await esperar('o atalho Jogos', () => existe(pag, '#bib-jogos-topo, #bib-abrir-jogos'), Boolean, 8000);
  await pag.evaluate(() => { const b = document.querySelector('#bib-jogos-topo, #bib-abrir-jogos'); b.click(); });
  await esperar('o botão do teste da Memória', () => existe(pag, '#jogos-testar-memoria'), Boolean, 8000);
  conf('Jogos tem o botão do Jogo da Memória', await texto(pag, '#jogos-testar-memoria'), 'Jogo da Memória');
  await clicar(pag, '#jogos-testar-memoria');
  await esperar('o começar do teste', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 5000);
  conf('o começar do teste avisa que nada fica salvo', /Nada fica salvo/.test(await texto(pag, '#mem-aviso-teste')), true);
  // as figuras (pizza, barra, cubos, sólido, planificação): 12 pares só de figura
  await clicar(pag, '#mem-limpar');
  for (const t of ['figura_fracao_5', 'solidos_5', 'planificacoes_5', 'volume_5']) await clicar(pag, '.jmc-tema[data-familia="' + t + '"]');
  await clicar(pag, '.jmc-tam[data-pares="12"]');
  await jogar(pag);
  /* A largura útil é a de dentro da borda da frente; a figura é a caixa do que está
   * desenhado (a união das formas do svg, sem o traço). A carta para baixo também
   * tem a frente montada: a medida não precisa virar. */
  const figuras = await pag.evaluate(() => Array.from(document.querySelectorAll('#jm-mesa .jm-carta')).map(b => {
    const fig = b.querySelector('.jm-figura svg');
    if (!fig) return null;
    const frente = b.querySelector('.jm-c-frente'), fr = frente.getBoundingClientRect(), borda = parseFloat(getComputedStyle(frente).borderLeftWidth) || 0;
    let x0 = Infinity, x1 = -Infinity;
    fig.querySelectorAll('circle, ellipse, rect, path').forEach(s => { if (s.classList.contains('jm-f-fio')) return; const r = s.getBoundingClientRect(); if (!r.width) return; x0 = Math.min(x0, r.left); x1 = Math.max(x1, r.right); });
    return { tipo: (b._rotulo || '').split(' ')[0], razao: Math.round((x1 - x0) / (fr.width - 2 * borda) * 1000) / 1000 };
  }).filter(Boolean));
  const tiposDeFigura = Array.from(new Set(figuras.map(f => f.tipo))).sort();
  const pequenas = figuras.filter(f => f.razao < 0.8);
  if (pequenas.length) console.log('   figuras abaixo de 80%: ' + JSON.stringify(pequenas));
  conf('as figuras ocupam 80% ou mais da largura útil da carta (' + figuras.length + ' figuras: ' + tiposDeFigura.join(', ') + '; a menor com ' +
    (figuras.length ? Math.round(Math.min.apply(null, figuras.map(f => f.razao)) * 100) : 0) + '%)', [figuras.length >= 8, tiposDeFigura.length >= 3, pequenas.length], [true, true, 0]);
  // o leitor de tela: o sólido e a planificação dizem qual (nada de "um sólido")
  const rotulosGeo = await pag.evaluate(() => Array.from(document.querySelectorAll('#jm-mesa .jm-carta')).map(b => b._rotulo || '').filter(r => /^(Desenho|Planificação) d/.test(r)));
  conf('o leitor de tela diz qual sólido e qual planificação (' + rotulosGeo.slice(0, 3).join('; ') + ')',
    [rotulosGeo.length > 0, rotulosGeo.filter(r => /de um sólido/.test(r)).length], [true, 0]);
  const ids = await pag.evaluate(() => Array.from(document.querySelectorAll('#jm-mesa .jm-carta')).map(b => b.getAttribute('data-carta')).slice(0, 6));
  for (let k = 0; k + 1 < ids.length; k += 2) {
    await clicar(pag, '#jm-c-' + ids[k]);
    await clicar(pag, '#jm-c-' + ids[k + 1]);
    await pausa(700);
    await pag.evaluate(() => { const m = document.querySelector('#jm-mesa'); if (m) m.click(); });
    await pausa(400);
  }
  await clicar(pag, '#jm-pausar');
  await clicar(pag, '#jm-pausa-sair');
  await esperar('a clareira fechou', () => aberto(pag, 'modal-jogo-memoria'), v => !v, 4000);
  conf('o teste não deixou nada no aparelho nem no banco', [JSON.stringify(await chavesDoAparelho(pag)) === JSON.stringify(aparelhoAntes), JSON.stringify(await banco(pag)) === bancoAntes], [true, true]);

  // ====================================================================
  secao('8. Sem erros');
  conf('nenhum erro de página', pag.errosDePagina, []);
  conf('nenhum erro de console', doConsole, []);
})().then(() => H.fim(amb)(), e => H.fim(amb)(e));
