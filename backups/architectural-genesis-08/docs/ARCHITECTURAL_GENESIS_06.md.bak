# VÉRTICE · Architectural Genesis 06

## Direção artística em avaliação

[Abrir o estudo local](http://127.0.0.1:4321/estudo-residencia/) → **Abrir cena 3D** → **Architectural Genesis — Final Art Direction** → **Reproduzir**. Para comparar o último quadro, leve o progresso até 13 s. Se o servidor estiver parado, execute `npm run dev` em `Site-Vertice` e use o endereço indicado no terminal. O seletor experimental está disponível em desenvolvimento.

A hipótese inicial é **C · Cinematic Noir**, com câmera Monumental, 3/4 direita, movimento em 100% e vegetação baixa. A linha quente em L sob o balanço superior prolonga visualmente o desenho inicial. O contraste com as janelas concentra a atenção na entrada. A lateral direita ainda perde detalhe em telas escuras. Vale comparar B antes de aprovar a direção da Hero.

![A, B e C no enquadramento final](../qa/final-art-direction/contact-finals.png)

| Direção | O que observar | Limite atual |
|---|---|---|
| A · Architectural Realism | Céu de fim de tarde, madeira mais quente, gramado e luz rasante. A mais próxima da atmosfera da foto. | O jardim se repete e falta a moldura de árvores naturais da imagem. |
| B · Monumental Studio | Fundo mineral contínuo, sombra definida e terreno livre. A mais clara para avaliar a estrutura. | A entrada tem menor presença luminosa e a relação com o jardim desaparece. |
| C · Cinematic Noir | Carvão, concreto profundo, cortinas e luz no forro e nos degraus. Melhor continuidade entre desenho e casa acabada. | Perde parte da luz diurna da referência. A fachada precisa ser conferida em telas de baixo brilho. |

As três direções usam a mesma residência. Trocar a direção repõe as luzes e o jardim previstos para ela. Em **Materiais**, alterne entre a versão anterior e a refinada mantendo o ambiente. Para comparar todo o tratamento antigo, volte a **Camera Choreography**. Os painéis recolhíveis dão acesso à câmera e à luz. Há pausa, reinício, velocidade, navegação pelo tempo, vistas direita, esquerda e frontal e apresentação em tela cheia com saída por Esc.

## Diagnóstico e referências

Comparei a fotografia enviada e a [versão do projeto](../public/images/hero/residence-1672.webp) com a etapa 05. O PNG original da pasta Downloads não estava acessível. Na fotografia, o pórtico baixo e comprido enquadra a fachada. A sombra sob o balanço separa os dois níveis, os montantes finos deixam ver as cortinas e o caminho recebe a luz da casa. A vista 3/4 revela mais parede lateral do que a foto frontal. Mantive as proporções e usei a vista frontal para conferir essa diferença.

Na etapa 05, o horizonte cinza cortava a base, o piso claro competia com a porta e os panos de vidro tinham valores próximos aos dos fundos internos. A madeira tinha pouca variação entre peças, a pedra central se confundia com o concreto e os traços menores sumiam no fundo. A maior perda era a profundidade aparente entre o plano do pórtico, o ripado e a sala.

![Traços e quadro final, etapas 05 e 06](../qa/final-art-direction/contact-before-after.png)

A pesquisa orientou decisões de composição. [Norm Architects](https://normcph.com/) serviu de referência para luz suave e materiais naturais, especialmente Dynaudio Møntergade. Em [MIR](https://www.mir.no/), os projetos Tanum Countryhouse e Casa da Vida motivaram a comparação entre enquadramento pela paisagem e fundo contínuo. [Brick Visual](https://www.brickvisual.com/) orientou a leitura de planos no quadro final. [Lusion](https://lusion.co/) e o [estudo VanMoof da Resn no Awwwards](https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf#page=5) informaram a continuidade entre câmera, produto e movimento. A consulta ao Awwwards foi limitada aos resultados disponíveis, com acesso direto à página Lusion V3 bloqueado. Nenhuma fotografia de terceiros foi incorporada.

## O que mudou na cena

- **Concreto e pedra** — variação mineral em duas escalas, grão fino, rugosidade do concreto em torno de 0,77 e veio discreto na pedra. Os mapas de superfície existentes fornecem relevo e rugosidade. A cor mais escura conserva a diferença entre a face ao sol e o intradorso.
- **Madeira** — fibras verticais nas ripas, variação por instância, fundo mais escuro entre peças e projeção horizontal no plano ZX do caminho. As juntas físicas e os lotes instanciados foram mantidos.
- **Vidro** — rugosidade de 0,055 para 0,028, transmissão de 0,94 para 0,89 e espessura óptica de 0,025 para 0,035. IOR 1,5 e transmissão em meia resolução. A amostragem do ambiente pré-filtrado aproxima a mudança do reflexo com a posição e o ângulo de visão. A profundidade vem também de cinco planos recuados com luz indireta e sete faixas de cortina com pregas calculadas no shader. A ordenação foi inspecionada nas três vistas. Reflexos locais e interiores são aproximações.
- **Acabamentos** — dez perfis de luz integrados à cobertura, entrada, caixilhos e escada. Os elementos auxiliares estão em três lotes. Sem recortes ou chanfros no catálogo, pois alterariam o encontro com as linhas. Em aproximações, as esquadrias e as quinas ainda são simplificadas. Qualquer teste futuro de chanfro precisa gerar o contorno correspondente na mesma origem geométrica.
- **Fundo e terreno** — céu e piso compartilham a gradação atmosférica, com transição à distância, contato junto à base e luz refletida na entrada. O HDRI continua a contribuir para a iluminação. Não há panorama fotográfico no fundo, novos passes de pós-processamento ou fontes físicas adicionais.
- **Jardim** — comparação entre completo, sem árvores, baixo e minimalista. O completo interfere na silhueta em alguns ângulos. O baixo mantém a escala junto aos degraus. B abre sem plantas. B e C dispensam as pequenas lâminas de grama que produziam pontos brilhantes. No teste de geração com gramado, os quatro conjuntos produziram respectivamente 5.732, 3.873, 2.308 e zero instâncias. Abaixo de 600 px aplica-se a redução de densidade existente.
- **Narrativa** — os traços principais e secundários recebem ganhos distintos de 1,6 e 3,6 nas cores temporárias, sem compressão tonal adicional nas linhas. O fundo entra de 3,7 a 11,6 s, a profundidade interna acompanha a luz após 7,5 s e os perfis aquecem de 8,65 a 11,9 s. A formação e a materialização espaciais continuam reversíveis pelo mesmo relógio de 13 s.

### Luz e câmera

| Direção | Posição do sol | Cor | Sol × | Ambiente × | Rotação HDRI | Exposição × | Preenchimento |
|---|---|---|---:|---:|---:|---:|---:|
| A | −15, 8, 12 | #ffd39f | 1,13 | 0,78 | 105° | 1,06 | 0,72 |
| B | −13, 16, 7 | #ffedcf | 1,28 | 0,83 | 210° | 1,00 | 0,55 |
| C | −15, 11, 6 | #ffe0bc | 0,91 | 0,61 | 115° | 1,03 | 0,41 |

Os multiplicadores usam a base Golden Hour do quadro final, com sol 3,8, ambiente 0,9 e exposição 1,1. Uma direcional, uma hemisférica e duas pontuais internas de intensidade base 16, ACES Filmic e sombra PCF de 2.048 px com raio 4. A câmera usa o movimento da etapa 05 e preserva os três presets. As opções experimentais ficam isoladas dos controles anteriores.

## Duas revisões visuais

1. **V1 → V2.** Executei e capturei as três composições. A luz queimava a frente da laje, o acesso ficava avermelhado e a grama se dissolvia em bege perto da câmera. Restrigi o brilho à face inferior, corrigi o piso, afastei a transição do gramado, reduzi o contraste dos seixos e abri as sombras. A segunda captura mostrou melhor separação entre laje e forro, mas o vidro ainda parecia uma chapa rosada.
2. **V2 → V3.** Revisei os reflexos com paralaxe aproximada, recuei os planos internos, refinei o desenho de luz do teto e a leitura dos quatro degraus. Ajustei a fibra do caminho e a luz refletida no piso. Clareei o carvão atrás da lateral direita. Na nova execução, a cobertura se destacou e foi possível distinguir cortina, esquadria e interior. A conferência final levou à retirada das lâminas de grama em B e C.

[Comparar os ciclos](../qa/final-art-direction/contact-cycles.png) · [Isolar o efeito dos materiais](../qa/final-art-direction/contact-materials.png) · [Examinar detalhes](../qa/final-art-direction/contact-details.png) · [Comparar jardins](../qa/final-art-direction/contact-gardens.png)

## Recursos usados e proposta para aprovação

Os [seis WebP existentes](../public/textures/residence/manifest.json) têm 1.024 × 1.024 px. Albedo sRGB e superfície linear com altura em R e rugosidade em G. Os pares de arquivos pesam 46.806 + 97.022 bytes para concreto, 11.850 + 131.288 para madeira e 11.816 + 52.602 para pedra. Total de 351.384 bytes. O HDRI existente `public/environments/evening_museum_courtyard_1k.hdr`, de Grzegorz Wronkowski, tem 1.024 × 512 px e 1.489.825 bytes. **Zero bytes de novos recursos externos.**

**Proposta pendente de autorização.** Para cada candidato, experimentar três JPEG 1K (1.024 × 1.024), com albedo sRGB, normal OpenGL e rugosidade lineares. [A licença CC0 da Poly Haven permite uso comercial](https://polyhaven.com/license). Estimativa de 0,6 a 2,5 MB por conjunto de três mapas, sujeita à confirmação dos arquivos disponíveis. Sem AO ou altura adicional até demonstrar ganho. Nenhum desses arquivos foi baixado.

| Prioridade e fonte | Benefício e risco | Diretório proposto sob `public/textures/residence/art-06/` |
|---|---|---|
| 1 · [Dark Wood](https://polyhaven.com/a/dark_wood) | Veio fino e acetinado para as ripas. Reduzir o vermelho e conferir orientação vertical. | `dark_wood/` |
| 2 · [Rough Concrete](https://polyhaven.com/a/rough_concrete) | Poros minerais para planos extensos. Escurecer a base clara e atenuar a normal para evitar aspecto áspero. | `rough_concrete/` |

[Concrete](https://polyhaven.com/a/concrete) tem marcas de painéis e desgaste que podem competir com as juntas modeladas. [Wood Plank Wall](https://polyhaven.com/a/wood_plank_wall) já contém tábuas e fixações. Ambos ficam fora da proposta inicial. A comparação futura deve manter iluminação, câmera e instante idênticos.

## Verificações e custo

A base conferida tem **404 componentes, 14 grupos, 138 malhas sólidas, 11 lotes instanciados, 4.970 segmentos originais e 2.398 cinematográficos em 62 lotes**. O tratamento temporário encadeia os shaders de formação e materialização e conserva as geometrias, transformações e materiais originais. A saída do modo libera seus recursos.

Medições no Chrome em modo automatizado, em sequência, com a cena já aberta. As três colunas de desenho contam comandos WebGL em cada salto de tempo. Houve um quadro observado por intervalo nestas amostras. A coluna final de desenho inclui todos os passes desse quadro.

| Modo | 13 → 7,8 s | 7,8 → 8,3 s | 8,3 → 13 s | Heap JS em bytes | createProgram acumulado |
|---|---:|---:|---:|---:|---:|
| 05 | 462 | 465 | 476 | 62.353.249 | 67 |
| 06 C | 464 | 467 | 476 | 99.922.306 | 117 |
| 06 A | 464 | 467 | 480 | 74.979.656 | 119 |
| 06 B | 464 | 464 | 466 | 59.073.397 | 119 |

- O salto de 7,8 a 8,3 s gerou 124 atualizações de buffer por modo, e o salto final gerou 62. Não houve novos programas nos saltos medidos. Em repouso por 500 ms, não houve desenho, atualização de buffer ou criação de programa.
- A primeira abertura de C elevou a contagem acumulada de programas em 50. Isso indica custo de preparação na troca de modo. A contagem mede chamadas de criação, sem cronometrar compilação. O heap varia com cache, automação e coleta de lixo. Não permite atribuir a diferença inteira ao modo.
- A atualização isolada da direção artística em Node levou em média 0,0026 ms em 10 mil iterações. Exclui renderização, formação e custo da GPU. As três geometrias, quatro materiais e três lotes auxiliares tiveram dez liberações verificadas. Os dados estáticos contados de atributos, índices e matrizes somaram 2.528 bytes, excluindo estruturas do driver e texturas. Não foram medidos tempo de GPU, VRAM, FPS sustentado ou desempenho em aparelho físico.
- As nove suítes `node scripts/check-*.mjs` de residência, materiais, preparação construtiva, Genesis, Formation, Materialization, Cinematic, Environment e Camera passaram. A [verificação da etapa 06](../qa/final-art-direction/technical.json) também passou.
- `npm run check` verificou 75 arquivos, com zero erros, zero avisos e quatro sugestões de depreciação preexistentes de PCFSoftShadowMap. `npm run build` gerou duas páginas. O Vite alertou para blocos acima de 500 kB após minificação.
- O [registro do Chrome](../qa/final-art-direction/browser.json) inclui 83 capturas na execução principal, sem erros de JavaScript ou GLSL observados. Duas reproduções a 2× terminaram com imagens idênticas. O retorno a 3,25 s após avançar e voltar e o retorno à etapa 05 também coincidiram byte a byte com suas capturas iniciais. Testados pausa, movimento reduzido, tela cheia, luz interna, câmeras e abertura dos modos anteriores. Larguras de 360, 390, 768, 1.024 e 1.920 px sem transbordamento horizontal no navegador.
- Para repetir, execute `node scripts/check-art.mjs`. Com o servidor ativo e Chrome disponível, use `node scripts/qa-art.mjs` e depois `node scripts/contact-art.mjs`. A automação aceita `PLAYWRIGHT_MODULE` apontando para a instalação existente de Playwright e `STUDY_URL` para outra porta. A folha dos ciclos usa também as capturas históricas v1, v2 e v3.

## Arquivos e capturas

- Alterados em `src/components/three/` — `ResidenceCanvas.tsx`, `ResidenceModel.tsx` e `ResidenceViewer.tsx`.
- Criados — `src/components/three/ResidenceArtDirection.tsx`, `src/lib/three/residence-art.ts`, `src/lib/three/residence-art-shaders.ts` e `src/lib/three/residence-art-presets.ts`.
- Verificação e documentação — `scripts/check-art.mjs`, `scripts/qa-art.mjs`, `scripts/contact-art.mjs`, este relatório e [cópia de segurança da etapa 05](../backups/architectural-genesis-06/README.md), com manifesto SHA-256 de 29 arquivos.
- As suítes anteriores regravaram relatórios em `qa/` — `refinement/geometry-check.json`, `materials/material-check.json`, `construction/structure-check.json`, `genesis/geometry-check.json`, `formation/geometry.json`, `materialization/geometry.json`, `cinematic-rendering/technical.json`, `architectural-environment/technical.json` e `camera-choreography/technical.json`.
- [Pasta de evidências](../qa/final-art-direction/) — arquivos com prefixo `realism-`, `studio-` e `noir-`. [Direita, esquerda e frente](../qa/final-art-direction/contact-views.png) · [0%, 10%, 25%, 50%, 75%, 90% e 100%](../qa/final-art-direction/contact-timeline.png) · [Composições por largura](../qa/final-art-direction/contact-mobile.png).
- Tela cheia — [A](../qa/final-art-direction/realism-fullscreen.png) · [B](../qa/final-art-direction/studio-fullscreen.png) · [C](../qa/final-art-direction/noir-fullscreen.png).

O trabalho ficou restrito ao estudo. A Hero e o site institucional foram preservados. Não houve publicação, instalação de dependências ou escolha definitiva da direção.
