"""tempos_do_ci.py: tempos reais do CI de um ramo (ou da main), por rodada, job e passo.

  python -X utf8 tempos_do_ci.py <ramo> [quantas rodadas]

Mostra, para cada rodada do portao e do publica-cloudflare: o evento, o commit, a duracao,
e para cada job a fila (desde o inicio da rodada), a duracao e os passos de 30 s ou mais.
E a fonte do caminho critico de CI no relatorio da missao (quanto a bateria, a main e a
publicacao levaram). So le, pelo gh api. Fila negativa quer dizer job de uma reexecucao.
"""
import json, subprocess, sys
from datetime import datetime

R = 'romulorod1/apoio-educacional'
def gh(*a):
    return json.loads(subprocess.check_output(['gh', 'api', *a], text=True, encoding='utf-8'))
def t(s):
    return datetime.fromisoformat(s.replace('Z', '+00:00')) if s else None
def mins(a, b):
    return round((t(b) - t(a)).total_seconds() / 60, 1) if a and b else None

ramo = sys.argv[1]; lim = int(sys.argv[2]) if len(sys.argv) > 2 else 10
runs = gh(f'repos/{R}/actions/runs?branch={ramo}&per_page={lim}')['workflow_runs']
for r in runs:
    print(f"RUN {r['id']} {r['name']} ev={r['event']} sha={r['head_sha'][:7]} {r['status']}/{r['conclusion']} "
          f"criado={r['created_at'][11:16]} total={mins(r['run_started_at'], r['updated_at'])}min")
    if r['name'] not in ('portao', 'publica-cloudflare'):
        continue
    jobs = gh(f"repos/{R}/actions/runs/{r['id']}/jobs?per_page=100&filter=all")['jobs']
    for j in jobs:
        passos = {s['name']: mins(s['started_at'], s['completed_at']) for s in j.get('steps', [])}
        pesados = {k: v for k, v in passos.items() if v and v >= 0.5}
        print(f"   {j['name'][:48]:48} {str(j['conclusion']):9} fila={mins(r['run_started_at'], j['started_at'])} "
              f"dur={mins(j['started_at'], j['completed_at'])} {pesados}")
