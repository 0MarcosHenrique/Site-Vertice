# VÉRTICE · Architectural Genesis 07

## Escopo e acesso

Trabalho limitado a **Performance Engineering** na rota [estudo da residência](http://127.0.0.1:4321/estudo-residencia/). Em `Site-Vertice`, execute `npm.cmd run dev -- --host 127.0.0.1 --port 4321`. Selecione **Architectural Genesis — Performance Engineering**, abra a cena e aguarde **Pronta**. Em **Comparação**, use **Baseline · 06** ou **Otimizada · 07**. Para comparar o mesmo acabamento, mantenha Ultra e DPR adaptativo desligado. Os painéis permitem escolher direção, composição vegetal, luz, câmera e orientação. O painel de métricas mostra a última amostra e só mede a GPU quando aberto.

O experimento utiliza as três linguagens da etapa 06. Não houve aprovação estética, publicação, alteração da Hero, aquisição de recursos ou instalação de pacotes. A cópia anterior tem [manifesto SHA-256](../backups/architectural-genesis-07/snapshot.json), [versões instaladas](../backups/architectural-genesis-07/versions.json), [dados e imagens iniciais](../backups/architectural-genesis-07/baseline/) e [restauração](../backups/architectural-genesis-07/README.md). São 247 arquivos preservados antes das alterações. A primeira leitura incluiu os oito relatórios da preparação construtiva à direção artística.

## Diagnóstico confirmado

As contagens vêm da geração da casa e da inspeção desta execução. Há 404 componentes em 14 etapas, 138 malhas sólidas, 11 lotes sólidos instanciados e 19 vidros físicos. O catálogo de 4.970 segmentos tem 2.398 traços cinematográficos em 62 lotes. A timeline GSAP usa 13 segundos. Os casos de teste percorrem produção de linhas, formação, matéria, iluminação, ambiente e coreografia pelo relógio compartilhado. A versão 06 inclui os três tratamentos A, B e C, câmera Monumental, Orbit e Reveal, dois lados, vegetação em quatro composições e comparação dos acabamentos.

| Prioridade | Observação experimental | Decisão |
|---|---|---|
| Alta | No instante zero, 440 desenhos, incluindo transmissão, sombras e segmentos degenerados. | Remover da fila as peças antes do início real e os lotes sem traço visível. |
| Alta | Ao adiar desenhos, o primeiro uso dos programas passou a interromper a animação. | Preparar as variantes antes de liberar a reprodução. |
| Alta | Mesmo após o fim de todos os traços, havia 62 envios de alpha e 62 desenhos de linha. | Controlar alterações por atributo e excluir lotes pelo relógio. |
| Média | Os 414 materiais temporários incluíam 138 versões monocromáticas sem uso neste modo e 19 versões de profundidade em vidros sem sombra. | Evitar essas alocações mantendo parâmetros por componente. |
| Média | Na composição C, as sombras custavam 121 desenhos por quadro mesmo depois de estabilizados os elementos. | Reutilizar o último mapa válido somente após 12 s. |
| Baixa | Amostrador de câmera e atualização de ambiente custaram, cada um, menos de 0,001 ms em média no teste isolado. | Preservar os amostradores, sem criar worker, outro relógio ou atualização por elemento React. |

## Protocolo e resultados

Chrome 159.0.8154.59 automatizado, Windows 10.0.26200, Ryzen 5 5600XT, Radeon RX 7600 via ANGLE e Direct3D 11. Servidor Astro em desenvolvimento na mesma máquina. Nova sessão do Chrome por série, viewport de 1.366 × 768, DPR nativo 1, apresentação em tela cheia, velocidade 1×, Monumental à direita, intensidade 100%, luz e jardim padrão de cada direção. Três reproduções completas por direção em cada versão e três por perfil adicional no Noir. A primeira abertura da série usa contexto novo. A e B reutilizam o cache do navegador após C, com a cena recriada. Uma navegação adicional verifica abertura com cache. Não houve limpeza do cache do driver nem controle de temperatura do hardware.

O instrumento delimita cada chamada completa de renderização da cena R3F. Three.js 0.187.0 reinicia `info.render` antes das sombras, em seguida desenha transmissão e cena principal no mesmo contador. Os testes de seek também classificam `renderBufferDirect` por alvo e categoria e medem `bufferSubData`. Esses dois interceptadores detalhados entram **depois** das reproduções. Um intervalo de seek pode conter vários quadros. A tabela de draws usa o primeiro quadro do salto. Os bytes e os envios somam o intervalo. O JSON preserva cada quadro e grupo. Os percentis de tempo usam intervalos entre inícios de renderizações de instantes sucessivos da timeline, com método de posto mais próximo. A frequência observada é de submissão de quadros em Chrome automatizado. Não mede a apresentação física do monitor.

| Direção | FPS 06, três execuções | FPS 07 Ultra, três execuções | P95 em ms 06 → 07, 2ª | P99 em ms 06 → 07, 2ª | Draws médios 06 → 07, 2ª |
|---|---|---|---|---|---|
| A Realism | 99,29 / 99,96 / 99,78 | 100,01 / 99,90 / 100,02 | 10,4 → 10,3 | 10,9 → 11,5 | 455,9 → 236,3 |
| B Studio | 99,51 / 99,92 / 100,01 | 99,92 / 100,04 / 99,98 | 10,4 → 10,5 | 11,0 → 11,7 | 451,7 → 232,5 |
| C Noir | 91,12 / 100,00 / 99,96 | 100,04 / 100,00 / 100,01 | 10,4 → 10,3 | 10,9 → 10,9 | 454,8 → 235,3 |

Mediana de 10 ms nas 18 reproduções. A redução de trabalho é mais clara que a mudança de cadência. Houve pequenas oscilações de cauda nos dois sentidos. Na primeira execução de C, quatro tarefas longas e quatro intervalos acima de 50 ms na 06 contra zero na 07 Ultra. As nove execuções otimizadas não tiveram intervalos acima de 50 ms. Na segunda execução C, a submissão de renderização na thread principal passou de 3,06 para 1,93 ms por quadro em média. Essa medida pode incluir esperas do navegador e exclui atualizações anteriores ao render. A pausa de 550 ms ao fim das séries registrou zero quadros adicionais.

| Tempo C | Draws 06 | Draws 07 | Envios de buffer 06 → 07 | Bytes 06 → 07 |
|---|---:|---:|---:|---:|
| 0 | 440 | 1 | 124 → 0 | 278.320 → 0 |
| 1,30 | 440 | 5 | 124 → 4 | 278.320 → 1.504 |
| 3,25 | 442 | 40 | 124 → 18 | 278.320 → 9.520 |
| 6,50 | 442 | 323 | 124 → 57 | 278.320 → 183.320 |
| 7,80 | 464 | 427 | 124 → 29 | 278.320 → 112.288 |
| 8,30 | 467 | 427 | 124 → 11 | 278.320 → 83.420 |
| 9,75 / 11,70 / 13,00 | 476 | 414 | 62 → 0 | 159.040 → 0 |

No salto ao final, a etapa 06 desenha 121 objetos nos mapas de sombra, 137 na transmissão e 218 no passe principal. O principal inclui 108 malhas arquitetônicas opacas, 11 lotes instanciados, 19 panos físicos, 5 lotes ou superfícies ambientais, 13 auxiliares e 62 lotes de linha. A versão 07 elimina os 62 últimos. Depois do primeiro mapa final, o quadro da reprodução contínua termina com **293 desenhos e 58.284 triângulos**, contra **476 e 73.016**. Um seek vindo de antes de 12 s ainda exige 414 desenhos e 73.016 triângulos. Luzes não geram um passe de pós-processamento. O plano de fundo está nos auxiliares.

### Experimentos isolados

1. [Atualizações seletivas e visibilidade](../qa/performance-engineering/stage1/probe.json). O teste percorre apenas segmentos cinematográficos do lote ativo, usa a fórmula original, compara os valores Float32 e une alterações pendentes em uma faixa por atributo. Os traços excluídos ficam colapsados. O lote de instâncias usa o primeiro início entre os seus elementos. O shader mantém o recorte individual e de profundidade. A CPU de formação com linhas passou de cerca de 0,261 para 0,040 ms por atualização no Node. A etapa seletiva de linhas isolada ficou perto de 0,021 ms. [Sete quadros sem divergência](../qa/performance-engineering/stage1/pixels.json). Não houve razão para duplicar o agendamento em GLSL, agrupar toda a casa ou mudar a precisão.
2. [Materiais](../qa/performance-engineering/stage2/technical.json). 414 → 257 objetos temporários da formação, dos quais 138 acabamentos e 119 de profundidade. Constantes de acabamento passam a ser reaplicadas quando a opção muda. Os uniforms por peça, atributos das instâncias, projeção UV, máscara, normal por bump, oclusão e transmissão continuam associados ao mesmo material. Os ganhos são de alocação e trabalho recorrente. Os tempos de criação se sobrepõem nas cinco amostras. [Mesmos pixels](../qa/performance-engineering/stage2/pixels.json).
3. [Perfis e sombra](../qa/performance-engineering/stage3/gpu.json). A primeira execução a frio com exclusão temporal apresentou 16 intervalos acima de 50 ms. O programa que só entrava perto de 5,3 s levou a uma submissão de cerca de 1,38 s. [Pré-compilação e ensaio dos passes](../qa/performance-engineering/prime/gpu.json) resolveram essa regressão. A etapa chama `compileAsync` após os recursos e faz um desenho preparatório para variantes de sombra e transmissão. A visibilidade é restaurada no mesmo quadro antes do desenho apresentado. A primeira reprodução instrumentada voltou a 99,95 FPS sem intervalo acima de 50 ms. [Comparação visual](../qa/performance-engineering/prime/pixels.json).
4. Tempo GPU em série separada de C, uma amostra a cada seis desenhos completos via `EXT_disjoint_timer_query_webgl2`, fila limitada, consulta assíncrona e descarte em caso de disjunção. Média **0,997 → 0,649 ms**, mediana 0,963 → 0,718 ms e P95 1,624 → 1,093 ms em 198 e 216 leituras. Não se somam diretamente ao tempo de CPU. Não há sincronização forçada nem garantia de FPS em outros dispositivos.

## Perfis e preservação visual

| Perfil | DPR mínimo–máximo | Sombra PCF | Escala de transmissão | Densidade relativa de folhas | Triângulos no quadro estável C | FPS em 3 execuções C |
|---|---|---|---|---:|---:|---|
| Ultra | 1–1,50 | 2.048² | 0,50 | 100% | 58.284 | 100,04 / 100,00 / 100,01 |
| High | 0,90–1,25 | 1.536² | 0,45 | 90% | 53.588 | 99,93 / 99,96 / 99,91 |
| Balanced | 0,75–1 | 1.024² | 0,35 | 70% | 44.308 | 99,97 / 100,01 / 99,99 |
| Lite | 0,60–0,85 | 512² | 0,25 | 45% | 32.628 | 99,96 / 99,97 / 97,74 |
| Static Fallback | Imagem responsiva | — | — | — | 0 | Sem reprodução |

![Comparação dos perfis](../qa/performance-engineering/profiles.png)

Em Lite as janelas ficam mais suaves, o relevo dos ripados perde definição e os canteiros ficam menos densos. Mantive a transmissão física, a formação e a trajetória nos quatro perfis. Na última reprodução Lite houve dois intervalos acima de 50 ms e uma tarefa longa de 57 ms. Essa amostra coincidiu com o início de outros testes locais. Não atribuo causalidade ao perfil. Os perfis reduzem o trabalho gráfico de forma controlada, mas a máquina de teste já sustentava a cadência observada.

**DPR adaptativo** começa desligado para permitir repetição. Parte do DPR nativo limitado pelo perfil e considera somente quadros ativos. A média móvel tem peso de 10% para a amostra nova. Cada janela exige 18 amostras e 800 ms. Duas janelas acima de 24 ms reduzem 0,10. Quatro abaixo de 17,5 ms recuperam 0,05. Há um intervalo mínimo de 2 s entre ajustes, com reinício de observação após pausa ou intervalo excessivo. A decisão usa cadência, que também pode ser afetada por CPU e agendamento. Não identifica com certeza a causa da sobrecarga. [Simulações de saturação, pausa e recuperação](../qa/performance-engineering/quality.json).

**Vidros, sombras e paisagismo.** A transmissão do Three renderiza a lista opaca em alvo com quatro amostras e mipmaps. O fator de resolução reduz área, preservando a quantidade de desenhos. Os 19 vidros permanecem em MeshPhysicalMaterial. Não há nova camada transparente. A câmera de sombra direcional cobre −14 a 14, near 0,5 e far 65. Luzes internas continuam sem mapa próprio. Mantive a precisão dos shaders e a direção de luz. A densidade muda por escolha de perfil, sem alternância por distância dentro da reprodução. Preservados os limites de lote e a ordem pseudoaleatória determinística. Abaixo de 600 px o fator compacto 0,6 ainda se aplica às folhas e lâminas, com densidade base limitada inferiormente a 0,25. Em C Ultra, 1.289 instâncias ambientais ativas na vista padrão. A capacidade de 6.365 é de todo o catálogo. O limite dos lotes inclui a capacidade inteira e pode submeter instâncias fora do recorte. Triângulos enviados não medem pixels cobertos ou overdraw. O custo observado não justificou outra subdivisão espacial.

**Comparação por pixels.** [21 pares](../qa/performance-engineering/optimized/pixels.json) nas direções A, B e C, a 0, 10, 25, 50, 75, 90 e 100%. Na comparação foram excluídas somente as linhas da borda CSS #777 que o arredondamento do recorte do navegador pode incluir. Todos os 638.148 pixels por captura coincidiram em cada par, sem redimensionamento. A verificação numérica adicional fez 8.804 comparações de lotes, inclusive seek em ordem inversa, alteração de categorias e intensidade zero. Não exige reenvio de alpha para segmentos excluídos de comprimento zero. A inspeção dos perfis e da composição vertical mostrou que a fachada permanece inteira, com maior área de fundo em retrato. [360 × 800 em tela cheia](../qa/performance-engineering/fullscreen-360x800.png) · [390 × 844 no painel](../qa/performance-engineering/viewport-390x844.png).

## Recursos e memória

Astro estático, React e R3F, Three.js 0.187.0, Drei e GSAP. Texturas WebP locais geradas anteriormente. Nenhum modelo externo, fonte adicional, normal map, mapa AO, biblioteca de pós-processamento ou novo asset foi introduzido.

| Caminho relativo a public | Tipo e espaço | Bytes | Uso no estudo e carregamento |
|---|---|---:|---|
| textures/residence/concrete-color.webp | 1K sRGB | 46.806 | 54 vínculos de albedo ao abrir o 3D |
| textures/residence/concrete-surface.webp | 1K linear | 97.022 | 54 materiais × dois vínculos de superfície |
| textures/residence/wood-color.webp | 1K sRGB | 11.850 | 15 vínculos de albedo |
| textures/residence/wood-surface.webp | 1K linear | 131.288 | 15 × dois vínculos |
| textures/residence/stone-color.webp | 1K sRGB | 11.816 | três vínculos de albedo |
| textures/residence/stone-surface.webp | 1K linear | 52.602 | três × dois vínculos |
| environments/evening_museum_courtyard_1k.hdr | Radiance 1.024 × 512, linear após decodificação | 1.489.825 | um ambiente por montagem cinematográfica, compartilhado entre os presets |
| images/hero/residence-{768,1280,1672}.webp | Foto WebP 768 × 432, 1.280 × 720 ou 1.672 × 941 | 68.208 / 171.352 / 264.316 | uma imagem selecionada pelo navegador em fallback, sem download antecipado do 3D |

Os arquivos de superfície combinam altura em R e rugosidade em G. Cada imagem de 1.024² em RGBA8 com mipmaps completos ocuparia cerca de 5,33 MiB. Os seis mapas representam **351.384 bytes em disco** e cerca de **32 MiB** nessa estimativa. O HDR decodificado em RGBA16F demandaria 4 MiB transitórios. Um cubo PMREM 256² × 6 faces em RGBA16F com cadeia de mipmaps completa fica perto de 4 MiB. São estimativas sem alinhamento, cópias, profundidade, buffers multisample ou sobrecarga do driver. O gerador libera a fonte e os intermediários. A textura procedural de segurança do modo anterior permanece disponível para restauração enquanto a cena está aberta. Mudar direção, câmera ou perfil no mesmo modo preserva o HDRI. Sair e recriar o modo pode refazer o PMREM. Evitei um cache global entre contextos. Há margem para medir retenção por renderer se as trocas de modo virarem uso comum.

O custo dos seis mapas, a inexistência de duplicação de arquivos e a carga extra de um transcodificador não justificaram KTX2 nesta etapa. Reavaliar em GPU integrada e celulares, especialmente se crescer a resolução. A primeira tela do estudo é textual e a cena depende de ação explícita. A foto de fallback usa dimensões intrínsecas, srcset e sizes. Capturas e relatórios ficam fora do conteúdo publicado.

Para o inventário completo da cena montada, **173 → 151** objetos de material atribuídos e **140 → 121** materiais de profundidade distintos. Os 257 da formação são um subconjunto temporário com finalidade diferente. Não montar o cenário sólido antigo escondido em 07 reduziu atributos, índices e matrizes contabilizados de 1.273.040 para 932.552 bytes. A pré-compilação prepara mais variantes. No quadro final C, o renderer registrou 216 → 220 geometrias residentes, 12 → 12 texturas e 49 → 51 programas. Na segunda reprodução C, o heap observado no último quadro foi de 71.440.788 → 70.636.214 bytes. O coletor de lixo e os próprios testes influenciam essa leitura. Não foi medida a VRAM real nem o tempo de liberação pelo driver.

## Carregamento e bundle

O código de cena continua em `React.lazy` sob demanda. A tela distingue abertura, preparação, prontidão, reprodução, pausa, conclusão, fallback e erro recuperável. Sem espera artificial na experiência. A espera de estabilização de 650 ms do teste ocorre **depois** da coleta de prontidão.

| Medição a partir de Abrir cena 3D | 06 | 07 Ultra |
|---|---:|---:|
| Primeira chamada indexada a frio | 800,6 ms | 499,6 ms |
| Botão de reprodução disponível a frio | 4.898,3 ms | 4.131,4 ms |
| Botão disponível com cache | 805,5 ms | 948,9 ms |
| Duração da requisição HDR local a frio | 5,5 ms | 4,6 ms |
| Programas criados até a estabilização do carregamento | 39 | 57 |
| Chamadas de compilação de shader até a estabilização | 78 | 114 |
| Recursos no servidor de desenvolvimento a frio, transferência | 27.489.587 bytes | 27.700.449 bytes |
| Conteúdo decodificado desses recursos | 27.465.587 bytes | 27.674.349 bytes |
| Transferência da navegação com cache | 14.400 bytes | 16.500 bytes |

A primeira chamada pode ser trabalho interno de preparação. O primeiro quadro útil fisicamente apresentado não foi medido de forma independente. A disponibilidade do botão corresponde à primeira observação do controle habilitado com câmera criada. Os critérios de habilitação agora incluem preparação de recursos. As amostras de abertura são pontuais e sensíveis ao cache. O custo com cache cresceu cerca de 143 ms no teste. A pré-compilação prepara mais shaders logo ao abrir e manteve 51 programas entre o primeiro e o último quadro da primeira reprodução, contra 33 → 49 antes. Na CPU isolada em Node, as cinco preparações da formação ficaram entre 13,9 e 22,2 ms antes e 16,8 e 31,9 ms depois. O custo inclui a seleção e indexação das linhas. A lógica combinada por amostra passou de 0,267 para 0,028 ms nas três séries de 781 instantes após aquecimento. Esse ensaio exclui GSAP, DOM, renderização e GPU. Não isola a sobrecarga do ticker, de cada render React ou da conversão PMREM.

Os totais de rede são `PerformanceResourceTiming` incluindo módulos de desenvolvimento e cabeçalhos, excluindo a navegação HTML. O build estático é medido à parte. O empacotamento do ambiente de desenvolvimento traz módulos grandes, incluindo o agregador de Drei, Three e React. O lockfile também contém Three 0.170.0 sob stats-gl e 0.187.0 na raiz. Não foi identificado uso de stats-gl na cena nem evidência de dois renderers no pacote da rota. O controle usado de Drei é OrbitControls. O bundle institucional com ScrollTrigger permaneceu idêntico. Não foram encontrados os marcadores do painel técnico, da consulta de tempo GPU ou do observador de câmera nos arquivos gerados de Viewer e Canvas.

| JS minificado do build | 06 | 07 | gzip local 06 → 07 |
|---|---:|---:|---:|
| ResidenceCanvas | 954.063 | 955.483 | 252.281 → 252.897 |
| ResidenceViewer | 7.688 | 10.232 | 3.383 → 4.365 |
| client | 208.879 | 208.879 | 64.508 → 64.508 |

O aviso do Vite acima de 500 kB permanece no chunk de Canvas com WebGLRenderer, R3F, controles e modelo. Separá-lo em arquivos menores que seriam solicitados juntos não demonstrou benefício. Não alterei o limite do Vite. Os tamanhos gzip são estimativas sobre os arquivos locais. Os scripts de medição, imagens de teste, dados de diagnóstico, materiais experimentais de formação e HDRLoader não são exigidos para abrir a página inicial. O build atual não inclui o modo 07. Para a integração futura será preciso medir uma rota que efetivamente carregue a experiência de produção.

## Ciclo de vida e recuperação

O controlador GSAP mantém o contexto original e o libera na desmontagem. A UI de tempo usa o relatório anterior de aproximadamente 100 ms. As métricas agregam os quadros durante a reprodução com intervalo de cerca de 400 ms, além dos quadros manuais. Não há loop adicional de FPS. A cena usa `frameloop="demand"`. O modo pausa ao ficar fora da área visível ou ao ocultar a aba e retoma do mesmo instante se ainda houver intenção de reproduzir. Pausa manual não é revertida. A mudança de viewport foi exercitada por rolagem. A aba oculta foi revisada no código, sem ensaio independente de suspensão do sistema operacional.

[20 ciclos de entrada e saída](../qa/performance-engineering/lifecycle.json) incluíram abertura, mudança de qualidade, direção e câmera, reprodução curta, pausa, avanço ao fim, retorno ao sólido e encerramento. Houve uma raiz R3F ativa por abertura e zero após cada encerramento. Inventário ativo estável em 220 geometrias, 151 materiais de superfície, 121 de profundidade, 12 texturas e 51 programas. O heap após encerramento oscilou entre 33,3 e 90,4 MB. O contador de listeners do documento oscilou entre 388 e 2.071 com quedas periódicas. Esses contadores incluem nós desligados ainda vivos até a coleta. Nenhuma prova de recuperação integral pelo driver, nem contagem individual de cada observer ou tween. A desmontagem cancela a continuação da preparação, remove eventos, restaura callbacks e opções do renderer e libera consultas pendentes. A lógica de descarte da formação é idempotente. O HDRLoader existente descarta resposta tardia e não aborta a requisição HTTP em trânsito.

O [primeiro teste de interação](../qa/performance-engineering/first-interaction-test.json) detectou que o controlador antigo podia consumir o seek destinado à nova cena. Isso também impediu o restante dos testes de perfil naquela rodada. A correção entrega o tempo pendente diretamente ao novo controlador. O [reteste](../qa/performance-engineering/behavior.json) confirmou 8,3 s nos dois lados da comparação, 6,5 s após perda e restauração do contexto com WEBGL_lose_context, 414 → 293 desenhos ao mover a câmera após estabilização e atualização de sombras ao voltar no tempo.

O [ensaio de falhas](../qa/performance-engineering/failures.json) bloqueou uma textura de madeira e o HDRI, simulou ausência de WebGL2 e acionou o callback de diagnóstico de shader com objetos de teste. O último caso verifica a resposta ao erro, sem compilar GLSL malformado. Os registros intencionais estão separados. A falha exibe a foto de referência, com tentativa manual de recuperação. A retomada recria o renderer. O modo estático e a preferência de movimento reduzido dispensam o canvas. A seleção estática também é manual para dispositivos lentos. Não se força uma troca irreversível de perfil durante a construção.

## Validação e reprodução

- [Suítes de regressão](../qa/performance-engineering/regression.json) aprovadas para geometria, materiais, preparação construtiva, Genesis, Formation, Materialization, Cinematic, Environment, Camera, Art e qualidade 07. O teste de Art agora confere a formação anterior contra o backup 07 e exige explicitamente a alteração desse módulo, além das três alterações já previstas. Os testes funcionais continuam exercitando o caminho original. Arquitetura, materiais, iluminação original e hashes institucionais preservados.
- [Teste visual da 06](../qa/final-art-direction/browser.json) repetido com 83 capturas e retorno aos nove modos precedentes. As três capturas de 390 px ficaram com a borda CSS em posição diferente. Os pixels internos conferidos são idênticos. Sem erros inesperados de JavaScript ou GLSL.
- [Perfis e interação](../qa/performance-engineering/behavior.json) cobrem câmera livre, reinício, repetição a 2×, seek reverso, pausa, painel, saída e retorno à área visível, tela cheia, recuperação, movimento reduzido e controles. As oito viewports foram emuladas no Chrome para desktop, sem overflow horizontal. Capturas `viewport-{largura}x{altura}.png` e `fullscreen-{largura}x{altura}.png` para 360 × 800, 390 × 844, 768 × 1.024, 1.024 × 768, 1.366 × 768, 1.920 × 1.080, 2.560 × 1.440 e 2.560 × 1.080. Celulares físicos, Safari, GPU integrada, gestos reais, aquecimento e consumo de bateria permanecem sem medição.
- `npm.cmd run check` verificou 86 arquivos, com zero erros, zero avisos e duas sugestões de depreciação no teste antigo de PCFSoftShadowMap. O canvas passou a usar diretamente o PCFShadowMap que a versão instalada já substituía internamente. `npm.cmd run build` gerou as duas páginas com o aviso de tamanho registrado.
- [Resumo numérico](../qa/performance-engineering/summary.json) · [06 bruta](../qa/performance-engineering/before/all.json) · [07 bruta](../qa/performance-engineering/optimized/all.json) · [Perfis](../qa/performance-engineering/profiles/profiles.json) · [GPU anterior](../qa/performance-engineering/before/gpu.json) · [GPU após preparação](../qa/performance-engineering/prime/gpu.json) · [CPU, chunks e inventário](../qa/performance-engineering/optimized/technical.json). A série de desempenho foi obtida antes do reparo do cursor, que alterou apenas a transferência entre controladores. A navegação foi revalidada depois. Os inventários de recursos públicos antes e depois têm o mesmo hash.

### Comandos

Com as dependências locais do projeto, Node 24.16.0 e o servidor de desenvolvimento ativo, execute em PowerShell na raiz de Site-Vertice. A automação utiliza o Playwright já disponível no ambiente. Se necessário, defina `PLAYWRIGHT_MODULE` para o caminho dessa instalação. Os arquivos brutos podem ser consultados diretamente sem rodar novamente. Guarde as medições que desejar manter antes de usar a mesma pasta de saída.

```powershell
npm.cmd run check
npm.cmd run build
node scripts/check-performance.mjs optimized
node scripts/check-performance-quality.mjs
node scripts/qa-performance.mjs optimized all
node scripts/qa-performance.mjs profiles profiles
node scripts/qa-performance.mjs prime gpu
node scripts/qa-performance-lifecycle.mjs behavior
node scripts/qa-performance-lifecycle.mjs failures
node scripts/qa-performance-lifecycle.mjs lifecycle
node scripts/compare-performance.mjs optimized
node scripts/report-performance.mjs
```

Para reproduzir a referência histórica, use a versão guardada da 06 em uma cópia do projeto, mantenha os novos scripts de medição e execute `node scripts/check-performance.mjs before`, `node scripts/qa-performance.mjs before all` e `node scripts/qa-performance.mjs before gpu`. O parâmetro `STUDY_URL` permite indicar outra porta. O seletor de baseline na própria 07 é destinado à inspeção rápida. Os diretórios stage1, stage2 e stage3 são registros intermediários, preservados para comparação. Para repetir as suítes prévias, execute os scripts `check-{residence,materials,construction,genesis,formation,materialization,cinematic,environment,camera,art}.mjs` individualmente com Node e depois `node scripts/qa-art.mjs`.

## Arquivos e limites para a etapa seguinte

**Alterados** em `src/components/three/` — `ResidenceCanvas.tsx`, `ResidenceModel.tsx`, `ResidenceViewer.tsx`. Em `src/lib/three/` — `residence-formation.ts`. Em `scripts/` — `check-art.mjs`. A lista das diferenças de conteúdo em relação ao snapshot, incluindo relatórios de QA anteriores regenerados, está em [technical.json](../qa/performance-engineering/optimized/technical.json).

**Criados** em `src/lib/three/` — `residence-quality.ts` e `residence-selective-lines.ts`. Em `src/components/three/` — `ResidencePerformance.tsx`, `ResidenceDiagnostics.tsx`, `useResidenceVisibility.ts`, `performance.module.scss`. Em `scripts/` — `check-performance.mjs`, `check-performance-quality.mjs`, `qa-performance.mjs`, `qa-performance-lifecycle.mjs`, `compare-performance.mjs` e `report-performance.mjs`. Documentação neste arquivo, snapshot em `backups/architectural-genesis-07/` e evidências em [qa/performance-engineering](../qa/performance-engineering/).

A preparação separa as funções de qualidade e de linhas, o controle de visibilidade, a ligação com o renderer e o painel técnico. O catálogo da casa, a timeline, a coreografia e os presets continuam reutilizáveis. Antes de uma eventual integração, medir em GPU integrada e celulares por sessões longas, verificar a experiência sob rede limitada, avaliar o custo de preparação de cerca de quatro segundos e definir a apresentação de carregamento. Para múltiplos canvases simultâneos, isolar o gerenciador de carga atualmente compartilhado do Three. Manter o painel, os diagnósticos e as ferramentas de QA em desenvolvimento. A aprovação visual da direção e da câmera continua em aberto. Nenhuma alteração da etapa 08 foi iniciada.
