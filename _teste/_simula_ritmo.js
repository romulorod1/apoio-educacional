/* _simula_ritmo.js: o ritmo da Trilha em circuito, medido com o motor de verdade
 *
 * Joga partidas inteiras pela API pública do jogos.js (novaPartida e jogar),
 * só com dados SINTÉTICOS (cartas s0, s1...; jogadores a, b e professora), e
 * mede o que a criança sente: quantas casas cada jogada do aluno anda, quantas
 * jogadas e quantas cartas ele faz até a chegada. Serve à trava de ritmo
 * (testa_trilha_ritmo.js) e às tabelas de antes e depois.
 *
 * A política de respostas (declarada, igual para todos os jogadores): a carta
 * sai certa com a taxa de acerto do cenário; o resto se divide meio a meio
 * entre "em parte" e "errado"; nunca com a dica. As opções são as que a tela
 * usa (circuito, duelo e ajuda ligados) com a professora na partida e
 * "professora sempre atrás" ligada.
 *
 * Uso: node _simula_ritmo.js [--jogos <caminho do jogos.js>] [--partidas N]
 *        [--semente S] [--json <saida.json>] [--md <saida.md>] [--titulo T]
 */
'use strict';
const fs = require('fs');
const path = require('path');

const TAMANHOS = ['curta', 'media', 'longa'];
const ACERTOS = [0.6, 0.8, 0.95];
const ASSUNTOS = ['A', 'B', 'C'];
const TIPOS_DAS_CARTAS = ['alternativas', 'vf', 'numero', 'aberta'];

/* Um gerador próprio da política (o do motor fica intocado). */
function geradorDaPolitica(semente) {
  let s = 2166136261;
  for (const ch of String(semente)) { s ^= ch.charCodeAt(0); s = Math.imul(s, 16777619) >>> 0; }
  return () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
}
function cartasSinteticas(n) {
  const cartas = {}, ids = [];
  for (let i = 0; i < n; i++) {
    const id = 's' + i; ids.push(id);
    cartas[id] = { assunto: ASSUNTOS[i % 3], nivel: ['base', 'regular', 'aprofundamento'][Math.floor(i / 3) % 3], tipo: TIPOS_DAS_CARTAS[Math.floor(i / 9) % 4] };
  }
  return { cartas, ids };
}
function percentil(lista, p) {
  if (!lista.length) return null;
  const o = lista.slice().sort((a, b) => a - b);
  return o[Math.min(o.length - 1, Math.ceil(p * o.length) - 1)];
}
function media(lista) { return lista.length ? lista.reduce((a, b) => a + b, 0) / lista.length : null; }

/* Uma partida. Devolve as jogadas do aluno (cada rolada que andou ou
 * respondeu), as cartas e as jogadas de cada aluno, quem chegou e as
 * violações da regra da professora, conferidas depois de CADA ação. */
function jogarPartida(J, semente, cenario) {
  const { cartas, ids } = cartasSinteticas(cenario.cartas || 400);
  const alunos = cenario.alunos === 2 ? ['a', 'b'] : ['a'];
  const jogadores = alunos.map(id => ({ id, nome: id.toUpperCase() })).concat([{ id: 'professora', nome: 'Professora' }]);
  let e = J.novaPartida({ circuito: true, tamanho: cenario.tamanho, jogadores, monte: ids, cartas, assuntos: ASSUNTOS, semente: semente,
    professora: 'professora', professoraAtras: true, duelo: true, ajuda: true });
  const pol = geradorDaPolitica('politica|' + semente);
  const resultado = () => { const x = pol(); return x < cenario.acerto ? 'certo' : x < cenario.acerto + (1 - cenario.acerto) / 2 ? 'em_parte' : 'errado'; };
  const N = J.CASAS_DO_CIRCUITO;
  const jogadas = [], cartasDe = {}, roladasDe = {};
  alunos.concat(['professora']).forEach(id => { cartasDe[id] = 0; roladasDe[id] = 0; });
  let violacoes = 0, acoes = 0, primeira = null;
  const conferirProfessora = x => {
    const p = x.posicoes.professora, menor = J.alunoMaisAtrasado(x);
    if (p > 0 && p > menor - J.FOLGA_DA_PROFESSORA) violacoes++;
    if (p >= x.meta) violacoes++;
  };
  while (!e.fim && acoes++ < 3000) {
    const vez = e.jogadores[e.vez].id, antes = e.posicoes[vez];
    const rolado = J.jogar(e, { tipo: 'rolar' });
    conferirProfessora(rolado);
    roladasDe[vez]++;
    if (rolado.fim || (rolado.lance && rolado.lance.cochilo)) { e = rolado; continue; }
    const tipo = rolado.dado.tipo, dado = rolado.dado.valor;
    let depois;
    if (['sorte', 'descanso', 'largada'].indexOf(tipo) >= 0) depois = J.jogar(rolado, { tipo: 'andar' });
    else {
      const aberto = J.jogar(rolado, { tipo: 'virar' });
      if (aberto.fim) { e = aberto; break; }
      if (aberto.aberta.tipo === 'duelo') {
        const rs = {};
        aberto.aberta.duelistas.forEach(id => { rs[id] = resultado(); cartasDe[id]++; });
        depois = J.jogar(aberto, { tipo: 'responder', resultados: rs });
      } else {
        cartasDe[vez]++;
        depois = J.jogar(aberto, { tipo: 'responder', resultado: resultado(), dica: false });
      }
    }
    conferirProfessora(depois);
    if (vez !== 'professora') {
      const total = depois.posicoes[vez] - antes;
      const surpresas = (depois.lance && depois.lance.surpresas) || [];
      const andamDaSurpresa = surpresas.reduce((t, s) => t + (J.ANDA_DA_SURPRESA[s] || 0), 0);
      /* Sem as surpresas: o fim menos o que elas andaram. Perto da chegada a
       * surpresa para na casa antes e anda menos; aí fica o total (a conta
       * conservadora, que só pode errar para cima). */
      const ambigua = andamDaSurpresa > 0 && depois.posicoes[vez] >= depois.meta - 1;
      const semSurpresa = ambigua ? total : total - andamDaSurpresa;
      const reg = depois.registros.length > rolado.registros.length ? depois.registros.filter(r => r.jogadorId === vez).pop() : null;
      const j = { jogador: vez, tipo, dado, total, semSurpresa, comSurpresa: andamDaSurpresa > 0, resultado: reg ? reg.resultado : null, ponte: !!(reg && reg.ponte), ajuda: !!(reg && reg.ajuda),
        primeira: roladasDe[vez] === 1 };
      jogadas.push(j);
      if (j.primeira && primeira === null) primeira = j;
    }
    e = depois;
  }
  const chegou = e.fim && e.fim.motivo === 'chegada' ? e.fim.vencedor : null;
  return { fim: e.fim ? e.fim.motivo : 'sem_fim', chegou, jogadas, cartasDe, roladasDe, violacoes, alunos, N };
}

/* Um cenário inteiro: n partidas com sementes "<semente>|<cenario>|i". */
function rodarCenario(J, cenario, n, semente) {
  const tag = cenario.alunos + 'al|' + cenario.tamanho + '|' + cenario.acerto;
  const todas = [], porAcerto = [], semSurp = [], comSurp = [], cartasChegada = [], roladasChegada = [], cartasPorAluno = [], primeiras = [];
  let violacoes = 0, profChegou = 0, semChegada = 0, maxSem = 0, maxSemJogada = null;
  for (let i = 0; i < n; i++) {
    const r = jogarPartida(J, semente + '|' + tag + '|' + i, cenario);
    violacoes += r.violacoes;
    if (r.chegou === 'professora') profChegou++;
    if (!r.chegou) semChegada++;
    r.jogadas.forEach(j => {
      todas.push(j.total);
      semSurp.push(j.semSurpresa);
      if (j.comSurpresa) comSurp.push(j.total);
      if (j.resultado === 'certo') porAcerto.push(j.semSurpresa);
      if (j.semSurpresa > maxSem) { maxSem = j.semSurpresa; maxSemJogada = j; }
      if (j.primeira) primeiras.push(j.semSurpresa);
    });
    r.alunos.forEach(id => cartasPorAluno.push(r.cartasDe[id]));
    if (r.chegou && r.chegou !== 'professora') { cartasChegada.push(r.cartasDe[r.chegou]); roladasChegada.push(r.roladasDe[r.chegou]); }
  }
  const r1 = x => x === null ? null : Math.round(x * 10) / 10;
  return {
    cenario: Object.assign({}, cenario), partidas: n,
    jogada: { media: r1(media(todas)), p90: percentil(todas, 0.9), max: Math.max(...todas) },
    jogadaSemSurpresa: { media: r1(media(semSurp)), p90: percentil(semSurp, 0.9), max: maxSem, exemploDoMax: maxSemJogada },
    jogadaComSurpresa: { n: comSurp.length, media: r1(media(comSurp)), p90: percentil(comSurp, 0.9), max: comSurp.length ? Math.max(...comSurp) : null },
    acerto: { media: r1(media(porAcerto)), p90: percentil(porAcerto, 0.9), max: porAcerto.length ? Math.max(...porAcerto) : null },
    primeira: { media: r1(media(primeiras)), max: primeiras.length ? Math.max(...primeiras) : null },
    jogadasAteChegada: { media: r1(media(roladasChegada)), p90: percentil(roladasChegada, 0.9) },
    cartasAteChegada: { media: r1(media(cartasChegada)), p90: percentil(cartasChegada, 0.9) },
    cartasPorAlunoPorPartida: { media: r1(media(cartasPorAluno)), p90: percentil(cartasPorAluno, 0.9) },
    professora: { violacoes, chegou: profChegou }, semChegada
  };
}
function cenarios(opc) {
  const lista = [];
  (opc.alunos || [1, 2]).forEach(alunos => (opc.acertos || ACERTOS).forEach(acerto => (opc.tamanhos || TAMANHOS).forEach(tamanho => lista.push({ alunos, acerto, tamanho }))));
  return lista;
}
function rodarTudo(J, opc) {
  return cenarios(opc).map(c => rodarCenario(J, c, opc.partidas || 1000, opc.semente || 'ritmo'));
}
function tabela(res, titulo) {
  const l = ['## ' + titulo, '',
    '| alunos | acerto | tamanho | jogada: média / p90 / máx | sem surpresa: média / p90 / máx | com surpresa: n / média / máx | acerto (sem surpresa): média / máx | 1ª jogada: média / máx | jogadas até a chegada: média / p90 | cartas até a chegada: média / p90 | cartas por aluno por partida: média | prof: violações / chegou | sem chegada |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
  res.forEach(r => {
    const c = r.cenario;
    l.push('| ' + [c.alunos, Math.round(c.acerto * 100) + '%', c.tamanho,
      r.jogada.media + ' / ' + r.jogada.p90 + ' / ' + r.jogada.max,
      r.jogadaSemSurpresa.media + ' / ' + r.jogadaSemSurpresa.p90 + ' / ' + r.jogadaSemSurpresa.max,
      r.jogadaComSurpresa.n + ' / ' + r.jogadaComSurpresa.media + ' / ' + r.jogadaComSurpresa.max,
      r.acerto.media + ' / ' + r.acerto.max,
      r.primeira.media + ' / ' + r.primeira.max,
      r.jogadasAteChegada.media + ' / ' + r.jogadasAteChegada.p90,
      r.cartasAteChegada.media + ' / ' + r.cartasAteChegada.p90,
      r.cartasPorAlunoPorPartida.media,
      r.professora.violacoes + ' / ' + r.professora.chegou, r.semChegada].join(' | ') + ' |');
  });
  return l.join('\n') + '\n';
}

module.exports = { jogarPartida, rodarCenario, rodarTudo, cenarios, tabela, TAMANHOS, ACERTOS };

if (require.main === module) {
  const arg = (nome, padrao) => { const i = process.argv.indexOf(nome); return i >= 0 ? process.argv[i + 1] : padrao; };
  const J = require(path.resolve(arg('--jogos', path.join(__dirname, '..', 'jogos.js'))));
  const inicio = Date.now();
  const res = rodarTudo(J, { partidas: Number(arg('--partidas', 1000)), semente: arg('--semente', 'ritmo') });
  const md = tabela(res, arg('--titulo', 'Ritmo da Trilha'));
  process.stdout.write(md);
  console.log('(' + ((Date.now() - inicio) / 1000).toFixed(1) + ' s)');
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(res, null, 1));
  if (arg('--md')) fs.writeFileSync(arg('--md'), md);
}
