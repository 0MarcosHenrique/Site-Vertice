# Portal de contato

A seção `#contato` apresenta uma abertura com contorno fino, imagem e título em sobreposição parcial. O título passou a ser “O próximo espaço começa com você.”, conforme a direção solicitada. O footer original foi preservado.

## Visual e movimento

Foi reutilizada a imagem autorizada `public/images/studio/vertice-materialidade.webp`, com concreto aparente, madeira ripada e luz natural em uma passagem arquitetônica. O arquivo tem 1600 × 2000 px e 455.020 bytes. A seção usa esse mesmo recurso, sem criar cópia ou acrescentar downloads externos. A legenda a identifica como imagem conceitual.

Quatro arestas CSS desenham o contorno. Uma máscara geométrica revela a imagem, e o título se desloca 12 px. Uma timeline ScrollTrigger controla todos esses movimentos, com scrub de 0,8 s, início em `top bottom` e fim em `clamp(top 18%)`. O progresso é reversível e não usa pin. A ação e o convite permanecem visíveis durante todo o percurso.

Em telas pequenas, o convite aparece antes da imagem vertical. Movimento reduzido e ausência de JavaScript mostram a composição completa. O efeito não utiliza WebGL, blur ou novas dependências.

## Contato e configuração

Os canais de `site.contact`, em `src/data/site.ts`, continuam vazios. O botão “Vamos criar juntos” permanece desabilitado e associado à mensagem “Canais oficiais de contato em definição.” Nenhum endereço, telefone ou link vazio foi inserido no site.

Quando houver um canal autorizado, o componente prioriza WhatsApp, com telefone normalizado, e depois e-mail. A faixa inferior exibe somente os campos configurados de WhatsApp, e-mail, Instagram e localização. O componente aceita a configuração por props e utiliza `site.contact` como padrão.

O estado configurado foi verificado em uma página temporária local com `studio@example.test`. O teste conferiu o destino `mailto:`, foco, seta e resposta de luz da imagem. Nenhuma mensagem foi enviada. A fixture foi removida antes do build final.

## Entrega e limites

Check Astro/TypeScript e build passaram. Foram verificadas larguras de 1440, 768 e 390 px, reversão de scroll, reload intermediário, movimento reduzido, ausência de JavaScript e estado configurado em fixture local. O footer foi comparado ao arquivo anterior. O build final contém apenas as duas rotas existentes e não inclui a fixture nem seu endereço de teste.

- Alterados `Contact.astro`, `site.scss` e `site-interactions.ts`.
- Criado `src/lib/motion/contact.ts`.
- Estado anterior em `backups/contact-portal/`.
- Capturas e relatórios em `qa/contact-portal/`.

A configuração real dos canais continua pendente. O teste de estado configurado verifica a interface e o endereço montado, sem comprovar entrega de e-mail ou disponibilidade de um WhatsApp real. Os testes de celular são emulados.
