# Brief fechado (modelo)

Copie, preencha e mande ao subagente. Cabe em uma página; o que já é prática da casa não se repete, aponta-se (`process/PIPELINE.md`, seção 6).

```text
Frente: <nome curto>                 Modelo: <julgamento | executor forte | executor leve> (PIPELINE, seção 5)
Worktree e ramo: <caminho> / <ramo>  (só este worktree; nunca add -A na árvore compartilhada)

Objetivo (uma frase, o resultado e não a atividade):

Leia só (caminho e seção):
  - <arquivo>, seção <n>
  - <skill> (só a seção <x>)

Pode tocar:    <arquivos ou pastas>
Não toque:     <arquivos de outra frente, VERSAO, CACHE, ...>
Não faça:      <o que parece útil mas está fora>

Critério de aceitação (verificável):
  1. <prova X verde, com o número de verificações>
  2. <print Y sem sobreposição>
  3. <controle: a prova nova reprova no código antigo>

Provas a rodar: <comando>   (navegador só com a trava: trava_navegador.py pega <dono>)

Quando parar e devolver: <condição>; se falhar duas vezes no mesmo critério, devolva com o diagnóstico em vez de insistir.

Resposta (curta): commits (sha de git rev-parse), provas com placar, o que ficou de fora e por quê.
Checkpoint: <arquivo do plano> ganha uma linha ao fim.
```
