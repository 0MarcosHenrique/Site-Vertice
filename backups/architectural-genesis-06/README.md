# Cópia anterior à etapa 06

O [manifesto](snapshot.json) registra os caminhos originais e os hashes SHA-256 de 29 arquivos do estudo na etapa 05. A cópia segue a mesma árvore de pastas, com a extensão adicional `.bak`. Usa o restante do projeto, as dependências e os recursos públicos já existentes.

Para voltar ao comportamento da etapa 05, pare o servidor, preserve eventuais edições posteriores e copie os arquivos `ResidenceCanvas.tsx.bak`, `ResidenceModel.tsx.bak` e `ResidenceViewer.tsx.bak` de `src/components/three/` desta cópia para `src/components/three/` na raiz do projeto, retirando apenas o sufixo `.bak`. Confira os hashes no manifesto. Esses são os únicos arquivos originais de código modificados na etapa 06. Os quatro módulos novos ficam sem uso após a restauração. A estrutura completa está disponível para conferência.

Execute `npm run check` e `npm run dev` na raiz do projeto e confira Camera Choreography em `/estudo-residencia/`. Para comparar visualmente a etapa 05 com a 06 basta trocar o modo no visualizador, sem restaurar arquivos.
