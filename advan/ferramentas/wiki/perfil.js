// Dragões de perfil em várias poses, para conferir encaixes. Usado por perfil.cjs
import * as T from 'three';
import { criarBicho, criarInimigo } from '../../src/criaturas.js';
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.appendChild(r.domElement);
window.lista = ['fogo', 'agua', 'terra', 'vento'].flatMap((k) => ['dragao_' + k, 'wyvern_' + k]).concat(['ataque', 'defesa', 'magia', 'velocidade'].map((k) => 'terrestre_' + k), ['ini:dragao_antigo']);
const POSES = [['parado', .5, 0], ['parado', 2, 0], ['corre', .4, 5], ['golpe', .5, 0], ['come', .6, 0], ['voa', .7, 6]];
window.perfil = (id, giro = -1.57, lado = 330) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = lado * POSES.length; c.height = lado;
  POSES.forEach(([nome, t, v], i) => {
    const M = id.startsWith('ini:') ? criarInimigo(id.slice(4)) : criarBicho(id, {}, 1), s = new T.Scene(), sol = new T.DirectionalLight('#fff2dc', 2.5); sol.position.set(-3, 5, 5); s.background = new T.Color('#9db8d0'); s.add(sol, new T.HemisphereLight('#dfe6ff', '#8a7a88', 1.7)); M.raiz.rotation.y = giro; s.add(M.raiz);
    for (let k = 0; k < 60; k++) M.animar({ nome, t: t + k * .001, voa: nome === 'voa', pit: 0, plana: 0, monta: 0, come: nome === 'come' ? 1 : 0 }, .03, v); s.updateMatrixWorld(true); const o = M.ossos.cabeca.getWorldPosition(new T.Vector3()), q = M.altura * .52, cam = new T.PerspectiveCamera(30, 1, .05, 200); cam.position.set(o.x, o.y + .2, o.z + q / Math.tan(.26)); cam.lookAt(o.x, o.y + .1 * M.altura, o.z); r.setSize(lado, lado); r.render(s, cam); g.drawImage(r.domElement, i * lado, 0); M.soltar?.();
  }); return c.toDataURL('image/webp', .9);
};
document.title = 'pronto';
