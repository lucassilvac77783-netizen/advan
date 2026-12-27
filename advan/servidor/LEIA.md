# Jogar com amigos por código

Um amigo entra no mundo de quem abriu. O correio (`sala.mjs`) só apresenta os aparelhos pelo código; depois o jogo corre direto entre eles (WebRTC, `src/rede.js`). Quem abriu é o centro e repassa aos outros.

Pronto: código, entrada e saída, ver os amigos andando, lutando (só a pose), montados, em lojas, com nome, vida e ponto no minimapa (`src/companhia.js`). O botão fica em Ajustes, dentro do jogo; o convite é o link `/jogar/?amigo=CODIGO`. Teste: `node testes/amigos.cjs`.

A luta (`src/junta.js`): cada inimigo é pensado por um aparelho só, o de quem o encontrou; nos outros ele segue os avisos. Quem bate manda o dano, quem apanha decide no próprio aparelho. Se quem cuidava vai embora, o inimigo passa para o amigo mais perto. Prêmio para cada um. Nível, hora e clima de quem abriu o mundo; 60% mais vida por amigo perto. Cada pessoa segue com as próprias missões, inclusive as de história; o que é derrotado junto conta para todos. Na masmorra, a experiência de um vale para todos, longe ou perto: o aviso `m` leva tipo e nível do inimigo, e `xp` leva sala limpa e coleta. Aliança (`src/alianca.js`, mensagem `al`): contratos da Guilda divididos, cada inimigo conta uma vez pelo `uid`. Quem entra na mesma masmorra recebe a mesma planta. Teste: `node testes/briga_amigos.cjs campo` e `masmorra`.

No site: `ferramentas/wiki/site.py` leva `funcao.mjs` (/api/sala) e `faxina.mjs` (apaga salas vencidas uma vez por dia). Aplicativo e site só jogam juntos com o mesmo `PROTOCOLO` (`src/rede.js`): aumente quando mudar as mensagens. Teste com o que está publicado: `xvfb-run -a node testes/app_site.cjs`.

Visita (`src/visita.js`): `vc` pede a casa, `c` conta como ela está (e de novo a cada mudança), `q` diz onde estão os bichos e quem mora lá. Teste: `testes/visita.cjs`.

Masmorra (`src/visita.js`): `cv` chama para entrar, `sm` avisa que alguém saiu depois do chefe e leva os outros junto.

Garupa (`src/carona.js`): no aviso de posição, `gp` é o número de quem guia e `gv` diz se a dupla está no ar. Quem vai atrás segue o bicho do dono no próprio aparelho, sem levar dano enquanto voa. Teste: `testes/garupa.cjs`.

Troca (`src/troca.js`): tudo vai em `tr`, com `p` (para quem) e `k`: `pede`, `aceita`, `nao`, `of` (a oferta inteira), `ok` (com o texto das duas ofertas), `fecha`. Quem tem o número menor decide: ao receber o `ok` certo, faz a troca e manda `feito`. O outro, depois do `ok`, só desiste pedindo `solta` e recebendo `solto`; por isso ninguém fica com metade. Cada mudança de oferta soma `n`, e confirmação de oferta antiga não vale. Teste: `testes/troca.cjs`.

Falta: testar entre redes diferentes. Sem servidor de repasse (TURN), algumas redes de celular não vão conseguir ligar.
