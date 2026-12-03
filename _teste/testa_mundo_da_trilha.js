/* testa_mundo_da_trilha.js: a trava do Mundo Encantado (P0 de arquitetura da Trilha, 03/12/2026).
 *
 * Sem navegador, em menos de um segundo. Lê a tabela MUNDO_DA_TRILHA do app.js
 * (só ela, avaliada num contexto vazio: é dado puro) e confere duas coisas:
 *   B. o mundo mora num lugar só: no bloco dos jogos do app.js nenhum texto
 *      repete o nome, o id ou o pedaço do nome de uma região fora da tabela
 *      (as placas, os selos, o rótulo do mapa, o marco da volta e o placar
 *      saem dela); o número 28 não aparece como "% 28" (o mundo usa o tamanho
 *      da lista de centros); nenhum texto escreve o bônus do desafio à mão (o
 *      "dado + 2" sai de Jogos.A_MAIS_NO_DESAFIO); os marcos e as peças do
 *      ambiente que o CSS pinta são os da tabela; os tokens --jogo-mov-* que o
 *      CSS usa existem, e os que existem são usados;
 *   C. o mundo cabe no percurso do MOTOR (jogos.js): um centro por casa, as
 *      regiões cobrindo cada casa uma vez, cada lugar com o tipo que o motor
 *      põe naquela casa em pelo menos uma configuração, as pontes entre casas
 *      que existem, casas que não se cobrem, tudo dentro da pintura, e a
 *      pintura na proporção do sistema de coordenadas.
 * Nasceu da prova de conceito confere_mundo.js do diagnóstico de arquitetura
 * (ramo jogos/arquitetura-diagnostico), partes B e C, lendo a tabela do app em
 * vez de um JSON (no P0 o JSON não entra: seria a segunda fonte).
 *
 * Venenos (controle positivo): com --envenenado-<nome>, a prova troca um trecho
 * do app.js ou do styles.css na memória e TEM de ver a falha esperada (sai 0
 * só se viu). Sem veneno, tudo tem de passar, inclusive o lado de lá: o
 * comentário que cita uma região, o "Vale 8 casas" da carta e o "% 28" num
 * comentário NÃO podem ser acusados.
 * Texto legítimo que precise de uma palavra de região fora da tabela (uma
 * pergunta "Qual é o maior Rio do Brasil?" escrita no bloco dos jogos) é
 * acusado: o texto do mundo vai para a tabela; o que não for do mundo ganha
 * aqui uma exceção nomeada, com o motivo, e nunca um filtro largo.
 * Sai 0 quando passa, 1 quando reprova, 2 quando não consegue ler o que precisa.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.join(__dirname, '..');
function morrer(msg) { console.error('NÃO CONSEGUI LER: ' + msg); process.exit(2); }
const ler = f => { try { return fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/\r\n/g, '\n'); } catch (e) { return morrer(f + ' (' + e.message + ')'); } };
const APP = ler('app.js'), CSS = ler('styles.css');
const Jogos = require(path.join(RAIZ, 'jogos.js'));

// ---------------------------------------------------------------- os venenos
const VENENOS = {
  '--envenenado-lugar-de-outro-tipo': { alvo: 'lugar-tipo', trocas: [['app', "4: ['atalho', 'a Ponte do Rio']", "4: ['sorte', 'a Ponte do Rio']"]] },
  '--envenenado-regiao-com-buraco': { alvo: 'regioes-cobrem', trocas: [['app', "a: 'ao Rio', de: 5, ate: 11", "a: 'ao Rio', de: 6, ate: 11"]] },
  '--envenenado-casa-por-cima-de-outra': { alvo: 'casas-separadas', trocas: [['app', '[655, 528], [520, 504]', '[655, 528], [675, 528]']] },
  '--envenenado-centro-a-menos': { alvo: 'um-centro-por-casa', trocas: [['app', ', [52, 412], [60, 560]]', ', [52, 412]]']] },
  '--envenenado-placa-fora-da-pintura': { alvo: 'dentro-da-pintura', trocas: [['app', 'placa: [925, 291]', 'placa: [1925, 291]']] },
  '--envenenado-regiao-repetida-diferente': { alvo: 'regiao-repetida-igual', trocas: [['app', "{ id: 'floresta', nome: 'Floresta', curto: 'Floresta', em: 'na Floresta', emCurto: 'na Floresta', a: 'à Floresta', de: 25",
    "{ id: 'floresta', nome: 'Floresta', curto: 'Mata', em: 'na Floresta', emCurto: 'na Floresta', a: 'à Floresta', de: 25"]] },
  '--envenenado-nome-de-regiao-fora': { alvo: 'nomes-so-na-tabela', trocas: [['app', "'Mapa da Trilha: ' + nomesDasRegioes() + '; '", "'Mapa da Trilha: Floresta, Rio, Vale Encantado e Montanha; '"]] },
  '--envenenado-selos-a-mao': { alvo: 'nomes-so-na-tabela', trocas: [['app', '.concat(regioesDoMundo().map(function (r) {', ".concat([{ id: 'floresta', curto: 'Floresta' }, { id: 'rio', curto: 'Rio' }].map(function (r) {"]] },
  '--envenenado-encantado-tirado-a-mao': { alvo: 'nomes-so-na-tabela', trocas: [['app', 'regiaoDaCasa(casa).emCurto', "regiaoDaCasa(casa).em.replace(' Encantado', '')"]] },
  '--envenenado-marco-escrito': { alvo: 'nomes-so-na-tabela', trocas: [['app', "' completou a volta!', regiaoDaCasa(0).id);", "' completou a volta!', 'floresta');"]] },
  '--envenenado-vinte-e-oito': { alvo: 'sem-28', trocas: [['app', 'P = function (k) { return cm[((k % n) + n) % n]; };', 'P = function (k) { return cm[((k % 28) + 28) % 28]; };']] },
  '--envenenado-desafio-escrito': { alvo: 'desafio-do-motor', trocas: [['app', "partes.push('Desafio vale o dado + ' + Jogos.A_MAIS_NO_DESAFIO + '.');", "partes.push('Desafio vale o dado + 2.');"]] },
  '--envenenado-desafio-e-mais': { alvo: 'desafio-do-motor', trocas: [['app', "'Desafio: quem acerta anda o dado e mais ' + Jogos.A_MAIS_NO_DESAFIO + '.'", "'Desafio: quem acerta anda o dado e mais 2.'"]] },
  '--envenenado-marco-sem-regiao': { alvo: 'marcos-do-css', trocas: [['css', '.jt-moldura[data-marco="vale"] .jt-marco-vale', '.jt-moldura[data-marco="lago"] .jt-marco-vale']] },
  '--envenenado-peca-sem-css': { alvo: 'pecas-do-css', trocas: [['app', "['caverna', 515, 222, 0, 58, 46]", "['gruta', 515, 222, 0, 58, 46]"]] },
  '--envenenado-token-mov-sem-definicao': { alvo: 'mov-usados-existem', trocas: [['css', 'transition: opacity var(--jogo-mov-aviso) ease-out, transform', 'transition: opacity var(--jogo-mov-avisa) ease-out, transform']] },
  '--envenenado-placar-a-mao': { alvo: 'nomes-so-na-tabela', trocas: [['app', 'regiaoDaCasa(casa).emCurto', "'no Vale'"]] },
  '--envenenado-id-dentro-de-texto': { alvo: 'nomes-so-na-tabela', trocas: [['app', "' completou a volta!', regiaoDaCasa(0).id);", "' completou a volta!', $('[data-r=floresta]') && regiaoDaCasa(0).id);"]] },
  '--envenenado-crase-no-codigo': { alvo: 'sem-crase', trocas: [['app', '  function nomesDasRegioes() {', '  var semCrase = `Rio`;\n  function nomesDasRegioes() {']] },
  '--envenenado-desafio-sem-espaco': { alvo: 'desafio-do-motor', trocas: [['app', "atalho: 'Atalho: a ponte corta caminho.',", "atalho: 'Atalho: a ponte corta caminho; o desafio, o dado +2.',"]] },
  '--envenenado-placa-na-faixa-repetida': { alvo: 'placa-na-primeira-faixa', trocas: [['app', "a: 'à Floresta', de: 25, ate: 27 }", "a: 'à Floresta', de: 25, ate: 27, placa: [100, 100] }"]] },
  '--envenenado-token-mov-fora-do-escopo': { alvo: 'mov-no-escopo', trocas: [['css', '  --jogo-mov-curto: 200ms; --jogo-mov-estalo', '}\n#modal-jogo-fim {\n  --jogo-mov-curto: 200ms; --jogo-mov-estalo']] },
  '--envenenado-token-mov-sem-uso':{ alvo: 'mov-existentes-usados', trocas: [['css', 'animation: jt-m-respira var(--jogo-mov-respira) ease-in-out', 'animation: jt-m-respira 3.2s ease-in-out']] }
};
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);

let passes = 0, falhas = 0;
function conf(rotulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (ok) passes++; else falhas++;
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo + (ok ? '' : '  [obtido: ' + JSON.stringify(obtido).slice(0, 300) + ' | esperado: ' + JSON.stringify(esperado).slice(0, 200) + ']'));
  return ok;
}

// ---------------------------------------------------------------- leitura
/* Recorta "  var NOME = <literal>;" do app.js e avalia só o literal, num
 * contexto vazio. A tabela é dado puro; se um dia deixar de ser, a avaliação
 * lança e a prova sai 2 (nunca verde). Devolve também onde o literal está. */
function literal(app, nome) {
  const ini = app.indexOf('  var ' + nome + ' = ');
  if (ini < 0) morrer('o literal ' + nome + ' no app.js');
  const abre = app.indexOf('=', ini) + 1;
  let prof = 0, i = abre, emTexto = null;
  for (; i < app.length; i++) {
    const ch = app[i];
    if (emTexto) { if (ch === '\\') { i++; continue; } if (ch === emTexto) emTexto = null; continue; }
    if (ch === "'" || ch === '"') { emTexto = ch; continue; }
    if (ch === '/' && app[i + 1] === '*') { i = app.indexOf('*/', i) + 1; continue; }
    if (ch === '/' && app[i + 1] === '/') { i = app.indexOf('\n', i); continue; }
    if (ch === '[' || ch === '{') prof++;
    else if (ch === ']' || ch === '}') prof--;
    else if ((ch === ';' || ch === ',') && prof === 0) break;
  }
  let valor;
  try { valor = vm.runInNewContext('(' + app.slice(abre, i) + ')', Object.create(null), { timeout: 1000 }); } catch (e) { morrer('avaliar ' + nome + ': ' + e.message); }
  return { valor, ini, fim: i };
}
function numero(app, nome) {
  const m = new RegExp('\\b' + nome + ' = (\\d+(?:\\.\\d+)?)').exec(app);
  if (!m) morrer('o número ' + nome + ' no app.js');
  return Number(m[1]);
}
/* Os textos entre aspas de um trecho de código, sem os comentários. Entende
 * aspas simples e duplas, comentários de linha e de bloco e expressões
 * regulares (a barra depois de operador ou de "return" abre uma). Devolve
 * [{ texto, pos }] e o código sem comentários (os comentários viram espaço). */
function textosDoCodigo(cod) {
  const textos = [], crases = [];
  let semComent = '', i = 0, ultimo = '';
  while (i < cod.length) {
    const ch = cod[i], prox = cod[i + 1];
    if (ch === '/' && prox === '/') { const f = cod.indexOf('\n', i); const fim = f < 0 ? cod.length : f; semComent += ' '.repeat(fim - i); i = fim; continue; }
    if (ch === '/' && prox === '*') { const f = cod.indexOf('*/', i + 2); const fim = f < 0 ? cod.length : f + 2; semComent += cod.slice(i, fim).replace(/[^\n]/g, ' '); i = fim; continue; }
    if (ch === "'" || ch === '"') {
      let j = i + 1, t = '';
      while (j < cod.length && cod[j] !== ch && cod[j] !== '\n') { if (cod[j] === '\\') { t += cod[j] + cod[j + 1]; j += 2; continue; } t += cod[j]; j++; }
      textos.push({ texto: t, pos: i });
      semComent += cod.slice(i, j + 1); i = j + 1; ultimo = ch; continue;
    }
    if (ch === '/' && (/[(,=:[!&|?{};+\-*%<>~^]/.test(ultimo) || ultimo === '' || /\b(return|typeof|case)\s*$/.test(semComent.slice(-12)))) {
      let j = i + 1, classe = false;
      while (j < cod.length && cod[j] !== '\n') { if (cod[j] === '\\') { j += 2; continue; } if (cod[j] === '[') classe = true; else if (cod[j] === ']') classe = false; else if (cod[j] === '/' && !classe) break; j++; }
      semComent += cod.slice(i, j + 1); i = j + 1; ultimo = '/'; continue;
    }
    /* a crase (template literal) este leitor não entende: o texto dentro dela escaparia, então ela é acusada */
    if (ch === '`') crases.push(i);
    if (!/\s/.test(ch)) ultimo = ch;
    semComent += ch; i++;
  }
  return { textos, semComent, crases };
}
/* O bloco dos jogos no app.js: do J1 até a seção seguinte. */
function blocoDosJogos(app) {
  const ini = app.indexOf('  // ================= jogos (J1)'), fim = app.indexOf('  // ================= partida =================', ini);
  if (ini < 0 || fim < 0) morrer('o bloco dos jogos no app.js (os marcadores "jogos (J1)" e "partida")');
  return { ini, fim, cod: app.slice(ini, fim) };
}
/* Largura e altura de um WebP pelo cabeçalho (VP8, VP8L ou VP8X). */
function dimensoesWebp(f) {
  let b;
  try { b = fs.readFileSync(f); } catch (e) { return null; }
  if (b.toString('ascii', 0, 4) !== 'RIFF' || b.toString('ascii', 8, 12) !== 'WEBP') return null;
  const tipo = b.toString('ascii', 12, 16);
  if (tipo === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  if (tipo === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (tipo === 'VP8L') { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 }; }
  return null;
}
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------------------------------------------------------------- a conferência
/* Devolve [{ id, ok, rotulo }]: o id é o que o veneno diz que tem de falhar. */
function conferir(app, css) {
  const r = [];
  const add = (id, ok, rotulo) => r.push({ id, ok: !!ok, rotulo });
  const T = literal(app, 'MUNDO_DA_TRILHA'), M = T.valor;
  const CASA = { rx: numero(app, 'CASA_RX'), ry: numero(app, 'CASA_RY') };
  const N = Jogos.CASAS_DO_CIRCUITO, c = M.centros;
  const regioes = M.regioes, unicas = [];
  regioes.forEach(x => { if (!unicas.some(u => u.id === x.id)) unicas.push(x); });
  const idsRegiao = unicas.map(x => x.id);

  // C. o mundo cabe no percurso do motor
  add('um-centro-por-casa', c.length === N, 'o mundo tem ' + c.length + ' centros e o motor ' + N + ' casas');
  const CAMPOS = ['id', 'nome', 'curto', 'em', 'emCurto', 'a', 'de', 'ate'];
  const incompletas = regioes.filter(x => CAMPOS.some(k => x[k] === undefined || x[k] === '')).map(x => x.id);
  add('regioes-completas', !incompletas.length, 'toda faixa de região tem ' + CAMPOS.join(', ') + ' (incompletas: ' + (incompletas.join(', ') || 'nenhuma') + ')');
  const semPar = regioes.filter(x => { const u = unicas.find(v => v.id === x.id); return ['nome', 'curto', 'em', 'emCurto', 'a'].some(k => x[k] !== u[k]); }).map(x => x.id + ' ' + x.de);
  add('regiao-repetida-igual', !semPar.length, 'a região que aparece em duas faixas (a Floresta da largada e da chegada) tem os mesmos nomes nas duas (diferentes: ' + (semPar.join(', ') || 'nenhuma') + ')');
  /* regioesDoMundo() desenha a placa da primeira faixa de cada região: placa numa faixa repetida sumiria calada */
  const placaPerdida = regioes.filter(x => x.placa && unicas.indexOf(x) < 0).map(x => x.id + ' ' + x.de);
  add('placa-na-primeira-faixa', !placaPerdida.length, 'a placa de cada região está na primeira faixa dela, a que o mapa desenha (placa em faixa repetida: ' + (placaPerdida.join(', ') || 'nenhuma') + ')');
  const cobertura = Array.from({ length: N }, (_, i) => regioes.filter(x => i >= x.de && i <= x.ate).length);
  const buracos = cobertura.map((n, i) => n === 0 ? i : null).filter(x => x !== null), duplas = cobertura.map((n, i) => n > 1 ? i : null).filter(x => x !== null);
  add('regioes-cobrem', !buracos.length && !duplas.length, 'as regiões cobrem as casas 0 a ' + (N - 1) + ' uma vez cada (sem região: ' + (buracos.join(', ') || 'nenhuma') + '; em duas: ' + (duplas.join(', ') || 'nenhuma') + ')');
  const configs = [];
  Object.keys(Jogos.VOLTAS_DO_TAMANHO).forEach(t => [false, true].forEach(d => configs.push({ nome: t + (d ? '+duelo' : ''), casas: Jogos.casasDoCircuito(t, { duelo: d }) })));
  const lugares = Object.keys(M.lugares).map(Number);
  const lugaresSemTipo = lugares.filter(k => !configs.some(cf => cf.casas[k] && cf.casas[k].tipo === M.lugares[k][0]));
  add('lugar-tipo', !lugaresSemTipo.length, 'os ' + lugares.length + ' lugares têm, em pelo menos uma das ' + configs.length + ' configurações do motor, o tipo de casa que o nome diz (sem: ' +
    (lugaresSemTipo.map(k => k + ' ' + M.lugares[k][1] + ', ' + M.lugares[k][0]).join('; ') || 'nenhum') + ')');
  const pontes = []; configs.forEach(cf => cf.casas.forEach((x, i) => { if (x.tipo === 'atalho' && pontes.indexOf(i + '>' + x.ponte) < 0) pontes.push(i + '>' + x.ponte); }));
  add('pontes', pontes.length > 0 && pontes.every(p => { const [a, b] = p.split('>').map(Number); return c[a] && c[b]; }), 'as pontes do motor (' + pontes.join(', ') + ') ligam casas que têm centro no mundo');
  let menor = Infinity, par = '';
  for (let i = 0; i < c.length; i++) for (let k = i + 1; k < c.length; k++) { const d = Math.hypot(c[i][0] - c[k][0], c[i][1] - c[k][1]); if (d < menor) { menor = d; par = i + ' e ' + k; } }
  add('casas-separadas', menor >= 2 * CASA.rx, 'nenhuma casa cobre outra: a menor distância entre centros é ' + menor.toFixed(1) + ' (casas ' + par + '), e a casa tem ' + (2 * CASA.rx) + ' de largura');
  const dentro = (x, y, mx, my) => x - mx >= 0 && x + mx <= M.w && y - my >= 0 && y + my <= M.h;
  const fora = c.map((p, i) => dentro(p[0], p[1], CASA.rx, CASA.ry) ? null : 'casa ' + i).filter(Boolean)
    .concat(unicas.filter(x => x.placa && !dentro(x.placa[0], x.placa[1], 0, 0)).map(x => 'placa ' + x.id))
    .concat(M.segredos.map((s, k) => dentro(s[0], s[1], 0, 0) ? null : 'segredo ' + k).filter(Boolean));
  add('dentro-da-pintura', !fora.length, 'toda casa cabe inteira na pintura, e as placas e os segredos estão dentro dela (fora: ' + (fora.join(', ') || 'nenhum') + ')');
  const dim = dimensoesWebp(path.join(RAIZ, String(M.arte).replace(/^\.\//, '')));
  add('proporcao-da-pintura', !!dim && Math.abs(dim.w / dim.h - M.w / M.h) < 0.001, 'a pintura (' + (dim ? dim.w + ' x ' + dim.h : 'ilegível') + ') tem a proporção do sistema de coordenadas (' + M.w + ' x ' + M.h + ')');

  // B. o mundo mora num lugar só
  const B = blocoDosJogos(app);
  if (T.ini < B.ini || T.fim > B.fim) morrer('a tabela MUNDO_DA_TRILHA fora do bloco dos jogos');
  const { textos, semComent, crases } = textosDoCodigo(B.cod);
  add('sem-crase', !crases.length, 'o bloco dos jogos não tem crase fora de comentário (o leitor desta prova não entende template literal; achadas: ' + crases.length + ')');
  const foraDaTabela = textos.filter(t => B.ini + t.pos < T.ini || B.ini + t.pos > T.fim);
  /* o que denuncia uma cópia: o id ou o nome curto como texto inteiro (com
   * exato: "vale " com espaço é o verbo da carta), o id entre aspas, colchete ou igual dentro de um
   * texto (um seletor [data-r="montanha"]), o "emCurto" do placar, o nome
   * dentro de um texto, e o pedaço do nome que o curto tira ("Encantado") */
  const termos = [];
  unicas.forEach(x => {
    termos.push({ re: new RegExp('^' + escRe(x.id) + '$'), qual: x.id });
    termos.push({ re: new RegExp('(^|["\'=\\[])' + escRe(x.id) + '($|["\'\\]])'), qual: x.id });
    termos.push({ re: new RegExp('^' + escRe(x.curto) + '$'), qual: x.curto });
    termos.push({ re: new RegExp('(^|[^\\wÀ-ú])' + escRe(x.emCurto) + '($|[^\\wÀ-ú])'), qual: x.emCurto });
    termos.push({ re: new RegExp('(^|[^\\wÀ-ú])' + escRe(x.nome) + '($|[^\\wÀ-ú])'), qual: x.nome });
    x.nome.split(' ').filter(w => x.curto.split(' ').indexOf(w) < 0).forEach(w => termos.push({ re: new RegExp('(^|[^\\wÀ-ú])' + escRe(w) + '($|[^\\wÀ-ú])'), qual: w }));
  });
  const copias = [];
  foraDaTabela.forEach(t => termos.forEach(m => { if (m.re.test(t.texto)) copias.push('"' + t.texto.slice(0, 50) + '" (' + m.qual + ', linha ' + (app.slice(0, B.ini + t.pos).split('\n').length) + ')'); }));
  add('nomes-so-na-tabela', !copias.length, 'nenhum texto do bloco dos jogos repete o id, o nome ou o pedaço do nome de uma região fora da tabela (' + foraDaTabela.length + ' textos olhados; cópias: ' + (copias.join('; ') || 'nenhuma') + ')');
  const vinteOito = (semComent.match(/%\s*28\b/g) || []).length;
  add('sem-28', vinteOito === 0, 'o bloco dos jogos não faz "% 28" (o mundo usa o tamanho da lista de centros, o motor Jogos.CASAS_DO_CIRCUITO): ' + vinteOito + ' achado(s)');
  const desafioAMao = foraDaTabela.filter(t => /dado\s*(\+|e mais|mais)\s*\d/.test(t.texto)).map(t => '"' + t.texto + '"');
  const doMotor = (semComent.match(/Jogos\.A_MAIS_NO_DESAFIO/g) || []).length;
  add('desafio-do-motor', !desafioAMao.length && doMotor >= 5, 'nenhum texto escreve o bônus do desafio à mão (' + (desafioAMao.join(', ') || 'nenhum') + ') e os textos do desafio leem Jogos.A_MAIS_NO_DESAFIO (' + doMotor + ' leituras, 5 ou mais)');
  const marcosCss = Array.from(new Set((css.match(/data-marco="([a-z]+)"/g) || []).map(s => s.slice(12, -1))));
  const marcoDaVolta = regioes.find(x => 0 >= x.de && 0 <= x.ate).id;
  const semMarco = idsRegiao.filter(id => id !== marcoDaVolta && marcosCss.indexOf(id) < 0);
  add('marcos-do-css', marcosCss.length > 0 && marcosCss.every(m => idsRegiao.indexOf(m) >= 0) && !semMarco.length,
    'os marcos do CSS (' + marcosCss.join(', ') + ') são regiões da tabela, e toda região tem marco (a da casa 0, ' + marcoDaVolta + ', é a da volta e do fim, pelas fitas da largada; sem marco: ' + (semMarco.join(', ') || 'nenhuma') + ')');
  const pecasCss = new Set((css.match(/\.jt-a-([a-z-]+)/g) || []).map(s => s.slice(6)));
  const pecas = Array.from(new Set(M.ambiente.map(a => a[0])));
  const classes = Array.from(new Set(M.ambiente.map(a => a[6]).filter(Boolean)));
  const semRegra = pecas.filter(p => !pecasCss.has(p)).concat(classes.filter(k => css.indexOf('.' + k) < 0));
  add('pecas-do-css', !semRegra.length, 'cada tipo de peça do ambiente tem a regra .jt-a-<peça> no CSS, e cada classe extra também (' + pecas.length + ' tipos, ' + classes.length + ' classe(s); sem regra: ' + (semRegra.join(', ') || 'nenhuma') + ')');
  const movDef = Array.from(new Set((css.match(/--jogo-mov-[a-z0-9-]+(?=\s*:)/g) || [])));
  const movUso = Array.from(new Set((css.match(/var\(\s*--jogo-mov-[a-z0-9-]+/g) || []).map(s => s.replace(/^var\(\s*/, ''))));
  const usadosSemDef = movUso.filter(t => movDef.indexOf(t) < 0), defSemUso = movDef.filter(t => movUso.indexOf(t) < 0);
  add('mov-usados-existem', movUso.length > 0 && !usadosSemDef.length, 'todo token --jogo-mov-* usado no CSS existe (' + movUso.length + ' usados; sem definição: ' + (usadosSemDef.join(', ') || 'nenhum') + ')');
  add('mov-existentes-usados', movDef.length > 0 && !defSemUso.length, 'todo token --jogo-mov-* definido é usado (' + movDef.length + ' definidos; sem uso: ' + (defSemUso.join(', ') || 'nenhum') + ')');
  /* o escopo: os tokens moram no bloco #modal-jogo-trilha, e toda regra que os usa está dentro dele (fora, a duração some calada) */
  const regras = [];
  css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, corpo) => { regras.push({ sel: sel.trim(), corpo }); return m; });
  const defForaDoBloco = regras.filter(x => /--jogo-mov-[a-z0-9-]+\s*:/.test(x.corpo) && x.sel !== '#modal-jogo-trilha').map(x => x.sel.slice(0, 60));
  const usoForaDoBloco = regras.filter(x => /var\(\s*--jogo-mov-/.test(x.corpo) && !x.sel.split(',').every(s => /^#modal-jogo-trilha\s/.test(s.trim()))).map(x => x.sel.slice(0, 60));
  add('mov-no-escopo', movDef.length > 0 && !defForaDoBloco.length && !usoForaDoBloco.length, 'os tokens --jogo-mov-* são definidos só no bloco #modal-jogo-trilha e usados só dentro dele (definidos fora: ' +
    (defForaDoBloco.join('; ') || 'nenhum') + '; usados fora: ' + (usoForaDoBloco.join('; ') || 'nenhum') + ')');
  return { r, M, foraDaTabela, textos };
}

// ---------------------------------------------------------------- execução
console.log('\n=== 0. A prova se confere ===');
conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
Object.keys(VENENOS).forEach(m => VENENOS[m].trocas.forEach(([arq, a]) => conf('a âncora de ' + m + ' aparece uma vez só no ' + (arq === 'app' ? 'app.js' : 'styles.css') + ': ' + a.slice(0, 60),
  (arq === 'app' ? APP : CSS).split(a).length - 1, 1)));
const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
conf('esta prova não tem travessão', TRAV.test(fs.readFileSync(__filename, 'utf8')), false);
let app = APP, css = CSS;
if (MODO) VENENOS[MODO].trocas.forEach(([arq, a, b]) => { if (arq === 'app') app = app.split(a).join(b); else css = css.split(a).join(b); });
if (MODO) conf('o texto conferido é o envenenado', app !== APP || css !== CSS, true);

console.log('\n=== 1. O instrumento vê ===');
const real = conferir(APP, CSS);
conf('a tabela foi lida: ' + real.M.centros.length + ' centros, ' + real.M.regioes.length + ' faixas de região, ' + Object.keys(real.M.lugares).length + ' lugares, ' + real.M.ambiente.length + ' peças de ambiente',
  real.M.centros.length > 0 && real.M.regioes.length > 0 && Object.keys(real.M.lugares).length > 0 && real.M.ambiente.length > 0, true);
conf('os textos do bloco dos jogos são achados (mais de 1.000) e entre eles os de fora da tabela que esta prova vigia ("Mapa da Trilha: ", "Desafio vale o dado + ")',
  real.textos.length > 1000 && ['Mapa da Trilha: ', 'Desafio vale o dado + '].every(s => real.foraDaTabela.some(t => t.texto === s)), true);
conf('os textos DA tabela são achados e ficam de fora da vigia ("no Vale Encantado" está dentro dela)',
  real.textos.some(t => t.texto === 'no Vale Encantado') && !real.foraDaTabela.some(t => t.texto === 'no Vale Encantado'), true);
/* o lado de lá: o que NÃO pode ser acusado */
const inocente = APP.replace('  function regioesDoMundo() {', "  // a Floresta e o Vale Encantado; 'floresta' num comentário; o dado + 2; x % 28\n  /* 'Montanha' e \"Rio\" em comentário de bloco */\n  function regioesDoMundo() {");
conf('o controle do lado de lá é outro texto (a troca achou a âncora)', inocente !== APP, true);
const rInocente = conferir(inocente, CSS);
conf('comentário que cita região, o "dado + 2" e o "% 28" NÃO são acusados', rInocente.r.filter(x => !x.ok).map(x => x.id), []);
conf('o "Vale " da carta ("Vale 8 casas") NÃO é região: existe no bloco e não é acusado', real.foraDaTabela.some(t => t.texto === 'Vale ') && real.r.find(x => x.id === 'nomes-so-na-tabela').ok, true);

console.log('\n=== 2. O mundo ' + (MODO ? '(' + MODO + ')' : 'de agora') + ' ===');
const agora = MODO ? conferir(app, css) : real;
const vistos = [];
agora.r.forEach(x => {
  if (MODO && VENENOS[MODO].alvo === x.id) { if (!x.ok) vistos.push(MODO); conf('VENENO: ' + x.rotulo + ', e quebrou', x.ok, false); }
  else conf(x.rotulo, x.ok, true);
});
if (MODO) conf('o veneno ' + MODO + ' foi visto em "' + VENENOS[MODO].alvo + '"', vistos.indexOf(MODO) >= 0, true);
console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
process.exit(falhas ? 1 : 0);
