// Simula o jogo da memória solitário com memória perfeita (estratégia de Velleman e Warrington)
// e com memória nula (vira duas cartas ao acaso entre as não achadas). Conta tentativas (pares de viradas).
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function embaralha(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function perfeita(n, r) {
  const cartas = embaralha([...Array(2 * n).keys()].map(i => i >> 1), r);
  const achada = new Array(2 * n).fill(false);
  const vista = new Map(); // valor -> posições vistas e não achadas
  const conhecida = new Set();
  let tent = 0, pares = 0;
  const desconhecidas = () => cartas.map((_, i) => i).filter(i => !achada[i] && !conhecida.has(i));
  const registra = (i) => { conhecida.add(i); const v = cartas[i]; if (!vista.has(v)) vista.set(v, []); if (!vista.get(v).includes(i)) vista.get(v).push(i); };
  const tira = (v) => { for (const i of vista.get(v)) { achada[i] = true; conhecida.delete(i); } vista.delete(v); pares++; };
  while (pares < n) {
    tent++;
    let parConhecido = null;
    for (const [v, pos] of vista) if (pos.length === 2) { parConhecido = v; break; }
    if (parConhecido !== null) { tira(parConhecido); continue; }
    const d1 = desconhecidas(); const a = d1[Math.floor(r() * d1.length)];
    const va = cartas[a];
    const jaVista = vista.has(va) && vista.get(va).length === 1;
    registra(a);
    if (jaVista) { tira(va); continue; }
    const d2 = desconhecidas(); const b = d2[Math.floor(r() * d2.length)];
    registra(b);
    if (cartas[b] === va) { tira(va); }
  }
  return tent;
}

function nula(n, r) {
  const cartas = embaralha([...Array(2 * n).keys()].map(i => i >> 1), r);
  const achada = new Array(2 * n).fill(false);
  let tent = 0, pares = 0;
  while (pares < n) {
    tent++;
    const livres = cartas.map((_, i) => i).filter(i => !achada[i]);
    const a = livres.splice(Math.floor(r() * livres.length), 1)[0];
    const b = livres[Math.floor(r() * livres.length)];
    if (cartas[a] === cartas[b]) { achada[a] = achada[b] = true; pares++; }
  }
  return tent;
}

const N = 20000;
console.log('pares | memória perfeita: média, p10, p90, máx | erros forçados (média) | memória nula: média');
for (const n of [3, 4, 6, 8, 10, 12]) {
  const r = rng(12345 + n);
  const xs = []; for (let k = 0; k < N; k++) xs.push(perfeita(n, r));
  xs.sort((a, b) => a - b);
  const med = xs.reduce((s, x) => s + x, 0) / N;
  const r2 = rng(999 + n); let s2 = 0; for (let k = 0; k < 2000; k++) s2 += nula(n, r2);
  const formula = (3 - 2 * Math.log(2)) * n + 7 / 8 - 2 * Math.log(2);
  console.log(`${n} | ${med.toFixed(2)}, ${xs[Math.floor(N * 0.1)]}, ${xs[Math.floor(N * 0.9)]}, ${xs[N - 1]} | ${(med - n).toFixed(2)} | ${(s2 / 2000).toFixed(1)} | fórmula assintótica ${formula.toFixed(2)}`);
}
