"""O publicador dos baralhos de jogo para a conta da Nathália (módulo de jogos, J1).

Lê baralhos no formato 1 (design\\jogos\\FORMATO_DO_BARALHO.md), confere cada
um com o conferidor (jogos/confere_baralho.py) e com o que o aplicativo exige a
mais (formato 1, id que serve de nome de documento, tamanho que cabe num
documento), e, SÓ com --publicar, grava cada um como o REGISTRO DE AJUSTE que o
aplicativo mesmo gravaria: o documento

    usuarios/<uid>/registros/ajuste:jogo:baralho:<id>

com { id, tipo: 'ajuste', atualizadoEm, aparelho, esquema: 1, app, dados } e
o carimbo do servidor em `servidorEm` (REQUEST_TIME, posto pelo próprio
commit), exatamente como o nuvem.js escreve um registro (documentoDoRegistro e
gravacaoCarimbada). É pelo `servidorEm` que o recebimento dos aparelhos dela
(receberRegistros) acha o documento: sem ele o tablet nunca o veria. O `dados`
vai codificado como o valorFirestore do nuvem.js: lista que contém lista (os
`pares` das cartas) vira o mapa {__json: texto}, que o aplicativo desfaz ao ler.

    python -X utf8 jogos/publicar_baralhos.py <baralho.json | pasta> [...]
        --uid-arquivo <%USERPROFILE%\\.secrets\\nath-uid.txt> --conta <e-mail do dono>
        --gcloud <caminho absoluto do gcloud> [--gcloud-config <%USERPROFILE%\\.gcloud-nath>]
        [--ensaio | --publicar]

Um arquivo pode ter um baralho ou uma lista de baralhos; uma pasta vale pelos
.json de dentro dela (sem subpastas).

A VERSÃO DO REGISTRO. O aplicativo não guarda número de versão: quem ordena é o
carimbo do servidor, que é novo a cada gravação. Para a gravação nunca cobrir
calada uma que aconteceu depois da leitura (outra publicação, ou o baralho
importado no tablet que subiu no meio), cada escrita leva a PRECONDIÇÃO do que
foi lido: o `updateTime` do documento lido (que é dele, do servidor, e muda a
cada gravação, mesmo no mesmo segundo), ou "não existe" quando não havia
documento. Se outro escreveu entre a leitura e o commit, o commit inteiro é
recusado e nada é gravado; rodar de novo relê. A hora (`atualizadoEm`) é só
informação, com milissegundos, como o aplicativo a escreve.

O que NÃO muda: republicar NÃO toca a aprovação dela (jogo:aprovacao:<id>):
o script NUNCA escreve outra chave. A carta que mudou de conteúdo volta a
"para conferir" no aplicativo, pelo hash guardado na aprovação; as outras
continuam aprovadas. O baralho igual ao que está na nuvem não é regravado.

Travas (cada uma recusa a publicação inteira, com o motivo):
  - o conferidor e as exigências do aplicativo, em TODOS os baralhos, antes de
    qualquer leitura na nuvem: um baralho com erro recusa todos;
  - o mesmo id em dois baralhos;
  - lista fechada de caminhos (fullmatch), conferida em Firestore.commit ANTES
    de qualquer pedido: só usuarios/<uid>/registros/ajuste:jogo:baralho:<id>;
  - um commit só, atômico (até 500 escritas e 10 MiB);
  - a conta: a credencial é a conta Google do dono, numa configuração do gcloud
    SÓ DELE (CLOUDSDK_CONFIG=%USERPROFILE%\\.gcloud-nath), com as variáveis que
    trocariam a conta fora do ambiente; a conta ativa e o e-mail do token têm de
    ser a --conta; nunca a credencial padrão (ADC), que nesta máquina é a da
    Köli. O uid da dona vem de %USERPROFILE%\\.secrets\\ (--uid-arquivo). Nada
    disso entra no repositório.
Contra o emulador, SÓ com --emulador e FIRESTORE_EMULATOR_HOST juntos: o token
é "owner", o uid vem em --uid e toda linha de resultado começa com "EMULADOR:".
A CONTA REAL DELA NUNCA ENTRA EM TESTE.
"""
import argparse
import datetime
import json
import math
import os
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
if AQUI not in sys.path:
    sys.path.insert(0, AQUI)
from confere_baralho import conferir_dado  # noqa: E402

PROJETO = 'nw-apoio-educacional'
FORMATO = 1
PREFIXO = 'ajuste:jogo:baralho:'
ID_DE_BARALHO = re.compile(r'[A-Za-z0-9][A-Za-z0-9_-]{0,119}')   # o mesmo do jogos.js (ID_DE_BARALHO), sempre com fullmatch
CAMINHO_PERMITIDO = re.compile(r'usuarios/[A-Za-z0-9]{1,128}/registros/ajuste:jogo:baralho:[A-Za-z0-9][A-Za-z0-9_-]{0,119}')   # sempre com fullmatch
TETO_DO_BARALHO = 800 * 1024    # o mesmo do jogos.js (TETO_DO_BARALHO), medido no JSON compacto
MAX_ESCRITAS = 500
MAX_BYTES_DO_LOTE = 10 * 1024 * 1024
APARELHO = 'publicador'          # nunca é o id de um aparelho dela: o recebimento não toma por eco
APP = 'publicador-jogos'
INTEIRO_SEGURO = 9007199254740991


class Recusa(Exception):
    pass


class SemResposta(Recusa):
    pass


# ------------------------------------------------------------------ o Firestore, codificado como o nuvem.js

def para_valor(v):
    """O valorFirestore do nuvem.js: inteiro (também o float sem fração) vira
    integerValue; lista que contém lista vira {__json: texto}; o resto como é."""
    if v is None:
        return {'nullValue': None}
    if isinstance(v, bool):
        return {'booleanValue': v}
    if isinstance(v, (int, float)):
        if isinstance(v, float) and not math.isfinite(v):
            return {'nullValue': None}
        if (isinstance(v, int) or v.is_integer()) and abs(v) < INTEIRO_SEGURO:
            return {'integerValue': str(int(v))}
        return {'doubleValue': float(v)}
    if isinstance(v, str):
        return {'stringValue': v}
    if isinstance(v, (list, tuple)):
        if any(isinstance(x, (list, tuple)) for x in v):
            return {'mapValue': {'fields': {'__json': {'stringValue': json.dumps(v, ensure_ascii=False, separators=(',', ':'))}}}}
        return {'arrayValue': {'values': [para_valor(x) for x in v]}}
    if isinstance(v, dict):
        return {'mapValue': {'fields': {k: para_valor(x) for k, x in v.items()}}}
    raise TypeError('valor que o Firestore não guarda: %r' % (v,))


def de_valor(v):
    """O valorDoFirestore do nuvem.js, com o {__json: texto} desfeito."""
    if 'nullValue' in v:
        return None
    if 'booleanValue' in v:
        return v['booleanValue']
    if 'integerValue' in v:
        return int(v['integerValue'])
    if 'doubleValue' in v:
        return float(v['doubleValue'])
    if 'stringValue' in v:
        return v['stringValue']
    if 'timestampValue' in v:
        return v['timestampValue']
    if 'arrayValue' in v:
        return [de_valor(x) for x in v['arrayValue'].get('values') or []]
    if 'mapValue' in v:
        campos = v['mapValue'].get('fields') or {}
        if list(campos.keys()) == ['__json'] and 'stringValue' in campos['__json']:
            try:
                return json.loads(campos['__json']['stringValue'])
            except ValueError:
                return None
        return {k: de_valor(x) for k, x in campos.items()}
    return None


def canonico(v):
    """O texto canônico de um dado (chaves em ordem; o float sem fração como
    inteiro, como o aplicativo o lê de volta), para saber se mudou."""
    def norm(x):
        if isinstance(x, bool) or x is None or isinstance(x, str):
            return x
        if isinstance(x, float) and x.is_integer() and abs(x) < INTEIRO_SEGURO:
            return int(x)
        if isinstance(x, (list, tuple)):
            return [norm(y) for y in x]
        if isinstance(x, dict):
            return {k: norm(y) for k, y in x.items()}
        return x
    return json.dumps(norm(v), ensure_ascii=False, sort_keys=True, separators=(',', ':'))


class Firestore:
    """Leitura de documento (com o updateTime) e commit atômico, pela API REST v1."""

    def __init__(self, projeto, token, emulador=None):
        self.raiz = ('http://%s' % emulador) if emulador else 'https://firestore.googleapis.com'
        self.banco = 'projects/%s/databases/(default)' % projeto
        self.url = '%s/v1/%s/documents' % (self.raiz, self.banco)
        self.token = token
        self.commits = 0
        self.escritas = 0

    def _pedir(self, metodo, url, corpo=None):
        dados = json.dumps(corpo).encode('utf-8') if corpo is not None else None
        req = urllib.request.Request(url, data=dados, method=metodo, headers={
            'Authorization': 'Bearer ' + self.token, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.status, json.loads(r.read().decode('utf-8') or '{}')
        except urllib.error.HTTPError as e:
            return e.code, {'erro': e.read().decode('utf-8', 'replace')[:600]}
        except (urllib.error.URLError, TimeoutError, ConnectionError, OSError, ValueError) as e:
            raise SemResposta('o Firestore não respondeu (%s: %s)' % (type(e).__name__, str(e)[:200]))

    def ler(self, caminho):
        """(campos, updateTime) do documento, ou (None, None) se não existe."""
        st, corpo = self._pedir('GET', '%s/%s' % (self.url, urllib.parse.quote(caminho, safe='/:')))
        if st == 404:
            return None, None
        if st != 200:
            raise Recusa('não consegui ler %s (HTTP %d): %s' % (caminho, st, corpo.get('erro', '')))
        return {k: de_valor(v) for k, v in (corpo.get('fields') or {}).items()}, corpo.get('updateTime')

    def commit(self, escritas):
        """Um commit só. `escritas`: [{caminho, campos, updateTime | None}]. A
        lista fechada de caminhos é conferida AQUI, antes de qualquer pedido."""
        for e in escritas:
            if not CAMINHO_PERMITIDO.fullmatch(e['caminho']):
                raise Recusa('caminho fora da lista fechada do publicador: %s' % e['caminho'])
        corpo = {'writes': []}
        for e in escritas:
            w = {'update': {'name': '%s/documents/%s' % (self.banco, e['caminho']),
                            'fields': {k: para_valor(v) for k, v in e['campos'].items() if v is not None}},
                 'updateTransforms': [{'fieldPath': 'servidorEm', 'setToServerValue': 'REQUEST_TIME'}]}
            # a precondição do que foi lido: o updateTime do servidor, ou "não existe"
            w['currentDocument'] = {'updateTime': e['updateTime']} if e.get('updateTime') else {'exists': False}
            corpo['writes'].append(w)
        tamanho = len(json.dumps(corpo).encode('utf-8'))
        if len(escritas) > MAX_ESCRITAS or tamanho > MAX_BYTES_DO_LOTE:
            raise Recusa('o lote não cabe num commit só (%d escritas, %d bytes); nada foi gravado' % (len(escritas), tamanho))
        self.commits += 1
        self.escritas = len(escritas)
        try:
            st, resposta = self._pedir('POST', '%s/v1/%s/documents:commit' % (self.raiz, self.banco), corpo)
        except SemResposta as e:
            raise SemResposta(str(e) + '. O commit pode ter chegado ou não: rode de novo com --ensaio para ver o que está na nuvem')
        if st != 200:
            motivo = resposta.get('erro', '')
            if 'FAILED_PRECONDITION' in motivo or st == 409:
                raise Recusa('outra gravação mudou um destes baralhos depois da leitura; nada foi gravado. Rode de novo')
            raise Recusa('o commit falhou (HTTP %d), e nada foi gravado: %s' % (st, motivo))
        return resposta


# ------------------------------------------------------------------ a conta do dono (como o publicar_catalogo.py)

VARIAVEIS_QUE_TROCAM_A_CONTA = ('GOOGLE_APPLICATION_CREDENTIALS', 'CLOUDSDK_AUTH_CREDENTIAL_FILE_OVERRIDE',
                                'CLOUDSDK_AUTH_ACCESS_TOKEN_FILE', 'CLOUDSDK_CORE_ACCOUNT',
                                'CLOUDSDK_AUTH_IMPERSONATE_SERVICE_ACCOUNT', 'CLOUDSDK_ACTIVE_CONFIG_NAME')


def ambiente_do_gcloud(config):
    env = {k: v for k, v in os.environ.items() if k not in VARIAVEIS_QUE_TROCAM_A_CONTA}
    env['CLOUDSDK_CONFIG'] = config
    return env


def token_do_dono(gcloud, config, conta):
    if not config or not os.path.isdir(config):
        raise Recusa('falta a configuração do gcloud do dono (%s); faça o login nela antes' % config)
    if not gcloud or not os.path.isabs(gcloud) or not os.path.isfile(gcloud):
        raise Recusa('o gcloud tem de vir por caminho absoluto (--gcloud): %r' % gcloud)
    if not conta or '@' not in conta:
        raise Recusa('diga a conta esperada do dono (--conta), para conferir antes de gravar')
    env = ambiente_do_gcloud(config)
    r = subprocess.run([gcloud, 'config', 'get-value', 'account'], capture_output=True, text=True, env=env)
    ativa = (r.stdout or '').strip().splitlines()[-1].strip() if (r.stdout or '').strip() else ''
    if r.returncode != 0 or ativa.lower() != conta.lower():
        raise Recusa('a conta ativa da configuração do dono é %r, e não %r; nada foi pedido' % (ativa, conta))
    r = subprocess.run([gcloud, 'auth', 'print-access-token', conta], capture_output=True, text=True, env=env)
    if r.returncode != 0 or not r.stdout.strip():
        raise Recusa('o gcloud não deu o token do dono: %s' % (r.stderr or '').strip()[:300])
    return r.stdout.strip().splitlines()[-1].strip()


def email_do_token(token):
    req = urllib.request.Request('https://oauth2.googleapis.com/tokeninfo?access_token=' + urllib.parse.quote(token))
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return (json.loads(r.read().decode('utf-8')) or {}).get('email') or ''
    except (urllib.error.URLError, TimeoutError, ConnectionError, OSError, ValueError) as e:
        raise SemResposta('não consegui conferir de quem é o token (%s)' % type(e).__name__)


# ------------------------------------------------------------------ os baralhos

def id_bom(bid):
    return isinstance(bid, str) and bool(ID_DE_BARALHO.fullmatch(bid))


def mostra_id(v):
    """O id como a mensagem o mostra: o texto como está; o resto em JSON compacto (igual ao jogos.js)."""
    if isinstance(v, str):
        return v
    try:
        return json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    except (TypeError, ValueError):
        return '?'


def recusar_constante(nome):
    """NaN, Infinity e -Infinity não são JSON (o JSON.parse do aplicativo recusa): recusa aqui também."""
    raise ValueError('%s não é número de JSON' % nome)


def conferir_para_gravar(d):
    """O conferidor e o que o aplicativo exige a mais (jogos.js, conferirParaGravar)."""
    if not isinstance(d, dict):
        return ['o arquivo não é um baralho (falta o objeto com "baralho" e "cartas")']
    try:
        erros = list(conferir_dado(d)[0])
    except Exception as e:  # o conferidor de referência quebra em forma muito errada: é recusa
        erros = ['o conferidor não conseguiu ler o baralho (%s: %s)' % (type(e).__name__, e)]
    formato = d.get('formato')
    if isinstance(formato, bool) or formato != FORMATO:
        erros.insert(0, 'formato %s, e o aplicativo lê o formato 1' % ('ausente' if 'formato' not in d else mostra_id(formato)))
    b = d.get('baralho') if isinstance(d.get('baralho'), dict) else {}
    bid = b.get('id')
    # o id vira nome de documento: só TEXTO que casa com o padrão; número, lista ou
    # objeto é recusado aqui (o vazio já é "baralho sem id"), com a mesma mensagem do jogos.js
    if bid and not id_bom(bid):
        erros.append('id do baralho com caractere que não serve (use letras sem acento, números e hífen): ' + mostra_id(bid))
    # o id da carta vira chave da aprovação e do histórico: só texto
    for c in (d.get('cartas') if isinstance(d.get('cartas'), list) else []):
        if isinstance(c, dict) and 'id' in c and not isinstance(c['id'], str):
            erros.append('carta com id que não é texto: ' + mostra_id(c['id']))
    # o teto em unidades UTF-16, como o JSON.stringify(d).length do jogos.js
    tamanho = len(json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode('utf-16-le', 'surrogatepass')) // 2
    if tamanho > TETO_DO_BARALHO:
        erros.append('baralho grande demais para a nuvem (%d caracteres; o teto é %d)' % (tamanho, TETO_DO_BARALHO))
    return erros


def ler_baralhos(entradas):
    """[(origem, baralho)] dos arquivos e pastas dados, e as recusas de leitura."""
    arquivos, recusas = [], []
    for e in entradas:
        if os.path.isdir(e):
            arquivos += sorted(os.path.join(e, n) for n in os.listdir(e) if n.lower().endswith('.json') and os.path.isfile(os.path.join(e, n)))
        elif os.path.isfile(e):
            arquivos.append(e)
        else:
            recusas.append('%s: não existe' % e)
    baralhos = []
    for a in arquivos:
        try:
            with open(a, encoding='utf-8-sig') as f:
                dado = json.load(f, parse_constant=recusar_constante)
        except (OSError, ValueError) as ex:
            recusas.append('%s: não é um JSON legível (%s)' % (os.path.basename(a), type(ex).__name__))
            continue
        lista = dado if isinstance(dado, list) else [dado]
        for i, d in enumerate(lista):
            baralhos.append(('%s%s' % (os.path.basename(a), '' if len(lista) == 1 else ' [%d]' % (i + 1)), d))
    return baralhos, recusas


def agora_iso(agora=None):
    """A hora como o aplicativo a escreve (new Date().toISOString()): UTC, milissegundos, Z."""
    if agora:
        return agora
    t = datetime.datetime.now(datetime.timezone.utc)
    return t.strftime('%Y-%m-%dT%H:%M:%S.') + '%03dZ' % (t.microsecond // 1000)


def planejar(baralhos, fs, uid, agora):
    """O que mudaria na nuvem: [(id, situação, escrita | None)]. Só lê."""
    plano = []
    for origem, d in baralhos:
        bid = d['baralho']['id']
        caminho = 'usuarios/%s/registros/%s%s' % (uid, PREFIXO, bid)
        campos, update_time = fs.ler(caminho)
        if campos is not None and not campos.get('apagadoEm') and canonico(campos.get('dados')) == canonico(d):
            plano.append((bid, origem, 'igual', None))
            continue
        situacao = 'novo' if campos is None else ('volta (estava apagado)' if campos.get('apagadoEm') else 'muda')
        escrita = {'caminho': caminho, 'updateTime': update_time, 'campos': {
            'id': PREFIXO + bid, 'tipo': 'ajuste', 'atualizadoEm': agora, 'aparelho': APARELHO,
            'esquema': 1, 'app': APP, 'dados': d}}
        plano.append((bid, origem, situacao, escrita))
    return plano


def principal(argv=None):
    p = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    p.add_argument('baralhos', nargs='*', help='arquivos .json (um baralho ou uma lista) ou pastas com eles')
    p.add_argument('--projeto', default=PROJETO)
    p.add_argument('--uid-arquivo', help='o arquivo com o uid da dona, em %%USERPROFILE%%\\.secrets\\')
    p.add_argument('--conta', help='o e-mail da conta do dono, conferido na configuração e no token antes de gravar')
    p.add_argument('--gcloud', help='o gcloud, por caminho absoluto')
    p.add_argument('--gcloud-config', default=os.path.join(os.path.expanduser('~'), '.gcloud-nath'))
    p.add_argument('--emulador', action='store_true', help='contra o emulador (FIRESTORE_EMULATOR_HOST): o único modo das provas')
    p.add_argument('--uid', help='só com --emulador')
    p.add_argument('--agora', help='só com --emulador: a hora da gravação, fixa')
    p.add_argument('--ensaio', action='store_true', help='só lê: o que mudaria na nuvem (é o padrão)')
    p.add_argument('--publicar', action='store_true')
    a = p.parse_args(argv)
    host = os.environ.get('FIRESTORE_EMULATOR_HOST') or None
    marca = 'EMULADOR: ' if a.emulador else ''
    try:
        if a.emulador and not host:
            raise Recusa('--emulador sem FIRESTORE_EMULATOR_HOST: diga onde está o emulador')
        if host and not a.emulador:
            raise Recusa('FIRESTORE_EMULATOR_HOST está no ambiente sem --emulador; nada foi feito (para a produção, tire a variável)')
        if not a.emulador and (a.uid or a.agora):
            raise Recusa('--uid e --agora só valem com --emulador')
        if a.ensaio and a.publicar:
            raise Recusa('--ensaio só lê, e --publicar grava: escolha um')
        if not a.baralhos:
            raise Recusa('diga os baralhos: arquivos .json ou pastas')
        # 1. os baralhos, conferidos TODOS antes de qualquer pedido à nuvem
        baralhos, recusas = ler_baralhos(a.baralhos)
        vistos = {}
        for origem, d in baralhos:
            erros = conferir_para_gravar(d)
            bid = d.get('baralho', {}).get('id') if isinstance(d, dict) and isinstance(d.get('baralho'), dict) else None
            if not id_bom(bid):
                bid = None   # o id que não é texto já foi recusado acima, e nem serve de chave aqui
            if bid and bid in vistos:
                erros.append('o mesmo id (%s) em %s e %s' % (bid, vistos[bid], origem))
            if bid:
                vistos[bid] = origem
            recusas += ['%s: %s' % (origem, e) for e in erros]
        if not baralhos and not recusas:
            recusas.append('nenhum baralho nos caminhos dados')
        if recusas:
            print(marca + '# Baralhos recusados pelo conferidor (nada foi lido nem gravado na nuvem)')
            for r in recusas[:200]:
                print(marca + '- ' + r)
            print(marca + 'RECUSADO: %d motivo(s); nada foi gravado.' % len(recusas))
            return 2
        # 2. a dona e a credencial
        if a.uid:
            uid = a.uid
        else:
            if not a.uid_arquivo or not os.path.isfile(a.uid_arquivo):
                raise Recusa('falta o arquivo do uid da dona (--uid-arquivo)')
            with open(a.uid_arquivo, encoding='utf-8') as f:
                uid = f.read().strip()
        if not re.fullmatch(r'[A-Za-z0-9]{1,128}', uid or ''):
            raise Recusa('uid inválido')
        if a.emulador:
            token = 'owner'
        else:
            token = token_do_dono(a.gcloud, a.gcloud_config, a.conta)
            dono = email_do_token(token)
            if dono.lower() != (a.conta or '').lower():
                raise Recusa('o token é da conta %r, e não da %r; nada foi gravado' % (dono, a.conta))
        fs = Firestore(a.projeto, token, host if a.emulador else None)
        # 3. o que mudaria, lendo a nuvem; 4. só com --publicar, um commit
        plano = planejar(baralhos, fs, uid, agora_iso(a.agora))
        print(marca + '# Baralhos de jogo para a conta da dona' + (' (EMULADOR)' if a.emulador else ''))
        for bid, origem, situacao, _ in plano:
            n = len(dict(baralhos)[origem].get('cartas', []))
            print(marca + '- %s (%s, %d cartas): %s' % (bid, origem, n, situacao))
        escritas = [e for (_, _, _, e) in plano if e]
        if not escritas:
            print(marca + 'RELATÓRIO: nada mudaria; todos os baralhos já estão na nuvem iguais.')
            return 0
        if not a.publicar:
            print(marca + ('ENSAIO' if a.ensaio else 'RELATÓRIO') + ': %d baralho(s) mudariam; sem --publicar, nada foi gravado.' % len(escritas))
            return 0
        fs.commit(escritas)
        print(marca + 'PUBLICADO: %d baralho(s) em %d commit; %d igual(is) ficaram como estavam.' % (
            len(escritas), fs.commits, len(plano) - len(escritas)))
        return 0
    except Recusa as e:
        print(marca + 'RECUSADO: %s' % e)
        return 2


if __name__ == '__main__':
    sys.exit(principal())
