# Recuperação da etapa 04A

Os arquivos `.bak` guardam a versão anterior desta etapa. `snapshot.json` registra seus caminhos de origem e hashes SHA-256.

As alterações de integração da 04B se limitam a `ResidenceCanvas.tsx`, `ResidenceModel.tsx` e `ResidenceViewer.tsx`. Restaurar suas cópias remove o novo modo da interface; os novos módulos isolados podem permanecer no disco sem serem importados. As demais cópias documentam os sistemas de iluminação, timeline e paisagismo preservados.

Arquitetura, mapas de materiais e assets compartilhados continuam nos caminhos originais. Os testes comparam esses recursos com os snapshots aprovados das etapas anteriores. Este backup não inclui `node_modules` ou resultados de build.
