"""medir_missao.py: indicadores de uma missao a partir dos registros locais do Claude Code.

Le o registro da sessao (<sessao>.jsonl) e o dos subagentes (<sessao>/subagents/agent-*.jsonl
com o .meta.json ao lado), so na janela de tempo pedida, e imprime uma linha por agente.
So conta; nao le nem copia o texto dos prompts (fora a descricao curta do subagente, que
ja e um rotulo). Nada sai da maquina.

  python -X utf8 medir_missao.py <pasta-ou-jsonl-da-sessao> --desde 2026-12-11T01:16 --ate 2026-12-11T11:57 [--json saida.json]

Horarios em UTC (o registro grava em UTC). Cada classe de token e separada e NUNCA somada
com outra:
  chamadas        respostas do modelo (deduplicadas pelo id da mensagem: o registro repete a
                  mesma resposta uma vez por bloco de conteudo)
  ctx_ini/max/fim tamanho do contexto de uma chamada (entrada + cache lido + cache criado),
                  na primeira, na maior e na ultima
  ent_nova        tokens de entrada sem cache, somados nas chamadas
  cache_lido      tokens lidos do cache, somados (o contexto relido a cada chamada)
  cache_criado    tokens escritos no cache, somados
  saida           tokens de saida, somados (inclui o raciocinio)
  dur_min         do primeiro ao ultimo registro do agente (tempo de parede dele, nao da missao)
O custo faturavel nao sai daqui: depende do preco de cada modelo e de cada classe.
"""
import argparse, collections, glob, json, os, sys
from datetime import datetime


def ts(s):
    try:
        return datetime.fromisoformat(s.replace('Z', '+00:00'))
    except Exception:
        return None


def perfil(arquivo, desde, ate):
    vistos = set()
    vistos_ferr = set()   # o registro repete o mesmo bloco de ferramenta em mais de uma linha
    p = collections.Counter()
    ferr = collections.Counter()
    editados = set()
    ctxs = []
    modelos = collections.Counter()
    t0 = t1 = None
    with open(arquivo, encoding='utf-8', errors='replace') as f:
        for linha in f:
            if '"timestamp"' not in linha:
                continue   # linha sem carimbo nao entra na janela
            try:
                d = json.loads(linha)
            except Exception:
                continue
            t = ts(d.get('timestamp', ''))
            if t is None or (desde and t < desde) or (ate and t > ate):
                continue
            t0 = t0 or t
            t1 = t
            m = d.get('message') or {}
            c = m.get('content')
            if isinstance(c, list):
                for b in c:
                    if isinstance(b, dict) and b.get('type') == 'tool_use' and b.get('id') not in vistos_ferr:
                        vistos_ferr.add(b.get('id'))
                        nome = b.get('name') or '?'
                        ferr[nome] += 1
                        if nome in ('Edit', 'Write'):
                            editados.add((b.get('input') or {}).get('file_path', ''))
            u = m.get('usage')
            mid = m.get('id')
            if m.get('role') == 'assistant' and u and mid and mid not in vistos:
                vistos.add(mid)
                modelos[m.get('model', '?')] += 1
                ent = u.get('input_tokens', 0) or 0
                cl = u.get('cache_read_input_tokens', 0) or 0
                cc = u.get('cache_creation_input_tokens', 0) or 0
                p['ent_nova'] += ent
                p['cache_lido'] += cl
                p['cache_criado'] += cc
                p['saida'] += u.get('output_tokens', 0) or 0
                ctxs.append(ent + cl + cc)
    if not vistos:
        return None
    return {
        'chamadas': len(vistos), 'modelo': modelos.most_common(1)[0][0],
        'ctx_ini': ctxs[0], 'ctx_max': max(ctxs), 'ctx_fim': ctxs[-1],
        'ent_nova': p['ent_nova'], 'cache_lido': p['cache_lido'], 'cache_criado': p['cache_criado'], 'saida': p['saida'],
        'dur_min': round((t1 - t0).total_seconds() / 60, 1), 'inicio': t0.isoformat()[:16], 'fim': t1.isoformat()[:16],
        'leituras': ferr.get('Read', 0), 'edicoes': ferr.get('Edit', 0), 'escritas': ferr.get('Write', 0),
        'comandos': ferr.get('Bash', 0) + ferr.get('PowerShell', 0), 'arquivos_editados': len(editados - {''}),
        'subagentes_lancados': ferr.get('Agent', 0),
    }


def principal():
    ap = argparse.ArgumentParser()
    ap.add_argument('sessao')
    ap.add_argument('--desde')
    ap.add_argument('--ate')
    ap.add_argument('--json')
    a = ap.parse_args()
    desde = ts(a.desde + ('' if a.desde and a.desde.endswith('Z') else 'Z')) if a.desde else None
    ate = ts(a.ate + ('' if a.ate and a.ate.endswith('Z') else 'Z')) if a.ate else None
    base = a.sessao[:-6] if a.sessao.endswith('.jsonl') else a.sessao.rstrip('/\\')
    linhas = []
    if os.path.exists(base + '.jsonl'):
        r = perfil(base + '.jsonl', desde, ate)
        if r:
            linhas.append(dict(r, agente='(sessao principal)', tipo='orquestradora'))
    for arq in sorted(glob.glob(os.path.join(base, 'subagents', 'agent-*.jsonl'))):
        meta = {}
        try:
            meta = json.load(open(arq[:-6] + '.meta.json', encoding='utf-8'))
        except Exception:
            pass
        r = perfil(arq, desde, ate)
        if r:
            linhas.append(dict(r, agente=meta.get('description', os.path.basename(arq))[:60], tipo=meta.get('agentType', '?'),
                               modelo_pedido=meta.get('model', '')))
    linhas.sort(key=lambda x: x['inicio'])
    cols = ['agente', 'modelo', 'chamadas', 'dur_min', 'ctx_ini', 'ctx_max', 'ctx_fim', 'ent_nova', 'cache_lido',
            'cache_criado', 'saida', 'leituras', 'edicoes', 'escritas', 'comandos', 'arquivos_editados']
    print('| ' + ' | '.join(cols) + ' |')
    print('|' + '---|' * len(cols))
    for l in linhas:
        print('| ' + ' | '.join(str(l.get(c, '')) for c in cols) + ' |')
    tot = collections.Counter()
    for l in linhas:
        for c in ('chamadas', 'ent_nova', 'cache_lido', 'cache_criado', 'saida', 'edicoes', 'escritas', 'leituras', 'comandos'):
            tot[c] += l[c]
    print('\nagentes: %d; somas por classe (nao some classes entre si): %s' % (len(linhas), dict(tot)))
    if a.json:
        json.dump(linhas, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return 0


if __name__ == '__main__':
    sys.exit(principal())
