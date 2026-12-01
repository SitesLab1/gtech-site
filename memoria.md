# memoria.md — gtech-site

## ESTADO ATUAL (atualizado 01/12/2026, fim do dia) — LER PRIMEIRO
Site CONSTRUIDO e em teste local, nao publicado (publicar e do Pietro). Fases 1 a 4 feitas; Fase 5 (verificacao/acabamento) em andamento com feedback do Pietro.
- Ver o site: `cd site && python servir.py` -> http://localhost:8000 (NAO usar python -m http.server: sem Range, o 3D falha).
- Arquivos: site/index.html, css/style.css, js/main.js (bloco CONFIG no topo: WhatsApp, portal, stopTimes do 3D, simulador), assets/ (img webp, video, fontes, icons). site/README.md explica tudo em linguagem simples.
- Regenerar imagens a partir dos originais: `python tools/build_images.py` (originais em imagens-site/ e meus-produtos/ ficam intactos).
- 3D: 3d-render/ (hyperframes + Three.js local em lib/three; cena em assets/scene.js; renders em renders/). Re-render: ver rodada 10. Videos do site: gtech-3d-play.mp4 e gtech-3d-rev.mp4 (invertido) 1280x720, 1,5 MB cada.
- Specs: specs/site.md, design.md, implementacao.md, workflow.md; imagens.md (inventario e prompts).
- Memoria do Claude (fora do projeto) tambem guarda preferencias do Pietro.

### PENDENCIAS (em ordem)
1. Palavras-chave: Pietro confere quais estao em alta (wifi da escola ruim) e passa; depois encaixar no title/description/h1/h2 e decidir se entra regiao.
2. 3D ainda da algumas travadas no notebook do Pietro (MX110/Intel). Proximo passo se pedir: 960x540 a 24 fps.
3. Versao do 3D para celular (hoje celular mostra poster + etapas empilhadas, sem video).
4. Revisar celular (360) e tablet depois da reescrita visual da rodada 13.
5. Ajuste fino da animacao de fotos conforme velocidade do scroll (limite atual ~2 px/ms; Pietro pode pedir mais).
6. Tio: canal real de alerta, logo vetorial; conferir prints do painel antes de publicar.
7. Fase 5 final: rodada de acabamento (fixing-motion-performance, humanizer nos textos, web-security-review), reteste e apresentar para aprovacao.

### Preferencias do Pietro vistas neste projeto
- Quer o resultado com aparencia NAO artificial; avalia visualmente no notebook e descreve sintomas ("travado", "vazio"); pede para eu decidir tecnicamente e explicar em linguagem simples.
- Prefere que eu valide de verdade (screenshots, testes) antes de dizer que esta pronto; reclamou quando entreguei sem a etapa de acabamento.
- Referencias servem so para funcionamento/organizacao, nunca copiar conteudo.

## Decisões aprovadas (Pietro, 01/12/2026)
- Pasta: `C:\Users\elain\Projetos\gtech-site\` (trocada de Pietro para elain em 01/12/2026, mesmo PC).
- Marca: GTECH (Tecnologia Industrial). Domínio: não mexer.
- Foco: WhatsApp para tirar dúvidas e contato; Área do cliente para quem já é assinante.
- Público principal: dono do negócio.
- Manutenção de máquinas NÃO é serviço da GTECH: fora da página.
- Prints: proteger o cliente (ocultar nome, login), valores podem ficar.
- Condensadora animada antigo (`GTECH-Condensadora/index.html`): NÃO entra; foi demonstração visual mal feita.
- Vídeo curto com hyperframes: sim, seguindo as referências.
- Referências: Pietro traz 3; eu sugiro outras; escolhemos juntos.
- Pietro vai colar os prints nas pastas depois que eu criar tudo e orientar onde.

## Decisões da rodada 2 (01/12/2026)
- WhatsApp a definir; menções "Indústria 4.0/IoT" e "Sistema supervisório" ficam, "Manutenção" e "IA" saem; alerta genérico sem canal; CREA/CFT pode ficar (já no site original); sem preço, fechamento estilo site atual ("Vamos tornar sua operação mais inteligente?" + botão WhatsApp); imagens com pessoas geradas fora e print real encaixado por cima; só pt-BR sem região.
- Isto é um rebranding: manter marca e fatos do site atual, melhorar o resto.
- Pietro aceita que eu peça para gerar mais imagens/mídias externas quando precisar.
- Referências: DeepBook (webflow), drblle1.mp4 (Spark), drblle2.mp4 (Mend), em `referencias/`. Falta: notas do Pietro e minhas sugestões.

## Rodada 3 (01/12/2026)
- Pietro escolheu as 3 referências por "a forma como trabalham cada elemento": transição entre seções, construção de cenário, tratamento de imagem. Quer o GTECH com esse nível de movimento e cenário.
- Sugestões minhas em `referencias/sugestoes-claude.md` (Symboticware, Elecctro, Monnit cold chain), só para ele ver; não vistas em tela por mim.
- Pietro quer um resumo completo da Fase 1 antes de decidir se passa para a Fase 2.

## [HISTORICO, RESOLVIDO] ONDE PARAMOS (madrugada) — as 4 perguntas foram respondidas na rodada 5
Fase 1 escrita, NÃO aprovada. Pietro pausou para continuar no dia seguinte (reunião com o tio depois das 16h).
Perguntas abertas para o Pietro:
1. 3D ou 2D avançado? Recomendação: 2D avançado em HTML/CSS/JS puro (camadas, parallax, transições, vídeos do hyperframes), sem Three.js. Three.js só com autorização.
2. Renomear `drblle1.mp4` e `drblle2.mp4` para `ref2-spark.mp4` e `ref3-mend.mp4`?
3. Foco celular primeiro ou desktop?
4. Aprova fechar a Fase 1 e ir para a Fase 2 (imagens.md com prompts em inglês)?
Ele ainda precisa: colar prints originais do WhatsApp em `meus-produtos/`, e trazer do tio WhatsApp real, canal do alerta, logo vetorial, destino da Área do cliente.
Ao retomar: ler este arquivo, `CLAUDE.md`, e perguntar 1 a 4 antes de qualquer coisa.

## Rejeitado
- Usar o modelo da condensadora na página.
- Manutenção como serviço.
- Criar subagentes (proibido sem autorização).

## Fatos coletados (gtech.net.br, 01/12/2026)
- Cores: `#050608`, `#10141b`, `#d8dce2`, `#a8b0bc`, `#087bff`, `#252c37`. Fonte Montserrat.
- WhatsApp no site atual: `5571992360000` (final 0000, provável placeholder). Confirmar com o tio.
- Seções do site atual: Soluções, Monitoramento, Indústria 4.0, Área do cliente, CTA WhatsApp. `portal.html` é uma tela "Carregando…".
- Logo baixado do site: `meus-produtos/logo-gtech.png` (1,3 MB, 2000x666).
- Prints copiados para `meus-produtos/`: configuações, historico, sinotico, temperatura. `sinotico.png` tem abas do navegador (inclui dados pessoais do Pietro), "Doce Gelato", usuário logado, erro de câmera offline. Precisa recorte/tarja.

## Problemas e soluções
- Tentei usar subagente para ler o site: bloqueado. Li com `curl` direto.

## Pendências
Ver "Pendências" em `specs/site.md`. Mais: referências do Pietro, prints do WhatsApp em original, confirmar alerta real com o tio.

## Próximos passos
1. Pietro responde rodada 2 (abaixo, no chat).
2. Pietro traz 3 referências; eu sugiro 3 outras.
3. Aprovar Fase 1, ir para Fase 2 (mídia).

## Rodada 4 (01/12/2026)
- Produtos em meus-produtos/ (1-4.jpeg): interface gerada por IA, visualmente poluida. NAO usar como hero nem como peca principal. Usar so como apoio/detalhe (recorte de widget, trecho de grafico). 2.jpeg tem marca Doce Gelato: tarja/recorte obrigatorio.
- Referencias novas: 2.png e 2.mp4 (ZettaJoule). Agora ha 5 refs; limite 3. Pietro ainda escolhe as 3 finais e escreve notas no links.txt.

## Rodada 5 (01/12/2026)
- 2.png e 2.mp4 eram a mesma ref (ZettaJoule). Renomeados: ref2-zettajoule.png/.mp4, ref3-mend.mp4 (ex-drblle2), extra-spark.mp4 (ex-drblle1, fora das 3).
- Referencias finais: DeepBook (link), ZettaJoule, Mend. Spark fica de reserva. Refs servem so para funcionamento e organizacao; nada de copiar conteudo, cores, textos ou ilustracoes.
- 2D avancado (HTML/CSS/JS puro, sem Three.js). Desktop primeiro, depois teste em celular.
- Produtos (meus-produtos/1-4.jpeg) sao reais (sistema do tio); interface e de aparencia gerada por IA e poluida: so apoio, nunca hero.
- WhatsApp: usar o do site original (5571992360000), com a ressalva de que termina em 0000; marcar para o tio confirmar. Logo vetorial: nao ha; tentar tracar do PNG so na construcao, se o resultado ficar fiel.
- Fase 1: aguardando aprovacao do Pietro apos recap.

- Ordem das secoes (Pietro, 01/12/2026): problema, solucao, contato, depois explicacoes (como funciona, paineis, simulador, para quem e, area do cliente, fechamento). Registrado em specs/site.md.

## Rodada 6 (01/12/2026)
- WhatsApp 5571992360000 CONFIRMADO (final 0000 e real). Area do cliente: destino atual gtech.net.br/portal.html. Caminhos dos docs corrigidos para elain.
- Regra 60/30/10 de cor obrigatoria no site (60 fundos escuros, 30 paineis/prata/linhas, 10 azul de acao). Detalhe em specs/design.md.
- Fase 1 aprovada pelo Pietro. Proximo: Fase 2 (midia, imagens.md).

## Rodada 7 (01/12/2026) - Fase 2 iniciada
- Problema na pagina: so o que o monitoramento resolve (falha no sistema, componente quebrado, produto que pode estragar). Sem pessoas: so cenario e equipamento.
- imagens.md criado (rascunho, 9 imagens + overlay opcional): hero em 2 camadas (fundo + objeto recortado), par problema/solucao com mesmo enquadramento, componente quebrado, falha de sistema, controle/sensor, tunel, fundo de fechamento. Aguarda aprovacao e respostas do Pietro.

## Rodada 8 (01/12/2026)
- Three.js AUTORIZADO so na secao "Como funciona" (3D por etapas: sensor, controlador, painel, alerta). Local, sem CDN/bundler, plano B imagem parada. Qualidade exigida: nada feio nem simplorio. Substitui o video hyperframes na pagina (hyperframes so se o Pietro pedir clipe a parte).
- Hero em 2 camadas (fundo + objeto recortado) APROVADO. Solucao A e B aprovadas como descritas; Pietro avalia e pede ajustes depois de ver.
- Falha no sistema (06): gerar opcoes A (quadro) e B (condensadora).
- Cor de alerta: ponto pequeno, secao do problema dessaturada por CSS, azul volta na solucao.
- Prompt-base de imagem reescrito (estilo documental, sem palavras tipo cinematic/8k) porque o Pietro acha o resultado de IA artificial. Eu aplico grao e grade depois. Ferramenta de imagem: gratuita, a decidir.
- Alertas reais: pergunta do Pietro se da para avisar cliente e tecnico. Resposta e opcoes no chat; depende do servidor da GTECH (fora do escopo do site).

## Rodada 9 (01/12/2026)
- 3D: Pietro NAO quer que abra outro site; fica na propria pagina. Decisao: cena 3D (Three.js so como ferramenta de render) vira VIDEO controlado pelo scroll, com rotulos em HTML por cima, versao vertical para celular, poster e plano B de imagem parada. Pagina nao carrega Three.js.
- Aviso remoto de falha (Telegram, e-mail, WhatsApp, push): decisao e trabalho do tio (servidor da GTECH), fora do escopo do Pietro e do site. Site so simula, rotulado como ilustracao, dizendo apenas 'alertas'.

## Rodada 10 (01/12/2026) - imagens recebidas e 3D
- Imagens geradas pelo Pietro conferidas (10 arquivos em imagens-site/, renomeados para nomes limpos sem acento/espaco: hero-fundo, hero-objeto, problema-produto, solucao-produto, problema-componente, problema-sistema-quadro, problema-sistema-condensadora, solucao-controle, tunel, fundo-fechamento). Qualidade boa e realista. Pares problema-produto/solucao-produto casam no enquadramento.
- Pendencias das imagens: resolucao 1672x941 (abaixo dos 2560x1440 planejados) -> ampliar com lanczos+nitidez+grao; hero-objeto e 2:1 em fundo cinza liso (recorte viavel); condensadora tem verde saturado e caixas kraft marrons -> dessaturar/tingir para respeitar 60/30/10.
- Pietro autorizou usar menos imagens ou modificar.
- 3D: projeto em 3d-render/ (hyperframes + Three.js 0.187 local em lib/three). Cena 20 s: intro, sensor (3,5 s), controlador (7,5 s), painel (12 s), alerta (16 s). Tempos iguais devem ser usados nos rotulos HTML. Render rodou com GPU (Intel UHD). Video em 3d-render/renders/gtech-3d.mp4. Proximo: encode para scroll (GOP curto), poster, versao mobile.

- 3D renderizado (01/12/2026): 3d-render/renders/gtech-3d.mp4 (master 1920x1080, 30fps, 20 s, 128 MB, nao vai para o site), gtech-3d-scroll.mp4 (1600x900, GOP 4, 7,3 MB, para o scroll), gtech-3d-poster.jpg. Etapas: 0-3,5 intro; 3,5-7,5 sensor; 7,5-12 controlador; 12-16 painel; 16-20 alerta. Faltam: versao vertical para celular, avaliacao do Pietro e ajustes.

- Formatos (Pietro, 01/12/2026): ficou muito bom o 3D. Nem tudo em tela cheia: so hero e fechamento. Plano de formatos por secao em imagens.md (secao 'Formatos no layout').

## Rodada 11 (01/12/2026) - Fases 3 a 5 (site construido)
- specs/implementacao.md criado. Site em site/ (index.html, 404, css/style.css, js/main.js com CONFIG, assets, README). tools/build_images.py regenera as imagens (originais intactos). Fontes Montserrat variavel locais. Logo com transparencia gerado por luminancia. Icones/og feitos com Edge headless (tools/og.html, tools/icon.html).
- Testes no Edge (1440, 768, 360): sem erro de console, sem rolagem horizontal, sem imagem quebrada. 3D por scroll validado (tempo do video segue o scroll, etapas 1-4 acendem nos tempos certos).
- Hero: titulo 'Sua camara fria sob controle.' com evaporador recortado na frente (parallax). Comparador antes/depois, bento, simulador e fechamento ok.
- PENDENTE: palavras-chave. Lista enviada ao Pietro (grupos principais, variacoes, problema, segmento); ele vai conferir quais estao em alta e passar. Depois: encaixar no title/description/h1/h2. Decidir tambem se ha regiao no texto.
- PENDENTE: versao vertical do 3D para celular (hoje celular usa poster + etapas empilhadas); tio confirmar canal de alerta; logo vetorial; conferir prints antes de publicar; Pietro avaliar o site no navegador e pedir ajustes.

## Rodada 12 (01/12/2026) - feedback do Pietro no notebook
- Problemas relatados: titulo do hero coberto pelo evaporador; 3D parado; 'algumas areas faltando preencher' (a esclarecer: perguntei quais).
- Causas/correcoes: (1) evaporador agora posicionado a partir do fim do titulo (top = topo do titulo + 1,82 x fonte) e com largura limitada pela altura da tela; testado 1366x768. (2) 3D parado porque 'python -m http.server' nao aceita Range: criado site/servir.py (com Range) e a pagina agora baixa o video inteiro em blob (CSP: media-src blob:, connect-src self); 3D tambem fica ligado com 'reduzir movimento' (sem suavizacao). Testado 1366x768 com e sem reduce. (3) bloco de etapas compactado em telas baixas.
- Servidor local: python servir.py na pasta site (porta 8000).

## Rodada 13 (01/12/2026) - acabamento com frontend-design + avoid-ai-design (etapa 5 que faltava)
- Feedback do Pietro: 3D acompanhava o scroll milimetricamente (feio); ordem do menu nao batia com a pagina; caixas de texto e simulacao com cara de IA. Pediu aplicar de verdade frontend-design e as referencias.
- 3D agora: cada etapa dispara a animacao por tempo (ease, 1,1 a 3,4 s) ate um ponto do video (CONFIG.stopTimes = 0, 6.4, 11.4, 15.4, 19.8); secao tem 4 'paradas' de scroll. Testado: tempo do video corre sozinho e para na etapa, ida e volta, sem erro.
- Menu na ordem da pagina: Problema, Solucao, Contato, Como funciona, Painel, Simulador.
- Redesenho: tipografia leve (500), rotulo pequeno de um lado e titulo grande do outro (ref. Mend/ZettaJoule), cinza no segundo trecho do titulo, linhas finas no lugar de caixas/cartoes, fotos soltas com legenda, secoes claras (gelo #e7edf2) em Solucao e Para quem e (alterna claro/escuro como ZettaJoule), faixa de contato com foto do quadro de controle, simulador sem caixas (abas sublinhadas, celular com legendas ligadas por linha). Chips, pills, caixas de lista e brilhos removidos.
- Bug achado e corrigido: fotos nao abriam porque IntersectionObserver nao enxerga elemento totalmente recortado por clip-path; agora observa o contêiner.
- Scanner avoid-ai-design: P0 0. Restam P1/P2 aceitos: SD2/SD9 (fundo escuro e azul sao a marca GTECH), blur do cabecalho fixo (camada real), grade fina do grafico do celular.
- Pendente: palavras-chave; 3D vertical para celular; avaliacao do Pietro.

- 3D fluido (01/12/2026): scrub por currentTime travava em PC fraco (MX110/Intel). Agora video toca de verdade ate o ponto da etapa (site/assets/video/gtech-3d-play.mp4 e gtech-3d-rev.mp4 invertido para voltar; 1280x720, hqdn3d, GOP 30, ~1,5 MB cada). playbackRate limitado a 1,5x (4x causava quadros perdidos). Header sem backdrop-filter. Teste headless: 1-2 quadros perdidos por etapa (antes 25). Se ainda travar no notebook do Pietro: baixar para 960x540 ou 24 fps.
