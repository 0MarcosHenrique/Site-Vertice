# Snapshot anterior à Camera Choreography

Os oito arquivos `.bak` preservam a integração funcional da etapa 04B antes das alterações desta etapa. `snapshot.json` registra os caminhos originais e os hashes SHA-256. Os módulos de arquitetura, materiais e iluminação anteriores continuam nos seus locais, sem alterações.

Para reverter apenas a etapa 05, copie cada `.bak` para o caminho correspondente do manifesto, removendo a extensão `.bak`. Os módulos novos `residence-choreography.ts` e `ResidenceCameraChoreography.tsx` podem permanecer sem referências. As capturas e a documentação não interferem no aplicativo. Esta pasta é um snapshot dos arquivos afetados, não uma distribuição independente com dependências.
