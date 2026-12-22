# VÉRTICE — Verificação para prévia · 22/12/2026

**Resultado: apto para uma prévia no Vercel pelas verificações locais, com as limitações abaixo. Nenhum deploy ou publicação foi realizado.**

## Resultado atual

| Verificação executada | Resultado |
| --- | --- |
| `npm run check` | Passou: 0 erros, 0 warnings, 2 hints anteriores de depreciação |
| `npm run build` | Passou: duas páginas estáticas em `dist`; permanece o aviso de chunk maior que 500 kB |
| Todos os 15 scripts `check-*.mjs` | Passaram após as correções |
| Hero completa | **8,6673 s desktop / 8,6680 s celular emulado**; 1,5× confirmado |
| Hero: pular, movimento reduzido, pausa/retomada, estado final | Oito cenários passaram; diferença de pixels da cena final igual a zero |
| Lifecycle da Hero e laboratório de desenvolvimento | Onze cenários passaram, incluindo recuperação de contexto e modos técnicos |
| Visualizador público | Abertura sob demanda, rotação, zoom, toque, restauração, descarte, nova tentativa e falhas de WebGL/HDR passaram |
| Percurso de produção com animações e com movimento reduzido | Site → estudo 3D → site → botão final passou em desktop e mobile; zero erros de console, HTTP ou requisições nos percursos normais |

O relógio lógico da construção continua com 13 segundos, compartilhado por linhas, construção, materiais, iluminação, paisagismo e câmera. Somente o adaptador da Hero aplica 1,5×. O laboratório conserva sua duração original.

## Três testes históricos: diagnóstico e correção

| Teste | Falha reproduzida antes da correção | Situação final |
| --- | --- | --- |
| `check-construction.mjs` | Hash antigo de `Contact.astro` no verificador institucional | Passou; suas verificações geométricas, linhas, instâncias e descarte permanecem intactas |
| `check-residence.mjs` | Mesmo hash antigo de Contato, após as verificações geométricas | Passou; aberturas, escadas, enquadramentos e descarte continuam verificados |
| `check-hero.mjs` | Comparação global com a integração 08 rejeitava arquivos de etapas posteriores, inclusive documentação, testes e seções aprovadas | Passou; arquivo histórico intacto, motor 3D protegido, velocidade e isolamento de ferramentas técnicas verificados |

Nenhum snapshot histórico foi atualizado. Os hashes dos arquivos arquivados continuam sendo conferidos. A comparação da interface antiga foi substituída por contratos atuais de seções, navegação, imagens, identificação conceitual, logo, acessibilidade e limpeza das interações, complementados pelos testes de navegador. Dez mutações exclusivamente em memória confirmaram que regressões reais continuam sendo rejeitadas.

## Problema real encontrado

No percurso com animações, uma imagem carregada tardiamente disparava `ScrollTrigger.refresh()` durante o retorno ao início. O recálculo restaurava a posição anterior: a URL mudava para `#inicio`, mas a página permanecia em aproximadamente 9.700 px.

Contato e Especialidades agora usam `ScrollTrigger.refresh(true)`, que agenda o recálculo de forma segura durante a rolagem. O cenário com imagem atrasada passou a terminar em **scrollY = 0**; o percurso completo voltou a passar em desktop e mobile. Nenhum layout, texto, logo, geometria, material ou velocidade foi alterado por essa correção.

O teste novo também precisou deixar de aguardar `decode()` de imagens lazy ainda ocultas: agora percorre a sequência real de Especialidades e verifica as três imagens depois da revelação. Duas execuções interrompidas durante esse diagnóstico não foram contadas como aprovadas; os resultados finais são os reensaios concluídos.

## Cobertura e preservação

Chrome 159 no Windows, com GPU Radeon RX 7600. Página verificada em 360 × 800, 390 × 844, 768 × 1024, 1366 × 768, 1920 × 1080 e 844 × 390. O percurso final de produção usou 1440 × 900 e 390 × 844, este último com DPR 2 e toque emulado.

Menu, âncoras, foco, botão final, imagens por categoria, avisos conceituais e links locais passaram. Não foram encontrados contatos ou projetos fictícios inseridos como reais. Os canais permanecem vazios e o portfólio em curadoria. Não foi observado overflow horizontal ou corte indevido nas verificações.

O visualizador restaurado apresentou diferença de pixels igual a zero. As ferramentas técnicas funcionaram em desenvolvimento e permaneceram ausentes da produção, inclusive com `?tecnico=1`. Dos 139 arquivos de código e recursos registrados no início, somente os dois arquivos de recálculo descritos acima mudaram; Hero, casa, logo e alterações anteriores foram preservados.

## Arquivos desta etapa

- `src/lib/motion/contact.ts` e `specialties.ts`: recálculo seguro para não interromper âncoras.
- `scripts/verify-institutional.mjs`: integridade histórica e contratos da interface atual.
- `scripts/check-hero.mjs`: escopo de preservação 3D, velocidade e ausência de ferramentas técnicas no build.
- `scripts/check-preview-contracts.mjs`: dez casos negativos sem alterar arquivos reais.
- `scripts/qa-preview-journey.mjs`: percurso integrado de produção, console, HTTP, imagens e restauração.
- `docs/PREVIEW_READINESS.md` e evidências em `qa/preview-readiness/`; artefatos dos testes existentes também foram atualizados.

Logs e códigos de saída: `npm-results.json`, `all-checks.json`, `before-tests.json`, `journey.json` e `journey-motion.json`. A reprodução do problema e sua correção estão em `before-return-diagnostic.json` e `return-diagnostic.json`. As referências históricas originais foram preservadas.

## Limitações e pendências

Mobile e toque foram emulados; não houve aparelho físico, Safari/iOS ou Firefox. A saída/retorno à aba foi testada por eventos de visibilidade simulados. Permanecem os avisos de APIs antigas, o chunk grande, o contraste limitado da logo escolhida e a dependência de conteúdo/contatos oficiais para uma versão institucional definitiva.

O build local é estático e usa a faixa Node declarada no projeto (`>=24.16.0 <25`). O ambiente remoto da Vercel ainda não foi executado; sua configuração e funcionamento deverão ser conferidos quando houver autorização para o deploy. Esta entrega encerra na validação local.
