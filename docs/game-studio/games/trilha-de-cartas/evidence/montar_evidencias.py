# montar_evidencias.py: monta as evidências do antes e depois do tabuleiro a
# partir dos prints do _teste/_prints_tabuleiro.js (dados sintéticos).
#
#   python -X utf8 montar_evidencias.py <pasta-antes> <pasta-depois>
#
# Gera, nesta pasta:
#   before/ e after/   um subconjunto dos prints, em PNG com paleta (leve);
#   comparisons/       o antes e o depois lado a lado, na metade do tamanho,
#                      e a dupla em cinza (a hierarquia pelo valor tonal);
#   before/B03-...-anotado.png  o print do antes com os problemas marcados.
import os
import sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

AQUI = os.path.dirname(os.path.abspath(__file__))
ANTES, DEPOIS = sys.argv[1], sys.argv[2]
ESCOLHIDOS = [
    'B01-tablet-deitado-ludico', 'B02-tablet-deitado-ludico', 'B03-tablet-deitado-ludico', 'B05b-tablet-deitado-ludico',
    'B06-tablet-deitado-ludico', 'B07-tablet-deitado-ludico', 'B09-tablet-deitado-ludico', 'B02-tablet-em-pe-ludico',
    'B01-tablet-pequeno-ludico', 'B03-tablet-deitado-meio', 'B03-tablet-deitado-sobrio', 'B04-tablet-deitado-ludico',
]


def leve(img):
    return img.convert('RGB').quantize(colors=200, method=Image.Quantize.MEDIANCUT)


def fonte(t):
    for f in ('C:/Windows/Fonts/segoeuib.ttf', 'C:/Windows/Fonts/arialbd.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, t)
    return ImageFont.load_default()


def lado_a_lado(a, b, cinza=False):
    a, b = a.convert('RGB'), b.convert('RGB')
    if cinza:
        a, b = ImageOps.grayscale(a).convert('RGB'), ImageOps.grayscale(b).convert('RGB')
    m = 0.5
    a = a.resize((int(a.width * m), int(a.height * m)), Image.LANCZOS)
    b = b.resize((int(b.width * m), int(b.height * m)), Image.LANCZOS)
    topo = 34
    tela = Image.new('RGB', (a.width + b.width + 12, max(a.height, b.height) + topo), 'white')
    d = ImageDraw.Draw(tela)
    f = fonte(20)
    d.text((8, 6), 'ANTES (app na main 5b3f5f1)', fill=(40, 40, 40), font=f)
    d.text((a.width + 20, 6), 'DEPOIS (ramo jogos/revisao-tabuleiro)', fill=(40, 40, 40), font=f)
    tela.paste(a, (0, topo))
    tela.paste(b, (a.width + 12, topo))
    return tela


for sub in ('before', 'after', 'comparisons'):
    os.makedirs(os.path.join(AQUI, sub), exist_ok=True)
faltam = []
for nome in ESCOLHIDOS:
    pa, pd = os.path.join(ANTES, nome + '-antes.png'), os.path.join(DEPOIS, nome + '-depois.png')
    if not (os.path.exists(pa) and os.path.exists(pd)):
        faltam.append(nome)
        continue
    a, b = Image.open(pa), Image.open(pd)
    leve(a).save(os.path.join(AQUI, 'before', nome + '-before.png'), optimize=True)
    leve(b).save(os.path.join(AQUI, 'after', nome + '-after.png'), optimize=True)
    leve(lado_a_lado(a, b)).save(os.path.join(AQUI, 'comparisons', nome + '-antes-depois.png'), optimize=True)
    if nome in ('B03-tablet-deitado-ludico', 'B02-tablet-em-pe-ludico'):
        lado_a_lado(a, b, cinza=True).convert('L').save(os.path.join(AQUI, 'comparisons', nome + '-antes-depois-cinza.png'), optimize=True)

# O antes anotado: as regiões de cada problema (coordenadas no print de 1280 x 800).
MARCAS = [
    ('ISSUE-01', (575, 560, 680, 630)), ('ISSUE-01', (325, 560, 395, 630)),
    ('ISSUE-02', (50, 610, 140, 705)),
    ('ISSUE-03', (52, 84, 848, 162)),
    ('ISSUE-04', (140, 610, 850, 705)),
    ('ISSUE-05', (120, 150, 465, 395)), ('ISSUE-05', (445, 385, 780, 625)),
    ('ISSUE-06', (445, 220, 720, 302)),
    ('ISSUE-07', (902, 280, 1265, 395)),
    ('ISSUE-08', (2, 715, 900, 795)),
    ('ISSUE-09', (990, 670, 1265, 760)),
]
nome = 'B03-tablet-deitado-ludico'
pa = os.path.join(ANTES, nome + '-antes.png')
if os.path.exists(pa):
    img = Image.open(pa).convert('RGB')
    d = ImageDraw.Draw(img)
    f = fonte(17)
    for rot, (x0, y0, x1, y1) in MARCAS:
        d.rectangle((x0, y0, x1, y1), outline=(220, 0, 90), width=4)
        w = d.textlength(rot, font=f)
        d.rectangle((x0, y0 - 22, x0 + w + 10, y0), fill=(220, 0, 90))
        d.text((x0 + 5, y0 - 21), rot, fill='white', font=f)
    leve(img).save(os.path.join(AQUI, 'before', nome + '-anotado.png'), optimize=True)
print('faltaram:', faltam or 'nenhum')
