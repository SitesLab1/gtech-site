# specs/site.md — fonte de verdade do conteúdo

Status: RASCUNHO da Fase 1, aguardando aprovação. Itens "a definir" não podem ser inventados.

## Objetivo
Vitrine pública. O visitante vindo do Google ou Instagram (busca tipo "monitoramento de câmara fria") entende em segundos o que a GTECH faz e fala no WhatsApp para tirar dúvidas. Não há garantia de posição no Google: o site é tecnicamente correto (SEO), nada além disso.

## Público
- Principal: dono (ou gerente) de negócio com câmara fria ou túnel de congelamento (ex.: sorveteria, alimentos congelados). Leigo em técnica. Quer saber se "está tudo bem" e não perder produto.
- Secundário: técnico/manutenção que usa o painel.
- Quem já é cliente ("assinante") usa o botão Área do cliente.

## Proposta de valor (baseada no que o cliente disse e no site atual)
Acompanhar a câmara fria à distância: temperatura, estado dos equipamentos, alarmes e histórico, com câmera de vídeo. O dono entende o estado de forma simples (normal / atenção / falha); o técnico vê os números.

## Escopo de serviço (decisão do Pietro, 01/12/2026)
Dentro: monitoramento remoto e supervisório de câmara fria e túnel de congelamento (variáveis, alarmes, histórico, câmera, controle remoto de variáveis).
Fora: manutenção de máquinas NÃO é serviço da GTECH. Não aparece como serviço.
Conflito a resolver: o site atual (gtech.net.br) lista "Gestão da manutenção", "Inteligência artificial" e "Indústria 4.0". Decidir com o tio se ficam como menção secundária ou saem (ver Pendências).

## Marca
GTECH — Tecnologia Industrial. Logo em `meus-produtos/logo-gtech.png` (PNG 2000x666, fundo preto, cromado + azul). Cópia vetorial: a definir. Domínio: fora do escopo, só deixar o endereço final fácil de trocar.

## Idioma e páginas
- Português do Brasil.
- Uma página só (one-page) + `404.html`. Demo como seção, não página separada. `demo.html` separada só se o tio liberar a aplicação real.

## Estrutura de seções (decisão do Pietro, 01/12/2026: problema, solução, contato, depois explicações; ordem fina na Fase 3)
Primeira metade, curta e emocional, leva o visitante à decisão:
1. Topo: logo, links âncora, botão "Área do cliente" (secundário), botão WhatsApp (principal), chamada principal.
2. O problema: produto derrete, falha descoberta tarde. Texto sem número inventado.
3. A solução: a GTECH acompanha a câmara à distância e avisa. Uma ideia só, visual forte.
4. Contato: chamada para o WhatsApp logo aqui, para quem já se convenceu.
Segunda metade, explicações para quem quer entender melhor:
5. Como funciona: sensores e controladores → painel → alerta. Passos curtos.
6. Painel em cards: celular/tablet, desktop, técnico (prints tratados).
7. Simulador "o que o dono vê": demonstração interativa simulada (normal / atenção / falha), rotulada como ilustração. Inclui um alerta simulado no celular. Veja Alertas abaixo.
8. Para quem é.
9. Área do cliente (para quem já é assinante).
10. Fechamento: "Vamos tornar sua operação mais inteligente?" com WhatsApp (repete o contato, curto) e rodapé.
O botão de WhatsApp fica sempre acessível (fixo no celular).

## Alertas (resposta à pergunta do Pietro)
Um site estático não envia alerta de verdade. O alerta real vem do sistema da GTECH (servidor local). O site apenas mostra isso: seção com um celular desenhado em CSS/JS onde o visitante clica "simular falha" e vê chegar o aviso. Rotulado "simulação ilustrativa". Pendência: o tio precisa dizer por qual canal o alerta real chega (WhatsApp, e-mail, SMS, app). Sem essa informação, o texto diz só "alertas" e não promete canal.

## Chamadas para ação
- Sem preço na página. Fechamento no estilo do site atual: título "Vamos tornar sua operação mais inteligente?" (adaptado para câmara fria), frase "Conte à GTech sobre seu processo, seus desafios e suas metas" e botão azul "Falar pelo WhatsApp". Preço, plano e proposta ficam para a conversa.
- Principal: WhatsApp, abrindo conversa com mensagem pronta (texto editável em CONFIG).
- Secundária: Área do cliente, destino atual `https://gtech.net.br/portal.html` (DECIDIDO pelo Pietro, 01/12/2026). Fica em CONFIG, fácil de trocar.

## Funcionalidades
- Seção 3D "Como funciona" (decisão do Pietro, 01/12/2026): experiência por etapas (sensor → controlador → painel → alerta) montada em Three.js só como ferramenta de render: a cena 3D é renderizada offline em vídeo e a página reproduz esse vídeo conforme o scroll (scrub), com rótulos em HTML sobre ele. Fica dentro da própria página, sem abrir outro site, sem biblioteca 3D rodando no navegador. Visual de render técnico premium, não esquemático simples. Versão vertical para celular, poster e plano B de imagem parada (economia de dados, prefers-reduced-motion). Substitui o vídeo hyperframes. Verificar na Fase 4 o caminho de render (Three.js em navegador headless + ffmpeg).
- Simulador de estado e alerta (JS puro).
- Cards de prints com antes/depois do ponto de vista do dono vs técnico (a definir na Fase 3).
- Sem formulário, sem rastreador, sem cookie, salvo pedido.

## Prints do painel
Usados com nome do cliente, login e dados pessoais ocultos. Valores numéricos podem permanecer (o tio disse que os números interessam ao cliente); rodapé do card: "imagem ilustrativa do painel". O print `sinotico.png` atual mostra abas e favoritos do navegador, "Doce Gelato" e usuário logado: precisa de recorte e tarja. Os outros 3 prints (configurações, histórico, temperatura) ainda serão revisados.

## Informações já confirmadas (fonte: gtech.net.br em 01/12/2026)
- Textos atuais: "Tecnologia a serviço da operação industrial", "Visibilidade em tempo real", etapas Conectar/Visualizar/Gerenciar/Evoluir, bloco Área do cliente, chamada final "Vamos tornar sua operação mais inteligente?".
- Paleta e fonte do site atual: ver `design.md`.
- O site atual afirma "Profissionais com registro no CREA e no CFT, conforme as atribuições aplicáveis a cada serviço". Decisão do Pietro: como já está no site original, pode manter, com o mesmo texto. Se for reescrito, não afirmar mais do que isso.
- Este projeto é um rebranding: mantém marca e informações do site atual, melhora tudo o resto (clareza, visual, conversão).
- Tecnologias reais citadas pelo tio: MQTT/Modbus, câmera RTSP por túnel reverso, banco SQLite, histórico, controle remoto.

## Pendências (não inventar)
- Número do WhatsApp: `5571992360000`. CONFIRMADO pelo Pietro (01/12/2026): é o número real, o final 0000 é esse mesmo. Vai no CONFIG.
- Canal real dos alertas. DECIDIDO: texto fala só "alertas"; simulador genérico, sem citar canal.
- Menções secundárias. DECIDIDO: ficam "Indústria 4.0 / IoT" e "Sistema supervisório" em pequeno; saem "Gestão da manutenção" e "Inteligência artificial".
- Preço, plano, modelo de assinatura: a definir. DECIDIDO: sem preço na página; fechamento com chamada para WhatsApp.
- Só português do Brasil, sem cidade ou estado no texto.
- Depoimentos, clientes, números de resultado: nenhum por enquanto.
- Instagram, e-mail, endereço/região atendida.
- Logo vetorial e cores oficiais da marca.
- Domínio final e URL canônica (só trocar depois; não mexer).
- CREA/CFT.
- (Resolvido) Área do cliente: destino atual `gtech.net.br/portal.html`.

## Requisitos técnicos
Stack, responsividade, acessibilidade, desempenho, SEO, segurança e conteúdo editável seguem o PADRÃO DE QUALIDADE TÉCNICA em `workflow.md` e serão detalhados em `implementacao.md`. Lembrete de SEO: title e description únicos, canonical, Open Graph com og-image 1200x630, JSON-LD só com fatos reais, robots.txt e sitemap.xml; endereço final fácil de trocar com lista de onde trocar.

## Dentro e fora do escopo
Dentro: landing, 404, simulador, vídeo curto, favicons e manifesto, README para o dono.
Fora: hospedagem, domínio, alteração do painel/backend, login real, formulário com backend, blog, loja, manutenção como serviço, garantia de ranking.
