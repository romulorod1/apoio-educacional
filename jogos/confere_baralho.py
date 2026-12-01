"""Confere um baralho no formato 1 (design\\jogos\\FORMATO_DO_BARALHO.md).
python -X utf8 jogos/confere_baralho.py <baralho.json> [<outro.json> ...]
Sai com código 1 se achar qualquer defeito. Imprime um resumo por baralho.

É o conferidor de referência (design\\jogos\\ferramentas\\confere_baralho.py,
30/11/2026), com a conferência separada da leitura do arquivo
(conferir_dado), para o publicador (publicar_baralhos.py) e a prova
(_teste/testa_jogos.js, que roda este e o jogos.js nos mesmos baralhos e
compara as mensagens) usarem a mesma função. As regras são as mesmas, palavra
por palavra. Com --json, imprime {arquivo: {erros, avisos}} e não o resumo."""
import json, re, sys
from fractions import Fraction

TIPOS = {'alternativas', 'numero', 'vf', 'pares', 'aberta'}
NIVEIS = {'base', 'regular', 'aprofundamento'}
ORIGENS = {'lista', 'livro', 'mao', 'ia', 'modelo'}
TRAVESSAO = re.compile('[\u2013\u2014]')
assert TRAVESSAO.search('a \u2014 b') and TRAVESSAO.search('a \u2013 b')  # controle positivo


def valor(txt):
    """Número ou fração em texto para Fraction; None se não for número."""
    if isinstance(txt, bool):
        return None
    if isinstance(txt, (int, float)):
        return Fraction(str(txt))
    s = str(txt).strip().replace(',', '.').replace(' ', '')
    m = re.fullmatch(r'(-?\d+(?:\.\d+)?)(?:/(\d+))?', s)
    if not m:
        return None
    if m.group(2):
        if int(m.group(2)) == 0:
            return None
        return Fraction(Fraction(m.group(1)), int(m.group(2)))
    return Fraction(m.group(1))


def calcula(expr):
    """Avalia uma conta só com números, + - * / e parênteses, em frações exatas."""
    if not re.fullmatch(r'[\d\s+\-*/().,]+', expr):
        raise ValueError('caractere não permitido na conta: ' + expr)
    py = re.sub(r'(\d+(?:[.,]\d+)?)', lambda m: 'F("%s")' % m.group(1).replace(',', '.'), expr)
    return eval(py, {'__builtins__': {}}, {'F': Fraction})


def textos(obj):
    if isinstance(obj, str):
        yield obj
    elif isinstance(obj, dict):
        for v in obj.values():
            yield from textos(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from textos(v)


def ano_num(ano):
    m = re.search(r'(\d+)', ano or '')
    n = int(m.group(1)) if m else 99
    return n + 9 if 'EM' in (ano or '') or 'médio' in (ano or '') else n


def conferir_dado(d):
    """A conferência de um baralho já lido. Devolve (erros, avisos, titulo, n_cartas, tipos)."""
    erros, avisos = [], []
    b, cartas = d.get('baralho', {}), d.get('cartas', [])
    for k in ('id', 'titulo', 'materia', 'ano', 'nivel', 'assuntos'):
        if not b.get(k):
            erros.append('baralho sem ' + k)
    for t in textos(d):
        if TRAVESSAO.search(t):
            erros.append('travessão em: ' + t[:60])
    nome = (b.get('para') or '').strip()
    ids, abertas, tipos = set(), 0, {}
    for c in cartas:
        cid = c.get('id', '?')
        if cid in ids:
            erros.append(cid + ': id repetido')
        ids.add(cid)
        for k in ('id', 'assunto', 'nivel', 'tipo', 'comando', 'explicacao', 'premio', 'origem', 'estado'):
            if c.get(k) in (None, ''):
                erros.append(cid + ': falta ' + k)
        tp = c.get('tipo')
        tipos[tp] = tipos.get(tp, 0) + 1
        if tp not in TIPOS:
            erros.append(cid + ': tipo desconhecido ' + str(tp)); continue
        if c.get('nivel') not in NIVEIS:
            erros.append(cid + ': nível inválido')
        if c.get('origem') not in ORIGENS:
            erros.append(cid + ': origem inválida')
        if c.get('assunto') not in b.get('assuntos', []):
            erros.append(cid + ': assunto fora da lista do baralho: ' + str(c.get('assunto')))
        if c.get('premio') not in (1, 2, 3):
            erros.append(cid + ': prêmio fora de 1 a 3')
        if c.get('premio') == 3 and c.get('nivel') != 'aprofundamento':
            avisos.append(cid + ': prêmio 3 sem ser aprofundamento')
        if c.get('estado') != 'para_conferir':
            erros.append(cid + ': carta nasce para_conferir')
        if nome and any(nome.lower() in t.lower() for t in textos(c)):
            erros.append(cid + ': nome do aluno dentro da carta')
        fig = c.get('figura')
        if fig:
            if fig.get('tipo') == 'relogio':
                if not (1 <= int(fig.get('h', 0)) <= 12 and 0 <= int(fig.get('m', -1)) <= 59):
                    erros.append(cid + ': relógio com hora inválida')
            elif fig.get('tipo') == 'termometro':
                if not isinstance(fig.get('graus'), (int, float)):
                    erros.append(cid + ': termômetro sem graus')
                elif not (-50 <= fig.get('graus') <= 150):
                    erros.append(cid + ': termômetro fora de -50 a 150 °C')
            else:
                erros.append(cid + ': figura desconhecida ' + str(fig.get('tipo')))
        if tp == 'alternativas':
            alts = c.get('alternativas') or []
            if not 3 <= len(alts) <= 4:
                erros.append(cid + ': precisa de 3 ou 4 alternativas')
            if not isinstance(c.get('certa'), int) or not 0 <= c.get('certa', -1) < len(alts):
                erros.append(cid + ': certa fora da lista')
            if len(set(a.strip().lower() for a in alts)) != len(alts):
                erros.append(cid + ': alternativas repetidas')
            vals = [valor(a) for a in alts]
            nums = [v for v in vals if v is not None]
            if len(nums) != len(set(nums)):
                erros.append(cid + ': duas alternativas com o mesmo valor')
        elif tp == 'numero':
            r = valor(c.get('resposta'))
            if r is None:
                erros.append(cid + ': resposta não é número'); continue
            if c.get('conta'):
                try:
                    v = calcula(c['conta'])
                    if v != r:
                        erros.append('%s: conta %s dá %s, resposta diz %s' % (cid, c['conta'], v, c['resposta']))
                except Exception as e:
                    erros.append(cid + ': conta ilegível: ' + str(e))
            else:
                avisos.append(cid + ': número sem conta (conferir à mão)')
            if r < 0 and ano_num(b.get('ano')) < 7:
                erros.append(cid + ': resultado negativo antes do 7º ano')
            for a in c.get('aceita', []):
                if valor(a) is None:
                    erros.append(cid + ': aceita com valor ilegível ' + str(a))
        elif tp == 'vf':
            if not isinstance(c.get('resposta'), bool):
                erros.append(cid + ': vf sem resposta true ou false')
        elif tp == 'pares':
            ps = c.get('pares') or []
            if not 3 <= len(ps) <= 6 or any(len(p) != 2 for p in ps):
                erros.append(cid + ': pares precisa de 3 a 6 pares de dois')
            tudo = [str(x).strip().lower() for p in ps for x in p]
            if len(tudo) != len(set(tudo)):
                erros.append(cid + ': texto repetido nos pares')
        elif tp == 'aberta':
            abertas += 1
            if not c.get('resposta_esperada'):
                erros.append(cid + ': aberta sem resposta_esperada')
    if cartas and abertas * 5 > len(cartas):
        erros.append('abertas demais: %d de %d' % (abertas, len(cartas)))
    if not cartas:
        erros.append('baralho sem cartas')
    return erros, avisos, b.get('titulo', ''), len(cartas), tipos


def confere(caminho):
    d = json.load(open(caminho, encoding='utf-8'))
    erros, avisos, titulo, n, tipos = conferir_dado(d)
    print('%s: %d cartas %s' % (titulo or caminho, n, dict(sorted(tipos.items(), key=lambda x: str(x[0])))))
    for a in avisos:
        print('  aviso:', a)
    for e in erros:
        print('  ERRO:', e)
    return len(erros)


if __name__ == '__main__':
    if sys.argv[1:2] == ['--json']:
        saida = {}
        for p in sys.argv[2:]:
            try:
                erros, avisos = conferir_dado(json.load(open(p, encoding='utf-8')))[:2]
                saida[p] = {'erros': erros, 'avisos': avisos}
            except Exception as e:  # o baralho que derruba o conferidor: a prova o separa
                saida[p] = {'quebrou': '%s: %s' % (type(e).__name__, e)}
        print(json.dumps(saida, ensure_ascii=False))
        sys.exit(0)
    total = sum(confere(p) for p in sys.argv[1:])
    print('erros:', total)
    sys.exit(1 if total else 0)
