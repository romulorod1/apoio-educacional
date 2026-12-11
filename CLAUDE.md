<!-- INICIO do bloco gerado de AGENTS.md por sincronizar_perfil.py; agents-sha256=c1929e9877db02c4950c9366709e9e11ac8c59230091f84c07834ccebfbde249; corpo-sha256=fe95272dde2a011dfd94dce138e38cc3608f5bf817debb0001df990e97d37ed9. Edite o AGENTS.md, não este bloco. -->
# Apoio Educacional: perfil do projeto para agentes

O núcleo de cada agente (idioma, autorização, segredos, isolamento, evidência) vem das instruções globais da
ferramenta. Aqui fica só o que é deste projeto. O processo detalhado está no `README.md` ("Testes e portão" e
"Publicar uma alteração"); os jogos têm entrada própria em `docs/game-studio/README.md`. Em conflito, vale o código: os workflows em `.github/workflows/` e o cabeçalho de `_teste/merge_seguro.js`.

- **Finalidade e usuários:** aplicativo (PWA offline) de agenda, folha de aula, fechamento mensal, biblioteca de
  exercícios e jogos pedagógicos de uma professora particular. Quem usa: a professora, alunos crianças e as famílias.
- **Stack:** JavaScript sem framework no navegador; `core.js` e `pdf.js` também rodam no Node; geradores da biblioteca
  em Python (`biblioteca/`); nuvem Firebase pela API REST, sem SDK; publicação pelo `publica-cloudflare.yml` depois do
  merge na `main`, conferida pelo `conferencia-no-ar.yml`.
- **Validação rápida** (antes do PR): `cd _teste && npm ci && cd ..` e depois `sh _teste/confere_tudo.sh --rapido`
  (cerca de 2 min, sem navegador).
- **Validação ampla:** `sh _teste/confere_tudo.sh` (com Chrome, mais de uma hora). No PR, o rótulo `pronto` a roda no
  CI; é obrigatório em todo PR antes do merge (o `merge_seguro` exige o check `portao-navegador` verde).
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
- **Merge:** só por `sh _teste/merge_seguro.sh <PR>`, nunca `gh pr merge` direto; a `main` é protegida. Não edite `CACHE`
  (`sw.js`) nem `VERSAO` (`app.js`): são gerados na publicação e o merge recusa o PR que os muda. PR que leva arquivo
  do site traz um `novidades/<nome>.txt` novo (uma linha por item; só linhas com `#` se não há novidade).
- **Não se aplica aqui:** a fila de bateria, a catraca de design e as regras financeiras de outros projetos.
- **Retomada:** jogos em `docs/game-studio/WORK_STATUS.md`; as demais frentes, no arquivo de retomada da configuração local.
<!-- FIM do bloco gerado de AGENTS.md -->

## Só para o Claude Code

O bloco acima é cópia gerada do `AGENTS.md`. Agentes: no máximo 2 ao mesmo tempo, cada um no seu worktree; brief fechado em `docs/game-studio/templates/BRIEF_FECHADO.md`.
