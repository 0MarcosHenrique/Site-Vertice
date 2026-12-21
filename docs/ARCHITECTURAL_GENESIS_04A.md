# Architectural Genesis 04A — Cinematic Rendering

Novo modo experimental em `/estudo-residencia/`, com três presets, HDRI local, plano de apoio, sombras direcionais e interiores simplificados. Reutiliza a timeline de 13 segundos e os sistemas de formação/materialização. A geometria aprovada, os arquivos de materiais originais, a Hero e o site institucional foram preservados. Backup dos arquivos anteriores em `backups/architectural-genesis-04a/`.

## Diagnóstico e resultado visual

A etapa 03 apresentava a residência sobre fundo escuro, sem contato visual com o terreno. O ambiente procedural produzia reflexos pouco reconhecíveis, as superfícies envidraçadas tinham pouca profundidade e os planos da fachada se confundiam nas sombras.

O plano receptor e a luz lateral agora tornam legíveis o apoio, os balanços e a profundidade dos ripados. O HDRI acrescenta reflexos arquitetônicos; os interiores quentes ajudam a distinguir vidro de superfície opaca. Golden Hour valoriza a madeira; Daylight facilita a inspeção; Dusk evidencia os ambientes internos. As perspectivas frontal, direita e esquerda usam os mesmos materiais e iluminação.

A comparação com a etapa 03 está em [contact-comparison.png](../qa/cinematic-rendering/contact-comparison.png). Há melhoria de contraste, contato e separação de planos, mas o resultado ainda tem características de uma maquete arquitetônica. Concreto e madeira usam mapas procedurais; o vidro continua limitado pelos interiores simplificados e pela ausência de reflexos locais. Esta etapa entrega o ambiente de avaliação, sem declarar equivalência à fotografia nem aprovação visual da Hero definitiva.

Na revisão mobile, o afastamento automático da câmera colocava a casa dentro da névoa. A distância inicial da névoa agora acompanha a câmera, mantendo a residência legível. A inspeção também levou à retirada do AO: acrescentava granulação e custo sem benefício visual suficiente.

## HDRI, texturas e licença

Foi escolhido **Evening Museum Courtyard**, de Grzegorz Wronkowski, disponibilizado pela Poly Haven sob **CC0 1.0**, permitindo uso comercial. O pátio oferece contrastes arquitetônicos e iluminação difusa úteis para comparar reflexos. [Página do asset](https://polyhaven.com/a/evening_museum_courtyard), [licença da Poly Haven](https://polyhaven.com/license).

| Novo asset | Formato e resolução | Peso |
| --- | --- | ---: |
| `public/environments/evening_museum_courtyard_1k.hdr` | Radiance HDR, 1024 × 512 | 1.489.825 bytes |

O MD5 `72d91a7409102562487de02313e90728` e as dimensões foram verificados. Origem, autor, download e licença estão em `public/environments/README.md`. É o único novo asset de renderização; não foram adicionadas texturas 2K/4K nem dependências.

O `HDRLoader` carrega o arquivo local apenas ao montar o modo. O PMREM é calculado uma vez por montagem, não por quadro. O HDRI ilumina e fornece reflexos, sem exibir a fotografia panorâmica no fundo. O ambiente procedural anterior permanece como fallback e é restaurado ao sair. O HDR original e o gerador são descartados após a conversão; o render target PMREM é descartado na desmontagem, inclusive com proteção para resposta assíncrona tardia.

Mapas existentes reutilizados, todos WebP 1024 × 1024:

| Arquivo em `public/textures/residence/` | Bytes |
| --- | ---: |
| concrete-color.webp | 46.806 |
| concrete-surface.webp | 97.022 |
| wood-color.webp | 11.850 |
| wood-surface.webp | 131.288 |
| stone-color.webp | 11.816 |
| stone-surface.webp | 52.602 |
| **Total reutilizado** | **351.384** |

Albedos permanecem em sRGB; altura/rugosidade são dados lineares. Não há normal map, AO map, deslocamento real ou nova textura fotodigitalizada. Capturas em `qa/` são artefatos de avaliação e não entram no carregamento da cena.

## Iluminação, presets e câmera

Uma infraestrutura compartilhada usa um sol com sombras, um hemisfério de intensidade 0,35 e duas luzes pontuais internas sem sombras. Sol em `[-11, 12, 10]`; hemisfério `#bcc9dc` / `#4b453c`. As luzes internas têm alcance 7, decaimento 2 e cores `#ffd3a1` / `#ffce98`. Perfis emissivos representam luminárias visíveis, sem simular iluminação indireta física completa. Mobiliário e anteparos são temporários e simplificados.

Valores finais, com os multiplicadores de interface em 1:

| Preset | Sol | Cor solar | Ambiente | Exposição | Intensidade de cada luz interna | Fundo |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| Architectural Daylight | 3 | #fff1da | 1,25 | 1,05 | 8 | #8b969b |
| Golden Hour | 3,8 | #ffd2a0 | 0,9 | 1,10 | 16 | #766c60 |
| Cinematic Dusk | 0,65 | #ffe2be | 0,7 | 1,15 | 28 | #343d49 |

Golden Hour é a seleção inicial para comparação, não uma escolha definitiva. Rotação ambiental inicial: 35°. Plano de 200 × 200 em y = −0,035, com material fosco e cor integrada ao fundo. Não foi criado paisagismo nem terreno definitivo; o caminho existente foi preservado.

O mesmo relógio global alimenta geometria, materiais e luz. Entre 5,5 e 12 segundos, uma interpolação suave transforma o ambiente neutro nos valores do preset; as luzes internas crescem entre 7,5 e 12 segundos. Em zero, o fundo é escuro e não há iluminação decorativa. Seek e retrocesso calculam diretamente o estado correspondente ao tempo.

Câmera de apresentação e presets anteriores preservados: posição base `[3.2, 3.2, 35]`, alvo `[0, 3.5, 1.2]`, perspectiva de 23°, com enquadramento adaptado à proporção da tela. Orbit, zoom, frontal, 3/4 direita, 3/4 esquerda, lateral e superior permanecem disponíveis. Não há coreografia de câmera. A névoa começa em `max(38, distânciaDaCâmera + 20)` e termina em `max(115, início + 77)`.

## Materiais, sombras e cores

As alterações atuam somente nos materiais temporários da materialização. O controle **Materiais refinados** permite compará-los com os originais sob a mesma iluminação. Os parâmetros de diagnóstico da etapa 03 não vazam para este modo.

| Material | Ajuste experimental |
| --- | --- |
| Concreto | Cor linear multiplicada por 0,62; roughness 0,92; bump 0,004; microvariação anterior preservada |
| Madeira | Cor linear × 0,9; roughness 0,7; bump 0,005; veios, variação por peça e orientação UV existentes preservados |
| Vidro | MeshPhysicalMaterial; roughness 0,055; envMapIntensity 1,35; transmission 0,94, IOR 1,5 e thickness 0,025 preservados |
| Pedra e metais | Acabamentos anteriores mantidos |

Callbacks UV → Formation → Materialization continuam compostos. Não há meshes duplicados para revelar materiais. A transmissão continua com resolução relativa de 0,5 e usa passes adicionais; não foi substituída por opacity.

Sombras: `PCFShadowMap`, mapa de 2048 × 2048, câmera entre −14 e 14 em ambos os eixos, near 0,5 / far 65, bias −0,00015 e normalBias 0,025. O material de profundidade mantém o descarte espacial da formação, inclusive no instancing. As luzes anteriores são ocultadas durante o novo modo. Não há sombras dinâmicas de todas as luminárias internas.

Saída em sRGB. Foram capturados **Original**, **ACES Filmic** e **AgX**; AgX é a seleção inicial em todos os presets. “Original” compara o operador anterior, mantendo os controles de exposição do experimento. Ao sair, tone mapping, exposição, color space, tipo/ativação das sombras, ambiente, intensidade e rotação são restaurados. A limpeza não sobrescreve a névoa já criada pelo modo seguinte.

O AO de tela foi experimentado com a biblioteca já instalada e removido após inspeção de `ao-on.png` e `ao-off.png`: ruído perceptível, pouco ganho nos contatos e passes extras. O painel informa que pós-processamento foi dispensado. A implementação final usa o antialiasing nativo, sem composer, bloom, vinheta ou tone mapping duplicado.

## Validações e custo

Executados com sucesso: `npm.cmd run check`, `npm.cmd run build`, `check-construction.mjs`, `check-genesis.mjs`, `check-formation.mjs`, `check-materialization.mjs`, `check-cinematic.mjs` e `qa-cinematic.mjs`. Permanecem os hints da configuração antiga `PCFSoftShadowMap` e o aviso de chunk acima de 500 kB. Não foram ocultados nem tratados como falhas do novo modo.

O teste estrutural compara os snapshots aprovados e os hashes do site institucional. Os testes novos verificam determinismo dos três presets, reversibilidade, restauração do renderer/ambiente, preservação da névoa do modo seguinte, descarte de 12 geometrias e 4 materiais temporários, preservação dos valores/callbacks dos materiais originais e manutenção das posições e transformações da arquitetura.

No Chrome headless: três presets × três ângulos; nove estados da timeline; três operadores de tone mapping; comparação de materiais; troca de luzes, sombras e plano; duas reproduções com pixels finais idênticos; retrocesso; movimento reduzido; apresentação/Escape; cinco modos anteriores. A imagem sólida antes/depois é idêntica. Nenhum erro JavaScript ou GLSL foi registrado na execução final. O primeiro ensaio encontrou cache de dependências desatualizado do Vite; o servidor foi reiniciado e a execução limpa passou.

Layouts conferidos em 360, 430, 768, 1366 e 1920 px sem overflow horizontal. Captura mobile inspecionada, incluindo a correção da névoa. Isso valida layout e renderização em viewport estreito, não FPS em aparelho físico.

| Medida | Resultado / contexto |
| --- | --- |
| Arquitetura reutilizada | 404 componentes, 14 grupos, 138 meshes, 11 lotes instanciados |
| Linhas | 4.970 originais; 2.398 cinematográficas; 62 lotes |
| Geometrias | 200 existentes + 12 temporárias de apoio/interior |
| Materiais temporários | 414 da formação + 4 do novo ambiente |
| Seek instrumentado | 462 draw calls, contra 438 reportadas na etapa 03 |
| Atualizações de buffer no seek | 124 |
| Novos programas durante o seek | 0 |
| Programas criados na amostra | 69, incluindo modos/variantes visitados antes da medição |
| Pausa de 500 ms | 0 draws e 0 atualizações de buffer |
| CPU da timeline em Node | Cerca de 0,3 ms por atualização, média de 300 passos |
| Carregamento + estabilização no navegador | Cerca de 3–4 s; inclui espera explícita de 900 ms no teste |

Valores exatos em [browser.json](../qa/cinematic-rendering/browser.json) e [technical.json](../qa/cinematic-rendering/technical.json). Draw calls contam comandos WebGL no intervalo do seek, não são uma medição isolada de FPS. Não foram medidos tempo GPU de compilação, pico de memória CPU/GPU ou FPS em hardware mobile. O descarte do PMREM foi revisado no ciclo de vida; a liberação efetiva de memória GPU não foi medida. Os passes de transmissão e de sombras permanecem; não há passes adicionais de pós-processamento na versão entregue.

## Capturas e arquivos

Artefatos em `qa/cinematic-rendering/`:

- `{daylight,golden,dusk}-{front,right,left}.png` e detalhes `concrete`, `wood`, `glass`, `interior`, `shadows` para cada preset.
- `progress-{0,10,25,40,50,60,75,90,100}.png`.
- `tone-{original,aces,agx}.png`, `materials-{original,refined}.png`, `ao-{on,off}.png` (ensaio descartado).
- `contact-presets.png`, `contact-timeline.png`, `contact-details.png`, `contact-comparison.png`.
- `solid-before.png`, `return-solid.png`, `regression-*.png`, `fullscreen.png`, `mobile.png`, `mobile-canvas.png`.
- `browser.json` e `technical.json`.

Criados: `src/lib/three/residence-cinematic.ts`, `src/components/three/ResidenceCinematic.tsx`, `scripts/check-cinematic.mjs`, `scripts/qa-cinematic.mjs`, `scripts/contact-cinematic.mjs`, HDRI e README em `public/environments/`, este relatório, backup e artefatos de QA.

Alterados: `src/lib/three/residence-formation.ts`, `src/lib/three/residence-materialization.ts`, `src/components/three/ResidenceCanvas.tsx`, `ResidenceGenesis.tsx`, `ResidenceModel.tsx`, `ResidenceViewer.tsx`. Os relatórios JSON das verificações anteriores foram atualizados pela execução dos testes. Nenhuma dependência foi adicionada ou atualizada.

Limitações restantes: superfícies em formação não têm tampas móveis nas seções; interiores e reflexos são aproximações; mapas procedurais têm limite de realismo; vidro físico é caro para dispositivos modestos; o plano é experimental. Os fundos não documentados da casa continuam uma interpretação visual. A etapa 04B e a Hero definitiva não foram iniciadas.

## Acesso local

Execute `npm.cmd run dev -- --host 127.0.0.1` e abra [a cena local](http://127.0.0.1:4321/estudo-residencia/). Selecione **Abrir cena 3D** → **Architectural Genesis — Cinematic Rendering** → **Reproduzir**. O painel **Iluminação e renderização** é recolhível. Para comparar a casa pronta, leve o progresso a 13 segundos e alterne presets e perspectivas.

O modo é restrito ao desenvolvimento; o build de produção não exibe seus controles. O projeto não foi publicado.

