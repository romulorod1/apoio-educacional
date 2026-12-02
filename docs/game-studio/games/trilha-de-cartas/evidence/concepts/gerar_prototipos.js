/* gerar_prototipos.js: as três direções visuais do tabuleiro (e o greybox),
 * desenhadas com a MESMA topologia do jogo (28 casas do circuito médio, a
 * largada no canto de baixo à esquerda, as pontes 4 para 11 e 18 para 25) e
 * os ícones do próprio app.js. Gera prototipos.html, que se abre no navegador
 * com ?d=greybox|A|B|C, e os PNGs saem do fotografar_prototipos.js.
 * Dados fictícios: a aluna Ana e a professora Nath.
 * Uso: node gerar_prototipos.js (da raiz do repositório ou desta pasta). */
'use strict';
const fs = require('fs');
const path = require('path');
const RAIZ = path.resolve(__dirname, '../../../../../..');
const app = fs.readFileSync(path.join(RAIZ, 'app.js'), 'utf8').replace(/\r\n/g, '\n');
const Jogos = require(path.join(RAIZ, 'jogos.js'));
const icones = {};
for (const nome of ['raio', 'ponte', 'presente', 'lua', 'bandeira', 'dado', 'certo', 'volta', 'cartas']) {
  const m = new RegExp('\\n    ' + nome + ": '([^\\n]*?)',?\\n").exec(app);
  if (!m) throw new Error('ícone não achado: ' + nome);
  icones[nome] = m[1].replace(/' \+\s*$/, '');
}
const circuito = Jogos.casasDoCircuito('media');

const html = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Protótipos do tabuleiro</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{margin:0;font-family:"Segoe UI",system-ui,sans-serif;background:var(--fundo);color:var(--tinta)}
.tela{display:flex;gap:16px;width:1280px;height:800px;box-sizing:border-box;padding:12px 16px}
.mesa{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
.mesa svg{width:100%;flex:1 1 0;min-height:0}
.lado{flex:none;width:330px;display:flex;flex-direction:column;gap:12px}
.cartao{background:var(--papel);border-radius:20px;padding:14px 16px;box-shadow:0 3px 0 var(--fio)}
.vez{display:flex;align-items:center;gap:14px}
.fig{flex:none;width:64px;height:64px;border-radius:50%;border:6px solid var(--a);display:grid;place-items:center;font:800 26px/1 system-ui;color:var(--a);background:var(--papel);box-sizing:border-box}
.vez small{display:block;color:var(--apoio);font-size:15px}.vez b{font-size:32px}
.botao{border:0;border-radius:20px;background:var(--acao);color:#fff;font:800 26px/1 system-ui;padding:20px;box-shadow:0 5px 0 var(--acao-sombra)}
.jog{display:flex;align-items:center;gap:10px;margin:6px 0}.jog .fig{flex:none;width:40px;height:40px;border-width:4px;font-size:17px}
.jog div{flex:1}.trilho{display:flex;gap:6px;margin-top:4px}.trilho i{flex:1;height:8px;border-radius:4px;background:var(--trilho)}
.trilho i b{display:block;height:100%;border-radius:4px}
.legenda{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-size:15px;color:var(--apoio)}
.rotulo{position:fixed;left:16px;bottom:8px;font:700 13px system-ui;color:var(--apoio);background:var(--papel);padding:4px 10px;border-radius:8px;opacity:.9}
</style></head><body><div class="tela"><div class="mesa"><svg id="t" viewBox="0 0 1044 820"></svg><div class="legenda" id="leg"></div></div>
<div class="lado" id="lado"></div></div><div class="rotulo" id="rot"></div>
<script>
const ICONES = ${JSON.stringify(icones)};
const CIRC = ${JSON.stringify(circuito)};
const CEL = 112, MAR = 74, C = 9, R = 7, LARG = 1044, ALT = 820;
function centro(i) { i = ((i % 28) + 28) % 28; let col, lin;
  if (i <= C - 1) { col = i; lin = R - 1; } else if (i <= C + R - 3) { col = C - 1; lin = R - 1 - (i - (C - 1)); }
  else if (i <= 2 * C + R - 3) { col = C - 1 - (i - (C + R - 2)); lin = 0; } else { col = 0; lin = i - (2 * C + R - 3); }
  return { x: MAR + col * CEL, y: MAR + lin * CEL, col, lin }; }
const d = new URLSearchParams(location.search).get('d') || 'A';
const ASSUNTO = i => CIRC.slice(0, i).filter(c => c.tipo === 'assunto').length % 3;
const ic = (n, x, y, t, cor) => '<g transform="translate(' + (x - t / 2) + ' ' + (y - t / 2) + ') scale(' + (t / 24) + ')" style="color:' + cor + '">' + ICONES[n] + '</g>';
function forma(k, x, y, t, cor) { const r = t / 2;
  if (k === 1) return '<path d="M' + x + ' ' + (y - r) + 'L' + (x + r * 1.1) + ' ' + (y + r * .8) + 'L' + (x - r * 1.1) + ' ' + (y + r * .8) + 'Z" fill="' + cor + '"/>';
  if (k === 2) return '<rect x="' + (x - r * .8) + '" y="' + (y - r * .8) + '" width="' + r * 1.6 + '" height="' + r * 1.6 + '" rx="' + r * .25 + '" fill="' + cor + '"/>';
  return '<circle cx="' + x + '" cy="' + y + '" r="' + r * .85 + '" fill="' + cor + '"/>'; }
/* As paletas de cada direção (o greybox não tem cor de assunto: só forma). */
const P = {
  greybox: { fundo: '#EFEFEF', papel: '#FFFFFF', tinta: '#222', apoio: '#666', fio: '#DDD', estrada: '#C9C9C9', borda: '#B5B5B5', seta: '#FFFFFF',
    casa: ['#FFFFFF', '#FFFFFF', '#FFFFFF'], forma: ['#555', '#555', '#555'], esp: { desafio: ['#FFFFFF', '#555', '#555'], atalho: ['#FFFFFF', '#555', '#555'], sorte: ['#FFFFFF', '#555', '#555'],
    descanso: ['#FFFFFF', '#999', '#999'] }, largada: ['#333', '#FFF'], a: '#222', b: '#888', acao: '#444', acaoSombra: '#222', trilho: '#E2E2E2', ponte: '#BBBBBB', campo: '#E6E6E6' },
  A: { fundo: '#FFF4DC', papel: '#FFFFFF', tinta: '#3B2A4A', apoio: '#584A66', fio: '#EAD9B5', estrada: '#EFD8A4', borda: '#E0C384', seta: '#FFFFFF',
    casa: ['#FFE6DD', '#DFEEFF', '#DAF5EA'], forma: ['#F0643F', '#2F8EEB', '#1FA57A'], esp: { desafio: ['#F1ECFF', '#5B3FC4', '#8B6CF0'], atalho: ['#FFF4D1', '#8A5A00', '#F2B200'],
    sorte: ['#FFFFFF', '#F0643F', '#FFB300'], descanso: ['#F4F0FB', '#7A5BD0', '#C9B8F8'] }, largada: ['#3B2A4A', '#FFC533'], a: '#FF5A36', b: '#7C5CF0',
    acao: '#FF7A59', acaoSombra: '#D9573A', trilho: '#F3E7CB', ponte: '#D9A866', campo: '#FFF4DC' },
  B: { fundo: '#EAF4D9', papel: '#FFFFFF', tinta: '#2E3B26', apoio: '#4E5D45', fio: '#D2E3B8', estrada: '#E9D3A1', borda: '#CDAF6E', seta: '#FFFFFF',
    casa: ['#FFFFFF', '#FFFFFF', '#FFFFFF'], forma: ['#F0643F', '#2F8EEB', '#1FA57A'], esp: { desafio: ['#FFFFFF', '#5B3FC4', '#5B3FC4'], atalho: ['#FFFFFF', '#8A5A00', '#8A5A00'],
    sorte: ['#FFFFFF', '#E0532F', '#E0532F'], descanso: ['#FFFFFF', '#7A5BD0', '#7A5BD0'] }, largada: ['#2E3B26', '#FFD24A'], a: '#FF5A36', b: '#7C5CF0',
    acao: '#2E9B5F', acaoSombra: '#1F7546', trilho: '#DCE8C6', ponte: '#B98A4E', campo: '#DDEDC4' },
  C: { fundo: '#FBF3E6', papel: '#FFFDF8', tinta: '#4A3A2E', apoio: '#6B5A4C', fio: '#EADBC4', estrada: '#F3E2C4', borda: '#E3C99C', seta: '#C9A46A',
    casa: ['#FCD9CB', '#CFE3F7', '#CDEBDD'], forma: ['#C8532F', '#2F6FB0', '#2E8A64'], esp: { desafio: ['#E6DDF7', '#5B3FC4', '#5B3FC4'], atalho: ['#FBE7B0', '#8A5A00', '#8A5A00'],
    sorte: ['#FFFDF8', '#C8532F', '#E0A33A'], descanso: ['#EFE9F7', '#7A5BD0', '#7A5BD0'] }, largada: ['#4A3A2E', '#F6D27A'], a: '#E2502F', b: '#6E54D8',
    acao: '#C8532F', acaoSombra: '#9A3E22', trilho: '#EFE2CB', ponte: '#D2B07A', campo: '#FBF3E6' } }[d];
const rs = document.documentElement.style;
[['--fundo', P.fundo], ['--papel', P.papel], ['--tinta', P.tinta], ['--apoio', P.apoio], ['--fio', P.fio], ['--a', P.a], ['--acao', P.acao], ['--acao-sombra', P.acaoSombra], ['--trilho', P.trilho]].forEach(([k, v]) => rs.setProperty(k, v));
let s = '';
const L = 88, organico = d === 'C';
/* o campo de dentro (região comum do miolo) */
if (d === 'B') {
  s += '<rect x="0" y="0" width="' + LARG + '" height="' + ALT + '" rx="40" fill="' + P.campo + '"/>';
  [[260, 260, '#CFE6AE'], [780, 560, '#CFE6AE']].forEach(([x, y, c]) => { s += '<ellipse cx="' + x + '" cy="' + y + '" rx="120" ry="70" fill="' + c + '"/>'; });
  [[230, 560], [300, 600], [800, 230], [870, 270]].forEach(([x, y]) => { s += '<circle cx="' + x + '" cy="' + y + '" r="22" fill="#9CCB7A"/><rect x="' + (x - 3) + '" y="' + (y + 16) + '" width="6" height="14" rx="3" fill="#8C6A44"/>'; });
} else if (d !== 'greybox') s += '<rect x="' + (MAR + 70) + '" y="' + (MAR + 70) + '" width="' + (LARG - 2 * MAR - 140) + '" height="' + (ALT - 2 * MAR - 140) + '" rx="40" fill="' + P.campo + '" opacity=".0"/>';
/* a estrada contínua, por baixo das casas */
const rx = organico ? 150 : 40;
s += '<rect x="' + MAR + '" y="' + MAR + '" width="' + (LARG - 2 * MAR) + '" height="' + (ALT - 2 * MAR) + '" rx="' + rx + '" fill="none" stroke="' + P.borda + '" stroke-width="' + (organico ? 118 : 112) + '"/>';
s += '<rect x="' + MAR + '" y="' + MAR + '" width="' + (LARG - 2 * MAR) + '" height="' + (ALT - 2 * MAR) + '" rx="' + rx + '" fill="none" stroke="' + P.estrada + '" stroke-width="' + (organico ? 108 : 102) + '"/>';
/* as pontes (atalhos): só um tabuleiro calmo, sem água nem corrimão */
[[4, 11], [18, 25]].forEach(([a, b]) => { const p = centro(a), q = centro(b);
  const p0 = { x: p.x, y: p.y + (p.lin === R - 1 ? -60 : 60) }, p1 = { x: q.x + (q.col === C - 1 ? -60 : 60), y: q.y };
  const cx = (p0.x + p1.x) / 2 + (LARG / 2 - (p0.x + p1.x) / 2) * .25, cy = (p0.y + p1.y) / 2 + (ALT / 2 - (p0.y + p1.y) / 2) * .25;
  const dd = 'M' + p0.x + ' ' + p0.y + ' Q' + cx + ' ' + cy + ' ' + p1.x + ' ' + p1.y;
  s += '<path d="' + dd + '" fill="none" stroke="' + P.ponte + '" stroke-width="22" stroke-linecap="round" opacity="' + (d === 'greybox' ? 1 : .55) + '"/>';
  s += '<path d="' + dd + '" fill="none" stroke="' + P.fundo + '" stroke-width="14" stroke-dasharray="4 8" opacity=".5"/>'; });
/* as casas (nas posições lógicas 0 a 27) e as setas do sentido entre elas */
const pos = organico ? i => { const p = centro(i); const canto = (p.col === 0 || p.col === C - 1) && (p.lin === 0 || p.lin === R - 1);
  if (!canto) return p; return { x: p.x + (p.col === 0 ? 30 : -30), y: p.y + (p.lin === 0 ? 30 : -30), col: p.col, lin: p.lin }; } : centro;
for (let i = 0; i < 28; i++) { const a = pos(i), b = pos(i + 1), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  s += '<path d="M-5 -8 L4 0 L-5 8" transform="translate(' + mx + ' ' + my + ') rotate(' + ang + ')" fill="none" stroke="' + P.seta + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'; }
for (let i = 0; i < 28; i++) { const c = CIRC[i], p = pos(i), w = organico ? 84 : L, raio = organico ? 42 : 20;
  let fill, borda, dentro = '';
  if (c.tipo === 'largada') { fill = P.largada[0]; borda = P.largada[1]; dentro = ic('bandeira', p.x, p.y - 12, 32, P.largada[1]) + '<text x="' + p.x + '" y="' + (p.y + 30) + '" text-anchor="middle" font: font-size="14" font-weight="800" fill="' + P.largada[1] + '">LARGADA</text>'; }
  else if (c.tipo === 'assunto') { const k = ASSUNTO(i); fill = P.casa[k]; borda = d === 'B' ? P.forma[k] : '#FFFFFF'; dentro = forma(k, p.x, p.y, 38, P.forma[k]); }
  else { const e = P.esp[c.tipo]; fill = e[0]; borda = e[2]; dentro = ic({ desafio: 'raio', atalho: 'ponte', sorte: 'presente', descanso: 'lua' }[c.tipo], p.x, p.y, 44, e[1]); }
  s += '<rect x="' + (p.x - w / 2) + '" y="' + (p.y - w / 2) + '" width="' + w + '" height="' + w + '" rx="' + raio + '" fill="' + fill + '" stroke="' + borda + '" stroke-width="' + (c.tipo === 'assunto' && d !== 'B' ? 3 : 4) + '"' +
    (c.tipo === 'descanso' ? ' stroke-dasharray="7 6"' : '') + '/>' + dentro; }
/* o miolo: só o dado (e o rótulo no lúdico); a meta perto da largada */
const cx = LARG / 2, cy = ALT / 2;
s += '<circle cx="' + cx + '" cy="' + cy + '" r="84" fill="' + P.papel + '" fill-opacity=".6" stroke="' + P.acao + '" stroke-width="5"/>';
s += '<rect x="' + (cx - 50) + '" y="' + (cy - 50) + '" width="100" height="100" rx="22" fill="#fff" stroke="' + P.tinta + '" stroke-width="5"/>';
[[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]].forEach(([a, b]) => { s += '<circle cx="' + (cx + a * 26) + '" cy="' + (cy + b * 26) + '" r="9.5" fill="' + P.tinta + '"/>'; });
s += '<text x="' + cx + '" y="' + (cy + 124) + '" text-anchor="middle" font-size="24" font-weight="800" fill="' + P.apoio + '">Toque no dado</text>';
const lg = centro(0);
s += '<g><rect x="' + (lg.x + 70) + '" y="' + (lg.y - 172) + '" width="250" height="74" rx="18" fill="' + P.papel + '" stroke="' + P.fio + '" stroke-width="2"/>' + ic('bandeira', lg.x + 100, lg.y - 145, 26, P.tinta) +
  '<text x="' + (lg.x + 122) + '" y="' + (lg.y - 136) + '" font-size="24" font-weight="800" fill="' + P.tinta + '">Meta: 2 voltas</text><text x="' + (lg.x + 88) + '" y="' + (lg.y - 110) + '" font-size="15" fill="' + P.apoio + '">Passou pela largada: surpresa!</text></g>';
/* os peões EM CIMA da casa: a Ana na 11 (a vez), a Nath na 9 */
function peao(casa, cor, letra, daVez) { const p = pos(casa);
  return (daVez ? '<circle cx="' + p.x + '" cy="' + p.y + '" r="44" fill="' + cor + '" opacity=".22"/>' : '') + '<ellipse cx="' + p.x + '" cy="' + (p.y + 30) + '" rx="26" ry="7" fill="#000" opacity=".15"/>' +
    '<circle cx="' + p.x + '" cy="' + p.y + '" r="31" fill="#fff" stroke="' + cor + '" stroke-width="7"/><text x="' + p.x + '" y="' + (p.y + 10) + '" text-anchor="middle" font-size="28" font-weight="800" fill="' + cor + '">' + letra + '</text>'; }
s += peao(9, P.b, 'N', false) + peao(11, P.a, 'A', true);
document.getElementById('t').innerHTML = s;
const leg = document.getElementById('leg');
leg.innerHTML = (d === 'greybox' ? ['círculo, triângulo e quadrado: assuntos', 'raio: desafio', 'ponte: atalho', 'presente: sorte', 'lua: descanso'] : ['● Frações', '▲ Horas e minutos', '■ Multiplicação', 'raio: desafio vale o dobro', 'ponte: atalho', 'presente: sorte', 'lua: descanso']).map(t => '<span>' + t + '</span>').join('');
document.getElementById('lado').innerHTML = '<div class="cartao vez"><div class="fig">A</div><div><small>Agora é a vez de</small><b>Ana</b></div></div>' +
  '<button class="botao">Rolar o dado</button>' +
  '<div class="cartao"><div class="jog"><div class="fig">A</div><div><b>Ana</b><div style="font-size:14px;color:var(--apoio)">Volta 1 de 2</div><div class="trilho"><i><b style="width:39%;background:' + P.a + '"></b></i><i></i></div></div></div>' +
  '<div class="jog"><div class="fig" style="border-color:' + P.b + ';color:' + P.b + '">N</div><div><b>Nath</b><div style="font-size:14px;color:var(--apoio)">Volta 1 de 2</div><div class="trilho"><i><b style="width:32%;background:' + P.b + '"></b></i><i></i></div></div></div></div>';
document.getElementById('rot').textContent = { greybox: 'Greybox: só forma, posição e sentido', A: 'Direção A: estrada contínua (correção no tema atual)', B: 'Direção B: parque com campo e árvores', C: 'Direção C: trilha de livro ilustrado, cantos curvos' }[d] + ' | protótipo, não é o app';
</script></body></html>`;
fs.writeFileSync(path.join(__dirname, 'prototipos.html'), html);
console.log('prototipos.html escrito');
