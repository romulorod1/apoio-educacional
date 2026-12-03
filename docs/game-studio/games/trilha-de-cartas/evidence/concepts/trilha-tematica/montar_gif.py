"""Monta o GIF e a folha de quadros da animação do protótipo.

Uso: python -X utf8 montar_gif.py <pasta-dos-quadros> <pasta-de-saida>
Os quadros (q000.png ...) saem do fotografar.js --quadros.
"""
import glob
import os
import sys

from PIL import Image

origem, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
arquivos = sorted(glob.glob(os.path.join(origem, "q*.png")))
if not arquivos:
    sys.exit("nenhum quadro em " + origem)
quadros = [Image.open(a).convert("RGB") for a in arquivos]

# GIF: só o mapa (corta o painel), metade do tamanho, paleta de 96 cores
recorte = [q.crop((20, 60, 910, 745)).resize((668, 514), Image.LANCZOS) for q in quadros]
pal = [r.quantize(colors=96, method=Image.MEDIANCUT, dither=Image.NONE) for r in recorte]
gif = os.path.join(saida, "peao-andando-e-ponte.gif")
pal[0].save(gif, save_all=True, append_images=pal[1:], duration=130, loop=0, optimize=True)

# folha: 12 quadros espaçados, tela inteira reduzida, para ver sem abrir o GIF
passo = max(1, len(quadros) // 12)
escolhidos = quadros[::passo][:12]
lw, lh = 426, 266
folha = Image.new("RGB", (lw * 4, lh * 3), "white")
for k, q in enumerate(escolhidos):
    folha.paste(q.resize((lw, lh), Image.LANCZOS), ((k % 4) * lw, (k // 4) * lh))
folha.save(os.path.join(saida, "peao-andando-folha-de-quadros.png"), optimize=True)
print(len(quadros), "quadros;", os.path.getsize(gif) // 1024, "KB no GIF")
