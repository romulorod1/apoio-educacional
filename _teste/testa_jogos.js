/* testa_jogos.js (módulo de jogos, J1), sem navegador
 *
 * O motor puro (jogos.js) com baralhos SINTÉTICOS (_jogos_sinteticos.js):
 *   1. o conferidor é o porte fiel do jogos/confere_baralho.py: os dois rodam
 *      nos mesmos baralhos (os bons, os 34 com um defeito cada e os 6 que não
 *      podem ser recusados) e dão as MESMAS mensagens, erro por erro e aviso
 *      por aviso; e o que o aplicativo exige a mais para gravar;
 *   2. a correção de cada tipo, dos dois lados (o que vale e o que não vale);
 *   3. a aprovação com o hash do conteúdo (a carta que mudou volta a conferir);
 *   4. o monte: só as aprovadas, as três opções, a semente, as alternativas
 *      embaralhadas com o mapa;
 *   5. o histórico; 6. a partida da Trilha; 7. o resumo; 8. o aluno do baralho.
 *   9. (J2) as casas de estrela com a carta surpresa fixa e a última volta.
 *  10. (J3) o boneco (só das listas, o mal formado recusado e o campo a mais
 *      tolerado), o desenho, o sorteio, o registro e o visual pelo ano escolar.
 *
 * Venenos (a prova TEM de ver o defeito, e passa dizendo que viu):
 *   --envenenado-sem-equivalente   o número compara o texto, e 6/8 não vale 3/4;
 *   --envenenado-volta-na-hora     a carta errada volta na rodada seguinte;
 *   --envenenado-hash-fixo         o hash não olha o conteúdo: a carta mudada
 *                                  continua aprovada;
 *   --envenenado-pares-subconjunto os pares aceitam um par a menos;
 *   --envenenado-sem-embaralhar    as alternativas ficam na ordem do baralho;
 *   --envenenado-id-nao-texto      a trava do id volta a olhar só o texto: id 123
 *                                  e ["a/b"] passam (a lente A, A1).
 *   --envenenado-surpresa-sem-efeito (J2) a estrela marca a surpresa, mas nem
 *                                  avança nem dá a carta a mais;
 *   --envenenado-partida-dobra     (J2) a mesma partida entra duas vezes no histórico;
 *   --envenenado-boneco-cor-livre  (J3) o boneco aceita qualquer texto como cor;
 *   --envenenado-visual-nao-segue-ano (J3) todo ano escolar vira o lúdico.
 *  11. (J4) o circuito com dado: a partição das casas, as pontes, o dado, a
 *      conta de cada casa, a surpresa, a largada e a professora sempre atrás.
 *   --envenenado-desafio-sem-bonus (J4, ritmo) o desafio anda só o dado, sem o + 2;
 *   --envenenado-sem-teto          (ritmo) sem o teto, uma jogada passa de 8 casas;
 *   --envenenado-em-parte-igual-acerto (ritmo) o em parte anda o dado inteiro;
 *   --envenenado-ponte-para-tras   (J4) uma ponte leva para trás;
 *   --envenenado-sorte-tira-casa   (J4) a surpresa de andar tira casa;
 *   --envenenado-erro-anda         (J4) o erro anda o dado;
 *   --envenenado-largada-sem-surpresa (J4) passar pela largada não dá surpresa;
 *   --envenenado-dado-fora         (J4) o dado mostra 0 e 7;
 *   --envenenado-professora-passa  (J4) a professora pode passar o aluno;
 *   --envenenado-dado-mostra-outro (J4) o dado mostra um número e a professora anda outro;
 *   --envenenado-desligada-segura  (J4) com a opção desligada, a professora segue presa.
 *  12. (J4) as figuras da carta não entregam a resposta: o termômetro com a
 *      escala graduada (51 tracinhos de 0 a 50) e o relógio com os 12 números
 *      e os 60 tracinhos; nenhum texto além da escala.
 *   --envenenado-figura-entrega-resposta (J4) o termômetro escreve o valor ao lado da coluna.
 *  13. (J5) as figurinhas pelo histórico (3 e 8 cartas diferentes, a data da
 *      3ª carta, nada perdido por um erro depois), a ajuda entre alunos (só na
 *      primeira reaparição, nunca para a professora), o duelo (cada acerto
 *      anda 1, ninguém volta, com 1 aluno vira assunto) e a partição das casas
 *      nos três tamanhos, com e sem duelo; 600 partidas com a conta refeita.
 *   --envenenado-carta-conta-duas  (J5) a mesma carta acertada duas vezes conta duas;
 *   --envenenado-figurinha-sem-3   (J5) a figurinha sai com 2 cartas;
 *   --envenenado-professora-ganha-ajuda (J5) a carta que a professora errou dá ajuda a ela;
 *   --envenenado-duelo-com-1-aluno (J5) a casa de duelo existe com um aluno só;
 *   --envenenado-duelo-tira-casa   (J5) quem erra no duelo volta 1 casa.
 *  14. A carta bônus com pergunta (feedback da professora, 04/12/2026): a
 *      surpresa que abre uma carta, acertou anda mais 3; em parte, 2; errou,
 *      nada; a dica tira 1; nunca completa as voltas; uma só por vez; nunca
 *      para a professora com a opção; a ajuda puxa para ela; a partida
 *      guardada antes continua.
 *   --envenenado-bonus-sem-pergunta   a carta bônus anda 3 sem abrir carta;
 *   --envenenado-bonus-vence          a carta bônus completa as voltas;
 *   --envenenado-bonus-dica-de-graca  com a dica, a carta bônus anda os 3;
 *   --envenenado-bonus-em-seguida     a carta bônus não encerra as surpresas da vez;
 *   --envenenado-bonus-para-professora a professora (com a opção) ganha a carta bônus;
 *   --envenenado-bonus-pesos-antigos  a ajuda volta a puxar para as que só andam;
 *   --envenenado-bonus-promete-demais a carta bônus sai a 2 da chegada (promete 3, anda 1);
 *   --envenenado-bonus-some-cedo      a carta bônus some antes do necessário perto da chegada;
 *   --envenenado-bonus-gasta-ajuda    a carta bônus consome a ajuda entre alunos pendente.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const S = require('./_jogos_sinteticos.js');

const RAIZ = path.join(__dirname, '..');
const FONTE = fs.readFileSync(path.join(RAIZ, 'jogos.js'), 'utf8').replace(/\r\n/g, '\n');
const VENENOS = {
  '--envenenado-sem-equivalente': ["      if (igual(dado, certo)) return { resultado: 'certo' };\n", "      if (igual(dado, certo) && (typeof resposta !== 'string' || resposta.indexOf('/') < 0 || irredutivel(resposta))) return { resultado: 'certo' };\n"],
  '--envenenado-volta-na-hora': ['var VOLTA_EM_RODADAS = 3;', 'var VOLTA_EM_RODADAS = 1;'],
  '--envenenado-hash-fixo': ["    var s = canonico(c);\n    return fnv(s) + fnv('j1|' + s);", "    var s = 'fixo';\n    return fnv(s) + fnv('j1|' + s);"],
  '--envenenado-pares-subconjunto': ["      return { resultado: JSON.stringify(dados) === JSON.stringify(esperados) ? 'certo' : 'errado' };",
    "      return { resultado: dados.every(function (x) { return esperados.indexOf(x) >= 0; }) ? 'certo' : 'errado' };"],
  '--envenenado-sem-embaralhar': ['        item.ordem = embaralhar(idx, aleatorio);', '        item.ordem = idx;'],
  '--envenenado-id-nao-texto': ['    if (!falso(id) && !idBom) erros.push(', "    if (typeof id === 'string' && id && !idBom) erros.push("],
  // J2: a estrela marca a surpresa, mas o efeito não acontece
  '--envenenado-surpresa-sem-efeito': ["        if (tipoSurpresa === 'avanca') { e.posicoes[jog.id] = Math.min(e.casas, e.posicoes[jog.id] + 1); reg.andou = anda + 1; }\n        else maisUma = true;",
    "        if (false) maisUma = true;"],
  // J2: a mesma partida grava duas vezes no histórico
  '--envenenado-partida-dobra': ['    if (feitas.indexOf(partidaId) >= 0) return { historico: antes, jaEstava: true };', '    if (false) return { historico: antes, jaEstava: true };'],
  // J3: o boneco aceita qualquer texto de cor (a cor deixa de vir da paleta)
  '--envenenado-boneco-cor-livre': ["    if (!b.cores.every(function (c) { return naLista(CORES_DA_ROUPA, c); })) return null;",
    "    if (!b.cores.every(function (c) { return typeof c === 'string'; })) return null;"],
  // J3: o visual não segue o ano (todo ano vira lúdico)
  '--envenenado-visual-nao-segue-ano': ["  function visualPadraoDoAno(ano) { return VISUAL_DO_ANO[String(ano || '')] || null; }",
    "  function visualPadraoDoAno(ano) { return VISUAL_DO_ANO[String(ano || '')] ? 'ludico' : null; }"],
  // J4: o dado e o circuito
  '--envenenado-desafio-sem-bonus': ["    if (tipo === 'desafio') base = d + A_MAIS_NO_DESAFIO - (dica ? 1 : 0);", "    if (tipo === 'desafio') base = d - (dica ? 1 : 0);"],
  '--envenenado-ponte-para-tras': ['  var PONTES = { 4: 7, 18: 20 };', '  var PONTES = { 4: 7, 18: 13 };'],
  // o ritmo (02/12/2026): sem o teto, a jogada passa de 8 casas; o em parte anda o dado inteiro, como o acerto
  // a revisão do ritmo: com a dica, o acerto andava 0 (dado 1) e a chegada exata não completava
  '--envenenado-dica-anda-zero': ["    else base = Math.max(1, d - (dica ? 1 : 0));    // assunto: o acerto anda pelo menos 1, mesmo com a dica", "    else base = d - (dica ? 1 : 0);"],
  '--envenenado-dica-nao-chega': ["    if (tipo === 'chegada') return { anda: e.meta - pos, ponte: false };   // acertar sempre completa as voltas, com ou sem a dica", "    if (tipo === 'chegada') base = d - (dica ? 1 : 0); else"],
  '--envenenado-sem-teto': ['  var TETO_DA_JOGADA = 8, A_MAIS_NO_DESAFIO = 2, A_MENOS_EM_PARTE = 1;', '  var TETO_DA_JOGADA = 99, A_MAIS_NO_DESAFIO = 2, A_MENOS_EM_PARTE = 1;'],
  '--envenenado-em-parte-igual-acerto': ['  var TETO_DA_JOGADA = 8, A_MAIS_NO_DESAFIO = 2, A_MENOS_EM_PARTE = 1;', '  var TETO_DA_JOGADA = 8, A_MAIS_NO_DESAFIO = 2, A_MENOS_EM_PARTE = 0;'],
  // J4 (lente A): só acertar completa as voltas; o em parte e a surpresa passam da casa antes da chegada
  '--envenenado-em-parte-vence': ['  function andaEmParte(e, pos, d) { return Math.max(0, Math.min(e.meta - 1 - pos, d - A_MENOS_EM_PARTE)); }', '  function andaEmParte(e, pos, d) { return Math.max(0, Math.min(e.meta - pos, d - A_MENOS_EM_PARTE)); }'],
  '--envenenado-surpresa-vence': ['      if (n) quantas += andarAte(e, id, Math.min(e.meta - 1, e.posicoes[id] + n), caminho, false);',
    '      if (n) quantas += andarAte(e, id, Math.min(e.meta, e.posicoes[id] + n), caminho, false);'],
  // J4 (lente A): o termômetro com 1e17 não é encostado na borda da faixa
  '--envenenado-figura-1e17': ['    var g = Math.max(GRAUS_MIN, Math.min(GRAUS_MAX, Number(graus)));', '    var g = Number(graus);'],
  '--envenenado-sorte-tira-casa': ['      if (n) quantas += andarAte(e, id, Math.min(e.meta - 1, e.posicoes[id] + n), caminho, false);',
    '      if (n) e.posicoes[id] = Math.max(0, e.posicoes[id] - n);'],
  '--envenenado-erro-anda': ["      } else if (res === 'em_parte') {", "      } else if (res === 'errado') { larg += andarAte(e, jog.id, Math.min(e.meta - 1, pos + dado), cam, false);\n      } else if (res === 'em_parte') {"],
  '--envenenado-largada-sem-surpresa': ['      if (p % CASAS_DO_CIRCUITO === 0 && p < e.meta) largadas++;', '      if (false) largadas++;'],
  '--envenenado-dado-fora': ['var FACES_DO_DADO = [1, 2, 3, 4, 5, 6];', 'var FACES_DO_DADO = [0, 1, 2, 3, 4, 5, 6, 7];'],
  // J4, a professora sempre atrás (pedido do dono)
  '--envenenado-professora-passa': ['  function limiteDaProfessora(e) { return alunoMaisAtrasado(e) - FOLGA_DA_PROFESSORA; }',
    '  function limiteDaProfessora(e) { return alunoMaisAtrasado(e) + 6; }'],
  '--envenenado-dado-mostra-outro': ['      e.dado = { valor: valor, jogadorId', '      e.dado = { valor: faces[0], jogadorId'],
  '--envenenado-desligada-segura': ['    return !!(e.professoraAtras && e.professora && id === e.professora && e.jogadores.length > 1);',
    '    return !!(e.professora && id === e.professora && e.jogadores.length > 1);'],
  // J4: a figura do termômetro escreve o valor de volta (o defeito que o dono viu)
  // J5
  '--envenenado-carta-conta-duas': ['      if (q) porChave[k].certas[ck] = q;',
    "      if (q) for (var vz = 0; vz < (hist[ck].vezes || 1); vz++) porChave[k].certas[ck + '#' + vz] = q;"],
  '--envenenado-figurinha-sem-3': ['var CARTAS_DA_FIGURINHA = 3, CARTAS_DA_DOURADA = 8;', 'var CARTAS_DA_FIGURINHA = 2, CARTAS_DA_DOURADA = 8;'],
  '--envenenado-professora-ganha-ajuda': ["      if (res === 'errado' && e.ajuda && jog.id !== e.professora) e.ajudas[a.cartaId] = jog.id;",
    "      if (res === 'errado' && e.ajuda) e.ajudas[a.cartaId] = jog.id;"],
  '--envenenado-duelo-com-1-aluno': ['    var comDuelo = opcoes.duelo === true && nAlunos >= 2;', '    var comDuelo = opcoes.duelo === true && nAlunos >= 1;'],
  '--envenenado-duelo-tira-casa': ["      if (rs[id] !== 'certo') return;", "      if (rs[id] !== 'certo') { e.posicoes[id] = Math.max(0, e.posicoes[id] - 1); return; }"],
  '--envenenado-figura-entrega-resposta': ["      s += '<circle class=\"jg-fig-coluna\" cx=\"62\" cy=\"286\" r=\"24\"/>",
    "      s += '<text class=\"jg-fig-texto\" x=\"80\" y=\"' + yv + '\" font-size=\"12\">' + g + '°</text>';\n      s += '<circle class=\"jg-fig-coluna\" cx=\"62\" cy=\"286\" r=\"24\"/>"],
  // a carta bônus com pergunta (04/12/2026)
  '--envenenado-bonus-sem-pergunta': ['      if (s === SURPRESA_COM_PERGUNTA) return { feitas: feitas, maisUma: maisUma, bonus: true };',
    '      if (s === SURPRESA_COM_PERGUNTA) { quantas += andarAte(e, id, Math.min(e.meta - 1, e.posicoes[id] + VALE_DO_BONUS), caminho, false); continue; }'],
  '--envenenado-bonus-vence': ['    return Math.max(0, Math.min(e.meta - 1 - pos, base));', '    return Math.max(0, Math.min(e.meta - pos, base));'],
  '--envenenado-bonus-dica-de-graca': ["    var base = resultado === 'certo' ? VALE_DO_BONUS - (dica ? 1 : 0) :", "    var base = resultado === 'certo' ? VALE_DO_BONUS :"],
  '--envenenado-bonus-em-seguida': ['      if (s === SURPRESA_COM_PERGUNTA) return { feitas: feitas, maisUma: maisUma, bonus: true };',
    '      if (s === SURPRESA_COM_PERGUNTA && quantas > 0) continue;\n      if (s === SURPRESA_COM_PERGUNTA) return { feitas: feitas, maisUma: maisUma, bonus: true };'],
  '--envenenado-bonus-para-professora': ['      if (ehProfessoraSegura(e, id) && (ANDA_DA_SURPRESA[s] !== 0 || s === SURPRESA_COM_PERGUNTA)) return false;',
    '      if (ehProfessoraSegura(e, id) && ANDA_DA_SURPRESA[s] !== 0) return false;'],
  // a revisão adversarial do PR #273: a carta que promete 3 e anda 1, a carta que some cedo demais, a carta bônus que gasta a ajuda
  '--envenenado-bonus-promete-demais': ['(e.posicoes[id] + VALE_DO_BONUS > e.meta - 1 || !proximaCarta(e))', '(e.posicoes[id] >= e.meta - 1 || !proximaCarta(e))'],
  '--envenenado-bonus-some-cedo': ['(e.posicoes[id] + VALE_DO_BONUS > e.meta - 1 || !proximaCarta(e))', '(e.posicoes[id] + VALE_DO_BONUS + 4 > e.meta - 1 || !proximaCarta(e))'],
  '--envenenado-bonus-gasta-ajuda': ['    if (res === \'errado\' && e.ajuda && jog.id !== e.professora && !pendente) e.ajudas[a.cartaId] = jog.id;',
    '    if (res === \'errado\' && e.ajuda && jog.id !== e.professora) e.ajudas[a.cartaId] = jog.id;\n    else if (e.ajudas) delete e.ajudas[a.cartaId];'],
  '--envenenado-bonus-pesos-antigos': ['  var PESO_DA_AJUDA = { avanca1: 1, avanca2: 1, mais_uma: 1, escudo: 1, vale3: 6 };', '  var PESO_DA_AJUDA = { avanca1: 1, avanca2: 3, mais_uma: 2, escudo: 1, vale3: 0 };']
};
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);

let passes = 0, falhas = 0;
const vistos = [];
function conf(rotulo, obtido, esperado) {
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (ok) passes++; else falhas++;
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo + (ok ? '' : '  [obtido: ' + JSON.stringify(obtido).slice(0, 400) + ' | esperado: ' + JSON.stringify(esperado).slice(0, 300) + ']'));
  return ok;
}
/* A propriedade que um veneno quebra: no modo dele, ela TEM de falhar. */
function prop(rotulo, ok, venenos) {
  if (MODO && [].concat(venenos || []).indexOf(MODO) >= 0) { if (!ok) vistos.push(MODO); return conf('VENENO visto: ' + rotulo + ', e quebrou', ok, false); }
  return conf(rotulo, ok, true);
}
const secao = t => console.log('\n=== ' + t + ' ===');

secao('0. A prova se confere');
conf('nenhum veneno desconhecido foi pedido', desconhecidos, []);
Object.keys(VENENOS).forEach(m => conf('a âncora de ' + m + ' aparece uma vez só no jogos.js', FONTE.split(VENENOS[m][0]).length - 1, 1));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jogos_'));
let codigo = FONTE;
if (MODO) codigo = FONTE.split(VENENOS[MODO][0]).join(VENENOS[MODO][1]);
const CAMINHO = path.join(TMP, 'jogos.js');
fs.writeFileSync(CAMINHO, codigo);
const J = require(CAMINHO);
if (MODO) conf('o jogos.js carregado é o envenenado', codigo !== FONTE, true);
const TRAV = new RegExp('[' + String.fromCharCode(0x2013, 0x2014) + ']');
conf('o jogos.js, o conferidor, o publicador, os sintéticos e esta prova não têm travessão',
  ['jogos.js', 'jogos/confere_baralho.py', 'jogos/publicar_baralhos.py', '_teste/_jogos_sinteticos.js', '_teste/testa_jogos.js']
    .map(f => TRAV.test(fs.readFileSync(path.join(RAIZ, f), 'utf8'))), [false, false, false, false, false]);

// ====================================================================
secao('1. O conferidor: o jogos.js e o confere_baralho.py dizem o mesmo');
const bons = [['Ana', S.baralhoAna()], ['Leo', S.baralhoLeo()], ['grande', S.baralhoGrande(64)]];
const defeitos = S.comDefeito();
const semDef = S.semDefeito();
const todos = bons.map(([n, d]) => ({ nome: 'bom: ' + n, d })).concat(defeitos.map(x => ({ nome: 'defeito: ' + x.nome, d: x.d })), semDef.map(x => ({ nome: 'aceito: ' + x.nome, d: x.d })));
const arquivos = todos.map((x, i) => { const p = path.join(TMP, 'b' + i + '.json'); fs.writeFileSync(p, JSON.stringify(x.d)); return p; });
const PYTHON = process.env.PYTHON || 'python';
const py = spawnSync(PYTHON, ['-X', 'utf8', path.join(RAIZ, 'jogos', 'confere_baralho.py'), '--json'].concat(arquivos), { encoding: 'utf8', timeout: 60000 });
let saidaPy = null;
try { saidaPy = JSON.parse(py.stdout); } catch (e) { saidaPy = null; }
conf('o conferidor em Python rodou e respondeu em JSON (' + arquivos.length + ' baralhos)', !!saidaPy && Object.keys(saidaPy).length, arquivos.length);
if (!saidaPy) console.log((py.stdout || '') + (py.stderr || ''));
// a mensagem da conta ilegível traz o erro do Python (ZeroDivisionError e afins): compara até os dois-pontos
const corta = l => l.map(m => /: conta ilegível: /.test(m) && !/caractere não permitido/.test(m) ? m.replace(/(: conta ilegível:).*$/, '$1') : m);
let iguais = 0;
todos.forEach((x, i) => {
  const js = J.conferirBaralho(x.d), p = saidaPy ? saidaPy[arquivos[i]] : null;
  const ok = !!p && !p.quebrou && JSON.stringify(corta(js.erros)) === JSON.stringify(corta(p.erros)) && JSON.stringify(js.avisos) === JSON.stringify(p.avisos);
  if (ok) iguais++;
  else console.log('   diferença em ' + x.nome + ': js ' + JSON.stringify([js.erros, js.avisos]) + ' | py ' + JSON.stringify(p));
});
conf('os ' + todos.length + ' baralhos: as mesmas mensagens nos dois, erro por erro e aviso por aviso', iguais, todos.length);
// o instrumento vê: os defeitos dão o erro esperado (e só os bons e os aceitos passam limpos)
bons.forEach(([n, d]) => conf('o baralho sintético ' + n + ' passa sem erro (' + d.cartas.length + ' cartas)', J.conferirBaralho(d).erros, []));
defeitos.forEach(x => {
  const r = J.conferirBaralho(x.d), lista = x.tipo === 'aviso' ? r.avisos : r.erros;
  conf('recusa (' + x.tipo + '): ' + x.nome, lista.some(m => m.indexOf(x.espera) === 0), true);
  if (x.tipo === 'aviso') conf('   e o aviso não recusa: ' + x.nome, r.erros, []);
});
semDef.forEach(x => conf('aceita: ' + x.nome, J.conferirBaralho(x.d).erros, []));
conf('o que não é baralho não quebra o conferidor: vira erro', [J.conferirBaralho(null).erros.length > 0, J.conferirBaralho([1]).erros.length > 0,
  J.conferirBaralho({ baralho: 'x', cartas: 'y' }).erros.length > 0, J.conferirBaralho({ formato: 1, baralho: {}, cartas: [7, null] }).erros.length > 0], [true, true, true, true]);

secao('1b. O que o aplicativo exige a mais para gravar');
const ana = S.baralhoAna();
conf('o baralho bom passa', J.conferirParaGravar(ana).erros, []);
conf('formato 2 é recusado', J.conferirParaGravar(Object.assign({}, ana, { formato: 2 })).erros[0], 'formato 2, e o aplicativo lê o formato 1');
conf('sem formato é recusado', J.conferirParaGravar(Object.assign({}, ana, { formato: undefined })).erros[0], 'formato ausente, e o aplicativo lê o formato 1');
const barra = JSON.parse(JSON.stringify(ana)); barra.baralho.id = 'ana/../outro';
conf('id com barra é recusado (vira nome de documento na nuvem)', J.conferirParaGravar(barra).erros.some(e => /^id do baralho com caractere/.test(e)), true);
const acento = JSON.parse(JSON.stringify(ana)); acento.baralho.id = 'frações';
conf('id com acento é recusado', J.conferirParaGravar(acento).erros.some(e => /^id do baralho com caractere/.test(e)), true);
const enorme = JSON.parse(JSON.stringify(ana)); enorme.baralho.fontes = ['x'.repeat(J.TETO_DO_BARALHO)];
conf('o baralho maior que o teto é recusado', J.conferirParaGravar(enorme).erros.some(e => /^baralho grande demais/.test(e)), true);
const arq = J.lerArquivoDeBaralhos(JSON.stringify([S.baralhoAna(), defeitos[0].d, S.baralhoLeo()]));
conf('a lista num arquivo: dois entram e o com defeito é recusado com o motivo', [arq.baralhos.map(b => b.baralho.id), arq.recusas.length, /^travessão em:/.test(arq.recusas[0].erros[0])],
  [['ana-fracoes', 'leo-ciencias'], 1, true]);
conf('o mesmo baralho duas vezes no arquivo: o segundo é recusado', J.lerArquivoDeBaralhos(JSON.stringify([S.baralhoLeo(), S.baralhoLeo()])).recusas[0].erros.slice(-1)[0],
  'o mesmo baralho aparece duas vezes no arquivo: leo-ciencias');
conf('o arquivo que não é JSON vira recusa, sem quebrar', J.lerArquivoDeBaralhos('{ não é json').recusas[0].erros, ['o arquivo não é um JSON válido']);
conf('o arquivo com BOM é lido', J.lerArquivoDeBaralhos('﻿' + JSON.stringify(S.baralhoLeo())).baralhos.length, 1);

secao('1c. O id que não é texto, e o aplicativo e o publicador dizem o mesmo');
const comId = id => { const d = JSON.parse(JSON.stringify(S.baralhoLeo())); d.baralho.id = id; return d; };
const ruinsDeId = [['número', 123], ['lista com barra', ['a/b']], ['lista de pontos', ['..', '..']], ['objeto com toString nulo', { toString: null }], ['texto com barra', 'a/b'], ['verdadeiro', true]];
ruinsDeId.forEach(([nome, id]) => {
  let r = null, lancou = '';
  try { r = J.lerArquivoDeBaralhos(JSON.stringify([comId(id)])); } catch (e) { lancou = e.message; }
  prop('o id ' + nome + ' (' + JSON.stringify(id) + ') é recusado na importação, sem lançar, com o motivo',
    !lancou && !!r && r.baralhos.length === 0 && r.recusas.length === 1 && r.recusas[0].erros.some(e => /^id do baralho com caractere que não serve/.test(e)),
  nome === 'texto com barra' ? [] : '--envenenado-id-nao-texto');
});
const cartaObjeto = JSON.parse(JSON.stringify(S.baralhoLeo())); cartaObjeto.cartas[0].id = { toString: null };
let lancouCarta = '';
let rc = null;
try { rc = J.lerArquivoDeBaralhos(JSON.stringify(cartaObjeto)); } catch (e) { lancouCarta = e.message; }
conf('a carta com id objeto (toString nulo) não faz o conferidor lançar, e é recusada', [lancouCarta, rc && rc.baralhos.length, rc && rc.recusas[0].erros.some(e => /^carta com id que não é texto/.test(e))], ['', 0, true]);
const cartaNumero = JSON.parse(JSON.stringify(S.baralhoLeo())); cartaNumero.cartas[0].id = 7;
conf('a carta com id número é recusada', J.conferirParaGravar(cartaNumero).erros, ['carta com id que não é texto: 7']);
// o publicador (Python) e o jogos.js, nas mesmas entradas: as mesmas mensagens
const enormeUtf16 = JSON.parse(JSON.stringify(S.baralhoLeo())); enormeUtf16.baralho.fontes = ['ç'.repeat(400000) + String.fromCodePoint(0x1F600).repeat(220000)];
const quaseNoTeto = JSON.parse(JSON.stringify(S.baralhoLeo())); quaseNoTeto.baralho.fontes = [String.fromCodePoint(0x1F600).repeat(395000)];
const casosGravar = [['bom', S.baralhoLeo()]].concat(ruinsDeId.filter(x => x[0] !== 'objeto com toString nulo').map(([n, id]) => ['id ' + n, comId(id)]),
  [['id objeto', comId({ a: 1 })], ['formato 2', Object.assign(S.baralhoLeo(), { formato: 2 })], ['formato true', Object.assign(S.baralhoLeo(), { formato: true })],
    ['formato texto', Object.assign(S.baralhoLeo(), { formato: '1' })], ['formato nulo', Object.assign(S.baralhoLeo(), { formato: null })],
    ['sem formato', (() => { const d = S.baralhoLeo(); delete d.formato; return d; })()], ['carta com id número', cartaNumero],
    ['acima do teto em UTF-16', enormeUtf16], ['abaixo do teto em UTF-16 (o emoji conta 2)', quaseNoTeto], ['não é objeto', [1, 2]]]);
const arqCasos = path.join(TMP, 'casos_gravar.json');
fs.writeFileSync(arqCasos, JSON.stringify(casosGravar.map(c => c[1])));
const prog = path.join(TMP, 'gravar.py');
fs.writeFileSync(prog, ['import json, sys', 'sys.path.insert(0, ' + JSON.stringify(path.join(RAIZ, 'jogos')) + ')', 'import publicar_baralhos as p',
  'casos = json.load(open(sys.argv[1], encoding="utf-8"))', 'print(json.dumps([p.conferir_para_gravar(d) for d in casos], ensure_ascii=False))',
  'ok = open(sys.argv[2], "w", encoding="utf-8"); ok.write("{\\"formato\\": NaN, \\"baralho\\": {}}"); ok.close()',
  'b, r = p.ler_baralhos([sys.argv[2]])', 'print(json.dumps([len(b), r], ensure_ascii=False))', ''].join('\n'));
const pg = spawnSync(PYTHON, ['-X', 'utf8', prog, arqCasos, path.join(TMP, 'nan.json')], { encoding: 'utf8', timeout: 60000 });
const linhasPy = (pg.stdout || '').trim().split('\n');
let deGravar = null, deNan = null;
try { deGravar = JSON.parse(linhasPy[0]); deNan = JSON.parse(linhasPy[1]); } catch (e) { console.log((pg.stdout || '') + (pg.stderr || '')); }
conf('o publicador respondeu aos ' + casosGravar.length + ' casos', !!deGravar && deGravar.length, casosGravar.length);
let iguaisGravar = 0;
casosGravar.forEach(([nome, d], i) => {
  const js = J.conferirParaGravar(d).erros, py = deGravar ? deGravar[i] : null;
  if (JSON.stringify(js) === JSON.stringify(py)) iguaisGravar++;
  else console.log('   diferença em ' + nome + ': js ' + JSON.stringify(js).slice(0, 300) + ' | py ' + JSON.stringify(py).slice(0, 300));
});
prop('o jogos.js e o publicador dão as mesmas mensagens nos ' + casosGravar.length + ' casos (id, formato, id da carta, teto em UTF-16)', iguaisGravar === casosGravar.length,
  '--envenenado-id-nao-texto');
conf('o teto conta em unidades UTF-16: o de cima é recusado e o de baixo passa, nos dois',
  [J.conferirParaGravar(enormeUtf16).erros.some(e => /^baralho grande demais/.test(e)), J.conferirParaGravar(quaseNoTeto).erros], [true, []]);
conf('o publicador recusa NaN no arquivo (o JSON do aplicativo não tem NaN)', !!deNan && deNan[0] === 0 && /não é um JSON legível \(ValueError\)/.test(deNan[1][0]), true);

// ====================================================================
secao('2. A correção, dos dois lados');
const C = Object.fromEntries(S.baralhoAna().cartas.map(c => [c.id, c]));
const r = (c, x) => J.corrigir(c, x).resultado;
conf('alternativas: a certa vale, as outras não, e o booleano não é índice',
  [r(C['fr-01'], 0), r(C['fr-01'], 1), r(C['fr-01'], 3), r(Object.assign({}, C['fr-01'], { certa: 1 }), true)], ['certo', 'errado', 'errado', 'errado']);
prop('número: a fração equivalente vale (2/4, 0,5 e 0.5 para 1/2)', [r(C['fr-02'], '1/2'), r(C['fr-02'], '2/4'), r(C['fr-02'], '0,5'), r(C['fr-02'], '0.5'), r(C['fr-02'], ' 1 / 2 ')].join() === ['certo', 'certo', 'certo', 'certo', 'certo'].join(), '--envenenado-sem-equivalente');
conf('número: o valor errado, o vazio, o texto e o número misto não valem', [r(C['fr-02'], '1/3'), r(C['fr-02'], ''), r(C['fr-02'], 'meio'), r(C['fr-02'], '1 1/2'), r(C['fr-02'], '1/0')],
  ['errado', 'errado', 'errado', 'errado', 'errado']);
conf('número com simplificar: só a fração irredutível vale', [r(C['fr-03'], '3/4'), r(C['fr-03'], '6/8'), r(C['fr-03'], '0,75'), r(C['fr-03'], '1/4')], ['certo', 'errado', 'errado', 'errado']);
conf('número com unidade: com ou sem a unidade escrita', [r(C['fr-06'], '180'), r(C['fr-06'], '180 minutos'), r(C['fr-06'], 180), r(C['fr-06'], '18')], ['certo', 'certo', 'certo', 'errado']);
conf('número com aceita: o que está na lista vale', [r(C['fr-09'], '1/2'), r(C['fr-09'], '0,5'), r(C['fr-09'], '0,4')], ['certo', 'certo', 'errado']);
conf('vf: verdadeiro e falso; o texto "true" não vale', [r(C['fr-04'], true), r(C['fr-04'], false), r(C['fr-04'], 'true')], ['certo', 'errado', 'errado']);
const pares = C['fr-05'].pares;
prop('pares: o conjunto exato vale em qualquer ordem; um par a menos, um a mais ou trocado não',
  [r(C['fr-05'], pares.slice().reverse()), r(C['fr-05'], pares.slice(0, 2)), r(C['fr-05'], pares.concat([['2/4', '0,5']])), r(C['fr-05'], [['1/2', '0,25'], ['1/4', '0,5'], ['3/4', '0,75']])].join() === ['certo', 'errado', 'errado', 'errado'].join(), '--envenenado-pares-subconjunto');
conf('aberta: a professora decide', J.corrigir(C['fr-08'], 'qualquer coisa'), { resultado: 'professora', motivo: 'a professora decide' });

// ====================================================================
secao('3. A aprovação, com o hash do conteúdo');
const d0 = S.baralhoAna();
let ap = J.mudarAprovacao(d0, null, { 'fr-01': 'aprovada', 'fr-02': 'aprovada', 'fr-03': 'fora', 'nao-existe': 'aprovada' }, '2026-12-01T10:00:00.000Z');
conf('aprovar e tirar: o estado de cada carta, e a carta que não existe é ignorada', [J.estadoDasCartas(d0, ap)['fr-01'], J.estadoDasCartas(d0, ap)['fr-03'], J.estadoDasCartas(d0, ap)['fr-04'], ap.cartas['nao-existe']],
  ['aprovada', 'fora', 'para_conferir', undefined]);
conf('a contagem', J.contarEstados(d0, ap), { aprovada: 2, fora: 1, para_conferir: 7, total: 10 });
conf('a aprovação de antes não mudou (sem efeito colateral)', J.mudarAprovacao(d0, ap, { 'fr-01': 'para_conferir' }, 'x') !== ap && ap.cartas['fr-01'] === 'aprovada', true);
const d1 = JSON.parse(JSON.stringify(d0)); d1.cartas[1].explicacao = 'Outra explicação, revista.';
prop('republicado com a carta 2 mudada: ela volta a "para conferir"; a 1 continua aprovada e a 3 fora',
  JSON.stringify([J.estadoDasCartas(d1, ap)['fr-02'], J.estadoDasCartas(d1, ap)['fr-01'], J.estadoDasCartas(d1, ap)['fr-03']]) === JSON.stringify(['para_conferir', 'aprovada', 'fora']), '--envenenado-hash-fixo');
const ordemTrocada = JSON.parse(JSON.stringify(d0)); ordemTrocada.cartas = ordemTrocada.cartas.map(c => { const o = {}; Object.keys(c).reverse().forEach(k => { o[k] = c[k]; }); return o; });
conf('as chaves em outra ordem (o baralho que volta da nuvem) não mudam o hash', J.estadoDasCartas(ordemTrocada, ap)['fr-01'], 'aprovada');
const soEstado = JSON.parse(JSON.stringify(d0)); soEstado.cartas[0].estado = 'aprovada';
conf('o campo estado não é conteúdo (não muda o hash)', J.hashDaCarta(soEstado.cartas[0]), J.hashDaCarta(d0.cartas[0]));
conf('o hash tem 16 dígitos hexadecimais', /^[0-9a-f]{16}$/.test(J.hashDaCarta(d0.cartas[0])), true);

// ====================================================================
secao('4. O monte');
const todasAprov = J.mudarAprovacao(d0, null, Object.fromEntries(d0.cartas.map(c => [c.id, 'aprovada'])), 'x');
const apMeio = J.mudarAprovacao(d0, null, { 'fr-01': 'aprovada', 'fr-02': 'aprovada', 'fr-04': 'aprovada', 'fr-05': 'aprovada', 'fr-03': 'fora' }, 'x');
const m1 = J.montarMonte(d0, apMeio, {}, 'novas_e_erradas', 42);
conf('só as aprovadas entram (a fora e as para conferir, não)', m1.cartas.map(x => x.cartaId).sort(), ['fr-01', 'fr-02', 'fr-04', 'fr-05']);
conf('a mesma semente dá o mesmo monte', JSON.stringify(J.montarMonte(d0, todasAprov, {}, 'repetir', 'aula-1')), JSON.stringify(J.montarMonte(d0, todasAprov, {}, 'repetir', 'aula-1')));
const ordens = new Set([1, 2, 3, 4, 5, 6].map(s => J.montarMonte(d0, todasAprov, {}, 'repetir', s).cartas.map(x => x.cartaId).join(',')));
conf('sementes diferentes dão ordens diferentes (6 sementes, mais de 3 ordens)', ordens.size > 3, true);
const altOrdens = new Set([1, 2, 3, 4, 5, 6, 7, 8].map(s => J.montarMonte(d0, todasAprov, {}, 'repetir', s).cartas.find(x => x.cartaId === 'fr-01').ordem.join('')));
prop('as alternativas saem embaralhadas (8 sementes, mais de 2 ordens)', altOrdens.size > 2, '--envenenado-sem-embaralhar');
const it = J.montarMonte(d0, todasAprov, {}, 'repetir', 9).cartas.find(x => x.cartaId === 'fr-01');
conf('o mapa guardado corrige: a posição da certa na tela vira o índice original certo',
  [J.corrigir(C['fr-01'], J.indiceOriginal(it, it.certaNaTela)).resultado, J.corrigir(C['fr-01'], J.indiceOriginal(it, (it.certaNaTela + 1) % 4)).resultado], ['certo', 'errado']);
const H0 = {};
let hist = J.registrarResposta(H0, 'ana-fracoes', 'fr-01', 'certo', '2026-11-20');
hist = J.registrarResposta(hist, 'ana-fracoes', 'fr-02', 'errado', '2026-11-20');
hist = J.registrarResposta(hist, 'ana-fracoes', 'fr-04', 'em_parte', '2026-11-20');
const novas = J.montarMonte(d0, apMeio, hist, 'novas', 1), padrao = J.montarMonte(d0, apMeio, hist, undefined, 1), rep = J.montarMonte(d0, apMeio, hist, 'repetir', 1);
conf('"Só as novas": só a que ele nunca viu', novas.cartas.map(x => x.cartaId), ['fr-05']);
conf('"Novas e as que errou" (o padrão): a nova, a errada e a em parte; a certa fica de fora', [padrao.opcao, padrao.cartas.map(x => x.cartaId).sort()], ['novas_e_erradas', ['fr-02', 'fr-04', 'fr-05']]);
conf('"Pode repetir": todas, a nunca vista primeiro', [rep.cartas.length, rep.cartas[0].cartaId], [4, 'fr-05']);
conf('o monte diz quantas ele não viu e quantas errou', [padrao.aprovadas, padrao.naoVistas, padrao.erradasDaUltima, J.fraseDoQueFalta(padrao)], [4, 1, 2, 'Ainda não viu 1 das 4 cartas.']);
const histTudo = ['fr-01', 'fr-02', 'fr-04', 'fr-05'].reduce((h, id) => J.registrarResposta(h, 'ana-fracoes', id, 'certo', '2026-11-21'), {});
const acabou = J.montarMonte(d0, apMeio, histTudo, 'novas', 1);
conf('quando acabam as novas, o monte vem vazio e diz por quê', [acabou.cartas.length, acabou.vazioPor, J.fraseDoQueFalta(acabou)], [0, 'acabaram_as_novas', 'Já viu todas as 4 cartas aprovadas.']);
conf('sem nenhuma aprovada, o motivo é outro', J.montarMonte(d0, null, {}, 'novas', 1).vazioPor, 'nenhuma_aprovada');
const apVelha = J.mudarAprovacao(d0, null, { 'fr-02': 'aprovada' }, 'x');
prop('a aprovada cujo conteúdo mudou não entra no monte', J.montarMonte(d1, apVelha, {}, 'repetir', 1).cartas.length === 0, '--envenenado-hash-fixo');

// ====================================================================
secao('5. O histórico');
conf('a resposta registrada: vezes, a data em dd/mm/aaaa e o resultado', hist['ana-fracoes/fr-02'], { vezes: 1, ultima: '20/11/2026', resultado: 'errado' });
const h2 = J.registrarResposta(hist, 'ana-fracoes', 'fr-02', 'certo', '21/11/2026');
conf('a segunda vez soma, e o que recebeu não muda (J5: o primeiro acerto ganha a data em "acertou")', [h2['ana-fracoes/fr-02'], hist['ana-fracoes/fr-02'].vezes], [{ vezes: 2, ultima: '21/11/2026', resultado: 'certo', acertou: '21/11/2026' }, 1]);
let lancou = '';
try { J.registrarResposta(hist, 'ana-fracoes', 'fr-02', 'quase', '2026-11-20'); } catch (e) { lancou = e.message; }
conf('resultado inválido é recusado', lancou, 'resultado inválido: quase');

// ====================================================================
secao('6. A partida da Trilha');
const premios = Object.fromEntries(d0.cartas.map(c => [c.id, c.premio]));
let e = J.novaPartida({ jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'p', nome: 'Professora' }], monte: ['fr-01', 'fr-02', 'fr-04', 'fr-05', 'fr-06', 'fr-10'], premios, casas: 15 });
const congelado = JSON.stringify(e);
let e2 = J.jogar(e, { tipo: 'virar' });
conf('virar: a Ana (a vez) abre a primeira carta, e o estado de antes não muda', [e2.aberta.cartaId, e2.aberta.jogadorId, JSON.stringify(e) === congelado], ['fr-01', 'a', true]);
e2 = J.jogar(e2, { tipo: 'responder', resultado: 'certo', resposta: 0, em: '2026-12-01T15:00:00.000Z' });
conf('acerto anda o prêmio (2), e a vez passa', [e2.posicoes.a, e2.vez, e2.rodada], [2, 1, 1]);
e2 = J.jogar(J.jogar(e2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'errado', resposta: '1/3' });
conf('erro não anda; a carta errada vai para a fila de volta', [e2.posicoes.p, e2.voltam.map(v => v.cartaId)], [0, ['fr-02']]);
e2 = J.jogar(J.jogar(e2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo', dica: true });
conf('acerto com dica anda 1 a menos (prêmio 2, anda 1)', [e2.posicoes.a, e2.rodada], [3, 2]);
e2 = J.jogar(J.jogar(e2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'em_parte' });
conf('em parte anda 1', e2.posicoes.p, 1);
// a carta errada volta 3 rodadas depois: numa partida à parte, a rodada em que cada carta abre
let pv = J.novaPartida({ jogadores: [{ id: 'a' }, { id: 'p' }], monte: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'], casas: 45 });
const aberturas = [];
for (let i = 0; i < 9 && !pv.fim; i++) {
  pv = J.jogar(pv, { tipo: 'virar' });
  aberturas.push([pv.rodada, pv.aberta.cartaId, pv.aberta.voltou]);
  pv = J.jogar(pv, { tipo: 'responder', resultado: aberturas.length === 2 ? 'errado' : 'certo' });
}
const reaberta = aberturas.filter(a => a[1] === 'm2')[1] || null;
console.log('   as aberturas (rodada, carta, voltou): ' + JSON.stringify(aberturas));
prop('a carta errada na rodada 1 volta na rodada 4 (3 rodadas depois), antes do monte', JSON.stringify(reaberta) === JSON.stringify([4, 'm2', true]), '--envenenado-volta-na-hora');
e2 = J.jogar(e2, { tipo: 'virar' });
let erro = '';
try { J.jogar(e2, { tipo: 'virar' }); } catch (x) { erro = x.codigo; }
conf('virar com a carta aberta é recusado', erro, 'CARTA_ABERTA');
erro = '';
try { J.jogar(e, { tipo: 'responder', resultado: 'certo' }); } catch (x) { erro = x.codigo; }
conf('responder sem carta aberta é recusado', erro, 'SEM_CARTA');
// fim pela chegada
let c1 = J.novaPartida({ jogadores: [{ id: 'a', nome: 'Ana' }], monte: Array.from({ length: 20 }, (_, i) => 'x' + i), premios: {}, casas: 15 });
for (let i = 0; i < 8 && !c1.fim; i++) c1 = J.jogar(J.jogar(c1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
conf('fim pela chegada: 15 casas, prêmio 2, na 8ª carta; a posição não passa da chegada', [c1.fim, c1.posicoes.a, c1.registros.length], [{ motivo: 'chegada', vencedor: 'a' }, 15, 8]);
erro = '';
try { J.jogar(c1, { tipo: 'virar' }); } catch (x) { erro = x.codigo; }
conf('depois do fim, nenhuma jogada', erro, 'ACABOU');
// fim do monte, com a fila de volta esvaziada antes
let c2 = J.novaPartida({ jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'b', nome: 'Leo' }], monte: ['x1', 'x2'], premios: { x1: 2, x2: 1 }, casas: 45 });
c2 = J.jogar(J.jogar(c2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'errado' });
c2 = J.jogar(J.jogar(c2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
conf('com o monte vazio, a partida não para: a carta da fila de volta vem', [c2.fim, J.jogar(c2, { tipo: 'virar' }).aberta.cartaId], [null, 'x1']);
c2 = J.jogar(J.jogar(c2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
conf('sem carta no monte nem na fila: fim do monte, com quem está à frente', c2.fim, { motivo: 'monte', vencedor: 'a' });
const c3 = J.jogar(J.jogar(J.novaPartida({ jogadores: [{ id: 'a' }, { id: 'b' }], monte: ['x1', 'x2', 'x3'] }), { tipo: 'virar' }), { tipo: 'tempo' });
conf('fim pelo tempo, com a carta aberta descartada; empate não tem vencedor', [c3.fim, c3.aberta], [{ motivo: 'tempo', vencedor: null }, null]);

// ====================================================================
secao('7. O resumo da partida (o texto do relato, sem IA)');
const regs = [
  { cartaId: 'fr-01', resultado: 'certo', jogadorId: 'a' }, { cartaId: 'fr-04', resultado: 'certo', jogadorId: 'a' },
  { cartaId: 'fr-02', resultado: 'errado', jogadorId: 'a', resposta: '1/3' }, { cartaId: 'fr-06', resultado: 'certo', jogadorId: 'a', dica: true },
  { cartaId: 'fr-10', resultado: 'em_parte', jogadorId: 'a' }, { cartaId: 'fr-06', resultado: 'certo', jogadorId: 'p' }
];
const res = J.resumoDaPartida(regs, d0, { nome: 'Ana', jogadorId: 'a' });
conf('as contas: 5 respostas da Ana, 3 certas, 1 em parte, 1 dica', [res.total, res.certas, res.emParte, res.dicas], [5, 3, 1, 1]);
conf('acerto por assunto', res.porAssunto.map(s => [s.assunto, s.certas, s.total]), [['Frações', 2, 4], ['Horas e minutos', 1, 1]]);
conf('as erradas, com a resposta dada', res.erradas.map(x => [x.cartaId, x.resposta]), [['fr-02', '1/3']]);
conf('o texto sugerido', res.texto, 'Jogamos a Trilha de frações e horas do 5º ano: a Ana acertou 3 de 5 (e 1 em parte). Já domina horas e minutos. Ainda erra em frações.');
conf('sem resposta, o texto diz isso', J.resumoDaPartida([], S.baralhoLeo()).texto, 'Jogamos a Trilha de água e plantas do 3º ano, sem respostas marcadas.');

// ====================================================================
secao('8. O aluno do baralho');
const alunos = [{ id: 'a1', nome: 'Ana Souza', ativo: true }, { id: 'l1', nome: 'Leo', ativo: true }, { id: 'l2', nome: 'Léo Lima', ativo: true }, { id: 'x', nome: 'Ana Velha', ativo: false }];
conf('pelo primeiro nome, um só aluno ativo (a inativa não conta)', J.alunoDoBaralho(S.baralhoAna(), alunos, null), { alunoId: 'a1', como: 'pelo_nome' });
conf('dois alunos com o mesmo nome (o acento não separa): sem aluno, e diz por quê', J.alunoDoBaralho(S.baralhoLeo(), alunos, null), { alunoId: null, como: 'mais_de_um' });
conf('a escolha dela vence o nome', J.alunoDoBaralho(S.baralhoLeo(), alunos, { alunoId: 'l2' }), { alunoId: 'l2', como: 'escolhido' });
conf('a escolha de um aluno que não existe mais cai no nome', J.alunoDoBaralho(S.baralhoAna(), alunos, { alunoId: 'sumiu' }), { alunoId: 'a1', como: 'pelo_nome' });
conf('nenhum aluno com o nome', J.alunoDoBaralho(S.baralhoGrande(5), alunos, null), { alunoId: null, como: 'nenhum' });
conf('as chaves que a exclusão do aluno leva', J.chavesDoAluno('a1'), ['jogo:historico:a1', 'jogo:avatar:a1']);

// ====================================================================
secao('9. O que o J2 acrescentou ao motor: estrelas, carta surpresa fixa e última volta');
conf('as casas de estrela: uma a cada 6, a partir da 5ª, fora das 2 antes da chegada',
  [J.casasDeEstrela(15), J.casasDeEstrela(30), J.casasDeEstrela(45)], [[5, 11], [5, 11, 17, 23], [5, 11, 17, 23, 29, 35, 41]]);
conf('sem a opção, a partida não tem estrela (as partidas do J1 seguem iguais)', J.novaPartida({ jogadores: [{ id: 'a' }], monte: ['x'] }).estrelas, []);
// avançar 1: a 1ª estrela (casa 5). A Ana anda 2, 2 e para na 4; depois 1 (prêmio 1) para na 5 e a surpresa a leva à 6.
let s1 = J.novaPartida({ jogadores: [{ id: 'a', nome: 'Ana' }], monte: ['y1', 'y2', 'y3', 'y4', 'y5'], premios: { y3: 1 }, casas: 15, estrelas: true });
s1 = J.jogar(J.jogar(s1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
s1 = J.jogar(J.jogar(s1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'em_parte' });
conf('em parte para na casa 3: sem estrela, sem surpresa', [s1.posicoes.a, s1.surpresa], [3, null]);
s1 = J.jogar(J.jogar(s1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo', dica: true });
conf('com a dica, a carta de prêmio 1 anda 0: parado não pega estrela', [s1.posicoes.a, s1.surpresa], [3, null]);
s1 = J.jogar(J.jogar(s1, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
prop('parou na 1ª estrela (casa 5): a surpresa fixa "avançar 1" leva à casa 6, e o registro conta 3 casas',
  s1.posicoes.a === 6 && s1.surpresa && s1.surpresa.tipo === 'avanca' && s1.surpresa.casa === 5 && s1.registros[3].andou === 3 && s1.registros[3].surpresa === 'avanca',
  '--envenenado-surpresa-sem-efeito');
// mais uma carta: a 2ª estrela (casa 11), com dois jogadores. A Ana chega na 9 e anda 2.
let s2 = J.novaPartida({ jogadores: [{ id: 'a' }, { id: 'p' }], monte: ['z1', 'z2', 'z3', 'z4'], casas: 15, estrelas: true });
s2.posicoes.a = 9;
s2 = J.jogar(J.jogar(s2, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
prop('parou na 2ª estrela (casa 11): "mais uma carta" deixa a vez com a Ana, na mesma rodada',
  s2.posicoes.a === 11 && s2.surpresa && s2.surpresa.tipo === 'mais_uma' && s2.vez === 0 && s2.rodada === 1, '--envenenado-surpresa-sem-efeito');
s2 = J.jogar(s2, { tipo: 'virar' });
prop('e a carta seguinte é dela; a surpresa da jogada anterior se apaga', s2.aberta.jogadorId === 'a' && s2.surpresa === null, '--envenenado-surpresa-sem-efeito');
s2 = J.jogar(s2, { tipo: 'responder', resultado: 'errado' });
prop('depois da carta a mais, a vez passa normalmente', s2.vez === 1 && s2.posicoes.a === 11, '--envenenado-surpresa-sem-efeito');
// a última volta: entrar nas 5 últimas casas (15 casas: da 10 em diante)
let u = J.novaPartida({ jogadores: [{ id: 'a' }, { id: 'p' }], monte: ['u1', 'u2', 'u3'], casas: 15 });
u.posicoes.a = 7;
conf('na casa 7 de 15 ainda não é a última volta', J.naUltimaVolta(u), false);
u = J.jogar(J.jogar(u, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
conf('na casa 9, ainda não', [u.posicoes.a, u.ultimaVolta, J.naUltimaVolta(u)], [9, null, false]);
u.vez = 0;
u = J.jogar(J.jogar(u, { tipo: 'virar' }), { tipo: 'responder', resultado: 'em_parte' });
conf('na casa 10 de 15 começa a última volta, marcada uma vez com quem entrou', [u.posicoes.a, u.ultimaVolta, J.naUltimaVolta(u)], [10, { jogadorId: 'a', rodada: 1 }, true]);
// o histórico pela identidade da partida
const regsP = [{ cartaId: 'fr-01', resultado: 'errado', jogadorId: 'a', em: '2026-12-01T13:00:00.000Z' }, { cartaId: 'fr-01', resultado: 'certo', jogadorId: 'a', em: '2026-12-01T13:05:00.000Z' },
  { cartaId: 'fr-02', resultado: 'em_parte', jogadorId: 'a', em: '2026-12-01T13:06:00.000Z' }];
const hp0 = { 'ana-fracoes/fr-02': { vezes: 3, ultima: '20/11/2026', resultado: 'certo' } };
const congeladoH = JSON.stringify(hp0);
const hp1 = J.registrarPartida(hp0, 'partida-1', 'ana-fracoes', regsP, new Date(2026, 11, 1));
conf('a partida entra no histórico: as respostas na ordem, e o id dela em _partidas; o histórico recebido não muda',
  [hp1.jaEstava, hp1.historico['ana-fracoes/fr-01'], hp1.historico['ana-fracoes/fr-02'].vezes, hp1.historico._partidas, JSON.stringify(hp0) === congeladoH],
  [false, { vezes: 2, ultima: '01/12/2026', resultado: 'certo', acertou: '01/12/2026' }, 4, ['partida-1'], true]);
const hp2 = J.registrarPartida(hp1.historico, 'partida-1', 'ana-fracoes', regsP, new Date(2026, 11, 1));
prop('a MESMA partida de novo não entra outra vez (o histórico volta igual, jaEstava)', hp2.jaEstava === true && JSON.stringify(hp2.historico) === JSON.stringify(hp1.historico),
  '--envenenado-partida-dobra');
const hp3 = J.registrarPartida(hp1.historico, 'partida-2', 'ana-fracoes', regsP.slice(0, 1), new Date(2026, 11, 1));
conf('outra partida entra normalmente', [hp3.jaEstava, hp3.historico['ana-fracoes/fr-01'].vezes, hp3.historico._partidas], [false, 3, ['partida-1', 'partida-2']]);
conf('a chave _partidas não é carta: o monte não a lê', J.montarMonte(S.baralhoAna(), J.mudarAprovacao(S.baralhoAna(), null, { 'fr-01': 'aprovada' }, 'x'), hp3.historico, 'novas', 1).naoVistas, 0);
let semId = '';
try { J.registrarPartida({}, '', 'b', []); } catch (x) { semId = x.message; }
conf('sem o id da partida, recusa', semId, 'falta o id da partida');
conf('o resumo sem artigo (o app não sabe se é aluno ou aluna)', J.resumoDaPartida(regs, d0, { nome: 'Ana', jogadorId: 'a', artigo: '' }).texto,
  'Jogamos a Trilha de frações e horas do 5º ano: Ana acertou 3 de 5 (e 1 em parte). Já domina horas e minutos. Ainda erra em frações.');

// ====================================================================
secao('10. (J3) O boneco e o visual por idade');
{   // um bloco: os nomes daqui não cruzam com os das seções de cima
const ANA_B = { pele: 3, cabelo: 'cacheado', corCabelo: '#2B1B14', camisa: 'listrada', cores: ['#FF7A59', '#FFF4DC', '#FFC533'], oculos: 'redondo', acessorio: null };
conf('o boneco da maquete é válido, e o normalizado traz só as partes conhecidas', J.normalizarBoneco(ANA_B),
  { pele: 3, cabelo: 'cacheado', corCabelo: '#2B1B14', camisa: 'listrada', cores: ['#FF7A59', '#FFF4DC', '#FFC533'], oculos: 'redondo', acessorio: null, corAcessorio: null });
conf('campo a mais (de uma versão mais nova) não estraga o boneco: some do normalizado',
  J.normalizarBoneco(Object.assign({}, ANA_B, { sardas: true, expr: 'feliz' })) !== null && !('sardas' in J.normalizarBoneco(Object.assign({}, ANA_B, { sardas: true }))), true);
const malformados = [
  ['pele fora (6)', { pele: 6 }], ['pele não inteira', { pele: 1.5 }], ['pele em texto', { pele: '3' }], ['corte desconhecido', { cabelo: 'moicano' }],
  ['cor de cabelo fora da paleta', { corCabelo: '#123456' }], ['camisa desconhecida', { camisa: 'xadrez' }], ['lisa com duas cores', { camisa: 'lisa', cores: ['#FF7A59', '#FFC533'] }],
  ['listrada com uma cor', { cores: ['#FF7A59'] }], ['listrada com quatro cores', { cores: ['#FF7A59', '#FFC533', '#2DBE8F', '#4DA8FF'] }],
  ['cor de camisa fora da paleta', { cores: ['#FF7A59', 'red'] }], ['cor que tenta escapar do atributo', { cores: ['#FF7A59', '#FFC533" onload="x'] }],
  ['óculos desconhecidos', { oculos: 'escuro' }], ['acessório desconhecido', { acessorio: 'capa' }],
  ['acessório sem cor', { acessorio: 'bone' }], ['acessório com cor fora da paleta', { acessorio: 'fone', corAcessorio: '#000000' }]
];
const recusados = malformados.filter(m => J.normalizarBoneco(Object.assign({}, ANA_B, m[1])) === null).map(m => m[0]);
prop('os ' + malformados.length + ' bonecos mal formados são recusados, um por um (recusados: ' + recusados.length + ')', recusados.length === malformados.length, '--envenenado-boneco-cor-livre');
conf('nem objeto nem boneco: null', [J.normalizarBoneco(null), J.normalizarBoneco('x'), J.normalizarBoneco([])], [null, null, null]);
// todo boneco das listas é válido e desenha; o desenho tem as 9 camadas e o recorte único
let combos = 0, desenhados = 0;
J.CORTES.forEach(cabelo => J.OCULOS.forEach(oculos => J.ACESSORIOS.forEach(acessorio => {
  combos++;
  const b = { pele: combos % 6, cabelo, corCabelo: J.CORES_DO_CABELO[combos % 6], camisa: combos % 2 ? 'lisa' : 'listrada', cores: combos % 2 ? ['#4DA8FF'] : ['#FF7A59', '#FFC533'],
    oculos, acessorio, corAcessorio: acessorio ? '#2DBE8F' : null };
  const svg = J.desenharBoneco(b);
  if (/^<svg[^>]*viewBox="0 0 120 132"/.test(svg) && /clipPath/.test(svg) && /<ellipse cx="60" cy="57"/.test(svg)) desenhados++;
})));
conf('todas as ' + combos + ' combinações de corte, óculos e acessório desenham', desenhados, combos);
// J6: os novos cortes femininos, acessórios e a cobertura da coroa (sem faixa careca acima de y=25)
conf('os 11 cortes (incluindo ondulado, chanel, rabo e maria_chiquinha) e os 5 acessórios (incluindo laco e tiara) estão nas listas',
  [J.CORTES.length, ['ondulado', 'chanel', 'rabo', 'maria_chiquinha'].every(k => J.CORTES.indexOf(k) >= 0),
   J.ACESSORIOS.length, ['laco', 'tiara'].every(k => J.ACESSORIOS.indexOf(k) >= 0)], [11, true, 5, true]);
{
  const semCoroa = J.CORTES.filter(corte => {
    const svg = J.desenharBoneco({ pele: 1, cabelo: corte, corCabelo: '#6B4423', camisa: 'lisa', cores: ['#4DA8FF'], oculos: null, acessorio: null, corAcessorio: null });
    // nenhum corte usa a curva antiga yCtrl=18..22 que ficava abaixo de y=25; todos cobrem a coroa acima do topo da cabeça
    return /M30 54 C(?:27 18|30 22)/.test(svg) || /M31 50 C30 22/.test(svg);
  });
  conf('nenhum corte usa a curva baixa que deixava o topo da cabeça exposto', semCoroa, []);
}
const d1 = J.desenharBoneco(ANA_B), d2 = J.desenharBoneco(ANA_B);
conf('dois desenhos do mesmo boneco na mesma tela têm recortes de id diferente', (d1.match(/clipPath id="([^"]+)"/) || [])[1] !== (d2.match(/clipPath id="([^"]+)"/) || [])[1], true);
conf('boneco inválido não desenha nada (fica o círculo com a inicial)', J.desenharBoneco({ pele: 9 }), '');
conf('a expressão feliz e a normal desenham bocas diferentes', J.desenharBoneco(ANA_B, { expr: 'feliz' }) !== J.desenharBoneco(ANA_B).replace(/cam\d+/g, m => m), true);
// sortear
const s1 = J.sortearBoneco('a'), s2 = J.sortearBoneco('a'), s3 = J.sortearBoneco('b', s1);
conf('sortear dá sempre um boneco válido, o mesmo com a mesma semente, e outro diferente do de antes',
  [J.normalizarBoneco(s1) !== null, JSON.stringify(s1) === JSON.stringify(s2), JSON.stringify(J.normalizarBoneco(s3)) !== JSON.stringify(J.normalizarBoneco(s1))], [true, true, true]);
let validosSorteados = 0;
for (let i = 0; i < 200; i++) if (J.normalizarBoneco(J.sortearBoneco('s' + i))) validosSorteados++;
conf('200 sorteios, 200 bonecos válidos', validosSorteados, 200);
// o registro
const r0 = J.mudarAvatar(null, { boneco: ANA_B }, new Date('2026-12-01T12:00:00Z'));
conf('o registro novo: versão, boneco, sem iniciais, visual não escolhido, a hora',
  [r0.versao, J.normalizarBoneco(r0.boneco) !== null, r0.iniciais, r0.visual, r0.atualizadoEm], [1, true, false, null, '2026-12-01T12:00:00.000Z']);
const congeladoA = JSON.stringify(r0);
const r1 = J.mudarAvatar(Object.assign({}, r0, { deOutraVersao: 7 }), { visual: 'sobrio' }, new Date('2026-12-01T12:01:00Z'));
conf('trocar o visual guarda o boneco e o campo de outra versão; o registro recebido não muda',
  [r1.visual, JSON.stringify(r1.boneco) === JSON.stringify(r0.boneco), r1.deOutraVersao, JSON.stringify(r0) === congeladoA], ['sobrio', true, 7, true]);
const r2 = J.mudarAvatar(r1, { iniciais: true });
conf('só as iniciais: o boneco fica guardado', [r2.iniciais, J.normalizarBoneco(r2.boneco) !== null], [true, true]);
// o registro de uma versão mais nova (versão 2): trocar só o visual não regrava o boneco
const v2 = { versao: 2, boneco: Object.assign({}, ANA_B, { cabelo: 'moicano', sardas: true }), iniciais: false, visual: 'meio', novidade: 'x' };
const congeladoV2 = JSON.stringify(v2);
const r3 = J.mudarAvatar(v2, { visual: 'sobrio' }, new Date('2026-12-01T12:02:00Z'));
conf('versão 2: trocar o visual guarda o boneco cru (corte e campo que esta versão não conhece), a versão 2 e o campo a mais; o recebido não muda',
  [r3.visual, JSON.stringify(r3.boneco) === JSON.stringify(v2.boneco), r3.versao, r3.novidade, JSON.stringify(v2) === congeladoV2], ['sobrio', true, 2, 'x', true]);
const r4 = J.mudarAvatar(v2, { iniciais: true });
conf('versão 2: trocar as iniciais também não toca o boneco nem o visual', [JSON.stringify(r4.boneco) === JSON.stringify(v2.boneco), r4.visual, r4.versao], [true, 'meio', 2]);
conf('versão que não é número volta a 1', J.mudarAvatar({ versao: 'x' }, { visual: 'meio' }).versao, 1);
let recusaB = '', recusaV = '';
try { J.mudarAvatar(r0, { boneco: { pele: 1 } }); } catch (x) { recusaB = x.message; }
try { J.mudarAvatar(r0, { visual: 'neon' }); } catch (x) { recusaV = x.message; }
conf('boneco e visual fora das listas não gravam (a tela nunca grava o que não se lê)', [recusaB, recusaV], ['boneco fora das listas', 'visual desconhecido']);
conf('o registro mal formado lido: sem boneco, sem iniciais, sem visual', J.lerAvatar({ boneco: { pele: 'x' }, iniciais: 'sim', visual: 'neon' }), { boneco: null, iniciais: false, visual: null });
// o visual pelo ano: os três lados de cada fronteira
const anos = { '02': 'ludico', '03': 'ludico', '04': 'ludico', '05': 'ludico', '06': 'meio', '07': 'meio', '08': 'meio', '09': 'sobrio', em1: 'sobrio', em2: 'sobrio', em3: 'sobrio', cursinho: 'sobrio' };
const errados = Object.keys(anos).filter(a => J.visualPadraoDoAno(a) !== anos[a]);
prop('cada ano escolar dá o seu visual (' + Object.keys(anos).length + ' anos; errados: ' + errados.join(', ') + ')', errados.length === 0, '--envenenado-visual-nao-segue-ano');
conf('fora da escola, outro e sem ano: nenhum padrão (o lúdico, e ela troca)', [J.visualPadraoDoAno('fora'), J.visualPadraoDoAno('outro'), J.visualPadraoDoAno(''), J.visualDoAluno(null, '')], [null, null, null, 'ludico']);
prop('o escolhido vence o do ano (o aluno do 6º que quer o lúdico tem o lúdico); sem escolha, vale o do ano',
  J.visualDoAluno({ visual: 'ludico' }, '06') === 'ludico' && J.visualDoAluno(null, '06') === 'meio' && J.visualDoAluno({}, 'em2') === 'sobrio', '--envenenado-visual-nao-segue-ano');
// a figura e as iniciais
const lidoB = J.lerAvatar(r0), lidoI = J.lerAvatar(r2);
conf('a figura: boneco; só as iniciais fora do lúdico; no lúdico, o boneco; sem boneco, a inicial',
  [J.figuraDoJogador(lidoB, 'ludico').tipo, J.figuraDoJogador(lidoI, 'sobrio').tipo, J.figuraDoJogador(lidoI, 'meio').tipo, J.figuraDoJogador(lidoI, 'ludico').tipo, J.figuraDoJogador(J.lerAvatar(null), 'meio').tipo],
  ['boneco', 'iniciais', 'iniciais', 'boneco', 'inicial']);
conf('as iniciais do nome inteiro', [J.iniciaisDe('Ana Lima Souza'), J.iniciaisDe('leo'), J.iniciaisDe('  '), J.iniciaisDe('Caio Teste')], ['AS', 'L', '?', 'CT']);
conf('a chave do boneco é a do aluno, sem sufixo, e a exclusão do aluno a conhece', [J.PREFIXO_AVATAR + 'ana', J.chavesDoAluno('ana').indexOf('jogo:avatar:ana') >= 0], ['jogo:avatar:ana', true]);
}

// ====================================================================
secao('11. (J4) O circuito com dado');
/* A regra do ritmo (02/12/2026), escrita aqui do texto e não do motor: o
 * acerto anda o dado (a dica tira 1); o desafio, o dado + 2; o atalho cruza a
 * ponte se a jogada inteira couber em 8 casas, e senão (ou com a dica) anda o
 * dado; com a dica, o acerto anda pelo menos 1, e na chegada sempre completa
 * as voltas; as ajudas de +1 somam; nada passa de 8 casas nem da meta. O em parte
 * anda o dado menos 1, nunca completando as voltas. */
const TETO_ESCRITO = 8;
function acertoEsperado(e0, de, d, casa, dica, extras) {
  const meta = e0.meta, destino = Math.min(meta, de + d);
  if (casa === 'atalho' && !dica && destino < meta) {
    const h = destino % 28, chega = destino + (e0.circuito[h].ponte - h);
    if (chega - de <= TETO_ESCRITO) return Math.min(TETO_ESCRITO, chega - de + extras);
  }
  if (casa === 'chegada') return meta - de;
  const base = casa === 'desafio' ? d + 2 - dica : casa === 'atalho' ? d : Math.max(1, d - dica);
  return Math.max(0, Math.min(meta - de, TETO_ESCRITO, base + extras));
}
function emParteEsperado(meta, de, d) { return Math.max(0, Math.min(d - 1, meta - 1 - de)); }
/* O que a carta bônus anda, escrito do texto (04/12/2026) e não do motor:
 * acertou, 3 (a dica tira 1); em parte, 3 menos 1; errou, nada; nunca
 * completa as voltas (para na casa antes da chegada). */
function bonusEsperado(meta, de, resultado, dica) {
  const base = resultado === 'certo' ? 3 - (dica ? 1 : 0) : resultado === 'em_parte' ? 2 : 0;
  return Math.max(0, Math.min(meta - 1 - de, base));
}
/* As surpresas de uma ação: a carta bônus, se saiu, é a última e única. */
function bonusNoFimESo(l) {
  const s = (l && l.surpresas) || [], i = s.indexOf('vale3');
  return i < 0 || (i === s.length - 1 && s.lastIndexOf('vale3') === i);
}
{
const N = J.CASAS_DO_CIRCUITO;
const TAMANHOS = Object.keys(J.VOLTAS_DO_TAMANHO);
conf('três tamanhos, de 1, 2 e 3 voltas; o padrão é a Média', [TAMANHOS, TAMANHOS.map(t => J.VOLTAS_DO_TAMANHO[t]), J.TAMANHO_PADRAO], [['curta', 'media', 'longa'], [1, 2, 3], 'media']);
/* A partição (memorias\prova-por-particao.md): cada casa de cada tamanho cai
 * em exatamente um balde de tipo; a soma dos baldes é 28 (nada escapa) e
 * nenhuma casa conta em dois (nada se sobrepõe). E o mínimo de cada tipo. */
TAMANHOS.forEach(t => {
  const casas = J.casasDoCircuito(t);
  const baldes = Object.fromEntries(J.TIPOS_DE_CASA.map(x => [x, []]));
  const emQuantos = casas.map((c, i) => { let n = 0; J.TIPOS_DE_CASA.forEach(x => { if (c.tipo === x) { baldes[x].push(i); n++; } }); return n; });
  const soma = J.TIPOS_DE_CASA.reduce((s, x) => s + baldes[x].length, 0);
  console.log('   ' + t + ': ' + J.TIPOS_DE_CASA.map(x => x + ' ' + baldes[x].length).join(', '));
  conf(t + ': 28 casas, cada uma em exatamente um balde (soma ' + soma + ', fora de balde ' + emQuantos.filter(n => n === 0).length + ', em dois ' + emQuantos.filter(n => n > 1).length + ')',
    [casas.length, soma, emQuantos.every(n => n === 1)], [N, N, true]);
  conf(t + ': a largada é a casa 0 e só ela', baldes.largada, [0]);
  conf(t + ': o mínimo de cada tipo (' + JSON.stringify(J.MINIMO_DO_TIPO) + ')', J.TIPOS_DE_CASA.filter(x => baldes[x].length < J.MINIMO_DO_TIPO[x]), []);
  const pontes = baldes.atalho.map(i => [i, casas[i].ponte]);
  prop(t + ': toda ponte vai para a frente, na mesma volta, até uma casa de assunto (' + JSON.stringify(pontes) + ')',
    pontes.every(p => p[1] > p[0] && p[1] < N && casas[p[1]].tipo === 'assunto'), '--envenenado-ponte-para-tras');
});
conf('a distribuição é fixa por tamanho e muda entre os tamanhos', [JSON.stringify(J.casasDoCircuito('media')) === JSON.stringify(J.casasDoCircuito('media')),
  new Set(TAMANHOS.map(t => JSON.stringify(J.casasDoCircuito(t).map(c => c.tipo)))).size], [true, 3]);
// a posição: casa e volta
const ep = J.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: 'a' }], monte: ['x'] });
const tiposDaPosicao = Array.from({ length: ep.meta + 3 }, (_, p) => J.tipoNaPosicao(ep, p));
conf('cada posição de 0 à meta (56) e além cai num tipo do circuito ou na chegada, e só a meta em diante é chegada',
  [tiposDaPosicao.every(x => J.TIPOS_DE_CASA.indexOf(x) >= 0 || x === 'chegada'), tiposDaPosicao.indexOf('chegada'), ep.meta], [true, 56, 56]);
conf('a volta e a casa: posição 0, 27, 28, 41 e 56', [0, 27, 28, 41, 56].map(p => [J.voltaDaPosicao(ep, p), J.casaDaPosicao(ep, p)]), [[1, 0], [1, 27], [2, 0], [2, 13], [2, 0]]);
conf('sem a opção circuito, a partida é a linear de antes (a guardada pelo J2 e o J3 segue igual)', [J.novaPartida({ jogadores: [{ id: 'a' }], monte: ['x'] }).modo, J.novaPartida({ jogadores: [{ id: 'a' }], monte: ['x'] }).versao], [undefined, 1]);

/* As partidas simuladas: o motor de verdade, com sementes variadas e uma
 * política de respostas sorteada à parte. A cada ação, a conta é refeita do
 * zero a partir do dado mostrado. */
const ASSUNTOS = ['A', 'B', 'C'];
function cartasSinteticas(n) {
  const c = {}, ids = [];
  for (let i = 0; i < n; i++) { const id = 's' + i; ids.push(id); c[id] = { assunto: ASSUNTOS[i % 3], nivel: ['base', 'regular', 'aprofundamento'][Math.floor(i / 3) % 3] }; }
  return { c, ids };
}
function simular(semente, opc) {
  const { c, ids } = cartasSinteticas(opc.cartas || 60);
  const jog = [{ id: 'a', nome: 'Ana' }].concat(opc.convidado ? [{ id: 'convidado', nome: 'Leo' }] : []).concat(opc.prof ? [{ id: 'professora', nome: 'Professora' }] : []);
  let e = J.novaPartida({ circuito: true, tamanho: opc.tamanho || 'media', jogadores: jog, monte: ids, cartas: c, assuntos: ASSUNTOS, semente: semente,
    professora: opc.prof ? 'professora' : null, professoraAtras: !!opc.atras });
  let s = 0; for (const ch of String(semente)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const pol = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  const acoes = [];
  let n = 0;
  while (!e.fim && n++ < 500) {
    const antes = e;
    e = J.jogar(e, { tipo: 'rolar' });
    acoes.push({ tipo: 'rolar', antes, depois: e });
    if (e.fim || (e.lance && e.lance.cochilo)) continue;
    const rolado = e;
    if (['sorte', 'descanso', 'largada'].indexOf(e.dado.tipo) >= 0) {
      e = J.jogar(e, { tipo: 'andar' });
      acoes.push({ tipo: 'andar', antes: rolado, depois: e });
    } else {
      e = J.jogar(e, { tipo: 'virar' });
      if (e.fim) break;
      const x = pol(), res = x < 0.6 ? 'certo' : x < 0.7 ? 'em_parte' : 'errado';
      const aberto = e;
      e = J.jogar(e, { tipo: 'responder', resultado: res, dica: pol() < 0.15 });
      acoes.push({ tipo: 'responder', antes: aberto, depois: e, resultado: res });
    }
    // a carta bônus com pergunta (04/12/2026): abre na mesma vez, e a política responde como a qualquer carta
    if (!e.fim && e.aberta && e.aberta.tipo === 'bonus') {
      const x = pol(), res = x < 0.6 ? 'certo' : x < 0.7 ? 'em_parte' : 'errado';
      const aberto = e;
      e = J.jogar(e, { tipo: 'responder', resultado: res, dica: pol() < 0.15 });
      acoes.push({ tipo: 'bonus', antes: aberto, depois: e, resultado: res });
    }
  }
  return { fim: e, acoes };
}
/* A conta esperada de uma ação, do zero, a partir do dado que a tela mostra. */
function contaEsperada(a) {
  const e0 = a.antes, e1 = a.depois, jid = e0.dado.jogadorId, de = e0.posicoes[jid], d = e0.dado.valor, meta = e0.meta;
  const reg = a.tipo === 'responder' ? e1.registros[e1.registros.length - 1] : null;
  let base;
  if (a.tipo === 'andar') base = d;
  else if (reg.resultado === 'errado') base = 0;
  else if (reg.resultado === 'em_parte') base = emParteEsperado(meta, de, d);   // em parte nunca completa as voltas
  else base = acertoEsperado(e0, de, d, reg.casa, reg.dica ? 1 : 0, reg.ajuda ? 1 : 0);
  // a jogada da carta (ou do dado), e depois cada surpresa, que nunca passa da casa antes da chegada
  let p = Math.min(meta, de + base);
  (e1.lance.surpresas || []).forEach(x => { if (p < meta && J.ANDA_DA_SURPRESA[x] > 0) p = Math.min(meta - 1, p + J.ANDA_DA_SURPRESA[x]); });
  return p - de;
}
/* Quanto a jogada andaria sem as surpresas (só a carta ou o dado). */
function semSurpresas(a) {
  const e1 = a.depois, l = { surpresas: [] };
  return contaEsperada({ tipo: a.tipo, antes: a.antes, depois: Object.assign({}, e1, { lance: l }) });
}
function largadasNoCaminho(l, meta) { return (l.caminho || []).filter(p => !p.voa && p.casa % N === 0 && p.casa < meta).length; }
function conferirPartida(sim, regras) {
  const f = { destino: 0, conta: 0, recua: 0, faceFora: 0, errouAndou: 0, desafio: 0, desafioVisto: 0, largada: 0, largadaVista: 0, ponteVista: 0, sorteVista: 0, descansoVisto: 0, surpresaRecua: 0,
    chegadas: 0, chegadaSemAcerto: 0, emParteNaPorta: 0, emParteVence: 0, surpresaNaPorta: 0, surpresaVence: 0, tetoFora: 0, tetoMax: 0, tetoNoTeto: 0,
    bonusVisto: 0, bonusConta: 0, bonusCerto: 0, bonusFora: 0, bonusDaProfessora: 0, bonusEmSeguida: 0, bonusNaPorta: 0 };
  const faces = [];
  sim.acoes.forEach(a => {
    const e0 = a.antes, e1 = a.depois;
    // ninguém volta casa, em ação nenhuma
    Object.keys(e1.posicoes).forEach(k => { if (e1.posicoes[k] < e0.posicoes[k]) f.recua++; });
    /* a carta bônus: anda a conta do texto, refeita do zero; nunca completa as
     * voltas; não traz outra surpresa nem outra carta bônus; só quem a ganhou anda */
    if (a.tipo === 'bonus') {
      const jid = e0.aberta.jogadorId, de = e0.posicoes[jid], reg = e1.registros[e1.registros.length - 1];
      f.bonusVisto++;
      if (reg.resultado === 'certo') f.bonusCerto++;
      if (e1.posicoes[jid] - de !== bonusEsperado(e0.meta, de, reg.resultado, reg.dica)) f.bonusConta++;
      if (reg.casa !== 'bonus' || e1.posicoes[jid] >= e1.meta || (e1.lance.surpresas || []).length || (e1.aberta && e1.aberta.tipo === 'bonus')) f.bonusFora++;
      // a carta bônus só abre onde as 3 casas cabem antes da chegada (revisão adversarial do PR #273): a promessa é sempre a entrega
      if (de + 3 > e0.meta - 1) f.bonusNaPorta++;
      if (jid === e0.professora && e0.professoraAtras) f.bonusDaProfessora++;
      Object.keys(e1.posicoes).forEach(k => { if (k !== jid && e1.posicoes[k] !== e0.posicoes[k]) f.bonusFora++; });
      if (reg.resultado === 'errado' && !e1.voltam.some(v => v.cartaId === reg.cartaId && v.naRodada === e0.rodada + 3)) f.bonusFora++;
      return;
    }
    if (a.tipo !== 'rolar' && !bonusNoFimESo(e1.lance)) f.bonusEmSeguida++;
    if (a.tipo === 'rolar') {
      if (e1.dado) {
        faces.push([e1.dado.jogadorId, e1.dado.valor]);
        if (e1.dado.valor < 1 || e1.dado.valor > 6) f.faceFora++;
        // a casa que acende é a posição mais o dado que a tela mostra
        if (e1.dado.destino !== Math.min(e1.meta, e0.posicoes[e1.dado.jogadorId] + e1.dado.valor) || e1.dado.tipo !== J.tipoNaPosicao(e1, e1.dado.destino)) f.destino++;
      }
      return;
    }
    const jid = e0.dado.jogadorId, andou = e1.posicoes[jid] - e0.posicoes[jid];
    if (andou !== contaEsperada(a)) f.conta++;
    const reg = a.tipo === 'responder' ? e1.registros[e1.registros.length - 1] : null;
    if (reg && reg.resultado === 'errado' && andou !== 0) f.errouAndou++;
    if (reg && reg.casa === 'desafio' && reg.resultado === 'certo' && !reg.dica && !reg.ajuda && !(reg.surpresas || []).length && e1.posicoes[jid] < e1.meta) {
      f.desafioVisto++;
      if (andou !== reg.dado + 2) f.desafio++;
    }
    if (reg && reg.ponte) f.ponteVista++;
    /* O teto (o ritmo, 02/12/2026): sem as surpresas, nenhuma jogada anda mais
     * que 8 casas. A medida é do motor (o que andou, menos o que as surpresas
     * andaram); perto da chegada, onde a surpresa anda menos, fica o total. */
    const andamSurpresas = (e1.lance.surpresas || []).reduce((t, x) => t + J.ANDA_DA_SURPRESA[x], 0);
    const semElasMedido = andamSurpresas > 0 && e1.posicoes[jid] >= e1.meta - 1 ? andou : andou - andamSurpresas;
    if (semElasMedido > TETO_ESCRITO) f.tetoFora++;
    if (semElasMedido === TETO_ESCRITO) f.tetoNoTeto++;
    f.tetoMax = Math.max(f.tetoMax, semElasMedido);
    if (a.tipo === 'andar' && e0.dado.tipo === 'sorte') f.sorteVista++;
    if (a.tipo === 'andar' && e0.dado.tipo === 'descanso') f.descansoVisto++;
    (e1.lance.surpresas || []).forEach(x => { if (!(J.ANDA_DA_SURPRESA[x] >= 0)) f.surpresaRecua++; });
    // passar pela largada dá surpresa (sem contar a chegada)
    const passou = largadasNoCaminho(e1.lance, e1.meta), esperadas = passou + (a.tipo === 'andar' && e0.dado.tipo === 'sorte' ? 1 : 0);
    if (passou) f.largadaVista++;
    // a carta bônus é a última surpresa da vez: com ela, as que faltavam não saem
    const sps = e1.lance.surpresas || [], comVale = sps.indexOf('vale3') >= 0;
    if (e1.posicoes[jid] < e1.meta && (comVale ? sps.length > esperadas : sps.length !== esperadas)) f.largada++;
    // e a carta bônus sorteada abre na hora, para quem a ganhou, e a vez fica com ele
    if (comVale !== !!(e1.aberta && e1.aberta.tipo === 'bonus') || (comVale && (e1.aberta.jogadorId !== jid || e1.jogadores[e1.vez].id !== jid))) f.bonusFora++;
    /* Só ACERTAR completa as voltas: a chegada vem de um acerto; o em parte que
     * passaria da meta para antes; a surpresa que passaria da meta também. */
    if (e1.fim && e1.fim.motivo === 'chegada') { f.chegadas++; if (!(reg && reg.resultado === 'certo')) f.chegadaSemAcerto++; }
    if (reg && reg.resultado === 'em_parte' && e0.posicoes[jid] + reg.dado >= e1.meta) { f.emParteNaPorta++; if (e1.posicoes[jid] >= e1.meta) f.emParteVence++; }
    const andaria = (e1.lance.surpresas || []).reduce((t, x) => t + J.ANDA_DA_SURPRESA[x], 0);
    const semElas = e0.posicoes[jid] + semSurpresas(a);
    if (andaria > 0 && semElas < e1.meta && semElas + andaria >= e1.meta) { f.surpresaNaPorta++; if (e1.posicoes[jid] >= e1.meta) f.surpresaVence++; }
  });
  return { f, faces };
}
// 300 partidas sem a professora (e com o convidado em metade), nos três tamanhos
const tot = { destino: 0, conta: 0, recua: 0, faceFora: 0, errouAndou: 0, desafio: 0, desafioVisto: 0, largada: 0, largadaVista: 0, ponteVista: 0, sorteVista: 0, descansoVisto: 0, surpresaRecua: 0,
  chegadas: 0, chegadaSemAcerto: 0, emParteNaPorta: 0, emParteVence: 0, surpresaNaPorta: 0, surpresaVence: 0, tetoFora: 0, tetoMax: 0, tetoNoTeto: 0,
  bonusVisto: 0, bonusConta: 0, bonusCerto: 0, bonusFora: 0, bonusDaProfessora: 0, bonusEmSeguida: 0, bonusNaPorta: 0 };
const todasFaces = new Set();
let fins = { chegada: 0, monte: 0 };
for (let i = 0; i < 300; i++) {
  const sim = simular('livre-' + i, { tamanho: TAMANHOS[i % 3], convidado: i % 2 === 0 });
  const r = conferirPartida(sim);
  Object.keys(tot).forEach(k => { tot[k] = k === 'tetoMax' ? Math.max(tot[k], r.f[k]) : tot[k] + r.f[k]; });
  r.faces.forEach(x => todasFaces.add(x[1]));
  fins[sim.fim.fim ? sim.fim.fim.motivo : 'sem_fim'] = (fins[sim.fim.fim ? sim.fim.fim.motivo : 'sem_fim'] || 0) + 1;
}
console.log('   300 partidas: ' + JSON.stringify(tot) + ' fins: ' + JSON.stringify(fins));
conf('as 300 partidas terminam (pela chegada ou pelo monte)', Object.keys(fins).filter(k => k !== 'chegada' && k !== 'monte' && fins[k]), []);
const facesVistas = Array.from(todasFaces).sort((a, b) => a - b);
prop('o dado mostra só de 1 a 6, e mostra os seis (vistas: ' + facesVistas.join(', ') + ')', JSON.stringify(facesVistas) === '[1,2,3,4,5,6]' && tot.faceFora === 0, ['--envenenado-dado-fora', '--envenenado-dado-mostra-outro']);
prop('a casa que acende é a posição mais o dado mostrado (' + tot.destino + ' fora)', tot.destino === 0, '--envenenado-dado-mostra-outro');
prop('cada jogada anda exatamente a conta do dado mostrado, refeita do zero (' + tot.conta + ' fora)', tot.conta === 0,
  ['--envenenado-desafio-sem-bonus', '--envenenado-sorte-tira-casa', '--envenenado-erro-anda', '--envenenado-dado-mostra-outro', '--envenenado-ponte-para-tras', '--envenenado-em-parte-vence', '--envenenado-surpresa-vence',
    '--envenenado-sem-teto', '--envenenado-em-parte-igual-acerto', '--envenenado-dica-anda-zero', '--envenenado-dica-nao-chega', '--envenenado-bonus-sem-pergunta']);
prop('o desafio acertado sem dica anda o dado + 2, e não mais o dobro (' + tot.desafioVisto + ' vistos, ' + tot.desafio + ' fora)', tot.desafioVisto > 20 && tot.desafio === 0,
  ['--envenenado-desafio-sem-bonus', '--envenenado-dado-fora']);
prop('ninguém volta casa, em jogada nenhuma (' + tot.recua + ' recuos)', tot.recua === 0, '--envenenado-sorte-tira-casa');
prop('o erro não anda (' + tot.errouAndou + ' erros que andaram)', tot.errouAndou === 0, '--envenenado-erro-anda');
prop('passar pela largada dá a surpresa (' + tot.largadaVista + ' passagens vistas, ' + tot.largada + ' sem a surpresa)', tot.largadaVista > 50 && tot.largada === 0, '--envenenado-largada-sem-surpresa');
conf('as partidas passam pela ponte, pela sorte e pelo descanso', [tot.ponteVista > 20, tot.sorteVista > 20, tot.descansoVisto > 20], [true, true, true]);
/* A carta bônus com pergunta (04/12/2026), nas mesmas 300 partidas: ela sai,
 * abre na hora para quem a ganhou, anda a conta do texto (acertou 3, a dica
 * tira 1, em parte 2, errou nada), nunca completa as voltas, é a última
 * surpresa da vez (uma só) e a carta errada volta 3 rodadas depois. */
prop('a carta bônus anda a conta do texto, refeita do zero (' + tot.bonusVisto + ' cartas, ' + tot.bonusCerto + ' acertadas; ' + tot.bonusConta + ' fora da conta, ' + tot.bonusNaPorta + ' abertas onde as 3 não cabiam)',
  tot.bonusVisto > 100 && tot.bonusCerto > 50 && tot.bonusNaPorta === 0 && tot.bonusConta === 0, ['--envenenado-bonus-sem-pergunta', '--envenenado-em-parte-igual-acerto', '--envenenado-bonus-dica-de-graca', '--envenenado-bonus-promete-demais']);
prop('a carta bônus abre na vez de quem a ganhou, é a última e única surpresa da vez, e a errada volta (' + tot.bonusFora + ' fora, ' + tot.bonusEmSeguida + ' em seguida)',
  tot.bonusFora === 0 && tot.bonusEmSeguida === 0, ['--envenenado-bonus-em-seguida', '--envenenado-volta-na-hora', '--envenenado-bonus-sem-pergunta']);
prop('o teto: sem as surpresas, nenhuma jogada anda mais que 8 casas (a maior: ' + tot.tetoMax + '; ' + tot.tetoNoTeto + ' jogadas no teto, ' + tot.tetoFora + ' acima)',
  tot.tetoFora === 0 && tot.tetoMax === TETO_ESCRITO && tot.tetoNoTeto > 20, ['--envenenado-sem-teto', '--envenenado-dado-mostra-outro', '--envenenado-bonus-sem-pergunta']);
prop('as constantes do ritmo são as que os textos da tela dizem (' + JSON.stringify([J.TETO_DA_JOGADA, J.A_MAIS_NO_DESAFIO, J.A_MENOS_EM_PARTE]) + ')',
  JSON.stringify([J.TETO_DA_JOGADA, J.A_MAIS_NO_DESAFIO, J.A_MENOS_EM_PARTE]) === '[8,2,1]', ['--envenenado-sem-teto', '--envenenado-em-parte-igual-acerto']);
/* O caso da professora (02/12/2026): a criança andou 14 casas na primeira
 * rodada. Da largada, o dado 6 cai no desafio (casa 6), e o acerto andava o
 * dobro de (6 + 1). Agora anda o dado + 2. */
{
  const m14 = J.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: 'a' }, { id: 'professora' }], monte: ['x1', 'x2', 'x3'], cartas: { x1: { assunto: 'A', nivel: 'aprofundamento' } },
    assuntos: ['A'], semente: 'catorze', professora: 'professora', professoraAtras: true });
  const rolar6 = x => Object.assign(JSON.parse(JSON.stringify(x)), { dado: { valor: 6, jogadorId: 'a', de: x.posicoes.a, destino: x.posicoes.a + 6, tipo: J.tipoNaPosicao(x, x.posicoes.a + 6), casa: J.casaDaPosicao(x, x.posicoes.a + 6) } });
  const d6 = rolar6(m14);
  const acertou = J.jogar(J.jogar(d6, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
  prop('o caso dos 14: da largada, o dado 6 no desafio (casa ' + d6.dado.casa + ', ' + d6.dado.tipo + ') e o acerto anda ' + acertou.posicoes.a + ' casas (era 14)',
    d6.dado.tipo === 'desafio' && acertou.posicoes.a === 8, '--envenenado-desafio-sem-bonus');
  // a ponte que passaria do teto: da casa 26 da 1ª volta, o dado 6 cai no atalho da casa 4 (a posição 32); a ponte até a 7 daria 9 casas
  const p26 = JSON.parse(JSON.stringify(m14)); p26.posicoes = { a: 26, professora: 0 };
  const naPonte = J.jogar(J.jogar(rolar6(p26), { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
  const p0 = JSON.parse(JSON.stringify(m14));
  p0.dado = { valor: 4, jogadorId: 'a', de: 0, destino: 4, tipo: 'atalho', casa: 4 };
  const cruza = J.jogar(J.jogar(p0, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo' });
  // (passar pela largada dá a surpresa: o que ela anda fica de fora)
  const naPonteSem = naPonte.lance.caminho.length >= 6 && !naPonte.lance.caminho.some(p => p.voa) ? naPonte.lance.caminho[5].casa : null;
  prop('a ponte que caberia no teto é cruzada (da largada, o dado 4: vai até a ' + cruza.posicoes.a + ', ponte ' + !!cruza.lance.ponte + '); a que passaria (da 26, o dado 6: 9 casas) não, e o peão fica no atalho (' +
    naPonteSem + ' no 6º passo, sem voar; depois a surpresa da largada ' + JSON.stringify(naPonte.lance.surpresas) + ', ponte ' + !!naPonte.lance.ponte + ')',
    cruza.posicoes.a === 7 && cruza.lance.ponte === true && naPonteSem === 32 && naPonte.lance.ponte === false, '--envenenado-sem-teto');
  // a dica: com o dado 1 numa casa de assunto, o acerto com a dica anda 1 (e não 0); na chegada exata, acertar com a dica completa as voltas
  const comDica = JSON.parse(JSON.stringify(m14));
  comDica.dado = { valor: 1, jogadorId: 'a', de: 0, destino: 1, tipo: 'assunto', casa: 1 };
  const dica1 = J.jogar(J.jogar(comDica, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo', dica: true });
  prop('com a dica e o dado 1, o acerto anda 1 casa (' + dica1.posicoes.a + ')', dica1.posicoes.a === 1, '--envenenado-dica-anda-zero');
  const exata = JSON.parse(JSON.stringify(m14)); exata.posicoes = { a: exata.meta - 3, professora: 0 };
  exata.dado = { valor: 3, jogadorId: 'a', de: exata.meta - 3, destino: exata.meta, tipo: 'chegada', casa: 0 };
  const chegouDica = J.jogar(J.jogar(exata, { tipo: 'virar' }), { tipo: 'responder', resultado: 'certo', dica: true });
  prop('na chegada exata, acertar com a dica completa as voltas (' + chegouDica.posicoes.a + ', ' + JSON.stringify(chegouDica.fim) + ')',
    chegouDica.posicoes.a === chegouDica.meta && !!chegouDica.fim && chegouDica.fim.motivo === 'chegada', '--envenenado-dica-nao-chega');
  // o em parte: o dado menos 1
  const ep = J.jogar(J.jogar(d6, { tipo: 'virar' }), { tipo: 'responder', resultado: 'em_parte' });
  prop('o em parte anda o dado menos 1 (o dado 6: ' + ep.posicoes.a + ')', ep.posicoes.a === 5, '--envenenado-em-parte-igual-acerto');
  /* A partida guardada antes desta mudança (as pontes até a 11 e a 25 ficam no
   * estado guardado) continua: carrega, joga até o fim sem erro, desenha a
   * ponte que tem, e o teto vale para ela também. */
  const { c: cv, ids: idsV } = cartasSinteticas(60);
  let velha = J.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: 'a' }, { id: 'professora' }], monte: idsV, cartas: cv, assuntos: ASSUNTOS, semente: 'velha',
    professora: 'professora', professoraAtras: true, duelo: true, ajuda: true });
  velha.circuito[4].ponte = 11; velha.circuito[18].ponte = 25;
  velha = JSON.parse(JSON.stringify(velha));
  let quebrou = null, maior = 0, acoesV = 0, pontesV = 0;
  for (let s = 0; s < 40 && !quebrou; s++) {
    let e = Object.assign(JSON.parse(JSON.stringify(velha)), { semente: 'velha' + s });
    try {
      for (let k = 0; k < 400 && !e.fim; k++) {
        const jid = e.jogadores[e.vez].id, antes = e.posicoes[jid];
        e = J.jogar(e, { tipo: 'rolar' });
        if (e.fim || (e.lance && e.lance.cochilo)) continue;
        e = ['sorte', 'descanso', 'largada'].indexOf(e.dado.tipo) >= 0 ? J.jogar(e, { tipo: 'andar' }) : J.jogar(J.jogar(e, { tipo: 'virar' }), { tipo: 'responder', resultado: k % 5 ? 'certo' : 'errado' });
        acoesV++;
        if (e.lance && e.lance.ponte) pontesV++;
        const sp = ((e.lance && e.lance.surpresas) || []).reduce((t, x) => t + J.ANDA_DA_SURPRESA[x], 0);
        if (!sp && !(e.aberta && e.aberta.tipo === 'bonus')) maior = Math.max(maior, e.posicoes[jid] - antes);
        // a carta bônus (04/12/2026) abre na mesma vez: a resposta dela é andar de surpresa
        if (!e.fim && e.aberta && e.aberta.tipo === 'bonus') e = J.jogar(e, { tipo: 'responder', resultado: k % 3 ? 'certo' : 'em_parte' });
      }
    } catch (x) { quebrou = x.codigo || x.message; }
  }
  prop('a partida guardada antes do ritmo (pontes até a 11 e a 25) continua: ' + acoesV + ' jogadas sem erro (' + (quebrou || 'nenhum') + '), ' + pontesV + ' pontes cruzadas, a maior jogada sem surpresa ' + maior,
    !quebrou && acoesV > 500 && maior <= TETO_ESCRITO, ['--envenenado-sem-teto', '--envenenado-duelo-com-1-aluno', '--envenenado-bonus-sem-pergunta']);
}
prop('só acertar completa as voltas: as ' + tot.chegadas + ' chegadas vieram de um acerto (' + tot.chegadaSemAcerto + ' sem acerto); o em parte que passaria da meta (' + tot.emParteNaPorta +
  ' vezes) parou antes em todas (' + tot.emParteVence + ' venceram)', tot.chegadas > 200 && tot.chegadaSemAcerto === 0 && tot.emParteNaPorta > 3 && tot.emParteVence === 0, ['--envenenado-em-parte-vence', '--envenenado-surpresa-vence']);
/* A surpresa na porta da chegada: na Curta, a sorte da casa 26 com "avançar
 * 2" levaria à meta (28); ela para na 27. Sementes até sair o avançar 2. */
{
  const curta = J.novaPartida({ circuito: true, tamanho: 'curta', jogadores: [{ id: 'a' }, { id: 'b' }], monte: ['x1', 'x2', 'x3'], cartas: {}, assuntos: ['A'] });
  const iS = curta.circuito.map((c, i) => c.tipo === 'sorte' ? i : -1).filter(i => i > 0).pop();
  const fins = {};
  for (let s = 0; s < 80; s++) {
    const x = JSON.parse(JSON.stringify(curta)); x.semente = 'porta' + s; x.posicoes.a = iS - 1;
    x.dado = { valor: 1, jogadorId: 'a', de: iS - 1, destino: iS, tipo: 'sorte', casa: iS };
    const y = J.jogar(x, { tipo: 'andar' }), sp = y.lance.surpresas[0];
    (fins[sp] = fins[sp] || []).push(y.posicoes.a + (y.fim ? ':fim' : ''));
  }
  const av = Array.from(new Set((fins.avanca2 || []).concat(fins.avanca1 || [])));
  prop('a surpresa nunca completa as voltas: na Curta, da sorte da casa ' + iS + ', avançar 1 ou 2 para na casa ' + (curta.meta - 1) + ' (' + JSON.stringify(av) + '; nas partidas, ' +
    tot.surpresaNaPorta + ' surpresas na porta, ' + tot.surpresaVence + ' venceram)', (fins.avanca2 || []).length > 0 && av.every(v => v === String(curta.meta - 1)) && tot.surpresaVence === 0,
    ['--envenenado-surpresa-vence', '--envenenado-sorte-tira-casa']);
  // e o em parte na carta da chegada, montado: 2 casas antes da meta, dado 5, em parte: para na casa antes
  const m = J.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: 'a' }, { id: 'b' }], monte: ['x1', 'x2', 'x3'], cartas: {}, assuntos: ['A'], semente: 'chegada' });
  m.posicoes.a = m.meta - 2;
  m.dado = { valor: 5, jogadorId: 'a', de: m.meta - 2, destino: m.meta, tipo: 'chegada', casa: 0 };
  const aberta = J.jogar(m, { tipo: 'virar' });
  const emParte = J.jogar(aberta, { tipo: 'responder', resultado: 'em_parte' }), certo = J.jogar(aberta, { tipo: 'responder', resultado: 'certo' });
  prop('a carta da chegada: em parte para na casa antes (' + emParte.posicoes.a + ', sem fim); acertar completa as voltas (' + certo.posicoes.a + ', ' + JSON.stringify(certo.fim) + ')',
    emParte.posicoes.a === m.meta - 1 && !emParte.fim && certo.posicoes.a === m.meta && certo.fim && certo.fim.motivo === 'chegada', '--envenenado-em-parte-vence');
}
// a surpresa da sorte nunca tira casa: na sorte, cada surpresa sorteada anda 0, 1 ou 2
conf('a lista de surpresas só tem as que andam 0, 1 ou 2 (' + JSON.stringify(J.ANDA_DA_SURPRESA) + ')',
  J.SURPRESAS_DO_CIRCUITO.every(x => [0, 1, 2].indexOf(J.ANDA_DA_SURPRESA[x]) >= 0) && tot.surpresaRecua === 0, true);

// a carta da casa: o assunto, o desafio de aprofundamento e o escudo
const { c: cs, ids: idsS } = cartasSinteticas(9);
let ec = J.novaPartida({ circuito: true, jogadores: [{ id: 'a' }], monte: idsS, cartas: cs, assuntos: ASSUNTOS, semente: 'carta' });
const casaDe = tipo => ec.circuito.findIndex(x => x.tipo === tipo && (tipo !== 'assunto' || x.assunto === 1));
function abrirNa(e, casa) {
  const x = JSON.parse(JSON.stringify(e));
  x.dado = { valor: 1, jogadorId: 'a', de: 0, destino: casa, tipo: J.tipoNaPosicao(x, casa), casa: casa };
  return J.jogar(x, { tipo: 'virar' });
}
const naAssunto = abrirNa(ec, casaDe('assunto'));
conf('a casa de assunto traz a carta daquele assunto (vaga 1: o assunto B)', cs[naAssunto.aberta.cartaId].assunto, 'B');
const naDesafio = abrirNa(ec, casaDe('desafio'));
conf('a casa de desafio traz a de aprofundamento', cs[naDesafio.aberta.cartaId].nivel, 'aprofundamento');
const semFundo = J.novaPartida({ circuito: true, jogadores: [{ id: 'a' }], monte: ['s0', 's1'], cartas: { s0: { assunto: 'A', nivel: 'base' }, s1: { assunto: 'A', nivel: 'regular' } }, assuntos: ASSUNTOS });
conf('sem aprofundamento, o desafio traz a regular', abrirNa(semFundo, casaDe('desafio')).aberta.cartaId, 's1');
const comEscudo = JSON.parse(JSON.stringify(ec)); comEscudo.escudos = { a: true };
const naDesafioEscudo = abrirNa(comEscudo, casaDe('desafio'));
conf('com o escudo, o desafio traz a regular (e o escudo se gasta)', [cs[naDesafioEscudo.aberta.cartaId].nivel, naDesafioEscudo.escudos.a], ['regular', undefined]);
const soB = J.novaPartida({ circuito: true, jogadores: [{ id: 'a' }], monte: ['s0'], cartas: { s0: { assunto: 'A', nivel: 'base' } }, assuntos: ASSUNTOS });
conf('sem carta do assunto da casa, vale qualquer carta do baralho', abrirNa(soB, casaDe('assunto')).aberta.cartaId, 's0');
let er = J.novaPartida({ circuito: true, jogadores: [{ id: 'a' }, { id: 'b' }], monte: idsS, cartas: cs, assuntos: ASSUNTOS, semente: 'v' });
let erro4 = '';
try { J.jogar(er, { tipo: 'virar' }); } catch (x) { erro4 = x.codigo; }
conf('virar sem rolar o dado é recusado', erro4, 'SEM_DADO');
er = J.jogar(er, { tipo: 'rolar' });
erro4 = '';
try { J.jogar(er, { tipo: 'rolar' }); } catch (x) { erro4 = x.codigo; }
conf('rolar duas vezes na mesma vez é recusado', erro4, 'JA_ROLOU');
// o descanso: a vez passa
const desc = JSON.parse(JSON.stringify(er)); const iDesc = desc.circuito.findIndex(x => x.tipo === 'descanso');
desc.dado = { valor: iDesc, jogadorId: 'a', de: 0, destino: iDesc, tipo: 'descanso', casa: iDesc };
const depoisDesc = J.jogar(desc, { tipo: 'andar' });
conf('o descanso: anda o dado, sem carta, e a vez passa', [depoisDesc.posicoes.a, depoisDesc.vez, depoisDesc.registros.length, depoisDesc.monte.length], [iDesc, 1, 0, desc.monte.length]);

/* A professora sempre atrás (pedido do dono): 500 partidas com a opção ligada,
 * com e sem o convidado. Depois de CADA ação, a professora que já andou está
 * pelo menos 2 casas atrás do aluno mais atrasado, e nunca termina. */
let violacoes = 0, profTerminou = 0, profAndou = 0, cochilos = 0, contaProf = 0, ajudas = 0, ajudaFora = 0, jogadasProf = 0, bonusProf = 0, bonusAlunoComProf = 0, bonusForaProf = 0;
const facesProf = new Set();
for (let i = 0; i < 500; i++) {
  const sim = simular('prof-' + i, { tamanho: TAMANHOS[i % 3], convidado: i % 3 === 0, prof: true, atras: true });
  const r = conferirPartida(sim);
  contaProf += r.f.conta + r.f.destino;
  bonusProf += r.f.bonusDaProfessora; bonusAlunoComProf += r.f.bonusVisto - r.f.bonusDaProfessora; bonusForaProf += r.f.bonusFora + r.f.bonusConta + r.f.bonusEmSeguida;
  r.faces.forEach(x => { if (x[0] === 'professora') facesProf.add(x[1]); });
  sim.acoes.forEach(a => {
    const e1 = a.depois, p = e1.posicoes.professora, menor = J.alunoMaisAtrasado(e1);
    if (p > 0 && p > menor - J.FOLGA_DA_PROFESSORA) violacoes++;
    if (e1.lance && e1.lance.cochilo) cochilos++;
    if (a.tipo !== 'rolar' && a.tipo !== 'bonus' && a.antes.dado.jogadorId === 'professora') { jogadasProf++; if (p > a.antes.posicoes.professora) profAndou++; }
    const reg = a.tipo === 'responder' ? e1.registros[e1.registros.length - 1] : null;
    if (reg && reg.ajuda) {
      ajudas++;
      const dist = a.antes.posicoes[reg.jogadorId] - a.antes.posicoes.professora;
      if (reg.jogadorId === 'professora' || dist <= 0 || dist > J.PERTO_DA_PROFESSORA) ajudaFora++;
    }
  });
  if (sim.fim.fim && sim.fim.fim.vencedor === 'professora') profTerminou++;
  if (sim.fim.posicoes.professora >= sim.fim.meta) profTerminou++;
}
console.log('   500 partidas com a opção: violações ' + violacoes + ', a professora terminou ' + profTerminou + ', andou em ' + profAndou + ' de ' + jogadasProf + ' jogadas, cochilos ' + cochilos +
  ', faces dela ' + Array.from(facesProf).sort().join(','), ', ajudas ' + ajudas);
prop('com a opção, a professora fica sempre pelo menos 2 casas atrás do aluno mais atrasado, depois de cada jogada (' + violacoes + ' violações)', violacoes === 0,
  ['--envenenado-professora-passa', '--envenenado-sorte-tira-casa', '--envenenado-bonus-para-professora']);
prop('com a opção, a professora nunca completa as voltas (' + profTerminou + ')', profTerminou === 0, '--envenenado-professora-passa');
prop('o dado que a tela mostra é o que ela anda, refeito do zero (' + contaProf + ' fora)', contaProf === 0,
  ['--envenenado-dado-mostra-outro', '--envenenado-desafio-sem-bonus', '--envenenado-ponte-para-tras', '--envenenado-sorte-tira-casa', '--envenenado-erro-anda', '--envenenado-em-parte-vence', '--envenenado-surpresa-vence',
    '--envenenado-sem-teto', '--envenenado-em-parte-igual-acerto', '--envenenado-dica-anda-zero', '--envenenado-dica-nao-chega', '--envenenado-bonus-sem-pergunta']);
conf('e ela joga de verdade: anda em boa parte das jogadas e cochila só às vezes', [profAndou > 1000, cochilos > 100], [true, true]);
conf('a ajuda (+1 no acerto) só vale para o aluno com a professora atrás dele, a 3 casas ou menos (' + ajudas + ' ajudas, ' + ajudaFora + ' fora)', [ajudas > 50, ajudaFora], [true, 0]);
// a primeira vez da professora, com o aluno ainda na largada: o cochilo, sem carta
let pc = J.novaPartida({ circuito: true, jogadores: [{ id: 'a' }, { id: 'professora' }], monte: idsS, cartas: cs, assuntos: ASSUNTOS, semente: 'cochilo', professora: 'professora', professoraAtras: true });
pc.vez = 1;
const cochilo = J.jogar(pc, { tipo: 'rolar' });
prop('sem dado que a deixe atrás, ela tira um cochilo: sem dado na tela, sem carta, e a vez passa',
  JSON.stringify([!!(cochilo.lance && cochilo.lance.cochilo), cochilo.dado, cochilo.aberta, cochilo.vez, cochilo.monte.length]) === JSON.stringify([true, null, null, 0, pc.monte.length]),
  '--envenenado-professora-passa');
// a surpresa da professora nunca anda (na sorte e na largada)
const sorteProf = []; const iSorte = pc.circuito.findIndex(x => x.tipo === 'sorte');
for (let i = 0; i < 60; i++) {
  const x = JSON.parse(JSON.stringify(pc)); x.semente = 'sp' + i; x.posicoes = { a: 40, professora: iSorte - 1 };
  x.dado = { valor: 1, jogadorId: 'professora', de: iSorte - 1, destino: iSorte, tipo: 'sorte', casa: iSorte };
  const y = J.jogar(x, { tipo: 'andar' }); sorteProf.push(y.lance.surpresas[0]);
}
prop('a surpresa da professora com a opção é só das que não andam, e nunca a carta bônus (' + Array.from(new Set(sorteProf)).sort().join(', ') + ')',
  sorteProf.every(s => J.ANDA_DA_SURPRESA[s] === 0 && s !== 'vale3'), '--envenenado-bonus-para-professora');
prop('e nas 500 partidas com a opção, a professora nunca recebeu a carta bônus (' + bonusProf + '), os alunos receberam (' + bonusAlunoComProf + ') e ela andou a conta do texto (' + bonusForaProf + ' fora)',
  bonusProf === 0 && bonusAlunoComProf > 100 && bonusForaProf === 0, ['--envenenado-bonus-para-professora', '--envenenado-em-parte-igual-acerto', '--envenenado-volta-na-hora', '--envenenado-bonus-sem-pergunta', '--envenenado-bonus-dica-de-graca', '--envenenado-bonus-em-seguida']);
/* A surpresa do aluno com a ajuda (a professora perto atrás) tende à carta
 * bônus com pergunta, e não mais às que só andam (04/12/2026: "no lugar de
 * responder perguntas, ele só andava"). Os pesos escritos aqui do texto: sem
 * a ajuda, a carta bônus 5 e as outras 1 (5 de 9); com a ajuda, 6 e 1 (6 de 10). */
const iSorte2 = pc.circuito.findIndex((x, i) => x.tipo === 'sorte' && i > 8);
function partilhaDasSurpresas(profPerto) {
  let bonus = 0, soAndam = 0;
  for (let i = 0; i < 600; i++) {
    const x = JSON.parse(JSON.stringify(pc)); x.semente = 'sa' + i; x.vez = 0;
    x.posicoes = { a: iSorte2 - 1, professora: profPerto ? iSorte2 - 3 : 0 };
    x.dado = { valor: 1, jogadorId: 'a', de: iSorte2 - 1, destino: iSorte2, tipo: 'sorte', casa: iSorte2 };
    const s = J.jogar(x, { tipo: 'andar' }).lance.surpresas[0];
    if (s === 'vale3') bonus++;
    if (s === 'avanca1' || s === 'avanca2' || s === 'mais_uma') soAndam++;
  }
  return { bonus: bonus / 600, soAndam: soAndam / 600 };
}
const comAjuda = partilhaDasSurpresas(true), semAjuda = partilhaDasSurpresas(false);
console.log('   a surpresa do aluno: a carta bônus em ' + Math.round(comAjuda.bonus * 100) + '% com a professora perto e ' + Math.round(semAjuda.bonus * 100) + '% longe; as que só andam em ' +
  Math.round(comAjuda.soAndam * 100) + '% e ' + Math.round(semAjuda.soAndam * 100) + '%');
prop('com a professora perto, a carta bônus do aluno sai perto de 6 em 10 e as que só andam não sobem (perto de 3 em 10); longe, a carta bônus sai perto de 5 em 9',
  Math.abs(comAjuda.bonus - 6 / 10) < 0.07 && Math.abs(semAjuda.bonus - 5 / 9) < 0.07 && Math.abs(comAjuda.soAndam - 3 / 10) < 0.07 && comAjuda.soAndam <= semAjuda.soAndam + 0.03,
  '--envenenado-bonus-pesos-antigos');

/* Desligada: a professora joga como todos. Nas mesmas 500 sementes, ela passa
 * o aluno em algumas partidas e o dado dela mostra os seis números. */
let passou = 0, ajudasDesl = 0;
const facesDesl = new Set();
for (let i = 0; i < 500; i++) {
  const sim = simular('prof-' + i, { tamanho: TAMANHOS[i % 3], convidado: i % 3 === 0, prof: true, atras: false });
  sim.acoes.forEach(a => {
    if (a.depois.posicoes.professora > J.alunoMaisAtrasado(a.depois)) passou++;
    const reg = a.tipo === 'responder' ? a.depois.registros[a.depois.registros.length - 1] : null;
    if (reg && reg.ajuda) ajudasDesl++;
    if (a.tipo === 'rolar' && a.depois.dado && a.depois.dado.jogadorId === 'professora') facesDesl.add(a.depois.dado.valor);
  });
}
prop('desligada, a professora joga como todos: passa o aluno às vezes (' + passou + ' jogadas à frente) e o dado dela dá os seis (' + Array.from(facesDesl).sort().join(',') + ')',
  passou > 100 && JSON.stringify(Array.from(facesDesl).sort()) === '[1,2,3,4,5,6]', ['--envenenado-desligada-segura', '--envenenado-dado-fora', '--envenenado-dado-mostra-outro']);
conf('desligada, nenhuma ajuda a mais', ajudasDesl, 0);
}

// ====================================================================
secao('12. (J4) As figuras da carta não entregam a resposta');
{
const textosDe = svg => (svg.match(/<text[^>]*>([^<]*)<\/text>/g) || []).map(t => t.replace(/<[^>]+>/g, ''));
const contar = (svg, re) => (svg.match(re) || []).length;
/* O termômetro: os únicos textos são os números da escala (a cada 10 °C) e o
 * "°C" da legenda; de 0 a 50, 51 tracinhos, 11 maiores e 6 números. Nos
 * valores fora de 0 a 50, a faixa de 50 °C fica em volta, com o valor no meio. */
const valores = [0, 4, 18, 28, 30, 32, 37.5, 50, -7, -15, 63];
const ruins = [];
valores.forEach(v => {
  const d = J.desenharFigura({ tipo: 'termometro', graus: v }), f = J.faixaDoTermometro(v);
  const esperados = ['°C'];
  for (let t = f.de; t <= f.ate; t += 10) esperados.push(String(t));
  const textos = textosDe(d.svg);
  const aMais = textos.filter(t => esperados.indexOf(t) < 0);
  const tracos = contar(d.svg, /class="jg-fig-traco[ "]/g), maiores = contar(d.svg, /jg-fig-traco-maior/g);
  const meio = f.de + 15 <= v && v <= f.ate - 15;
  if (aMais.length || JSON.stringify(textos.slice().sort()) !== JSON.stringify(esperados.slice().sort()) || tracos !== 51 || maiores !== 11 || /\d/.test(d.rotulo) ||
    (!(v >= 0 && v <= 50) && !meio)) ruins.push(v + ': textos ' + JSON.stringify(textos) + ', tracos ' + tracos + ', maiores ' + maiores + ', rotulo ' + d.rotulo);
});
prop('o termômetro (' + valores.join(', ') + ' °C): só a escala escrita, 51 tracinhos, 11 maiores, os números a cada 10 °C, o rótulo sem número (' + ruins.join(' | ') + ')',
  ruins.length === 0, '--envenenado-figura-entrega-resposta');
const t28 = J.desenharFigura({ tipo: 'termometro', graus: 28 });
prop('a carta de 28 °C: nenhum "28" e nenhum grau escrito além da legenda (' + JSON.stringify(textosDe(t28.svg)) + ')',
  textosDe(t28.svg).every(t => t !== '28' && !/\d\s*°/.test(t)) && !/28/.test(t28.rotulo), '--envenenado-figura-entrega-resposta');
conf('de 0 a 50 a faixa é fixa; fora dela, 50 °C em volta do valor', [J.faixaDoTermometro(28), J.faixaDoTermometro(-7), J.faixaDoTermometro(63)],
  [{ de: 0, ate: 50 }, { de: -30, ate: 20 }, { de: 40, ate: 90 }]);
/* O relógio: os 12 números, os 60 tracinhos (12 maiores), sem a hora escrita. */
const rel = J.desenharFigura({ tipo: 'relogio', h: 3, m: 20 });
conf('o relógio: os 12 números e só eles, 60 tracinhos (12 maiores), o rótulo sem a hora', [textosDe(rel.svg), contar(rel.svg, /class="jg-fig-traco[ "]/g), contar(rel.svg, /jg-fig-traco-maior/g), /\d/.test(rel.rotulo)],
  [['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], 60, 12, false]);
conf('figura que não existe ou sem valor: nada', [J.desenharFigura(null), J.desenharFigura({ tipo: 'regua' }), J.desenharFigura({ tipo: 'termometro' })], [null, null, null]);
/* (lente A) Um valor absurdo não trava a tela: o desenho de 1e17 e de -1e17
 * roda num processo à parte, com prazo, e sai com no máximo 201 tracinhos e
 * a escala dentro de -50 a 150 (o valor encostado na borda). */
const absurdo = spawnSync(process.execPath, ['-e', "const J = require(process.argv[1]); const out = [1e17, -1e17].map(g => { const d = J.desenharFigura({ tipo: 'termometro', graus: g });" +
  " return { tracos: (d.svg.match(/class=\"jg-fig-traco[ \"]/g) || []).length, numeros: (d.svg.match(/<text[^>]*>([^<]*)<\\/text>/g) || []).map(t => t.replace(/<[^>]+>/g, '')).filter(t => t !== '°C').map(Number) }; });" +
  " console.log(JSON.stringify(out));", CAMINHO], { encoding: 'utf8', timeout: 8000 });
let lidoAbsurdo = null;
try { lidoAbsurdo = JSON.parse((absurdo.stdout || '').trim()); } catch (x) { lidoAbsurdo = null; }
console.log('   1e17 e -1e17: ' + (absurdo.error ? 'erro ' + absurdo.error.code : 'saída ' + absurdo.status) + ', ' + JSON.stringify(lidoAbsurdo));
prop('o termômetro com 1e17 e -1e17 graus termina, com no máximo 201 tracinhos e a escala entre -70 e 180 (o valor encostado na borda)',
  !absurdo.error && absurdo.status === 0 && Array.isArray(lidoAbsurdo) && lidoAbsurdo.every(x => x.tracos > 0 && x.tracos <= 201 && x.numeros.every(n => n >= -70 && n <= 180)),
  '--envenenado-figura-1e17');
}

// ====================================================================
secao('13. (J5) As figurinhas, a ajuda entre alunos e o duelo');
{
const N = J.CASAS_DO_CIRCUITO;
const TAMANHOS = Object.keys(J.VOLTAS_DO_TAMANHO);
/* A partição (memorias\prova-por-particao.md), agora com o sexto tipo: em
 * cada tamanho, com e sem duelo, cada casa cai em exatamente um balde; com
 * duelo, de 1 a 2 casas de duelo; sem, nenhuma; e o duelo só troca casa de
 * assunto (as outras casas e as cores ficam iguais). */
TAMANHOS.forEach(t => {
  const sem = J.casasDoCircuito(t), com = J.casasDoCircuito(t, { duelo: true });
  [['sem duelo', sem], ['com duelo', com]].forEach(([rot, casas]) => {
    const baldes = Object.fromEntries(J.TIPOS_DE_CASA.map(x => [x, []]));
    const emQuantos = casas.map((c, i) => { let n = 0; J.TIPOS_DE_CASA.forEach(x => { if (c.tipo === x) { baldes[x].push(i); n++; } }); return n; });
    const soma = J.TIPOS_DE_CASA.reduce((s, x) => s + baldes[x].length, 0);
    console.log('   ' + t + ', ' + rot + ': ' + J.TIPOS_DE_CASA.map(x => x + ' ' + baldes[x].length).join(', '));
    conf(t + ', ' + rot + ': 28 casas, cada uma em exatamente um balde dos ' + J.TIPOS_DE_CASA.length + ' (soma ' + soma + ', fora ' + emQuantos.filter(n => n === 0).length + ', em dois ' + emQuantos.filter(n => n > 1).length + ')',
      [casas.length, soma, emQuantos.every(n => n === 1)], [N, N, true]);
    conf(t + ', ' + rot + ': o mínimo de cada tipo', J.TIPOS_DE_CASA.filter(x => baldes[x].length < (J.MINIMO_DO_TIPO[x] || 0)), []);
    if (rot === 'com duelo') conf(t + ': de ' + J.MINIMO_DE_DUELOS + ' a ' + J.MAXIMO_DE_DUELOS + ' casas de duelo (' + baldes.duelo.join(', ') + '), nenhuma na chegada de uma ponte',
      [baldes.duelo.length >= J.MINIMO_DE_DUELOS && baldes.duelo.length <= J.MAXIMO_DE_DUELOS, baldes.duelo.filter(i => casas.some(c => c.ponte === i))], [true, []]);
    else conf(t + ': sem duelo, nenhuma casa de duelo', baldes.duelo, []);
  });
  const trocadas = sem.map((c, i) => c.tipo !== com[i].tipo ? [i, c.tipo, com[i].tipo] : null).filter(Boolean);
  conf(t + ': o duelo só troca casa de assunto, e as outras casas guardam a cor (a vaga)',
    [trocadas.every(x => x[1] === 'assunto' && x[2] === 'duelo'), sem.every((c, i) => com[i].tipo === 'duelo' || JSON.stringify(c) === JSON.stringify(com[i]))], [true, true]);
});
// a casa de duelo pela partida: só com 2 alunos ou mais (o convidado conta, a professora não)
const ASSUNTOS = ['A', 'B', 'C'];
function cartasJ5(n) {
  const c = {}, ids = [];
  const tipos = ['alternativas', 'numero', 'vf', 'pares', 'aberta', 'alternativas'];
  for (let i = 0; i < n; i++) { const id = 's' + i; ids.push(id); c[id] = { assunto: ASSUNTOS[i % 3], nivel: ['base', 'regular', 'aprofundamento'][Math.floor(i / 3) % 3], tipo: tipos[i % 6] }; }
  return { c, ids };
}
const nova = (jog, opc) => { const { c, ids } = cartasJ5(opc.cartas || 60); return J.novaPartida(Object.assign({ circuito: true, tamanho: 'media', jogadores: jog, monte: ids, cartas: c, assuntos: ASSUNTOS,
  semente: 's', duelo: true, ajuda: true }, opc)); };
const nDuelos = e => e.circuito.filter(x => x.tipo === 'duelo').length;
const so1 = nova([{ id: 'a' }, { id: 'professora' }], { professora: 'professora' });
const so1sem = nova([{ id: 'a' }], {});
const dois = nova([{ id: 'a' }, { id: 'convidado' }], {});
const doisProf = nova([{ id: 'a' }, { id: 'convidado' }, { id: 'professora' }], { professora: 'professora', professoraAtras: true });
prop('com um aluno só (com ou sem a professora), nenhuma casa de duelo: as casas do duelo são de assunto (' + [nDuelos(so1), nDuelos(so1sem)].join(', ') + ')',
  nDuelos(so1) === 0 && nDuelos(so1sem) === 0 && !so1.duelo && J.DUELOS_DO_TAMANHO.media.every(i => so1.circuito[i].tipo === 'assunto'), '--envenenado-duelo-com-1-aluno');
conf('com dois alunos (o aluno e o convidado), com ou sem a professora, o duelo existe; sem a opção, não',
  [nDuelos(dois), nDuelos(doisProf), dois.duelo, nDuelos(nova([{ id: 'a' }, { id: 'convidado' }], { duelo: false }))], [2, 2, true, 0]);
conf('a ajuda também só com dois alunos', [so1.ajuda, dois.ajuda, doisProf.ajuda], [false, true, true]);

// ---------- as figurinhas ----------
const fig = (bid, assuntos, porAssunto) => {
  const cartas = [];
  Object.keys(porAssunto).forEach(a => { for (let i = 1; i <= porAssunto[a]; i++) cartas.push({ id: a.slice(0, 2).toLowerCase() + '-' + i, assunto: a, tipo: 'vf' }); });
  return { formato: 1, baralho: { id: bid, assuntos }, cartas };
};
const BF = fig('bf', ['Frações', 'Horas', 'Multiplicação', 'Geometria'], { 'Frações': 10, 'Horas': 3, 'Multiplicação': 2, 'Geometria': 8 });
const k = (id) => 'bf/' + id;
let hF = {};
hF = J.registrarResposta(hF, 'bf', 'fr-1', 'certo', '02/11/2026');
hF = J.registrarResposta(hF, 'bf', 'fr-1', 'certo', '05/11/2026');
hF = J.registrarResposta(hF, 'bf', 'fr-1', 'certo', '06/11/2026');
hF = J.registrarResposta(hF, 'bf', 'fr-2', 'certo', '03/11/2026');
hF = J.registrarResposta(hF, 'bf', 'fr-3', 'em_parte', '03/11/2026');
hF = J.registrarResposta(hF, 'bf', 'fr-4', 'errado', '03/11/2026');
const fr = (h, bs) => (J.figurinhas(h, bs || [BF]).lista.find(f => f.assunto === 'Frações') || {});
const f2 = fr(hF);
prop('duas cartas diferentes certas (uma delas acertada 3 vezes), uma em parte e uma errada: 2 certas, sem figurinha, faltam 1 (' + JSON.stringify([f2.certas, f2.ganha, f2.faltam]) + ')',
  f2.certas === 2 && f2.ganha === false && f2.faltam === 1, ['--envenenado-carta-conta-duas', '--envenenado-figurinha-sem-3']);
hF = J.registrarResposta(hF, 'bf', 'fr-5', 'certo', '01/11/2026');
const f3 = fr(hF);
prop('a 3ª carta diferente dá a figurinha, com a data do 3º primeiro acerto em ordem de data (03/11: a ordem é a das datas, não a das respostas) (' + JSON.stringify([f3.certas, f3.ganha, f3.data]) + ')',
  f3.certas === 3 && f3.ganha === true && f3.data === '03/11/2026' && f3.dourada === false, ['--envenenado-carta-conta-duas', '--envenenado-figurinha-sem-3']);
// um erro depois não tira o que foi conquistado
const hErro = J.registrarResposta(hF, 'bf', 'fr-2', 'errado', '10/11/2026');
prop('errar depois uma carta já acertada não tira a figurinha (o primeiro acerto fica na entrada)', JSON.stringify([hErro[k('fr-2')].resultado, hErro[k('fr-2')].acertou, fr(hErro).ganha, fr(hErro).data]) ===
  JSON.stringify(['errado', '03/11/2026', true, '03/11/2026']), ['--envenenado-carta-conta-duas', '--envenenado-figurinha-sem-3']);
// a entrada de antes do J5 (sem "acertou") com o último resultado certo conta
const hVelho = { [k('fr-1')]: { vezes: 4, ultima: '20/10/2026', resultado: 'certo' }, [k('fr-2')]: { vezes: 1, ultima: '21/10/2026', resultado: 'certo' },
  [k('fr-3')]: { vezes: 1, ultima: '22/10/2026', resultado: 'certo' }, _partidas: ['p1'] };
const fVelho = fr(hVelho);
prop('o histórico de antes do J5 conta sozinho: quem já tinha acertado não perde nada (' + JSON.stringify([fVelho.certas, fVelho.ganha, fVelho.data]) + ')',
  fVelho.certas === 3 && fVelho.ganha && fVelho.data === '22/10/2026', ['--envenenado-carta-conta-duas', '--envenenado-figurinha-sem-3']);
const hVelhoMeio = J.registrarResposta(hVelho, 'bf', 'fr-1', 'errado', '01/11/2026');
conf('a entrada velha certa que agora erra guarda a data do acerto de antes', hVelhoMeio[k('fr-1')].acertou, '20/10/2026');
// dourada com 8
let hG = {};
for (let i = 1; i <= 7; i++) hG = J.registrarResposta(hG, 'bf', 'ge-' + i, 'certo', String(10 + i) + '/11/2026');
const g7 = J.figurinhas(hG, [BF]).lista.find(f => f.assunto === 'Geometria');
hG = J.registrarResposta(hG, 'bf', 'ge-8', 'certo', '30/11/2026');
const g8 = J.figurinhas(hG, [BF]).lista.find(f => f.assunto === 'Geometria');
prop('7 cartas: figurinha comum, faltam 1 para a dourada; 8: dourada, com a data da 8ª e a da 3ª', JSON.stringify([g7.ganha, g7.dourada, g7.faltamDourada, g7.podeDourada, g8.dourada, g8.dataDourada, g8.data]) ===
  JSON.stringify([true, false, 1, true, true, '30/11/2026', '13/11/2026']), '--envenenado-figurinha-sem-3');
// quem entra no álbum, o assunto em dois baralhos e o que não conta
const lista0 = J.figurinhas({}, [BF]).lista;
prop('o álbum vazio: os assuntos com 3 cartas ou mais, na ordem do baralho, em silhueta, faltam 3 (Multiplicação, com 2 cartas, não dá para conquistar e fica fora)',
  JSON.stringify(lista0.map(f => [f.assunto, f.cor, f.ganha, f.faltam, f.total])) === JSON.stringify([['Frações', 0, false, 3, 10], ['Horas', 1, false, 3, 3], ['Geometria', 3, false, 3, 8]]),
  '--envenenado-figurinha-sem-3');
const B2 = fig('b2', ['fracoes'], { fracoes: 2 });
const hDois = { [k('fr-1')]: { vezes: 1, ultima: '01/11/2026', resultado: 'certo', acertou: '01/11/2026' }, ['b2/fr-1']: { vezes: 1, ultima: '02/11/2026', resultado: 'certo', acertou: '02/11/2026' },
  ['b2/fr-2']: { vezes: 1, ultima: '03/11/2026', resultado: 'certo', acertou: '03/11/2026' }, ['sumiu/fr-9']: { vezes: 1, ultima: '01/11/2026', resultado: 'certo' } };
const fDois = fr(hDois, [BF, B2]);
conf('o mesmo assunto em dois baralhos (Frações e fracoes) é uma figurinha só, com as cartas dos dois (3 diferentes); a carta de baralho que não está no aparelho não conta',
  [J.figurinhas(hDois, [BF, B2]).lista.filter(f => f.chave === 'fracoes').length, fDois.certas, fDois.ganha, fDois.total, fr(hDois, [BF]).certas], [1, 3, true, 12, 1]);
conf('figurinhasNovas: a nova e a que ficou dourada, e nada quando nada muda',
  [J.figurinhasNovas(J.figurinhas(hG, [BF]), J.figurinhas(J.registrarResposta(hG, 'bf', 'fr-9', 'certo', '01/12/2026'), [BF])).length,
    J.figurinhasNovas(J.figurinhas(hF, [BF]), J.figurinhas(hF, [BF])).length,
    J.figurinhasNovas(J.figurinhas({}, [BF]), J.figurinhas(hF, [BF])).map(x => [x.tipo, x.figurinha.assunto]),
    J.figurinhasNovas(J.figurinhas(J.registrarResposta({}, 'bf', 'x', 'certo'), [BF]), J.figurinhas(hG, [BF])).map(x => [x.tipo, x.figurinha.assunto])],
  [0, 0, [['nova', 'Frações']], [['dourada', 'Geometria']]]);
/* A conta refeita do zero, independente, em 300 históricos sorteados: a
 * figurinha sai se e só se há 3 cartas DIFERENTES com acerto; a data é a do
 * 3º primeiro acerto; a dourada se e só se há 8. */
let rnd = 7;
const sorte = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; };
let errosConta = 0, ganhasVistas = 0, douradasVistas = 0, bordas = 0;
for (let n = 0; n < 300; n++) {
  let h = {};
  const respostas = Math.floor(sorte() * 45);
  for (let i = 0; i < respostas; i++) {
    const a = ['fr', 'ho', 'ge'][Math.floor(sorte() * 3)], max = a === 'fr' ? 10 : a === 'ho' ? 3 : 8;
    const id = a + '-' + (1 + Math.floor(sorte() * max)), x = sorte();
    h = J.registrarResposta(h, 'bf', id, x < 0.55 ? 'certo' : x < 0.75 ? 'em_parte' : 'errado', String(1 + Math.floor(sorte() * 28)).padStart(2, '0') + '/11/2026');
  }
  // o oráculo: o primeiro dia de acerto de cada carta, refeito pela ordem das respostas
  const res = J.figurinhas(h, [BF]).lista;
  ['Frações', 'Horas', 'Geometria'].forEach(as => {
    const pre = as === 'Frações' ? 'fr-' : as === 'Horas' ? 'ho-' : 'ge-';
    const datas = Object.keys(h).filter(c => c.indexOf('bf/' + pre) === 0 && h[c].acertou).map(c => h[c].acertou.split('/').reverse().join('')).sort();
    const f = res.find(x => x.assunto === as);
    const ganha = datas.length >= 3, dourada = datas.length >= 8;
    if (datas.length === 2 || datas.length === 3) bordas++;
    if (ganha) ganhasVistas++;
    if (dourada) douradasVistas++;
    if (!f || f.ganha !== ganha || f.dourada !== dourada || f.certas !== datas.length || (ganha && f.data.split('/').reverse().join('') !== datas[2])) errosConta++;
  });
}
prop('300 históricos sorteados: a figurinha sai se e só se há 3 cartas diferentes acertadas, com a data do 3º acerto, e a dourada com 8 (' + ganhasVistas + ' figurinhas, ' +
  douradasVistas + ' douradas, ' + bordas + ' casos na fronteira de 2 e 3 cartas; ' + errosConta + ' fora)', errosConta === 0 && ganhasVistas > 50 && douradasVistas > 3 && bordas > 30,
  ['--envenenado-carta-conta-duas', '--envenenado-figurinha-sem-3']);
// o desenho: SVG do app, sem imagem de fora e sem texto (o nome fica fora do desenho)
const dGanha = J.desenharFigurinha(f3), dFalta = J.desenharFigurinha({ cor: 0, ganha: false, dourada: false }), dOuro = J.desenharFigurinha(g8);
conf('o desenho: a ganha na cor e no símbolo do assunto, a dourada com a estrela, a que falta em silhueta; nenhum <image>, href ou texto',
  [/data-estado="ganha"/.test(dGanha) && /jg-fg-a0/.test(dGanha) && !/jg-fg-estrela/.test(dGanha), /data-estado="dourada"/.test(dOuro) && /jg-fg-estrela/.test(dOuro) && /jg-fg-a3/.test(dOuro),
    /data-estado="falta"/.test(dFalta) && !/jg-fg-a\d/.test(dFalta) && /jg-fg-sombra-forma/.test(dFalta), [dGanha, dFalta, dOuro].some(s => /<image|href|<text|url\(/.test(s))],
  [true, true, true, false]);

// ---------- a ajuda entre alunos, montada ----------
/* Monta a vez: o jogador `quem` rola um dado que leva a uma casa de assunto e
 * abre a carta `carta` (posta na frente da fila de volta, já na hora). */
function vezCom(e0, quem, carta, comoVolta) {
  const e = JSON.parse(JSON.stringify(e0));
  e.vez = e.jogadores.findIndex(j => j.id === quem);
  const pos = e.posicoes[quem];
  let dd = 1; while (J.tipoNaPosicao(e, pos + dd) !== 'assunto' && dd < 6) dd++;
  e.dado = { valor: dd, jogadorId: quem, de: pos, destino: pos + dd, tipo: 'assunto', casa: J.casaDaPosicao(e, pos + dd) };
  if (comoVolta) { e.voltam = [{ cartaId: carta, naRodada: 0 }].concat(e.voltam.filter(v => v.cartaId !== carta)); e.monte = e.monte.filter(x => x !== carta); }
  else e.monte = [carta].concat(e.monte.filter(x => x !== carta));
  e.cartas[carta] = { a: e.circuito[e.dado.casa].assunto, n: 'regular', t: 'vf' };
  return J.jogar(e, { tipo: 'virar' });
}
let ea = nova([{ id: 'a', nome: 'Ana' }, { id: 'convidado', nome: 'Leo' }, { id: 'professora', nome: 'P' }], { professora: 'professora', professoraAtras: false });
ea.posicoes = { a: 10, convidado: 4, professora: 0 };
// 1. a Ana erra X; o Leo tira X e acerta: os dois andam 1 a mais
let x1 = J.jogar(vezCom(ea, 'a', 's0', false), { tipo: 'responder', resultado: 'errado' });
prop('a Ana erra a carta: ela fica, e a carta guarda quem errou', x1.posicoes.a === 10 && x1.ajudas.s0 === 'a', '--envenenado-erro-anda');
const abertaLeo = vezCom(x1, 'convidado', 's0', true);
const x2 = J.jogar(abertaLeo, { tipo: 'responder', resultado: 'certo' });
const dLeo = abertaLeo.aberta.dado;
prop('o Leo acerta a mesma carta na primeira reaparição: ele anda o dado e mais 1, a Ana anda 1 fora da vez, e o registro diz quem foi ajudado (' +
  JSON.stringify([x2.posicoes, x2.registros.slice(-1)[0].ajudou]) + ')',
  x2.posicoes.convidado === 4 + dLeo + 1 && x2.posicoes.a === 11 && x2.posicoes.professora === 0 && x2.registros.slice(-1)[0].ajudou === 'a' && !x2.ajudas.s0 &&
  JSON.stringify(x2.lance.outros.map(o => [o.jogadorId, o.de, o.caminho.length])) === JSON.stringify([['a', 10, 1]]), '--envenenado-erro-anda');
/* 1b. (o ritmo) a ajuda no teto: o Leo acerta a carta da Ana no desafio com o
 * dado 6 (8 casas, o teto); ele não anda o +1, a Ana anda o dela, e o lance
 * diz que a ajuda foi cortada, para a tela não dizer "os dois andam". */
const cort = JSON.parse(JSON.stringify(x1));
cort.vez = cort.jogadores.findIndex(j => j.id === 'convidado'); cort.posicoes.convidado = 0;
cort.voltam = [{ cartaId: 's0', naRodada: 0 }]; cort.monte = cort.monte.filter(x => x !== 's0');
cort.cartas.s0 = Object.assign({}, cort.cartas.s0, { n: 'aprofundamento' });   // o desafio pega a de aprofundamento primeiro
cort.dado = { valor: 6, jogadorId: 'convidado', de: 0, destino: 6, tipo: 'desafio', casa: 6 };
const cortAberta = J.jogar(cort, { tipo: 'virar' });
const cortFim = J.jogar(cortAberta, { tipo: 'responder', resultado: 'certo' });
prop('a ajuda no teto: o Leo (dado 6 no desafio) anda 8 e não 9, a Ana anda 1, e o lance diz cortada; sem o teto, nada de cortada (' +
  JSON.stringify([cortAberta.aberta.ajudaDe, cortFim.posicoes.convidado, cortFim.posicoes.a, cortFim.lance.ajuda, x2.lance.ajuda]) + ')',
  cortAberta.aberta.ajudaDe === 'a' && cortFim.posicoes.convidado === 8 && cortFim.posicoes.a === 11 && cortFim.lance.ajuda.cortada === true && !x2.lance.ajuda.cortada,
  ['--envenenado-sem-teto', '--envenenado-desafio-sem-bonus', '--envenenado-erro-anda']);
// 2. a carta que volta para quem errou não gasta a chance
const x3 = J.jogar(vezCom(x1, 'a', 's0', true), { tipo: 'responder', resultado: 'errado' });
const x4 = J.jogar(vezCom(x3, 'convidado', 's0', true), { tipo: 'responder', resultado: 'certo' });
conf('a carta que volta para a própria Ana (e ela erra de novo) não gasta a chance: depois, o Leo acerta e os dois andam', [x3.ajudas.s0, x4.registros.slice(-1)[0].ajudou, x4.posicoes.a], ['a', 'a', x3.posicoes.a + 1]);
// 3. só na primeira reaparição para outro: a professora tira X antes, erra, e depois o Leo acerta: nada
const p1 = vezCom(x1, 'professora', 's0', true);
const p2 = J.jogar(p1, { tipo: 'responder', resultado: 'errado' });
const p3 = J.jogar(vezCom(p2, 'convidado', 's0', true), { tipo: 'responder', resultado: 'certo' });
prop('a primeira reaparição foi da professora: ela não ganha ajuda e gasta a chance; quando ela erra, ninguém ganha nada com isso; o Leo acerta depois e anda só o dele (' +
  JSON.stringify([p1.aberta.ajudaDe || null, p2.ajudas.s0 || null, p3.registros.slice(-1)[0].ajudou || null, p3.posicoes]) + ')',
  !p1.aberta.ajudaDe && !p2.ajudas.s0 && !p3.registros.slice(-1)[0].ajudou && p3.posicoes.professora === p2.posicoes.professora && p3.posicoes.a === 10,
  ['--envenenado-professora-ganha-ajuda', '--envenenado-erro-anda']);
// 4. a professora acerta a carta que a Ana errou: nada para ninguém
const q1 = J.jogar(vezCom(x1, 'professora', 's0', true), { tipo: 'responder', resultado: 'certo' });
prop('a professora acerta a carta que a Ana errou: sem ajuda, e a Ana não anda', !q1.registros.slice(-1)[0].ajudou && q1.posicoes.a === 10, '--envenenado-erro-anda');
// 5. o Leo erra a carta da Ana: sem ajuda, e agora a chance é do erro dele
const r1 = J.jogar(vezCom(x1, 'convidado', 's0', true), { tipo: 'responder', resultado: 'errado' });
prop('o Leo também erra: ninguém anda, e a carta guarda o erro dele', r1.posicoes.a === 10 && r1.posicoes.convidado === 4 && r1.ajudas.s0 === 'convidado', '--envenenado-erro-anda');
// 6. a professora erra e o aluno acerta: a professora nunca anda por ajuda
const z0 = JSON.parse(JSON.stringify(ea)); z0.posicoes = { a: 10, convidado: 8, professora: 3 };
const z1 = J.jogar(vezCom(z0, 'professora', 's1', false), { tipo: 'responder', resultado: 'errado' });
const z2 = J.jogar(vezCom(z1, 'a', 's1', true), { tipo: 'responder', resultado: 'certo' });
prop('a professora erra uma carta e a Ana acerta depois: a professora não anda, e a Ana anda só o dela (' + JSON.stringify([z1.ajudas, z2.posicoes.professora, z2.registros.slice(-1)[0].ajudou || null]) + ')',
  !Object.keys(z1.ajudas).length && z2.posicoes.professora === 3 && !z2.registros.slice(-1)[0].ajudou, ['--envenenado-professora-ganha-ajuda', '--envenenado-erro-anda']);
// 7. a ajuda de quem já está na porta da chegada: para na casa antes
const w0 = JSON.parse(JSON.stringify(x1)); w0.posicoes.a = w0.meta - 1;
const w1 = J.jogar(vezCom(w0, 'convidado', 's0', true), { tipo: 'responder', resultado: 'certo' });
conf('a ajuda fora da vez nunca completa as voltas (a Ana na casa antes da chegada fica nela)', [w1.posicoes.a, !!w1.fim && w1.fim.vencedor === 'a'], [w0.meta - 1, false]);

// ---------- o duelo, montado ----------
function abrirDuelo(e0, quem) {
  const e = JSON.parse(JSON.stringify(e0));
  e.vez = e.jogadores.findIndex(j => j.id === quem);
  const pos = e.posicoes[quem], alvo = e.circuito.findIndex((c, i) => c.tipo === 'duelo' && i > pos % N && i - pos % N <= 6);
  const dd = alvo - pos % N;
  e.dado = { valor: dd, jogadorId: quem, de: pos, destino: pos + dd, tipo: 'duelo', casa: alvo };
  return J.jogar(e, { tipo: 'virar' });
}
const ed = nova([{ id: 'a', nome: 'Ana' }, { id: 'convidado', nome: 'Leo' }, { id: 'professora', nome: 'P' }], { professora: 'professora', professoraAtras: true });
ed.posicoes = { a: 6, convidado: 12, professora: 2 };
const dA = abrirDuelo(ed, 'a');
conf('a casa de duelo abre a carta para os dois alunos (a professora fica de fora), uma que o app corrige', [dA.aberta.tipo, dA.aberta.duelistas, ['alternativas', 'vf', 'numero'].indexOf(dA.cartas[dA.aberta.cartaId].t) >= 0],
  ['duelo', ['a', 'convidado'], true]);
let semUm = '';
try { J.jogar(dA, { tipo: 'responder', resultados: { a: 'certo' } }); } catch (x) { semUm = x.codigo; }
conf('responder o duelo com o resultado de um só é recusado', semUm, 'RESULTADO');
const combos = [['certo', 'certo'], ['certo', 'errado'], ['errado', 'certo'], ['errado', 'errado']];
const visto = combos.map(([ra, rl]) => {
  const y = J.jogar(dA, { tipo: 'responder', resultados: { a: ra, convidado: rl }, respostas: { a: 'x', convidado: 'y' } });
  return [y.posicoes.a - 6, y.posicoes.convidado - 12, y.posicoes.professora - 2, y.voltam.length - dA.voltam.length, y.registros.slice(-2).map(r => [r.jogadorId, r.resultado, r.duelo, r.resposta])];
});
const dd0 = dA.dado.valor;
prop('o duelo: quem rolou chega à casa (o dado); cada acerto anda 1, o erro fica, ninguém volta, a professora não anda; a carta volta se alguém errou (' + JSON.stringify(visto.map(v => v.slice(0, 4))) + ')',
  JSON.stringify(visto.map(v => v.slice(0, 4))) === JSON.stringify([[dd0 + 1, 1, 0, 0], [dd0 + 1, 0, 0, 1], [dd0, 1, 0, 1], [dd0, 0, 0, 1]]) &&
  visto.every(v => JSON.stringify(v[4].map(r => [r[0], r[2]])) === JSON.stringify([['a', true], ['convidado', true]])), '--envenenado-duelo-tira-casa');
// quem cai no duelo é a professora: os dois alunos respondem, e ela só chega à casa
const ep = JSON.parse(JSON.stringify(ed)); ep.posicoes = { a: 20, convidado: 22, professora: 6 };
const dP = abrirDuelo(ep, 'professora');
const yP = J.jogar(dP, { tipo: 'responder', resultados: { a: 'certo', convidado: 'errado' } });
prop('a professora cai no duelo: ela só chega à casa; os dois alunos respondem; a Ana acerta e anda 1, o Leo erra e fica (' + JSON.stringify(yP.posicoes) + ')',
  dP.aberta.duelistas.join() === 'a,convidado' && yP.posicoes.professora === dP.dado.destino && yP.posicoes.a === 21 && yP.posicoes.convidado === 22, '--envenenado-duelo-tira-casa');

/* ---------- 600 partidas, com o duelo e a ajuda ligados ----------
 * O motor de verdade, sementes variadas, a política de respostas sorteada à
 * parte. Depois de CADA ação: ninguém volta; quem rolou anda a conta refeita
 * do zero; quem anda fora da vez anda 1 (e só no duelo ou na ajuda); a
 * professora só anda na vez dela; com a opção, ela fica 2 casas atrás; e a
 * ajuda vem quando o oráculo independente diz que vem (a primeira reaparição
 * para outro aluno, da carta que um aluno errou). */
function simularJ5(semente, opc) {
  const jog = [{ id: 'a', nome: 'Ana' }].concat(opc.convidado ? [{ id: 'convidado', nome: 'Leo' }] : []).concat(opc.prof ? [{ id: 'professora', nome: 'P' }] : []);
  let e = nova(jog, { tamanho: opc.tamanho, semente, professora: opc.prof ? 'professora' : null, professoraAtras: !!opc.atras, cartas: 45 });
  let s = 0; for (const ch of String(semente)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const pol = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  const res = () => { const x = pol(); return x < 0.55 ? 'certo' : x < 0.65 ? 'em_parte' : 'errado'; };
  const acoes = [];
  let n = 0;
  while (!e.fim && n++ < 600) {
    const antes = e;
    e = J.jogar(e, { tipo: 'rolar' });
    acoes.push({ tipo: 'rolar', antes, depois: e });
    if (e.fim || (e.lance && e.lance.cochilo)) continue;
    if (['sorte', 'descanso', 'largada'].indexOf(e.dado.tipo) >= 0) { const r = e; e = J.jogar(e, { tipo: 'andar' }); acoes.push({ tipo: 'andar', antes: r, depois: e }); }
    else {
      e = J.jogar(e, { tipo: 'virar' });
      if (e.fim) break;
      const aberto = e;
      if (e.aberta.tipo === 'duelo') {
        const rs = {}; e.aberta.duelistas.forEach(id => { rs[id] = pol() < 0.5 ? 'certo' : 'errado'; });
        // o duelo que não fecha (um duelista só) para a partida e fica contado
        try { e = J.jogar(e, { tipo: 'responder', resultados: rs }); } catch (x) { return { fim: e, acoes, quebrou: x.codigo || x.message }; }
        acoes.push({ tipo: 'duelo', antes: aberto, depois: e, rs });
      } else {
        e = J.jogar(e, { tipo: 'responder', resultado: res(), dica: pol() < 0.15 });
        acoes.push({ tipo: 'responder', antes: aberto, depois: e });
      }
    }
    // a carta bônus com pergunta (04/12/2026), na mesma vez
    if (!e.fim && e.aberta && e.aberta.tipo === 'bonus') { const b = e; e = J.jogar(e, { tipo: 'responder', resultado: res(), dica: pol() < 0.15 }); acoes.push({ tipo: 'bonus', antes: b, depois: e }); }
  }
  return { fim: e, acoes };
}
function contaJ5(a) {
  if (a.tipo === 'bonus') {
    const jb = a.antes.aberta.jogadorId, rb = a.depois.registros[a.depois.registros.length - 1];
    return bonusEsperado(a.antes.meta, a.antes.posicoes[jb], rb.resultado, rb.dica);
  }
  const e0 = a.antes, e1 = a.depois, jid = e0.dado.jogadorId, de = e0.posicoes[jid], d = e0.dado.valor, meta = e0.meta;
  let base;
  if (a.tipo === 'andar') base = d;
  else if (a.tipo === 'duelo') base = d + (a.rs[jid] === 'certo' ? 1 : 0);
  else {
    const reg = e1.registros[e1.registros.length - 1];
    if (reg.resultado === 'errado') base = 0;
    else if (reg.resultado === 'em_parte') base = emParteEsperado(meta, de, d);
    else base = acertoEsperado(e0, de, d, reg.casa, reg.dica ? 1 : 0, (reg.ajuda ? 1 : 0) + (reg.ajudou ? 1 : 0));
  }
  let p = Math.min(meta, de + base);
  (e1.lance.surpresas || []).forEach(x => { if (p < meta && J.ANDA_DA_SURPRESA[x] > 0) p = Math.min(meta - 1, p + J.ANDA_DA_SURPRESA[x]); });
  return p - de;
}
const t5 = { acoes: 0, conta: 0, recua: 0, foraDaVez: 0, profFora: 0, violacoes: 0, ajudas: 0, ajudaOraculo: 0, duelos: 0, dueloConta: 0, dueloCom1: 0, duelosVistosCom1: 0 };
for (let i = 0; i < 600; i++) {
  const com2 = i % 4 !== 3, prof = i % 2 === 0, atras = prof && i % 4 === 0;
  const sim = simularJ5('j5-' + i, { tamanho: TAMANHOS[i % 3], convidado: com2, prof, atras });
  if (!com2 && sim.fim.circuito.some(c => c.tipo === 'duelo')) t5.dueloCom1++;
  if (sim.quebrou) t5.quebrou = (t5.quebrou || 0) + 1;
  // o oráculo da ajuda: por carta, o aluno que errou e ainda não teve a reaparição para outro
  const pend = {};
  sim.acoes.forEach(a => {
    const e0 = a.antes, e1 = a.depois;
    Object.keys(e1.posicoes).forEach(kk => { if (e1.posicoes[kk] < e0.posicoes[kk]) t5.recua++; });
    if (atras) { const pp = e1.posicoes.professora, menor = J.alunoMaisAtrasado(e1); if (pp > 0 && pp > menor - J.FOLGA_DA_PROFESSORA) t5.violacoes++; }
    if (a.tipo === 'rolar') return;
    t5.acoes++;
    const jid = a.tipo === 'bonus' ? e0.aberta.jogadorId : e0.dado.jogadorId;
    if (e1.posicoes[jid] - e0.posicoes[jid] !== contaJ5(a)) t5.conta++;
    // quem não rolou: anda 1 (o acerto no duelo ou a ajuda) ou nada; a professora nunca
    const outros = Object.keys(e1.posicoes).filter(kk => kk !== jid);
    outros.forEach(kk => {
      const andou = e1.posicoes[kk] - e0.posicoes[kk];
      let esperado = 0;
      if (a.tipo === 'duelo' && a.rs[kk] === 'certo') esperado = Math.min(1, e0.meta - 1 - e0.posicoes[kk]);
      const reg = a.tipo === 'responder' ? e1.registros[e1.registros.length - 1] : null;
      if (reg && reg.ajudou === kk) esperado = Math.max(0, Math.min(1, e0.meta - 1 - e0.posicoes[kk]));
      if (andou !== esperado) t5.foraDaVez++;
      if (kk === 'professora' && andou !== 0) t5.profFora++;
    });
    if (a.tipo === 'andar') return;
    const carta = e0.aberta.cartaId;
    /* a carta bônus não dá nem gasta a ajuda (a pendente fica para a próxima
     * carta da casa); sem ajuda pendente, errada por um aluno, guarda quem
     * errou como qualquer carta (revisão adversarial do PR #273) */
    if (a.tipo === 'bonus') {
      const rb = e1.registros[e1.registros.length - 1];
      if (rb.ajudou || rb.ajuda) t5.ajudaOraculo++;
      t5.bonus = (t5.bonus || 0) + 1;
      if (pend[carta] !== undefined) t5.bonusComAjudaPendente = (t5.bonusComAjudaPendente || 0) + 1;
      if (rb.resultado === 'errado' && jid !== 'professora' && com2 && pend[carta] === undefined) pend[carta] = jid;
      return;
    }
    if (a.tipo === 'duelo') {
      t5.duelos++;
      if (!com2) t5.duelosVistosCom1++;
      e0.aberta.duelistas.forEach(id => { const reg = e1.registros.slice(-2).find(r => r.jogadorId === id); if (!reg || reg.andou < 0) t5.dueloConta++; });
      delete pend[carta];
      return;
    }
    // a vez de uma carta comum: a ajuda esperada pelo oráculo
    const reg = e1.registros[e1.registros.length - 1];
    let esperada = null;
    if (pend[carta] !== undefined && pend[carta] !== jid) {
      if (jid !== 'professora' && reg.resultado === 'certo') esperada = pend[carta];
      delete pend[carta];
    }
    if ((reg.ajudou || null) !== esperada) t5.ajudaOraculo++;
    if (reg.ajudou) t5.ajudas++;
    if (reg.resultado === 'errado' && jid !== 'professora' && com2) pend[carta] = jid; else delete pend[carta];
  });
}
console.log('   600 partidas (J5): ' + JSON.stringify(t5));
prop('cada jogada anda a conta refeita do zero, com a ajuda e o duelo (' + t5.acoes + ' jogadas, ' + t5.conta + ' fora)', t5.conta === 0 && t5.acoes > 10000, ['--envenenado-duelo-tira-casa', '--envenenado-desafio-sem-bonus', '--envenenado-ponte-para-tras', '--envenenado-sorte-tira-casa', '--envenenado-erro-anda', '--envenenado-dado-mostra-outro', '--envenenado-em-parte-vence', '--envenenado-surpresa-vence',
  '--envenenado-sem-teto', '--envenenado-em-parte-igual-acerto', '--envenenado-dica-anda-zero', '--envenenado-dica-nao-chega', '--envenenado-bonus-sem-pergunta', '--envenenado-bonus-dica-de-graca']);
prop('ninguém volta casa, em jogada nenhuma (' + t5.recua + ' recuos)', t5.recua === 0, ['--envenenado-duelo-tira-casa', '--envenenado-sorte-tira-casa']);
prop('quem não rolou anda só 1 (o acerto no duelo, a ajuda) ou nada, e a professora nunca anda fora da vez (' + t5.foraDaVez + ' fora, ' + t5.profFora + ' da professora)',
  t5.foraDaVez === 0 && t5.profFora === 0, ['--envenenado-duelo-tira-casa', '--envenenado-professora-ganha-ajuda']);
prop('a ajuda vem exatamente quando o oráculo diz: só entre alunos, só na primeira reaparição para outro (' + t5.ajudas + ' ajudas, ' + t5.ajudaOraculo + ' diferentes)',
  t5.ajudaOraculo === 0 && t5.ajudas > 200, ['--envenenado-professora-ganha-ajuda', '--envenenado-bonus-gasta-ajuda']);
prop('com a opção, a professora fica 2 casas atrás do aluno mais atrasado, com o duelo e a ajuda (' + t5.violacoes + ' violações)', t5.violacoes === 0,
  ['--envenenado-professora-ganha-ajuda', '--envenenado-duelo-tira-casa', '--envenenado-professora-passa', '--envenenado-bonus-para-professora']);
prop('duelos jogados com dois alunos (' + t5.duelos + '), nenhum com um aluno só (' + t5.duelosVistosCom1 + ' jogados, ' + t5.dueloCom1 + ' tabuleiros com duelo, ' + (t5.quebrou || 0) +
  ' partidas quebradas), e nenhum duelista andou para trás', t5.duelos > 300 && t5.duelosVistosCom1 === 0 && t5.dueloCom1 === 0 && t5.dueloConta === 0 && !t5.quebrou,
  ['--envenenado-duelo-com-1-aluno', '--envenenado-duelo-tira-casa']);
// ultimaVolta fora da vez: quem entrou na última volta (pelo duelo ou pela ajuda) é quem aparece em ultimaVolta.jogadorId
{
  const idsU = Array.from({ length: 12 }, (_, i) => 'u' + i);
  const infoU = {};
  idsU.forEach((id, i) => { infoU[id] = { assunto: ['A', 'B', 'C'][i % 3], nivel: 'regular', tipo: 'alternativas' }; });
  let eU = J.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'convidado', nome: 'Leo' }, { id: 'professora', nome: 'Professora' }],
    monte: idsU.slice(), cartas: infoU, assuntos: ['A', 'B', 'C'], semente: 'uv-duelo', professora: 'professora', professoraAtras: false, duelo: true, ajuda: true });
  eU.posicoes = { a: 27, convidado: 12, professora: 5 };
  eU.vez = 2; // professora
  eU.dado = { valor: 5, jogadorId: 'professora', de: 5, destino: 10, tipo: 'duelo', casa: 10 };
  eU = J.jogar(eU, { tipo: 'virar' });
  eU = J.jogar(eU, { tipo: 'responder', resultados: { a: 'certo', convidado: 'errado' } });
  conf('duelo na vez da professora: quem entrou na última volta é a Ana (e não a professora)',
    [eU.posicoes.a, eU.posicoes.professora, eU.ultimaVolta && eU.ultimaVolta.jogadorId], [28, 10, 'a']);
  // ajuda na vez do convidado levando a Ana para a última volta
  let eA = J.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'convidado', nome: 'Leo' }],
    monte: idsU.slice(), cartas: infoU, assuntos: ['A', 'B', 'C'], semente: 'uv-ajuda', duelo: true, ajuda: true });
  eA.posicoes = { a: 27, convidado: 10 };
  eA.vez = 1; // convidado
  eA.dado = { valor: 2, jogadorId: 'convidado', de: 10, destino: 12, tipo: 'assunto', casa: 12 };
  eA.aberta = { cartaId: idsU[0], jogadorId: 'convidado', tipo: 'assunto', dado: 2, voltou: true, escudo: false, ajudaDe: 'a' };
  eA = J.jogar(eA, { tipo: 'responder', resultado: 'certo' });
  conf('ajuda na vez do convidado: quem entrou na última volta é a Ana (e não o convidado)',
    [eA.posicoes.a, eA.posicoes.convidado, eA.ultimaVolta && eA.ultimaVolta.jogadorId], [28, 13, 'a']);   // o convidado: 10 + o dado 2 + a ajuda 1
  // assunto com nome de propriedade herdada (constructor / toString) não quebra figurinhas
  const dProto = { baralho: { id: 'proto', assuntos: ['constructor', 'toString'] }, cartas: [1, 2, 3].map(n => ({ id: 'p' + n, assunto: 'constructor' })) };
  const hProto = { 'proto/p1': { vezes: 1, ultima: '01/12/2026', resultado: 'certo', acertou: '01/12/2026' },
    'proto/p2': { vezes: 1, ultima: '01/12/2026', resultado: 'certo', acertou: '01/12/2026' },
    'proto/p3': { vezes: 1, ultima: '01/12/2026', resultado: 'certo', acertou: '01/12/2026' } };
  const alProto = J.figurinhas(hProto, [dProto]);
  conf('figurinhas não colide com propriedades de Object.prototype (constructor, toString)', [alProto.ganhas, alProto.lista.length], [1, 1]);
}
}

// ====================================================================
secao('14. A carta bônus com pergunta (feedback da professora, 04/12/2026)');
{
  /* "Acho legal ter bônus sim e pode ter essas cartas que só fazem andar, mas
   * não precisa ser tanto. Pode ter, por exemplo, uma carta do tipo 'se
   * acertar, avance mais três casas'." Casos montados, um por regra. */
  const ids14 = Array.from({ length: 12 }, (_, i) => 'k' + i), info14 = {};
  ids14.forEach((id, i) => { info14[id] = { assunto: ['A', 'B', 'C'][i % 3], nivel: 'regular', tipo: 'alternativas' }; });
  const base14 = J.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'professora', nome: 'Professora' }],
    monte: ids14.slice(), cartas: info14, assuntos: ['A', 'B', 'C'], semente: 'bonus', professora: 'professora', professoraAtras: true, duelo: true, ajuda: true });
  const iSorte14 = base14.circuito.findIndex((c, i) => c.tipo === 'sorte' && i > 8);
  /* A Ana na casa antes da sorte, o dado 1, a professora longe: as sementes até a surpresa ser a carta bônus. */
  function comBonus(ondeAna, sementes) {
    for (let s = 0; s < (sementes || 300); s++) {
      const x = JSON.parse(JSON.stringify(base14)); x.semente = 'b14-' + s; x.vez = 0;
      x.posicoes = { a: ondeAna, professora: 0 };
      x.dado = { valor: 1, jogadorId: 'a', de: ondeAna, destino: ondeAna + 1, tipo: J.tipoNaPosicao(x, ondeAna + 1), casa: J.casaDaPosicao(x, ondeAna + 1) };
      const y = J.jogar(x, { tipo: 'andar' });
      if (y.aberta && y.aberta.tipo === 'bonus') return y;
    }
    return null;
  }
  const ab = comBonus(iSorte14 - 1);
  prop('na sorte, a carta bônus abre uma carta de pergunta do monte na mesma vez (a vez fica com a Ana, sem dado, e a surpresa diz vale3)',
    !!ab && ab.aberta.jogadorId === 'a' && ab.vez === 0 && ab.dado === null && ids14.indexOf(ab.aberta.cartaId) >= 0 && ab.monte.length === ids14.length - 1 &&
    JSON.stringify(ab.lance.surpresas) === '["vale3"]' && ab.posicoes.a === iSorte14 && ab.surpresa && ab.surpresa.tipo === 'vale3', '--envenenado-bonus-sem-pergunta');
  if (ab) {
    const de = ab.posicoes.a;
    const certo = J.jogar(ab, { tipo: 'responder', resultado: 'certo', resposta: 'x' });
    const regC = certo.registros[certo.registros.length - 1];
    conf('acertou: anda mais 3, o registro é da carta bônus (casa bonus, sem dado) e a vez passa',
      [certo.posicoes.a - de, regC.casa, regC.dado, regC.andou, regC.resultado, certo.aberta, certo.vez, certo.lance.casa, certo.lance.surpresas.length, certo.lance.caminho.length], [3, 'bonus', null, 3, 'certo', null, 1, 'bonus', 0, 3]);
    const emParte = J.jogar(ab, { tipo: 'responder', resultado: 'em_parte' });
    conf('em parte: anda 3 menos 1', emParte.posicoes.a - de, 3 - J.A_MENOS_EM_PARTE);
    const errou = J.jogar(ab, { tipo: 'responder', resultado: 'errado' });
    prop('errou: não anda, e a carta volta 3 rodadas depois',
      JSON.stringify([errou.posicoes.a - de, errou.voltam.some(v => v.cartaId === ab.aberta.cartaId && v.naRodada === ab.rodada + 3), errou.vez]) === '[0,true,1]', '--envenenado-volta-na-hora');
    const comDica = J.jogar(ab, { tipo: 'responder', resultado: 'certo', dica: true });
    prop('com a dica, o acerto anda 3 menos 1 (' + (comDica.posicoes.a - de) + ')', comDica.posicoes.a - de === 2, '--envenenado-bonus-dica-de-graca');
    prop('o motor e a carta dizem a mesma conta (valeDaCartaBonus: certo 3, com dica 2, em parte 2, errado 0)',
      JSON.stringify([J.valeDaCartaBonus(ab, de, 'certo', false), J.valeDaCartaBonus(ab, de, 'certo', true), J.valeDaCartaBonus(ab, de, 'em_parte', false), J.valeDaCartaBonus(ab, de, 'errado', false), J.VALE_DO_BONUS]) === '[3,2,2,0,3]', ['--envenenado-bonus-dica-de-graca', '--envenenado-em-parte-igual-acerto']);
    let erroRolar = '';
    try { J.jogar(ab, { tipo: 'rolar' }); } catch (x) { erroRolar = x.codigo; }
    conf('com a carta bônus aberta, não se rola o dado', erroRolar, 'JA_ROLOU');
    conf('a resposta da carta bônus não traz outra surpresa (é a última da vez)', JSON.stringify(certo.lance.surpresas) === '[]' && !(certo.aberta && certo.aberta.tipo === 'bonus'), true);
    /* a rolada a mais ganha antes na mesma vez fica guardada: com a carta bônus montada com maisUma, a vez não passa */
    const comMais = JSON.parse(JSON.stringify(ab)); comMais.aberta.maisUma = true;
    const depoisMais = J.jogar(comMais, { tipo: 'responder', resultado: 'certo' });
    conf('a rolada a mais ganha antes da carta bônus continua valendo depois dela (a vez fica com a Ana)', [depoisMais.vez, depoisMais.aberta, depoisMais.posicoes.a - de], [0, null, 3]);
  }
  /* Perto da chegada (revisão adversarial do PR #273): a carta bônus só sai se o jogador puder andar as 3 casas inteiras sem
   * completar as voltas; senão ela sai do sorteio daquela vez, e a carta-surpresa nunca promete 3 e anda 1. O caso do revisor: na
   * Curta (meta 28), da casa 24 com o dado 2 o aluno cai na sorte da casa 26, a 2 da chegada. Sementes variadas, com a do revisor. */
  const meta = base14.meta;
  const curta14 = J.novaPartida({ circuito: true, tamanho: 'curta', jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'professora', nome: 'Professora' }],
    monte: ids14.slice(), cartas: info14, assuntos: ['A', 'B', 'C'], semente: 'freq|curta|1|3', professora: 'professora', professoraAtras: true, duelo: true, ajuda: true });
  function sorteDaCurta(de, casa, sementes, mudarCasa) {
    const r = { vistas: 0, bonus: 0, outras: 0, fim: 0, finais: [], semPergunta: 0 };
    sementes.forEach(sem => {
      const x = JSON.parse(JSON.stringify(curta14)); x.semente = sem; x.vez = 0; x.posicoes = { a: de, professora: 0 };
      if (mudarCasa) x.circuito[casa] = { tipo: 'sorte' };   // só neste caso montado: a casa vira sorte
      x.dado = { valor: casa - de, jogadorId: 'a', de: de, destino: casa, tipo: 'sorte', casa: casa };
      const y = J.jogar(x, { tipo: 'andar' });
      r.vistas++;
      if ((y.lance.surpresas || []).indexOf('vale3') >= 0) {
        r.bonus++;
        if (!(y.aberta && y.aberta.tipo === 'bonus')) { r.semPergunta++; return; }
        const c = J.jogar(y, { tipo: 'responder', resultado: 'certo' });
        r.finais.push(c.posicoes.a);
        if (c.fim) r.fim++;
      } else if ((y.lance.surpresas || []).length) r.outras++;
    });
    return r;
  }
  const sementes14 = ['freq|curta|1|3'].concat(Array.from({ length: 299 }, (_, i) => 'porta14-' + i));
  const na26 = sorteDaCurta(24, 26, sementes14, false);
  prop('na Curta, da casa 24 com o dado 2 (a sorte da casa 26, a 2 da chegada; a semente do revisor e mais 299), a carta bônus nunca sai e as outras surpresas saem (' +
    na26.bonus + ' cartas bônus, ' + na26.outras + ' outras, de ' + na26.vistas + ')', curta14.circuito[26].tipo === 'sorte' && na26.bonus === 0 && na26.outras === na26.vistas,
    '--envenenado-bonus-promete-demais');
  /* O outro lado: na última casa em que as 3 cabem (a 24, a 4 da chegada), ela sai, e o acerto anda as 3 até a casa antes da chegada. */
  const na24 = sorteDaCurta(23, 24, sementes14, true);
  prop('e na última casa em que as 3 cabem (a 24 da Curta, montada como sorte), a carta bônus sai (' + na24.bonus + ' de ' + na24.vistas + ') e o acerto leva à casa ' +
    (meta - 1 - J.CASAS_DO_CIRCUITO) + ' sem completar (' + Array.from(new Set(na24.finais)).join(', ') + ', ' + na24.fim + ' fins)',
    na24.bonus > 60 && na24.semPergunta === 0 && na24.finais.every(p => p === 27) && na24.fim === 0, ['--envenenado-bonus-some-cedo', '--envenenado-bonus-sem-pergunta']);
  /* A conta da carta nunca completa as voltas, também numa partida guardada com a carta bônus aberta a 2 da chegada. */
  const montada = JSON.parse(JSON.stringify(base14)); montada.posicoes = { a: meta - 2, professora: 0 }; montada.vez = 0; montada.dado = null;
  montada.aberta = { cartaId: montada.monte.shift(), jogadorId: 'a', voltou: false, tipo: 'bonus', dado: null, escudo: false, vale: 3 };
  const pertoC = J.jogar(montada, { tipo: 'responder', resultado: 'certo' });
  prop('com a carta bônus aberta a 2 da chegada (montada), o acerto para na casa antes (' + pertoC.posicoes.a + ' de ' + meta + ', fim ' + JSON.stringify(pertoC.fim) + ')',
    pertoC.posicoes.a === meta - 1 && !pertoC.fim, '--envenenado-bonus-vence');
  const naCasaAntes = { vistas: 0, bonus: 0 };
  for (let s = 0; s < 200; s++) {
    const x = JSON.parse(JSON.stringify(base14)); x.semente = 'antes14-' + s; x.vez = 0; x.posicoes = { a: meta - 2, professora: 0 };
    x.circuito[J.casaDaPosicao(x, meta - 1)] = { tipo: 'sorte' };   // a casa antes da chegada vira sorte, só neste caso montado
    x.dado = { valor: 1, jogadorId: 'a', de: meta - 2, destino: meta - 1, tipo: 'sorte', casa: J.casaDaPosicao(x, meta - 1) };
    const y = J.jogar(x, { tipo: 'andar' });
    naCasaAntes.vistas++;
    if ((y.lance.surpresas || []).indexOf('vale3') >= 0) naCasaAntes.bonus++;
  }
  conf('na casa antes da chegada (onde ela não andaria nada), a carta bônus não sai (' + naCasaAntes.bonus + ' de ' + naCasaAntes.vistas + ')', naCasaAntes.bonus, 0);
  /* Sem carta no monte nem para voltar, a carta bônus não sai (não há o que abrir). */
  const vazio = JSON.parse(JSON.stringify(base14)); vazio.monte = []; vazio.voltam = [];
  let semCarta = 0;
  for (let s = 0; s < 120; s++) {
    const x = JSON.parse(JSON.stringify(vazio)); x.semente = 'vazio14-' + s; x.posicoes = { a: iSorte14 - 1, professora: 0 };
    x.dado = { valor: 1, jogadorId: 'a', de: iSorte14 - 1, destino: iSorte14, tipo: 'sorte', casa: iSorte14 };
    if (J.jogar(x, { tipo: 'andar' }).lance.surpresas.indexOf('vale3') >= 0) semCarta++;
  }
  conf('sem carta para abrir, a carta bônus não sai (' + semCarta + ' de 120)', semCarta, 0);
  /* Uma só por vez: na sorte com a passagem pela largada (duas surpresas), se a primeira é a carta bônus, a segunda não sai. */
  let duas = 0, comBonusPrimeiro = 0, depoisDoBonus = 0;
  const iSorteVolta = base14.circuito.findIndex(c => c.tipo === 'sorte');   // a primeira sorte (casa 3), alcançada passando pela largada
  for (let s = 0; s < 400; s++) {
    const x = JSON.parse(JSON.stringify(base14)); x.semente = 'duas14-' + s; x.vez = 0; x.posicoes = { a: J.CASAS_DO_CIRCUITO - 1, professora: 0 };
    const dest = J.CASAS_DO_CIRCUITO + iSorteVolta;
    x.dado = { valor: dest - x.posicoes.a, jogadorId: 'a', de: x.posicoes.a, destino: dest, tipo: 'sorte', casa: iSorteVolta };
    const sp = J.jogar(x, { tipo: 'andar' }).lance.surpresas;
    if (sp.length === 2) duas++;
    if (sp[0] === 'vale3') { comBonusPrimeiro++; if (sp.length > 1) depoisDoBonus++; }
  }
  prop('uma só por vez: das 400 jogadas com duas surpresas ganhas (a largada e a sorte), ' + comBonusPrimeiro + ' tiveram a carta bônus primeiro, e nenhuma teve outra depois dela (' + depoisDoBonus + '); ' + duas + ' tiveram as duas',
    comBonusPrimeiro > 30 && depoisDoBonus === 0 && duas > 100, ['--envenenado-bonus-em-seguida', '--envenenado-largada-sem-surpresa', '--envenenado-bonus-sem-pergunta']);
  /* J5: a carta bônus não consome a ajuda entre alunos (revisão adversarial do PR #273). O Leo errou a carta k0 (a ajuda dela
   * está pendente); ela sai como carta bônus para a Ana: acertando ou errando, a ajuda continua do Leo, e a próxima vez que a
   * k0 sair numa casa para a Ana, vale a ajuda. Sem ajuda pendente, a carta bônus errada guarda quem errou, como qualquer carta. */
  {
    const dois = J.novaPartida({ circuito: true, tamanho: 'media', jogadores: [{ id: 'a', nome: 'Ana' }, { id: 'leo', nome: 'Leo' }], monte: ids14.slice(), cartas: info14,
      assuntos: ['A', 'B', 'C'], semente: 'ajuda14', duelo: false, ajuda: true });
    const comBonusAberta = pend => {
      const x = JSON.parse(JSON.stringify(dois)); x.vez = 0; x.posicoes = { a: 10, leo: 5 }; x.dado = null; x.ajudas = pend ? { k0: 'leo' } : {};
      x.monte = x.monte.filter(id => id !== 'k0');
      x.aberta = { cartaId: 'k0', jogadorId: 'a', voltou: true, tipo: 'bonus', dado: null, escudo: false, vale: 3 };
      return x;
    };
    const acertou = J.jogar(comBonusAberta(true), { tipo: 'responder', resultado: 'certo' });
    const errou = J.jogar(comBonusAberta(true), { tipo: 'responder', resultado: 'errado' });
    const semPendente = J.jogar(comBonusAberta(false), { tipo: 'responder', resultado: 'errado' });
    // depois do erro na carta bônus, a k0 volta; 3 rodadas depois ela sai numa casa de assunto A para a Ana: a ajuda do Leo vale
    const volta = JSON.parse(JSON.stringify(errou)); volta.vez = 0; volta.rodada = errou.rodada + 3; volta.posicoes = { a: 10, leo: 5 };
    const casaA = volta.circuito.findIndex((c, i) => i > 10 && c.tipo === 'assunto' && c.assunto === 0);
    volta.dado = { valor: casaA - 10, jogadorId: 'a', de: 10, destino: casaA, tipo: 'assunto', casa: casaA };
    const reaberta = J.jogar(volta, { tipo: 'virar' });
    prop('a carta bônus não consome a ajuda pendente: depois do acerto e do erro dela, a ajuda da k0 continua do Leo (' + JSON.stringify([acertou.ajudas.k0, errou.ajudas.k0]) +
      '), e quando a k0 sai numa casa para a Ana, ela vale a ajuda (' + JSON.stringify([reaberta.aberta && reaberta.aberta.cartaId, reaberta.aberta && reaberta.aberta.ajudaDe]) + ')',
      acertou.ajudas.k0 === 'leo' && errou.ajudas.k0 === 'leo' && !!reaberta.aberta && reaberta.aberta.cartaId === 'k0' && reaberta.aberta.ajudaDe === 'leo',
      '--envenenado-bonus-gasta-ajuda');
    conf('e a carta bônus não dá a ajuda: o acerto anda só as 3 e o Leo não anda (' + JSON.stringify([acertou.posicoes.a, acertou.posicoes.leo, !!acertou.registros.slice(-1)[0].ajudou]) + ')',
      [acertou.posicoes.a, acertou.posicoes.leo, !!acertou.registros.slice(-1)[0].ajudou], [13, 5, false]);
    conf('sem ajuda pendente, a carta bônus errada pela Ana guarda que ela errou (' + JSON.stringify(semPendente.ajudas) + ')', semPendente.ajudas.k0, 'a');
  }
  /* A partida guardada antes (o formato de origin/main: sem a carta bônus, com a
   * carta da casa aberta no meio, o escudo e a surpresa de antes) abre e joga até o fim. */
  let velhaB = JSON.parse(JSON.stringify(base14));
  velhaB.posicoes = { a: 9, professora: 4 }; velhaB.escudos = { a: true }; velhaB.surpresa = { tipo: 'avanca2', casa: 9, jogadorId: 'a' };
  velhaB.dado = { valor: 2, jogadorId: 'a', de: 9, destino: 11, tipo: 'assunto', casa: 11 };
  velhaB.aberta = { cartaId: 'k0', jogadorId: 'a', voltou: false, tipo: 'assunto', dado: 2, escudo: false };
  velhaB.monte = ids14.slice(1); velhaB.registros = [{ cartaId: 'k9', jogadorId: 'a', resultado: 'certo', dica: false, andou: 4, rodada: 1, dado: 4, casa: 'assunto', surpresas: ['avanca2'] }];
  delete velhaB.lance;
  let quebrouB = null, jogadasB = 0, bonusB = 0;
  for (let s = 0; s < 30 && !quebrouB; s++) {
    let e = Object.assign(JSON.parse(JSON.stringify(velhaB)), { semente: 'velhaB' + s, monte: ids14.slice(1).concat(Array.from({ length: 30 }, (_, i) => 'k' + (i + 12))) });
    Array.from({ length: 30 }, (_, i) => 'k' + (i + 12)).forEach(id => { e.cartas[id] = { a: 0, n: 'regular', t: 'alternativas' }; });
    try {
      e = J.jogar(e, { tipo: 'responder', resultado: 'certo' });
      for (let k = 0; k < 800 && !e.fim; k++) {
        if (e.aberta && e.aberta.tipo === 'bonus') { bonusB++; e = J.jogar(e, { tipo: 'responder', resultado: k % 4 ? 'certo' : 'errado' }); jogadasB++; continue; }
        e = J.jogar(e, { tipo: 'rolar' });
        if (e.fim || (e.lance && e.lance.cochilo)) continue;
        e = ['sorte', 'descanso', 'largada'].indexOf(e.dado.tipo) >= 0 ? J.jogar(e, { tipo: 'andar' }) : J.jogar(J.jogar(e, { tipo: 'virar' }), e.dado && e.dado.tipo === 'duelo' ? { tipo: 'responder', resultados: {} } : { tipo: 'responder', resultado: k % 5 ? 'certo' : 'errado' });
        jogadasB++;
      }
      if (!e.fim) quebrouB = 'sem fim';
    } catch (x) { quebrouB = x.codigo || x.message; }
  }
  prop('a partida guardada antes (com a carta da casa aberta, o escudo e a surpresa de antes) abre e joga até o fim: ' + jogadasB + ' jogadas, ' + bonusB + ' cartas bônus, erro ' + (quebrouB || 'nenhum'),
    !quebrouB && jogadasB > 300 && bonusB > 5, ['--envenenado-bonus-sem-pergunta', '--envenenado-duelo-com-1-aluno', '--envenenado-dado-fora']);
}

// ====================================================================
if (MODO) conf('o veneno ' + MODO + ' foi visto por alguma propriedade', vistos.indexOf(MODO) >= 0, true);
try { fs.rmSync(TMP, { recursive: true, force: true }); } catch (x) { /* o temporário fica */ }
console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
process.exit(falhas ? 1 : 0);
