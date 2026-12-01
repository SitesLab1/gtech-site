# imagens.md — inventário e prompts de mídia (Fase 2)

Status: RASCUNHO, aguardando aprovação do Pietro. Nada daqui foi gerado ainda.
Regras vindas do Pietro (01/12/2026): sem pessoas (cenário e equipamento); problema mostra o que o monitoramento resolve (falha do sistema, componente quebrado, produto que pode estragar); regra 60/30/10 (ver `specs/design.md`); interface do painel NUNCA é gerada: vem dos prints reais por composição; produtos reais são só apoio.

## Prompt-base de consistência (colar no início de TODO prompt)
```
Documentary-style photograph taken inside and around a real commercial refrigeration installation, full-frame camera, 35mm lens, available light only. Muted cold blue-gray tones, deep shadows, cool white-blue fluorescent light with one small blue accent. Real surfaces: slightly scuffed insulated panels, worn stainless steel, a little dust, uneven frost, small stains and scratches, cables not perfectly straight. Natural depth of field, slight film grain, ordinary framing as a technician would photograph it, nothing glossy or perfect. No people, no hands, no text, no letters, no numbers, no logos, no brand names, no screens or user interfaces, no watermark.
```
Repetir em todo prompt para manter a mesma "câmera" e o mesmo mundo. Gerar 4 variações de cada e escolher.

## Regras gerais
- Formato desktop 16:9 salvo indicação. Resolução mínima 2560x1440 (hero 3840x2160 se a ferramenta permitir).
- Salvar em `imagens-site/` com o nome exato indicado, em PNG ou JPG alta qualidade. Eu converto para WebP (2+ tamanhos) e gero versão mobile quando a composição mudar.
- Áreas livres para texto ficam descritas por imagem. Texto e interface entram na construção, nunca na imagem.
- Tratar na construção para obedecer 60/30/10: escurecer e dessaturar; âmbar/vermelho só em pequenos pontos de alerta.

## Inventário

### 01 hero-fundo.jpg — Topo (hero), camada de fundo
- Finalidade: cenário do hero, atrás do título. Passa calma e controle.
- Direção: interior vazio de câmara fria industrial, paredes de painel isolado, piso polido, névoa fria leve, nada de produto.
- Composição/enquadramento: câmera baixa, perspectiva central profunda; o ponto de fuga ligeiramente à direita.
- Iluminação: luz branco-azulada de teto em faixas, reflexo no piso, fundo caindo para quase preto.
- Proporção/res.: 16:9, 3840x2160.
- Ângulo do produto: não há produto.
- Área livre: terço esquerdo e faixa central superior escuros e calmos, para o título.
- Restrições: sem pessoas, sem texto, sem marca.
- Prompt: `[BASE] Empty interior of a large industrial cold storage room, insulated white panel walls, polished concrete floor with soft reflections, long strip lights on the ceiling, light cold mist near the floor, deep perspective, vanishing point slightly right of center, left third and upper center kept dark and calm, no products, no pallets.`

### 02 hero-objeto.png — Topo (hero), camada da frente (recorte)
- Finalidade: objeto de produto central que fica NA FRENTE do título (efeito de profundidade, como na ref2). Recorte de fundo é feito por mim.
- Direção: evaporador (unidade com dois ventiladores) de câmara fria, visto levemente de baixo e de lado, com geada fina nas aletas.
- Composição: objeto isolado, centralizado, inteiro, sem cortes, fundo liso cinza médio neutro para facilitar o recorte.
- Iluminação: luz suave de estúdio, bordas definidas, sem sombras longas.
- Proporção/res.: 1:1, 3072x3072 ou maior.
- Ângulo do produto: três quartos, levemente de baixo.
- Área livre: não se aplica (é recorte).
- Prompt: `[BASE] Single commercial evaporator unit for a cold room with two large fans, light frost on the fins, seen from slightly below at a three-quarter angle, isolated and fully visible, centered, plain flat medium gray studio background, soft even studio lighting, crisp edges, no shadows on the background.`

### 03 problema-produto.jpg — Problema (A): produto que pode estragar
- Finalidade: mostrar o risco de perder produto quando a temperatura sobe sem ninguém ver.
- Direção: palete de caixas de papelão lisas (sem marca) em câmara, com condensação e gotejamento, marcas de descongelamento nas caixas de baixo, tom mais morno e opaco que as outras imagens, UM ponto pequeno de luz âmbar ao fundo.
- Composição: MESMO enquadramento e mesma posição de palete da imagem 04, para a transição entre problema e solução funcionar (mesma câmera, estado diferente).
- Iluminação: luz de teto fraca e amarelada, sombras mais duras.
- Proporção/res.: 16:9, 2560x1440.
- Ângulo do produto: câmera na altura do peito, ligeiramente à esquerda do palete.
- Área livre: metade direita calma para o texto.
- Prompt: `[BASE] Interior of a cold room, a pallet of plain unbranded cardboard boxes in the left half of the frame, boxes visibly damp with condensation, water droplets and a small puddle on the floor, slightly warm dim ceiling light, a tiny amber indicator light far in the background, right half of the frame calm and empty, camera at chest height, slightly left of the pallet, same composition as a locked-off tripod shot.`

### 04 solucao-produto.jpg — Solução (A): produto protegido
- Finalidade: par da imagem 03. Mesma cena, tudo sob controle.
- Direção: mesmo palete e mesmo ângulo, caixas secas e cobertas por geada fina, luz fria e limpa, ponto azul discreto ao fundo.
- Composição: IDÊNTICA à imagem 03. Usar a imagem 03 como referência de composição na ferramenta, se ela aceitar.
- Iluminação: faixas frias de teto, brilho limpo.
- Proporção/res.: 16:9, 2560x1440.
- Área livre: metade direita calma, onde entram os widgets reais recortados dos prints.
- Prompt: `[BASE] Interior of a cold room, a pallet of plain unbranded cardboard boxes in the left half of the frame, boxes dry and covered with a fine layer of frost, clean cold white-blue ceiling light, a tiny blue indicator light far in the background, right half of the frame calm and empty, camera at chest height, slightly left of the pallet, same composition as a locked-off tripod shot.`

### 05 problema-componente.jpg — Problema (B): componente quebrado
- Finalidade: "qual peça quebrou?" Mostrar que falha de componente passa despercebida.
- Direção: evaporador com um ventilador parado e gelo grosso acumulado na serpentina, o outro ventilador limpo, para o contraste ficar óbvio.
- Composição: close médio, evaporador ocupando a metade esquerda, pessoa nenhuma.
- Iluminação: luz lateral fria com realce de gelo; fundo escuro.
- Proporção/res.: 16:9, 2560x1440.
- Área livre: metade direita escura.
- Prompt: `[BASE] Close view of a cold room evaporator unit on the left half of the frame, one fan stopped with its blades covered by thick ice buildup and heavy frost on the coil, the second fan area clean, dark background fading to near black on the right, cold side lighting highlighting the ice, right half of the frame empty and dark.`

### 06 problema-sistema.jpg — Problema (C): falha no sistema
- Finalidade: falha elétrica ou de equipamento (quadro, condensadora) sem alarme à vista.
- Direção: quadro elétrico industrial aberto com disjuntor desarmado e uma lâmpada vermelha pequena acesa, em ambiente escuro; ou condensadora parada com ventilador imóvel. Gerar as duas opções e escolher.
- Composição: close médio, objeto na metade esquerda.
- Iluminação: escura, com o único ponto vermelho (pequeno) como destaque; resto azul-aço.
- Proporção/res.: 16:9, 2560x1440.
- Área livre: metade direita escura.
- Prompt A: `[BASE] Open industrial electrical cabinet on the left half of the frame, one circuit breaker tripped to the off position, a single small red indicator lamp lit, neatly routed wires, dark environment, right half of the frame empty and dark. No readable labels.`
- Prompt B: `[BASE] Outdoor industrial refrigeration condensing unit on the left half of the frame, large fan completely still, dark moody evening, cold blue ambient light, right half of the frame empty and dark.`

### 07 solucao-controle.jpg — Solução (B): quadro e sensor sob controle
- Finalidade: a "solução" em equipamento: controlador/sensor funcionando.
- Direção: quadro de controle fechado com LEDs azuis discretos e um sensor de temperatura fixado numa câmara.
- Composição: close médio, objeto na metade esquerda.
- Iluminação: fria e limpa; ponto azul como único destaque (10%).
- Proporção/res.: 16:9, 2560x1440.
- Área livre: metade direita.
- Prompt: `[BASE] Closed industrial control cabinet mounted on a cold room wall on the left half of the frame, small steady blue LEDs, a slim temperature sensor probe with a thin cable beside it, clean cabling, right half of the frame empty with a smooth dark wall. No readable labels.`

### 08 tunel.jpg — Explicação: túnel de congelamento
- Finalidade: seção "Para quem é" e "Como funciona".
- Direção: interior de túnel de congelamento com racks de bandejas e corrente de ar visível como névoa.
- Composição: perspectiva longa, simétrica, racks em ambos os lados, corredor central.
- Iluminação: luz fria, névoa volumétrica.
- Proporção/res.: 16:9, 2560x1440.
- Área livre: centro superior escuro para título.
- Prompt: `[BASE] Interior of an industrial blast freezing tunnel, symmetrical long perspective, stainless steel racks with plain trays on both sides, central aisle, visible cold airflow mist, large evaporators on the ceiling, upper center dark and calm.`

### 09 fundo-fechamento.jpg — Fechamento e Área do cliente (fundo)
- Finalidade: fundo calmo atrás do chamado final e da área do cliente.
- Direção: textura de geada e gelo muito sutil sobre fundo quase preto, sem objeto.
- Composição: abstrata, mais densa nas bordas, centro limpo.
- Iluminação: um brilho azul muito fraco em um canto.
- Proporção/res.: 16:9, 2560x1440.
- Prompt: `Abstract macro texture of fine frost and ice crystals on dark brushed metal, deep near-black background, very faint electric blue glow in one corner, dense detail at the edges and a clean empty center, no objects, no text, no logos.`

### 10 particulas-geada.png — Overlay de movimento (opcional)
- Finalidade: camada transparente de partículas de gelo/névoa para parallax.
- Observação: posso gerar isso em CSS/canvas na construção, sem imagem. Só gerar se o Pietro quiser mais realismo.

## Produtos reais (meus-produtos/): como usar, não gerar
- Uso: recortes pequenos de widgets, gráficos, indicadores e lista de alarmes, aplicados por cima das imagens 04 e 07. Nunca como hero, nunca a tela inteira como peça principal (interface é densa e parece gerada).
- `1.jpeg`, `3.jpeg`, `4.jpeg`: fontes de recorte (temperatura, gráfico, alarmes, unidade condensadora).
- `2.jpeg` (túnel): tem a marca Doce Gelato por toda parte (porta e caixas). Recomendação: NÃO usar; o cenário 08 o substitui.
- `sinotico.png`: tem abas do navegador, dados pessoais e "Doce Gelato". Só usar após recorte e tarja.
- Rodapé "imagem ilustrativa do painel" em qualquer recorte.

## Vídeo (feito por mim, hyperframes, na Fase 4)
- 15 a 20 s, sem som, fluxo sensor → painel → alerta, versão horizontal e vertical, poster. Depende dos recortes dos prints, por isso fica para a construção.

## Logo
- Vetorização do `logo-gtech.png`: tentar na construção. Se não ficar fiel, usar o PNG tratado.

## Ordem de geração sugerida
01 e 02 (hero) → 03 e 04 (par problema/solução) → 05, 06, 07 → 08 → 09.

## Formatos no layout (decisao do Pietro, 01/12/2026: nem tudo em tela inteira)
Regra: no maximo 2 mídias em tela cheia na página inteira (hero e fechamento). O resto fica dentro do container, com cantos de 8 px, mistura de proporções e texto ao lado, por cima ou entre elas. Recortes sao feitos na construção a partir dos originais (sem regerar).

| Secao | Midia | Formato no layout | Proporcao / recorte |
| --- | --- | --- | --- |
| Hero | hero-fundo + hero-objeto | TELA CHEIA (1 de 2) | 16:9, camadas com parallax |
| Problema | problema-produto | cartao grande, ocupa ~60% da largura, deslocado para a esquerda | 16:10 |
| Problema | problema-componente | cartao vertical ao lado, mais alto, desencontrado do primeiro | 4:5, recorte no ventilador congelado (lado esquerdo) |
| Problema | problema-sistema-quadro | cartao pequeno, quadrado, sobreposto a um canto | 1:1, recorte no quadro aberto |
| Problema | problema-sistema-condensadora | reserva (so entra se o quadro nao funcionar) | 16:9 ou 1:1 |
| Solucao | problema-produto vs solucao-produto | comparador antes/depois (arrastar ou rolar) dentro de moldura centralizada, ~75% da largura | 16:9 |
| Solucao | solucao-controle | cartao pequeno e estreito, texto ao lado | 3:4, recorte no quadro e sensor |
| Contato | fundo-fechamento | faixa larga atras do botao, dentro de painel arredondado | 21:9 |
| Como funciona | video 3D (gtech-3d-scroll) | quadro fixo (sticky) a direita, ~65% da largura; etapas em texto a esquerda | 16:9 |
| Paineis | recortes dos prints | grade bento: 1 largo, 2 medios, 1 estreito; nunca a tela inteira do painel | 3:2, 1:1, 2:3 |
| Para quem e | tunel | cartao medio com legenda, ao lado de bloco de texto | 3:2 |
| Simulador | CSS/JS (sem foto) | celular desenhado em CSS ao lado do controle | vertical |
| Area do cliente | sem foto | bloco compacto de texto e botao | - |
| Fechamento | fundo-fechamento | TELA CHEIA (2 de 2), altura ~60vh, atras do chamado final | 16:9 |

Ritmo desejado: cheia -> cartoes desencontrados (problema) -> moldura centralizada (solucao) -> faixa (contato) -> quadro fixo com texto (como funciona) -> grade bento (paineis) -> cartao com texto (para quem e) -> cheia (fechamento).
Mobile (depois do desktop): cartoes empilham em coluna unica, comparador antes/depois vira deslize horizontal, 3D vira poster ou video vertical.
