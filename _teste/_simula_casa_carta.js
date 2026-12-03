/* _simula_casa_carta.js (integridade pedagógica dos jogos)
 *
 * Joga partidas inteiras da Trilha em circuito no motor puro (jogos.js), com
 * semente, e MEDE o que a criança vê do ponto de vista do conteúdo:
 *   - em cada casa de assunto, a carta que saiu é do assunto da casa?
 *     (quando não é: o assunto da casa ainda tinha carta no monte, ou acabou?)
 *   - quantas cartas de cada assunto saíram, contra a parte dele no baralho;
 *   - quantas vezes a mesma carta apareceu na partida;
 *   - quais assuntos do baralho não têm casa no tabuleiro.
 * Não tem navegador nem tela. Quem usa: testa_integridade_pedagogica.js (com
 * baralhos sintéticos) e a auditoria (docs/game-studio/games/trilha-de-cartas/
 * 13-AUDITORIA-PEDAGOGICA.md), pela linha de comando:
 *
 *   node _teste/_simula_casa_carta.js <baralho.json> [--partidas 200] [--acerto 0.7]
 *        [--tamanho media] [--professora] [--semente aud]
 *
 * O arquivo de baralho pode ter um baralho ou uma lista. Nada é gravado.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const Jogos = require(path.join(__dirname, '..', 'jogos.js'));

/* Um gerador próprio com semente (o do motor não é exportado): mulberry32. */
function gerador(semente) {
  let s = 0;
  const t = String(semente);
  for (let i = 0; i < t.length; i++) s = (Math.imul(s ^ t.charCodeAt(i), 0x01000193) + 0x9E3779B9) >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/* Aprova todas as cartas (a auditoria olha o baralho inteiro, como se ela
 * tivesse aprovado tudo). */
function aprovarTudo(dado) {
  const mud = {};
  dado.cartas.forEach(c => { mud[c.id] = 'aprovada'; });
  return Jogos.mudarAprovacao(dado, null, mud, '2026-12-03T10:00:00.000Z');
}

/* Uma partida. opcoes: { semente, tamanho, professora (bool), acerto (0 a 1),
 * motor (o módulo, para a prova trocar por um envenenado) }. Devolve as
 * medidas da partida. */
function simular(dado, opcoes) {
  const o = Object.assign({ semente: 's', tamanho: 'media', professora: false, acerto: 0.7 }, opcoes || {});
  const J = o.motor || Jogos;
  const ap = aprovarTudo(dado);
  const m = J.montarMonte(dado, ap, o.historico || {}, o.opcao || 'repetir', o.semente + '|monte');
  if (!m.cartas.length) return { vazio: true, viradas: 0, distintas: 0, repetidas: 0, maisVista: 0, casasDeAssunto: 0, casaOutroAssunto: 0, casaOutroComCartaNoMonte: 0,
    porAssunto: {}, exemplos: [], semCasa: [], registros: [], fim: 'monte vazio' };
  const cartas = {}, premios = {}, assuntoDe = {};
  m.cartas.forEach(it => {
    cartas[it.cartaId] = { assunto: it.carta.assunto, nivel: it.carta.nivel, tipo: it.carta.tipo };
    premios[it.cartaId] = it.carta.premio;
    assuntoDe[it.cartaId] = it.carta.assunto;
  });
  const jogadores = [{ id: 'aluno', nome: 'Teste' }];
  if (o.professora) jogadores.push({ id: 'professora', nome: 'Professora' });
  const assuntos = dado.baralho.assuntos || [];
  let e = J.novaPartida({ circuito: true, tamanho: o.tamanho, jogadores, monte: m.cartas.map(it => it.cartaId), premios, cartas, assuntos,
    semente: o.semente + '|partida', professora: o.professora ? 'professora' : null, professoraAtras: !!o.professora, duelo: true, ajuda: true });
  const sorte = gerador(o.semente + '|respostas');
  const med = {
    viradas: 0, porAssunto: {}, vistas: {}, casasDeAssunto: 0, casaOutroAssunto: 0, casaOutroComCartaNoMonte: 0,
    exemplos: [], semCasa: assuntos.filter((_, i) => !e.circuito.some(c => c.tipo === 'assunto' && c.assunto === i)), fim: null, passos: 0
  };
  assuntos.forEach(a => { med.porAssunto[a] = 0; });
  while (!e.fim && med.passos++ < 5000) {
    if (!e.dado && !e.aberta) { e = J.jogar(e, { tipo: 'rolar' }); continue; }
    if (e.dado && !e.aberta) {
      if (['sorte', 'descanso', 'largada'].indexOf(e.dado.tipo) >= 0) { e = J.jogar(e, { tipo: 'andar' }); continue; }
      const antes = e, casa = e.circuito[e.dado.casa], tipo = e.dado.tipo;
      e = J.jogar(e, { tipo: 'virar' });
      if (!e.aberta) continue;
      const id = e.aberta.cartaId, assunto = assuntoDe[id];
      med.viradas++;
      med.porAssunto[assunto] = (med.porAssunto[assunto] || 0) + 1;
      med.vistas[id] = (med.vistas[id] || 0) + 1;
      if (tipo === 'assunto' && casa && casa.assunto !== null && casa.assunto !== undefined) {
        med.casasDeAssunto++;
        const daCasa = assuntos[casa.assunto];
        if (assunto !== daCasa) {
          med.casaOutroAssunto++;
          // o assunto da casa ainda tinha carta disponível (no monte ou voltando já na hora)?
          const devidas = antes.voltam.filter(v => v.naRodada <= antes.rodada).map(v => v.cartaId);
          const havia = devidas.concat(antes.monte).some(x => assuntoDe[x] === daCasa);
          if (havia) med.casaOutroComCartaNoMonte++;
          if (med.exemplos.length < 3) med.exemplos.push({ casa: daCasa, carta: id, assuntoDaCarta: assunto, havia });
        }
      }
      continue;
    }
    const res = sorte() < o.acerto ? 'certo' : 'errado';
    if (e.aberta.tipo === 'duelo') {
      const rs = {};
      (e.aberta.duelistas || []).forEach(d => { rs[d] = res; });
      e = J.jogar(e, { tipo: 'responder', resultados: rs });
    } else e = J.jogar(e, { tipo: 'responder', resultado: res });
  }
  med.fim = e.fim ? e.fim.motivo : 'sem fim';
  med.registros = e.registros.map(r => ({ cartaId: r.cartaId, jogadorId: r.jogadorId, resultado: r.resultado }));
  med.distintas = Object.keys(med.vistas).length;
  med.repetidas = Object.keys(med.vistas).filter(k => med.vistas[k] > 1).length;
  med.maisVista = Object.keys(med.vistas).reduce((a, k) => Math.max(a, med.vistas[k]), 0);
  return med;
}

/* Várias partidas do mesmo baralho, somadas. */
function medir(dado, opcoes) {
  const o = Object.assign({ partidas: 200, semente: 'aud' }, opcoes || {});
  const assuntos = dado.baralho.assuntos || [];
  const soma = { partidas: o.partidas, viradas: 0, distintas: 0, repetidas: 0, maisVista: 0, casasDeAssunto: 0, casaOutroAssunto: 0, casaOutroComCartaNoMonte: 0,
    partidasComCasaOutro: 0, porAssunto: {}, noBaralho: {}, semCasa: [], fins: {}, exemplos: [] };
  assuntos.forEach(a => { soma.porAssunto[a] = 0; soma.noBaralho[a] = dado.cartas.filter(c => c.assunto === a).length; });
  for (let i = 0; i < o.partidas; i++) {
    const m = simular(dado, Object.assign({}, o, { semente: o.semente + '|' + i }));
    ['viradas', 'distintas', 'repetidas', 'casasDeAssunto', 'casaOutroAssunto', 'casaOutroComCartaNoMonte'].forEach(k => { soma[k] += m[k]; });
    soma.maisVista = Math.max(soma.maisVista, m.maisVista);
    if (m.casaOutroAssunto) soma.partidasComCasaOutro++;
    Object.keys(m.porAssunto).forEach(a => { soma.porAssunto[a] = (soma.porAssunto[a] || 0) + m.porAssunto[a]; });
    soma.semCasa = m.semCasa;
    soma.fins[m.fim] = (soma.fins[m.fim] || 0) + 1;
    if (soma.exemplos.length < 3 && m.exemplos.length) soma.exemplos.push(m.exemplos[0]);
  }
  return soma;
}

/* O uso de verdade: o MESMO aluno joga `n` partidas seguidas do mesmo baralho,
 * com a opção padrão ("novas e as que errou"), e o histórico de uma entra na
 * seguinte. O monte encolhe de partida em partida; é aí que o assunto da casa
 * acaba. Devolve, por ordem da partida (1ª, 2ª...), as medidas somadas de
 * `series` alunos fictícios. */
function medirSequencia(dado, opcoes) {
  const o = Object.assign({ series: 100, n: 4, semente: 'seq' }, opcoes || {});
  const porOrdem = [];
  for (let k = 0; k < o.n; k++) porOrdem.push({ partidas: 0, vazias: 0, monte: 0, casasDeAssunto: 0, casaOutroAssunto: 0, comCasaOutro: 0, fimPorMonte: 0 });
  for (let s = 0; s < o.series; s++) {
    let hist = {};
    for (let k = 0; k < o.n; k++) {
      const m = simular(dado, Object.assign({}, o, { semente: o.semente + '|' + s + '|' + k, historico: hist, opcao: 'novas_e_erradas' }));
      const p = porOrdem[k];
      if (m.vazio) { p.vazias++; continue; }
      p.partidas++;
      p.casasDeAssunto += m.casasDeAssunto; p.casaOutroAssunto += m.casaOutroAssunto;
      if (m.casaOutroAssunto) p.comCasaOutro++;
      if (m.fim === 'monte') p.fimPorMonte++;
      // como o app: a última resposta do ALUNO a cada carta entra no histórico
      m.registros.filter(r => r.jogadorId === 'aluno').forEach(r => { hist = Jogos.registrarResposta(hist, dado.baralho.id, r.cartaId, r.resultado, new Date(2026, 11, 3)); });
    }
  }
  return porOrdem;
}

module.exports = { simular, medir, medirSequencia, aprovarTudo, gerador };

if (require.main === module) {
  const args = process.argv.slice(2);
  const comValor = ['--partidas', '--acerto', '--tamanho', '--semente', '--sequencia'];
  const arq = args.find((a, i) => !a.startsWith('--') && comValor.indexOf(args[i - 1]) < 0);
  const opc = (nome, padrao) => { const i = args.indexOf('--' + nome); return i >= 0 ? args[i + 1] : padrao; };
  if (!arq) { console.error('uso: node _teste/_simula_casa_carta.js <baralho.json> [--partidas N] [--acerto 0.7] [--tamanho media] [--professora] [--semente s]'); process.exit(2); }
  const lido = JSON.parse(fs.readFileSync(arq, 'utf8').replace(/^\uFEFF/, ''));
  const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : 'n/a';
  (Array.isArray(lido) ? lido : [lido]).forEach(dado => {
    const s = medir(dado, { partidas: Number(opc('partidas', 200)), acerto: Number(opc('acerto', 0.7)), tamanho: opc('tamanho', 'media'),
      professora: args.indexOf('--professora') >= 0, semente: opc('semente', 'aud') });
    console.log('== ' + dado.baralho.id + ' (' + dado.cartas.length + ' cartas, ' + (dado.baralho.assuntos || []).length + ' assuntos)');
    console.log('   partidas: ' + s.partidas + ' | fim: ' + JSON.stringify(s.fins) + ' | cartas viradas por partida: ' + (s.viradas / s.partidas).toFixed(1) +
      ' | distintas: ' + (s.distintas / s.partidas).toFixed(1) + ' | cartas que repetiram por partida: ' + (s.repetidas / s.partidas).toFixed(2) + ' | a mais vista: ' + s.maisVista + ' vezes');
    console.log('   casas de assunto: ' + s.casasDeAssunto + ' | carta de OUTRO assunto: ' + s.casaOutroAssunto + ' (' + pct(s.casaOutroAssunto, s.casasDeAssunto) +
      '), em ' + s.partidasComCasaOutro + ' das ' + s.partidas + ' partidas | destas, com carta do assunto ainda disponível: ' + s.casaOutroComCartaNoMonte);
    console.log('   assuntos sem casa no tabuleiro: ' + (s.semCasa.length ? s.semCasa.join('; ') : 'nenhum'));
    Object.keys(s.porAssunto).forEach(a => {
      console.log('     ' + a + ': no baralho ' + pct(s.noBaralho[a], dado.cartas.length) + ' | nas partidas ' + pct(s.porAssunto[a], s.viradas));
    });
    if (s.exemplos.length) console.log('   exemplo: ' + JSON.stringify(s.exemplos[0]));
    if (args.indexOf('--sequencia') >= 0) {
      medirSequencia(dado, { series: 100, n: Number(opc('sequencia', 4)), acerto: Number(opc('acerto', 0.7)), tamanho: opc('tamanho', 'media'),
        professora: args.indexOf('--professora') >= 0, semente: opc('semente', 'aud') }).forEach((p, k) => {
        console.log('   ' + (k + 1) + 'ª partida seguida (novas e as que errou): jogadas ' + p.partidas + ' de 100, sem carta para começar ' + p.vazias +
          ' | carta de outro assunto em ' + pct(p.casaOutroAssunto, p.casasDeAssunto) + ' das casas de assunto, em ' + p.comCasaOutro + ' partidas | acabou por falta de carta: ' + p.fimPorMonte);
      });
    }
  });
}
