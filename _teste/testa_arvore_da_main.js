/* testa_arvore_da_main.js (sem navegador)
 *
 * O nivel 3 da politica de testes: o portao da main reaproveita o portao-rapido,
 * o motor-memoria-inteiro e a bateria inteira so quando cada um tem, na cabeca
 * do PR que entrou, evidencia verificavel: check verde do GitHub Actions, de uma
 * rodada do portao.yml de pull_request neste repositorio, que guardou o tree que
 * testou, e esse tree e o da main. Prova a decisao pura dos dois lados (cada
 * evidencia faltando recusa, sozinha), ponta a ponta com um gh falso de caminho
 * absoluto (sem rede e sem PATH sombreado), e a ligacao no portao.yml.
 */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { decidir, EXIGIDAS, maisNovoQueConta, IDADE_MAXIMA_DIAS } = require('./arvore_da_main.js');

let passes = 0, falhas = 0;
function conf(rotulo, obtido, esperado) {
  const ok = String(obtido) === String(esperado);
  if (ok) passes++; else falhas++;
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo + (ok ? '' : '  [obtido: ' + obtido + ' | esperado: ' + esperado + ']'));
}

const REPO = 'x/y';
const MAIN = { sha: 'a'.repeat(40), tree: 't1' };
const ev = extra => Object.assign({ conclusao: 'success', app: 'github-actions', workflow: '.github/workflows/portao.yml',
  evento: 'pull_request', repo: REPO, arvores: ['t1'], idadeDias: 1 }, extra || {});
const provas = (nome, extra) => {
  const p = {};
  EXIGIDAS.forEach(n => { p[n] = ev(); });
  if (nome) p[nome] = extra === null ? null : ev(extra);
  return p;
};
const pr = (extra) => Object.assign({ numero: 7, headSha: 'b'.repeat(40), headTree: 't1', provas: provas() }, extra || {});
const d = (m, ps) => decidir(m, ps, { repo: REPO });

console.log('\n=== 1. A decisao, dos dois lados ===');
conf('as tres provas exigidas sao o rapido, o motor e a bateria', EXIGIDAS.join(','), 'portao-rapido,motor-memoria-inteiro,portao-navegador');
let r = d(MAIN, [pr()]);
conf('CONTROLE: tudo valido reaproveita', r.reaproveita, true);
conf('e o log diz o caminho e o PR', r.linhas.some(l => /CAMINHO: reaproveita/.test(l) && /#7/.test(l)), true);
r = d(MAIN, [pr({ headTree: 't2' })]);
conf('tree da cabeca DIFERENTE: roda', r.reaproveita, false);
conf('e o log diz que o tree difere', r.linhas.some(l => /CAMINHO: roda tudo/.test(l) && /difere/.test(l)), true);
EXIGIDAS.forEach(n => {
  conf(n + ' sem check: roda', d(MAIN, [pr({ provas: provas(n, null) })]).reaproveita, false);
  conf(n + ' vermelho: roda', d(MAIN, [pr({ provas: provas(n, { conclusao: 'failure' }) })]).reaproveita, false);
});
conf('bateria pulada (PR sem o rotulo): roda', d(MAIN, [pr({ provas: provas('portao-navegador', { conclusao: 'skipped' }) })]).reaproveita, false);
conf('motor ainda rodando: roda', d(MAIN, [pr({ provas: provas('motor-memoria-inteiro', { conclusao: 'in_progress' }) })]).reaproveita, false);
r = d(MAIN, [pr({ provas: provas('portao-rapido', { app: 'outro-app' }) })]);
conf('check com o nome certo criado por OUTRO app: roda', r.reaproveita, false);
conf('e o log diz por que', r.linhas.some(l => /portao-rapido: NAO VALE, .*GitHub Actions/.test(l)), true);
conf('check de outro workflow: roda', d(MAIN, [pr({ provas: provas('portao-navegador', { workflow: '.github/workflows/outro.yml' }) })]).reaproveita, false);
conf('check de rodada de push, nao de PR: roda', d(MAIN, [pr({ provas: provas('motor-memoria-inteiro', { evento: 'push' }) })]).reaproveita, false);
conf('check de rodada de outro repositorio: roda', d(MAIN, [pr({ provas: provas('portao-rapido', { repo: 'fork/y' }) })]).reaproveita, false);
conf('rodada sem o tree testado guardado: roda', d(MAIN, [pr({ provas: provas('portao-navegador', { arvores: [] }) })]).reaproveita, false);
r = d(MAIN, [pr({ provas: provas('portao-navegador', { arvores: ['t9'] }) })]);
conf('cabeca com o tree da main, mas a rodada TESTOU outro tree (merge com a main daquele momento): roda', r.reaproveita, false);
conf('e o log diz que testou outro tree', r.linhas.some(l => /testou o tree t9/.test(l)), true);
conf('rodada com dois trees guardados: roda', d(MAIN, [pr({ provas: provas('portao-rapido', { arvores: ['t1', 't9'] }) })]).reaproveita, false);
conf('evidencia de ' + (IDADE_MAXIMA_DIAS + 1) + ' dias: roda', d(MAIN, [pr({ provas: provas('portao-rapido', { idadeDias: IDADE_MAXIMA_DIAS + 1 }) })]).reaproveita, false);
conf('evidencia sem idade conhecida: roda', d(MAIN, [pr({ provas: provas('portao-navegador', { idadeDias: NaN }) })]).reaproveita, false);
conf('evidencia de ' + IDADE_MAXIMA_DIAS + ' dias ainda vale', d(MAIN, [pr({ provas: provas('motor-memoria-inteiro', { idadeDias: IDADE_MAXIMA_DIAS }) })]).reaproveita, true);
{
  const k = (c, s, t) => ({ name: 'portao-rapido', status: 'completed', conclusion: c, started_at: t, id: s });
  conf('mais novo que conta: pulado mais novo e descartado, vale o verde', (maisNovoQueConta([k('skipped', 2, '2026-12-11T10:05:00Z'), k('success', 1, '2026-12-11T10:00:00Z')], 'portao-rapido') || {}).id, 1);
  conf('mais novo que conta: vermelho mais novo vence o verde antigo', (maisNovoQueConta([k('success', 1, '2026-12-11T10:00:00Z'), k('failure', 3, '2026-12-11T10:09:00Z')], 'portao-rapido') || {}).id, 3);
  conf('mais novo que conta: so pulados da null', maisNovoQueConta([k('skipped', 2, '2026-12-11T10:05:00Z')], 'portao-rapido'), null);
  conf('mais novo que conta: outro nome nao entra', maisNovoQueConta([k('success', 1, '2026-12-11T10:00:00Z')], 'portao-navegador'), null);
  conf('mais novo que conta: em andamento sem data vence o verde antigo', (maisNovoQueConta([k('success', 1, '2026-12-11T10:00:00Z'), { name: 'portao-rapido', status: 'queued', conclusion: null, id: 4 }], 'portao-rapido') || {}).id, 4);
  conf('mais novo que conta: empate no mesmo segundo decide pelo id maior', (maisNovoQueConta([k('success', 5, '2026-12-11T10:00:00Z'), k('failure', 6, '2026-12-11T10:00:00Z')], 'portao-rapido') || {}).id, 6);
}
conf('commit que nao veio de PR: roda', d(MAIN, []).reaproveita, false);
conf('tree da main ilegivel: roda', d({ sha: MAIN.sha, tree: '' }, [pr()]).reaproveita, false);
r = d(MAIN, [pr({ numero: 1, headTree: 't9' }), pr({ numero: 2 })]);
conf('dois PRs no commit: vale o que tem tudo valido', r.reaproveita + '/' + r.pr.numero, 'true/2');
conf('tree da cabeca ilegivel: roda', d(MAIN, [pr({ headTree: '' })]).reaproveita, false);

console.log('\n=== 2. Ponta a ponta, com gh falso ===');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'arvore_main_'));
const falso = path.join(tmp, 'gh_falso.js');
const cenario = path.join(tmp, 'cenario.json');
const saida = path.join(tmp, 'saida.txt');
fs.writeFileSync(falso,
  "const fs = require('fs');\n" +
  "const a = process.argv.slice(2);\n" +
  "const c = JSON.parse(fs.readFileSync(process.env.FALSO_CENARIO, 'utf8'));\n" +
  "if (a[0] !== 'api') { process.stderr.write('chamada inesperada'); process.exit(3); }\n" +
  "const u = a[1];\n" +
  "if (c.cai) { process.stderr.write('HTTP 500'); process.exit(1); }\n" +
  "let m;\n" +
  "const out = x => process.stdout.write(JSON.stringify(x));\n" +
  "if ((m = /^repos\\/x\\/y\\/commits\\/(\\w+)\\/pulls$/.exec(u))) out(c.pulls);\n" +
  "else if ((m = /^repos\\/x\\/y\\/commits\\/(\\w+)\\/check-runs\\?check_name=([\\w-]+)&filter=latest$/.exec(u))) out({ check_runs: (c.checks[m[1]] || []).filter(k => k.name === m[2]) });\n" +
  "else if ((m = /^repos\\/x\\/y\\/commits\\/(\\w+)$/.exec(u))) out({ commit: { tree: { sha: c.trees[m[1]] } } });\n" +
  "else if ((m = /^repos\\/x\\/y\\/actions\\/jobs\\/(\\d+)$/.exec(u))) out({ id: +m[1], run_id: c.jobs[m[1]] });\n" +
  "else if ((m = /^repos\\/x\\/y\\/actions\\/runs\\/(\\d+)\\/artifacts\\?per_page=100$/.exec(u))) out({ artifacts: c.rodadas[m[1]].artefatos });\n" +
  "else if ((m = /^repos\\/x\\/y\\/actions\\/runs\\/(\\d+)$/.exec(u))) out(c.rodadas[m[1]].run);\n" +
  "else { process.stderr.write('rota inesperada ' + u); process.exit(5); }\n");
const script = path.join(__dirname, 'arvore_da_main.js');
const SHA_MAIN = 'a'.repeat(40), SHA_PR = 'b'.repeat(40);
function rodar(c) {
  fs.writeFileSync(cenario, JSON.stringify(c));
  fs.writeFileSync(saida, '');
  const texto = execFileSync(process.execPath, [script, SHA_MAIN], {
    encoding: 'utf8',
    env: Object.assign({}, process.env, { GH: falso, FALSO_CENARIO: cenario, GITHUB_OUTPUT: saida, GITHUB_REPOSITORY: REPO, AGORA_ARVORE: '2026-12-12T10:00:00Z' })
  });
  return { texto, out: fs.readFileSync(saida, 'utf8') };
}
const base = () => ({
  pulls: [{ number: 7, merged_at: '2026-11-09T10:00:00Z', base: { ref: 'main' }, head: { sha: SHA_PR } }],
  trees: { [SHA_MAIN]: 'ARV1', [SHA_PR]: 'ARV1' },
  checks: { [SHA_PR]: [
    { id: 11, name: 'portao-rapido', status: 'completed', conclusion: 'success', app: { slug: 'github-actions' }, started_at: '2026-12-11T10:00:00Z', completed_at: '2026-12-11T10:14:00Z' },
    { id: 12, name: 'motor-memoria-inteiro', status: 'completed', conclusion: 'success', app: { slug: 'github-actions' }, started_at: '2026-12-11T09:00:00Z', completed_at: '2026-12-11T09:25:00Z' },
    { id: 13, name: 'portao-navegador', status: 'completed', conclusion: 'success', app: { slug: 'github-actions' }, started_at: '2026-12-11T10:40:00Z', completed_at: '2026-12-11T10:41:00Z' }] },
  jobs: { 11: 500, 12: 501, 13: 500 },
  rodadas: {
    500: { run: { path: '.github/workflows/portao.yml', event: 'pull_request', repository: { full_name: REPO } },
      artefatos: [{ name: 'arvore-testada-ARV1', expired: false }, { name: 'falhas-do-portao-rapido', expired: false }] },
    501: { run: { path: '.github/workflows/portao.yml', event: 'pull_request', repository: { full_name: REPO } },
      artefatos: [{ name: 'arvore-testada-ARV1', expired: false }] }
  }
});
let x = rodar(base());
conf('CONTROLE: evidencia completa (motor em outra rodada do mesmo tree) grava reaproveita=sim', /reaproveita=sim/.test(x.out), true);
conf('e registra o PR', /pr=7/.test(x.out), true);
conf('e diz no log o caminho', /nivel 3: CAMINHO: reaproveita/.test(x.texto), true);
let c = base(); c.trees[SHA_PR] = 'ARV2';
x = rodar(c);
conf('tree da cabeca diferente grava reaproveita=nao', /reaproveita=nao/.test(x.out), true);
conf('e diz no log que roda tudo', /CAMINHO: roda tudo/.test(x.texto), true);
c = base(); c.rodadas[501].artefatos = [{ name: 'arvore-testada-ARV0', expired: false }];
x = rodar(c);
conf('o motor testou OUTRO tree: reaproveita=nao', /reaproveita=nao/.test(x.out), true);
conf('e o log aponta o motor', /motor-memoria-inteiro: NAO VALE, a rodada do check testou o tree ARV0/.test(x.texto), true);
c = base(); c.checks[SHA_PR].unshift({ id: 21, name: 'portao-rapido', status: 'completed', conclusion: 'skipped', app: { slug: 'github-actions' }, started_at: '2026-12-11T11:00:00Z', completed_at: '2026-12-11T11:00:01Z' });
c.jobs[21] = 502; c.rodadas[502] = { run: { path: '.github/workflows/portao.yml', event: 'pull_request', repository: { full_name: REPO } }, artefatos: [] };
// a API devolve o mais novo primeiro: o pulado vai na frente, como no commit 04c72c5
conf('rodada de outro rotulo deixa o rapido PULADO mais novo: ainda reaproveita (achado 1 da revisao)', /reaproveita=sim/.test(rodar(c).out), true);
c = base(); c.checks[SHA_PR].push({ id: 22, name: 'portao-navegador', status: 'completed', conclusion: 'failure', app: { slug: 'github-actions' }, started_at: '2026-12-11T11:00:00Z', completed_at: '2026-12-11T11:30:00Z' });
c.jobs[22] = 500;
conf('bateria VERMELHA mais nova que a verde: reaproveita=nao', /reaproveita=nao/.test(rodar(c).out), true);
c = base(); c.rodadas[500].artefatos.push({ name: 'arvore-testada-ARV1', expired: false });
conf('o mesmo tree guardado duas vezes (Re-run all jobs) conta uma: reaproveita', /reaproveita=sim/.test(rodar(c).out), true);
c = base(); c.checks[SHA_PR][1].completed_at = '2026-12-01T09:25:00Z';
conf('motor verde de 11 dias atras: reaproveita=nao', /reaproveita=nao/.test(rodar(c).out), true);
c = base(); c.rodadas[500].artefatos[0].expired = true;
conf('artefato do tree testado expirado: reaproveita=nao', /reaproveita=nao/.test(rodar(c).out), true);
c = base(); c.checks[SHA_PR][0].app.slug = 'um-app-qualquer';
conf('check do rapido escrito por outro app: reaproveita=nao', /reaproveita=nao/.test(rodar(c).out), true);
c = base(); c.rodadas[501].run.event = 'workflow_dispatch';
conf('motor de rodada manual, nao de PR: reaproveita=nao', /reaproveita=nao/.test(rodar(c).out), true);
c = base(); c.checks[SHA_PR][2].conclusion = 'failure';
conf('bateria vermelha na cabeca grava reaproveita=nao', /reaproveita=nao/.test(rodar(c).out), true);
c = base(); c.checks[SHA_PR] = c.checks[SHA_PR].filter(k => k.name !== 'motor-memoria-inteiro');
conf('sem o check do motor na cabeca grava reaproveita=nao', /reaproveita=nao/.test(rodar(c).out), true);
c = base(); c.pulls = [];
conf('sem PR grava reaproveita=nao', /reaproveita=nao/.test(rodar(c).out), true);
c = base(); c.pulls[0].merged_at = null;
conf('PR que nao foi mergeado nao vale', /reaproveita=nao/.test(rodar(c).out), true);
c = base(); c.cai = true;
x = rodar(c);
conf('API que cai grava reaproveita=nao (na duvida, roda)', /reaproveita=nao/.test(x.out), true);
conf('e diz no log que nao consultou', /nao consegui consultar a API/.test(x.texto), true);
fs.rmSync(tmp, { recursive: true, force: true });

console.log('\n=== 3. A ligacao no portao.yml ===');
const yml = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'portao.yml'), 'utf8').replace(/\r/g, '');
const job = nome => {
  const i = yml.indexOf('\n  ' + nome + ':\n');
  if (i < 0) return '';
  const j = yml.slice(i + 1).search(/\n {2}[a-z][\w-]*:\n/);
  return j < 0 ? yml.slice(i) : yml.slice(i, i + 1 + j);
};
const at = job('arvore-testada');
conf('o job arvore-testada existe', at.length > 0, true);
conf('ele so roda em PR', /github\.event_name == 'pull_request'/.test(at), true);
conf('ele guarda o tree do commit testado no nome do artefato', /git rev-parse 'HEAD\^\{tree\}'/.test(at) && /name: arvore-testada-\$\{\{ steps\.[\w-]+\.outputs\.tree \}\}/.test(at), true);
['portao-rapido', 'motor-memoria-inteiro', 'portao-navegador-fatia', 'portao-navegador'].forEach(n => {
  const b = job(n);
  conf(n + ' espera o portao-arvore e fica pulado quando ele reaproveita',
    /needs:.*portao-arvore/.test(b) && /needs\.portao-arvore\.outputs\.reaproveita != 'sim'/.test(b) && /!cancelled\(\)/.test(b), true);
});
conf('o portao-arvore so roda no push', /if: github\.event_name == 'push'/.test(job('portao-arvore')), true);
conf('e le a API de actions (rodadas, jobs e artefatos)', /actions: read/.test(job('portao-arvore')), true);
{
  // revisao do #275, achado 2: portao pulado por reaproveitamento e publicacao que discorda nao fica verde calado
  const pub = fs.readFileSync(path.join(__dirname, '..', '.github', 'workflows', 'publica-cloudflare.yml'), 'utf8').replace(/\r/g, '');
  const m = /elif \[ "\$juntador" = "skipped" \]; then([\s\S]*?)\n\s*else\n/.exec(pub);
  conf('publicacao: bateria pulada sem evidencia achada nao publica e fica vermelha',
    !!m && /liberada=nao/.test(m[1]) && /\n\s*exit 1\s*$/.test(m[1]) && !/liberada=sim/.test(m[1]), true);
}

console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
process.exit(falhas ? 1 : 0);
