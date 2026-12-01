# specs/design.md — fonte de verdade visual

Status: RASCUNHO PROVISÓRIO. As referências ainda não chegaram (Pietro traz 3; eu sugiro outras; escolhemos juntos). Itens marcados (ref) serão fechados depois de analisar as referências.

## Ponto de partida: marca atual da GTECH
Extraído do site atual e do logo (não copiar de terceiros):
- Fundo: `#050608` (quase preto). Painéis: `#10141b`. Linhas: `#252c37`.
- Prata/texto: `#d8dce2`. Texto secundário: `#a8b0bc`.
- Azul de destaque: `#087bff` (o logo tem azul ciano elétrico e prata cromado sobre preto).
- Fonte do site atual: Montserrat (400 a 800). Logo em fonte geométrica pesada com espaçamento largo no "TECNOLOGIA INDUSTRIAL".
- Estética: tecnológica, escura, industrial, azul neon discreto.

## Direção visual proposta (confirmar nas referências)
Tema escuro com sensação de sala de controle limpa: muito espaço, tipografia grande, um azul só como cor de ação, os prints do painel como protagonistas. Contraste com o painel real (que é denso): a página tem que parecer mais calma e clara que o painel, porque o leitor é leigo.

Evitar: cartões genéricos de 3 colunas com ícone, gradiente roxo, hero centralizado com três botões, texto sobre texto, excesso de brilho neon, emoji, estilo "template de IA". (O acabamento final usa avoid-ai-design.)

## Regra 60/30/10 (decisão do Pietro, 01/12/2026)
Vale para a página inteira, medida em área visível:
- 60% base: `#050608` e `#0b0e13` (fundos escuros).
- 30% secundária: painéis `#10141b`, linhas `#252c37`, prata `#d8dce2` e `#a8b0bc` (texto, molduras, e a seção clara de contraste).
- 10% destaque: azul `#087bff` só em ação (botões, links, estado ativo, linhas de dados). Verde, âmbar e vermelho do simulador são estados e ficam dentro da fatia dos 10%.
Imagens e vídeo entram sem estourar essa proporção: tratar (escurecer, dessaturar, tom azulado) para obedecer a regra. Checar em cada fase de verificação.

## Cores (a fechar em ref)
- Fundo principal `#050608`, seção alternada `#0b0e13`.
- Texto `#d8dce2`, secundário `#a8b0bc`.
- Ação / destaque `#087bff`, hover um tom mais claro.
- Estados do simulador: normal verde, atenção âmbar, falha vermelho. Sempre com texto e ícone além da cor (acessibilidade).
- Contraste mínimo AA em todo texto.

## Tipografia (a fechar em ref)
Montserrat (já da marca) para títulos e texto, ou uma dupla com fonte mono só para números dos painéis. Escala sugerida: 14 / 16 / 20 / 28 / 40 / 64 px, com `clamp()`. Carregar fonte local (sem Google Fonts) por causa da CSP e da privacidade: baixar e servir em WOFF2.

## Espaçamento, bordas, botões, cards
- Base 8 px. Seções com 96 a 128 px de respiro no desktop, 64 no celular.
- Raios pequenos (8 px), como o logo (cantos arredondados de moldura).
- Botão principal: azul sólido, texto claro. Botão secundário: contorno prata.
- Card de print: moldura fina `#252c37`, legenda curta, rodapé "imagem ilustrativa do painel".

## Imagens e mídia
- Prints do painel tratados (cortados e tarjados), em WebP.
- Cards com contexto de uso: pessoa com celular/tablet, pessoa no desktop, técnico (ideia do tio). Geradas externamente a partir de prompts que eu preparo na Fase 2; o produto real (painel) entra por composição, sem inventar interface.
- Vídeo curto (15 a 20 s), fluxo sensor → painel → alerta, feito com hyperframes, sem som, com poster e versão vertical.

## Movimento
Entradas por IntersectionObserver (transform e opacity). Simulador e ventiladores animados com CSS. `prefers-reduced-motion` respeitado. Nada pesado. Seção 3D em "Como funciona" (Pietro, 01/12/2026): cena feita em Three.js, renderizada offline em vídeo e controlada pelo scroll; nenhuma biblioteca 3D roda na página. Plano B de imagem parada.

## Responsividade
360, 768 e 1440 px. Mobile primeiro: botão do WhatsApp fixo e acessível no celular, menu mobile acessível. Sem rolagem horizontal.

## Referências recebidas (01/12/2026) — análise
Arquivos em `referencias/` (`links.txt`). O Pietro ainda vai dizer o que gostou em cada uma.
1. **DeepBook** (webflow, site): tema escuro, Inter, azul `#1E6EF3` / `#298DFF`, fundo `#161616`, números grandes de métrica (volume, usuários), seções curtas, duas chamadas por bloco. É a mais próxima da marca GTECH (escuro + azul). Bom para: tom, fundo, números em destaque, ritmo.
2. **drblle1.mp4 — "Spark"** (gravação, tema claro com roxo): hero com celular na mão e cartões flutuantes, títulos que trocam de palavra com pílula colorida ("How it works"), blocos tipo "bento" com mini-widgets e gráficos, número grande de impacto, depoimentos em carrossel. Bom para: celular como protagonista, mini-widgets, texto animado por palavra.
3. **drblle2.mp4 — "Mend"** (gravação, claro e escuro com dourado): hero com imagem escultural e cartões de dados sobrepostos, título com uma palavra em cor de destaque, seção escura com métricas ligadas por linhas à imagem, bento de widgets (gráficos, lista, cartão), tipografia fina e grande. Bom para: widgets de dados sobre a imagem, contraste claro/escuro, acabamento premium.

### Leitura
- Tensão: 2 das 3 referências são claras; a marca GTECH é escura. Direção provisória: base escura (DeepBook + marca) com UMA seção clara de contraste para o simulador (estilo Mend), e widgets bento com dados (estilo Spark e Mend).
- Para a GTECH, os "widgets" viram o que o dono entende: temperatura, estado, alerta, câmera.
- Cuidado: só direção visual. Não copiar nome, texto, ícones, ilustrações nem a mão/escultura.
- Falta: referências sugeridas por mim (aguardam seu aviso) e sua escolha final de estilo.

## A definir depois das referências
Estrutura do hero, ritmo entre seções, tratamento do vídeo, estilo do mockup de celular, densidade dos cards.
