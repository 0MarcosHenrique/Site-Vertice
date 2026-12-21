# Movimento

Configuração: `src/lib/motion/config.ts` e tokens CSS. Intenção: elegância, peso e precisão; sem bounce, rotação automática, parallax permanente ou scroll pin.

Hero: linhas de origem (0–0.55s), revelação do wireframe (0.25–0.8s), saída das linhas (0.7–0.95s), máscara horizontal para a imagem final (1–2s). GSAP timeline com power2.inOut. O texto, a navegação e os CTAs não são ocultados. Botão de pular termina a timeline e preserva foco. Não é morph de malha: são as duas referências visuais fornecidas.

Só inicia após load, com ambas as imagens prontas, em até 1800ms e sem preferência por movimento reduzido. Carregamento lento mantém a fotografia. Resize não reinicia a sequência. Fora da viewport ou aba oculta: finaliza. Reduced motion desabilita timeline e transições.

Projetos: seleção muda a composição; transição curta de 10px e opacidade, sem ocultar conteúdo na ausência de JS. Especialidades: disclosure nativo; indicador gira por CSS. Demais seções preservam leitura estática, sem repetir fade-up.

Limpeza: GSAP matchMedia/revert, observer desconectado, AbortController para listeners, kill de tween de filtro. pagehide limpa; pageshow de BFCache reinstala interações. Não há Lenis, RAF extra, shaders ou pós-processamento na homepage porque não melhoram esta composição.

3D isolado: frameloop demand, DPR máximo 1.5, sem animação contínua. Instâncias e geometria declarativa pertencem ao R3F e são descartadas no unmount. ContextLifecycle instala e remove o listener diretamente no canvas do renderer. Animações GSAP futuras devem chamar invalidate no update e limpar os próprios tweens.
