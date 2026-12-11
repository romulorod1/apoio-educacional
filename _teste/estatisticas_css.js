/* estatisticas_css.js
 *
 * Contagens do sistema visual (item B12), as mesmas da lente de UI de 21/10:
 * tamanhos de letra distintos no styles.css, cores literais fora do :root,
 * estilos embutidos no app.js (`style:`) e no index.html (`style="`), desenhos
 * do monograma NW e as fontes do cartão do mês.
 *
 * Uso: node _teste/estatisticas_css.js [pasta do repositório]
 * Sem argumento, conta o repositório onde o script está. Com uma pasta, conta
 * aquela (é assim que sai o "antes", apontando para uma cópia da main).
 *
 * J3: as telas do jogo (#modal-jogo-*) têm os blocos de tokens do jogo (a
 * única casa de cor literal fora do :root) e a escala de letra própria do jogo;
 * tamanhosPorEscopo separa as letras do jogo das do resto do app.
 *
 * O núcleo (lerCss, coresSoltas, tamanhosDeLetra) é o mesmo que a trava do
 * portão usa, em testa_sistema_visual.js: a contagem do relatório e a trava não
 * podem medir coisas diferentes.
 */
'use strict';
const fs = require('fs');
const path = require('path');

/* Tira os comentários sem mexer no resto, para um "#FFF" citado num comentário
 * não virar cor solta e um "font-size: 13px" de exemplo não virar tamanho. */
function semComentarios(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, function (c) { return c.replace(/[^\n]/g, ' '); });
}
/* Apaga o miolo das strings (ficam as aspas e espaços do mesmo tamanho): um
 * content: "}" não fecha regra nenhuma, e uma cor citada num texto não é cor. */
function semStrings(css) {
  return css.replace(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g, function (t) {
    return t.charAt(0) + t.slice(1, -1).replace(/[^\n]/g, ' ') + t.charAt(0);
  });
}

/* Os blocos `:root { ... }` (pode haver mais de um, inclusive dentro de
 * @media). Devolve os trechos e o CSS com os blocos apagados. */
function separarRoot(css) {
  const blocos = [];
  let resto = '';
  let i = 0;
  const re = /:root\s*\{/g;
  let m;
  while ((m = re.exec(css))) {
    resto += css.slice(i, m.index);
    let j = m.index + m[0].length, nivel = 1;
    while (j < css.length && nivel > 0) {
      if (css[j] === '{') nivel++;
      else if (css[j] === '}') nivel--;
      j++;
    }
    blocos.push(css.slice(m.index, j));
    i = j;
    re.lastIndex = j;
  }
  resto += css.slice(i);
  return { blocos: blocos, resto: resto };
}

/* Variáveis declaradas nos :root, com o valor cru. */
function variaveis(blocosRoot) {
  const v = {};
  blocosRoot.forEach(function (b) {
    const re = /(--[A-Za-z0-9_-]+)\s*:\s*([^;}]+)/g;
    let m;
    while ((m = re.exec(b))) v[m[1]] = m[2].trim();
  });
  return v;
}

const NOMES_DE_COR = ['white', 'black', 'red', 'green', 'blue', 'gray', 'grey',
  'yellow', 'orange', 'silver', 'navy', 'teal', 'gold', 'ivory', 'pink', 'purple'];
/* Cor literal: hexadecimal, rgb(), rgba(), hsl(), hsla() ou nome de cor.
 * `transparent` e `currentColor` não são escolha de cor e ficam de fora. Um
 * nome de cor só conta como valor (depois de ":" ou de espaço num valor), para
 * `.navy` num seletor ou `--navy` numa variável não virarem cor. O "$" no fim
 * pega o nome que fecha a declaração ("background: white;"): o valor chega aqui
 * já sem o ";", e sem ele o veneno de nome de cor passava. */
const RE_COR = new RegExp(
  '#[0-9A-Fa-f]{3,8}\\b|\\b(?:rgba?|hsla?)\\([^)]*\\)|' +
  '(?:[:,(]|\\s)(?:' + NOMES_DE_COR.join('|') + ')(?=[\\s;,)!}]|$)', 'gi');

/* ---------- O escopo do jogo (J3) ----------
 * As telas do jogo, pelo id da janela. Só DENTRO delas vale a escala de letra
 * própria do jogo (de 16 a 46 px, para criança de 7 a 10 anos), e só nelas
 * moram os tokens do jogo (--jogo-*). Uma regra está no jogo quando TODOS os
 * seletores da lista começam por um destes ids (o id inteiro: um
 * "#modal-jogo-trilhas" não é o jogo, e um "body #modal-jogo-trilha" também
 * não, porque o começo da regra é outro). */
const ESCOPO_DO_JOGO = ['#modal-jogo-trilha', '#modal-jogo-comecar', '#modal-jogo-fim', '#modal-jogo-boneco', '#modal-jogo-album', '#modal-jogo-memoria'];   // J5: o álbum; F4: a Memória
function dividirSeletores(sel) {
  const partes = [];
  let nivel = 0, atual = '';
  for (const ch of String(sel)) {
    if (ch === '(' || ch === '[') nivel++;
    else if (ch === ')' || ch === ']') nivel--;
    if (ch === ',' && nivel === 0) { partes.push(atual.trim()); atual = ''; } else atual += ch;
  }
  partes.push(atual.trim());
  return partes.filter(Boolean);
}
/* Tira o miolo de (...) e [...] (um :not(.x ~ y) ou um [data-x="a b"] não
 * conta como combinador nem como espaço). */
function semMiolo(s) {
  let out = '', nivel = 0;
  for (const ch of String(s)) {
    if (ch === '(' || ch === '[') { if (nivel === 0) out += ch; nivel++; continue; }
    if (ch === ')' || ch === ']') { nivel = Math.max(0, nivel - 1); if (nivel === 0) out += ch; continue; }
    if (nivel === 0) out += ch;
  }
  return out;
}
/* O seletor está no jogo quando começa pelo id de uma janela do jogo E o que
 * vem depois do composto do id desce DENTRO dela (descendente ou filho). Os
 * combinadores de irmão (+ e ~) saem da janela para o resto do app:
 * "#modal-jogo-trilha ~ #modal-assistente h3" não é o jogo (lentes A e B). */
function seletorNoJogo(s) {
  s = semMiolo(String(s).trim());
  return ESCOPO_DO_JOGO.some(function (id) {
    if (s.indexOf(id) !== 0) return false;
    let i = id.length;
    if (i < s.length && !/[\s.\[:>+~]/.test(s.charAt(i))) return false;   // "#modal-jogo-trilhas"
    while (i < s.length && !/[\s>+~]/.test(s.charAt(i))) i++;               // o resto do composto do id
    while (i < s.length && /\s/.test(s.charAt(i))) i++;
    return !(i < s.length && (s.charAt(i) === '+' || s.charAt(i) === '~'));
  });
}
function regraNoJogo(seletor) {
  const lista = dividirSeletores(seletor);
  return lista.length > 0 && lista.every(seletorNoJogo);
}

/* As regras do CSS (já sem comentários): o seletor, o corpo e onde começam e
 * acabam. @media, @supports e @keyframes só agrupam: as regras de dentro saem
 * com o seletor delas ("from" e "to" num quadro-chave). */
function regras(css) {
  const lista = [], pilha = [], aninhadas = [];
  let ultimo = 0;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === '{') {
      const prel = css.slice(ultimo, i).trim();
      /* Uma regra (ou um @media) DENTRO do corpo de outra regra: o aninhamento
       * do CSS novo. Esta leitura não o entende (a declaração de dentro perderia
       * o seletor de fora), então a trava falha fechada: reprova. */
      const pai = pilha[pilha.length - 1];
      if (pai && !pai.grupo && aninhadas.indexOf(pai.seletor) < 0) aninhadas.push(pai.seletor);
      pilha.push({ seletor: prel, grupo: /^@(media|supports|layer|container|keyframes|-webkit-keyframes)\b/.test(prel), de: ultimo, abre: i });
      ultimo = i + 1;
    } else if (ch === '}') {
      const topo = pilha.pop();
      if (topo && !topo.grupo) lista.push({ seletor: topo.seletor, corpo: css.slice(topo.abre + 1, i), de: topo.de, fecha: i });
      ultimo = i + 1;
    } else if (ch === ';') ultimo = i + 1;
  }
  lista.aninhadas = aninhadas;
  return lista;
}
function aninhamentos(css) { return regras(css).aninhadas; }
function declaracoes(corpo) {
  return String(corpo).split(';').map(function (d) { return d.trim(); }).filter(Boolean).map(function (d) {
    const k = d.indexOf(':');
    return k < 0 ? { nome: d, valor: '' } : { nome: d.slice(0, k).trim(), valor: d.slice(k + 1).trim() };
  });
}
/* Um bloco de tokens do jogo: a regra no escopo do jogo cujas declarações são
 * TODAS variáveis --jogo-*. É o único lugar, fora do :root, onde uma cor
 * literal pode morar. Regra do jogo com uma declaração comum no meio não é
 * bloco de tokens (a cor dela é cor solta), e --jogo-* fora do escopo também
 * não (o token do jogo não vaza para o resto do app). */
function blocoDeTokensDoJogo(r) {
  if (!regraNoJogo(r.seletor)) return false;
  const ds = declaracoes(r.corpo);
  return ds.length > 0 && ds.every(function (d) { return /^--jogo-[A-Za-z0-9_-]+$/.test(d.nome); });
}
/* Separa os blocos de tokens do jogo do resto (o resto guarda as linhas: o
 * bloco vira espaço do mesmo tamanho, e o número da linha acusada bate). */
function separarTokensDoJogo(texto) {
  const blocos = [];
  let resto = texto;
  regras(texto).filter(blocoDeTokensDoJogo).forEach(function (r) {
    blocos.push(texto.slice(r.de, r.fecha + 1));
    resto = resto.slice(0, r.de) + resto.slice(r.de, r.fecha + 1).replace(/[^\n]/g, ' ') + resto.slice(r.fecha + 1);
  });
  return { blocos: blocos, resto: resto };
}
/* As variáveis dos blocos de tokens do jogo, com TODOS os valores (um por
 * visual: o lúdico, o do meio e o sóbrio dão valores diferentes ao mesmo token). */
function variaveisDoJogo(blocos) {
  const v = {};
  blocos.forEach(function (b) {
    declaracoes(b.slice(b.indexOf('{') + 1, b.lastIndexOf('}'))).forEach(function (d) {
      (v[d.nome] = v[d.nome] || []);
      if (v[d.nome].indexOf(d.valor) < 0) v[d.nome].push(d.valor);
    });
  });
  return v;
}

function lerCss(css) {
  const limpo = semStrings(semComentarios(css));
  const r = separarRoot(limpo);
  const j = separarTokensDoJogo(r.resto);
  return { limpo: limpo, root: r.blocos, fora: j.resto, vars: variaveis(r.blocos), jogo: j.blocos, varsJogo: variaveisDoJogo(j.blocos) };
}

/* Cores soltas fora do :root, cada uma com a linha onde está. A busca é só
 * dentro das declarações (entre ":" e ";"), para um seletor como
 * `.tag.gold` ou um id `#FFF` nunca ser lido como cor. */
function coresSoltas(lido) {
  const achadas = [];
  const fora = lido.fora;
  const re = /:([^;{}]*)(?=[;}])/g;
  let m;
  while ((m = re.exec(fora))) {
    const valor = ':' + m[1];
    /* uma declaração tem nome de propriedade antes do ":"; pseudo-classes
     * (":hover", ":not(") ficam num seletor, que termina em "{", e o lookahead
     * acima já exige ";" ou "}" no fim */
    let c;
    const rc = new RegExp(RE_COR.source, 'gi');
    while ((c = rc.exec(valor))) {
      const linha = fora.slice(0, m.index).split('\n').length;
      achadas.push({ cor: c[0].replace(/^[:,(\s]+/, ''), linha: linha });
    }
  }
  return achadas;
}

/* Resolve var(--x) e var(--x, reserva) pelos :root, até três voltas. */
function resolver(valor, vars) {
  let v = valor.trim();
  for (let k = 0; k < 3 && /var\(/.test(v); k++) {
    v = v.replace(/var\(\s*(--[A-Za-z0-9_-]+)\s*(?:,\s*([^)]+))?\)/g, function (_, nome, reserva) {
      return vars[nome] !== undefined ? vars[nome] : (reserva || 'var(' + nome + ')');
    });
  }
  return v.replace(/\s*!important\s*$/, '').trim();
}

/* Tamanhos de letra usados fora do :root (font-size e o tamanho do atalho
 * font), já resolvidos. `inherit` e afins não são tamanho. */
function tamanhosDeLetra(lido) {
  const p = tamanhosPorEscopo(lido), usos = {};
  [p.sistema, p.jogo].forEach(function (t) { Object.keys(t).forEach(function (k) { usos[k] = (usos[k] || 0) + t[k]; }); });
  return usos;
}

/* Resolve var(--x) com TODOS os valores possíveis: no escopo do jogo, um token
 * tem um valor por visual, e cada um deles tem de caber na escala. O que não
 * resolve fica escrito "var(--x)" (e não é degrau de escala nenhuma: o token
 * do jogo usado fora do jogo não tem valor ali, e reprova). */
function resolverTodos(valor, vars, varsJogo) {
  let atuais = [String(valor).trim()];
  for (let k = 0; k < 4; k++) {
    const prox = [];
    atuais.forEach(function (v) {
      const m = v.match(/var\(\s*(--[A-Za-z0-9_-]+)\s*(?:,\s*([^)]+))?\)/);
      if (!m) { prox.push(v); return; }
      const opcoes = varsJogo && varsJogo[m[1]] ? varsJogo[m[1]] : vars[m[1]] !== undefined ? [vars[m[1]]] : m[2] ? [m[2].trim()] : null;
      if (!opcoes) { prox.push(v.replace(m[0], '\u0000' + m[1] + '\u0000')); return; }
      opcoes.forEach(function (o) { prox.push(v.replace(m[0], o)); });
    });
    atuais = prox.filter(function (v, i) { return prox.indexOf(v) === i; });
  }
  return atuais.map(function (v) {
    return v.replace(/\u0000(--[A-Za-z0-9_-]+)\u0000/g, 'var($1)').replace(/\s*!important\s*$/, '').trim();
  });
}

/* Tamanhos de letra fora do :root (font-size e o tamanho do atalho font), já
 * resolvidos, em dois baldes: os das regras do jogo (com os tokens do jogo) e
 * os do resto do app (só com o :root). `inherit` e afins não são tamanho. */
function tamanhosPorEscopo(lido) {
  const sistema = {}, jogo = {};
  regras(lido.fora).forEach(function (r) {
    const noJogo = regraNoJogo(r.seletor);
    const balde = noJogo ? jogo : sistema;
    declaracoes(r.corpo).forEach(function (d) {
      if (d.nome !== 'font-size' && d.nome !== 'font') return;
      resolverTodos(d.valor, lido.vars, noJogo ? lido.varsJogo : null).forEach(function (v) {
        let t = null;
        if (d.nome === 'font-size') { if (!/^(inherit|initial|unset|revert)$/i.test(v)) t = v; }
        else {
          const m = v.match(/(?:^|\s)(\d*\.?\d+(?:px|em|rem|%|pt))(?:\/|\s)/);
          if (m) t = m[1];
          else { const sem = v.match(/var\(--[A-Za-z0-9_-]+\)/); if (sem) t = sem[0]; }
        }
        if (t) balde[t] = (balde[t] || 0) + 1;
      });
    });
  });
  return { sistema: sistema, jogo: jogo };
}

function contar(raiz) {
  const ler = function (f) { return fs.readFileSync(path.join(raiz, f), 'utf8'); };
  const css = ler('styles.css');
  const app = ler('app.js');
  const html = ler('index.html');
  const cartao = ler('cartao.js');
  const lido = lerCss(css);
  const soltas = coresSoltas(lido);
  const distintas = {};
  soltas.forEach(function (s) { const k = s.cor.toUpperCase().replace(/\s+/g, ''); distintas[k] = (distintas[k] || 0) + 1; });
  const tamanhos = tamanhosDeLetra(lido);

  /* Estilos embutidos: `style:` no app.js (todo atributo passado ao el()) e
   * `style="` no index.html. Os do app.js saem em dois baldes: valor fixo
   * (literal só) e calculado na hora (com variável, conta ou condição). */
  const estilosApp = app.match(/\bstyle\s*:/g) || [];
  const fixosApp = app.match(/\bstyle\s*:\s*'[^']*'\s*[,}\n]/g) || [];
  const estilosHtml = html.match(/\sstyle="/g) || [];
  const blocoStyleHtml = (html.match(/<style[\s>]/g) || []).length;

  /* Monograma: cada lugar que desenha as letras NW (texto) mais os ícones. */
  const desenhosNW = [];
  ['cartao.js', 'pdf.js', 'app.js', 'index.html'].forEach(function (f) {
    const t = ler(f);
    const re = /(?:fillText|texto|strokeText)\(\s*'NW'/g;
    let m;
    while ((m = re.exec(t))) desenhosNW.push(f + ':' + t.slice(0, m.index).split('\n').length);
    if (/>\s*NW\s*</.test(t)) desenhosNW.push(f + ' (no HTML)');
  });

  /* Fontes do cartão: as famílias citadas nas pilhas SERIF e SANS. */
  const pilhas = [];
  const rp = /var\s+(SERIF|SANS)\s*=\s*"([^"]+)"/g;
  let mp;
  while ((mp = rp.exec(cartao))) pilhas.push(mp[1] + ' = ' + mp[2]);
  const deRede = /Lora|Poppins/.test(pilhas.join(' '));
  const embarcadas = /FontFace\(|@font-face/.test(cartao + css);

  return {
    tamanhosDistintos: Object.keys(tamanhos).length,
    tamanhos: tamanhos,
    coresSoltas: soltas.length,
    coresSoltasDistintas: Object.keys(distintas).length,
    variaveisNoRoot: Object.keys(lido.vars).length,
    usosDeVar: (lido.fora.match(/var\(--/g) || []).length,
    estilosApp: estilosApp.length,
    estilosAppFixos: fixosApp.length,
    estilosHtml: estilosHtml.length,
    blocoStyleHtml: blocoStyleHtml,
    principalNoApp: (app.match(/\bprincipal\b/g) || []).length,
    desenhosNW: desenhosNW,
    pilhasCartao: pilhas,
    fontesDeRedeNoCartao: deRede,
    fontesEmbarcadas: embarcadas
  };
}

module.exports = { semComentarios: semComentarios, separarRoot: separarRoot, lerCss: lerCss,
  coresSoltas: coresSoltas, tamanhosDeLetra: tamanhosDeLetra, resolver: resolver, contar: contar,
  ESCOPO_DO_JOGO: ESCOPO_DO_JOGO, regraNoJogo: regraNoJogo, regras: regras, aninhamentos: aninhamentos, tamanhosPorEscopo: tamanhosPorEscopo };

if (require.main === module) {
  const raiz = path.resolve(process.argv[2] || path.join(__dirname, '..'));
  const c = contar(raiz);
  console.log('Contagens do sistema visual em ' + raiz);
  console.log('  tamanhos de letra distintos no styles.css: ' + c.tamanhosDistintos);
  console.log('    ' + Object.keys(c.tamanhos).sort(function (a, b) { return parseFloat(a) - parseFloat(b); })
    .map(function (k) { return k + ' (' + c.tamanhos[k] + ')'; }).join(', '));
  console.log('  cores literais fora do :root: ' + c.coresSoltas + ' usos, ' + c.coresSoltasDistintas + ' distintas');
  console.log('  variáveis no :root: ' + c.variaveisNoRoot + '; usos de var(--...) fora dele: ' + c.usosDeVar);
  console.log('  estilos embutidos no app.js (style:): ' + c.estilosApp + ', dos quais de valor fixo: ' + c.estilosAppFixos);
  console.log('  estilos embutidos no index.html (style="): ' + c.estilosHtml + '; blocos <style>: ' + c.blocoStyleHtml);
  console.log('  desenhos do monograma NW em código: ' + c.desenhosNW.length + ' (' + c.desenhosNW.join(', ') + '), mais os ícones PNG');
  console.log('  fontes do cartão: ' + c.pilhasCartao.join(' | '));
  console.log('    citam fontes que não vêm no pacote (Lora, Poppins): ' + (c.fontesDeRedeNoCartao ? 'sim' : 'não') +
    '; fontes embarcadas: ' + (c.fontesEmbarcadas ? 'sim' : 'não'));
}
