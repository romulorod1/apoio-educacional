/* testa_sistema_visual.js
 *
 * Trava do item B12 (sistema visual), sem navegador, no portão rápido:
 * 1. Nenhuma cor literal (hexadecimal, rgb(), rgba(), hsl(), white, black)
 *    fora do :root no styles.css. Cor nova entra como variável no :root. A
 *    única outra casa de cor literal são os blocos de tokens do jogo (J3): a
 *    regra no escopo das telas do jogo cujas declarações são TODAS --jogo-*.
 * 2. Toda letra do styles.css, já resolvidas as variáveis, é um dos cinco
 *    degraus da escala do sistema visual (F1, 09/11/2026): 12, 14, 16, 20 e
 *    24 px, escritos em rem (--letra-12 a --letra-24) para crescerem com a
 *    letra do aparelho. Até a F1 eram seis degraus em px (--letra-1 a -6).
 * 3. (J3) A letra do jogo: SÓ dentro das telas do jogo (#modal-jogo-trilha,
 *    #modal-jogo-comecar, #modal-jogo-fim, #modal-jogo-boneco e, no J5,
 *    #modal-jogo-album), a escala
 *    própria do jogo também vale: 28, 34, 40 e 46 px (e 16, 20 e 24), em rem.
 *    Fora delas, nada muda: 12 a 24 px. Os tokens do jogo têm um valor por
 *    visual (lúdico, do meio, sóbrio), e cada valor tem de caber.
 *
 * A contagem é a mesma do _teste/estatisticas_css.js, que gera o relatório de
 * antes e depois: a trava e o relatório não podem medir coisas diferentes.
 *
 * Venenos dos dois lados (trava-de-um-extremo-so): letra de 40 px fora do
 * jogo, o token do jogo usado fora dele, a letra fora da escala do jogo dentro
 * dele, e a cor solta fora do :root e fora dos tokens do jogo (inclusive
 * dentro do jogo, numa regra comum, e o token do jogo fora do escopo) TÊM de
 * reprovar; e do outro lado, a escala do jogo dentro dele, uma regra nova que
 * usa variável e uma cor citada só em comentário NÃO podem ser acusadas. Antes
 * de acreditar no zero, o instrumento prova que vê: as cores de dentro do
 * :root e dos tokens do jogo existem e são achadas quando tiradas do caminho.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const E = require('./estatisticas_css.js');

const TETO_TAMANHOS = 5;
const ESCALA = ['.75rem', '.875rem', '1rem', '1.25rem', '1.5rem'];
/* A escala do jogo: 16, 20, 24, 28, 34, 40 e 46 px. Dentro do jogo vale ela e
 * os dois degraus menores do sistema (12 e 14 px, as letras de apoio). */
const ESCALA_DO_JOGO = ['1rem', '1.25rem', '1.5rem', '1.75rem', '2.125rem', '2.5rem', '2.875rem'];
const NO_JOGO = ESCALA.concat(ESCALA_DO_JOGO.filter(t => ESCALA.indexOf(t) < 0));
const TETO_DO_JOGO = NO_JOGO.length;
let passes = 0, falhas = 0;
function conf(rotulo, obtido, esperado) {
  const ok = String(obtido) === String(esperado);
  if (ok) passes++; else {
    falhas++;
    console.error('  FALHA | ' + rotulo + ' | obtido: ' + obtido + ' | esperado: ' + esperado);
  }
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo);
}
function secao(t) { console.log('\n=== ' + t + ' ==='); }

/* O veredito da trava para um texto de CSS: lista de motivos (vazia = passa). */
function avaliar(css) {
  const lido = E.lerCss(css);
  const motivos = [];
  const soltas = E.coresSoltas(lido);
  soltas.forEach(s => motivos.push('cor solta ' + s.cor + ' (linha ' + s.linha + ' fora do :root e dos tokens do jogo)'));
  const p = E.tamanhosPorEscopo(lido);
  const tamanhos = Object.keys(p.sistema);
  if (tamanhos.length > TETO_TAMANHOS) motivos.push(tamanhos.length + ' tamanhos de letra: ' + tamanhos.join(', '));
  const fora = tamanhos.filter(t => ESCALA.indexOf(t) < 0);
  if (fora.length) motivos.push('tamanhos de letra fora da escala: ' + fora.join(', '));
  const doJogo = Object.keys(p.jogo);
  if (doJogo.length > TETO_DO_JOGO) motivos.push(doJogo.length + ' tamanhos de letra no jogo: ' + doJogo.join(', '));
  const foraJogo = doJogo.filter(t => NO_JOGO.indexOf(t) < 0);
  if (foraJogo.length) motivos.push('tamanhos de letra do jogo fora da escala do jogo: ' + foraJogo.join(', '));
  /* O token do jogo usado numa regra de fora do jogo: ali ele não tem valor, e
   * a cor ou a letra cai na herdada, calada. */
  const tokenFora = E.regras(lido.fora).filter(r => /var\(\s*--jogo-/.test(r.corpo) && !E.regraNoJogo(r.seletor)).map(r => r.seletor.trim());
  tokenFora.forEach(s => motivos.push('token do jogo usado fora do jogo: ' + s));
  /* Falha fechada: regra dentro de regra (o aninhamento do CSS novo) esta
   * leitura não entende, e a declaração de dentro escaparia da trava. */
  E.aninhamentos(lido.fora).forEach(s => motivos.push('aninhamento não suportado: ' + s.trim()));
  return { motivos, soltas: soltas.length, tamanhos: tamanhos.length, fora: fora.length, jogo: doJogo, foraJogo: foraJogo.length, tokens: lido.jogo.length, tokenFora: tokenFora.length };
}
const reprova = (css, re) => avaliar(css).motivos.some(m => re.test(m));

const css = fs.readFileSync(path.join(__dirname, '..', 'styles.css'), 'utf8');

secao('1. O instrumento vê');
const lido = E.lerCss(css);
const coresNaRaiz = lido.root.join('\n').match(/#[0-9A-Fa-f]{6}\b/g) || [];
conf('o :root tem cores escritas (o que a trava deixa passar existe)', coresNaRaiz.length > 10, true);
const semRaiz = E.coresSoltas({ fora: lido.root.join('\n').replace(/:root\s*\{/, '.x {'), vars: {} });
conf('tirado o :root do caminho, as mesmas cores são achadas', semRaiz.length >= coresNaRaiz.length, true);
const tam = E.tamanhosDeLetra(lido);
conf('os tamanhos usados são achados (há font-size na folha)', Object.keys(tam).length > 0, true);
conf('os tamanhos saem resolvidos das variáveis, em rem',
  Object.keys(tam).every(t => /^\d*\.?\d+rem$/.test(t)), true);
const coresNoJogo = lido.jogo.join('\n').match(/#[0-9A-Fa-f]{6}\b/g) || [];
conf('há blocos de tokens do jogo, com cores escritas (' + lido.jogo.length + ' blocos, ' + coresNoJogo.length + ' cores)', lido.jogo.length >= 3 && coresNoJogo.length > 20, true);
const semEscopo = E.coresSoltas({ fora: lido.jogo.join('\n').replace(/#modal-jogo-/g, '.fora-'), vars: {} });
conf('tirado o escopo do jogo, as mesmas cores dos tokens são achadas', semEscopo.length >= coresNoJogo.length, true);
const pReal = E.tamanhosPorEscopo(lido);
conf('as letras do jogo são achadas e vêm dos tokens, com um valor por visual (' + Object.keys(pReal.jogo).join(', ') + ')',
  Object.keys(pReal.jogo).filter(t => ESCALA.indexOf(t) < 0).length >= 3, true);

secao('2. O styles.css de agora');
const real = avaliar(css);
real.motivos.slice(0, 10).forEach(m => console.log('    ' + m));
conf('nenhuma cor literal fora do :root e dos tokens do jogo', real.soltas, 0);
conf('tamanhos de letra distintos fora do jogo dentro do teto de ' + TETO_TAMANHOS, real.tamanhos <= TETO_TAMANHOS, true);
conf('todo tamanho de letra fora do jogo é um degrau da escala (12, 14, 16, 20 e 24 px, em rem)', real.fora, 0);
conf('todo tamanho de letra do jogo é um degrau da escala do jogo (' + real.jogo.length + ' tamanhos)', real.foraJogo, 0);
conf('nenhuma regra de fora do jogo usa um token do jogo', real.tokenFora, 0);

secao('3. Venenos que TÊM de reprovar');
conf('cópia com uma cor hexadecimal solta reprova', reprova(css + '\n.veneno-cor { color: #123456; }\n', /#123456/), true);
const vRgba = avaliar(css + '\n.veneno-sombra { box-shadow: 0 1px 2px rgba(0, 0, 0, .3); }\n');
conf('cópia com um rgba() solto numa sombra reprova', vRgba.soltas, 1);
const vNome = avaliar(css + '\n.veneno-nome { background: white; }\n');
conf('cópia com um nome de cor solto reprova', vNome.soltas, 1);
conf('cópia com um tamanho fora da escala (27 px) reprova', reprova(css + '\n.veneno-tamanho { font-size: 27px; }\n', /tamanhos de letra/), true);
conf('cópia com letra de 11 px em rem (abaixo do menor degrau) reprova', reprova(css + '\n.veneno-11 { font-size: .6875rem; }\n', /\.6875rem/), true);
conf('cópia com um tamanho fora da escala escondido numa variável nova reprova',
  reprova(css.replace(/(:root\s*\{)/, '$1\n  --veneno-letra: 27px;') + '\n.veneno-var { font-size: var(--veneno-letra); }\n', /27px/), true);
// J3: a escala do jogo não vaza
conf('letra de 40 px FORA do jogo reprova', reprova(css + '\n.agenda-titulo-grande { font-size: 2.5rem; }\n', /fora da escala: .*2\.5rem/), true);
conf('letra de 40 px no atalho font, fora do jogo, reprova', reprova(css + '\n.veneno-atalho { font: 800 2.5rem/1.1 sans-serif; }\n', /fora da escala: .*2\.5rem/), true);
conf('o token de letra do jogo usado fora do jogo reprova (lá ele não tem valor)', reprova(css + '\n.btn-grande { font-size: var(--jogo-letra-40); }\n', /fora da escala: .*var\(--jogo-letra-40\)/), true);
conf('o token do jogo no atalho font, fora do jogo, reprova', reprova(css + '\n.btn-grande { font: 800 var(--jogo-letra-46)/1 sans-serif; }\n', /fora da escala: .*var\(--jogo-letra-46\)/), true);
conf('seletor que só começa parecido com o jogo (#modal-jogo-trilhas) é fora do jogo e reprova', reprova(css + '\n#modal-jogo-trilhas .x { font-size: 2.5rem; }\n', /fora da escala: .*2\.5rem/), true);
conf('seletor que cita o jogo mas começa fora dele (body #modal-jogo-trilha) reprova', reprova(css + '\nbody #modal-jogo-trilha .x { font-size: 2.5rem; }\n', /fora da escala: .*2\.5rem/), true);
conf('lista de seletores com um só de fora do jogo reprova', reprova(css + '\n#modal-jogo-trilha .x, .agenda .x { font-size: 2.5rem; }\n', /fora da escala: .*2\.5rem/), true);
// as lentes A e B do #260: o combinador de irmão sai da janela do jogo para o resto do app
conf('letra de 46 px por "~" depois da janela do jogo (no assistente) reprova',
  reprova(css + '\n#modal-jogo-trilha ~ #modal-assistente h3 { font-size: 2.875rem; }\n', /fora da escala: .*2\.875rem/), true);
conf('letra de 40 px por "+" depois da janela do jogo reprova',
  reprova(css + '\n#modal-jogo-fim + #modal-jogo-boneco ~ div .ass-texto { font-size: 2.5rem; }\n', /fora da escala: .*2\.5rem/), true);
conf('letra de 40 px por ":not(...) ~" reprova (o miolo do :not não esconde o combinador)',
  reprova(css + '\n#modal-jogo-trilha:not(.x) ~ * { font-size: 2.5rem; }\n', /fora da escala: .*2\.5rem/), true);
conf('cor por "~": o "bloco de tokens" que vaza para os irmãos é cor solta, e o uso dele é token fora do jogo',
  [reprova(css + '\n#modal-jogo-trilha ~ * { --jogo-veneno: #123456; }\n#modal-jogo-trilha ~ * .btn { color: var(--jogo-veneno); }\n', /cor solta #123456/),
    reprova(css + '\n#modal-jogo-trilha ~ * { --jogo-veneno: #123456; }\n#modal-jogo-trilha ~ * .btn { color: var(--jogo-veneno); }\n', /token do jogo usado fora do jogo: #modal-jogo-trilha ~ \* \.btn/)], [true, true]);
conf('cor por "+": o bloco de tokens no irmão seguinte é cor solta', reprova(css + '\n#modal-jogo-boneco + div { --jogo-veneno: #123456; }\n', /cor solta #123456/), true);
// a lente A do #260: a leitura das regras falha fechada (aninhamento e chave dentro de string)
conf('@media aninhado num seletor de fora do jogo (40 px dentro) reprova',
  reprova(css + '\n.agenda { @media (min-width: 1px) { font-size: 2.5rem; } }\n', /aninhamento não suportado: \.agenda/), true);
conf('regra aninhada antes de uma declaração de 40 px reprova',
  reprova(css + '\n.agenda { .a { color: var(--navy); } font-size: 2.5rem; }\n', /aninhamento não suportado: \.agenda/), true);
conf('@media aninhado no jogo com 27 px reprova',
  reprova(css + '\n#modal-jogo-trilha .a { @media (min-width:1px) { font-size: 1.6875rem; } }\n', /aninhamento não suportado: #modal-jogo-trilha \.a/), true);
conf('uma "}" dentro de string não fecha a regra: os 40 px depois dela são vistos e reprovam',
  reprova(css + '\n.agenda b::after { content: "}"; font-size: 2.5rem; }\n', /fora da escala: .*2\.5rem/), true);
conf('dentro do jogo, letra fora da escala do jogo (27 px) reprova', reprova(css + '\n#modal-jogo-trilha .x { font-size: 1.6875rem; }\n', /escala do jogo: .*1\.6875rem/), true);
conf('dentro do jogo, um token com um visual fora da escala (o sóbrio com 30 px) reprova',
  reprova(css + '\n#modal-jogo-trilha[data-visual="sobrio"] { --jogo-l-veneno: 1.875rem; }\n#modal-jogo-trilha { --jogo-l-veneno: 2.5rem; }\n#modal-jogo-trilha .x { font-size: var(--jogo-l-veneno); }\n',
    /escala do jogo: .*1\.875rem/), true);
conf('cor solta DENTRO do jogo, numa regra comum, reprova', reprova(css + '\n#modal-jogo-trilha .jt-x { color: #123456; }\n', /#123456/), true);
conf('token do jogo com cor FORA do escopo do jogo reprova', reprova(css + '\n.agenda { --jogo-veneno: #123456; }\n', /#123456/), true);
conf('variável que não é do jogo, com cor, no escopo do jogo reprova', reprova(css + '\n#modal-jogo-trilha { --outra-cor: #123456; }\n', /#123456/), true);
conf('o token de COR do jogo usado fora do jogo reprova (lá ele não tem valor)', reprova(css + '\n.agenda-botao { background: var(--jogo-coral); }\n', /token do jogo usado fora do jogo: \.agenda-botao/), true);
conf('bloco do jogo com token e uma declaração comum junto reprova', reprova(css + '\n#modal-jogo-trilha { --jogo-x: #ABCDEF; color: #123456; }\n', /#123456/), true);

secao('4. Do outro lado: o que NÃO pode ser acusado');
const okVar = avaliar(css + '\n.nova { color: var(--navy); font-size: var(--letra-14); }\n');
conf('regra nova que usa variável de cor e degrau da escala passa', okVar.motivos.length, 0);
const okComent = avaliar(css + '\n/* antes era #ABCDEF e font-size: 27px */\n.nova { color: var(--teal); }\n');
conf('cor e tamanho citados só em comentário não são acusados', okComent.motivos.length, 0);
const okSeletor = avaliar(css + '\n.tag.gold:hover, #FFF000 { border-color: var(--gold); }\n');
conf('nome de cor num seletor ou id não vira cor solta', okSeletor.soltas, 0);
const okRaiz = avaliar(css.replace(/(:root\s*\{)/, '$1\n  --cor-nova: #ABCDEF;'));
conf('cor nova declarada no :root passa', okRaiz.motivos.length, 0);
conf('a escala do jogo DENTRO do jogo passa (40 e 46 px, direto e pelo token)',
  avaliar(css + '\n#modal-jogo-trilha .x { font-size: 2.5rem; }\n#modal-jogo-boneco .y, #modal-jogo-comecar .y { font: 800 var(--jogo-letra-46)/1.1 sans-serif; }\n').motivos.length, 0);
conf('token novo do jogo, com cor, num bloco de tokens de um visual passa',
  avaliar(css + '\n#modal-jogo-trilha[data-visual="meio"], #modal-jogo-boneco[data-visual="meio"] { --jogo-nova: #ABCDEF; }\n').motivos.length, 0);
conf('o degrau do sistema dentro do jogo passa', avaliar(css + '\n#modal-jogo-fim .x { font-size: var(--letra-14); }\n').motivos.length, 0);
conf('dentro da janela do jogo, filho (">") e irmão de um descendente ("~" mais adiante) continuam no jogo',
  avaliar(css + '\n#modal-jogo-trilha > .jt .a ~ .b, #modal-jogo-trilha[data-visual="meio"] .c + .d { font-size: 2.5rem; }\n').motivos.length, 0);
conf('uma string com "{" e "}" numa regra comum não é acusada', avaliar(css + '\n.nova::after { content: "{ ok }"; color: var(--navy); }\n').motivos.length, 0);

console.log('\n' + '='.repeat(60));
console.log(passes + ' verificacoes passaram, ' + falhas + ' falharam.');
console.log('='.repeat(60));
if (falhas > 0) process.exit(1);
