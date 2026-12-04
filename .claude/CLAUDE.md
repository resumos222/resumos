# resumos.eu — instruções do projeto

Lê isto inteiro antes de mexer em qualquer coisa. Vem de uma conversa longa no Claude (chat) onde o site foi construído; aqui está tudo o que importa dela.

## Quem é o dono e como falar com ele

- O dono do site é um aluno do secundário; o site é dele e é gratuito.
- **Privacidade do dono:** nunca escrevas o nome, a escola, a turma, a cidade ou o email dele em nenhum ficheiro do repositório, no site, em mensagens de commit nem como autor de commits (o repositório é público). Os commits deste repositório usam o autor anónimo `resumos` (configurado em `.git/config` local).
- Fala sempre em **português de Portugal**. Direto, honesto, sem bajular. Se algo dele estiver errado ou houver uma ideia melhor, diz e explica porquê; ele valoriza críticas sinceras.
- Ele escreve depressa e com gralhas: interpreta a intenção, não a letra.
- Mensagens finais curtas: o que mudou, o que ele tem de fazer, e o que ficou por confirmar. Sem recapitular passos.
- Nunca falar de gravações de aulas.

## Regras de trabalho (obrigatórias)

1. **Começa sempre com `git pull`.** O painel de admin faz commits diretamente no repositório (links.json, busca.json, privado/*, pdfs/, docs/…). O repositório é a verdade; nunca assumas que sabes o estado.
2. **Nunca faças push para `main` sem o dono dizer que sim.** Um push para main fica público em ~1 minuto (GitHub Pages). Trabalha num branch (`v1.0.1`, `v1.1.0`…), mostra o que mudou, e só junta ao main quando ele confirmar.
3. **Em cada entrega, sobe a versão** (ver «Versões»), e:
   - `sw.js` → `const VERSION = "vNN"` (+1), para os telemóveis atualizarem a app;
   - se mudaste `painel.js`/`painel.css` → sobe o `?v=` deles em `index.html` (`openPanel`);
   - se mudaste `editor.js` → sobe o `?v=` em `loadEditor()` no `index.html`.
4. Depois de mudar código: `node --check` nos .js, e corre os testes de `.claude/tests` relevantes (ver «Testes»). Olha para os screenshots.
5. Não mudes o conteúdo dos resumos (texto, perguntas, respostas) sem ele pedir. Correções técnicas dentro dos resumos (ex.: guardar simulados) sim, mas sem tocar na matéria.

## Versões

Formato `vMAJOR.MINOR.PATCH`, numa linha do `index.html`: `const SITE_VERSION = "v1.0.0";` (aparece pequeno no canto superior esquerdo, só na página inicial).

| Tipo | Exemplo | Quando |
|---|---|---|
| Correção / ajuste visual | v1.0.0 → v1.0.1 | bugs, pequenos ajustes |
| Funcionalidade nova | v1.0.3 → v1.1.0 | algo novo (patch volta a 0) |
| Reformulação | v1.4.2 → v2.0.0 | mudança grande da plataforma |

Estado atual publicado: **v1.1.1** (4 dez 2026). Documento com o resumo da v1 e o roadmap (atualizado com o estado das versões): https://claude.ai/artifact/XfVTEj8VbcpWwF9hD8hKvi

## Design (regras do dono)

- Minimalista, "como um art director": nada que pareça feito por IA. Segue as regras do skill `unslop` (sem neon, sem glow, sem gradientes de cor, sem emojis na interface, sem etiquetas em maiúsculas espaçadas, espaçamento em múltiplos de 4).
- **Fonte da Apple** (`-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, system-ui`) — Inter alojada em `/fonts` como alternativa. **Nunca itálico. Nunca fontes diferentes à toa.**
- Página inicial: fundo preto com grelha e brilho, vidro líquido (`.glass` + `setupGlass()` com mapa de deslocamento SVG no Chromium, `setupLens()` no Safari). Pesquisa central é a peça principal.
- Painel de admin: cinzento escuro estilo Apple Music (não preto, **não verde**), um acento só.
- Botões dos resumos (`nav.js`): vidro líquido escuro/claro conforme `html[data-theme]`.
- Cores das disciplinas (usar sempre estas): Matemática verde Emerald `#3ecf8e`, Geografia laranja Solar Flare `#ffb13b`, Português azul Glacier Blue `#5bafF9`, Economia vermelho Blood Moon `#ff6b8a`, Filosofia roxo Void Purple `#b88be8`.
- O dono prefere mudanças visuais testadas e mostradas (screenshot) antes de dar por feito.

## Arquitetura

Site estático em GitHub Pages: conta `resumos222`, repositório `resumos`, domínio `resumos.eu` (CNAME). Jekyll está ativo (não há `.nojekyll`), por isso pastas começadas por ponto (como `.claude/`) **não** são publicadas.

| Ficheiro | Papel |
|---|---|
| `index.html` | Página inicial + toda a lógica partilhada: dados (`data`, `draft`), pesquisa, login, cripto (`MK`, `encMK`/`decMK`), `commitFiles` (API do GitHub), `save`, privados, service worker, vidro líquido. ~1500 linhas |
| `painel.js` / `painel.css` | Painel de admin (carregado só ao entrar: `openPanel()`), IIFE. Separadores: Painel, Resumos, Rascunhos, Estatísticas, Calendário, Definições |
| `editor.js` | Editor clássico (antigo), carregado por `loadEditor()`; partilha as globais do index (`data`, `draft`, `privDraft`, `privList`, `token`, `MK`) |
| `nav.js` | Incluído em todos os resumos (o painel insere-o sozinho): botão «← Resumos», ↑ topo, lupa «Procurar neste resumo» (ao lado do «Resumos», em baixo), «Continuar onde paraste» (`go-last`), «Novo» (`go-seen`), contador, service worker, salto para texto vindo da pesquisa (`sessionStorage rz-find`) |
| `links.json` | `{titulo, contador, categorias:[{nome, links:[{nome, url, atalho, adicionado, novo?, atualizado?, tipo?}]}]}` |
| `busca.json` | Índice da pesquisa: `{v:1, r:[{u, n, c, t, s:[[título da secção, texto], …]}]}` (`u` relativo: `/slug/`, `/pdf/?f=slug`, `/doc/?f=x.docx`) |
| `admin.json` | Token do GitHub cifrado com a password (PBKDF2 + AES-GCM) |
| `privado/` | `chave.json` (chave mestra MK cifrada com a password), `lista.json` (lista cifrada com MK: `{id, nome, cat, tipo?, adicionado, rascunho?:{slug, novo}}`), `<id>.json` (ficheiro cifrado; `t` = tipo se não for html), `testes.json` (calendário), `index.html` (abre privados numa caixa isolada/sandbox; Office privado → só descarregar) |
| `pdf/` | Leitor de PDF (pdf.js alojado em `pdf/lib`), `?f=slug` → `/pdfs/slug.pdf`; `#page=N` salta para a página |
| `doc/` | Visualizador Word/PowerPoint/Excel via Office Online (`view.officeapps.live.com`), `?f=slug.docx` → `/docs/slug.docx`, botão Descarregar |
| `katex/` | KaTeX alojado (as 4 fichas de Matemática usam-no; continuam separadas) |
| `media/` | Calculadora de nota final |
| `privacidade/` | Página de privacidade |
| `sw.js` | Service worker network-first; `VERSION` força atualização |
| `contador.js`, `gc.js` | GoatCounter (código `resumos`); o painel lê `https://resumos.goatcounter.com/counter/<path>.json` (precisa de «Allow adding visitor counts» ligado) |
| `sitemap.xml`, `robots.txt`, `404.html` | SEO / páginas não encontradas (o 404 tenta encontrar o resumo) |

### Painel — pontos importantes
- Carregar: modos **Público / Rascunho / Só para mim**; tipos html, pdf, docx, pptx, xlsx (+ antigos doc/ppt/xls); pré-visualizar (HTML em iframe sandbox, PDF com `renderPdf`); aviso de HTML suspeito (`riskyHTML`); evita colisão de chaves de localStorage entre resumos (`storageKeys`/`keyFix`).
- Entrada no painel: o «R» do ícone faz de cadeado (`LOCK` no `painel.js`, vetor puro). Abre como dobradiça no canto de cima da haste (barras continuam por dentro da haste para nunca parecer solto), a acelerar (exponencial, 0,36 s) e tranca de repente; o efeito venom (filtro) só existe durante a abertura. O dono afinou isto — não mexer sem pedido.
- Cápsula de upload `UpPill` (SVG com metaball, efeito «venom» ao aproximar um ficheiro, ícone do tipo de ficheiro). O dono afinou isto muito — não mexer sem pedido.
- `doSave(extra, msg, entry)` junta sempre o `busca.json` atualizado (`searchFile`), sem bloquear a gravação se falhar. `indexEntry()` extrai secções de HTML/PDF/Office (unzip próprio com `DecompressionStream`).
- Rascunhos: guardados cifrados em `privado/` com `rascunho:{slug, novo}`; «Publicar» decifra, publica e apaga o privado.
- Definições → «Reconstruir índice» refaz o `busca.json` a partir dos resumos publicados.

### Pesquisa
- **Barra grande (página inicial)**: lista por baixo com **Fichas** primeiro (ícone de folha; título/atalho/disciplina, inclui privados) e depois **Dentro dos resumos** (ícone de lupa; excerto com termos realçados, máx. 2 por resumo). ↑ ↓ Enter. **Sem pesquisa na internet** (foi removida de propósito). Atalhos do admin continuam.
- Links de resultados usam text fragments (`#:~:text=`) + fallback do `nav.js`.
- `tidy()`/`texPlain()` limpam HTML e LaTeX dos excertos.
- **Lupa pequena**: só dentro de cada resumo, procura só nesse resumo (não existe na página inicial).

### Resumos HTML
- Muitos são "apps" de uma página: separadores desenhados por JavaScript, progresso em `localStorage` (cada resumo com a sua chave), checklists que se completam sozinhas, simulados com cronómetro (`SIM`, `SM`, `simStart`…).
- Preferências do dono para materiais de estudo: páginas interativas gamificadas; checklist fechada («se fizer isto, estou pronto»), em que cada tarefa leva à ficha/exercício e só fica concluída automaticamente quando o critério é cumprido; em Matemática, sempre desenhos a explicar.

## O que fazer a seguir (auditoria de 4 dez 2026)

O dono fez uma auditoria; confirmámos no código. Ordem combinada:

**v1.0.1 — correções** — publicada a 4 dez 2026. Notas:
- Simulados: tentativa guardada nos 7 resumos (`sim_t.py`). Pesquisa: mesmo algoritmo no painel e no `busca.py`, comparado resumo a resumo (`rx_t.py` verifica). Fórmulas: `tex_t.js`. Calculadora: `media_t.py`.
- Fontes: a Atkinson e a Bricolage **não eram usadas** (o `tema.css` impõe a Inter), por isso o link ao Google Fonts foi retirado em vez de alojar as fontes. `fonts_t.py` verifica que nenhuma página pede nada a outros servidores (só GoatCounter; Office Online no `doc/`).
- Por fazer: num resumo-app, o resultado da pesquisa abre o separador inicial e não salta para o texto (o hash do app substitui o text fragment).

1. **Simulados perdem a tentativa ao recarregar** (`SM` só em memória) em: `geografia-pac-subsolo`, `matematica-trigonometria`, `portugues-cronica-sermao`, `portugues-gramatica`, `filosofia-descartes`, `economia-contabilidade` (verifica também `economia-teste-modelo`). Guardar no localStorage a cada resposta/5 s (início, respostas, ordem das opções, texto escrito); ao reabrir: «Retomar (faltam N min)» / «Recomeçar»; se o tempo acabou fora, ir para a correção. Um ficheiro de cada vez — cada um é diferente.
2. **Pesquisa cega nos módulos grandes**: ex. «autoaprovisionamento» aparece 14× em `geografia-pac-subsolo` mas o índice desse resumo só tem ~6000 caracteres. Causa: o conteúdo vive em strings do JS e o extrator (`.claude/tools/busca.py` e `sectionsHTML` no `painel.js`) só lê o HTML base + 6000 caracteres de strings curtas, cortando secções a 1500. Correção: tratar strings do JS que contêm HTML como HTML (títulos + texto), dividir secções longas em vez de cortar, teto ~80 KB por resumo; mesmo algoritmo nos dois sítios. Testar com termos reais (autoaprovisionamento, Agenda 2000, grau de cobertura…) e depois regenerar o `busca.json` (`python .claude/tools/busca.py .`).
3. **Fórmulas achatadas nos excertos**: `texPlain` falha com chavetas aninhadas (`\frac{\sqrt{3}}{2}` → «√(3)2»). Converter de dentro para fora em ciclo até estabilizar.
4. **Calculadora (`media/`)**: tabela obriga a scroll horizontal no telemóvel → cartões por disciplina em ecrã estreito.
5. **Privacidade**: alojar as fontes Atkinson Hyperlegible e Bricolage Grotesque (ainda vêm do Google Fonts em 7 resumos: economia-formulas, economia-pib, economia-contabilidade, economia-multiplas, economia-teste-modelo, geografia-pac-subsolo, matematica-trigonometria) e reescrever `privacidade/` sem «não recolhe dados pessoais» absoluto e sem a menção ao cdnjs (já não é usado).
6. Opcional: testes automáticos de acessibilidade (axe) e rede lenta.

**v1.1.0 — percurso de estudo** — publicada a 4 dez 2026. O dono pediu **ícones** (não texto): pequenos, só traço, cinzentos.
- Campo `estudo` em cada link do `links.json`: `["a","p","s"]` (Aprender = livro, Praticar = lápis, Simular = cronómetro). `ETAPAS`, `etapasHTML`, `etapasLegend` no `index.html`; um módulo com os três fica um pouco mais claro (`.et.full`) e diz «Módulo completo» no `aria-label`. Legenda discreta ao lado de «Disciplinas».
- Painel: três botões com ícone em cada linha da lista (`etapaBtns`, `toggleEtapa`) e no formulário de carregar (`#uEt`); passa pelos rascunhos (`rascunho.estudo`). A classificação inicial das 21 fichas foi um palpite a partir do nome/conteúdo — o dono ajusta no painel.
- Pesquisa tolerante a gralhas: `fixQuery` troca uma palavra que não existe em lado nenhum pela mais parecida do vocabulário (títulos + `busca.json`), 1 erro até 6 letras, 2 a partir de 7, também no início da palavra; mostra «A mostrar resultados para …». Só a barra grande; a lupa dentro do resumo não tem.
- Estatísticas do painel (o dono via o painel **sem nenhum número**): na v1.0.1 uma falha num dos 2 pedidos do total (ou o GoatCounter bloqueado por um bloqueador de anúncios/proteção contra rastreio) trocava o cartão inteiro, o gráfico e todo o separador Estatísticas por uma mensagem errada («liga Allow adding visitor counts»); um pedido pendurado deixava «A contar» para sempre. Agora cada número é pedido à parte (`gcCount`, limite de 10 s), o que falhar fica «—» e aparece «Alguns números não chegaram · Tentar outra vez»; só quando tudo falha aparece o motivo real (bloqueado / recusado / lento). Também passou a fugir à cache do GoatCounter (ver «Armadilhas»). `gc_fail_t.py` compara v1.0.1 e atual em 5 cenários; `gc_real_t.py` lê o GoatCounter verdadeiro.

**Conteúdo (só com o dono, tema a tema)**: metas de nota → «objetivo de treino»; alinhar definições/datas entre resumo curto e módulo grande (ex.: Agenda 2000 na PAC).

**Mais tarde (proposta)**: pesquisa dentro dos PDFs e dos privados, tolerância a gralhas; sistema de estudo ligado ao calendário (v1.2.0); histórico e agendamento de publicações; partilha de rascunhos/QR; contas (v2.0.0).

**Por confirmar no site real**: Office online abre bem; visitas aparecem no painel; tornar o repositório privado quando o GitHub Pro ficar ativo.

## Testes (`.claude/tests`)

Playwright + Chromium com um **GitHub falso** (`gitmock5.py`): serve o site a partir das pastas do repositório e simula a API do GitHub (blobs, trees, commits, refs) em memória — nada vai para o GitHub real. `adm_base.py` cria uma password de teste (`passwordteste1`) e uma área privada falsa.

```
pip install playwright cryptography && python -m playwright install chromium
cd .claude/tests
python pn_t.py      # painel: abrir, estatísticas, calendário, mudar nome, carregar (desktop + telemóvel)
python pn2_t.py     # estatísticas, rascunhos, pré-visualizar, Word/PowerPoint, pesquisa no índice
python sr_t.py      # pesquisa da página inicial + lupa dentro do resumo
python xss_t3.py    # injeções em nomes, links, índice e privados (tudo deve dar pwn: None)
python ed_t.py      # editor clássico
python rx_t.py      # reconstruir índice
python sim_t.py     # simulados: retomar / tempo esgotado (7 resumos)
python media_t.py   # calculadora: tabela / cartões no telemóvel
python fonts_t.py   # nenhuma página pede nada a outros servidores
python v11_t.py     # ícones Aprender/Praticar/Simular, painel, gralhas na pesquisa
python gc_real_t.py # painel local contra o GoatCounter verdadeiro (só leitura; precisa de internet)
python gc_fail_t.py # estatísticas quando o GoatCounter falha: bloqueado, total falha, um dia falha, pendurado
node tex_t.js ../../index.html   # fórmulas nos excertos
```
Screenshots vão para `.claude/tests/u/`. Em `pn2_t.py` o «mob draft saved encrypted» falha por um artefacto do próprio teste (o desktop já publicou o mesmo endereço) — ignorar.

## Armadilhas já conhecidas

- **GoatCounter guarda as respostas do `/counter/…json` numa cache durante horas** (até ao dia seguinte) e ignora parâmetros inventados; só `start` e `end` (datas `AAAA-MM-DD`, sem hora) entram na chave. Sem `start`, o TOTAL nem sequer é o total. O painel pede sempre `?start=…&end=<data futura que muda a cada 10 min>` (`gcUrl` no `painel.js`). Não mexer no `contador.js`/`gc.js` (a recolha funciona).

- **Entrega incompleta**: já aconteceu faltar o `painel.css` e o browser mostrar a versão antiga → cápsula preta. Com git isto deixa de existir, mas lembra-te do `?v=` e do `VERSION` do `sw.js`.
- Colisões de CSS com o `index.html`: `.bar` (renomeado `.cbar`), `.box` (renomeado `.shbox`); no painel usa `:where(.pn) button` para não sobrepor estilos.
- A CSP do site bloqueia `eval` → em Playwright não uses `wait_for_function("string")`; faz polling.
- O blur do `backdrop-filter` não aparece bem no Chromium headless nas páginas de resumo (só nos testes).
- Windows mostra barras de scroll brancas: usa `color-scheme:dark` / estilo de scrollbar fino.
- O `fold()` (tirar acentos) mantém o comprimento do texto; o código dos excertos depende disso.
- `window.pnProgress(f)` é chamado pelo `commitFiles` para a barra de progresso do upload.
