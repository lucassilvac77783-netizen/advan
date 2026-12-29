// Onde fica cada coisa no mapa: um lugar só para o mundo, as missões e a luz guia usarem os mesmos números.

/* ---------- o mundo visto de cima ---------- */
/** o retângulo de cada região no mundo: centro (x, z) e tamanho (l por p), em metros. x cresce para o leste, z para o sul.
 *  Cidade nova entra aqui antes de ser construída, para o lado que o desenho do mapa (docs/advan/gerador-mapa) manda, nunca só na fila. Duas regiões se tocam pela beira e não se cobrem.
 *  sujo: fuligem de mina ou de guerra em volta de um ponto da região */
export const TERRAS = {
  valdoria: { x: -697, z: 2, l: 244, p: 260 },
  porto: { x: -837, z: 247, l: 220, p: 230 },
  estrada: { x: -335, z: 2, l: 480, p: 260 },
  barrovelho: { x: 0, z: 0, l: 190, p: 190 },
  cinzal: { x: 195, z: 2, l: 200, p: 190, sujo: { x: 2, z: -6, r: 86, cor: '#756a70' } },
  marco: { x: 195, z: 197, l: 190, p: 200, sujo: { x: 0, z: -12, r: 74, cor: '#b3a48c' } },
  // as terras livres: campo, estrada e masmorra
  norte: { x: -335, z: -238, l: 480, p: 220 },
  brejo: { x: -569, z: 242, l: 316, p: 220 },
  velha: { x: -253, z: 232, l: 316, p: 200 },
  campos: { x: 2.5, z: 196, l: 195, p: 202 },
  // o reino élfico, para baixo do rio da fronteira
  naelis: { x: 230, z: 397, l: 200, p: 200 },
  bosque: { x: 17.5, z: 397, l: 225, p: 200 },
  cinzaflor: { x: -195, z: 414.5, l: 200, p: 165, sujo: { x: 6, z: 4, r: 70, cor: '#8a8078' } },
  ilvaran: { x: -20, z: 627, l: 260, p: 260 },
  sirelen: { x: -255, z: 597, l: 210, p: 200 },
  lethien: { x: 345, z: 592, l: 210, p: 190 },
  // o reino anão, a leste, em volta da montanha. sub: fica por baixo de outra região e só se entra pela porta
  toldur: { x: 395, z: 135, l: 200, p: 190 },
  trovao: { x: 407.5, z: -25, l: 225, p: 130 },
  brasmund: { x: 470, z: -190, l: 200, p: 200, sujo: { x: 0, z: 4, r: 84, cor: '#5f5658' } },
  nevrak: { x: 670, z: -160, l: 200, p: 200 },
  pico: { x: 640, z: 60, l: 240, p: 240 },
  dhurgan: { x: 640, z: 280, l: 200, p: 200, sujo: { x: 0, z: 6, r: 78, cor: '#9a8f86' } },
  ermo: { x: 437.5, z: 315, l: 205, p: 170 },
  karn: { x: 660, z: 14, l: 152, p: 228, sub: 'pico', porta: [630, 92] },
  // duas cidades humanas ao norte e três élficas nas beiras do reino
  altaneira: { x: -690, z: -238, l: 230, p: 220 },
  moinho: { x: 20, z: -205, l: 230, p: 220 },
  ruvanel: { x: 225, z: 787, l: 230, p: 200 },
  ismirel: { x: -460, z: 530, l: 200, p: 200 },
  thalorien: { x: -250, z: 800, l: 200, p: 206 },
  // no meio dos quatro reinos, a cidade que é de todos. O reino lagarto começa depois dela
  uniao: { x: 660, z: 600, l: 420, p: 400 },
  // o reino lagarto, no sudeste: do pântano ao deserto, e do deserto ao mar
  muzzga: { x: 550, z: 895, l: 200, p: 190 },
  tizzal: { x: 550, z: 1090, l: 200, p: 200 },
  ishkar: { x: 840, z: 305, l: 200, p: 190 },
  savana: { x: 775, z: 940, l: 250, p: 200 },
  zharuma: { x: 1005, z: 1000, l: 210, p: 200 },
  ssathra: { x: 775, z: 1155, l: 250, p: 230 },
  dunas: { x: 1015, z: 1205, l: 230, p: 210 },
  izzara: { x: 1060, z: 1415, l: 220, p: 210 },
  nasskara: { x: 1030, z: 1128, l: 152, p: 200, sub: 'dunas', porta: [1060, 1206] },
  // fora do continente, a oeste. Só existe para quem recebeu o pedido da Cúpula (abreIlha)
  ilha: { x: -1437, z: 330, l: 260, p: 240, longe: true },
};
/** o que se vê de cima: tudo menos o que fica debaixo da terra */
export const SOLO = Object.entries(TERRAS).filter(([, t]) => !t.sub && !t.longe), TODO_SOLO = Object.entries(TERRAS).filter(([, t]) => !t.sub);
/** as regiões que já dá para ver e visitar */
export const ABERTAS = Object.keys(TERRAS).filter((id) => !TERRAS[id].longe);
/** a ilha entra no mundo (ou sai, ao trocar de personagem). Devolve se mudou */
export function abreIlha(v) { const tem = ABERTAS.includes('ilha'); if (tem === !!v) return false; if (v) { SOLO.push(['ilha', TERRAS.ilha]); ABERTAS.push('ilha'); } else { SOLO.splice(SOLO.findIndex(([id]) => id === 'ilha'), 1); ABERTAS.splice(ABERTAS.indexOf('ilha'), 1); } return true; }
/** o mar que o barco navega, em pontos do mundo: de Porto Bruma até um pouco depois da ilha */
export const ROTA_MAR = { x0: -1660, x1: -860, z0: -40, z1: 640 };
export const noMar = (x, z) => x > ROTA_MAR.x0 - 40 && x < ROTA_MAR.x1 + 40 && z > ROTA_MAR.z0 - 40 && z < ROTA_MAR.z1 + 40;
/** o vão do túnel de Karn Dhur, no mundo: do lado de fora manda o pico, passando de `entra` manda a cidade */
export const TUNEL = { x: 630, meia: 3.4, piso: 8, z0: 72, z1: 102, entra: 88, sai: 93 };
/** todos os túneis: a cidade de baixo e o vão por onde se entra nela */
export const TUNEIS = { karn: TUNEL, nasskara: { x: 1060, meia: 3.4, piso: 2, z0: 1186, z1: 1216, entra: 1202, sai: 1207 } };
/** por onde se passa de uma região para a outra: o ponto no mundo, em cima da divisa, e metade da largura da passagem */
export const PASSAGENS = [
  { entre: ['estrada', 'barrovelho'], x: -95, z: 2, meia: 38 }, { entre: ['barrovelho', 'cinzal'], x: 95, z: 2, meia: 8 }, { entre: ['cinzal', 'marco'], x: 235, z: 97, meia: 14 },
  { entre: ['estrada', 'valdoria'], x: -575, z: 2, meia: 8 }, { entre: ['valdoria', 'porto'], x: -797, z: 132, meia: 8 },
  { entre: ['estrada', 'brejo'], x: -548, z: 132, meia: 30 }, { entre: ['brejo', 'porto'], x: -727, z: 188, meia: 30 }, { entre: ['estrada', 'velha'], x: -235, z: 132, meia: 40 }, { entre: ['velha', 'campos'], x: -95, z: 141, meia: 30 }, { entre: ['campos', 'marco'], x: 100, z: 190, meia: 30 },
  { entre: ['barrovelho', 'campos'], x: 84, z: 95, meia: 10 }, { entre: ['brejo', 'velha'], x: -411, z: 236, meia: 40 }, { entre: ['estrada', 'norte'], x: -197, z: -128, meia: 40 }, { entre: ['estrada', 'norte'], x: -453, z: -128, meia: 40 },
  { entre: ['marco', 'naelis'], x: 190, z: 297, meia: 26 }, { entre: ['campos', 'bosque'], x: 0, z: 297, meia: 34 }, { entre: ['naelis', 'bosque'], x: 130, z: 420, meia: 30 }, { entre: ['naelis', 'lethien'], x: 285, z: 497, meia: 26 }, { entre: ['bosque', 'ilvaran'], x: -10, z: 497, meia: 26 },
  { entre: ['bosque', 'cinzaflor'], x: -95, z: 410, meia: 30 }, { entre: ['velha', 'cinzaflor'], x: -200, z: 332, meia: 30 }, { entre: ['cinzaflor', 'sirelen'], x: -240, z: 497, meia: 26 }, { entre: ['sirelen', 'ilvaran'], x: -150, z: 610, meia: 26 },
  { entre: ['cinzal', 'toldur'], x: 295, z: 70, meia: 14 }, { entre: ['cinzal', 'trovao'], x: 295, z: -8, meia: 12 }, { entre: ['toldur', 'trovao'], x: 400, z: 40, meia: 30 }, { entre: ['trovao', 'brasmund'], x: 440, z: -90, meia: 30 }, { entre: ['brasmund', 'nevrak'], x: 570, z: -170, meia: 26 },
  { entre: ['nevrak', 'pico'], x: 750, z: -60, meia: 9 }, { entre: ['trovao', 'pico'], x: 520, z: 25, meia: 9 }, { entre: ['pico', 'dhurgan'], x: 640, z: 180, meia: 30 }, { entre: ['toldur', 'ermo'], x: 420, z: 230, meia: 26 }, { entre: ['ermo', 'dhurgan'], x: 540, z: 320, meia: 26 }, { entre: ['pico', 'karn'], x: 630, z: 90, meia: 4, tunel: true },
  { entre: ['norte', 'altaneira'], x: -575, z: -240, meia: 20 }, { entre: ['valdoria', 'altaneira'], x: -700, z: -128, meia: 14 }, { entre: ['barrovelho', 'moinho'], x: -10, z: -95, meia: 12 }, { entre: ['norte', 'moinho'], x: -95, z: -196, meia: 20 },
  { entre: ['ilvaran', 'ruvanel'], x: 110, z: 724, meia: 24 }, { entre: ['lethien', 'ruvanel'], x: 290, z: 687, meia: 26 }, { entre: ['sirelen', 'ismirel'], x: -360, z: 582, meia: 26 }, { entre: ['sirelen', 'thalorien'], x: -250, z: 697, meia: 26 },
  { entre: ['lethien', 'uniao'], x: 450, z: 545, meia: 26 }, { entre: ['ermo', 'uniao'], x: 472, z: 400, meia: 26 }, { entre: ['uniao', 'muzzga'], x: 496, z: 800, meia: 26 }, { entre: ['dhurgan', 'ishkar'], x: 740, z: 318, meia: 24 }, { entre: ['muzzga', 'savana'], x: 650, z: 915, meia: 30 }, { entre: ['ishkar', 'uniao'], x: 826, z: 400, meia: 26 },
  { entre: ['savana', 'zharuma'], x: 900, z: 975, meia: 24 }, { entre: ['savana', 'ssathra'], x: 770, z: 1040, meia: 24 }, { entre: ['muzzga', 'tizzal'], x: 560, z: 990, meia: 26 }, { entre: ['tizzal', 'ssathra'], x: 650, z: 1126, meia: 24 }, { entre: ['ssathra', 'dunas'], x: 900, z: 1190, meia: 24 },
  { entre: ['zharuma', 'dunas'], x: 1000, z: 1100, meia: 24 }, { entre: ['dunas', 'izzara'], x: 1036, z: 1310, meia: 26 }, { entre: ['dunas', 'nasskara'], x: 1060, z: 1204, meia: 4, tunel: true },
];
/** as estradas que cortam mais de uma região, em pontos do mundo. l: largura */
export const VIAS = [
  { l: 4.4, pts: [[-541, 5], [-537, 18], [-536, 42], [-534, 74], [-538, 106], [-548, 132], [-558, 152], [-588, 172], [-640, 184], [-690, 187], [-727, 188], [-752, 189], [-772, 191], [-785, 194]] }, // portão da capital a Porto Bruma
  { l: 4, pts: [[-295, -34], [-332, -30], [-372, -25], [-412, -6], [-448, 20], [-480, 48], [-503, 68], [-522, 82], [-535, 92]] }, // Estrada Real a Porto Bruma
  { l: 4, pts: [[-400, 52], [-383, 62], [-365, 74], [-335, 78], [-295, 94], [-260, 114], [-235, 132], [-205, 144], [-158, 147], [-120, 142], [-95, 141], [-72, 148], [-52, 154], [-28, 158], [10, 174], [48, 191], [100, 190], [141, 190], [165, 188], [177, 187]] }, // caverna a Marco Partido
  { l: 4, pts: [[67, 40], [63, 54], [62, 70], [72, 84], [84, 95], [91, 112], [93, 140], [98, 166], [112, 182], [135, 190]] }, // Barrovelho a Marco Partido
  { l: 3.4, pts: [[-24, 160], [-18, 186], [-8, 212], [-2, 234], [0, 252], [0, 272], [0, 297], [5, 326], [10, 355], [4, 384], [-6, 418], [-14, 450], [-10, 497], [-12, 530], [-16, 560], [-20, 590], [-20, 612]] }, // pela ponte nova, pelo Bosque das Lanternas, até Ilvaran
  { l: 4, pts: [[189, 262], [189, 281], [189, 303], [196, 322], [208, 345], [222, 368], [230, 385], [232, 397]] }, // Marco Partido a Naelis
  { l: 3.4, pts: [[232, 397], [205, 411], [170, 419], [130, 420], [95, 424], [62, 414], [32, 402], [4, 394], [-28, 402], [-60, 409], [-95, 410], [-125, 412], [-160, 415], [-192, 415]] }, // Naelis a Cinzaflor, por dentro do bosque
  { l: 3.4, pts: [[232, 397], [238, 420], [250, 446], [269, 472], [285, 497], [300, 520], [320, 546], [338, 560]] }, // Naelis a Lethien
  { l: 3.4, pts: [[-196, 238], [-194, 262], [-196, 283], [-198, 305], [-200, 332], [-202, 360], [-198, 388], [-192, 415], [-204, 442], [-222, 470], [-240, 497], [-252, 530], [-256, 562], [-255, 597]] }, // da Mata Velha a Sirelen, por Cinzaflor
  { l: 3.6, pts: [[-255, 597], [-222, 606], [-185, 612], [-150, 610], [-115, 614], [-80, 622], [-45, 628]] }, // Sirelen a Ilvaran
  { l: 3.2, pts: [[-572, 164], [-592, 196], [-588, 218], [-556, 226], [-519, 229], [-476, 232], [-411, 236], [-366, 238], [-330, 232], [-284, 220], [-236, 222], [-196, 238], [-172, 218], [-160, 184], [-158, 147]] }, // de um lado ao outro pela Mata Velha
  { l: 3, pts: [[-592, 196], [-612, 222], [-630, 240], [-640, 248]] }, { l: 3, pts: [[-12, 203], [14, 206], [36, 208], [50, 215]] },
  { l: 3.6, pts: [[-201, -82], [-195, -102], [-197, -128], [-192, -160], [-214, -196], [-280, -214], [-334, -212], [-388, -200], [-436, -170], [-453, -128], [-455, -108], [-447, -88], [-427, -76]] }, // a volta pela Charneca
  { l: 3, pts: [[66, 415], [74, 428], [80, 442], [83.5, 454]] }, { l: 3, pts: [[5, 326], [-10, 319], [-28, 317], [-40, 322], [-44.5, 330]] },
  { l: 4, pts: [[279, 3], [288, 22], [291, 46], [295, 70], [312, 88], [336, 104], [362, 120], [392, 128]] }, // Cinzal a Toldur
  { l: 4, pts: [[392, 128], [398, 104], [394, 76], [400, 40], [416, 16], [418, -12], [406, -38], [418, -64], [440, -90], [456, -118], [462, -150], [468, -186]] }, // Toldur a Brasmund, pelo Passo do Trovão
  { l: 4, pts: [[468, -186], [500, -196], [532, -188], [570, -170], [604, -156], [640, -150], [668, -156]] }, // Brasmund a Nevrak
  { l: 3.6, pts: [[668, -156], [700, -140], [726, -112], [744, -84], [750, -60], [753, -20], [752, 24], [742, 66], [722, 100], [690, 128], [656, 146], [631, 152]] }, // Nevrak ao portão, por trás da montanha
  { l: 3.6, pts: [[418, -12], [446, 0], [476, 6], [502, 14], [520, 25], [523, 56], [530, 92], [552, 120], [586, 140], [612, 150], [631, 152]] }, // do passo ao portão
  { l: 4.4, pts: [[630, 128], [631, 152], [636, 166], [640, 180], [646, 204], [642, 232], [636, 262], [640, 282]] }, // o portão a Dhurgan
  { l: 4, pts: [[392, 128], [404, 154], [408, 182], [420, 230], [422, 246], [420, 262], [420, 280], [434, 300], [466, 316], [502, 322], [540, 320], [572, 306], [606, 290], [640, 282]] }, // Toldur a Dhurgan, pelo Ermo
  { l: 3, pts: [[418, -12], [388, -20], [360, -36], [346, -52]] }, { l: 3, pts: [[466, 316], [470, 340], [462, 364]] },
  { l: 3, pts: [[-334, -212], [-340, -236], [-334, -262]] }, { l: 3, pts: [[-192, -160], [-160, -182], [-146, -208], [-146, -230]] },
  { l: 4, pts: [[-436, -170], [-466, -188], [-496, -204], [-522, -216], [-548, -230], [-575, -240], [-604, -246], [-632, -244], [-660, -234], [-690, -226]] }, // a Charneca a Altaneira
  { l: 3.6, pts: [[-690, -226], [-698, -200], [-706, -172], [-704, -150], [-700, -128], [-698, -112]] }, // Altaneira ao norte da capital
  { l: 4, pts: [[-7, -30], [-10, -52], [-12, -74], [-10, -95], [-4, -120], [4, -146], [12, -172], [18, -194], [20, -205]] }, // Barrovelho a Moinho Claro
  { l: 3.2, pts: [[-146, -230], [-130, -212], [-112, -200], [-95, -196], [-74, -196], [-52, -198], [-28, -202], [-6, -206], [20, -205]] }, // o Forte a Moinho Claro
  { l: 3.4, pts: [[-20, 612], [4, 640], [26, 668], [52, 694], [80, 714], [110, 724], [140, 736], [172, 752], [200, 772], [222, 786]] }, // Ilvaran a Ruvanel
  { l: 3.4, pts: [[338, 560], [352, 588], [344, 620], [320, 650], [290, 687], [278, 712], [262, 740], [244, 766], [222, 786]] }, // Lethien a Ruvanel
  { l: 3.4, pts: [[-255, 597], [-286, 594], [-322, 588], [-360, 582], [-392, 570], [-424, 552], [-456, 536]] }, // Sirelen a Ismirel
  { l: 3.4, pts: [[-255, 597], [-262, 630], [-258, 664], [-250, 697], [-238, 726], [-242, 756], [-250, 780]] }, // Sirelen a Thalorien
  { l: 4.4, pts: [[338, 560], [370, 548], [408, 542], [450, 545], [476, 552], [494, 574], [503, 606], [504, 634], [508, 652], [520, 656]] }, // Lethien à Cidade da União
  { l: 4.4, pts: [[466, 316], [484, 344], [482, 372], [472, 400], [464, 422], [458, 446], [456, 472], [457, 502], [461, 532], [471, 558], [488, 582], [503, 606]], serra: true }, // o Ermo à Cidade da União
  { l: 4.4, pts: [[660, 756], [654, 768], [630, 778], [592, 782], [548, 784], [514, 790], [496, 800], [480, 811], [467, 834], [464, 858], [472, 882], [494, 899], [520, 906], [544, 906]] }, // da Cidade da União a Muzzga
  { l: 4, pts: [[640, 282], [672, 294], [706, 308], [740, 318], [768, 316], [794, 312], [816, 307], [832, 302]] }, // Dhurgan a Ishkar
  { l: 4.4, pts: [[832, 302], [826, 328], [812, 356], [816, 380], [826, 400], [840, 418], [853, 438], [861, 464], [863, 498], [861, 545], [855, 592], [836, 632], [800, 656]], serra: true }, // Ishkar à Cidade da União
  { l: 3.2, pts: [[463, 425], [472, 427], [482, 426], [498, 428]], trilho: true }, // da estrada do Ermo ao pé da montanha, no Coração da Serra
  { l: 4, pts: [[544, 906], [578, 912], [614, 918], [650, 915], [690, 908], [732, 912], [774, 920]] }, // Muzzga à savana
  { l: 4.4, pts: [[774, 920], [768, 948], [774, 980], [780, 1010], [770, 1040], [766, 1068], [774, 1096], [780, 1122]] }, // a savana à capital
  { l: 4.2, pts: [[774, 920], [806, 934], [838, 956], [868, 970], [900, 975], [930, 982], [960, 994], [984, 1004]] }, // a savana a Zharuma
  { l: 3.6, pts: [[544, 906], [552, 932], [566, 960], [560, 990], [548, 1018], [542, 1048], [548, 1076]] }, // Muzzga a Tizzal
  { l: 3.6, pts: [[548, 1076], [576, 1090], [606, 1106], [650, 1126], [682, 1136], [712, 1142], [744, 1144]] }, // Tizzal à capital
  { l: 4, pts: [[780, 1176], [816, 1186], [856, 1194], [900, 1190], [934, 1200], [966, 1216], [1000, 1224], [1036, 1232], [1060, 1230]] }, // a capital à porta de Nasskara
  { l: 3.8, pts: [[984, 1004], [990, 1036], [1002, 1068], [1000, 1100], [988, 1130], [984, 1162], [990, 1194], [1000, 1224]] }, // Zharuma às dunas
  { l: 3.8, pts: [[1036, 1232], [1026, 1258], [1024, 1284], [1036, 1310], [1048, 1338], [1050, 1366], [1046, 1390]] }, // as dunas a Izzara
  { l: 3, pts: [[732, 912], [722, 888], [710, 870], [700, 862]] }, { l: 3, pts: [[966, 1216], [950, 1242], [938, 1264]] },
  { l: 3, pts: [[552, 120], [560, 111], [570, 104], [576, 97]] }, { l: 3, pts: [[-496, -204], [-484, -222], [-472, -240], [-470, -258]] }, { l: 3, pts: [[446, 0], [462, -10], [480, -24], [486, -46]] }, // à Geleira, ao Salão das Tempestades e à Oficina das Horas
  { l: 3, pts: [[-1355, 352], [-1376, 350], [-1400, 346], [-1426, 344], [-1444, 330], [-1458, 314], [-1471, 299]] }, // na ilha, do píer à Jazida
  { l: 3, pts: [[-462, 233], [-456, 214], [-462, 186]] }, { l: 3, pts: [[988, 1130], [1010, 1144], [1036, 1154], [1056, 1152], [1062, 1144]] }, // ao Fundo do Breu e ao Trono de Magma
];
/** pontes das terras livres, no mundo */
export const VAUS = [{ reg: 'estrada', x: -504, z: 68.6, ry: -.68, l: 14 }, { reg: 'campos', x: -51.4, z: 154, ry: -.18, l: 13 }, { reg: 'brejo', x: -520, z: 229, ry: -.08, l: 14 }, { reg: 'campos', x: 0, z: 262.6, ry: -1.57, l: 19 }, { reg: 'velha', x: -196, z: 283.5, ry: -1.42, l: 19 }, { reg: 'ermo', x: 420, z: 262.6, ry: -1.57, l: 19 }, { reg: 'norte', x: -522.5, z: -216.2, ry: .49, l: 15 }, { reg: 'moinho', x: -49, z: -198.6, ry: .16, l: 14 }];
/** a boca de cada masmorra das terras livres: região e ponto do mundo */
export const BOCAS = { adamante: ['uniao', 494, 428], jazida: ['ilha', -1471, 296], cripta: ['norte', -334, -266], forte: ['norte', -146, -234], templo: ['brejo', -640, 252], ninho: ['velha', -328, 226], cristal: ['velha', -196, 232], labirinto: ['campos', 50, 218], raizes: ['bosque', 83.5, 459], luar: ['bosque', -44.5, 335], forja: ['trovao', 346, -57], poco: ['ermo', 462, 369], nascente: ['savana', 698, 856], tumba: ['dunas', 936, 1268], geleira: ['pico', 576, 92], tempestade: ['norte', -470, -264], relogio: ['trovao', 486, -52], breu: ['brejo', -462, 178], trono: ['dunas', 1062, 1138] };
/** distância de um ponto do mundo até o retângulo t: negativa lá dentro */
export const foraDe = (t, x, z) => { const a = Math.abs(x - t.x) - t.l / 2, b = Math.abs(z - t.z) - t.p / 2; return a > 0 && b > 0 ? Math.hypot(a, b) : a > b ? a : b; };
/** a região que ocupa esse ponto do mundo */
export const terraEm = (x, z) => SOLO.find(([, t]) => foraDe(t, x, z) < 0)?.[0] || null;
/** a região mais perto de um ponto do mundo e a distância até ela */
export function maisPertoDe(x, z) { let n = null, d = 1e9; for (const [id, t] of SOLO) { const q = foraDe(t, x, z); if (q < d) { d = q; n = id; } } return [n, d]; }
/** as saídas de cada região, vistas de dentro dela. lado: n, s, l ou o; nx, nz: para onde a saída olha */
export const SAIDAS = Object.fromEntries(Object.entries(TERRAS).map(([id, t]) => [id, PASSAGENS.filter((p) => p.entre.includes(id)).map((p) => {
  const x = p.x - t.x, z = p.z - t.z, deitada = Math.abs(Math.abs(x) - t.l / 2) < .01, nx = deitada ? Math.sign(x) : 0, nz = deitada ? 0 : Math.sign(z); return { para: p.entre.find((q) => q !== id), x, z, meia: p.meia, ...(p.tunel ? { nx: 0, nz: t.sub ? 1 : -1 } : { nx, nz }), lado: nx ? (nx > 0 ? 'l' : 'o') : nz > 0 ? 's' : 'n', emenda: true };
})]));
export const saidaPara = (de, para) => SAIDAS[de]?.find((s) => s.para === para);
/** de uma região para a outra: { passos: quantas divisas atravessa; por: a primeira região do caminho } */
const ROTAS = Object.fromEntries(Object.keys(TERRAS).map((a) => { const v = { [a]: { passos: 0, por: null } }, l = [a]; while (l.length) { const q = l.shift(); for (const { para } of SAIDAS[q]) if (!v[para]) { v[para] = { passos: v[q].passos + 1, por: v[q].por || para }; l.push(para); } } return [a, v]; }));
export const passos = (a, b) => ROTAS[a]?.[b]?.passos ?? 9;
/** para onde andar quando o destino fica em outra região: um ponto pouco antes da divisa */
export const CAMINHO = Object.fromEntries(Object.keys(TERRAS).map((a) => [a, Object.fromEntries(Object.keys(TERRAS).filter((b) => ROTAS[a][b]?.por).map((b) => { const s = saidaPara(a, ROTAS[a][b].por); return [b, [s.x - s.nx * 2.5, s.z - s.nz * 2.5]]; }))]));

/** onde cada coisa nasce, para o ponto amarelo levar ao lugar mais perto */
const L_ = (s) => s.split(' ');
export const NASCE = { erva: L_('barrovelho estrada cinzal marco porto norte brejo velha campos naelis ilvaran sirelen lethien cinzaflor bosque toldur trovao dhurgan ssathra zharuma ishkar tizzal muzzga izzara savana dunas altaneira moinho ruvanel ismirel thalorien uniao'), flor_lua: L_('barrovelho estrada marco norte brejo velha campos naelis ilvaran sirelen lethien cinzaflor bosque nevrak ermo tizzal muzzga ruvanel ismirel thalorien uniao'), cogumelo: L_('barrovelho estrada cinzal marco brejo velha naelis sirelen lethien cinzaflor bosque tizzal muzzga nasskara ruvanel ismirel'), madeira: L_('barrovelho estrada cinzal marco porto norte brejo velha campos naelis ilvaran bosque toldur nevrak pico ssathra zharuma tizzal muzzga izzara savana altaneira moinho ruvanel ismirel uniao'), cobre: L_('barrovelho estrada cinzal porto norte campos toldur trovao brasmund pico dhurgan ssathra izzara savana dunas moinho'), ferro: L_('estrada cinzal marco norte toldur trovao brasmund nevrak pico dhurgan ermo zharuma ishkar savana dunas altaneira thalorien uniao'), carvao: L_('cinzaflor brasmund ermo ishkar'), prata: L_('ilvaran nevrak brasmund trovao nasskara thalorien'), gema: L_('velha nevrak ermo dhurgan ssathra ishkar izzara dunas nasskara'), seda: L_('naelis ilvaran sirelen bosque ismirel') };
export const RONDA = { lobo: L_('barrovelho estrada cinzal marco porto norte brejo velha campos bosque trovao pico ermo savana'), javali: L_('barrovelho estrada cinzal porto norte brejo velha campos savana'), goblin: L_('estrada velha campos'), goblin_arco: L_('estrada velha'), bandido: L_('estrada marco porto norte brejo'), bandido_besta: L_('estrada norte dunas'), ladrao: L_('estrada marco porto norte savana dunas'), aranha: L_('velha cinzal brejo trovao'), morcego: ['cinzal'], golem: L_('trovao pico norte ermo dunas'), raiz: L_('marco brejo velha bosque'), espinheiro: ['bosque'], vagalume: ['bosque'], esqueleto: ['ermo'], chacal: L_('savana dunas'), escorpiao: ['dunas'] };
/** bicho que só vive dentro de masmorra */
export const COVIL = { afogado: 'templo', goblin_xama: 'caverna', golem_cristal: 'cristal' };
/** a região mais perto daqui, dentre estas */
export const regiaoPerto = (de, l) => l.reduce((m, r) => (m == null || (r === de ? 0 : passos(de, r)) < (m === de ? 0 : passos(de, m)) ? r : m), null);

/* ---------- dentro de cada região ---------- */
/** entradas e pontos de missão: [x, z] dentro da região */
export const MATA = [112, -108], CAVERNA = [-72, 64.6], MINA = [30, -46], BATALHA = [-88, -98], ACAMPAMENTO = [14, 44], CAMPO = [-85, -94];
export const ENTRADAS = { mata: ['estrada', ...MATA], caverna: ['estrada', ...CAVERNA], mina: ['cinzal', ...MINA], ...Object.fromEntries(Object.entries(BOCAS).map(([k, [r, x, z]]) => [k, [r, x - TERRAS[r].x, z - TERRAS[r].z]])) };
/** lugares sem briga: ninguém ataca ali dentro e os inimigos não entram. [x, z, raio] */
export const SOSSEGO = { uniao: [[0, -20, 175]], barrovelho: [[0, 2, 44], [-39, 12, 14]], estrada: [[...ACAMPAMENTO, 13], [-222, 0, 22]], cinzal: [[-10, 0, 52], [40, -8, 30], [30, -34, 13], [50, 44, 20]], marco: [[0, -4, 46], [26, -66, 18], [0, 36, 22], [46, -14, 24], [-2, 74, 12]], naelis: [[0, 0, 62]], ilvaran: [[0, 10, 100]], sirelen: [[0, 4, 62]], lethien: [[0, 4, 66]], cinzaflor: [[0, 0, 44]], toldur: [[0, -4, 64]], brasmund: [[0, 4, 76]], nevrak: [[0, 4, 70]], dhurgan: [[0, 4, 62]], pico: [[-10, 84, 40]], karn: [[0, 0, 200]], nasskara: [[0, 0, 200]], ssathra: [[0, 0, 90]], zharuma: [[8, -4, 82]], ishkar: [[0, -10, 72]], tizzal: [[-2, 0, 70]], muzzga: [[0, -8, 74]], izzara: [[-4, 2, 76]], altaneira: [[0, 0, 78]], moinho: [[0, 0, 70]], ruvanel: [[0, 0, 74]], ismirel: [[0, 0, 70]], thalorien: [[0, 0, 72]], dunas: [[45, 14, 22]], porto: [[10, 0, 78], [46, -74, 34], [92, -4, 24], [0, 72, 22], [-56, -80, 26]] };
/** a porta de uma cidade para quem vem de tal região: onde a estrada chega nas primeiras casas. Sem estrada até lá, null */
export function portaDaCidade(id, de) { const s = saidaPara(id, ROTAS[id]?.[de]?.por); if (!s) return null; const [a, b, r] = SOSSEGO[id]?.[0] || [0, 0, 50], d = Math.hypot(s.x - a, s.z - b) || 1, k = Math.min(1, r / d); return [a + (s.x - a) * k * .97, b + (s.z - b) * k * .97]; }
/** um ponto de outra região visto desta, sempre no mesmo lugar do mundo. Quem fica debaixo da terra se vê pela porta do túnel */
export function vistoDe(aqui, reg, x, z) { let t = TERRAS[reg]; const h = TERRAS[aqui]; if (t.sub) { [x, z] = CAMINHO[t.sub][reg]; t = TERRAS[t.sub]; } return [t.x + x - h.x, t.z + z - h.z]; }
