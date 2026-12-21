# VÉRTICE — refinamento da residência

Entrega de 09/12/2026. Escopo: somente o ambiente `/estudo-residencia/`.

## Diagnóstico antes da alteração

Foram revisados `residence.ts`, `ResidenceModel.tsx`, `ResidenceCanvas.tsx`, `ResidenceViewer.tsx`, a página de estudo e seus estilos. A cena anterior usava caixas instanciadas por conjunto, arestas de caixas, materiais simples e câmera perspectiva com OrbitControls. Já oferecia abertura e encerramento da cena, sólido, wireframe, zoom, rotação e restauração da câmera.

As referências originais estão em `C:/Users/Marcos Henrique/Downloads/`:

- `Casa minimalista moderna ao entardecer.png` — referência de volumes, recuos e proporções.
- `Wireframe da Casa Moderna no Jardim.png` — leitura complementar de espessuras e encontros.

A imagem otimizada em `public/images/hero/residence-768.webp` já era usada como alternativa estática. Nenhuma dessas imagens foi modificada.

Problemas encontrados na comparação visual:

- Ripados isolados, sem substrato ou fechamento de canto, deixavam a fachada excessivamente permeável.
- Esquadrias pareciam aplicadas sobre volumes; não havia recortes reais nas paredes.
- Lajes, varanda e cobertura tinham pouca distinção de borda, forro e plano de apoio.
- Vidraças, pilares e volumes secundários precisavam de recuos mais claros.
- Degraus e caminho eram pouco articulados; o coroamento superior aparecia como uma sequência de ripas soltas.
- Um único enquadramento dificultava verificar a coerência dos encontros em profundidade.

Registro anterior: [vista frontal](../qa/refinement/before-front.png).

## Preservação da versão anterior

Arquivo completo de código e recursos: [residence-before-2026-12-09.zip](../backups/residence-before-2026-12-09.zip).

O ZIP foi criado antes das alterações e contém `src`, `public`, `package.json`, lockfile e configurações. Não inclui `node_modules` nem `dist`. Para reabrir a versão anterior, extraia o ZIP em outra pasta, use Node conforme `package.json`, execute `npm ci` e `npm run dev`. Isso evita sobrescrever o refinamento atual. O projeto local não possui repositório Git inicializado; o ZIP é o ponto de recuperação desta etapa.

## Arquitetura refinada

| Conjunto | Alteração geométrica |
| --- | --- |
| Estrutura principal | Pórtico com pilares e viga separados; paredes de apoio, encontro da base elevada com o piso e continuidade lateral até o coroamento. |
| Lajes e cobertura | Varanda em balanço com borda lateral; cobertura com placa, forro recuado e arremate superior. As lajes intermediárias respeitam o vão central envidraçado. |
| Fachadas | Paredes com espessura, quatro aberturas efetivamente vazadas e retornos laterais. Fundos fecham somente os volumes representados. |
| Panos envidraçados | Jambas, travessas, montantes, folhas, soleiras e vergas separados. Vidros recuados e faixas estreitas junto ao núcleo vertical. |
| Ripados | Substratos, retorno de canto, coroamento fechado e modulação de réguas. Ripas e peças repetidas usam instancing. |
| Varanda | Guarda-corpo frontal e retorno de vidro com perfis de base independentes. |
| Acesso | Quatro degraus contíguos com pisos separados, espelhos alinhados e chegada nivelada com o patamar; caminho escalonado e pedras laterais. |

As proporções foram ajustadas visualmente, preservando a assimetria da referência: massa mais fechada à esquerda, núcleo vertical, grande vão à direita e volume secundário recuado. Não foram obtidas cotas reais a partir da fotografia.

## Organização e recursos

```text
residence-study
└── residence
    ├── structure  → lajes, pórtico, apoios e base
    ├── envelope   → paredes, recortes, retornos e fechamentos
    ├── glazing    → caixilhos, vidros, guarda-corpo e ferragens
    ├── screens    → painéis ripados e réguas do forro
    └── access     → escada e caminho
```

- 55 conjuntos nomeados e 404 peças, incluindo as instâncias.
- 4.928 triângulos da residência, com 11 lotes instanciados; 138 objetos sólidos desenháveis. Esses números não incluem o plano do terreno nem as passagens adicionais de sombras e não representam uma medição de FPS.
- Cada peça não repetitiva tem um `Group` próprio dentro de seu conjunto; sólido e arestas compartilham esse referencial. As instâncias têm identificadores em `userData.instanceIds`.
- Dimensões principais, níveis, espessuras, modulação e câmera estão em `residenceConfig`. As unidades da cena são aproximações visuais, não medidas executivas.
- `ResidenceModel` expõe a raiz por `ref`. Os grupos possuem nomes e pivôs locais para futuras animações. Nenhuma timeline ou animação de construção foi implementada.
- Para animar uma ripa individual no futuro, será necessário atualizar sua matriz de instância e as arestas correspondentes. Mover o grupo inteiro já mantém sólido e wireframe juntos.
- Os recursos próprios são criados na montagem e descartados na desmontagem. A troca sólido/wireframe altera visibilidade, sem recriar a geometria. O Canvas continua sob demanda, com DPR limitado a 1,5.
- A cena permanece em importação dinâmica e só monta WebGL após a ação “Abrir cena 3D”. Nenhuma dependência foi adicionada ou atualizada.

## Visualização

Execute na raiz:

```powershell
npm.cmd run dev -- --host 127.0.0.1
```

Abra `http://127.0.0.1:4321/estudo-residencia/` e clique em **Abrir cena 3D**. Use **Frontal**, **3/4 esquerda**, **3/4 direita**, **Lateral** e **Superior**. Arraste para orbitar e use a roda do mouse ou o gesto de pinça para zoom. **Restaurar câmera** volta à referência frontal. As vistas são imediatas, sem animação automática.

O enquadramento calcula os cantos das peças em perspectiva para cada proporção de tela. A vista frontal permite recorte do final do caminho, como na fotografia; as vistas de inspeção incluem o caminho completo.

Capturas da versão de produção:

- [Galeria de vistas e comparação anterior/atual](../qa/refinement/index.html)
- [Frontal](../qa/refinement/after-front.png)
- [3/4 esquerda](../qa/refinement/after-left.png)
- [3/4 direita](../qa/refinement/after-right.png)
- [Lateral](../qa/refinement/after-side.png)
- [Superior](../qa/refinement/after-top.png)
- [Wireframe](../qa/refinement/after-wireframe.png)

## Verificação realizada

- `npm.cmd run check`: 0 erros, 0 avisos e 0 sugestões do verificador.
- `npm.cmd run build`: concluído. Permanece o aviso de chunk acima de 500 kB no carregamento do renderizador 3D, que já é condicional. Não houve alteração de stack para suprimir esse aviso.
- `node scripts/check-residence.mjs`: passagem de raios pelos quatro vãos, encontro dos degraus, ajuste das cinco câmeras em três proporções de tela e descarte de todos os 397 recursos próprios observados, uma única vez.
- Comparação SHA-256: 11 arquivos da página institucional, incluindo Hero, seções, dados e estilos, permaneceram idênticos.
- Chrome headless, build servido em `http://127.0.0.1:4322`: cinco vistas distintas, sólido/wireframe, acionamento por teclado, arraste, zoom e restauração exata do enquadramento.
- Larguras 360, 430, 768, 1024 e 1920 px: sem overflow horizontal; inspeção das capturas desktop e mobile.
- Nenhuma chamada adicional de desenho durante 500 ms em repouso; teste também com preferência de movimento reduzido.
- Perda real do contexto via extensão `WEBGL_lose_context`, alternativa com imagem, três ciclos de remontagem e cenário com WebGL desabilitado.
- Sem erros JavaScript/console ou respostas HTTP com erro durante a suíte.

Resultados: [geometria](../qa/refinement/geometry-check.json) e [navegador](../qa/refinement/browser-check.json).

A automação de navegador usa a instalação existente do Playwright informada por `PLAYWRIGHT_MODULE`; ela não adiciona uma dependência ao projeto. `QA_URL` seleciona o servidor a testar. Neste ambiente restrito foi usado `ASTRO_TELEMETRY_DISABLED=1` para evitar a gravação de telemetria fora da pasta do projeto.

## Arquivos

Criados:

- `src/lib/three/residence-architecture.ts` — dimensões, peças e conjuntos arquitetônicos.
- `src/lib/three/residence-geometry.ts` — recortes, hierarquia Three.js, instancing, arestas e descarte.
- `src/lib/three/residence-views.ts` — nomes e direções das vistas, sem importar o motor 3D.
- `src/lib/three/residence-camera.ts` — ajuste de câmera, carregado junto com a cena.
- `scripts/check-residence.mjs` e `scripts/qa-residence.mjs` — verificações geométricas e de navegador.
- `docs/RESIDENCE_REFINEMENT.md` — este relatório.
- `backups/residence-before-2026-12-09.zip` — versão anterior.
- `qa/refinement/` — imagens, galeria, hashes e resultados de verificação.

Modificados:

- `src/lib/three/residence.ts` — ponto de entrada público preservado, delegando à configuração arquitetônica.
- `src/components/three/ResidenceModel.tsx` — montagem e ciclo de vida do modelo modular.
- `src/components/three/ResidenceCanvas.tsx` — enquadramentos, iluminação de leitura geométrica, sombra e plano de apoio.
- `src/components/three/ResidenceViewer.tsx` — botões das vistas, preservando os controles existentes.
- `src/components/three/residence.module.scss` — espaçamento da barra de vistas.

`package.json`, lockfile, configurações, página de estudo e código institucional foram preservados. `dist` foi regenerado pelo build.

## Limitações

A reconstrução continua conceitual. A fotografia não informa medidas, estrutura real, plantas, fundos ou interiores; fechamentos não documentados são simplificações identificadas como inferidas. Materiais, reflexos, iluminação fotográfica, paisagismo e mobiliário definitivos não fazem parte desta entrega. O vidro usa transparência simples. O wireframe mostra também arestas posteriores para inspeção, sem remoção completa de linhas ocultas.

Não houve ensaio em celular físico, medição de FPS em GPU móvel, validação estrutural ou avaliação de conformidade construtiva. A responsividade foi verificada por viewports no Chrome, não por uma frota de dispositivos.
