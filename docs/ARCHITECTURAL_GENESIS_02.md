# Architectural Genesis 02 — formação

## Implementação

O modo **Architectural Genesis — Construção**, exclusivo do desenvolvimento em `/estudo-residencia/`, usa a residência existente: 404 componentes, 14 grupos, 138 meshes (incluindo 11 lotes instanciados) e os mesmos 4.970 segmentos originais. A seleção cinematográfica continua com 2.398 segmentos em 62 lotes. A etapa Linhas permanece disponível.

A cópia anterior dos arquivos envolvidos está em `backups/architectural-genesis-02/*.bak`. Não foram instaladas dependências. Os testes de preservação comparam os arquivos da arquitetura, materiais, iluminação e site com os snapshots anteriores.

## Revelação espacial

Foi escolhido descarte de fragmentos por posição local, acrescentado aos shaders dos materiais Three.js via `onBeforeCompile`. Um único uniform de tempo alimenta todos os materiais. Cada componente deriva seu ID, grupo e segmentos do catálogo existente, com início do desenho, início e duração da superfície, limite mínimo/máximo e eixo de revelação. O estado é calculado por `formationProgress`, sem depender da ordem dos eventos.

Pilares, paredes, vidros e revestimentos crescem verticalmente. Vigas, lajes, bases, cobertura e peças de acesso usam o eixo predominante. Esquadrias acompanham o eixo mais longo de cada peça. Nenhuma posição, escala ou dimensão final é animada: apenas fragmentos ainda não construídos são descartados.

Os ripados continuam em 11 lotes instanciados. Atributos estáticos por instância guardam início, duração, limites e direção; não há conversão para centenas de meshes. Os materiais experimentais são criados uma vez ao entrar no modo e liberados ao sair. Os materiais originais são restaurados por referência. Texturas são compartilhadas com os materiais atuais, sem duplicar seus arquivos.

O mesmo teste espacial é aplicado ao `MeshDepthMaterial` usado pela luz direcional, para que as partes descartadas não gerem sombras completas. Não foi necessário trocar renderer ou instalar biblioteca de shaders.

## Sincronização e oclusão

A timeline GSAP dura dez segundos. A linha mantém o desenho individual da etapa 01, com tempo expandido em 1,65× a partir de 0,5 s. A superfície começa normalmente 0,38 s depois do primeiro segmento de seu componente, ainda durante o desenho de outras arestas. A viga inferior espera até 3,2 s, dando tempo para os apoios aparecerem. A conclusão volumétrica ocorre perto de 9 s, seguida pela permanência do estado final.

Cada segmento desaparece por **alpha por vértice**, ao longo de 0,5 s depois da conclusão dos seus componentes proprietários. A primeira inspeção encontrou traços pretos residuais quando apenas a cor era reduzida; esse comportamento foi corrigido. O modo Construção usa depth testing nas linhas, sem escrita de profundidade, e as superfícies opacas ocultam os traços posteriores. O material monocromático tem deslocamento de profundidade para reduzir conflitos coplanares. O modo técnico original continua independente.

As primeiras linhas começam perto de 0,58 s. A base já inicia sua revelação por volta de 1 s. A intensidade das linhas pode ser ajustada até 1,5, ou desligada. O fundo escuro, as categorias e a seleção de detalhes da etapa anterior são preservados.

## Controles

Reproduzir, pausar, reiniciar, avançar e retroceder 0,5 s, scrub de 0–10 s, velocidades de 0,25× a 2×, tempo atual, grupo em construção, escolha monocromática/materiais atuais, intensidade e visibilidade das linhas. Os presets de câmera e OrbitControls continuam disponíveis. O modo de apresentação ocupa a janela e oferece botão de retorno e tecla Escape. A inspeção técnica de grupos não interfere na timeline. Com movimento reduzido, Reproduzir vai diretamente ao estado final; scrub manual permanece disponível.

## Validação e inspeção visual

- `npm.cmd run check`: sem erros; permanecem os dois hints anteriores sobre `PCFSoftShadowMap`.
- `npm.cmd run build`: concluído; permanece o aviso de chunk maior que 500 kB.
- `node scripts/check-construction.mjs`: catálogo, alinhamento, materiais e hashes institucionais preservados.
- `node scripts/check-genesis.mjs`: desenho original, contagens e reversibilidade preservados.
- `node scripts/check-formation.mjs`: 404 IDs únicos ligados aos segmentos, estados iniciais vazios, 404 peças completas no final, reversibilidade, geometria e transformações inalteradas, materiais restaurados e atributos removidos no descarte.
- `scripts/qa-formation.mjs`: 27 capturas (nove tempos em três vistas), materiais atuais, duas reproduções completas com pixels finais idênticos, seek reverso, velocidade 2×, movimento reduzido, Escape na apresentação e retorno aos modos anteriores. Nenhum erro de JavaScript ou compilação GLSL foi registrado. Layouts de 390 e 768 px sem overflow horizontal.

As capturas foram inspecionadas visualmente, incluindo folhas de contato das três perspectivas. O estado zero está vazio; base e pilares precedem a estrutura superior; há coexistência de superfícies parciais e linhas em crescimento; a fachada final está íntegra e os traços desaparecem. O teste também inclui o retorno a Linhas com cena vazia, confirmando que sólidos não permanecem visíveis indevidamente.

## Métricas disponíveis

| Medida | Etapa Linhas | Construção |
| --- | ---: | ---: |
| Lotes de linhas | 62 | 62 |
| Lotes instanciados sólidos | ocultos | 11 |
| Draw calls observados em um seek | 62 | 319 |
| Atualizações de buffer no mesmo seek | 62 | 124 |
| Draw calls em 500 ms pausados | 0 | 0 |
| Atualizações de buffer pausadas | 0 | 0 |

A construção reutiliza 200 geometrias da residência (138 sólidas e 62 linhas), sem adicionar peças arquitetônicas. Cria 414 objetos de material temporários: versões monocromática, acabamento existente e profundidade por mesh/lote. Eles usam programas compartilhados por variante de shader; não são 414 programas GLSL. O contador WebGL registrou 45 criações de programa ao longo da sessão, incluindo abertura do modo sólido, mudança de materiais e demais variantes, não apenas o quadro de construção.

O microbenchmark Node registrou aproximadamente 0,35 ms por atualização CPU em 300 amostras. Cores RGBA das linhas ocupam 159.040 bytes; os parâmetros dos 277 elementos instanciados somam 5.540 bytes. O heap total e a memória da GPU não foram medidos. Os valores do Chrome headless não garantem desempenho em computadores reais ou celulares.

Os buffers só são atualizados durante alterações da timeline ou dos controles. Ao sair, os atributos GPU experimentais são liberados antes de serem removidos; a geometria CPU original permanece e seus buffers são reenviados sob demanda no modo seguinte.

## Capturas e arquivos

Capturas: `qa/formation/{presentation,front,three-quarter}-{0,10,25,40,50,60,75,90,100}.png`. Materiais atuais: `existing-60.png` e `existing-100.png`. Retorno dos modos: `return-solid.png`, `return-wireframe.png`, `return-combined.png` e `return-genesis.png`.

Folhas de contato: [apresentação](../qa/formation/contact-presentation.png), [frontal](../qa/formation/contact-front.png), [três quartos](../qa/formation/contact-three-quarter.png). Relatórios numéricos: `qa/formation/geometry.json` e `qa/formation/browser.json`.

Criados: `src/lib/three/residence-formation.ts`, `scripts/check-formation.mjs`, `scripts/qa-formation.mjs`, este relatório, backups e artefatos QA.

Modificados: `ResidenceGenesis.tsx`, `ResidenceCanvas.tsx`, `ResidenceModel.tsx`, `ResidenceViewer.tsx`, `residence.module.scss` em `src/components/three/`, e `src/lib/three/residence-genesis.ts` para liberação dos atributos GPU.

## Limitações explícitas

O recorte por fragmento não cria tampas geométricas na seção móvel. Cortes temporários podem expor a espessura ou o interior de peças em ângulos livres; esse acabamento ainda não equivale a um corte arquitetônico fechado. A vista monocromática trata os vidros como peças opacas de maquete. No modo de materiais atuais, os vidros conservam o comportamento de transparência e profundidade original, portanto sua oclusão difere das paredes opacas. O cenário e paisagismo ficam ocultos durante a construção, preservados no modo sólido. A animação é um estudo visual, não uma simulação de sequência executiva estrutural.

## Acesso

Abra [http://127.0.0.1:4321/estudo-residencia/](http://127.0.0.1:4321/estudo-residencia/), clique em **Abrir cena 3D** e **Architectural Genesis — Construção**. Use Reproduzir ou o controle de progresso. O servidor pode ser iniciado com `npm.cmd run dev -- --host 127.0.0.1`. Nenhuma integração com Hero ou materialização definitiva foi feita nesta etapa.
