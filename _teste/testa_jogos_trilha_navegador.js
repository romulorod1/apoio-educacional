/* testa_jogos_trilha_navegador.js (módulo de jogos, J2: a Trilha jogável)
 *
 * De ponta a ponta no navegador, sem nuvem, com um aluno SINTÉTICO ("Ana
 * Teste") e um baralho SINTÉTICO aprovado (o da Ana, de _jogos_sinteticos.js,
 * com 8 cartas a mais: 4 de alternativas e 4 de fração):
 *
 *   1. o bloco "Jogar" na janela da aula aparece só para o aluno com baralho
 *      aprovado (o Leo, sem baralho, não tem bloco nem vazio);
 *   2. a janela de começar: o baralho, quem joga, o tamanho, as cartas já
 *      usadas com a frase "ainda não viu X de Y"; e o transbordo a 1280 x 800
 *      e a 360, 390 e 412 px, com a letra normal e em 130%;
 *   3. a partida 1 (Curta, "Novas e as que errou"): a primeira carta errada
 *      mostra a resposta certa e a explicação e VOLTA 3 rodadas depois; as
 *      outras certas (a fração digitada numa forma equivalente vale); a dica
 *      custa 1 casa; a comemoração aparece e um toque a pula; "Continuar
 *      depois" guarda a partida no aparelho, e ela volta igual depois de
 *      recarregar a página; o Voltar do aparelho pausa; o fim abre o
 *      resultado, e "Pôr no relato" põe o texto no relato da aula (no campo e
 *      no banco) e grava o histórico do aluno;
 *   4. a partida 2 ("Só as novas", Longa): o monte só tem as que a Ana nunca
 *      viu e nenhuma carta se repete; "Só na nota minha" vai para a nota só
 *      dela; com isso, as duas partidas passaram por todas as cartas;
 *   5. a partida 3 ("Pode repetir", com "reduzir movimento" do aparelho): sem
 *      confete e sem deslocamento; uma carta errada, Encerrar, e "Descartar"
 *      ainda grava o histórico e não mexe no relato;
 *   6. "Só as novas" com todas já vistas: Começar fica desligado e a frase diz
 *      por quê;
 *   7. a Trilha a 1280 x 800 e a 800 x 1280 (o tablet deitado e em pé), com a
 *      carta aberta e sem ela, sem transbordo;
 *   8. o CSS do jogo anima só transform e opacidade.
 *
 * Venenos (a prova TEM de ver o defeito, e passa dizendo que viu):
 *   --envenenado-certa-vira-errada   o toque vale a posição na tela, sem o mapa
 *                                    das alternativas embaralhadas (app.js);
 *   --envenenado-sem-equivalente     a fração equivalente é recusada (jogos.js);
 *   --envenenado-errada-nao-volta    a carta errada não volta (jogos.js);
 *   --envenenado-historico-nao-grava o fim não grava o histórico (app.js);
 *   --envenenado-novas-repete        "Só as novas" põe no monte as já vistas (jogos.js);
 *   --envenenado-relato-sem-a-aula   sem a janela da aula por baixo, Pôr no relato
 *                                    segue e grava o histórico (app.js);
 *   --envenenado-partida-dobra       a mesma partida entra duas vezes no histórico
 *                                    (jogos.js; o app que morreu no meio da saída);
 *   --envenenado-republicada-fica    a carta republicada com conteúdo novo continua
 *                                    na partida guardada (app.js);
 *   --envenenado-texto-some-no-conflito  com a aula mudada em outro aparelho, a
 *                                    janela do resultado fecha e o texto se perde (app.js).
 *
 * Opções: --prints <pasta> guarda os prints das telas (dados fictícios);
 * --desempenho mede o tempo de quadro numa troca de vez com o perfil de
 * desempenho do Chrome (tracing) e imprime a conta. Porta 9161.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./_bib_navegador.js');
const S = require('./_jogos_sinteticos.js');
const { conf, secao, esperar, pausa } = H;

const ler = nome => fs.readFileSync(path.join(H.RAIZ, nome), 'utf8').replace(/\r\n/g, '\n');
const FONTES = { app: ['/app.js', ler('app.js')], jogos: ['/jogos.js', ler('jogos.js')] };
const VENENOS = {
  '--envenenado-certa-vira-errada': ['app', '          var original = Jogos.indiceOriginal({ ordem: ordem }, pos);\n', '          var original = pos;\n'],
  '--envenenado-sem-equivalente': ['jogos', "      if (igual(dado, certo)) return { resultado: 'certo' };\n",
    "      if (igual(dado, certo) && (typeof resposta !== 'string' || resposta.indexOf('/') < 0 || irredutivel(resposta))) return { resultado: 'certo' };\n"],
  '--envenenado-errada-nao-volta': ['jogos', "      if (acao.resultado === 'errado') e.voltam.push(", "      if (false) e.voltam.push("],
  '--envenenado-historico-nao-grava': ['app', '      db.ajustes[chave] = Jogos.registrarPartida(db.ajustes[chave] || {}, p.id, p.baralhoId, doAluno, new Date()).historico;\n',
    '      db.ajustes[chave] = db.ajustes[chave] || {};\n'],
  '--envenenado-partida-dobra': ['jogos', '    if (feitas.indexOf(partidaId) >= 0) return { historico: antes, jaEstava: true };', '    if (false) return { historico: antes, jaEstava: true };'],
  '--envenenado-republicada-fica': ['app', "    var vale = function (id) { return !!porId[id] && estados[id] === 'aprovada'; };", '    var vale = function (id) { return !!porId[id]; };'],
  '--envenenado-texto-some-no-conflito': ['app', '        if (ok) { terminar(', '        if (true) { terminar('],
  '--envenenado-relato-sem-a-aula': ['app', "    if (destino !== 'descartar' && !janelaDaAulaDaPartida(p.aulaId)) {\n", "    if (false) {\n"],
  '--envenenado-novas-repete': ['jogos', "    if (op === 'novas') escolhidas = embaralhar(naoVistas, aleatorio);", "    if (op === 'novas') escolhidas = embaralhar(aprovadas, aleatorio);"]
};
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
/* Num veneno, a prova para assim que a propriedade dele é vista: o fluxo
 * pela tela já divergiu (a carta certa virou errada, e o resto não diz mais
 * nada). O que veio antes passou como sempre. */
const vistoOVeneno = () => !!MODO && vistos.indexOf(MODO) >= 0;
async function acabarNoVeneno(pag) {
  conf('nenhum erro de página até aqui', pag.errosDePagina, []);
  conf('o veneno ' + MODO + ' foi visto, e a prova para aqui', true, true);
}
const trocas = {};
if (MODO) { const [qual, de, para] = VENENOS[MODO]; trocas[FONTES[qual][0]] = FONTES[qual][1].split(de).join(para); }
const amb = H.criarAmbiente(9161, 'nath_jogos_j2', trocas);

/* ---------- o baralho da Ana: o sintético e mais 8 cartas (alternativas e frações) ---------- */
function baralhoDaAna() {
  const d = S.baralhoAna();
  const alts = [['1/3 + 1/3', ['2/3', '2/9', '1/3', '1/9'], 0], ['3/5 - 1/5', ['4/5', '2/5', '2/10', '3/25'], 1],
    ['2 x 1/4', ['1/8', '2/8', '1/2', '3/4'], 2], ['1/2 de 10', ['2', '20', '10', '5'], 3]];
  alts.forEach((a, i) => d.cartas.push(S.carta('fx-a' + (i + 1), 'Frações', 'alternativas', { comando: 'Calcule', enunciado: a[0], alternativas: a[1], certa: a[2] })));
  const frs = [['1/3', '2/3 - 1/3'], ['2/5', '1/5 + 1/5'], ['3/4', '1/4 * 3'], ['1/6', '1/2 - 1/3']];
  frs.forEach((f, i) => d.cartas.push(S.carta('fx-n' + (i + 1), 'Frações', 'numero', { comando: 'Calcule', enunciado: f[1].replace('*', 'x'), resposta: f[0], conta: f[1] })));
  return d;
}
const BARALHO = baralhoDaAna();
const PORID = Object.fromEntries(BARALHO.cartas.map(c => [c.id, c]));
const TOTAL = BARALHO.cartas.length;   // 18
const AULA = 'aula-ana', ALUNO = 'ana';

/* ---------- ajudas ---------- */
const existe = (pag, s) => pag.evaluate(sel => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, s);
const texto = (pag, s) => pag.evaluate(sel => { const e = document.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; }, s);
const aberto = (pag, id) => pag.evaluate(i => { const e = document.getElementById(i); return !!(e && e.classList.contains('aberto')); }, id);
const partida = pag => pag.evaluate(a => { try { return JSON.parse(localStorage.getItem('jogo-partida:' + a)); } catch (e) { return null; } }, AULA);
const cartasDoHist = h => Object.keys(h || {}).filter(k => k.indexOf('/') > 0);
const somaVezes = h => cartasDoHist(h).reduce((s, k) => s + h[k].vezes, 0);
/* Republica uma carta do baralho com outro conteúdo (como o publicador faria),
 * direto no banco: a prova recarrega o app depois. */
const republicar = (pag, cartaId, explicacao) => pag.evaluate(async (bid, cid, ex) => {
  const d = await Store.carregar();
  d.ajustes['jogo:baralho:' + bid].cartas.find(c => c.id === cid).explicacao = ex;
  await Store.salvar(d);
}, BARALHO.baralho.id, cartaId, explicacao);
/* Um registro da aula que chega de outro aparelho (o mesmo arranjo do
 * testa_aula_salva_sozinha): pelo Store.aplicarRecebidos, com carimbo novo. */
let carimboDaChegada = 0;
const chegaDaNuvem = (pag, id, mudanca) => pag.evaluate(async (id, mudanca, n) => {
  const carimbo = '2099-01-' + String(n).padStart(2, '0') + 'T00:00:00.000000Z';
  await new Promise((resolve, reject) => {
    const req = indexedDB.open('apoio-educacional');
    req.onsuccess = () => {
      const b = req.result;
      const t = b.transaction('saida', 'readwrite');
      t.objectStore('saida').clear();
      t.oncomplete = () => { b.close(); resolve(); };
      t.onerror = () => { b.close(); reject(t.error); };
    };
    req.onerror = () => reject(req.error);
  });
  const local = (await Store.lerRegistros()).find(r => r.id === 'aula:' + id);
  const dados = Object.assign({}, local.dados, mudanca);
  const contas = await Store.aplicarRecebidos([{ id: local.id, tipo: 'aula', atualizadoEm: carimbo.slice(0, 23) + 'Z', apagadoEm: null,
    aparelho: 'ap000000000001', esquema: 1, servidorEm: carimbo, updateTime: carimbo, dados }]);
  return contas.aplicados;
}, id, mudanca, ++carimboDaChegada);
const banco = pag => pag.evaluate(async () => { const d = await Store.carregar(); return { ajustes: d.ajustes, aulas: d.aulas }; });
async function clicar(pag, sel) {
  await pag.waitForSelector(sel, { visible: true, timeout: 8000 });
  await pag.click(sel);
}
async function print(pag, nome) {
  if (!PRINTS) return;
  fs.mkdirSync(PRINTS, { recursive: true });
  await pag.screenshot({ path: path.join(PRINTS, nome + '.png') });
}

/* A varredura de transbordo dentro de uma janela: nada rola de lado por
 * dentro, nada passa da borda da tela e nenhum texto sai da caixa. Diz
 * quantos elementos olhou (quem procura diz quanto olhou). */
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
/* A janela aberta, nas larguras de celular (a janela aberta segura o modo do
 * aparelho: o app não troca de tela com uma janela aberta). */
async function transbordoNasLarguras(pag, raiz, nomeJanela) {
  for (const [l, a] of [[360, 740], [390, 844], [412, 915]]) {
    for (const esc of [1, 1.3]) {
      await pag.setViewport({ width: l, height: a, hasTouch: true });
      await letra(pag, esc);
      await pausa(250);
      await semTransbordo(pag, raiz, nomeJanela + ' a ' + l + ' x ' + a + ', letra ' + Math.round(esc * 100) + '%');
    }
  }
  await letra(pag, 1);
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await pausa(250);
}

/* ---------- responder uma carta, certo ou errado, pela tela ---------- */
async function digitar(pag, valor) {
  for (const ch of String(valor)) await clicar(pag, '.jt-tecla[data-tecla="' + (ch === '.' ? ',' : ch) + '"]');
}
async function responder(pag, c, certo, comDica) {
  if (comDica && c.dica) await clicar(pag, '#jt-quero-dica');
  if (c.tipo === 'alternativas') {
    const sel = certo ? '.jt-alt[data-original="' + c.certa + '"]' : '.jt-alt[data-original="' + ((c.certa + 1) % c.alternativas.length) + '"]';
    await clicar(pag, sel);
    return { tipo: c.tipo };
  }
  if (c.tipo === 'vf') { await clicar(pag, (c.resposta === certo) ? '#jt-verdadeiro' : '#jt-falso'); return { tipo: c.tipo }; }
  if (c.tipo === 'numero') {
    const r = String(c.resposta);
    let equivalente = false;
    if (r.indexOf('/') >= 0) {
      let [n, d] = r.split('/').map(Number);
      if (!certo) { n = 7; d = 9; } else if (!c.simplificar) { n *= 2; d *= 2; equivalente = true; }
      await clicar(pag, '#jt-caixa-0'); await digitar(pag, n);
      await clicar(pag, '#jt-caixa-1'); await digitar(pag, d);
    } else await digitar(pag, certo ? r : '999');
    await clicar(pag, '#jt-conferir');
    return { tipo: c.tipo, equivalente };
  }
  if (c.tipo === 'pares') {
    const n = c.pares.length;
    for (let i = 0; i < n; i++) {
      await clicar(pag, '.jt-par[data-lado="f"][data-i="' + i + '"]');
      const alvo = c.pares[certo ? i : (i + 1) % n][1];
      const j = await pag.evaluate(t => { const b = Array.from(document.querySelectorAll('.jt-par[data-lado="v"]')).find(x => x.getAttribute('data-texto') === t); return b ? b.getAttribute('data-i') : null; }, alvo);
      await clicar(pag, '.jt-par[data-lado="v"][data-i="' + j + '"]');
    }
    await clicar(pag, '#jt-conferir');
    return { tipo: c.tipo };
  }
  if (c.tipo === 'aberta') {
    await clicar(pag, '#jt-mostrar-resposta');
    await clicar(pag, certo ? '#jt-acertou' : '#jt-ainda-nao');
    return { tipo: c.tipo };
  }
  throw new Error('tipo sem resposta na prova: ' + c.tipo);
}
/* Espera o desfecho de uma resposta: a explicação do erro, a vez seguinte
 * pronta (Pegar carta ligado) ou a janela do resultado. */
async function desfecho(pag) {
  const r = await esperar('o desfecho da resposta', () => pag.evaluate(() => {
    if (document.querySelector('#jt-explica')) return 'erro';
    const f = document.getElementById('modal-jogo-fim');
    if (f && f.classList.contains('aberto')) return 'fim';
    const p = document.querySelector('#jt-pegar');
    if (p && !p.disabled) return 'vez';
    return null;
  }), Boolean, 8000);
  return r.ok ? r.valor : null;
}
async function abrirAula(pag, id) {
  await H.irParaAba(pag, 'agenda');
  await pag.click('[data-aula-id="' + id + '"]');
  const ok = await esperar('a aula abriu', () => aberto(pag, 'modal-aula'), Boolean, 8000);
  return ok.ok;
}
async function fecharAula(pag) {
  await pag.evaluate(() => { const b = document.querySelector('#modal-aula .fechar'); if (b) b.click(); });
  await esperar('a aula fechou', () => aberto(pag, 'modal-aula'), v => !v, 8000);
}

/* Joga uma partida até o fim (ou até `parar`), pela tela. `plano(c, n)`
 * diz, para a carta n (0, 1...), se a resposta é certa e se usa a dica. */
async function jogar(pag, plano, extra) {
  extra = extra || {};
  const tiradas = [];
  for (let n = 0; n < 40; n++) {
    if (extra.parar && extra.parar(n, tiradas)) return { tiradas, fim: false };
    const antes = await partida(pag);
    await clicar(pag, '#jt-pegar');
    const abriu = await esperar('a carta abriu', () => pag.evaluate(() => {
      const c = document.querySelector('#jt-carta');
      const f = document.getElementById('modal-jogo-fim');
      return c ? c.getAttribute('data-carta') : (f && f.classList.contains('aberto') ? 'FIM' : null);
    }), Boolean, 8000);
    if (!abriu.ok) throw new Error('a carta não abriu');
    if (abriu.valor === 'FIM') return { tiradas, fim: true };
    const id = abriu.valor, c = PORID[id];
    const p = plano(c, n, tiradas);
    const vezAntes = antes.estado.vez, rodada = antes.estado.rodada;
    if (extra.naCarta) await extra.naCarta(c, n);
    const info = await responder(pag, c, p.certo, p.dica);
    if (extra.depoisDeResponder) await extra.depoisDeResponder(c, n, p);
    const d = await desfecho(pag);
    const depois = await partida(pag);
    const ultimo = depois ? depois.estado.registros[depois.estado.registros.length - 1] : null;
    tiradas.push({ id, n, rodada, vez: vezAntes, certoPedido: p.certo, resultado: ultimo ? ultimo.resultado : null, andou: ultimo ? ultimo.andou : null,
      dica: !!p.dica, equivalente: !!info.equivalente, tipo: c.tipo, voltou: antes ? null : null, desfecho: d });
    if (extra.depoisDoDesfecho) await extra.depoisDoDesfecho(c, n, d);
    if (d === 'erro') {
      await clicar(pag, '#jt-continuar');
      const d2 = await esperar('depois do Continuar', () => pag.evaluate(() => {
        const f = document.getElementById('modal-jogo-fim');
        if (f && f.classList.contains('aberto')) return 'fim';
        const b = document.querySelector('#jt-pegar'); return b && !b.disabled ? 'vez' : null;
      }), Boolean, 8000);
      if (d2.valor === 'fim') return { tiradas, fim: true };
    }
    if (d === 'fim') return { tiradas, fim: true };
    if (!d) throw new Error('a resposta não teve desfecho (carta ' + id + ')');
  }
  /* 40 cartas sem fim: só acontece com a correção errada (num veneno, a carta
   * certa vira errada e volta para sempre). A prova encerra pela pausa, como
   * ela faria, e as propriedades dizem o que viram. */
  await clicar(pag, '#jt-pausar');
  await clicar(pag, '#jt-encerrar');
  await esperar('o resultado abriu', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000);
  return { tiradas, fim: true, encerradaPelaProva: true };
}

async function comecar(pag, opcoes) {
  await clicar(pag, '#aula-jogar-botao');
  const ok = await esperar('a janela de começar abriu', () => aberto(pag, 'modal-jogo-comecar'), Boolean, 8000);
  if (!ok.ok) throw new Error('a janela de começar não abriu');
  // J4: esta prova é a da trilha linear, que segue como a regra "Só o prêmio da carta"
  await clicar(pag, '#corpo-modal-jogo-comecar [data-regra="premio"]');
  if (opcoes.casas) await clicar(pag, '#corpo-modal-jogo-comecar [data-casas="' + opcoes.casas + '"]');
  if (opcoes.opcao) await clicar(pag, '#corpo-modal-jogo-comecar [data-opcao="' + opcoes.opcao + '"]');
}
async function iniciar(pag) {
  await clicar(pag, '#jogo-comecar');
  const ok = await esperar('a Trilha abriu', () => pag.evaluate(() => {
    const t = document.getElementById('modal-jogo-trilha'), c = document.getElementById('modal-jogo-comecar');
    return t.classList.contains('aberto') && !c.classList.contains('aberto') && !!document.querySelector('#jt-pegar');
  }), Boolean, 8000);
  return ok.ok;
}

(async function () {
  secao('0. A prova se confere');
  conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
  Object.keys(VENENOS).forEach(m => conf('a âncora de ' + m + ' aparece uma vez só', FONTES[VENENOS[m][0]][1].split(VENENOS[m][1]).length - 1, 1));
  const Jogos = require(path.join(H.RAIZ, 'jogos.js'));
  conf('o baralho de prova passa no conferidor do app (' + TOTAL + ' cartas)', Jogos.conferirParaGravar(BARALHO).erros, []);
  const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
  conf('esta prova e o bloco do J2 no app.js e no styles.css não têm travessão',
    [TRAV.test(ler('_teste/testa_jogos_trilha_navegador.js')), TRAV.test(ler('app.js').split('// ================= jogos (J2)')[1] || 'x'),
      TRAV.test(ler('styles.css').split('jogos (J2): a Trilha')[1] || 'x')], [false, false, false]);

  secao('8. O CSS do jogo anima só transform e opacidade');
  const css = ler('styles.css').split('/* ==================== jogos (J2): a Trilha jogável no tablet')[1] || '';
  const transicoes = (css.match(/transition:[^;}]+/g) || []).map(t => t.replace('transition:', '').trim());
  const props = transicoes.map(t => t.split(',').map(x => x.trim().split(/\s+/)[0])).reduce((a, b) => a.concat(b), []).filter(x => x !== 'none');
  const quadros = (css.match(/@keyframes[^{]+\{([^{}]*\{[^}]*\})+\s*\}/g) || []).join(' ');
  const propsQuadros = (quadros.match(/\{([^{}]*)\}/g) || []).map(b => b.slice(1, -1).split(';').map(x => x.split(':')[0].trim()).filter(Boolean))
    .reduce((a, b) => a.concat(b), []);
  console.log('   transições: ' + JSON.stringify(props) + '; nos quadros-chave: ' + JSON.stringify(Array.from(new Set(propsQuadros))));
  conf('as transições do jogo existem e são só de transform e opacidade', props.length > 0 && props.every(p => p === 'transform' || p === 'opacity'), true);
  conf('os quadros-chave do jogo existem e mexem só em transform e opacidade', propsQuadros.length > 0 && propsQuadros.every(p => p === 'transform' || p === 'opacity'), true);

  await amb.subir();
  const pag = await amb.pagina();
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async (baralho, aula, aluno) => {
    const d = await Store.carregar();
    const hoje = Core.hojeIso();
    d.alunos = [{ id: aluno, nome: 'Ana Teste', ativo: true, precos: [] }, { id: 'leo', nome: 'Leo Teste', ativo: true, precos: [] }];
    d.series = [];
    d.aulas = [
      { id: aula, alunoId: aluno, data: hoje, hora: '10:00', duracaoMin: 60, status: 'realizada', cobravel: true, notaTexto: 'Relato que já estava.', notaPrivada: '', anexos: [] },
      { id: 'aula-leo', alunoId: 'leo', data: hoje, hora: '14:00', duracaoMin: 60, status: 'realizada', cobravel: true, notaTexto: '', notaPrivada: '', anexos: [] }
    ];
    d.resumos = [];
    d.ajustes = d.ajustes || {};
    d.ajustes['jogo:baralho:' + baralho.baralho.id] = baralho;
    const todas = {};
    baralho.cartas.forEach(c => { todas[c.id] = 'aprovada'; });
    d.ajustes['jogo:aprovacao:' + baralho.baralho.id] = Jogos.mudarAprovacao(baralho, null, todas, '2026-11-16T10:00:00.000Z');
    await Store.salvar(d);
  }, BARALHO, AULA, ALUNO);
  await H.abrirApp(pag, amb.ORIGEM);

  // ====================================================================
  secao('1. O bloco Jogar na janela da aula');
  conf('a aula do Leo abriu', await abrirAula(pag, 'aula-leo'), true);
  // F4 da Memória: sem baralho, o bloco mostra só o Jogo da Memória (o motor tem conteúdo para o ano); a Trilha não aparece
  conf('o Leo não tem baralho: nada da Trilha no bloco Jogar, só o Jogo da Memória', [await existe(pag, '#aula-jogar-botao'), await existe(pag, '#aula-jogar-conta'),
    await existe(pag, '#aula-jogar #aula-memoria-botao')], [false, false, true]);
  await fecharAula(pag);
  conf('a aula da Ana abriu', await abrirAula(pag, AULA), true);
  conf('o bloco Jogar aparece na coluna Preparar, com as cartas prontas', [await existe(pag, '#janela-aula-preparar #aula-jogar'), await texto(pag, '#aula-jogar-conta'),
    await texto(pag, '#aula-jogar-botao')], [true, TOTAL + ' cartas prontas', 'Jogar']);
  await print(pag, 'j2-1-aula-com-jogar');

  // ====================================================================
  secao('2. A janela de começar');
  await comecar(pag, {});
  conf('o título, o jogo, o baralho e o padrão das cartas já usadas', [await texto(pag, '#titulo-modal-jogo-comecar'), await existe(pag, '#jogo-escolhido'),
    await texto(pag, '#jogo-baralho-titulo'), await pag.evaluate(() => document.querySelector('[data-opcao="novas_e_erradas"]').getAttribute('aria-pressed')),
    await pag.evaluate(() => document.querySelector('[data-casas="30"]').getAttribute('aria-pressed'))],
    ['Jogar com Ana', true, BARALHO.baralho.titulo, 'true', 'true']);
  conf('a frase das cartas já usadas', await texto(pag, '#jogo-frase-monte'), 'Ana ainda não viu ' + TOTAL + ' das ' + TOTAL + ' cartas.');
  conf('quem joga: a Ana sempre; Convidado e Você para ligar', await pag.evaluate(() => Array.from(document.querySelectorAll('.jc-chip')).map(b => b.textContent.trim() + ':' + (b.getAttribute('aria-pressed') || 'fixo'))),
    ['Ana:fixo', 'Convidado:false', 'Você:false']);
  await semTransbordo(pag, '#modal-jogo-comecar .modal', 'a janela de começar a 1280 x 800');
  await print(pag, 'j2-2-comecar');
  await transbordoNasLarguras(pag, '#modal-jogo-comecar .modal', 'a janela de começar');
  await clicar(pag, '#corpo-modal-jogo-comecar [data-casas="15"]');
  conf('Curta escolhida', await pag.evaluate(() => document.querySelector('[data-casas="15"]').getAttribute('aria-pressed')), 'true');

  // ====================================================================
  secao('3. A partida 1: Curta, "Novas e as que errou"');
  conf('Começar abre a Trilha em tela cheia', await iniciar(pag), true);
  const p1 = await partida(pag);
  conf('a partida está guardada no aparelho (localStorage), com 15 casas, as estrelas e o monte das ' + TOTAL, [!!p1, p1 && p1.estado.casas, p1 && p1.estado.estrelas, p1 && p1.estado.monte.length],
    [true, 15, [5, 11], TOTAL]);
  conf('e não foi para o banco (fora da sincronia)', await pag.evaluate(async () => Object.keys((await Store.carregar()).ajustes || {}).filter(k => /partida/.test(k))), []);
  conf('o tabuleiro: 16 casas (INÍCIO, 1 a 14 e CHEGADA), as estrelas nas casas 5 e 11, um peão com a inicial', [
    await pag.evaluate(() => document.querySelectorAll('.jt-casa').length),
    await pag.evaluate(() => Array.from(document.querySelectorAll('.jt-casa-estrela')).map(g => Number(g.getAttribute('data-casa')))),
    await pag.evaluate(() => Array.from(document.querySelectorAll('.jt-peao')).map(g => g.textContent.trim()))], [16, [5, 11], ['A']]);
  conf('o painel: a vez, Pegar carta, o placar e a Pipa com o balão', [await texto(pag, '#jt-vez-nome'), await existe(pag, '#jt-pegar'),
    await texto(pag, '#jt-placar .jt-jog-onde'), await existe(pag, '.jt-fala .jt-pipa'), await texto(pag, '#jt-balao')],
    ['Ana', true, 'Casa 0 de 15', true, 'Sua vez, Ana! Toque em Pegar carta.']);
  conf('as letras do jogo (Baloo 2, em letras/) carregaram, sem 404', [await pag.evaluate(() => document.fonts.load('800 24px "Baloo 2"').then(l => l.length > 0)),
    amb.quatrocentos.filter(r => /letras/.test(r))], [true, []]);
  await semTransbordo(pag, '#jogo-trilha', 'a Trilha a 1280 x 800');
  await print(pag, 'j2-3-trilha');

  let republicada = null;
  let errada = null, viuFesta = false, pulou = false, dicaVista = null, voltaPausou = null, retomou = null, ultimaVolta = false, transbordoCarta = false;
  const plano1 = (c, n, tiradas) => {
    if (n === 0) return { certo: false };
    return { certo: true, dica: !dicaVista && !!c.dica && n > 0 };
  };
  const r1 = await jogar(pag, plano1, {
    naCarta: async (c, n) => {
      if (!transbordoCarta) {
        transbordoCarta = true;
        await pausa(300);   // a entrada da carta (220 ms)
        await semTransbordo(pag, '#jogo-trilha', 'a Trilha com a carta aberta a 1280 x 800');
        await print(pag, 'j2-4-carta');
        await pag.setViewport({ width: 800, height: 1280, hasTouch: true });
        await pausa(300);
        await semTransbordo(pag, '#jogo-trilha', 'a Trilha com a carta aberta a 800 x 1280 (em pé)');
        await print(pag, 'j2-5-carta-em-pe');
        await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
        await pausa(300);
      }
    },
    depoisDeResponder: async (c, n, p) => {
      if (p.dica && !dicaVista) {
        dicaVista = { id: c.id, premio: c.premio };
      }
      if (n === 2 && p.certo) {
        // a comemoração aparece e um toque em qualquer lugar a pula, sem pegar carta
        const festa = await esperar('a comemoração aparece', () => existe(pag, '#jt-festa'), Boolean, 1500);
        viuFesta = festa.ok;
        if (viuFesta) {
          const t0 = Date.now();
          await pag.click('#jt-mesa');
          const foi = await esperar('o toque pulou a comemoração', () => pag.evaluate(() => !document.querySelector('#jt-festa') && !document.querySelector('#jt-carta')), Boolean, 600);
          pulou = foi.ok && Date.now() - t0 < 600;
        }
      }
    },
    depoisDoDesfecho: async (c, n, d) => {
      if (n === 0) {
        errada = { id: c.id, tipo: c.tipo, explica: await texto(pag, '#jt-explica'), certaMarcada: c.tipo === 'alternativas' ? await pag.evaluate(() => { const e = document.querySelector('.jt-alt.certa'); return e ? Number(e.getAttribute('data-original')) : null; }) : null };
        await print(pag, 'j2-6-erro');
      }
      if (await pag.evaluate(() => { const u = document.querySelector('#jt-ultima-volta'); return !!u && !u.hidden; })) ultimaVolta = true;
      if (n === 1 && d === 'vez' && voltaPausou === null) {
        // o Voltar do aparelho pausa; Continuar depois guarda; recarregar e Continuar volta igual
        await pag.evaluate(() => history.back());
        voltaPausou = (await esperar('o Voltar abriu a pausa', () => existe(pag, '#jt-pausa'), Boolean, 3000)).ok && await aberto(pag, 'modal-jogo-trilha');
        await pausa(300);
        await print(pag, 'j2-7-pausa');
        const antes = await partida(pag);
        await clicar(pag, '#jt-continuar-depois');
        await esperar('a Trilha fechou', () => aberto(pag, 'modal-jogo-trilha'), v => !v, 5000);
        const botao = await texto(pag, '#aula-jogar-botao');
        await H.abrirApp(pag, amb.ORIGEM);
        await abrirAula(pag, AULA);
        const botaoDepois = await texto(pag, '#aula-jogar-botao');
        await clicar(pag, '#aula-jogar-botao');
        await esperar('a Trilha voltou', () => aberto(pag, 'modal-jogo-trilha'), Boolean, 5000);
        const depois = await partida(pag);
        retomou = { botao, botaoDepois, igual: JSON.stringify(antes.estado) === JSON.stringify(depois.estado), placar: (await texto(pag, '#jt-placar .jt-jog-onde') || '').split(' · ')[0],
          esperado: 'Casa ' + antes.estado.posicoes[ALUNO] + ' de 15' };
        /* Lente A, item 4: a carta republicada com conteúdo novo (voltou a "para
         * conferir") sai da partida guardada ao retomar. Depois o conteúdo
         * aprovado volta, para o resto da prova contar as 18. */
        const guardadaAntes = await partida(pag);
        const alvo = guardadaAntes.estado.monte[0], original = PORID[alvo].explicacao;
        const sairEGuardar = async () => {
          await clicar(pag, '#jt-pausar'); await clicar(pag, '#jt-continuar-depois');
          await esperar('a Trilha fechou', () => aberto(pag, 'modal-jogo-trilha'), v => !v, 5000);
        };
        const voltarATrilha = async () => {
          await H.abrirApp(pag, amb.ORIGEM); await abrirAula(pag, AULA); await clicar(pag, '#aula-jogar-botao');
          await esperar('a Trilha voltou', () => aberto(pag, 'modal-jogo-trilha'), Boolean, 5000);
        };
        await sairEGuardar();
        await republicar(pag, alvo, 'Explicação nova, republicada.');
        await voltarATrilha();
        const depoisRep = await partida(pag);
        republicada = { alvo, saiu: depoisRep.estado.monte.indexOf(alvo) < 0 && !depoisRep.estado.voltam.some(v => v.cartaId === alvo),
          resto: depoisRep.estado.monte.length === guardadaAntes.estado.monte.length - 1 };
        await sairEGuardar();
        await republicar(pag, alvo, original);
        await voltarATrilha();
      }
    }
  });
  console.log('   partida 1: ' + r1.tiradas.map(t => t.id + (t.resultado === 'certo' ? '+' : t.resultado === 'errado' ? 'x' : '~') + (t.equivalente ? '(eq)' : '')).join(' '));
  conf('a partida 1 terminou com a janela do resultado', r1.fim && await aberto(pag, 'modal-jogo-fim'), true);
  // a correção: cada resposta pela tela foi contada como a prova pediu (a certa como certa, a errada como errada)
  const pedidasCertas = r1.tiradas.filter(t => t.certoPedido);
  const alts1 = pedidasCertas.filter(t => t.tipo === 'alternativas');
  prop('toda resposta pela tela foi contada como a prova pediu (' + r1.tiradas.length + ' cartas, ' + alts1.length + ' de alternativas certas)',
    pedidasCertas.length > 0 && r1.tiradas.every(t => t.resultado === (t.certoPedido ? 'certo' : 'errado')), ['--envenenado-certa-vira-errada', '--envenenado-sem-equivalente']);
  if (vistoOVeneno()) return acabarNoVeneno(pag);
  prop('a carta republicada com conteúdo novo saiu da partida guardada ao retomar (' + (republicada && republicada.alvo) + ')',
    !!republicada && republicada.saiu && republicada.resto, '--envenenado-republicada-fica');
  if (vistoOVeneno()) return acabarNoVeneno(pag);
  // a carta errada
  conf('a primeira carta, respondida errado, mostrou a explicação e que volta, sem perder casa', !!errada && /Não foi dessa vez, Ana\./.test(errada.explica) &&
    errada.explica.indexOf(PORID[errada.id].explicacao) >= 0 && /volta daqui a 3 rodadas/.test(errada.explica), true);
  if (errada && errada.tipo === 'alternativas') conf('e marcou a alternativa certa do baralho', errada.certaMarcada, PORID[errada.id].certa);
  const voltas = r1.tiradas.filter(t => errada && t.id === errada.id);
  prop('a carta errada VOLTA depois de 3 rodadas (e não antes)', voltas.length >= 2 && voltas[1].rodada >= voltas[0].rodada + 3 && voltas[1].n >= 3, '--envenenado-errada-nao-volta');
  if (vistoOVeneno()) return acabarNoVeneno(pag);
  conf('a comemoração apareceu e um toque a pulou sem abrir carta', [viuFesta, pulou], [true, true]);
  if (dicaVista) {
    const td = r1.tiradas.filter(t => t.id === dicaVista.id && t.dica)[0];
    conf('a dica custou 1 casa (prêmio ' + dicaVista.premio + ', andou ' + (td ? td.andou : '?') + ', fora a estrela)', !!td && (td.andou === dicaVista.premio - 1 || td.andou === dicaVista.premio), true);
  } else console.log('   (nenhuma carta com dica saiu nesta partida)');
  conf('o Voltar do aparelho abriu a pausa, com a Trilha aberta', voltaPausou, true);
  conf('Continuar depois: o bloco diz Continuar, antes e depois de recarregar, e a partida volta igual', retomou && [retomou.botao, retomou.botaoDepois, retomou.igual, retomou.placar],
    ['Continuar', 'Continuar', true, retomou ? retomou.esperado : '']);
  const fim1 = await partida(pag);
  if (fim1 && Jogos.naUltimaVolta(fim1.estado)) conf('a "Última volta" apareceu quando a Ana entrou nas 5 últimas casas', ultimaVolta, true);

  // o resultado
  const res1 = Jogos.resumoDaPartida(fim1.estado.registros, BARALHO, { jogo: 'Trilha', nome: 'Ana', jogadorId: ALUNO, artigo: '' });
  conf('o resultado: o título, as certas e o texto sugerido', [await texto(pag, '#titulo-modal-jogo-fim'), await texto(pag, '#jogo-fim-certas'),
    await pag.evaluate(() => document.querySelector('#jogo-fim-texto').value)],
    [fim1.estado.fim.motivo === 'chegada' ? 'Ana chegou ao fim da Trilha' : (fim1.estado.fim.motivo === 'monte' ? 'As cartas acabaram' : 'Partida encerrada'), String(res1.certas), res1.texto]);
  conf('onde errou: a carta errada, com a resposta dada', await pag.evaluate(() => Array.from(document.querySelectorAll('#jogo-fim-erros .jf-erro')).map(e => e.getAttribute('data-carta'))),
    res1.erradas.map(x => x.cartaId));
  await semTransbordo(pag, '#modal-jogo-fim .modal', 'o resultado a 1280 x 800');
  await print(pag, 'j2-8-resultado');
  await transbordoNasLarguras(pag, '#modal-jogo-fim .modal', 'o resultado');
  /* Lente A, item 1: o app morreu depois de gravar o histórico e antes de
   * apagar a partida. A prova fecha o resultado (a partida fica guardada),
   * grava no banco o histórico desta partida como a saída gravaria, recarrega
   * o app e volta pelo "Ver o resultado": Pôr no relato não pode gravar as
   * mesmas respostas outra vez. */
  await pag.evaluate(() => document.querySelector('#modal-jogo-fim .fechar').click());
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  const pGuardada = await partida(pag);
  conf('fechar o resultado deixa a partida guardada (com o id dela), e o bloco oferece Ver o resultado',
    [!!pGuardada && !!pGuardada.estado.fim && /^p:/.test(pGuardada.id), await texto(pag, '#aula-jogar-botao')], [true, 'Ver o resultado']);
  const histSimulado = await pag.evaluate(async (p, aluno) => {
    const d = await Store.carregar();
    const k = 'jogo:historico:' + aluno;
    d.ajustes[k] = Jogos.registrarPartida(d.ajustes[k] || {}, p.id, p.baralhoId, p.estado.registros.filter(r => r.jogadorId === aluno), new Date()).historico;
    await Store.salvar(d);
    return d.ajustes[k];
  }, pGuardada, ALUNO);
  await H.abrirApp(pag, amb.ORIGEM);
  await abrirAula(pag, AULA);
  await clicar(pag, '#aula-jogar-botao');
  conf('Ver o resultado abre a janela de novo', (await esperar('o resultado abriu de novo', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000)).ok, true);
  // ela edita o texto e põe no relato
  const textoFinal = res1.texto + ' Bom trabalho.';
  await pag.$eval('#jogo-fim-texto', (e, t) => { e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); }, textoFinal);
  await clicar(pag, '#jogo-fim-relato');
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  conf('o texto entrou no campo do relato da aula, depois do que já estava', await pag.evaluate(() => document.querySelector('#campo-nota-texto').value),
    'Relato que já estava.\n\n' + textoFinal);
  const noBanco = await esperar('o relato no banco', async () => (await banco(pag)).aulas.find(a => a.id === AULA).notaTexto, v => v === 'Relato que já estava.\n\n' + textoFinal, 6000);
  conf('e no banco: o relato da aula gravou pelo caminho do salvar sozinho', noBanco.ok, true);
  const h1 = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  const respondidas1 = Array.from(new Set(fim1.estado.registros.filter(r => r.jogadorId === ALUNO).map(r => r.cartaId)));
  prop('a mesma partida não entrou duas vezes no histórico: Pôr no relato depois do app que morreu deixa o histórico igual ao já gravado',
    JSON.stringify(h1) === JSON.stringify(histSimulado) && (h1._partidas || []).indexOf(pGuardada.id) >= 0, '--envenenado-partida-dobra');
  if (vistoOVeneno()) return acabarNoVeneno(pag);
  conf('o histórico tem cada carta que a Ana respondeu (' + respondidas1.length + '), com a errada vista 2 vezes e por último certa',
    respondidas1.length > 0 && respondidas1.every(id => h1[BARALHO.baralho.id + '/' + id]) &&
      (!errada || (h1[BARALHO.baralho.id + '/' + errada.id] && h1[BARALHO.baralho.id + '/' + errada.id].vezes === 2 && h1[BARALHO.baralho.id + '/' + errada.id].resultado === 'certo')), true);
  if (vistoOVeneno()) return acabarNoVeneno(pag);
  conf('a partida saiu do aparelho, e o bloco volta a Jogar', [await partida(pag), await texto(pag, '#aula-jogar-botao')], [null, 'Jogar']);

  // ====================================================================
  secao('4. A partida 2: "Só as novas", Longa');
  await comecar(pag, { casas: 45, opcao: 'novas' });
  const vistas1 = cartasDoHist(h1).length;
  conf('a frase: o que ela ainda não viu', await texto(pag, '#jogo-frase-monte'),
    'Ana ainda não viu ' + (TOTAL - vistas1) + ' das ' + TOTAL + ' cartas.' + (cartasDoHist(h1).some(k => h1[k].resultado !== 'certo') ? ' Errou ' + cartasDoHist(h1).filter(k => h1[k].resultado !== 'certo').length + ' da última vez.' : ''));
  conf('Começar abre a Trilha', await iniciar(pag), true);
  const p2 = await partida(pag);
  prop('o monte de "Só as novas" tem só as ' + (TOTAL - vistas1) + ' que ela nunca viu', p2.estado.monte.length === TOTAL - vistas1 &&
    p2.estado.monte.every(id => !h1[BARALHO.baralho.id + '/' + id]), '--envenenado-novas-repete');
  if (vistoOVeneno()) return acabarNoVeneno(pag);
  conf('e o painel diz quantas há no monte', await texto(pag, '#jt-monte-conta'), (TOTAL - vistas1) + ' cartas no monte');
  const r2 = await jogar(pag, () => ({ certo: true }));
  console.log('   partida 2: ' + r2.tiradas.map(t => t.id + (t.resultado === 'certo' ? '+' : 'x') + (t.equivalente ? '(eq)' : '')).join(' '));
  prop('nenhuma carta da partida 2 tinha sido vista na partida 1', r2.tiradas.every(t => !h1[BARALHO.baralho.id + '/' + t.id]), '--envenenado-novas-repete');
  const pedidas2 = r2.tiradas;
  prop('toda resposta certa da partida 2 foi contada como certa', pedidas2.length > 0 && pedidas2.every(t => t.resultado === 'certo'), ['--envenenado-certa-vira-errada', '--envenenado-sem-equivalente']);
  if (vistoOVeneno()) return acabarNoVeneno(pag);
  // a cobertura: entre as duas partidas, todas as cartas, então o veneno das alternativas e o da fração foram exercitados
  const todas12 = new Set(r1.tiradas.map(t => t.id).concat(r2.tiradas.map(t => t.id)));
  const equivalentes = r1.tiradas.concat(r2.tiradas).filter(t => t.equivalente);
  conf('as duas partidas passaram por todas as ' + TOTAL + ' cartas (a prova olhou todas)', todas12.size, TOTAL);
  conf('a fração digitada numa forma equivalente apareceu ' + equivalentes.length + ' vezes (a prova exercitou a regra)', equivalentes.length >= 4, true);
  prop('e valeu como certa em todas', equivalentes.every(t => t.resultado === 'certo'), '--envenenado-sem-equivalente');
  const foraDoLugar = (p, t) => { const c = PORID[t.id], it = p.itens[t.id]; return c.tipo === 'alternativas' && t.certoPedido && it && it.ordem && it.ordem.indexOf(c.certa) !== c.certa; };
  const embaralhadas = r1.tiradas.filter(t => foraDoLugar(p1, t)).concat(r2.tiradas.filter(t => foraDoLugar(p2, t)));
  conf('a prova exercitou o mapa das alternativas: ' + embaralhadas.length + ' cartas com a certa fora do lugar dela na tela', embaralhadas.length >= 1, true);
  await clicar(pag, '#jogo-fim-nota');
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  const notaOk = await esperar('a nota só dela no banco', async () => (await banco(pag)).aulas.find(a => a.id === AULA).notaPrivada, v => /^Jogamos a Trilha/.test(v || ''), 6000);
  conf('"Só na nota minha" pôs o texto na nota só dela (campo e banco), e o relato ficou como estava', [notaOk.ok,
    /^Jogamos a Trilha/.test(await pag.evaluate(() => document.querySelector('#campo-nota-privada').value)),
    (await banco(pag)).aulas.find(a => a.id === AULA).notaTexto], [true, true, 'Relato que já estava.\n\n' + textoFinal]);
  const h2 = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  prop('o histórico agora tem as ' + TOTAL + ' cartas', cartasDoHist(h2).length === TOTAL, '--envenenado-historico-nao-grava');
  if (vistoOVeneno()) return acabarNoVeneno(pag);

  // ====================================================================
  secao('5. A partida 3: "Pode repetir", com reduzir movimento; Encerrar e Descartar');
  await pag.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await comecar(pag, { casas: 30, opcao: 'repetir' });
  conf('Começar abre a Trilha', await iniciar(pag), true);
  let semConfete = null, peaoParado = null, uma = null;
  await jogar(pag, n => ({ certo: true }), {
    parar: (n) => n >= 2,
    depoisDeResponder: async (c, n) => {
      if (n !== 0) return;
      await pausa(60);
      semConfete = !(await existe(pag, '#jt-confete'));
      // com reduzir movimento o peão já está na casa final, sem transição
      peaoParado = await pag.evaluate(() => { const g = document.querySelector('.jt-peao'); return g ? getComputedStyle(g).transitionDuration : null; });
    }
  });
  conf('com reduzir movimento: sem confete e o peão sem transição', [semConfete, peaoParado], [true, '0s']);
  const antes3 = await partida(pag);
  const r3 = await jogar(pag, () => ({ certo: false }), { parar: n => n >= 1 });
  uma = r3.tiradas[0];
  await clicar(pag, '#jt-pausar');
  await clicar(pag, '#jt-encerrar');
  await esperar('o resultado abriu', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000);
  conf('Encerrar leva ao resultado: "Partida encerrada"', await texto(pag, '#titulo-modal-jogo-fim'), 'Partida encerrada');
  const relatoAntes = await pag.evaluate(() => [document.querySelector('#campo-nota-texto').value, document.querySelector('#campo-nota-privada').value]);
  /* Sem a janela desta aula aberta por baixo, "Pôr no relato" não grava nada
   * por fora (lente B do J2): o texto fica na janela do resultado, com o aviso,
   * e nem o relato nem o histórico mudam. A janela da aula "fecha" tirando a
   * marca de aberta (o que o app lê em janelaDaAulaAberta). */
  const bancoAntesSem = await banco(pag);
  await pag.evaluate(() => document.querySelector('#modal-aula').classList.remove('aberto'));
  await clicar(pag, '#jogo-fim-relato');
  await pausa(500);
  const bancoDepoisSem = await banco(pag);
  prop('sem a aula aberta, Pôr no relato não grava: o resultado fica aberto com o texto, o aviso pede para abrir a aula, e o banco não muda', [
    await aberto(pag, 'modal-jogo-fim'), /^Jogamos a Trilha/.test(await pag.evaluate(() => document.querySelector('#jogo-fim-texto').value)),
    /abra a aula desta partida/.test(await texto(pag, '#aviso-texto') || ''),
    bancoDepoisSem.aulas.find(a => a.id === AULA).notaTexto === bancoAntesSem.aulas.find(a => a.id === AULA).notaTexto,
    JSON.stringify(bancoDepoisSem.ajustes['jogo:historico:' + ALUNO]) === JSON.stringify(bancoAntesSem.ajustes['jogo:historico:' + ALUNO])
  ].every(Boolean), '--envenenado-relato-sem-a-aula');
  if (vistoOVeneno()) return acabarNoVeneno(pag);
  await pag.evaluate(() => document.querySelector('#modal-aula').classList.add('aberto'));
  await clicar(pag, '#jogo-fim-descartar');
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  await pausa(400);
  const h3 = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  const k3 = BARALHO.baralho.id + '/' + uma.id;
  prop('Descartar ainda grava o histórico: a carta errada agora tem uma vez a mais e "errado"',
    !!h3[k3] && h3[k3].vezes === (h2[k3] ? h2[k3].vezes : 0) + 1 && h3[k3].resultado === 'errado', '--envenenado-historico-nao-grava');
  conf('e não mexe no relato nem na nota', await pag.evaluate(() => [document.querySelector('#campo-nota-texto').value, document.querySelector('#campo-nota-privada').value]), relatoAntes);
  await pag.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);

  // ====================================================================
  secao('6. "Só as novas" com todas já vistas');
  await comecar(pag, { opcao: 'novas' });
  conf('Começar desligado e a frase diz por quê', [await pag.evaluate(() => document.querySelector('#jogo-comecar').disabled), await texto(pag, '#jogo-frase-monte')],
    [true, 'Ana já viu todas as ' + TOTAL + ' cartas. Errou 1 da última vez. Não sobrou carta nova: escolha outra opção.']);
  await pag.evaluate(() => document.querySelector('#modal-jogo-comecar .fechar').click());
  await esperar('a janela de começar fechou', () => aberto(pag, 'modal-jogo-comecar'), v => !v, 5000);

  // ====================================================================
  secao('6b. A aula mudou em outro aparelho com o resultado aberto (lente A, itens 2 e 3)');
  await comecar(pag, { casas: 15, opcao: 'repetir' });
  await iniciar(pag);
  await jogar(pag, () => ({ certo: true }), { parar: n => n >= 1 });
  await clicar(pag, '#jt-pausar');
  await clicar(pag, '#jt-encerrar');
  await esperar('o resultado abriu', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000);
  const h6a = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  // ela mexeu no relato da aula (sem gravar ainda) e chegou outro relato do celular: conflito
  await pag.evaluate(() => { document.querySelector('#campo-nota-texto').value += ' (escrito aqui)'; });
  conf('(arranjo) chegou do outro aparelho outro relato da aula', await chegaDaNuvem(pag, AULA, { notaTexto: 'Relato escrito no celular.' }), 1);
  await pausa(900);
  const texto6 = await pag.evaluate(() => document.querySelector('#jogo-fim-texto').value);
  await clicar(pag, '#jogo-fim-relato');
  await pausa(800);
  const ls6 = await partida(pag);
  const h6b = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  if (await aberto(pag, 'modal-jogo-fim')) await clicar(pag, '#jogo-fim-relato');   // de novo: o histórico não grava outra vez
  await pausa(800);
  const h6c = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  prop('com a aula mudada em outro aparelho, Pôr no relato não perde o texto: o resultado fica aberto com ele, o aviso diz o que houve, a partida fica guardada com o histórico já gravado (uma vez só, mesmo tocando de novo) e o relato do banco é o que chegou', [
    await aberto(pag, 'modal-jogo-fim'), await pag.evaluate(() => document.querySelector('#jogo-fim-texto').value) === texto6,
    /mudou em outro aparelho/.test(await texto(pag, '#aviso-texto') || ''),
    !!ls6 && ls6.historicoGravado === true && ls6.texto === texto6,
    somaVezes(h6b) === somaVezes(h6a) + 1 && somaVezes(h6c) === somaVezes(h6b),
    (await banco(pag)).aulas.find(a => a.id === AULA).notaTexto === 'Relato escrito no celular.'
  ].every(Boolean), '--envenenado-texto-some-no-conflito');
  if (vistoOVeneno()) return acabarNoVeneno(pag);
  await clicar(pag, '#jogo-fim-descartar');
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  await pausa(400);
  conf('Descartar depois do conflito: a partida sai do aparelho e o histórico não grava de novo',
    [await partida(pag), somaVezes((await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {}) === somaVezes(h6b)], [null, true]);
  // a aula em conflito fecha (a pergunta é aceita) e abre de novo, limpa, para a seção seguinte
  await fecharAula(pag);
  conf('a aula abre de novo depois do conflito', await abrirAula(pag, AULA), true);

  // ====================================================================
  secao('7. Três jogadores; a Trilha em pé (800 x 1280); o desempenho');
  await comecar(pag, { opcao: 'repetir' });
  await clicar(pag, '#corpo-modal-jogo-comecar [data-quem="convidado"]');
  await clicar(pag, '#corpo-modal-jogo-comecar [data-quem="professora"]');
  conf('Convidado e Você ligados', await pag.evaluate(() => Array.from(document.querySelectorAll('.jc-chip')).map(b => b.getAttribute('aria-pressed') || 'fixo')), ['fixo', 'true', 'true']);
  await iniciar(pag);
  conf('três peões (A, C e N) e o placar dos três, a Ana primeiro', [await pag.evaluate(() => Array.from(document.querySelectorAll('.jt-peao')).map(g => g.textContent.trim()).sort()),
    await pag.evaluate(() => Array.from(document.querySelectorAll('#jt-placar .jt-jog-nome')).map(e => e.textContent))], [['A', 'C', 'N'], ['Ana', 'Convidado', 'Nath']]);
  await semTransbordo(pag, '#jogo-trilha', 'a Trilha com três jogadores a 1280 x 800');
  conf('deitado, com três jogadores, o painel não rola por dentro', await pag.evaluate(() => { const l = document.querySelector('#jt-lado'); return l.scrollHeight <= l.clientHeight + 1; }), true);
  await print(pag, 'j2-10-tres-jogadores');
  const tres = await jogar(pag, () => ({ certo: true }), { parar: n => n >= 3 });
  conf('a vez passa: Ana, Convidado, Professora', tres.tiradas.map(t => t.vez), [0, 1, 2]);
  await pag.setViewport({ width: 800, height: 1280, hasTouch: true });
  await pausa(300);
  await semTransbordo(pag, '#jogo-trilha', 'a Trilha a 800 x 1280 (em pé)');
  conf('em pé, o tabuleiro e o painel cabem na tela, sem rolar a página', await pag.evaluate(() => {
    const t = document.querySelector('.jt-tabuleiro').getBoundingClientRect(), l = document.querySelector('#jt-lado');
    return t.height > 300 && l.getBoundingClientRect().bottom <= innerHeight + 1;
  }), true);
  await print(pag, 'j2-9-trilha-em-pe');
  await pag.setViewport({ width: 1280, height: 800, hasTouch: true });
  await pausa(300);
  conf('deitado, o painel não rola por dentro (cabe com um jogador)', await pag.evaluate(() => { const l = document.querySelector('#jt-lado'); return l.scrollHeight <= l.clientHeight + 1; }), true);
  if (DESEMPENHO) {
    /* O tempo de quadro numa troca de vez: o tracing do Chrome (o mesmo do
     * painel Desempenho) da resposta certa até a vez seguinte pronta. */
    await clicar(pag, '#jt-pegar');
    await pag.waitForSelector('#jt-carta');
    const id = await pag.$eval('#jt-carta', e => e.getAttribute('data-carta'));
    const arq = path.join(require('os').tmpdir(), 'j2_trace_' + process.pid + '.json');
    await pag.tracing.start({ path: arq, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'disabled-by-default-devtools.timeline.frame', 'blink', 'cc', 'gpu'] });
    await responder(pag, PORID[id], true);
    await desfecho(pag);
    await pausa(200);
    await pag.tracing.stop();
    const ev = JSON.parse(fs.readFileSync(arq, 'utf8')).traceEvents || [];
    const quadros = ev.filter(e => e.name === 'DrawFrame' || (e.name === 'Graphics.Pipeline' && e.args && e.args.step === 'SubmitCompositorFrame')).map(e => e.ts).sort((a, b) => a - b);
    const intervalos = [];
    for (let i = 1; i < quadros.length; i++) intervalos.push((quadros[i] - quadros[i - 1]) / 1000);
    const ordenados = intervalos.slice().sort((a, b) => a - b);
    const q = f => ordenados.length ? ordenados[Math.min(ordenados.length - 1, Math.floor(f * ordenados.length))].toFixed(1) : '?';
    const layouts = ev.filter(e => e.name === 'Layout').length;
    const longas = ev.filter(e => (e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask') && e.dur > 50000).length;
    console.log('   DESEMPENHO (troca de vez, ' + quadros.length + ' quadros): intervalo mediano ' + q(0.5) + ' ms, p95 ' + q(0.95) + ' ms, maior ' +
      (ordenados.length ? ordenados[ordenados.length - 1].toFixed(1) : '?') + ' ms; ' + layouts + ' layouts; ' + longas + ' tarefas acima de 50 ms');
    conf('o desempenho foi medido (quadros no trace)', quadros.length > 5, true);
    try { fs.unlinkSync(arq); } catch (e) { /* fica */ }
  }
  // o histórico é só do aluno: as respostas do convidado e da professora não entram
  const hAntes7 = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  const p7 = await partida(pag);
  const daAna7 = p7.estado.registros.filter(r => r.jogadorId === ALUNO).length;
  await clicar(pag, '#jt-pausar');
  await clicar(pag, '#jt-encerrar');
  await esperar('o resultado abriu', () => aberto(pag, 'modal-jogo-fim'), Boolean, 5000);
  conf('o resultado de três jogadores traz o placar', /^Placar: Ana na casa \d+, Convidado na casa \d+, Nath na casa \d+\.$/.test(await texto(pag, '#jogo-fim-placar') || ''), true);
  await clicar(pag, '#jogo-fim-descartar');
  await esperar('o resultado fechou', () => aberto(pag, 'modal-jogo-fim'), v => !v, 5000);
  await pausa(400);
  const hDepois7 = (await banco(pag)).ajustes['jogo:historico:' + ALUNO] || {};
  conf('o histórico ganhou só as ' + daAna7 + ' respostas da Ana (de ' + p7.estado.registros.length + ' na partida)', [somaVezes(hDepois7) - somaVezes(hAntes7), p7.estado.registros.length > daAna7], [daAna7, true]);
  conf('nenhum erro de página', pag.errosDePagina, []);
  if (MODO) conf('o veneno ' + MODO + ' foi visto por alguma propriedade', vistos.indexOf(MODO) >= 0, true);
})().then(() => H.fim(amb)(), e => H.fim(amb)(e));
