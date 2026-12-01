# Site GTECH — como mexer (linguagem simples)

Este site é feito só de HTML, CSS e JavaScript. Não precisa instalar nada.

## Como ver no computador
Abra o terminal dentro da pasta `site` e rode:

```
python servir.py
```

Depois abra `http://localhost:8000` no navegador. Para parar, feche o terminal ou aperte Ctrl+C.
Use o `servir.py` (e não `python -m http.server`): o servidor padrão do Python não aceita pedidos de trecho de vídeo e o 3D pode não responder ao scroll. Abrir o `index.html` com duplo clique também não é recomendado.

## O que é cada arquivo
- `index.html`: a página inteira (textos e ordem das seções).
- `css/style.css`: visual. As cores e os tamanhos ficam no começo, em `:root`.
- `js/main.js`: comportamento. O bloco **CONFIG** no topo guarda o WhatsApp, a mensagem pronta, o link da Área do cliente e os cenários do simulador.
- `assets/img`: imagens em WebP (vários tamanhos). `assets/video`: o vídeo 3D e o poster. `assets/fonts`: fonte Montserrat (local). `assets/icons`: ícones da aba e do celular.
- `servir.py`: servidor local só para ver o site no computador (não é para publicar).
- `404.html`: página de "não encontrado". `robots.txt` e `sitemap.xml`: para o Google. `site.webmanifest`: nome e ícones quando salvam o site.

## Ordem das seções
Topo (hero) → Problema → Solução → Contato → Como funciona (3D) → Painel → Simulador → Para quem é → Área do cliente → Fechamento → Rodapé.

## Edições comuns
- **Trocar o WhatsApp ou a mensagem:** em `js/main.js`, no bloco CONFIG (`whatsapp` e `whatsappMessage`). Só números, com 55 e DDD.
- **Trocar o link da Área do cliente:** em `js/main.js` (`portalUrl`) e, por garantia, no `href` do botão "Entrar na Área do cliente" em `index.html`.
- **Mudar um texto:** abra `index.html` e procure a frase. Troque só o texto, sem mexer nos símbolos `< >`.
- **Mudar uma cor:** em `css/style.css`, no começo, em `:root`. A regra é 60% fundos escuros, 30% painéis e prata, 10% azul de ação.
- **Trocar uma imagem:** gere a nova, rode `python tools/build_images.py` (fica na pasta acima de `site`) ou salve em WebP com o mesmo nome em `assets/img`.
- **Mudar o que o simulador mostra:** em `js/main.js`, dentro de `simulator` no CONFIG.

## Quando publicar: trocar o endereço do site
O endereço provisório é `https://gtech.net.br/`. Se for outro, troque em:
1. `index.html`: `canonical`, `og:url`, `og:image`, `twitter:image` e o bloco `application/ld+json` (url e logo).
2. `robots.txt` (linha do Sitemap).
3. `sitemap.xml` (`loc`).
Este projeto não publica nem mexe em domínio; isso é com o responsável pela hospedagem.

## Segurança e hospedagem
A página tem uma política de segurança (CSP) dentro do `<head>`. Se a hospedagem permitir, vale também enviar cabeçalhos `X-Content-Type-Options: nosniff` e `frame-ancestors 'none'` (a segunda só funciona como cabeçalho do servidor, não na meta tag). O servidor precisa aceitar pedidos de trecho de vídeo (Range); os servidores comuns já aceitam.

## Avisos
- As imagens da câmara fria e do evaporador são ilustrações geradas. O 3D e o simulador são ilustrações com valores de exemplo, e a página diz isso.
- Os prints do painel foram recortados para esconder barra do navegador e dados pessoais. Confira antes de publicar.
- Nenhum rastreador, cookie ou formulário.
