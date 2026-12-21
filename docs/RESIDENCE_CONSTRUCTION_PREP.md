# VÉRTICE — estrutura para desenho e revelação da residência

Etapa concluída em 14/12/2026, limitada à cena `/estudo-residencia/`. A geometria, os materiais PBR e a configuração de luz aprovados foram comparados com cópias anteriores e permanecem idênticos. A Hero e o site institucional não foram alterados. Não há timeline de construção.

## Hierarquia

```text
residence-study
└── residence
    ├── 01-terrain
    ├── 02-foundation
    ├── 03-lower-structure
    ├── 04-columns
    ├── 05-lower-walls
    ├── 06-slabs
    ├── 07-upper-structure
    ├── 08-upper-walls
    ├── 09-roof
    ├── 10-frames
    ├── 11-glass
    ├── 12-cladding
    ├── 13-finishes
    └── 14-landscape
         stage / assembly / part / surface
                          └── architectural-lines (por assembly)

presentation-setting / residence-landscape
    ├── 01-terrain: gramado, canteiros, calçada, pisos laterais
    └── 14-landscape: gramíneas, arbustos, árvores
```

O ramo `presentation-setting` conserva terreno e vegetação como grupos independentes da casa. Os grupos `01-terrain` e `14-landscape` dentro de `residence` são reservados para uma futura união da sequência; suas superfícies reais estão no ramo de ambientação. A iluminação interna e os elementos de apoio seguem separados, dentro de `presentation-setting`. São **14 etapas arquitetônicas**. Os 55 conjuntos da casa foram distribuídos por peça entre as etapas; conjuntos que atravessam pavimentos podem aparecer em mais de uma etapa.

| Etapa | Linhas | Conteúdo |
| --- | ---: | --- |
| 01 — Terreno | 0 | Gramado e pisos do ramo de ambientação |
| 02 — Fundação / base | 12 | Base elevada |
| 03 — Estrutura inferior | 16 | Viga do pórtico |
| 04 — Pilares | 56 | Apoios verticais |
| 05 — Paredes inferiores | 72 | Fechamentos do térreo |
| 06 — Lajes | 62 | Lajes intermediárias, varanda e pisos estruturais |
| 07 — Estrutura superior | 12 | Viga de apoio superior |
| 08 — Paredes superiores | 172 | Volumes, retornos e paredes do piso alto |
| 09 — Cobertura | 117 | Placa, forro, coroa e coberturas secundárias |
| 10 — Esquadrias | 668 | Caixilhos, montantes, travessas |
| 11 — Vidros | 160 | Folhas e guarda-corpo |
| 12 — Ripados e revestimentos | 3.086 | Réguas e panos de revestimento |
| 13 — Acabamentos | 537 | Soleiras, escada, caminho e peças finais |
| 14 — Paisagismo | 0 | Plantas do ramo de ambientação |
| **Total** | **4.970** | Arestas da residência, sem vegetação |

## Catálogo e controle individual

O catálogo é criado por `buildArchitecturalSegments` a partir das geometrias usadas pelas superfícies. `EdgesGeometry(30)` rejeita arestas planas internas da triangulação; depois, intervalos colineares são particionados e arestas coincidentes ou parcialmente sobrepostas recebem um único traço. Cada entrada contém `id`, `group`, `start`, `end`, `length`, `order`, `componentId` e `componentIds` quando a aresta pertence a mais de uma peça. As coordenadas são locais à raiz da casa; linhas e superfícies usam a mesma câmera. A ordem segue a etapa construtiva e a posição de cada peça.

As linhas de cada conjunto compartilham um `BufferGeometry`, com dois vértices por segmento. `setArchitecturalSegmentProgress(root, id, progress)` altera apenas a extremidade do segmento solicitado, de 0 a 1, e marca o buffer para atualização; não gera nova geometria por quadro. Cada linha pode ser desenhada individualmente. Há **62 lotes de linhas**, o que mantém o número de chamadas de desenho controlado. Uma futura timeline poderá chamar esta API em ordem e, em seguida, controlar superfícies e materiais.

`setArchitecturalComponentVisible(root, 'conjunto/peça', visible, includeLines)` controla uma peça. Para peças repetidas, atualiza somente sua matriz no lote instanciado; os 11 lotes de ripas e peças repetitivas continuam intactos. Com `includeLines=false`, a superfície pode ficar oculta enquanto o traço permanece. `setArchitecturalStageMaterial(root, id, material)` aplica um material a uma etapa sem mudar os acabamentos compartilhados das outras; `null` restaura o acabamento padrão. O grupo de cada etapa e de cada conjunto também pode ser transformado ou ocultado diretamente pela API do Three.js. Os traços acompanham o pivô do conjunto.

## Inspeção local

Execute `npm.cmd run dev -- --host 127.0.0.1` e abra `http://127.0.0.1:4321/estudo-residencia/`. Após **Abrir cena 3D**, use **Sólido**, **Wireframe** e **Combinado**. A caixa **Inspeção das etapas** permite ocultar cada uma das 14 etapas e isolar conjuntos ou peças individuais. A interface de inspeção só é gerada em desenvolvimento; o build de produção conserva os controles públicos de sólido, wireframe, câmera, rotação e zoom.

Capturas verificadas: [sólido](../qa/construction/dev-solid.png), [linhas arquitetônicas](../qa/construction/dev-lines.png), [combinado](../qa/construction/dev-combined.png), [etapa de pilares ocultada](../qa/construction/dev-without-columns.png) e [peça isolada](../qa/construction/dev-isolated-part.png).

## Verificações

- `npm.cmd run check` e `npm.cmd run build`: aprovados. O verificador informa apenas duas sugestões anteriores sobre `PCFSoftShadowMap` depreciado; o build mantém o aviso anterior de chunk 3D acima de 500 kB, carregado sob demanda.
- `node scripts/check-construction.mjs`: 14 etapas, 4.970 segmentos, IDs únicos, nenhuma aresta final duplicada, comprimento coerente, progresso individual, transformação de grupo, ocultação/restauração de instância, material de etapa e descarte.
- Desvio máximo dos extremos das linhas em relação às coordenadas calculadas: `4,31 × 10⁻⁷` unidade de cena. O limite do teste é `10⁻⁴`.
- `node scripts/check-residence.mjs` e `node scripts/check-materials.mjs`: 4.928 triângulos e 11 lotes instanciados preservados; os seis mapas e oito materiais continuam compartilhados.
- `node scripts/qa-construction.mjs`: três modos, 14 controles de etapa, isolamento de peça, câmera restaurável, 390 px sem overflow, nenhum erro de console e painel de inspeção ausente em produção.
- 11 hashes dos arquivos institucionais conferidos. Também foram comparados byte a byte os arquivos de arquitetura, materiais e iluminação contra as cópias feitas antes desta etapa.

Resultados: [estrutura](../qa/construction/structure-check.json) e [navegador](../qa/construction/browser-check.json). Cópia anterior: [residence-before-construction-2026-12-10.zip](../backups/residence-before-construction-2026-12-10.zip).

## Arquivos

Criados:

- `src/lib/three/residence-primitives.ts` — fábrica de geometria da casa, extraída sem mudar sua forma.
- `src/lib/three/residence-stages.ts` — 14 etapas e classificação por peça.
- `src/lib/three/residence-lines.ts` — extração, deduplicação e catálogo tipado.
- `scripts/check-construction.mjs` e `scripts/qa-construction.mjs` — validações.
- `docs/RESIDENCE_CONSTRUCTION_PREP.md`, `qa/construction/` e ZIP de recuperação.

Modificados:

- `src/lib/three/residence-geometry.ts` — hierarquia, lotes de linhas e APIs de controle.
- `src/lib/three/residence-landscape.ts` — agrupamento do terreno e paisagismo existentes.
- `src/components/three/ResidenceModel.tsx` — visibilidade por modo, etapa e peça.
- `src/components/three/ResidenceSetting.tsx` — visibilidade dos dois ramos ambientais.
- `src/components/three/ResidenceCanvas.tsx` — repasse dos filtros de inspeção.
- `src/components/three/ResidenceViewer.tsx` e `residence.module.scss` — painel de desenvolvimento.

## Limitações

O catálogo cobre arestas da residência; terreno e vegetação são tratados como volumes e instâncias, sem traços de folhas ou gramado. A representação em linhas não executa remoção de arestas posteriores por ocultação de superfícies; no modo combinado, as linhas são sobrepostas intencionalmente para inspeção. Quando dois componentes compartilham a mesma aresta, um traço tem um proprietário principal e registra os demais em `componentIds`; uma futura separação física dessas peças deverá duplicar essa aresta ou regenerá-la para cada novo estado. Ainda não há timeline, estados intermediários de materiais, nem transição para a Hero.
