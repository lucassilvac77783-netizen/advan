// Fama: seis caminhos ao mesmo tempo, quatro degraus cada. O ofício principal traz mais cartas e rende mais nome. Só contas e textos.
import { ITENS, ARMAS, TIERS, QUALI, INIMIGOS } from './dados.js';
import { nivelProf, nomeArma, precoArma, tem, tirar, dar } from './estado.js';
import { plural } from './guilda.js';
import { sorte } from './util.js';

export const DEGRAUS = ['Desconhecido', 'Conhecido na cidade', 'Conhecido no reino', 'Conhecido em toda Advan'], META = [12, 40, 100];
export const CAMINHOS = {
  ferreiro: { nome: 'Forja', oficio: 'Ferreiro', ic: 'martelo', como: 'Suba de nível como ferreiro e atenda encomendas de armas.', titulos: ['', 'Mão de Ferro', 'Martelo do Reino', 'Forja Divina'], sobe: ['', 'Já tem gente perguntando na rua quem fez aquela espada.', 'Nobres começaram a mandar carta com brasão. Um deles errou o seu nome com muita educação.', 'Dizem que o aço obedece quando você olha feio.'], fala: ['Essa mão aí fez a espada do meu primo.', 'O ferro treme quando {nome} passa.', 'Minha panela furou. Será que é pouco para {titulo}?'] },
  mercador: { nome: 'Comércio', oficio: 'Mercador', ic: 'ouro', como: 'Venda na banca e na sua loja, suba como mercador e atenda pedidos.', titulos: ['', 'Boa Barganha', 'Caixa do Reino', 'Rota de Ouro'], sobe: ['', 'O Percival contou para todo mundo que ensinou você. Não ensinou.', 'Caravanas mudam de caminho para passar na sua porta.', 'Uma moeda que passa pela sua mão, dizem, volta acompanhada.'], fala: ['Se {nome} comprou, é porque vale o dobro.', 'Olha a pessoa da loja!', 'Eu ia pedir desconto para {titulo}. Perdi a coragem.'] },
  aventureiro: { nome: 'Aventura', oficio: 'Aventureiro', ic: 'espada', como: 'Cumpra contratos da Guilda e atenda pedidos de socorro.', titulos: ['', 'Pé na Estrada', 'Lâmina do Reino', 'Passo sem Fronteira'], sobe: ['', 'A Guilda parou de pedir para você soletrar o nome.', 'Seu nome foi para o quadro da Guilda, com moldura.', 'Existe uma taverna no reino anão com o seu nome. A comida é ruim, mas é homenagem.'], fala: ['Foi {nome} que limpou a estrada.', 'Meu filho só brinca de ser você.', 'Lá vai {titulo}. Some perigo daqui.'] },
  domador: { nome: 'Bichos', oficio: 'Domador', ic: 'pata', como: 'Suba como domador, junte companheiros e atenda chamados.', titulos: ['', 'Voz dos Bichos', 'Rédea do Reino', 'Coração de Dragão'], sobe: ['', 'Os cachorros da vila já cumprimentam você antes dos donos.', 'Mandam carta de longe perguntando por que o gato olha para a parede.', 'Dragão selvagem baixa a cabeça. Gato, não. Gato é gato.'], fala: ['Minha cabra melhorou só de ouvir a voz de {nome}.', 'Será que {titulo} explica o meu gato?', 'Os bichos ficam quietos quando você passa.'] },
  familia: { nome: 'Família', ic: 'casa', como: 'Case, more bem, arrume a casa e atenda convites.', titulos: ['', 'Porta Aberta', 'Casa Cheia', 'Lar de Advan'], sobe: ['', 'Os vizinhos já sabem o cheiro do seu almoço.', 'Quando alguém briga no reino, o conselho é: "vai ver como fazem naquela casa".', 'Casais dos quatro reinos juram na porta da sua casa. Sem avisar.'], fala: ['Que casa bonita a de vocês!', 'Lá em casa a gente discute para ver quem imita {nome}.', 'Tem lugar na mesa para mais um?'] },
  lenda: { nome: 'Lenda', ic: 'coracao', como: 'Siga a história principal, vença os chefes e ajude as pessoas.', titulos: ['', 'Nome de Taverna', 'Escudo do Reino', 'Lenda Viva'], sobe: ['', 'Já existe uma canção sobre você. Rima "herói" com "dói".', 'O reino dorme melhor. Você, nem tanto.', 'Quatro reinos, uma história. Em todas elas você é mais alto.'], fala: ['É {nome}! O da canção!', 'Meu avô disse que nunca viu coisa igual. E ele viu a guerra.', '{titulo}. Em carne e osso. Mais osso, aliás. Coma alguma coisa.'] },
};
export const OFICIOS = Object.keys(CAMINHOS).filter((k) => CAMINHOS[k].oficio);
const teto = (a, b) => Math.min(a, b);

/** quanto nome você tem em cada caminho. Vem do que você já fez, mais o que ganhou atendendo cartas */
export function pontos(S, k) {
  const h = S.honra?.[k] || 0, n = (p) => nivelProf(S, p).n * 6; if (k === 'ferreiro') return h + n('ferreiro'); if (k === 'aventureiro') return h + n('aventureiro') + teto(20, S.guilda * .5);
  if (k === 'mercador') return h + n('mercador') + teto(24, Object.values(S.loja || {}).reduce((a, L) => a + 4 + L.ganho / 400, 0)); if (k === 'domador') return h + n('domador') + teto(24, new Set(S.pets.map((p) => p.tipo)).size * 3 + S.pets.filter((p) => /^(dragao|wyvern|terrestre)$/.test(p.tipo)).length * 2);
  if (k === 'familia') return h + (S.conjuge ? 16 + teto(20, Math.max(0, S.dia - (S.flags.casou || S.dia)) * .8) : 0) + teto(24, Object.keys(S.casas).length * 6) + teto(16, Object.values(S.casas).reduce((a, c) => a + (c.moveis?.length || 0), 0) * .4);
  const f = (id, v) => (S.feitas[id] ? v : 0); return h + f('aco', 4) + f('carta', 3) + f('beco', 3) + f('rei', 14) + f('corvo', 26) + (S.venceu.cervo ? 7 : 0) + (S.venceu.golem_rei ? 7 : 0) + teto(24, Object.keys(S.dons || {}).length * 3) + teto(18, S.nivel * .7);
}
/** o degrau já alcançado nunca volta atrás, mesmo se você vender a casa ou trocar de ofício */
export const degrau = (S, k) => S.fama?.[k] || 0;
export const calcula = (S, k) => { const p = pontos(S, k); return META.filter((m) => p >= m).length; };
/** sobe o que tiver de subir e devolve a lista de novidades */
export function confere(S) { S.fama ||= {}; const l = []; for (const k of Object.keys(CAMINHOS)) { const g = calcula(S, k); if (g > degrau(S, k)) { S.fama[k] = g; l.push([k, g]); if (!S.titulo) S.titulo = k; } } return l; }
export const titulo = (S) => (S.titulo && degrau(S, S.titulo) ? CAMINHOS[S.titulo].titulos[degrau(S, S.titulo)] : '');
export const nomeInteiro = (S) => (titulo(S) ? `${S.nome}, ${titulo(S)}` : S.nome);
export const honrar = (S, k, n) => { S.honra ||= {}; const v = n * (S.oficio === k ? 1.5 : 1); S.honra[k] = (S.honra[k] || 0) + v; return v; };
/** o caminho de que mais se fala, para as conversas de rua */
export const maior = (S) => Object.keys(CAMINHOS).filter((k) => degrau(S, k)).sort((a, b) => degrau(S, b) - degrau(S, a) || (b === S.oficio) - (a === S.oficio))[0] || null;

/* ---------- cartas ---------- */
const NOBRE = ['Lady Honoria', 'Lord Cuthbert', 'A Baronesa Wilhelmina', 'Sir Barnabas', 'O Conde Algernon', 'Lady Prudence', 'O Visconde Algernon'], POVO = ['Um moleiro chamado Tobias', 'A viúva Clementine', 'O padeiro de uma vila sem nome', 'Um carteiro cansado', 'Duas irmãs, Agnes e Mabel', 'O velho Humphrey'];
const TXT = {
  ferreiro: ['Preciso de {q}. É para um duelo. Não meu, claro. Eu só organizo.', 'Minha filha vai entrar na Guilda e eu não durmo. Com {q} eu durmo.', 'Quero {q} para pendurar na parede. Se um dia cair, que caia com classe.', 'Meu vizinho tem uma melhor que a minha. Mande {q} e não conte para ele.'],
  mercador: ['A caravana sai em dois dias e falta {q}. Pago bem, reclamo pouco.', 'Preciso de {q}. Não pergunte. Está bem, é para uma aposta.', 'O fornecedor sumiu com a minha encomenda e com a minha tia. Da tia eu desisti. Mande {q}.'],
  aventureiro: ['Estão rondando o meu celeiro. Por favor, {q}.', 'Minha avó enfrentou um com a vassoura. Eu não sou minha avó. Se puder, {q}.', 'O prefeito diz que é exagero. O prefeito se mudou ontem. Eu imploro: {q}.'],
  domador: ['Meu bicho não come, não dorme e me julga. Dizem que {q} resolve.', 'Comprei um filhote "manso". Ele comeu a palavra manso do contrato. Preciso de {q}.', 'As crianças querem conhecer um bicho bem criado. Traga {q}?'],
  familia: ['Vamos dar uma festa e ninguém aqui sabe cozinhar. Mandam {q}?', 'Meu filho casa no domingo e queria a bênção da sua casa. E {q}, se não for pedir muito.', 'Nasceu! É menina! Queremos dar o nome de alguém da sua casa. Aceitamos {q} também.'],
};
const GATO = ['O gato do Lord Peregrine tem coroa. A minha gata descobriu. Ajude: {q}.', 'Meu gato parou de comer até ganhar o que o Barão ganhou. Mande {q}, eu suplico.', 'Tenho um cachorro. Ele também quer. Não discuta comigo, discuta com ele. São {q}.'];
const FA = ['Não quero nada. Só queria dizer que a minha filha para de chorar quando eu conto a sua história. Vai um agrado.', 'Desenhei você de cabeça. Ficou parecido com o meu tio. Mando este presente para compensar.', 'O senhor da taverna disse que você não existe. Eu apostei que sim. Se puder responder, eu ganho uma vaca.'];
/** o que cada pedido quer, conforme o caminho. nv: quão longe vai o seu nome */
function monta(S, k, r, nv) {
  const c = { k, de: r.de(k === 'ferreiro' || nv > 1 ? NOBRE : POVO) }; let q;
  if (k === 'ferreiro' && S.flags.coroa && S.dia - S.flags.coroa >= 3 && r() < .4) { const n = r.int(1, 2); c.quer = { item: 'coroinha', n }; q = n > 1 ? `${n} coroinhas` : '1 coroinha'; c.ouro = n * 170 + 30 * nv; c.gato = true; }
  else if (k === 'ferreiro') { const p = nivelProf(S, 'ferreiro').n, tier = Math.min(TIERS.length - 1, p >= 6 ? 3 : p >= 3 ? 2 : 1), tipo = r.de(Object.keys(ARMAS)), qual = r.int(Math.min(1, nv), Math.min(3, nv)); c.quer = { arma: tipo, tier, q: qual }; q = `${nomeArma({ tipo, tier }).toLowerCase()} (no mínimo ${QUALI[qual].nome})`; c.ouro = Math.round(precoArma({ tipo, tier, q: qual }) * 2.7 + 40 * nv); }
  else if (k === 'mercador' || k === 'familia') { const l = k === 'familia' ? ['torta', 'cha', 'chocolate', 'pao'] : ['pocao_vida', 'pocao_mana', 'ferro', 'couro', 'seda', 'livro', 'carvao', 'tonico'], id = r.de(l), n = Math.round((k === 'familia' ? 2 : 4) + nv * r.int(1, 2)); c.quer = { item: id, n }; q = `${n} de ${ITENS[id].nome.toLowerCase()}`; c.ouro = Math.round(ITENS[id].preco * n * (k === 'familia' ? 1.4 : 2) + 20 * nv); }
  else if (k === 'aventureiro') { const a = r.de(S.nivel < 5 ? ['javali', 'lobo'] : S.nivel < 9 ? ['lobo', 'goblin', 'bandido'] : ['goblin', 'bandido', 'aranha', 'golem']), n = r.int(3, 5) + nv; c.quer = { mata: a, n }; c.feito = 0; q = `derrote ${n} ${plural(INIMIGOS[a].nome, n)}`; c.ouro = Math.round((20 + INIMIGOS[a].xp * n * .8) * (1 + nv * .2)); }
  else { const nivel = Math.min(18, 2 + nv * 4); c.quer = { petisco: 2 + nv, nivel }; q = `${2 + nv} petiscos e a visita de um companheiro de nível ${nivel}`; c.ouro = 40 + nv * 55; }
  c.pede = q; c.txt = r.de(c.gato ? GATO : TXT[k]).replace('{q}', q); c.nv = nv; return c;
}
/** no começo de cada dia pode chegar carta. Quem tem ofício principal recebe mais, e quase sempre dele */
export function correio(S, d = S.dia) {
  S.cartas = (S.cartas || []).filter((c) => c.ate >= d); const r = sorte(d * 5237 + 77 + S.nome.length * 13), l = Object.keys(CAMINHOS).filter((k) => degrau(S, k)); if (S.cartas.length >= 3 || !l.length && !S.oficio) return null;
  if (r() > .34 + (S.oficio ? .3 : 0) + Math.min(.24, l.length * .06)) return null; const lenda = degrau(S, 'lenda'); if (lenda && r() < .14) { const c = { id: `c${d}`, k: 'lenda', fa: true, de: r.de(POVO), txt: r.de(FA), da: r.de(['torta', 'chocolate', 'gema', 'cha', 'petisco']), ate: d + 9, nv: lenda }; S.cartas.push(c); return c; }
  const p = l.filter((k) => TXT[k]), k = S.oficio && (r() < .72 || !p.length) ? S.oficio : p.length ? r.de(p) : null; if (!k) return null; const c = { id: `c${d}`, ...monta(S, k, r, Math.max(1, degrau(S, k))), ate: d + 6 }; S.cartas.push(c); return c;
}
/** a peça mais simples que atende o pedido e não está na sua mão */
export const serve = (S, q) => S.armas.filter((a) => a.id !== S.arma && !a.lenda && a.tipo === q.arma && a.tier >= q.tier && a.q >= q.q).sort((a, b) => precoArma(a) - precoArma(b))[0] || null;
export function podeAtender(S, c) { const q = c.quer; if (c.fa) return true; if (q.arma) return !!serve(S, q); if (q.item) return tem(S, q.item, q.n); if (q.mata) return c.feito >= q.n; return tem(S, 'petisco', q.petisco) && S.pets.some((p) => p.nivel >= q.nivel); }
export const andamento = (S, c) => { const q = c.quer; return c.fa ? '' : q.arma ? (serve(S, q) ? `Você tem: ${nomeArma(serve(S, q))}, ${QUALI[serve(S, q).q].nome}` : 'Você ainda não tem uma assim livre') : q.item ? `Você tem ${Math.min(q.n, S.mochila[q.item] || 0)} de ${q.n}` : q.mata ? `${c.feito} de ${q.n} derrotados` : `Petiscos: ${Math.min(q.petisco, S.mochila.petisco || 0)} de ${q.petisco}. ${S.pets.some((p) => p.nivel >= q.nivel) ? `${S.pets.filter((p) => p.nivel >= q.nivel).sort((a, b) => a.nivel - b.nivel)[0].nome} pode ir` : `Falta um companheiro de nível ${q.nivel}`}`; };
export function atender(S, c) {
  if (!podeAtender(S, c)) return null; const q = c.quer; S.cartas = S.cartas.filter((o) => o.id !== c.id); if (c.fa) { dar(S, c.da, 1); return { item: c.da, honra: honrar(S, 'lenda', 1) }; }
  if (q.arma) { const a = serve(S, q); S.armas = S.armas.filter((o) => o !== a); } else if (q.item) tirar(S, q.item, q.n); else if (q.petisco) tirar(S, 'petisco', q.petisco); S.ouro += c.ouro; S.atendidas = (S.atendidas || 0) + 1; return { ouro: c.ouro, honra: honrar(S, c.k, 3 + c.nv) };
}
export function andouCarta(S, alvo) { let v = null; for (const c of S.cartas || []) if (c.quer?.mata === alvo && c.feito < c.quer.n && ++c.feito >= c.quer.n) v = c; return v; }

/* ---------- o final de cada caminho ---------- */
export const FINAL = {
  ferreiro: { veu: 'O dia do martelo', quem: 'helena', linhas: ['Eu tinha um discurso. Queimei na forja. Era ruim.', 'Tem espada sua nos quatro reinos. Ninguém pergunta de que raça era a mão. Perguntam de quem era o martelo.', '{nome}. Forja Divina. Agora volta para o trabalho, que o ferro esfria.'] },
  mercador: { veu: 'O dia da feira grande', quem: 'cosme', linhas: ['Hoje a praça não cobra taxa. Eu chorei um pouco. Pela homenagem, e pela taxa.', 'Tem caravana élfica parada ao lado de carroça anã. Há dezesseis anos isso era emboscada. Hoje é fila para a sua loja.', '{nome}, Rota de Ouro! Quem quiser autógrafo, compre alguma coisa.'] },
  aventureiro: { veu: 'O dia da Guilda aberta', quem: 'baltazar', linhas: ['Naquela parede eu escrevo os nomes de quem não voltou. Hoje abri outra. A dos que sempre voltam.', 'Por enquanto só tem o seu. Sobra espaço. Eu gosto de sobrar espaço nessa.', '{nome}, Passo sem Fronteira. A Guilda bebe por sua conta. Digo, em sua honra.'] },
  domador: { veu: 'O dia dos bichos', quem: 'zarra', linhas: ['Pedi silêncio para os bichos. Eles fizeram. Para as pessoas eu nem pedi.', 'Eu ouvi um dragão falar o seu nome. Foi um rosnado, mas foi o seu nome.', '{nome}, Coração de Dragão. Ninguém pisa no rabo de ninguém hoje, por favor.'] },
  familia: { veu: 'O dia da mesa comprida', quem: 'zulmira', linhas: ['Achei você no barro, sem nome e sem cobertor. Agora olha essa mesa.', 'Tem elfo passando o pão para anão, e lagarto segurando criança no colo. Você não assinou tratado nenhum. Só abriu a porta.', '{nome}, Lar de Advan. Senta, que a sopa esfria e eu não esquento duas vezes.'] },
  lenda: { veu: 'O dia da estátua', quem: 'thrain', linhas: ['Já vi muita estátua. Quase todas de gente que mandou os outros lutar.', 'Esta é de quem foi na frente. E voltou para buscar os de trás.', '{nome}, Lenda Viva. O escultor pediu desculpa pelo nariz. Ficou ótimo.'] },
};
export const falaRua = (S, r = Math.random) => { const k = maior(S); if (!k) return null; const l = CAMINHOS[k].fala; return l[Math.floor(r() * (degrau(S, k) > 1 ? l.length : 2))]; };
