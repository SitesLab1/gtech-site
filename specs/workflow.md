# specs/workflow.md — Prompt-Mestre (regras e fases preservadas)

## Skills
Instaladas, usar direto, sem verificar.
- Essenciais: caveman (chat), graphify (projetos grandes), grill-me (= skill `grilling`), frontend-design, best-practices, built-in-browser ou chrome-browser, run.
- Conforme necessário: hyperframes (todos os vídeos), threejs-fundamentals/shaders e webgpu-threejs-tsl (3D), claude-api, caveman-commit, caveman-review, find-skills, skill-inspector, artifact (só quando pedido).
- Acabamento, só no fim: avoid-ai-design, humanizer, dataviz, web-security-review e security-review, code-review e simplify, fixing-motion-performance. Uma rodada final concentrada; retestar os pontos corrigidos.

## Grill-me
Usar ao máximo, sem limite de perguntas (pode passar de 100). Investigar empresa, identidade, público, objetivos, diferenciais e preferências. Aprofundar nas respostas, agrupar perguntas, recomendar, não repetir o já respondido, não inventar fatos.

## Materiais
`referencias/` (prints completos e links, até 3 estilos), `meus-produtos/` (fotos, logos, materiais do cliente), `imagens-site/` (mídias do site). Original sempre preservado fora da pasta do site.

## Economia de tokens
Caveman full no chat; código, docs, textos do site e prompts de mídia em linguagem normal. Graphify só em projeto grande; aqui, Grep e leituras pontuais. Sem releituras redundantes. Sem subagentes sem autorização. Uma fase por vez, resumo e aprovação antes de avançar.

## Leitura dos documentos
CLAUDE.md ao iniciar sessão. memoria.md ao iniciar ou retomar fase. specs/workflow.md na fase atual. specs/site.md e specs/design.md antes de planejar, construir ou alterar. imagens.md nas fases de mídia, plano e construção. specs/implementacao.md antes da construção e na verificação. Atualizar a memória com decisões, alterações, problemas, soluções e próximos passos.

## Regras fixas
- Contradição com decisão registrada: parar, explicar, perguntar.
- Stack: HTML, CSS, JS puro. Sem React, TS, Tailwind, bundlers, frameworks, pré-processadores. Biblioteca externa (ex.: Three.js) só com autorização.
- Não mudar stack, instalar dependência ou remover decisão aprovada sem autorização.
- Não inventar informação do cliente. Referência é direção visual, não cópia de identidade.
- Manter consistência visual. Mudança grande: plano resumido e aprovação.
- Responder em português do Brasil.

## Padrão de qualidade técnica (obrigatório, salvo dispensa)
- SEO e compartilhamento: title/description únicos, canonical, meta robots, Open Graph e Twitter Card com og-image 1200x630 e alt, JSON-LD com fatos reais, robots.txt, sitemap.xml. Endereço final fácil de trocar, com lista de onde.
- Identidade de aba e celular: favicon.ico, favicon-32, apple-touch-icon, icon-192, icon-512, site.webmanifest, theme-color, 404.html no visual do site.
- Imagens: WebP em 2+ tamanhos (srcset/sizes), versão mobile quando a composição mudar, dimensões declaradas, lazy loading abaixo da dobra, preload só do que aparece primeiro. Originais fora da pasta do site.
- Vídeo: MP4 otimizado, versão vertical, poster, sem autoplay com som. Com prefers-reduced-motion ou economia de dados, não tocar e mostrar imagem parada. Se o servidor local precisar de Range, entregar `servir.py`.
- Movimento: IntersectionObserver e transform/opacity. Respeitar prefers-reduced-motion. Sem travar em celular fraco.
- Acessibilidade: landmarks, hierarquia de títulos, alt, aria quando preciso, foco visível, teclado, contraste AA, menu mobile acessível.
- Segurança: CSP restrita no head, referrer policy, sem script inline nem de terceiros sem autorização, links externos com rel="noopener noreferrer". Sem rastreador ou cookie, salvo pedido.
- Conteúdo editável: cores, fontes, tamanhos no `:root` do CSS. Textos variáveis (redes, horários, preços, projetos, avaliações) em bloco CONFIG no topo do JS. Nunca inventar depoimento, cliente, número ou preço.
- Documentação: README.md em linguagem simples (o que é cada arquivo, como ver no computador, ordem das seções, edições comuns passo a passo). CLAUDE.md aponta para os specs.
- Teste: 360, 768 e 1440 px, sem erro no console, sem recurso quebrado, sem rolagem horizontal.

## Fase 1 — Cérebro do projeto (sem código)
Analisar referências e materiais, grill-me intenso. Criar CLAUDE.md, specs/site.md, specs/design.md, specs/workflow.md, memoria.md. Resumo e aprovação.

## Fase 2 — Planejamento e produção de mídia
Planejar toda a mídia. Criar `imagens.md` com inventário (arquivo, seção, finalidade, direção visual, composição, enquadramento, iluminação, proporção, resolução, restrições, ângulo do produto, área livre para texto). Prompts completos em inglês para imagens e modelos 3D gerados externamente, com prompt-base de consistência, salvos no imagens.md e enviados no chat só quando o Pietro pedir, na ordem, sem resumir. Vídeos: feitos por mim com hyperframes; os que dependem do site ficam para a construção. Conferir mídias, preservar originais, otimizar, apontar faltas. Aprovação.

## Fase 3 — Plano de implementação (sem código)
Plano com: 1 estrutura da página, 2 ordem das seções, 3 objetivo de cada, 4 conteúdo, 5 mídia por parte, 6 componentes, 7 interações e animações, 8 desktop/tablet/celular, 9 desempenho, 10 acessibilidade, 11 organização de arquivos, 12 riscos, 13 informações faltantes; mais segurança e SEO. Registrar em `specs/implementacao.md`. Grill-me nas pendências. Aprovação antes de programar.

## Fase 4 — Construção
Executar o plano aprovado por etapas, com as mídias planejadas, vídeos restantes via hyperframes, usando todas as mídias de `imagens-site/`. HTML semântico, caminhos relativos, responsivo, imagens otimizadas, animações leves, hover e foco, contraste. Sem textos, nome, logo ou imagens das marcas de referência. Ao fim de cada etapa comparar com os documentos e corrigir, sem auditoria de acabamento. Atualizar memória. Aprovação.

## Fase 5 — Verificação e finalização
Rodar o site, conferir desktop/tablet/celular e cada item do padrão técnico, fidelidade à identidade, mídias, funcionalidades, console, recursos quebrados. Rodada final de acabamento, correções, reteste. Informar pendências e limitações reais, consolidar memória, apresentar para aprovação. Sem hospedagem ou publicação.

## Manutenção
Correções: causa, preservar o resto, testar. Componentes externos (ex.: 21st.dev): recriar em HTML/CSS/JS puro adaptado à identidade, explicar a adaptação antes, sem dependências. PageSpeed: priorizar por impacto, testar de novo, registrar.
