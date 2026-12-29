# Advan

RPG de mundo fixo com expedições, para Android e Windows. Funciona sem internet, e com ela dá para jogar com amigos. Também roda no navegador: https://advan-rpg.netlify.app/ Por lukixinin.

## O que mudou na versão 3.2

- **Mais 124 ícones pintados** (330 ao todo): 52 habilidades, 40 companheiros, 32 de botões e atributos. `ferramentas/icones/fatia31.py` corta cada folha em `arte/icones`; `empacota.py` gera `www/ic`.
- **Painel do jogo pintado**: medalhão do nível, molduras de vida, mana e chefe, aros dos botões e do minimapa, placas do menu e tábua do aviso. As folhas ficam em `arte/hud_u1.webp` e `arte/hud_u2.webp`; `ferramentas/icones/hud.py` recorta em `www/hud`.
- **Bússola com os oito lados** (`BUSSOLA` em `src/atlas.js`): o mostrador e as letras giram, e as letras ficam sempre em pé.
- **Celular em pé**: a tela Personagem e o painel têm arrumação própria para tela estreita.
- Falas novas em `src/falas_32.js`.

## O que mudou na versão 3.1

- **Tela Personagem** (`src/tela_pessoa.js`): Mochila, Equipamento, Aparência e Personagem viraram uma só. À esquerda, a grade de cinco colunas com filtros; à direita, o boneco 3D que gira ao arrastar, com um lugar para cada peça; embaixo, os atributos. Clicar num lugar mostra só as peças dele.
- **Deixar sem aparecer**: olhinho em cada peça e botão para a armadura toda. A defesa continua. O cartão da peça também tem "Só a aparência" e "Aparência do conjunto todo".
- **Janela do menu** em madeira fosca com abas de ícone em cima; doze abas viraram nove. Profissões e Lembranças foram para Fama. Ícones das abas: `ferramentas/icones/abas.py`.
- **Tinta fosca**: `ferramentas/icones/empacota.py` baixa a saturação e o brilho de todos os ícones.
- O boneco da janela usa o motor do jogo (`Boneco`): desenha antes da cena e copia para um canvas, sem segundo contexto.
- Falas novas em `src/falas_31.js`.

## O que mudou na versão 3.0

- **Ícones repintados**: 198 desenhos novos para itens, armas, armaduras, ovos e presentes, fiéis aos modelos 3D. Os aprovados ficam em `arte/icones`; `python3 ferramentas/icones/empacota.py` gera `www/ic`, os da wiki e a lista `src/icones_fotos.js`. `ic()` usa a pintura quando ela existe e o SVG antigo no resto.
- **Cada metal com o seu desenho**: `icArma` escolhe a imagem da arma pelo tipo e pelo metal (treino, ferro, aço, prata viva, folha-lua, mithril e adamantina).
- **Desenhos maiores** na mochila, nas lojas, na forja, na troca e na wiki.
- **Música do menu inicial**: `www/musica/titulo.ogg`, tocada só até o jogo começar (`_menuAbre` e `_menuFecha` em `src/som.js`). As outras continuam feitas na hora.
- Falas novas em `src/falas_30.js`.

## O que mudou na versão 2.9

- **Metal de fim de jogo pede nível**: adamantina só rende tudo no 85 e mithril no 95, na arma e na armadura (`rende`, `dominaArma` e `dominaPeca` em `src/dados.js`). Abaixo disso valem perto do melhor equipamento comum do nível.
- **Experiência** (2.9.2): inimigo mais de 10 níveis abaixo rende cada vez menos, até 10%; mais de 5 acima conta como 5, com teto por morte (`xpInimigo`). A barra cresce mais depois do 30 e o companheiro tem teto por morte.
- **Tinta de escamas** (2.9.1): na aba Pets, dragões e wyverns trocam para outra cor comum da mesma linhagem por moedas e cristais (`pintar` em `src/pets.js`).
- **Diferença de nível conta**: contra bicho mais de 25 níveis acima, o golpe entra cada vez menos, até 15% (`entra`).

## O que mudou na versão 2.8

- **Níveis mais longos**: a barra (`xpNivel` em `src/dados.js`) cresce mais que a experiência dos bichos, então cada nível custa mais caça que o anterior, até o 100. Um teste em `testes/dados.test.mjs` garante isso.
- **Roubo de vida com teto**: Runa de Água e peças que curam pelo golpe devolvem no máximo 3% da vida cheia por segundo (`ROUBO_MAX`, `sugar` em `src/jogador.js`).
- **Cartografia**: Lunor em Naelis e Bragi em Toldur, para toda cidade inicial ter quem venda mapa. O mapa dobrado marca todos no continente, no mapa da cidade e no minimapa (`src/cartografos.js`).
- Falas novas em `src/falas_28.js`.

## O que mudou na versão 2.7

- **Os quatro dias antes do barco**: centenas de falas novas em `src/falas_espera_mais.js` (rua por dia e por povo, crianças, guardas, balcões, conversas entre moradores, "Falar da viagem", roda de gente e quem se casou com você). O que você já ouviu vai no jogo salvo e só se repete quando a lista acaba (`nova` em `src/espera.js`).
- **Recomeço**: quem estava no meio da espera volta aos quatro dias, uma vez só (`recomecaEspera` em `src/espera_regras.js`).

## O que mudou na versão 2.6

- **Bichos que bastam**: toda terra aberta tem o suficiente para fechar no mesmo dia o maior contrato da Guilda (`src/bandos.js`), e bando vencido dá lugar a outro em dois minutos, longe dos olhos (`VOLTA_BANDO` em `src/luta.js`).
- **Ponto amarelo**: fica parado na porta do destino, sem mudar a cada terra; no minimapa, a bolinha pequena mostra a estrada. Se a terra da missão ficou sem bicho, ele leva a outra (`destino` e `_caca` em `src/missoes.js`).
- **Nascente Seca**: a água e as grades só ficam onde há parede dos dois lados. Na Forja e no Relógio nenhuma peça de parede cai na boca do corredor.
- **Falas novas** em `src/falas_26.js`.

## O que mudou na versão 2.5

Daqui em diante cada versão arruma uma cidade só. Esta é a **Cidade da União**.

- **Lago**: a água voltou (a serra levantava o fundo; `relevo` em `src/cidade_uniao.js`).
- **Gente na rua**: quem trava procura outro caminho de onde está, sem pular de lugar, e quem está no banco só levanta quando já sabe para onde ir (`src/gente.js`). Confira com `node testes/ruas_vivas.cjs uniao`. Cada loja sorteia os seus próprios fregueses.
- **Montanha**: não se sobe mais a parede da serra, nem de lado (`paredao` em `src/mundo.js`), e as pedras são sólidas.
- **Escadas, pouso e árvores**: a terra não sobra dos lados das escadas, o pouso dos dragões é um anel de laje no chão e nenhuma copa entra em casa.
- **Paredes**: salão redondo, torre dos lagartos, cachoeiras e grades das casas élficas não se atravessam mais (a torre e as grades valem para todas as cidades).
- **Câmera e sombra**: mastro fino não puxa a câmera; espremida num beco, ela esconde o herói em vez de entrar na cabeça dele (`src/main.js`). Borda de sombra lisa no jogo todo (`src/toon.js`).
- **Falas novas** em `src/falas_25.js`.

## O que mudou na versão 2.4

- **Câmera nas portas**: quem sai de uma construção aparece uns passos à frente da porta, e a câmera escolhe o lado sem parede, arco ou beiral na frente (`por` e `_nota` em `src/jogador.js`, `praFora` em `src/main.js`). Encostado numa parede ela olha de cima. A vista de cada porta vem pronta de `src/vistas.js`; refaça com `node ferramentas/vistas.cjs` quando uma cidade ganhar ou mudar de porta. Confira com `node testes/vista.cjs`.
- **Palácio da União**: as colunas das portas são sólidas, a câmera não passa das paredes do salão e os quadros ficam entre as colunas (`src/palacio_uniao.js`).
- **Gente nas portas**: ninguém é empurrado contra a parede ao desviar, e quem sai do caminho procura outro (`_cabe` e `_ida` em `src/gente.js`). Confira com `node testes/saida_cupula.cjs`.
- **Falas novas** em `src/falas_24.js`.

## O que mudou na versão 2.3

- **Cidade da União**: montanha gigante atrás do castelo, ligada à serra; sem o muro do oeste; estradas longe do paredão. A entrada do Coração da Serra fica no chão, ao pé da montanha (`src/entradas_fundas.js`). Entrada nova da Jazida em `src/boca_jazida.js`.
- **Equilíbrio**: 3 pontos por nível (saves antigos recebem os pontos de volta), adamantina mais forte, inimigos da Jazida mais fortes, menos minério por masmorra.
- **Encaixe com o chão**: a base de cada peça desce até o terreno (`_enterra` em `src/mundo.js`); pisos e degraus não engolem mais o pé.
- **Sem tranco nas viagens**: nenhum pedaço grande da montagem de uma cidade ou do Palácio na Nuvem roda de uma vez (`src/passagem.js`, `src/pouso.js`, `src/nuvem.js`). Meça com `node testes/passos.cjs`.
- **Texturas e paredes que piscavam**: confira com `node testes/tremula.cjs`; encaixes com `node testes/encaixe.cjs`.
- **Falas novas** em `src/falas_23.js`.
- **Brasmund**: o trilho suspenso contorna as casas por trás, nenhuma estaca fica na frente de porta (`suspenso` em `src/vilas_anas.js`) e toda forja tem portão.
- **Esquiva** avança um pouco mais, parado ou correndo (`node testes/dash.cjs`).
- **A fama corre**: reputação ganha numa cidade se espalha pelas outras (`espalha` em `src/memoria.js`).
- **Conversa em pleno voo**: o par continua na garupa enquanto você responde (`node testes/voo_papo.cjs`).
- **Em casa, sem armadura**: só a roupa aparece no corpo; a defesa continua valendo (`armadura` em `src/jogador.js`).
- **Cada Guilda tem o seu quadro**: bichos, material e masmorras saem das terras em volta da cidade (`TERRENO` e `MORA` em `src/guilda.js`).
- **Sala e quarto trocados**: o cômodo grande é a sala e o da direita é o quarto. Casa já mobiliada troca os móveis sozinha, uma vez (`trocaQuarto` em `src/planta.js`).
- `PROTOCOLO` 6: quem joga junto precisa da mesma versão.

## O que mudou na versão 2.2

- **Coração da Serra** (`adamante`, nível 85), ao pé da montanha da Cidade da União: pilares de ímã, três travas e Gorm. Dá esmeralda e adamantina. Conjunto e armas de adamantina em `src/armadura_heroi.js` e `src/dados.js`.
- **Jazida mais difícil** (`src/luta.js`, `src/masmorras_fundas.js`): só adamantina ou mithril machucam, poção não funciona, guardas protegem quem atira, bonecos miram em quem conjura, veio escuro bebe mana. Hrodmar tem três fases e uma casca que só as bigornas da arena racham.
- **Quatro dias antes do barco** (`src/espera.js`, contas em `src/espera_regras.js`, falas em `src/falas_espera.js`): falas de cada dia, desconto, fãs que cercam você, conversas com o par. `flags.ilha` guarda o dia do pedido.
- **Despedida e volta no porto** (`src/partida.js`), cerimônia e estátua na praça da União, crianças brincando de General.
- **Falas do dia a dia** em `src/falas_22.js`: cada frase de rua precisa da sua resposta em `RESP_22` (o teste cobra).
- `PROTOCOLO` 5: quem joga junto precisa da mesma versão.

## O que mudou na versão 2.1

- **Palácio na Nuvem secreto**: ele só passa no céu depois que a missão "O ferreiro que cansou do chão" começa, e nenhum ponto do mapa mostra onde está (`src/nuvem.js`, `src/missoes.js`).
- **Serra da Cidade da União**: larga, com vários picos, rocha exposta e degraus com mato, dos dois lados da cidade e para fora dela (`serraUniao` em `src/terra.js`). As estradas do Ermo e de Ishkar passam no vale entre as duas partes. Paredão não se sobe a pé.

## O que mudou na versão 2.0.1

- **Site novo**: jogo, wiki, downloads, atualização e o correio do multiplayer (`/api/sala`) moram em advan-rpg.netlify.app. O site antigo só atende quem ainda tem a 1.9.
- `MOTOR` 2 em `windows/app/main.js`: o endereço fica no programa, então o PC precisa do instalador inteiro desta vez.
- `ferramentas/navegador.py PASTA site` monta o site inteiro a partir do que `ferramentas/wiki/site.py` gerou. Sem `site`, sai só o jogo.

## O que mudou na versão 2.0

- **Cidade da União** (`src/cidade_uniao.js`): três andares, muralha e palácio no centro do continente. O Reino Lagarto desceu 400 m para ela caber (`TERRAS` e `VIAS` em `src/lugares.js`).
- **Palácio e Cúpula** (`src/palacio_uniao.js`, `src/sessao.js`, contas em `src/cupula.js`, textos em `src/falas_cupula.js`): turismo o dia todo, sessão das 13h às 20h, púlpito, votação e efeitos em preço, rota e Guilda. Teste: `testes/cupula.cjs`.
- **Ilha sem Nome e Jazida do Primeiro Metal**: pedido das coroas (`faltaParaLanca`), barco pilotado pela pessoa e masmorra de nível 95 em diante. Antes do pedido a sombra do mar continua matando.
- **Ferreiro Divino** (`src/nuvem.js`, `src/palacio_nuvem.js`): nuvem puxada por quatro dragões sobre o reino anão, das 6h às 18h, só para companheiro voador no nível 70. Forja o mithril, uma peça por vez (`FORJA_DIVINA` em `src/dados.js`). Teste: `testes/nuvem.cjs`.
- **Esmeralda do gelo** na Geleira Rachada.
- Vida e mana cheias ao abrir um jogo salvo.
- Falas novas em `src/falas_uniao.js` e `src/falas_cupula.js`.

## O que mudou na versão 1.9

- **Experiência que se vê** (`src/xp.js`): bolinhas de luz saem do inimigo e perseguem quem ganhou. O valor entra quando chegam; salvar ou trocar de lugar no meio do voo paga na hora.
- **Masmorra dividida**: a experiência de um vale para todos que estão dentro, longe ou parados (`_xpLonge` e `dividiu` em `src/junta.js`).
- **Aliança** (`src/alianca.js`): contratos da Guilda valem para os aliados, e o que um faz conta para os dois. Os de aliados não ocupam vaga. Teste das três coisas: `testes/alianca.cjs xp` e `testes/alianca.cjs guilda`.
- **Menu com abas verticais**: janela `telao` (`www/estilo.css`), abas empilhadas à esquerda e conteúdo no resto. Lojas e criação de personagem seguem com abas no alto.
- **Pescoço dos dragões**: `mecha` (`src/geo.js`) deixava o tubo dar meia-volta quando a curva cruzava a direção de fora. Sete dragões estavam assim. Teste: `testes/tubos.test.mjs`. Fotos de perfil: `node ferramentas/wiki/perfil.cjs PASTA`.
- **Masmorra em dupla**: mastro e selo disparam dentro do `quieto()`, e o aviso não saía para o amigo.
- Falas novas em `src/falas_19.js`.

## O que mudou na versão 1.8.1

- **Missões no mundo do amigo**: quem visita segue com as próprias missões. Antes elas ficavam paradas, e quem entrava logo depois de terminar uma missão do começo perdia a seguinte para sempre, sem arma, estilo nem elemento.
- `retomar` em `src/missoes.js` devolve a missão do começo que falta a quem já ficou sem ela, ao carregar o jogo. Teste: `testes/comeco_amigos.cjs`.

## O que mudou na versão 1.8

- **Progressão até o 100**: 3 pontos por nível, até 100 por atributo (`PONTOS_NIVEL`, `NIVEL_MAX`, `AT_MAX`). XP, ovos e itens de masmorra 35% mais difíceis (`xpNivel` e `RARO` em `src/dados.js`, `temOvo` em `src/estado.js`). Quem já jogava recebe os pontos que faltavam (`acertaPontos`).
- **Cinco masmorras** (`src/masmorras_fundas.js`, entradas em `src/entradas_fundas.js`, bichos em `src/bichos_novos.js` e `src/bichos_fundos.js`), com chefe, arma e armadura. Testes: `masmorra_lisa.cjs` (quadros, peças que somem, bichos fora do chão), `masmorras_dupla.cjs` (a dois), `flutua.cjs`, `paredes.cjs` e `masmorras.cjs`.
- **Garupa** (`src/carona.js`): o amigo sobe atrás na montaria e voa junto. Teste: `testes/garupa.cjs`.
- **Seis companheiros**: panda-vermelho, axolote, mariposa da lua, pinguim, camaleão e fênix.
- O contorno da copa em que a câmera entrou não é mais desenhado (`copa` em `src/toon.js`): a tela não escurece mais dentro das árvores.
- Falas novas em `src/falas_18.js`. Fotos das masmorras para a wiki: `ferramentas/wiki/lugares.cjs`.

## O que mudou na versão 1.7

- **Armas de chefe**: `LENDARIAS` em `src/dados.js`, desenho em `src/armas_chefe.js`. A arma leva `lenda` com o nome interno; `lendaDe` e `multArma` em `src/estado.js` dão a ficha e o dano. Queda em `_armaDoChefe` (`src/main.js`).
- **Doze peças de armadura de chefe** (`src/armadura_chefes.js`): os dezesseis chefes têm a sua. Fotos de tudo: `node testes/espolios.cjs pasta`.
- **Troca entre amigos** (`src/troca.js`, contas em `src/troca_regras.js`). Teste: `testes/troca.cjs`.
- Masmorra vencida: quando um sai, os outros saem junto (mensagem `sm`). Bandos e chefe derrotados longe de alguém não nascem mais de novo para essa pessoa (`_placar` em `src/junta.js`). Teste: `testes/masmorra_fim.cjs`.
- Falas novas em `src/falas_17.js`.

## O que mudou na versão 1.6

- **Masmorra com amigos**: quem entra chama os outros (mensagem `cv`), e cada um entra de onde estiver pelo convite na tela, tecla N, ou pela janela de amigos (`naMasmorra` em `src/visita.js`). Na saída, volta para onde estava.

## O que mudou na versão 1.5

- **Visitar o amigo** (`src/visita.js`): entrar na casa dele, com móveis, pets e quem mora lá, pela janela de amigos ou pela porta; e ir até onde ele está. A visita só olha: nada da casa entra no jogo salvo dela.
- O pet que segue a pé aparece para os amigos. Falas novas em `src/falas_visita.js`.

## O que mudou na versão 1.4

- **Jogar com amigos por código ou link**, até quatro pessoas, entre site, Windows e Android. Como funciona por dentro: `servidor/LEIA.md`.
- **No navegador**, em `/jogar/`: é o mesmo `www/` do APK mais a pasta `navegador/` (tela cheia, aviso ao fechar), montado por `ferramentas/wiki/site.py`.
- Falas novas em `src/falas_14.js`.

## O que mudou na versão 1.3.3

- **Três personagens** no mesmo aparelho (`E.espacos` em `src/estado.js`). O jogo antigo é o espaço 1; criar outro não apaga ninguém.
- O instalador do Windows só é refeito quando `MOTOR` muda (`windows/instalador.json`); as versões seguintes chegam pela atualização do próprio jogo.

## O que mudou na versão 1.3.2

- O jogo procura atualizações em [advan-rpg.netlify.app](https://advan-rpg.netlify.app/wiki/#baixar), no PC e no Android. Quem está na 2.0 ou antes instala a 2.0.1 uma vez pelo site novo.
- No PC a atualização baixa só o pacote do jogo (poucos MB), conferido pela assinatura. O instalador inteiro só vem quando o programa em volta muda (`MOTOR` em `windows/app/main.js`).
- Para lançar: `android/build_apk.py`, `windows/pacote.py` e `ferramentas/wiki/site.py`, nessa ordem. `windows/build_exe.py` vem antes do pacote só quando o `MOTOR` muda.

## O que mudou na versão 1.3.1

- Nadando, o botão de esquiva vira **pulo**: perto da margem, do píer ou da ponte, ele tira você da água.
- As pessoas escolhem um lado para desviar. Quem é atropelado cai, levanta e reclama.
- Pets andam por cima das pontes e dos píeres, sem cair embaixo.
- O Palácio de Vidro de Moinho Claro é uma estufa por dentro também.
- Pontes alinhadas com as estradas; casas, barracas, plantas e escadas fora do caminho.
- Quem está trabalhando só vira a cabeça para olhar você. Pernas certas nas cadeiras e saias que acompanham a corrida.
- Cachoeira, rochas, portas, bandeiras e o pescoço do dragão de água arrumados.

## O que mudou na versão 1.3

- **O Reino Lagarto inteiro**, no sudeste: Ssathra, a capital do oásis; Zharuma, a cidade da colina; Nasskara, dentro de uma caverna; Ishkar, das fontes quentes; Tizzal, do cacau; Muzzga, sobre a água; e Izzara, do sal. Entre elas, a Savana Dourada e as Dunas do Oriente.
- **Mais cinco cidades nos outros reinos**: Altaneira e Moinho Claro, no Reino Humano; Ruvanel, Ismirel e Thalorien, no Reino Élfico.
- Dá para nascer lagarto, com nove espécies para escolher. Você começa em Ssathra.
- Uma história principal nova, sobre a água que está sumindo, e mais 13 missões de moradores.
- Duas masmorras: Nascente Seca (nível 45) e Túmulo da Rainha (nível 49).
- Doze casas novas à venda.
- **Bússola e mapa do continente que se toca**: abra uma cidade, marque o ponto exato e siga a agulha no canto da tela.
- Camelo e antílope para montar, e o ovo de areia.
- Brasmund, Ishkar e Muzzga também guardam rancor da guerra. Cada uma tem uma missão que resolve.
- **Bônus: mais falas** para os moradores de todos os reinos. Toda atualização grande vai trazer mais.
- Dá para entrar nos dois navios de Porto Bruma, que agora são sólidos.
- Consertos: quem vem abraçar larga antes o que tem na mão, e ninguém mais tropeça no estrado de Ilvaran.

## O que mudou na versão 1.2.1

- **Trilha sonora nova**: 31 músicas novas, 44 no total. Vilas, capital, porto, estradas, mata, cavernas, elfos, anões, noite, lojas, tavernas, lutas e chefes têm cada um a sua lista.
- As músicas se revezam com um respiro entre elas, sem repetir a que acabou de tocar. Sair de uma loja ou de uma luta retoma a música de antes.
- Instrumentos novos: piano, alaúde, violino, clarineta, trompa, marimba, sino e coro.

## O que mudou na versão 1.2

- **Árvore de habilidades do Fogo**: 34 habilidades, 17 para cada tipo de mana, nos ramos Ataque, Controle e Corpo. Você ganha um ponto por nível e pode pôr até três em cada uma. No nível 25 dá para aprender **Magma** com Haldor ou **Explosão** com Runa, e no 40 abre o golpe supremo. Os outros três elementos ganham as árvores deles depois.
- Leve até cinco habilidades: a quarta vaga abre no nível 10 e a quinta no 20. Troque quando quiser, fora da luta.
- Botão **Seguir** em qualquer tarefa: missões, contratos da Guilda, cartas da fama e pedidos dos moradores. Ela fica no canto da tela, com o ponto no mapa.
- **Pouso** perto de cada casa: os bichos grandes demais para a sala moram lá quando crescem. Faça carinho e escolha quem vai com você.
- Dentro de casa os pets se espalham em vez de ficar todos no mesmo canto.
- Manoplas mais robustas e encaixadas nas mãos. Só algumas têm garras.
- No PC, a roda do mouse rola os menus.
- Na wiki, os melhores conjuntos por elemento, estilo de luta e raça.

## O que mudou na versão 1.1

- **O Reino Anão inteiro**, nas montanhas do nordeste. Toldur, a vila do portão; Karn Dhur, a capital dentro da montanha, em volta da Grande Forja; Brasmund, a cidade das forjas e dos trilhos; Nevrak, a vila da neve; e Dhurgan, a vila que desabou na guerra. Moradores com rotina, lojas, cinco casas à venda, 15 missões e uma história principal.
- Dá para nascer anão: você começa em Toldur.
- Duas masmorras novas: Forja Abandonada (nível 37) e Poço Sem Fundo (nível 41).
- Signe e Torvald entram na lista de quem aceita casar.
- Dez pets novos, ovo de folha e ovo de pedra, e quatro montarias: cabra, cervo, urso e grifo, que voa. Os pets atacam mais rápido e sempre. Dragões de olhos mais afiados.
- Casa viva: sente, deite, faça carinho nos pets, que agora andam pela casa toda. Quem mora com você também faz carinho neles e abraça você.
- Aparência, na tela Personagem: o visual de uma peça com os atributos de outra.
- Muito mais conversa: opção “Conversar”, com perguntas dos dois lados, e respostas que combinam com o que foi dito.
- Calçamento novo nas cidades.
- Sem setas no chão. Toda missão mostra um ponto amarelo no mapa.
- Grutas com paredão de pedra contínuo, sem parede invisível.
- Consertos: voar baixo não joga mais você por cima das casas, a tremedeira ao malhar acabou, e a picareta bate com a ponta.

## O que mudou na versão 1.0.2

- As masmorras agora têm nível fixo, em escada: Caverna dos Goblins (2), Mata das Ervas (4), Mina Velha (7), Labirinto de Espinhos (10), Ninho da Seda (13), Cripta dos Sem-Nome (16), Forte dos Desertores (19), Templo Afogado (22), Gruta que Canta (25), Raízes Fundas (29) e Santuário da Lua (33). Cada profundidade é mais forte que a anterior.
- O nível aparece na porta, no mapa e na missão. Se a masmorra for forte demais, o jogo diz qual combina com você.
- Masmorra de nível alto dá baú e chefe melhores.
- Dá para passear muito mais longe das cidades. A sombra só pega a 160 metros da última terra conhecida (eram 50) e avisa bem antes.

## O que mudou na versão 1.0.1

- Toque no balão de fala para responder (no PC, clique ou aperte G). A pessoa responde de volta, e dá para se meter na conversa dos outros.
- Missão nova em Ilvaran, com a Sidonea: "A árvore que atravessou a ponte". Conserte as duas pontes partidas, dando a volta nos troncos.
- Árvores que travavam duas escadas de Ilvaran e uma ponte de Sirelen saíram do caminho.

## O que mudou na versão 1.0

- O Reino Élfico inteiro, no sudoeste: Naelis, a vila na copa das árvores; Ilvaran, a capital do rei Vaelorn; Sirelen, a cidade da seda; Lethien, em cima do lago; e Cinzaflor, a vila que a guerra queimou e que fica verde de novo com a sua ajuda. Cada uma tem moradores com rotina, lojas, uma casa à venda e missões.
- Dá para começar o jogo como elfo, em Naelis.
- História nova: quem ainda quer a guerra, e o que aconteceu com o irmão da Lírien. Ilvaran e Cinzaflor desconfiam de quem não é elfo, até você mudar isso.
- Mundo aberto de verdade: o mapa não é mais uma fila de cidades. Quatro terras livres entre as cidades humanas, um bosque élfico, e caminho a pé de qualquer cidade para qualquer outra.
- Oito masmorras novas, cada uma com o seu truque: candeias, sinos, selos na água, teias, cristais, labirinto que muda, raízes que fecham o túnel e espelhos de luar.
- Os inimigos acompanham o seu nível. Ninguém mais cai com um golpe só porque você passou do nível 40.
- Companheiros vão até o nível 70.
- Dezenove cabelos novos em mechas, com franja, laterais e nuca que se misturam.
- Dois novos pares: Lio, tecelão de Sirelen, e Ysmere, capitã de Ilvaran.
- Muito mais conversas na rua, em casa e com quem anda com você.
- Mapa do reino élfico à venda, com as duas masmorras marcadas.

## O que mudou na versão 0.5.1

- Muito mais leve no celular: pessoas, bichos, festas e cidades se montam aos poucos, e a próxima cidade fica pronta antes de você chegar à divisa.
- As sombras de árvores e casas não se formam mais à vista, nem riscam as paredes.
- Para responder às conversas na rua agora são 25 segundos.
- A festa e o desfile de Valdória também acontecem para quem chega pela estrada.

## O que mudou na versão 0.5

- Três cidades novas: Cinzal, a vila da mina; Marco Partido, na fronteira, onde nem todo mundo perdoou a guerra; e Porto Bruma, no mar. Têm lojas, casas à venda, oito missões e carroça.
- Moradores com rotina: trabalham, almoçam, vão à taverna e dormem em casa. Eles lembram do que você fez, e a sua fama muda de cidade para cidade.
- Quatro novos pares: Bruna, Caelum, Zarra e Dr. Edmund. Quem se casa com você segue junto, luta, sobe na garupa e se muda para a sua casa.
- Nove histórias pessoais, cada uma com uma lembrança permanente.
- Dragões por elemento e vocação, com golpes supremos e cores raras. Lobo e javali podem virar companheiros, e domador agora é profissão.
- Casas com sala, quarto, cozinha, banheiro e canto dos pets. Dá para cozinhar, tomar banho e pagar a reforma das casas baratas.
- Loja própria, com vitrine, preços, fregueses e ajudante.
- Fama em seis caminhos, com cartas, títulos e estátua na praça. E encomendas malucas.
- Treino com halteres, saco e barra. O corpo muda aos poucos.
- Corpos novos para cada raça, e o cabelo pode ser trocado no menu.
- Expedições sem cartas no meio da luta: o embalo fortalece sozinho.
- Ninguém mais some na frente da câmera.
- Mais leve no celular: as cidades se montam aos poucos durante a viagem e as distantes saem da memória. Os mapas ficaram nítidos.

## O que mudou na versão 0.4.1

- Doze cortes de cabelo novos, em camadas: Repicado, Lobo, Cortina, Franja caída, Topete, Para trás, Juba, Samurai, Maria-chiquinha, Princesa, Cachos de baile e Dreads.
- Nas lojas de roupa e no guarda-roupa, a câmera não fica mais atrás de paredes e móveis.

## O que mudou na versão 0.4

- Pets: ovos em ninhos, lojas, baús e chefes. Nascem gato, cachorro, pônei, galinha, lagarto bebê, wyvern, dragão e dragão terrestre. Eles seguem, aprendem, ajudam na luta e moram na sua casa.
- O cavalo agora é um pet: chega potro e dá para montar no nível 5. Dragão terrestre leva você no nível 20.
- Dragão no nível 20 voa: Espaço sobe e Shift desce. No celular, use as setas.
- As casas não surgem mais do nada: a cidade vizinha fica desenhada ao longe, também na volta de caverna.
- Estrada Real com curvas e morros, e a cidade vira estrada aos poucos.
- Valdória redonda, toda de casas ricas viradas para a praça. O desfile tem caminho livre entre as barracas.
- Céu com nuvens e dias de sol.
- Dormir voltou para a cama, com a hora de acordar à sua escolha. Quem dorme demais leva bronca do par.
- Casou, ganhou: a mobília do par vai para você colocar onde quiser.
- Seis conjuntos de armadura novos, 44 peças ao todo.
- Ninguém ataca em zona segura. As pessoas abrem caminho para a montaria, sentam no lugar certo e somem quando ficam na frente da câmera.

## O que há no jogo

- Criação de personagem humano, elfo, anão ou lagarto: corpo, rosto, cabelo, cor da mana e cada peça de roupa.
- Quatro reinos e vinte e sete cidades. No Reino Humano: Barrovelho, Valdória, Cinzal, Marco Partido, Porto Bruma, Altaneira e Moinho Claro. No Reino Élfico: Naelis, Ilvaran, Sirelen, Lethien, Cinzaflor, Ruvanel, Ismirel e Thalorien. No Reino Anão: Toldur, Karn Dhur, Brasmund, Nevrak e Dhurgan. No Reino Lagarto: Ssathra, Zharuma, Nasskara, Ishkar, Tizzal, Muzzga e Izzara. Entre elas, terras livres com bichos e masmorras.
- Mana Interna ou Externa, com terra, fogo, água e vento.
- Vinte expedições, cada uma com o seu mecanismo. Quem cai perde parte do que juntou naquela saída.
- 101 missões e contratos da Guilda; mineração, forja, runas, poções, cozinha, doma, banca e loja própria.
- Mapas da cartógrafa, vinte e nove casas para comprar e mobiliar, e doze pessoas adultas com quem casar.

## Montar

```
npm install
node ferramentas/montar.mjs                 # src/ vira www/jogo.js
npm test                                    # confere os dados e procura nomes que não existem
npm run joga                                # joga o começo inteiro (precisa do Playwright)
node testes/colisao.cjs                     # varre os mapas atrás de parede vazada ou invisível
node testes/fisica.cjs PASTA espada agua    # partes: agua chao parede porte luta rua mata mina caverna
node testes/folhas.cjs PASTA                # fotos de cabelos, barbas, bichos e armas
node testes/flutua.cjs                      # procura peças soltas no ar ou enfiadas umas nas outras
node testes/soltos.cjs                      # bichos de pasto, pássaros e moinhos
node testes/espacos.cjs                     # três personagens: um nunca grava por cima do outro
node testes/salvo.cjs                       # exportar e trazer o jogo salvo
node testes/provador.cjs atelie1 PASTA      # câmera ao trocar de roupa (atelie1, maison, casa:barro1, casa:nobre1)
node testes/lojas.cjs barrovelho            # entra e sai de cada loja (ou valdoria)
node testes/cavalo.cjs compra               # partes: compra divisa briga sono
node testes/pets.cjs voo                   # partes: segue luta ovo voo terrestre casa
node testes/npcs.cjs                       # partes: cavalo camera segura sentar
node testes/controles.cjs pc                # cursor livre (pc) e analógico fixo (toque)
node testes/portao.cjs                      # portão de Valdória com e sem mapa
node testes/cidades.cjs missoes             # partes: cancela missoes rancor carroca andar
node testes/elfos.cjs subir naelis          # partes: subir lojas gente casa rancor (cidade), missoes 1 ou 2, par lio ou ysmere
node testes/masmorras.cjs luar 3            # uma masmorra, numa profundidade
node testes/comeco_elfo.cjs                 # o começo de quem nasce elfo (também comeco_anao e comeco_lagarto)
node testes/atlas.cjs 0                     # bússola, mapa do continente e caminhos até cada cidade (partes 0 a 2)
node testes/viagem.cjs                      # atravessa o mundo: regiões montadas no caminho, sem tranco (pc ou celular)
node testes/rotina.cjs horas                # partes: horas rua balao noite memoria loja par ajuda porta novos historias1 a 3
node testes/antigo.cjs ARQUIVO.json         # um jogo salvo antigo abre e grava sem perder nada
node testes/peso.cjs                        # triângulos por qualidade e vazamento entre regiões
python3 android/build_apk.py --chave CHAVE  # APK em releases/
python3 windows/build_exe.py                # instalador em releases/ (precisa do NSIS e do Pillow)
```

Antes de cada versão, aumente `versionCode` e `versionName` em `android/versao.json` e envie o APK e o instalador no mesmo envio: é dessa pasta que o jogo instalado baixa a atualização.

A chave de assinatura não fica no repositório. O APK só aceita a chave cuja impressão está em `android/certificado-sha256.txt`.

## Pastas

- `src/`: o jogo (Three.js, sem imagens prontas: personagens, cidades e ícones são desenhados por código).
- `www/`: página, estilo e mapa.
- `android/` e `windows/`: os aplicativos e seus instaladores.
