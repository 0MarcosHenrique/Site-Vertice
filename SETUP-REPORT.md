# Relatório de inicialização — VÉRTICE

Data: 8 de dezembro de 2026.

## Escopo e revisão

Implementada a fundação técnica descrita em `VERTICE_Prompt_Setup_Codex.docx`, após autorização do usuário. A revisão foi de conteúdo e viabilidade técnica; o Word original não foi alterado nem teve sua diagramação auditada. Os esclarecimentos da revisão estão no README.

Diretório utilizado: `C:\Users\Marcos Henrique\OneDrive\Documentos\PROJETOS-GITHUB\vertice-arquitetura\Site-Vertice`.

A pasta estava vazia, incluindo a inspeção de arquivos ocultos, e não era um repositório Git. Não havia arquivos preexistentes a preservar. A estrutura mínima foi criada diretamente na raiz, sem subpasta adicional, inicialização de Git, commits ou publicação.

Foram consultadas as notas locais do Obsidian sobre skills globais, conflitos, dependências e critérios de conclusão. Não houve implementação de design, animações ou cenas que exigisse skills criativas adicionais.

## Ambiente e versões instaladas

Node.js `24.16.0`; npm `11.13.0`. Versões diretas exatas, com um único `package-lock.json`.

| Dependência | Versão |
| --- | --- |
| astro | 7.4.14 |
| @astrojs/react | 7.1.9 |
| react / react-dom | 19.3.1 |
| gsap | 3.15.1 |
| lenis | 1.3.30 |
| three | 0.187.0 |
| @react-three/fiber | 9.8.2 |
| @react-three/drei | 10.7.9 |
| @react-three/postprocessing | 3.2.2 |
| postprocessing | 6.39.6 |
| typescript (dev) | 6.0.3 |
| @astrojs/check (dev) | 0.9.12 |
| @types/react (dev) | 19.3.3 |
| @types/react-dom (dev) | 19.3.0 |
| @types/three (dev) | 0.187.0 |
| sass (dev) | 1.109.0 |

## Arquivos criados

```text
.gitignore
.nvmrc
astro.config.mjs
package.json
package-lock.json
tsconfig.json
README.md
SETUP-REPORT.md
src/env.d.ts
src/pages/index.astro
src/layouts/BaseLayout.astro
src/styles/global.scss
src/styles/tokens.scss
src/styles/mixins.scss
src/styles/setup.module.scss
src/components/ui/.gitkeep
src/components/sections/.gitkeep
src/components/motion/.gitkeep
src/components/three/.gitkeep
src/lib/motion/.gitkeep
src/lib/three/.gitkeep
src/hooks/.gitkeep
src/shaders/.gitkeep
src/data/.gitkeep
src/types/.gitkeep
src/assets/images/.gitkeep
public/fonts/.gitkeep
public/images/.gitkeep
public/models/.gitkeep
public/textures/.gitkeep
public/videos/.gitkeep
```

Gerados pelas ferramentas e ignorados no Git: `node_modules/`, `.astro/` e `dist/`. A árvore de diretórios está também no README. Nenhum arquivo preexistente foi alterado ou removido.

## Comandos e resultados

- Inspeção: `Get-Location`, `Get-ChildItem -Force`, `git status --short`, `node --version` e `npm.cmd --version`.
- Consulta: `npm.cmd view` para engines e peer dependencies de Astro, integração React, Fiber, Drei e postprocessing.
- Instalação: `npm.cmd install --save-exact` para dependências principais; `npm.cmd install --save-dev --save-exact` para ferramentas e tipos. As versões finais estão na tabela acima e no manifesto.
- `npm.cmd ls --depth=0`: todas as 17 dependências diretas presentes.
- `npm.cmd ls --all --json`: código de saída 0; sem árvore inválida ou peers obrigatórios ausentes.
- Auditoria automática ao final da instalação: 352 pacotes auditados, 0 vulnerabilidades reportadas naquele momento. Não foi executado `audit fix`.
- `npm.cmd run check`: 5 arquivos analisados, 0 erros, 0 avisos, 0 hints.
- `npm.cmd run build`: sucesso; 1 página estática em `dist/index.html`.
- `npm.cmd run dev -- --host 127.0.0.1 --port 4321`: HTTP 200; verificados `main`, título principal, idioma e viewport.
- `npm.cmd run preview -- --host 127.0.0.1 --port 4322`: HTTP 200 e mesmas verificações.
- Servidores de desenvolvimento e preview encerrados ao final; encerramento das árvores de processos com código 0.
- Imports e exports GSAP confirmados: ScrollTrigger, Flip, SplitText, MorphSVGPlugin e DrawSVGPlugin.
- React SSR: `renderToStaticMarkup` produziu o HTML esperado.
- Saída de produção: 735 bytes de HTML, CSS embutido, sem tags script, astro-island ou canvas. Esse número não é uma medição de tráfego ou Lighthouse.
- SCSS Modules e alias foram exercitados pela página durante check/build. Imports `?raw` ficam disponíveis pelo Vite nativo; ainda não há shader real para teste de compilação GLSL ou renderização GPU.

## Ocorrências resolvidas e limitações

O PowerShell bloqueou `npm.ps1`; foi utilizado `npm.cmd`, sem mudança da política. A primeira consulta npm encontrou restrição de rede do sandbox; a instalação prosseguiu com a permissão de execução necessária. Uma tentativa de instalação com intervalo contendo `<` falhou na interpretação do comando Windows; a instalação seguinte usou a versão compatível explícita de tipos Three.

O npm emitiu um aviso transitório de resolução de peer TypeScript durante a instalação. O resultado final fixou TypeScript 6.0.3, compatível com o intervalo de @astrojs/check, e a inspeção completa da árvore passou sem erros.

A primeira automação HTTP tinha uma comparação literal incompatível com a codificação do pipe e com os atributos adicionados pelo Astro em desenvolvimento. A comparação foi corrigida e ambos os testes repetidos com sucesso. O encerramento inicial foi impedido pelo sandbox; o servidor identificado foi encerrado e as execuções finais realizaram limpeza com sucesso.

Não foram realizados inspeção visual em navegador, testes de viewport em dispositivos, auditoria automatizada de acessibilidade, Lighthouse ou benchmark de GPU. A revisão de código confirmou HTML semântico, idioma, viewport e estilos fluidos; isso não substitui essas verificações futuras. Não há interação nem animação para testar nesta etapa.

## Próxima etapa

Iniciar localmente com `npm.cmd run dev`. Em uma cópia nova, executar primeiro `npm.cmd ci`.

Permanecem pendentes por escopo: identidade visual, layout definitivo, conteúdo, imagens, fontes, vídeos, modelos, cenas e animações. A página provisória contém `noindex, nofollow`, a revisar antes da publicação. Não há backend, CMS, analytics ou serviços externos configurados. O projeto está preparado para continuar o desenvolvimento visual, não para ser apresentado como site final.
