# -*- coding: utf-8 -*-
"""Mockups de decisão da pesquisa de rejogabilidade (três telas, 1280 x 800).

Uso:  python -X utf8 gerar_mockups.py
Sai:  escolha-de-personagem.png, missao-da-viagem.png, diario-da-viagem.png (nesta pasta).

Desenho em vetor, à mão, por script (reportlab desenha, PyMuPDF tira o PNG): sem
navegador, sem IA e sem imagem de terceiros. São esboços para decidir, não arte final:
os bichos aqui são simplificações do padrão de personagem do EXPANSAO-TRILHA.md.
Coordenadas com a origem no canto de cima, como na tela.
"""
import os

from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

AQUI = os.path.dirname(os.path.abspath(__file__))
W, H = 1280, 800

PAPEL = '#FBF4E6'
PAPEL2 = '#F3E7CF'
TINTA = '#3B2A1A'
MARROM = '#7A5634'
CORAL = '#D9573A'
VERDE = '#4E8F5B'
CEU = '#CFE6EE'
CINZA = '#6B5F55'


def fontes():
    pasta = r'C:\Windows\Fonts'
    try:
        pdfmetrics.registerFont(TTFont('Corpo', os.path.join(pasta, 'segoeui.ttf')))
        pdfmetrics.registerFont(TTFont('Forte', os.path.join(pasta, 'segoeuib.ttf')))
        return 'Corpo', 'Forte'
    except Exception:
        return 'Helvetica', 'Helvetica-Bold'


class Tela:
    def __init__(self, caminho):
        self.c = canvas.Canvas(caminho, pagesize=(W, H))
        self.corpo, self.forte = fontes()

    def _cores(self, fill, stroke, lw):
        c = self.c
        if fill:
            c.setFillColor(HexColor(fill))
        if stroke:
            c.setStrokeColor(HexColor(stroke))
            c.setLineWidth(lw)
        return (1 if stroke else 0), (1 if fill else 0)

    def ret(self, x, y, w, h, r=0, fill=None, stroke=None, lw=2, alpha=1):
        self.c.saveState()
        self.c.setFillAlpha(alpha)
        s, f = self._cores(fill, stroke, lw)
        if r:
            self.c.roundRect(x, H - y - h, w, h, r, stroke=s, fill=f)
        else:
            self.c.rect(x, H - y - h, w, h, stroke=s, fill=f)
        self.c.restoreState()

    def elipse(self, cx, cy, rx, ry, fill=None, stroke=None, lw=2, alpha=1):
        self.c.saveState()
        self.c.setFillAlpha(alpha)
        s, f = self._cores(fill, stroke, lw)
        self.c.ellipse(cx - rx, H - cy - ry, cx + rx, H - cy + ry, stroke=s, fill=f)
        self.c.restoreState()

    def poli(self, pontos, fill=None, stroke=None, lw=2, fechar=True):
        s, f = self._cores(fill, stroke, lw)
        p = self.c.beginPath()
        p.moveTo(pontos[0][0], H - pontos[0][1])
        for x, y in pontos[1:]:
            p.lineTo(x, H - y)
        if fechar:
            p.close()
        self.c.setLineJoin(1)
        self.c.setLineCap(1)
        self.c.drawPath(p, stroke=s, fill=f)

    def curva(self, x0, y0, xc, yc, x1, y1, stroke=TINTA, lw=2, fill=None):
        """quadrática (um ponto de controle), convertida em cúbica"""
        s, f = self._cores(fill, stroke, lw)
        p = self.c.beginPath()
        p.moveTo(x0, H - y0)
        p.curveTo(x0 + 2 / 3 * (xc - x0), H - (y0 + 2 / 3 * (yc - y0)),
                  x1 + 2 / 3 * (xc - x1), H - (y1 + 2 / 3 * (yc - y1)), x1, H - y1)
        self.c.setLineCap(1)
        self.c.drawPath(p, stroke=s, fill=f)

    def linha(self, x0, y0, x1, y1, stroke=TINTA, lw=2, traco=None):
        self.c.saveState()
        self._cores(None, stroke, lw)
        self.c.setLineCap(1)
        if traco:
            self.c.setDash(traco)
        self.c.line(x0, H - y0, x1, H - y1)
        self.c.restoreState()

    def texto(self, x, y, s, tam=18, cor=TINTA, forte=False, ancora='e'):
        c = self.c
        fonte = self.forte if forte else self.corpo
        c.setFillColor(HexColor(cor))
        c.setFont(fonte, tam)
        if ancora == 'm':
            c.drawCentredString(x, H - y, s)
        elif ancora == 'd':
            c.drawRightString(x, H - y, s)
        else:
            c.drawString(x, H - y, s)

    def largura(self, s, tam, forte=False):
        return self.c.stringWidth(s, self.forte if forte else self.corpo, tam)

    def visto(self, cx, cy, t=10, cor='#FFFFFF', lw=4):
        self.poli([(cx - t, cy), (cx - t * 0.25, cy + t * 0.7), (cx + t, cy - t * 0.7)], stroke=cor, lw=lw, fechar=False)

    def botao(self, x, y, w, h, rotulo, principal=True, tam=20):
        if principal:
            self.ret(x, y + 4, w, h, 14, fill=MARROM)
            self.ret(x, y, w, h, 14, fill=CORAL)
            self.texto(x + w / 2, y + h / 2 + tam * 0.35, rotulo, tam, '#FFFFFF', True, 'm')
        else:
            self.ret(x, y, w, h, 14, fill='#FFFFFF', stroke=MARROM, lw=2)
            self.texto(x + w / 2, y + h / 2 + tam * 0.35, rotulo, tam, TINTA, True, 'm')

    def fundo(self, titulo_da_tela):
        self.ret(0, 0, W, H, fill=CEU)
        # colinas ao fundo, só para dar o tom do mundo
        self.elipse(260, 820, 520, 240, fill='#B9D8A8')
        self.elipse(980, 840, 560, 260, fill='#A6CD9A')
        self.ret(0, 0, W, 56, fill='#FFFDF7', alpha=0.92)
        self.texto(28, 37, titulo_da_tela, 20, TINTA, True)

    def nota(self, n, x, y, s, larg=None):
        self.elipse(x + 13, y - 6, 13, 13, fill=TINTA)
        self.texto(x + 13, y, str(n), 15, '#FFFFFF', True, 'm')
        self.texto(x + 36, y, s, 15.5, TINTA)

    def fim(self, caminho_png):
        import fitz
        self.c.showPage()
        self.c.save()
        d = fitz.open(self.c._filename)
        texto = d[0].get_text()
        assert '\u2013' not in texto and '\u2014' not in texto, 'travessão no mockup'
        d[0].get_pixmap(matrix=fitz.Matrix(1, 1), alpha=False).save(caminho_png)
        d.close()
        os.remove(self.c._filename)
        return texto


# ---------------------------------------------------------------- os bichos
# Todos na mesma caixa (cabeça de raio 1 em volta de 0,0), com os mesmos olhos
# e as mesmas expressões: é o que o padrão de personagem pede.
BICHOS = {
    'raposa': ('Raposa', '#E8743B', '#FFF3E2'),
    'coruja': ('Coruja', '#8A6A4F', '#F6E7CC'),
    'coelho': ('Coelho', '#E9E2DA', '#FFFFFF'),
    'urso': ('Urso', '#A8744A', '#EAD3B4'),
    'gato': ('Gato', '#8D99AE', '#F4F1EA'),
    'tartaruga': ('Tartaruga', '#7DB56F', '#DCEFCB'),
}


def olhos(t, cx, cy, s, expr):
    dx, ey = 0.36 * s, cy - 0.12 * s
    for lado in (-1, 1):
        ex = cx + lado * dx
        if expr == 'feliz':
            t.curva(ex - 0.13 * s, ey + 0.04 * s, ex, ey - 0.16 * s, ex + 0.13 * s, ey + 0.04 * s, TINTA, max(2, 0.07 * s))
        elif expr == 'dorme':
            t.curva(ex - 0.13 * s, ey, ex, ey + 0.12 * s, ex + 0.13 * s, ey, TINTA, max(2, 0.06 * s))
        else:
            olhar = (0.03 * s, -0.05 * s) if expr == 'pensa' else (0, 0)
            t.elipse(ex, ey, 0.11 * s, 0.14 * s, fill=TINTA)
            t.elipse(ex + 0.035 * s + olhar[0], ey - 0.05 * s + olhar[1], 0.035 * s, 0.04 * s, fill='#FFFFFF')
            if expr == 'animado':
                t.curva(ex - 0.15 * s, ey - 0.25 * s, ex, ey - 0.34 * s, ex + 0.15 * s, ey - 0.25 * s, TINTA, max(1.6, 0.045 * s))


def boca(t, cx, cy, s, expr):
    by = cy + 0.42 * s
    if expr == 'feliz':
        t.curva(cx - 0.2 * s, by - 0.04 * s, cx, by + 0.3 * s, cx + 0.2 * s, by - 0.04 * s, TINTA, max(2, 0.06 * s), fill='#B5443A')
    elif expr == 'pensa':
        t.elipse(cx + 0.08 * s, by + 0.04 * s, 0.07 * s, 0.06 * s, fill=TINTA)
    elif expr == 'dorme':
        t.linha(cx - 0.08 * s, by + 0.03 * s, cx + 0.08 * s, by + 0.03 * s, TINTA, max(1.6, 0.05 * s))
    else:
        t.curva(cx - 0.15 * s, by, cx, by + 0.13 * s, cx + 0.15 * s, by, TINTA, max(1.8, 0.05 * s))


def bicho(t, tipo, cx, cy, s, expr='normal'):
    nome, cor, claro = BICHOS[tipo]
    borda = TINTA
    lw = max(1.6, 0.045 * s)
    if tipo == 'raposa':
        for l in (-1, 1):
            t.poli([(cx + l * 0.92 * s, cy - 0.35 * s), (cx + l * 0.82 * s, cy - 1.42 * s), (cx + l * 0.22 * s, cy - 0.85 * s)], fill=cor, stroke=borda, lw=lw)
            t.poli([(cx + l * 0.76 * s, cy - 0.6 * s), (cx + l * 0.74 * s, cy - 1.12 * s), (cx + l * 0.42 * s, cy - 0.83 * s)], fill='#5A3A2A')
        t.elipse(cx, cy, s, 0.86 * s, fill=cor, stroke=borda, lw=lw)
        t.elipse(cx - 0.5 * s, cy + 0.36 * s, 0.5 * s, 0.4 * s, fill=claro)
        t.elipse(cx + 0.5 * s, cy + 0.36 * s, 0.5 * s, 0.4 * s, fill=claro)
        t.elipse(cx, cy + 0.24 * s, 0.13 * s, 0.1 * s, fill=TINTA)
    elif tipo == 'coruja':
        t.elipse(cx, cy, s, 0.93 * s, fill=cor, stroke=borda, lw=lw)
        for l in (-1, 1):
            t.poli([(cx + l * 0.9 * s, cy - 0.45 * s), (cx + l * 0.78 * s, cy - 1.12 * s), (cx + l * 0.3 * s, cy - 0.82 * s)], fill='#6E5340', stroke=borda, lw=lw)
            t.elipse(cx + l * 0.38 * s, cy - 0.12 * s, 0.4 * s, 0.4 * s, fill=claro)
        t.poli([(cx - 0.15 * s, cy + 0.17 * s), (cx + 0.15 * s, cy + 0.17 * s), (cx, cy + 0.42 * s)], fill='#E9A23B', stroke=borda, lw=lw * 0.7)
    elif tipo == 'coelho':
        for l in (-1, 1):
            t.elipse(cx + l * 0.42 * s, cy - 1.2 * s, 0.24 * s, 0.68 * s, fill=cor, stroke=borda, lw=lw)
            t.elipse(cx + l * 0.42 * s, cy - 1.18 * s, 0.11 * s, 0.48 * s, fill='#F2B8B5')
        t.elipse(cx, cy, s, 0.88 * s, fill=cor, stroke=borda, lw=lw)
        t.elipse(cx, cy + 0.4 * s, 0.46 * s, 0.34 * s, fill=claro)
        t.elipse(cx, cy + 0.22 * s, 0.1 * s, 0.075 * s, fill='#D9837F')
    elif tipo == 'urso':
        for l in (-1, 1):
            t.elipse(cx + l * 0.74 * s, cy - 0.72 * s, 0.32 * s, 0.32 * s, fill=cor, stroke=borda, lw=lw)
            t.elipse(cx + l * 0.74 * s, cy - 0.7 * s, 0.16 * s, 0.16 * s, fill='#6F4A2E')
        t.elipse(cx, cy, s, 0.9 * s, fill=cor, stroke=borda, lw=lw)
        t.elipse(cx, cy + 0.38 * s, 0.48 * s, 0.38 * s, fill=claro)
        t.elipse(cx, cy + 0.2 * s, 0.14 * s, 0.1 * s, fill=TINTA)
    elif tipo == 'gato':
        for l in (-1, 1):
            t.poli([(cx + l * 0.95 * s, cy - 0.3 * s), (cx + l * 0.86 * s, cy - 1.18 * s), (cx + l * 0.3 * s, cy - 0.82 * s)], fill=cor, stroke=borda, lw=lw)
            t.poli([(cx + l * 0.8 * s, cy - 0.58 * s), (cx + l * 0.78 * s, cy - 0.95 * s), (cx + l * 0.5 * s, cy - 0.8 * s)], fill='#F2B8B5')
        t.elipse(cx, cy, s, 0.86 * s, fill=cor, stroke=borda, lw=lw)
        t.elipse(cx, cy + 0.4 * s, 0.42 * s, 0.3 * s, fill=claro)
        t.poli([(cx - 0.09 * s, cy + 0.18 * s), (cx + 0.09 * s, cy + 0.18 * s), (cx, cy + 0.29 * s)], fill='#D9837F')
        for l in (-1, 1):
            t.linha(cx + l * 0.55 * s, cy + 0.34 * s, cx + l * 1.08 * s, cy + 0.26 * s, TINTA, lw * 0.6)
            t.linha(cx + l * 0.55 * s, cy + 0.44 * s, cx + l * 1.08 * s, cy + 0.5 * s, TINTA, lw * 0.6)
    elif tipo == 'tartaruga':
        t.elipse(cx, cy - 0.25 * s, 1.12 * s, 0.9 * s, fill='#4E8F5B', stroke=borda, lw=lw)
        t.curva(cx - 0.8 * s, cy - 0.7 * s, cx, cy - 1.25 * s, cx + 0.8 * s, cy - 0.7 * s, '#2F6B42', lw)
        t.elipse(cx, cy + 0.08 * s, 0.84 * s, 0.78 * s, fill=cor, stroke=borda, lw=lw)
        t.elipse(cx, cy + 0.42 * s, 0.42 * s, 0.3 * s, fill=claro)
    olhos(t, cx, cy, s, expr)
    boca(t, cx, cy, s, expr)


def pedestal(t, cx, cy, cor, forma='redondo', s=1.0):
    if forma == 'losango':
        t.poli([(cx - 46 * s, cy), (cx, cy - 16 * s), (cx + 46 * s, cy), (cx, cy + 16 * s)], fill=cor, stroke=TINTA, lw=2.5)
    else:
        t.elipse(cx, cy, 42 * s, 15 * s, fill=cor, stroke=TINTA, lw=2.5)


# ---------------------------------------------------------------- tela 1
def escolha_de_personagem():
    t = Tela(os.path.join(AQUI, '_m1.pdf'))
    t.fundo('Trilha de Cartas  ·  antes de começar')
    t.ret(60, 84, 800, 560, 26, fill=PAPEL, stroke=MARROM, lw=3)
    t.texto(96, 138, 'Quem vai viajar com você hoje?', 30, TINTA, True)
    t.texto(96, 168, 'Toque em um bicho. Dá para trocar em qualquer partida.', 17, CINZA)
    ordem = ['raposa', 'coelho', 'urso', 'gato', 'tartaruga', 'coruja']
    escolhido = 'coelho'
    for i, tipo in enumerate(ordem):
        col, lin = i % 3, i // 3
        x, y = 96 + col * 248, 196 + lin * 212
        sel = tipo == escolhido
        t.ret(x, y, 228, 192, 20, fill='#FFFFFF' if not sel else '#FFF1E8', stroke=CORAL if sel else '#D8C7A8', lw=5 if sel else 2)
        pedestal(t, x + 114, y + 140, '#3F86C9' if sel else '#D9CDB8')
        bicho(t, tipo, x + 114, y + 86, 44, 'feliz' if sel else 'normal')
        t.texto(x + 114, y + 180, BICHOS[tipo][0], 19, TINTA, True, 'm')
        if sel:
            t.elipse(x + 200, y + 28, 17, 17, fill=CORAL)
            t.visto(x + 200, y + 29, 8)
    # painel do lado: a vez da professora e o começo
    t.ret(892, 84, 328, 560, 26, fill=PAPEL, stroke=MARROM, lw=3)
    t.texto(920, 126, 'Sua viagem', 22, TINTA, True)
    pedestal(t, 1056, 276, '#3F86C9')
    bicho(t, 'coelho', 1056, 226, 42, 'feliz')
    t.texto(1056, 314, 'Ana Teste', 20, TINTA, True, 'm')
    t.linha(920, 334, 1192, 334, '#D8C7A8', 2)
    t.texto(920, 364, 'A professora viaja com:', 17, CINZA)
    pedestal(t, 968, 438, '#D9573A', 'losango', 0.72)
    bicho(t, 'coruja', 968, 400, 30, 'normal')
    t.texto(1016, 412, 'Coruja', 19, TINTA, True)
    t.botao(1090, 388, 102, 44, 'Trocar', False, 16)
    t.botao(920, 496, 272, 64, 'Começar a viagem', True, 22)
    t.texto(1056, 600, 'A cor e a forma da base continuam', 14.5, CINZA, False, 'm')
    t.texto(1056, 620, 'sendo as de cada jogador.', 14.5, CINZA, False, 'm')
    # notas de decisão
    t.ret(60, 664, 1160, 112, 18, fill='#FFFDF7', stroke='#D8C7A8', lw=2)
    t.nota(1, 84, 702, 'Todos os bichos ficam disponíveis desde a primeira partida: nenhum é prêmio, nenhum fica trancado por desempenho.')
    t.nota(2, 84, 734, 'Seis por tela, alvo de 228 x 192: uma escolha rápida (um toque e Começar), que não rouba tempo da aula.')
    t.nota(3, 84, 766, 'O bicho é o quarto canal de identidade. Cor, forma da base e nome escrito continuam valendo (cor nunca sozinha).')
    return t.fim(os.path.join(AQUI, 'escolha-de-personagem.png'))


# ---------------------------------------------------------------- tela 2
def lanterna(t, cx, cy, acesa, s=1.0):
    if acesa:
        t.elipse(cx, cy, 34 * s, 34 * s, fill='#FFD76A', alpha=0.45)
    t.ret(cx - 13 * s, cy - 18 * s, 26 * s, 36 * s, 6 * s, fill='#FFC93C' if acesa else '#E7DFD0', stroke=TINTA, lw=2.2)
    t.ret(cx - 9 * s, cy - 25 * s, 18 * s, 8 * s, 2, fill=MARROM)
    t.curva(cx - 8 * s, cy - 25 * s, cx, cy - 42 * s, cx + 8 * s, cy - 25 * s, TINTA, 2)
    if acesa:
        t.elipse(cx, cy + 2 * s, 5 * s, 9 * s, fill='#FF8A3D')


def missao_da_viagem():
    t = Tela(os.path.join(AQUI, '_m2.pdf'))
    t.fundo('Trilha de Cartas  ·  a professora escolheu uma missão')
    t.ret(150, 86, 980, 560, 28, fill=PAPEL, stroke=MARROM, lw=3)
    t.ret(150, 86, 980, 78, 28, fill=PAPEL2)
    t.ret(150, 136, 980, 28, fill=PAPEL2)
    t.texto(190, 136, 'Missão de hoje, para os dois juntos', 19, MARROM, True)
    t.texto(190, 214, 'Acender as 6 lanternas da trilha', 34, TINTA, True)
    t.texto(190, 250, 'A noite vai chegar e o caminho está escuro. Cada carta que vocês acertarem', 19, TINTA)
    t.texto(190, 276, 'de frações acende uma lanterna. Tanto faz quem acerta: as lanternas são da dupla.', 19, TINTA)
    # o caminho com as quatro regiões e as lanternas
    regioes = [('Floresta', '#8CC084'), ('Rio', '#7FC4E0'), ('Vale Encantado', '#C6A8E0'), ('Montanha', '#C9D3DB')]
    x0, x1, ym = 230, 1050, 372
    t.curva(x0, ym, (x0 + x1) / 2, ym - 60, x1, ym, MARROM, 10)
    t.curva(x0, ym, (x0 + x1) / 2, ym - 60, x1, ym, '#E9D3A7', 5)
    for i, (nome, cor) in enumerate(regioes):
        u = i / 3
        x = x0 + (x1 - x0) * u
        y = ym - 60 * 2 * u * (1 - u)
        t.elipse(x, y, 34, 26, fill=cor, stroke=TINTA, lw=2.5)
        t.texto(x, y + 54, nome, 17, TINTA, True, 'm')
    bicho(t, 'coelho', 252, 326, 24, 'feliz')
    bicho(t, 'coruja', 208, 332, 22, 'normal')
    t.texto(190, 482, 'Lanternas acesas', 18, CINZA, True)
    for i in range(6):
        lanterna(t, 400 + i * 78, 478, False)
    t.texto(880, 484, '0 de 6', 26, TINTA, True)
    t.ret(190, 520, 900, 2, fill='#D8C7A8')
    t.texto(190, 552, 'Errou? A carta volta daqui a pouco, e a lanterna continua esperando por ela.', 17, CINZA)
    t.botao(190, 574, 320, 56, 'Começar a viagem', True, 21)
    t.botao(530, 574, 250, 56, 'Jogar sem missão', False, 18)
    t.texto(800, 608, 'Sem relógio. A missão cabe numa partida.', 15.5, CINZA)
    t.ret(60, 664, 1160, 112, 18, fill='#FFFDF7', stroke='#D8C7A8', lw=2)
    t.nota(1, 84, 702, 'O que acende a lanterna é a carta do assunto da aula: a missão dá um porquê ao mesmo acerto, sem criar tarefa paralela.')
    t.nota(2, 84, 734, 'Cooperativa por padrão (as lanternas são da dupla): a professora joga do lado do aluno, e dois alunos não disputam.')
    t.nota(3, 84, 766, 'Finita e sem pressa: sem contagem regressiva, sem perder o que acendeu, e a professora pode dispensar com um toque.')
    return t.fim(os.path.join(AQUI, 'missao-da-viagem.png'))


# ---------------------------------------------------------------- tela 3
def carimbo(t, cx, cy, nome, cor, visitado):
    t.elipse(cx, cy, 46, 46, fill=cor if visitado else '#EFE7D8', stroke=TINTA if visitado else '#C9BBA2', lw=3)
    t.elipse(cx, cy, 36, 36, stroke='#FFFFFF' if visitado else '#D8C7A8', lw=2)
    if visitado:
        t.visto(cx, cy + 2, 14, '#FFFFFF', 6)
    t.texto(cx, cy + 72, nome, 16, TINTA if visitado else CINZA, visitado, 'm')


def diario_da_viagem():
    t = Tela(os.path.join(AQUI, '_m3.pdf'))
    t.fundo('Trilha de Cartas  ·  fim da partida')
    t.ret(110, 80, 1060, 572, 28, fill=PAPEL, stroke=MARROM, lw=3)
    # a lombada do diário
    t.ret(110, 80, 34, 572, 0, fill=PAPEL2)
    for i in range(9):
        t.elipse(127, 120 + i * 62, 7, 7, fill='#FFFDF7', stroke=MARROM, lw=2)
    bicho(t, 'coelho', 1070, 154, 42, 'feliz')
    t.texto(180, 138, 'Diário da viagem', 32, TINTA, True)
    t.texto(180, 170, 'Ana Teste e a Coruja  ·  Frações  ·  a aula acabou antes da Montanha', 18, CINZA)
    t.texto(180, 222, 'Por onde vocês passaram', 19, MARROM, True)
    lugares = [('Floresta', '#6FAE6B', True), ('Rio', '#4FA3C7', True), ('Vale Encantado', '#9B7BC4', True), ('Montanha', '#8794A3', False)]
    for i, (nome, cor, v) in enumerate(lugares):
        carimbo(t, 236 + i * 150, 292, nome, cor, v)
    t.texto(790, 286, 'A Montanha ficou para', 16.5, CINZA)
    t.texto(790, 308, 'a próxima viagem.', 16.5, CINZA)
    t.linha(180, 392, 1130, 392, '#D8C7A8', 2)
    # três fatos do que a criança fez, nenhum comparativo
    caixas = [
        ('Cartas que viraram', '2', 'Você errou antes e hoje acertou.', VERDE),
        ('Lanternas acesas', '6 de 6', 'Missão da dupla cumprida.', '#C98A1A'),
        ('Descoberta', 'a cachoeira', 'É dela que nasce o Rio.', '#4FA3C7'),
    ]
    for i, (titulo, valor, frase, cor) in enumerate(caixas):
        x = 180 + i * 322
        t.ret(x, 414, 302, 128, 18, fill='#FFFFFF', stroke='#D8C7A8', lw=2)
        t.ret(x, 414, 10, 128, 0, fill=cor)
        t.texto(x + 28, 446, titulo, 16.5, CINZA, True)
        t.texto(x + 28, 488, valor, 30, TINTA, True)
        t.texto(x + 28, 520, frase, 15.5, TINTA)
    t.botao(180, 572, 280, 58, 'Voltar para a aula', True, 21)
    t.botao(480, 572, 240, 58, 'Outra partida', False, 19)
    t.texto(744, 606, 'Fica guardado só neste tablet, no álbum do aluno.', 15.5, CINZA)
    t.ret(60, 664, 1160, 112, 18, fill='#FFFDF7', stroke='#D8C7A8', lw=2)
    t.nota(1, 84, 702, 'Sem nota, sem estrelas e sem lugar no pódio: o diário conta o que a criança fez e viu, e nunca compara com outro aluno.')
    t.nota(2, 84, 734, '"Cartas que viraram" celebra a persistência: é a carta errada que voltou e foi acertada (o histórico já tem o dado).')
    t.nota(3, 84, 766, 'A ação principal devolve a aula à professora; "Outra partida" existe, mas não pisca nem insiste.')
    return t.fim(os.path.join(AQUI, 'diario-da-viagem.png'))


if __name__ == '__main__':
    for f in (escolha_de_personagem, missao_da_viagem, diario_da_viagem):
        txt = f()
        print(f.__name__, 'ok', len(txt), 'caracteres')
