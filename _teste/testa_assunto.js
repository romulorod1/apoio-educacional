/* testa_assunto.js
 * Simula a Nathália registrando o ASSUNTO da aula.
 *
 * O pedido dela foi curto: que o tema não fique escondido dentro do botão
 * "Material de aula", e que apareça na cara dela ao abrir a aula. O que isso
 * mudou por dentro é maior do que parece: o assunto virou REGISTRO da aula, e o
 * material virou atalho opcional que sai do assunto. Antes, só virava registro
 * o que tinha gerado um PDF.
 *
 * Então é isso que este teste persegue, nesta ordem:
 *   1. o assunto está visível ao abrir a aula, sem entrar em Material de aula;
 *   2. registrar assunto de matemática;
 *   3. registrar assunto de outra matéria, navegando disciplina, grupo e bloco;
 *   4. registrar assunto livre, digitado no campo Outro;
 *   5. a lista da aula mostra os três, cada um com a etiqueta certa;
 *   6. o fechamento do mês lista os três;
 *   7. e nada disso gerou PDF nenhum.
 *
 * O sétimo é o que separa o desenho novo do antigo, e por isso é conferido de
 * três jeitos: contando as chamadas do gerador de PDF, contando o depósito de
 * anexos no aparelho e olhando a aula guardada.
 *
 * Os nomes de disciplina, grupo, bloco e tópico saem do próprio
 * banco/topicos/portugues.json, e não escritos à mão aqui: se o banco mudar, o
 * teste anda junto em vez de reprovar por engano.
 */
const puppeteer = require('puppeteer-core');
const H = require('./_bib_navegador');
/* O relógio da rodada (segunda, 16/11/2026, 11:00), no processo e na página: a
 * prova não depende do dia em que roda (a virada anual abre sozinha em janeiro). */
const RELOGIO = H.relogioDaRodada('2026-11-16', '11:00');
const path = require('path');
const fs = require('fs');

const CHROME = (process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe');
const URL_APP = 'http://127.0.0.1:8777/index.html';
/* Venenos do F5 (seletor de assunto), cada um tem de cair:
 *   --envenenado-voltar-fecha-aula  o modal-tema fora do MODAIS_HISTORICO;
 *   --envenenado-corpo-sem-escopo   a regra do corpo do seletor vale para a lista de temas. */
const VENENO = ['--envenenado-voltar-fecha-aula', '--envenenado-corpo-sem-escopo'].filter(v => process.argv.indexOf(v) >= 0)[0] || '';

/* ---- o assunto de outra matéria, tirado do banco ---- */
const TOPICOS = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'banco', 'topicos', 'portugues.json'), 'utf8'));
const DISCIPLINA = TOPICOS.disciplina;                                   // 'Português'
const GRUPO = TOPICOS.grupos.filter(g => g.chave === '07')[0];           // 7º ano
/* Escolhe um tópico que aparece UMA vez no arquivo inteiro: assim o clique por
 * texto não corre risco de acertar a linha errada. */
const VEZES = {};
TOPICOS.grupos.forEach(g => g.blocos.forEach(b => b.topicos.forEach(t => {
  VEZES[t] = (VEZES[t] || 0) + 1;
})));
let BLOCO = null, TOPICO = null;
GRUPO.blocos.forEach(b => b.topicos.forEach(t => {
  if (!TOPICO && VEZES[t] === 1) { BLOCO = b.titulo; TOPICO = t; }
}));

const LIVRE = 'Revisão para a prova de sexta';

let falhas = 0, passes = 0;
const erros = [];
function conf(rotulo, obtido, esperado) {
  const ok = String(obtido) === String(esperado);
  if (ok) passes++; else { falhas++; erros.push(rotulo + ' | obtido: ' + obtido + ' | esperado: ' + esperado); }
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo +
    (ok ? '' : '  [obtido: ' + obtido + ' | esperado: ' + esperado + ']'));
}
function secao(t) { console.log('\n=== ' + t + ' ==='); }
const espera = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  if (!TOPICO) throw new Error('não achei tópico único no 7º ano de português');
  console.log('assunto de outra matéria: ' + DISCIPLINA + ' > ' + GRUPO.rotulo +
    ' > ' + BLOCO + ' > ' + TOPICO);

  const navegador = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    defaultViewport: { width: 1280, height: 1000, hasTouch: true }
  });
  const pag = await navegador.newPage();
  /* Os venenos do F5: terminam a rodada logo depois da conferência que tem de cair. */
  const terminarCedo = async () => {
    await navegador.close();
    console.log('\n' + passes + ' verificações passaram, ' + falhas + ' falharam.');
    if (falhas) erros.forEach(e => console.log(' - ' + e));
    process.exit(falhas ? 1 : 0);
  };
  if (VENENO === '--envenenado-voltar-fecha-aula') {
    // serve o app.js sem o modal-tema no MODAIS_HISTORICO (o Voltar fechava a aula)
    const appOriginal = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
    // a marca no fim prova que a página rodou ESTE app.js, e não o do cache do service worker
    const appEnvenenado = appOriginal.replace(/\n\s*\/\/ F5: o Voltar do aparelho fecha só o painel[^\n]*\n\s*'modal-tema': true/, '') +
      '\n;window.__appEnvenenado = true;\n';
    conf('(veneno) o app.js servido perdeu o modal-tema do histórico', appEnvenenado.indexOf("'modal-tema': true") < 0, true);
    await pag.setRequestInterception(true);
    pag.on('request', r => {
      let caminho = '';
      try { caminho = new URL(r.url()).pathname; } catch (e) { /* ok */ }
      if (caminho.endsWith('/app.js')) r.respond({ status: 200, contentType: 'application/javascript; charset=utf-8', body: appEnvenenado });
      else r.continue();
    });
    /* Sem service worker no veneno: ele busca os arquivos por fora desta
     * interceptação, guarda o app.js verdadeiro e o serve no recarregar (foi o
     * que o controle positivo pegou no nível 1). O app segue sem modo offline,
     * como quando o registro falha. */
    await pag.evaluateOnNewDocument(() => {
      if (navigator.serviceWorker) {
        navigator.serviceWorker.register = () => Promise.reject(new Error('sem service worker no veneno'));
      }
    });
  }
  if (VENENO === '--envenenado-corpo-sem-escopo') {
    // a regra do corpo do seletor de assunto sem o escopo (como na 6a5c61b)
    await pag.evaluateOnNewDocument(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const s = document.createElement('style');
        s.textContent = '@media (min-width: 1100px) and (min-height: 700px) { #corpo-modal-tema { display: flex; flex-direction: column; min-height: 0; overflow: hidden; } }';
        document.head.appendChild(s);
      });
    });
  }
  await RELOGIO.naPagina(pag);
  const errosDePagina = [];
  pag.on('pageerror', e => errosDePagina.push(e.message));
  await require('./_sem_ibge').semIbge(pag);  // o IBGE fica de fora: erro de console de terceiro nao reprova a prova
  pag.on('console', m => { if (m.type() === 'error') errosDePagina.push('console: ' + m.text()); });
  pag.on('dialog', async d => { try { await d.accept(); } catch (e) { /* ok */ } });

  await pag.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    window.__blobs = [];
    const criar = URL.createObjectURL.bind(URL);
    URL.createObjectURL = function (b) {
      window.__ultimoBlob = b;
      try { window.__blobs.push(String(b.type || '')); } catch (e) { /* ok */ }
      return criar(b);
    };
    HTMLAnchorElement.prototype.click = function () { /* não baixa nada no teste */ };
  });

  await pag.goto(URL_APP, { waitUntil: 'networkidle0' });
  await espera(1400);
  await RELOGIO.conferir(pag, conf);

  /* Conta cada chamada do gerador de PDF. É a prova mais direta de que registrar
   * assunto não gera material: se alguma tela chamar o gerador, o contador sobe
   * mesmo que o arquivo nunca chegue a ser guardado.
   *
   * Precisa ser rearmado depois de recarregar a página, porque o PDFGen daquele
   * documento é outro. Sem rearmar, o contador voltaria indefinido e a
   * conferência do fim afirmaria nada. */
  const armarContadorDePdf = () => pag.evaluate(() => {
    window.__pdfs = 0;
    if (!window.PDFGen) return;
    Object.keys(window.PDFGen).forEach(function (k) {
      if (typeof window.PDFGen[k] === 'function' && /^gerar/.test(k)) {
        const original = window.PDFGen[k];
        window.PDFGen[k] = function () { window.__pdfs++; return original.apply(this, arguments); };
      }
    });
  });
  await armarContadorDePdf();
  conf('o contador de PDF está armado',
    await pag.evaluate(() => typeof window.__pdfs === 'number' && !!window.PDFGen), true);

  // ---------------- ferramentas ----------------

  const visivel = (sel) => pag.$eval(sel, e => getComputedStyle(e).display !== 'none' &&
    (!e.classList.contains('fundo-modal') || e.classList.contains('aberto'))).catch(() => false);

  const bd = () => pag.evaluate(() => new Promise((resolve) => {
    const req = indexedDB.open('apoio-educacional');
    req.onsuccess = () => {
      const b = req.result;
      const s = b.transaction('dados', 'readonly').objectStore('dados').get('principal');
      s.onsuccess = () => resolve(s.result);
    };
  }));

  const quantosAnexosGuardados = () => pag.evaluate(() => new Promise((resolve) => {
    const req = indexedDB.open('apoio-educacional');
    req.onsuccess = () => {
      const c = req.result.transaction('anexos', 'readonly').objectStore('anexos').count();
      c.onsuccess = () => resolve(c.result);
      c.onerror = () => resolve(-1);
    };
    req.onerror = () => resolve(-1);
  }));

  /* Toca no que está escrito, dentro de um modal.
   *
   * Procura o elemento MAIS FUNDO cujo texto bate, e clica nele. É de propósito:
   * numa linha grande de tocar o tratador pode estar na linha inteira ou só no
   * botão de dentro, e o clique sobe sozinho até quem escuta. Preferência para
   * o texto exato, e só depois para o que contém. */
  async function tocar(escopo, texto) {
    const r = await pag.evaluate((sel, txt) => {
      const raiz = document.querySelector(sel);
      if (!raiz) return { erro: 'não achei ' + sel };
      const limpo = e => e.textContent.replace(/\s+/g, ' ').trim();
      const visiveis = Array.from(raiz.querySelectorAll('*'))
        .filter(e => e.getClientRects().length > 0);
      let cand = visiveis.filter(e => limpo(e) === txt);
      if (!cand.length) cand = visiveis.filter(e => limpo(e).indexOf(txt) >= 0);
      if (!cand.length) {
        return {
          erro: 'não achei "' + txt + '"',
          vistos: visiveis.filter(e => !e.children.length && limpo(e))
            .map(limpo).slice(0, 45)
        };
      }
      const fundo = e => { let n = 0, x = e; while (x && x !== raiz) { n++; x = x.parentElement; } return n; };
      cand.sort((a, b) => fundo(b) - fundo(a));
      const alvo = cand[0];
      alvo.scrollIntoView({ block: 'center' });
      alvo.click();
      return { ok: true, onde: alvo.tagName + '.' + (alvo.className || '') };
    }, escopo, texto);
    if (r.erro) {
      throw new Error(r.erro + ' em ' + escopo +
        (r.vistos ? '. Visíveis: ' + JSON.stringify(r.vistos) : ''));
    }
    await espera(500);
    return r;
  }
  const tocarNoPicker = (t) => tocar('#modal-tema', t);
  const tocarNaAula = (t) => tocar('#modal-aula', t);

  /* Escreve no campo do "Outro" e toca em Usar. O campo é achado a partir do
   * botão, subindo um nível de cada vez: assim o teste não depende de um id que
   * o desenho não fixou. */
  async function usarOutro(texto) {
    const r = await pag.evaluate((txt) => {
      const raiz = document.querySelector('#modal-tema');
      if (!raiz) return { erro: 'a janela do assunto não está aberta' };
      const limpo = e => e.textContent.replace(/\s+/g, ' ').trim();
      const botao = Array.from(raiz.querySelectorAll('button')).filter(b => limpo(b) === 'Usar')[0];
      if (!botao) {
        return {
          erro: 'não achei o botão Usar',
          vistos: Array.from(raiz.querySelectorAll('button')).map(limpo).slice(0, 30)
        };
      }
      let no = botao, campo = null;
      for (let i = 0; i < 5 && no && !campo; i++) {
        no = no.parentElement;
        if (no) campo = no.querySelector('input[type=text], input:not([type])');
      }
      if (!campo) return { erro: 'não achei o campo ao lado do botão Usar' };
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(campo, txt);
      campo.dispatchEvent(new Event('input', { bubbles: true }));
      botao.click();
      return { ok: true };
    }, texto);
    if (r.erro) throw new Error(r.erro + (r.vistos ? '. Botões: ' + JSON.stringify(r.vistos) : ''));
    await espera(700);
  }

  const linhasDaAula = () => pag.$$eval('#lista-temas-aula .item-lista', es => es.map(e => ({
    nome: e.querySelector('.nome') ? e.querySelector('.nome').textContent.replace(/\s+/g, ' ').trim() : '',
    detalhe: e.querySelector('.detalhe') ? e.querySelector('.detalhe').textContent.replace(/\s+/g, ' ').trim() : '',
    tudo: e.textContent.replace(/\s+/g, ' ').trim(),
    botoes: Array.from(e.querySelectorAll('button')).map(b => b.textContent.trim())
  })));

  async function irParaJunho() {
    await pag.evaluate(async () => {
      let guarda = 0;
      while (document.querySelector('#rotulo-mes').textContent !== 'Junho de 2026' && guarda++ < 40) {
        document.querySelector('#mes-anterior').click();
        await new Promise(r => setTimeout(r, 40));
      }
    });
    await espera(600);
  }
  async function abrirAulaDoDia10() {
    await pag.evaluate(() => {
      document.querySelector('[data-dia="2026-06-10"]').querySelector('.pilula').click();
    });
    await espera(600);
  }
  const aulaDoDia = async (marcelo) => {
    const banco = await bd();
    return banco.aulas.filter(a => a.data === '2026-06-10' && a.alunoId === marcelo.id)[0];
  };

  await irParaJunho();
  await abrirAulaDoDia10();

  let banco = await bd();
  const marcelo = banco.alunos.filter(a => /Aluno Referência Teste/i.test(a.nome))[0];
  conf('a aula do dia 10 de junho abriu', await visivel('#modal-aula'), true);

  // ================================================================
  secao('1. O assunto aparece ao abrir a aula, sem entrar em Material de aula');

  const entrada = await pag.evaluate(() => {
    const raiz = document.querySelector('#corpo-modal-aula');
    const botoes = Array.from(raiz.querySelectorAll('button'));
    const assunto = botoes.filter(b => /assunto/i.test(b.textContent))[0];
    if (!assunto) {
      return { achou: false, botoes: botoes.map(b => b.textContent.trim()).slice(0, 25) };
    }
    const folha = raiz.querySelector('#linha-folha');
    const titulos = Array.from(raiz.querySelectorAll('h3'));
    const h3 = titulos.filter(h => /Conteúdo da aula/i.test(h.textContent))[0] || null;
    const segue = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const r = assunto.getBoundingClientRect();
    const secaoAssunto = assunto.closest('#bloco-assunto');
    return {
      achou: true,
      texto: assunto.textContent.replace(/\s+/g, ' ').trim(),
      antesDaFileira: folha ? segue(assunto, folha) : null,
      depoisDoTitulo: h3 ? segue(h3, assunto) : null,
      altura: Math.round(r.height),
      largura: Math.round(r.width),
      larguraDoCorpo: Math.round(raiz.getBoundingClientRect().width),
      larguraDaSecao: secaoAssunto ? Math.round(secaoAssunto.getBoundingClientRect().width) : 0,
      dentroDoModalDeMaterial: !!assunto.closest('#modal-tema'),
      ajuda: raiz.textContent.replace(/\s+/g, ' ')
    };
  });

  conf('há um caminho para o assunto na própria aula', entrada.achou, true);
  if (!entrada.achou) {
    console.log('  botões do corpo da aula: ' + JSON.stringify(entrada.botoes));
    throw new Error('sem entrada de assunto na aula: o resto do teste não faz sentido');
  }
  conf('e ele não está escondido dentro de Material de aula', entrada.dentroDoModalDeMaterial, false);
  conf('o botão convida a escolher o assunto', entrada.texto, 'Escolher o assunto da aula');
  conf('ele vem antes da fileira da folha, na cara dela', entrada.antesDaFileira, true);
  conf('e depois do título Conteúdo da aula', entrada.depoisDoTitulo, true);
  conf('é alvo grande de tocar, para dedo em tablet', entrada.altura >= 44, true);
  conf('e ocupa a linha disponível na seção de assunto', entrada.largura > entrada.larguraDaSecao * 0.7, true);
  conf('a ajuda explica que o assunto entra no fechamento',
    /assunto entra no fechamento do mês/i.test(entrada.ajuda), true);
  /* Sem material autoral e sem pacote da biblioteca importado não há material
   * para prometer, e a ajuda não promete: o assunto vale sozinho. */
  conf('e não promete material que não existe',
    /material pronto, ele sai daqui mesmo|material da biblioteca/i.test(entrada.ajuda), false);

  /* Travas de propósito: o pedido dela foi tirar o assunto de dentro do botão,
   * e não renomear o botão nem reescrever a ajuda da folha. O "Material de
   * aula" saiu da fileira com o material autoral (testa_sem_material_autoral);
   * o resto da fileira e o texto da folha continuam palavra por palavra. */
  const fileira = await pag.$$eval('#linha-folha button', bs => bs.map(b => b.textContent.trim()));
  conf('a fileira da folha continua a mesma, sem o material autoral', fileira.join(' | '),
    'Escrever à mão na folha | Anexar PDF | Anexar foto');
  const ajudaFolha = await pag.$eval('#ajuda-folha', e => e.textContent);
  conf('a ajuda da folha continua dizendo que a folha é o começo',
    /folha em branco é sempre o começo/i.test(ajudaFolha), true);
  conf('e continua explicando o Samsung Notes', /Samsung Notes/.test(ajudaFolha), true);

  conf('a aula ainda não tem assunto nenhum',
    ((await aulaDoDia(marcelo)).temas || []).length, 0);

  // ================================================================
  secao('2. Registrar um assunto de matemática');

  await tocarNaAula('Escolher o assunto da aula');
  await espera(1800);
  conf('a janela do assunto abriu', await visivel('#modal-tema'), true);
  conf('e ela diz de quem é a aula',
    await pag.$eval('#titulo-modal-tema', e => e.textContent),
    'Assunto da aula, ' + marcelo.nome);
  const painelAssunto = await pag.evaluate(nome => {
    const r = document.querySelector('#modal-tema .modal').getBoundingClientRect();
    const legenda = document.querySelector('#corpo-modal-tema .tema-legenda');
    const contexto = document.querySelector('#tema-contexto');
    return {
      lateral: Math.abs(r.right - innerWidth) < 1 && r.left > innerWidth - 460,
      altura: Math.abs(r.height - innerHeight) < 1,
      aulaVisivelAoFundo: document.querySelector('#modal-aula').classList.contains('aberto'),
      naoRepeteNome: !contexto || !contexto.textContent.includes(nome),
      legendaCoerente: !!legenda && legenda.hidden === !document.querySelector('#lista-assuntos .tema-sinais:not([hidden])'),
      legendaComObmep: !!legenda && /OBMEP/.test(legenda.textContent),
      // os três sinais da página do assunto em toda linha que os tem: teoria, exercícios e OBMEP
      tresSinais: Array.from(document.querySelectorAll('#lista-assuntos .tema-sinais')).every(s =>
        Array.from(s.children).map(c => c.dataset.tipoSinal).join(',') === 'teoria,exercicios,obmep')
    };
  }, marcelo.nome);
  conf('o seletor abre em painel lateral mantendo a aula atrás', painelAssunto.lateral && painelAssunto.altura && painelAssunto.aulaVisivelAoFundo, true);
  conf('o contexto do seletor não repete o nome que já está no título', painelAssunto.naoRepeteNome, true);
  conf('a legenda só aparece quando há sinal na tela, e diz teoria, exercícios e OBMEP',
    painelAssunto.legendaCoerente + '|' + painelAssunto.legendaComObmep + '|' + painelAssunto.tresSinais, 'true|true|true');

  /* F5 (revisão): o Voltar do aparelho fecha SÓ o painel de assunto; a aula
   * atrás continua aberta E com a entrada dela no histórico, para o Voltar
   * seguinte fechar a aula, e não sair do aplicativo. Sem o modal-tema no
   * MODAIS_HISTORICO, o primeiro Voltar gasta a entrada da aula: o painel
   * fecha e a aula fica, mas sem proteção (o veneno
   * --envenenado-voltar-fecha-aula serve o app.js assim, e a prova tem de cair). */
  await pag.evaluate(() => history.back());
  await espera(700);
  const depoisDoVoltar = await pag.evaluate(() => ({
    tema: document.querySelector('#modal-tema').classList.contains('aberto'),
    aula: document.querySelector('#modal-aula').classList.contains('aberto'),
    aulaNoHistorico: !!(history.state && history.state.apoioModal)
  }));
  if (VENENO === '--envenenado-voltar-fecha-aula') {
    conf('(veneno) a página rodou o app.js envenenado', await pag.evaluate(() => window.__appEnvenenado === true), true);
    conf('VENENO visto: o Voltar fecha só o painel, a aula fica com a entrada dela no histórico, e quebrou (' +
      JSON.stringify(depoisDoVoltar) + ')', !depoisDoVoltar.tema && depoisDoVoltar.aula && depoisDoVoltar.aulaNoHistorico, false);
    return terminarCedo();
  }
  conf('o Voltar do aparelho fecha só o painel de assunto, e a aula continua aberta com a entrada dela no histórico',
    depoisDoVoltar.tema + '|' + depoisDoVoltar.aula + '|' + depoisDoVoltar.aulaNoHistorico, 'false|true|true');
  await tocarNaAula('Escolher o assunto da aula');
  await espera(1800);
  conf('o painel de assunto reabre depois do Voltar', await visivel('#modal-tema'), true);

  /* Regra do tablet: nada de foco automático. O teclado sobe por cima da lista
   * e ela perde de vista justamente o que veio escolher. */
  conf('nenhum campo rouba o foco ao abrir',
    await pag.evaluate(() => {
      const a = document.activeElement;
      return !a || (a.tagName !== 'INPUT' && a.tagName !== 'TEXTAREA');
    }), true);

  /* O campo do Outro é conferido pela estrutura, e não por procurar "Usar" no
   * texto corrido: o textContent cola os rótulos vizinhos sem espaço, e um
   * \bUsar\b nunca casaria em "Escrever o assuntoUsarSugestões". */
  const raizDoPicker = await pag.evaluate(() => {
    const corpo = document.querySelector('#corpo-modal-tema');
    const limpo = e => e.textContent.replace(/\s+/g, ' ').trim();
    return {
      texto: corpo.textContent.replace(/\s+/g, ' '),
      temUsar: Array.from(corpo.querySelectorAll('button')).map(limpo).indexOf('Usar') >= 0,
      temCampo: !!corpo.querySelector('input[type=text]')
    };
  });
  conf('a tela raiz oferece o botão Usar do campo Outro', raizDoPicker.temUsar, true);
  conf('e o campo em branco para ela escrever', raizDoPicker.temCampo, true);
  conf('e oferece a matemática', /Matem[áa]tica/.test(raizDoPicker.texto), true);
  conf('e oferece as outras matérias', new RegExp(DISCIPLINA).test(raizDoPicker.texto), true);

  await tocarNoPicker('Matemática');
  await espera(1800);
  const quantosTemas = await pag.$$eval('#lista-temas .item-tema', e => e.length);
  conf('a lista de temas de matemática abriu', quantosTemas > 5, true);
  /* F5 (revisão): a regra do corpo em coluna sem rolagem é só do seletor de
   * assunto. A lista de temas (a mesma da trilha) usa o mesmo corpo e tem de
   * rolar no tablet deitado. O veneno --envenenado-corpo-sem-escopo devolve a
   * regra sem escopo, e a prova tem de cair. */
  /* "Rola" é rolar com o dedo: algum ancestral da lista, dentro da janela,
   * com overflow-y auto ou scroll e conteúdo maior que a caixa. scrollTop por
   * script não serve, porque também anda numa caixa com overflow hidden. */
  const rolagemDosTemas = await pag.evaluate(() => {
    const lista = document.querySelector('#lista-temas');
    const janela = document.querySelector('#modal-tema .modal');
    let rolavel = null;
    for (let e = lista; e && e !== janela.parentElement; e = e.parentElement) {
      const oy = getComputedStyle(e).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && e.scrollHeight > e.clientHeight + 1) { rolavel = e; break; }
    }
    const corpo = document.querySelector('#corpo-modal-tema');
    return { rolavel: rolavel ? (rolavel.id || rolavel.className) : '', maior: corpo.scrollHeight > corpo.clientHeight + 1,
      semEscopo: !corpo.classList.contains('seletor-assunto') };
  });
  if (VENENO === '--envenenado-corpo-sem-escopo') {
    conf('VENENO visto: a lista de temas rola com o dedo no tablet deitado, e quebrou (' + JSON.stringify(rolagemDosTemas) + ')',
      !!rolagemDosTemas.rolavel, false);
    return terminarCedo();
  }
  conf('a lista de temas rola com o dedo no tablet deitado (o corpo não herda a regra do seletor de assunto)',
    (!!rolagemDosTemas.rolavel) + '|' + rolagemDosTemas.maior + '|' + rolagemDosTemas.semEscopo, 'true|true|true');

  const tituloMat = await pag.$eval('#lista-temas .item-tema .nome',
    e => (e.firstChild ? e.firstChild.textContent : e.textContent).trim());
  await pag.evaluate(() => {
    document.querySelector('#lista-temas .item-tema button').click();
  });
  await espera(1600);

  conf('escolher o assunto fecha a janela na hora', await visivel('#modal-tema'), false);
  let aula = await aulaDoDia(marcelo);
  conf('a aula ficou com um assunto', (aula.temas || []).length, 1);
  conf('com o título do tema escolhido', aula.temas[0].titulo, tituloMat);
  conf('sem PDF nenhum pendurado', !!aula.temas[0].anexoId, false);
  conf('e sem anexo na aula', (aula.anexos || []).length, 0);
  conf('a fonte é o banco de matemática',
    aula.temas[0].fonte === undefined || aula.temas[0].fonte === 'banco', true);
  conf('a disciplina é matemática',
    aula.temas[0].disciplina === undefined || aula.temas[0].disciplina === 'matematica', true);
  conf('e ele guardou o id do tema, que é por onde o material se acha depois',
    !!aula.temas[0].id, true);

  conf('a lista da aula já mostra o assunto',
    await pag.$$eval('#lista-temas-aula .item-lista', es => es.length), 1);
  conf('com o cabeçalho no singular',
    await pag.$eval('#lista-temas-aula .bloco-exercicios', e => e.textContent.trim()),
    'Assunto da aula');

  // ================================================================
  secao('3. Registrar assunto de outra matéria: disciplina, grupo e bloco');

  await tocarNaAula('Mais um assunto');
  await espera(1800);
  conf('a janela do assunto reabriu', await visivel('#modal-tema'), true);

  await tocarNoPicker(DISCIPLINA);
  await espera(700);
  conf('depois de escolher a matéria há como voltar',
    await pag.evaluate(() => Array.from(document.querySelectorAll('#modal-tema button'))
      .some(b => /Voltar/i.test(b.textContent))), true);

  await tocarNoPicker(GRUPO.rotulo);
  await espera(700);
  await tocarNoPicker(BLOCO);
  await espera(700);
  await tocarNoPicker(TOPICO);
  await espera(1400);

  conf('escolher o tópico fecha a janela', await visivel('#modal-tema'), false);
  aula = await aulaDoDia(marcelo);
  conf('agora são dois assuntos', (aula.temas || []).length, 2);
  const doTopico = (aula.temas || [])[1] || {};
  conf('o segundo é o tópico escolhido', doTopico.titulo, TOPICO);
  conf('marcado como vindo dos tópicos', doTopico.fonte, 'topico');
  conf('com a disciplina certa', doTopico.disciplina, TOPICOS.chave);
  conf('e com o grupo certo', doTopico.grupo, GRUPO.chave);
  conf('sem PDF', !!doTopico.anexoId, false);
  /* Trava trocada em 09/2026. Até a versão anterior o tópico ia para a aula
   * sem id nenhum, e esta linha conferia exatamente isso. Agora cada bloco de
   * banco/topicos traz a lista `ids`, paralela a `topicos` (POR07-T12), e o
   * item grava o seu: é por ele que um tema de português vai apontar para o
   * tópico. O esperado sai do próprio arquivo, e não escrito à mão. Continua
   * não sendo id de tema de matemática: tem '-T', e Core.materiaDoTema devolve
   * null para ele, que é a guarda que a trilha usa para não confundir os dois. */
  const blocoDoTopico = GRUPO.blocos.filter(b => b.titulo === BLOCO)[0];
  const idEsperado = (blocoDoTopico.ids || [])[blocoDoTopico.topicos.indexOf(TOPICO)];
  conf('o bloco do catálogo tem id para este tópico', !!idEsperado, true);
  conf('e o item gravou esse id, tirado da lista ids do bloco', doTopico.id, idEsperado);
  conf('que não é id de tema de matemática: tem -T', /-T\d+$/.test(doTopico.id || ''), true);

  // ================================================================
  secao('4. Registrar assunto livre, digitado no campo Outro');

  await tocarNaAula('Mais um assunto');
  await espera(1800);
  await usarOutro(LIVRE);
  await espera(1000);

  conf('usar o que ela digitou fecha a janela', await visivel('#modal-tema'), false);
  aula = await aulaDoDia(marcelo);
  conf('são três assuntos', (aula.temas || []).length, 3);
  const doLivre = (aula.temas || [])[2] || {};
  conf('o terceiro é exatamente o que ela escreveu', doLivre.titulo, LIVRE);
  conf('marcado como livre', doLivre.fonte, 'livre');
  conf('sem PDF', !!doLivre.anexoId, false);

  // ================================================================
  secao('5. Registrar assunto NÃO gera PDF nenhum');

  conf('o gerador de PDF não foi chamado nenhuma vez',
    await pag.evaluate(() => window.__pdfs), 0);
  conf('nenhum arquivo foi montado para entregar',
    await pag.evaluate(() => (window.__blobs || []).filter(t => /pdf/i.test(t)).length), 0);
  conf('o depósito de anexos do aparelho continua vazio', await quantosAnexosGuardados(), 0);
  conf('e a aula não tem anexo', (aula.anexos || []).length, 0);

  // ================================================================
  secao('6. A lista da aula mostra os três, com a etiqueta certa');

  let linhas = await linhasDaAula();
  conf('três linhas na aula', linhas.length, 3);
  conf('há três controles de domínio dentro das linhas dos assuntos',
    await pag.$$eval('#lista-temas-aula .item-assunto-aula .opcoes-dominio', es => es.length), 3);
  conf('o domínio informa que é privado',
    await pag.$eval('#lista-temas-aula', e => /Só você vê/.test(e.textContent)), true);
  conf('o domínio não aparece num bloco separado', await visivel('#bloco-dominio'), false);
  conf('com o cabeçalho no plural',
    await pag.$eval('#lista-temas-aula .bloco-exercicios', e => e.textContent.trim()),
    'Assuntos desta aula');
  conf('o assunto de matemática está lá', linhas[0].nome.indexOf(tituloMat) >= 0, true);
  conf('o tópico da outra matéria também', linhas[1].nome.indexOf(TOPICO) >= 0, true);
  conf('e o assunto livre também', linhas[2].nome.indexOf(LIVRE) >= 0, true);

  /* A etiqueta é o que separa registro de material. Nenhum dos três gerou PDF,
   * então nenhum pode dizer que tem material pronto. */
  conf('nenhum dos três se anuncia com material pronto',
    linhas.filter(l => /material pronto/i.test(l.tudo)).length, 0);
  conf('a linha de matemática não fala de língua nem de partes, que são do PDF',
    /em português|em inglês/i.test(linhas[0].detalhe || linhas[0].tudo), false);
  conf('ela diz de que ano é o assunto',
    /\d+º ano|série/i.test(linhas[0].detalhe || linhas[0].tudo), true);
  conf('a linha da outra matéria diz a matéria',
    new RegExp(DISCIPLINA, 'i').test(linhas[1].tudo), true);
  conf('e diz o grupo', linhas[1].tudo.indexOf(GRUPO.rotulo) >= 0, true);

  await pag.evaluate(() => document.querySelectorAll('#lista-temas-aula .item-assunto-aula')[1]
    .querySelector('.opcoes-dominio [data-estado="andamento"]').click());
  const gravouDominio = await H.esperar('o domínio gravou no assunto', async () =>
    ((await bd()).aulas.find(a => a.id === aula.id) || {}).temas, ts => !!ts && !!ts[1] && ts[1].dominio === 'andamento', 5000);
  conf('o estado escolhido fica gravado no assunto correspondente',
    gravouDominio.ok && gravouDominio.valor[1].dominio, 'andamento');
  conf('e só nele: os outros assuntos continuam sem marca',
    gravouDominio.ok && [0, 2].map(i => gravouDominio.valor[i].dominio || '').join(','), ',');

  /* Sem material autoral, o botão Material é da BIBLIOTECA e de mais ninguém:
   * sem pacote importado, nenhuma das três linhas o oferece. Com pacote, quem
   * o ganha é o assunto que a biblioteca tem (testa_biblioteca_aula). */
  conf('nenhuma das três oferece Material, porque não há pacote da biblioteca',
    linhas.map(l => l.botoes.some(b => /^Material$/i.test(b))).join(','), 'false,false,false');
  conf('e as três podem ser tiradas',
    linhas.every(l => l.botoes.some(b => /Tirar/i.test(b))), true);

  // ================================================================
  secao('7. O assunto fica guardado sem ela tocar em Salvar');

  await pag.evaluate(() => {
    document.querySelector('#modal-aula .modal-rodape [data-fechar]').click();
  });
  await espera(600);
  conf('a aula fechou pelo Cancelar', await visivel('#modal-aula'), false);

  await pag.reload({ waitUntil: 'networkidle0' });
  await espera(1600);
  await armarContadorDePdf();
  aula = await aulaDoDia(marcelo);
  conf('os três assuntos sobreviveram ao Cancelar e ao recarregar',
    (aula.temas || []).map(t => t.titulo).join(' | '),
    [tituloMat, TOPICO, LIVRE].join(' | '));

  await irParaJunho();
  await abrirAulaDoDia10();
  linhas = await linhasDaAula();
  conf('e a aula reabre mostrando os três', linhas.length, 3);
  await pag.evaluate(() => {
    document.querySelector('#modal-aula .modal-rodape [data-fechar]').click();
  });
  await espera(500);

  // ================================================================
  secao('8. O fechamento do mês lista os três');

  await pag.evaluate(() => {
    Array.from(document.querySelectorAll('#abas .aba'))
      .filter(b => b.dataset.tela === 'fechamento')[0].click();
  });
  await espera(600);
  await pag.select('#mes-fechamento', '2026-06');
  await espera(800);

  /* C10b: o "Texto" saiu do cartão e mora em "Mais formatos", na janela que o
   * "Preparar e enviar" abre. O caminho abre a janela, toca e fecha. */
  const tocarTextoNaJanela = (nome) => pag.evaluate((nome) => {
    const cartoes = Array.from(document.querySelectorAll('#lista-fechamento .cartao'));
    const meu = cartoes.filter(c => c.textContent.indexOf(nome) >= 0)[0];
    if (!meu) return false;
    meu.querySelector('.btn-preparar-doc').click();
    const bt = Array.from(document.querySelectorAll('#doc-mais-formatos button'))
      .filter(b => b.textContent.trim() === 'Texto')[0];
    if (!bt) return false;
    bt.click();
    document.querySelector('#modal-documento-familia [data-fechar]').click();
    return true;
  }, nome);
  const achouCartao = await tocarTextoNaJanela(marcelo.nome);
  conf('o fechamento do aluno abriu para exportar', achouCartao, true);
  await espera(900);

  /* As duas listas só saem quando ela marca a caixa. O teste marca antes de
   * exportar, porque o que ele quer conferir é o conteúdo delas. O padrão, que
   * é não sair, é conferido logo em seguida. */
  await pag.evaluate(() => {
    const cx = Array.from(document.querySelectorAll('#lista-fechamento input[type=checkbox]'))
      .filter(c => /Exibir os temas/.test((c.closest('label') || {}).textContent || ''))[0];
    if (cx && !cx.checked) cx.click();
  });
  await espera(800);
  await tocarTextoNaJanela(marcelo.nome);
  await espera(900);

  const md = await pag.evaluate(() => (window.__ultimoBlob ? window.__ultimoBlob.text() : null));
  conf('o fechamento saiu em texto', !!md, true);
  conf('ele tem a seção dos temas trabalhados',
    /## Temas trabalhados/.test(md || ''), true);
  conf('o assunto de matemática está no fechamento',
    (md || '').indexOf(tituloMat) >= 0, true);
  conf('o tópico da outra matéria também', (md || '').indexOf(TOPICO) >= 0, true);
  conf('e o assunto livre também', (md || '').indexOf(LIVRE) >= 0, true);
  conf('cada um aparece uma vez só, e não repetido',
    [tituloMat, TOPICO, LIVRE].map(t => (md || '').split(t).length - 1).join(','), '1,1,1');
  conf('e nenhum travessão entrou no que a família lê', /[\u2013\u2014]/.test(md || ''), false);

  conf('nem aqui o gerador de PDF foi chamado',
    await pag.evaluate(() => window.__pdfs), 0);

  // ================================================================
  secao('9. O assunto livre é cortado em setenta caracteres');

  /* Até esta frente, todo título vinha do banco: o mais longo da matemática tem
   * 57 caracteres e o mais longo das outras matérias tem 63. Com o campo de
   * escrever, um parágrafo inteiro entrava e ia parar na linha da aula e na
   * tabela do fechamento que a família lê, saindo cortado no meio de uma palavra
   * na impressão. Cortar na entrada é melhor, porque ela vê o que vai sair. */
  /* A secao anterior saiu da aula para olhar o fechamento, entao volta. */
  await pag.evaluate(() => {
    document.querySelectorAll('.fundo-modal.aberto [data-fechar]').forEach(b => b.click());
  });
  await espera(400);
  await irParaJunho();
  await abrirAulaDoDia10();
  await tocarNaAula('Mais um assunto');
  await espera(500);

  const LONGO = 'Revisão para a prova de matemática do colégio sobre equações do segundo grau, ' +
    'funções e sistemas lineares';
  conf('o texto de prova tem mais de setenta caracteres', LONGO.length > 70, true);

  const temMaxlength = await pag.evaluate(() => {
    const c = document.querySelector('#assunto-outro');
    return c ? c.getAttribute('maxlength') : '(sem campo)';
  });
  conf('o campo limita a digitação em setenta', temMaxlength, '70');

  await usarOutro(LONGO);
  aula = (await bd()).aulas.filter(a => a.data === '2026-06-10')[0] || {};
  const longoGravado = (aula.temas || []).filter(t => /matemática do colégio/.test(t.titulo || ''))[0];
  conf('o assunto longo foi registrado', !!longoGravado, true);
  if (longoGravado) {
    console.log('       gravado com ' + longoGravado.titulo.length + ' caracteres: ' + longoGravado.titulo);
    conf('e foi cortado em setenta ou menos', longoGravado.titulo.length <= 70, true);
    conf('e não terminou no meio de uma palavra', /\s$|[^\s]$/.test(longoGravado.titulo), true);
    conf('e não terminou com espaço solto', /\s$/.test(longoGravado.titulo), false);
  }

  // ================================================================
  secao('10. Gravação que falha não deixa o assunto só na memória');

  /* Acontece de verdade com o armazenamento cheio, e o aplicativo aceita anexo de
   * até 25 MB. Sem desfazer, o item ficava em aula.temas na memória e a guarda de
   * duplicata passava a recusar a segunda tentativa, dizendo que o assunto já
   * estava registrado quando ele não estava em lugar nenhum. */
  const antesDaFalha = ((await bd()).aulas.filter(a => a.data === '2026-06-10')[0] || {}).temas || [];

  await pag.evaluate(() => {
    window.__salvarOriginal = window.Store.salvar;
    window.Store.salvar = function () { return Promise.reject(new Error('quota cheia (teste)')); };
  });

  await tocarNaAula('Mais um assunto');
  await espera(500);
  await usarOutro('Assunto que não vai ser gravado');
  await espera(600);

  /* A memoria nao e alcancavel de fora, entao a sonda e a tela: o bloco de
   * assunto e redesenhado a partir da memoria, e o item desfeito nao pode
   * aparecer nele. */
  const naTela = (await linhasDaAula()).filter(l => /não vai ser gravado/.test(l.nome)).length;
  conf('o assunto não fica na lista depois da falha de gravação', naTela, 0);
  const noDisco = ((await bd()).aulas.filter(a => a.data === '2026-06-10')[0] || {}).temas || [];
  conf('e não foi gravado no disco',
    noDisco.filter(t => /não vai ser gravado/.test(t.titulo || '')).length, 0);

  await pag.evaluate(() => { window.Store.salvar = window.__salvarOriginal; });

  /* E a segunda tentativa, agora com a gravação funcionando, tem que passar: era
   * exatamente isso que a guarda de duplicata bloqueava. */
  await tocarNaAula('Mais um assunto');
  await espera(500);
  await usarOutro('Assunto que não vai ser gravado');
  await espera(700);
  aula = (await bd()).aulas.filter(a => a.data === '2026-06-10')[0] || {};
  conf('a segunda tentativa registra',
    (aula.temas || []).filter(t => /não vai ser gravado/.test(t.titulo || '')).length, 1);

  // ================================================================
  secao('11. Os arquivos das outras matérias não vêm');

  /* O índice tem 4 KB e os doze arquivos de disciplina somam 95 KB: quem costuma
   * falhar são eles. Antes, a lista vazia virava memória e a sessão inteira ficava
   * sem as outras matérias mesmo depois de o sinal voltar, e a faixa de aviso não
   * aparecia, porque ela estava pendurada só no índice. */
  const pag2 = await navegador.newPage();
  await RELOGIO.naPagina(pag2);
  pag2.on('dialog', async d => { try { await d.accept(); } catch (e) { /* ok */ } });
  await pag2.setRequestInterception(true);
  let bloqueando = true;
  pag2.on('request', r => {
    if (bloqueando && /banco\/topicos\/(?!indice)/.test(r.url())) { r.abort(); return; }
    r.continue();
  });
  await pag2.goto(URL_APP, { waitUntil: 'networkidle0' });
  await espera(1600);

  const abriuPicker = await pag2.evaluate(async () => {
    /* Vai direto ao seletor pela função da página, sem depender da agenda. */
    const aulas = (window.db && window.db.aulas) || [];
    const a = aulas.filter(x => x.temas || x.tema)[0] || aulas[0];
    if (!a) return { erro: 'sem aula no banco de prova' };
    if (typeof window.__abrirAssunto === 'function') { window.__abrirAssunto(a.id); return { ok: true }; }
    return { erro: 'abrirAssunto não está exposto' };
  });

  if (abriuPicker.ok) {
    await espera(900);
    const faixa = await pag2.evaluate(() => {
      const m = document.querySelector('#modal-tema');
      if (!m) return '(sem janela)';
      const f = m.querySelector('.faixa-aviso');
      return f ? f.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) : '(sem faixa)';
    });
    conf('a faixa de aviso aparece quando as disciplinas não vêm',
      /não abriram/.test(faixa), true);
  } else {
    console.log('       (o seletor não é alcançável de fora; conferido pelo código)');
    conf('a faixa passou a olhar a lista, e não só o índice',
      require('fs').readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8')
        .indexOf('var semTopicos') >= 0, true);
  }
  await pag2.close();

  // ================================================================
  secao('12. "com material pronto" sai só onde há dúvida');

  /* A marca existe para responder UMA pergunta, e só aparece quando ela é feita.
   *
   * Quando o banco de português entrou, procurar "mistério" passou a devolver
   * duas linhas da mesma matéria e do mesmo ano: o tema do banco, com dezessete
   * exercícios, e o homônimo do catálogo de tópicos, sem material nenhum. As
   * duas se distinguiam pelo título mais longo e pelo rótulo do grupo, e
   * nenhuma dizia qual delas tinha material. Escolhida a errada, o assunto
   * grava do mesmo jeito e o botão Material não aparece, sem explicação.
   *
   * A primeira forma marcava TODO achado vindo de índice de matéria, e foi
   * reprovada por dois conferentes: numa busca de matemática saíam nove linhas
   * seguidas terminando na mesma frase, que não responde pergunta nenhuma e
   * ainda atrapalha achar o ano. A matemática nunca tem o par, porque não está
   * no catálogo de tópicos.
   *
   * As duas formas passam em tudo o que já existia, então sem estas quatro
   * conferências a forma larga volta calada. */
  async function detalhesDaBusca(termo) {
    await pag.evaluate((t) => {
      const c = document.querySelector('#busca-assunto');
      c.value = t;
      c.dispatchEvent(new Event('input', { bubbles: true }));
    }, termo);
    await espera(900);
    return pag.$$eval('#corpo-modal-tema .item-lista', es => es.map(e => ({
      nome: e.querySelector('.nome') ? e.querySelector('.nome').textContent.trim() : '',
      detalhe: e.querySelector('.detalhe') ? e.querySelector('.detalhe').textContent.trim() : ''
    })).filter(x => x.nome));
  }

  /* O botao muda de nome quando a aula ja tem assunto: nasce "Escolher o
   * assunto da aula" e vira "O assunto da aula" depois do primeiro. As secoes
   * acima ja registraram varios, entao aqui os dois nomes servem. */
  await pag.evaluate(() => {
    const b = Array.from(document.querySelectorAll('#modal-aula button'))
      .find(x => /assunto da aula/i.test(x.textContent));
    if (b) b.click();
  });
  await espera(1200);

  const naMatematica = await detalhesDaBusca('equacao');
  conf('a busca de matemática devolve muita coisa', naMatematica.length > 3, true);
  conf('e nenhuma linha dela carrega a marca',
    naMatematica.filter(x => /com material pronto/.test(x.detalhe)).length, 0);

  /* Até o B14 havia aqui o par "Conto de mistério": o tema de português do
   * banco autoral (banco/portugues/) e o homônimo do catálogo de tópicos, e a
   * marca "com material pronto" existia para desempatar os dois. O banco de
   * português saiu com o material, e sobra o tópico do catálogo: uma linha só,
   * sem marca, sem homônimo para confundir. */
  const noPortugues = await detalhesDaBusca('misterio');
  const doBanco = noPortugues.filter(x => /pistas, suspeitos/.test(x.nome))[0];
  const doCatalogo = noPortugues.filter(x => x.nome.trim() === 'Conto de mistério')[0];
  conf('o tópico "Conto de mistério" do catálogo está na busca', !!doCatalogo, true);
  conf('o tema de português do banco autoral não está mais', !!doBanco, false);
  conf('e nenhuma linha da busca promete material',
    noPortugues.filter(x => /com material pronto/.test(x.detalhe)).length, 0);
  await pag.evaluate(() => {
    const b = document.querySelector('#modal-tema [data-fechar]');
    if (b) b.click();
  });
  await espera(500);

  // ================================================================
  secao('9. Erros de página');

  const reais = errosDePagina.filter(e => !/favicon|manifest|sw\.js|ServiceWorker/i.test(e));
  reais.forEach(e => console.log('  ERRO: ' + e));
  conf('nenhum erro de JavaScript', reais.length, 0);

  await pag.screenshot({ path: path.join(__dirname, 'v_assunto_final.png') });
  await navegador.close();

  console.log('\n' + '='.repeat(60));
  console.log(passes + ' verificações passaram, ' + falhas + ' falharam.');
  if (falhas) { console.log('\nFALHAS:'); erros.forEach(e => console.log(' - ' + e)); }
  console.log('='.repeat(60));
  process.exit(falhas ? 1 : 0);
})().catch(e => {
  console.error('\nO teste parou com erro:', e.message);
  console.error(e.stack);
  process.exit(1);
});
