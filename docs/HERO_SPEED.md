# Hero — reprodução a 1,5×

## Implementação

`heroConfig.duration` passou de `13` para `13 / 1.5`. O adaptador existente em `HeroScene` calcula `materializationDuration / config.duration` e aplica `controller.speed(1.5)`, que utiliza `timeScale` no tween GSAP do relógio compartilhado.

O relógio lógico continua percorrendo de 0 a 13. Linhas, construção, materiais, iluminação, paisagismo e câmera recebem esse mesmo tempo, preservando os pontos de sincronização e o estado final. A configuração é exclusiva da Hero; o laboratório mantém a velocidade original. Nenhuma dependência foi adicionada.

## Medições no navegador

Chrome 159, Windows, AMD Radeon RX 7600. Desktop 1366 × 768; celular emulado 390 × 844, DPR 2.

| Caso | Antes | Depois |
| --- | ---: | ---: |
| Hero desktop | 13,0039 s | 8,6700 s |
| Hero celular | 12,9993 s | 8,6701 s |
| Hero desktop com pausa | — | 8,6705 s ativos |
| Hero celular com pausa | — | 8,6679 s ativos |

A medição usa `performance.now()` nas transições `playing` → `complete`, descontando períodos em `paused`. O carregamento inicial dos recursos não faz parte da duração de reprodução. A captura anterior foi realizada antes de reconstruir o site com a mudança.

O teste existente de desempenho também passou em produção (8,6674 s), desenvolvimento (8,6693 s) e laboratório (13,0207 s). Na Hero de produção: intervalo entre frames p50 de 10 ms e p95 de 10,1 ms; nenhuma renderização adicional durante a janela de repouso verificada. Esses valores descrevem este computador, sem representar desempenho de um celular físico.

## Verificações

- Reprodução completa em desktop e celular; estado `complete` e casa visível após o término.
- Comparação das capturas do canvas antes/depois: diferença média de pixels igual a zero nas duas resoluções.
- “Pular animação” por teclado em desktop e celular; conclusão e transferência de foco ao início da Hero.
- `prefers-reduced-motion: reduce`: estado final estático, sem reprodução e sem canvas WebGL.
- Pausa/retomada pela mudança de visibilidade em ambas as resoluções; nenhuma renderização durante a pausa e conclusão com a duração ativa correta.
- `npm run check`: 0 erros, 0 warnings e 2 hints de depreciação já existentes em `check-cinematic.mjs`.
- `npm run build`: concluído; permanece o aviso de chunk acima de 500 kB.
- `git diff --check`: sem erros de whitespace.

Limitações: celular testado por emulação do Chrome, sem aparelho físico; saída/retorno à aba validada por eventos de visibilidade simulados, sem minimizar a janela ou suspender o sistema operacional.

## Arquivos

- Alterado: `src/lib/hero-config.ts`.
- Alterado: `scripts/qa-hero-performance.mjs` — expectativa de duração específica para Hero e laboratório.
- Criado: `scripts/qa-hero-speed.mjs` — oito casos de reprodução e comparação visual; `--baseline` captura a versão anterior de 13 s quando ela estiver servida.
- Criado: `docs/HERO_SPEED.md`.
- Evidências novas: `qa/hero-speed/baseline.json`, `results.json` e capturas PNG antes/depois, pular, movimento reduzido e visibilidade.
- Evidências atualizadas em `qa/hero-integration/`: `performance.json`, `payload.json`, `production-frames.json`, `development-frames.json` e `lab-frames.json`.

Para repetir os testes, servir o build em `http://127.0.0.1:4322/` e o desenvolvimento em `http://127.0.0.1:4321/`. Os scripts usam Playwright já disponível no ambiente; quando externo ao projeto, indicar seu caminho em `PLAYWRIGHT_MODULE`. Executar `node scripts/qa-hero-speed.mjs` e `node scripts/qa-hero-performance.mjs`.
