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
  let violacoes = 0, acoes = 0, primeira = null, bonusDaProfessora = 0;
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
    /* A carta bônus com pergunta (04/12/2026): a surpresa abre uma carta do
     * monte na mesma vez; a política responde como a qualquer outra. O motor
     * de antes nunca deixa carta aberta aqui, e o simulador mede os dois. */
    const lance1 = depois.lance, posAntesDoBonus = depois.posicoes[vez];
    let bonus = null;
    if (!depois.fim && depois.aberta && depois.aberta.tipo === 'bonus') {
      cartasDe[vez]++;
      const res = resultado();
      const comBonus = J.jogar(depois, { tipo: 'responder', resultado: res, dica: false });
      conferirProfessora(comBonus);
      bonus = { resultado: res, andou: comBonus.posicoes[vez] - posAntesDoBonus, jogador: vez };
      depois = comBonus;
    }
    if (bonus && vez === 'professora') bonusDaProfessora++;
    if (vez !== 'professora') {
      const total = depois.posicoes[vez] - antes;
      const surpresas = (lance1 && lance1.surpresas) || [];
      const andamDaSurpresa = surpresas.reduce((t, s) => t + (J.ANDA_DA_SURPRESA[s] || 0), 0) + (bonus ? bonus.andou : 0);
      /* Sem as surpresas: o fim menos o que elas andaram. Perto da chegada a
       * surpresa para na casa antes e anda menos; aí fica o total (a conta
       * conservadora, que só pode errar para cima). */
      const ambigua = andamDaSurpresa > 0 && depois.posicoes[vez] >= depois.meta - 1;
      const semSurpresa = ambigua ? total : total - andamDaSurpresa;
      // o registro da carta da casa (a carta bônus tem o dela, que não é o da casa)
      const novos = depois.registros.slice(rolado.registros.length).filter(r => r.jogadorId === vez && r.casa !== 'bonus');
      const reg = novos.length ? novos[novos.length - 1] : null;
      const semCartaDaCasa = ['sorte', 'descanso', 'largada'].indexOf(tipo) >= 0;
      const j = { jogador: vez, tipo, dado, total, semSurpresa, comSurpresa: andamDaSurpresa > 0, resultado: reg ? reg.resultado : null, ponte: !!(reg && reg.ponte), ajuda: !!(reg && reg.ajuda),
        primeira: roladasDe[vez] === 1,
        /* os bônus (04/12/2026): as surpresas desta vez, a carta bônus respondida e
         * se a vez andou sem responder carta nenhuma (a casa sem carta, sem bônus) */
        surpresas: surpresas.slice(), bonus, semResponder: semCartaDaCasa && !bonus && total > 0 };
      jogadas.push(j);
      if (j.primeira && primeira === null) primeira = j;
    }
    e = depois;
  }
  const chegou = e.fim && e.fim.motivo === 'chegada' ? e.fim.vencedor : null;
  return { fim: e.fim ? e.fim.motivo : 'sem_fim', chegou, jogadas, cartasDe, roladasDe, violacoes, alunos, N, bonusDaProfessora };
}

/* Um cenário inteiro: n partidas com sementes "<semente>|<cenario>|i". */
function rodarCenario(J, cenario, n, semente) {
  const tag = cenario.alunos + 'al|' + cenario.tamanho + '|' + cenario.acerto;
  const todas = [], porAcerto = [], semSurp = [], comSurp = [], cartasChegada = [], roladasChegada = [], cartasPorAluno = [], primeiras = [];
  let violacoes = 0, profChegou = 0, semChegada = 0, maxSem = 0, maxSemJogada = null;
  /* os bônus (04/12/2026): por vez de jogar do aluno */
  const bn = { vezes: 0, semResponder: 0, semResponderPor: { sorte: 0, descanso: 0, largada: 0 }, porTipo: {}, soAndam: 0, vezesComSoAnda: 0, cartasBonus: 0, bonusCerto: 0, andouNoBonus: 0,
    bonusDaProfessora: 0, alunosPartidas: 0 };
  for (let i = 0; i < n; i++) {
    const r = jogarPartida(J, semente + '|' + tag + '|' + i, cenario);
    bn.bonusDaProfessora += r.bonusDaProfessora;
    bn.alunosPartidas += r.alunos.length;
    r.jogadas.forEach(j => {
      bn.vezes++;
      if (j.semResponder) { bn.semResponder++; bn.semResponderPor[j.tipo]++; }
      const so = j.surpresas.filter(s => SO_ANDAM.indexOf(s) >= 0).length;
      bn.soAndam += so;
      if (so) bn.vezesComSoAnda++;
      j.surpresas.forEach(s => { bn.porTipo[s] = (bn.porTipo[s] || 0) + 1; });
      if (j.bonus) { bn.cartasBonus++; if (j.bonus.resultado === 'certo') bn.bonusCerto++; bn.andouNoBonus += j.bonus.andou; }
    });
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
    professora: { violacoes, chegou: profChegou }, semChegada,
    bonus: resumoDosBonus(bn)
  };
}
/* As surpresas que só andam (sem pergunta): avançar 1, avançar 2 e rolar de
 * novo (a rolada a mais é andar sem responder a carta da surpresa). */
const SO_ANDAM = ['avanca1', 'avanca2', 'mais_uma'];
function resumoDosBonus(bn) {
  const r3 = x => Math.round(x * 1000) / 1000, porPartida = x => Math.round(x / Math.max(1, bn.alunosPartidas) * 100) / 100;
  const porTipoPorPartida = {};
  Object.keys(bn.porTipo).sort().forEach(s => { porTipoPorPartida[s] = porPartida(bn.porTipo[s]); });
  return {
    vezes: bn.vezes,
    // a fração das vezes do aluno em que ele andou sem responder carta nenhuma, e de onde veio
    semResponder: r3(bn.semResponder / Math.max(1, bn.vezes)),
    semResponderPor: { sorte: r3(bn.semResponderPor.sorte / Math.max(1, bn.vezes)), descanso: r3(bn.semResponderPor.descanso / Math.max(1, bn.vezes)), largada: r3(bn.semResponderPor.largada / Math.max(1, bn.vezes)) },
    // as surpresas que só andam: por vez do aluno (a fração da trava), por partida, e a fração das vezes com alguma
    soAndamPorVez: r3(bn.soAndam / Math.max(1, bn.vezes)), soAndamPorPartida: porPartida(bn.soAndam), vezesComSoAnda: r3(bn.vezesComSoAnda / Math.max(1, bn.vezes)),
    porTipoPorPartida,
    cartasBonus: bn.cartasBonus, cartasBonusPorPartida: porPartida(bn.cartasBonus), bonusCerto: bn.bonusCerto, andouNoBonusPorCarta: bn.cartasBonus ? Math.round(bn.andouNoBonus / bn.cartasBonus * 100) / 100 : null,
    bonusDaProfessora: bn.bonusDaProfessora,
    // as contagens inteiras, para somar cenários sem reconstruir de fração arredondada (revisão adversarial do PR #273)
    contas: { semResponder: bn.semResponder, sorte: bn.semResponderPor.sorte, descanso: bn.semResponderPor.descanso, largada: bn.semResponderPor.largada,
      soAndam: bn.soAndam, vezesComSoAnda: bn.vezesComSoAnda, porTipo: Object.assign({}, bn.porTipo) }
  };
}
/* Os bônus somados de vários cenários (pela soma das contagens, não pela média das frações). */
function somarBonus(res) {
  const t = { vezes: 0, semResponder: 0, sorte: 0, descanso: 0, largada: 0, soAndam: 0, vezesComSoAnda: 0, cartasBonus: 0, alunosPartidas: 0, bonusDaProfessora: 0, porTipo: {} };
  res.forEach(r => {
    const b = r.bonus, c = b.contas, ap = r.partidas * r.cenario.alunos;
    t.vezes += b.vezes; t.alunosPartidas += ap;
    t.semResponder += c.semResponder;
    ['sorte', 'descanso', 'largada'].forEach(k => { t[k] += c[k]; });
    t.soAndam += c.soAndam; t.vezesComSoAnda += c.vezesComSoAnda;
    t.cartasBonus += b.cartasBonus; t.bonusDaProfessora += b.bonusDaProfessora;
    Object.keys(c.porTipo).forEach(s => { t.porTipo[s] = (t.porTipo[s] || 0) + c.porTipo[s]; });
  });
  return t;
}
function tabelaDosBonus(res, titulo) {
  const pct = x => (Math.round(x * 1000) / 10).toFixed(1).replace('.', ',') + '%';
  const dec = x => (Math.round(x * 100) / 100).toFixed(2).replace('.', ',');
  const l = ['## ' + titulo, '',
    '| alunos | acerto | tamanho | vezes do aluno | andou sem responder (sorte / descanso / largada) | surpresas que só andam por vez | vezes com surpresa que só anda | por partida por aluno: avança 1 / avança 2 / rola de novo / escudo / carta bônus | cartas bônus: certo / andou por carta |',
    '|---|---|---|---|---|---|---|---|---|'];
  res.forEach(r => {
    const c = r.cenario, b = r.bonus, p = b.porTipoPorPartida;
    l.push('| ' + [c.alunos, Math.round(c.acerto * 100) + '%', c.tamanho, b.vezes,
      pct(b.semResponder) + ' (' + pct(b.semResponderPor.sorte) + ' / ' + pct(b.semResponderPor.descanso) + ' / ' + pct(b.semResponderPor.largada) + ')',
      dec(b.soAndamPorVez), pct(b.vezesComSoAnda),
      ['avanca1', 'avanca2', 'mais_uma', 'escudo', 'vale3'].map(s => dec(p[s] || 0)).join(' / '),
      b.cartasBonus ? b.bonusCerto + ' de ' + b.cartasBonus + ' / ' + dec(b.andouNoBonusPorCarta) : '0'].join(' | ') + ' |');
  });
  const t = somarBonus(res);
  l.push('| todos | | | ' + t.vezes + ' | ' + pct(t.semResponder / t.vezes) + ' (' + pct(t.sorte / t.vezes) + ' / ' + pct(t.descanso / t.vezes) + ' / ' + pct(t.largada / t.vezes) + ') | ' +
    dec(t.soAndam / t.vezes) + ' | ' + pct(t.vezesComSoAnda / t.vezes) + ' | ' + ['avanca1', 'avanca2', 'mais_uma', 'escudo', 'vale3'].map(s => dec((t.porTipo[s] || 0) / t.alunosPartidas)).join(' / ') + ' | ' + t.cartasBonus + ' |');
  return l.join('\n') + '\n';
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

module.exports = { jogarPartida, rodarCenario, rodarTudo, cenarios, tabela, tabelaDosBonus, somarBonus, SO_ANDAM, TAMANHOS, ACERTOS };

if (require.main === module) {
  const arg = (nome, padrao) => { const i = process.argv.indexOf(nome); return i >= 0 ? process.argv[i + 1] : padrao; };
  const J = require(path.resolve(arg('--jogos', path.join(__dirname, '..', 'jogos.js'))));
  const inicio = Date.now();
  const res = rodarTudo(J, { partidas: Number(arg('--partidas', 1000)), semente: arg('--semente', 'ritmo') });
  const md = tabela(res, arg('--titulo', 'Ritmo da Trilha')) + '\n' + tabelaDosBonus(res, 'Os bônus por vez do aluno');
  process.stdout.write(md);
  console.log('(' + ((Date.now() - inicio) / 1000).toFixed(1) + ' s)');
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify(res, null, 1));
  if (arg('--md')) fs.writeFileSync(arg('--md'), md);
}
