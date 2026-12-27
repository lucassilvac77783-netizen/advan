// Vitrine das armas e peças de chefe. Ver testes/espolios.cjs.
import * as T from 'three';
import { criarPessoa, criarArma, PADRAO } from '../src/pessoa.js';
import { posar } from '../src/anim.js';
import { empunhar } from '../src/porte.js';
import { LENDARIAS, ARMADURAS } from '../src/dados.js';
import { ic } from '../src/icones.js';
const W = 1500, H = 1000, r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); document.body.style.margin = 0; document.body.appendChild(r.domElement); r.setScissorTest(true);
const cena = () => { const s = new T.Scene(), sol = new T.DirectionalLight('#fff2dc', 2.5); s.background = new T.Color('#b9c7bd'); sol.position.set(-3, 5, 5); s.add(sol, new T.HemisphereLight('#dfe6ff', '#8a7a88', 1.7)); return s; };
const grade = (n, col, f) => { const lin = Math.ceil(n / col), w = W / col, h = H / lin; for (let i = 0; i < n; i++) { const s = cena(), c = new T.PerspectiveCamera(24, w / h, .1, 100); f(i, s, c); const x = (i % col) * w, y = H - (Math.floor(i / col) + 1) * h; r.setViewport(x, y, w, h); r.setScissor(x, y, w, h); r.render(s, c); } };
const so = -(window.NOVAS || 99), K = Object.keys(LENDARIAS).slice(so), PC = Object.entries(ARMADURAS).filter(([, a]) => a.chefe).slice(so), COL = window.NOVAS ? 5 : 8;
window.armas = () => grade(K.length, COL, (i, s, c) => { const g = criarArma(LENDARIAS[K[i]].tipo, 3, null, K[i]), m = LENDARIAS[K[i]].tipo === 'manopla', p = new T.Group(); g.rotation.x = -Math.PI / 2; if (m) { g.rotation.set(0, 0, Math.PI); } p.add(g); p.rotation.y = m ? .9 : .35; s.add(p); const y = m ? .06 : .4; c.position.set(0, y, m ? 1.7 : 4.6); c.lookAt(0, y, 0); });
window.gente = (pose) => grade(K.length, COL, (i, s, c) => { const L = LENDARIAS[K[i]], p = criarPessoa(PADRAO(), { detalhe: 256 }), g = criarArma(L.tipo, 3, null, K[i]); if (L.tipo === 'manopla') { p.maoD.add(g); p.maoE.add(criarArma(L.tipo, 3, null, K[i])); } else empunhar(p, L.tipo, g); for (let k = 0; k < 40; k++) posar(p, { nome: pose, t: 1 }, .05, 0, 1); p.raiz.rotation.y = -.5; s.add(p.raiz); c.position.set(0, 1.1, 6.6); c.lookAt(0, 1, 0); });
window.pecas = () => grade(PC.length, COL, (i, s, c) => { const [, a] = PC[i], p = criarPessoa({ ...PADRAO(), armadura: { [a.lugar]: a.conj } }, { detalhe: 384 }); for (let k = 0; k < 40; k++) posar(p, { nome: 'parado', t: 1 }, .05, 0, 1); p.raiz.rotation.y = .45; s.add(p.raiz); const y = { elmo: 1.6, peitoral: 1.05, bracos: 1.05, grevas: .35 }[a.lugar]; c.position.set(0, y + .1, 4.6); c.lookAt(0, y, 0); });
window.icones = () => { r.domElement.remove(); const d = document.createElement('div'); d.style.cssText = 'display:grid;grid-template-columns:repeat(8,110px);gap:10px;padding:14px;background:#174743'; d.innerHTML = [...K, ...PC.map(([k]) => k)].map((k) => ic(k, 96)).join(''); document.body.append(d); };
document.title = 'pronto';
