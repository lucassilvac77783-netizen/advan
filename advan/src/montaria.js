// O companheiro do jogador: segue, ajuda na briga, cresce e, se a espécie deixar, vira montaria. O dragão também voa.
import * as T from 'three';
import { criarBicho, SELIM } from './criaturas.js';
import { poeAdorno } from './adorno.js';
import { CRIAR } from './regioes.js';
import { PETS, OVOS, especie, corpoPet, petAtivo, podeMontar, podeVoar, tamanhoPet, idadePet, visPet, ensinar, forcaPet, novoPet, ganharPet } from './pets.js';
import { nivelProf, treinar } from './estado.js';
import { fato } from './memoria.js';
import { NIVEL_ULT } from './linhagens.js';
import { R, clamp, damp, dampAng, dist, pisaFirme } from './util.js';

const V = new T.Vector3(), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a)), TETO = 24, VOO = 15.5;
/** maior altura que cabe dentro de uma casa */
const BAIXO = 1.35;

export class Montaria {
  constructor(J) { this.J = J; this.em = false; this.M = null; this.x = this.z = this.y = this.ry = 0; this.v = 0; this.vm = 0; this.vy = 0; this.estado = 'fora'; this.t = 0; this.f = 0; this.voando = false; this.asa = 0; this.up = 0; this.cg = 0; this.casa = []; }
  /** quem anda com você agora */
  get pet() { return petAtivo(this.J.S); }
  get tipo() { return this.vis?.tipo || this.pet?.tipo; }
  /** a melhor montaria que você tem, contando quem ficou descansando */
  get montavel() { const S = this.J.S, a = this.pet; if (!S) return null; if (a && podeMontar(a)) return a; const l = S.pets.filter(podeMontar); return l.find((p) => p.id === S.flags.montaria) || l.sort((p, q) => q.nivel - p.nivel)[0] || null; }
  get podeVoar() { const p = this.pet; return this.em && !!p && !this.J.reg.semVoo && podeVoar(p); }
  /** montar é só ao ar livre: nada de cavalo dentro de casa ou de caverna */
  cabe(reg = this.J.reg) { return !!reg && !!CRIAR[reg.id] && !this.J.exp; }
  /** filhote entra em casa; bicho grande espera na rua */
  acompanha(p = this.pet, reg = this.J.reg) { return !!p && !!reg && (!reg.interno || this._alto(p) < BAIXO); }
  cabeEmCasa(p) { return this._alto(p) < BAIXO; }
  _alto(p) { return ({ galinha: .6, gato: .62, cachorro: .8, ponei: 1.25, lagarto: .5, wyvern: 1.5, dragao: 2.6, terrestre: 2.1, cavalo: 2.1, lobo: 1.15, javali: 1.05 }[p.tipo] || PETS[p.tipo].alt) * tamanhoPet(p); }
  _corpo(p) { const M = criarBicho(corpoPet(p), visPet(p), tamanhoPet(p)), k = 1 - idadePet(p); this.J.cena.add(M.raiz); if (p.adorno) poeAdorno(M, p.adorno, corpoPet(p)); M.raiz.rotation.order = 'YXZ'; if (M.ossos.cabeca) M.ossos.cabeca.scale.setScalar(1 + .24 * k); M.r = clamp(M.lado * 1.15, .16, .62); const g = M.malha.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; M.frente = clamp(b.max.z * M.esc - M.r * .85, 0, 2.2); M.tras = clamp(-b.min.z * M.esc * .5 - M.r, 0, 1.2); return M; }
  /** o bicho é comprido: o peito e a garupa também batem nas coisas. A ponta que encosta faz o corpo virar ou recuar */
  encaixa(x, z, ry, y) {
    const M = this.M, reg = this.J.reg; if (!M || !M.frente && !M.tras) return [x, z, ry]; const r = M.r * .85, op = { y }; for (let v = 0; v < 3; v++) { let ok = true; for (const k of [M.frente, -M.tras]) { if (!k) continue; const s = Math.sin(ry), c = Math.cos(ry), px = x + s * k, pz = z + c * k; if (reg.enterrado(px, pz, r, y) <= .01 && reg.enterrado((x + px) / 2, (z + pz) / 2, r, y) <= .01) continue; const [u, w] = reg.mover(x, z, s * k, c * k, r, op), dx = u - px, dz = w - pz; if (Math.hypot(dx, dz) < .02) continue; ok = false; ry += clamp((dx * c - dz * s) / k, -.1, .1); [x, z] = reg.mover(x, z, clamp(dx, -.4, .4), clamp(dz, -.4, .4), Math.min(r, .5), op); } if (ok) break; }
    return [x, z, ry];
  }
  _nasce(p = this.pet) { this.some(); this.vis = p; this.M = this._corpo(p); this.pit = 0; }
  /** entrou num lugar onde não se voa: desce ali mesmo */
  pousaJa() { if (!this.voando) return; this.voando = this.pousa = false; this.pouso = null; this.vy = 0; this.J.ui.dica('Lá dentro não dá para voar'); }
  some() { this.M?.soltar(); this.M = null; this.vis = null; this.em = this.voando = this.pousa = false; this.estado = 'fora'; this.v = this.vm = this.vy = this.up = 0; this.rota = null; this.alvo = null; this.gp = null; this.pula = null; }
  _larga(x, z, ry) { this.x = x; this.z = z; this.ry = ry; this.y = this.J.reg.pisar(x, z); this.hc = null; this.dh = 0; }
  /** guarda e já chama (usado por quem dá, vende ou choca) */
  adota(tipo, x = {}) { const S = this.J.S, p = ganharPet(S, novoPet(tipo, x), true); this.troca(p); return p; }
  /** troca de companheiro ou refaz o corpo quando ele cresce */
  troca(p) { const J = this.J, S = J.S, noPouso = p && J.pouso?.l.find((c) => c.p === p), onde = this.M && !this.em && this.vis?.id === p?.id ? [this.x, this.z, this.ry] : noPouso ? [noPouso.x, noPouso.z, noPouso.ry] : null; if (noPouso) noPouso.s.off = true; if (this.em) this.descer(true); S.pet = p?.id || null; this.some(); if (onde && p) { this._nasce(p); this._larga(...onde); this.estado = 'segue'; } J.jog.refaz?.(); J.ui?.hudRefaz?.(); J.mudou(); }

  /** ensina e comemora: volta quantos níveis subiu */
  aprende(n, p = this.pet) { if (!p) return 0; const s = ensinar(p, n * (1 + .06 * nivelProf(this.J.S, 'domador').n)); if (s) this._domou(4 * s); if (s) this._cresceu(p, s); return s; }
  /** quem cuida de bicho vira domador */
  _domou(n) { const J = this.J; if (treinar(J.S, 'domador', n)) J.subiuProf('domador'); }
  _cresceu(p, s) {
    const J = this.J, P = especie(p), antes = p.nivel - s, passou = (n) => antes < n && p.nivel >= n, monta = P.monta && passou(P.monta); J.som.toca('nivel', .6); const seu = this.pet?.id === p.id; if (seu && this.M && !this.em) this.troca(p); else J.jog.refaz(); if (seu && this.M) J.fx.solta(this.x, this.y + .5, this.z, ['#ffd24a', '#ffffff'], 18, { vel: 2.4, sobe: 4, forma: 1, tam: .22 });
    if (monta) { J.ui.titulao(`${p.nome} cresceu!`, P.voa ? 'Agora ele leva você pelo céu' : 'Agora dá para montar'); J.depois(3.2, () => J.ui.dica(this._ajuda(p))); } else if (P.ult && passou(NIVEL_ULT)) { J.ui.titulao(P.ult.nome, `${p.nome} aprendeu o golpe supremo`); J.depois(3.2, () => J.ui.dica(J.ent.toque ? 'Toque no botão do dragão para soltar' : 'Aperte T para soltar')); J.ui.hudRefaz(); } else if (p.nivel % 10 === 0) J.ui.titulao(p.nome, `Nível ${p.nivel}`); else J.ui.dica(`${p.nome} subiu para o nível ${p.nivel}`); J.mudou();
  }
  _ajuda(p) { const tq = this.J.ent.toque; return podeVoar(p) ? (tq ? 'Toque na ferradura para montar. No ar, use as setas para subir e descer.' : 'Aperte H para montar. Segure Espaço para subir e Shift para descer.') : tq ? 'Toque na ferradura lá em cima para chamar, montar e descer' : 'Aperte H para chamar, montar e descer'; }

  /** o botão: assobia, monta, apeia ou pousa */
  botao() {
    const J = this.J, j = J.jog, ui = J.ui, S = J.S; if (J.barco.em) return; if (J.carona.em) { J.carona.sai(); return; } const nao = (t) => { ui.dica(t); J.som.toca('nao', .5); }; if (this.em) { if (this.voando) { this.pousa = !this.pousa; ui.dica(this.pousa ? 'Procurando onde pousar' : 'Seguindo no ar'); } else this.descer(); return; } let p = this.montavel; const a = this.pet;
    if (!p) { if (!S.pets.length) ui.dica('Você ainda não tem companheiro. O Barnaby vende potros na saída oeste de Barrovelho.'); else if (!a) ui.dica('Escolha quem anda com você no menu, em Pets.'); else { const P = especie(a); if (this.M && dist(this.x, this.z, j.x, j.z) > 5) { J.som.toca('assobio', .7); this.larga2 = 0; } ui.dica(P.monta ? `${a.nome} ainda está crescendo: dá para montar no nível ${P.monta}. Está no ${a.nivel}.` : `${a.nome} não aguenta seu peso, mas vai com você a todo lugar.`); } return; }
    if (!this.cabe()) return nao('Aqui não dá para montar'); if (this.J.reg.altos && j.y > this.J.reg.alt(j.x, j.z) + 1 && !this.J.reg.naPonte(j.x, j.z)) return nao(`${p.nome} espera lá embaixo: aqui em cima não cabe`); if (j.nada || j.caido || j.coleta || j.disparo) return; if (this._briga() && !especie(p).bravo) return nao(`${p.nome} não chega perto da briga`);
    if (a?.id !== p.id) { this.troca(p); if (a) ui.dica(`${p.nome} veio no lugar de ${a.nome}`); } S.flags.montaria = p.id; if (this.M && dist(this.x, this.z, j.x, j.z) < 3.8) { this.subir(); return; }
    J.som.toca('assobio', .8); if (this.estado === 'vindo') return; const c = this.M && dist(this.x, this.z, j.x, j.z) < 34 ? null : this._lugar(); if (c) { this._nasce(); this._larga(...c, Math.atan2(j.x - c[0], j.z - c[1])); } this.estado = 'vindo'; this.t = 0; this.rota = null; J.depois(.45, () => this._voz(.6));
  }
  _voz(v = .5) { const p = this.vis || this.pet; if (p) this.J.som.toca(p.nivel > 12 && especie(p).somG || especie(p).som, v); }
  /** mostra o bicho ao lado enquanto se escolhe cor, manta e nome */
  vitrine(c) {
    const J = this.J, j = J.jog, reg = J.reg, p = this.vit || (this.M && dist(this.x, this.z, j.x, j.z) < 9 ? [this.x, this.z, this.ry] : null); let l = p; if (!l) { for (const d of [3, 4, 5.5, 7]) { for (let i = 0; i < 16 && !l; i++) { const a = j.ry + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .39, x = j.x + Math.sin(a) * d, z = j.z + Math.cos(a) * d; if (reg.enterrado(x, z, 1.25) <= 0 && reg.funda(x, z) < .1 && J.gente.l.every((g) => dist(g.x, g.z, x, z) > 2)) l = [x, z, a + 1.2]; } if (l) break; } l ||= [...reg.livre(j.x + 2, j.z + 2, .7), j.ry]; }
    this._nasce(c); this._larga(...l); this.estado = 'parado'; this.vit = l; const yaw = this._vista(l), h = this.M.altura; J.cam.foco = { x: l[0], y: this.y + h * .58, z: l[1], d: 2 + h * 1.4, yaw, arf: .14 }; J.cam.desl = J.cam.c.aspect > 1.2 ? .22 : 0;
  }
  /** o lado de onde ele aparece inteiro, sem parede na frente */
  _vista(l) { const reg = this.J.reg; let b = 0, m = -1; for (const a of [.75, -.75, 1.1, -1.1, .3, 2.2, -2.2]) { const y = l[2] + a, k = reg.livreAte(l[0], this.y + 1.3, l[1], l[0] + Math.sin(y) * 4.9, this.y + 1.9, l[1] + Math.cos(y) * 4.9, .2); if (k > m + .05) { m = k; b = y; } } return b + Math.PI; }
  fimVitrine() { this.vit = null; const p = this.pet; if (!p) this.some(); else { const l = [this.x, this.z, this.ry]; this._nasce(p); this._larga(...l); this.estado = 'segue'; } }
  _briga() { const J = this.J, j = J.jog; return J.luta.lutando && J.luta.perto(j.x, j.z, 8).some((e) => e.vida > 0 && e.estado !== 'parado' && e.estado !== 'volta'); }
  /** de onde ele aparece: fora da vista, num lugar de onde dá para chegar */
  _lugar(l = [17, 12, 8, 4.5], angs = [0, .5, -.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.1]) {
    const J = this.J, reg = J.reg, j = J.jog, y0 = J.cam.yaw + Math.PI; let ult = null; for (const d of l) for (const a of angs) { const x = j.x + Math.sin(y0 + a) * d, z = j.z + Math.cos(y0 + a) * d; if (Math.abs(x) > reg.tam[0] / 2 - 2 || Math.abs(z) > reg.tam[1] / 2 - 2 || reg.enterrado(x, z, .6) > 0 || reg.funda(x, z) > .5 || (reg.formas && reg.sdf(x, z) > -.7)) continue; if (this._reto(x, z, j.x, j.z)) return [x, z]; ult ||= [x, z]; } return ult || reg.livre(j.x - Math.sin(j.ry) * 1.2, j.z - Math.cos(j.ry) * 1.2, .3);
  }
  _reto(x, z, u, w, r = .45) { const reg = this.J.reg; if (reg.altos) { const j = this.J.jog, ty = dist(u, w, j.x, j.z) < 4 ? j.y : this.y, m = Math.ceil(dist(x, z, u, w) / .5); let y = this.y; if (y == null || Math.abs(ty - y) > .7) return false; for (let i = 1; i <= m; i++) { const a = x + (u - x) * i / m, b = z + (w - z) * i / m, n = reg.pisar(a, b, y), q = reg._beirada(a, b, y); if (Math.abs(n - y) > .55 || (q != null && q > -.1) || reg.enterrado(a, b, r, n) > .02) return false; y = n; } return true; } const d = dist(x, z, u, w), n = Math.ceil(d / .5); for (let i = 1; i < n - 1; i++) { const k = i / n, a = x + (u - x) * k, b = z + (w - z) * k; if (reg.enterrado(a, b, r) > .02 || reg.funda(a, b) > .8 || (reg.formas && reg.sdf(a, b) + r > (reg.folgaBorda || 0))) return false; } return true; }

  subir() { const J = this.J, j = J.jog, P = j.P, p = this.pet; if (j.coleta) j.pararColeta(); this.em = true; this.estado = 'monta'; this.t = 0; this.v = this.vy = this.up = 0; this.voando = this.pousa = false; this.gp = null; this.de = [j.x, j.y, j.z]; j.rola = j.acao = j.disparo = null; j.segurar(true); j.x = this.x; j.z = this.z; j.y = this.y; j.hc = null; j.dh = 0; j.ry = this.ry; const o = P.ossos.quadril.getWorldPosition(V); this.quad = P.base.quadril[1] * P.corpo.scale.y || o.y - P.raiz.position.y; J.som.toca('sela', .7); J.S.flags.montou ||= J.S.dia; if (podeVoar(p) && !(J.S.flags.dicaVoo >= 3)) { J.S.flags.dicaVoo = (J.S.flags.dicaVoo || 0) + 1; J.ui.dica(J.ent.toque ? 'Segure a seta para cima para levantar voo' : 'Segure Espaço para levantar voo'); } }
  /** desce para o lado esquerdo, ou para onde couber */
  descer(quieto) {
    if (!this.em) return; const J = this.J, j = J.jog, reg = J.reg; this.em = this.voando = this.pousa = false; this.estado = 'segue'; this.x = j.x; this.z = j.z; this.ry = j.ry; this.y = reg.pisar(j.x, j.z, j.y + .4); this.hc = null; this.dh = 0; this.v = this.vm = this.vy = 0; let bom = null; const L = Math.max(1.05, (this.M?.lado || .3) + .62);
    for (const [a, d] of [[Math.PI / 2, L], [-Math.PI / 2, L], [Math.PI * .75, L + .2], [-Math.PI * .75, L + .2], [Math.PI, L + .7], [0, L + .8]]) { const x = j.x + Math.sin(j.ry + a) * d, z = j.z + Math.cos(j.ry + a) * d, [u, w] = reg.empurrar(x, z, .36); if (Math.hypot(u - x, w - z) < .2 && reg.enterrado(u, w, .36) < .05 && reg.funda(u, w) < 1) { bom = [u, w]; break; } }
    const [x, z] = bom || reg.livre(j.x, j.z); j.x = x; j.z = z; j.y = reg.pisar(x, z, this.y + .4); j.hc = null; j.dh = 0; j.vx = j.vz = 0; j.guardada = null; j.segurar(!!reg.seguro && !J.luta.lutando); this.larga2 = 1.5; if (!quieto) J.som.toca('sela', .5);
  }

  /** direção e velocidade: acelera aos poucos e faz curva, não anda de lado */
  guia(dt, l, a) {
    const J = this.J, j = J.jog, reg = J.reg, P = especie(this.vis || this.pet), voa = this.voando, mx = voa ? VOO : Math.min(13.5, j.N.vel * (P.chao || 1.6)); let q = l > .12 ? (l > .75 ? 1 : l * .7) * mx : 0; if (this.t < .3) q = 0;
    if (voa && this.pouso) { const d = dist(j.x, j.z, ...this.pouso); if (d > .4) { a = Math.atan2(this.pouso[0] - j.x, this.pouso[1] - j.z); q = Math.min(8, d * 1.6 + .6); } else q = 0; }
    if (q) { const d = giro(a - j.ry), g = (voa ? 2.3 : this.v < 2.5 ? 6.5 : 5 - 2.3 * clamp(this.v / mx, 0, 1)) * dt; const dg = clamp(d, -g, g); j.ry += dg; if (voa && dt) this.rol = damp(this.rol || 0, clamp(-dg / dt * .22, -.5, .5), 4, dt); q *= clamp(Math.cos(d) * 1.1 + .1, voa ? .3 : .12, 1); if (!voa && reg.funda(j.x, j.z) > .3) q *= .55; } else if (dt) this.rol = damp(this.rol || 0, 0, 4, dt); if (!voa && dt) this.rol = damp(this.rol || 0, 0, 8, dt);
    if (!voa && reg.altos && !reg.falesia && this.v > .3 && !(this.avisoE > J.tempo - 8)) { const x = j.x + Math.sin(j.ry) * .9, z = j.z + Math.cos(j.ry) * .9, h = reg.pisar(x, z, j.y + .3) - reg.alt(x, z); if (h > .55 && h < 1.4) { this.avisoE = J.tempo; J.ui.dica(`${this.pet.nome} não sobe a escada. Desça para ir a pé`); } }
    this.v = damp(this.v, q, voa ? 1.5 : q > this.v ? 1.7 : q ? 3 : 4.5, dt); if (this.v < .08 && !q) this.v = 0;
    let vx = Math.sin(j.ry) * this.v, vz = Math.cos(j.ry) * this.v; if (!voa && this.v > .1 && reg.aguaY != null) { const f = .9 + this.v * .12, x = j.x + Math.sin(j.ry) * f, z = j.z + Math.cos(j.ry) * f; if (!reg.naPonte(x, z) && reg.funda(x, z) > .92 && reg.funda(x, z) > reg.funda(j.x, j.z)) { this.v = damp(this.v, 0, 14, dt); vx = vz = 0; if (!(this.avisoA > J.tempo - 6)) { this.avisoA = J.tempo; J.ui.dica(this.podeVoar ? 'Água funda: levante voo para passar' : `${this.pet.nome} não entra na água funda`); } } } return [vx, vz];
  }
  /** sobe, plana e pousa. Devolve a altura nova de quem está montado */
  voo(dt) {
    const J = this.J, j = J.jog, reg = J.reg, E = J.ent, livre = !J.parado && !J.cinema, cima = livre && E.cima, baixo = livre && E.baixo; if (!this.podeVoar) return null;
    if (!this.voando) { if (!cima || this.t < .4) return null; this.voando = true; if (J.reg.seguro) fato(J.S, 'voou', J.reg.id); this.pousa = false; this.pouso = null; this.vy = 3.4; J.som.toca('asona', .9); J.fx.solta(j.x, j.y + .1, j.z, ['#c9b49a', '#e0d0b8'], 22, { forma: 2, tam: .5, vel: 5, sobe: 1.2, grav: 0, vida: .8, espalha: .8 }); this.altoDica ||= J.tempo; }
    if (cima || (Math.hypot(E.mov.x, E.mov.y) > .3 && this.pousa && !this.pouso)) this.pousa = false; if (cima) this.pouso = null;
    const s = Math.sin(j.ry), c = Math.cos(j.ry), chao = reg.altos ? reg.tona(j.x, j.z, reg.alt(j.x, j.z) + .5) : reg.tona(j.x, j.z), f = this.v * .55; let base = chao, muro = false; const ate = this.pouso ? 1e9 : j.y + .3; for (const k of [0, .5, 1]) { const x = j.x + s * f * k, z = j.z + c * f * k; base = Math.max(base, reg.topo(x, z, 1.1, ate)); if (k && !this.pouso && reg.topo(x, z, .5) > Math.max(ate, reg.tona(x, z, ate) + .3)) muro = true; } // o que é mais alto que você é parede: freia, não arremessa para cima
    if (muro && this.v > 2.5) this.v = damp(this.v, 2.5, 6, dt); const solo = base <= chao + .3 && reg.funda(j.x, j.z) < .35 && !reg.naPonte(j.x, j.z) && reg.enterrado(j.x, j.z, .75) < .05;
    if (this.pousa && !solo && !this.pouso) this.pouso = this._pista(); const min = solo ? chao : base + 1.1, ct = reg.altos && !this.pouso ? reg.tona(j.x, j.z, 1e9) : -1e9, max = Math.min(J.treno.teto(reg.alt(j.x, j.z) + TETO), ct > j.y + .3 ? Math.max(ct - 3.4, chao + .4) : 1e9); let q = cima ? 6.5 : baixo || (this.pousa && (!this.pouso || dist(j.x, j.z, ...this.pouso) < .6)) ? -Math.min(7, 1.6 + (j.y - chao) * .9) : 0; if (j.y > max) q = Math.min(q, -2); else if (j.y > max - 3 && q > 0) q *= (max - j.y) / 3; if (j.y < min) q = Math.max(q, Math.min(this.pouso ? 11 : 3.2, (min - j.y) * 5 + .4));
    this.vy = damp(this.vy, q, 3.2, dt); let y = j.y + this.vy * dt; if (y < min - (solo ? 0 : 1.5)) y = damp(j.y, min, 9, dt); if (baixo && !solo && y - min < .5 && !(this.avisoP > J.tempo - 5)) { this.avisoP = J.tempo; J.ui.dica('Aqui não dá para pousar'); }
    if (solo && this.vy < 0 && y <= chao + .06) { this.voando = this.pousa = false; this.pouso = null; this.vy = 0; J.fx.solta(j.x, chao + .1, j.z, ['#c9b49a', '#e0d0b8'], 20, { forma: 2, tam: .45, vel: 4, sobe: 1, grav: 0, vida: .7, espalha: .7 }); J.som.toca('pouso', .8); j.hc = null; j.dh = 0; return chao; }
    j.hc = null; j.dh = 0; return y;
  }
  /** um pedaço de chão limpo por perto */
  _pista() { const j = this.J.jog, reg = this.J.reg, L = reg.tam[0] / 2 - 5, P = reg.tam[1] / 2 - 5; for (let d = 0; d < 40; d += 1.5) for (let i = 0; i < (d ? 14 : 1); i++) { const a = i / 14 * 6.283 + d, x = clamp(j.x + Math.sin(a) * d, -L, L), z = clamp(j.z + Math.cos(a) * d, -P, P); if (reg.enterrado(x, z, 1.2) <= 0 && reg.topo(x, z, 1.4) <= reg.alt(x, z) + .3 && reg.funda(x, z) < .1 && !reg.naPonte(x, z)) return [x, z]; } return [j.x, j.z]; }

  /** quem está de vitrine ocupa lugar; quem segue é que sai da frente */
  desvia(x, z) { if (this.em || !this.M || this.estado !== 'parado') return [x, z]; const s = Math.sin(this.ry), c = Math.cos(this.ry); for (const k of [-.45, .1, .6]) { const u = this.x + s * k, w = this.z + c * k, dx = x - u, dz = z - w, d = Math.hypot(dx, dz); if (d < .68 && d > .01) { x = u + dx / d * .68; z = w + dz / d * .68; } } return [x, z]; }
  desloca(x, z) { if (this.M) { this.x += x; this.z += z; this.rota = null; if (this.pouso) this.pouso = null; if (this.de) { this.de[0] += x; this.de[2] += z; } } }
  /** mudou de lugar por porta, viagem ou queda: ele aparece ao seu lado */
  chegar(reg) { this._limpaCasa(); const j = this.J.jog, e = this.em; if (e && this.cabe(reg)) { this.x = j.x; this.z = j.z; this.v = this.vy = 0; this.voando = false; return; } this.some(); if (e) { j.guardada = null; j.segurar(!!reg.seguro); } this.espera = .1; if (reg.id === 'casa') this._morada(reg); }

  atualizar(dt) {
    const J = this.J, j = J.jog, reg = J.reg; if (!J.jogando || !J.S) return; if (J.carona.em || J.barco.em) { if (this.M) this.some(); return; } if (dt) { this._ovo(); if (reg.id === 'casa') J.lar.bichos(dt); } const p = this.vis || this.pet;
    if (!this.M) { if (!p || J.trocando || J.cinema || J.exp && reg.interno || !this.acompanha(p) || (this.espera = (this.espera || 0) - dt) > 0) return; const [x, z] = this._lugar(reg.interno || reg.formas ? [1.5, 2.4] : [2.4, 3.4, 5], [1.6, -1.6, 2.1, -2.1, 2.7, -2.7, 1.1, -1.1, .5, 0]) /* ao lado, nunca entre você e a câmera */; this._nasce(p); this._larga(x, z, j.ry); this.estado = 'segue'; }
    const M = this.M, P = especie(p); this.t += dt; let vel = 0, nome = null, ta = J.tempo;
    if (this.em) {
      const foge = !P.bravo && !this.voando && this._briga() && (J.luta.chefe || this.v < 3.5) && J.luta.perto(j.x, j.z, 3.4).some((e) => e.vida > 0); if (j.caido || foge) { this.descer(true); return this.atualizar(0); }
      const d = dt > 0 ? dist(j.x, j.z, this.x, this.z) / dt : this.vm; if (this.v > 1.2 && d < this.v * .4 && dt > 0) this.v = Math.max(d, this.v * .8); vel = d > 40 ? this.v : Math.min(d, this.v + .4); this.x = j.x; this.z = j.z; this.y = j.y; this.ry = j.ry; if (dt) { this._anda(vel * dt * .5, p); if (P.bravo) this._pisoteia(dt, p); }
    } else if (this.estado === 'vindo') vel = this._vem(dt); else if (this.estado === 'segue' && dt) { const r = this._segue(dt, p, P); vel = r.vel; nome = r.nome; if (r.t != null) ta = r.t; if (!this.M) return; }
    if (this.pula && dt) { const q = this.pula, k = clamp((q.t += dt) / q.dur, 0, 1), a = Math.atan2(q.e.x - q.de[0], q.e.z - q.de[1]), D = Math.max(0, dist(q.e.x, q.e.z, ...q.de) - q.e.d.raio - this.M.r); this.x = q.de[0] + Math.sin(a) * D * k; this.z = q.de[1] + Math.cos(a) * D * k; this.ry = a; this.up = Math.sin(k * Math.PI) * 3; if (k >= 1 || this.em) { this.pula = null; this.up = 0; [this.x, this.z] = reg.empurrar(this.x, this.z, this.M.r); } }
    if (!this.em && dt && this.up < .5) [this.x, this.z, this.ry] = this.encaixa(this.x, this.z, this.ry, this.y);
    const s = Math.sin(this.ry), c = Math.cos(this.ry), L = Math.max(.12, M.lado * 1.8), h = (k) => reg.pisar(this.x + s * k, this.z + c * k, this.y + .5), agua = !this.em && reg.aguaY != null && reg.pisar(this.x, this.z, this.y + .3) < reg.aguaY ? reg.funda(this.x, this.z) : 0, /* em cima de ponte e de píer não há água */ boia = agua > M.altura * .45;
    if (!this.em) { const y = reg.pisar(this.x, this.z, this.y + .3); if (boia) { this.y = damp(this.y, reg.aguaY - M.altura * .5, 8, dt); this.hc = null; } else pisaFirme(this, y, dt); } this.vm = damp(this.vm, vel, 12, dt); this.pit = damp(this.pit, this.voando || this.up > .3 || boia ? 0 : clamp(Math.atan2(h(-L) - h(L), L * 2), -.5, .5), 8, dt);
    // quem tem asa prefere voar quando o passo aperta
    const noAr = this.voando || (!this.em && P.plana && (this.vm > 4.6 || boia)); if (!this.em) this.up = damp(this.up, noAr ? .9 + M.altura * .5 + Math.sin(J.tempo * 2.2) * .12 : 0, 3, dt); this.asa = damp(this.asa, noAr || this.up > .35 ? 1 : 0, 6, dt); const voa = this.voando || this.up > .35;
    const r = M.raiz; r.position.set(this.x, this.y + (this.em ? 0 : this.up), this.z); r.rotation.set(this.pit, this.ry, this.voando ? this.rol || 0 : 0); r.visible = true; const q = this.vm / Math.max(.5, M.altura), ini = voa ? 'voa' : this.vm < .22 ? 'parado' : q < 2.4 && this.vm < 3.6 ? 'anda' : 'corre'; const pl = this.voando ? clamp(-this.vy * .25 + (this.v > 9 ? .55 : 0), 0, 1) : 0; this.pl = damp(this.pl || 0, pl, 3, dt);
    M.animar({ nome: nome || ini, t: ta, voa: voa ? 1 : 0, pit: this.voando ? clamp(-this.vy * .06, -.4, .35) : 0, plana: this.pl, monta: this.em ? 1 : 0, come: nome ? 0 : this.vm < .2 ? 1 : 0 }, dt, this.vm); this._som(dt, M, P, voa, agua, s, c);
    if (this.em) this._assenta(dt); if (p.nivel >= 20 && P.el === 'fogo' && !this.em && dt && R() < dt * 1.2) J.fx.solta(this.x + s * M.altura * .5, this.y + this.up + M.altura * .75, this.z + c * M.altura * .5, ['#8a8088', '#b8b0b4'], 2, { forma: 2, tam: .2, vel: .2, sobe: .9, grav: 0, vida: .9 });
  }
  _som(dt, M, P, voa, agua, s, c) {
    if (!(this.vm > .6 && dt > 0) && !this.voando) return; const J = this.J, j = J.jog, reg = J.reg, perto = this.em ? 1 : clamp(1 - dist(this.x, this.z, j.x, j.z) / 26, 0, 1);
    if (voa) { this.fa = (this.fa || 0) - dt * (1 - this.pl * .7); if (this.fa < 0) { this.fa = this.em ? .62 : .5; J.som.toca('asona', perto * (this.em ? .45 : .14)); } return; }
    this.f -= dt * this.vm; if (this.f >= 0) return; const g = this.vm > 3.4, gr = M.altura > 1.2; this.f = gr ? (g ? 2.5 : 1.3) : 1; const duro = reg.interno || reg.leitura(this.x, this.z)[1] > 90 || !!reg.naPonte(this.x, this.z), ag = agua > .1 && !reg.naPonte(this.x, this.z), casco = ['cavalo', 'ponei'].includes(this.tipo); if (gr || ag) J.som.toca(ag ? 'espirro' : casco ? (duro ? 'cascoPedra' : 'casco') : 'pata', (this.em ? .5 : .32 * perto) * (g ? 1 : .7) * (casco ? 1 : .9)); if (g && (gr || ag)) J.fx.solta(this.x - s * .5, this.y + .05, this.z - c * .5, ag ? ['#dff2f4', '#a9cdd4'] : duro ? ['#cfc8c0', '#a8a098'] : ['#c0a888', '#a08a6c'], ag ? 7 : 4, { forma: ag ? 4 : 2, tam: ag ? .14 : .34, vel: 1.4, sobe: ag ? 2.6 : 1.1, grav: ag ? 8 : 0, vida: .55, espalha: .25 });
  }
  /** andar junto também ensina */
  _anda(m, p) { this.met = (this.met || 0) + m; if (this.met > 7) { const n = Math.floor(this.met / 7); this.met -= n * 7; this.aprende(n, p); } }
  /** põe quem monta em cima da sela, acompanhando o balanço */
  _assenta() {
    const j = this.J.jog, P = j.P, M = this.M, B = SELIM[corpoPet(this.vis || this.pet)] || SELIM.cavalo; M.raiz.updateMatrixWorld(true); V.set(0, B.y - B.h, B.z).applyMatrix4(M.ossos.corpo.matrixWorld); const k = clamp(this.t / .32, 0, 1), y = V.y - this.quad + .1; let x = V.x, h = y, z = V.z; if (k < 1 && this.de) { const q = k * k * (3 - 2 * k); x = this.de[0] + (V.x - this.de[0]) * q; z = this.de[2] + (V.z - this.de[2]) * q; h = this.de[1] + (y - this.de[1]) * q + Math.sin(k * Math.PI) * .35; } P.raiz.position.set(x, h, z); P.raiz.rotation.y = this.ry; P.raiz.visible = !j.escondido;
  }
  /** a pose de quem está na sela */
  pose() { const mx = this.voando ? VOO * 1.5 : Math.max(6, this.J.jog.N.vel * (especie(this.vis || this.pet)?.chao || 2)), k = clamp(this.vm / mx * 1.15 - .1, 0, 1); return { nome: 'montado', t: (this.voando ? this.J.tempo * .8 : this.M?.fase?.() ?? 0) * Math.PI * 2 + (k < .05 ? this.J.tempo * .4 : 0), k }; }

  /** anda até um ponto contornando o que houver no caminho */
  _ate(dt, tx, tz, v, r = .45) {
    const J = this.J, reg = J.reg; if (!this.rota || (this.tr = (this.tr || 0) - dt) < 0) { this.tr = .7; const reto = this._reto(this.x, this.z, tx, tz, Math.min(r, .45)); let l = null; if (!reto && !(this.semRota > J.tempo - 2)) { const q = (n) => Math.round(n * 2) / 2; const alto = reg.altos ? [q(dist(tx, tz, J.jog.x, J.jog.z) < 4 ? J.jog.y : this.y)] : []; l = reg.caminho([q(this.x), q(this.z), ...(reg.altos ? [q(this.y)] : [])], [q(tx), q(tz), ...alto], Math.min(.5, r + .06), 2600); if (!l) this.semRota = J.tempo; } this.rota = l && l.length ? l.slice() : [[tx, tz]]; }
    while (this.rota.length > 1 && dist(this.x, this.z, ...this.rota[0]) < Math.max(.5, v * .13)) this.rota.shift(); if (this.rota.length === 1) this.rota[0] = [tx, tz]; const [u, w] = this.rota[0], a = Math.atan2(u - this.x, w - this.z); this.ry = dampAng(this.ry, a, 7, dt); const x0 = this.x, z0 = this.z; [this.x, this.z] = reg.mover(this.x, this.z, Math.sin(a) * v * dt, Math.cos(a) * v * dt, r, { y: this.y }); const real = dt > 0 ? dist(this.x, this.z, x0, z0) / dt : 0; if (dt > 0 && real < v * .2) this.preso = (this.preso || 0) + dt; else this.preso = 0; return real;
  }
  _vem(dt) {
    const J = this.J, j = J.jog, reg = J.reg, d = dist(this.x, this.z, j.x, j.z), P = especie(this.vis || this.pet); if (d < 2.3) { this.estado = 'segue'; if (!J.parado && !j.nada && !j.caido && !j.rola && (P.bravo || !this._briga())) this.subir(); return 0; }
    if (this.t > 12) { this.estado = 'segue'; if (d > 5) { const [x, z] = reg.livre(j.x - Math.sin(j.ry) * 2, j.z - Math.cos(j.ry) * 2, .5); this._larga(x, z, j.ry); } return 0; }
    const r = this._ate(dt, j.x, j.z, Math.min(10.5, 2.5 + d * 1.1)); if (this.preso > 1) { this.preso = 0; const [x, z] = reg.livre(j.x - Math.sin(j.ry) * 2.4, j.z - Math.cos(j.ry) * 2.4, .5); this._larga(x, z, j.ry); } return r;
  }
  /** por onde você passou: na ponte e no píer o bicho vem atrás, nos seus passos, porque ao lado só há água */
  _rastro(j, reg) { const l = this.passos ||= [], u = l.at(-1); if (l.reg !== reg.id || (u && dist(u[0], u[1], j.x, j.z) > 6)) { l.length = 0; l.reg = reg.id; } if (!u || dist(u[0], u[1], j.x, j.z) > .5) { l.push([j.x, j.z, j.y]); if (l.length > 60) l.shift(); } }
  _naTrilha(dt, d, perto, vj) {
    const J = this.J, j = J.jog, reg = J.reg, l = this.passos, molha = (x, z) => reg.aguaY != null && reg.funda(x, z) > .5, ponte = (x, z) => !!reg.naPonte(x, z), eu = ponte(j.x, j.z) && !j.nada; this.vt = 0; if (!l?.length || !(eu || (ponte(this.x, this.z) && this.y > (reg.aguaY ?? -99) + .2))) { this.tMolhado = 0; return false; }
    if (eu && molha(this.x, this.z) && !(ponte(this.x, this.z) && this.y > reg.aguaY + .1)) { if ((this.tMolhado = (this.tMolhado || 0) + dt) > .7) { let f = 0, i = l.length - 1; while (i > 0 && f < perto) { f += dist(l[i][0], l[i][1], l[i - 1][0], l[i - 1][1]); i--; } this.tMolhado = 0; const [x, z, y] = l[i]; this._larga(x, z, Math.atan2(j.x - x, j.z - z)); this.y = reg.pisar(x, z, y + .5); this.rota = null; this.preso = 0; } return true; }
    this.tMolhado = 0; let i = l.length - 1, f = dist(l[i][0], l[i][1], j.x, j.z); while (i > 0 && f < perto) { f += dist(l[i][0], l[i][1], l[i - 1][0], l[i - 1][1]); i--; }
    let k = i, m = 1e9; for (let q = i; q >= 0 && m > .9; q--) { const e = dist(l[q][0], l[q][1], this.x, this.z); if (e < m) { m = e; k = q; } } /* o trecho mais recente: quem foi e voltou não refaz o passeio */ const resta = dist(l[i][0], l[i][1], this.x, this.z); if (d < perto * .95 || (resta < .6 && vj < 1)) { this.ry = dampAng(this.ry, Math.atan2(j.x - this.x, j.z - this.z), 4, dt); this.preso = 0; return true; }
    this.vag = null; this.rota = l.slice(Math.min(k + 1, i), i + 1).map((q) => [q[0], q[1]]); this.tr = 9; this.vt = this._ate(dt, l[i][0], l[i][1], Math.min(Math.max(especie(this.vis).vel, vj * 1.3), vj * .9 + resta * 2 + .4), Math.min(this.M.r, .7)); return true;
  }
  /** segue ao lado, passeia quando você para e entra na briga quando sabe brigar */
  _segue(dt, p, P) {
    const J = this.J, j = J.jog, reg = J.reg, M = this.M, d = dist(this.x, this.z, j.x, j.z), perto = 1.15 + M.r * 1.9, vj = Math.hypot(j.vx || 0, j.vz || 0), out = (vel = 0, nome = null, t = null) => ({ vel, nome, t }); if (reg.altos && M.altura > 1.05 && j.y > reg.alt(j.x, j.z) + 1 && !reg.naPonte(j.x, j.z)) { this.rota = null; this.preso = 0; return out(); } /* bicho grande espera embaixo */ this._rastro(j, reg); this.larga2 = (this.larga2 || 0) - dt; if (this.larga2 > 0 && vj < 1) return out();
    if (vj > .5) this._anda(vj * dt, p); if (d > 30 || this.preso > 1.4) { this.preso = 0; this.rota = null; const [x, z] = this._lugar(d > 30 ? [6, 4, 2.5] : [3, 2]); this._larga(x, z, Math.atan2(j.x - x, j.z - z)); this.up = 0; return out(); }
    if (this.mimo > 0) { this.mimo -= dt; this.ry = dampAng(this.ry, Math.atan2(j.x - this.x, j.z - this.z), 8, dt); return out(); }
    const b = P.luta && !j.caido && this._luta(dt, p, P, d); if (b) return b; this.gp = null;
    // atrás e de lado, para não tampar quem joga
    const a = j.ry + Math.PI * .72, tx = j.x + Math.sin(a) * perto, tz = j.z + Math.cos(a) * perto, dt2 = dist(this.x, this.z, tx, tz);
    if (this._naTrilha(dt, d, perto, vj)) return out(this.vt);
    if (d < M.r + .42 && d > .01) { const k = Math.min(1, (M.r + .42 - d)) * 6 * dt; [this.x, this.z] = reg.mover(this.x, this.z, (this.x - j.x) / d * k, (this.z - j.z) / d * k, M.r, { y: this.y }); }
    if (this.indo || dt2 > (vj > 1 ? .5 : 2.6)) { this.indo = dt2 > .45; if (this.indo) { this.vag = null; const v = Math.min(Math.max(P.vel, vj * 1.3), vj * .9 + dt2 * 2.1 + .3); return out(this._ate(dt, tx, tz, v, M.r)); } }
    // parado perto: olha em volta, dá uma voltinha
    this.tv = (this.tv ?? 2) - dt; if (this.tv < 0) { this.tv = R.entre(2.5, 7); this.vag = !J.parado && R() < .55 ? [j.x + R.entre(-2.2, 2.2), j.z + R.entre(-2.2, 2.2)] : null; if (R() < .12) this._voz(.22); } if (this.vag) { const e = dist(this.x, this.z, ...this.vag); if (e > .35 && dist(...this.vag, j.x, j.z) > M.r + .8 && this._reto(this.x, this.z, ...this.vag, Math.min(.4, M.r))) { this.rota = null; return out(this._ate(dt, ...this.vag, Math.min(1.4, .5 + M.altura), M.r)); } this.vag = null; } this.rota = null; return out();
  }
  /** golpe do companheiro: corre até o inimigo e morde, ou cospe de longe */
  _luta(dt, p, P, d) {
    const J = this.J, j = J.jog, L = J.luta, M = this.M; this.cg -= dt; if (this.gp && !this.gp.feito && !(this.gp.e.vida > 0)) { this.gp = this.alvo = null; this.cg = Math.min(this.cg, .15); } const g = this.gp; if (g) {
      g.t += dt; const e = g.e; if (e.vida > 0) this.ry = dampAng(this.ry, Math.atan2(e.x - this.x, e.z - this.z), 12, dt); const k = g.t / g.dur; if (g.alto) this.up = Math.sin(Math.min(1, k) * Math.PI) * g.alto; if (dt && especie(p).luta !== 'sopro' && k < .5 && e.vida > 0) { const D = dist(e.x, e.z, this.x, this.z), a = this.ry, f = Math.min(Math.max(0, D - e.d.raio - M.r * .8), 12 * dt); [this.x, this.z] = J.reg.mover(this.x, this.z, Math.sin(a) * f, Math.cos(a) * f, M.r, { y: this.y }); } if (k > .45 && !g.feito) { g.feito = true; if (e.vida > 0) this._acerta(p, P, e); } if (k >= 1) this.gp = null; return { vel: 0, nome: g.t < g.dur * .4 ? 'prepara' : 'golpe', t: g.t < g.dur * .4 ? k / .4 : (k - .4) / .6 }; }
    if (!L.lutando || J.reg.salvo(j.x, j.z) || d > 18) { this.alvo = null; return null; } this.tb = (this.tb || 0) - dt; const serve = (e) => e?.vida > 0 && !e.rendido && !['parado', 'volta', 'caido'].includes(e.estado) && dist(e.x, e.z, j.x, j.z) < 14; if (!serve(this.alvo) || this.tb <= 0) { this.tb = .5; let m = 1e9, b = null; for (const e of L.perto(j.x, j.z, 14)) if (serve(e)) { const q = dist(e.x, e.z, this.x, this.z) + dist(e.x, e.z, j.x, j.z) * .35 - (e === this.alvo ? 2 : 0) - (e.vida < e.vidaMax ? 1 : 0); if (q < m) { m = q; b = e; } } this.alvo = b; } const e = this.alvo; if (!e) return null;
    const D = dist(e.x, e.z, this.x, this.z), sp = P.luta === 'sopro', al = sp ? 6 : e.d.raio + M.r + .55; if (D > al || D > 1.5 && !this._reto(this.x, this.z, e.x, e.z, .1)) { if (this.semRota > J.tempo - .3 && D < 7 && this.cg <= 0) this._bote(e, .55); else return { vel: this._ate(dt, e.x, e.z, Math.max(P.vel * 1.4, 9.5), M.r), nome: null }; } else if (this.cg <= 0) this._bote(e, sp ? .6 : .42); this.ry = dampAng(this.ry, Math.atan2(e.x - this.x, e.z - this.z), 12, dt); return { vel: 0, nome: null };
  }
  /** começa o golpe. Sem caminho até o alvo, ou com ele no ar, pula até lá */
  _bote(e, dur) { const sp = especie(this.vis).luta === 'sopro'; this.cg = sp ? 1.85 : 1.3; this.gp = { e, t: 0, dur, de: [this.x, this.z], alto: sp ? 0 : Math.min(2.4, e.alto || 0) }; }
  _acerta(p, P, e) {
    const J = this.J, fx = J.fx, N = J.jog.N, M = this.M, q = Math.max(1, N.atq * lerpF(p)), C = P.brilho || { vento: ['#bfe8d8', '#ffffff'], fogo: ['#ff7a3a', '#ffd98a'], agua: ['#5ab8e0', '#e0f8ff'], terra: ['#a8804a', '#e0cc98'] }[P.el], el = P.el || 'agua'; if (P.luta === 'sopro') { const y = this.y + this.up + M.altura * .72, a = this.ry, d = Math.max(1, dist(e.x, e.z, this.x, this.z)); for (let i = 0; i < 9; i++) { const k = i / 8; fx.solta(this.x + Math.sin(a) * (M.altura * .5 + d * k), y + (e.y + .7 - y) * k, this.z + Math.cos(a) * (M.altura * .5 + d * k), C, 3, { vel: .8 + k, sobe: .6, tam: .16 + k * .26 * tamanhoPet(p) + .08, forma: { fogo: 0, terra: 2, agua: 4 }[P.el] ?? (P.brilho ? 1 : 3), vida: .4, grav: P.el === 'fogo' ? -1 : 0, espalha: .1 + k * .3 }); } J.som.toca(el, .3 + .2 * tamanhoPet(p)); for (const o of J.luta.perto(e.x, e.z, .6 + tamanhoPet(p))) if (!o.rendido) J.luta.ferir(o, q, { tick: true, pet: true, elem: el, ...({ fogo: { queima: 1.5 }, agua: { lento: 1.6 }, terra: { atordoa: R() < .3 ? .5 : 0 } }[P.el] || { empurra: 2, de: this }) }); }
    else { fx.corte(e.x, e.y + Math.min(1, e.M.altura * .6), e.z, this.ry, '#fff6d8', '#ffffff', { raio: .8, ang: 1.1, incl: .6, dur: .18 }); J.som.toca('corte', .25); if (R() < .25) this._voz(.3); J.luta.ferir(e, q * (P.bate || 1.15), { tick: true, pet: true, empurra: 1.5, de: this }); }
  }
  /** o dragão terrestre não foge: passa por cima de quem está na frente */
  _pisoteia(dt, p) { const J = this.J, L = J.luta; this.cg -= dt; if (this.cg > 0 || this.v < 2.5 || !L.lutando) return; const s = Math.sin(this.ry), c = Math.cos(this.ry), l = L.perto(this.x + s * 1.2, this.z + c * 1.2, 1.7).filter((e) => e.vida > 0 && !e.rendido && e.alto < 1.4); if (!l.length) return; this.cg = .7; J.fx.anel(this.x + s, this.y, this.z + c, 1.8, '#d8c8b0', '#ffffff', .3); J.fx.treme(.12); J.som.toca('pesado', .6); for (const e of l) L.ferir(e, J.jog.N.atq * .9, { empurra: 6, de: this, atordoa: .5 }); }

  /* ---------- carinho, ovo e casa ---------- */
  /** dá para fazer carinho agora? */
  querMimo() { const p = this.pet, j = this.J.jog; return !!(this.M && !this.em && p && this.estado === 'segue' && (p.mimo !== this.J.S.dia || this.J.reg.id === 'casa') && dist(this.x, this.z, j.x, j.z) < 1.25 + this.M.r); }
  fazMimo() { const J = this.J, j = J.jog, p = this.pet; if (!p) return; this.mimo = 1.6; j.colher({ x: this.x, z: this.z, anim: 'afago', alto: this.M?.altura, dur: 1.6, fim: () => this.ganhouMimo(p, this.x, this.y + (this.M?.altura || .6), this.z) }); }
  /** corações sempre; aprender com o carinho, uma vez por dia */
  ganhouMimo(p, x, y, z) { const J = this.J, meu = J.S.pets.includes(p); J.fx.solta(x, y + .2, z, ['#e8607a', '#ffb0c0'], 7, { forma: 5, sobe: 1.8, vel: .7, grav: 0, tam: .26, vida: 1.2 }); J.som.toca(p.nivel > 12 && especie(p).somG || especie(p).som, .5); if (!meu || p.mimo === J.S.dia) return; p.mimo = J.S.dia; this.aprende(18, p); this._domou(5); J.mudou(); }
  /** o ovo esquenta andando; quando está pronto espera um momento calmo para abrir */
  _ovo() { const J = this.J, S = J.S, o = S.choca; if (!o) { this.pv = S.conta.passos; return; } const n = S.conta.passos - (this.pv ?? S.conta.passos); this.pv = S.conta.passos; if (n > 0 && n < 40) o.m += n; const meta = OVOS[o.ovo].meta, k = o.m / meta; for (const [q, t] of [[.5, 'O ovo se mexeu na bolsa'], [.9, OVOS[o.ovo].espera ? 'O ovo está quase pronto' : 'O ovo está rachando']]) if (k >= q && (o.av || 0) < q) { o.av = q; J.ui.dica(t); J.som.toca('madeira', .4); } if (k < 1) return; if (OVOS[o.ovo].espera && !o.abre) { if (!o.pronto) { o.pronto = true; J.ui.titulao('O ovo está pronto', 'Abra em Pets, na hora que quiser'); J.depois(3, () => J.ui.dica('O tempo lá fora muda quem nasce: chuva, sol, tarde, madrugada')); } return; } if (!J.parado && this.podeNascer()) J.telas.nasceu(); }
  podeNascer() { const J = this.J, j = J.jog; return !J.trocando && !J.cinema && !this.em && !j.nada && !j.caido && !j.rola && !j.coleta && !J.luta.lutando && !J.exp && (!J.reg.interno || J.reg.id === 'casa'); }
  /** em casa ficam os bichos pequenos que não saíram com você */
  _morada(reg) { const S = this.J.S, v = reg.visita; if (!v && S.lar && S.lar !== reg.casaId) return; const l = v ? v.pets : S.pets.filter((p) => p.id !== S.pet && this._alto(p) < BAIXO).slice(0, reg.com?.pets != null ? 9 : 5), c = reg.comodos.find((r) => r.id === 'pets') || reg.planta_, cx = c.x || 0, cz = c.z || 0; for (const p of l) { const [x, z] = reg.livre(...this.J.lar.canto({ x: cx, z: cz }), .3), M = this._corpo(p); this.casa.push({ p, M, x, z, canto: [x, z], visita: null, ry: R() * 6, t: R.entre(0, 6), trilha: null, nome: null, seg: 0, vm: 0 }); } }
  _limpaCasa() { for (const c of this.casa) c.M.soltar(); this.casa = []; }
}
/** o companheiro bate com uma parte da sua força: perto de um terço quando adulto */
const lerpF = (p) => .12 + .24 * Math.min(1, forcaPet(p)) + (p.nivel > 20 ? (p.nivel - 20) * .008 : 0);
