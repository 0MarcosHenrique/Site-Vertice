# Restauração da etapa 06

A cópia inclui fontes, configurações, scripts, recursos da casa e referências visuais. O manifesto snapshot.json mapeia cada caminho original ao SHA-256 da cópia correspondente com sufixo .bak. A lista de versões instaladas está em versions.json. Os registros na pasta qa/final-art-direction são históricos. A pasta baseline contém as medições novas anteriores às otimizações.

Pare o servidor e guarde alterações recentes em separado. Para cada caminho que quiser restaurar, verifique o SHA-256 da cópia e copie-a para o mesmo caminho sob Site-Vertice removendo somente o sufixo .bak. Restaure em conjunto os arquivos alterados da lista no relatório 07. Os módulos novos deixam de ser importados. Preserve os backups anteriores e os demais arquivos do projeto. Use a instalação de dependências já existente e execute npm run check e npm run dev. Abra /estudo-residencia/ e selecione Final Art Direction.
