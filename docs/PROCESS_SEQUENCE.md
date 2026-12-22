# Processo · Da primeira linha à matéria

A seção usa 32 quadros WebP de 960 × 640, gerados a partir da geometria aprovada da residência e do catálogo existente de segmentos arquitetônicos. A câmera ortográfica passa de uma perspectiva superior para uma vista de maquete. O desenho representa uma axonometria conceitual. O modelo contém limites de volumes e aberturas, sem informação suficiente para uma planta executiva.

## Técnica escolhida

O gerador reutiliza `createResidenceGraph` e `createGenesisRenderer`. Os volumes são revelados com um plano de corte vertical. As superfícies passam do branco de maquete às cores e texturas existentes, sob iluminação clara de estudo. As linhas usam a mesma geometria e câmera das superfícies.

Uma cena 3D experimental foi efetivamente renderizada no Chrome para gerar os quadros. No estado final, o renderer contabilizou 440 draw calls, 201 geometrias e 10 texturas, incluindo os passes de sombra. O desenho inicial usou 63 draw calls. Esses números medem a cena do gerador e sua configuração de iluminação. A Hero possui outra configuração.

Foi escolhida uma sequência de imagens para evitar outro renderer WebGL na página. O Canvas 2D combina dois quadros vizinhos e só pinta em resposta ao progresso ou à conclusão de um carregamento. Os testes registraram zero pinturas adicionais em 500 ms de repouso. O canvas da seção utiliza contexto 2D. O teste encontrou um contexto WebGL na página inicial e nenhum contexto adicional criado pelo Processo.

O cache da implementação mantém referências a até seis imagens decodificadas próximas do quadro atual. O navegador pode conservar recursos adicionais em seu próprio cache. Não foi medida a memória gráfica interna do navegador.

## Peso medido

| Entrega | Peso |
| --- | ---: |
| 32 quadros completos | 581.320 bytes |
| Três estados estáticos, quadros 08, 19 e 31 | 60.272 bytes |
| Resolução de cada quadro | 960 × 640 |

A seção solicita os quadros próximos da posição atual, ao se aproximar da viewport. Uma rolagem rápida pode saltar arquivos intermediários. A carga total efetivamente transferida depende do percurso e do cache. No teste de reload, o navegador serviu quadros do cache, por isso o registro de bytes transferidos dessa amostra foi zero. O peso acima foi obtido somando os arquivos em disco.

A amostra de heap JavaScript registrou 60.231.879 bytes na página inicial e 28.312.826 bytes após reload na seção. Esses valores incluem a página inteira, carregamento da Hero e efeitos de coleta de lixo. Eles não medem isoladamente a memória do Processo e não permitem atribuir uma redução de memória à técnica.

## Scroll e alternativas acessíveis

Desktop a partir de 1100 px de largura e 740 px de altura usa pin com início abaixo do header, percurso de 220% da viewport e scrub de 0,9 s. Em 1440 × 900, o percurso medido foi de 1.980 px. A estrutura do pin é preparada na inicialização para o quadro acompanhar a posição restaurada pelo navegador.

Mobile, tablet, movimento reduzido e ausência de JavaScript apresentam os três estados completos com os textos originais. A âncora continua sendo `#processo` e o link `Explorar estudo 3D` mantém o destino `/estudo-residencia/`.

## Verificações

Check Astro/TypeScript e build passaram. A checagem manteve duas indicações preexistentes de API obsoleta no teste cinematográfico.

As verificações no Chrome cobriram início, Conceito, Desenvolvimento, Materialização, saída do pin, parada, reversão, rolagem rápida, reload intermediário, redimensionamento, movimento reduzido, mobile de 390 px, tablet de 768 px e JavaScript desativado. Não houve erros de página nessa execução. As capturas e os resultados estão em `qa/process-sequence/`.

Uma verificação adicional confirmou rolagem com PageDown/PageUp, foco visível no link de estudo, navegação por Enter até o visualizador e retorno à Hero pelo link da logo. Os resultados estão em `qa/process-sequence/navigation.json`.

Após o reload intermediário, o browser restaurou o scroll em outro ponto do percurso. Foi verificado que o quadro 12 correspondia ao progresso real de 0,373. A implementação sincroniza o quadro à posição efetiva e mantém a restauração de scroll do navegador.

## Limites

Os 32 quadros são discretos e a interpolação por dissolvência pode mostrar contornos duplos em ampliações. A resolução de 960 × 640 favorece uma apresentação conceitual leve e tem nitidez limitada em telas de alta densidade. A iluminação representa uma maquete de estudo. A versão mobile foi testada por emulação, sem medição em um aparelho físico.

## Arquivos e reprodução

- Alterados `Process.astro`, `site-interactions.ts` e `site.scss`.
- Criados `src/lib/motion/process.ts`, `scripts/render-process.mjs` e 32 arquivos em `public/images/process/`.
- O estado anterior dos arquivos alterados foi preservado em `backups/process-sequence/`.

Para regenerar os quadros, inicie o servidor local em 4321 e execute `node scripts/render-process.mjs`, com Chrome e Playwright disponíveis. A variável `PLAYWRIGHT_MODULE` aceita o caminho da instalação de QA existente. O gerador descarta os recursos e encerra o contexto WebGL após exportar.
