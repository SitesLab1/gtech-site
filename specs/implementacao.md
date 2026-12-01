# specs/implementacao.md — plano técnico (Fase 3)

Status: aprovado pelo Pietro em 01/12/2026 ("pode fazer tudo"). Segue `workflow.md`, `site.md`, `design.md` e `imagens.md`.

## 1 e 2. Estrutura e ordem
Uma página (`site/index.html`) + `404.html`. Ordem: topo/hero → problema → solução → contato → como funciona (3D) → painéis (bento) → simulador → para quem é → área do cliente → fechamento/rodapé.

## 3 e 4. Objetivo e conteúdo de cada seção
- Hero: promessa em uma frase e dois botões (WhatsApp, ver como funciona).
- Problema: três falhas que o monitoramento resolve (produto que estraga, componente quebrado, sistema que falha). Sem número inventado.
- Solução: a GTECH acompanha a câmara à distância; comparador antes/depois (imagem ilustrativa).
- Contato: chamada curta para o WhatsApp.
- Como funciona: etapas sensor → controlador → painel → alerta sobre o vídeo 3D controlado pelo scroll.
- Painéis: recortes reais do sistema (sem barra de navegador, sem dados pessoais), rodapé "imagem ilustrativa do painel".
- Simulador: normal / atenção / falha, com alerta num celular em CSS, rotulado "simulação ilustrativa". Sem canal de aviso prometido.
- Para quem é, Área do cliente (`gtech.net.br/portal.html`), fechamento ("Vamos tornar sua operação mais inteligente?").

## 5. Mídia por parte
Ver `imagens.md` (tabela "Formatos no layout"). Só hero e fechamento em tela cheia.

## 6. Componentes
Topo fixo com menu (mobile acessível), botão WhatsApp fixo no celular, cartão de mídia, comparador antes/depois (input range), quadro sticky do 3D, grade bento, simulador, chip, rodapé.

## 7. Interações e animações
IntersectionObserver para entradas (transform/opacity). Parallax do hero por scroll (transform). 3D: scroll controla `currentTime` do vídeo com suavização. Comparador por arrastar/teclado. Simulador por botões. `prefers-reduced-motion`: sem parallax, sem entradas, 3D vira poster, comparador sem animação.

## 8. Desktop, tablet, celular
Desktop primeiro (1440). Depois 768 e 360: cartões em coluna, comparador vira o mesmo componente com largura total, 3D vira poster + etapas empilhadas (sem scrub), menu em painel.

## 9. Desempenho
Imagens WebP em 2+ tamanhos com srcset/sizes e dimensões declaradas; lazy abaixo da dobra; preload só do fundo do hero. Fonte Montserrat variável local (WOFF2, latin + latin-ext). Vídeo 3D 7 MB, carregado só quando a seção chega perto; sem autoplay com som (sem áudio). Sem biblioteca externa.

## 10. Acessibilidade
Landmarks, h1 único, hierarquia, alt, foco visível, teclado, contraste AA, link de pular para o conteúdo, menu mobile com `aria-expanded`, comparador com rótulo, simulador com `aria-live`.

## 11. Arquivos
```
site/
  index.html  404.html  robots.txt  sitemap.xml  site.webmanifest  README.md
  css/style.css
  js/config.js   (bloco CONFIG: WhatsApp, mensagem, portal, URL do site, textos editáveis)
  js/main.js
  assets/fonts/  assets/img/  assets/video/  assets/icons/
```

## 12. Riscos
- Imagens de 1672 px ampliadas: nitidez limitada em telas grandes (mitigado com nitidez leve e grão, e uso em cartões, não em tela cheia exceto 2).
- Vídeo scrub depende do navegador decodificar rápido (GOP curto; plano B poster).
- Prints reais: usar só recortes limpos; conferir antes de publicar.
- Interface do painel é de aparência gerada; nunca protagonista.
- Domínio: canonical e og:url usam `https://gtech.net.br/` como endereço provisório; lista de onde trocar no README.

## 13. Informações faltantes (não inventadas)
Canal real de alerta (tio), logo vetorial, Instagram/e-mail/região, depoimentos e números. Nada disso aparece no site.

## Segurança e SEO
CSP restrita em `<meta>` (sem script/estilo inline, sem terceiros), referrer policy, `rel="noopener noreferrer"`. Title/description únicos, canonical, Open Graph e Twitter Card com og-image 1200x630 e alt, JSON-LD só com fatos reais, robots.txt, sitemap.xml, favicons, manifest, theme-color, 404.
