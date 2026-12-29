// O pouso: um terreiro perto de cada casa à venda, onde ficam os companheiros grandes demais para passar na porta.
import { P, pedraG, cx, cxb } from './mundo.js';
import { CASAS } from './dados.js';
import { R, dist, damp, clamp } from './util.js';

const TAU = Math.PI * 2, LONGE = 62;
/** um por casa: região, centro e raio. laje: em rua calçada, a roda é embutida no piso. As duas casas nobres de Valdória dividem o mesmo; os de Karn e Nasskara são do lado de fora do portão, porque lá dentro não se voa */
export const POUSOS = [
  { reg: 'barrovelho', casas: ['barro1'], x: 23.1, z: 19, r: 6 }, { reg: 'valdoria', casas: ['nobre1', 'merc1'], x: -64.1, z: -63.4, r: 4.8 }, { reg: 'valdoria', casas: ['oper1'], x: 44.5, z: 94, r: 4.7 }, { reg: 'cinzal', casas: ['cinza1'], x: -21.5, z: -21.9, r: 6 }, { reg: 'marco', casas: ['front1'], x: -21.2, z: 33.7, r: 6 }, { reg: 'porto', casas: ['porto1'], x: -2.8, z: 53, r: 6 },
  { reg: 'naelis', casas: ['naelis1'], x: -21.9, z: -15.9, r: 6 }, { reg: 'ilvaran', casas: ['ilvaran1'], x: 57.1, z: -22.3, r: 6 }, { reg: 'sirelen', casas: ['sirelen1'], x: 34.8, z: 37.9, r: 6 }, { reg: 'lethien', casas: ['lethien1'], x: 70.6, z: .5, r: 6 }, { reg: 'cinzaflor', casas: ['cinzaflor1'], x: -25.6, z: -11.9, r: 6 },
  { reg: 'toldur', casas: ['toldur1'], x: -22.7, z: 37.6, r: 6 }, { reg: 'pico', casas: ['karn1'], x: 11.5, z: 78, r: 5.5 }, { reg: 'brasmund', casas: ['brasmund1'], x: -27.4, z: 53.4, r: 6 }, { reg: 'nevrak', casas: ['nevrak1'], x: -20.8, z: -26.5, r: 6 }, { reg: 'dhurgan', casas: ['dhurgan1'], x: -3.1, z: 26.4, r: 6 },
  { reg: 'ssathra', casas: ['ssathra1'], x: -40.8, z: 39.2, r: 6 }, { reg: 'zharuma', casas: ['zharuma1'], x: -71.2, z: -39.6, r: 6 }, { reg: 'dunas', casas: ['nasskara1'], x: 50.4, z: 25.4, r: 6 }, { reg: 'ishkar', casas: ['ishkar1'], x: 9.4, z: 31.2, r: 6 }, { reg: 'tizzal', casas: ['tizzal1'], x: -13, z: 3.8, r: 6 }, { reg: 'muzzga', casas: ['muzzga1'], x: 61.2, z: 32.6, r: 6 },
  { reg: 'izzara', casas: ['izzara1'], x: 23.2, z: -6.8, r: 6 }, { reg: 'altaneira', casas: ['altaneira1'], x: 7, z: 37.2, r: 6 }, { reg: 'moinho', casas: ['moinho1'], x: 9.8, z: 33, r: 6 }, { reg: 'ruvanel', casas: ['ruvanel1'], x: 67.2, z: 24.8, r: 6 }, { reg: 'ismirel', casas: ['ismirel1'], x: 16.4, z: 44.4, r: 6 }, { reg: 'thalorien', casas: ['thalorien1'], x: -48, z: -14.6, r: 6 },
  { reg: 'uniao', casas: ['uniao1'], x: 95.5, z: -39.4, r: 6, laje: 1 }, { reg: 'uniao', casas: ['uniao2'], x: -94, z: -41.8, r: 6, laje: 1 }, { reg: 'uniao', casas: ['uniao3'], x: 76.9, z: -98.7, r: 5.2, laje: 1 }, { reg: 'uniao', casas: ['uniao4'], x: -74, z: -97.9, r: 6, laje: 1 },
];
/** a casa onde ficam os seus companheiros */
export const casaDosPets = (S) => (S.casas[S.lar] ? S.lar : Object.keys(S.casas)[0]);
export const pousoDe = (casa) => POUSOS.find((p) => p.casas.includes(casa));

/** chão batido, pedras em volta, feno, cocho e uma placa. Entra na obra da região, antes de nascer o capim */
export function* erguer(reg) {
  for (const p of POUSOS) {
    if (p.reg !== reg.id) continue; const em = (a, k) => [p.x + Math.sin(a) * k, p.z + Math.cos(a) * k];
    for (const [k, l] of reg.plantas) reg.plantas.set(k, l.filter((q) => dist(q[0], q[1], p.x, p.z) > p.r + .4)); if (reg.nos) reg.nos = reg.nos.filter((q) => dist(q.x, q.z, p.x, p.z) > p.r + 1); yield;
    if (!p.laje) reg.pintar('barro', (g) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, k = p.r * (.86 + .05 * Math.sin(a * 3 + p.x) + .03 * Math.sin(a * 7)); g[i ? 'lineTo' : 'moveTo'](...em(a, k)); } g.fill(); }); yield;
  }
  // lê a pintura do chão uma vez só, em faixas: ler tudo de uma vez era um tranco em toda cidade
  if (POUSOS.some((p) => p.reg === reg.id)) yield* reg.lendo();
  for (const p of POUSOS) {
    if (p.reg !== reg.id) continue; const n = p.r < 5 ? 4 : 5, casa = reg.casas?.find((c) => p.casas.includes(c.id)) || reg.pontos.inicio, a0 = Math.atan2(casa.x - p.x, casa.z - p.z), em = (a, k) => [p.x + Math.sin(a) * k, p.z + Math.cos(a) * k];
    reg.em(p.x, p.z, 0, (m) => { const y0 = reg.alt(p.x, p.z); for (let i = 0; i < 22; i++) { const a = a0 + .42 + i / 21 * (TAU - .84), k = p.r * .97, x = Math.sin(a) * k, z = Math.cos(a) * k; if (p.laje) m.add(cx(), i % 2 ? '#6f6a78' : '#8a7f62', { x, z, y: reg.alt(p.x + x, p.z + z) - y0 - .02, sx: p.r * .235, sy: .12, sz: .5, ry: a }, 0, false); else m.add(pedraG(i % 4), i % 3 ? '#9b949c' : '#857c88', { x, z, y: reg.alt(p.x + x, p.z + z) - y0 + .05, s: .19 + (i * 7 % 5) * .03, ry: i }); } }); yield;
    const cabe = (a, r) => { const [x, z] = em(a, p.r + .35); return !reg.ocupado(x, z, r) && reg.leitura(x, z)[1] < 70 && !(reg.funda(x, z) > 0); }, poe = (as, r, f) => { const a = as.map((q) => a0 + q).find((q) => cabe(q, r)); if (a != null) f(...em(a, p.r + .35), a); };
    poe([.5, -.5, .8, -.8], .3, (x, z, a) => P.placa(reg, x, z, a)); yield; poe([-.55, .95, -1, 1.3], .3, (x, z) => (reg.anao || reg.id === 'dhurgan' ? P.tocha(reg, x, z) : P.poste(reg, x, z))); yield; poe([2.2, 2.6, -2.2, 1.7, -1.7, 3.1], .85, (x, z) => P.feno(reg, x, z)); yield;
    poe([-2.4, -1.9, 3, 2, -2.8, 1.5], .8, (x, z, a) => reg.solida(x, z, a, (m) => { m.add(cxb(), '#7a5a3e', { sx: 1.7, sz: .62, sy: .46 }); m.add(cx(), '#5fa8c4', { y: .47, sx: 1.5, sz: .44, sy: .03 }, 0, false); for (const s of [-1, 1]) m.add(cxb(), '#5f4334', { x: s * .72, sx: .14, sz: .74, sy: .54 }); }, {})); yield;
    const vagas = []; for (let i = 0; i < n; i++) { const a = a0 + (i + .5) / n * TAU, [x, z] = em(a, p.r * .6); vagas.push({ x, z, ry: a + .35 * (i % 2 ? 1 : -1) }); } (reg.pousos ||= []).push({ ...p, vagas });
  }
}

export class Pouso {
  constructor(J) { this.J = J; this.l = []; this.t = 0; this.reg = null; }
  /** é grande demais para dormir dentro de casa? */
  grande(p) { return !this.J.monta.cabeEmCasa(p); }
  /** onde está um companheiro que não anda com você */
  onde(p) { const c = casaDosPets(this.J.S); return !c ? 'Descansando' : this.grande(p) ? 'No pouso' : 'Em casa'; }
  explica(p) { const c = casaDosPets(this.J.S); return !c ? 'Está descansando. Quando você tiver uma casa, mora lá.' : this.grande(p) ? `Já não passa na porta: fica no pouso ${c === 'karn1' ? 'fora do portão de Karn Dhur' : `perto de casa (${CASAS[c].nome})`}.` : `Mora com você: ${CASAS[c].nome}.`; }
  limpa() { for (const c of this.l) this._tira(c); this.l = []; }
  _tira(c) { c.M.soltar(); c.s.off = true; }
  /** quem está no terreiro hoje: cabem poucos, então a turma reveza a cada dia */
  _turma(q) { const S = this.J.S, l = S.pets.filter((p) => p.id !== S.pet && this.grande(p)), n = q.vagas.length; return l.length <= n ? l : q.vagas.map((_, i) => l[(S.dia * n + i) % l.length]); }
  atualizar(dt) {
    const J = this.J, reg = J.reg, j = J.jog; if (reg !== this.reg) { this.limpa(); this.reg = reg; this.t = 0; } if (!reg?.pousos) return; if ((this.t -= dt) <= 0) { this.t = .4; this._confere(); }
    for (const c of this.l) {
      const d = dist(c.x, c.z, j.x, j.z), M = c.M; M.raiz.visible = true; M.linha.visible = d < 30; M.malha.castShadow = d < 34; c.ac += dt; if (d > 26 && c.ac < .1) continue; const q = c.ac; c.ac = 0; if ((c.muda -= q) < 0) { const k = R(); c.nome = c.seg > 0 ? null : k < .5 ? 'deita' : null; c.come = !c.nome && k > .72 && !c.asa ? 1 : 0; c.gira = c.vaga.ry + R.entre(-.5, .5); c.muda = c.nome ? R.entre(14, 34) : R.entre(5, 12); }
      if (c.seg > 0) c.seg -= q; c.h = damp(c.h, c.nome ? 0 : c.come, 3, q); const e = Math.atan2(Math.sin(c.gira - c.ry), Math.cos(c.gira - c.ry)), v = !c.nome && Math.abs(e) > .04 ? clamp(e, -.5, .5) * q : 0; c.ry += v; M.raiz.rotation.y = c.ry; M.animar({ nome: Math.abs(v) > .002 ? 'anda' : c.nome || 'parado', t: J.tempo + c.vaga.x, come: c.h }, q, Math.abs(v) > .002 ? .5 : 0);
    }
  }
  _confere() {
    const J = this.J, S = J.S, reg = this.reg, casa = casaDosPets(S), q = casa && reg.pousos.find((p) => p.casas.includes(casa)), j = J.jog, d = q ? dist(q.x, q.z, j.x, j.z) : 1e9; if (q !== this.q) { this.limpa(); this.q = q; } if (d > LONGE + (this.l.length ? 14 : 0)) { if (this.l.length) this.limpa(); return; }
    const t = this._turma(q), fica = (c) => t.some((p) => p === c.p && p.nivel === c.nivel && p.adorno === c.adorno); if (this.l.some((c) => !fica(c))) { this.l = this.l.filter((c) => fica(c) || (this._tira(c), false)); reg.esquece(); } const falta = t.find((p) => !this.l.some((c) => c.p === p)); if (!falta) return;
    const i = q.vagas.findIndex((v) => !this.l.some((c) => c.vaga === v)); if (i < 0) return; const v = q.vagas[i], M = J.monta._corpo(falta), s = v.s ||= reg.circulo(v.x, v.z, 1.3, 1.2); s.fino = true; s.r = clamp(M.lado + .35, .5, 1.3); s.off = false; reg.esquece(); if (dist(v.x, v.z, j.x, j.z) < s.r + .4) { const [a, b] = reg.livre(j.x, j.z); j.x = a; j.z = b; }
    const y = Math.min(...[-1, 0, 1].map((k) => reg.alt(v.x + Math.sin(v.ry) * k, v.z + Math.cos(v.ry) * k))), inc = Math.atan2(reg.alt(v.x - Math.sin(v.ry), v.z - Math.cos(v.ry)) - reg.alt(v.x + Math.sin(v.ry), v.z + Math.cos(v.ry)), 2); M.raiz.position.set(v.x, inc ? reg.alt(v.x, v.z) : y, v.z); M.raiz.rotation.x = clamp(inc, -.3, .3);
    this.l.push({ p: falta, nivel: falta.nivel, adorno: falta.adorno, M, s, vaga: v, x: v.x, z: v.z, ry: v.ry, gira: v.ry, nome: R() < .5 ? 'deita' : null, come: 0, h: 0, asa: M.lado > .5, muda: R.entre(3, 20), seg: 0, ac: 1 }); this.t = .08;
  }
  /** o bicho do terreiro que está ao alcance da mão */
  pertinho() { const j = this.J.jog; if (!this.l.length || j.coleta || this.J.monta.em) return null; let b = null, m = 1.15; for (const c of this.l) { const d = dist(c.x, c.z, j.x, j.z) - c.s.r - .36; if (d < m) { m = d; b = c; } } return b; }
  /** carinho uma vez por dia; depois disso, a mesma tecla chama para andar com você */
  oferece(c) { const S = this.J.S; return c.p.mimo !== S.dia ? { texto: `Fazer carinho em ${c.p.nome}`, ic: 'coracao', faz: () => this.afaga(c) } : { texto: `Levar ${c.p.nome}`, ic: 'pata', faz: () => { this.J.monta.troca(c.p); this.J.som.toca('assobio', .6); } }; }
  afaga(c) { const J = this.J; c.seg = 2.6; c.nome = null; c.come = 0; c.muda = 4; J.jog.colher({ x: c.x, z: c.z, anim: 'afago', alto: c.M.altura, dur: 1.7, fim: () => J.monta.ganhouMimo(c.p, c.x, c.M.raiz.position.y + c.M.altura, c.z) }); }
}
