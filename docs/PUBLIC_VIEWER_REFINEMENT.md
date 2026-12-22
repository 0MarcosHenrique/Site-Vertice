# VÉRTICE — Apresentação pública do estudo 3D

## Diagnóstico e preservação

O visualizador utilizava a geometria aprovada em modo sólido, iluminação procedural neutra, terreno verde de 180 × 180 e paisagismo da primeira apresentação. A Hero já utilizava acabamento artístico, reflexos HDR, interiores iluminados e paisagismo refinado. O visualizador tinha lente de 23° e enquadramento que incluía todo o acesso, reduzindo a presença da residência.

As alterações existentes na pasta, incluindo a aceleração da Hero para 1,5×, foram preservadas. A arquitetura, os arquivos compartilhados de materiais e direção de arte, o header e a logo permanecem intactos. Os oito arquivos registrados em `qa/public-presentation/preserved.json` mantêm seus hashes; o diff do header, da marca e da página do estudo também permanece vazio.

## Resultado

- Iluminação derivada da apresentação da Hero, com preenchimento neutro mais forte para leitura das fachadas durante a rotação. Uma luz direcional com sombras, uma hemisférica e duas luzes internas sem sombras. ACES e exposição final de aproximadamente 1,133.
- Ambiente HDR existente de 1K para reflexos; intensidade ambiental final de 0,774. Sombras PCF de 512 a 2048 conforme o perfil automático; 2048 no desktop e 1536 no celular desta verificação. O mapa é calculado para a cena estática e reutilizado durante a exploração.
- Concreto e madeira usam as texturas PBR existentes e os acabamentos da direção artística, com ajustes em materiais pertencentes exclusivamente à cena pública. O vidro utiliza transmissão de 0,92, rugosidade de 0,045 e intensidade de reflexão de 1,15.
- Terreno procedural com variação mineral, canteiros, sombra de contato e transição suave para o fundo. O grande plano verde foi substituído pela composição discreta já disponível no projeto. Vegetação baixa instanciada e pedras refinadas; sem árvores diante da fachada. O caminho arquitetônico mantém sua geometria.
- Vista inicial de três quartos com lente de 30°, alvo `[0, 3.25, 1.5]` e distância ajustada à proporção da área disponível. A casa inteira permanece dentro do enquadramento nos três tamanhos testados. O trecho mais distante do caminho pode ficar fora da vista inicial mais próxima.
- Zoom, arraste, pinça e restauração preservados. Setas do teclado permitem rotação quando a área da cena tem foco; `+`, `−` e `Home` continuam disponíveis. A reabertura após falha restaura a posição inicial.

Não existe timeline de construção nesta apresentação. A cena só renderiza por demanda. Os recursos geométricos da casa são gerados pela mesma função existente, e o acabamento estático reutiliza os shaders artísticos sem criar máscaras de construção ou alterar o relógio da Hero.

## Comparações visuais

[Abrir comparação de antes/depois](../qa/public-presentation/comparison.html).

Os pares abaixo usam a mesma posição, alvo e lente de 23° da câmera anterior:

| Tamanho | Antes | Depois, mesma câmera |
| --- | --- | --- |
| Desktop 1440 × 900 | [Cena anterior](../qa/public-presentation/before-desktop-scene.png) | [Cena refinada](../qa/public-presentation/desktop-same-camera-after.png) |
| Tablet 768 × 1024 | [Cena anterior](../qa/public-presentation/before-tablet-scene.png) | [Cena refinada](../qa/public-presentation/tablet-same-camera-after.png) |
| Celular 390 × 844 | [Cena anterior](../qa/public-presentation/before-mobile-scene.png) | [Cena refinada](../qa/public-presentation/mobile-same-camera-after.png) |

As novas vistas iniciais estão em `after-desktop.png`, `after-tablet.png` e `after-mobile.png`. Há capturas de rotação, teclado, lado esquerdo, lateral e alternativas para falhas na mesma pasta.

## Validação e medições

Chrome 159, Windows, AMD Radeon RX 7600. Testes locais em desenvolvimento e no build de produção, nas três resoluções acima. Tablet e celular são emulados com toque; as capturas do visualizador usam DPR 1.

- Carregamento sob demanda, três controles públicos e ausência de ferramentas técnicas no build de produção.
- Vista inicial, arraste, roda, botões de zoom, restauração, teclado e foco; rotação por toque e zoom com dois pontos de contato no celular.
- Enquadramento validado pela projeção dos limites reais das malhas da casa, além da inspeção das capturas em vários ângulos.
- Movimento reduzido: controles continuam utilizáveis; nenhuma animação automática ou renderização contínua em repouso.
- Perda de contexto, descarte e nova tentativa em desktop, tablet e celular. Na comparação antes/depois da reabertura: 154 geometrias e 15 texturas no renderer, sem crescimento. Foram observadas chamadas de liberação dos recursos WebGL.
- Falha de WebGL e falha do HDR: retorno à prévia, mensagem, botão de nova tentativa e link ao site disponíveis.
- Retorno ao site pelo teclado. Sem erros de JavaScript ou de console nos percursos normais.
- Hero verificada novamente: 8,6702 s no desktop e 8,6691 s no celular, diferença média de pixels igual a zero em relação à referência anterior; pular, movimento reduzido e pausa/retomada continuam funcionando.

| Medição do build de produção | Desktop | Tablet | Celular emulado |
| --- | ---: | ---: | ---: |
| Clique até controles prontos | 4,913 s | 0,967 s | 0,959 s |
| Chamadas de desenho em um frame após navegação | 293 | 293 | 293 |
| Triângulos submetidos nesse frame, incluindo passes | 129.340 | 129.340 | 77.260 |
| Frames adicionais durante 600 ms em repouso | 0 | 0 | 0 |

As aberturas foram feitas sequencialmente no mesmo navegador; as posteriores podem aproveitar caches de compilação. Os tempos não são um benchmark de rede ou de celulares físicos. A primeira abertura anterior registrou aproximadamente 2,8 s até os controles estarem prontos; a apresentação refinada tem custo inicial maior, sobretudo na preparação dos shaders e reflexos. A prévia permanece durante essa preparação. Evitar a compilação dos materiais antes de o HDR estar pronto reduziu os programas registrados de 84 para 47 nesta implementação.

O quadro da versão anterior registrou 437 chamadas de desenho e 108.764 triângulos, incluindo sombras recalculadas. O novo entorno exige mais triângulos no desktop, enquanto o reaproveitamento do mapa de sombras reduz as chamadas durante a navegação. A geometria arquitetônica permanece com 4.928 triângulos na verificação própria.

Os recursos registrados pela página somaram 2.207.063 bytes de corpos transferidos na execução local, excluindo o documento HTML. O HDR já existente possui 1.489.825 bytes em disco; pode compartilhar cache com a Hero quando a configuração de hospedagem permitir. Nenhum novo arquivo de textura ou dependência foi adicionado. As capturas de QA ficam fora do build do site.

Verificações executadas:

- `npm run check`: 0 erros, 0 warnings, 2 hints anteriores de depreciação em `check-cinematic.mjs`.
- `npm run build`: concluído; permanece o aviso anterior de chunk maior que 500 kB.
- `node scripts/check-materials.mjs`: passou; geometria aprovada e seis texturas preservadas.
- `node scripts/check-landscape.mjs`: passou; densidade, contato, remontagem determinística e limpeza.
- `node scripts/qa-public-presentation.mjs`: passou em desenvolvimento e produção.
- `node scripts/qa-hero-speed.mjs`: oito casos passaram no novo build.
- `git diff --check`: passou.

## Arquivos desta etapa

Alterados:

- `src/components/three/PublicResidenceCanvas.tsx`: enquadramento, navegação, perfil gráfico e composição pública; inspeção de QA disponível somente em desenvolvimento.
- `src/components/three/ResidenceStudy.tsx`: descrição e rotação por teclado, restauração ao reabrir.

Criados:

- `src/components/three/PublicResidencePresentation.tsx`: montagem estática, iluminação, HDR, ambiente e descarte.
- `src/lib/three/public-residence-presentation.ts`: configuração pública, ajuste da câmera e adaptação local dos acabamentos.
- `scripts/qa-public-presentation.mjs`: testes e capturas comparativas.
- `docs/PUBLIC_VIEWER_REFINEMENT.md`: este relatório.
- `qa/public-presentation/`: medições JSON, registros de preservação, comparação HTML e capturas PNG.

O teste de regressão também atualizou `qa/hero-speed/results.json` e suas capturas, preservando as referências anteriores.

## Limitações

Não houve teste em aparelho físico, Safari ou GPU integrada, nem medição de tempo de GPU por frame. As áreas laterais e posteriores continuam sendo a interpretação conceitual já aprovada; não foram inventados novos detalhes arquitetônicos. Aproximações manuais podem atravessar o enquadramento de apresentação, como esperado em exploração livre. O fundo com transição é uma composição de apresentação, não uma paisagem de terreno real levantado.

Nenhuma publicação ou deploy foi realizado.
