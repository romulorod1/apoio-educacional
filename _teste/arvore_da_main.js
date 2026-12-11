/* arvore_da_main.js
 *
 * O nivel 3 da politica de testes por checkpoint (09/11/2026): o portao da main
 * nao roda de novo o que ja passou, na MESMA arvore.
 *
 *   node _teste/arvore_da_main.js <sha do commit da main>
 *
 * Acha, pela API do commit (commits/<sha>/pulls), o PR que entrou naquele commit
 * e confere, para CADA prova exigida (EXIGIDAS, abaixo), a evidencia que a
 * cabeca do PR tem dela:
 *
 *   1. o check da prova na cabeca do PR (o mais novo daquele nome) terminou
 *      "success";
 *   2. quem o criou foi o GitHub Actions (app github-actions), e nao outro app
 *      que tenha permissao de escrever checks;
 *   3. ele saiu de uma rodada do workflow .github/workflows/portao.yml, de evento
 *      pull_request, NESTE repositorio;
 *   4. essa rodada guardou o artefato "arvore-testada-<tree>" (job arvore-testada
 *      do portao.yml), e o <tree> e o TREE do commit da main. E o tree que a
 *      rodada realmente testou: no PR o Actions testa o commit de merge da cabeca
 *      com a main daquele momento, que pode diferir da cabeca e da main de agora.
 *
 * O tree cobre tudo que mora no repositorio: o codigo, o package-lock das provas,
 * o requirements, os workflows (com as versoes do Node e do Python) e os scripts
 * de teste. O que fica fora dele e a imagem do runner (ubuntu-latest), a mesma
 * familia nas duas rodadas.
 *
 *   5. a evidencia tem no maximo IDADE_MAXIMA_DIAS dias (o tree nao cobre o Chrome do
 *      runner, o firebase-tools nem o relogio; evidencia velha roda de novo).
 *
 * O check "mais novo" de cada nome: o filter=latest da API devolve um check por
 * RODADA, e a rodada de um rotulo que nao e o "pronto" deixa um check pulado
 * (skipped) mais novo que o verde. Pulado nao e evidencia nem contra nem a favor:
 * descarta-se, e vale o mais novo dos restantes (como o merge_seguro faz).
 *
 * Tudo certo para todas as EXIGIDAS: reaproveita, e na main o portao-rapido, o
 * motor-memoria-inteiro e as fatias do navegador ficam pulados (a publicacao
 * deixa de esperar por eles). Qualquer evidencia faltando, diferente ou ilegivel,
 * ou qualquer consulta que falhe: NAO reaproveita, e tudo roda como sempre. Na
 * duvida, roda.
 *
 * Usa o `gh api` com o GITHUB_TOKEN do Actions (variavel GH_TOKEN). Grava
 * reaproveita=sim|nao em $GITHUB_OUTPUT, quando ele existe, e diz no log qual
 * caminho tomou e por que.
 */
'use strict';
const fs = require('fs');
const { execFileSync } = require('child_process');

const GH = process.env.GH || 'gh';
const EXIGIDAS = ['portao-rapido', 'motor-memoria-inteiro', 'portao-navegador'];
const WORKFLOW = '.github/workflows/portao.yml';
const PREFIXO_ARTEFATO = 'arvore-testada-';
const IDADE_MAXIMA_DIAS = 7;

/* Pura. Por que esta evidencia nao vale (texto), ou '' quando vale. */
function defeitoDaEvidencia(ev, treeMain, repo) {
  if (!ev) return 'sem o check na cabeca';
  if (ev.conclusao !== 'success') return 'o check terminou ' + (ev.conclusao || 'sem conclusao');
  if (ev.app !== 'github-actions') return 'o check nao foi criado pelo GitHub Actions (app ' + (ev.app || '?') + ')';
  if (ev.workflow !== WORKFLOW) return 'o check nao saiu do ' + WORKFLOW + ' (saiu de ' + (ev.workflow || '?') + ')';
  if (ev.evento !== 'pull_request') return 'a rodada do check foi de evento ' + (ev.evento || '?') + ', nao de pull_request';
  if (repo && ev.repo !== repo) return 'a rodada do check e de outro repositorio (' + (ev.repo || '?') + ')';
  if (!ev.arvores || !ev.arvores.length) return 'a rodada do check nao guardou o tree que testou (artefato ' + PREFIXO_ARTEFATO + '<tree>)';
  if (ev.arvores.length > 1) return 'a rodada do check guardou mais de um tree testado';
  if (ev.arvores[0] !== treeMain) return 'a rodada do check testou o tree ' + String(ev.arvores[0]).slice(0, 7) + ', nao o da main';
  if (!(typeof ev.idadeDias === 'number' && isFinite(ev.idadeDias))) return 'nao sei a idade do check';
  if (ev.idadeDias > IDADE_MAXIMA_DIAS) return 'o check tem ' + Math.floor(ev.idadeDias) + ' dias (maximo ' + IDADE_MAXIMA_DIAS + ')';
  return '';
}

/* Pura. main = { sha, tree }; prs = [{ numero, headSha, headTree, provas: { nome: evidencia } }].
 * evidencia = { conclusao, app, workflow, evento, repo, arvores: [tree...] } ou null.
 * Devolve { reaproveita, pr, linhas }. */
function decidir(main, prs, opcoes) {
  opcoes = opcoes || {};
  const exigidas = opcoes.exigidas || EXIGIDAS;
  const linhas = [];
  if (!main || !main.tree) return { reaproveita: false, pr: null, linhas: ['nao li o tree do commit da main: roda tudo'] };
  if (!prs || !prs.length) return { reaproveita: false, pr: null, linhas: ['o commit ' + main.sha.slice(0, 7) + ' nao veio de PR (nenhum PR na API do commit): roda tudo'] };
  let achado = null;
  prs.forEach(p => {
    const igual = p.headTree && p.headTree === main.tree;
    const defeitos = exigidas.map(n => [n, defeitoDaEvidencia((p.provas || {})[n], main.tree, opcoes.repo)]).filter(d => d[1]);
    linhas.push('PR #' + p.numero + ' cabeca ' + String(p.headSha).slice(0, 7) + ': tree ' + (igual ? 'IGUAL' : 'DIFERENTE') + ' ao da main');
    exigidas.forEach(n => {
      const d = defeitos.find(x => x[0] === n);
      linhas.push('  ' + n + ': ' + (d ? 'NAO VALE, ' + d[1] : 'vale (verde, do Actions, do portao.yml no PR, testou este tree)'));
    });
    if (igual && !defeitos.length && !achado) achado = p;
  });
  if (achado) {
    linhas.push('CAMINHO: reaproveita. O tree da main foi testado pelas ' + exigidas.length + ' provas no PR #' + achado.numero + ': publica sem rodar de novo');
    return { reaproveita: true, pr: achado, linhas };
  }
  const algumIgual = prs.some(p => p.headTree && p.headTree === main.tree);
  linhas.push('CAMINHO: roda tudo. ' + (algumIgual
    ? 'O tree confere, mas falta evidencia valida de pelo menos uma prova (acima)'
    : 'O tree da main difere do da cabeca do PR (o ramo nao estava em dia ou o merge trouxe outra coisa)'));
  return { reaproveita: false, pr: null, linhas };
}

/* Pura. O check que conta, de um nome: descarta os pulados e fica com o mais novo
 * (pelo started_at) dos restantes; null se nao sobrar nenhum. Sem data e nao terminado
 * conta como o mais novo (como no merge_seguro); empate no mesmo segundo decide pelo id. */
function maisNovoQueConta(checks, nome) {
  const t = c => {
    const v = Date.parse(c.started_at || c.completed_at || '');
    if (isFinite(v)) return v;
    return c.status === 'completed' ? 0 : Infinity;
  };
  const r = checks.filter(c => c.name === nome && !(c.status === 'completed' && c.conclusion === 'skipped'))
    .sort((a, b) => (t(b) - t(a)) || ((Number(b.id) || 0) - (Number(a.id) || 0)));
  return r[0] || null;
}

const agora = () => (process.env.AGORA_ARVORE ? Date.parse(process.env.AGORA_ARVORE) : Date.now());

function gh(args) {
  const [bin, pre] = /\.js$/.test(GH) ? [process.execPath, [GH]] : [GH, []];
  return execFileSync(bin, pre.concat(args), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}
const api = caminho => JSON.parse(gh(['api', caminho]));

/* Le a API e monta a entrada de decidir(). Qualquer erro sobe: quem chama roda tudo. */
function leDaApi(repo, sha) {
  const commit = api('repos/' + repo + '/commits/' + sha);
  const main = { sha, tree: commit.commit && commit.commit.tree && commit.commit.tree.sha };
  const lista = api('repos/' + repo + '/commits/' + sha + '/pulls');
  const rodadas = {};
  const daRodada = id => {
    if (!rodadas[id]) {
      const r = api('repos/' + repo + '/actions/runs/' + id);
      const arts = api('repos/' + repo + '/actions/runs/' + id + '/artifacts?per_page=100').artifacts || [];
      rodadas[id] = {
        workflow: r.path, evento: r.event, repo: r.repository && r.repository.full_name,
        // "Re-run all jobs" pode guardar o mesmo artefato de novo: o mesmo tree conta uma vez
        arvores: Array.from(new Set(arts.filter(a => !a.expired && String(a.name).indexOf(PREFIXO_ARTEFATO) === 0)
          .map(a => a.name.slice(PREFIXO_ARTEFATO.length))))
      };
    }
    return rodadas[id];
  };
  const prs = lista.filter(p => p.merged_at && p.base && p.base.ref === 'main').map(p => {
    const headSha = p.head.sha;
    const cabeca = api('repos/' + repo + '/commits/' + headSha);
    const provas = {};
    EXIGIDAS.forEach(nome => {
      const checks = api('repos/' + repo + '/commits/' + headSha + '/check-runs?check_name=' + nome + '&filter=latest');
      const run = maisNovoQueConta(checks.check_runs || [], nome);
      if (!run) { provas[nome] = null; return; }
      const quando = Date.parse(run.completed_at || run.started_at || '');
      const ev = { conclusao: run.status === 'completed' ? String(run.conclusion) : run.status, app: run.app && run.app.slug,
        idadeDias: isFinite(quando) ? (agora() - quando) / 86400000 : NaN };
      if (ev.conclusao === 'success' && ev.app === 'github-actions') {
        // no Actions, o id do check e o id do job; o job diz a rodada
        const job = api('repos/' + repo + '/actions/jobs/' + run.id);
        Object.assign(ev, daRodada(job.run_id));
      }
      provas[nome] = ev;
    });
    return { numero: p.number, headSha, headTree: cabeca.commit && cabeca.commit.tree && cabeca.commit.tree.sha, provas };
  });
  return { main, prs };
}

function principal(argv) {
  const sha = argv[0];
  const repo = process.env.GITHUB_REPOSITORY || process.env.REPO_MERGE_SEGURO || 'romulorod1/apoio-educacional';
  if (!/^[0-9a-f]{40}$/.test(sha || '')) { console.log('uso: node _teste/arvore_da_main.js <sha completo>'); return 2; }
  let r;
  try {
    const d = leDaApi(repo, sha);
    r = decidir(d.main, d.prs, { repo });
  } catch (e) {
    r = { reaproveita: false, pr: null, linhas: ['nao consegui consultar a API (' + String(e.stderr || e.message).split('\n')[0] + '). CAMINHO: roda tudo'] };
  }
  r.linhas.forEach(l => console.log('nivel 3: ' + l));
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, 'reaproveita=' + (r.reaproveita ? 'sim' : 'nao') + '\n' +
      'pr=' + (r.pr ? r.pr.numero : '') + '\n');
  }
  return 0;
}

if (require.main === module) process.exit(principal(process.argv.slice(2)));
module.exports = { decidir, defeitoDaEvidencia, maisNovoQueConta, leDaApi, principal, EXIGIDAS, PREFIXO_ARTEFATO, IDADE_MAXIMA_DIAS };
