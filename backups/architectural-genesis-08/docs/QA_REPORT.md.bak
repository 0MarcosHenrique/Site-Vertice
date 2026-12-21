# QA — prévia local

## Ambiente e método

08/12/2026, Windows, Node 24.16.0, npm 11.13.0, Astro 7.4.14. Chrome headless via Playwright já instalado no runtime; nenhuma dependência nova. Testes contra build de produção com Astro preview em 127.0.0.1:4322. Script `scripts/qa.mjs` e cenários adicionais em `scripts/qa-states.mjs`. Não é medição de usuários reais nem auditoria completa WCAG.

## Baseline e resultado

Antes: página neutra e estudo 3D, check/build aprovados, chunk 3D >500 kB, sem testes/lint configurados, sem repositório Git. Depois: duas rotas estáticas, one-page completa e estudo preservado/corrigido. `npm.cmd run check`: 24 arquivos, 0 erros, 0 warnings, 0 hints. `npm.cmd run build`: 2 páginas, sucesso; permanece aviso de tamanho de chunk na cena sob demanda (~939 KB minificado). Esse chunk não é solicitado pela homepage, conforme `qa/states.json`.

## Verificações aprovadas

- Larguras 360, 390, 430, 768, 1024, 1440, 1920 e 2560: sem overflow horizontal, H1 único. Capturas `qa/home-{largura}.png`.
- Menu: abrir, Escape, retorno de foco, fechamento por âncora e foco no destino; nove Tab consecutivos contidos no diálogo. Captura `qa/menu-mobile.png`.
- Projetos: cada filtro mostra a categoria esperada; Todas restaura as três. aria-pressed e anúncio live.
- Especialidades: três disclosures nativos com troca de painel; funcionam também sem JS.
- Dez placeholders presentes e nenhuma requisição 404. CTA de contato desabilitado e sinalizado. Destinos de âncoras existem.
- Sem JavaScript: Hero, conteúdo, navegação, três categorias e disclosures permanecem disponíveis. `qa/no-js-mobile.png`.
- Hero: sequência realmente iniciou em carga rápida; captura intermediária e final; botão de pular funcionou. `qa/hero-intermediate.png`, `qa/hero-final.png`.
- Movimento reduzido: wireframe oculto e intro não iniciada.
- Atraso de 2500ms nas imagens: título/CTA disponíveis antes do load; intro pulada. `qa/slow-mobile.png`.
- Chrome com `--disable-webgl`: homepage estática funcional e fallback do estudo com imagem. `qa/webgl-unavailable.png`.
- Estudo 3D: sólido/wireframe, resize mobile, restauração de câmera, evento simulado de perda de contexto, três ciclos abrir/encerrar com remoção do canvas. Não equivale a teste físico de reset de GPU.
- `qa/results.json`: nenhum pageerror ou resposta HTTP >=400 nos fluxos normais.

## Correções durante QA

P1: foco podia sair do menu ao fim da tabulação; adicionada contenção explícita e retestada. P1: fallback WebGL era genérico; agora há sondagem e imagem alternativa. P2: enquadramento distante e laje desalinhada corrigidos após comparação de capturas. P2: listeners reinstalados no retorno por BFCache por revisão de código; cenário de BFCache específico não foi automatizado. Favicon ausente no baseline recebeu marcador provisório, eliminando pedido 404.

## Medições observadas

PerformanceObserver, uma execução local sem throttling de CPU/rede: desktop 1440px LCP 704ms, CLS 0; mobile 390px, após navegação no mesmo contexto com cache aquecido, LCP 76ms, CLS 0. Valores em `qa/states.json`; não representam 4G, aparelho real ou garantia de metas. INP de campo, Lighthouse, FPS e consumo de GPU não foram medidos.

Homepage carregou CSS (~3.1 KB transferido), JS de interações/GSAP (~28.5 KB transferido), duas imagens responsivas e favicon. Não carregou React, Three ou cena. Foto 1672px reduzida de 2.68 MB para 264 KB; fontes do sistema evitam requests/CLS de fontes externas.

## Revisão visual e limites

Capturas desktop 1440 e mobile 390 inspecionadas integralmente: hierarquia, alinhamento, espaços de mídia, conteúdo e contraste aparente. Hero intermediária/final e estudo 3D desktop/mobile também inspecionados. As demais larguras têm testes e capturas; não equivalem a revisão manual aprofundada de cada pixel. Não foram usados screenshots simulados.

Não testados: Safari/Firefox, aparelhos físicos, orientação, leitor de tela, zoom de 200%, auditoria automatizada completa de acessibilidade, perfil de memória GPU. Cenas e materiais continuam conceituais. Texturas, vegetação, interiores e precisão executiva não foram inventados. A versão editorial da Hero substitui a hipótese de morph 3D para preservar fidelidade e desempenho.

Aviso adicional observado no servidor dev ao abrir o estudo: `THREE.Clock` deprecated, recomendando `THREE.Timer`; vem do runtime da biblioteca, não há Clock criado pelo código da residência. Não impede os testes, mas deve ser acompanhado em atualização futura compatível. A stack não foi atualizada para suprimir esse aviso. Servidores dev e preview encerrados após a validação.

Pendências externas de publicação: identidade definitiva, direitos de mídia, portfólio, contatos, domínio e aprovação de textos. Noindex permanece. Nenhum envio, tracking ou publicação foi executado.
