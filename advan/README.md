# Advan

RPG de mundo fixo com expedições, para Android e Windows. Funciona sem internet, e com ela dá para jogar com amigos. Também roda no navegador: https://advan-rpg.netlify.app/ Por lukixinin.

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

- **Progressão até o 100**: 4 pontos por nível, até 100 por atributo (`PONTOS_NIVEL`, `NIVEL_MAX`, `AT_MAX`). XP, ovos e itens de masmorra 35% mais difíceis (`xpNivel` e `RARO` em `src/dados.js`, `temOvo` em `src/estado.js`). Quem já jogava recebe os pontos que faltavam (`acertaPontos`).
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
- Aba Aparência, no Equipamento: o visual de uma peça com os atributos de outra.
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
- Casas com cozinha, sala, banheiro e canto dos pets. Dá para cozinhar, tomar banho e pagar a reforma das casas baratas.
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
