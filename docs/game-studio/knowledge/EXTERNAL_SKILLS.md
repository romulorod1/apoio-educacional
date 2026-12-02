# Skills externas: levantamento (somente leitura)

Data de consulta: 2026-12-02. Método: `gh api` (metadados, árvore, conteúdo) e WebFetch. Os SKILL.md foram baixados como texto para leitura em pasta temporária e nunca executados. Nenhum script, instalador, hook ou comando dos repositórios foi rodado.

Decisão de projeto (já tomada): nada é instalado. As skills próprias do projeto citam as externas como referência, com link e síntese própria, sem copiar texto.

Convenção: FATO LIDO = visto na fonte nesta data. INFERÊNCIA = julgamento nosso.

## 1. Repositórios

| Repositório | Existe | Licença (API) | Cabeça (sha) | Data do commit | Arquivos | Observação |
|---|---|---|---|---|---|---|
| gamedev-skills/awesome-gamedev-agent-skills | sim | Apache-2.0 | 93d39af1870675611f2542b4aa417cd42b2314a0 | 2026-11-30T08:07:53Z | 295 | branch main; 80 SKILL.md na árvore (79 skills mais o router); 12.811 estrelas; não arquivado |
| bindaksu/gamedev-skills | sim | MIT | 1ec60d3ba6585021c8d16a5c6db77c8c14425d9e | 2026-11-21T17:16:16Z | 196 | branch master; 46 SKILL.md na árvore; a descrição da API diz 41 skills e o commit diz 46: inconsistência do próprio repositório; 8 estrelas |
| qiuaoru-coder/game-design-agent-skills | sim | MIT | 29e8c759ca26c6bd4f337744b647dc728bf322b6 | 2026-08-25T20:07:02Z | 37 | branch main; 3 skills (gameplay-mechanism-designer, game-design-reality-check, game-gmt-review); 11 estrelas; contém `dist/*.zip` |

FATO LIDO adicional:
- Awesome: contém `scripts/*.py`, `tests/`, `.claude-plugin/marketplace.json`, `docs/INSTALLATION.md`. Skill create-game-assets traz `scripts/asset_report.py` (PEP 723, `uv run`).
- Studio (bindaksu): contém `install.sh`, `.githooks/pre-commit`, `tools/leak_guard.py`, `tools/validate.py`. O frontmatter de cada SKILL.md lido declara `license: MIT`.
- Design (qiuaoru): contém `scripts/validate_skills.py` e zips em `dist/`. Skills voltadas ao Codex (`agents/openai.yaml`).
- As cinco skills do Awesome lidas não têm campo `license` no frontmatter (só name e description); vale a Apache-2.0 do repositório. A API mostra o sha do momento da consulta; o Awesome foi atualizado hoje (updated_at), então o sha pode mudar.

INFERÊNCIA: o Awesome é o mais mantido e checado em engines reais; o Studio é amplo, orientado a jogo mobile de serviço contínuo (monetização, LiveOps, Unity); o Design é pequeno e de método, não de interface.

## 2. Especificação do formato (agentskills.io)

FATO LIDO em https://agentskills.io/specification (a raiz agentskills.io não foi aberta, só a página de especificação):
- Um skill é uma pasta com `SKILL.md` obrigatório; opcionais `scripts/`, `references/`, `assets/`.
- Frontmatter YAML: `name` (obrigatório, 1 a 64 caracteres, só minúsculas, números e hífens, sem hífen no começo, no fim nem duplo, igual ao nome da pasta) e `description` (obrigatório, 1 a 1024 caracteres, diz o que faz e quando usar). Opcionais: `license`, `compatibility` (até 500), `metadata` (mapa texto para texto), `allowed-tools` (experimental).
- Carregamento progressivo em três níveis: metadados (cerca de 100 tokens, no início), corpo do SKILL.md (recomendado abaixo de 5000 tokens, carregado na ativação), recursos sob demanda. Manter o SKILL.md abaixo de 500 linhas e as referências a um nível de profundidade.
- Há validador de referência (`skills-ref validate`). Não foi instalado nem rodado.

INFERÊNCIA: nossas skills próprias seguem esse formato (nome igual à pasta, descrição com "quando usar", corpo curto, detalhes em `references/`), sem depender do validador.

## 3. Candidatas

Legenda de decisão: ADOTAR = ler como referência e citar com link e síntese própria. IGNORAR = não usar.

### 3.1 Awesome (Apache-2.0)

Caminho base: `skills/disciplines/<nome>/SKILL.md`.

| Skill | Existe (caminho) | Linhas | Decisão |
|---|---|---|---|
| game-ui-ux | sim, skills/disciplines/game-ui-ux/SKILL.md | 187 | ADOTAR |
| create-game-assets | sim, skills/disciplines/create-game-assets/SKILL.md | 209 | ADOTAR parcial |
| game-feel | sim, skills/disciplines/game-feel/SKILL.md | 191 | ADOTAR parcial |
| input-systems | sim, skills/disciplines/input-systems/SKILL.md | 261 | IGNORAR |
| level-design | sim, skills/disciplines/level-design/SKILL.md | 240 | ADOTAR parcial |

**game-ui-ux.** FATO LIDO: regras de HUD e menu independentes de engine; interface ligada a eventos em vez de consulta a todo quadro; pilha de telas; texto mínimo de 26 px a 1080p em console/TV e 18 px em PC, escalável a 200%; cor nunca como único sinal (somar ícone, forma ou rótulo); texto com informação de jogo com contraste mínimo de 4,5:1; verificação em vários tamanhos de tela. Riscos: exemplos em Godot e Unity; manda "pedir ao usuário para desligar o mouse" e rodar a engine em linha de comando (não fazemos). Sem monetização. Utilidade para tabuleiro SVG/HTML: a ideia de a interface reagir a eventos de estado (vez, posição, resultado) e a regra "cor mais forma". Redundante com Studio ui-designer e accessibility-specialist. Decisão: ADOTAR como referência lida, só os princípios; o código de engine não serve.

**create-game-assets.** FATO LIDO: guia de arte consistente (fase de estilo, manifesto de ativos, verificar em contexto e na escala real, registrar procedência e licença de cada ativo, aviso de uso de IA). Riscos: manda rodar `scripts/asset_report.py` e `build_preview_sheet.py` via `uv run`, e usar ferramenta de geração de imagem (não faremos). Utilidade: manifesto com origem e licença por ativo; família de ativos com paleta, contorno e proporção constantes. Decisão: ADOTAR parcial: só o manifesto de procedência e a regra de família visual; ignorar scripts e geração.

**game-feel.** FATO LIDO: efeitos proporcionais por camadas (tiers), 2 a 3 canais por evento, easing, opção de reduzir movimento e piscadas (no máximo 3 por segundo, WCAG 2.3.1). Riscos: foco em tremor de tela e hit-stop (impróprios para tabuleiro infantil); código Godot. Decisão: ADOTAR parcial: só "feedback proporcional ao evento" e "opção de reduzir movimento".

**input-systems.** FATO LIDO: ações nomeadas, zona morta de analógico, remapeamento, teclado e controle em Godot. Irrelevante para toque em tablet; comando de auditoria em Godot headless. Decisão: IGNORAR.

**level-design.** FATO LIDO: métricas medidas do jogo real, verificação de alcance e de travamento num grafo de salas, ritmo em dente de serra com descanso antes do pico, "guiar com luz, linhas e marcos em vez de paredes". Riscos: scripts Godot headless (não rodamos). Utilidade: tratar o tabuleiro como grafo e checar que toda casa é alcançável e que o atalho com ponte nunca prende o peão; descanso antes de desafio. Decisão: ADOTAR parcial: só a ideia do grafo verificável e do ritmo.

### 3.2 Studio (bindaksu, MIT)

Caminho base: `skills/<nome>/SKILL.md`.

| Skill | Existe | Linhas | Decisão |
|---|---|---|---|
| gamedev-level-layout-designer | sim | 233 | ADOTAR parcial |
| gamedev-ui-designer | sim | 333 | ADOTAR |
| gamedev-ux-designer | sim | 269 | ADOTAR |
| gamedev-reviewer | sim | 254 | ADOTAR parcial |
| gamedev-technical-artist | sim | 310 | IGNORAR |
| gamedev-accessibility-specialist | sim | 275 | ADOTAR |
| gamedev-qa-verifier | sim | 293 | IGNORAR |

**gamedev-level-layout-designer.** FATO LIDO: foco em tabuleiros match-3 e mapas de ação; "uma meta e no máximo um bloqueador novo por fase", ensinar, testar e combinar (teach, test, twist) com cadência heurística; tabelas de taxa de vitória. Riscos: fases difíceis tratadas como superfície de monetização; números calibrados para jogo de massa. Decisão: ADOTAR parcial: só "uma ideia nova por vez" e introduzir cada tipo de casa isolado antes de combinar. Ignorar as tabelas.

**gamedev-ui-designer.** FATO LIDO: tokens de design, estados de componente (desabilitado, vazio, carregando), desenhar em três tamanhos de tela lado a lado, anti-padrão "só matiz" (raridades só por cor ilegíveis para cerca de 8% dos homens, citado como heurística), texto sobre arte precisa de contorno, evitar texto embutido na imagem. Riscos: seções de loja e preços, handoff Figma e Unity. Utilidade: tokens por tema (nossos três visuais por idade) e composição em retrato e paisagem. Decisão: ADOTAR.

**gamedev-ux-designer.** FATO LIDO: mapa de fluxo, política de interrupções, progressão de revelação (no máximo 1 sistema novo por sessão nas primeiras 5), dica de no máximo 12 palavras dispensada ao agir, no máximo 5 opções primárias por decisão, feedback em até 100 ms, "nomear a meta da tela em 3 s" (todos rotulados como heurísticas no texto), anti-padrões "avalanche de pop-ups" e "navegação de carne misteriosa" (ícone sem rótulo). Riscos: LiveOps e monetização como contexto. Decisão: ADOTAR.

**gamedev-reviewer.** FATO LIDO: escala de severidade, achados de uma linha com local, severidade, problema e correção, roteiro de UX (alvos, estados, contraste, daltonismo). Riscos: grande parte é economia, compra no app e código de servidor. Decisão: ADOTAR parcial: só o formato do achado e o roteiro de UX.

**gamedev-technical-artist.** FATO LIDO: shaders, GPU de celular, compressão ASTC, atlas, orçamento de VFX. Nada para SVG/HTML infantil. Decisão: IGNORAR.

**gamedev-accessibility-specialist.** FATO LIDO: mapeada às Game Accessibility Guidelines e às diretrizes Xbox; padrões cognitivos: lembrete de objetivo sempre disponível, linguagem simples (nível de leitura aproximado de 6º a 8º ano, heurística), pausar em qualquer ponto, tutorial reabrível; anti-padrões "filtro de tela cheia" para daltonismo, "só segurar", "rótulo que envergonha" ("modo para bebês"); cor mais forma ou padrão por equipe. Riscos: trechos de leitor de tela em engine e escopo legal (CVAA, EAA), irrelevantes aqui. Decisão: ADOTAR.

**gamedev-qa-verifier.** FATO LIDO: estratégia de testes de jogo mobile, matriz de dispositivos, automação (AltTester, Appium), casos de compra no app, critérios de saída. Dependência de Unity e de lojas. Decisão: IGNORAR (a verificação do projeto é própria e já existe).

### 3.3 Design (qiuaoru, MIT)

**gameplay-mechanism-designer.** Existe em `gameplay-mechanism-designer/SKILL.md` (140 linhas, mais `references/` com 9 arquivos). FATO LIDO: expande semente de jogo em cadeia de mecânica, laço e sistema; "diagnosticar pela camada quebrada mais cedo" (metas ausentes, mudança de estado trivial, laço que não devolve estado mudado, ligação de sistema sem visibilidade para o jogador); "remover mecânicas órfãs e ligações decorativas; preferir um laço de decisão forte a uma pilha de recursos"; limites declarados: não prova diversão, acessibilidade nem viabilidade. Riscos: voltada ao Codex; sem comandos a executar nos trechos lidos. Redundância: baixa. Decisão: ADOTAR parcial: só o diagnóstico por camada e a regra contra elementos órfãos, que casam com a queixa de "componentes colocados isolados". As outras duas skills do repositório não foram lidas.

## 4. Redundâncias e resumo

- Interface, contraste e cor mais forma: game-ui-ux (Awesome), ui-designer e accessibility-specialist (Studio) dizem o mesmo; citar uma por tema (INFERÊNCIA).
- Fluxo e carga: ux-designer; roteiro de revisão: reviewer.
- Nenhuma candidata cobre tabuleiro de percurso. A queixa de organização (circuito sem leitura clara) sai de fontes de UX e Gestalt em SOURCES.md, não destas skills.

## 5. Como citar nas skills do projeto

Formato: nome, repositório, caminho, sha da consulta, licença. Escrever a síntese com palavras próprias; não colar trechos. Reconferir o sha antes de citar de novo, porque o Awesome muda quase todo dia.
