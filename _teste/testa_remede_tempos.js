/* testa_remede_tempos.js (sem navegador)
 *
 * A conta do remede_tempos_do_portao.js, sobre um log sintetico no formato do
 * Actions: o tempo de cada prova e o carimbo da linha dela menos o da anterior,
 * a contar do "=== com navegador ===". Controles: nome que e prefixo de outro,
 * linha que nao e resultado, prova fora da lista, mediana de varias rodadas e
 * prova nao medida que mantem o tempo antigo.
 */
'use strict';
const { temposDoLog, novaTabela } = require('./remede_tempos_do_portao.js');

let passes = 0, falhas = 0;
function conf(rotulo, obtido, esperado) {
  const ok = String(obtido) === String(esperado);
  if (ok) passes++; else falhas++;
  console.log((ok ? '  OK   ' : '  FALHA') + ' ' + rotulo + (ok ? '' : '  [obtido: ' + obtido + ' | esperado: ' + esperado + ']'));
}

const nomes = ['e2e', 'e2e_correcoes', 'atualizacao apos fechar', 'atualizacao --lista-encolhe', 'testa_busca'];
const log = [
  '2026-12-11T10:57:40.0000000Z ##[group]Run sh _teste/confere_tudo.sh --pedaco 3/8',
  '2026-12-11T10:57:46.0000000Z === sem navegador ===',
  '2026-12-11T10:57:47.0000000Z   ok      testa_busca              22 verificações passaram',
  '2026-12-11T10:57:47.2000000Z === com navegador ===',
  '2026-12-11T10:58:12.2000000Z   ok      testa_busca              22 verificações passaram, 0 falharam.',
  '2026-12-11T10:58:20.0000000Z   uma linha qualquer do meio',
  '2026-12-11T10:59:47.2000000Z   ok      e2e_correcoes            40 passaram, 0 falharam.',
  '2026-12-11T11:00:47.2000000Z   ok      e2e                      101 verificações passaram, 0 falharam.',
  '2026-12-11T11:00:52.2000000Z   ok      atualizacao apos fechar  4 passaram',
  '2026-12-11T11:00:57.2000000Z   ok      atualizacao --lista-encolhe 1 de 1',
  '2026-12-11T11:01:07.2000000Z   ok      prova_que_nao_esta_na_lista 3 passaram',
  ''
].join('\n');
const t = temposDoLog(log, nomes);
conf('a linha de antes do "com navegador" nao conta (testa_busca mede 25 s, nao 1)', t.testa_busca, 25);
conf('linha que nao e resultado nao zera a conta', t.e2e_correcoes, 95);
conf('nome que e prefixo de outro: e2e e e2e_correcoes nao se confundem', t.e2e, 60);
conf('nome com espacos', t['atualizacao apos fechar'], 5);
conf('nome com opcao (veneno) colada ao resultado', t['atualizacao --lista-encolhe'], 5);
conf('prova fora da lista nao entra', Object.keys(t).length, 5);
conf('log sem "com navegador" nao mede nada', Object.keys(temposDoLog(log.replace('=== com navegador ===', 'xx'), nomes)).length, 0);

const antiga = { e2e: 50, testa_busca: 20, sumida: 7, 'atualizacao apos fechar': 9 };
const { nova, medidos } = novaTabela([{ e2e: 60, testa_busca: 25 }, { e2e: 70 }, { e2e: 100, testa_busca: 31 }], antiga,
  ['e2e', 'testa_busca', 'atualizacao apos fechar', 'nova_sem_tempo']);
conf('mediana de tres rodadas', nova.e2e, 70);
conf('mediana de duas (media das duas do meio)', nova.testa_busca, 28);
conf('prova nao medida mantem o tempo antigo', nova['atualizacao apos fechar'], 9);
conf('e nao conta como medida', medidos.has('atualizacao apos fechar'), false);
conf('prova sem tempo nenhum fica fora (recebe a mediana no divide_portao)', 'nova_sem_tempo' in nova, false);
conf('prova que saiu do portao some da tabela', 'sumida' in nova, false);

console.log('\n' + passes + ' passaram, ' + falhas + ' falharam.');
process.exit(falhas ? 1 : 0);
