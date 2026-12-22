# Estudo 3D público

A rota `/estudo-residencia/` apresenta a residência com interface escura e botões arredondados, contorno dourado e brilho no hover e no foco. A interação usa transições CSS de 350 ms. A logo permanece estática e o retorno ao site está no cabeçalho.

## Controles e recursos

Os controles públicos são restaurar vista, aproximar e afastar. Arraste e pinça utilizam OrbitControls. A região da cena aceita Home e as teclas de mais e menos quando recebe foco. A câmera reage diretamente às ações e não possui animação automática.

A implementação reutiliza ResidenceModel, ResidenceSetting, ResidenceEnvironment, ResidenceContext, o ajuste de enquadramento e a configuração de iluminação do modo sólido existente. O DPR máximo é 1,5 no desktop e 1,25 em telas estreitas. A cena renderiza sob demanda e suspende atualizações quando oculta.

O visitante inicia o carregamento pelo botão. O estado de espera tem limite de 25 segundos. Erro, indisponibilidade de WebGL e perda de contexto retornam à prévia, com opção de tentar novamente. Sem JavaScript, a prévia e o retorno ao site continuam disponíveis, com instrução textual.

## Ferramenta técnica

No servidor de desenvolvimento, abra `/estudo-residencia/?tecnico=1`. O componente ResidenceViewer original mantém modos, inspeção, Genesis e suas opções. Os 15 scripts `qa-*.mjs` que utilizavam a rota técnica foram apontados para esse parâmetro. O teste de construção também aguarda a importação da ferramenta antes de contar controles.

Em produção, o parâmetro é ignorado. A importação da ferramenta está condicionada a `import.meta.env.DEV`. O build foi inspecionado e não contém ResidenceViewer nem os rótulos de Performance Engineering e inspeção técnica. A rota pública e o link do Processo mantêm o destino original.

## Verificações e medições

- Antes, a interface de desenvolvimento exibia 19 botões no estado inicial. Após abrir a experiência pública, há três botões de controle.
- Antes de abrir, há zero canvas. Após carregar, há um canvas. Não foram observados desenhos adicionais durante 600 ms em repouso.
- Testados Chrome em 1440 × 900, 390 × 844 e paisagem 844 × 390, com zoom, arraste, foco, Enter, redimensionamento e retorno ao site.
- Validados gesto de pinça por emulação de toque, movimento reduzido, falta de WebGL, bloqueio de texturas, nova tentativa e recuperação após perda de contexto.
- A verificação técnica existente passou com os 14 grupos, modos sólido/wireframe/combinado, isolamento, restauração e larguras de 360, 390, 768 e 1440 px.
- Check e build passaram. Capturas e relatórios estão em `qa/public-viewer/`.

Não foi medido FPS nem uso de GPU em aparelhos físicos. Os testes de toque e mobile são emulados. Em paisagem de pouca altura, a página usa rolagem vertical para manter os controles acessíveis.

## Arquivos

Alterada `src/pages/estudo-residencia.astro`. Criados `ResidenceStudy.tsx`, `PublicResidenceCanvas.tsx` e `public-study.module.scss` em `src/components/three/`.

Ajustados os destinos técnicos nos scripts de QA de art, camera, cinematic, construction, environment, formation, genesis, hero, hero-performance, materialization, materials, performance-lifecycle, performance, residence e states. O componente e o canvas técnicos originais foram preservados.
