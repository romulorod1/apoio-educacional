# -*- coding: utf-8 -*-
"""Gera a ficha de 1 minuto do playtest da Trilha de Cartas (uma página A4).

Uso:  python -X utf8 gerar_ficha.py [pasta_de_saida] [pasta_extra]
Sai:  Trilha de Cartas - ficha de 1 minuto.pdf  e  ficha-de-1-minuto.png (conferência).
Sem navegador: reportlab desenha o PDF e o PyMuPDF tira o PNG. A fonte é a Segoe UI
do Windows (sem serifa, corpo em Regular); sem ela, cai na Helvetica.
A trava do fim falha se houver travessão ou se o texto extraído perder acento.
"""
import os
import sys

from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

AQUI = os.path.dirname(os.path.abspath(__file__))
SAIDA = sys.argv[1] if len(sys.argv) > 1 else AQUI
EXTRA = sys.argv[2] if len(sys.argv) > 2 else None
NOME_PDF = 'Trilha de Cartas - ficha de 1 minuto.pdf'
NOME_PNG = 'ficha-de-1-minuto.png'

TINTA = (0.17, 0.13, 0.10)
CINZA = (0.36, 0.33, 0.30)
LINHA = (0.62, 0.57, 0.52)
FAIXA = (0.965, 0.945, 0.915)
CORAL = (0.80, 0.33, 0.20)


def fontes():
    pasta = r'C:\Windows\Fonts'
    try:
        pdfmetrics.registerFont(TTFont('Corpo', os.path.join(pasta, 'segoeui.ttf')))
        pdfmetrics.registerFont(TTFont('Forte', os.path.join(pasta, 'segoeuib.ttf')))
        return 'Corpo', 'Forte'
    except Exception:
        return 'Helvetica', 'Helvetica-Bold'


CABECALHO = [
    ('Ano escolar', ['____']),
    ('Quem jogou', ['aluno e professora', 'dois alunos', 'aluno sozinho']),
    ('Partida', ['curta', 'média', 'longa']),
    ('Visual', ['colorido', 'do meio', 'sóbrio']),
    ('Já conhecia o jogo', ['sim', 'não']),
]

# (o que observar, três respostas para marcar uma)
ITENS = [
    ('Interesse ao ver o jogo', ['pediu para jogar', 'topou quando ofereci', 'não se interessou']),
    ('Entender as regras', ['jogou logo', 'uma explicação bastou', 'expliquei muito']),
    ('Achar o personagem dele', ['sozinho', 'com uma dica', 'confundiu']),
    ('O caminho e a volta', ['sozinho', 'com uma dica', 'não entendeu']),
    ('As regiões do mapa', ['comentou algo', 'só olhou', 'nem notou']),
    ('Baú, ponte e chegada', ['ficou curioso', 'tanto faz', 'atrapalhou']),
    ('Quando acertou', ['comemorou', 'seguiu normal', 'nem percebeu']),
    ('Quando errou', ['seguiu numa boa', 'ficou chateado', 'quis parar']),
    ('A pergunta pareceu', ['parte do jogo', 'tanto faz', 'uma interrupção']),
    ('Ajudei por causa da TELA', ['nenhuma vez', '1 ou 2 vezes', '3 vezes ou mais']),
    ('A duração da partida', ['na medida', 'curta demais', 'longa demais']),
    ('Jogar de novo', ['pediu sozinho', 'aceitou quando ofereci', 'não quis']),
]
PROBLEMAS = ['toque', 'leitura', 'som', 'travou ou ficou lento', 'nenhum']


def caixa(c, x, y, lado=9.5):
    c.setStrokeColorRGB(*TINTA)
    c.setLineWidth(0.9)
    c.roundRect(x, y - 1.5, lado, lado, 1.8, stroke=1, fill=0)


def gerar(caminho):
    corpo, forte = fontes()
    larg, alt = A4
    c = canvas.Canvas(caminho, pagesize=A4)
    c.setTitle('Trilha de Cartas: ficha de 1 minuto')
    c.setAuthor('Apoio Educacional')
    mx = 42
    util = larg - 2 * mx
    y = alt - 50

    c.setFillColorRGB(*TINTA)
    c.setFont(forte, 19)
    c.drawString(mx, y, 'Trilha de Cartas: ficha de 1 minuto')
    c.setFont(corpo, 10)
    c.setFillColorRGB(*CINZA)
    c.drawRightString(larg - mx, y + 1, 'Data: ____ / ____')
    y -= 17
    c.setFont(corpo, 10.5)
    c.drawString(mx, y, 'Para preencher logo depois da aula. Marque um quadradinho por linha, do jeito que você viu.')
    y -= 14
    c.setFillColorRGB(*CORAL)
    c.setFont(forte, 10.5)
    c.drawString(mx, y, 'Sem nome, sem foto e sem gravação do aluno. Só o ano escolar.')
    y -= 22

    # cabeçalho da partida
    c.setFillColorRGB(*FAIXA)
    c.roundRect(mx - 8, y - 46, util + 16, 62, 7, stroke=0, fill=1)
    x = mx
    linha = 0
    for rotulo, opcoes in CABECALHO:
        c.setFont(forte, 10)
        larg_bloco = c.stringWidth(rotulo + ':', forte, 10) + 8
        for o in opcoes:
            larg_bloco += (0 if o == '____' else 14) + c.stringWidth(o, corpo, 10) + 12
        if x + larg_bloco > larg - mx + 4:
            x = mx
            linha += 1
        yy = y - linha * 22
        c.setFillColorRGB(*TINTA)
        c.setFont(forte, 10)
        c.drawString(x, yy, rotulo + ':')
        x += c.stringWidth(rotulo + ':', forte, 10) + 8
        c.setFont(corpo, 10)
        for o in opcoes:
            if o != '____':
                caixa(c, x, yy)
                x += 14
            c.setFillColorRGB(*TINTA)
            c.drawString(x, yy, o)
            x += c.stringWidth(o, corpo, 10) + 12
        x += 10
    y -= (linha + 1) * 22 + 22

    # as 12 linhas de observação
    col0 = mx
    col = [mx + 164, mx + 164 + 118, mx + 164 + 118 + 126]
    passo = 34.5
    for n, (rotulo, opcoes) in enumerate(ITENS, 1):
        if n % 2 == 1:
            c.setFillColorRGB(*FAIXA)
            c.rect(mx - 8, y - 12, util + 16, passo, stroke=0, fill=1)
        c.setFillColorRGB(*CORAL)
        c.setFont(forte, 11)
        c.drawRightString(col0 + 14, y, str(n))
        c.setFillColorRGB(*TINTA)
        c.setFont(forte, 11)
        c.drawString(col0 + 22, y, rotulo)
        # trava de sobreposição: o rótulo e cada resposta cabem na própria coluna
        assert col0 + 22 + c.stringWidth(rotulo, forte, 11) <= col[0] - 8, 'rótulo invade a coluna: ' + rotulo
        limites = [col[1], col[2], larg - mx + 8]
        c.setFont(corpo, 10)
        for k, o in enumerate(opcoes):
            assert col[k] + 16 + c.stringWidth(o, corpo, 10) <= limites[k] - 8, 'resposta invade a coluna: ' + o
            caixa(c, col[k], y, 10.5)
            c.setFillColorRGB(*TINTA)
            c.drawString(col[k] + 16, y + 0.5, o)
        y -= passo

    # problemas
    y -= 2
    c.setFillColorRGB(*CORAL)
    c.setFont(forte, 11)
    c.drawRightString(col0 + 14, y, '13')
    c.setFillColorRGB(*TINTA)
    c.drawString(col0 + 22, y, 'Problemas:')
    c.setFont(corpo, 10.5)
    x = col0 + 100
    for p in PROBLEMAS:
        caixa(c, x, y, 10.5)
        c.setFillColorRGB(*TINTA)
        c.drawString(x + 16, y, p)
        x += 16 + c.stringWidth(p, corpo, 10.5) + 14
    y -= 34

    c.setFillColorRGB(*CORAL)
    c.setFont(forte, 11)
    c.drawRightString(col0 + 14, y, '14')
    c.setFillColorRGB(*TINTA)
    c.drawString(col0 + 22, y, 'Uma frase sua, se quiser:')
    c.setStrokeColorRGB(*LINHA)
    c.setLineWidth(0.7)
    c.line(col0 + 162, y - 2, larg - mx, y - 2)
    y -= 26
    c.line(col0 + 22, y - 2, larg - mx, y - 2)
    y -= 30

    # como ler
    c.setFillColorRGB(*FAIXA)
    c.roundRect(mx - 8, y - 78, util + 16, 96, 7, stroke=0, fill=1)
    c.setFillColorRGB(*TINTA)
    c.setFont(forte, 10.5)
    c.drawString(mx, y, 'Para lembrar')
    c.setFont(corpo, 10)
    notas = [
        'Linha 10: ajuda por causa da conta ou da pergunta é normal e não entra aqui. Só a ajuda para achar, tocar',
        'ou entender a tela.',
        'Linha 12: vale mais o que o aluno fez (pediu outra partida?) do que a resposta dele a "gostou?".',
        'Uma ficha é uma pista. O que decide mudança no jogo é o que se repete em várias fichas.',
        'Não precisa imprimir: dá para responder por áudio ou mensagem, olhando a tela e seguindo os números.',
    ]
    yy = y - 15
    for t in notas:
        c.drawString(mx, yy, t)
        yy -= 13.5

    c.setFillColorRGB(*CINZA)
    c.setFont(corpo, 8.5)
    c.drawString(mx, 30, 'Apoio Educacional. Roteiro de observação da professora; não é avaliação do aluno e não mede aprendizagem.')
    c.showPage()
    c.save()


def conferir(caminho_pdf, caminho_png):
    import fitz
    d = fitz.open(caminho_pdf)
    assert len(d) == 1, 'a ficha tem de caber em uma página, veio %d' % len(d)
    texto = d[0].get_text()
    for ruim in ('\u2013', '\u2014'):
        assert ruim not in texto, 'travessão na ficha'
    for precisa in ('gravação', 'Já conhecia', 'duração', 'Baú', 'média', 'sóbrio', 'interrupção', 'você'):
        assert precisa in texto, 'acento perdido na extração: ' + precisa
    # nada pode passar da margem direita
    larg = d[0].rect.width
    pior = max(b[2] for b in d[0].get_text('blocks'))
    assert pior <= larg - 30, 'texto passou da margem direita: %.1f de %.1f' % (pior, larg)
    d[0].get_pixmap(matrix=fitz.Matrix(2, 2)).save(caminho_png)
    return len(texto), pior, larg


if __name__ == '__main__':
    os.makedirs(SAIDA, exist_ok=True)
    pdf = os.path.join(SAIDA, NOME_PDF)
    png = os.path.join(SAIDA, NOME_PNG)
    gerar(pdf)
    n, pior, larg = conferir(pdf, png)
    print('ok:', pdf, '| caracteres:', n, '| borda direita do texto: %.1f de %.1f' % (pior, larg))
    if EXTRA:
        import shutil
        os.makedirs(EXTRA, exist_ok=True)
        shutil.copyfile(pdf, os.path.join(EXTRA, NOME_PDF))
        print('copiado para:', os.path.join(EXTRA, NOME_PDF))
