# VÉRTICE — Architectural Genesis 01: linhas

## Escopo e diagnóstico

Implementado somente no estudo independente em `/estudo-residencia/`, em desenvolvimento. A residência aprovada, materiais, luz, paisagismo, Hero e páginas institucionais não foram alterados. A versão anterior dos quatro arquivos editados, além de `residence-geometry.ts` para referência, foi preservada em `backups/architectural-genesis-01/` como `.bak`.

O modelo existente fornece 14 grupos, 4.970 segmentos únicos com IDs e vínculo aos componentes, 62 lotes `LineSegments` e um método para alterar o ponto final de um segmento. O modo wireframe técnico exibia simultaneamente muitas arestas de ripados (3.086 apenas no grupo 12), reduzindo a leitura dos volumes.

## Organização visual e desenho

| Categoria | Critério arquitetônico | Segmentos | Visíveis na composição final |
| --- | --- | ---: | ---: |
| Primária | Fundação, estrutura, pilares, lajes, cobertura e balanços | 275 | 275 |
| Secundária | Paredes, esquadrias, vidros e acesso | 1.405 | 1.405 |
| Detalhe | Ripados, revestimentos e acabamentos | 3.290 | 718 |
| **Total** | | **4.970** | **2.398** |

Na representação cinematográfica, 2.572 linhas do grupo de ripados são omitidas por amostragem determinística de 1 em 6. Os dados originais permanecem intactos e a representação técnica mostra os 4.970 segmentos. A classificação usa a função dos grupos e dos componentes arquitetônicos: escadas e caminho são secundários, ripados são detalhes. Cores e filtragem são configuradas em `src/lib/three/residence-genesis.ts`: fundo `#111210`, marfim `#e1ded5`, mineral `#626862` e detalhe `#353c36`.

Cada segmento conserva início e fim originais. A cada instante `t`, apenas seu ponto final no `BufferAttribute` é atualizado para `início + (fim − início) × progresso(t)`. As linhas continuam nos mesmos grupos e transformações da residência, inclusive ao orbitar a câmera. A montagem reutiliza os **62 lotes** anteriores; não cria meshes ou tweens por segmento. Um material de cor por vértice é usado no modo cinematográfico e descartado ao sair. O modo técnico mantém seu material original.

## Timeline e controles

Uma única timeline GSAP de **5 segundos** controla um relógio global. A função de cada segmento é determinística, então seek, retorno, reinício e repetição produzem os mesmos buffers. Os grupos se sobrepõem: base a partir de 0,55 s; estrutura inferior, pilares e lajes entre 0,8 e 1,35 s; estrutura superior e cobertura a partir de 1,7 e 2,05 s; paredes a partir de 2,5 s; esquadrias e vidros a partir de 3,1 s; revestimentos e acabamentos a partir de 3,85 s. Os 0,5 s iniciais ficam vazios. Cada grupo tem início, duração e intensidade configuráveis; a intensidade visual combina grupo e categoria. A ordem dentro do grupo segue altura, posição horizontal e ID original.

O painel de desenvolvimento oferece reproduzir, pausar, reiniciar, avançar e retroceder 0,5 s, scrub, velocidade de 0,25× a 2×, relógio, categorias e alternância cinematográfica/técnica. A câmera de apresentação é restaurada ao entrar; OrbitControls e demais vistas continuam disponíveis. Os controles técnicos de etapas e isolamento são ignorados enquanto Genesis está ativo para não alterar a timeline. Com `prefers-reduced-motion: reduce`, reproduzir vai diretamente ao estado final; o scrub continua disponível.

## Verificação

- `npm.cmd run check`: 0 erros; dois avisos informativos preexistentes sobre `PCFSoftShadowMap`.
- `npm.cmd run build`: concluído; aviso preexistente de chunk maior que 500 kB.
- `node scripts/check-construction.mjs`: 14 grupos, 4.970 segmentos, 62 lotes, desvio máximo de alinhamento de `4,31 × 10⁻⁷` unidade; hashes da arquitetura, materiais, luz e site conferidos.
- `node scripts/check-genesis.mjs`: estados de 0, 25, 50, 75 e 100%, endpoints com erro máximo de `4,20 × 10⁻⁷` unidade, volta e reinício determinísticos, modo técnico completo e descarte verificado. Média de atualização CPU no processo Node de teste: **0,25 ms** para os 62 lotes em 300 atualizações. Não é medição de FPS no dispositivo do usuário.
- `scripts/qa-genesis.mjs` no Chrome headless: cinco capturas, playback/pause, seek, velocidade, representações, movimento reduzido, 360–1440 px sem overflow, modos anteriores, dois ciclos completos com pixels finais idênticos, controles ausentes no build de produção e nenhum erro de console. Instrumentação WebGL durante uma busca temporal: **62 draw calls**, **62 atualizações de buffer** e **119.280 bytes** enviados. Em 500 ms pausados: **0 draw calls** e **0 uploads**. Amostra de reprodução de 2,06 s: 12.090 draw calls e 12.028 atualizações de buffer, em ambiente headless; não equivale a uma garantia de fluidez em mobile.

Buffers de posição dinâmicos: **119.280 bytes** (aproximadamente 116,5 KiB); cores estáticas adicionadas: outros **119.280 bytes**. Os valores enviados em cada quadro ativo dependem do driver WebGL. Não há loop de renderização durante a pausa.

### Capturas

- [0%](../qa/genesis/lines-000.png)
- [25%](../qa/genesis/lines-025.png)
- [50%](../qa/genesis/lines-050.png)
- [75%](../qa/genesis/lines-075.png)
- [100%](../qa/genesis/lines-100.png)
- [Representação técnica](../qa/genesis/lines-technical.png)

Relatórios de máquina: `qa/genesis/geometry-check.json` e `qa/genesis/browser-check.json`. A gravação opcional não foi gerada porque o executável FFmpeg exigido pelo Playwright não está instalado neste ambiente; nenhuma dependência foi adicionada.

## Arquivos

Criados: `src/lib/three/residence-genesis.ts`, `src/components/three/ResidenceGenesis.tsx`, `scripts/check-genesis.mjs`, `scripts/qa-genesis.mjs`, este relatório, as capturas e relatórios em `qa/genesis/` e os backups em `backups/architectural-genesis-01/`.

Modificados: `src/components/three/ResidenceModel.tsx`, `ResidenceCanvas.tsx`, `ResidenceViewer.tsx` e `residence.module.scss`.

## Limites e acesso

O traço WebGL usa espessura de 1 pixel, pois `LineBasicMaterial` não oferece espessura portátil em todas as plataformas. Linhas internas podem ser vistas através da fachada, como no modo técnico; uma curadoria de oclusão e câmera fica para etapa posterior. A reconstrução continua conceitual nas partes não documentadas da fotografia. Os grupos de terreno e paisagismo não têm segmentos próprios no catálogo da residência; o paisagismo permanece separado no modo sólido.

Com o servidor de desenvolvimento em execução: [http://127.0.0.1:4321/estudo-residencia/](http://127.0.0.1:4321/estudo-residencia/). Clique em **Abrir cena 3D** e **Architectural Genesis — Linhas**. Para reiniciar o servidor: `npm.cmd run dev -- --host 127.0.0.1`. O modo Genesis é intencionalmente exclusivo do ambiente de desenvolvimento.
