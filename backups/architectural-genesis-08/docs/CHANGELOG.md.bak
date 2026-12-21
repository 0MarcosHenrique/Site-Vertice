# Alterações — 08/12/2026

Sem Git inicializado: inventário por arquivos, sem commit, reset ou publicação. `package.json`, lockfile e configuração Astro/TS preservados; nenhuma dependência instalada/atualizada.

Criados:
- `src/data/site.ts`: conteúdo, configurações de contato e mídias tipadas.
- `src/components/sections/{Header,Hero,Studio,Projects,Specialties,Process,Contact}.astro`: seções da one-page.
- `src/components/ui/MediaPlaceholder.astro`: mídia real ou placeholder sem requisição quebrada.
- `src/styles/site.scss`: estilos responsivos da homepage.
- `src/lib/site-interactions.ts` e `src/lib/motion/config.ts`: menu, filtros e timeline opcional.
- `public/favicon.svg`: marcador provisório; seis WebPs em `public/images/hero/`.
- `scripts/prepare-assets.mjs`, `scripts/qa.mjs`, `scripts/qa-states.mjs`: preparação e verificações reproduzíveis com ferramentas existentes.
- `docs/`: status, design, mídia, motion, auditoria 3D, QA, referências, changelog e inventário JSON.
- `qa/`: capturas e resultados reais; não é servido no build.

Alterados:
- `src/pages/index.astro`: substitui a página neutra pela one-page.
- `src/layouts/BaseLayout.astro`: Open Graph e favicon, preservando noindex.
- `src/styles/tokens.scss`: identidade provisória centralizada.
- `src/components/three/ResidenceCanvas.tsx`: enquadramento responsivo e lifecycle do contexto.
- `src/components/three/ResidenceViewer.tsx` e `residence.module.scss`: detecção de WebGL, fallback com imagem e legibilidade em alturas menores.
- `src/lib/three/residence.ts`: câmera e alinhamento da laje.
- `README.md`: uso atual, edição e verificação.

Preservados: originais PNG/DOCX em Downloads, página de estudo, componentes do modelo, arquivos de setup e `SETUP-REPORT.md` (histórico da primeira etapa). O arquivo SCSS de setup permanece como histórico, sem import na homepage. O lock de desenvolvimento gerado `.astro/dev.json` estava obsoleto: apontava a PID reutilizada por FileSyncHelper; foi removido sem encerrar esse processo.
