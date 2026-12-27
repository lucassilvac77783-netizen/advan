// O golpe supremo do companheiro: usa os mesmos passos das habilidades, saindo do bicho e não do jogador.
import { ELEM } from './dados.js';
import { ultPet, especie } from './pets.js';
import { dist } from './util.js';
import * as E from './estado.js';

const VOC = { ataque: 'fogo', defesa: 'terra', magia: 'agua', velocidade: 'vento' };
/** segundos que faltam para o bicho poder de novo */
export const esperaUlt = (J, p) => Math.max(0, (J.monta.cdU?.[p.id] || 0) - J.tempo);
export const recargaUlt = (J, p) => ultPet(p).cd * (1 - .03 * E.nivelProf(J.S, 'domador').n);

export function soltarUlt(J) {
  const M = J.monta, p = M.pet, u = ultPet(p), j = J.jog, L = J.luta, fx = J.fx, nao = (t) => { J.ui.dica(t); J.som.toca('nao', .5); return false; };
  if (!u || !M.M || j.caido) return false; const falta = esperaUlt(J, p); if (falta > 0) return nao(`${p.nome} ainda recupera o fôlego: ${Math.ceil(falta)} s`); if (!M.em && dist(M.x, M.z, j.x, j.z) > 16) return nao(`${p.nome} está longe demais`);
  const P = especie(p), el = P.el || VOC[p.var], C = ELEM[el], briga = L.perto(M.x, M.z, 15).filter((e) => !e.rendido), ajuda = ['magia', 'velocidade'].includes(p.var); if (!briga.length && !ajuda) return nao('Nenhum inimigo por perto'); if (J.reg.salvo(j.x, j.z) && !ajuda) return nao('Aqui não é lugar para isso');
  (M.cdU ||= {})[p.id] = J.tempo + recargaUlt(J, p); const alvo = () => briga.filter((e) => e.vida > 0).sort((a, b) => dist(a.x, a.z, M.x, M.z) - dist(b.x, b.z, M.x, M.z))[0] || null, a0 = alvo(); if (a0 && !M.em) M.ry = Math.atan2(a0.x - M.x, a0.z - M.z);
  // o bicho no lugar do jogador: mesma força para interna e externa, um pouco mais a cada nível acima do 25
  const N = { hab: Math.max(j.N.atq, j.N.hab) * (1 + .05 * Math.min(5, p.nivel - 25) + .015 * Math.max(0, p.nivel - 30)), atq: j.N.atq, area: 1, vidaMax: j.N.vidaMax }, o = { N, get x() { return M.x; }, get z() { return M.z; }, get y() { return M.y; }, get ry() { return M.ry; }, get alvo() { return alvo(); }, curar: (v) => j.curar(v) };
  if (!M.em) M.gp = { e: a0 || { vida: 0, x: M.x, z: M.z }, t: 0, dur: 1.2, feito: true }; M._voz(1); fx.anel(M.x, M.y, M.z, 3.4, C.cor, C.luz, .6); fx.feixe(M.x, M.y, M.z, 1.2, 6, C.cor, C.luz, .9); fx.treme(.3); J.som.toca('forca', .9); J.ui.titulao(u.nome, p.nome); J.lento?.(.45, .35);
  const reg = J.reg; for (const s of u.passos) L.agendar(s.t + .25, () => { if (J.reg !== reg || !M.M) return; (PROPRIOS[s.tipo] || padrao)(J, o, s, el, p, alvo()); }); E.treinar(J.S, 'domador', 3) && J.subiuProf('domador'); J.S.conta.ults = (J.S.conta.ults || 0) + 1; J.missoes.evento('ult', p.tipo); return true;
}
const padrao = (J, o, s, el) => (s.tipo === 'escudo' ? J.luta.passo(J.jog, s, el) : J.luta.passo(o, s, el)), opD = (s, el) => ({ elem: el, queima: s.queima, lento: s.lento, atordoa: s.atordoa, empurra: s.empurra });
const PROPRIOS = {
  /** explosões em linha reta, na direção do alvo */
  fila(J, o, s, el, p, e) { const a = e ? Math.atan2(e.x - o.x, e.z - o.z) : o.ry, x = o.x, z = o.z; for (let i = 0; i < s.n; i++) J.luta.agendar(i * s.cada, () => J.luta.explode(x + Math.sin(a) * (i + 1) * s.passo, z + Math.cos(a) * (i + 1) * s.passo, s.raio, o.N.hab * s.dano * (i ? .7 : 1), opD(s, el), el)); },
  /** uma explosão debaixo de cada inimigo */
  cerca(J, o, s, el) { J.luta.perto(o.x, o.z, s.alc).filter((e) => !e.rendido).slice(0, s.n).forEach((e, i) => J.luta.agendar(i * s.cada, () => { if (e.vida > 0) { J.fx.feixe(e.x, e.y, e.z, .8, 2.6, '#8a6a42', '#a8d07a', .5); J.luta.explode(e.x, e.z, s.raio, o.N.hab * s.dano, opD(s, el), el); } })); },
  /** pula no mais forte e cai com o peso todo */
  salto(J, o, s, el, p) { const M = J.monta, l = J.luta.perto(M.x, M.z, 14).filter((e) => !e.rendido).sort((a, b) => b.vida - a.vida), e = l[0]; if (!e) return; if (!M.em) M.pula = { t: 0, dur: s.dur, de: [M.x, M.z], e }; J.fx.marca(e.x, e.y, e.z, { raio: s.raio, dur: s.dur, amigo: true }); J.luta.agendar(s.dur, () => { J.luta.explode(e.x, e.z, s.raio, o.N.hab * s.dano, opD(s, el), el, true); J.fx.treme(.4); J.som.toca('estouro', 1); }); },
  /** todo mundo passa a bater no dragão */
  provoca(J, o, s) { for (const e of J.luta.perto(o.x, o.z, s.raio)) { if (e.rendido) continue; J.luta.alertar(e, true); e.prov = s.dur * (e.d.chefe ? .5 : 1); J.fx.numero(e.x, e.y + e.M.altura + .5, e.z, '!', 'alerta'); } },
  fonte(J, o, s, el) { const j = J.jog, S = J.S, C = ELEM[el]; S.mana = Math.min(j.N.manaMax, S.mana + j.N.manaMax * s.mana); j.cds = j.cds.map((c) => c * (1 - s.cd)); J.fx.feixe(j.x, j.y, j.z, .9, 3.4, C.cor, C.luz, .8); J.fx.solta(j.x, j.y + .4, j.z, ['#7de8f5', '#f09be6'], 22, { vel: 1.4, sobe: 5, tam: .24, forma: 1, vida: .9, grav: 1 }); },
  forca(J, o, s, el) { J.luta.passo(J.jog, { ...s, tipo: 'buff', nome: 'disparada' }, el); },
};
