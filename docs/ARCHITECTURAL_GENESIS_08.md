# VÉRTICE · Architectural Genesis 08

## Do traço à arquitetura

A residência ocupa a primeira tela de `/`. O cabeçalho institucional continua disponível sobre a cena, com fundo escurecido no topo e sólido na leitura das seções. A página conserva um H1 acessível, a descrição da residência e o único controle da abertura, **Pular animação**. O painel técnico permanece em `/estudo-residencia/` durante o desenvolvimento. Nenhuma publicação foi realizada.

![Estrutura, volumes, materiais e luz](../qa/hero-integration/preview.png)

## 1. Integração e preservação

Consultei o relatório de preparação da residência e a série 01, 02, 03, 04A, 04B, 05, 06 e 07. A abertura anterior usava duas imagens, uma máscara e uma timeline própria. A etapa 08 retira essa sequência e liga o HTML do Astro ao controlador de construção existente. O código público importa seletivamente os componentes de cena. A página pode ser usada antes da importação de React e Three.js.

- A mesma residência procedural contém 404 partes em 14 grupos, com 4.970 segmentos catalogados e 2.398 na representação cinematográfica. `ResidenceModel` ativa o caminho otimizado da etapa 07. As instâncias e as linhas usam os dados e transformações originais.
- `ResidenceGenesis` controla um único relógio GSAP. `createFormationRenderer`, o processamento seletivo de linhas e os materiais da etapa 03 sincronizam o desenho e o avanço das superfícies. `ResidenceCinematic`, `ResidenceArchitecturalEnvironment` e `ResidenceArtDirection` leem esse tempo.
- O cálculo da câmera vem de `createCameraChoreography`. A Hero aplica a projeção diretamente, sem carregar os controles de órbita, a interface de inspeção ou a sonda de câmera do laboratório.
- A lógica de contexto, o aquecimento, a resolução adaptativa e o cache das sombras passaram a ser compartilhados. Os contadores e as consultas de tempo de GPU continuam no laboratório. A Hero usa o HDRI existente. Dispensa gerar antes dele um segundo ambiente temporário, pois o pôster cobre a preparação e falhas de carregamento.
- O componente do cabeçalho, as páginas, o logotipo, os dados, as seções Estúdio, Projetos, Especialidades, Processo e Contato, a arquitetura, os materiais e os presets originais foram preservados. O comparador verifica os arquivos e as regras institucionais fora da abertura. A seção Estúdio mantém inclusive os espaços de mídia provisórios.

## 2. Direção provisória e enquadramento

A comparação visual partiu de [A, B e C na etapa 06](../qa/final-art-direction/contact-finals.png). A luz de Architectural Realism destaca a vegetação e aproxima a cena da referência de fim de tarde. Monumental Studio evidencia as lajes e o desenho das sombras contra o plano neutro. Cinematic Noir dá continuidade ao fundo do desenho e do cabeçalho, com o interior quente delimitando o vidro e os ripados. O custo visual é menor separação das faces escuras em monitores de baixo contraste.

A primeira versão usa **Cinematic Noir, Monumental, três quartos à direita**, intensidade 1, jardim baixo sem gramado e luz do preset, com HDRI de 1K, ACES e sombras PCF. Essa decisão permanece aberta à avaliação das etapas 06 e 07. [O ângulo esquerdo](../qa/hero-integration/left.png) dá maior peso ao volume ripado e à parede lateral. A direita mostra melhor a ala recuada e o acesso.

O envelope da câmera considera os cantos reais da casa e o acesso. Em paisagem, zoom 1,03 e deslocamento vertical 4,5% protegem o cabeçalho. Em retrato, a câmera aproxima-se, ganha altura, aponta para o alvo do modelo e compensa o campo de visão pelo zoom. O caminho passa a atravessar o primeiro plano. As duas alas continuam visíveis. A composição móvel mantém céu livre acima da cobertura. Em ultrawide sobra mais fundo lateral para conservar a altura da casa. O final do caminho pode sair do quadro em paisagem.

A abertura reserva 100dvh com alternativa de 100vh. Um movimento vertical de até 12% na saída acompanha a rolagem nos navegadores compatíveis com animações CSS vinculadas à visibilidade. Não há pin, bloqueio de gestos ou extensão artificial da página. Com movimento reduzido, a conexão ao plano claro do Estúdio é direta.

## 3. Reprodução e carregamento

1. O HTML inicial contém `picture`, dimensões explícitas e prioridade alta. A classe de estado está em `data-state` na seção. Sem JavaScript, permanecem a imagem e os links.
2. Em `poster`, o observador aguarda visibilidade. Em `loading`, a aplicação avalia economia de dados, movimento reduzido e WebGL 2. O perfil gráfico combina memória, concorrência disponível, entrada por toque e pixels. O código 3D chega por importação dinâmica. O carregador usa os seis mapas e o HDRI locais e aproveita o cache HTTP do navegador.
3. `ready` ocorre após preparar o ambiente, compilar os programas e executar o quadro de aquecimento para profundidade e transmissão. Em `playing`, o pôster permanece até surgirem os primeiros traços, aproximadamente 0,6 s. A construção real avança por fundação, estrutura, vedações, esquadrias, materiais, terreno e luz até 13 s. A troca inicial para as linhas é um corte intencional.
4. Em `paused`, o controlador fica suspenso e o Canvas usa `never`. A pausa inclui a saída para outra seção, a faixa coberta pelo cabeçalho nas âncoras, o menu aberto e a aba oculta. Ao voltar, o relógio retoma. Em `complete`, a cena fica sob demanda, inclusive para redimensionamento. Uma volta pelo scroll não reinicia a obra.
5. Pular durante o carregamento deixa o pôster final. Durante a reprodução, posiciona o controlador no fim. A preferência por movimento reduzido mostra o pôster diretamente. Economia de dados, falha de WebGL, falha de recursos ou limite de 45 s mantêm a página com imagem estática. A perda de contexto durante a cena leva a `error` e a uma tentativa de remontagem no último tempo informado. Uma segunda perda leva a `fallback`. Na saída da página, os ouvintes, o observador, a raiz React e os recursos dos componentes são descartados, preservando a navegação pelo cache de histórico.

## 4. Orçamento gráfico e imagens

| Perfil | DPR mínimo a máximo | Sombra | Transmissão | Densidade relativa |
|---|---:|---:|---:|---:|
| Ultra | 1 a 1,50 | 2048 | 0,50 | 100% |
| High | 0,90 a 1,25 | 1536 | 0,45 | 90% |
| Balanced | 0,75 a 1 | 1024 | 0,35 | 70% |
| Lite | 0,60 a 0,85 | 512 | 0,25 | 45% |
| Static Fallback | imagem | — | — | — |

A adaptação de DPR ocorre durante a reprodução. A sombra solar é reutilizada a partir de 12 s. Os perfis reduzem o custo de renderização e mantêm o mesmo conjunto de texturas. Só o caminho estático inicial evita todo o download 3D.

| Recurso em `public/` | Função | Entrega | Bytes em disco |
|---|---|---|---:|
| images/hero/genesis-portrait.webp · 828 × 1792 | Retrato | LCP e contingência | 53.076 |
| images/hero/genesis-tablet.webp · 1152 × 1536 | Tablet | LCP e contingência | 71.924 |
| images/hero/genesis-square.webp · 1440 × 1280 | Janela quase quadrada | LCP e contingência | 87.324 |
| images/hero/genesis-1280.webp · 1280 × 720 | Paisagem | LCP e contingência | 45.506 |
| images/hero/genesis-1920.webp · 1920 × 1080 | Paisagem | LCP e contingência | 86.736 |
| images/hero/genesis-wide.webp · 2580 × 1080 | Ultrawide | LCP e contingência | 91.440 |
| environments/evening_museum_courtyard_1k.hdr | Reflexos | Com a cena | 1.489.825 |
| textures/residence/*.webp | Seis mapas PBR | Com a cena | 351.384 |

O navegador escolhe um pôster por enquadramento. Os originais da foto e do wireframe foram mantidos. A foto também serve ao estudo e aos metadados. Os inventários `assets-before.md` e `assets-after.md` cobrem imagens em public. A contagem automática de referências desse inventário não lê o Astro fora de public. As requisições efetivas estão em [payload.json](../qa/hero-integration/payload.json).

## 5. Medições locais

Chrome 159.0.8154.108 em segundo plano, Windows, AMD Radeon RX 7600, 1366 × 768, DPR 1, Ultra, Noir. Um contexto limpo por rota. A comparação de desenvolvimento usa a apresentação em tela cheia do laboratório. A coluna de produção usa o build servido com Astro Preview.

| Medida | Hero em produção local | Hero em desenvolvimento | Laboratório em desenvolvimento |
|---|---:|---:|---:|
| Transferência total observada | 2,088 MB | 16,405 MB | 27,631 MB |
| Da solicitação 3D até pronto | 3.469 ms | 920 ms | 987 ms |
| Da navegação até pronto | 3.943 ms | 1.072 ms | 1.332 ms |
| Intervalo de quadro mediano / p95 | 10 / 10,1 ms | 10 / 10,1 ms | 10 / 10,1 ms |
| Chamadas WebGL médias / pico | 235,3 / 433 | 235,4 / 433 | 235,2 / 432 |
| Chamadas no quadro final | 293 | 293 | 293 |
| Programas no início e fim | 54 / 54 | 54 / 54 | 57 / 57 |
| Pico de heap JS observado | 43,69 MB | 60,37 MB | 95,79 MB |
| Quadros adicionais em repouso por 800 ms | 0 | 0 | 0 |

No teste final o pôster foi o candidato de LCP em 476 ms, a animação começou em 3.946,5 ms e durou 13.002,4 ms. A soma dos deslocamentos sem interação foi zero na página inicial. A medição inicial, preservada em `initial-profile/`, registrou 4.047,2 ms até o início. As duas execuções incluem a preparação de gráficos. A primeira cena medida em cada sequência foi a de produção. Cache de shaders do driver, compressão do servidor e ordem dos testes podem influenciar as diferenças. O material do laboratório é servido com módulos de desenvolvimento e requer abertura manual.

**Quanto pesa.** Os registros de navegação e recursos somaram 2.088.350 bytes transferidos, com 2.081.750 bytes de conteúdo codificado e 3.237.959 bytes decodificados. Em bytes codificados, os módulos carregados com a cena somam 336.870, o HDRI 1.268.566 e os seis mapas 351.384. Esses recursos adicionais correspondem a 1,957 MB. O restante inclui o pôster, o HTML, o CSS e os scripts iniciais, inclusive GSAP compartilhado. O servidor local comprimiu também o HDRI. As simulações gzip e Brotli em `payload.json` comprimem somente os arquivos de texto e, por isso, produzem outros totais. A hospedagem pode entregar um peso diferente.

A instrumentação agrupa chamadas de desenho WebGL pelos tempos de requestAnimationFrame, incluindo as passagens de sombra e transmissão. O intervalo entre quadros é diferente do tempo interno da GPU. O contador de programas permaneceu estável após o aquecimento. O heap JS não inclui toda a memória de vídeo. A etapa testou descarte de recursos, pausas e remontagem, sem ensaio prolongado de vazamento. LCP e deslocamentos são observações locais. Não foi coletado INP de campo. A movimentação dos painéis na apresentação do estudo altera sua soma de deslocamentos e impede uma comparação direta com a página pública.

## 6. Revisão visual e técnica

[Índice de medições](../qa/hero-integration/performance.json) · [Testes de navegação](../qa/hero-integration/lifecycle.json) · [Escopo verificado](../qa/hero-integration/scope.json) · [Regressão](../qa/hero-integration/regression.json)

As oito séries em `qa/hero-integration/` contêm `poster.png`, `lines.png`, `structure.png`, `volumes.png`, `materials.png`, `final.png`, `studio.png` e uma prancha `overview.png`. O teste reteve o HDRI até fotografar o pôster e capturou a reprodução real em torno de 1,22 s, 3,55 s, 5,75 s e 8,65 s, além da conclusão e da rolagem. A medição de desempenho foi feita em separado, sem essa retenção. Os oito casos registraram uma reprodução, altura igual à da janela e zero excesso de largura.

| Celular e tablet | Desktop e ultrawide |
|---|---|
| [360 × 800](../qa/hero-integration/360x800/overview.png) | [1366 × 768](../qa/hero-integration/1366x768/overview.png) |
| [390 × 844](../qa/hero-integration/390x844/overview.png) | [1440 × 900](../qa/hero-integration/1440x900/overview.png) |
| [768 × 1024](../qa/hero-integration/768x1024/overview.png) | [1920 × 1080](../qa/hero-integration/1920x1080/overview.png) |
| [Menu](../qa/hero-integration/menu.png) | [2560 × 1440](../qa/hero-integration/2560x1440/overview.png) |
| [Transição para Estúdio](../qa/hero-integration/mobile-studio.png) | [3440 × 1440](../qa/hero-integration/3440x1440/overview.png) |

Também foram inspecionados `left.png`, `fallback.png`, `reduced.png`, `slow.png`, `no-js.png`, `lite.png`, `balanced.png`, `context-loss.png` e `context-recovered.png`. Os arquivos `scene-*.png` são a origem dos pôsteres.

**Correções durante a revisão**

- A primeira carga em desenvolvimento falhou porque o Astro injeta a preparação do React Refresh em páginas com ilhas hidratadas. A importação dessa preparação ficou restrita ao desenvolvimento.
- Em retrato, o caminho parecia curto e a metade inferior mostrava um reflexo de fundo. A nova distância, a elevação, o alvo e o acabamento inferior resolvem a leitura do acesso. O controle de pular permanece abaixo da fachada.
- A geração de pôsteres passou ao servidor de produção local, com verificação automática de que o cabeçalho está oculto e o Canvas visível. Isso removeu a duplicação do logotipo durante a carga.
- A âncora Estúdio deixa uma faixa da Hero sob a navegação. O observador desconta a margem de rolagem da página para pausar também nessa posição. Esse ajuste final foi retestado no celular emulado e no ensaio de ciclo de vida.

**Resultados**

- `npm.cmd run check` verificou 97 arquivos com zero erros, zero avisos e duas indicações prévias de depreciação de PCFSoftShadowMap no teste cinematográfico. O build produziu as duas rotas. O Vite sinalizou um arquivo compartilhado de 767.624 bytes minificados, 195.792 bytes codificados na visita medida. A importação dinâmica o mantém fora da carga estática.
- Os 13 verificadores `check-*.mjs` passaram, incluindo integridade do backup, geometria, materiais, formação, câmera, perfis e escopo público. Os dois verificadores históricos de integridade conferem o HTML e CSS antigos no backup e validam separadamente os trechos institucionais preservados em uso.
- Os 11 cenários de navegador passaram. Incluem ausência de WebGL e de JavaScript, economia de movimento, HDRI atrasado, salto antes e depois da preparação, rolagem, aba oculta simulada, retomada, teclado, menu, âncoras, filtros, mudança da preferência de movimento, Lite e Balanced com capacidade simulada, duas perdas de contexto, perspectiva esquerda e os 11 modos do estudo. A perspectiva alternativa foi aplicada somente na requisição do teste de desenvolvimento.
- Nenhum erro de console ou GLSL nas execuções finais. Há um aviso de depreciação de THREE.Clock e um aviso da extensão de perda de contexto durante a falha induzida. Não houve controles de laboratório ou requisições do visualizador na página inicial.
- As janelas móveis são emulações do Chrome em uma GPU de desktop. Permanecem sem avaliação aparelhos físicos, Safari, Firefox, redes móveis reais e hosting. No Lite a nitidez das ripas diminui. Os pôsteres foram gerados para o preset provisório atual.

## 7. Arquivos e reprodução

**Alterados**

- `src/components/sections/Hero.astro`, `src/styles/site.scss`, `src/lib/site-interactions.ts`.
- `src/components/three/ResidenceCanvas.tsx` e `src/components/three/ResidencePerformance.tsx` extraem as rotinas compartilhadas.
- `scripts/check-construction.mjs` e `scripts/check-residence.mjs` adotam a verificação institucional por escopo.

**Criados**

- `src/lib/hero-config.ts`, `src/lib/hero.ts`, `src/components/three/HeroScene.tsx`, `src/components/three/ResidenceContext.tsx` e `src/components/three/ResidenceRenderBudget.tsx`.
- Os seis WebP listados na seção 4. Nenhuma dependência nova.
- `scripts/verify-institutional.mjs`, `scripts/check-hero.mjs`, `scripts/hero-posters.mjs`, `scripts/qa-hero.mjs`, `scripts/qa-hero-views.mjs` e `scripts/qa-hero-performance.mjs`.
- `docs/ARCHITECTURAL_GENESIS_08.md`, `backups/architectural-genesis-08/` e `qa/hero-integration/`. A compilação atualiza `dist/` e os verificadores anteriores regravam seus JSON de evidência em `qa/{architectural-environment,camera-choreography,cinematic-rendering,construction,final-art-direction,formation,genesis,materialization,materials,performance-engineering,refinement}/`. A execução de desempenho de regressão usa a subpasta `hero08/`.

Na pasta Site-Vertice, com Node 24 e as dependências do projeto, execute em terminais separados conforme necessário.

```powershell
npm.cmd run dev -- --host 127.0.0.1 --port 4321
```

[Hero em desenvolvimento](http://127.0.0.1:4321/) · [Laboratório](http://127.0.0.1:4321/estudo-residencia/)

```powershell
npm.cmd run check
npm.cmd run build
node scripts/check-hero.mjs
npm.cmd run preview -- --host 127.0.0.1 --port 4322
```

[Prévia local de produção](http://127.0.0.1:4322/). Recarregue no topo para repetir a sequência. Os testes de navegador usam Chrome e Playwright disponível no ambiente. Quando necessário, indique o caminho do módulo externo em `PLAYWRIGHT_MODULE`. Com os dois servidores ativos, execute separadamente `node scripts/qa-hero.mjs`, `node scripts/qa-hero-views.mjs` e `node scripts/qa-hero-performance.mjs`.

## 8. Alterar a direção ou restaurar

Edite apenas [hero-config.ts](../src/lib/hero-config.ts). Use `direction` com `noir`, `studio` ou `realism`. O jardim aceita `low`, `bare`, `treeless` e `full`. Para reproduzir o estúdio neutro da etapa 06, combine `studio` com `bare`. Ajuste `light` para sobrescrever os parâmetros do preset, como exposição, rotação e intensidade solar. A câmera aceita `monumental`, `orbit` e `reveal`, orientação `left` ou `right` e intensidade entre 0 e 1,5. Use `framing`, `portraitLens` e `portraitLift` para ajustar a projeção. Uma duração positiva em `duration` altera a velocidade proporcionalmente. O relógio interno continua em 13 s. `quality` aceita `auto`, os quatro perfis em minúsculas e `static`.

Depois de mudar a aparência, gere o build, sirva a prévia na porta 4322 com 3D ativo, execute `node scripts/hero-posters.mjs` e refaça o build para incluir as imagens atualizadas. A mudança de duração por si só dispensa essa etapa.

O [manifesto de backup](../backups/architectural-genesis-08/snapshot.json) identifica 151 arquivos anteriores com SHA-256 verificado. Os arquivos originais estão em caminhos relativos com sufixo `.bak`. Os backups das etapas anteriores foram mantidos. Para recuperar a versão funcional sem sobrescrever edições posteriores na pasta atual, copie a árvore do backup para uma pasta nova, retirando somente o último sufixo `.bak`. Os comandos abaixo criam uma pasta irmã vazia e conferem cada hash antes da cópia. Execute-os a partir de Site-Vertice se decidir restaurar.

```powershell
$backup = Resolve-Path 'backups/architectural-genesis-08'
$destino = Join-Path (Split-Path (Get-Location) -Parent) 'Site-Vertice-pre-08'
if (Test-Path -LiteralPath $destino) { throw 'Escolha uma pasta nova' }
New-Item -ItemType Directory -Path $destino | Out-Null
$arquivos = Get-Content -Raw (Join-Path $backup 'snapshot.json') | ConvertFrom-Json
foreach ($item in $arquivos) {
  $origem = Join-Path $backup ($item.path + '.bak')
  if ((Get-FileHash -LiteralPath $origem).Hash -ne $item.sha256) { throw $item.path }
  $arquivo = Join-Path $destino $item.path
  New-Item -ItemType Directory -Force -Path (Split-Path $arquivo) | Out-Null
  Copy-Item -LiteralPath $origem -Destination $arquivo
}
```

Na pasta restaurada, use o lockfile preservado com `npm.cmd ci` e depois `npm.cmd run dev`. As pastas de evidências e backups históricos continuam na instalação original. Para executar os verificadores históricos na cópia, disponibilize também essas pastas.
