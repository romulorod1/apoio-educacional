/* memoria.js (Jogo da Memória pedagógico, F1: o motor puro)
 *
 * Puro: sem DOM, sem IndexedDB e sem relógio (a hora chega de fora, na ação).
 * Roda no navegador (self.Memoria) e no Node (module.exports). Não depende do
 * jogos.js: a fração exata e o gerador com semente estão aqui, pequenos (o
 * gerador é o mesmo mulberry32 do jogos.js, com o mesmo FNV para a semente
 * em texto, então a mesma semente se comporta igual nos dois).
 *
 * O que mora aqui:
 *   - as faces: o que a carta mostra, descrito em objeto (a tela desenha);
 *   - chaveDaFace: a chave canônica, dimensão mais valor exato ("n:3/4",
 *     "tempo:60" em minutos, "cap:1000" em mL, "massa:1000" em g,
 *     "comp:100" em cm, "vol:24" em cubinhos, "hora:510" em minutos no
 *     mostrador de 12 horas, "solido:cubo"); a fração é sempre a
 *     irredutível, em inteiros, nunca em ponto flutuante;
 *   - leiturasDaFace: a chave mais as leituras que uma criança faria (a
 *     magnitude ingênua do número que aparece, o cubo que também é bloco, o
 *     relógio lido com os ponteiros trocados);
 *   - FAMILIAS: os geradores de pares do 3º ao 6º ano, cada um com o tópico
 *     do banco (banco/topicos/matematica.json), o tema e o grupo que a
 *     professora escolhe na tela;
 *   - montarTabuleiro (qualquer subconjunto de famílias, de qualquer ano),
 *     capacidade e conferirTabuleiro;
 *   - novaPartida, jogar(estado, acao), resumoDaPartida e recomendacao.
 *
 * A regra de integridade: duas cartas formam par se e somente se as chaves
 * canônicas, calculadas da FACE, são iguais. O id do par (`par` da carta) é
 * só etiqueta para a tela e o resumo; nunca decide sozinho.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Memoria = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSAO = 1;
  var NIVEIS = [1, 2, 3];
  var TETO_DE_PARES = 12, PISO_DE_PARES = 2;
  var MAX_CARTAS_DE_PROBLEMA = 2;     // calcular rouba a memória das posições (F2)
  var NIVEL_ALTO_ATE = 8;             // o nível 3 nunca é sugerido com 10 ou 12 pares (F2)
  var FOLGA_PARA_SUBIR = 0.3;         // sobe quem ficou até 30% acima da referência de memória perfeita
  var FOLGA_PARA_DESCER = 1.2;        // desce quem passou de 2,2 vezes a referência
  var CONFIG_PADRAO = { pares: 6, nivelMax: 2, cronometro: false, dicas: 0, espiadaMs: 1500 };
  /* Os tamanhos que a professora escolhe, com o nome que ela vê. */
  var TAMANHOS = [
    { pares: 3, nome: 'Introdução' },
    { pares: 4, nome: 'Introdução' },
    { pares: 6, nome: 'Fácil' },
    { pares: 8, nome: 'Intermediária' },
    { pares: 10, nome: 'Avançada' },
    { pares: 12, nome: 'Avançada' }
  ];
  var GRUPOS = ['Números e operações', 'Frações, decimais e porcentagens', 'Grandezas e medidas', 'Geometria'];
  var AVISO_DOS_ERROS = 'No jogo da memória, errar também é memória e acaso: isto não é diagnóstico.';

  function erroDeJogada(codigo, texto) { return Object.assign(new Error(texto), { codigo: codigo }); }
  function copiar(x) { return JSON.parse(JSON.stringify(x)); }

  // ------------------------------------------------------------------ fração exata (inteiros seguros)

  function mdc(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function q(n, d) {
    if (d === undefined) d = 1;
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d) || d === 0) throw erroDeJogada('conta', 'número fora da conta exata');
    if (d < 0) { n = -n; d = -d; }
    var g = mdc(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  function qSoma(a, b) { return q(a.n * b.d + b.n * a.d, a.d * b.d); }
  function qSub(a, b) { return q(a.n * b.d - b.n * a.d, a.d * b.d); }
  function qMul(a, b) { return q(a.n * b.n, a.d * b.d); }
  function qDiv(a, b) { if (b.n === 0) throw erroDeJogada('conta', 'divisão por zero'); return q(a.n * b.d, a.d * b.n); }
  function qTexto(a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; }

  // ------------------------------------------------------------------ números em pt-BR

  function comPontos(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  /* O número em pt-BR: vírgula decimal; o ponto de milhar a partir de 1.000,
   * igual em conta, resultado e medida ("1.000 − 290", "1.000 mL").
   * Só decimal finito; o resto é erro (a fração vai em face de fração). */
  function textoDoNumero(v) {
    if (typeof v === 'number') v = q(v);
    var d = v.d, c2 = 0, c5 = 0;
    while (d % 2 === 0) { d /= 2; c2++; }
    while (d % 5 === 0) { d /= 5; c5++; }
    if (d !== 1) throw erroDeJogada('conta', 'não é decimal finito: ' + qTexto(v));
    var casas = Math.max(c2, c5);
    var inteiro = v.n * Math.pow(10, casas) / v.d;
    var neg = inteiro < 0;
    var s = String(neg ? -inteiro : inteiro);
    while (s.length <= casas) s = '0' + s;
    var ip = s.slice(0, s.length - casas), fp = s.slice(s.length - casas);
    if (ip.length > 3) ip = comPontos(ip);
    return (neg ? '-' : '') + ip + (casas ? ',' + fp : '');
  }
  /* "12", "1000", "1.000", "12.345", "0,75" para fração exata; null se não for. */
  function lerNumero(s) {
    var m = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/.exec(String(s));
    if (!m) return null;
    var ip = m[1].replace(/\./g, ''), fp = m[2] || '';
    return q(Number(ip + fp), Math.pow(10, fp.length));
  }
  function lerNumeroOuFracao(s) {
    var m = /^(\d+)\/(\d+)$/.exec(String(s));
    if (m) return Number(m[2]) ? q(Number(m[1]), Number(m[2])) : null;
    return lerNumero(s);
  }

  // ------------------------------------------------------------------ contas, medidas, nomes

  var MENOS = '−';   // o sinal de menos da matemática (não é travessão)
  var OPERACOES = { '×': qMul, '÷': qDiv, '+': qSoma };
  OPERACOES[MENOS] = qSub;
  /* "7 × 8", "144 ÷ 12", "35 + 47", "82 − 37" e "25% de 80". Uma operação
   * só; o que não se lê é null. */
  function valorDaConta(t) {
    var m = /^(\S+) ([×÷+−]) (\S+)$/.exec(String(t));
    try {
      if (m) {
        var a = lerNumero(m[1]), b = lerNumero(m[3]);
        return a && b ? OPERACOES[m[2]](a, b) : null;
      }
      m = /^(\S+)% de (\S+)$/.exec(String(t));
      if (m) {
        var p = lerNumero(m[1]), x = lerNumero(m[2]);
        return p && x ? qMul(qDiv(p, q(100)), x) : null;
      }
    } catch (e) { return null; }
    return null;
  }

  /* A unidade e quanto ela vale na unidade de base da dimensão. */
  var UNIDADES = {
    dia: ['tempo', q(1440)], dias: ['tempo', q(1440)], h: ['tempo', q(60)], min: ['tempo', q(1)], s: ['tempo', q(1, 60)],
    km: ['comp', q(100000)], m: ['comp', q(100)], cm: ['comp', q(1)], mm: ['comp', q(1, 10)],
    kg: ['massa', q(1000)], g: ['massa', q(1)],
    L: ['cap', q(1000)], mL: ['cap', q(1)],
    cubinhos: ['vol', q(1)]
  };
  /* As medidas por extenso que a escola usa (só no nível mais alto). */
  var MEDIDAS_EM_PALAVRAS = { 'meia hora': [q(1, 2), 'h'], 'meio litro': [q(1, 2), 'L'], 'meio quilo': [q(1, 2), 'kg'] };
  /* "60 min", "1,5 kg", "1/4 L", "1.000 mL", "24 cubinhos", "meia hora". */
  function lerQuantidade(t) {
    var p = MEDIDAS_EM_PALAVRAS[t];
    if (p) return { dim: UNIDADES[p[1]][0], base: qMul(p[0], UNIDADES[p[1]][1]), valor: p[0], unidade: p[1], mostrado: null };
    var m = /^(\S+) (dias?|h|min|s|km|m|cm|mm|kg|g|L|mL|cubinhos)$/.exec(String(t));
    if (!m) return null;
    var v = lerNumeroOuFracao(m[1]);
    if (!v || v.n <= 0) return null;
    var u = UNIDADES[m[2]];
    return { dim: u[0], base: qMul(v, u[1]), valor: v, unidade: m[2], mostrado: v };
  }

  /* Os sólidos: o nome que a criança lê e o artigo (para a descrição). */
  var SOLIDOS = {
    cubo: { nome: 'Cubo', art: 'o' },
    bloco: { nome: 'Bloco retangular', art: 'o' },
    piramide: { nome: 'Pirâmide de base quadrada', art: 'a' },
    prisma: { nome: 'Prisma de base triangular', art: 'o' },
    cilindro: { nome: 'Cilindro', art: 'o' },
    cone: { nome: 'Cone', art: 'o' },
    esfera: { nome: 'Esfera', art: 'a' }
  };
  var PLANIFICAVEIS = ['cubo', 'bloco', 'piramide', 'prisma', 'cilindro', 'cone'];
  /* O cubo também é um bloco retangular: quem vê um lê o outro. */
  var PARECIDOS = { cubo: 'bloco', bloco: 'cubo' };
  var SOLIDO_DO_NOME = {};
  Object.keys(SOLIDOS).forEach(function (k) { SOLIDO_DO_NOME[SOLIDOS[k].nome] = k; });
  var FRACOES_EM_PALAVRAS = { 'Metade': q(1, 2), 'Um terço': q(1, 3), 'Um quarto': q(1, 4), 'Dois terços': q(2, 3), 'Três quartos': q(3, 4) };

  // ------------------------------------------------------------------ a face: chave, leituras, assinatura

  function inteiro(x, min, max) { return Number.isSafeInteger(x) && x >= min && x <= max; }
  /* O valor da face: { dim, v, mostrado } ou null se a face não se lê. */
  function valorDaFace(f) {
    if (!f || typeof f !== 'object') return null;
    var v, x;
    switch (f.k) {
      case 'expr': v = valorDaConta(f.t); return v ? { dim: 'n', v: v } : null;
      case 'num': v = lerNumero(f.t); return v ? { dim: 'n', v: v } : null;
      case 'dec': v = lerNumero(f.t); return v ? { dim: 'n', v: v } : null;
      case 'frac': return inteiro(f.n, 0, 100000) && inteiro(f.d, 1, 100000) ? { dim: 'n', v: q(f.n, f.d) } : null;
      case 'pct':
        x = /^(\S+)%$/.exec(String(f.t));
        v = x ? lerNumero(x[1]) : null;
        return v ? { dim: 'n', v: qDiv(v, q(100)), mostrado: v } : null;
      case 'qtd':
        x = lerQuantidade(f.t);
        return x ? { dim: x.dim, v: x.base, mostrado: x.mostrado, qtd: x } : null;
      case 'hora':
        x = /^(\d{1,2}):(\d{2})$/.exec(String(f.t));
        if (!x || !inteiro(Number(x[1]), 1, 12) || !inteiro(Number(x[2]), 0, 59)) return null;
        return { dim: 'hora', v: q((Number(x[1]) % 12) * 60 + Number(x[2])) };
      case 'texto':
        if (SOLIDO_DO_NOME[f.t]) return { dim: 'solido', v: SOLIDO_DO_NOME[f.t] };
        if (FRACOES_EM_PALAVRAS[f.t]) return { dim: 'n', v: FRACOES_EM_PALAVRAS[f.t] };
        return null;
      case 'prob':
        if (typeof f.t !== 'string' || !f.t) return null;
        v = valorDaConta(f.conta);
        return v ? { dim: 'n', v: v } : null;
      case 'fig':
        if (f.fig === 'pizza' || f.fig === 'barra') return inteiro(f.d, 2, 24) && inteiro(f.n, 0, f.d) ? { dim: 'n', v: q(f.n, f.d) } : null;
        if (f.fig === 'cubos') return inteiro(f.a, 1, 9) && inteiro(f.b, 1, 9) && inteiro(f.c, 1, 9) ? { dim: 'vol', v: q(f.a * f.b * f.c) } : null;
        if (f.fig === 'solido') return SOLIDOS[f.nome] ? { dim: 'solido', v: f.nome } : null;
        if (f.fig === 'planificacao') return PLANIFICAVEIS.indexOf(f.nome) >= 0 ? { dim: 'solido', v: f.nome } : null;
        if (f.fig === 'relogio') return inteiro(f.h, 1, 12) && inteiro(f.m, 0, 59) ? { dim: 'hora', v: q((f.h % 12) * 60 + f.m) } : null;
        return null;
    }
    return null;
  }
  /* Marcas de mão única: o bloco de cubinhos É um sólido (o 2 × 2 × 2 é um cubo;
   * todo bloco é bloco retangular), então ele não divide a mesa com o cubo nem
   * com o bloco retangular de outro par. Mas dois pares de cubinhos convivem: por
   * isso não é leitura (leitura é simétrica). Cada face diz o que TEM e o que EVITA. */
  function marcasDaFace(f) {
    var tem = leiturasDaFace(f).map(function (r) { return 'leitura:' + r; }), evita = [];
    if (f && f.k === 'fig' && f.fig === 'cubos') { tem.push('cubinhos'); evita.push('solido-bloco'); }
    var x = valorDaFace(f);
    if (x && x.dim === 'solido' && (x.v === 'cubo' || x.v === 'bloco')) { tem.push('solido-bloco'); evita.push('cubinhos'); }
    // os números do enunciado: "16 figurinhas entre 4 amigos" não divide a mesa com "16" nem "4 × 4"
    // (mas dois problemas que citam o mesmo número convivem)
    if (f && f.k === 'prob') (String(f.t).match(/\d+(?:\.\d{3})*(?:,\d+)?/g) || []).forEach(function (s) { var v = lerNumero(s); if (v) evita.push('leitura:mag:' + qTexto(v)); });
    // "50% de 90": o 50% casa com 1/2, 0,5 e 50% de outro par, e o 90 com o 90 (mas dois "50% de" convivem)
    var pctDe = f && f.k === 'expr' ? /^(\S+)% de (\S+)$/.exec(String(f.t)) : null;
    if (pctDe) {
      var pp = lerNumero(pctDe[1]), px = lerNumero(pctDe[2]);
      if (pp) { evita.push('leitura:n:' + qTexto(qDiv(pp, q(100)))); evita.push('leitura:mag:' + qTexto(pp)); }
      if (px) evita.push('leitura:mag:' + qTexto(px));
    }
    return { tem: tem, evita: evita };
  }
  function chaveDeValor(x) { return x.dim + ':' + (typeof x.v === 'string' ? x.v : qTexto(x.v)); }
  /* A chave canônica da face, ou null se a face não se lê. */
  function chaveDaFace(f) { var x = valorDaFace(f); return x ? chaveDeValor(x) : null; }
  /* A chave mais as leituras plausíveis de uma criança. */
  function leiturasDaFace(f) {
    var x = valorDaFace(f);
    if (!x) return [];
    var r = [chaveDeValor(x)];
    function mais(l) { if (r.indexOf(l) < 0) r.push(l); }
    // a magnitude ingênua: o número que a criança lê na carta
    if (x.dim === 'n' && f.k !== 'pct') mais('mag:' + qTexto(x.v));   // inclui "Metade", "Um terço" (o número que a palavra diz)
    // "meia hora", "meio litro", "meio quilo": a criança lê o meio como 1/2
    if (f.k === 'qtd' && MEDIDAS_EM_PALAVRAS[f.t]) mais('mag:' + qTexto(MEDIDAS_EM_PALAVRAS[f.t][0]));
    if ((f.k === 'pct' || f.k === 'qtd') && x.mostrado) mais('mag:' + qTexto(x.mostrado));
    if (x.dim === 'solido' && PARECIDOS[x.v]) mais('solido:' + PARECIDOS[x.v]);
    // a hora do relógio também se lê como duração: 4:00 com "4 h" (ou "240 min") não divide a mesa
    if (x.dim === 'hora') {
      var hm = f.k === 'fig' ? [f.h, f.m] : String(f.t).split(':').map(Number);
      mais('tempo:' + (hm[0] * 60 + hm[1]));
      if (hm[1] === 0) mais('mag:' + hm[0]);   // o 4:00 com o número 4 de outro par
    }
    // o relógio lido com os ponteiros trocados (3:00 vira 12:15)
    if (f.k === 'fig' && f.fig === 'relogio' && f.m % 5 === 0) mais('hora:' + (((f.m / 5) % 12) * 60 + (f.h % 12) * 5));
    return r;
  }
  function canonico(v) {
    if (Array.isArray(v)) return '[' + v.map(canonico).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ':' + canonico(v[k]); }).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  }
  /* A assinatura da face (o que a tela desenha, inteiro): duas iguais são a
   * mesma carta. */
  function assinatura(f) { return canonico(f); }
  /* O texto que a carta mostra (null nas figuras). */
  function textoDaFace(f) {
    if (!f) return null;
    if (f.k === 'frac') return f.n + '/' + f.d;
    return typeof f.t === 'string' ? f.t : null;
  }
  /* A face em palavras, para o relato e para o leitor de tela. */
  function descreverFace(f) {
    if (!f) return '';
    if (f.k === 'frac') return f.n + '/' + f.d;
    if (f.k !== 'fig') return String(f.t || '');
    var s = SOLIDOS[f.nome];
    if (f.fig === 'pizza') return 'pizza com ' + f.n + ' de ' + f.d + ' partes pintadas';
    if (f.fig === 'barra') return 'barra com ' + f.n + ' de ' + f.d + ' partes pintadas';
    if (f.fig === 'cubos') return 'bloco de ' + f.a + ' × ' + f.b + ' × ' + f.c + ' cubinhos';
    if (f.fig === 'solido' && s) return 'desenho d' + s.art + ' ' + s.nome.toLowerCase();
    if (f.fig === 'planificacao' && s) return 'planificação d' + s.art + ' ' + s.nome.toLowerCase();
    if (f.fig === 'relogio') return 'relógio marcando ' + f.h + ':' + (f.m < 10 ? '0' : '') + f.m;
    return '';
  }
  /* Duas faces do mesmo par têm de ser representações diferentes. */
  function facesDiferentes(a, b) {
    if (assinatura(a) === assinatura(b)) return false;
    var ta = textoDaFace(a), tb = textoDaFace(b);
    if (ta !== null && ta === tb) return false;
    if (a.k === b.k && ['num', 'dec', 'pct', 'hora'].indexOf(a.k) >= 0) return false;
    return true;
  }
  /* Os algarismos que a criança copia de uma carta para a outra, sem os zeros
   * das pontas: "0,35" e "35%" dão "35"; "3/10" dá "3" (só a fração de
   * denominador 10, 100, 1000...). Null quando a face não tem atalho. */
  function algarismosDaFace(f) {
    if (!f) return null;
    if (f.k === 'dec' || f.k === 'pct') return String(f.t).replace(/\D/g, '').replace(/^0+/, '').replace(/0+$/, '') || '0';
    if (f.k === 'frac' && /^10+$/.test(String(f.d))) return String(f.n).replace(/0+$/, '') || '0';
    return null;
  }
  /* Par de superfície: resolve-se olhando os algarismos, sem raciocinar
   * ("0,35" e "35%", "3/10" e "0,3"). Vale nos níveis 1 e 2, nunca no 3. */
  function superficie(a, b) { var x = algarismosDaFace(a), y = algarismosDaFace(b); return x !== null && x === y; }

  // ------------------------------------------------------------------ o sorteio com semente

  function fnv(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + (h >>> 0).toString(16)).slice(-8);
  }
  /* mulberry32, igual ao do jogos.js: a mesma semente, a mesma sequência. */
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
  function ent(al, a, b) { return a + Math.floor(al() * (b - a + 1)); }
  function de(al, lista) { return lista[Math.floor(al() * lista.length)]; }
  function intervalo(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }

  // ------------------------------------------------------------------ as faces que os geradores montam

  function fNum(v) { return { k: 'num', t: textoDoNumero(v) }; }
  function fConta(a, op, b) { return { k: 'expr', t: textoDoNumero(a) + ' ' + op + ' ' + textoDoNumero(b) }; }
  function fFrac(n, d) { return { k: 'frac', n: n, d: d }; }
  function fDec(v) { return { k: 'dec', t: textoDoNumero(v) }; }
  function fPct(v) { return { k: 'pct', t: textoDoNumero(qMul(v, q(100))) + '%' }; }
  function fQtd(t) {
    var x = lerQuantidade(t);
    if (!x) throw erroDeJogada('face', 'medida que não se lê: ' + t);
    return { k: 'qtd', t: t, valor: { n: x.valor.n, d: x.valor.d }, unidade: x.unidade };
  }
  function fFig(fig, n, d) { return { k: 'fig', fig: fig, n: n, d: d }; }
  function fCubos(a, b, c) { return { k: 'fig', fig: 'cubos', a: a, b: b, c: c }; }
  function fSolido(nome) { return { k: 'fig', fig: 'solido', nome: nome }; }
  function fPlan(nome) { return { k: 'fig', fig: 'planificacao', nome: nome }; }
  function fRelogio(h, m) { return { k: 'fig', fig: 'relogio', h: h, m: m }; }
  function fHora(h, m) { return { k: 'hora', t: h + ':' + (m < 10 ? '0' : '') + m }; }
  function fTexto(t) { return { k: 'texto', t: t }; }
  function fProb(t, conta) { return { k: 'prob', t: t, conta: conta }; }

  function par(a, b, ideia) { return { a: a, b: b, ideia: ideia || null }; }
  /* O gerador que não sorteia nada: a lista sai igual sempre (e o motor a guarda). */
  function fixo(fn) { fn.fixo = true; return fn; }
  /* Até `n` pares sorteados por `fazer(al)` (que pode devolver null), sem repetir. */
  function sortear(al, n, fazer) {
    var vistos = {}, saida = [];
    for (var i = 0; i < n * 20 && saida.length < n; i++) {
      var p = fazer(al);
      if (!p) continue;
      var k = assinatura(p.a) + '|' + assinatura(p.b);
      if (vistos[k]) continue;
      vistos[k] = 1; saida.push(p);
    }
    return saida;
  }
  function misto(geradores) { return function (al) { return de(al, geradores)(al); }; }

  // ------------------------------------------------------------------ contas

  function ordenados(a, b) { return a < b ? a + 'x' + b : b + 'x' + a; }
  /* O fato da tabuada: 7 × 8, 8 × 7 e 56 ÷ 8 são a mesma ideia (não saem juntos). */
  function fatoMul(a, b) { return par(fConta(a, '×', b), fNum(a * b), 'fato:' + ordenados(a, b)); }
  function fatoDiv(a, b) { return par(fConta(a * b, '÷', a), fNum(b), 'fato:' + ordenados(a, b)); }
  function tabuada(as, bs, comDivisao) {
    var r = [];
    as.forEach(function (a) { bs.forEach(function (b) { r.push(fatoMul(a, b)); if (comDivisao) r.push(fatoDiv(a, b)); }); });
    return r;
  }
  var TABUADAS = intervalo(2, 10);
  function digitos(x) { return String(x).split('').reverse().map(Number); }
  function reservaNaSoma(a, b) {
    var da = digitos(a), db = digitos(b);
    for (var i = 0; i < Math.max(da.length, db.length); i++) if ((da[i] || 0) + (db[i] || 0) >= 10) return true;
    return false;
  }
  function reservaNaSub(a, b) {
    var da = digitos(a), db = digitos(b);
    for (var i = 0; i < da.length; i++) if ((da[i] || 0) < (db[i] || 0)) return true;
    return false;
  }
  /* reserva: true (com reagrupamento), false (sem) ou null (tanto faz). */
  function gSoma(aMin, aMax, bMin, bMax, reserva, teto) {
    return function (al) {
      var a = ent(al, aMin, aMax), b = ent(al, bMin, bMax);
      if (a + b > teto || (reserva !== null && reservaNaSoma(a, b) !== reserva)) return null;
      return par(fConta(a, '+', b), fNum(a + b));
    };
  }
  function gSub(aMin, aMax, bMin, bMax, reserva) {
    return function (al) {
      var a = ent(al, aMin, aMax), b = ent(al, bMin, bMax);
      if (b >= a || (reserva !== null && reservaNaSub(a, b) !== reserva)) return null;
      return par(fConta(a, MENOS, b), fNum(a - b));
    };
  }
  function gMul(aMin, aMax, bMin, bMax) {
    return function (al) { var a = ent(al, aMin, aMax), b = ent(al, bMin, bMax); return par(fConta(a, '×', b), fNum(a * b)); };
  }
  /* A divisão exata: o divisor e o quociente sorteados, o dividendo é a conta. */
  function gDiv(dMin, dMax, qMin, qMax, teto) {
    return function (al) {
      var d = ent(al, dMin, dMax), k = ent(al, qMin, qMax);
      if (teto && d * k > teto) return null;
      return par(fConta(d * k, '÷', d), fNum(k));
    };
  }
  function gMenosDeMil(al) { var x = ent(al, 21, 199) * 5; return par(fConta(1000, MENOS, x), fNum(1000 - x)); }
  /* "25% de 80" e 20: só o que dá inteiro. */
  function gPorcentoDe(ps, xMin, xMax, passo) {
    return function (al) {
      var p = de(al, ps), x = ent(al, xMin / passo, xMax / passo) * passo, v = qMul(q(p, 100), q(x));
      if (v.d !== 1 || v.n <= 0) return null;
      return par({ k: 'expr', t: p + '% de ' + textoDoNumero(x) }, fNum(v));
    };
  }

  // ------------------------------------------------------------------ problemas curtos

  /* No máximo 10 palavras, contexto genérico, nunca nome de aluno. */
  var PROBLEMAS = {
    times: { t: '{a} times com {b} jogadores. Quantos jogadores?', op: '×' },
    caixas: { t: '{a} caixas com {b} bombons. Quantos bombons?', op: '×' },
    gatos: { t: '{a} gatos. Quantas patas ao todo?', op: '×', b: 4 },
    aranhas: { t: '{a} aranhas. Quantas patas ao todo?', op: '×', b: 8 },
    figurinhas: { t: '{a} figurinhas divididas entre {b} amigos. Quantas para cada um?', op: '÷' },
    grupos: { t: '{a} alunos em grupos de {b}. Quantos grupos?', op: '÷' },
    bolinhas: { t: 'Tinha {a} bolinhas e ganhou {b}. Quantas tem agora?', op: '+' },
    escola: { t: 'Na escola, {a} meninas e {b} meninos. Quantas crianças?', op: '+' },
    balas: { t: 'Tinha {a} balas e comeu {b}. Quantas sobraram?', op: MENOS },
    onibus: { t: 'Um ônibus com {a} pessoas. Desceram {b}. Quantas ficaram?', op: MENOS }
  };
  function problema(nome, a, b) {
    var p = PROBLEMAS[nome];
    if (p.b !== undefined) b = p.b;
    var t = p.t.replace('{a}', textoDoNumero(a)).replace('{b}', textoDoNumero(b));
    var conta = textoDoNumero(a) + ' ' + p.op + ' ' + textoDoNumero(b);
    var v = valorDaConta(conta);
    if (!v || v.d !== 1 || v.n <= 0) return null;
    return par(fProb(t, conta), fNum(v), 'prob:' + nome);
  }
  function gProb(nome, aMin, aMax, bMin, bMax) {
    return function (al) {
      var a = ent(al, aMin, aMax), b = bMin === undefined ? 0 : ent(al, bMin, bMax);
      if (PROBLEMAS[nome].op === '÷') a = a * b;   // a divisão exata: o sorteado é o quociente
      if (PROBLEMAS[nome].op === MENOS && b >= a) return null;
      return problema(nome, a, b);
    };
  }

  // ------------------------------------------------------------------ frações

  function irredutiveis(dens, filtro) {
    var r = [];
    dens.forEach(function (d) { for (var n = 1; n < d; n++) if (mdc(n, d) === 1 && (!filtro || filtro(n, d))) r.push([n, d]); });
    return r;
  }
  function fracDec(lista) { return fixo(function () { return lista.map(function (x) { return par(fFrac(x[0], x[1]), fDec(q(x[0], x[1]))); }); }); }
  function fracPct(lista) { return lista.map(function (x) { return par(fFrac(x[0], x[1]), fPct(q(x[0], x[1]))); }); }
  function decPct(lista) { return lista.map(function (x) { return par(fDec(q(x[0], x[1])), fPct(q(x[0], x[1]))); }); }
  function eq(x) {
    return fixo(function () {
      var r = [];
      x[0].forEach(function (b) { x[1].forEach(function (k) { if (b[1] * k <= x[2]) r.push(par(fFrac(b[0], b[1]), fFrac(b[0] * k, b[1] * k))); }); });
      return r;
    });
  }
  /* A figura e a fração: a pizza e a barra se alternam pelo numerador. */
  function figuras(dens, tipos) {
    return fixo(function () {
      var r = [];
      dens.forEach(function (d) { for (var n = 1; n < d; n++) r.push(par(fFig(tipos[n % tipos.length], n, d), fFrac(n, d))); });
      return r;
    });
  }
  var CENTESIMOS_IMPARES = irredutiveis([100], function (n) { return n % 2 === 1; });
  var FD_1 = [[1, 2], [1, 4], [3, 4], [1, 10], [3, 10], [7, 10], [9, 10]];
  var FD_2 = irredutiveis([5]).concat(CENTESIMOS_IMPARES);
  var FD_3 = irredutiveis([20, 25, 8, 50]);
  var EQ_1 = [[[1, 2], [1, 3], [1, 4]], [2, 3], 12];
  var EQ_2 = [[[2, 3], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6]], [2, 3], 18];
  var EQ_3 = [[[3, 4], [2, 3], [3, 5], [4, 5], [5, 6], [3, 8], [5, 8], [7, 10]], [3, 4, 5], 50];

  // ------------------------------------------------------------------ medidas, volume, sólidos, relógio

  function medidas(lista) { return fixo(function () { return lista.map(function (x) { return par(fQtd(x[0]), fQtd(x[1])); }); }); }
  var TEMPO = {
    1: [['1 h', '60 min'], ['2 h', '120 min'], ['1 min', '60 s'], ['1 dia', '24 h'], ['3 h', '180 min'], ['4 h', '240 min']],
    2: [['2 min', '120 s'], ['5 h', '300 min'], ['2 dias', '48 h'], ['10 min', '600 s'], ['3 min', '180 s'], ['3 dias', '72 h']],
    3: [['1/2 h', '30 min'], ['meia hora', '30 min'], ['1,5 h', '90 min'], ['1/4 h', '15 min'], ['3/4 h', '45 min'], ['0,5 min', '30 s'], ['2,5 h', '150 min']],
    palavras: [['meia hora', '30 min']],
    6: [['1,25 h', '75 min'], ['2,5 min', '150 s'], ['1/3 h', '20 min'], ['0,75 h', '45 min'], ['1,5 dia', '36 h']]
  };
  var COMPRIMENTO = {
    1: [['1 m', '100 cm'], ['2 m', '200 cm'], ['1 cm', '10 mm'], ['3 m', '300 cm'], ['5 cm', '50 mm']],
    2: [['1 km', '1.000 m'], ['2 km', '2.000 m'], ['4 cm', '40 mm'], ['5 m', '500 cm'], ['7 m', '700 cm'], ['3 km', '3.000 m']],
    3: [['0,5 km', '500 m'], ['2,5 m', '250 cm'], ['1,5 m', '150 cm'], ['1,2 m', '120 cm'], ['3,2 cm', '32 mm'], ['1,25 m', '125 cm']],
    palavras: [['1,5 m', '150 cm'], ['0,5 m', '50 cm']],
    6: [['2,5 km', '2.500 m'], ['0,75 m', '75 cm'], ['1,05 m', '105 cm'], ['4,5 cm', '45 mm'], ['0,8 km', '800 m']]
  };
  var CAPACIDADE_E_MASSA = {
    1: [['1 kg', '1.000 g'], ['1 L', '1.000 mL'], ['2 kg', '2.000 g'], ['2 L', '2.000 mL'], ['3 kg', '3.000 g'], ['5 L', '5.000 mL']],
    2: [['4 kg', '4.000 g'], ['3 L', '3.000 mL'], ['10 L', '10.000 mL'], ['6 kg', '6.000 g'], ['8 L', '8.000 mL']],
    3: [['1/4 L', '250 mL'], ['1,5 kg', '1.500 g'], ['meio litro', '500 mL'], ['meio quilo', '500 g'], ['3/4 kg', '750 g'], ['1,2 L', '1.200 mL']],
    palavras: [['meio litro', '500 mL'], ['meio quilo', '500 g']],
    6: [['0,25 kg', '250 g'], ['1,75 L', '1.750 mL'], ['2,5 kg', '2.500 g'], ['0,6 L', '600 mL'], ['3/4 L', '750 mL']]
  };
  /* Os níveis de cada ano: o 4º fica no básico e no extenso, o 6º sobe um degrau. */
  function niveisDeMedida(t, ano) {
    if (ano === '04') return { 1: medidas(t[1]), 2: medidas(t[2]), 3: medidas(t.palavras) };
    if (ano === '06') return { 1: medidas(t[2]), 2: medidas(t[3]), 3: medidas(t[6]) };
    return { 1: medidas(t[1]), 2: medidas(t[2]), 3: medidas(t[3]) };
  }

  /* Os blocos de cubinhos com as arestas em ordem fixa (de 2 cubinhos para cima). */
  function blocos(filtro) {
    return fixo(function () {
      var r = [];
      for (var a = 1; a <= 5; a++) for (var b = a; b <= 5; b++) for (var c = b; c <= 5; c++) {
        var v = a * b * c;
        if (v >= 2 && filtro(a, b, c, v)) r.push(par(fCubos(c, a, b), fQtd(v + ' cubinhos')));
      }
      return r;
    });
  }
  function maior(a, b, c) { return Math.max(a, b, c); }
  function solidoNome(nomes) { return fixo(function () { return nomes.map(function (n) { return par(fSolido(n), fTexto(SOLIDOS[n].nome)); }); }); }
  function planNome(nomes) { return fixo(function () { return nomes.map(function (n) { return par(fPlan(n), fTexto(SOLIDOS[n].nome)); }); }); }
  function planSolido(nomes) { return fixo(function () { return nomes.map(function (n) { return par(fPlan(n), fSolido(n)); }); }); }
  function relogios(minutos) {
    return fixo(function () {
      var r = [];
      intervalo(1, 12).forEach(function (h) { minutos.forEach(function (m) { r.push(par(fRelogio(h, m), fHora(h, m))); }); });
      return r;
    });
  }
  function fracoesDeFigura(lista) {
    return fixo(function () { return lista.map(function (x) { return par(fFig(x[0], x[1], x[2]), fTexto(x[3])); }); });
  }

  // ------------------------------------------------------------------ as famílias

  var FAMILIAS = [], REGISTRO = {}, NIVEIS_DA = {};
  var NO = GRUPOS[0], FDP = GRUPOS[1], GM = GRUPOS[2], GEO = GRUPOS[3];
  function familia(def) {
    var f = {
      id: def.id, topico: def.topico, anos: def.anos.slice(), tema: def.tema, grupo: def.grupo,
      titulo: def.titulo, assunto: def.assunto, exemplo: def.exemplo,
      niveis: Object.keys(def.niveis).map(Number).sort()
    };
    /* Os pares candidatos de um nível: { a, b, chave, nivel, familia, ideia,
     * superficie }. `opcoes.tabuadas` vale para a família da tabuada. */
    f.gerar = function (aleatorio, nivel, opcoes) {
      return candidatos(f, aleatorio || gerador(0), nivel, opcoes || {}).map(function (c) {
        return { a: copiar(c.a), b: copiar(c.b), chave: c.chave, nivel: c.nivel, familia: c.familia, ideia: c.ideia, superficie: c.superficie };
      });
    };
    FAMILIAS.push(f); REGISTRO[f.id] = f; NIVEIS_DA[f.id] = def.niveis;
  }

  // 3º e 4º ano (e o 5º, que ainda revê a tabuada)
  /* A tabuada: sem escolha, o nível 1 é a do 2, 3, 4, 5 e 10; o 2, a do 6 ao
   * 9; o 3, a divisão de todas. Com `tabuadas` (de 2 a 10), os níveis 1 e 2
   * são a multiplicação das escolhidas (no 2, a escolhida vem em segundo) e
   * o 3, a divisão delas. */
  function niveisDaTabuada(nivel, opcoes) {
    var t = opcoes.tabuadas;
    if (t && t.length) {
      if (nivel === 1) return tabuada(t, intervalo(1, 10));
      if (nivel === 2) return tabuada(intervalo(1, 10), t);
      return tabuada(t, intervalo(1, 10), true).filter(function (p) { return p.a.t.indexOf('÷') > 0; });
    }
    if (nivel === 1) return tabuada([2, 3, 4, 5, 10], intervalo(1, 10));
    if (nivel === 2) return tabuada([6, 7, 8, 9], intervalo(1, 10));
    return tabuada(TABUADAS, intervalo(1, 10), true).filter(function (p) { return p.a.t.indexOf('÷') > 0; });
  }
  familia({ id: 'tabuada', topico: 'MAT03-04', anos: ['03', '04', '05'], tema: 'Tabuada', grupo: NO, titulo: 'Tabuada: conta e resultado', assunto: 'tabuada', exemplo: '7 × 8 e 56',
    niveis: { 1: fixo(function (al, op) { return niveisDaTabuada(1, op); }), 2: fixo(function (al, op) { return niveisDaTabuada(2, op); }),
      3: fixo(function (al, op) { return niveisDaTabuada(3, op); }) } });
  familia({ id: 'adicao_3', topico: 'MAT03-02', anos: ['03'], tema: 'Adição', grupo: NO, titulo: 'Adição: conta e resultado', assunto: 'adição', exemplo: '34 + 25 e 59',
    niveis: { 1: function (al) { return sortear(al, 24, gSoma(10, 89, 10, 89, false, 99)); }, 2: function (al) { return sortear(al, 24, gSoma(10, 89, 10, 89, true, 99)); },
      3: function (al) { return sortear(al, 24, gSoma(100, 899, 10, 899, true, 999)); } } });
  familia({ id: 'subtracao_3', topico: 'MAT03-03', anos: ['03'], tema: 'Subtração', grupo: NO, titulo: 'Subtração: conta e resultado', assunto: 'subtração', exemplo: '58 ' + MENOS + ' 23 e 35',
    niveis: { 1: function (al) { return sortear(al, 24, gSub(20, 99, 10, 89, false)); }, 2: function (al) { return sortear(al, 24, gSub(20, 99, 10, 89, true)); },
      3: function (al) { return sortear(al, 24, gSub(100, 999, 10, 899, true)); } } });
  familia({ id: 'relogio_3', topico: 'MAT03-11', anos: ['03'], tema: 'Relógio', grupo: GM, titulo: 'Relógio de ponteiros e hora digital', assunto: 'relógio', exemplo: 'relógio marcando 3:00 e 3:00',
    niveis: { 1: relogios([0]), 2: relogios([30]), 3: relogios([15, 45]) } });
  familia({ id: 'metade_3', topico: 'MAT03-06', anos: ['03'], tema: 'Metade, terço e quarto', grupo: FDP, titulo: 'Metade, terço e quarto em figuras', assunto: 'metade, terço e quarto',
    exemplo: 'pizza com 1 de 2 partes pintadas e Metade',
    niveis: {
      1: fracoesDeFigura([['pizza', 1, 2, 'Metade'], ['pizza', 1, 3, 'Um terço'], ['pizza', 1, 4, 'Um quarto']]),
      2: fracoesDeFigura([['barra', 1, 2, 'Metade'], ['barra', 1, 3, 'Um terço'], ['barra', 1, 4, 'Um quarto'], ['pizza', 3, 4, 'Três quartos'], ['pizza', 2, 3, 'Dois terços']]),
      3: fracoesDeFigura([['pizza', 2, 4, 'Metade'], ['barra', 2, 4, 'Metade'], ['pizza', 4, 8, 'Metade'], ['barra', 2, 8, 'Um quarto'], ['pizza', 2, 6, 'Um terço'],
        ['barra', 4, 6, 'Dois terços'], ['pizza', 6, 8, 'Três quartos']])
    } });
  familia({ id: 'multiplicacao_4', topico: 'MAT04-03', anos: ['04'], tema: 'Multiplicação', grupo: NO, titulo: 'Multiplicação: conta e resultado', assunto: 'multiplicação', exemplo: '23 × 4 e 92',
    niveis: { 1: fixo(function () { return tabuada([6, 7, 8, 9], intervalo(2, 10)); }), 2: function (al) { return sortear(al, 24, gMul(11, 49, 2, 5)); },
      3: function (al) { return sortear(al, 24, gMul(11, 19, 11, 15)); } } });
  familia({ id: 'divisao_4', topico: 'MAT04-04', anos: ['04'], tema: 'Divisão', grupo: NO, titulo: 'Divisão exata: conta e resultado', assunto: 'divisão', exemplo: '56 ÷ 8 e 7',
    niveis: { 1: fixo(function () { var r = []; intervalo(2, 9).forEach(function (a) { intervalo(2, 9).forEach(function (b) { r.push(fatoDiv(a, b)); }); }); return r; }),
      2: function (al) { return sortear(al, 24, gDiv(2, 9, 11, 30, 99)); }, 3: function (al) { return sortear(al, 24, gDiv(2, 9, 21, 99, 500)); } } });
  familia({ id: 'equivalentes_4', topico: 'MAT04-05', anos: ['04'], tema: 'Frações equivalentes', grupo: FDP, titulo: 'Frações equivalentes', assunto: 'frações equivalentes', exemplo: '1/2 e 2/4',
    niveis: { 1: eq([[[1, 2], [1, 3], [1, 4]], [2, 3, 4], 16]), 2: eq([[[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5]], [3, 4], 20]), 3: eq(EQ_2) } });
  familia({ id: 'fracao_decimal_4', topico: 'MAT04-06', anos: ['04'], tema: 'Fração e decimal', grupo: FDP, titulo: 'Fração e decimal', assunto: 'frações e decimais', exemplo: '1/10 e 0,1',
    niveis: { 1: fracDec([[1, 2], [1, 10], [3, 10], [7, 10], [9, 10]]), 2: fracDec([[1, 4], [3, 4]].concat(CENTESIMOS_IMPARES.filter(function (x) { return x[0] < 50; }))),
      3: fracDec(irredutiveis([5])) } });

  // as medidas do 4º, 5º e 6º ano, em três temas
  [['04', 'MAT04-10'], ['05', 'MAT05-10'], ['06', 'MAT06-17']].forEach(function (x) {
    var ano = x[0], n = Number(ano);
    familia({ id: 'tempo_' + n, topico: x[1], anos: [ano], tema: 'Medidas: tempo', grupo: GM, titulo: 'Medidas de tempo equivalentes', assunto: 'medidas de tempo', exemplo: '1 h e 60 min',
      niveis: niveisDeMedida(TEMPO, ano) });
    familia({ id: 'comprimento_' + n, topico: x[1], anos: [ano], tema: 'Medidas: comprimento', grupo: GM, titulo: 'Medidas de comprimento equivalentes', assunto: 'medidas de comprimento',
      exemplo: '1 m e 100 cm', niveis: niveisDeMedida(COMPRIMENTO, ano) });
    familia({ id: 'capacidade_massa_' + n, topico: x[1], anos: [ano], tema: 'Medidas: capacidade e massa', grupo: GM, titulo: 'Medidas de capacidade e de massa equivalentes',
      assunto: 'medidas de capacidade e massa', exemplo: '1 L e 1.000 mL', niveis: niveisDeMedida(CAPACIDADE_E_MASSA, ano) });
  });

  // 5º ano (o mais rico)
  familia({ id: 'fracao_decimal_5', topico: 'MAT05-04', anos: ['05'], tema: 'Fração e decimal', grupo: FDP, titulo: 'Fração e decimal', assunto: 'frações e decimais', exemplo: '1/2 e 0,5',
    niveis: { 1: fracDec(FD_1), 2: fracDec(FD_2), 3: fracDec(FD_3) } });
  familia({ id: 'porcentagem_5', topico: 'MAT05-06', anos: ['05'], tema: 'Porcentagem', grupo: FDP, titulo: 'Fração ou decimal e porcentagem', assunto: 'porcentagem', exemplo: '1/2 e 50%',
    niveis: {
      1: fixo(function () { var l = [[1, 2], [1, 4], [3, 4], [1, 10]]; return fracPct(l).concat(decPct(l)); }),
      2: fixo(function () { return decPct(intervalo(1, 9).map(function (n) { return [n, 10]; })).concat(decPct([[1, 4], [3, 4]])).concat(fracPct([[3, 10], [7, 10], [9, 10], [1, 5]])); }),
      // no nível 3, nada de atalho de superfície: 3/5 e 60%, 7/20 e 35%, 1/8 e 12,5%
      3: fixo(function () { return fracPct([[2, 5], [3, 5], [4, 5]].concat(irredutiveis([20, 25, 8]))); })
    } });
  familia({ id: 'equivalentes_5', topico: 'MAT05-03', anos: ['05'], tema: 'Frações equivalentes', grupo: FDP, titulo: 'Frações equivalentes', assunto: 'frações equivalentes', exemplo: '1/2 e 2/4',
    niveis: { 1: eq(EQ_1), 2: eq(EQ_2), 3: eq(EQ_3) } });
  familia({ id: 'figura_fracao_5', topico: 'MAT05-03', anos: ['05'], tema: 'Fração de figura', grupo: FDP, titulo: 'Figura e fração', assunto: 'frações em figuras',
    exemplo: 'pizza com 1 de 4 partes pintadas e 1/4',
    niveis: { 1: figuras([2, 3, 4], ['pizza']), 2: figuras([5, 6, 8], ['pizza', 'barra']), 3: figuras([8, 10, 12], ['barra']) } });
  var CONTAS_5 = {
    1: fixo(function () { return tabuada(intervalo(3, 9), intervalo(3, 9), true); }),
    2: function (al) { return sortear(al, 30, misto([gMul(12, 49, 3, 9), gSoma(100, 899, 100, 899, true, 999), gSub(200, 999, 100, 899, true), gDiv(3, 9, 11, 30)])); },
    3: function (al) { return sortear(al, 30, misto([gDiv(11, 15, 6, 15), gMul(12, 25, 11, 15), gMenosDeMil, gSoma(1000, 8999, 100, 999, true, 9999)])); }
  };
  familia({ id: 'contas_5', topico: 'MAT05-02', anos: ['05'], tema: 'Contas', grupo: NO, titulo: 'Conta e resultado', assunto: 'contas', exemplo: '144 ÷ 12 e 12', niveis: CONTAS_5 });
  familia({ id: 'problemas_5', topico: 'MAT05-02', anos: ['05'], tema: 'Problemas', grupo: NO, titulo: 'Problema curto e resultado', assunto: 'problemas',
    exemplo: '4 times com 11 jogadores. Quantos jogadores? e 44',
    niveis: {
      1: function (al) { return sortear(al, 20, misto([gProb('times', 2, 4, 5, 11), gProb('gatos', 2, 9), gProb('bolinhas', 10, 30, 2, 9), gProb('balas', 10, 30, 2, 9)])); },
      2: function (al) {
        return sortear(al, 24, misto([gProb('caixas', 3, 9, 6, 12), gProb('aranhas', 2, 9), gProb('figurinhas', 3, 12, 2, 6), gProb('grupos', 3, 8, 2, 6),
          gProb('escola', 10, 60, 10, 60), gProb('onibus', 20, 60, 5, 19)]));
      },
      3: function (al) {
        return sortear(al, 24, misto([gProb('caixas', 12, 25, 6, 12), gProb('figurinhas', 12, 40, 3, 8), gProb('bolinhas', 100, 500, 50, 300),
          gProb('onibus', 30, 90, 11, 29), gProb('escola', 100, 400, 100, 400)]));
      }
    } });
  familia({ id: 'volume_5', topico: 'MAT05-09', anos: ['05'], tema: 'Volume', grupo: GM, titulo: 'Volume em cubinhos', assunto: 'volume', exemplo: 'bloco de 2 × 2 × 2 cubinhos e 8 cubinhos',
    niveis: { 1: blocos(function (a, b, c, v) { return maior(a, b, c) <= 3 && v <= 8; }), 2: blocos(function (a, b, c, v) { return maior(a, b, c) <= 3 && v > 8; }),
      3: blocos(function (a, b, c) { return maior(a, b, c) === 4; }) } });
  familia({ id: 'solidos_5', topico: 'MAT05-08', anos: ['05'], tema: 'Sólidos', grupo: GEO, titulo: 'Sólido e nome', assunto: 'sólidos', exemplo: 'desenho do cubo e Cubo',
    niveis: { 1: solidoNome(['cubo', 'esfera', 'cilindro', 'cone']), 2: solidoNome(['bloco', 'piramide', 'prisma']) } });
  familia({ id: 'planificacoes_5', topico: 'MAT05-08', anos: ['05'], tema: 'Planificações', grupo: GEO, titulo: 'Sólido e planificação', assunto: 'planificações',
    exemplo: 'planificação do cubo e desenho do cubo',
    niveis: { 2: planNome(['cubo', 'cilindro', 'cone', 'piramide']), 3: planSolido(PLANIFICAVEIS) } });

  // 6º ano
  familia({ id: 'contas_6', topico: 'MAT06-02', anos: ['06'], tema: 'Contas', grupo: NO, titulo: 'Conta e resultado', assunto: 'contas', exemplo: '7.845 + 4.500 e 12.345',
    niveis: { 1: CONTAS_5[2], 2: CONTAS_5[3],
      3: function (al) { return sortear(al, 30, misto([gMul(21, 99, 21, 99), gDiv(12, 25, 21, 99), gSoma(1000, 9999, 1000, 9999, true, 19998), gSub(10000, 19999, 1000, 9999, true)])); } } });
  familia({ id: 'equivalentes_6', topico: 'MAT06-05', anos: ['06'], tema: 'Frações equivalentes', grupo: FDP, titulo: 'Frações equivalentes', assunto: 'frações equivalentes', exemplo: '3/4 e 9/12',
    niveis: { 1: eq(EQ_2), 2: eq(EQ_3), 3: eq([[[2, 7], [3, 7], [4, 9], [5, 9], [5, 12], [7, 12]], [2, 3, 4, 5], 60]) } });
  familia({ id: 'fracao_decimal_6', topico: 'MAT06-07', anos: ['06'], tema: 'Fração e decimal', grupo: FDP, titulo: 'Fração e decimal', assunto: 'frações e decimais', exemplo: '7/20 e 0,35',
    niveis: { 1: fracDec(FD_2), 2: fracDec(FD_3), 3: fracDec(irredutiveis([16, 40, 125])) } });
  familia({ id: 'porcentagem_6', topico: 'MAT06-08', anos: ['06'], tema: 'Porcentagem', grupo: FDP, titulo: 'Porcentagem de uma quantidade', assunto: 'porcentagem', exemplo: '25% de 80 e 20',
    niveis: { 1: function (al) { return sortear(al, 24, gPorcentoDe([10, 50], 20, 200, 10)); }, 2: function (al) { return sortear(al, 24, gPorcentoDe([20, 25, 75], 20, 400, 20)); },
      3: function (al) { return sortear(al, 24, gPorcentoDe([5, 15, 30, 40, 60], 20, 400, 20)); } } });
  familia({ id: 'volume_6', topico: 'MAT06-12', anos: ['06'], tema: 'Volume', grupo: GM, titulo: 'Volume em cubinhos', assunto: 'volume', exemplo: 'bloco de 3 × 2 × 4 cubinhos e 24 cubinhos',
    niveis: { 1: blocos(function (a, b, c) { return maior(a, b, c) <= 3; }), 2: blocos(function (a, b, c) { return maior(a, b, c) === 4; }),
      3: blocos(function (a, b, c) { return maior(a, b, c) === 5; }) } });
  familia({ id: 'solidos_6', topico: 'MAT06-16', anos: ['06'], tema: 'Sólidos', grupo: GEO, titulo: 'Sólidos, nomes e planificações', assunto: 'sólidos', exemplo: 'planificação do cone e Cone',
    niveis: { 1: solidoNome(Object.keys(SOLIDOS)), 2: planNome(PLANIFICAVEIS), 3: planSolido(PLANIFICAVEIS) } });

  /* Os títulos dos tópicos usados, iguais aos do banco (a prova confere). */
  var TITULOS_DOS_TOPICOS = {
    'MAT03-02': 'Adição com reagrupamento', 'MAT03-03': 'Subtração com reagrupamento', 'MAT03-04': 'Multiplicação: a ideia e a tabuada',
    'MAT03-06': 'Metade, terço e quarto', 'MAT03-11': 'Relógio e calendário',
    'MAT04-03': 'Multiplicação por dois algarismos', 'MAT04-04': 'Divisão com resto', 'MAT04-05': 'Frações: comparar e encontrar equivalentes',
    'MAT04-06': 'Números decimais com dinheiro e medidas', 'MAT04-10': 'Unidades de medida e transformações',
    'MAT05-02': 'As quatro operações com naturais', 'MAT05-03': 'Frações com o mesmo denominador', 'MAT05-04': 'Frações e decimais: a mesma ideia',
    'MAT05-06': 'Porcentagem: primeiros passos', 'MAT05-08': 'Sólidos e suas planificações', 'MAT05-09': 'Perímetro, área e volume',
    'MAT05-10': 'Transformando unidades de medida',
    'MAT06-02': 'Operações com números naturais', 'MAT06-05': 'Frações: o que são e como comparar', 'MAT06-07': 'Números decimais e suas operações',
    'MAT06-08': 'Porcentagem no dia a dia', 'MAT06-12': 'Volume e unidades de medida', 'MAT06-16': 'Figuras não planas: poliedros, corpos redondos e planificações',
    'MAT06-17': 'Grandezas e medidas: comprimento, massa, tempo e temperatura'
  };

  function normalizarAno(ano) {
    var m = /(\d+)/.exec(String(ano === undefined || ano === null ? '' : ano));
    if (!m) return null;
    var n = Number(m[1]);
    return n >= 1 && n <= 9 ? '0' + n : null;
  }
  /* As famílias de um ano: o filtro padrão da tela, que nunca bloqueia. */
  function familiasDoAno(ano) { var a = normalizarAno(ano); return FAMILIAS.filter(function (f) { return f.anos.indexOf(a) >= 0; }); }

  // ------------------------------------------------------------------ os candidatos preparados

  /* O candidato com o que a escolha precisa: válido ou não, e as fichas
   * (ideia, faces, textos e leituras). Dois candidatos que dividem uma ficha
   * não cabem no mesmo tabuleiro. */
  function preparar(p, nivel, familiaId) {
    var ka = chaveDaFace(p.a), kb = chaveDaFace(p.b);
    var c = {
      a: p.a, b: p.b, chave: ka, nivel: nivel, familia: familiaId, ideia: p.ideia || ka, superficie: superficie(p.a, p.b),
      prob: (p.a.k === 'prob') + (p.b.k === 'prob')
    };
    c.valido = !!ka && ka === kb && facesDiferentes(p.a, p.b) && !(nivel === 3 && c.superficie);
    if (!c.valido) return c;
    var fichas = ['i:' + c.ideia, 's:' + assinatura(p.a), 's:' + assinatura(p.b)];
    [textoDaFace(p.a), textoDaFace(p.b)].forEach(function (t) { if (t !== null) fichas.push('t:' + t); });
    leiturasDaFace(p.a).concat(leiturasDaFace(p.b)).forEach(function (l) { if (fichas.indexOf('r:' + l) < 0) fichas.push('r:' + l); });
    var ma = marcasDaFace(p.a), mb = marcasDaFace(p.b), marcas = [], conflitos = [];
    ma.tem.concat(mb.tem).forEach(function (t) { if (marcas.indexOf('tem:' + t) < 0) marcas.push('tem:' + t); if (conflitos.indexOf('evita:' + t) < 0) conflitos.push('evita:' + t); });
    ma.evita.concat(mb.evita).forEach(function (t) { if (marcas.indexOf('evita:' + t) < 0) marcas.push('evita:' + t); if (conflitos.indexOf('tem:' + t) < 0) conflitos.push('tem:' + t); });
    c.fichas = fichas; c.marcas = marcas; c.conflitos = conflitos;
    return c;
  }
  var GUARDADOS = {};
  function candidatos(f, al, nivel, opcoes) {
    var fazer = NIVEIS_DA[f.id][nivel];
    if (!fazer) return [];
    var chave = f.id + '|' + nivel + '|' + (f.id === 'tabuada' && opcoes.tabuadas ? opcoes.tabuadas.join(',') : '');
    if (fazer.fixo && GUARDADOS[chave]) return GUARDADOS[chave];
    var lista = fazer(al, opcoes).map(function (p) { return preparar(p, nivel, f.id); });
    if (fazer.fixo) GUARDADOS[chave] = lista;
    return lista;
  }

  // ------------------------------------------------------------------ o tabuleiro

  function familiasDoPedido(p) {
    if (p.familias && p.familias.length) {
      return p.familias.map(function (id) {
        if (!REGISTRO[id]) throw erroDeJogada('familia_desconhecida', 'família desconhecida: ' + id);
        return REGISTRO[id];
      });
    }
    if (p.topicos && p.topicos.length) return FAMILIAS.filter(function (f) { return p.topicos.indexOf(f.topico) >= 0; });
    if (p.ano) return familiasDoAno(p.ano);
    return [];
  }
  function lerTabuadas(t) {
    if (t === undefined || t === null) return null;
    if (!Array.isArray(t) || !t.length || !t.every(function (x) { return inteiro(x, 2, 10); })) throw erroDeJogada('tabuadas', 'as tabuadas vão de 2 a 10');
    return t.filter(function (x, i) { return t.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
  }
  /* A fila de uma família: os candidatos válidos de cada nível embaralhados,
   * os níveis intercalados a partir de um sorteado (para o nível alto aparecer). */
  function filaDaFamilia(f, al, nivelMax, opcoes) {
    var porNivel = f.niveis.filter(function (n) { return n <= nivelMax; }).map(function (n) {
      return embaralhar(candidatos(f, al, n, opcoes).filter(function (c) { return c.valido; }), al);
    });
    var fila = [], inicio = porNivel.length ? Math.floor(al() * porNivel.length) : 0, resta = true;
    for (var i = 0; resta; i++) {
      resta = false;
      for (var j = 0; j < porNivel.length; j++) {
        var l = porNivel[(inicio + j) % porNivel.length];
        if (i < l.length) { fila.push(l[i]); resta = true; }
      }
    }
    return fila;
  }
  function cabe(c, usado, probs) {
    if (c.prob && probs + c.prob > MAX_CARTAS_DE_PROBLEMA) return false;
    for (var i = 0; i < c.fichas.length; i++) if (usado[c.fichas[i]]) return false;
    for (var k = 0; k < c.conflitos.length; k++) if (usado[c.conflitos[k]]) return false;
    return true;
  }
  /* A escolha em voltas: em cada volta, cada família põe no máximo um par (é
   * o que equilibra os temas escolhidos). */
  function escolherEmVoltas(filas, n, al) {
    var ordem = embaralhar(filas.map(function (f, i) { return i; }), al);
    var usado = {}, probs = 0, ponteiro = filas.map(function () { return 0; }), sel = [], andou = true;
    while (sel.length < n && andou) {
      andou = false;
      for (var oi = 0; oi < ordem.length && sel.length < n; oi++) {
        var fi = ordem[oi], fila = filas[fi];
        while (ponteiro[fi] < fila.length) {
          var c = fila[ponteiro[fi]++];
          if (!cabe(c, usado, probs)) continue;
          c.fichas.concat(c.marcas).forEach(function (t) { usado[t] = 1; });
          probs += c.prob; sel.push(c); andou = true;
          break;
        }
      }
    }
    return sel;
  }
  var LIMITE_DA_BUSCA = 400000;
  /* A busca exata (quando as voltas não bastam): o maior conjunto de pares
   * sem ficha em comum, até `alvo`. Uma chave por vez (duas cartas da mesma
   * chave nunca cabem juntas). Devolve { pares, exata }. */
  function buscarConjunto(lista, alvo, ordenar) {
    var porChave = {}, ordem = [];
    lista.forEach(function (c) {
      if (!c.valido) return;
      if (!porChave[c.chave]) { porChave[c.chave] = []; ordem.push(c.chave); }
      porChave[c.chave].push(c);
    });
    // dentro de uma chave, fica só quem não é dominado: as fichas que importam
    // são as que outra chave também tem; quem tem as mesmas (ou mais) não ajuda
    var donos = {};
    ordem.forEach(function (k) { porChave[k].forEach(function (c) { c.fichas.forEach(function (t) { (donos[t] = donos[t] || {})[k] = 1; }); }); });
    var classes = ordem.map(function (k) {
      var l = porChave[k].map(function (c) {
        return { c: c, ext: c.fichas.filter(function (t) { return Object.keys(donos[t]).length > 1; }) };
      });
      return l.filter(function (x, i) {
        return !l.some(function (y, j) {
          if (j === i || y.c.prob > x.c.prob || y.ext.length > x.ext.length) return false;
          if (!y.ext.every(function (t) { return x.ext.indexOf(t) >= 0; })) return false;
          return y.ext.length < x.ext.length || y.c.prob < x.c.prob || j < i;   // empate: fica o primeiro
        });
      }).map(function (x) { return x.c; });
    });
    if (ordenar) classes.sort(function (a, b) { return a.length - b.length; });
    var K = classes.length, usado = {}, probs = 0, atual = [], melhor = [], nos = 0, cortou = false;
    function livre(c) { return cabe(c, usado, probs); }
    function marcar(c, d) { c.fichas.concat(c.marcas).forEach(function (t) { usado[t] = (usado[t] || 0) + d; if (!usado[t]) delete usado[t]; }); probs += d * c.prob; }
    /* O teto do que ainda cabe: as chaves com algum candidato livre, e as
     * que só têm problema contam até o limite de cartas de problema. */
    function cabem(desde) {
      var n = 0, soProblema = 0;
      for (var i = desde; i < K; i++) {
        var semProb = false, comProb = false;
        for (var j = 0; j < classes[i].length && !semProb; j++) {
          if (!livre(classes[i][j])) continue;
          if (classes[i][j].prob) comProb = true; else semProb = true;
        }
        if (semProb) n++; else if (comProb) soProblema++;
      }
      return n + Math.min(soProblema, MAX_CARTAS_DE_PROBLEMA - probs);
    }
    function ir(ci) {
      if (atual.length > melhor.length) melhor = atual.slice();
      if (melhor.length >= alvo || ci >= K) return;
      if (++nos > LIMITE_DA_BUSCA) { cortou = true; return; }
      if (atual.length + cabem(ci) <= melhor.length) return;
      var cl = classes[ci];
      for (var j = 0; j < cl.length; j++) {
        if (!livre(cl[j])) continue;
        marcar(cl[j], 1); atual.push(cl[j]);
        ir(ci + 1);
        atual.pop(); marcar(cl[j], -1);
        if (melhor.length >= alvo || cortou) return;
      }
      ir(ci + 1);
    }
    ir(0);
    return { pares: melhor, exata: !cortou };
  }
  var TENTATIVAS_DE_MONTAR = 8;
  function lerPedido(pedido) {
    var nivelMax = pedido.nivelMax === undefined ? CONFIG_PADRAO.nivelMax : pedido.nivelMax;
    if (NIVEIS.indexOf(nivelMax) < 0) throw erroDeJogada('nivel', 'o nível vai de 1 a 3');
    var fams = familiasDoPedido(pedido);
    if (!fams.length) throw erroDeJogada('sem_familias', 'nenhuma família de pares para o pedido');
    return { nivelMax: nivelMax, familias: fams, opcoes: { tabuadas: lerTabuadas(pedido.tabuadas) } };
  }
  /* O tabuleiro: { familias | topicos | ano, tabuadas, pares, nivelMax,
   * semente }. Qualquer subconjunto de famílias, de qualquer ano. É
   * determinístico para a mesma semente. Sem pares válidos suficientes,
   * lança 'poucos_pares' (com `achados` e `pedidos`), nunca um tabuleiro menor. */
  function montarTabuleiro(pedido) { return montar(pedido, false); }
  /* O tabuleiro feito só da composição que provou a capacidade (para a prova
   * conferir que a reserva é válida). */
  function testemunho(pedido) { return montar(pedido, true); }
  function montar(pedido, soTestemunho) {
    pedido = pedido || {};
    var n = pedido.pares === undefined ? CONFIG_PADRAO.pares : pedido.pares;
    if (!inteiro(n, PISO_DE_PARES, TETO_DE_PARES)) throw erroDeJogada('tamanho', 'o número de pares vai de ' + PISO_DE_PARES + ' a ' + TETO_DE_PARES);
    var p = lerPedido(pedido);
    var al = gerador(pedido.semente), melhor = [], filas = null;
    // acima da capacidade da seleção, o erro sai já (sem montar nada)
    var cap = capacidadeDoPedido(p);
    if (n > cap) throw Object.assign(erroDeJogada('poucos_pares', 'só cabem ' + cap + ' pares sem ambiguidade, e foram pedidos ' + n), { achados: cap, pedidos: n });
    var todasAsFilas = [];
    // entre as tentativas, vale a mais longa e, no empate, a que tem mais temas (a marca de
    // mão única, como cubinhos e cubo, pode tirar um tema da mesa se a primeira volta azarar)
    var temas = function (sel) { var v = {}; sel.forEach(function (c) { v[c.familia] = 1; }); return Object.keys(v).length; };
    var melhorTemas = 0, temasPossiveis = 0;
    for (var t = 0; !soTestemunho && t < TENTATIVAS_DE_MONTAR && (melhor.length < n || melhorTemas < temasPossiveis); t++) {
      filas = p.familias.map(function (f) { return filaDaFamilia(f, al, p.nivelMax, p.opcoes); });
      todasAsFilas = todasAsFilas.concat(filas);
      temasPossiveis = Math.min(n, filas.filter(function (fila) { return fila.length > 0; }).length);
      var sel = escolherEmVoltas(filas, n, al), st = temas(sel);
      if (sel.length > melhor.length || (sel.length === melhor.length && st > melhorTemas)) { melhor = sel; melhorTemas = st; }
    }
    if (!soTestemunho && melhor.length < n) {
      // as voltas não bastaram: a busca exata sobre os candidatos de TODAS as
      // tentativas (a última sozinha pode ter sorteado só problemas cujos
      // números do enunciado batem com outra carta), famílias intercaladas
      var intercalada = [], resta = true;
      for (var i = 0; resta; i++) {
        resta = false;
        todasAsFilas.forEach(function (fila) { if (i < fila.length) { intercalada.push(fila[i]); resta = true; } });
      }
      var achou = buscarConjunto(intercalada, n);
      if (achou.pares.length > melhor.length) melhor = achou.pares;
    }
    // o sorteio não fechou: a reserva (a composição que provou a capacidade anunciada)
    var reserva = TESTEMUNHOS[chaveDoPedido(p)] || [];
    if (melhor.length < n && reserva.length >= n) melhor = soTestemunho ? reserva.slice(0, n) : embaralhar(reserva.slice(), al).slice(0, n);
    if (melhor.length < n) {
      throw Object.assign(erroDeJogada('poucos_pares', 'só cabem ' + melhor.length + ' pares sem ambiguidade, e foram pedidos ' + n), { achados: melhor.length, pedidos: n });
    }
    var cartas = [];
    melhor.forEach(function (c, i) {
      var f = REGISTRO[c.familia];
      [c.a, c.b].forEach(function (face) {
        cartas.push({ par: 'p' + (i + 1), face: copiar(face), familia: c.familia, topico: f.topico, nivel: c.nivel, superficie: c.superficie });
      });
    });
    cartas = embaralhar(cartas, al).map(function (c, i) {
      return { id: 'c' + (i + 1), par: c.par, face: c.face, familia: c.familia, topico: c.topico, nivel: c.nivel, superficie: c.superficie };
    });
    var porFamilia = pedido.familias && pedido.familias.length;
    var tab = {
      versao: VERSAO, jogo: 'memoria', semente: pedido.semente === undefined ? null : pedido.semente,
      pedido: {
        topicos: porFamilia ? null : (pedido.topicos && pedido.topicos.length ? pedido.topicos.slice() : null),
        familias: porFamilia ? pedido.familias.slice() : null,
        ano: normalizarAno(pedido.ano), tabuadas: p.opcoes.tabuadas, pares: n, nivelMax: p.nivelMax
      },
      cartas: cartas
    };
    var problemas = conferirTabuleiro(tab);
    if (problemas.length) throw Object.assign(erroDeJogada('tabuleiro_invalido', 'o tabuleiro montado não passou: ' + problemas[0].texto), { problemas: problemas });
    return tab;
  }

  /* Quantos pares distintos e sem ambiguidade a seleção comporta (até 12),
   * para a tela avisar antes ("com só Sólidos cabem no máximo 7 pares").
   * selecao: { familias | topicos | ano, tabuadas, nivelMax }. */
  function capacidade(selecao, nivelMax) {
    selecao = Object.assign({}, selecao || {});
    if (nivelMax !== undefined) selecao.nivelMax = nivelMax;
    return capacidadeDoPedido(lerPedido(selecao));
  }
  var CAPACIDADES = {};
  /* A conta é uma por seleção (guardada): os candidatos de uma semente fixa,
   * as voltas e, se elas não chegarem a 12, a busca exata. */
  function capacidadeDoPedido(p) {
    var chave = chaveDoPedido(p);
    if (CAPACIDADES[chave] !== undefined) return CAPACIDADES[chave];
    var al = gerador('capacidade');
    var filas = p.familias.map(function (f) { return filaDaFamilia(f, al, p.nivelMax, p.opcoes); });
    var todos = [];
    filas.forEach(function (fila) { todos = todos.concat(fila); });
    var cap = TETO_DE_PARES, testemunho = escolherEmVoltas(filas, TETO_DE_PARES, al);
    if (testemunho.length < TETO_DE_PARES) {
      var busca = buscarConjunto(todos, TETO_DE_PARES, true);
      cap = busca.pares.length;
      if (busca.pares.length > testemunho.length) testemunho = busca.pares;
      if (!busca.exata) BUSCAS_CORTADAS.push(chave);   // a busca bateu no limite: a capacidade seria só um piso
    }
    // a composição que provou a capacidade: um conjunto válido, e todo subconjunto dele também é
    TESTEMUNHOS[chave] = testemunho;
    CAPACIDADES[chave] = cap;
    return cap;
  }
  var BUSCAS_CORTADAS = [], TESTEMUNHOS = {};
  function chaveDoPedido(p) { return p.familias.map(function (f) { return f.id; }).sort().join(',') + '|' + p.nivelMax + '|' + (p.opcoes.tabuadas || []).join(','); }

  /* A conferência do tabuleiro: a lista de problemas, vazia se ele vale.
   * Cada problema: { codigo, texto, cartas: [ids] }. A chave sai da FACE. */
  function conferirTabuleiro(tab) {
    var ps = [];
    function problema(codigo, texto, cartas) { ps.push({ codigo: codigo, texto: texto, cartas: cartas || [] }); }
    if (!tab || typeof tab !== 'object' || !Array.isArray(tab.cartas)) { problema('formato', 'o tabuleiro não tem a lista de cartas'); return ps; }
    var cartas = tab.cartas, pedido = tab.pedido && typeof tab.pedido === 'object' ? tab.pedido : {};
    var ids = {};
    cartas.forEach(function (c, i) {
      if (!c || typeof c.id !== 'string' || !c.id) problema('sem_id', 'a carta ' + (i + 1) + ' não tem id');
      else if (ids[c.id]) problema('id_repetido', 'o id ' + c.id + ' aparece em duas cartas', [c.id]);
      else ids[c.id] = 1;
    });
    var nome = function (i) { return cartas[i] && cartas[i].id ? cartas[i].id : '#' + (i + 1); };
    if (pedido.pares !== undefined && cartas.length !== 2 * pedido.pares) problema('numero_de_cartas', 'pedido de ' + pedido.pares + ' pares, mas há ' + cartas.length + ' cartas');
    else if (cartas.length % 2) problema('numero_de_cartas', 'o número de cartas é ímpar');
    if (!cartas.length) problema('numero_de_cartas', 'o tabuleiro está vazio');
    // a chave e as leituras de cada carta
    var porChave = {}, info = cartas.map(function (c, i) {
      var f = c && c.face, k = chaveDaFace(f);
      if (!k) { problema('sem_chave', 'a face da carta ' + nome(i) + ' não se lê', [nome(i)]); return null; }
      (porChave[k] = porChave[k] || []).push(i);
      return { k: k, leituras: leiturasDaFace(f), marcas: marcasDaFace(f), assin: assinatura(f), texto: textoDaFace(f) };
    });
    Object.keys(porChave).forEach(function (k) {
      var l = porChave[k];
      if (l.length === 1) problema('sem_par', 'a carta ' + nome(l[0]) + ' não tem par (' + k + ')', [nome(l[0])]);
      else if (l.length > 2) problema('chave_repetida', 'a chave ' + k + ' aparece em ' + l.length + ' cartas', l.map(nome));
      else {
        var a = cartas[l[0]], b = cartas[l[1]];
        if (!facesDiferentes(a.face, b.face)) problema('faces_iguais', 'o par ' + nome(l[0]) + ' e ' + nome(l[1]) + ' mostra a mesma representação', [nome(l[0]), nome(l[1])]);
        if (a.familia !== b.familia || a.nivel !== b.nivel) problema('par_misturado', 'as duas cartas da chave ' + k + ' vêm de famílias ou níveis diferentes', [nome(l[0]), nome(l[1])]);
        if ((a.nivel === 3 || b.nivel === 3) && superficie(a.face, b.face)) {
          problema('superficie_no_nivel_alto', 'o par ' + nome(l[0]) + ' e ' + nome(l[1]) + ' se resolve pelos algarismos, e é do nível 3', [nome(l[0]), nome(l[1])]);
        }
      }
    });
    // nenhuma face nem texto se repete
    var porAssin = {}, porTexto = {};
    info.forEach(function (x, i) {
      if (!x) return;
      if (porAssin[x.assin] !== undefined) problema('face_repetida', 'a mesma face está nas cartas ' + nome(porAssin[x.assin]) + ' e ' + nome(i), [nome(porAssin[x.assin]), nome(i)]);
      else porAssin[x.assin] = i;
      if (x.texto !== null) {
        if (porTexto[x.texto] !== undefined && porAssin[x.assin] !== porTexto[x.texto]) problema('texto_repetido', 'o texto "' + x.texto + '" está em duas cartas', [nome(porTexto[x.texto]), nome(i)]);
        else if (porTexto[x.texto] === undefined) porTexto[x.texto] = i;
      }
    });
    // o número escrito como a escola escreve; a medida coerente com o texto
    var probs = 0;
    cartas.forEach(function (c, i) {
      var f = c && c.face;
      if (!f || !info[i]) return;
      if (f.k === 'prob') probs++;
      if (f.k === 'num' || f.k === 'dec') { if (textoDoNumero(lerNumero(f.t)) !== f.t) problema('formato_do_numero', 'o número "' + f.t + '" não está no formato da escola', [nome(i)]); }
      if (f.k === 'qtd') {
        var x = lerQuantidade(f.t);
        if (!f.valor || f.valor.n !== x.valor.n || f.valor.d !== x.valor.d || f.unidade !== x.unidade) problema('medida_incoerente', 'o valor guardado não é o que a carta "' + f.t + '" mostra', [nome(i)]);
      }
    });
    if (probs > MAX_CARTAS_DE_PROBLEMA) problema('problemas_demais', 'há ' + probs + ' cartas de problema; o máximo é ' + MAX_CARTAS_DE_PROBLEMA);
    // nenhuma leitura plausível liga cartas de pares diferentes
    var porLeitura = {}, vistos = {};
    info.forEach(function (x, i) { if (x) x.leituras.forEach(function (r) { (porLeitura[r] = porLeitura[r] || []).push(i); }); });
    Object.keys(porLeitura).forEach(function (r) {
      var l = porLeitura[r];
      for (var a = 0; a < l.length; a++) for (var b = a + 1; b < l.length; b++) {
        var ka = info[l[a]].k, kb = info[l[b]].k;
        if (ka === kb) continue;
        var dupla = ka < kb ? ka + '|' + kb : kb + '|' + ka;
        if (vistos[dupla]) continue;
        vistos[dupla] = 1;
        problema('leitura_ambigua', 'as cartas ' + nome(l[a]) + ' e ' + nome(l[b]) + ' se ligam pela leitura ' + r + ', mas não são par', [nome(l[a]), nome(l[b])]);
      }
    });
    // as marcas de mão única: cubinhos de um par com o cubo ou o bloco retangular de outro
    info.forEach(function (x, i) {
      if (!x) return;
      info.forEach(function (y, j) {
        if (!y || x.k === y.k) return;
        x.marcas.evita.forEach(function (t) {
          if (y.marcas.tem.indexOf(t) < 0) return;
          var dupla = x.k < y.k ? x.k + '|' + y.k : y.k + '|' + x.k;
          if (vistos[dupla]) return;
          vistos[dupla] = 1;
          problema('leitura_ambigua', 'as cartas ' + nome(i) + ' e ' + nome(j) + ' se ligam (' + (t === 'solido-bloco' || t === 'cubinhos' ? 'o bloco de cubinhos também é cubo ou bloco retangular' : 'o número ou o valor ' + t.replace(/^leitura:(mag|n):/, '')) + '), mas não são par', [nome(i), nome(j)]);
        });
      });
    });
    // família, tópico, nível e tabuadas dentro do pedido (o ano nunca bloqueia)
    cartas.forEach(function (c, i) {
      if (!c) return;
      var f = REGISTRO[c.familia];
      if (!f) { problema('familia_desconhecida', 'a carta ' + nome(i) + ' é de uma família desconhecida', [nome(i)]); return; }
      if (c.topico !== f.topico) problema('topico_divergente', 'a carta ' + nome(i) + ' diz o tópico ' + c.topico + ', mas a família é de ' + f.topico, [nome(i)]);
      if (pedido.topicos && pedido.topicos.indexOf(f.topico) < 0) problema('topico_fora', 'a carta ' + nome(i) + ' é do tópico ' + f.topico + ', fora do pedido', [nome(i)]);
      if (pedido.familias && pedido.familias.indexOf(f.id) < 0) problema('familia_fora', 'a carta ' + nome(i) + ' é da família ' + f.id + ', fora do pedido', [nome(i)]);
      if (f.niveis.indexOf(c.nivel) < 0) problema('nivel_invalido', 'a carta ' + nome(i) + ' tem um nível que a família não tem', [nome(i)]);
      else if (pedido.nivelMax !== undefined && c.nivel > pedido.nivelMax) problema('nivel_acima', 'a carta ' + nome(i) + ' é do nível ' + c.nivel + ', acima do pedido (' + pedido.nivelMax + ')', [nome(i)]);
      if (f.id === 'tabuada' && pedido.tabuadas && pedido.tabuadas.length && c.face && c.face.k === 'expr') {
        var m = /^(\d+) ([×÷]) (\d+)$/.exec(c.face.t), ok = false;
        if (m) {
          var x = Number(m[1]), y = Number(m[3]);
          ok = m[2] === '×' ? pedido.tabuadas.indexOf(x) >= 0 || pedido.tabuadas.indexOf(y) >= 0 : pedido.tabuadas.indexOf(y) >= 0;
        }
        if (!ok) problema('tabuada_fora', 'a carta ' + nome(i) + ' não é das tabuadas pedidas', [nome(i)]);
      }
    });
    // concluível: as chaves de duas em duas cobrem todas as cartas
    var cobertas = 0;
    Object.keys(porChave).forEach(function (k) { if (porChave[k].length === 2) cobertas += 2; });
    if (cobertas !== cartas.length) problema('nao_concluivel', 'só ' + cobertas + ' das ' + cartas.length + ' cartas formam par');
    return ps;
  }

  // ------------------------------------------------------------------ a partida

  var FASES = ['escolhendo_primeira', 'escolhendo_segunda', 'mostrando_erro', 'fim'];
  /* opcoes: { tabuleiro, jogadores: [{ id, nome, papel }], espiadaMs, dicas,
   * inicio: hora ISO }. O tabuleiro passa pela conferência antes. */
  function novaPartida(opcoes) {
    opcoes = opcoes || {};
    var tab = opcoes.tabuleiro;
    var problemas = conferirTabuleiro(tab);
    if (problemas.length) throw Object.assign(erroDeJogada('TABULEIRO_INVALIDO', 'o tabuleiro não passou na conferência: ' + problemas[0].texto), { problemas: problemas });
    var jogadores = (opcoes.jogadores || []).map(function (j) {
      return { id: String(j.id), nome: String(j.nome || ''), papel: j.papel === 'professora' ? 'professora' : 'aluno' };
    });
    if (!jogadores.length) throw erroDeJogada('SEM_JOGADOR', 'a partida precisa de ao menos um jogador');
    var zeros = {};
    jogadores.forEach(function (j) {
      if (zeros[j.id] !== undefined) throw erroDeJogada('JOGADOR_REPETIDO', 'o jogador ' + j.id + ' aparece duas vezes');
      zeros[j.id] = 0;
    });
    return {
      versao: VERSAO, jogo: 'memoria',
      tabuleiro: copiar(tab),
      chaves: tab.cartas.map(function (c) { return chaveDaFace(c.face); }),
      cartas: tab.cartas.map(function (c) { return { id: c.id, estado: 'oculta', vistas: 0, vistasAntes: null, achadaPor: null }; }),
      fase: 'escolhendo_primeira', viradas: [],
      jogadores: jogadores, vez: 0,
      pares: Object.assign({}, zeros), tentativas: 0, tentativasPorJogador: Object.assign({}, zeros),
      errosDeMemoria: 0, errosDeMemoriaPorJogador: Object.assign({}, zeros),
      dicas: { limite: inteiro(opcoes.dicas, 0, 99) ? opcoes.dicas : CONFIG_PADRAO.dicas, usadas: 0, porJogador: Object.assign({}, zeros) },
      porPar: {},
      espiadaMs: inteiro(opcoes.espiadaMs, 0, 60000) ? opcoes.espiadaMs : CONFIG_PADRAO.espiadaMs,
      inicio: opcoes.inicio || null, fim: null, lance: null, registros: []
    };
  }
  function indiceDaCarta(e, id) { for (var i = 0; i < e.cartas.length; i++) if (e.cartas[i].id === id) return i; return -1; }
  function parceira(e, i) { for (var j = 0; j < e.chaves.length; j++) if (j !== i && e.chaves[j] === e.chaves[i]) return j; return -1; }
  function quemVence(e) {
    var melhor = null, empate = false;
    e.jogadores.forEach(function (j) {
      var p = e.pares[j.id];
      if (melhor === null || p > e.pares[melhor]) { melhor = j.id; empate = false; } else if (p === e.pares[melhor]) empate = true;
    });
    return e.jogadores.length > 1 && empate ? null : melhor;
  }
  function registroDoPar(e, k) { return e.porPar[k] || (e.porPar[k] = { conhecidoEm: null, achadoEm: null, extra: null, por: null }); }
  /* Uma jogada, sem mexer no estado recebido. Ações:
   *   { tipo: 'virar', carta, em }   vira a 1ª ou a 2ª carta; a 2ª resolve;
   *   { tipo: 'esconder' }           fecha o par errado (e passa a vez, se
   *                                  houver mais de um jogador);
   *   { tipo: 'dica' }               acende o par da carta virada, se ele já
   *                                  foi visto (limitada por `dicas`);
   *   { tipo: 'encerrar', em }       a professora encerra.
   * Jogada fora de hora lança erro com o `codigo`. `e.lance` conta o que
   * aconteceu: virou, par, errou, escondeu, dica ou fim. */
  function jogar(estado, acao) {
    if (!estado || !acao) throw erroDeJogada('SEM_ACAO', 'falta o estado ou a ação');
    if (estado.fase === 'fim' || estado.fim) throw erroDeJogada('ACABOU', 'a partida já acabou');
    var e = copiar(estado);
    e.lance = null;
    var jog = e.jogadores[e.vez], i, c, k, pp, j;
    if (acao.tipo === 'virar') {
      i = indiceDaCarta(e, acao.carta);
      if (i < 0) throw erroDeJogada('CARTA_DESCONHECIDA', 'não há carta ' + acao.carta);
      c = e.cartas[i];
      if (c.estado === 'achada') throw erroDeJogada('CARTA_ACHADA', 'esta carta já foi achada');
      if (c.estado === 'virada') throw erroDeJogada('MESMA_CARTA', 'esta carta já está virada');
      if (e.fase === 'mostrando_erro' || e.viradas.length >= 2) throw erroDeJogada('DUAS_VIRADAS', 'já há duas cartas viradas');
      c.estado = 'virada'; c.vistas++;
      e.viradas.push(c.id);
      k = e.chaves[i]; pp = registroDoPar(e, k); j = parceira(e, i);
      if (e.fase === 'escolhendo_primeira') {
        // as duas cartas do par já vistas: a chance de achar é esta tentativa
        if (pp.conhecidoEm === null && e.cartas[j].vistas > 0) pp.conhecidoEm = e.tentativas;
        e.fase = 'escolhendo_segunda';
        e.lance = { tipo: 'virou', carta: c.id, jogadorId: jog.id };
        return e;
      }
      var i1 = indiceDaCarta(e, e.viradas[0]), j1 = parceira(e, i1);
      e.tentativas++; e.tentativasPorJogador[jog.id]++;
      if (pp.conhecidoEm === null && e.cartas[j].vistas > 0) pp.conhecidoEm = e.tentativas;
      var certo = e.chaves[i1] === e.chaves[i];
      // erro de memória: o par da primeira já tinha sido visto, e a segunda não foi ele
      var memoria = !certo && e.cartas[j1].vistas > 0;
      if (memoria) { e.errosDeMemoria++; e.errosDeMemoriaPorJogador[jog.id]++; }
      var duas = [e.cartas[i1].id, c.id];
      e.registros.push({ cartas: duas, jogadorId: jog.id, certo: certo, erroDeMemoria: memoria, tentativa: e.tentativas, em: acao.em || null });
      if (!certo) {
        e.fase = 'mostrando_erro';
        e.lance = { tipo: 'errou', cartas: duas, jogadorId: jog.id, erroDeMemoria: memoria };
        return e;
      }
      [i1, i].forEach(function (x) { var cc = e.cartas[x]; cc.estado = 'achada'; cc.vistasAntes = cc.vistas - 1; cc.achadaPor = jog.id; });
      e.pares[jog.id]++;
      pp.achadoEm = e.tentativas; pp.por = jog.id; pp.extra = Math.max(0, e.tentativas - pp.conhecidoEm - 1);
      e.viradas = []; e.fase = 'escolhendo_primeira';
      if (e.cartas.every(function (x) { return x.estado === 'achada'; })) {
        e.fase = 'fim';
        e.fim = { motivo: 'completa', em: acao.em || null, vencedor: quemVence(e) };
        e.lance = { tipo: 'fim', cartas: duas, jogadorId: jog.id, par: true };
        return e;
      }
      e.lance = { tipo: 'par', cartas: duas, jogadorId: jog.id };
      return e;
    }
    if (acao.tipo === 'esconder') {
      if (e.fase !== 'mostrando_erro') throw erroDeJogada('NADA_A_ESCONDER', 'não há par errado à mostra');
      var ids = e.viradas.slice();
      ids.forEach(function (id) { e.cartas[indiceDaCarta(e, id)].estado = 'oculta'; });
      e.viradas = []; e.fase = 'escolhendo_primeira';
      var passou = e.jogadores.length > 1;
      if (passou) e.vez = (e.vez + 1) % e.jogadores.length;
      e.lance = { tipo: 'escondeu', cartas: ids, passouAVez: passou, vez: e.jogadores[e.vez].id };
      return e;
    }
    if (acao.tipo === 'dica') {
      if (e.fase !== 'escolhendo_segunda') throw erroDeJogada('SEM_DICA', 'a dica vale com uma carta virada');
      if (e.dicas.usadas >= e.dicas.limite) throw erroDeJogada('SEM_DICA', 'não há dica disponível');
      i = indiceDaCarta(e, e.viradas[0]); j = parceira(e, i);
      if (!(e.cartas[j].vistas > 0)) throw erroDeJogada('SEM_DICA', 'o par desta carta ainda não foi visto');
      e.dicas.usadas++; e.dicas.porJogador[jog.id]++;
      e.lance = { tipo: 'dica', carta: e.cartas[j].id, de: e.viradas[0], jogadorId: jog.id };
      return e;
    }
    if (acao.tipo === 'encerrar') {
      e.fase = 'fim';
      e.fim = { motivo: 'encerrada', em: acao.em || null, vencedor: quemVence(e) };
      e.lance = { tipo: 'fim', encerrada: true };
      return e;
    }
    throw erroDeJogada('ACAO', 'ação desconhecida: ' + acao.tipo);
  }

  // ------------------------------------------------------------------ o resumo e a recomendação

  /* A referência do acaso: quantas tentativas, em média, quem tem memória
   * perfeita leva para achar n pares (6 pares: cerca de 9,2). Conta exata
   * por estados: u cartas nunca vistas, k delas com o par já visto. */
  var REFERENCIA = {};
  function esperado(u, k) {
    if (u === 0) return 0;
    var chave = u + ',' + k;
    if (REFERENCIA[chave] !== undefined) return REFERENCIA[chave];
    var r = 0;
    if (k > 0) r += (k / u) * (1 + esperado(u - 1, k - 1));          // a nova tem o par conhecido: acha já
    if (u - k > 0) {
      var m = u - 1, s = (1 / m) * (1 + esperado(u - 2, k));           // a segunda nova é o par
      if (k > 0) s += (k / m) * (2 + esperado(u - 2, k));              // a segunda tem par conhecido: erra e acha na seguinte
      if (u - 2 - k > 0) s += ((u - 2 - k) / m) * (1 + esperado(u - 2, k + 2));
      r += ((u - k) / u) * s;
    }
    REFERENCIA[chave] = r;
    return r;
  }
  function referenciaDeTentativas(pares) { return Math.round(esperado(2 * pares, 0) * 10) / 10; }

  function juntarComE(l) { return l.length <= 1 ? (l[0] || '') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  function quemE(j) { return j.papel === 'professora' ? 'a professora' : (j.nome || 'quem jogou'); }
  function textoDaDuracao(ms) {
    if (ms === null) return null;
    var min = Math.round(ms / 60000);
    return min < 1 ? 'menos de 1 minuto' : plural(min, 'minuto', 'minutos');
  }
  /* O resumo da partida para a tela de resultado e o relato (por modelo, sem
   * IA). As tentativas nunca viram nota. */
  function resumoDaPartida(estado) {
    var e = estado, tab = e.tabuleiro, total = tab.cartas.length / 2;
    var achados = 0;
    Object.keys(e.pares).forEach(function (id) { achados += e.pares[id]; });
    var duracaoMs = null;
    if (e.inicio && e.fim && e.fim.em) {
      var d = Date.parse(e.fim.em) - Date.parse(e.inicio);
      if (isFinite(d) && d >= 0) duracaoMs = d;
    }
    var familias = [], topicos = [], assuntos = [];
    tab.cartas.forEach(function (c) {
      if (familias.indexOf(c.familia) < 0) familias.push(c.familia);
      if (topicos.indexOf(c.topico) < 0) topicos.push(c.topico);
    });
    familias.forEach(function (id) { var a = REGISTRO[id] ? REGISTRO[id].assunto : id; if (assuntos.indexOf(a) < 0) assuntos.push(a); });
    // por par: as cartas, as faces e quantas vezes cada uma foi vista antes de achada
    var porPar = [], visto = {};
    e.chaves.forEach(function (k, i) {
      if (visto[k]) return;
      visto[k] = 1;
      var j = parceira(e, i), reg = e.porPar[k] || {};
      porPar.push({
        cartas: [e.cartas[i].id, e.cartas[j].id],
        faces: [descreverFace(tab.cartas[i].face), descreverFace(tab.cartas[j].face)],
        vistasAntes: [e.cartas[i].vistasAntes, e.cartas[j].vistasAntes],
        achado: e.cartas[i].estado === 'achada', extra: reg.extra === undefined ? null : reg.extra
      });
    });
    var dificeis = porPar.filter(function (p) { return p.extra > 0; }).sort(function (a, b) { return b.extra - a.extra; }).slice(0, 3);
    var completa = achados === total;
    var partes = [], abertura = 'Jogamos a Memória de ' + juntarComE(assuntos) + ': ';
    var quanto = ' em ' + plural(e.tentativas, 'tentativa', 'tentativas') + (duracaoMs !== null ? ', em ' + textoDaDuracao(duracaoMs) : '');
    if (e.jogadores.length === 1) {
      partes.push(abertura + quemE(e.jogadores[0]) + ' achou ' + (completa ? 'os ' + total + ' pares' : achados + ' dos ' + total + ' pares') + quanto + '.');
    } else {
      partes.push(abertura + (completa ? 'achamos os ' + total + ' pares' : 'achamos ' + achados + ' dos ' + total + ' pares') + quanto +
        ' (' + e.jogadores.map(function (j) { return quemE(j) + ', ' + e.pares[j.id]; }).join('; ') + ').');
    }
    // o problema vai entre aspas (ele tem ponto e interrogação), e os pares separados por ponto e vírgula
    var naFrase = function (x) { return tab.cartas[x].face.k === 'prob' ? '"' + descreverFace(tab.cartas[x].face) + '"' : descreverFace(tab.cartas[x].face); };
    if (dificeis.length) {
      partes.push('Pediram mais tentativas: ' + dificeis.map(function (p) {
        var i = indiceDaCarta(e, p.cartas[0]), j = indiceDaCarta(e, p.cartas[1]);
        return naFrase(i) + ' com ' + naFrase(j);
      }).join('; ') + '. ' + AVISO_DOS_ERROS);
    }
    return {
      pares: achados, paresNoTabuleiro: total, completa: completa, paresPorJogador: Object.assign({}, e.pares),
      tentativas: e.tentativas, tentativasPorJogador: Object.assign({}, e.tentativasPorJogador),
      referenciaDeTentativas: referenciaDeTentativas(total),
      errosDeMemoria: e.errosDeMemoria, errosDeMemoriaPorJogador: Object.assign({}, e.errosDeMemoriaPorJogador),
      dicas: e.dicas.usadas, duracaoMs: duracaoMs, duracao: textoDaDuracao(duracaoMs),
      topicos: topicos.map(function (t) { return TITULOS_DOS_TOPICOS[t] || t; }), topicosIds: topicos, familias: familias,
      porPar: porPar, dificeis: dificeis, aviso: AVISO_DOS_ERROS, texto: partes.join(' '),
      config: { pares: total, nivelMax: tab.pedido ? tab.pedido.nivelMax : null, topicos: tab.pedido ? tab.pedido.topicos : null, familias: tab.pedido ? tab.pedido.familias : null }
    };
  }

  /* A configuração inicial por ano (o 5º: frações, decimais e porcentagem). */
  var RECOMENDADO = {
    '03': { topicos: ['MAT03-04', 'MAT03-06', 'MAT03-11'], pares: 4, nivelMax: 1 },
    '04': { topicos: ['MAT04-03', 'MAT04-04', 'MAT04-05'], pares: 6, nivelMax: 1 },
    '05': { topicos: ['MAT05-03', 'MAT05-04', 'MAT05-06'], pares: 6, nivelMax: 2 },
    '06': { topicos: ['MAT06-05', 'MAT06-07', 'MAT06-08'], pares: 8, nivelMax: 2 }
  };
  function nomeDoTamanho(pares) { for (var i = 0; i < TAMANHOS.length; i++) if (TAMANHOS[i].pares === pares) return TAMANHOS[i].nome; return null; }
  function decimal(x) { return String(x).replace('.', ','); }
  /* A recomendação: { ano, ultimas: [resumos, a mais recente primeiro] }; cada resumo
   * { completa, tentativas, paresNoTabuleiro, config, jogadores, crianca: { pares, tentativas } }. A
   * configuração é a inicial do ano; a sugestão é só texto, comparada com a
   * referência de memória perfeita, e nada muda sozinho: ela decide. Nunca
   * sugere o nível 3 com 10 ou 12 pares. */
  function recomendacao(opcoes) {
    opcoes = opcoes || {};
    var ano = normalizarAno(opcoes.ano), base = RECOMENDADO[ano];
    var config = base
      ? { ano: ano, topicos: base.topicos.slice(), familias: null, pares: base.pares, nivelMax: base.nivelMax, cronometro: false, dicas: CONFIG_PADRAO.dicas }
      : { ano: null, topicos: null, familias: null, pares: CONFIG_PADRAO.pares, nivelMax: CONFIG_PADRAO.nivelMax, cronometro: false, dicas: CONFIG_PADRAO.dicas };
    config.tamanho = nomeDoTamanho(config.pares);
    var ultima = (opcoes.ultimas || [])[0] || null, sugestao = null;
    if (ultima && ultima.completa && inteiro(ultima.tentativas, 0, 100000) && inteiro(ultima.paresNoTabuleiro, 1, TETO_DE_PARES)) {
      var n = ultima.paresNoTabuleiro, ref = referenciaDeTentativas(n);
      var nivel = ultima.config && NIVEIS.indexOf(ultima.config.nivelMax) >= 0 ? ultima.config.nivelMax : config.nivelMax;
      // no nível 3, nenhuma sugestão passa de 8 pares (nem para descer de 12 para 10)
      var cabe3 = function (t) { return nivel < 3 || t.pares <= NIVEL_ALTO_ATE; };
      var acima = TAMANHOS.filter(function (t) { return t.pares > n && t.pares <= NIVEL_ALTO_ATE && cabe3(t); })[0], abaixo = TAMANHOS.filter(function (t) { return t.pares < n && cabe3(t); }).pop();
      var tentativas = ultima.tentativas;
      var conta = 'A última partida teve ' + plural(ultima.tentativas, 'tentativa', 'tentativas') + ' para ' + plural(n, 'par', 'pares') +
        '; com memória perfeita, a referência é de cerca de ' + decimal(ref) + '.';
      // com a professora jogando junto, conta o ritmo da criança (tentativas por par dela), não a soma da mesa
      var cr = ultima.crianca;
      if (cr && inteiro(cr.tentativas, 0, 100000) && inteiro(cr.pares, 0, TETO_DE_PARES) && ultima.jogadores > 1) {
        // pouco para extrapolar: um par de sorte não vira 'subir' (revisão F5c, M10); pelo menos 2 pares e um terço da mesa
        if (cr.pares < Math.max(2, Math.ceil(n / 3))) return { ano: ano, config: config, sugestao: null };
        tentativas = cr.tentativas * n / cr.pares;
        conta = 'Na última partida, a criança achou ' + plural(cr.pares, 'par', 'pares') + ' em ' + plural(cr.tentativas, 'tentativa', 'tentativas') +
          ', o ritmo de cerca de ' + decimal(Math.round(tentativas * 10) / 10) + ' tentativas para ' + plural(n, 'par', 'pares') + '; com memória perfeita, a referência é de cerca de ' + decimal(ref) +
          '. Jogando em dois, a criança também aproveita as cartas que o outro virou.';
      }
      if (tentativas <= ref * (1 + FOLGA_PARA_SUBIR)) {
        if (acima) sugestao = { tipo: 'subir', pares: acima.pares, nivelMax: nivel, texto: conta + ' Sugestão: subir para ' + acima.pares + ' pares.' };
        else if (nivel < 3 && (nivel + 1 < 3 || n <= NIVEL_ALTO_ATE)) sugestao = { tipo: 'nivel', pares: n, nivelMax: nivel + 1, texto: conta + ' Sugestão: subir para o nível ' + (nivel + 1) + '.' };
      } else if (tentativas >= ref * (1 + FOLGA_PARA_DESCER) && abaixo) {
        sugestao = { tipo: 'descer', pares: abaixo.pares, nivelMax: nivel, texto: conta + ' Sugestão: descer para ' + abaixo.pares + ' pares.' };
      }
    }
    return { ano: ano, config: config, sugestao: sugestao };
  }

  return {
    VERSAO: VERSAO, NIVEIS: NIVEIS, CONFIG_PADRAO: CONFIG_PADRAO, TAMANHOS: TAMANHOS, GRUPOS: GRUPOS, AVISO_DOS_ERROS: AVISO_DOS_ERROS,
    MAX_CARTAS_DE_PROBLEMA: MAX_CARTAS_DE_PROBLEMA, NIVEL_ALTO_ATE: NIVEL_ALTO_ATE, FOLGA_PARA_SUBIR: FOLGA_PARA_SUBIR, FOLGA_PARA_DESCER: FOLGA_PARA_DESCER,
    TETO_DE_PARES: TETO_DE_PARES, PISO_DE_PARES: PISO_DE_PARES,
    FASES: FASES, RECOMENDADO: RECOMENDADO, TITULOS_DOS_TOPICOS: TITULOS_DOS_TOPICOS, SOLIDOS: SOLIDOS, PROBLEMAS: PROBLEMAS,
    FAMILIAS: FAMILIAS, familia: function (id) { return REGISTRO[id] || null; }, familiasDoAno: familiasDoAno, nomeDoTamanho: nomeDoTamanho,
    chaveDaFace: chaveDaFace, leiturasDaFace: leiturasDaFace, descreverFace: descreverFace, superficie: superficie, textoDoNumero: textoDoNumero,
    montarTabuleiro: montarTabuleiro, testemunho: testemunho, capacidade: capacidade, paresPossiveis: function (selecao, nivelMax) { return capacidade(selecao, nivelMax); },
    conferirTabuleiro: conferirTabuleiro,
    novaPartida: novaPartida, jogar: jogar, resumoDaPartida: resumoDaPartida, recomendacao: recomendacao, referenciaDeTentativas: referenciaDeTentativas,
    gerador: gerador, embaralhar: embaralhar,
    buscasCortadas: function () { return BUSCAS_CORTADAS.slice(); }
  };
});
