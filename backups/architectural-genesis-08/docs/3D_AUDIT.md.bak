# Auditoria da residência procedural

## Evidência inicial

Rota `/estudo-residencia/`, Chrome headless, viewport 1440×1000. `qa/3d-before.png`: canvas renderizou, sem exceção JS. O defeito relatado não era uma falha universal de renderização: o enquadramento deixava a residência pequena e a geometria tinha diferenças claras em relação à referência. Não havia cena na Hero antes desta tarefa.

## Causas e correções

1. `src/components/three/ResidenceCanvas.tsx`, CameraFit: distância mínima fixa de 29 com FOV 40 não considerava altura/largura da fachada. Substituída por cálculo de distância a partir do FOV, aspect e envelope de 19×10.4 unidades; invalidate explícito após atualizar a câmera.
2. `src/lib/three/residence.ts`, residenceConfig.camera: FOV 26 com distância maior para reduzir exagero de perspectiva; target centralizado na fachada. É ajuste visual, não calibração fotogramétrica.
3. `src/lib/three/residence.ts`, floor-slabs: a laje do primeiro pavimento estava 0.55 unidade acima do alinhamento do pórtico, formando duas faixas desconectadas na leitura frontal. Alinhada ao pórtico, preservando a laje da varanda separada.
4. `ResidenceCanvas.tsx`, ContextLifecycle: listener de perda de contexto antes buscava canvas no efeito do wrapper; montagem assíncrona podia não encontrá-lo. Agora usa gl.domElement dentro do contexto R3F, com remoção no cleanup.
5. `ResidenceViewer.tsx`: fallback de Canvas é conteúdo alternativo HTML e não garantia de detecção de WebGL. O teste com `--disable-webgl` chegou ao error boundary genérico. Adicionada sondagem WebGL2 descartável antes de abrir e alternativa com a imagem fornecida. O contexto da sondagem é liberado imediatamente. `residence.module.scss` permite scroll no fallback para não cortar descrições em alturas menores.

Grupos semânticos, pivôs, instancing, edge batches e materiais existentes foram preservados. Sem shader customizado ou animação por frame; nenhuma alteração no núcleo geométrico escondido para alegar precisão inexistente.

## Comparação e limites

Antes: `qa/3d-before.png`. Depois: `qa/3d-after-solid.png`, `qa/3d-after-wireframe.png`, `qa/3d-mobile.png`. Testes em `qa/results.json`: modos, resize, reset, evento simulado de perda de contexto e três ciclos de montagem/desmontagem.

O modelo continua conceitual: não reproduz textura de mármore, mobiliário, vegetação, iluminação fotográfica ou dimensões executivas. Interseções de vigas/lajes são intencionais numa maquete modular. Transparência de vidro é simplificada. Não houve perfil de memória GPU ou medição de FPS; ciclos de montagem não comprovam ausência de vazamento.

O modelo não é usado para morph com a imagem: câmera e detalhes não coincidem pixel a pixel. A Hero combina apenas as duas imagens fornecidas por máscara editorial. Com WebGL desativado, Hero e conteúdo continuam estáticos; estudo oferece fallback.

Assets fornecidos: os dois PNGs em Downloads foram preservados; derivados em `public/images/hero/`, inventário em `asset-inventory.json`. Para maior fidelidade 3D, fornecer plantas/cortes/fachadas autorizados em `src/assets/references/` e eventual GLB em `public/models/`. Esses itens não são necessários para a prévia atual e não foram inventados.
