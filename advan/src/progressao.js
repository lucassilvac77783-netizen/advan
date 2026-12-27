// Como se fica mais forte, em palavras simples. O menu (aba Guia) e a wiki leem daqui, e os números saem das tabelas do jogo.
import { ATRIB, TIERS, QUALI, FORJA, EXPED, ESCADA, NIVEL_REGIAO, FUNDURA, NIVEIS_HAB, HABS, LUGARES, xpNivel, NIVEL_MAX, PONTOS_NIVEL, AT_MAX } from './dados.js';
import { nivelProf } from './estado.js';
import { livres, prontoVar, VARIANTES, MAX, NIVEIS_VAGA, NIVEL_VAR, GASTO_VAR, NIVEL_SUP, GASTO_SUP } from './arvore.js';
import { NIVEL_ULT, NIVEL_PET, PETS } from './pets.js';

const pc = (v) => `${String(Math.round(v * 1000) / 10).replace('.', ',')}%`, lista = (l) => l.slice(0, -1).join(', ') + ' e ' + l.at(-1);
/** o que cada ponto de atributo dá. O teste "progressão" confere com as contas de estado.js */
export const PONTO = { forca: { atq: .055, hab: .065 }, mana: { mana: 6, hab: .065, atq: .055 }, vigor: { vida: 10, def: .003 }, agil: { vel: .004, vatq: .006, crit: .004 } };
export const NIVEL_DA = { vida: 7, mana: 2, dano: .055, pontos: PONTOS_NIVEL };
export const TXT_PONTO = {
  forca: `+${pc(PONTO.forca.atq)} de dano com espada, martelo e outras armas de perto. +${pc(PONTO.forca.hab)} nas habilidades da Mana Interna`,
  mana: `+${PONTO.mana.mana} de mana. +${pc(PONTO.mana.hab)} nas habilidades da Mana Externa e +${pc(PONTO.mana.atq)} no cajado`,
  vigor: `+${PONTO.vigor.vida} de vida e ${pc(PONTO.vigor.def)} menos dano recebido`,
  agil: `+${pc(PONTO.agil.vel)} de velocidade, +${pc(PONTO.agil.vatq)} de ritmo de ataque e +${pc(PONTO.agil.crit)} de crítico`,
};
/** em que nível cada arma começa a fazer falta */
export const NIVEL_ARMA = [1, 4, 9, 18, 28, 95];
export const profArma = (t) => FORJA.find((f) => f.arma && f.tier === t)?.prof || 0;
/** a escada das masmorras: nome, nível em cada profundidade */
export const DEGRAUS_M = ESCADA.map((k) => ({ k, nome: EXPED[k].nome, niveis: FUNDURA.map((q) => NIVEL_REGIAO[k] + q) }));

/** cada jeito de ficar mais forte: uma frase que basta e, para quem quiser, os detalhes */
export const TEMAS = [
  { k: 'nivel', ic: 'estrela', nome: 'Suba de nível', txt: 'Derrote inimigos e cumpra missões e contratos. É a base de tudo.', l: [
    `Cada nível dá +${NIVEL_DA.vida} de vida, +${NIVEL_DA.mana} de mana, mais dano e ${NIVEL_DA.pontos} pontos para gastar.`, 'Subir de nível também enche a vida e a mana.', 'Chegar a um lugar novo pela primeira vez também dá XP.', 'O nível nunca diminui, nem quando você cai em combate.', `O nível máximo é ${NIVEL_MAX}. Quem chega lá enche os quatro atributos.`] },
  { k: 'pontos', ic: 'pessoa', aba: 'pessoa', nome: 'Gaste os pontos', txt: 'No menu, em Personagem. Escolha o que combina com o seu jeito de lutar.', l: [
    ...Object.keys(ATRIB).map((k) => `<b>${ATRIB[k].nome}:</b> ${TXT_PONTO[k]}.`), `Cada atributo vai até ${AT_MAX}.`, 'Na dúvida: metade no seu dano (Força, ou Mana para cajado e Mana Externa) e metade em Vigor.'] },
  { k: 'arma', ic: 'espada', aba: 'equipar', nome: 'Troque de arma', txt: 'É o que mais aumenta o seu dano. Compre as primeiras e forje as melhores.', l: [
    ...TIERS.map((t, i) => (i === 5 ? `<b>Arma ${t.nome}:</b> dano de base de 70 para cima em qualquer estilo. Nenhuma forja do chão faz. Ela existe, e quem procura bem acaba olhando para cima.` : i ? `<b>Arma ${t.nome}:</b> ${String(t.mult).replace('.', ',')} vezes o dano da arma de treino. Boa a partir do nível ${NIVEL_ARMA[i]}. ${i < 3 ? `Custa ${t.preco} moedas ou se forja` : 'Só na forja'}, com Ferreiro nível ${profArma(i)}.` : null)).filter(Boolean),
    `Martelar bem melhora a qualidade: ${lista(QUALI.slice(1).map((q) => `${q.nome} dá +${Math.round((q.mult - 1) * 100)}%`))} de dano.`, 'Depois, grave uma runa nela.'] },
  { k: 'armadura', ic: 'peitoral_ferro', aba: 'equipar', nome: 'Vista a armadura inteira', txt: 'São quatro lugares: cabeça, tronco, braços e pernas. A defesa de cada peça soma.', l: ['Quatro peças do mesmo conjunto dão um bônus extra.', 'As peças vêm de lojas, da forja e dos chefes de masmorra.', 'Dá para esconder uma peça e ficar só com a defesa dela.'] },
  { k: 'mana', ic: 'mana', aba: 'habs', nome: 'Aprenda habilidades', txt: 'Cada nível dá um ponto de habilidade, separado dos pontos de atributo.', l: ['Primeiro você descobre a sua mana nas missões do começo. <b>Interna</b> fortalece o corpo e cresce com Força. <b>Externa</b> ataca de longe e cresce com o atributo Mana.', `Na aba Habilidades, um ponto ensina uma habilidade nova ou fortalece uma que você já tem, até ${MAX} vezes.`, 'A árvore tem três ramos: <b>Ataque</b>, <b>Controle</b> e <b>Corpo</b>. Cada habilidade pede a que vem antes dela.', `Você leva três para a luta. O quarto botão abre no nível ${NIVEIS_VAGA[3]} e o quinto no nível ${NIVEIS_VAGA[4]}. Troque quando quiser, fora da luta.`, `No nível ${NIVEL_VAR}, com ${GASTO_VAR} pontos gastos, um mestre anão ensina uma <b>variação</b>: Magma com o Haldor, em Karn Dhur, ou Explosão com a Runa, em Brasmund.`, `No nível ${NIVEL_SUP}, com ${GASTO_SUP} pontos em uma variação, abre o <b>golpe supremo</b>.`, 'Errou? Quem despertou a sua mana e os dois mestres ajudam a recomeçar, por moedas.', `Por enquanto só o Fogo tem árvore. Os outros elementos têm três habilidades, nos níveis ${lista(NIVEIS_HAB)}, e os pontos ficam guardados.`] },
  { k: 'masmorras', ic: 'mapa', aba: 'mapa', nome: 'Suba a escada das masmorras', txt: 'Cada masmorra tem um nível fixo. Entre nas que estão perto do seu nível.', l: [
    'Vencer o chefe abre a próxima profundidade, até a quinta. Quanto mais fundo, mais forte o inimigo e melhor o baú.', 'Lá dentro você ganha <b>embalo</b>: fica mais forte a cada tanto de inimigos, só até sair.', 'Você pode entrar em qualquer uma, mesmo nas difíceis.', 'Se cair, perde 30% dos materiais que juntou naquela saída. O resto fica.', 'Nas estradas e nos campos os inimigos acompanham o seu nível.'], escada: true },
  { k: 'pet', ic: 'pata', aba: 'pets', nome: 'Crie um pet', txt: 'Ele dá um bônus só por andar com você. Quanto maior o nível dele, maior a ajuda.', l: [`Cavalo leva você no nível ${PETS.cavalo.monta}. Dragão e dragão terrestre, no nível ${PETS.dragao.monta}.`, `Dragões e wyverns ganham um golpe supremo no nível ${NIVEL_ULT}.`, `O nível máximo de um pet é ${NIVEL_PET}.`, 'Ele aprende andando, lutando ao seu lado, comendo e com carinho.', 'Os grandes demais para a casa ficam no <b>pouso</b>, ali do lado. Para trocar quem anda com você, fale com o bicho no pouso ou use a aba Pets.'] },
  { k: 'profissao', ic: 'martelo', aba: 'pessoa', nome: 'Pratique profissões', txt: 'Sobem sozinhas quando você faz aquilo: minerar, colher, forjar, vender, cuidar de bichos.', l: ['Todas crescem ao mesmo tempo, até o nível 10. Você não precisa escolher só uma.', 'Ferreiro é a que mais muda a luta, porque libera as armas de prata viva e de folha-lua.'] },
  { k: 'corpo', ic: 'musculo', nome: 'Treine o corpo', txt: 'Na academia da Bruna, em Valdória, ou com aparelhos em casa.', l: ['Treino completo dá +6% de dano e +8% de vida.', 'As primeiras séries do dia rendem mais.', 'Usar picareta, machado e martelo também conta um pouco.'] },
  { k: 'seguir', ic: 'missoes', aba: 'missoes', nome: 'Siga uma tarefa', txt: 'O botão Seguir põe qualquer tarefa no canto da tela, com o ponto no mapa.', l: ['Vale para missões, contratos da Guilda, cartas da fama e para quem tem serviço para você.', 'Só uma por vez. Seguir outra troca a que está na tela.'] },
  { k: 'fama', ic: 'fama', aba: 'fama', nome: 'Faça o seu nome', txt: 'Fama e reputação não aumentam o dano. Elas mudam como o mundo trata você.', l: ['<b>Fama</b> traz títulos e cartas com pedidos que pagam bem.', '<b>Reputação</b> é de cada cidade: quem é querido paga menos nas lojas.', 'As histórias pessoais deixam <b>lembranças</b>, que dão bônus para sempre.'] },
];

/** a masmorra mais difícil, entre as profundidades abertas, que ainda está ao alcance */
export function masmorraAgora(S) { let m = { k: ESCADA[0], prof: 1, nivel: NIVEL_REGIAO[ESCADA[0]] }; for (const { k, niveis } of DEGRAUS_M) for (let p = 1; p <= Math.min(5, S.prof_exp?.[k] || 1); p++) if (niveis[p - 1] <= S.nivel + 1 && niveis[p - 1] >= m.nivel) m = { k, prof: p, nivel: niveis[p - 1] }; if (S.flags?.ilha && S.nivel >= NIVEL_REGIAO.jazida - 1) m = { k: 'jazida', prof: S.prof_exp?.jazida || 1, nivel: NIVEL_REGIAO.jazida + FUNDURA[(S.prof_exp?.jazida || 1) - 1] }; return m; }
/** o que mais ajuda esta pessoa agora, do mais fácil para o mais demorado */
export function agora(S, nomeLugar = (k) => k, entrada = () => null) {
  const l = [], a = S.armas.find((q) => q.id === S.arma), falta = xpNivel(S.nivel) - S.xp;
  if (S.pontos) l.push({ ic: 'pessoa', aba: 'pessoa', nome: `Gaste ${S.pontos > 1 ? `seus ${S.pontos} pontos` : 'seu ponto'}`, txt: 'Eles só valem depois de gastos.' });
  if (S.hab && livres(S)) l.push({ ic: 'mana', aba: 'habs', nome: `Gaste ${livres(S) > 1 ? `seus ${livres(S)} pontos` : 'seu ponto'} de habilidade`, txt: 'Aprenda uma nova ou fortaleça uma que você usa.' }); if (S.hab) for (const v of Object.values(VARIANTES)) if (v.mestre && prontoVar(S, v.mae) && !S.flags[v.missao] && !Object.values(VARIANTES).some((o) => o.missao && S.flags[o.missao])) { l.push({ ic: 'fogo', aba: 'habs', nome: 'Procure um mestre do fogo', txt: 'Haldor, em Karn Dhur, ensina Magma. Runa, em Brasmund, ensina Explosão.' }); break; }
  if (!S.estilo) l.push({ ic: 'missoes', aba: 'missoes', nome: 'Siga as missões do começo', txt: 'Elas dão a sua primeira arma e mostram a sua mana.' });
  if (a) { const t = NIVEL_ARMA.findLastIndex((n, i) => i < 5 && S.nivel >= n); if (t > a.tier) { const p = profArma(t), f = nivelProf(S, 'ferreiro').n; l.push({ ic: a.tipo, aba: 'equipar', nome: `Consiga uma arma ${TIERS[t].nome}`, txt: t < 3 ? `Custa ${TIERS[t].preco} moedas, ou forje com Ferreiro nível ${p}. O seu é ${f}.` : `Só na forja, com Ferreiro nível ${p}. O seu é ${f}.` }); } }
  const vazio = Object.keys(LUGARES).filter((k) => !S.veste[k]).length; if (vazio && S.nivel >= 3) l.push({ ic: 'peitoral_ferro', aba: 'equipar', nome: 'Complete a armadura', txt: vazio === 4 ? 'Você ainda não veste nenhuma das quatro peças.' : vazio > 1 ? `Faltam ${vazio} das quatro peças.` : 'Falta só uma das quatro peças.' });
  if (S.estilo) { const m = masmorraAgora(S), e = entrada(m.k); l.push({ ic: 'mapa', aba: 'mapa', nome: EXPED[m.k].nome, txt: `Profundidade ${m.prof}, nível ${m.nivel}. É a melhor para o seu nível${e ? `. Entrada: ${nomeLugar(e)}` : ''}.` }); const h = S.hab ? -1 : NIVEIS_HAB.findIndex((n) => n > S.nivel); if (h > 0) l.push({ ic: 'mana', nome: `Chegue ao nível ${NIVEIS_HAB[h]}`, txt: `Abre a habilidade ${HABS[S.estilo][S.elem][h].nome}.` }); }
  l.push(S.nivel >= NIVEL_MAX ? { ic: 'estrela', nome: 'Nível máximo', txt: 'Você chegou ao topo. Faltam só os equipamentos perfeitos.' } : { ic: 'estrela', nome: `Próximo nível: ${S.nivel + 1}`, txt: `Faltam ${falta} de XP.` }); return l.slice(0, 4);
}
