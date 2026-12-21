# VÉRTICE — materiais e acabamentos

Entrega de 09/12/2026, restrita ao estudo da residência. A configuração arquitetônica aprovada foi comparada byte a byte e permanece idêntica: 55 conjuntos, 404 peças, 4.928 triângulos. Nenhuma alteração de geometria, site institucional, dependências ou animações de construção.

## Materiais aplicados

Oito materiais compartilhados entre os conjuntos:

| Material | Tratamento |
| --- | --- |
| Concreto natural | Albedo cinza quente, variação multiescala discreta, poros no bump, metalness zero e rugosidade variável. Mapa corresponde a aproximadamente 2 unidades de cena. |
| Concreto carvão | Mesmo conjunto de mapas, multiplicador tonal escuro no pórtico. Sem veios de mármore no pórtico. |
| Madeira vertical | Marrom quente dessaturado, fibras longitudinais, rugosidade acetinada e bump discreto. Repetição a cada 2,5 unidades de cena; coordenadas contínuas evitam copiar o mesmo trecho em todas as ripas. |
| Madeira horizontal | Compartilha os mapas da madeira vertical, com orientação adequada às réguas do forro e ao caminho. |
| Pedra escura | Aplicada ao núcleo vertical e pisos da escada, com veios discretos, relevo mínimo e reflexão moderada. Corresponde ao acabamento escuro já presente na referência. |
| Alumínio grafite | Material Standard, metalness 0,72, roughness 0,48. Reflexos ambientais moderados, sem mapas adicionais. |
| Vidro arquitetônico | PhysicalMaterial, transmissão 0,94, IOR 1,5, rugosidade 0,075, espessura óptica 0,025 e absorção levemente esverdeada. Não utiliza metalness para simular reflexão. |
| Fechamentos internos | Acabamento fosco cinza quente nas paredes de fundo existentes para distinguir a profundidade atrás dos vidros. |

As unidades da cena continuam conceituais: a escala das texturas é consistente entre objetos, mas não deriva de medidas aferidas da residência.

O mapeamento é calculado no shader de vértices por posição e face dominante, respeitando a escala das instâncias. Não desloca vértices nem altera normais armazenadas, topologia, dimensões, posições ou aberturas. Bump altera somente a resposta superficial à luz. Arestas e wireframe permanecem geométricos.

## Texturas adicionadas

Todas em `public/textures/residence/`, 1024 × 1024 px. Produção procedural determinística pelo script `scripts/prepare-residence-materials.mjs`, usando o Sharp já disponível no projeto. Sem fotografias externas, licenças adicionais ou download de HDR.

| Arquivo | Bytes | KiB | Conteúdo |
| --- | ---: | ---: | --- |
| concrete-color.webp | 46.806 | 45,7 | Albedo sRGB |
| concrete-surface.webp | 97.022 | 94,7 | R: altura; G: rugosidade; B: reservado |
| wood-color.webp | 11.850 | 11,6 | Albedo sRGB |
| wood-surface.webp | 131.288 | 128,2 | R: altura; G: rugosidade; B: reservado |
| stone-color.webp | 11.816 | 11,5 | Albedo sRGB |
| stone-surface.webp | 52.602 | 51,4 | R: altura; G: rugosidade; B: reservado |
| **Total** | **351.384** | **343,1** | Seis mapas |

Os mapas de dados são WebP sem perdas e usam espaço de cor linear. Albedos usam WebP qualidade 85 e sRGB. Mipmaps filtram detalhes à distância; anisotropia limitada a 4. Não foram adicionadas texturas 2K ou 4K. O arquivo `manifest.json` registra resolução, peso e canais.

## Estratégia de recursos e compressão

Astro + R3F/Three, preservando o pipeline Sharp existente. Os seis mapas são recursos condicionais do estudo: baixados somente após abrir a cena. Nenhum é candidato a LCP do site institucional. Todos os arquivos gerados são utilizados, exceto o manifesto, mantido como documentação técnica dos mapas.

WebP reduz transferência; não é compressão de textura na GPU. Os seis mapas RGBA8 com mipmaps correspondem a aproximadamente **32 MiB de VRAM**, sem contar render targets, buffers e ambiente. A separação albedo/dados e o manifesto deixam documentadas as entradas para uma conversão futura para KTX2/Basis. **KTX2 não foi ativado**: não existe encoder/transcoder configurado neste projeto e não foram adicionadas dependências para isso.

## Reflexão e custo de renderização

Um ambiente externo neutro é calculado em memória, em 512 × 256, e pré-filtrado por PMREM uma vez por montagem. Ele fornece céu, horizonte e luz quente suave para as reflexões; não adiciona objetos à arquitetura nem aparece como cenário fotográfico. O mapa de origem e o gerador são descartados após o pré-filtro; o render target é descartado na desmontagem.

Vidro com transmissão exige uma passagem adicional de renderização. A resolução dessa passagem é limitada a 50% em cada eixo, reduzindo sua área para 25% da resolução normal. Pode suavizar detalhes vistos através dos vidros. Materiais e texturas são compartilhados; a cena continua sob demanda, com DPR máximo 1,5. Não há animação automática nem renderização contínua em repouso.

Referências técnicas: [MeshPhysicalMaterial](https://threejs.org/docs/pages/MeshPhysicalMaterial.html) e [PMREMGenerator](https://threejs.org/docs/pages/PMREMGenerator.html).

## Verificações

- `npm.cmd run check`: zero erros, avisos e sugestões.
- `npm.cmd run build`: aprovado, com o aviso existente de pacote JavaScript acima de 500 kB, carregado condicionalmente.
- `node scripts/check-materials.mjs`: configuração arquitetônica idêntica, contagem de triângulos preservada, oito materiais compartilhados, seis texturas e descarte dos recursos verificado com carregador simulado.
- Suíte `scripts/qa-materials.mjs`, Chrome headless em build local: cinco vistas, sólido/wireframe, teclado, rotação, zoom, restauração, ausência de desenho em repouso, perda real do contexto WebGL, remontagem e fallback sem WebGL.
- Viewports de 360, 430, 768, 1024 e 1920 px: sem overflow horizontal. Nenhum erro de console/JavaScript ou resposta HTTP com erro na suíte.
- A verificação institucional existente confirmou os 11 hashes preservados, incluindo Hero, estilos, dados e seções.

Resultados: `qa/materials/material-check.json` e `qa/materials/browser-check.json`. As capturas são do modelo renderizado, não imagens geradas para ilustrar uma implementação inexistente.

## Visualização e arquivos

Abra `http://localhost:4321/estudo-residencia/` e clique em **Abrir cena 3D**. Para iniciar novamente: `npm.cmd run dev -- --host 127.0.0.1`.

[Frontal](../qa/materials/after-front.png) · [Três quartos à direita](../qa/materials/after-right.png) · [Três quartos à esquerda](../qa/materials/after-left.png) · [Wireframe](../qa/materials/after-wireframe.png).

Criados:

- `src/lib/three/residence-materials.ts` — materiais, texturas, escala e orientação.
- `src/components/three/ResidenceEnvironment.tsx` — ambiente de reflexão e ciclo de vida.
- `scripts/prepare-residence-materials.mjs`, `scripts/check-materials.mjs`, `scripts/qa-materials.mjs`.
- Seis mapas e `manifest.json` em `public/textures/residence/`.
- Este relatório, resultados e capturas em `qa/materials/`.
- `backups/residence-before-materials-2026-12-09.zip` — cópia dos módulos 3D anteriores à etapa.

Modificados:

- `src/lib/three/residence-geometry.ts` — apenas seleção/compartilhamento de materiais e descarte de texturas; construção das malhas preservada.
- `src/components/three/ResidenceModel.tsx` — invalidação do frame quando os mapas carregam.
- `src/components/three/ResidenceCanvas.tsx` — ambiente de reflexão e limite de resolução da transmissão.

## Limitações visuais

Os materiais são procedurais, não superfícies obtidas por fotogrametria. A cena não contém interiores mobiliados ou iluminação indireta calculada por path tracing; a profundidade vista pelo vidro depende dos fechamentos já aprovados. Reflexos usam o ambiente simplificado, sem reflexos completos da própria casa. A transmissão em tempo real não reproduz corretamente todas as camadas de vidros sobrepostos. Não há normal map separado: a microtextura usa bump, sem alterar a silhueta. Não foram medidos FPS ou consumo real de VRAM em celular físico. O resultado melhora os acabamentos do estudo, mas ainda não equivale a um render offline fotorrealista.
