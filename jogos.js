/* jogos.js (módulo de jogos, J1: motor, baralhos e conferência)
 *
 * Puro: sem DOM e sem IndexedDB, roda no navegador e no Node (as provas). O
 * formato do baralho é o formato 1 (design\jogos\FORMATO_DO_BARALHO.md):
 * { formato: 1, baralho: {...}, cartas: [...] }.
 *
 * O que mora aqui:
 *   - conferirBaralho(json): o porte fiel do confere_baralho.py (o mesmo
 *     arquivo está em jogos/confere_baralho.py, e a prova roda os dois nos
 *     mesmos baralhos e compara). Recusa com o motivo legível;
 *   - corrigir(carta, resposta): alternativas pelo índice, número e fração
 *     (fração equivalente vale, menos com simplificar), verdadeiro ou falso,
 *     pares pelo conjunto exato; a aberta é a professora quem decide;
 *   - hashDaCarta e estadoDasCartas: a carta que mudou de conteúdo depois de
 *     aprovada volta a "para conferir" (o hash do conteúdo fica na aprovação);
 *   - montarMonte(baralho, aprovacao, historico, opcao, semente): só as
 *     aprovadas, nas três opções de "Cartas já usadas", embaralhadas com
 *     semente, com a ordem das alternativas embaralhada e o mapa guardado;
 *   - registrarResposta: o histórico por aluno, sem mexer no que recebeu;
 *   - novaPartida e jogar(estado, acao): a partida da Trilha (o J2 desenha);
 *     com { estrelas: true } (J2), as casas de estrela com a carta surpresa
 *     fixa (avançar 1 ou mais uma carta) e a marca da última volta;
 *   - resumoDaPartida: acerto por assunto, as erradas e o texto sugerido do
 *     relato, por modelo, sem IA;
 *   - alunoDoBaralho: a ligação do baralho com o aluno (o nome do `para`);
 *   - J3: o boneco do aluno (normalizarBoneco, mudarAvatar, sortearBoneco,
 *     desenharBoneco) e o visual por idade (visualPadraoDoAno, visualDoAluno),
 *     guardados em 'jogo:avatar:<alunoId>'.
 *   - J4: a Trilha em circuito com dado (novaPartida com { circuito: true }):
 *     28 casas de seis tipos fixos por tamanho, 1 a 3 voltas, o dado com
 *     semente, a surpresa da sorte e da largada, a ponte do atalho e a
 *     professora sempre atrás. A partida linear (J2 e J3) segue igual.
 *   - J5: as figurinhas por assunto, contadas sobre o histórico (figurinhas,
 *     figurinhasNovas, desenharFigurinha); no circuito, com { duelo: true } e
 *     { ajuda: true }, a casa de duelo e a ajuda entre alunos.
 *
 * Onde se guarda (app.js, padrão do planejamento): db.ajustes, nas chaves
 * 'jogo:baralho:<id>' (o JSON inteiro), 'jogo:aprovacao:<id>' (o que ela
 * aprovou) e 'jogo:historico:<alunoId>' (o histórico). Ajuste, e não tipo novo
 * de registro: o tablet com a versão anterior carrega a chave sem ler.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Jogos = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FORMATO = 1;
  var TIPOS = ['alternativas', 'numero', 'vf', 'pares', 'aberta'];
  var NIVEIS = ['base', 'regular', 'aprofundamento'];
  var ORIGENS = ['lista', 'livro', 'mao', 'ia', 'modelo'];
  var TRAVESSAO = /[\u2013\u2014]/;
  var PREFIXO_BARALHO = 'jogo:baralho:';
  var PREFIXO_APROVACAO = 'jogo:aprovacao:';
  var PREFIXO_HISTORICO = 'jogo:historico:';
  var PREFIXO_AVATAR = 'jogo:avatar:';   // do J3; a exclusão do aluno já o conhece
  /* O id do baralho vira nome de documento na nuvem ('ajuste:jogo:baralho:<id>'):
   * só letras sem acento, números, hífen e sublinhado, sem barra. */
  var ID_DE_BARALHO = /^[A-Za-z0-9][A-Za-z0-9_-]{0,119}$/;
  var TETO_DO_BARALHO = 800 * 1024;   // o documento do Firestore tem 1 MiB; o baralho para antes
  var OPCOES = ['novas', 'novas_e_erradas', 'repetir'];
  var OPCAO_PADRAO = 'novas_e_erradas';
  var RESULTADOS = ['certo', 'em_parte', 'errado'];
  var VOLTA_EM_RODADAS = 3;

  // ------------------------------------------------------------------ frações exatas (BigInt)

  var ZERO = BigInt(0), UM = BigInt(1), DEZ = BigInt(10);
  function mdc(a, b) {
    a = a < ZERO ? -a : a; b = b < ZERO ? -b : b;
    while (b !== ZERO) { var t = a % b; a = b; b = t; }
    return a;
  }
  function fr(n, d) {
    if (d === ZERO) throw new Error('divisão por zero');
    if (d < ZERO) { n = -n; d = -d; }
    var g = mdc(n, d);
    if (g > UM) { n = n / g; d = d / g; }
    return { n: n, d: d };
  }
  function soma(a, b) { return fr(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return fr(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return fr(a.n * b.n, a.d * b.d); }
  function div(a, b) { if (b.n === ZERO) throw new Error('divisão por zero'); return fr(a.n * b.d, a.d * b.n); }
  function igual(a, b) { return !!a && !!b && a.n === b.n && a.d === b.d; }
  function negativa(a) { return a.n < ZERO; }
  function piso(a) {
    var q = a.n / a.d;   // BigInt trunca para zero
    if (a.n < ZERO && q * a.d !== a.n) q = q - UM;
    return fr(q, UM);
  }
  function potencia(a, e) {
    if (e.d !== UM) throw new Error('expoente que não é inteiro');
    var k = e.n < ZERO ? -e.n : e.n;
    if (k > BigInt(64)) throw new Error('expoente grande demais');
    var r = fr(UM, UM);
    for (var i = ZERO; i < k; i = i + UM) r = mul(r, a);
    return e.n < ZERO ? div(fr(UM, UM), r) : r;
  }
  /* "3/4", "2", "-1/2": como o str() da Fraction do Python. */
  function textoDaFracao(a) {
    return a.d === UM ? String(a.n) : String(a.n) + '/' + String(a.d);
  }
  /* Um decimal em texto ("12", "-0.25", "1.5e-3") para fração exata. */
  function fracaoDoDecimal(s) {
    var m = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(s);
    if (!m) return null;
    var dig = m[2] + (m[3] || ''), casas = (m[3] || '').length - (m[4] ? Number(m[4]) : 0);
    var n = BigInt(dig) * (m[1] ? -UM : UM);
    if (casas >= 0) return fr(n, DEZ ** BigInt(casas));
    return fr(n * DEZ ** BigInt(-casas), UM);
  }

  /* O valor() do conferidor: número ou fração em texto para fração exata; null
   * se não for número. Booleano nunca é número. Vírgula decimal vale, e os
   * espaços saem (como no Python). */
  function valor(txt) {
    if (typeof txt === 'boolean') return null;
    if (typeof txt === 'number') return isFinite(txt) ? fracaoDoDecimal(String(txt)) : null;
    if (typeof txt !== 'string') return null;
    var s = txt.trim().replace(/,/g, '.').replace(/ /g, '');
    var m = /^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/.exec(s);
    if (!m) return null;
    var base = fracaoDoDecimal(m[1]);
    if (m[2] !== undefined) {
      var d = BigInt(m[2]);
      if (d === ZERO) return null;
      return div(base, fr(d, UM));
    }
    return base;
  }

  /* O calcula() do conferidor: só números, + - * / e parênteses (o Python
   * também aceita ** e //, que os mesmos caracteres formam), em frações
   * exatas. O que não se lê é erro com o motivo. */
  function calcula(expr) {
    if (typeof expr !== 'string' || !/^[\d\s+\-*/().,]+$/.test(expr)) throw new Error('caractere não permitido na conta: ' + expr);
    var toks = [], i = 0, m;
    while (i < expr.length) {
      var resto = expr.slice(i);
      if ((m = /^\s+/.exec(resto))) { i += m[0].length; continue; }
      if ((m = /^\d+(?:[.,]\d+)?/.exec(resto))) { toks.push({ t: 'n', v: fracaoDoDecimal(m[0].replace(',', '.')) }); i += m[0].length; continue; }
      if (resto.slice(0, 2) === '**' || resto.slice(0, 2) === '//') { toks.push({ t: resto.slice(0, 2) }); i += 2; continue; }
      toks.push({ t: resto[0] }); i += 1;
    }
    var p = 0;
    function olha() { return toks[p] ? toks[p].t : null; }
    function exigir(t) { if (olha() !== t) throw new Error('conta mal formada'); p++; }
    function expressao() {
      var v = termo();
      while (olha() === '+' || olha() === '-') { var op = toks[p++].t; var w = termo(); v = op === '+' ? soma(v, w) : sub(v, w); }
      return v;
    }
    function termo() {
      var v = fator();
      while (olha() === '*' || olha() === '/' || olha() === '//') {
        var op = toks[p++].t, w = fator();
        v = op === '*' ? mul(v, w) : op === '/' ? div(v, w) : piso(div(v, w));
      }
      return v;
    }
    function fator() {
      if (olha() === '-') { p++; var v = fator(); return fr(-v.n, v.d); }
      if (olha() === '+') { p++; return fator(); }
      return pot();
    }
    function pot() {
      var base = atomo();
      if (olha() === '**') { p++; return potencia(base, fator()); }
      return base;
    }
    function atomo() {
      if (olha() === 'n') return toks[p++].v;
      if (olha() === '(') { p++; var v = expressao(); exigir(')'); return v; }
      throw new Error('conta mal formada');
    }
    var r = expressao();
    if (p !== toks.length) throw new Error('conta mal formada');
    return r;
  }

  // ------------------------------------------------------------------ o conferidor (porte do confere_baralho.py)

  function ehObjeto(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  /* O texto de um valor que veio do arquivo, sem nunca lançar: um objeto com
   * toString trocado (null, por exemplo) faria o String() e o + lançarem no
   * meio da conferência. */
  function txt(v) {
    if (typeof v === 'string') return v;
    try { return String(v); } catch (e) {
      try { return JSON.stringify(v); } catch (e2) { return '?'; }
    }
  }
  /* O id do baralho como a mensagem o mostra: o texto como está; o que não é
   * texto, em JSON compacto (o publicador mostra igual, json.dumps). */
  function mostraId(id) {
    if (typeof id === 'string') return id;
    try { return JSON.stringify(id); } catch (e) { return '?'; }
  }
  /* Todos os textos de um valor, em profundidade (valores, não chaves). */
  function textos(obj, saida) {
    saida = saida || [];
    if (typeof obj === 'string') saida.push(obj);
    else if (Array.isArray(obj)) obj.forEach(function (v) { textos(v, saida); });
    else if (ehObjeto(obj)) Object.keys(obj).forEach(function (k) { textos(obj[k], saida); });
    return saida;
  }
  /* O número do ano escolar, com o Médio depois do 9º: "4º ano EF" é 4, "1º EM" é 10. */
  function anoNum(ano) {
    var s = typeof ano === 'string' ? ano : '';
    var m = /(\d+)/.exec(s);
    var n = m ? Number(m[1]) : 99;
    return (s.indexOf('EM') >= 0 || s.indexOf('médio') >= 0) ? n + 9 : n;
  }
  function vazio(v) { return v === null || v === undefined || v === ''; }
  function falso(v) {
    return v === null || v === undefined || v === '' || v === 0 || v === false || (Array.isArray(v) && !v.length) ||
      (ehObjeto(v) && !Object.keys(v).length);
  }
  function inteiroPy(v) { return typeof v === 'boolean' ? (v ? 1 : 0) : (typeof v === 'number' && Math.floor(v) === v ? v : null); }
  function contem(lista, v) { return Array.isArray(lista) ? lista.indexOf(v) >= 0 : (typeof lista === 'string' && typeof v === 'string' ? lista.indexOf(v) >= 0 : false); }

  /* Confere um baralho no formato 1. Devolve { erros, avisos, titulo, cartas,
   * tipos }; nenhum erro é o baralho que pode entrar. Nunca lança: o que não
   * tem a forma esperada vira erro com o motivo. As mensagens são as do
   * confere_baralho.py, palavra por palavra. */
  function conferirBaralho(d) {
    var erros = [], avisos = [];
    if (!ehObjeto(d)) return { erros: ['o arquivo não é um baralho (falta o objeto com "baralho" e "cartas")'], avisos: [], titulo: '', cartas: 0, tipos: {} };
    var b = ehObjeto(d.baralho) ? d.baralho : {};
    var cartas = Array.isArray(d.cartas) ? d.cartas : [];
    if (d.baralho !== undefined && !ehObjeto(d.baralho)) erros.push('baralho não é um objeto');
    if (d.cartas !== undefined && !Array.isArray(d.cartas)) erros.push('cartas não é uma lista');
    ['id', 'titulo', 'materia', 'ano', 'nivel', 'assuntos'].forEach(function (k) {
      if (falso(b[k])) erros.push('baralho sem ' + k);
    });
    textos(d).forEach(function (t) {
      if (TRAVESSAO.test(t)) erros.push('travessão em: ' + t.slice(0, 60));
    });
    var nome = (typeof b.para === 'string' ? b.para : (b.para ? txt(b.para) : '')).trim();
    var ids = {}, abertas = 0, tipos = {};
    cartas.forEach(function (c) {
      if (!ehObjeto(c)) { erros.push('?: carta que não é um objeto'); return; }
      var cid = c.id === undefined ? '?' : txt(c.id);
      if (ids[cid]) erros.push(cid + ': id repetido');
      ids[cid] = true;
      ['id', 'assunto', 'nivel', 'tipo', 'comando', 'explicacao', 'premio', 'origem', 'estado'].forEach(function (k) {
        if (vazio(c[k])) erros.push(cid + ': falta ' + k);
      });
      var tp = c.tipo;
      var chaveTipo = tp === undefined ? 'None' : txt(tp);
      tipos[chaveTipo] = (tipos[chaveTipo] || 0) + 1;
      if (TIPOS.indexOf(tp) < 0) { erros.push(cid + ': tipo desconhecido ' + chaveTipo); return; }
      if (NIVEIS.indexOf(c.nivel) < 0) erros.push(cid + ': nível inválido');
      if (ORIGENS.indexOf(c.origem) < 0) erros.push(cid + ': origem inválida');
      if (!contem(b.assuntos === undefined ? [] : b.assuntos, c.assunto)) erros.push(cid + ': assunto fora da lista do baralho: ' + (c.assunto === undefined ? 'None' : txt(c.assunto)));
      if ([1, 2, 3].indexOf(c.premio) < 0) erros.push(cid + ': prêmio fora de 1 a 3');
      if (c.premio === 3 && c.nivel !== 'aprofundamento') avisos.push(cid + ': prêmio 3 sem ser aprofundamento');
      if (c.estado !== 'para_conferir') erros.push(cid + ': carta nasce para_conferir');
      if (nome && textos(c).some(function (t) { return t.toLowerCase().indexOf(nome.toLowerCase()) >= 0; })) erros.push(cid + ': nome do aluno dentro da carta');
      var fig = c.figura;
      if (!falso(fig)) {
        if (!ehObjeto(fig)) erros.push(cid + ': figura desconhecida ' + txt(fig));
        else if (fig.tipo === 'relogio') {
          var h = Number(fig.h === undefined ? 0 : fig.h), mi = Number(fig.m === undefined ? -1 : fig.m);
          if (!(isFinite(h) && isFinite(mi) && Math.trunc(h) >= 1 && Math.trunc(h) <= 12 && Math.trunc(mi) >= 0 && Math.trunc(mi) <= 59) ||
              typeof fig.h === 'boolean' || typeof fig.m === 'boolean' || fig.h === null || fig.m === null) erros.push(cid + ': relógio com hora inválida');
        } else if (fig.tipo === 'termometro') {
          if (typeof fig.graus !== 'number' || !isFinite(fig.graus)) erros.push(cid + ': termômetro sem graus');
          else if (fig.graus < -50 || fig.graus > 150) erros.push(cid + ': termômetro fora de -50 a 150 °C');
        } else erros.push(cid + ': figura desconhecida ' + (fig.tipo === undefined ? 'None' : txt(fig.tipo)));
      }
      if (tp === 'alternativas') {
        var alts = Array.isArray(c.alternativas) ? c.alternativas : [];
        if (alts.length < 3 || alts.length > 4) erros.push(cid + ': precisa de 3 ou 4 alternativas');
        var certa = inteiroPy(c.certa);
        if (certa === null || !(certa >= 0 && certa < alts.length)) erros.push(cid + ': certa fora da lista');
        var vistos = {};
        alts.forEach(function (a) { vistos[txt(a).trim().toLowerCase()] = true; });
        if (Object.keys(vistos).length !== alts.length) erros.push(cid + ': alternativas repetidas');
        var nums = alts.map(valor).filter(Boolean).map(textoDaFracao);
        var unicos = {};
        nums.forEach(function (x) { unicos[x] = true; });
        if (nums.length !== Object.keys(unicos).length) erros.push(cid + ': duas alternativas com o mesmo valor');
      } else if (tp === 'numero') {
        var r = valor(c.resposta);
        if (r === null) { erros.push(cid + ': resposta não é número'); return; }
        if (!falso(c.conta)) {
          try {
            var v = calcula(c.conta);
            if (!igual(v, r)) erros.push(cid + ': conta ' + txt(c.conta) + ' dá ' + textoDaFracao(v) + ', resposta diz ' + txt(c.resposta));
          } catch (e) {
            erros.push(cid + ': conta ilegível: ' + e.message);
          }
        } else avisos.push(cid + ': número sem conta (conferir à mão)');
        if (negativa(r) && anoNum(b.ano) < 7) erros.push(cid + ': resultado negativo antes do 7º ano');
        var aceita = c.aceita === undefined ? [] : c.aceita;
        if (!Array.isArray(aceita)) erros.push(cid + ': aceita tem de ser uma lista');
        else aceita.forEach(function (a) { if (valor(a) === null) erros.push(cid + ': aceita com valor ilegível ' + txt(a)); });
      } else if (tp === 'vf') {
        if (typeof c.resposta !== 'boolean') erros.push(cid + ': vf sem resposta true ou false');
      } else if (tp === 'pares') {
        var ps = Array.isArray(c.pares) ? c.pares : [];
        if (ps.length < 3 || ps.length > 6 || ps.some(function (p) { return !Array.isArray(p) || p.length !== 2; })) erros.push(cid + ': pares precisa de 3 a 6 pares de dois');
        var tudo = [];
        ps.forEach(function (p) { (Array.isArray(p) ? p : [p]).forEach(function (x) { tudo.push(txt(x).trim().toLowerCase()); }); });
        var u = {};
        tudo.forEach(function (x) { u[x] = true; });
        if (tudo.length !== Object.keys(u).length) erros.push(cid + ': texto repetido nos pares');
      } else if (tp === 'aberta') {
        abertas++;
        if (falso(c.resposta_esperada)) erros.push(cid + ': aberta sem resposta_esperada');
      }
    });
    if (cartas.length && abertas * 5 > cartas.length) erros.push('abertas demais: ' + abertas + ' de ' + cartas.length);
    if (!cartas.length) erros.push('baralho sem cartas');
    return { erros: erros, avisos: avisos, titulo: typeof b.titulo === 'string' ? b.titulo : '', cartas: cartas.length, tipos: tipos };
  }

  /* O que o APLICATIVO exige a mais para gravar um baralho (importar ou
   * receber): o conferidor sem erro, o formato 1, o id que serve de nome de
   * documento e o tamanho que cabe num documento da nuvem. */
  function conferirParaGravar(d) {
    var r;
    try { r = conferirBaralho(d); } catch (e) {
      r = { erros: ['o conferidor não conseguiu ler o baralho (' + txt(e && e.message) + ')'], avisos: [], titulo: '', cartas: 0, tipos: {} };
    }
    var erros = r.erros.slice();
    if (ehObjeto(d) && d.formato !== FORMATO) erros.unshift('formato ' + (d.formato === undefined ? 'ausente' : mostraId(d.formato)) + ', e o aplicativo lê o formato 1');
    var id = ehObjeto(d) && ehObjeto(d.baralho) ? d.baralho.id : null;
    /* O id vira nome de documento: só TEXTO que casa com o padrão. Número,
     * lista ou objeto é recusado aqui (o "baralho sem id" do conferidor já
     * cobre o vazio), com a mesma mensagem do publicador. */
    var idBom = typeof id === 'string' && ID_DE_BARALHO.test(id);
    if (!falso(id) && !idBom) erros.push('id do baralho com caractere que não serve (use letras sem acento, números e hífen): ' + mostraId(id));
    // o id da carta vira chave da aprovação e do histórico: só texto
    if (ehObjeto(d) && Array.isArray(d.cartas)) d.cartas.forEach(function (c) {
      if (ehObjeto(c) && c.id !== undefined && typeof c.id !== 'string') erros.push('carta com id que não é texto: ' + mostraId(c.id));
    });
    if (ehObjeto(d)) {
      var tamanho = -1;
      try { tamanho = JSON.stringify(d).length; } catch (e) { erros.push('o baralho não vira JSON'); }
      if (tamanho > TETO_DO_BARALHO) erros.push('baralho grande demais para a nuvem (' + tamanho + ' caracteres; o teto é ' + TETO_DO_BARALHO + ')');
    }
    return { erros: erros, avisos: r.avisos, titulo: r.titulo, cartas: r.cartas, tipos: r.tipos, id: idBom ? id : null };
  }

  /* O texto de um arquivo importado: um baralho ou uma lista de baralhos. */
  function lerArquivoDeBaralhos(texto) {
    var dado;
    try { dado = JSON.parse(String(texto || '').replace(/^\uFEFF/, '')); } catch (e) {
      return { baralhos: [], recusas: [{ titulo: '', erros: ['o arquivo não é um JSON válido'] }] };
    }
    var lista = Array.isArray(dado) ? dado : [dado];
    var baralhos = [], recusas = [], vistos = {};
    lista.forEach(function (d, i) {
      var r = conferirParaGravar(d);
      if (r.id && vistos[r.id]) r.erros.push('o mesmo baralho aparece duas vezes no arquivo: ' + r.id);
      if (r.erros.length) { recusas.push({ titulo: r.titulo || ('baralho ' + (i + 1)), id: r.id, erros: r.erros }); return; }
      vistos[r.id] = true;
      baralhos.push(d);
    });
    return { baralhos: baralhos, recusas: recusas };
  }

  // ------------------------------------------------------------------ correção da resposta

  function normalizarTexto(s) { return txt(s === undefined || s === null ? '' : s).trim().toLowerCase().replace(/\s+/g, ' '); }
  /* A resposta digitada: número ou fração, com vírgula ou ponto decimal; os
   * espaços em volta da barra saem, um espaço no meio do número ("1 1/2") não
   * é lido. A unidade da carta escrita no fim ("45 minutos") é aceita. */
  function lerDigitado(entrada, unidade) {
    if (typeof entrada === 'number') return valor(entrada);
    if (typeof entrada !== 'string') return null;
    var s = entrada.trim();
    if (unidade) {
      var u = txt(unidade).trim().toLowerCase();
      if (u && s.toLowerCase().slice(-u.length) === u) s = s.slice(0, s.length - u.length).trim();
    }
    s = s.replace(/\s*\/\s*/g, '/').replace(/,/g, '.');
    if (/\s/.test(s)) return null;
    return valor(s);
  }
  function irredutivel(entrada) {
    var s = txt(entrada).trim().replace(/\s*\/\s*/g, '/');
    var m = /^-?(\d+)\/(\d+)$/.exec(s);
    if (!m) return /^-?\d+$/.test(s);
    var n = BigInt(m[1]), d = BigInt(m[2]);
    return d !== ZERO && mdc(n, d) === UM && d !== UM;
  }

  /* Corrige uma resposta. `resposta` é, por tipo:
   *   alternativas: o índice ORIGINAL da alternativa tocada (o monte guarda a
   *                 ordem embaralhada; ver indiceOriginal);
   *   numero:       o texto digitado (ou um número);
   *   vf:           true ou false;
   *   pares:        a lista de pares [frente, verso] que a criança ligou;
   *   aberta:       qualquer coisa: quem decide é a professora.
   * Devolve { resultado: 'certo' | 'errado' | 'professora', motivo }. */
  function corrigir(carta, resposta) {
    if (!ehObjeto(carta)) return { resultado: 'errado', motivo: 'sem carta' };
    var tp = carta.tipo;
    if (tp === 'alternativas') {
      var i = inteiroPy(resposta);
      return { resultado: i !== null && typeof resposta !== 'boolean' && i === carta.certa ? 'certo' : 'errado' };
    }
    if (tp === 'numero') {
      var certo = valor(carta.resposta);
      if (!certo) return { resultado: 'errado', motivo: 'a carta não tem resposta' };
      var dado = lerDigitado(resposta, carta.unidade);
      var aceitas = Array.isArray(carta.aceita) ? carta.aceita : [];
      var textoDado = typeof resposta === 'string' ? normalizarTexto(resposta).replace(/\s*\/\s*/g, '/') : txt(resposta);
      if (aceitas.some(function (a) { return normalizarTexto(a).replace(/\s*\/\s*/g, '/') === textoDado; })) return { resultado: 'certo' };
      if (!dado) return { resultado: 'errado', motivo: 'não é número' };
      if (carta.simplificar === true) {
        if (!igual(dado, certo)) return { resultado: 'errado' };
        var forma = typeof resposta === 'string' ? resposta.replace(/,/g, '.') : txt(resposta);
        if (carta.unidade) forma = forma.trim().replace(new RegExp(txt(carta.unidade).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i'), '');
        return { resultado: irredutivel(forma) ? 'certo' : 'errado', motivo: irredutivel(forma) ? undefined : 'não simplificou' };
      }
      if (igual(dado, certo)) return { resultado: 'certo' };
      if (aceitas.some(function (a) { return igual(valor(a), dado); })) return { resultado: 'certo' };
      return { resultado: 'errado' };
    }
    if (tp === 'vf') return { resultado: typeof resposta === 'boolean' && resposta === carta.resposta ? 'certo' : 'errado' };
    if (tp === 'pares') {
      var esperados = (Array.isArray(carta.pares) ? carta.pares : []).map(function (p) { return JSON.stringify([txt(p[0]).trim(), txt(p[1]).trim()]); }).sort();
      if (!Array.isArray(resposta)) return { resultado: 'errado' };
      var dados = resposta.map(function (p) { return Array.isArray(p) && p.length === 2 ? JSON.stringify([txt(p[0]).trim(), txt(p[1]).trim()]) : '?'; }).sort();
      return { resultado: JSON.stringify(dados) === JSON.stringify(esperados) ? 'certo' : 'errado' };
    }
    if (tp === 'aberta') return { resultado: 'professora', motivo: 'a professora decide' };
    return { resultado: 'errado', motivo: 'tipo desconhecido' };
  }

  // ------------------------------------------------------------------ aprovação e hash da carta

  /* JSON com as chaves em ordem: o baralho volta da nuvem com as chaves em
   * outra ordem, e o hash não pode mudar por isso. */
  function canonico(v) {
    if (Array.isArray(v)) return '[' + v.map(canonico).join(',') + ']';
    if (ehObjeto(v)) return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; })
      .map(function (k) { return JSON.stringify(k) + ':' + canonico(v[k]); }).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  }
  function fnv(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + (h >>> 0).toString(16)).slice(-8);
  }
  /* O hash do CONTEÚDO da carta: tudo menos o `estado` (que nasce sempre
   * para_conferir e não é conteúdo). Duas funções FNV com sementes diferentes,
   * 64 bits, para a troca de conteúdo nunca cair no mesmo hash por acaso. */
  function hashDaCarta(carta) {
    var c = {};
    Object.keys(carta || {}).forEach(function (k) { if (k !== 'estado') c[k] = carta[k]; });
    var s = canonico(c);
    return fnv(s) + fnv('j1|' + s);
  }

  /* O estado de cada carta do baralho para a conferência dela:
   * 'aprovada' | 'fora' | 'para_conferir'. A carta aprovada ou tirada cujo
   * conteúdo mudou (o hash guardado não bate) volta a 'para_conferir'. */
  function estadoDasCartas(baralho, aprovacao) {
    var ap = ehObjeto(aprovacao) && ehObjeto(aprovacao.cartas) ? aprovacao.cartas : {};
    var hs = ehObjeto(aprovacao) && ehObjeto(aprovacao.hashes) ? aprovacao.hashes : {};
    var saida = {};
    ((baralho && baralho.cartas) || []).forEach(function (c) {
      var e = ap[c.id];
      saida[c.id] = (e === 'aprovada' || e === 'fora') && hs[c.id] === hashDaCarta(c) ? e : 'para_conferir';
    });
    return saida;
  }
  function contarEstados(baralho, aprovacao) {
    var est = estadoDasCartas(baralho, aprovacao), n = { aprovada: 0, fora: 0, para_conferir: 0, total: 0 };
    Object.keys(est).forEach(function (k) { n[est[k]]++; n.total++; });
    return n;
  }
  /* A aprovação nova, sem mexer na que recebeu: `mudancas` é { cartaId:
   * 'aprovada' | 'fora' | 'para_conferir' }. Cada carta decidida leva o hash do
   * conteúdo de agora. Carta que não está no baralho é ignorada. */
  function mudarAprovacao(baralho, aprovacao, mudancas, agora) {
    var antes = ehObjeto(aprovacao) ? aprovacao : {};
    var cartas = Object.assign({}, ehObjeto(antes.cartas) ? antes.cartas : {});
    var hashes = Object.assign({}, ehObjeto(antes.hashes) ? antes.hashes : {});
    var porId = {};
    ((baralho && baralho.cartas) || []).forEach(function (c) { porId[c.id] = c; });
    Object.keys(mudancas || {}).forEach(function (id) {
      var c = porId[id], e = mudancas[id];
      if (!c) return;
      if (e === 'aprovada' || e === 'fora') { cartas[id] = e; hashes[id] = hashDaCarta(c); }
      else if (e === 'para_conferir') { delete cartas[id]; delete hashes[id]; }
    });
    var nova = Object.assign({}, antes, { cartas: cartas, hashes: hashes, atualizadoEm: agora || new Date().toISOString() });
    return nova;
  }

  // ------------------------------------------------------------------ o monte

  /* Gerador com semente (mulberry32): a mesma semente, o mesmo monte. A
   * semente pode ser número ou texto. */
  function gerador(semente) {
    var s = 0;
    if (typeof semente === 'number' && isFinite(semente)) s = semente >>> 0;
    else { var t = String(semente === undefined ? '' : semente); s = parseInt(fnv(t), 16) >>> 0; }
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var x = s;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function embaralhar(lista, aleatorio) {
    var a = lista.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(aleatorio() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function chaveDoHistorico(baralhoId, cartaId) { return baralhoId + '/' + cartaId; }

  /* Monta o monte de uma partida. Só entram as cartas APROVADAS (e com o
   * conteúdo de quando ela aprovou). As três opções de "Cartas já usadas":
   *   'novas'            só as que o aluno nunca viu;
   *   'novas_e_erradas'  (o padrão) as nunca vistas e as que ele errou ou
   *                      acertou em parte da última vez;
   *   'repetir'          todas, as menos vistas primeiro.
   * Cada item: { cartaId, carta, ordem }, com `ordem` a ordem em que as
   * alternativas aparecem (índices originais) e `certaNaTela`. Devolve também
   * quantas aprovadas ele ainda não viu, quantas errou da última vez e, quando
   * o monte sai vazio, por quê. */
  function montarMonte(baralho, aprovacao, historico, opcao, semente) {
    var op = OPCOES.indexOf(opcao) >= 0 ? opcao : OPCAO_PADRAO;
    var bid = baralho && baralho.baralho ? baralho.baralho.id : '';
    var est = estadoDasCartas(baralho, aprovacao);
    var hist = ehObjeto(historico) ? historico : {};
    var aleatorio = gerador(semente);
    var aprovadas = ((baralho && baralho.cartas) || []).filter(function (c) { return est[c.id] === 'aprovada'; });
    var visto = function (c) { var h = hist[chaveDoHistorico(bid, c.id)]; return h && h.vezes > 0 ? h : null; };
    var naoVistas = aprovadas.filter(function (c) { return !visto(c); });
    var erradas = aprovadas.filter(function (c) { var h = visto(c); return h && (h.resultado === 'errado' || h.resultado === 'em_parte'); });
    var escolhidas;
    if (op === 'novas') escolhidas = embaralhar(naoVistas, aleatorio);
    else if (op === 'novas_e_erradas') escolhidas = embaralhar(naoVistas.concat(erradas), aleatorio);
    else {
      // todas, as menos vistas primeiro; dentro da mesma contagem, embaralhadas
      var grupos = {};
      embaralhar(aprovadas, aleatorio).forEach(function (c) { var h = visto(c); var n = h ? h.vezes : 0; (grupos[n] = grupos[n] || []).push(c); });
      escolhidas = [];
      Object.keys(grupos).map(Number).sort(function (a, b) { return a - b; }).forEach(function (n) { escolhidas = escolhidas.concat(grupos[n]); });
    }
    var monte = escolhidas.map(function (c) {
      var item = { cartaId: c.id, carta: c };
      if (c.tipo === 'alternativas') {
        var idx = (c.alternativas || []).map(function (_, i) { return i; });
        item.ordem = embaralhar(idx, aleatorio);
        item.certaNaTela = item.ordem.indexOf(c.certa);
      }
      if (c.tipo === 'pares') item.versos = embaralhar((c.pares || []).map(function (p) { return p[1]; }), aleatorio);
      return item;
    });
    var vazioPor = null;
    if (!monte.length) vazioPor = !aprovadas.length ? 'nenhuma_aprovada' : (op === 'repetir' ? 'nenhuma_aprovada' : 'acabaram_as_novas');
    return { opcao: op, cartas: monte, aprovadas: aprovadas.length, naoVistas: naoVistas.length, erradasDaUltima: erradas.length, vazioPor: vazioPor };
  }
  /* A posição tocada na tela vira o índice original da alternativa. */
  function indiceOriginal(item, posicaoNaTela) {
    return item && Array.isArray(item.ordem) ? item.ordem[posicaoNaTela] : posicaoNaTela;
  }
  /* "ainda não viu 9 das 14" */
  function fraseDoQueFalta(m) {
    if (!m || !m.aprovadas) return 'Nenhuma carta aprovada neste baralho.';
    if (!m.naoVistas) return 'Já viu todas as ' + m.aprovadas + ' cartas aprovadas.';
    return 'Ainda não viu ' + m.naoVistas + ' das ' + m.aprovadas + ' cartas.';
  }

  // ------------------------------------------------------------------ histórico

  function dataBr(data) {
    if (typeof data === 'string' && /^\d{2}\/\d{2}\/\d{4}$/.test(data)) return data;
    if (typeof data === 'string' && /^\d{4}-\d{2}-\d{2}/.test(data)) return data.slice(8, 10) + '/' + data.slice(5, 7) + '/' + data.slice(0, 4);
    var d = data instanceof Date ? data : new Date();
    var q = function (n) { return (n < 10 ? '0' : '') + n; };
    return q(d.getDate()) + '/' + q(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  /* O histórico novo com a resposta registrada; o que recebeu não muda. */
  function registrarResposta(historico, baralhoId, cartaId, resultado, data) {
    if (RESULTADOS.indexOf(resultado) < 0) throw new Error('resultado inválido: ' + resultado);
    if (!baralhoId || cartaId === undefined || cartaId === null || cartaId === '') throw new Error('falta o baralho ou a carta');
    var novo = Object.assign({}, ehObjeto(historico) ? historico : {});
    var k = chaveDoHistorico(baralhoId, cartaId);
    var antes = ehObjeto(novo[k]) ? novo[k] : null;
    novo[k] = { vezes: (antes && typeof antes.vezes === 'number' ? antes.vezes : 0) + 1, ultima: dataBr(data), resultado: resultado };
    /* J5: a data do PRIMEIRO acerto da carta fica na própria entrada (as
     * figurinhas contam por ela, e um erro depois não tira o que já foi
     * conquistado). A entrada de antes do J5 sem o campo, com o último
     * resultado certo, conta a data dela. */
    var jaAcertou = quandoAcertou(antes);
    if (jaAcertou) novo[k].acertou = jaAcertou;
    else if (resultado === 'certo') novo[k].acertou = novo[k].ultima;
    return novo;
  }

  /* J2: as respostas de uma partida inteira entram no histórico UMA vez, pela
   * identidade da partida. O histórico guarda, na chave '_partidas' (sem barra,
   * então nunca é uma carta), os ids das partidas já gravadas (as 200 mais
   * novas). A mesma partida de novo (um toque duplo, o app que morreu entre
   * gravar o histórico e apagar a partida) devolve o histórico como estava.
   * Devolve { historico, jaEstava }; o que recebeu não muda. */
  var CHAVE_PARTIDAS = '_partidas', TETO_PARTIDAS = 200;
  function registrarPartida(historico, partidaId, baralhoId, registros, data) {
    if (typeof partidaId !== 'string' || !partidaId) throw new Error('falta o id da partida');
    var antes = ehObjeto(historico) ? historico : {};
    var feitas = Array.isArray(antes[CHAVE_PARTIDAS]) ? antes[CHAVE_PARTIDAS] : [];
    if (feitas.indexOf(partidaId) >= 0) return { historico: antes, jaEstava: true };
    var h = antes;
    (registros || []).forEach(function (r) {
      var quando = r && typeof r.em === 'string' && !isNaN(Date.parse(r.em)) ? new Date(r.em) : data;
      h = registrarResposta(h, baralhoId, r.cartaId, r.resultado, quando);
    });
    h = Object.assign({}, h);
    h[CHAVE_PARTIDAS] = feitas.concat([partidaId]).slice(-TETO_PARTIDAS);
    return { historico: h, jaEstava: false };
  }

  // ------------------------------------------------------------------ J5: as figurinhas por assunto
  /* A figurinha de um assunto sai quando o aluno acertou 3 cartas DIFERENTES
   * desse assunto; com 8 diferentes, ela fica dourada. A conta é feita sobre o
   * histórico ('jogo:historico:<alunoId>'), sem contador nem chave nova: a
   * carta conta pela chave "<baralho>/<carta>" (a mesma carta acertada duas
   * vezes conta uma), e a data da conquista é a do primeiro acerto da 3ª carta
   * (a da 8ª, na dourada). O assunto da carta vem do baralho; carta de baralho
   * que não está no aparelho não conta. O assunto é casado sem acento e sem
   * caixa (o mesmo assunto em dois baralhos é uma figurinha só), e a cor e o
   * símbolo são os do circuito: a posição do assunto no baralho, de 0 a 3. */
  var CARTAS_DA_FIGURINHA = 3, CARTAS_DA_DOURADA = 8;
  function diaOrdenavel(d) {
    var m = typeof d === 'string' ? /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d) : null;
    return m ? m[3] + m[2] + m[1] : null;
  }
  /* A data do primeiro acerto de uma entrada do histórico, ou null. */
  function quandoAcertou(h) {
    if (!ehObjeto(h)) return null;
    if (diaOrdenavel(h.acertou)) return h.acertou;
    if (h.resultado === 'certo' && diaOrdenavel(h.ultima)) return h.ultima;
    return null;
  }
  /* As figurinhas de um aluno: `baralhos` é a lista dos baralhos (o JSON do
   * formato 1) cujos assuntos entram no álbum, na ordem do álbum. Devolve
   * { lista, ganhas, douradas }; cada item: { chave, assunto, cor, certas,
   * total, ganha, dourada, faltam, faltamDourada, podeDourada, data,
   * dataDourada }. Entra no álbum o assunto com 3 cartas ou mais nos
   * baralhos (o que dá para conquistar) e o que já foi conquistado. */
  function figurinhas(historico, baralhos) {
    var hist = ehObjeto(historico) ? historico : {};
    var porChave = Object.create(null), ordem = [], assuntoDaCarta = Object.create(null);
    (Array.isArray(baralhos) ? baralhos : []).forEach(function (d) {
      if (!ehObjeto(d) || !ehObjeto(d.baralho) || typeof d.baralho.id !== 'string' || !d.baralho.id) return;
      var bid = d.baralho.id;
      (Array.isArray(d.baralho.assuntos) ? d.baralho.assuntos : []).forEach(function (a, i) {
        if (typeof a !== 'string' || !a.trim()) return;
        var k = semAcento(a);
        if (!porChave[k]) { porChave[k] = { chave: k, assunto: a.trim(), cor: i % 4, cartas: {}, certas: {} }; ordem.push(k); }
      });
      (Array.isArray(d.cartas) ? d.cartas : []).forEach(function (c) {
        if (!ehObjeto(c) || typeof c.id !== 'string' || typeof c.assunto !== 'string') return;
        var f = porChave[semAcento(c.assunto)];
        if (!f) return;
        var ck = chaveDoHistorico(bid, c.id);
        f.cartas[ck] = true;
        assuntoDaCarta[ck] = f.chave;
      });
    });
    Object.keys(hist).forEach(function (ck) {
      var k = assuntoDaCarta[ck], q = k ? quandoAcertou(hist[ck]) : null;
      if (q) porChave[k].certas[ck] = q;
    });
    var lista = ordem.map(function (k) {
      var f = porChave[k];
      var datas = Object.keys(f.certas).map(function (ck) { return f.certas[ck]; })
        .sort(function (a, b) { return diaOrdenavel(a) < diaOrdenavel(b) ? -1 : diaOrdenavel(a) > diaOrdenavel(b) ? 1 : 0; });
      var n = datas.length, total = Object.keys(f.cartas).length;
      return { chave: k, assunto: f.assunto, cor: f.cor, certas: n, total: total,
        ganha: n >= CARTAS_DA_FIGURINHA, dourada: n >= CARTAS_DA_DOURADA,
        faltam: Math.max(0, CARTAS_DA_FIGURINHA - n), faltamDourada: Math.max(0, CARTAS_DA_DOURADA - n), podeDourada: total >= CARTAS_DA_DOURADA,
        data: n >= CARTAS_DA_FIGURINHA ? datas[CARTAS_DA_FIGURINHA - 1] : null, dataDourada: n >= CARTAS_DA_DOURADA ? datas[CARTAS_DA_DOURADA - 1] : null };
    }).filter(function (f) { return f.total >= CARTAS_DA_FIGURINHA || f.ganha; });
    return { lista: lista, ganhas: lista.filter(function (f) { return f.ganha; }).length, douradas: lista.filter(function (f) { return f.dourada; }).length };
  }
  /* O que mudou entre duas contas (antes e depois de uma partida): as
   * figurinhas novas e as que ficaram douradas, na ordem do álbum. */
  function figurinhasNovas(antes, depois) {
    var velhas = {};
    ((antes && antes.lista) || []).forEach(function (f) { velhas[f.chave] = f; });
    var novas = [];
    ((depois && depois.lista) || []).forEach(function (f) {
      var v = velhas[f.chave];
      if (f.dourada && !(v && v.dourada)) novas.push({ tipo: 'dourada', figurinha: f });
      else if (f.ganha && !(v && v.ganha)) novas.push({ tipo: 'nova', figurinha: f });
    });
    return novas;
  }
  /* O desenho da figurinha, um SVG de 120 x 132 feito pelo app (nada de imagem
   * de fora): o adesivo com a borda, o quadro na cor do assunto e o símbolo do
   * circuito (círculo, triângulo, quadrado ou losango). A dourada ganha a borda
   * de ouro, o brilho e a estrela; a que falta é a silhueta, sem cor. As cores
   * saem do CSS (classes jg-fg-*), nos tokens do visual. */
  function formaDaFigurinha(k, x, y, r, classe) {
    if (k === 1) return '<path class="' + classe + '" d="M' + x + ' ' + (y - r) + ' L' + n1(x + r * 1.1) + ' ' + n1(y + r * 0.8) + ' L' + n1(x - r * 1.1) + ' ' + n1(y + r * 0.8) + ' Z"/>';
    if (k === 2) return '<rect class="' + classe + '" x="' + n1(x - r * 0.8) + '" y="' + n1(y - r * 0.8) + '" width="' + n1(r * 1.6) + '" height="' + n1(r * 1.6) + '" rx="' + n1(r * 0.25) + '"/>';
    if (k === 3) return '<path class="' + classe + '" d="M' + x + ' ' + (y - r) + ' L' + (x + r) + ' ' + y + ' L' + x + ' ' + (y + r) + ' L' + (x - r) + ' ' + y + ' Z"/>';
    return '<circle class="' + classe + '" cx="' + x + '" cy="' + y + '" r="' + n1(r * 0.85) + '"/>';
  }
  function desenharFigurinha(f, opcoes) {
    var o = opcoes || {};
    var k = f && typeof f.cor === 'number' && f.cor >= 0 && f.cor <= 3 ? Math.floor(f.cor) : 0;
    var vazia = !(f && f.ganha), dourada = !vazia && !!f.dourada;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 132" class="' + (o.classe ? String(o.classe).replace(/[^A-Za-z0-9_ -]/g, '') : 'jg-fg') +
      '" aria-hidden="true" focusable="false" data-cor="' + k + '" data-estado="' + (vazia ? 'falta' : dourada ? 'dourada' : 'ganha') + '">';
    if (vazia) {
      s += '<rect class="jg-fg-vazio" x="5" y="5" width="110" height="122" rx="20" stroke-width="4" stroke-dasharray="9 7"/>';
      s += '<rect class="jg-fg-sombra" x="19" y="19" width="82" height="82" rx="16"/>';
      s += formaDaFigurinha(k, 60, 60, 26, 'jg-fg-sombra-forma');
      return s + '</svg>';
    }
    s += '<rect class="jg-fg-papel' + (dourada ? ' jg-fg-ouro' : '') + '" x="5" y="5" width="110" height="122" rx="20" stroke-width="' + (dourada ? 7 : 4) + '"/>';
    s += '<rect class="jg-fg-a' + k + '" x="15" y="15" width="90" height="90" rx="16"/>';
    s += formaDaFigurinha(k, 60, 60, 28, 'jg-fg-s' + k);
    s += '<path class="jg-fg-brilho" d="M22 40 Q24 22 42 20 L34 20 Q22 22 22 34 Z"/>';
    s += '<rect class="jg-fg-faixa' + (dourada ? ' jg-fg-faixa-ouro' : '') + '" x="15" y="110" width="90" height="8" rx="4"/>';
    if (dourada) s += '<path class="jg-fg-estrela" d="M98 6 l5.3 10.8 11.9 1.7 -8.6 8.4 2 11.8 -10.6 -5.6 -10.6 5.6 2 -11.8 -8.6 -8.4 11.9 -1.7 z"/>';
    return s + '</svg>';
  }

  // ------------------------------------------------------------------ a partida da Trilha

  function copiar(x) { return JSON.parse(JSON.stringify(x)); }
  function erroDeJogada(codigo, texto) { return Object.assign(new Error(texto), { codigo: codigo }); }

  /* As casas de estrela do tabuleiro (J2): uma a cada 6 casas, a partir da 5ª,
   * e nenhuma nas duas casas antes da chegada. 15 casas: 5 e 11; 30: 5, 11, 17
   * e 23; 45: 5, 11, 17, 23, 29, 35 e 41. */
  function casasDeEstrela(casas) {
    var n = [15, 30, 45].indexOf(casas) >= 0 ? casas : 30, saida = [];
    for (var i = 5; i <= n - 3; i += 6) saida.push(i);
    return saida;
  }
  /* As cartas surpresa desta fase são só as fixas do motor (nenhuma escrita
   * por ela): a estrela de ordem par (a 1ª, a 3ª...) faz avançar 1 casa; a de
   * ordem ímpar dá mais uma carta ao mesmo jogador. */
  var SURPRESAS = ['avanca', 'mais_uma'];
  function surpresaDaEstrela(estrelas, casa) {
    var i = (estrelas || []).indexOf(casa);
    return i < 0 ? null : SURPRESAS[i % SURPRESAS.length];
  }
  /* "Última volta": alguém entrou nas 5 últimas casas. */
  function naUltimaVolta(e) {
    if (!e || !e.jogadores) return false;
    // J4: no circuito, alguém já está na última volta (com 1 volta só, nas 5 últimas casas)
    if (e.modo === 'circuito') return e.jogadores.some(function (j) { var p = e.posicoes[j.id]; return p > 0 && p >= (e.voltas > 1 ? e.meta - CASAS_DO_CIRCUITO : e.meta - 5); });
    return e.jogadores.some(function (j) { return e.posicoes[j.id] > 0 && e.posicoes[j.id] >= e.casas - 5; });
  }

  /* A partida nova. opcoes: { jogadores: [{ id, nome }], monte: [cartaId...]
   * (a ordem do montarMonte), premios: { cartaId: 1..3 }, casas: 15 | 30 | 45
   * (o padrão é 30), inicio: hora ISO, estrelas: true (J2: as casas de estrela
   * com as cartas surpresa fixas; sem a opção, o tabuleiro não tem estrela) }. */
  function novaPartida(opcoes) {
    opcoes = opcoes || {};
    var jogadores = (opcoes.jogadores || []).map(function (j) { return { id: String(j.id), nome: String(j.nome || '') }; });
    if (!jogadores.length) throw erroDeJogada('SEM_JOGADOR', 'a partida precisa de ao menos um jogador');
    if (opcoes.circuito === true) return novoCircuito(opcoes, jogadores);
    var pos = {};
    jogadores.forEach(function (j) { pos[j.id] = 0; });
    var casas = [15, 30, 45].indexOf(opcoes.casas) >= 0 ? opcoes.casas : 30;
    return {
      versao: 1, jogadores: jogadores, posicoes: pos, vez: 0, rodada: 1,
      casas: casas,
      monte: (opcoes.monte || []).slice(), premios: Object.assign({}, opcoes.premios || {}),
      voltam: [], aberta: null, registros: [], fim: null, inicio: opcoes.inicio || null,
      estrelas: opcoes.estrelas === true ? casasDeEstrela(casas) : [], surpresa: null, ultimaVolta: null
    };
  }
  /* A carta que volta: a primeira da fila cuja rodada chegou. Com o monte
   * vazio, a próxima da fila vem antes da hora (senão a partida pararia). */
  function proximaCarta(e) {
    var i;
    for (i = 0; i < e.voltam.length; i++) if (e.voltam[i].naRodada <= e.rodada) return { de: 'volta', i: i };
    if (e.monte.length) return { de: 'monte' };
    if (e.voltam.length) return { de: 'volta', i: 0 };
    return null;
  }
  function passarAVez(e) {
    e.vez = (e.vez + 1) % e.jogadores.length;
    if (e.vez === 0) e.rodada++;
  }
  /* Uma jogada, sem mexer no estado que recebeu. Ações:
   *   { tipo: 'virar' }                       o jogador da vez abre a carta;
   *   { tipo: 'responder', resultado, dica, resposta, em }
   *       certo anda o prêmio da carta (com a dica, 1 a menos, nunca menos de 0);
   *       em_parte anda 1; errado não anda, e a carta volta 3 rodadas depois;
   *   { tipo: 'tempo' }                       o tempo combinado acabou;
   *   { tipo: 'encerrar' }                    ela encerrou.
   * Fim por chegada (alguém chega à última casa), pelo fim do monte (sem carta
   * no monte nem na fila de volta) ou pelo tempo. Jogada fora de hora lança
   * erro com o `codigo`. */
  function jogar(estado, acao) {
    if (!estado || !acao) throw erroDeJogada('SEM_ACAO', 'falta o estado ou a ação');
    if (estado.fim) throw erroDeJogada('ACABOU', 'a partida já acabou');
    if (estado.modo === 'circuito') return jogarNoCircuito(estado, acao);
    var e = copiar(estado);
    var jog = e.jogadores[e.vez];
    // a surpresa é da jogada que acabou de acontecer: a próxima ação a apaga
    e.surpresa = null;
    if (acao.tipo === 'tempo' || acao.tipo === 'encerrar') {
      e.aberta = null;
      e.fim = { motivo: acao.tipo === 'tempo' ? 'tempo' : 'encerrada', vencedor: lider(e) };
      return e;
    }
    if (acao.tipo === 'virar') {
      if (e.aberta) throw erroDeJogada('CARTA_ABERTA', 'já há uma carta aberta');
      var p = proximaCarta(e);
      if (!p) { e.fim = { motivo: 'monte', vencedor: lider(e) }; return e; }
      var cartaId = p.de === 'monte' ? e.monte.shift() : e.voltam.splice(p.i, 1)[0].cartaId;
      e.aberta = { cartaId: cartaId, jogadorId: jog.id, voltou: p.de === 'volta' };
      return e;
    }
    if (acao.tipo === 'responder') {
      if (!e.aberta) throw erroDeJogada('SEM_CARTA', 'nenhuma carta aberta');
      if (RESULTADOS.indexOf(acao.resultado) < 0) throw erroDeJogada('RESULTADO', 'resultado inválido');
      var premio = [1, 2, 3].indexOf(e.premios[e.aberta.cartaId]) >= 0 ? e.premios[e.aberta.cartaId] : 2;
      var anda = acao.resultado === 'certo' ? Math.max(0, premio - (acao.dica ? 1 : 0)) : acao.resultado === 'em_parte' ? 1 : 0;
      e.posicoes[jog.id] = Math.min(e.casas, e.posicoes[jog.id] + anda);
      var reg = { cartaId: e.aberta.cartaId, jogadorId: jog.id, resultado: acao.resultado, dica: !!acao.dica, andou: anda, rodada: e.rodada };
      if (acao.resposta !== undefined) reg.resposta = acao.resposta;
      if (acao.em) reg.em = acao.em;
      e.registros.push(reg);
      if (acao.resultado === 'errado') e.voltam.push({ cartaId: e.aberta.cartaId, naRodada: e.rodada + VOLTA_EM_RODADAS });
      e.aberta = null;
      /* J2: parou numa estrela andando (nunca parado, nem na chegada): a
       * carta surpresa fixa. Avançar 1 anda mais uma casa; mais uma carta
       * deixa a vez com o mesmo jogador. */
      var maisUma = false;
      var tipoSurpresa = anda > 0 && e.posicoes[jog.id] < e.casas ? surpresaDaEstrela(e.estrelas, e.posicoes[jog.id]) : null;
      if (tipoSurpresa) {
        e.surpresa = { tipo: tipoSurpresa, casa: e.posicoes[jog.id], jogadorId: jog.id };
        reg.surpresa = tipoSurpresa;
        if (tipoSurpresa === 'avanca') { e.posicoes[jog.id] = Math.min(e.casas, e.posicoes[jog.id] + 1); reg.andou = anda + 1; }
        else maisUma = true;
      }
      if (!e.ultimaVolta && naUltimaVolta(e)) e.ultimaVolta = { jogadorId: jog.id, rodada: e.rodada };
      if (e.posicoes[jog.id] >= e.casas) { e.fim = { motivo: 'chegada', vencedor: jog.id }; return e; }
      if (!maisUma) passarAVez(e);
      if (!proximaCarta(e)) e.fim = { motivo: 'monte', vencedor: lider(e) };
      return e;
    }
    throw erroDeJogada('ACAO', 'ação desconhecida: ' + acao.tipo);
  }
  /* Quem está mais à frente; empate é null. */
  function lider(e) {
    var melhor = null, empate = false;
    e.jogadores.forEach(function (j) {
      var p = e.posicoes[j.id];
      if (melhor === null || p > e.posicoes[melhor]) { melhor = j.id; empate = false; } else if (p === e.posicoes[melhor]) empate = true;
    });
    return empate ? null : melhor;
  }

  // ------------------------------------------------------------------ J4: o dado e o circuito
  /* A Trilha em circuito (BRIEF_J4): um caminho fechado de 28 casas com a
   * largada (a casa 0), percorrido 1, 2 ou 3 vezes (Curta, Média, Longa). A
   * posição de cada jogador é o quanto ele já andou desde a largada (0 até a
   * meta, voltas x 28): a casa é a posição módulo 28, e a volta, a divisão.
   *
   * A vez: o jogador rola o dado (1 a 6, sorteado com a semente da partida). A
   * casa de destino (posição + dado) diz o que acontece:
   *   assunto   a carta é desse assunto (se não houver, qualquer uma);
   *   desafio   a carta é de aprofundamento (ou regular); acertou, anda o
   *             dado + 2;
   *   atalho    qualquer carta; acertou, o peão vai até o atalho e cruza a
   *             ponte (a ponte vale no lugar do bônus); com a dica, anda o dado
   *             e não cruza (nem quando a ponte passaria do teto da jogada);
   *   sorte     sem carta: anda o dado e ganha uma surpresa boa;
   *   descanso  sem carta: anda o dado e a vez passa ("um respiro");
   *   largada   sem carta: anda o dado (e passar pela largada dá a surpresa);
   *   chegada   o dado passa da meta: qualquer carta; só ACERTAR completa as
   *             voltas (em parte e a surpresa param na casa antes da chegada).
   * Acertou anda o dado (a dica tira 1); em parte anda o dado menos 1; errou
   * fica onde está, sem voltar, e a carta volta 3 rodadas depois.
   *
   * O ritmo (feedback da professora, 02/12/2026: "a criança andou 14 casas na
   * primeira rodada"; era o dado 6 no desafio, que andava o dobro de 6 + 1):
   * nenhuma jogada anda mais que TETO_DA_JOGADA (8) casas com a carta e as
   * ajudas de +1 somadas; só as surpresas passam do teto. A ponte que levaria
   * a jogada além do teto não é cruzada (o peão fica no atalho, como com a
   * dica). A medida que escolheu os números está no _teste/_simula_ritmo.js, e
   * a trava de ritmo (testa_trilha_ritmo.js) reprova se o ritmo sair do alvo.
   *
   * Passar pela
   * largada (sem ser a chegada) dá uma surpresa. A surpresa é só coisa boa:
   * avançar 1 ou 2, mais uma rolada, escudo (a próxima casa de desafio traz
   * carta regular, e ainda vale o dado + 2) e a carta bônus com pergunta
   * (04/12/2026: acertou, anda mais 3; é a última surpresa da vez).
   *
   * A professora sempre atrás (pedido do dono, 01/12/2026), com a opção
   * `professoraAtras` ligada e a professora na partida: o dado dela é sorteado
   * só entre os valores que, no MELHOR caso (acertar, desafio, ponte), a deixam
   * pelo menos 2 casas atrás do aluno mais atrasado; sem valor que sirva, ela
   * "tira um cochilo" e a vez passa. A surpresa dela nunca anda (nem é a
   * carta bônus). O dado que a tela mostra é o que ela anda. E o aluno com a
   * professora a 3 casas ou menos atrás dele ganha 1 casa a mais no acerto, e
   * a surpresa dele tende à carta bônus com pergunta (04/12/2026: antes
   * tendia às que só andam, e ele andava sem responder). Desligada, a
   * professora joga como todos. */
  var CASAS_DO_CIRCUITO = 28;
  var VOLTAS_DO_TAMANHO = { curta: 1, media: 2, longa: 3 };
  var TAMANHO_PADRAO = 'media';
  var TIPOS_DE_CASA = ['largada', 'assunto', 'desafio', 'atalho', 'sorte', 'descanso', 'duelo'];
  var MINIMO_DO_TIPO = { largada: 1, assunto: 12, desafio: 2, atalho: 2, sorte: 2, descanso: 1 };
  /* As pontes saem do atalho e chegam numa casa de assunto mais à frente, na
   * mesma volta (nunca cruzam a largada). Curtas (o ritmo, 02/12/2026): 3 e 2
   * casas. A de 18 não pode ter 3 (a 21 é desafio); com 4 (até a 22), a
   * jogada passaria do teto com o dado 5 ou 6, e em 1 de cada 3 vezes a ponte
   * acesa no atalho não valeria. Com 2, ela vale com todo dado. */
  var PONTES = { 4: 7, 18: 20 };
  /* As casas especiais de cada tamanho; o resto é casa de assunto. */
  var ESPECIAIS_DA_MEDIA = { 3: 'sorte', 4: 'atalho', 6: 'desafio', 9: 'descanso', 12: 'sorte', 15: 'desafio', 17: 'sorte', 18: 'atalho',
    21: 'desafio', 23: 'descanso', 26: 'sorte' };
  function especiaisDoTamanho(tamanho) {
    var esp = Object.assign({}, ESPECIAIS_DA_MEDIA);
    if (tamanho === 'curta') delete esp[23];      // partida curta: um descanso só
    else if (tamanho === 'longa') delete esp[17]; // partida longa: uma sorte a menos
    return esp;
  }
  /* J5: a casa de duelo, o sexto tipo. Só existe com 2 ou mais jogadores
   * alunos (o convidado conta; a professora não); com um aluno só, a casa é de
   * assunto. De 1 a 2 por tamanho: na Longa, que dá 3 voltas, uma basta. Elas
   * ocupam casas de assunto (nunca a chegada de uma ponte) e guardam a vaga da
   * cor, para as outras casas terem a mesma cor com e sem duelo. */
  var DUELOS_DO_TAMANHO = { curta: [10, 24], media: [10, 24], longa: [10] };
  var MINIMO_DE_DUELOS = 1, MAXIMO_DE_DUELOS = 2;
  /* As 28 casas de um tamanho: { tipo, ponte (a casa de chegada do atalho),
   * vaga (a ordem entre as casas de assunto, para dar a cor do assunto) }.
   * opcoes.duelo (J5): as casas de duelo do tamanho; sem ela, assunto. */
  function casasDoCircuito(tamanho, opcoes) {
    var tam = VOLTAS_DO_TAMANHO[tamanho] ? tamanho : TAMANHO_PADRAO;
    var esp = especiaisDoTamanho(tam);
    var duelos = opcoes && opcoes.duelo === true ? DUELOS_DO_TAMANHO[tam] : [];
    var casas = [], vaga = 0;
    for (var i = 0; i < CASAS_DO_CIRCUITO; i++) {
      var tipo = i === 0 ? 'largada' : (esp[i] || 'assunto');
      var c = { tipo: tipo };
      if (tipo === 'atalho') c.ponte = PONTES[i];
      if (tipo === 'assunto') {
        c.vaga = vaga++;
        if (duelos.indexOf(i) >= 0) { c.tipo = 'duelo'; delete c.vaga; }
      }
      casas.push(c);
    }
    return casas;
  }
  /* Os jogadores alunos da partida (todos menos a professora). */
  function alunosDaPartida(jogadores, professora) {
    return (jogadores || []).filter(function (j) { return j.id !== professora; });
  }
  var FACES_DO_DADO = [1, 2, 3, 4, 5, 6];
  /* A carta bônus com pergunta (feedback da professora, 04/12/2026: "o aluno
   * pegou muitos bônus de avançar as casas; no lugar de responder perguntas,
   * ele só andava. Pode ter uma carta do tipo 'se acertar, avance mais três
   * casas'"). A surpresa `vale3` abre uma carta de pergunta do monte na mesma
   * vez: acertou, anda mais VALE_DO_BONUS (a dica tira 1); em parte, anda
   * VALE_DO_BONUS menos A_MENOS_EM_PARTE; errou, não anda, e a carta volta 3
   * rodadas depois. Ela não anda na hora (ANDA_DA_SURPRESA 0): o andar é o
   * da resposta. Os pesos do sorteio: ela sai mais que as outras juntas (5 de
   * 9), e a ajuda (a professora perto atrás) puxa para ela (6 de 10), e não
   * mais para as que só andam. Com estes pesos as surpresas que só andam caem
   * a menos da metade das de antes por vez do aluno (a medida está no PR e na
   * trava testa_trilha_bonus.js), e ainda são 3 em cada 9. Eram 4/5 até a
   * revisão adversarial do PR #273: sem a carta bônus na sorte a 2 da
   * chegada, os 4/5 ficavam a um fio da metade (0,49 a 0,51 em 4 sementes). */
  var SURPRESAS_DO_CIRCUITO = ['avanca1', 'avanca2', 'mais_uma', 'escudo', 'vale3'];
  var ANDA_DA_SURPRESA = { avanca1: 1, avanca2: 2, mais_uma: 0, escudo: 0, vale3: 0 };
  var PESO_DA_SURPRESA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 5 };
  var PESO_DA_AJUDA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 6 };
  var SURPRESA_COM_PERGUNTA = 'vale3', VALE_DO_BONUS = 3;
  var FOLGA_DA_PROFESSORA = 2, PERTO_DA_PROFESSORA = 3;
  /* O ritmo: o teto de casas de uma jogada (a carta e as ajudas de +1; as
   * surpresas ficam fora), o que o desafio anda a mais que o dado e o que o
   * "em parte" anda a menos. */
  var TETO_DA_JOGADA = 8, A_MAIS_NO_DESAFIO = 2, A_MENOS_EM_PARTE = 1;
  var TIPOS_DO_DUELO = ['alternativas', 'vf', 'numero'];
  var CORES_DE_ASSUNTO = 4;   // as cores (e as formas) de casa de assunto que a tela tem
  /* Os assuntos de cada cor de casa, lidos do circuito DA PARTIDA (a partida
   * guardada antes continua com os dela): [[nomes da cor 0], ..., [da cor 3]].
   * A cor é o assunto módulo 4; com mais de 4 assuntos, dois dividem a cor, e
   * a legenda do tabuleiro mostra os dois. O assunto sem casa não aparece. */
  function assuntosDaCor(e) {
    var cores = [];
    for (var k = 0; k < CORES_DE_ASSUNTO; k++) cores.push([]);
    var nomes = e && Array.isArray(e.assuntos) ? e.assuntos : [];
    var vistos = {};
    (e && Array.isArray(e.circuito) ? e.circuito : []).forEach(function (c) {
      if (!c || c.tipo !== 'assunto' || typeof c.assunto !== 'number' || c.assunto < 0 || vistos['a' + c.assunto]) return;
      vistos['a' + c.assunto] = true;
    });
    nomes.forEach(function (nome, i) { if (vistos['a' + i] && nome) cores[i % CORES_DE_ASSUNTO].push(nome); });
    return cores;
  }

  function novoCircuito(opcoes, jogadores) {
    var tam = VOLTAS_DO_TAMANHO[opcoes.tamanho] ? opcoes.tamanho : TAMANHO_PADRAO;
    var voltas = VOLTAS_DO_TAMANHO[tam];
    var assuntos = (Array.isArray(opcoes.assuntos) ? opcoes.assuntos : []).map(String);
    var prof = opcoes.professora && jogadores.some(function (j) { return j.id === String(opcoes.professora); }) ? String(opcoes.professora) : null;
    /* J5: com 2 alunos ou mais (o convidado conta), a casa de duelo e a ajuda
     * entre jogadores, cada uma com a sua opção. */
    var nAlunos = alunosDaPartida(jogadores, prof).length;
    var comDuelo = opcoes.duelo === true && nAlunos >= 2;
    var cartas = {};
    Object.keys(opcoes.cartas || {}).forEach(function (id) {
      var c = opcoes.cartas[id] || {};
      cartas[id] = { a: assuntos.indexOf(String(c.assunto)), n: NIVEIS.indexOf(c.nivel) >= 0 ? c.nivel : 'regular', t: TIPOS.indexOf(c.tipo) >= 0 ? c.tipo : null };
    });
    /* Que assunto cada casa de assunto pede (integridade pedagógica,
     * 03/12/2026). As casas revezam entre os assuntos que TÊM carta nesta
     * partida: o assunto sem carta no monte (ela não aprovou nenhuma dele, ou
     * o aluno já acertou todas) não ganha casa, porque a casa prometeria uma
     * carta que não existe. Sem carta nenhuma informada, todos os assuntos.
     * Antes só os 4 primeiros assuntos do baralho tinham casa, e as cartas do
     * 5º em diante quase não saíam (num baralho de 7 assuntos, 3 deles, com
     * 41% das cartas, ficavam com 14% das viradas).
     * Até 4 assuntos, a casa segue a vaga, como sempre (a casa de duelo guarda
     * a vaga, e as outras casas têm o mesmo assunto com e sem duelo). Com mais
     * de 4, conta só as casas de assunto que sobraram: seguir a vaga deixaria
     * um assunto sem casa quando o duelo ocupa as vagas dele.
     * A cor da casa na tela é o assunto módulo 4 (assuntosDaCor). */
    var comCarta = [];
    assuntos.forEach(function (_, i) {
      if (Object.keys(cartas).some(function (id) { return cartas[id].a === i; })) comCarta.push(i);
    });
    var daVez = comCarta.length ? comCarta : assuntos.map(function (_, i) { return i; });
    var ordem = 0;
    var circuito = casasDoCircuito(tam, { duelo: comDuelo }).map(function (c) {
      if (c.tipo === 'assunto') {
        c.assunto = daVez.length ? daVez[(daVez.length > CORES_DE_ASSUNTO ? ordem : c.vaga) % daVez.length] : null;
        ordem++;
      }
      return c;
    });
    var pos = {};
    jogadores.forEach(function (j) { pos[j.id] = 0; });
    return {
      duelo: comDuelo, ajuda: opcoes.ajuda === true && nAlunos >= 2, ajudas: {},
      versao: 2, modo: 'circuito', jogadores: jogadores, posicoes: pos, vez: 0, rodada: 1,
      casas: CASAS_DO_CIRCUITO, tamanho: tam, voltas: voltas, meta: voltas * CASAS_DO_CIRCUITO, circuito: circuito, assuntos: assuntos,
      cartas: cartas, monte: (opcoes.monte || []).slice(), premios: Object.assign({}, opcoes.premios || {}),
      voltam: [], aberta: null, dado: null, lance: null, registros: [], fim: null, inicio: opcoes.inicio || null,
      semente: String(opcoes.semente === undefined ? '0' : opcoes.semente), sorteios: 0, escudos: {},
      professora: prof, professoraAtras: !!prof && opcoes.professoraAtras === true,
      estrelas: [], surpresa: null, ultimaVolta: null
    };
  }
  /* O sorteio da partida: cada sorteio tem o seu gerador (a semente e a conta
   * dos sorteios), então a partida guardada e retomada sorteia igual. */
  function sorteio(e) {
    e.sorteios = (e.sorteios || 0) + 1;
    return gerador(e.semente + '|' + e.sorteios);
  }
  function tipoNaPosicao(e, abs) {
    if (abs >= e.meta) return 'chegada';
    return e.circuito[abs % CASAS_DO_CIRCUITO].tipo;
  }
  function casaDaPosicao(e, abs) { return abs >= e.meta ? 0 : abs % CASAS_DO_CIRCUITO; }
  /* A volta em que o jogador está (1 até as voltas) e a casa do circuito. */
  function voltaDaPosicao(e, abs) { return Math.min(e.voltas, Math.floor(abs / CASAS_DO_CIRCUITO) + 1); }
  function ehProfessoraSegura(e, id) {
    return !!(e.professoraAtras && e.professora && id === e.professora && e.jogadores.length > 1);
  }
  /* O aluno mais atrasado (todos menos a professora). */
  function alunoMaisAtrasado(e) {
    var menor = null;
    e.jogadores.forEach(function (j) { if (j.id !== e.professora && (menor === null || e.posicoes[j.id] < menor)) menor = e.posicoes[j.id]; });
    return menor === null ? e.meta : menor;
  }
  function limiteDaProfessora(e) { return alunoMaisAtrasado(e) - FOLGA_DA_PROFESSORA; }
  /* A ajuda ao aluno: a professora (com a opção) está atrás dele, a 3 casas ou
   * menos. Na largada, todos juntos, ninguém está atrás. */
  function temAjuda(e, id) {
    if (!e.professoraAtras || !e.professora || id === e.professora || e.posicoes[e.professora] === undefined) return false;
    var distancia = e.posicoes[id] - e.posicoes[e.professora];
    return distancia > 0 && distancia <= PERTO_DA_PROFESSORA;
  }
  /* O que o ACERTO vale, saindo da posição `pos` com o dado `d` numa casa de
   * carta do tipo `tipo`, com `extras` ajudas de +1 (a professora perto e a
   * ajuda entre alunos): { anda, ponte, outra }. `anda` é o total de casas a
   * partir de `pos`, nunca além da meta nem do teto da jogada; com a ponte,
   * `outra` é a casa (absoluta) onde ela chega. É a conta que o motor anda e
   * que a carta mostra ("Vale N casas"), uma só para os dois. */
  function valeDoAcerto(e, pos, d, tipo, dica, extras) {
    var destino = Math.min(e.meta, pos + d), mais = extras || 0, base;
    if (tipo === 'atalho' && !dica && destino < e.meta) {
      var h = destino % CASAS_DO_CIRCUITO, c = e.circuito[h];
      var outra = c && typeof c.ponte === 'number' ? destino + (c.ponte - h) : destino;
      // a ponte só vale se a jogada inteira (o dado e a ponte) couber no teto
      if (outra > destino && outra - pos <= TETO_DA_JOGADA) return { anda: Math.min(TETO_DA_JOGADA, outra - pos + mais), ponte: true, outra: outra };
    }
    if (tipo === 'chegada') return { anda: e.meta - pos, ponte: false };   // acertar sempre completa as voltas, com ou sem a dica
    if (tipo === 'desafio') base = d + A_MAIS_NO_DESAFIO - (dica ? 1 : 0);
    else if (tipo === 'atalho') base = d;           // com a dica (ou a ponte além do teto): fica no atalho
    else base = Math.max(1, d - (dica ? 1 : 0));    // assunto: o acerto anda pelo menos 1, mesmo com a dica
    return { anda: Math.max(0, Math.min(e.meta - pos, TETO_DA_JOGADA, base + mais)), ponte: false };
  }
  /* O que o "em parte" anda: o dado menos 1, nunca completando as voltas. */
  function andaEmParte(e, pos, d) { return Math.max(0, Math.min(e.meta - 1 - pos, d - A_MENOS_EM_PARTE)); }
  /* Quanto o jogador andaria no melhor caso com o dado d: o maior entre
   * acertar sem dica e o em parte (que hoje anda menos, mas a professora não
   * pode depender disso para ficar atrás). */
  function andarNoMelhorCaso(e, pos, d) {
    var destino = Math.min(e.meta, pos + d), tipo = tipoNaPosicao(e, destino);
    if (tipo === 'chegada') return e.meta - pos;
    if (tipo === 'desafio' || tipo === 'atalho' || tipo === 'assunto') return Math.max(valeDoAcerto(e, pos, d, tipo, false, 0).anda, andaEmParte(e, pos, d));
    return d;   // sorte (a surpresa dela não anda), descanso, largada
  }
  /* As faces que o dado deste jogador pode mostrar agora. */
  function facesPossiveis(e, id) {
    if (!ehProfessoraSegura(e, id)) return FACES_DO_DADO.slice();
    var pos = e.posicoes[id], limite = limiteDaProfessora(e);
    return FACES_DO_DADO.filter(function (d) { return pos + andarNoMelhorCaso(e, pos, d) <= limite; });
  }
  /* A surpresa: sorteada entre as boas, com os pesos de PESO_DA_SURPRESA; a da
   * professora (com a opção) nunca anda, nem é a carta bônus (que anda no
   * acerto); com a ajuda, os pesos de PESO_DA_AJUDA. A carta bônus só sai se
   * o jogador puder andar as VALE_DO_BONUS casas inteiras sem completar as
   * voltas (revisão adversarial do PR #273: na sorte a 2 da chegada a carta
   * prometia 3 e andava 1) e se houver carta para abrir. Assim ela sempre
   * entrega o que promete: 3 no acerto, 2 em parte ou com a dica. */
  function sortearSurpresa(e, id) {
    var opcoes = SURPRESAS_DO_CIRCUITO.filter(function (s) {
      if (ehProfessoraSegura(e, id) && (ANDA_DA_SURPRESA[s] !== 0 || s === SURPRESA_COM_PERGUNTA)) return false;
      if (s === SURPRESA_COM_PERGUNTA && (e.posicoes[id] + VALE_DO_BONUS > e.meta - 1 || !proximaCarta(e))) return false;
      return !(s === 'escudo' && e.escudos[id]);
    });
    if (!opcoes.length) return null;
    var ajuda = temAjuda(e, id);
    var pesos = opcoes.map(function (s) { return (ajuda ? PESO_DA_AJUDA : PESO_DA_SURPRESA)[s]; });
    var total = pesos.reduce(function (a, b) { return a + b; }, 0), x = sorteio(e)() * total;
    for (var i = 0; i < opcoes.length; i++) { x -= pesos[i]; if (x < 0) return opcoes[i]; }
    return opcoes[opcoes.length - 1];
  }
  /* Anda do lugar de agora até `ate`, casa a casa, guardando o caminho; passar
   * pela largada (sem ser a chegada) conta para a surpresa. */
  function andarAte(e, id, ate, caminho, voa) {
    var de = e.posicoes[id], largadas = 0;
    ate = Math.min(e.meta, ate);
    if (voa) caminho.push({ casa: ate, voa: true });
    else for (var p = de + 1; p <= ate; p++) {
      caminho.push({ casa: p });
      if (p % CASAS_DO_CIRCUITO === 0 && p < e.meta) largadas++;
    }
    if (ate > de) e.posicoes[id] = ate;
    return largadas;
  }
  /* As surpresas que o jogador ganhou (na sorte e em cada passagem pela
   * largada), aplicadas em ordem. Devolve a lista, se ele rola de novo e se
   * saiu a carta bônus com pergunta: ela é a última surpresa da vez (as que
   * faltavam não saem, e o andar da resposta não dá surpresa da largada), uma
   * só por vez de jogar. */
  function aplicarSurpresas(e, id, quantas, caminho) {
    var feitas = [], maisUma = false, guarda = 0;
    while (quantas > 0 && guarda++ < 4 && e.posicoes[id] < e.meta) {
      quantas--;
      var s = sortearSurpresa(e, id);
      if (!s) continue;
      feitas.push(s);
      if (s === SURPRESA_COM_PERGUNTA) return { feitas: feitas, maisUma: maisUma, bonus: true };
      var n = ANDA_DA_SURPRESA[s];
      // a surpresa nunca completa as voltas: para na casa antes da chegada
      if (n) quantas += andarAte(e, id, Math.min(e.meta - 1, e.posicoes[id] + n), caminho, false);
      if (s === 'mais_uma') maisUma = true;
      if (s === 'escudo') e.escudos[id] = true;
    }
    return { feitas: feitas, maisUma: maisUma, bonus: false };
  }
  /* O que a carta bônus anda, saindo de `pos`: acertou, VALE_DO_BONUS (a dica
   * tira 1); em parte, VALE_DO_BONUS menos A_MENOS_EM_PARTE; errou, nada.
   * Como as outras surpresas, nunca completa as voltas: para na casa antes da
   * chegada. É a conta que o motor anda e que a carta mostra. */
  function valeDaCartaBonus(e, pos, resultado, dica) {
    var base = resultado === 'certo' ? VALE_DO_BONUS - (dica ? 1 : 0) : resultado === 'em_parte' ? VALE_DO_BONUS - A_MENOS_EM_PARTE : 0;
    return Math.max(0, Math.min(e.meta - 1 - pos, base));
  }
  /* Abre a carta bônus (qualquer carta, pela mesma escolha da casa sem
   * assunto) para quem a ganhou; a vez fica com ele até responder, e a rolada
   * a mais que ele já tinha ganhado nesta vez fica guardada na carta. */
  function abrirCartaBonus(e, id, maisUma) {
    var escolha = escolherCarta(e, 'bonus', null, id);
    if (!escolha) return false;
    e.aberta = { cartaId: escolha.cartaId, jogadorId: id, voltou: escolha.voltou, tipo: 'bonus', dado: null, escudo: false, vale: VALE_DO_BONUS };
    if (maisUma) e.aberta.maisUma = true;
    return true;
  }
  /* A resposta da carta bônus: anda o que ela vale, sem surpresa da largada
   * (ela foi a última surpresa da vez), e a vez segue como seguiria. */
  function responderCartaBonus(e, jog, pos, acao) {
    if (RESULTADOS.indexOf(acao.resultado) < 0) throw erroDeJogada('RESULTADO', 'resultado inválido');
    var a = e.aberta, res = acao.resultado, dica = !!acao.dica, cam = [];
    var n = valeDaCartaBonus(e, pos, res, dica);
    if (n > 0) andarAte(e, jog.id, pos + n, cam, false);
    /* J5: a carta bônus não dá nem consome a ajuda entre alunos (revisão
     * adversarial do PR #273): a ajuda pendente desta carta fica para a
     * próxima vez que ela sair numa casa. Sem ajuda pendente, o aluno que a
     * errou fica guardado, como em qualquer carta. */
    var pendente = e.ajudas && Object.prototype.hasOwnProperty.call(e.ajudas, a.cartaId);
    if (res === 'errado' && e.ajuda && jog.id !== e.professora && !pendente) e.ajudas[a.cartaId] = jog.id;
    var reg = { cartaId: a.cartaId, jogadorId: jog.id, resultado: res, dica: dica, andou: e.posicoes[jog.id] - pos, rodada: e.rodada, dado: null, casa: 'bonus' };
    if (acao.resposta !== undefined) reg.resposta = acao.resposta;
    if (acao.em) reg.em = acao.em;
    e.registros.push(reg);
    if (res === 'errado') e.voltam.push({ cartaId: a.cartaId, naRodada: e.rodada + VOLTA_EM_RODADAS });
    e.lance = { jogadorId: jog.id, de: pos, caminho: cam, surpresas: [], casa: 'bonus', dado: null, ponte: false };
    e.aberta = null;
    e.dado = null;
    return fimOuProxima(e, jog.id, !!a.maisUma);
  }
  /* A carta da casa: primeiro as que voltam (já na hora), depois o monte; a
   * que casa com a casa (o assunto, o nível do desafio) vem antes. */
  function escolherCarta(e, tipo, casa, id) {
    var devidas = e.voltam.filter(function (v) { return v.naRodada <= e.rodada; }).map(function (v) { return v.cartaId; });
    var lista = devidas.concat(e.monte);
    if (!lista.length && e.voltam.length) lista = [e.voltam[0].cartaId];
    if (!lista.length) return null;
    var info = function (x) { return e.cartas[x] || { a: -1, n: 'regular' }; };
    var achar = function (f) { return lista.filter(f)[0]; };
    var escolhida, escudo = false;
    if (tipo === 'desafio') {
      escudo = !!e.escudos[id];
      escolhida = achar(function (x) { return info(x).n === (escudo ? 'regular' : 'aprofundamento'); }) || achar(function (x) { return info(x).n === 'regular'; });
    } else if (tipo === 'assunto' && casa && casa.assunto !== null && casa.assunto !== undefined) {
      escolhida = achar(function (x) { return info(x).a === casa.assunto; });
    } else if (tipo === 'duelo') {
      // J5: no duelo, a carta que o app corrige sozinho (a resposta de cada um fica escondida)
      escolhida = achar(function (x) { return TIPOS_DO_DUELO.indexOf(info(x).t) >= 0; });
    }
    if (escolhida === undefined) escolhida = lista[0];
    var iv = -1;
    e.voltam.forEach(function (v, i) { if (iv < 0 && v.cartaId === escolhida) iv = i; });
    var voltou = iv >= 0;
    if (voltou) e.voltam.splice(iv, 1); else e.monte.splice(e.monte.indexOf(escolhida), 1);
    if (escudo) delete e.escudos[id];
    return { cartaId: escolhida, voltou: voltou, escudo: escudo };
  }
  function quemEntrouNaUltimaVolta(e, jogId) {
    var lim = e.modo === 'circuito' ? (e.voltas > 1 ? e.meta - CASAS_DO_CIRCUITO : e.meta - 5) : e.casas - 5;
    if (e.posicoes[jogId] > 0 && e.posicoes[jogId] >= lim) return jogId;
    var outro = e.jogadores.filter(function (j) { return e.posicoes[j.id] > 0 && e.posicoes[j.id] >= lim; })[0];
    return outro ? outro.id : jogId;
  }
  function fimOuProxima(e, jogId, maisUma) {
    if (!e.ultimaVolta && naUltimaVolta(e)) e.ultimaVolta = { jogadorId: quemEntrouNaUltimaVolta(e, jogId), rodada: e.rodada };
    if (e.posicoes[jogId] >= e.meta) { e.fim = { motivo: 'chegada', vencedor: jogId }; return e; }
    if (!maisUma) passarAVez(e);
    if (!proximaCarta(e)) e.fim = { motivo: 'monte', vencedor: lider(e) };
    return e;
  }
  /* Uma jogada no circuito. Ações: { tipo: 'rolar' } (o jogador da vez rola o
   * dado), { tipo: 'virar' } (abre a carta da casa de destino), { tipo:
   * 'responder', resultado, dica, resposta, em }, { tipo: 'andar' } (casa sem
   * carta: sorte, descanso, largada), { tipo: 'tempo' } e { tipo: 'encerrar' }.
   * `e.lance` conta o que a última ação fez, para a tela animar: { jogadorId,
   * de, caminho: [{ casa, voa }], surpresas, cochilo }. */
  function jogarNoCircuito(estado, acao) {
    var e = copiar(estado);
    var jog = e.jogadores[e.vez];
    e.surpresa = null;
    e.lance = null;
    if (acao.tipo === 'tempo' || acao.tipo === 'encerrar') {
      e.aberta = null; e.dado = null;
      e.fim = { motivo: acao.tipo === 'tempo' ? 'tempo' : 'encerrada', vencedor: lider(e) };
      return e;
    }
    var pos = e.posicoes[jog.id];
    if (acao.tipo === 'rolar') {
      if (e.aberta || e.dado) throw erroDeJogada('JA_ROLOU', 'o dado já foi rolado nesta vez');
      if (!proximaCarta(e)) { e.fim = { motivo: 'monte', vencedor: lider(e) }; return e; }
      var faces = facesPossiveis(e, jog.id);
      var r = sorteio(e);
      if (!faces.length) {
        // a professora tirou um cochilo: sem valor que a deixe atrás, a vez passa
        e.lance = { jogadorId: jog.id, de: pos, caminho: [], surpresas: [], cochilo: true };
        passarAVez(e);
        return e;
      }
      var valor = faces[Math.floor(r() * faces.length)];
      var destino = Math.min(e.meta, pos + valor);
      e.dado = { valor: valor, jogadorId: jog.id, de: pos, destino: destino, tipo: tipoNaPosicao(e, destino), casa: casaDaPosicao(e, destino) };
      return e;
    }
    var d = e.dado;
    if (acao.tipo === 'virar') {
      if (e.aberta) throw erroDeJogada('CARTA_ABERTA', 'já há uma carta aberta');
      if (!d) throw erroDeJogada('SEM_DADO', 'role o dado antes');
      if (['assunto', 'desafio', 'atalho', 'chegada', 'duelo'].indexOf(d.tipo) < 0) throw erroDeJogada('SEM_CARTA_NA_CASA', 'esta casa não tem carta');
      var escolha = escolherCarta(e, d.tipo, e.circuito[d.casa], jog.id);
      if (!escolha) { e.dado = null; e.fim = { motivo: 'monte', vencedor: lider(e) }; return e; }
      e.aberta = { cartaId: escolha.cartaId, jogadorId: jog.id, voltou: escolha.voltou, tipo: d.tipo, dado: d.valor, escudo: escolha.escudo };
      // J5: o duelo, que os dois alunos respondem
      if (d.tipo === 'duelo') e.aberta.duelistas = alunosDaPartida(e.jogadores, e.professora).slice(0, 2).map(function (j) { return j.id; });
      /* J5: a ajuda. A carta que um aluno errou, na PRIMEIRA vez que ela
       * reaparece para outro jogador, vale a ajuda: se esse outro for aluno e
       * acertar, os dois andam 1 casa a mais. A vez da professora gasta a
       * chance sem dar ajuda (ela nunca entra), e o duelo também a gasta. A
       * carta que volta para quem errou não gasta nada. */
      var pendente = e.ajudas && Object.prototype.hasOwnProperty.call(e.ajudas, escolha.cartaId) ? e.ajudas[escolha.cartaId] : null;
      if (pendente !== null && (pendente !== jog.id || d.tipo === 'duelo')) {
        delete e.ajudas[escolha.cartaId];
        if (d.tipo !== 'duelo' && jog.id !== e.professora && e.posicoes[pendente] !== undefined) e.aberta.ajudaDe = pendente;
      }
      return e;
    }
    if (acao.tipo === 'andar') {
      if (!d) throw erroDeJogada('SEM_DADO', 'role o dado antes');
      if (['sorte', 'descanso', 'largada'].indexOf(d.tipo) < 0) throw erroDeJogada('CASA_COM_CARTA', 'esta casa tem carta');
      var caminho = [];
      var largadas = andarAte(e, jog.id, d.destino, caminho, false);
      var s = aplicarSurpresas(e, jog.id, largadas + (d.tipo === 'sorte' ? 1 : 0), caminho);
      e.lance = { jogadorId: jog.id, de: pos, caminho: caminho, surpresas: s.feitas, casa: d.tipo, dado: d.valor };
      if (s.feitas.length) e.surpresa = { tipo: s.feitas[s.feitas.length - 1], casa: casaDaPosicao(e, e.posicoes[jog.id]), jogadorId: jog.id };
      e.dado = null;
      // a carta bônus com pergunta: a vez fica com ele até responder
      if (s.bonus && abrirCartaBonus(e, jog.id, s.maisUma)) return e;
      return fimOuProxima(e, jog.id, s.maisUma);
    }
    if (acao.tipo === 'responder' && e.aberta && e.aberta.tipo === 'duelo') return responderDuelo(e, jog, pos, acao);
    if (acao.tipo === 'responder' && e.aberta && e.aberta.tipo === 'bonus') return responderCartaBonus(e, jog, pos, acao);
    if (acao.tipo === 'responder') {
      if (!e.aberta) throw erroDeJogada('SEM_CARTA', 'nenhuma carta aberta');
      if (RESULTADOS.indexOf(acao.resultado) < 0) throw erroDeJogada('RESULTADO', 'resultado inválido');
      var a = e.aberta, dado = a.dado, res = acao.resultado, dica = !!acao.dica;
      var ajuda = res === 'certo' && temAjuda(e, jog.id);
      var ajudou = res === 'certo' && a.ajudaDe && a.ajudaDe !== jog.id && jog.id !== e.professora ? a.ajudaDe : null;
      var cam = [], larg = 0, ponte = false;
      if (res === 'certo') {
        var vale = valeDoAcerto(e, pos, dado, a.tipo, dica, 0);
        // a professora (com a opção) nunca cruza a ponte para perto do aluno
        if (vale.ponte && !(ehProfessoraSegura(e, jog.id) && vale.outra > limiteDaProfessora(e))) {
          larg += andarAte(e, jog.id, d.destino, cam, false);
          andarAte(e, jog.id, vale.outra, cam, true);
          ponte = true;
        } else {
          var alvo = pos + (vale.ponte ? dado : vale.anda);
          if (ehProfessoraSegura(e, jog.id)) alvo = Math.max(pos, Math.min(alvo, limiteDaProfessora(e)));
          larg += andarAte(e, jog.id, alvo, cam, false);
        }
        /* As ajudas de +1 (a professora perto; J5: quem acertou a carta que o
         * outro errou), cada uma enquanto a jogada couber no teto. */
        if (ajuda && e.posicoes[jog.id] - pos < TETO_DA_JOGADA) larg += andarAte(e, jog.id, e.posicoes[jog.id] + 1, cam, false);
        var antesDaAjuda = e.posicoes[jog.id];
        if (ajudou && e.posicoes[jog.id] - pos < TETO_DA_JOGADA) larg += andarAte(e, jog.id, e.posicoes[jog.id] + 1, cam, false);
        var ajudaCortada = !!ajudou && e.posicoes[jog.id] === antesDaAjuda;
      } else if (res === 'em_parte') {
        // em parte anda o dado menos 1 e nunca completa as voltas: para na casa antes da chegada
        larg += andarAte(e, jog.id, pos + andaEmParte(e, pos, dado), cam, false);
      }
      var sp = aplicarSurpresas(e, jog.id, larg, cam);
      /* J5: e quem errou a carta antes também anda 1, fora da vez dele: sem
       * surpresa da largada e sem completar as voltas (para na casa antes). */
      var outros = [];
      if (ajudou) outros.push(andarForaDaVez(e, ajudou, 1, 'ajuda'));
      // J5: a carta errada por um aluno guarda quem errou, para a ajuda de quem acertar depois
      if (res === 'errado' && e.ajuda && jog.id !== e.professora) e.ajudas[a.cartaId] = jog.id;
      else if (e.ajudas) delete e.ajudas[a.cartaId];
      var reg = { cartaId: a.cartaId, jogadorId: jog.id, resultado: res, dica: dica, andou: e.posicoes[jog.id] - pos, rodada: e.rodada,
        dado: dado, casa: a.tipo };
      if (ponte) reg.ponte = true;
      if (ajuda) reg.ajuda = true;
      if (ajudou) reg.ajudou = ajudou;
      if (sp.feitas.length) reg.surpresas = sp.feitas;
      if (acao.resposta !== undefined) reg.resposta = acao.resposta;
      if (acao.em) reg.em = acao.em;
      e.registros.push(reg);
      if (res === 'errado') e.voltam.push({ cartaId: a.cartaId, naRodada: e.rodada + VOLTA_EM_RODADAS });
      e.lance = { jogadorId: jog.id, de: pos, caminho: cam, surpresas: sp.feitas, casa: a.tipo, dado: dado, ponte: ponte };
      if (outros.length) { e.lance.outros = outros; e.lance.ajuda = { errou: ajudou, acertou: jog.id }; if (ajudaCortada) e.lance.ajuda.cortada = true; }
      if (sp.feitas.length) e.surpresa = { tipo: sp.feitas[sp.feitas.length - 1], casa: casaDaPosicao(e, e.posicoes[jog.id]), jogadorId: jog.id };
      e.aberta = null;
      e.dado = null;
      if (sp.bonus && abrirCartaBonus(e, jog.id, sp.maisUma)) return e;
      return fimOuProxima(e, jog.id, sp.maisUma);
    }
    throw erroDeJogada('ACAO', 'ação desconhecida: ' + acao.tipo);
  }
  /* J5: o jogador anda `n` casas fora da vez dele (o +1 da ajuda e o acerto no
   * duelo de quem não rolou): sem surpresa da largada e sem completar as
   * voltas, porque só acertar na própria vez completa. Nunca volta. */
  function andarForaDaVez(e, id, n, porque) {
    var de = e.posicoes[id], caminho = [];
    andarAte(e, id, Math.max(de, Math.min(e.meta - 1, de + n)), caminho, false);
    return { jogadorId: id, de: de, caminho: caminho, porque: porque };
  }
  /* J5: o duelo. Quem rolou chega à casa do duelo (anda o dado, como numa
   * casa sem carta: a carta é dos dois). Os dois alunos respondem a mesma
   * carta, cada um escondido do outro (a tela guarda até os dois
   * responderem), e a ação traz os dois resultados: { tipo: 'responder',
   * resultados: { <id>: 'certo' | 'em_parte' | 'errado' }, respostas: {...} }.
   * Cada acerto anda 1; ninguém volta. Se um dos dois errou, a carta volta 3
   * rodadas depois, como sempre. */
  function responderDuelo(e, jog, pos, acao) {
    var a = e.aberta, d = e.dado, rs = ehObjeto(acao.resultados) ? acao.resultados : {}, respostas = ehObjeto(acao.respostas) ? acao.respostas : {};
    var duelistas = Array.isArray(a.duelistas) ? a.duelistas : [];
    if (duelistas.length < 2) throw erroDeJogada('DUELO', 'o duelo precisa de dois alunos');
    duelistas.forEach(function (id) { if (RESULTADOS.indexOf(rs[id]) < 0) throw erroDeJogada('RESULTADO', 'falta o resultado de ' + id); });
    var antes = {};
    e.jogadores.forEach(function (j) { antes[j.id] = e.posicoes[j.id]; });
    var cam = [];
    var larg = andarAte(e, jog.id, d.destino, cam, false);
    var outros = [];
    duelistas.forEach(function (id) {
      if (rs[id] !== 'certo') return;
      if (id === jog.id) larg += andarAte(e, id, Math.min(e.meta - 1, e.posicoes[id] + 1), cam, false);
      else outros.push(andarForaDaVez(e, id, 1, 'duelo'));
    });
    var sp = aplicarSurpresas(e, jog.id, larg, cam);
    duelistas.forEach(function (id) {
      var reg = { cartaId: a.cartaId, jogadorId: id, resultado: rs[id], dica: false, andou: e.posicoes[id] - antes[id], rodada: e.rodada, dado: id === jog.id ? a.dado : null,
        casa: 'duelo', duelo: true };
      if (respostas[id] !== undefined) reg.resposta = respostas[id];
      if (acao.em) reg.em = acao.em;
      e.registros.push(reg);
    });
    if (duelistas.some(function (id) { return rs[id] === 'errado'; })) e.voltam.push({ cartaId: a.cartaId, naRodada: e.rodada + VOLTA_EM_RODADAS });
    e.lance = { jogadorId: jog.id, de: pos, caminho: cam, surpresas: sp.feitas, casa: 'duelo', dado: a.dado, ponte: false, outros: outros, duelo: { resultados: rs, duelistas: duelistas.slice() } };
    if (sp.feitas.length) e.surpresa = { tipo: sp.feitas[sp.feitas.length - 1], casa: casaDaPosicao(e, e.posicoes[jog.id]), jogadorId: jog.id };
    e.aberta = null;
    e.dado = null;
    if (sp.bonus && abrirCartaBonus(e, jog.id, sp.maisUma)) return e;
    return fimOuProxima(e, jog.id, sp.maisUma);
  }

  // ------------------------------------------------------------------ o resumo da partida

  function minusculaInicial(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  function juntarComE(l) { return l.length <= 1 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  /* O resumo das respostas de uma partida, para a tela de resultado e o
   * relato. `registros` é a lista do estado da partida (ou outra no mesmo
   * formato); `baralho` dá o assunto e o enunciado de cada carta. opcoes:
   * { jogo: 'Trilha', nome: 'Ana', jogadorId }. A aberta que ela marcou conta
   * como as outras. O texto é por modelo, sem IA: "Jogamos a Trilha de X: a
   * Ana acertou 10 de 12. Já domina A. Ainda erra em B." */
  function resumoDaPartida(registros, baralho, opcoes) {
    opcoes = opcoes || {};
    var porId = {};
    ((baralho && baralho.cartas) || []).forEach(function (c) { porId[c.id] = c; });
    var lista = (registros || []).filter(function (r) { return r && (!opcoes.jogadorId || r.jogadorId === opcoes.jogadorId); });
    var assuntos = [], porAssunto = {}, certas = 0, emParte = 0, dicas = 0, erradas = [];
    lista.forEach(function (r) {
      var c = porId[r.cartaId] || {};
      var a = c.assunto || 'Outros';
      if (!porAssunto[a]) { porAssunto[a] = { assunto: a, total: 0, certas: 0, emParte: 0, erradas: 0 }; assuntos.push(a); }
      var s = porAssunto[a];
      s.total++;
      if (r.dica) dicas++;
      if (r.resultado === 'certo') { s.certas++; certas++; }
      else if (r.resultado === 'em_parte') { s.emParte++; emParte++; }
      else { s.erradas++; erradas.push({ cartaId: r.cartaId, assunto: a, comando: c.comando || '', enunciado: c.enunciado || '', resposta: r.resposta === undefined ? null : r.resposta }); }
    });
    var total = lista.length;
    var domina = assuntos.filter(function (a) { var s = porAssunto[a]; return s.total && s.certas === s.total; });
    var aindaErra = assuntos.filter(function (a) { var s = porAssunto[a]; return s.erradas || s.emParte; });
    var jogo = opcoes.jogo || 'Trilha';
    var tema = baralho && baralho.baralho ? (baralho.baralho.assuntos && baralho.baralho.assuntos.length === 1 ? baralho.baralho.assuntos[0] : baralho.baralho.titulo || '') : '';
    var quem = opcoes.nome ? 'a ' + opcoes.nome + ' acertou' : 'acertou';
    if (opcoes.nome && opcoes.artigo === 'o') quem = 'o ' + opcoes.nome + ' acertou';
    // J2: o app não sabe se é aluno ou aluna; com artigo '' o nome vai sem artigo
    if (opcoes.nome && opcoes.artigo === '') quem = opcoes.nome + ' acertou';
    var partes = [];
    partes.push('Jogamos a ' + jogo + (tema ? ' de ' + minusculaInicial(tema) : '') + ': ' + quem + ' ' + certas + ' de ' + total +
      (emParte ? ' (e ' + emParte + ' em parte)' : '') + '.');
    if (domina.length) partes.push('Já domina ' + juntarComE(domina.map(minusculaInicial)) + '.');
    if (aindaErra.length) partes.push('Ainda erra em ' + juntarComE(aindaErra.map(minusculaInicial)) + '.');
    if (!total) partes = ['Jogamos a ' + jogo + (tema ? ' de ' + minusculaInicial(tema) : '') + ', sem respostas marcadas.'];
    return { total: total, certas: certas, emParte: emParte, dicas: dicas, porAssunto: assuntos.map(function (a) { return porAssunto[a]; }),
      erradas: erradas, domina: domina, aindaErra: aindaErra, texto: partes.join(' ') };
  }

  // ------------------------------------------------------------------ a ligação com o aluno

  function semAcento(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');
  }
  /* O aluno do baralho: o que ela escolheu (aprovacao.alunoId, se o aluno
   * existe); senão o aluno de mesmo nome que o `para` do baralho, pelo nome
   * inteiro ou pelo primeiro nome, SE houver um só. Senão null ("sem aluno"). */
  function alunoDoBaralho(baralho, alunos, aprovacao) {
    var lista = Array.isArray(alunos) ? alunos : [];
    var escolhido = ehObjeto(aprovacao) && aprovacao.alunoId ? aprovacao.alunoId : null;
    if (escolhido && lista.some(function (a) { return a && a.id === escolhido; })) return { alunoId: escolhido, como: 'escolhido' };
    var para = semAcento(baralho && baralho.baralho ? baralho.baralho.para : '');
    if (!para) return { alunoId: null, como: 'sem_para' };
    var casam = lista.filter(function (a) {
      if (!a || a.ativo === false) return false;
      var n = semAcento(a.nome);
      return n === para || (para.indexOf(' ') < 0 && n.split(' ')[0] === para);
    });
    if (casam.length === 1) return { alunoId: casam[0].id, como: 'pelo_nome' };
    return { alunoId: null, como: casam.length ? 'mais_de_um' : 'nenhum' };
  }

  /* As chaves de ajustes que pertencem a um aluno (a exclusão em cascata as
   * tira): o histórico e o boneco (J3). A aprovação NÃO é do aluno: ela é do
   * baralho, e só perde o vínculo (alunoId). */
  function chavesDoAluno(alunoId) {
    return [PREFIXO_HISTORICO + alunoId, PREFIXO_AVATAR + alunoId];
  }

  // ------------------------------------------------------------------ J3: o boneco e o visual

  /* O boneco do aluno (PLANO, seção 5) e o visual do jogo por idade (seção 4).
   * Guarda-se em 'jogo:avatar:<alunoId>', sem sufixo, um registro pequeno:
   *   { versao: 1, boneco: {...} | null, iniciais: true | false,
   *     visual: 'ludico' | 'meio' | 'sobrio' | null, atualizadoEm }
   * O boneco é feito só de escolhas de listas fixas (a cor é uma das da
   * paleta, nunca um texto livre): o que chega fora delas não vira boneco
   * (normalizarBoneco devolve null e fica o círculo com a inicial). Campo a
   * mais, de uma versão mais nova do app, não estraga o registro: é mantido. */
  var VISUAIS = ['ludico', 'meio', 'sobrio'];
  var VISUAL_SEM_ANO = 'ludico';   // sem ano no cadastro: o visual do J2, e ela troca com um toque
  var PELES = ['#FBD9BF', '#F1C19C', '#DDA36F', '#B97A4E', '#8D5A3A', '#5E3B28'];
  var SOMBRAS_DA_PELE = ['#EDBFA0', '#DDA57C', '#C4884F', '#9C633C', '#73472C', '#48291B'];
  var CORTES = ['curto', 'cacheado', 'longo', 'ondulado', 'chanel', 'coque', 'rabo', 'trancas', 'maria_chiquinha', 'black', 'raspado'];
  var CORES_DO_CABELO = ['#2B1B14', '#6B4423', '#9E6B43', '#B5651D', '#E0B050', '#C0392B', '#8B6CF0', '#E85D9E'];
  var SOMBRAS_DO_CABELO = { '#2B1B14': '#1A0F0A', '#6B4423': '#4B2D15', '#9E6B43': '#784E2C', '#B5651D': '#8A4810',
    '#E0B050': '#B8892D', '#C0392B': '#8F241A', '#8B6CF0': '#6546C9', '#E85D9E': '#BD3B79' };
  var CORES_DA_ROUPA = ['#FF7A59', '#FFF4DC', '#FFC533', '#2DBE8F', '#4DA8FF', '#8B6CF0', '#F06292'];
  var OCULOS = [null, 'redondo', 'quadrado'];
  var ACESSORIOS = [null, 'bone', 'fone', 'laco', 'tiara'];
  /* O ano escolar do cadastro (Core.ANOS_ESCOLARES) e o visual que ele pede:
   * lúdico do 2º ao 5º ano, o do meio do 6º ao 8º, sóbrio do 9º ao médio (e
   * no cursinho). Fora da escola, outro ou sem ano: nenhum (vale o padrão). */
  var VISUAL_DO_ANO = { '02': 'ludico', '03': 'ludico', '04': 'ludico', '05': 'ludico', '06': 'meio', '07': 'meio', '08': 'meio',
    '09': 'sobrio', em1: 'sobrio', em2: 'sobrio', em3: 'sobrio', cursinho: 'sobrio' };

  function naLista(lista, v) { return lista.indexOf(v) >= 0; }
  /* O boneco válido, só com as partes conhecidas, ou null. */
  function normalizarBoneco(b) {
    if (!ehObjeto(b)) return null;
    if (typeof b.pele !== 'number' || b.pele % 1 !== 0 || b.pele < 0 || b.pele >= PELES.length) return null;
    if (!naLista(CORTES, b.cabelo) || !naLista(CORES_DO_CABELO, b.corCabelo)) return null;
    if (b.camisa !== 'lisa' && b.camisa !== 'listrada') return null;
    if (!Array.isArray(b.cores)) return null;
    var n = b.cores.length;
    if (b.camisa === 'lisa' ? n !== 1 : (n < 2 || n > 3)) return null;
    if (!b.cores.every(function (c) { return naLista(CORES_DA_ROUPA, c); })) return null;
    var oculos = b.oculos === undefined ? null : b.oculos;
    var acessorio = b.acessorio === undefined ? null : b.acessorio;
    if (!naLista(OCULOS, oculos) || !naLista(ACESSORIOS, acessorio)) return null;
    var corAcessorio = null;
    if (acessorio) {
      if (!naLista(CORES_DA_ROUPA, b.corAcessorio)) return null;
      corAcessorio = b.corAcessorio;
    }
    return { pele: b.pele, cabelo: b.cabelo, corCabelo: b.corCabelo, camisa: b.camisa, cores: b.cores.slice(),
      oculos: oculos, acessorio: acessorio, corAcessorio: corAcessorio };
  }
  /* O registro lido: o boneco (ou null), as iniciais e o visual escolhido. */
  function lerAvatar(reg) {
    var r = ehObjeto(reg) ? reg : {};
    return { boneco: normalizarBoneco(r.boneco), iniciais: r.iniciais === true, visual: naLista(VISUAIS, r.visual) ? r.visual : null };
  }
  /* O registro novo depois de uma mudança ({ boneco }, { iniciais }, { visual },
   * ou mais de uma). Sem mexer no que recebeu; boneco ou visual fora das listas
   * é recusado (lança), para a tela nunca gravar um registro que não se lê. */
  function mudarAvatar(reg, mudanca, agora) {
    var antes = ehObjeto(reg) ? reg : {};
    var lido = lerAvatar(antes);
    var novo = {};
    Object.keys(antes).forEach(function (k) { novo[k] = antes[k]; });
    var m = ehObjeto(mudanca) ? mudanca : {};
    var tem = function (k) { return Object.prototype.hasOwnProperty.call(m, k); };
    /* O que a mudança NÃO toca fica como estava, cru: o boneco de uma versão mais
     * nova (um corte que esta versão não conhece, um campo a mais dentro dele)
     * não é regravado pela leitura normalizada só porque o visual mudou. */
    if (tem('boneco')) {
      if (m.boneco === null) novo.boneco = null;
      else {
        var boneco = normalizarBoneco(m.boneco);
        if (!boneco) throw new Error('boneco fora das listas');
        novo.boneco = boneco;
      }
    } else if (!Object.prototype.hasOwnProperty.call(antes, 'boneco')) novo.boneco = lido.boneco;
    if (tem('iniciais')) novo.iniciais = m.iniciais === true;
    else if (!Object.prototype.hasOwnProperty.call(antes, 'iniciais')) novo.iniciais = lido.iniciais;
    if (tem('visual')) {
      if (m.visual !== null && !naLista(VISUAIS, m.visual)) throw new Error('visual desconhecido');
      novo.visual = m.visual;
    } else if (!Object.prototype.hasOwnProperty.call(antes, 'visual')) novo.visual = lido.visual;
    // a versão nunca desce: o registro de uma versão mais nova continua dela
    novo.versao = typeof antes.versao === 'number' && isFinite(antes.versao) ? Math.max(antes.versao, 1) : 1;
    novo.atualizadoEm = (agora instanceof Date ? agora : new Date(agora || Date.now())).toISOString();
    return novo;
  }
  function visualPadraoDoAno(ano) { return VISUAL_DO_ANO[String(ano || '')] || null; }
  /* O visual do aluno: o que ficou escolhido, senão o do ano, senão o lúdico. */
  function visualDoAluno(reg, ano) { return lerAvatar(reg).visual || visualPadraoDoAno(ano) || VISUAL_SEM_ANO; }
  /* O que o jogador mostra: o boneco, as iniciais (só fora do lúdico) ou a
   * inicial de hoje (sem boneco). */
  function figuraDoJogador(lido, visual) {
    var a = lido || { boneco: null, iniciais: false };
    if (a.iniciais && visual !== 'ludico') return { tipo: 'iniciais' };
    if (a.boneco) return { tipo: 'boneco', boneco: a.boneco };
    return { tipo: 'inicial' };
  }
  /* As iniciais do nome inteiro: a primeira e a última palavra ("Ana Lima" dá
   * AL); com uma palavra só, a primeira letra. */
  function iniciaisDe(nome) {
    var p = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!p.length) return '?';
    var a = p[0].charAt(0), b = p.length > 1 ? p[p.length - 1].charAt(0) : '';
    return (a + b).toUpperCase();
  }
  /* "Sortear um visual": um boneco inteiro, com semente; diferente do de antes. */
  function sortearBoneco(semente, antes) {
    var r = gerador(semente);
    var um = function (lista) { return lista[Math.floor(r() * lista.length)]; };
    var anterior = normalizarBoneco(antes);
    for (var volta = 0; volta < 8; volta++) {
      var listrada = r() < 0.6, n = listrada ? (r() < 0.5 ? 2 : 3) : 1;
      var cores = embaralhar(CORES_DA_ROUPA, r).slice(0, n);
      var acessorio = um(ACESSORIOS);
      var b = { pele: Math.floor(r() * PELES.length), cabelo: um(CORTES), corCabelo: um(CORES_DO_CABELO), camisa: listrada ? 'listrada' : 'lisa',
        cores: cores, oculos: um(OCULOS), acessorio: acessorio, corAcessorio: acessorio ? um(CORES_DA_ROUPA) : null };
      if (!anterior || JSON.stringify(b) !== JSON.stringify(anterior)) return b;
    }
    return b;
  }

  /* O desenho: um SVG de 120 x 132 em camadas, de trás para a frente (J3/J6):
   * cabelo de trás, camisa com gola, pescoço, orelhas, cabeça, rosto (com
   * sobrancelhas, brilho nos olhos e nariz sutil), cabelo da frente (sempre
   * cobrindo acima do topo y=25 da cabeça), óculos e acessório. Só desenha
   * boneco válido (as cores vêm das listas, nunca de texto livre). opcoes:
   * expr ('feliz' ou 'normal'), rubor, classe, id (do recorte da camisa). */
  var contaDoRecorte = 0;
  function sombraDoCabelo(k) { return SOMBRAS_DO_CABELO[k] || k; }
  function brilhoNoTopo() {
    return '<path d="M40 27 Q54 21 68 25" stroke="#FFFFFF" stroke-opacity=".22" stroke-width="3.2" fill="none" stroke-linecap="round"/>';
  }
  function cabeloAtras(c) {
    var k = c.corCabelo, sk = sombraDoCabelo(k), laco = c.cores[0] || '#FF7A59', s = '';
    if (c.cabelo === 'curto') {
      return '<path d="M27 56 C25 14 95 14 93 56 L91 63 L29 63 Z" fill="' + sk + '"/>';
    }
    if (c.cabelo === 'longo') {
      return '<path d="M22 50 C19 8 101 8 98 50 L105 112 C96 122 80 125 60 125 C40 125 24 122 15 112 Z" fill="' + sk + '"/>' +
        '<path d="M25 56 C24 22 96 22 95 56 L100 109 C86 117 34 117 20 109 Z" fill="' + k + '" opacity=".55"/>';
    }
    if (c.cabelo === 'ondulado') {
      return '<path d="M23 48 C20 8 100 8 97 48 C104 60 105 74 99 86 C105 97 103 111 94 118 C82 125 38 125 26 118 C17 111 15 97 21 86 C15 74 16 60 23 48 Z" fill="' + sk + '"/>' +
        '<circle cx="24" cy="70" r="10" fill="' + sk + '"/><circle cx="96" cy="70" r="10" fill="' + sk + '"/>' +
        '<circle cx="23" cy="94" r="11" fill="' + sk + '"/><circle cx="97" cy="94" r="11" fill="' + sk + '"/>' +
        '<circle cx="29" cy="112" r="10" fill="' + sk + '"/><circle cx="91" cy="112" r="10" fill="' + sk + '"/>';
    }
    if (c.cabelo === 'chanel') {
      return '<path d="M21 52 C19 9 101 9 99 52 C102 74 97 92 84 96 L36 96 C23 92 18 74 21 52 Z" fill="' + sk + '"/>';
    }
    if (c.cabelo === 'coque') {
      return '<ellipse cx="60" cy="14" rx="16.5" ry="12.5" fill="' + k + '"/>' +
        '<path d="M47 18 Q60 11 73 18" stroke="' + sk + '" stroke-width="2.4" fill="none" opacity=".5"/>' +
        '<path d="M47 23 Q60 20 73 23" stroke="' + laco + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<path d="M27 56 C25 14 95 14 93 56 L90 64 L30 64 Z" fill="' + sk + '"/>';
    }
    if (c.cabelo === 'rabo') {
      return '<path d="M74 22 C96 15 113 33 110 64 C108 86 98 103 86 108 C92 91 94 70 89 51 C85 38 78 31 74 22 Z" fill="' + sk + '"/>' +
        '<path d="M79 26 C97 24 106 42 103 68 C100 84 94 96 87 102 C92 86 93 66 88 48 C85 38 82 32 79 26 Z" fill="' + k + '" opacity=".7"/>' +
        '<ellipse cx="78" cy="26" rx="5.5" ry="4" transform="rotate(-24 78 26)" fill="' + laco + '"/>' +
        '<path d="M27 56 C25 14 95 14 93 56 L90 64 L30 64 Z" fill="' + sk + '"/>';
    }
    if (c.cabelo === 'trancas') {
      s += '<path d="M26 56 C24 13 96 13 94 56 L92 66 L28 66 Z" fill="' + sk + '"/>';
      [[27, 1], [93, -1]].forEach(function (p) {
        for (var i = 0; i < 6; i++) {
          var cx = p[0] - p[1] * (i % 2 ? 2.2 : -1.2), cy = 62 + i * 8.5;
          s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="7.6" ry="6.2" fill="' + (i % 2 ? k : sk) + '"/>';
        }
        s += '<rect x="' + (p[0] - 6) + '" y="108" width="12" height="4.5" rx="2.2" fill="' + laco + '"/>';
        s += '<path d="M' + (p[0] - 5) + ' 112 Q' + p[0] + ' 123 ' + (p[0] + 5) + ' 112 Z" fill="' + k + '"/>';
      });
      return s;
    }
    if (c.cabelo === 'maria_chiquinha') {
      s += '<path d="M26 55 C24 13 96 13 94 55 L91 64 L29 64 Z" fill="' + sk + '"/>';
      // duas marias-chiquinhas fofas nas laterais com elásticos coloridos
      s += '<path d="M29 36 C12 31 6 50 11 72 C14 82 22 86 27 80 C22 72 21 56 29 44 Z" fill="' + sk + '"/>';
      s += '<path d="M27 39 C15 37 11 52 15 70 C17 77 22 80 25 76 C22 68 22 55 27 45 Z" fill="' + k + '" opacity=".75"/>';
      s += '<path d="M91 36 C108 31 114 50 109 72 C106 82 98 86 93 80 C98 72 99 56 91 44 Z" fill="' + sk + '"/>';
      s += '<path d="M93 39 C105 37 109 52 105 70 C103 77 98 80 95 76 C98 68 98 55 93 45 Z" fill="' + k + '" opacity=".75"/>';
      s += '<ellipse cx="27" cy="40" rx="4.2" ry="6.2" transform="rotate(-18 27 40)" fill="' + laco + '"/>';
      s += '<ellipse cx="93" cy="40" rx="4.2" ry="6.2" transform="rotate(18 93 40)" fill="' + laco + '"/>';
      return s;
    }
    if (c.cabelo === 'cacheado') {
      [[24, 46, 12], [27, 31, 12], [38, 20, 12], [53, 15, 13], [68, 15, 13], [82, 20, 12], [93, 31, 12], [96, 46, 12], [26, 60, 10], [94, 60, 10]].forEach(function (p) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + sk + '"/>';
      });
      return s;
    }
    if (c.cabelo === 'black') {
      s += '<circle cx="60" cy="42" r="41" fill="' + sk + '"/>';
      [[24, 34, 15], [32, 18, 15], [49, 11, 16], [71, 11, 16], [88, 18, 15], [96, 34, 15], [96, 52, 14], [24, 52, 14]].forEach(function (p) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + k + '"/>';
      });
      return s;
    }
    return '';
  }
  function cabeloFrente(c) {
    var k = c.corCabelo, sk = sombraDoCabelo(k), s = '';
    // coroa cheia: ponto mais alto em y ~ 19 (6 px acima do topo y=25 da cabeça), nunca deixa faixa careca
    var coroa = 'M28 56 C25 7 95 7 92 56';
    if (c.cabelo === 'curto') {
      return '<path d="' + coroa + ' C88 42 79 35 67 34 C57 38 45 40 35 39 C31 44 29 50 28 56 Z" fill="' + k + '"/>' +
        '<path d="M44 22 C54 12 72 12 82 21 C71 21 57 24 44 22 Z" fill="' + k + '"/>' + brilhoNoTopo();
    }
    if (c.cabelo === 'raspado') {
      return '<path d="M29.5 53 C27 11 93 11 90.5 53 C84 39 74 34 60 34 C46 34 36 39 29.5 53 Z" fill="' + k + '" opacity=".84"/>';
    }
    if (c.cabelo === 'coque') {
      return '<path d="' + coroa + ' C86 39 74 34 60 34 C46 34 34 39 28 56 Z" fill="' + k + '"/>' +
        '<path d="M31 47 C29 55 31 63 34 66" stroke="' + k + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
        '<path d="M89 47 C91 55 89 63 86 66" stroke="' + k + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' + brilhoNoTopo();
    }
    if (c.cabelo === 'rabo') {
      return '<path d="' + coroa + ' C85 38 71 34 55 36 C43 38 35 45 28 56 Z" fill="' + k + '"/>' +
        '<path d="M30 48 C29 56 32 64 35 67" stroke="' + k + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>' + brilhoNoTopo();
    }
    if (c.cabelo === 'trancas') {
      return '<path d="' + coroa + ' C85 40 73 35 60 37 C47 35 35 40 28 56 Z" fill="' + k + '"/>' +
        '<path d="M60 22 L60 36" stroke="' + PELES[c.pele] + '" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>' + brilhoNoTopo();
    }
    if (c.cabelo === 'maria_chiquinha') {
      return '<path d="' + coroa + ' C86 43 79 40 72 41 C65 39 55 39 48 41 C41 40 34 43 28 56 Z" fill="' + k + '"/>' +
        '<path d="M54 32 L52 40 M67 32 L69 40" stroke="' + sk + '" stroke-width="1.6" stroke-linecap="round" opacity=".45"/>' + brilhoNoTopo();
    }
    if (c.cabelo === 'longo') {
      return '<path d="' + coroa + ' C86 43 74 37 52 37 C42 41 34 48 28 56 Z" fill="' + k + '"/>' +
        '<path d="M28 48 C24 72 24 98 30 113 C35 103 35 78 33 55 Z" fill="' + k + '"/>' +
        '<path d="M92 48 C96 72 96 98 90 113 C85 103 85 78 87 55 Z" fill="' + k + '"/>' +
        '<path d="M47 22 L48 36" stroke="' + PELES[c.pele] + '" stroke-width="1.4" stroke-linecap="round" opacity=".35"/>' + brilhoNoTopo();
    }
    if (c.cabelo === 'ondulado') {
      return '<path d="' + coroa + ' C84 42 74 36 58 37 C45 36 35 43 28 56 Z" fill="' + k + '"/>' +
        '<path d="M29 48 C23 62 29 74 24 88 C21 98 25 108 31 113 C34 102 32 90 35 78 C37 67 34 57 33 52 Z" fill="' + k + '"/>' +
        '<path d="M91 48 C97 62 91 74 96 88 C99 98 95 108 89 113 C86 102 88 90 85 78 C83 67 86 57 87 52 Z" fill="' + k + '"/>' +
        '<path d="M58 21 L58 35" stroke="' + PELES[c.pele] + '" stroke-width="1.5" stroke-linecap="round" opacity=".45"/>' + brilhoNoTopo();
    }
    if (c.cabelo === 'chanel') {
      return '<path d="' + coroa + ' C88 45 81 41 74 42 C66 40 54 40 46 42 C39 41 32 45 28 56 Z" fill="' + k + '"/>' +
        '<path d="M28 46 C23 64 25 84 37 94 C35 84 33 68 33 54 Z" fill="' + k + '"/>' +
        '<path d="M92 46 C97 64 95 84 83 94 C85 84 87 68 87 54 Z" fill="' + k + '"/>' +
        '<path d="M53 33 L52 41 M68 33 L69 41" stroke="' + sk + '" stroke-width="1.5" stroke-linecap="round" opacity=".45"/>' + brilhoNoTopo();
    }
    if (c.cabelo === 'black') {
      [[31, 46, 9], [36, 35, 10], [46, 28, 11], [60, 26, 11.5], [74, 28, 11], [84, 35, 10], [89, 46, 9]].forEach(function (p) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + k + '"/>';
      });
      s += '<path d="M40 24 Q48 18 56 22 M66 20 Q75 18 82 25" stroke="#FFFFFF" stroke-opacity=".14" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      return s;
    }
    if (c.cabelo === 'cacheado') {
      [[30, 47, 9], [34, 35, 10], [44, 26, 10.5], [57, 22, 11], [70, 23, 11], [81, 29, 10], [88, 41, 9.5], [42, 37, 9], [55, 33, 9.5], [68, 33, 9.5], [79, 38, 9]].forEach(function (p) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + p[2] + '" fill="' + k + '"/>';
      });
      s += '<path d="M44 23 Q52 18 61 21" stroke="#FFFFFF" stroke-opacity=".16" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
      return s;
    }
    return '';
  }
  function camisaDoBoneco(c, id) {
    var forma = 'M8 132 C8 103 30 95 60 95 C90 95 112 103 112 132 Z';
    var s = '<clipPath id="' + id + '"><path d="' + forma + '"/></clipPath><path d="' + forma + '" fill="' + c.cores[0] + '"/>';
    if (c.camisa === 'listrada' && c.cores.length > 1) {
      s += '<g clip-path="url(#' + id + ')">';
      for (var i = 0; i < 6; i++) s += '<rect x="0" y="' + (95 + i * 6.5) + '" width="120" height="6.5" fill="' + c.cores[i % c.cores.length] + '"/>';
      s += '</g>';
    }
    // gola redonda sutil para dar acabamento à camisa
    s += '<path d="M45 96 Q60 111 75 96" fill="none" stroke="#000000" stroke-opacity=".14" stroke-width="3.2" stroke-linecap="round"/>';
    return s;
  }
  function rostoDoBoneco(c, expr, rubor) {
    var t = '#2A211C', som = SOMBRAS_DA_PELE[c.pele], sob = sombraDoCabelo(c.corCabelo), s = '';
    // bochechas suaves (mais vivas no feliz / rubor)
    var opB = rubor ? '.30' : '.14';
    s += '<ellipse cx="40.5" cy="67.5" rx="5.5" ry="3.5" fill="#FF7A59" opacity="' + opB + '"/><ellipse cx="79.5" cy="67.5" rx="5.5" ry="3.5" fill="#FF7A59" opacity="' + opB + '"/>';
    // sobrancelhas expressivas na cor escura do cabelo
    s += '<path d="M41.5 50.5 Q47.5 47.5 53 50" stroke="' + sob + '" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/>';
    s += '<path d="M67 50 Q72.5 47.5 78.5 50.5" stroke="' + sob + '" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/>';
    // nariz sutil
    s += '<path d="M58.5 65.5 Q60 67.5 61.5 65.5" stroke="' + som + '" stroke-width="2.1" fill="none" stroke-linecap="round"/>';
    if (expr === 'feliz') {
      s += '<path d="M42.5 60 Q47.5 52.5 52.5 60" stroke="' + t + '" stroke-width="2.9" fill="none" stroke-linecap="round"/>';
      s += '<path d="M67.5 60 Q72.5 52.5 77.5 60" stroke="' + t + '" stroke-width="2.9" fill="none" stroke-linecap="round"/>';
      s += '<path d="M49 70 Q60 86 71 70 Z" fill="' + t + '"/>';
      s += '<path d="M52 71.2 Q60 73.5 68 71.2 L66.5 73.8 Q60 75.2 53.5 73.8 Z" fill="#FFFFFF"/>';
      s += '<path d="M54 77.5 Q60 82 66 77.5 Q60 74.5 54 77.5 Z" fill="#F0635A"/>';
    } else {
      s += '<circle cx="47.5" cy="59" r="3.8" fill="' + t + '"/><circle cx="46.2" cy="57.7" r="1.35" fill="#FFFFFF"/>';
      s += '<circle cx="72.5" cy="59" r="3.8" fill="' + t + '"/><circle cx="71.2" cy="57.7" r="1.35" fill="#FFFFFF"/>';
      s += '<path d="M51.5 72 Q60 79.2 68.5 72" stroke="' + t + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    }
    return s;
  }
  function oculosDoBoneco(c) {
    var t = '#23262B';
    if (c.oculos === 'redondo') return '<g fill="#FFFFFF" fill-opacity=".22" stroke="' + t + '" stroke-width="2.4"><circle cx="47.5" cy="59" r="9.5"/><circle cx="72.5" cy="59" r="9.5"/></g><path d="M57 58 Q60 56 63 58" stroke="' + t + '" stroke-width="2.4" fill="none"/>';
    if (c.oculos === 'quadrado') return '<g fill="#FFFFFF" fill-opacity=".22" stroke="' + t + '" stroke-width="2.4"><rect x="38" y="51" width="19" height="15" rx="4"/><rect x="63" y="51" width="19" height="15" rx="4"/></g><path d="M57 57 L63 57" stroke="' + t + '" stroke-width="2.4"/>';
    return '';
  }
  function acessorioDoBoneco(c) {
    var k = c.corAcessorio;
    if (c.acessorio === 'bone') return '<path d="M28 40 C29 12 91 12 92 40 Z" fill="' + k + '"/><circle cx="60" cy="18" r="3" fill="' + k + '"/>' +
      '<path d="M26 39 C50 33 86 34 108 44 C92 46 60 44 26 43 Z" fill="' + k + '"/><path d="M26 41 C50 37 86 38 108 44" stroke="#000000" stroke-opacity=".18" stroke-width="2" fill="none"/>';
    if (c.acessorio === 'fone') return '<path d="M27 58 C24 11 96 11 93 58" stroke="#2E3440" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<rect x="19.5" y="49" width="12.5" height="23" rx="6" fill="' + k + '"/><rect x="88" y="49" width="12.5" height="23" rx="6" fill="' + k + '"/>' +
      '<rect x="28" y="52" width="4" height="17" rx="2" fill="#2E3440" opacity=".45"/><rect x="88" y="52" width="4" height="17" rx="2" fill="#2E3440" opacity=".45"/>';
    if (c.acessorio === 'laco') return '<g transform="translate(82 26) rotate(22)">' +
      '<path d="M0 0 C-7 -9 -17 -9 -16 0 C-17 9 -7 9 0 0 Z" fill="' + k + '"/>' +
      '<path d="M0 0 C7 -9 17 -9 16 0 C17 9 7 9 0 0 Z" fill="' + k + '"/>' +
      '<path d="M-3 1 L-12 0 M3 1 L12 0" stroke="#000000" stroke-opacity=".16" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="0" cy="0" r="4.2" fill="' + k + '" stroke="#000000" stroke-opacity=".15" stroke-width="1.2"/></g>';
    if (c.acessorio === 'tiara') return '<path d="M30 47 C32 16 88 16 90 47" stroke="' + k + '" stroke-width="5.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 28 Q60 19 80 28" stroke="#FFFFFF" stroke-opacity=".35" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    return '';
  }
  function desenharBoneco(boneco, opcoes) {
    var c = normalizarBoneco(boneco);
    if (!c) return '';
    var o = opcoes || {};
    var id = (o.id ? String(o.id).replace(/[^A-Za-z0-9_-]/g, '') : 'jb') + '-cam' + (++contaDoRecorte);
    var pele = PELES[c.pele], som = SOMBRAS_DA_PELE[c.pele];
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 132" class="' + (o.classe ? String(o.classe).replace(/[^A-Za-z0-9_ -]/g, '') : 'jb-av') + '" aria-hidden="true" focusable="false">';
    s += cabeloAtras(c) + camisaDoBoneco(c, id);
    s += '<path d="M47 96 Q60 110 73 96 Z" fill="' + som + '"/><rect x="50" y="80" width="20" height="20" rx="8" fill="' + som + '"/>';
    s += '<circle cx="31" cy="60" r="6" fill="' + pele + '"/><circle cx="31" cy="60.5" r="2.8" fill="' + som + '" opacity=".55"/>';
    s += '<circle cx="89" cy="60" r="6" fill="' + pele + '"/><circle cx="89" cy="60.5" r="2.8" fill="' + som + '" opacity=".55"/>';
    s += '<ellipse cx="60" cy="57" rx="29" ry="32" fill="' + pele + '"/>';
    s += rostoDoBoneco(c, o.expr, !!o.rubor) + cabeloFrente(c) + oculosDoBoneco(c) + acessorioDoBoneco(c);
    return s + '</svg>';
  }

  // ------------------------------------------------------------------ as figuras da carta (J4: o conserto do termômetro)
  /* A figura é para a criança LER: ela nunca escreve a resposta. O termômetro
   * tem a escala graduada (um tracinho a cada 1 °C, maior a cada 5 °C e o
   * número a cada 10 °C), de 0 a 50 °C (as cartas do fundamental I não têm
   * negativo); fora dessa faixa, uma faixa de 50 °C em volta do valor, com ele
   * no meio. O "°C" fica só na legenda da escala. O relógio tem os 12 números
   * e os 60 tracinhos dos minutos, sem a hora escrita. O rótulo acessível diz
   * o que é a figura, sem o valor. Devolve { tipo, viewBox, svg, rotulo } ou
   * null. As cores saem do CSS (classes jg-fig-*). */
  function n1(v) { return Math.round(v * 10) / 10; }
  /* O termômetro só desenha de -50 a 150 °C (o conferidor recusa o resto): o
   * valor de fora é encostado na borda antes da faixa, e o laço tem no máximo
   * 201 passos. Um valor absurdo (1e17) nunca trava a tela. */
  var GRAUS_MIN = -50, GRAUS_MAX = 150;
  function faixaDoTermometro(graus) {
    var g = Math.max(GRAUS_MIN, Math.min(GRAUS_MAX, Number(graus)));
    if (g >= 0 && g <= 50) return { de: 0, ate: 50 };
    var de = Math.floor(g / 10) * 10 - 20;
    return { de: de, ate: de + 50 };
  }
  function desenharFigura(fig) {
    if (!ehObjeto(fig)) return null;
    var s = '';
    if (fig.tipo === 'termometro') {
      var g = Number(fig.graus);
      if (!isFinite(g)) return null;
      var f = faixaDoTermometro(g), topo = 40, base = 250, passo = (base - topo) / (f.ate - f.de);
      var yDe = function (t) { return base - (t - f.de) * passo; };
      var gv = Math.max(f.de, Math.min(f.ate, g));
      s += '<text class="jg-fig-texto jg-fig-unidade" x="62" y="22" text-anchor="middle" font-size="18" font-weight="700">°C</text>';
      s += '<rect class="jg-fig-vidro" x="50" y="' + (topo - 12) + '" width="24" height="' + (base - topo + 34) + '" rx="12" stroke-width="3"/>';
      for (var i = 0; i <= Math.min(200, f.ate - f.de); i++) {
        var t = f.de + i, y = n1(yDe(t)), cinco = t % 5 === 0;
        s += '<line class="jg-fig-traco' + (cinco ? ' jg-fig-traco-maior' : '') + '" data-grau="' + t + '" x1="' + (cinco ? 30 : 38) + '" y1="' + y + '" x2="47" y2="' + y + '" stroke-width="' + (cinco ? 2.6 : 1.4) + '"/>';
        if (t % 10 === 0) s += '<text class="jg-fig-texto jg-fig-numero" x="27" y="' + n1(y + 6) + '" text-anchor="end" font-size="17" font-weight="700">' + t + '</text>';
      }
      var yv = n1(yDe(gv));
      s += '<rect class="jg-fig-coluna" x="56" y="' + yv + '" width="12" height="' + n1(base + 30 - yv) + '" rx="3"/>';
      s += '<circle class="jg-fig-coluna" cx="62" cy="286" r="24"/><circle class="jg-fig-vidro jg-fig-bulbo" cx="62" cy="286" r="24" fill="none" stroke-width="3"/>';
      return { tipo: 'termometro', viewBox: '0 0 124 316', svg: s, rotulo: 'Termômetro' };
    }
    if (fig.tipo === 'relogio') {
      var h = Number(fig.h), mi = Number(fig.m);
      if (!isFinite(h) || !isFinite(mi)) return null;
      var c = 100, ponto = function (r, a) { return [n1(c + r * Math.sin(a)), n1(c - r * Math.cos(a))]; };
      s += '<circle class="jg-fig-mostrador" cx="100" cy="100" r="94" stroke-width="4"/>';
      for (var k = 0; k < 60; k++) {
        var a = k * 6 * Math.PI / 180, hora = k % 5 === 0, p1 = ponto(hora ? 76 : 82, a), p2 = ponto(88, a);
        s += '<line class="jg-fig-traco' + (hora ? ' jg-fig-traco-maior' : '') + '" data-minuto="' + k + '" x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" stroke-width="' + (hora ? 3.4 : 1.4) + '"/>';
      }
      for (var nn = 1; nn <= 12; nn++) {
        var pn = ponto(62, nn * 30 * Math.PI / 180);
        s += '<text class="jg-fig-texto jg-fig-numero" x="' + pn[0] + '" y="' + n1(pn[1] + 7.5) + '" text-anchor="middle" font-size="21" font-weight="700">' + nn + '</text>';
      }
      var ah = ((h % 12) + mi / 60) * 30 * Math.PI / 180, am = mi * 6 * Math.PI / 180, ph = ponto(44, ah), pm = ponto(70, am);
      s += '<line class="jg-fig-ponteiro" x1="100" y1="100" x2="' + ph[0] + '" y2="' + ph[1] + '" stroke-width="8" stroke-linecap="round"/>';
      s += '<line class="jg-fig-ponteiro" x1="100" y1="100" x2="' + pm[0] + '" y2="' + pm[1] + '" stroke-width="5" stroke-linecap="round"/>';
      s += '<circle class="jg-fig-eixo" cx="100" cy="100" r="6"/>';
      return { tipo: 'relogio', viewBox: '0 0 200 200', svg: s, rotulo: 'Relógio de ponteiros' };
    }
    return null;
  }

  return {
    desenharFigura: desenharFigura, faixaDoTermometro: faixaDoTermometro,
    FORMATO: FORMATO, TIPOS: TIPOS, OPCOES: OPCOES, OPCAO_PADRAO: OPCAO_PADRAO, RESULTADOS: RESULTADOS, VOLTA_EM_RODADAS: VOLTA_EM_RODADAS,
    PREFIXO_BARALHO: PREFIXO_BARALHO, PREFIXO_APROVACAO: PREFIXO_APROVACAO, PREFIXO_HISTORICO: PREFIXO_HISTORICO, PREFIXO_AVATAR: PREFIXO_AVATAR,
    ID_DE_BARALHO: ID_DE_BARALHO, TETO_DO_BARALHO: TETO_DO_BARALHO,
    valor: function (t) { var v = valor(t); return v ? textoDaFracao(v) : null; },
    calcula: function (e) { return textoDaFracao(calcula(e)); },
    conferirBaralho: conferirBaralho, conferirParaGravar: conferirParaGravar, lerArquivoDeBaralhos: lerArquivoDeBaralhos,
    corrigir: corrigir, canonico: canonico, hashDaCarta: hashDaCarta, estadoDasCartas: estadoDasCartas, contarEstados: contarEstados,
    mudarAprovacao: mudarAprovacao, montarMonte: montarMonte, indiceOriginal: indiceOriginal, fraseDoQueFalta: fraseDoQueFalta,
    chaveDoHistorico: chaveDoHistorico, registrarResposta: registrarResposta, registrarPartida: registrarPartida, CHAVE_PARTIDAS: CHAVE_PARTIDAS, dataBr: dataBr,
    novaPartida: novaPartida, jogar: jogar, resumoDaPartida: resumoDaPartida,
    casasDeEstrela: casasDeEstrela, surpresaDaEstrela: surpresaDaEstrela, naUltimaVolta: naUltimaVolta,
    alunoDoBaralho: alunoDoBaralho, chavesDoAluno: chavesDoAluno,
    // J4: o dado e o circuito
    CASAS_DO_CIRCUITO: CASAS_DO_CIRCUITO, VOLTAS_DO_TAMANHO: VOLTAS_DO_TAMANHO, TAMANHO_PADRAO: TAMANHO_PADRAO, TIPOS_DE_CASA: TIPOS_DE_CASA,
    MINIMO_DO_TIPO: MINIMO_DO_TIPO, SURPRESAS_DO_CIRCUITO: SURPRESAS_DO_CIRCUITO, ANDA_DA_SURPRESA: ANDA_DA_SURPRESA,
    // a carta bônus com pergunta (04/12/2026): os pesos do sorteio e o que ela vale, a mesma conta no motor e na carta
    PESO_DA_SURPRESA: PESO_DA_SURPRESA, PESO_DA_AJUDA: PESO_DA_AJUDA, SURPRESA_COM_PERGUNTA: SURPRESA_COM_PERGUNTA, VALE_DO_BONUS: VALE_DO_BONUS,
    valeDaCartaBonus: valeDaCartaBonus,
    FOLGA_DA_PROFESSORA: FOLGA_DA_PROFESSORA, PERTO_DA_PROFESSORA: PERTO_DA_PROFESSORA,
    casasDoCircuito: casasDoCircuito, tipoNaPosicao: tipoNaPosicao, casaDaPosicao: casaDaPosicao, voltaDaPosicao: voltaDaPosicao,
    CORES_DE_ASSUNTO: CORES_DE_ASSUNTO, assuntosDaCor: assuntosDaCor,
    facesPossiveis: facesPossiveis, temAjuda: temAjuda, alunoMaisAtrasado: alunoMaisAtrasado,
    // o ritmo (02/12/2026): o teto da jogada e a conta do acerto, a mesma no motor e na carta
    TETO_DA_JOGADA: TETO_DA_JOGADA, A_MAIS_NO_DESAFIO: A_MAIS_NO_DESAFIO, A_MENOS_EM_PARTE: A_MENOS_EM_PARTE,
    valeDoAcerto: valeDoAcerto, andaEmParte: andaEmParte,
    // J5: as figurinhas, a ajuda entre jogadores e o duelo
    CARTAS_DA_FIGURINHA: CARTAS_DA_FIGURINHA, CARTAS_DA_DOURADA: CARTAS_DA_DOURADA, DUELOS_DO_TAMANHO: DUELOS_DO_TAMANHO,
    MINIMO_DE_DUELOS: MINIMO_DE_DUELOS, MAXIMO_DE_DUELOS: MAXIMO_DE_DUELOS, TIPOS_DO_DUELO: TIPOS_DO_DUELO,
    figurinhas: figurinhas, figurinhasNovas: figurinhasNovas, desenharFigurinha: desenharFigurinha, quandoAcertou: quandoAcertou, alunosDaPartida: alunosDaPartida,
    // J3: o boneco e o visual
    VISUAIS: VISUAIS, VISUAL_SEM_ANO: VISUAL_SEM_ANO, PELES: PELES, CORTES: CORTES, CORES_DO_CABELO: CORES_DO_CABELO, CORES_DA_ROUPA: CORES_DA_ROUPA,
    OCULOS: OCULOS, ACESSORIOS: ACESSORIOS,
    normalizarBoneco: normalizarBoneco, lerAvatar: lerAvatar, mudarAvatar: mudarAvatar, visualPadraoDoAno: visualPadraoDoAno, visualDoAluno: visualDoAluno,
    figuraDoJogador: figuraDoJogador, iniciaisDe: iniciaisDe, sortearBoneco: sortearBoneco, desenharBoneco: desenharBoneco
  };
});
