# Manifesto de assets dos jogos

Nenhum asset de terceiros entrou nesta revisão. Nenhuma imagem foi baixada.

| asset | onde | origem | licença |
|---|---|---|---|
| ícones do jogo (dado, raio, ponte, presente, lua, bandeira, duelo e outros) | `ICONES_DO_JOGO` no `app.js` | desenhados no próprio código (J1 a J5) | do projeto |
| estrada, setas, casas, peões, ponte, dado | gerados em SVG no `app.js` | desenhados no código | do projeto |
| bonecos (avatar) | `Jogos.desenharBoneco` no `jogos.js` | desenhados no código (J3, J6) | do projeto |
| Pipa (mascote) | `pipaDoJogo` no `app.js` | desenhada no código | do projeto |
| letras Baloo 2 e Nunito | `letras/` | Google Fonts | OFL 1.1 (licença em `letras/`) |
| sons | Web Audio no `app.js` | gerados no aparelho | sem arquivo |
| cenário do protótipo da trilha temática (árvores, cachoeira, lagoa, cabana, cristal, picos, pontes, placas), 02/12/2026 | `games/trilha-de-cartas/evidence/concepts/trilha-tematica/prototipo.html` (62 KB o arquivo inteiro; NÃO está no app) | desenhado no próprio arquivo, em SVG e CSS; nenhuma imagem gerada por IA nem baixada | do projeto |

Candidatos estudados e não usados: Kenney Board Game Info (CC0, `references/INDEX.md`, REF-10). Se algum dia entrar asset de fora, registre aqui a URL, a data, a licença do pacote e o SHA-256 do arquivo, e confira que a família visual combina com a gramática do `ART_DIRECTION.md`.

## No app desde a etapa de Game Polish (03/12/2026, ramo `jogos/mundo-polimento`)

| asset | arquivo no app | origem | licença | peso e memória | SHA-256 |
|---|---|---|---|---|---|
| cenário do mundo de aventura (paisagem), o baseline A aprovado | `arte/trilha-mundo-paisagem.webp` (1280 x 1024), no cache do service worker | o MESMO arquivo `prototipo/arte/A-paisagem.webp` descrito abaixo (gerado por IA em 02/12/2026, FLUX.2 klein 4B pelo Workers AI), copiado sem mudança | a da linha do cenário A, abaixo; aviso de IA: decisão do dono (documento 11, seção 10, item 6) | 341.296 bytes; 5,0 MB decodificada; o único arquivo novo no cache | `5af6d390314f1a1f8b2562cf518b820ce83ce70fece15a02e2dde4ba4122a518` (igual ao do protótipo) |
| casas, pontes, setas, personagens (raposa e coruja), ambiente, marcos | gerados no `app.js` (SVG) e no `styles.css` (CSS) | portados do protótipo e desenhados no código | do projeto | sem arquivo | |
| sons | Web Audio no `app.js` | sintetizados no aparelho | sem arquivo | | |

Retrato: a pintura própria de retrato foi tentada em 03/12/2026 às 06:24 (klein 4B, esboço `r2.png`, prompt `A_livro2.txt`) e voltou HTTP 429, sem consumo (a franquia do dia ainda estava gasta). Enquanto não houver pintura própria, o retrato mostra a composição de paisagem inteira, sem esticar.

## Assets da rodada "mundo de aventura" (02 e 03/12/2026): NENHUM está no app

São do protótipo em `games/trilha-de-cartas/evidence/concepts/mundo/prototipo/`. Só entram no app com a aprovação do dono, e a arte gerada por IA depende das decisões de licença e de aviso da seção 10 do `11-MUNDO-DE-AVENTURA.md`. **Aprovação de arte é do dono: nota de agente não aprova.**

| asset | arquivo | origem e ferramenta | licença | peso e memória | SHA-256 |
|---|---|---|---|---|---|
| cenário do conceito A (Livro de aventuras), paisagem; usado também esticado no retrato | `prototipo/arte/A-paisagem.webp` (1280 x 1024) | gerado por IA em 02/12/2026: Cloudflare Workers AI, modelo `@cf/black-forest-labs/flux-2-klein-4b`, com o esboço `esbocos/p2.png` como referência e o prompt de edição `prompts/A_livro2.txt`; escolhido entre os candidatos; convertido para WebP qualidade 82. Registro da chamada (prompt inteiro, tamanho, tempo, consumo) em `ferramentas/registro.jsonl`, linha `A_l3a.png` | o modelo é Apache 2.0 (página do modelo, lida em 02/12/2026); o Workers AI trata a saída como conteúdo do cliente; os termos da BFL, para onde a página do Cloudflare aponta, proíbem apresentar a saída como inteiramente feita por humano. **Protegibilidade por direito autoral: não respondida por nenhuma fonte; decisão do dono** | 341.296 bytes; 5,0 MB decodificada | `5af6d390314f1a1f8b2562cf518b820ce83ce70fece15a02e2dde4ba4122a518` |
| o bruto do mesmo cenário | `_previas/trilha-mundo/arte/brutos/A_l3a.png` (fora do commit) | idem, antes da conversão | idem | 1.226.814 bytes | `1883b950a2783fb2400895321de65da69608a74cabf05c91ec940ea38477a885` |
| cenário do conceito C (recorte derivado) | `prototipo/arte/C-paisagem.webp` | derivado do cenário A por script (`ferramentas/recorte.py`), sem chamada de IA | a mesma do cenário A | 206.706 bytes; 5,0 MB | `3c4cd1db7eba48cd9cbaf6b57eb7d0226f8be7d0a9ccf00f2c64f2d2d6ecb82a` |
| cenário do conceito D (ladrilhos), paisagem e retrato | `prototipo/arte/D-paisagem.webp`, `D-retrato.webp` | montado por script (`ferramentas/compor_hex.py`) com sprites do **Hexagon Pack, de Kenney Vleugels (www.kenney.nl)**; alguns ladrilhos foram tingidos (água, vale, neve) | **CC0** (texto do `License.txt` do próprio pacote: uso pessoal e comercial, crédito não obrigatório). Pacote baixado em 02/12/2026 de https://opengameart.org/content/hexagon-pack-310x (o site do autor só entrega o link por navegador) | 102.576 e 95.120 bytes; 5,0 e 4,8 MB | `443b3610a02f4b938bc7bb65d72ccb2f0432f38c616b36b5c405c66c86733ccb` e `8e7046c2accf2eb8b1145cd42619c6dcadb9bdb4484175e7e629a65aedeb8af0` |
| o pacote de sprites | `_previas/trilha-mundo/terceiros/kenney-hexagon-pack/hexagon-pack.zip` (fora do commit; só PNG e licença foram extraídos, nada foi executado) | Kenney | CC0 | 4.426.063 bytes | `e4847bf2142e1d808b59bd3039579d21dcce3a871370659598e9cb9ffad1c92c` |
| casas, pontes, setas, personagens (raposa e coruja, quatro expressões), emblemas, Pipa, efeitos de ambiente | dentro de `prototipo/index.html` | desenhados no próprio arquivo, em SVG e CSS | do projeto | 71.554 bytes o arquivo inteiro, com a simulação (03/12/2026) | |
| esboços que guiam a pintura | `ferramentas/esboco2.py` gera `p2.png` e `r2.png` | desenhados por script a partir de `geometria.py` | do projeto | | |

Gerados por IA e NÃO usados (ficam só em `_previas/trilha-mundo/arte/brutos/`, como registro das tentativas): `A_p1.png`, `A_sem1.png`, `A_int1.png`, `A_int2.png`, `A_l2a.png` (klein 4B) e `A_dev1.png` (FLUX.2 dev).

Rodada de 03/12/2026 (depois do checkpoint): **nenhum asset novo entrou no protótipo nem no app.** Ficam só como registro para a etapa de polimento, fora do commit:

| asset | onde | origem | licença | peso | SHA-256 |
|---|---|---|---|---|---|
| esboço 3 de paisagem (Montanha em rocha e neve, Rio corrente, nada sob as casas, pedras entre as colunas da esquerda; mesmos 28 centros) | `_previas/trilha-mundo/arte/esbocos/p3.png` (1280 x 1024) | desenhado por script (`ferramentas/esboco3.py paisagem`), a partir de `geometria.py`, em 03/12/2026; sem IA | do projeto | 488.136 bytes | `6d12aa969e439f8778568e4cd326f77d05451d6e3eca07e39a78afab7f97d75a` |
| esboço 3 de retrato | `_previas/trilha-mundo/arte/esbocos/r3.png` (1024 x 1184) | `ferramentas/esboco3.py retrato`, 03/12/2026; sem IA | do projeto | 461.655 bytes | `06fc5df1323773df8a10b4eebf8b2beb76a094673b10a37bc5c1530cb6ab8a06` |
| prompts de pintura sobre o esboço 3 (A, B e C) | `_previas/trilha-mundo/ferramentas/prompts/A_livro3.txt`, `B_diorama3.txt`, `C_recorte3.txt` | escritos por `montar_prompts3.py`, 03/12/2026; sem nome de jogo, estúdio, personagem ou artista | do projeto | 2,8 a 3,0 kB cada | |

A única chamada de imagem de 03/12 (`A3_p_a.png`, klein 4B, 06:09) voltou com HTTP 429 e não gerou arquivo; está no `registro.jsonl`.

Regras novas do manifesto:
- Todo asset gerado por IA leva: serviço, modelo exato, data, referência usada, arquivo do prompt, linha do registro, licença do modelo com a data de leitura, e o SHA-256.
- Só entra modelo com licença de uso comercial lida na fonte. O FLUX.2 klein 9B é não comercial: fora.
- O bruto fica guardado fora do commit; o commit leva só o arquivo de entrega.
- Texto, placa e número nunca vêm do modelo.

## No app desde a F4 do Jogo da Memória (10/12/2026, ramo `jogos/memoria-pares`)

As duas pinturas vêm da F3 (Clareira dos Vagalumes): especificação em `agents-comms-coordination/design/jogos/memoria/conceitos/ESPECIFICACAO.md`, seção 11, e o registro das chamadas em `conceitos/arte/registro.jsonl`, na pasta de coordenação do Drive. Copiadas sem mudança; o SHA-256 foi conferido na cópia.

| asset | arquivo no app | origem | licença | peso e memória | SHA-256 |
|---|---|---|---|---|---|
| cenário da Clareira, paisagem | `arte/memoria-clareira-paisagem.webp` (1280 x 800), no cache do service worker | gerado por IA em 10/12/2026 às 22:51: Cloudflare Workers AI, modelo `@cf/black-forest-labs/flux-2-klein-4b`, com o esboço `clareira-p4.png` como única referência (desenhado por script, `ferramentas/esboco_clareira.py`, sem IA); prompt de edição no arquivo `clareira_noite2.txt`, citado pelo registro, e na cópia `clareira_noite_paisagem_final.txt`, citada pela especificação (o texto dos dois é igual, conferido em 10/12/2026); escolhido entre 6 candidatos; convertido para WebP qualidade 80. Linha `clareira_p_f.png` do registro: HTTP 200, 109,55 neurons | a do cenário da Trilha, acima: modelo Apache 2.0 (lida em 02/12/2026, **não relida nesta rodada**); o Workers AI trata a saída como conteúdo do cliente; os termos proíbem apresentar a saída como inteiramente feita por humano, e a janela de começar mostra "Cenário ilustrado com ajuda de IA."; protegibilidade por direito autoral: decisão do dono | 105.610 bytes; 4,1 MB decodificada | `80e48553457e9918db4724bcf7fa08325b148b4b29fd596ceb0391c61a8f158c` |
| o bruto da paisagem | `conceitos/arte/brutos/clareira_p_f.png` (fora do commit) | idem, antes da conversão | idem | 784.056 bytes | `cfc9d6041e4a9aca8d3ce742d32e727bea30e9c4a59bcdad0e6fe0bbc78edbc9` |
| cenário da Clareira, retrato | `arte/memoria-clareira-retrato.webp` (800 x 1280), no cache do service worker | idem, em 10/12/2026 às 22:52, com o esboço `clareira-r4.png` e o prompt `clareira_noite_retrato.txt`; escolhido entre 2 candidatos. Linha `clareira_r_b.png` do registro: HTTP 200, 109,55 neurons | idem | 110.028 bytes; 4,1 MB decodificada | `47c0d1a442fdf2d4e154b0b4fa48eb8f1d34b86e094b5fa58d5f2f1d6a1690a5` |
| o bruto do retrato | `conceitos/arte/brutos/clareira_r_b.png` (fora do commit) | idem | idem | 780.656 bytes | `be5fb71228e2e68834d544918997bc355a501030723654d296afea865b3712c7` |
| varal, lanternas, verso da carta, selos, figuras das cartas (pizza, barra, cubinhos, sólidos, planificações, relógio), Lume | gerados no `app.js` (SVG) e no `styles.css` | portados do protótipo da F3 e desenhados no código; o bloco retangular, o prisma e as planificações do bloco, da pirâmide, do prisma, do cilindro e do cone foram desenhados na F4, no mesmo traço | do projeto | sem arquivo | |
| raposa e coruja das fichas | `bustoMem` no `app.js` | os bichos da Trilha, no pedestal do papel | do projeto | sem arquivo | |
| sons da Memória (virar, voltar, distribuir, lanterna, "ainda não", dica) | Web Audio no `app.js` (`SONS_DO_JOGO.mem*`) | sintetizados no aparelho | sem arquivo | | |

Só uma pintura vai à tela por vez (a da orientação do aparelho); as duas ficam no cache para a Memória abrir sem sinal.
