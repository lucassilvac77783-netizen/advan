// Estúdio de conferência: desenha cabelos, bichos e poses em grade. Usado por testes/folhas.cjs.
import * as T from 'three';
import { criarPessoa, criarArma, PADRAO, CABELOS, BARBAS, ROUPAS } from '../src/pessoa.js';
import { criarInimigo, criarBicho } from '../src/criaturas.js';
import { posar } from '../src/anim.js';
import { empunhar } from '../src/porte.js';
import { costas } from '../src/jogador.js';
import { MOVEIS } from '../src/moveis.js';
import { Montador } from '../src/mundo.js';
import { matCena } from '../src/toon.js';
import { encaixe } from '../src/lar_moveis.js';
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.style.margin = 0; document.body.appendChild(r.domElement); r.autoClear = false;
const cena = () => { const s = new T.Scene(); s.background = new T.Color('#b9c7bd'); const sol = new T.DirectionalLight('#fff2dc', 2.5); sol.position.set(-3, 5, 5); s.add(sol, new T.HemisphereLight('#dfe6ff', '#8a7a88', 1.7)); return s; };
/** lista de quadros: { faz(cena) , cam:[x,y,z], alvo:[x,y,z], fov } em grade de col colunas */
function grade(q, col, w, h) {
  const lin = Math.ceil(q.length / col); r.setSize(col * w, lin * h); r.setScissorTest(true); q.forEach((k, i) => { const s = cena(), solta = k.faz(s), c = new T.PerspectiveCamera(k.fov || 24, w / h, .05, 60); c.position.set(...k.cam); c.lookAt(...k.alvo); const x = (i % col) * w, y = (lin - 1 - Math.floor(i / col)) * h; r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); r.clear(); r.render(s, c); solta?.(); }); return [col * w, lin * h];
}
window.listas = { CABELOS: Object.keys(CABELOS), BARBAS: Object.keys(BARBAS), CHAPEUS: Object.keys(ROUPAS.chapeu) };
const ANG = [.35, 1.57, 3.14, -.8];
window.cabecas = (ops, { ang = ANG, w = 210, h = 230, col = null, d = 2.5 } = {}) => grade(ops.flatMap((o) => ang.map((a) => ({ cam: [0, 1.66 + (o.alto || 0), d], alvo: [0, 1.5, 0], faz(s) { const p = criarPessoa({ ...PADRAO(), corCabelo: '#8a4a2a', ...o }, { detalhe: o.fino || 256 }); p.raiz.rotation.y = a; for (let k = 0; k < 30; k++) posar(p, { nome: o.pose || 'parado', t: .4 }, .05, o.vel || 0, 1); p.expressao('normal'); s.add(p.raiz); return () => p.soltar(); } }))), col || ang.length * 2, w, h);
window.bichos = (tipo, nome, ts, { ang = 1.15, w = 300, h = 240, d = 5, y = .7, vel = 0, col = 6 } = {}) => grade(ts.map((t) => ({ cam: [0, y + .35, d], alvo: [0, y, 0], fov: 28, faz(s) { const e = criarInimigo(tipo); e.raiz.rotation.y = ang; for (let k = 0; k < 240; k++) e.animar({ nome, t: /golpe|prepara/.test(nome) ? t : k * .02 }, .02, vel); for (let k = 0; k < Math.round(t * 60); k++) e.animar({ nome, t: /golpe|prepara/.test(nome) ? t : k / 60 }, 1 / 60, vel); const ch = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ color: '#a7b5a0' })); ch.rotation.x = -Math.PI / 2; s.add(e.raiz, ch); return () => e.soltar(); } })), col, w, h);
/** pets lado a lado: [{ tipo, x, nome, vel, ang, t, d, y }] */
window.pets = (lista, { w = 400, h = 320, col = 4 } = {}) => grade(lista.map((l) => ({ cam: [0, (l.y ?? 1) + l.d * .12, l.d], alvo: [0, l.y ?? 1, 0], fov: 28, faz(s) { const e = criarBicho(l.tipo, l.x || {}); e.raiz.rotation.y = l.ang ?? .7; for (let k = 0; k < 200 + (l.t || 0) * 60; k++) e.animar({ nome: l.nome || 'parado', t: k / 60, pit: 0, ...l.an }, 1 / 60, l.vel || 0); s.add(e.raiz); return () => e.soltar(); } })), col, w, h);
window.armas = (lista, { w = 250, h = 300, d = 6, col = 6, ang = .7 } = {}) => grade(lista.map((l) => ({ cam: [0, 1.35, d], alvo: [0, .95, 0], faz(s) { const p = criarPessoa({ ...PADRAO(), ...l.ap }, { detalhe: 256 }); if (l.arma) { const a = criarArma(l.arma, l.nivel ?? 1); if (l.costas) costas(p, l.arma, a); else if (l.arma === 'manopla') { p.maoD.add(a); p.maoE.add(criarArma(l.arma, l.nivel ?? 1)); } else empunhar(p, l.arma, a); } p.raiz.rotation.y = l.ang ?? ang; const laco = /andar|correr|nadar|marchar/.test(l.pose); for (let k = 60; k >= 0; k--) posar(p, { nome: l.pose, t: laco ? l.t - k * .15 : l.t }, 1 / 60 * (laco ? 1 : 3), l.vel || 0, 1); s.add(p.raiz); return () => p.soltar(); } })), col, w, h);
document.title = 'ok';
/** gente sentada nos móveis: [{ movel, h, z, ap, ang, an }] */
window.sentados = (lista, { w = 300, h = 300, col = 6 } = {}) => grade(lista.map((l) => ({ cam: [0, 1.5, 4.2], alvo: [0, .7, 0], fov: 26, faz(s) { const g = new T.Group(), p = criarPessoa({ ...PADRAO(), ...l.ap }, { detalhe: 128, leve: l.leve }), z = l.z ?? encaixe(l.movel, l.h, p), m = new Montador(); if (MOVEIS[l.movel]) MOVEIS[l.movel].d((q, c, o, k) => m.add(q, c, o, 0, k), MOVEIS[l.movel].cor); if (m.v) g.add(m.malha(matCena)); g.add(p.raiz); p.raiz.position.z = z; g.rotation.y = l.ang ?? .6; for (let k = 0; k < 90; k++) posar(p, { nome: l.an || 'sentado', t: 1, h: l.h / p.corpo.scale.y }, .033, 0, 1); s.add(g); return () => p.soltar(); } })), col, w, h);
