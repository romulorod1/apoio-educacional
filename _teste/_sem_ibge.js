/* _sem_ibge.js
 *
 * A consulta do app ao IBGE (app.js, buscarIndicesDoIbge, ao abrir o fechamento
 * ou os ajustes) e um servico de terceiro. Numa prova que conta erro de console,
 * ela faz o resultado depender do IBGE naquele minuto: no PR #274 (11/12/2026) a
 * fatia 3 reprovou "nenhum erro de JavaScript" por um bloqueio de CORS do
 * servicodados.ibge.gov.br, e a repeticao da fatia custou 40 min no caminho
 * critico. O padrao da casa (amb.pagina do _bib_navegador, testa_carga_inicial,
 * testa_painel_valores) ja era recusar o fetch do IBGE dentro da pagina: o app
 * trata a recusa como "sem internet" e fica com o numero escrito no codigo.
 *
 *   await require('./_sem_ibge').semIbge(pag);   // antes do primeiro goto
 *
 * A leitura da resposta do IBGE continua provada sem rede (testa_dinheiro, secao
 * 12, com a forma exata da resposta). O testa_sem_ibge confere que toda prova de
 * navegador do portao que conta erro de console passa por aqui ou pelo
 * amb.pagina.
 */
'use strict';

async function semIbge(pag) {
  await pag.evaluateOnNewDocument(() => {
    const original = window.fetch;
    window.__tentativasIbge = 0;
    window.fetch = function (url) {
      if (String(url).indexOf('ibge') >= 0) {
        window.__tentativasIbge++;
        return Promise.reject(new Error('sem rede para o IBGE neste teste'));
      }
      return original.apply(this, arguments);
    };
  });
  return pag;
}

module.exports = { semIbge };
