/* confere_pedagogia.js (integridade pedagógica dos baralhos de jogo)
 *
 * O conferidor do formato (jogos.js conferirBaralho, o mesmo do
 * confere_baralho.py) garante a FORMA da carta. Este olha o CONTEÚDO, no que
 * dá para decidir sem ler como gente:
 *
 *   ERROS (o baralho não deve ser publicado assim):
 *     conferidor           o conferidor do formato já recusa;
 *     gabarito             a conta que o enunciado pede não dá a resposta marcada
 *                          (alternativas, número, verdadeiro ou falso e pares).
 *                          Só quando o enunciado É a conta ("Quanto é 8 x 6?", ou
 *                          "8 x 6" com o comando de calcular) e a resposta
 *                          marcada é um número só; o resto não é acusado;
 *     duas_certas          outra alternativa também dá o resultado da conta; dois
 *                          versos (ou duas frentes) de pares com o mesmo valor;
 *     explicacao           a explicação de um verdadeiro ou falso começa dizendo o
 *                          contrário do gabarito;
 *     alternativa_repetida duas alternativas iguais sem contar acento, pontuação
 *                          e maiúscula (o conferidor só vê o texto exato);
 *     mesma_pergunta       a mesma pergunta (só os números mudam) em dois
 *                          assuntos diferentes: a etiqueta de uma delas mente;
 *     carta_repetida       duas cartas com a mesma pergunta e a mesma resposta;
 *     assunto_vazio        assunto do baralho sem nenhuma carta (a casa dele no
 *                          tabuleiro nunca teria carta).
 *
 *   SUSPEITAS (alguém precisa olhar; entram sempre na amostra da revisão):
 *     outro_assunto        pelas palavras, a carta parece de outro assunto do
 *                          mesmo baralho (etiqueta trocada). Só pega a troca
 *                          grosseira entre assuntos de vocabulário bem
 *                          diferente; nos 5 baralhos reais (252 cartas) não
 *                          achou nenhuma das 4 cartas fora do assunto que a
 *                          leitura achou. Quem decide etiqueta é a revisão;
 *     explicacao_outra_alternativa  a explicação termina no valor de uma
 *                          alternativa errada e não cita o da certa;
 *     certa_entregue       a alternativa certa é bem mais longa que as outras;
 *     alternativa_coringa  "todas as anteriores", "nenhuma das anteriores";
 *     explicacao_sem_resposta  a explicação de uma carta de número não cita a resposta;
 *     poucas_cartas        assunto com menos de 6 cartas (acaba no meio da partida
 *                          e a casa dele passa a dar carta de outro assunto);
 *     sem_desafio          baralho sem carta de aprofundamento (a casa de desafio
 *                          dá carta comum);
 *     mais_assuntos_que_cores  mais de 4 assuntos: dois assuntos dividem a mesma
 *                          cor de casa no tabuleiro;
 *     mais_assuntos_que_casas  mais de 14 assuntos: algum fica sem casa.
 *
 * O que é SEMÂNTICO de verdade (a pergunta trata do assunto? serve para o ano?
 * a alternativa errada é um erro de criança?) não se decide aqui: `amostra`
 * sorteia cartas com semente, por baralho e assunto, e `folhaDeRevisao` monta
 * a folha que um revisor (gente ou agente) lê. O procedimento está em
 * docs/game-studio/games/trilha-de-cartas/13-AUDITORIA-PEDAGOGICA.md.
 *
 * Não há taxonomia nova: o assunto é o texto que o baralho já traz. A folha
 * de revisão mostra, para cada carta, os assuntos mais parecidos do índice do
 * NW (banco/topicos), com o id e o ano de lá, para o revisor julgar o ano. O
 * ano NÃO é conferido sozinho: o índice não tem História nem Geografia antes
 * do 4º ano e casa por título ("Combinações" do 4º ano cai em "Arranjos,
 * permutações e combinações", do 2º do médio).
 *
 *   node jogos/confere_pedagogia.js <baralho.json | pasta> [...]
 *        [--amostra 30] [--semente 2026-12] [--folha saida.md]
 *
 * Sai 0 sem erro, 1 com erro, 2 com uso errado. Nada é gravado, a não ser a
 * folha pedida em --folha.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const Jogos = require(path.join(__dirname, '..', 'jogos.js'));

const POUCAS_CARTAS = 6;
const CORES_DE_CASA = 4;
const CASAS_DE_ASSUNTO = 14;   // as 16 casas de assunto de uma volta, menos as 2 de duelo
const TETO_DE_TEXTO = 400;     // texto maior que isto não é lido como conta (e a regex não fica lenta)

// ------------------------------------------------------------------ texto

function semAcento(s) { return String(s === undefined || s === null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
/* O texto para comparar: sem acento, sem pontuação, minúsculo, um espaço só. */
function plano(s) { return semAcento(s).toLowerCase().replace(/[^a-z0-9/,.%]+/g, ' ').replace(/\s+/g, ' ').trim(); }
/* Como o `plano`, mas os sinais de conta ficam: "9 ÷ 6" e "9 + 6" são diferentes. */
function planoComSinais(s) { return semAcento(s).toLowerCase().replace(/[^a-z0-9/,.%+\-*×÷=<>]+/g, ' ').replace(/[.,;]+$/, '').replace(/\s+/g, ' ').trim(); }
/* A pergunta com os números tapados e os sinais de conta mantidos: "quanto e
 * # × #" não é "quanto e # + #"; a fração fica "#/#" e o decimal "#,#" (somar
 * frações ou decimais não é somar inteiros). O "x" entre números é vezes. */
function molde(s) {
  return planoComSinais(semMilhar(String(s === undefined || s === null ? '' : s).slice(0, TETO_DE_TEXTO)).replace(/(\d)\s*[xX]\s*(?=\d)/g, '$1 × '))
    .replace(/\d+[.,]\d+/g, '#,#').replace(/\d+/g, '#').replace(/\s*([+\-*×÷=<>])\s*/g, ' $1 ').replace(/\s+/g, ' ').trim();
}
const VAZIAS = ('a o as os um uma uns umas de do da dos das em no na nos nas por para pra com sem e ou que se ao aos mais menos muito ' +
  'como qual quais quem quando onde quanto quantos quantas cada seu sua seus suas ele ela eles elas isso esse essa este esta esses essas ' +
  'nao sim ja so tem ter foi sao ser era eram esta estao pode podem vai tambem entao porque pois mas tudo todo toda todos todas ' +
  'outro outra outros outras depois antes ate entre sobre the dele dela deu dar faz fazer veja leia marque escolha responda resposta certa ' +
  'certo errado verdadeiro falso ligue pergunta carta dia vez vezes coisa coisas jeito').split(' ').reduce((m, w) => { m[w] = true; return m; }, {});
/* As palavras que contam: 3 letras ou mais, sem as vazias, sem o "s" do plural. */
function palavras(s) {
  const vistas = {};
  semAcento(s).toLowerCase().split(/[^a-z]+/).forEach(w => {
    if (w.length < 3 || VAZIAS[w]) return;
    if (w.length > 4 && w.slice(-1) === 's') w = w.slice(0, -1);
    vistas[w] = true;
  });
  return Object.keys(vistas);
}
function textoDaCarta(c) {
  const partes = [c.comando, c.enunciado, c.dica, c.explicacao, c.resposta_esperada];
  if (Array.isArray(c.alternativas)) partes.push(c.alternativas.join(' '));
  if (Array.isArray(c.pares)) c.pares.forEach(p => { if (Array.isArray(p)) partes.push(p.join(' ')); });
  return partes.filter(x => typeof x === 'string').join(' ');
}

// ------------------------------------------------------------------ a conta que o enunciado pede

/* Uma conta escrita por extenso de sinal: "8 x 6", "1/2 + 1/4", "36 ÷ 4",
 * "(120 - 45) : 5". Devolve o valor ("48", "3/4") ou null se o texto não é
 * SÓ uma conta. O "x" e o "×" são vezes; "÷" e ":" são dividir. */
function valorDaConta(texto) {
  if (typeof texto !== 'string' || texto.length > TETO_DE_TEXTO) return null;
  /* Os dois-pontos só são dividir entre espaços ("45 : 5"): "9:30" é hora. */
  /* Colados, só quando o que vem depois não tem cara de minutos ("45:5" é
   * dividir; "9:30" fica sem leitura). */
  const s = semMilhar(texto).replace(/[×xX·]/g, '*').replace(/÷/g, '/').replace(/\s:\s/g, ' / ').replace(/(\d):(\d)(?!\d)/g, '$1/$2')
    .replace(/[−]/g, '-').replace(/,/g, '.').trim();
  if (!/^[\d\s+\-*/().]+$/.test(s) || !/\d\s*[+\-*/]\s*[\d(]/.test(s)) return null;
  try { return Jogos.calcula(s); } catch (e) { return null; }
}
/* O enunciado que é só uma conta, com ou sem a pergunta em volta: "Quanto é
 * 8 x 6?", "Calcule: 36 ÷ 4", "1/2 + 1/4", "7 x 8 =". */
var MOLDURA = /^(quanto (?:é|e|dá|da|vale)|calcule|resolva|qual (?:é|e) o (?:resultado|valor) de|o resultado de)[\s:]+/i;
/* O comando que manda calcular é o verbo SOZINHO ("Calcule", "Quanto é?",
 * "Qual é o resultado?"): "Calcule o resto da divisão" e "Escolha o dobro"
 * pedem outra coisa. Sem \b: depois de letra com acento ele não é fronteira. */
var COMANDO_DE_CONTA = /^(calcule|resolva|efetue|simplifique|some|subtraia|multiplique|divida|fa[çc]a a conta|quanto (?:é|e|dá|da)|qual (?:é|e) o resultado)(?: a conta| o resultado)?[\s?:.!]*$/i;
/* `comando` é o título da carta. A conta SEM a pergunta em volta ("17 ÷ 5",
 * "3/4") só é lida como "quanto dá?" quando o comando manda calcular (ou
 * quando não há comando): com "Qual é o resto da divisão?", "Como se lê esta
 * fração?" ou "Qual é o dobro?", a resposta certa não é o valor da conta. */
function contaDoEnunciado(texto, comando) {
  if (typeof texto !== 'string' || !texto.trim() || texto.length > TETO_DE_TEXTO) return null;
  let s = texto.trim();
  const m = MOLDURA.exec(s);
  if (m) s = s.slice(m[0].length);
  else if (typeof comando === 'string' && comando.trim() && !COMANDO_DE_CONTA.test(comando.trim())) return null;
  return valorDaConta(s.replace(/[\s?=.]+$/, ''));
}
/* O ponto de milhar some ("1.250" é 1250; a vírgula é que é decimal). */
function semMilhar(t) { return String(t).replace(/(^|[^\d.,])([1-9]\d{0,2})((?:\.\d{3})+)(?![\d])/g, (_, a, b, c) => a + b + c.replace(/\./g, '')); }
/* O número em texto, com o milhar. "1 1/2" (misto) não é 11/2: o `valor` do motor tira os espaços. */
function valorBr(t) { return typeof t === 'string' ? (/\d\s+\d/.test(t) ? null : Jogos.valor(semMilhar(t))) : Jogos.valor(t); }
/* A afirmação que é uma igualdade ou comparação de contas: "6 x 7 = 42",
 * "3/4 é maior que 2/3", "2/4 é igual a 1/2". Devolve true, false ou null. */
function verdadeDaAfirmacao(texto) {
  if (typeof texto !== 'string' || texto.length > TETO_DE_TEXTO) return null;
  const s = texto.trim().replace(/[.!]+$/, '');
  const m = /^(.+?)\s*(=|é igual a|e igual a|dá|é maior (?:do )?que|é menor (?:do )?que|>|<)\s*(.+)$/i.exec(s);
  if (!m) return null;
  const lado = t => { const v = valorBr(t.trim()); return v !== null ? v : valorDaConta(t); };
  const a = lado(m[1]), b = lado(m[3]);
  if (a === null || b === null) return null;
  const num = f => { const p = f.split('/'); return Number(p[0]) / (p[1] ? Number(p[1]) : 1); };
  const op = m[2].toLowerCase();
  if (/maior|>/.test(op)) return num(a) > num(b);
  if (/menor|</.test(op)) return num(a) < num(b);
  return a === b;
}
/* O valor de uma alternativa ou de uma resposta, tirando a unidade do fim
 * ("48 balas", "30 minutos", "R$ 6"). null se não é UM número só: "3 e sobram
 * 2", "1 1/2", "15h20" e "Quarenta e oito" não têm valor aqui, e a regra que
 * compara valores não acusa o que não sabe ler. */
function valorSolto(t) {
  if (typeof t === 'number') return Jogos.valor(t);
  if (typeof t !== 'string' || t.length > TETO_DE_TEXTO) return null;
  const s = semMilhar(t.trim());
  if (/\d\s+\d/.test(s)) return null;
  const direto = Jogos.valor(s);
  if (direto !== null) return direto;
  const m = /^(?:R\$\s*)?(-?\d+(?:,\d+)?(?:\/\d+)?)(?:\s*[^\d\s/,.][^\d]*)?$/.exec(s);
  return m ? Jogos.valor(m[1]) : null;
}

// ------------------------------------------------------------------ o índice de assuntos do NW

function lerBanco(pasta) {
  const dir = pasta || path.join(__dirname, '..', 'banco', 'topicos');
  const ler = n => JSON.parse(fs.readFileSync(path.join(dir, n), 'utf8'));
  const topicos = [];
  const mat = ler('matematica.json');
  (mat.temas || []).forEach(t => topicos.push({ id: t.id, materia: 'matematica', ano: anoDoGrupo(t.serie), titulo: (t.pt && t.pt.titulo) || '' }));
  const ind = ler('indice.json');
  const nomes = { matematica: 'Matemática' };
  (ind.disciplinas || []).forEach(d => {
    nomes[d.chave] = d.nome;
    let arq;
    try { arq = ler(d.chave + '.json'); } catch (e) { return; }
    (arq.grupos || []).forEach(g => (g.blocos || []).forEach(b => (b.topicos || []).forEach((t, i) => {
      topicos.push({ id: (b.ids || [])[i] || null, materia: d.chave, ano: anoDoGrupo(g.chave), titulo: t, bloco: b.titulo });
    })));
  });
  return { topicos, nomes };
}
/* O ano como número, com o Médio depois do 9º (como o anoNum do jogos.js):
 * "04" é 4, "em1" é 10; grupo que não é ano (nível, eixo) é null. */
function anoDoGrupo(chave) {
  const s = String(chave || '').toLowerCase();
  let m = /^em(\d)$/.exec(s);
  if (m) return 9 + Number(m[1]);
  m = /^0?(\d{1,2})$/.exec(s);
  return m ? Number(m[1]) : null;
}
function anoDoBaralho(ano) {
  const s = typeof ano === 'string' ? ano : '';
  const m = /(\d+)/.exec(s);
  if (!m) return null;
  return (/EM|m[eé]dio/i.test(s)) ? Number(m[1]) + 9 : Number(m[1]);
}
/* A matéria do baralho (texto livre) na chave do índice. */
function materiaDoBanco(banco, materia) {
  const alvo = plano(materia);
  if (!alvo) return null;
  if (/portugues/.test(alvo)) return 'portugues';
  const chaves = Object.keys(banco.nomes);
  return chaves.filter(k => plano(banco.nomes[k]) === alvo)[0] || chaves.filter(k => alvo.indexOf(plano(banco.nomes[k])) >= 0)[0] || null;
}
/* Os assuntos do índice mais parecidos com o assunto do baralho, pelas
 * palavras do título (e do bloco): [{ id, titulo, ano, casam }], os melhores
 * primeiro. É sugestão para quem revisa, e não classificação. */
function topicosParecidos(banco, materia, assunto, quantos) {
  const chave = materiaDoBanco(banco, materia);
  if (!chave) return [];
  const alvo = palavras(assunto).map(raiz);
  if (!alvo.length) return [];
  return banco.topicos.filter(t => t.materia === chave).map(t => {
    const noTitulo = palavras(t.titulo).map(raiz), noBloco = palavras(t.bloco || '').map(raiz);
    const casam = alvo.filter(w => noTitulo.indexOf(w) >= 0).length + 0.5 * alvo.filter(w => noTitulo.indexOf(w) < 0 && noBloco.indexOf(w) >= 0).length;
    return { id: t.id, titulo: t.titulo, ano: t.ano, casam: casam / alvo.length };
  }).filter(t => t.casam > 0).sort((a, b) => b.casam - a.casam || (a.ano || 99) - (b.ano || 99) || String(a.id).localeCompare(String(b.id))).slice(0, quantos || 3);
}
/* A raiz curta da palavra, para "frações" casar com "fração" e "verbos" com "verbo". */
function raiz(w) { return w.length > 5 ? w.replace(/(coes|cao)$/, 'c').replace(/(oes|ao)$/, '').replace(/(es|a|o|e)$/, '') : w; }

// ------------------------------------------------------------------ etiqueta x conteúdo

/* Pelas palavras, de que assunto do baralho a carta parece ser. Para cada
 * assunto: as palavras do NOME dele (peso 3) e as das OUTRAS cartas dele (a
 * fração das cartas que a usam). A palavra que aparece em todo assunto quase
 * não pesa. Devolve { proprio, melhor: { assunto, pontos } }. */
function pontosPorAssunto(dado) {
  const assuntos = (dado.baralho && dado.baralho.assuntos) || [];
  const cartas = dado.cartas || [];
  const pal = cartas.map(c => palavras(textoDaCarta(c)));
  const nome = {};
  assuntos.forEach(a => { nome[a] = palavras(a); });
  const conta = {}, total = {};
  assuntos.forEach(a => { conta[a] = {}; total[a] = 0; });
  cartas.forEach((c, i) => {
    if (!conta[c.assunto]) return;
    total[c.assunto]++;
    pal[i].forEach(w => { conta[c.assunto][w] = (conta[c.assunto][w] || 0) + 1; });
  });
  return cartas.map((c, i) => {
    const pts = {};
    assuntos.forEach(a => {
      const proprio = a === c.assunto, n = total[a] - (proprio ? 1 : 0);
      let p = 0;
      pal[i].forEach(w => {
        const emQuantos = assuntos.filter(b => (conta[b][w] || 0) - (b === c.assunto ? 1 : 0) > 0 || nome[b].indexOf(w) >= 0).length;
        if (!emQuantos) return;
        const peso = Math.log(1 + assuntos.length / emQuantos);
        const usam = (conta[a][w] || 0) - (proprio ? 1 : 0);
        if (n > 0 && usam > 0) p += peso * usam / n;
        if (nome[a].indexOf(w) >= 0) p += 3 * peso;
      });
      pts[a] = p;
    });
    let melhor = null;
    assuntos.forEach(a => { if (a !== c.assunto && (!melhor || pts[a] > melhor.pontos)) melhor = { assunto: a, pontos: pts[a] }; });
    return { id: c.id, proprio: pts[c.assunto] || 0, melhor };
  });
}
/* A carta parece de outro assunto quando o outro ganha com folga. */
function pareceDeOutro(p) { return !!p.melhor && p.melhor.pontos >= 2 && p.melhor.pontos > 3 * p.proprio + 1; }

// ------------------------------------------------------------------ o conferidor pedagógico

/* Confere um baralho. Devolve { id, erros, suspeitas, cartas }, cada achado
 * { regra, carta (o id, ou null se é do baralho), texto }. Nunca lança por
 * causa do conteúdo: o que o conferidor do formato recusa vira erro e para aí,
 * e o que mesmo assim derrubar uma regra vira o erro "conferidor". */
function conferir(dado) {
  try { return conferirSemRede(dado); } catch (e) {
    return { id: dado && dado.baralho && typeof dado.baralho.id === 'string' ? dado.baralho.id : '', suspeitas: [],
      erros: [{ regra: 'conferidor', carta: null, texto: 'o conferidor pedagógico não conseguiu ler o baralho (' + String(e && e.message) + ')' }],
      cartas: dado && Array.isArray(dado.cartas) ? dado.cartas.length : 0 };
  }
}
function conferirSemRede(dado) {
  const erros = [], suspeitas = [];
  const erro = (regra, carta, texto) => erros.push({ regra, carta, texto });
  const suspeita = (regra, carta, texto) => suspeitas.push({ regra, carta, texto });
  let base;
  try { base = Jogos.conferirBaralho(dado); } catch (e) { base = { erros: ['o conferidor não conseguiu ler o baralho'] }; }
  const id = dado && dado.baralho && typeof dado.baralho.id === 'string' ? dado.baralho.id : '';
  /* O conferidor do formato aceita `assuntos` em texto (ele só pergunta se o
   * assunto da carta "está contido"); aqui a lista é percorrida. */
  if (!base.erros.length && !(dado.baralho && Array.isArray(dado.baralho.assuntos) && dado.baralho.assuntos.every(a => typeof a === 'string'))) {
    base.erros.push('assuntos do baralho tem de ser uma lista de textos');
  }
  if (base.erros.length) {
    base.erros.forEach(t => erro('conferidor', null, t));
    return { id, erros, suspeitas, cartas: (dado && Array.isArray(dado.cartas) ? dado.cartas.length : 0) };
  }
  const b = dado.baralho, cartas = dado.cartas, assuntos = b.assuntos;

  cartas.forEach(c => {
    const conta = c.enunciado ? contaDoEnunciado(c.enunciado, c.comando) : contaDoEnunciado(c.comando);
    if (c.tipo === 'alternativas') {
      const alts = c.alternativas, vals = alts.map(valorSolto);
      if (conta !== null) {
        if (vals[c.certa] !== null && vals[c.certa] !== conta) erro('gabarito', c.id, 'a conta do enunciado dá ' + conta + ', e a alternativa marcada como certa é "' + alts[c.certa] + '"');
        alts.forEach((a, i) => { if (i !== c.certa && vals[i] === conta && vals[c.certa] === conta) erro('duas_certas', c.id, 'a alternativa "' + a + '" também dá ' + conta); });
      }
      const planos = alts.map(planoComSinais), vistos = Object.create(null);
      planos.forEach((p, i) => {
        if (vistos[p] !== undefined) erro('alternativa_repetida', c.id, '"' + alts[vistos[p]] + '" e "' + alts[i] + '" são a mesma alternativa');
        else vistos[p] = i;
      });
      alts.forEach(a => { if (/^(todas|nenhuma) das (anteriores|alternativas|respostas)|^todas as (anteriores|alternativas)|^n\.?d\.?a\.?$/.test(plano(a))) suspeita('alternativa_coringa', c.id, 'alternativa coringa: "' + a + '"'); });
      const tam = alts.map(a => String(a).length), outras = tam.filter((_, i) => i !== c.certa);
      const maiorDasOutras = Math.max.apply(null, outras);
      if (tam[c.certa] >= 24 && tam[c.certa] >= 1.6 * maiorDasOutras) suspeita('certa_entregue', c.id, 'a alternativa certa (' + tam[c.certa] + ' letras) é bem mais longa que as outras (a maior tem ' + maiorDasOutras + ')');
      // a explicação cita o valor de uma errada e não o da certa
      const exp = numerosDoTexto(c.explicacao);
      if (vals[c.certa] !== null && vals.every(v => v !== null) && exp.length && exp.indexOf(vals[c.certa]) < 0) {
        const ultimo = exp[exp.length - 1];
        const errada = alts.filter((a, i) => i !== c.certa && vals[i] === ultimo)[0];
        /* Suspeita, e não erro: a explicação que mostra o caminho ("O dobro
         * é duas vezes: 2 × 15.") termina num número do enunciado sem estar errada. */
        if (errada !== undefined) suspeita('explicacao_outra_alternativa', c.id, 'a explicação termina em ' + ultimo + ', que é a alternativa "' + errada + '", e não cita a certa ("' + alts[c.certa] + '")');
      }
    } else if (c.tipo === 'numero') {
      const r = valorBr(c.resposta);
      if (conta !== null && r !== null && r !== conta) erro('gabarito', c.id, 'a conta do enunciado dá ' + conta + ', e a resposta diz ' + c.resposta);
      if (r !== null && typeof c.explicacao === 'string' && numerosDoTexto(c.explicacao).indexOf(r) < 0 &&
          !(Array.isArray(c.aceita) && c.aceita.some(a => numerosDoTexto(c.explicacao).indexOf(valorBr(a)) >= 0))) {
        suspeita('explicacao_sem_resposta', c.id, 'a explicação não cita a resposta (' + c.resposta + ')');
      }
    } else if (c.tipo === 'vf') {
      const v = verdadeDaAfirmacao(c.enunciado);
      if (v !== null && v !== c.resposta) erro('gabarito', c.id, 'a afirmação "' + c.enunciado + '" é ' + (v ? 'verdadeira' : 'falsa') + ', e a resposta diz ' + (c.resposta ? 'verdadeiro' : 'falso'));
      const m = /^\s*(verdadeir[oa]|fals[oa])\b/i.exec(typeof c.explicacao === 'string' ? c.explicacao : '');
      if (m && (/^v/i.test(m[1])) !== c.resposta) erro('explicacao', c.id, 'a explicação começa com "' + m[1] + '", e a resposta diz ' + (c.resposta ? 'verdadeiro' : 'falso'));
    } else if (c.tipo === 'pares') {
      /* Só o lado que é número puro ou conta pura: "60 minutos" e "60
       * segundos" têm o mesmo número e não valem o mesmo. */
      const puro = t => { const v = valorDaConta(String(t)); return v !== null ? v : valorBr(String(t)); };
      c.pares.forEach(p => {
        const frente = String(p[0]), verso = String(p[1]);
        const v = valorDaConta(frente), w = valorBr(verso);
        /* "12/10" ligado a "10" é uma data com o mês, e não uma fração errada:
         * a frente que é só a/b só é conferida contra verso com vírgula ou barra. */
        if (/^\s*\d+\s*\/\s*\d+\s*$/.test(frente) && !/[,/]/.test(verso)) return;
        if (v !== null && w !== null && v !== w) erro('gabarito', c.id, 'o par "' + p[0] + '" com "' + p[1] + '": a conta dá ' + v);
      });
      [1, 0].forEach(k => {
        const vistos = Object.create(null);
        const contas = c.pares.map(p => puro(p[k]));
        contas.forEach((v, i) => {
          if (v === null) return;
          if (vistos[v] !== undefined) erro('duas_certas', c.id, '"' + c.pares[vistos[v]][k] + '" e "' + c.pares[i][k] + '" valem o mesmo (' + v + '): servem ao mesmo par');
          else vistos[v] = i;
        });
      });
    }
  });

  // a mesma pergunta em dois assuntos, e a carta repetida
  const porMolde = Object.create(null);
  cartas.forEach(c => {
    if (typeof c.enunciado !== 'string' || !c.enunciado) return;
    /* Só a pergunta com cara de pergunta: duas palavras, ou um sinal de conta
     * ("9 × 4" sozinho já diz o que pede). */
    const m = molde(c.enunciado);
    if (m.replace(/[#/]/g, ' ').trim().split(' ').filter(x => /[a-z]/.test(x)).length < 2 && !/[+\-*×÷]/.test(m)) return;
    const k = molde(typeof c.comando === 'string' ? c.comando : '') + ' | ' + m;
    (porMolde[k] = porMolde[k] || []).push(c);
  });
  Object.keys(porMolde).forEach(k => {
    const grupo = porMolde[k], dosAssuntos = Object.create(null);
    grupo.forEach(c => { dosAssuntos[c.assunto] = (dosAssuntos[c.assunto] || []).concat(c.id); });
    const nomes = Object.keys(dosAssuntos);
    if (nomes.length > 1) erro('mesma_pergunta', grupo[0].id, 'a mesma pergunta ("' + String(grupo[0].enunciado).slice(0, 50) + '", só os números mudam) está em ' + nomes.length +
      ' assuntos: ' + nomes.map(n => n + ' (' + dosAssuntos[n].join(', ') + ')').join('; '));
  });
  const porTexto = Object.create(null);
  cartas.forEach(c => {
    if (typeof c.enunciado !== 'string' || !c.enunciado) return;
    const k = planoComSinais([c.comando, c.enunciado].join(' | ')) + ' => ' + plano(JSON.stringify([c.alternativas ? c.alternativas[c.certa] : null, c.resposta === undefined ? null : c.resposta, c.pares || null]));
    if (porTexto[k]) erro('carta_repetida', c.id, 'é a mesma carta que ' + porTexto[k] + ' (a mesma pergunta e a mesma resposta)');
    else porTexto[k] = c.id;
  });

  // a etiqueta e o conteúdo
  if (assuntos.length > 1) pontosPorAssunto(dado).forEach(p => {
    if (pareceDeOutro(p)) suspeita('outro_assunto', p.id, 'pelas palavras, parece de "' + p.melhor.assunto + '" (' + p.melhor.pontos.toFixed(1) + ' contra ' + p.proprio.toFixed(1) + ' do assunto da etiqueta)');
  });

  // o baralho
  assuntos.forEach(a => {
    const n = cartas.filter(c => c.assunto === a).length;
    if (!n) erro('assunto_vazio', null, 'o assunto "' + a + '" não tem nenhuma carta');
    else if (n < POUCAS_CARTAS) suspeita('poucas_cartas', null, 'o assunto "' + a + '" tem só ' + n + (n === 1 ? ' carta' : ' cartas'));
  });
  if (!cartas.some(c => c.nivel === 'aprofundamento')) suspeita('sem_desafio', null, 'nenhuma carta de aprofundamento: a casa de desafio dá carta comum');
  if (assuntos.length > CORES_DE_CASA) suspeita('mais_assuntos_que_cores', null, assuntos.length + ' assuntos para ' + CORES_DE_CASA + ' cores de casa: há assuntos que dividem a cor');
  if (assuntos.length > CASAS_DE_ASSUNTO) suspeita('mais_assuntos_que_casas', null, assuntos.length + ' assuntos para ' + CASAS_DE_ASSUNTO + ' casas de assunto (com duelo): algum assunto fica sem casa');
  return { id, erros, suspeitas, cartas: cartas.length };
}
function rotuloDoAno(n) { return n > 9 ? (n - 9) + 'º ano do médio' : n + 'º ano'; }
/* Os números de um texto, como valores ("3/4", "48"), na ordem. */
function numerosDoTexto(t) {
  if (typeof t !== 'string') return [];
  return (semMilhar(t).match(/\d+(?:,\d+)?(?:\/\d+)?/g) || []).map(x => Jogos.valor(x)).filter(v => v !== null);
}

// ------------------------------------------------------------------ a amostra da revisão semântica

/* O gerador com semente (mulberry32 sobre o FNV do texto). */
function gerador(semente) {
  let s = 0x811c9dc5;
  const t = String(semente);
  for (let i = 0; i < t.length; i++) { s ^= t.charCodeAt(i); s = Math.imul(s, 0x01000193) >>> 0; }
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let x = s;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
/* A amostra: `n` cartas dos baralhos, com semente. Entram SEMPRE as cartas com
 * suspeita ou erro; o resto vem em rodízio pelos pares (baralho, assunto),
 * para nenhum assunto ficar de fora enquanto houver vaga, e dentro do assunto
 * por sorteio. A mesma semente e os mesmos baralhos dão a mesma amostra, em
 * qualquer ordem de arquivo. Devolve [{ baralho, carta (o id), porque }]. */
function amostra(baralhos, n, semente) {
  const sorteio = gerador(semente);
  /* Só o baralho que o conferidor do formato aceita (o resto nem tem forma de carta). */
  const ordenados = baralhos.filter(d => { try { return !Jogos.conferirBaralho(d).erros.length && Array.isArray(d.baralho.assuntos); } catch (e) { return false; } }).slice().sort((a, b) => String(a.baralho.id).localeCompare(String(b.baralho.id)));
  const escolhidas = [], dentro = {};
  const por = (bid, cid, porque) => { const k = bid + '/' + cid; if (!dentro[k]) { dentro[k] = true; escolhidas.push({ baralho: bid, carta: cid, porque }); } };
  ordenados.forEach(d => {
    const r = conferir(d);
    r.erros.concat(r.suspeitas).forEach(a => { if (a.carta !== null && a.carta !== undefined) por(d.baralho.id, a.carta, a.regra); });
  });
  const filas = [];
  ordenados.forEach(d => (d.baralho.assuntos || []).slice().sort().forEach(a => {
    const ids = (d.cartas || []).filter(c => c.assunto === a).map(c => c.id).sort();
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(sorteio() * (i + 1)); const t = ids[i]; ids[i] = ids[j]; ids[j] = t; }
    filas.push({ baralho: d.baralho.id, ids });
  }));
  let sobrou = true;
  while (escolhidas.length < n && sobrou) {
    sobrou = false;
    for (let i = 0; i < filas.length && escolhidas.length < n; i++) {
      const f = filas[i];
      while (f.ids.length && dentro[f.baralho + '/' + f.ids[0]]) f.ids.shift();
      if (f.ids.length) { por(f.baralho, f.ids.shift(), 'sorteio'); sobrou = true; }
    }
  }
  return escolhidas;
}
/* A folha que o revisor lê: as cartas da amostra por extenso, com o gabarito,
 * o ano do baralho e os assuntos do índice do NW mais parecidos. Sem `para`,
 * `motivo` nem `fontes` do baralho (onde pode haver nome de aluno). */
function folhaDeRevisao(baralhos, itens, opcoes) {
  const o = opcoes || {};
  const porId = {};
  baralhos.forEach(d => { porId[d.baralho.id] = d; });
  const L = ['# Folha de revisão semântica das cartas', '',
    'Para cada carta, responda as sete perguntas da rubrica (13-AUDITORIA-PEDAGOGICA.md, seção "Revisão semântica por agente") e devolva uma linha por achado:',
    '`baralho/carta | pergunta (1 a 7) | severidade (alta, média, baixa) | o problema em uma frase | certeza (certa, provável, dúvida)`.',
    'Refaça toda conta do zero. Não presuma que o gabarito está certo.', ''];
  itens.forEach(it => {
    const d = porId[it.baralho];
    const c = d && d.cartas.filter(x => x.id === it.carta)[0];
    if (!c) return;
    const b = d.baralho;
    L.push('## ' + b.id + '/' + c.id + (it.porque !== 'sorteio' ? ' (entrou por: ' + it.porque + ')' : ''));
    L.push('- baralho: ' + b.materia + ', ' + b.ano + ', nível ' + b.nivel + '; assuntos do baralho: ' + b.assuntos.join('; '));
    L.push('- etiqueta da carta: assunto "' + c.assunto + '", nível ' + c.nivel + ', tipo ' + c.tipo);
    if (o.banco) {
      const t = topicosParecidos(o.banco, b.materia, c.assunto, 3);
      L.push('- no índice do NW: ' + (t.length ? t.map(x => x.id + ' "' + x.titulo + '" (' + (x.ano ? rotuloDoAno(x.ano) : 'sem ano') + ')').join('; ') : 'nenhum assunto parecido'));
    }
    L.push('- comando: ' + c.comando);
    if (c.enunciado) L.push('- enunciado: ' + c.enunciado);
    if (c.figura) L.push('- figura: ' + JSON.stringify(c.figura));
    if (c.tipo === 'alternativas') c.alternativas.forEach((a, i) => L.push('  - ' + (i === c.certa ? '[CERTA] ' : '') + a));
    else if (c.tipo === 'numero') L.push('- resposta: ' + c.resposta + (c.conta ? ' (conta: ' + c.conta + ')' : '') + (c.unidade ? ' ' + c.unidade : ''));
    else if (c.tipo === 'vf') L.push('- resposta: ' + (c.resposta ? 'verdadeiro' : 'falso'));
    else if (c.tipo === 'pares') c.pares.forEach(p => L.push('  - ' + p[0] + ' <-> ' + p[1]));
    else if (c.tipo === 'aberta') L.push('- resposta esperada: ' + c.resposta_esperada);
    if (c.dica) L.push('- dica: ' + c.dica);
    L.push('- explicação: ' + c.explicacao, '');
  });
  return L.join('\n');
}

/* Os baralhos de um arquivo ou de uma pasta (os .json de dentro, sem subpasta). */
function lerBaralhos(caminhos) {
  const baralhos = [];
  caminhos.forEach(p => {
    const arqs = fs.statSync(p).isDirectory() ? fs.readdirSync(p).filter(n => /\.json$/i.test(n)).sort().map(n => path.join(p, n)) : [p];
    arqs.forEach(a => {
      const d = JSON.parse(fs.readFileSync(a, 'utf8').replace(/^\uFEFF/, ''));
      (Array.isArray(d) ? d : [d]).forEach(x => baralhos.push(x));
    });
  });
  return baralhos;
}

module.exports = {
  conferir, amostra, folhaDeRevisao, lerBanco, lerBaralhos, topicosParecidos, pontosPorAssunto, pareceDeOutro,
  contaDoEnunciado, valorDaConta, verdadeDaAfirmacao, valorSolto, molde, plano, palavras, gerador,
  semMilhar, POUCAS_CARTAS, CORES_DE_CASA, CASAS_DE_ASSUNTO
};

if (require.main === module) {
  const args = process.argv.slice(2);
  const comValor = ['--amostra', '--semente', '--folha'];
  const caminhos = args.filter((a, i) => !a.startsWith('--') && comValor.indexOf(args[i - 1]) < 0);
  const opc = (nome, padrao) => { const i = args.indexOf(nome); return i >= 0 ? args[i + 1] : padrao; };
  if (!caminhos.length) { console.error('uso: node jogos/confere_pedagogia.js <baralho.json | pasta> [...] [--amostra N] [--semente S] [--folha saida.md]'); process.exit(2); }
  let baralhos, banco;
  try { baralhos = lerBaralhos(caminhos); banco = lerBanco(); } catch (e) { console.error('não consegui ler: ' + e.message); process.exit(2); }
  let comErro = 0;
  baralhos.forEach(d => {
    const r = conferir(d);
    console.log('== ' + (r.id || '(sem id)') + ': ' + r.cartas + ' cartas, ' + r.erros.length + (r.erros.length === 1 ? ' erro, ' : ' erros, ') + r.suspeitas.length + (r.suspeitas.length === 1 ? ' suspeita' : ' suspeitas'));
    r.erros.forEach(a => console.log('   ERRO     ' + a.regra + (a.carta ? ' ' + a.carta : '') + ': ' + a.texto));
    r.suspeitas.forEach(a => console.log('   suspeita ' + a.regra + (a.carta ? ' ' + a.carta : '') + ': ' + a.texto));
    if (r.erros.length) comErro++;
  });
  const n = Number(opc('--amostra', 0));
  if (args.indexOf('--amostra') >= 0 && !(Number.isInteger(n) && n > 0)) { console.error('--amostra pede um número inteiro maior que zero'); process.exit(2); }
  if (n > 0) {
    const bons = baralhos.filter(d => !Jogos.conferirBaralho(d).erros.length);
    const itens = amostra(bons, n, opc('--semente', 'revisao'));
    console.log('amostra (' + itens.length + ' cartas, semente "' + opc('--semente', 'revisao') + '"): ' + itens.map(i => i.baralho + '/' + i.carta).join(', '));
    const saida = opc('--folha', null);
    if (saida) { fs.writeFileSync(saida, folhaDeRevisao(bons, itens, { banco }), 'utf8'); console.log('folha de revisão em ' + saida); }
  }
  process.exit(comErro ? 1 : 0);
}
