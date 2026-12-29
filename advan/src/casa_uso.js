// O que se faz em casa: cozinhar, tomar banho, encher o comedouro. E por onde anda quem mora com você.
import { RECEITAS, ITENS } from './dados.js';
import { MOVEIS } from './moveis.js';
import { acha } from './planta.js';
import { ic } from './icones.js';
import { h } from './ui.js';
import { R } from './util.js';
import { temTudo, gastar, dar, tirar, nivelProf } from './estado.js';
import { alimentar, comeu, COME_DIA } from './pets.js';
const $ = (s, p) => p.querySelector(s), espera = (s) => new Promise((ok) => setTimeout(ok, s * 1000));

export async function cozinhar(J) {
  const S = J.S, T = J.telas, P = J.ui.painel('Cozinha', { tam: 'm' }), desenha = () => {
    P.corpo.innerHTML = ''; const l = h('<div class="lista"></div>'); for (const r of RECEITAS) { const ok = temTudo(S, r.custo), q = h(`<div class="linha">${ic(r.id, 48)}<div><b class="nome">${ITENS[r.id].nome}</b><p>${ITENS[r.id].desc}${S.mochila[r.id] ? ` Você tem ${S.mochila[r.id]}.` : ''}</p>${T.custo(r.custo)}</div><button class="${ok ? 'vai' : ''}" ${ok ? '' : 'disabled'}>Cozinhar</button></div>`);
      $('button', q).onclick = () => { if (!gastar(S, r.custo)) return; const par = J.gente.l.some((g) => g.id === S.conjuge), n = par && R() < .25 ? 2 : 1; dar(S, r.id, n); T.som('bebe'); J.ui.dica(n > 1 ? 'Cozinharam a dois: rendeu uma porção a mais' : `${ITENS[r.id].nome} no ponto`); J.missoes.conferir(); J.mudou(); desenha(); }; l.append(q); } P.corpo.append(l); }; desenha(); await P.fim;
}
export async function banho(J) {
  const S = J.S; if (S.flags.banho === S.dia) { J.ui.dica('Você já está limpo por hoje'); return; } J.trocando = true; J.ent.soltar(); J.ui.veu('Banho quente', 'A água fica escura. Depois fica pior. Depois melhora.'); for (let i = 0; i < 4; i++) { J.som.toca('agua', .6); await espera(.42); }
  J.passarHoras(.5); S.flags.banho = S.dia; J.jog.refaz(); S.vida = J.jog.N.vidaMax; S.mana = J.jog.N.manaMax; J.trocando = false; J.ui.semVeu(); const j = J.jog; J.fx.solta(j.x, j.y + 1.2, j.z, ['#ffffff', '#b4e6ff'], 16, { sobe: 1.6, vel: 1, grav: 0, tam: .2, vida: 1.2 }); J.ui.titulao('Cheirando a lavanda', 'Hoje as pessoas gostam de você um pouco mais'); J.mudou(); J.grava();
}
export function comedouro(J) {
  const S = J.S, max = COME_DIA + (nivelProf(S, 'domador').n >= 5 ? 1 : 0), l = S.pets.filter((p) => p.id !== S.pet && comeu(S, p) < max); if (!l.length) { J.ui.dica(S.pets.length > 1 ? 'Todo mundo já comeu hoje' : 'Ninguém para comer por enquanto'); return; } if (!S.mochila.petisco) { J.ui.dica('Falta petisco. O Percival vende.'); return; }
  let n = 0; const subiu = []; for (let v = 0; v < max; v++) for (const p of l) if (S.mochila.petisco && comeu(S, p) < max) { const r = alimentar(S, p, 'petisco', max); if (r) { tirar(S, 'petisco'); n++; if (r.subiu) subiu.push(p.nome); } }
  J.som.toca('bebe', .7); J.treina('domador', Math.min(6, n)); for (const c of J.monta.casa) J.fx.solta(c.x, c.M.altura + .2, c.z, ['#e8607a', '#ffb0c0'], 4, { forma: 5, sobe: 1.5, vel: .5, grav: 0, tam: .22, vida: 1.1 }); J.ui.dica(`${n} petisco${n > 1 ? 's' : ''} para ${l.length} companheiro${l.length > 1 ? 's' : ''}${subiu.length ? `. Subiu de nível: ${[...new Set(subiu)].join(', ')}` : ''}`); J.mudou(); J.grava();
}
/** próximo lugar de quem mora com você: de manhã e à noitinha na cozinha, depois do jantar na sala. Devolve { pontos, olha } */
const HORAS = [[6, 8.5, 'cozinha'], [11.5, 13.5, 'cozinha'], [17.5, 20, 'cozinha'], [20, 22.5, 'sala']];
export function passeioEmCasa(reg, g, hora) {
  const C = reg.comodos, q = HORAS.find(([a, b]) => hora >= a && hora < b)?.[2], r = (q && R() < .6 && C.find((c) => c.id === q)) || R.de(C.filter((c) => c.id !== 'banho' || R() < .3)), l = reg.moveis.filter((m) => !m.d.chao && !m.d.parede && acha(C, m.mv.x, m.mv.z) === r && !/^(cama|cadeira)/.test(m.mv.tipo)); let alvo, olha = null;
  if (l.length && R() < .65) { const m = R.de(l), a = m.mv.ry * Math.PI / 2, f = m.d.t[1] / 2 + .5; alvo = [m.mv.x + Math.sin(a) * f, m.mv.z + Math.cos(a) * f]; olha = a + Math.PI; } else alvo = [r.x + R.entre(-r.l * .32, r.l * .32), r.z + R.entre(-r.p * .28, r.p * .28)];
  alvo = reg.livre(...alvo, .32); if (acha(C, ...alvo) === acha(C, g.x, g.z)) return { pontos: [alvo], olha }; const c = reg.caminho([g.x, g.z], alvo, .33, 20000); return c ? { pontos: c.slice(1), olha } : null;
}
