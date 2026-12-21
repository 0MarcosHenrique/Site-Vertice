# VÉRTICE · Refinamento do paisagismo da Hero

O trabalho concentrou-se nos dois canteiros que acompanham o acesso principal. A vista de apresentação usa a câmera monumental pela direita, a direção de arte noturna e a vegetação baixa da Hero aprovada. A escada, o piso, os materiais da residência, as luzes e a animação de 13 segundos usam a configuração anterior.

## Inspeção visual

[Abrir a prancha comparativa](../qa/landscape-refinement/comparacao.jpg). A coluna esquerda mostra a versão anterior e a direita mostra a refinada. As vistas usam a mesma exposição e as mesmas posições de câmera em cada par. As imagens da revelação foram capturadas durante a reprodução, aproximadamente 9,8 segundos após o início.

| Vista em resolução de captura | Antes | Depois |
| --- | --- | --- |
| Hero, três quartos direito | [Original](../qa/landscape-refinement/before/hero.png) | [Refinada](../qa/landscape-refinement/after/hero.png) |
| Fachada frontal | [Original](../qa/landscape-refinement/before/front.png) | [Refinada](../qa/landscape-refinement/after/front.png) |
| Três quartos esquerdo | [Original](../qa/landscape-refinement/before/left.png) | [Refinada](../qa/landscape-refinement/after/left.png) |
| Touceiras | [Original](../qa/landscape-refinement/before/grass.png) | [Refinada](../qa/landscape-refinement/after/grass.png) |
| Pedras e solo | [Original](../qa/landscape-refinement/before/stones.png) | [Refinada](../qa/landscape-refinement/after/stones.png) |
| Durante a construção | [Original](../qa/landscape-refinement/before/reveal.png) | [Refinada](../qa/landscape-refinement/after/reveal.png) |
| Mobile, 390 × 844 | [Original](../qa/landscape-refinement/before/mobile.png) | [Refinada](../qa/landscape-refinement/after/mobile.png) |

## Diagnóstico e intervenção

- **Gramíneas.** Cada touceira original repetia uma lâmina em 22 instâncias. As moitas baixas espalhavam pequenas folhas soltas acima da terra. O refinamento reutiliza essas instâncias como leques de duas ou três folhas enraizadas. As duas variantes têm larguras, curvaturas e quedas distintas. Uma dobra longitudinal muda a resposta à luz, a ponta afina e a base recebe uma cor mais escura. A rugosidade é 0,90.
- **Pedras.** O modelo anterior deformava um icosaedro, com faces triangulares visíveis mesmo da fachada. Os novos seixos usam seções horizontais assimétricas, ombros arredondados, topo inclinado e pequenas reentrâncias. Cada instância interpola em proporção própria entre a forma do seu lote e outra mais achatada. A posição, a inclinação e o enterramento variam. O material mineral tem rugosidade 0,96, granulação triplanar e veios discretos.
- **Solo.** O terreno já diferenciava acesso, gramado e canteiros. O refinamento acrescenta grãos, partículas e bordas irregulares aos canteiros. Uma máscara com canais separados escurece os pontos de contato das pedras e das plantas. A máscara considera as instâncias visíveis no perfil atual e a sombra acompanha a frente de revelação correspondente.
- **Animação e recursos.** As alterações usam o relógio, os lotes instanciados e os materiais de profundidade do ambiente existente. O posicionamento é determinístico. As malhas e os materiais são preparados na montagem. A máscara é recalculada quando a quantidade visível muda, e o descarte libera as texturas e restaura os atributos compartilhados.

## Recursos e peso

| Recurso | Origem e licença | Resolução | Custo |
| --- | --- | --- | --- |
| Folhas, rochas, variações de forma | Geometria procedural criada no projeto | Vetorial 3D | Incluída no JavaScript |
| Granulação de rocha e solo | Gerada no projeto | 256 × 256 RGBA | 256 KiB de dados base, mais mipmaps |
| Contato das pedras e plantas | Gerado a partir das posições no jardim | 128 × 160 RGBA | 80 KiB de dados base |
| Seis pôsteres responsivos | Capturas locais da própria cena | 1280, 1920, retrato, tablet, quadrado e ultralargo | 436.006 → 482.148 bytes somados |
| Iluminação de ambiente existente | Evening Museum Courtyard, Grzegorz Wronkowski / Poly Haven, CC0 1.0 | HDR de 1024 × 512 | 1.489.825 bytes já presentes |

As geometrias e máscaras novas são autorais do projeto e dispensam arquivos externos e licenças adicionais. Os mapas pequenos representam ruído e ocupação local dos canteiros. Cada viewport solicita a variante de pôster correspondente. A soma dos seis arquivos serve para contabilizar o pacote distribuído. [Crédito e licença do HDR](../public/environments/README.md)

## Medições

| Métrica | Antes | Depois |
| --- | ---: | ---: |
| Triângulos nos lotes visíveis do paisagismo, desktop | 24.074 | 69.142 |
| Lotes visíveis do paisagismo, incluindo terreno | 5 | 5 |
| Geometrias distintas ligadas ao ambiente | 5 | 8 |
| Materiais distintos ligados ao ambiente, incluindo profundidade | 6 | 7 |
| Draw calls na cena completa, quadro final | 293 | 293 |
| Intervalo entre quadros na animação em produção, p50 / p95 | 10,0 / 10,1 ms | 10,0 / 10,1 ms |
| Tempo entre início do carregamento da cena e estado pronto | 3,47 s | 4,65 s |
| Transferência observada na abertura da página completa | 2.088.350 bytes | 2.099.141 bytes |
| Quadros renderizados em 800 ms de repouso ao final | 0 | 0 |

A contagem de triângulos soma as instâncias habilitadas em 1440 × 900. As contagens de geometrias e materiais incluem os lotes anexados que o perfil manteve ocultos. O trecho de produção foi medido em 1366 × 768 com Chrome e Radeon RX 7600. A transferência cresceu 10.791 bytes, cerca de 0,52%. A página também carrega conteúdo institucional. O valor não representa um arquivo isolado de animação.

A medição anterior de produção é a da integração 08, no mesmo modelo de GPU e em uma revisão anterior do Chrome. Os tempos de carregamento são amostras locais individuais e variam com cache, compilação e atividade da máquina. O intervalo de quadros inclui a cadência do navegador. Ele não mede isoladamente o tempo de GPU. [Amostra anterior](../qa/hero-integration/performance.json) · [Amostra refinada](../qa/landscape-refinement/performance.json) · [Transferência por recurso](../qa/landscape-refinement/payload.json)

## Validação e limites

Passaram as 14 verificações de projeto e os 11 cenários de navegador. A checagem Astro/TypeScript encerrou com zero erros, zero avisos e duas indicações de API obsoleta no teste cinematográfico preexistente. O build gerou as duas páginas e o Vite sinalizou chunks maiores que 500 kB após a minificação. [TypeScript](../qa/landscape-refinement/typecheck.log) · [Build](../qa/landscape-refinement/build.log)

Os testes de navegador cobrem reprodução, pausa e retomada, pular a introdução, navegação mobile, movimento reduzido, ausência de JavaScript ou WebGL, perfis lite e balanced e recuperação de contexto. O teste do jardim verifica recuo no relógio, retorno ao quadro final, densidade compacta e remontagem determinística. [Resultados de navegador](../qa/landscape-refinement/lifecycle.json) · [Verificações do projeto](../qa/landscape-refinement/tests.json)

O mobile foi testado por emulação. A experiência em uma GPU integrada ou em um celular físico continua sem medição. Em aproximações extremas ainda se percebe a segmentação das folhas. A oclusão é uma aproximação localizada no terreno e a iluminação das folhas usa o material padrão de dupla face. A cena prioriza a distância de observação da Hero.

## Organização e reprodução

| Arquivo ou pasta | Entrega |
| --- | --- |
| `src/components/three/HeroScene.tsx` | Montagem e descarte do refinamento na Hero |
| `src/lib/three/landscape-refinement.ts` | Geometrias, materiais, distribuição, máscara de contato e restauração |
| `public/images/hero/genesis-*.webp` | Seis pôsteres regenerados para a apresentação final e o fallback estático |
| `scripts/qa-landscape.mjs` | Capturas pareadas, contagem de recursos e amostragem de quadros |
| `scripts/check-landscape.mjs` | Regressão de densidade, seek, reutilização da máscara, descarte e remontagem |
| `qa/landscape-refinement/` | Capturas, prancha, métricas, resultados e logs |
| `qa/hero-integration/scene-*.png` | Cinco capturas de origem usadas pelo gerador dos pôsteres |
| `backups/landscape-refinement/` | Componente anterior, seis pôsteres e cinco capturas originais |
| `docs/LANDSCAPE_REFINEMENT.md` | Relatório desta etapa |

Na pasta `Site-Vertice`, execute `npm run dev -- --host 127.0.0.1 --port 4321` e abra [a Hero local](http://127.0.0.1:4321/). Para inspecionar o build, use `npm run build` e `npm run preview -- --host 127.0.0.1 --port 4322`. [Abrir a prévia de produção](http://127.0.0.1:4322/)

Com Chrome e o Playwright de QA disponíveis, `node scripts/qa-landscape.mjs before` e `node scripts/qa-landscape.mjs after` repetem as vistas contra o servidor de desenvolvimento. A primeira execução também pode reproduzir a cena anterior desativando o refinamento apenas na página de teste. `PLAYWRIGHT_MODULE` aceita o caminho para a instalação local usada pelos demais testes. A regressão de dados roda com `node scripts/check-landscape.mjs`.
