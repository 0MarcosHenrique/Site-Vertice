# VÉRTICE — Architectural Genesis 05: Camera Choreography

Implementação exclusiva do estudo `/estudo-residencia/`, com três trajetórias determinísticas e duas orientações. Monumental direita é a opção experimental inicial; a escolha criativa permanece aberta. Geometria, materiais, paisagismo, luzes, duração global e site institucional foram preservados. Nenhuma dependência ou asset foi adicionado; não houve publicação.

## Diagnóstico anterior

Foram consultados os relatórios de preparação construtiva e das etapas 01, 02, 03, 04A e 04B. O modelo continua com 404 componentes, 14 grupos, 138 meshes sólidos, 11 lotes instanciados, 4.970 segmentos técnicos e 2.398 segmentos cinematográficos.

`residence-camera.ts` fazia o enquadramento técnico; `residence-views.ts` definia os eixos; `residence-presentation.ts` continha a câmera de apresentação; `ResidenceCanvas.tsx` ligava CameraFit e OrbitControls. O relógio pertence a `ResidenceGenesis.tsx`. Iluminação e paisagismo continuam em `ResidenceCinematic.tsx` e `ResidenceArchitecturalEnvironment.tsx`.

A apresentação anterior usa posição `[3.2, 3.2, 35]`, alvo `[0, 3.5, 1.2]` e FOV vertical de 23°. Em telas estreitas, multiplica a distância por `max(1, (16/9)/aspect)`. Assim, uma viewport vertical pode afastar demais a casa. As vistas técnicas em três quartos usam direção `[±0.8, 0.25, 1]`: aproximadamente 38,7° de azimute e 11° de elevação. Elas incluem a profundidade total do caminho e mostram bastante cobertura/lateral, úteis para inspeção mas menos adequadas à apresentação frontal.

As vistas anteriores continuam intactas. O novo sistema usa azimutes menores, elevação de aproximadamente 0,69° e enquadramento calculado a partir da casa e da entrada. O último trecho do caminho pode sair intencionalmente pela borda inferior ou lateral; ele não determina a escala de toda a fachada.

Snapshot anterior: `backups/architectural-genesis-05/`, oito arquivos com manifesto SHA-256 e instruções de restauração.

## Matemática e sincronização

`createCameraChoreography()` é um amostrador puro em relação ao tempo: `sample(time, aspect, options, reducedMotion)`. A mesma entrada produz a mesma posição, alvo, quaternion e FOV. Não usa integração pelo frame anterior, lerp acumulado ou relógio paralelo.

Uma função quintic smootherstep, `p³ × (p × (6p − 15) + 10)`, suaviza as janelas de movimento com velocidade e aceleração nulas nos limites. Posição e alvo variam por fórmulas paramétricas; a orientação vem de uma matriz look-at convertida para quaternion. Os objetos matemáticos são reutilizados.

Os oito cantos de cada componente, com rotação e pivô reais, são projetados nos eixos horizontal/vertical da câmera. Calcula-se a distância mínima para manter esses pontos dentro de 90% do frustum. Uma envoltória conservadora de toda a trajetória, com 1,5% adicional de segurança, evita que a distância oscile quando outro canto passa a limitar o enquadramento. A envoltória só é recalculada quando preset, lado, intensidade ou aspect mudam. O acesso é incluído até os componentes cujo centro em Z não excede 9,3; não existe aproximação automática baseada em zoom.

O relógio de 13 s existente alimenta o amostrador. O callback R3F usa prioridade `−0.5`, depois da atualização de OrbitControls e antes das luzes. A névoa da etapa 04A recebe a posição atual no mesmo frame: `near=max(38, |camera.position|+20)` e `far=max(115, near+77)`. Esse sistema foi reutilizado sem alterar luzes ou materiais.

## Presets e trajetórias

Valores abaixo para intensidade de 100%; o lado esquerdo espelha o sinal do azimute, mas a distância é ajustada à arquitetura assimétrica.

| Preset | Azimute inicial → final | Distância inicial relativa à final | Desenvolvimento | Estabilização |
| --- | --- | --- | --- | --- |
| Monumental | 26,5° → 28° | 1,035× | Aproximação muito discreta e alvo descendo 0,08 unidade | 11,2 s |
| Architectural Orbit | 19° → 31° | 1,04× | Arco frontal de 12°, alvo descendo 0,12 unidade | 11 s |
| Cinematic Reveal | 19° → 27° | 1,16× | Aproximação em três janelas sobrepostas; alvo desce 0,3 unidade | 11,4 s |

Todos permanecem imóveis de 0 a 2 s. No Reveal, o progresso combina 25% entre 2–5 s, 55% entre 4–8,8 s e 20% entre 8–11,4 s. Depois da estabilização, a posição é constante até o fim e permanece assim; não há loop automático. O FOV não muda durante a reprodução em uma viewport constante.

A intensidade varia de 0 a 150% e escala o deslocamento inicial, sem alterar o azimute e alvo finais. A distância de segurança pode mudar conforme a envoltória resultante. Intensidade zero gera uma trajetória inteiramente fixa. `prefers-reduced-motion` mantém a câmera final mesmo durante seek manual; o comportamento de reprodução reduzida existente também permanece.

## Configurações de câmera

Posições finais para aspect 16:9 e intensidade 100%, em unidades do modelo:

| Preset | Direita XYZ | Esquerda XYZ |
| --- | --- | --- |
| Monumental | `[13.691, 4.444, 26.378]` | `[-13.125, 4.429, 25.314]` |
| Architectural Orbit | `[14.998, 4.444, 25.645]` | `[-14.497, 4.432, 24.811]` |
| Cinematic Reveal | `[13.244, 4.443, 26.602]` | `[-12.663, 4.428, 25.462]` |

Alvos finais: direita `[0.25, 4.1, 1.1]`; esquerda `[-0.25, 4.1, 1.1]`. FOV vertical: 28° em telas horizontais com aspect ≥1,65; transição suave até 46° quando aspect ≤0,7. Near/far preservados em 0,1/220. A altura não pretende representar uma pessoa de escala literal: a elevação quase horizontal mantém as verticais equilibradas e evita a leitura aérea das lajes.

O canvas compacto usa altura `clamp(22rem, 100vw, 30rem)` abaixo de 600 px, somente neste modo. Isso oferece uma composição próxima de quadrada no painel móvel. Em tela cheia vertical, a casa ocupa a largura disponível e sobra espaço acima/abaixo; não se corta a fachada para preencher artificialmente a altura. Essa limitação fica registrada para uma futura composição específica de Hero.

## Controle e restauração

- **Cinematográfica:** somente o amostrador escreve a pose; OrbitControls fica desabilitado.
- **Fixa no enquadramento atual:** congela a pose enquanto construção, materiais e ambiente continuam no relógio global.
- **Livre:** mantém a pose de entrada e permite orbitar/aproximar; o relógio não escreve a câmera. Damping e pan continuam desabilitados.
- **Restaurar câmera cinematográfica:** reaplica explicitamente o enquadramento correspondente ao instante atual. A mudança é imediata, sem interpolação temporal paralela. Se o usuário orbitou muito, essa restauração naturalmente muda o ponto de vista.

As vistas técnicas Frontal, Apresentação, 3/4, Lateral e Superior selecionam a câmera livre neste modo. Sair do novo modo restaura FOV e pose antes do enquadramento técnico anterior. Luzes e ambiente têm estados separados dos modos 04A/04B. Alterar explicitamente preset/lado/intensidade na câmera fixa recalcula a pose uma vez; durante resize, a câmera fixa/livre conserva a pose escolhida, e Restaurar permite reenquadrá-la.

## Comparação visual e recomendação

A direita revela melhor a entrada, o pano de vidro e o volume secundário. A esquerda enfatiza ripados e o balanço superior, mas também expõe uma parede lateral simplificada e desloca o caminho para a borda direita. As laterais permanecem interpretações incompletas da referência original.

Monumental permite acompanhar melhor os primeiros traços e é o movimento mais confortável/discreto ao longo dos 13 s. A câmera mais baixa aumenta a leitura frontal dos volumes em comparação com a vista técnica elevada. Architectural Orbit explica melhor a profundidade, mas seus 12° de arco chamam mais atenção e mostram um pouco mais da lateral. Cinematic Reveal dá maior sensação de aproximação, especialmente no desenvolvimento dos volumes, com mudança de escala intencionalmente mais perceptível.

Os três finais são próximos, por decisão de composição: variam sobretudo na trajetória. A lente é a mesma por viewport, sem diferenças artificiais de distorção entre presets. Os reflexos mudam naturalmente com o ângulo; Monumental exige menos acompanhamento visual dos acabamentos. Golden Hour mantém a direção levemente quente existente, Daylight facilita ler a geometria e Dusk reforça os interiores. A vegetação periférica de Cinematic enquadra a cena sem justificar alterações no paisagismo.

Recomendação técnica para avaliação criativa: **Monumental, 3/4 direita, intensidade 100%, Golden Hour, Architectural Landscape**. Não é uma aprovação definitiva de Hero. Os resultados da esquerda e dos outros movimentos continuam disponíveis, inclusive em tela cheia. Não foi adicionado movimento residual após a conclusão.

## Performance e verificações

O novo sistema não acrescenta geometrias, materiais, luzes, texturas, câmeras Three.js ou passes de renderização. Não cria timeline GSAP extra, requestAnimationFrame próprio nem estado React por frame. Usa a renderização sob demanda existente. A desmontagem remove o listener de movimento reduzido e o observador de QA, restaura a câmera e deixa o descarte de OrbitControls ao componente Drei.

`check-camera.mjs` executou 16.506 amostras: três presets × dois lados × três intensidades × sete aspects × 131 instantes. Foram verificados enquadramento, clipping, quaternions normalizados, estabilidade inicial/final, reversibilidade, movimento reduzido e reutilização das instâncias matemáticas. O maior módulo de coordenada NDC foi 0,88704, dentro do limite 1, com cerca de 5,6% de margem de tela por borda. Maior deslocamento entre amostras de 100 ms: 0,4095 unidade, na combinação mais exigente do teste.

O benchmark isolado de 100 mil amostras com configuração em cache registrou aproximadamente **0,00009 ms/amostra** nesta máquina. É uma medição sintética de CPU do amostrador; não inclui cálculo inicial da envoltória, renderização, GPU, React, formação ou materiais. Não representa FPS.

No navegador, um seek de 7,8 para 8,3 s registrou 465 chamadas de desenho e 124 atualizações de buffer da cena completa, sem compilar programas novos. Durante 500 ms pausados: **zero desenhos e zero atualizações de buffer**. Esses números dependem da fase da construção e da câmera; não são o custo exclusivo da coreografia.

Validações executadas:

- `npm.cmd run check`: zero erros, zero warnings e quatro hints preexistentes de depreciação de `PCFSoftShadowMap`.
- `npm.cmd run build`: aprovado; permanece o aviso anterior de chunk maior que 500 kB.
- Suites anteriores: `check-residence`, `check-materials`, `check-construction`, `check-genesis`, `check-formation`, `check-materialization`, `check-cinematic`, `check-environment`. Todas aprovadas, incluindo hashes institucionais, geometria, descarte e restauração de materiais.
- Chrome headless: 42 capturas de progresso, seis finais em tela cheia, seek/retrocesso com pixels e poses idênticos, duas reproduções consecutivas a 2× com pixels finais idênticos, pausa, reinício, estabilização final, câmera fixa, troca livre sem salto, restauração cinematográfica e vistas técnicas.
- Movimento reduzido, três luzes, três ambientes, árvores desativadas, controles em 360/390/768/1024/1440/1920/2560 px sem overflow horizontal, tela cheia vertical e ultrawide real em 2560×1080, seis finais em viewport móvel, órbita/zoom e retorno aos sete outros modos.
- O retorno ao Environment 04B produziu pixels idênticos aos anteriores à entrada na coreografia. Nenhum erro JavaScript ou GLSL na execução concluída.

Os testes de pose cinematográfica exigem igualdade determinística; a passagem por OrbitControls tolera `1e-8` unidade, pois sua conversão esférica produz diferenças de arredondamento de aproximadamente `1e-15`. As folhas de contato e capturas de comparação foram inspecionadas visualmente. Não foram medidos FPS, memória total da GPU ou desempenho em aparelhos móveis físicos. Os captures mobile usam viewport emulada, sem afirmar teste de gestos em dispositivo real.

## Arquivos e artefatos

Criados:

- `src/lib/three/residence-choreography.ts`: presets, pontos de enquadramento, curvas, amostrador e configurações.
- `src/components/three/ResidenceCameraChoreography.tsx`: controle de câmera, integração com relógio e ciclo de vida.
- `scripts/check-camera.mjs`, `scripts/qa-camera.mjs`, `scripts/contact-camera.mjs`.
- Este relatório e o snapshot `backups/architectural-genesis-05/`.
- Artefatos de validação em `qa/camera-choreography/`.

Modificados:

- `src/components/three/ResidenceCanvas.tsx`: integração condicional do novo modo.
- `src/components/three/ResidenceModel.tsx`: identificação do modo e visibilidade das camadas existentes.
- `src/components/three/ResidenceViewer.tsx`: controles e estados independentes.
- `src/components/three/residence.module.scss`: altura compacta exclusiva da nova cena.

Os testes anteriores também atualizaram seus próprios relatórios JSON. Nenhum arquivo do site institucional, configuração de dependência ou asset de produção foi alterado.

Em `qa/camera-choreography/`:

- `{monumental,orbit,reveal}-{right,left}-{0,10,25,50,75,90,100}.png`.
- `{monumental,orbit,reveal}-{right,left}-fullscreen.png`.
- `contact-{monumental,orbit,reveal,finals,comparison,lighting,landscape,responsive,mobile}.png`.
- `lighting-*.png`, `landscape-*.png`, `without-trees.png`, `responsive-*.png`, `portrait-fullscreen.png`, `ultrawide-fullscreen.png`, `mobile-*.png`.
- Comparações `04b-before.png`, `04b-after.png`, `04b-technical-right.png`; controles `free*.png`, `restored.png`, `technical-left.png`; regressões, seek e reprodução.
- `technical.json`: medições matemáticas e poses finais completas. `browser.json`: resultados e poses do navegador. `browser-smoke.json`: verificação inicial dos seis finais.

As imagens de QA ficam fora de `public/` e não aumentam o payload da experiência.

## Limitações e acesso

Não há solução universal de composição para qualquer área de Hero: fullscreen vertical mantém áreas vazias por preservar a fachada inteira; ultrawide deixa respiro lateral. A paisagem procedural, os interiores simplificados, reflexos e recortes temporários da construção continuam com as limitações anteriores. A trajetória não é um sistema de colisão para exploração livre. Câmeras e distâncias são conceituais, não uma simulação de lente física calibrada à fotografia.

Abra **http://127.0.0.1:4321/estudo-residencia/** → **Abrir cena 3D** → **Architectural Genesis — Camera Choreography** → **Reproduzir**. Para ver o resultado diretamente, leve o progresso a **13 s**. Em **Direção de câmera**, compare os três presets, lados e intensidade. Os painéis de iluminação e paisagismo podem ser recolhidos. Use **Apresentação em tela cheia** e **Esc** para retornar.

Para reiniciar localmente: `npm.cmd run dev -- --host 127.0.0.1`. O modo experimental é exclusivo do desenvolvimento; não aparece no build de produção. Não houve integração com a Hero ou início da composição final.
