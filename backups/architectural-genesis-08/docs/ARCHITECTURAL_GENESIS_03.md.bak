# Architectural Genesis 03 — materialização

## Implementação e auditoria

Novo modo de desenvolvimento **Architectural Genesis — Materialização**, com timeline determinística de 13 segundos, na rota `/estudo-residencia/`. O sistema reutiliza 404 componentes, 138 meshes, 11 lotes instanciados, 62 lotes de linhas e os catálogos anteriores. Backup da etapa 02: `backups/architectural-genesis-03/`. Nenhum asset externo ou dependência foi adicionado.

| Material existente | Configuração auditada |
| --- | --- |
| Concreto | MeshStandardMaterial, roughness 1, metalness 0, bump 0,008, projeção UV 0,5 por unidade |
| Madeira | MeshStandardMaterial, roughness 0,85, metalness 0, bump 0,003, UV 0,4; variante horizontal no caminho e forro |
| Pedra | MeshStandardMaterial, roughness 0,9, bump 0,002, UV 0,32 |
| Alumínio grafite | Base `#303332`, roughness 0,48, metalness 0,72 |
| Vidro | MeshPhysicalMaterial, base `#f3f5ef`, roughness 0,075, transmission 0,94, IOR 1,5, espessura 0,025; transmissão física, sem animação de opacity |
| Concreto escuro / interiores | Variante de concreto `#65645f`; reboco `#59534c`, roughness 0,95 |

Os mapas existentes são albedo sRGB e mapas lineares de altura/rugosidade. Não há normal map nem AO map dedicado. Os materiais são originalmente compartilhados em oito variantes. A luz existente foi mantida: sol de intensidade 3 e cor `#ffe2b5`, hemisfério 0,65 e sombras de 2048 px; a resolução de transmissão do renderer continua em 0,5. Não há nova iluminação cinematográfica.

Foi corrigida a composição dos callbacks: a versão Formation substituía o `onBeforeCompile` original e perdia a projeção UV. Agora o callback do acabamento é executado primeiro, seguido da formação e da materialização, com a variante original incluída em `customProgramCacheKey`.

## Transição espacial e shaders

Uma única superfície recebe o material final. O shader mistura cor, roughness, metalness, intensidade do relevo e transmissão a partir de uma máscara espacial local. A geometria não é duplicada. O descarte de formação ocorre antes da materialização, portanto não aparecem materiais em fragmentos ainda não construídos.

O catálogo de formação é enriquecido com nome do material, início, duração e término da materialização. A máscara usa os mesmos limites e eixos locais, incluindo os atributos por instância existentes. O início é `max(5,6 s, início da construção + 1 s)` e a duração por componente é 2,4 s. A conclusão de todos os acabamentos ocorre antes de 12 s; o restante mantém a arquitetura final. Seek e retorno recalculam o estado diretamente.

Uniforms compartilhados: relógio da matéria, escolha original/experimental, tipo de fronteira, suavidade, diagnóstico da máscara, habilitação da matéria e cor neutra. Os valores mudam sem `needsUpdate` ou recompilação por quadro. O shader de profundidade continua usando o recorte de formação; a materialização não altera a geometria das sombras.

São comparáveis três fronteiras: precisa, suave (padrão) e microvariação com desvio espacial pequeno e determinístico. Não há emissão luminosa, partículas ou dissolução aleatória. O diagnóstico apresenta a máscara em escala de cinza.

## Materiais e recursos

O concreto experimental tem variação tonal de baixa amplitude e limite de rugosidade fosca. A madeira conserva a projeção UV existente, recebe leve redução de saturação e variação espacial discreta. O metal mantém o acabamento grafite. O vidro passa de superfície conceitual rugosa para a transmissão original, modulada pela máscara; MeshPhysicalMaterial é usado somente onde já existia. A escolha **Originais** desliga os refinamentos experimentais.

Texturas procedurais existentes, todas WebP 1024 × 1024:

| Arquivo em `public/textures/residence/` | Bytes |
| --- | ---: |
| concrete-color.webp | 46.806 |
| concrete-surface.webp | 97.022 |
| wood-color.webp | 11.850 |
| wood-surface.webp | 131.288 |
| stone-color.webp | 11.816 |
| stone-surface.webp | 52.602 |
| **Total** | **351.384** |

Não foram criadas texturas adicionais nem duplicados os arquivos de textura. Não há necessidade de download externo para avaliar esta etapa. Materiais temporários compartilham os mapas e são descartados ao sair; os materiais originais retornam por referência.

## Controles

Reprodução, pausa, reinício, seek, avanço/retrocesso, velocidades de 0,25× a 2×, intensidade e visibilidade de traços, construção progressiva, materialização progressiva, máscara isolada, acabamentos originais/experimentais, três fronteiras, suavidade e apresentação em tela cheia. Câmera livre e presets preservados. Movimento reduzido leva diretamente ao estado final ao reproduzir.

## Verificações e capturas

TypeScript e build executados sem erros. Permanecem os hints de `PCFSoftShadowMap` e o aviso de chunk maior que 500 kB. Executados os testes geométricos, Genesis 01, Formation 02 e `scripts/check-materialization.mjs`. Os testes verificam 404 componentes, endpoints inicial/final, progresso parcial, reversibilidade, preservação dos materiais e da geometria e retorno dos buffers ao estado correspondente ao tempo.

O teste no Chrome executou os 27 estados nas três perspectivas, comparação de acabamentos, duas reproduções completas com pixels finais idênticos, retrocesso, velocidade 2×, movimento reduzido, retorno da apresentação com Escape e os cinco modos anteriores. Não foram registrados erros JavaScript ou GLSL. As capturas e os recortes de concreto, madeira, vidro, esquadrias e fronteira foram inspecionados visualmente. A superfície neutra evolui por regiões para os acabamentos, sem malhas sobrepostas; os vidros continuam limitados pela ambientação interna simplificada. A inspeção de regressão identificou e corrigiu uma atualização da timeline durante seu descarte, que reativava linhas ao voltar ao modo sólido.

Capturas do novo modo: `qa/materialization/{presentation,front,three-quarter}-{0,10,25,40,50,60,75,90,100}.png`. Comparação de materiais: `existing-60.png`, `existing-100.png` e `return-solid.png`. Detalhes ampliados por recorte: `detail-concrete.png`, `detail-wood.png`, `detail-glass.png`, `detail-frames.png` e `detail-boundary.png`. Fronteiras: `boundary-0.png`, `boundary-1.png`, `boundary-2.png`; diagnóstico em `mask.png`. Resultados de máquina: `geometry.json` e `browser.json` na mesma pasta.

## Custo e limites

O sistema conserva as 200 geometrias e 414 materiais temporários da montagem Formation. Não há malhas adicionais para a transição, nem novos buffers por instância. O microbenchmark CPU Node registrou aproximadamente 0,38 ms por atualização; não representa FPS no dispositivo do usuário. A memória total de CPU/GPU não foi medida.

Os vidros transmissivos acrescentam passes e aumentam o custo de renderização em relação à maquete monocromática. Na amostra inicial do navegador: 438 draw calls no seek, 124 atualizações de buffer, zero novas compilações durante o seek e zero draw calls/updates em 500 ms pausados. Os números finais reproduzíveis constam de `browser.json`; são medições em Chrome headless.

Comparação com Formation 02: 319 → 438 draw calls no seek; buffers permanecem em 124. Foram criados 24 programas WebGL ao longo da sessão, incluindo os modos e variantes visitados. Não houve compilação durante o seek medido. Folhas de contato disponíveis em `qa/materialization/contact-presentation.png`, `contact-front.png` e `contact-three-quarter.png`.

O recorte continua sem tampas geométricas móveis. A composição frontal e a progressão localizada reduzem a exposição, mas ângulos livres ainda podem mostrar seções abertas durante a formação. Os interiores simplificados e as reflexões existentes limitam o realismo dos vidros. O relevo usa bump maps, sem deslocamento físico da superfície. A comparação com o modo sólido inclui diferenças de contexto: terreno, paisagismo e fundo ficam ocultos durante Genesis. Esta etapa não equivale a renderização fotorrealista final.

## Arquivos e acesso

Criados: `src/lib/three/residence-materialization.ts`, `scripts/check-materialization.mjs`, `scripts/qa-materialization.mjs`, este relatório, backup e artefatos em `qa/materialization/`.

Alterados: `src/lib/three/residence-formation.ts` e os componentes `ResidenceGenesis.tsx`, `ResidenceCanvas.tsx`, `ResidenceModel.tsx`, `ResidenceViewer.tsx`. Materiais originais, arquivos arquitetônicos e site institucional preservados, conforme testes de comparação dos snapshots.

Abra [http://127.0.0.1:4321/estudo-residencia/](http://127.0.0.1:4321/estudo-residencia/), clique em **Abrir cena 3D** e **Architectural Genesis — Materialização**. Para iniciar localmente: `npm.cmd run dev -- --host 127.0.0.1`.
