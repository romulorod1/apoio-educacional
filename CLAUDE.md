<!-- INICIO do bloco gerado de AGENTS.md por sincronizar_perfil.py; agents-sha256=2eca0ef8678aac1f71d4b9c5003303fbb34f98931e577cadc1f55e0630d21886; corpo-sha256=2065b4c1a3fa1bc081b75858638f0d7c59f72fcfd57ea04521726c07e77b11dc. Edite o AGENTS.md, não este bloco. -->
# Apoio Educacional: perfil do projeto para agentes

O núcleo de cada agente (idioma, autorização, segredos, isolamento, evidência) vem das instruções globais da
ferramenta. Aqui fica só o que é deste projeto. O processo detalhado está no `README.md` ("Testes e portão" e
"Publicar uma alteração"); os jogos têm entrada própria em `docs/game-studio/README.md`. Em conflito, vale o README.

- **Finalidade e usuários:** aplicativo (PWA offline) de agenda, folha de aula, fechamento mensal, biblioteca de
  exercícios e jogos pedagógicos de uma professora particular. Quem usa: a professora, alunos crianças e as famílias.
- **Stack:** JavaScript sem framework no navegador; `core.js` e `pdf.js` também rodam no Node; geradores da biblioteca
  em Python (`biblioteca/`); nuvem Firebase pela API REST, sem SDK; publicação pelo `publica-cloudflare.yml` depois do
  merge na `main`, conferida pelo `conferencia-no-ar.yml`.
- **Validação rápida** (antes do PR): `cd _teste && npm ci && cd ..` e depois `sh _teste/confere_tudo.sh --rapido`
  (cerca de 2 min, sem navegador).
- **Validação ampla:** `sh _teste/confere_tudo.sh` (com Chrome, mais de uma hora). No PR, o rótulo `navegador` a roda no
  CI; é obrigatório quando o PR mexe em `sw.js`, `app.js` ou `index.html`.
- **Qualidade que se espera:**
  - exercício conceitualmente correto e adequado à série;
  - feedback claro para a criança;
  - acessibilidade, interação no tablet, progresso salvo e variedade;
  - o caso de referência do fechamento (dez encontros, 10:30 de aula, R$ 1.050,00) nunca muda.

  Conteúdo e jogos passam pelas lentes de revisão pedagógica e de produto já adotadas (`docs/game-studio/`).
- **Dados sensíveis e visibilidade:** o repositório é PÚBLICO e o app guarda dados de crianças. Nenhum material que
  identifique aluno ou família entra em código, teste, exemplo, print ou PR; exemplo novo usa só dado sintético.
  Conteúdo de terceiros (OBMEP, livros) fica fora: vai em pacote, importado pelo app.
- **Revisão independente:** toda PR tem revisão adversarial, registrada como comentário que cita o commit. Atenção
  dobrada em `nuvem.js`, `firestore.rules`, `storage.rules`, `sw.js` e na atualização do app.
- **Autonomia:** PR, revisão, merge e publicação sem pedir, com o portão verde (decisão do dono). Continuam com o dono as
  decisões de produto que mudam o jeito de a professora trabalhar e o conteúdo de terceiros com erro.
- **Merge:** só por `sh _teste/merge_seguro.sh <PR>`, nunca `gh pr merge` direto; a `main` é protegida. Mudou arquivo do
  pacote: suba o cache em `sw.js`. Numa release, atualize a `VERSAO` em `app.js` e acrescente uma entrada em `NOVIDADES`.
- **Não se aplica aqui:** a fila de bateria, a catraca de design e as regras financeiras de outros projetos.
- **Retomada:** jogos em `docs/game-studio/WORK_STATUS.md`; as demais frentes, no arquivo de retomada da configuração local.
<!-- FIM do bloco gerado de AGENTS.md -->

## Só para o Claude Code

O bloco acima é cópia gerada do `AGENTS.md`. Agentes: no máximo 2 ao mesmo tempo, cada um no seu worktree; brief fechado em `docs/game-studio/templates/BRIEF_FECHADO.md`.
