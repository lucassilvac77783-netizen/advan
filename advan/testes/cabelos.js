// Vitrine dos cabelos novos (src/cabelos_novos.js), postos nos corpos do jogo sem mexer no jogo.
import * as T from 'three';
import { criarPessoa, criarArma, PADRAO, OSSOS } from '../src/pessoa.js';
import { empunhar } from '../src/porte.js';
import { pele, HX, HY, HZ, CY, FORMA } from '../src/cabelo.js';
import { medidas } from '../src/corpo.js';
import { Montador, comMenos } from '../src/geo.js';
import { matPessoa, criarContorno } from '../src/toon.js';
import { posar } from '../src/anim.js';
import { clamp } from '../src/util.js';
import { MECHADOS, mechado } from '../src/cabelos_novos.js';
import { CABELOS } from '../src/cabelo.js';
const O = Object.fromEntries(OSSOS.map((n, i) => [n, i])), r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.style.margin = 0; document.body.appendChild(r.domElement); r.autoClear = false;
/** o mesmo balanço dos cabelos compridos do jogo */
const solto = (X, Y, Z) => { const t = clamp((CY - .12 - Y) / .42, 0, 1); if (Z > -.02) return [O.cabelo1, O.cabeca, t * .3]; return t < .45 ? [O.cabelo1, O.cabeca, t / .45] : [O.cabelo2, O.cabelo1, (t - .45) / .55]; };
window.MECHADOS = MECHADOS; let conta = 0;
window.pessoa = (o) => {
  const ap = { ...PADRAO(), corCabelo: '#8a4a2a', ...o }, P = criarPessoa({ ...ap, cabelo: 'careca' }, { detalhe: 512 }), m = new Montador({ ossos: true }), q = FORMA.queixo; FORMA.queixo = medidas(ap).c.queixo; m.dentro({ y: CY }, () => mechado(o.cabelo, { m, pele, c: ap.corCabelo, c2: ap.mecha !== 'nenhuma' ? ap.mecha : ap.corCabelo, O, HX, HY, HZ, CY, solto, laco: ap.corLaco || '#a8322d' }, o.partes)); FORMA.queixo = q; const g = m.geometrias(); conta = g.corpo.index.count / 3;
  for (const k of [new T.SkinnedMesh(g.corpo, matPessoa), new T.SkinnedMesh(g.linha, criarContorno({ esp: 1.05 }))]) { P.corpo.add(k); k.bind(P.malha.skeleton, new T.Matrix4()); k.frustumCulled = false; } return P;
};
/** triângulos de cada cabelo (só a malha do corpo; o contorno repete quase todos), de perto e no modo leve */
window.pesos = () => {
  const n = (o, leve) => { const P = criarPessoa({ ...PADRAO(), ...o }, { leve }), q = P.malha.geometry.index.count / 3; P.soltar(); return q; }, a0 = n({ cabelo: 'careca' }), b0 = n({ cabelo: 'careca' }, true), velhos = Object.keys(Array.isArray(CABELOS) ? Object.fromEntries(CABELOS.map((c) => [c, 1])) : CABELOS).map((c) => `${c} ${n({ cabelo: c }) - a0}/${n({ cabelo: c }, true) - b0}`);
  const novo = (c) => { window.pessoa({ cabelo: c }).soltar(); return conta; }, novos = Object.keys(MECHADOS).map((c) => { const a = novo(c); return `${c} ${a}/${comMenos(.62, () => novo(c))}`; }); return `corpo sem cabelo: ${a0}/${b0}\nantigos: ${velhos.join(', ')}\nnovos: ${novos.join(', ')}`;
};
const cena = () => { const s = new T.Scene(); s.background = new T.Color('#b9c7bd'); const sol = new T.DirectionalLight('#fff2dc', 2.5); sol.position.set(-3, 5, 5); s.add(sol, new T.HemisphereLight('#dfe6ff', '#8a7a88', 1.7)); return s; };
/** grade de cabeças: cada item é uma aparência; ang: de que lados olhar. centro: enquadra pela altura da cabeça */
window.cabecas = (ops, { ang = [.35, 1.57, 2.7], w = 300, h = 320, col = null, d = 2.5, alvo = 0, fov = 24, nome = false } = {}) => {
  const q = ops.flatMap((o) => (o.ang || ang).map((a) => [o, a])), C = col || ang.length * 2, lin = Math.ceil(q.length / C), tri = {}; r.setSize(C * w, lin * h); r.setScissorTest(true);
  q.forEach(([o, a], i) => { const s = cena(), P = window.pessoa(o); tri[o.cabelo] = conta; P.raiz.rotation.y = a; for (let k = 60; k >= 0; k--) posar(P, { nome: o.pose || 'parado', t: (o.t ?? .4) - (o.vel ? k * .15 : 0) }, o.vel ? 1 / 60 : .05, o.vel || 0, 1); P.expressao(o.ex || 'normal'); s.add(P.raiz); P.raiz.updateMatrixWorld(true); const y = P.ossos.cabeca.getWorldPosition(new T.Vector3()).y + .22 + alvo, c = new T.PerspectiveCamera(fov, w / h, .05, 60); c.position.set(0, y + .16, d); c.lookAt(0, y, 0); const x = (i % C) * w, Y = (lin - 1 - Math.floor(i / C)) * h; r.setViewport(x, Y, w, h); r.setScissor(x, Y, w, h); r.clear(); r.render(s, c); P.soltar(); });
  document.title = JSON.stringify(tri); window.TRI = tri; void nome; return [C * w, lin * h];
};
/** folha para mostrar: uma linha por penteado, com nome, uma frase e três lados. itens: [{ cabelo, frase, ...aparência, d, alvo }] */
window.folha = async (itens, { titulo = '', w = 236, h = 262, ang = [.5, 1.6, 2.72], larg = 760, dpr = 2, fontes = {} } = {}) => {
  for (const [n, u, peso] of [['Abril', fontes.abril, 400], ['Sans', fontes.sans, 500]]) if (u) { const f = new FontFace(n, `url(${u})`, { weight: peso }); await f.load(); document.fonts.add(f); }
  r.domElement.style.display = 'none'; document.body.style.cssText = `margin:0;width:${larg}px;background:#b9c7bd;color:#2c2433;font:500 19px Sans`; const caixa = document.createElement('main'); caixa.style.cssText = 'padding:22px 26px 26px'; document.body.appendChild(caixa); if (titulo) { const t = document.createElement('h1'); t.textContent = titulo; t.style.cssText = 'font:400 38px/1.1 Abril;margin:0 0 6px'; caixa.appendChild(t); }
  r.setScissorTest(false);
  for (const i of itens) {
    const L = i.w || w, A = i.h || h; r.setSize(L * dpr, A * dpr); r.setViewport(0, 0, L * dpr, A * dpr);
    const lin = document.createElement('section'); lin.style.cssText = 'margin-top:14px'; const tx = document.createElement('div'); tx.style.cssText = 'display:flex;gap:12px;align-items:baseline'; const a = document.createElement('b'); a.textContent = i.nome || MECHADOS[i.cabelo]; a.style.cssText = 'font:400 27px/1.1 Abril'; const b = document.createElement('span'); b.textContent = i.frase || ''; tx.append(a, b); const fo = document.createElement('div'); fo.style.cssText = 'display:flex;margin:4px 0 0'; lin.append(tx, fo); caixa.appendChild(lin);
    for (const x of i.quadros || (i.ang || ang).map((ang) => ({ ang }))) { const o = { ...i, ...x }, s = cena(), P = window.pessoa(o); P.raiz.rotation.y = o.ang; if (o.arma) empunhar(P, o.arma, criarArma(o.arma, o.nivel ?? 1)); for (let k = 40; k >= 0; k--) posar(P, { nome: o.pose || 'parado', t: (o.t ?? .4) - (o.vel ? k * .05 : 0) }, .05, o.vel || 0, 1); P.expressao(o.ex || 'normal'); s.add(P.raiz); P.raiz.updateMatrixWorld(true); const y = P.ossos.cabeca.getWorldPosition(new T.Vector3()).y + .22 + (o.alvo || 0), c = new T.PerspectiveCamera(24, L / A, .05, 60); c.position.set(0, y + .16, o.d || 2.35); c.lookAt(0, y, 0); r.clear(); r.render(s, c); const q = document.createElement('canvas'); q.width = L * dpr; q.height = A * dpr; q.style.cssText = `width:${L}px;height:${A}px`; q.getContext('2d').drawImage(r.domElement, 0, 0); fo.appendChild(q); P.soltar(); }
  }
};
