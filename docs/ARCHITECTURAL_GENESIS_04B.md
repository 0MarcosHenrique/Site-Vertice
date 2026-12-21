# Architectural Genesis 04B — Architectural Environment

Implementado o modo **Architectural Genesis — Environment**, exclusivo do desenvolvimento em `/estudo-residencia/`. Ele integra terreno, canteiros, gramado, vegetação baixa, pedras e árvores opcionais à timeline de 13 segundos. A composição inicial é **Architectural Landscape**, com iluminação Golden Hour. Não foram alterados a residência aprovada, a Hero ou o site institucional.

Backup anterior: `backups/architectural-genesis-04b/`, com cópias `.bak`, hashes e instruções de recuperação. Os modos anteriores continuam disponíveis.

## Diagnóstico e auditoria do ambiente existente

O plano da etapa 04A recebia sombras, mas não definia áreas de jardim, circulação e materiais naturais. O caminho terminava sobre uma superfície uniforme. O paisagismo antigo existia apenas no modo sólido: terreno retangular de 180 × 180, textura de ruído 256 × 256, canteiros em caixas e três lotes com 1.110 lâminas ornamentais, 3.100 folhas e 20 segmentos de troncos/galhos.

| Classificação | Elementos | Decisão |
| --- | --- | --- |
| A — reutilizar | Fundação, escadas, caminho de madeira/pedra, materiais e UVs da residência | Mantidos integralmente |
| A — reutilizar | Relógio GSAP, Formation, Materialization, HDRI, PMREM, presets, luzes e câmeras 04A | Mesma infraestrutura |
| B — refinar | Organização em canteiros, princípio de distribuição com semente, folhas curvas e instancing | Aplicados à nova composição com distribuição e geometrias próprias |
| C — substituir no experimento | Plano uniforme 04A, gramado de ruído repetido, canteiros retangulares, árvores simplificadas antigas | Novo ramo ambiental; os recursos antigos permanecem intactos nos modos anteriores |

A auditoria considerou a fotografia original: acesso deslocado à direita, vegetação baixa nas bordas, gramado como espaço negativo e árvores periféricas. As áreas não documentadas permanecem uma interpretação controlada, sem projetar toda uma propriedade.

## Terreno e caminho

Uma superfície horizontal em y = −0,012 conecta a base da casa às peças existentes do acesso. Não há nova plataforma espessa ou desnível inventado. O terreno recebe as sombras da mesma luz direcional da etapa 04A.

O material usa coordenadas espaciais para separar gramado, solo, faixa mineral sob o caminho e canteiros curvos. O jardim principal ocupa aproximadamente 38 × 44 unidades de cena, com bordas suaves e irregulares. A superfície técnica de suporte estende-se a 400 × 400 com apenas dois triângulos, para que suas bordas fiquem fora do enquadramento e se integrem à névoa. Essa extensão não representa uma propriedade projetada.

O caminho, seus intervalos, espessuras, madeira horizontal, peças minerais e escadaria não foram remodelados. A faixa mineral sob eles e os canteiros laterais estabelecem continuidade visual. As diferentes áreas de solo são calculadas em um único material: não há planos coplanares duplicados para representar os canteiros.

## Paisagismo e materiais

A composição tem 56 touceiras ornamentais, 18 agrupamentos de arbustos, 18 pedras e duas árvores periféricas opcionais. Esses agrupamentos são convertidos em instâncias, não em milhares de componentes React. A capacidade completa contém:

| Categoria | Instâncias disponíveis |
| --- | ---: |
| Lâminas curtas localizadas no gramado | 1.343 |
| Lâminas ornamentais | 1.232 |
| Folhas dos arbustos | 1.710 |
| Folhas das árvores | 2.030 |
| Segmentos de troncos e galhos | 32 |
| Pedras | 18 |
| **Total** | **6.365** |

O gramado combina cor procedural com variação suave não periódica, microvariação filtrada conforme a distância e lâminas curtas esparsas. A vegetação ornamental usa folhas afiladas e curvas; arbustos e árvores usam outra geometria compartilhada de folha. As pedras derivam de um icosaedro deformado, com escala e orientação variadas e bases parcialmente enterradas. Os troncos são compostos por segmentos inclinados com bifurcações, sem formas elásticas durante a revelação.

A semente fixa conserva posições, cores e rotações entre montagens. A ordem das instâncias é embaralhada deterministicamente dentro de cada lote: reduzir a densidade mantém plantas nos dois lados do caminho, em vez de apagar um lado inteiro. Não há plantas no corredor central de circulação.

São cinco geometrias compartilhadas e seis materiais: quatro `MeshStandardMaterial` e dois materiais de profundidade. Solo e pedras são foscos; folhas usam roughness 0,94 e faces duplas. Não há transparência alpha nas folhas, milhões de lâminas, fontes de luz por planta ou texturas novas. Árvores e arbustos mantêm uma simplificação visível em aproximações extremas.

## Composições

| Preset | Conteúdo | Instâncias visíveis a 80% | Triângulos ambientais a 80% |
| --- | --- | ---: | ---: |
| Minimal | Terreno, caminho preservado, gramado e ornamentação discreta | 436 | 8.722 |
| Architectural Landscape | Canteiros completos, arbustos baixos, pedras e parte da vegetação lateral | 2.430 | 46.770 |
| Cinematic Landscape | Acréscimo de vegetação periférica e árvores opcionais | 5.100 | 91.370 |

As três opções usam a mesma cena e diferem por níveis de visibilidade. Architectural Landscape é o ponto de partida experimental, não uma escolha definitiva. A opção **Árvores periféricas (Cinematic)** controla as árvores do terceiro preset. A composição também foi capturada com elas desligadas.

O controle de densidade varia de 25% a 100%. Abaixo de 600 px de largura do canvas, a densidade das folhas/lâminas recebe um fator adicional de 0,6; pedras e troncos permanecem inteiros. No preset principal isso resulta em 1.460 instâncias visíveis. Não existe troca brusca de modelos por distância nem sistema de vento nesta etapa.

## Revelação e sincronização

O ambiente lê o mesmo `sceneClock` da residência. Não cria outra timeline, tweens por planta ou atualizações de estado React a cada quadro.

| Intervalo | Comportamento |
| --- | --- |
| 0–2 s | Ambiente oculto; cenário escuro e primeiros traços |
| 2–5 s | Revelação espacial do apoio a partir da arquitetura |
| 5–8 s | Definição gradual dos materiais do terreno |
| 8–11 s | Revelação das pedras; o acesso mantém a formação/materialização existente |
| 9,4–12 s | Revelação espacial da vegetação, da região da casa para o jardim |
| 12–13 s | Composição final estável |

O shader descarta fragmentos além de uma fronteira espacial calculada diretamente a partir do tempo. As posições e escalas finais não crescem nem saltam. O mesmo recorte é aplicado aos materiais de profundidade das categorias que projetam sombra, evitando sombras completas de vegetação ainda não revelada. Lâminas de gramado e gramíneas pequenas recebem sombras, mas não as projetam; arbustos, pedras, troncos e árvores projetam.

Seek, retrocesso, reinício e repetição não dependem de eventos acumulados. O estado zero oculta todo o novo ambiente. O movimento reduzido reutiliza o comportamento anterior: Reproduzir vai diretamente ao estado final.

## Luz, câmera e isolamento

Architectural Daylight, Golden Hour e Cinematic Dusk permanecem inalterados. O ambiente reutiliza o HDRI local **Evening Museum Courtyard 1K**, seu PMREM e o sistema de luz da etapa 04A; nenhum sol, luminária ou efeito de pós-processamento foi acrescentado. O plano uniforme anterior fica oculto somente no novo modo.

As configurações de iluminação da interface Environment possuem estado próprio: alterar um preset aqui não substitui a seleção guardada pelo modo 04A. Os arquivos `residence-cinematic.ts`, `ResidenceCinematic.tsx`, `ResidenceGenesis.tsx`, `ResidenceSetting.tsx` e `residence-landscape.ts` foram comparados com o backup e continuam idênticos.

Apresentação, frontal, 3/4 direita, 3/4 esquerda, câmera livre, zoom e tela cheia foram preservados. A correção de névoa em função da distância da câmera, feita na 04A, também vale aqui. Não há câmera definitiva ou coreografia da Hero.

## Revisão visual

[Comparação com 04A](../qa/architectural-environment/contact-comparison.png), [três composições](../qa/architectural-environment/contact-compositions.png), [timeline](../qa/architectural-environment/contact-timeline.png) e [detalhes](../qa/architectural-environment/contact-details.png).

Foram inspecionadas as nove vistas finais, detalhes e estados intermediários. A primeira versão mostrava a borda do suporte em três quartos e folhas ornamentais largas demais. O suporte foi estendido, as folhas foram afinadas e suavizadas, as cores foram ajustadas e a distribuição de densidade foi equilibrada. A variação ampla do gramado foi trocada por ruído interpolado para evitar faixas periódicas. A microvariação é filtrada para reduzir cintilação distante.

O caminho agora se relaciona com solo, pedras e canteiros; as laterais ganham profundidade sem cobrir os principais volumes da fachada. A composição funciona com árvores desligadas. Nos ângulos laterais, algumas árvores ficam parcialmente fora do enquadramento preservado, como vegetação periférica. Não foi alterada a câmera para encaixar todos os elementos.

O resultado melhora a integração física em relação ao plano 04A, mas continua uma visualização procedural simplificada. Gramado e árvores não equivalem a assets fotodigitalizados; vistas próximas ainda revelam a geometria econômica. No enquadramento estreito de celular, a casa e o paisagismo aparecem menores para preservar a câmera e a largura total da fachada.

## Métricas

Medições reproduzíveis em [technical.json](../qa/architectural-environment/technical.json) e [browser.json](../qa/architectural-environment/browser.json).

| Medida adicional / comparação | Resultado |
| --- | --- |
| Geometrias / materiais ambientais | 5 / 6 |
| Lotes instanciados | 11 disponíveis; 2 / 6 / 11 ativos conforme composição |
| Capacidade máxima, densidade 100% | 6.365 instâncias; 113.678 triângulos, incluindo o terreno |
| Matrizes e cores estáticas de instâncias | 483.740 bytes |
| Atributos e índices das cinco geometrias | 10.468 bytes |
| Assets novos de imagem/modelo/textura | 0 bytes |
| CPU de atualização apenas do ambiente | Aproximadamente 0,001–0,002 ms por passo em Node, média de 1.000 passos |
| Composição final Minimal | 466 draws por quadro observado |
| Composição final Architectural | 476 draws por quadro observado |
| Composição final Cinematic | 490 draws por quadro observado |
| Referência 04A | 462 draws no seek instrumentado |
| Seek 13 → 7,8 s | 462 draws na amostra final; 124 atualizações de buffer da residência |
| Compilações durante seek ou ajuste ambiental medido | 0 |
| Pausa de 500 ms | 0 draws / 0 atualizações de buffer |
| Programas criados durante a sequência de teste | 90, incluindo modos e variantes visitados |
| Entrada no novo modo, com 04A já carregada | Cerca de 1,4 s, incluindo 1 s de espera explícita do teste |

A instrumentação separa draws por timestamp de animação. Algumas interações geram dois quadros: somar o intervalo inteiro pode produzir 924 draws para dois quadros de 462, sem significar duplicação do custo por quadro. O preset principal acrescenta aproximadamente 3% de draws em relação à referência, mas também mais triângulos e trabalho de fragmentos; essa porcentagem não equivale a aumento de tempo GPU.

Não são medições de FPS em hardware físico. Os tamanhos de buffers não representam o pico total de memória CPU/GPU; memória do driver, custo GPU dos shaders e desempenho de celular real não foram medidos. Na pausa, a renderização sob demanda é mantida. A desmontagem libera as cinco geometrias, seis materiais e os 11 lotes instanciados; o descarte é idempotente.

## Testes executados

- TypeScript (`npm.cmd run check`) e build (`npm.cmd run build`), sem erros. Permanecem os quatro hints anteriores sobre `PCFSoftShadowMap` e o aviso de chunk maior que 500 kB.
- `check-construction`, `check-genesis`, `check-formation`, `check-materialization` e `check-cinematic`: arquitetura, materiais, iluminação e hashes institucionais preservados; verificações anteriores aprovadas.
- `check-environment`: distribuição determinística, IDs únicos, corredor livre, reversibilidade dos três presets, estado zero vazio, controle das árvores, densidade compacta, descarte idempotente e preservação dos sistemas anteriores.
- `qa-environment`: três composições × três ângulos, nove progressos, três luzes, reprodução/pausa, dois ciclos finais com pixels idênticos, retrocesso com imagem idêntica, categorias, densidade, movimento reduzido, tela cheia/Escape, orbit/zoom e seis modos anteriores.
- O retorno à 04A produz pixels idênticos à captura anterior à entrada no Environment. Não houve erros JavaScript ou GLSL na execução final.
- Controles em 360, 430, 768, 1366 e 1920 px sem overflow horizontal; capturas mobile inspecionadas. Isso não substitui avaliação de fluidez em aparelhos físicos.

## Assets e limites

Nenhum asset externo foi baixado, nenhuma dependência foi instalada e nenhum recurso licenciado adicional foi incorporado. Os mapas 1K da residência e o HDRI da 04A continuam sob suas condições anteriores, descritas em `public/environments/README.md` e no relatório 04A.

Não há proposta de download pendente. Uma futura substituição por modelos botânicos ou texturas fotodigitalizadas deverá passar por avaliação de fonte, licença, tamanho e benefício, com autorização antes da importação. A limitação procedural é apresentada nas capturas, não escondida com pós-processamento.

Permanecem os limites anteriores dos interiores, reflexos e recortes sem tampas durante Formation. Não foram criadas áreas ocultas da propriedade, iluminação individual de plantas, vento, paisagismo executivo ou novos movimentos de câmera. Nenhuma etapa posterior foi iniciada e o projeto não foi publicado.

## Arquivos e acesso

Criados:

- `src/lib/three/residence-environment.ts`: catálogo, presets, materiais, geometrias, revelação e descarte.
- `src/components/three/ResidenceArchitecturalEnvironment.tsx`: ligação ao relógio/canvas existente.
- `scripts/check-environment.mjs`, `scripts/qa-environment.mjs`, `scripts/contact-environment.mjs`.
- Este relatório, backup e artefatos em `qa/architectural-environment/`.

Alterados: `src/components/three/ResidenceCanvas.tsx`, `ResidenceModel.tsx` e `ResidenceViewer.tsx`. Os testes também atualizaram seus relatórios JSON nas pastas anteriores.

Capturas: `{minimal,architectural,cinematic}-{front,right,left}.png`, `progress-{0,10,25,40,50,60,75,90,100}.png`, `detail-{path,grass,vegetation,minerals,contact,shadows}.png`, `lighting-*.png`, `density-*.png`, `cinematic-without-trees.png`, `04a-{before,after}.png`, `free-orbit.png`, `free-zoom.png`, `fullscreen.png`, `mobile*.png`, regressões e folhas `contact-*.png`.

Abra [http://127.0.0.1:4321/estudo-residencia/](http://127.0.0.1:4321/estudo-residencia/) → **Abrir cena 3D** → **Architectural Genesis — Environment** → **Reproduzir**. Use **Terreno e paisagismo** para as composições e categorias; **Iluminação e renderização** para os presets de luz. Para visualizar a composição final diretamente, leve o progresso a 13 segundos.

Para iniciar o servidor: `npm.cmd run dev -- --host 127.0.0.1`. Os controles do novo modo são exclusivos do desenvolvimento.
