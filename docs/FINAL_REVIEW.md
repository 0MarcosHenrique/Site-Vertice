# VÉRTICE · Revisão final de 21/12/2026

A revisão percorreu a página institucional, a Hero e a apresentação pública do estudo 3D. Foram feitos ajustes pontuais na ação final, no indicador de navegação em paisagem e na semântica acessível do visualizador. A geometria, os materiais, a iluminação e a configuração de 13 segundos da Hero mantiveram seus arquivos originais.

## Diagnóstico e correções

| Prioridade | Constatação | Resultado |
| --- | --- | --- |
| P1 | A ação final ainda era um botão de contato indisponível | Agora é um link “Voltar ao início”, com seta para cima e destino `#inicio` |
| P1 | Em 844 × 390, a margem de ativação do menu deixava o indicador oculto após navegar por âncora | O cálculo considera a altura real do header mais 32 px, mantendo a margem que evita oscilações |
| P2 | A área interativa do visualizador tinha nome em uma div genérica e perdia a descrição arquitetônica ao esconder a prévia | Recebeu papel de grupo e descrição textual persistente, associada por `aria-describedby` |
| QA | O teste da Hero contava todos os canvas, incluindo o Canvas 2D do Processo | As asserções agora consultam apenas `.hero canvas` |
| QA | O teste da Hero procurava filtros removidos pelo redesign aprovado da galeria | A interação seguinte ao término da Hero usa a navegação real para Projetos e verifica os três painéis |
| Cliente | O emblema preto tem pouco contraste no fundo grafite | Foi preservada a versão transparente escolhida anteriormente. Uma versão clara autorizada melhoraria sua identificação |

O estado inicial do Git tinha alterações em `docs/CONTACT_PORTAL.md` e a remoção de `src/pages/qa-contact-preview.astro`. Essas alterações foram preservadas. Os arquivos anteriores aos ajustes desta revisão estão em `backups/final-review/`.

## Ação final e navegação

O último botão é temporariamente uma ação de retorno à Hero. O link usa a rolagem suave nativa existente e respeita movimento reduzido. Funcionou por teclado, clique e toque emulado. O destino chega ao topo e o header não desloca a Hero para fora da página.

Os canais de `site.contact` continuam vazios. Nenhum telefone, e-mail, formulário ou envio foi acrescentado. A lógica que exibe canais efetivamente configurados foi preservada.

Menu desktop, menu mobile, Escape, foco, âncoras e indicador ativo passaram nas seis dimensões verificadas. O link do Processo mantém `/estudo-residencia/`. Os painéis da galeria mantêm o destino real `#contato`.

## Verificações executadas

| Verificação | Resultado |
| --- | --- |
| `npm run check` | Aprovado, zero erros e zero warnings. Duas hints preexistentes de API obsoleta em teste cinematográfico |
| `npm run build` | Aprovado, duas páginas estáticas. O Vite mantém o aviso de chunks maiores que 500 kB |
| Scripts `check-*.mjs` | 11 aprovados e 3 falhas históricas, detalhadas abaixo |
| `qa-hero.mjs` | 11 cenários aprovados após corrigir as duas suposições antigas do próprio teste |
| Testes públicos do visualizador | Zoom, arraste, restauração, foco, toque, paisagem, retorno e repouso aprovados |
| Recuperação do visualizador | Indisponibilidade de WebGL, bloqueio de texturas, tentativa novamente, pinça e recuperação de contexto aprovados |
| `qa-construction.mjs` | Ferramenta técnica, 14 grupos, wireframe, combinado, isolamento e restauração aprovados |
| `qa-final-review.mjs` | Navegação, seis telas, animações, reload, reversão, movimento reduzido, ausência de JavaScript e ação final aprovados |

Não existe comando de lint configurado no package.json. Não foram instaladas dependências.

As falhas em `check-construction.mjs` e `check-residence.mjs` ocorrem no verificador de preservação institucional, que compara o Contact atual com hashes anteriores aos redesigns. `check-hero.mjs` também rejeita arquivos modificados em etapas aprovadas após o snapshot da integração 08. Essas três verificações já falharam no diagnóstico anterior às alterações desta revisão. Os critérios históricos não foram alterados para fazê-las passar.

Logs, códigos de saída e capturas estão em `qa/final-review/`. A regressão final não registrou erros de página nem respostas HTTP com falha nos fluxos normais. Os testes que provocam falha de WebGL e bloqueio de recursos são cenários controlados separados.

## Hero, seções e visualizador

A Hero passou por movimento reduzido, ausência de WebGL e JavaScript, atraso de HDR, pular introdução, pausa e retomada, evento de visibilidade da aba, menu mobile, perfis lite/balanced, recuperação de contexto e orientação alternativa. A animação completa também foi medida em produção. Os hashes dos arquivos protegidos confirmam a preservação da casa e do motor da Hero. As únicas diferenças nessa lista são os dois arquivos da interface pública que receberam o ajuste de acessibilidade.

Estúdio e Projetos passaram na revelação pelo scroll, parada, reversão e reload intermediário. As imagens continuam vinculadas às categorias corretas. Especialidades passou nas três cenas, no indicador, no percurso reverso e na saída do pin. Processo passou nas etapas de linhas, maquete e materiais, com saída normal e retorno à Hero. No celular, as versões estáticas das cenas com pin continuam apresentando os textos completos, enquanto Estúdio, galeria e portal mantêm seus efeitos reversíveis.

O visualizador abre sob demanda e apresenta três controles públicos. Foi observado um canvas após abrir e nenhum desenho adicional em 600 ms de repouso. As ferramentas técnicas continuam em `/estudo-residencia/?tecnico=1` no servidor de desenvolvimento. O build público não contém o componente ResidenceViewer, o link de ferramentas ou os rótulos dos modos técnicos. Não há rota temporária de teste no build.

## Medição local de produção

Medição realizada em Chrome 159.0.8154.112 com Radeon RX 7600, viewport de 1366 × 768. Os valores abaixo cobrem a abertura da página até terminar a Hero, antes de percorrer as demais seções.

| Métrica | Amostra |
| --- | ---: |
| Transferência observada | 3.156.487 bytes, aproximadamente 3,16 MB |
| Tempo entre início e fim da animação | 13,002 s |
| Preparação da cena | 3,898 s |
| Draw calls no quadro final | 293 |
| Draw calls máximas durante a sequência | 433 |
| Intervalos entre quadros p50 / p95 | 10,0 / 10,1 ms |
| Quadros adicionais em repouso | 0 |
| Pico de heap JavaScript observado | 39.202.267 bytes |
| LCP local / CLS da amostra | 548 ms / 0 |

Os intervalos incluem a cadência do navegador e não isolam tempo de GPU. O heap não mede memória gráfica ou todas as imagens decodificadas. A transferência da abertura não representa o peso de todos os recursos que podem ser solicitados ao percorrer o site. Essa amostra não garante FPS, carregamento ou comportamento equivalentes em outros dispositivos e redes.

## Responsividade e acessibilidade

Foram verificadas telas de 360 × 800, 390 × 844, 768 × 1024, 1366 × 768, 1920 × 1080 e 844 × 390. Não houve overflow horizontal nessas verificações. As imagens visíveis foram decodificadas, os caminhos locais do HTML de produção foram conferidos e o conteúdo essencial permaneceu disponível sem JavaScript.

O retorno final foi testado com foco por Tab/Shift+Tab, Enter, clique e toque emulado. Foram verificadas a descrição da cena pública, as alternativas das imagens, as indicações conceituais, os estados de movimento reduzido e a navegação pelo menu. Esta revisão não constitui uma certificação formal de conformidade WCAG.

## Pendências e limites

- Contatos oficiais e canais autorizados dependem do cliente. A ação final permanece um retorno ao início.
- Portfólio real, fotografias oficiais e permissões de apresentação continuam em curadoria. As imagens conceituais mantêm suas indicações.
- A logo preta perde contraste no grafite. A decisão de fornecer ou autorizar uma versão clara permanece com o cliente.
- O Processo usa 32 quadros de 960 × 640 com interpolação. Ampliações e telas de alta densidade revelam a resolução limitada.
- Os testes mobile e de toque foram emulados no Chrome desktop. Não houve teste em aparelho físico, Safari/iOS, Firefox, rede móvel ou GPU integrada.
- Os três testes históricos de snapshot continuam falhando e estão registrados como falhas.

## Arquivos desta revisão

| Arquivo | Motivo |
| --- | --- |
| `src/components/sections/Contact.astro` | Link final de retorno à Hero |
| `src/styles/site.scss` | Movimento vertical da seta de retorno |
| `src/lib/header-interactions.ts` | Indicador ativo em telas baixas |
| `src/components/three/ResidenceStudy.tsx` | Grupo acessível e descrição persistente da cena |
| `src/components/three/public-study.module.scss` | Texto descritivo disponível para tecnologia assistiva |
| `scripts/qa-hero.mjs` | Escopo das asserções de canvas e navegação para a galeria atual |
| `scripts/qa-final-review.mjs` | Regressão da experiência completa |
| `docs/FINAL_REVIEW.md` | Relatório e limites da revisão |

Capturas finais de cada seção e largura usam o prefixo `qa/final-review/final-`. O diagnóstico anterior está em `diagnosis.json`, a medição em `performance.json` e a regressão final em `final-browser.json`, na mesma pasta.

Nenhum deploy foi realizado. A apresentação local do build está disponível em `http://127.0.0.1:4322/`.
