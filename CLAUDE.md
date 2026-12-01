# CLAUDE.md — gtech-site

Landing page de divulgação da GTECH Tecnologia Industrial (monitoramento remoto de câmara fria e túnel de congelamento). Projeto do Pietro (Sites Lab) para o cliente Glauber.

## Regras essenciais
- Responda em português do Brasil. No chat, use caveman full. Código, docs, textos do site e prompts de mídia ficam completos e em linguagem normal.
- Stack fixa: HTML, CSS e JavaScript puro. Sem React, TypeScript, Tailwind, bundlers, frameworks ou pré-processadores. Biblioteca externa só com autorização.
- Não invente fatos sobre o cliente, preços, depoimentos, números ou clientes. Campo desconhecido fica "a definir".
- Não crie subagentes sem autorização.
- Uma fase por vez: resumo e espera de aprovação antes de avançar.
- Pedido que contradiz decisão registrada: pare, explique o conflito, pergunte.
- Não mexa em domínio. Não hospede nem publique: isso é do Pietro.
- Nunca guarde nem repita senhas que o cliente mandou. Esconda nome do cliente final (Doce Gelato), login e dados pessoais em qualquer print usado.
- Mudança grande: plano resumido e aprovação antes.

## Onde ler (use Grep para achar seções; não releia o que já está no contexto)
- `memoria.md`: ao iniciar ou retomar uma fase.
- `specs/workflow.md`: fases e regras do Prompt-Mestre.
- `specs/site.md`: o que construir (antes de planejar, construir ou alterar).
- `specs/design.md`: identidade visual (idem).
- `imagens.md`: inventário de mídia, prompts e plano de formatos no layout.
- `specs/implementacao.md`: plano técnico (antes da construção e na verificação).
- `site/` é o site; `3d-render/` gera o vídeo 3D; `tools/build_images.py` gera as imagens. Ver ESTADO ATUAL no `memoria.md`. Servidor local: `python site/servir.py`.
- `COMO-USAR-AS-PASTAS.md`: o que o Pietro coloca em cada pasta.

## Pastas
`referencias/`, `meus-produtos/`, `imagens-site/`, `specs/`, `site/`, `3d-render/`, `tools/`. Originais ficam fora da pasta do site final.
