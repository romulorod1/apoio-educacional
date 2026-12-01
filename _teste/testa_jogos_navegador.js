/* testa_jogos_navegador.js (módulo de jogos, J1)
 *
 * De ponta a ponta, CONTRA O EMULADOR do Firestore e do Auth, nunca contra a
 * produção, com baralhos SINTÉTICOS (_jogos_sinteticos.js) e alunos fictícios:
 *
 *   1. o publicador (jogos/publicar_baralhos.py): sem --publicar nada é gravado;
 *      um baralho com erro no conferidor recusa a publicação INTEIRA (o bom que
 *      veio junto também não sobe); o id que não serve é recusado; o caminho
 *      fora de ajuste:jogo:baralho: é recusado antes de sair da máquina; com
 *      --publicar, cada baralho vira o documento de registro que o nuvem.js
 *      escreveria (os mesmos campos, o carimbo do servidor em servidorEm, os
 *      pares no {__json}); republicar igual não escreve nada;
 *   2. o app de teste, logado na conta sintética, RECEBE os baralhos pelo
 *      recebimento de sempre, e um registro malformado (escrito à mão na nuvem)
 *      não quebra a sincronia: os bons chegam, o quebrado fica fora da lista;
 *   3. a tela Jogos (o atalho na Biblioteca): os baralhos por aluno ligado
 *      pelo nome, o selo "N para conferir", a conferência carta por carta
 *      (aprovar com um toque, Aprovar todas e Tirar do jogo com Desfazer, os
 *      filtros), o Voltar do aparelho, a escolha do aluno; a aprovação sobe
 *      para a nuvem como registro de ajuste;
 *   4. republicar com uma carta mudada: só ela volta a "para conferir", e a
 *      aprovação na nuvem não é tocada pelo publicador;
 *   5. Importar baralho (arquivo .json com uma lista): o bom entra, o com
 *      defeito é recusado com o motivo à vista;
 *   6. a tela aguenta 64 cartas; nada passa da borda no tablet deitado e em pé;
 *   7. a exclusão do aluno leva o histórico e o boneco dele (e os órfãos), e a
 *      aprovação do baralho dele só perde o vínculo; o aluno de id parecido
 *      (a-an ao lado de a-ana) fica com os dele;
 *   8. a precondição do publicador: ele lê, alguém grava o documento por fora,
 *      e só então ele faz o commit: sai RECUSADO e a nuvem fica com a versão de
 *      fora, no documento que não existia (exists: false) e no que já existia
 *      (updateTime).
 *
 * Venenos (a prova TEM de ver o defeito, e passa dizendo que viu):
 *   --envenenado-publicador-sem-conferir  o publicador não roda o conferidor (1);
 *   --envenenado-publicador-escreve-fora  a lista fechada de caminhos some (1);
 *   --envenenado-publicador-sem-carimbo   a escrita vai sem o servidorEm: o
 *                                         tablet nunca recebe (2);
 *   --envenenado-app-aceita-malformado    a lista mostra o baralho com defeito (2);
 *   --envenenado-aprovacao-sem-hash       a carta mudada continua aprovada (4);
 *   --envenenado-cascata-deixa-historico  a exclusão do aluno deixa o histórico (7);
 *   --envenenado-cascata-por-prefixo      a exclusão compara o id pelo começo: excluir
 *                                         a-ana leva o histórico do a-an (7);
 *   --envenenado-sem-precondicao          a escrita do publicador vai sem o
 *                                         currentDocument: cobre a gravação de fora (8).
 *
 * Precisa do firebase-tools (FIREBASE_TOOLS) e de um JDK 21 em JAVA_HOME;
 * sem eles REPROVA dizendo onde procurou. Portas: 9151 (app), 9152 (auth),
 * 9153 (firestore), 9154 (hub), 9155 (log), 9156 (websocket).
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const H = require('./_bib_navegador.js');
const S = require('./_jogos_sinteticos.js');
const { conf, secao, esperar, pausa } = H;

const PORTA_APP = 9151, PORTA_AUTH = 9152, PORTA_FS = 9153, PORTA_HUB = 9154, PORTA_LOG = 9155, PORTA_WS = 9156;
const PROJETO = 'demo-nath-jogos';
const AUTH = 'http://127.0.0.1:' + PORTA_AUTH;
const FS = 'http://127.0.0.1:' + PORTA_FS;
const DOCS = FS + '/v1/projects/' + PROJETO + '/databases/(default)/documents';
const FIREBASE = process.env.FIREBASE_TOOLS ||
  'C:/Users/romul/ferramentas/firebase-tools/node_modules/firebase-tools/lib/bin/firebase.js';
const JAVA_HOME = process.env.JAVA_HOME || '';
const PYTHON = process.env.PYTHON || 'python';
const CFG = { auth: AUTH, firestore: FS, projectId: PROJETO };
const DONA = { email: 'dona@exemplo.test', senha: 'senha-da-dona-1' };

const ler = nome => fs.readFileSync(path.join(H.RAIZ, nome), 'utf8').replace(/\r\n/g, '\n');
const FONTES = { py: ['/jogos/publicar_baralhos.py', ler('jogos/publicar_baralhos.py')], app: ['/app.js', ler('app.js')],
  jogos: ['/jogos.js', ler('jogos.js')], store: ['/store.js', ler('store.js')] };
const VENENOS = {
  '--envenenado-publicador-sem-conferir': ['py', '            erros = conferir_para_gravar(d)\n', '            erros = []\n'],
  '--envenenado-publicador-escreve-fora': ['py', "            if not CAMINHO_PERMITIDO.fullmatch(e['caminho']):\n", '            if False:\n'],
  '--envenenado-publicador-sem-carimbo': ['py', ",\n                 'updateTransforms': [{'fieldPath': 'servidorEm', 'setToServerValue': 'REQUEST_TIME'}]}", '}'],
  '--envenenado-app-aceita-malformado': ['app', "      if (r.erros.length || r.id !== k.slice(Jogos.PREFIXO_BARALHO.length)) { defeituosos++; return; }\n",
    "      if (!r.id) r.id = k.slice(Jogos.PREFIXO_BARALHO.length);\n"],
  '--envenenado-aprovacao-sem-hash': ['jogos', " && hs[c.id] === hashDaCarta(c) ? e : 'para_conferir';", " ? e : 'para_conferir';"],
  '--envenenado-cascata-deixa-historico': ['store', '        if (dono === alunoId || !ficam[dono]) delete novo.ajustes[k];\n', '        if (false) delete novo.ajustes[k];\n'],
  // A5 da lente A: a comparação pelo começo do id (a-ana leva o a-an junto)
  '--envenenado-cascata-por-prefixo': ['store', '        if (dono === alunoId || !ficam[dono]) delete novo.ajustes[k];\n', '        if (alunoId.indexOf(dono) === 0 || !ficam[dono]) delete novo.ajustes[k];\n'],
  // A2 da lente A: a escrita sem a precondição do que foi lido
  '--envenenado-sem-precondicao': ['py', "            w['currentDocument'] = {'updateTime': e['updateTime']} if e.get('updateTime') else {'exists': False}\n", '']
};
const MODO = Object.keys(VENENOS).filter(m => process.argv.indexOf(m) !== -1)[0] || '';
const desconhecidos = process.argv.filter(a => /^--envenenado-/.test(a) && !VENENOS[a]);
const vistos = [];
function prop(rotulo, ok, venenos) {
  if (MODO && [].concat(venenos || []).indexOf(MODO) >= 0) { if (!ok) vistos.push(MODO); return conf('VENENO visto: ' + rotulo + ', e quebrou', ok, false); }
  return conf(rotulo, ok, true);
}
const trocas = {};
let PUBLICADOR_TEXTO = FONTES.py[1];
if (MODO) {
  const [qual, de, para] = VENENOS[MODO];
  if (qual === 'py') PUBLICADOR_TEXTO = FONTES.py[1].split(de).join(para);
  else trocas[FONTES[qual][0]] = FONTES[qual][1].split(de).join(para);
}
const amb = H.criarAmbiente(PORTA_APP, 'nath_jogos_j1', trocas);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jogos_nuvem_'));

/* ---------- o publicador, servido por um carregador (o veneno troca o texto, nunca o arquivo) ---------- */
const PUB_TMP = path.join(TMP, 'publicar_baralhos.py');
fs.writeFileSync(PUB_TMP, PUBLICADOR_TEXTO);
fs.writeFileSync(path.join(TMP, 'confere_baralho.py'), ler('jogos/confere_baralho.py'));
function publicador(args, comEmulador) {
  const env = Object.assign({}, process.env, { PYTHONIOENCODING: 'utf-8' });
  if (comEmulador !== false) env.FIRESTORE_EMULATOR_HOST = '127.0.0.1:' + PORTA_FS; else delete env.FIRESTORE_EMULATOR_HOST;
  const r = spawnSync(PYTHON, ['-X', 'utf8', PUB_TMP, '--projeto', PROJETO].concat(args), { encoding: 'utf8', env, timeout: 120000 });
  return { st: r.status, saida: (r.stdout || '') + (r.stderr || '') };
}
/* A escrita fora da lista, pela função do próprio publicador (Firestore.commit). */
function escreverFora(uid) {
  const prog = path.join(TMP, 'fora.py');
  fs.writeFileSync(prog, ['import sys, os', 'sys.path.insert(0, ' + JSON.stringify(TMP) + ')', 'import publicar_baralhos as p',
    'fs = p.Firestore(' + JSON.stringify(PROJETO) + ', "owner", "127.0.0.1:' + PORTA_FS + '")',
    'try:',
    '    fs.commit([{"caminho": "usuarios/' + uid + '/registros/ajuste:jogo:aprovacao:ana-fracoes", "campos": {"id": "ajuste:jogo:aprovacao:ana-fracoes", "tipo": "ajuste", "atualizadoEm": "x", "aparelho": "publicador", "esquema": 1, "dados": {"cartas": {}}}, "updateTime": None}])',
    '    print("GRAVOU")',
    'except p.Recusa as e:',
    '    print("RECUSADO: " + str(e))', ''].join('\n'));
  const r = spawnSync(PYTHON, ['-X', 'utf8', prog], { encoding: 'utf8', timeout: 60000 });
  return (r.stdout || '') + (r.stderr || '');
}
/* A corrida da precondição, pelas funções do próprio publicador (o mesmo texto
 * servido, com o veneno quando há): planejar lê o documento; a escrita de fora
 * (com o carimbo, como um aparelho dela faria) entra no meio; só então o commit. */
function corridaDoPublicador(uid, arquivo, marca) {
  const prog = path.join(TMP, 'corrida.py');
  fs.writeFileSync(prog, ['import sys, json, urllib.request', 'sys.path.insert(0, ' + JSON.stringify(TMP) + ')', 'import publicar_baralhos as p',
    'uid, arquivo, marca = sys.argv[1], sys.argv[2], int(sys.argv[3])',
    'fs = p.Firestore(' + JSON.stringify(PROJETO) + ', "owner", "127.0.0.1:' + PORTA_FS + '")',
    'baralhos, recusas = p.ler_baralhos([arquivo])',
    'plano = p.planejar(baralhos, fs, uid, "2026-12-01T10:00:00.000Z")',
    'escritas = [e for (_, _, _, e) in plano if e]',
    'nome = "projects/' + PROJETO + '/databases/(default)/documents/usuarios/%s/registros/ajuste:jogo:baralho:leo-corrida" % uid',
    'corpo = {"writes": [{"update": {"name": nome, "fields": {"id": {"stringValue": "ajuste:jogo:baralho:leo-corrida"}, "tipo": {"stringValue": "ajuste"},',
    '  "atualizadoEm": {"stringValue": "2026-12-01T10:00:01.000Z"}, "aparelho": {"stringValue": "apDeFora"}, "esquema": {"integerValue": "1"},',
    '  "dados": {"mapValue": {"fields": {"de_fora": {"integerValue": str(marca)}}}}}},',
    '  "updateTransforms": [{"fieldPath": "servidorEm", "setToServerValue": "REQUEST_TIME"}]}]}',
    'req = urllib.request.Request(fs.url + ":commit", data=json.dumps(corpo).encode(), method="POST", headers={"Authorization": "Bearer owner", "Content-Type": "application/json"})',
    'urllib.request.urlopen(req, timeout=30).read()',
    'try:',
    '    fs.commit(escritas)',
    '    print("GRAVOU %d" % len(escritas))',
    'except p.Recusa as e:',
    '    print("RECUSADO: " + str(e))', ''].join('\n'));
  const r = spawnSync(PYTHON, ['-X', 'utf8', prog, uid, arquivo, String(marca)], { encoding: 'utf8', timeout: 60000 });
  return (r.stdout || '') + (r.stderr || '');
}
const escrever = (nome, d) => { const p = path.join(TMP, nome); fs.writeFileSync(p, JSON.stringify(d, null, 1)); return p; };

/* ---------- o emulador ---------- */
const PASTA = path.join(TMP, 'emulador');
let emulador = null;
function subirEmulador() {
  fs.mkdirSync(PASTA, { recursive: true });
  fs.writeFileSync(path.join(PASTA, 'firestore.rules'), fs.readFileSync(path.join(H.RAIZ, 'firestore.rules'), 'utf8'));
  fs.writeFileSync(path.join(PASTA, 'firebase.json'), JSON.stringify({
    firestore: { rules: 'firestore.rules' },
    emulators: { auth: { host: '127.0.0.1', port: PORTA_AUTH }, firestore: { host: '127.0.0.1', port: PORTA_FS, websocketPort: PORTA_WS },
      hub: { host: '127.0.0.1', port: PORTA_HUB }, logging: { host: '127.0.0.1', port: PORTA_LOG }, ui: { enabled: false }, singleProjectMode: true }
  }));
  const env = Object.assign({}, process.env);
  if (JAVA_HOME) env.PATH = path.join(JAVA_HOME, 'bin') + path.delimiter + (env.PATH || env.Path || '');
  emulador = spawn(process.execPath, [FIREBASE, 'emulators:start', '--only', 'auth,firestore', '--project', PROJETO, '--non-interactive'],
    { cwd: PASTA, env, stdio: ['ignore', 'pipe', 'pipe'], detached: process.platform !== 'win32' });
  let saida = '';
  emulador.stdout.on('data', d => { saida += d; });
  emulador.stderr.on('data', d => { saida += d; });
  emulador.on('exit', c => { emulador.saiu = c; });
  return esperar('o emulador respondeu', async () => {
    if (emulador.saiu !== undefined) throw new Error('o emulador saiu: ' + saida.slice(-600));
    const a = await fetch(AUTH + '/').then(r => r.json()).catch(() => null);
    const f = await fetch(FS + '/').then(r => r.status).catch(() => 0);
    return !!(a && a.authEmulator && a.authEmulator.ready) && f === 200;
  }, v => v === true, 120000);
}
async function portasLivres() {
  const a = await fetch(AUTH + '/').then(r => r.status).catch(() => 0);
  const f = await fetch(FS + '/').then(r => r.status).catch(() => 0);
  return a === 0 && f === 0;
}
function derrubarEmulador() {
  return new Promise(resolve => {
    if (!emulador || emulador.saiu !== undefined) { resolve(); return; }
    emulador.on('exit', () => resolve());
    if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(emulador.pid), '/T', '/F'], { stdio: 'ignore' });
    else { try { process.kill(-emulador.pid, 'SIGINT'); } catch (e) { /* já saiu */ } }
    setTimeout(() => { if (process.platform !== 'win32') { try { process.kill(-emulador.pid, 'SIGKILL'); } catch (e) { /* já saiu */ } } resolve(); }, 8000);
  });
}
const fim = e => derrubarEmulador().then(() => {
  if (MODO && !e) conf('o veneno ' + MODO + ' foi visto por alguma propriedade', vistos.indexOf(MODO) >= 0, true);
  return H.fim(amb)(e);
});
const conta = (email, senha) => fetch(AUTH + '/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake', { method: 'POST',
  headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: senha, returnSecureToken: true }) }).then(r => r.json());
const OWNER = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };
async function lerDoc(uid, id) {
  const r = await fetch(DOCS + '/usuarios/' + uid + '/registros/' + encodeURIComponent(id), { headers: OWNER });
  if (r.status === 404) return null;
  return r.json();
}

/* ---------- a página ---------- */
async function prepararPagina(pag) {
  await pag.evaluateOnNewDocument(() => {
    Object.defineProperty(Screen.prototype, 'width', { configurable: true, get: () => 1280 });
    Object.defineProperty(Screen.prototype, 'height', { configurable: true, get: () => 800 });
  });
  await pag.evaluateOnNewDocument(cfg => { window.NUVEM_EMULADOR = cfg; }, CFG);
  // o aviso com Desfazer some em 9 s: aqui ele fica, para a prova tocar no Desfazer sem correr
  await pag.evaluateOnNewDocument(() => {
    const st = window.setTimeout;
    window.setTimeout = function (f, ms) { const a = Array.prototype.slice.call(arguments); if (ms === 9000) a[1] = 3600000; return st.apply(this, a); };
  });
}
const clicar = (pag, sel) => pag.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel);
const existe = (pag, sel) => pag.evaluate(s => !!document.querySelector(s), sel);
async function entrar(pag) {
  await H.irParaAba(pag, 'ajustes');
  await esperar('o cartão da nuvem pede e-mail e senha', () => existe(pag, '#nuvem-entrar'), v => v === true, 10000);
  await pag.evaluate((e, s) => {
    const a = document.querySelector('#nuvem-email'), b = document.querySelector('#nuvem-senha');
    a.value = e; a.dispatchEvent(new Event('input', { bubbles: true }));
    b.value = s; b.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector('#nuvem-entrar').click();
  }, DONA.email, DONA.senha);
  return (await esperar('entrou na nuvem', () => existe(pag, '#nuvem-enviar'), v => v === true, 20000)).ok;
}
const ajustes = pag => pag.evaluate(() => Store.carregar().then(d => d.ajustes || {}));
async function receber(pag, condicao, rotulo) {
  return esperar(rotulo, async () => {
    await pag.evaluate(() => Nuvem.receberRegistros().catch(() => null));
    return ajustes(pag);
  }, condicao, 20000);
}
const estadosNaTela = pag => pag.evaluate(() => Array.from(document.querySelectorAll('#corpo-modal-jogos .jg-carta')).map(c => c.dataset.carta + '=' + c.dataset.estado));
async function abrirBaralho(pag, id) {
  if (await existe(pag, '#jogos-voltar:not([hidden])')) await clicar(pag, '#jogos-voltar');
  await clicar(pag, '#corpo-modal-jogos .jg-baralho[data-baralho="' + id + '"]');
  return (await esperar('o baralho ' + id + ' abriu', () => pag.evaluate(() => document.querySelectorAll('#corpo-modal-jogos .jg-carta').length), v => v > 0, 8000)).ok;
}
async function tocarNaCarta(pag, cartaId, acao) {
  return pag.evaluate((c, a) => { const b = document.querySelector('#corpo-modal-jogos .jg-carta[data-carta="' + c + '"] [data-acao="' + a + '"]'); if (!b) return false; b.click(); return true; }, cartaId, acao);
}
/* Nada passa da borda nem rola de lado dentro da janela dos jogos. */
const transbordos = pag => pag.evaluate(() => {
  const W = innerWidth, falhas = [];
  let olhados = 0;
  for (const e of document.querySelectorAll('#modal-jogos *')) {
    if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
    const r = e.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    olhados++;
    const campo = /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName);
    if (!campo && e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 1) falhas.push('rola de lado: ' + e.className + ' ' + (e.scrollWidth - e.clientWidth));
    if (r.right > W + 1) falhas.push('passa da borda: ' + e.className + ' ' + Math.round(r.right - W));
  }
  return { olhados, falhas: falhas.slice(0, 5), doc: document.documentElement.scrollWidth - W };
});

(async () => {
  secao('0. A prova se confere');
  conf('nenhum veneno desconhecido foi pedido', desconhecidos.join(','), '');
  for (const m of Object.keys(VENENOS)) {
    const [qual, de] = VENENOS[m];
    conf('a âncora de ' + m + ' aparece uma vez só', FONTES[qual][1].split(de).length - 1, 1);
  }
  conf('o firebase-tools está onde a prova procura (' + FIREBASE + ')', fs.existsSync(FIREBASE), true);
  const vj = /version "(\d+)/.exec(((r) => (r.stderr || '') + (r.stdout || ''))(spawnSync(JAVA_HOME ? path.join(JAVA_HOME, 'bin', 'java') : 'java', ['-version'], { encoding: 'utf8' })));
  conf('há um JDK 21 ou mais novo (' + (JAVA_HOME || 'java do PATH') + ')', !!vj && Number(vj[1]) >= 21, true);
  if (H.placar.falhas) return fim();
  conf('as portas do emulador estão livres', await portasLivres(), true);
  if (H.placar.falhas) return fim();
  const subiu = await subirEmulador();
  if (!subiu.ok) throw new Error('o emulador não subiu');
  const dona = await conta(DONA.email, DONA.senha);
  const uid = dona.localId;
  conf('a conta sintética da dona existe no emulador', !!uid, true);

  // ================================================================
  secao('1. O publicador');
  const ana = S.baralhoAna(), leo = S.baralhoLeo(), grande = S.baralhoGrande(64);
  const fAna = escrever('ana.json', ana), fDois = escrever('leo_e_grande.json', [leo, grande]);
  let p = publicador([fAna, '--uid', uid], false);
  conf('fora do emulador, --uid é recusado e nada é pedido', [p.st, /RECUSADO: --uid e --agora só valem com --emulador/.test(p.saida)], [2, true]);
  p = publicador([fAna, '--emulador', '--uid', uid, '--ensaio']);
  conf('--ensaio só diz o que mudaria', [p.st, /ana-fracoes \(ana\.json, 10 cartas\): novo/.test(p.saida), /ENSAIO: 1 baralho\(s\) mudariam/.test(p.saida)], [0, true, true]);
  conf('e nada foi gravado', await lerDoc(uid, 'ajuste:jogo:baralho:ana-fracoes'), null);
  const comDefeito = S.comDefeito()[0].d; comDefeito.baralho.id = 'com-defeito';
  p = publicador([fAna, escrever('defeito.json', comDefeito), '--emulador', '--uid', uid, '--publicar']);
  prop('um baralho com erro no conferidor recusa a publicação inteira, com o motivo', p.st === 2 && /defeito\.json: travessão em:/.test(p.saida), '--envenenado-publicador-sem-conferir');
  prop('e nem o bom que veio junto subiu', (await lerDoc(uid, 'ajuste:jogo:baralho:ana-fracoes')) === null && (await lerDoc(uid, 'ajuste:jogo:baralho:com-defeito')) === null,
    '--envenenado-publicador-sem-conferir');
  if (MODO === '--envenenado-publicador-sem-conferir') return fim();
  const idRuim = JSON.parse(JSON.stringify(leo)); idRuim.baralho.id = 'leo/../aprovacao';
  p = publicador([escrever('id_ruim.json', idRuim), '--emulador', '--uid', uid, '--publicar']);
  conf('o id que não serve de nome de documento é recusado', [p.st, /id do baralho com caractere que não serve/.test(p.saida)], [2, true]);
  const fora = escreverFora(uid);
  prop('a escrita fora de ajuste:jogo:baralho: é recusada antes de sair da máquina', /RECUSADO: caminho fora da lista fechada/.test(fora) &&
    (await lerDoc(uid, 'ajuste:jogo:aprovacao:ana-fracoes')) === null, '--envenenado-publicador-escreve-fora');
  if (MODO === '--envenenado-publicador-escreve-fora') return fim();
  p = publicador([fAna, fDois, '--emulador', '--uid', uid, '--publicar']);
  conf('--publicar grava os três (um arquivo com um, outro com uma lista de dois) num commit', [p.st, /PUBLICADO: 3 baralho\(s\) em 1 commit/.test(p.saida)], [0, true]);
  if (p.st !== 0) console.log(p.saida);
  const doc = await lerDoc(uid, 'ajuste:jogo:baralho:ana-fracoes');
  const campos = doc ? Object.keys(doc.fields).sort() : [];
  prop('o documento tem os campos de um registro do app, com o carimbo do servidor', JSON.stringify(campos) ===
    JSON.stringify(['aparelho', 'app', 'atualizadoEm', 'dados', 'esquema', 'id', 'servidorEm', 'tipo']) && !!doc.fields.servidorEm.timestampValue,
  '--envenenado-publicador-sem-carimbo');
  conf('os metadados: id, tipo ajuste, esquema 1, o aparelho do publicador e a hora com milissegundos', doc ? [doc.fields.id.stringValue, doc.fields.tipo.stringValue,
    doc.fields.esquema.integerValue, doc.fields.aparelho.stringValue, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(doc.fields.atualizadoEm.stringValue)].join('|') : '',
  'ajuste:jogo:baralho:ana-fracoes|ajuste|1|publicador|true');
  const cartaPares = doc ? doc.fields.dados.mapValue.fields.cartas.arrayValue.values[4].mapValue.fields.pares : null;
  conf('os pares (lista de listas) vão no {__json}, como o nuvem.js os escreve', !!(cartaPares && cartaPares.mapValue && cartaPares.mapValue.fields.__json), true);
  const tempo1 = doc ? doc.updateTime : '';
  p = publicador([fAna, fDois, '--emulador', '--uid', uid, '--publicar']);
  conf('republicar igual não escreve nada', [p.st, /RELATÓRIO: nada mudaria/.test(p.saida), ((await lerDoc(uid, 'ajuste:jogo:baralho:ana-fracoes')) || {}).updateTime === tempo1], [0, true, true]);
  // o registro malformado, escrito à mão na nuvem (como um aparelho com defeito escreveria), com o carimbo
  const quebrado = await fetch(DOCS + ':commit', { method: 'POST', headers: OWNER, body: JSON.stringify({ writes: [{
    update: { name: 'projects/' + PROJETO + '/databases/(default)/documents/usuarios/' + uid + '/registros/ajuste:jogo:baralho:quebrado',
      fields: { id: { stringValue: 'ajuste:jogo:baralho:quebrado' }, tipo: { stringValue: 'ajuste' }, atualizadoEm: { stringValue: '2026-11-16T10:00:00.000Z' },
        aparelho: { stringValue: 'apOutro' }, esquema: { integerValue: '1' },
        dados: { mapValue: { fields: { formato: { integerValue: '1' }, baralho: { mapValue: { fields: { id: { stringValue: 'quebrado' } } } }, cartas: { stringValue: 'nada' } } } } } },
    updateTransforms: [{ fieldPath: 'servidorEm', setToServerValue: 'REQUEST_TIME' }] }] }) });
  conf('(arranjo) o registro malformado está na nuvem', quebrado.status, 200);

  // ================================================================
  secao('2. O tablet de teste recebe');
  await amb.subir();
  const pag = await amb.pagina();
  await prepararPagina(pag);
  await pag.setViewport({ width: 1280, height: 800 });
  await H.abrirApp(pag, amb.ORIGEM);
  await pag.evaluate(async () => {
    const d = await Store.carregar();
    d.alunos = [{ id: 'a-ana', nome: 'Ana Souza', ativo: true, precos: [] }, { id: 'a-leo', nome: 'Leo', ativo: true, precos: [] },
      { id: 'a-bia', nome: 'Bia Prado', ativo: true, precos: [] }, { id: 'a-an', nome: 'Bruno Lima', ativo: true, precos: [] }];
    d.aulas = []; d.series = []; d.resumos = []; d.pagamentos = [];
    d.ajustes = Object.assign({}, d.ajustes, { 'jogo:historico:a-ana': { 'ana-fracoes/fr-01': { vezes: 1, ultima: '20/11/2026', resultado: 'certo' } },
      'jogo:avatar:a-ana': { pele: 3 }, 'jogo:historico:a-an': { 'leo-ciencias/ag-02': { vezes: 1, ultima: '20/11/2026', resultado: 'certo' } }, 'jogo:avatar:a-an': { pele: 1 }, 'jogo:historico:a-leo': { 'leo-ciencias/ag-01': { vezes: 1, ultima: '20/11/2026', resultado: 'errado' } },
      'jogo:historico:a-sumiu': { 'x/y': { vezes: 1, ultima: '01/11/2026', resultado: 'certo' } } });
    await Store.salvar(d);
  });
  await H.abrirApp(pag, amb.ORIGEM);
  conf('entrou na nuvem com a conta sintética', await entrar(pag), true);
  const chegou = await receber(pag, a => !!(a && a['jogo:baralho:ana-fracoes'] && a['jogo:baralho:leo-ciencias'] && a['jogo:baralho:grande-64']), 'os três baralhos chegaram');
  prop('os três baralhos chegaram pelo recebimento de sempre', chegou.ok, '--envenenado-publicador-sem-carimbo');
  if (MODO === '--envenenado-publicador-sem-carimbo') return fim();
  const aj = chegou.valor || {};
  conf('o registro malformado também chegou ao banco (a sincronia não quebrou por ele)', !!aj['jogo:baralho:quebrado'], true);
  conf('o baralho chegou inteiro, com os pares de volta em listas', JSON.stringify((aj['jogo:baralho:ana-fracoes'] || { cartas: [] }).cartas[4].pares), JSON.stringify(ana.cartas[4].pares));
  /* O redesenho depois do recebimento já passa pelos baralhos: o malformado não dá erro de página.
   * Desde as correções da lente B (B2), as chamadas dos jogos nas telas antigas estão em try/catch,
   * e o erro de página deixou de ser o que vê o defeito: o observável é a própria lista dos baralhos,
   * aberta por fora (JogosTela.abrir), que tem de deixar o malformado de fora e dizer que ele chegou
   * com defeito. Com o veneno (a lista aceitando o malformado), ele aparece na lista ou o desenho
   * quebra, e nos dois casos a frase do defeito não sai. */
  const vistaDaLista = await pag.evaluate(() => {
    try { JogosTela.abrir(); } catch (e) { return ['erro: ' + e.message]; }
    const d = document.querySelector('#jogos-defeituosos');
    return [d ? d.textContent : null, !!document.querySelector('.jg-baralho[data-baralho="quebrado"]')];
  });
  await pag.evaluate(() => { const f = document.querySelector('#jogos-fechar'); if (f) f.click(); });
  await esperar('a janela dos jogos fechou', () => pag.evaluate(() => !document.querySelector('#modal-jogos.aberto')), Boolean, 5000);
  prop('ao receber, o malformado fica de fora da lista e é dito com defeito, sem erro de página',
    JSON.stringify(vistaDaLista) === JSON.stringify(['Um baralho que chegou com defeito ficou de fora desta lista.', false]) && !pag.errosDePagina.length,
    '--envenenado-app-aceita-malformado');

  // ================================================================
  secao('3. A tela Jogos');
  await H.irParaAba(pag, 'biblioteca');
  const atalho = await esperar('o atalho Jogos na Biblioteca', () => pag.evaluate(() => {
    const b = document.querySelector('#bib-jogos-topo, #bib-abrir-jogos');
    return b && b.getBoundingClientRect().width > 0 ? b.innerText : null;
  }), v => !!v, 8000);
  /* O registro malformado que chegou não pode derrubar a Biblioteca: o atalho
   * conta só os bons, e a página não dá erro. */
  prop('o atalho mostra o selo com as cartas para conferir (10 + 5 + 64), e a Biblioteca abriu sem erro de página',
    (atalho.valor || '').replace(/\s+/g, ' ').trim() === 'Jogos baralhos e cartas 79' && !pag.errosDePagina.length, '--envenenado-app-aceita-malformado');
  if (MODO === '--envenenado-app-aceita-malformado') { await pag.close(); return fim(); }
  await pag.evaluate(() => { const b = document.querySelector('#bib-jogos-topo, #bib-abrir-jogos'); b.click(); });
  await esperar('a janela abriu', () => existe(pag, '#modal-jogos.aberto .jg-baralho'), v => v === true, 8000);
  const lista = await pag.evaluate(() => Array.from(document.querySelectorAll('#corpo-modal-jogos .jg-grupo')).map(g =>
    g.dataset.aluno + ':' + Array.from(g.querySelectorAll('.jg-baralho')).map(b => b.dataset.baralho).join(',')));
  conf('a lista por aluno: a Ana e o Leo pelo nome, o grande sem aluno; o quebrado fica de fora', lista,
    ['a-ana:ana-fracoes', 'a-leo:leo-ciencias', 'sem-aluno:grande-64']);
  conf('a frase diz que um baralho com defeito ficou de fora', await pag.evaluate(() => (document.querySelector('#jogos-defeituosos') || {}).textContent),
    'Um baralho que chegou com defeito ficou de fora desta lista.');
  conf('cada baralho diz o título, a matéria, o ano, as aprovadas e o selo', await pag.evaluate(() =>
    document.querySelector('.jg-baralho[data-baralho="ana-fracoes"]').innerText.replace(/\s+/g, ' ').trim()),
  'Frações e horas do 5º ano Matemática · 5º ano EF · 10 cartas 0 de 10 aprovadas 10 para conferir');
  conf('a página não deu erro', pag.errosDePagina, []);

  conf('abriu o baralho da Ana', await abrirBaralho(pag, 'ana-fracoes'), true);
  conf('as 10 cartas, todas para conferir, com a resposta, a dica, a explicação e a origem à vista', await pag.evaluate(() => {
    const c = document.querySelector('.jg-carta[data-carta="fr-01"]');
    return [document.querySelectorAll('.jg-carta').length, !!c.querySelector('.jg-alternativa.certa'), /Dica:/.test(c.textContent), /Por quê:/.test(c.textContent),
      /da lista, Lista 1, questão 2/.test(c.textContent), !!document.querySelector('.jg-carta[data-carta="fr-06"] svg.jg-figura'), document.querySelectorAll('.jg-fracao').length > 5];
  }), [10, true, true, true, true, true, true]);
  conf('nada de jogar no J1 (nem "Jogar" nem "Ver como a criança vê")', await pag.evaluate(() => /Jogar|criança vê/.test(document.querySelector('#modal-jogos').textContent)), false);
  await tocarNaCarta(pag, 'fr-01', 'aprovar');
  await esperar('a carta 1 ficou aprovada', () => estadosNaTela(pag), v => !!v && v[0] === 'fr-01=aprovada', 5000);
  let a1 = (await ajustes(pag))['jogo:aprovacao:ana-fracoes'];
  conf('aprovar com um toque grava a aprovação com o hash da carta', [a1 && a1.cartas['fr-01'], a1 && /^[0-9a-f]{16}$/.test(a1.hashes['fr-01'])], ['aprovada', true]);
  await clicar(pag, '#jogos-aprovar-todas');
  await esperar('todas aprovadas', () => estadosNaTela(pag), v => !!v && v.every(x => /=aprovada$/.test(x)), 5000);
  conf('o aviso traz o Desfazer', await pag.evaluate(() => [document.querySelector('#aviso-texto').textContent, document.querySelector('#aviso-acao').textContent]),
    ['9 cartas aprovadas.', 'Desfazer']);
  await clicar(pag, '#aviso-acao');
  await esperar('o Desfazer voltou as 9', () => estadosNaTela(pag), v => !!v && v.filter(x => /=aprovada$/.test(x)).length === 1, 5000);
  conf('o Desfazer volta só as 9 do Aprovar todas (a carta 1 continua aprovada)', (await estadosNaTela(pag)).filter(x => /=aprovada$/.test(x)), ['fr-01=aprovada']);
  await tocarNaCarta(pag, 'fr-03', 'tirar');
  await esperar('a carta 3 saiu do jogo', () => estadosNaTela(pag), v => !!v && v.indexOf('fr-03=fora') >= 0, 5000);
  await clicar(pag, '#aviso-acao');
  await esperar('o Desfazer devolveu a carta 3', () => estadosNaTela(pag), v => !!v && v.indexOf('fr-03=para_conferir') >= 0, 5000);
  conf('Tirar do jogo tem Desfazer', (await estadosNaTela(pag)).indexOf('fr-03=para_conferir') >= 0, true);
  await tocarNaCarta(pag, 'fr-03', 'tirar');
  await esperar('a carta 3 saiu de novo', () => estadosNaTela(pag), v => !!v && v.indexOf('fr-03=fora') >= 0, 5000);
  await clicar(pag, '#jogos-aprovar-todas');
  await esperar('as outras aprovadas', () => estadosNaTela(pag), v => !!v && v.filter(x => /=aprovada$/.test(x)).length === 9, 5000);
  await clicar(pag, '.jg-filtro[data-filtro="fora"]');
  conf('o filtro Fora mostra só a carta tirada', await estadosNaTela(pag), ['fr-03=fora']);
  await clicar(pag, '.jg-filtro[data-filtro="para_conferir"]');
  conf('o filtro Para conferir, vazio, diz isso', await pag.evaluate(() => (document.querySelector('#jogos-filtro-vazio') || {}).textContent), 'Nenhuma carta esperando a sua conferência.');
  await pag.evaluate(() => history.back());
  await esperar('o Voltar do aparelho voltou à lista', () => existe(pag, '#modal-jogos.aberto .jg-baralho[data-baralho="ana-fracoes"]'), v => v === true, 5000);
  conf('o Voltar no baralho volta à lista, e a janela fica aberta', await existe(pag, '#modal-jogos.aberto'), true);
  conf('a lista diz 9 de 10 aprovadas e 1 fora, sem selo', await pag.evaluate(() =>
    document.querySelector('.jg-baralho[data-baralho="ana-fracoes"]').innerText.replace(/\s+/g, ' ').trim()),
  'Frações e horas do 5º ano Matemática · 5º ano EF · 10 cartas 9 de 10 aprovadas · 1 fora do jogo');
  // a aprovação sobe para a nuvem como registro de ajuste (o envio de sempre)
  const subiu1 = await esperar('a aprovação chegou à nuvem', async () => {
    await pag.evaluate(() => Nuvem.enviarRegistros ? Nuvem.enviarRegistros({}).catch(() => null) : null);
    const d = await lerDoc(uid, 'ajuste:jogo:aprovacao:ana-fracoes');
    return d && d.fields.dados ? Object.keys(d.fields.dados.mapValue.fields.cartas.mapValue.fields).length : 0;
  }, v => v === 10, 30000);
  conf('a aprovação está na nuvem, com as 10 cartas decididas', subiu1.ok, true);
  const tempoAprovacao = ((await lerDoc(uid, 'ajuste:jogo:aprovacao:ana-fracoes')) || {}).updateTime;
  // o aluno: o grande, sem aluno, vai para a Bia
  conf('abriu o baralho grande', await abrirBaralho(pag, 'grande-64'), true);
  const t0 = Date.now();
  conf('a tela aguenta as 64 cartas', await pag.evaluate(() => document.querySelectorAll('.jg-carta').length), 64);
  console.log('   (o baralho de 64 cartas desenhou em ' + (Date.now() - t0) + ' ms, contado depois de aberto)');
  await pag.evaluate(() => { const s = document.querySelector('#jogos-aluno'); s.value = 'a-bia'; s.dispatchEvent(new Event('change', { bubbles: true })); });
  await esperar('o grande ficou com a Bia', () => ajustes(pag), a => !!(a && a['jogo:aprovacao:grande-64'] && a['jogo:aprovacao:grande-64'].alunoId === 'a-bia'), 5000);
  await clicar(pag, '#jogos-voltar');
  conf('escolher o aluno leva o baralho para o grupo dele', await pag.evaluate(() => Array.from(document.querySelectorAll('#corpo-modal-jogos .jg-grupo')).map(g => g.dataset.aluno)),
    ['a-ana', 'a-bia', 'a-leo']);

  // ================================================================
  secao('4. Republicar com uma carta mudada');
  const ana2 = JSON.parse(JSON.stringify(ana)); ana2.cartas[1].explicacao = 'Outra explicação, revista pela orquestradora.';
  p = publicador([escrever('ana2.json', ana2), '--emulador', '--uid', uid, '--publicar']);
  conf('o publicador grava só o baralho que mudou', [p.st, /ana-fracoes \(ana2\.json, 10 cartas\): muda/.test(p.saida), /PUBLICADO: 1 baralho/.test(p.saida)], [0, true, true]);
  conf('e não toca a aprovação dela na nuvem', ((await lerDoc(uid, 'ajuste:jogo:aprovacao:ana-fracoes')) || {}).updateTime, tempoAprovacao);
  await receber(pag, a => !!(a && a['jogo:baralho:ana-fracoes'] && a['jogo:baralho:ana-fracoes'].cartas[1].explicacao === ana2.cartas[1].explicacao), 'a republicação chegou');
  await abrirBaralho(pag, 'ana-fracoes');
  const depois = await estadosNaTela(pag);
  prop('só a carta mudada volta a "para conferir"; as outras ficam como ela deixou', JSON.stringify(depois.filter(x => !/=aprovada$/.test(x))) ===
    JSON.stringify(['fr-02=para_conferir', 'fr-03=fora']), '--envenenado-aprovacao-sem-hash');
  if (MODO === '--envenenado-aprovacao-sem-hash') { await pag.close(); return fim(); }

  // ================================================================
  secao('5. Importar baralho');
  await clicar(pag, '#jogos-voltar');
  const importado = JSON.parse(JSON.stringify(leo)); importado.baralho.id = 'leo-importado'; importado.baralho.titulo = 'Baralho importado de prova';
  const ruim = JSON.parse(JSON.stringify(leo)); ruim.baralho.id = 'leo-ruim'; ruim.baralho.titulo = 'Baralho ruim de prova'; ruim.cartas[0].premio = 7;
  const arquivo = escrever('importar.json', [importado, ruim]);
  const entrada = await pag.$('#entrada-baralho');
  await entrada.uploadFile(arquivo);
  await esperar('a importação terminou', () => existe(pag, '.jg-baralho[data-baralho="leo-importado"]'), v => v === true, 8000);
  conf('o bom entrou e o ruim foi recusado, com o motivo à vista', await pag.evaluate(() => [!!document.querySelector('.jg-baralho[data-baralho="leo-importado"]'),
    !!document.querySelector('.jg-baralho[data-baralho="leo-ruim"]'), (document.querySelector('#jogos-recusas') || {}).textContent]),
  [true, false, 'Um baralho não entrou:Baralho ruim de prova: ag-01: prêmio fora de 1 a 3.']);
  conf('o aviso diz o que aconteceu', await pag.evaluate(() => document.querySelector('#aviso-texto').textContent), '1 baralho novo, 1 recusado.');

  // ================================================================
  secao('6. Nada passa da borda no tablet');
  for (const [l, a] of [[1280, 800], [800, 1280]]) {
    await pag.setViewport({ width: l, height: a });
    await pausa(200);
    const vl = await transbordos(pag);
    await abrirBaralho(pag, 'ana-fracoes');
    const vb = await transbordos(pag);
    conf('em ' + l + ' x ' + a + ': a lista e o baralho sem transbordo (olhou ' + vl.olhados + ' e ' + vb.olhados + ' elementos)',
      [vl.falhas, vb.falhas, vl.doc <= 1 && vb.doc <= 1], [[], [], true]);
    conf('em ' + l + ' x ' + a + ': o instrumento olhou de verdade', vl.olhados > 20 && vb.olhados > 100, true);
    await clicar(pag, '#jogos-voltar');
  }
  conf('a página não deu erro', pag.errosDePagina, []);

  // ================================================================
  secao('7. A exclusão do aluno');
  const cascata = await pag.evaluate(async () => {
    const d = await Store.carregar();
    d.ajustes['jogo:aprovacao:ana-fracoes'] = Object.assign({}, d.ajustes['jogo:aprovacao:ana-fracoes'], { alunoId: 'a-ana' });
    await Store.salvar(d);
    const novo = await Store.excluirAlunoEmCascata(d, 'a-ana');
    const k = Object.keys(novo.ajustes).filter(x => x.indexOf('jogo:') === 0).sort();
    return { chaves: k, vinculo: (novo.ajustes['jogo:aprovacao:ana-fracoes'] || {}).alunoId, cartas: Object.keys((novo.ajustes['jogo:aprovacao:ana-fracoes'] || {}).cartas || {}).length };
  });
  prop('o histórico e o boneco da Ana saem, e o órfão também; o do Leo fica', ['jogo:historico:a-ana', 'jogo:avatar:a-ana', 'jogo:historico:a-sumiu']
    .every(k => cascata.chaves.indexOf(k) < 0) && cascata.chaves.indexOf('jogo:historico:a-leo') >= 0, '--envenenado-cascata-deixa-historico');
  prop('o aluno de id parecido (a-an, ao lado de a-ana) fica com o histórico e o boneco dele',
    cascata.chaves.indexOf('jogo:historico:a-an') >= 0 && cascata.chaves.indexOf('jogo:avatar:a-an') >= 0, '--envenenado-cascata-por-prefixo');
  prop('só ficam os do Leo e do a-an', JSON.stringify(cascata.chaves.filter(k => /^jogo:(historico|avatar):/.test(k))) === JSON.stringify(['jogo:avatar:a-an', 'jogo:historico:a-an', 'jogo:historico:a-leo']),
    ['--envenenado-cascata-deixa-historico', '--envenenado-cascata-por-prefixo']);
  conf('a aprovação do baralho dela fica, só sem o vínculo', [cascata.vinculo, cascata.cartas], [null, 10]);
  conf('os baralhos ficam', cascata.chaves.filter(k => /^jogo:baralho:/.test(k)), ['jogo:baralho:ana-fracoes', 'jogo:baralho:grande-64', 'jogo:baralho:leo-ciencias', 'jogo:baralho:leo-importado', 'jogo:baralho:quebrado']);
  conf('a página não deu erro', pag.errosDePagina, []);
  await pag.close();

  // ================================================================
  secao('8. A precondição do publicador: a gravação de fora entre a leitura e o commit');
  const corrida = JSON.parse(JSON.stringify(leo)); corrida.baralho.id = 'leo-corrida'; corrida.baralho.titulo = 'Baralho da corrida';
  const arqCorrida = escrever('corrida.json', corrida);
  const r1 = corridaDoPublicador(uid, arqCorrida, 1);
  const doc1 = await lerDoc(uid, 'ajuste:jogo:baralho:leo-corrida');
  prop('documento que não existia: o publicador leu, alguém o criou por fora, e o commit sai RECUSADO; a nuvem fica com a versão de fora',
    /RECUSADO: outra gravação mudou um destes baralhos depois da leitura/.test(r1) && !!doc1 && doc1.fields.dados.mapValue.fields.de_fora &&
    doc1.fields.dados.mapValue.fields.de_fora.integerValue === '1', '--envenenado-sem-precondicao');
  if (MODO === '--envenenado-sem-precondicao') return;
  const r2 = corridaDoPublicador(uid, arqCorrida, 2);
  const doc2 = await lerDoc(uid, 'ajuste:jogo:baralho:leo-corrida');
  prop('documento que já existia: a precondição pelo updateTime lido recusa o commit; a nuvem fica com a segunda versão de fora',
    /RECUSADO: outra gravação mudou/.test(r2) && !!doc2 && doc2.fields.dados.mapValue.fields.de_fora.integerValue === '2', '--envenenado-sem-precondicao');
  const r3 = publicador([arqCorrida, '--emulador', '--uid', uid, '--publicar']);
  conf('rodando de novo (sem ninguém no meio), o publicador relê e grava', [r3.st, /leo-corrida \(corrida\.json, 5 cartas\): muda/.test(r3.saida), /PUBLICADO: 1 baralho/.test(r3.saida)], [0, true, true]);
  if (r1.indexOf('RECUSADO') < 0 || r2.indexOf('RECUSADO') < 0) console.log(r1 + r2);
})().then(() => fim(), e => fim(e || new Error('erro')));
