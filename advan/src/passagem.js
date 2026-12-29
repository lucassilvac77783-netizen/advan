// O mundo em volta de quem joga: as cidades perto ficam desenhadas, as distantes são montadas aos poucos ou soltas,
// e a terra entre elas (as cascas de terra.js) está sempre lá. Também cuida da travessia de uma região para a outra e do aquecimento do desenho.
import * as T from 'three';
import { CRIAR, OBRA } from './regioes.js';
import { TERRAS, SOLO, ABERTAS, foraDe as fora } from './lugares.js';
import { cascaDe, cascaPronta } from './terra.js';
import { economia } from './geo.js';
import { criarInimigo } from './criaturas.js';
import { INIMIGOS, festaDoDia } from './dados.js';
import { relvaAosPoucos } from './relva.js';
import { clamp, deUmaVez } from './util.js';

/** regiões começadas e ainda não acabadas: { g: o que falta fazer, ms: tempo já gasto, n: pedaços feitos } */
const obras = new Map();
/** distância até uma região: a que fica debaixo da terra conta pela porta */
const foraDe = (t, x, z) => (t.sub ? Math.hypot(x - t.porta[0], z - t.porta[1]) : fora(t, x, z));
/** quanto cada região custa para montar: [milésimos numa máquina comum, em quantos pedaços]. Com ~ na frente é a terra em volta dela. `aparelho` diz quantas vezes este aqui é mais lento */
const CUSTO = { porto: [350, 1600], valdoria: [470, 2640], estrada: [500, 1760], barrovelho: [280, 1150], cinzal: [195, 1060], marco: [210, 1060], naelis: [420, 1500], ilvaran: [520, 1700], sirelen: [470, 1600], lethien: [330, 1300], cinzaflor: [330, 1300], bosque: [380, 1400], karn: [900, 1600], ssathra: [460, 880], zharuma: [370, 800], nasskara: [190, 360], ishkar: [310, 770], tizzal: [370, 840], muzzga: [330, 800], izzara: [350, 930], savana: [240, 780], dunas: [230, 590], altaneira: [330, 1170], uniao: [760, 2200], moinho: [280, 780], ruvanel: [330, 900], ismirel: [340, 930], thalorien: [380, 1000] }, custo = (id) => (id[0] === '~' ? [36, 620] : CUSTO[id] || [400, 1300]); let aparelho = 2, medidas = 0;
const mede = (id, ms) => { if (id[0] === '~') return; const k = clamp(ms / custo(id)[0], .4, 12); aparelho = medidas++ ? aparelho * .6 + k * .4 : k; };
/** quantos milésimos ainda faltam nessa região, corrigindo a conta pelo que ela já gastou até aqui */
const resta = (id) => { const [ms, n] = custo(id), o = obras.get(id), f = o ? Math.min(o.n / n, .97) : 0; return ms * (1 - f) * (f > .05 ? Math.max(aparelho * .7, o.ms / (ms * f)) : aparelho); };
/** acaba agora o que falta de uma região ou de uma casca */
const acaba = (J, id) => { const o = obras.get(id); if (!o) return null; obras.delete(id); return deUmaVez(o.g); };
/** a região do mundo com esse nome. Se ainda não está pronta, acaba agora */
export function mundo(J, id) { let r = J.mundos.get(id); if (!r) { const t = performance.now(); acaba(J, '~' + id); r = acaba(J, id); if (!r) { r = CRIAR[id](); mede(id, performance.now() - t); } J.mundos.set(id, r); } return r; }
/** a terra em volta de uma região, pronta */
const casca = (J, id) => acaba(J, '~' + id) || cascaPronta(id) || deUmaVez(cascaDe(id));
const IDS = ABERTAS, LARGO = 340, JUNTO = 95; // até onde a casca vai; perto disto a cidade já nasce pronta
/** onde a pessoa está no mundo, mesmo de dentro de uma casa ou de uma expedição */
const onde = (J, p = J.reg.id === J.S.regiao ? J.jog : J.S.pos) => { const t = TERRAS[J.S.regiao]; return [t.x + (p?.x || 0), t.z + (p?.z || 0)]; };
/** até onde se enxerga desta região, com a imagem de agora */
const vista = (J) => (J.reg.nevoa?.[1] || 330) * J.quali.longe + 6;
/** a que distância uma cidade pronta ainda fica guardada: no computador todas ficam; no celular, as mais perto */
const guarda = () => (!economia.ligada ? 1e9 : navigator.deviceMemory >= 4 ? 500 : 380);
/** e quantas cabem na memória: no celular ficam as mais próximas (monta uma a menos do que guarda, para não montar e soltar a mesma na divisa) */
const cabem = () => (!economia.ligada ? 99 : navigator.deviceMemory >= 4 ? 6 : 5);
/** quanto cada uma ocupa: campo aberto pesa metade de uma cidade */
export const pesoDe = (id) => (/^(norte|brejo|velha|campos|bosque|trovao|ermo|savana|dunas)$/.test(id) ? .5 : 1);
const maisProximas = (X, Z, n) => { const l = IDS.map((id) => [foraDe(TERRAS[id], X, Z), id]).sort((a, b) => a[0] - b[0]), s = new Set(); for (const [, id] of l) { n -= pesoDe(id); if (n < 0) break; s.add(id); } return s; };
/** para onde a pessoa está indo, em metros por segundo */
const rumo = { x: 0, z: 0, vx: 0, vz: 0 }; const segue = (J, dt) => { const [x, z] = onde(J); if (dt > 0) { const k = Math.min(1, dt * 1.5); rumo.vx += (clamp((x - rumo.x) / dt, -22, 22) - rumo.vx) * k; rumo.vz += (clamp((z - rumo.z) / dt, -22, 22) - rumo.vz) * k; } rumo.x = x; rumo.z = z; };
/** o que falta montar e em quantos segundos cada coisa vai ser precisa, do mais urgente para o menos. A casca vem antes da cidade dela */
function faltam(J) {
  const [X, Z] = onde(J), l = [], far = vista(J), max = guarda(), perto = maisProximas(X, Z, cabem() - 1); for (const id of IDS) {
    const t = TERRAS[id], d = foraDe(t, X, Z), nx = clamp(X, t.x - t.l / 2, t.x + t.l / 2) - X, nz = clamp(Z, t.z - t.p / 2, t.z + t.p / 2) - Z, n = Math.hypot(nx, nz) || 1, v = (rumo.vx * nx + rumo.vz * nz) / n, volta = v < -2 ? 3 : 1, falta = !t.sub && !cascaPronta(id);
    if (falta && d < far + LARGO + 160) l.push({ id: '~' + id, d, s: Math.max(1, d - far - 80) / Math.max(4.5, v), volta }); else if (!falta && !J.mundos.has(id) && id !== J.S.regiao && d < max - 40 && perto.has(id)) l.push({ id, d, s: Math.max(1, d - 60) / Math.max(4.5, v), volta });
  }
  return l.sort((a, b) => a.s * a.volta - b.s * b.volta);
}
/** a esfera em volta de uma peça do cenário, para saber quando ela está longe */
export function bolaDe(reg, o) {
  if (o.userData.bola !== undefined) return o.userData.bola; const b = new T.Sphere(); if (o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); b.copy(o.boundingSphere); } else { new T.Box3().setFromObject(o).getBoundingSphere(b); b.center.x -= reg.grupo.position.x; b.center.z -= reg.grupo.position.z; }
  return (o.userData.bola = b.radius > 0 && Number.isFinite(b.radius) ? { x: b.center.x, y: b.center.y, z: b.center.z, r: b.radius } : null);
}
/** manda para a placa de vídeo, uma por vez, as imagens e as malhas que só seriam enviadas ao entrar na vista: tudo junto daria um tranco */
const simples = new T.MeshBasicMaterial(), plano = new T.PlaneGeometry(), ponto = new T.WebGLRenderTarget(1, 1), cenaSobe = new T.Scene(), camSobe = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
export function sobe(r, g) { const m = new T.Mesh(g, simples), a = r.getRenderTarget(), s = r.shadowMap.needsUpdate, { start, count } = g.drawRange; g.setDrawRange(0, 3); m.frustumCulled = false; cenaSobe.add(m); r.shadowMap.needsUpdate = false; r.setRenderTarget(ponto); try { r.render(cenaSobe, camSobe); } finally { g.setDrawRange(start, count); r.setRenderTarget(a); r.shadowMap.needsUpdate = s; m.removeFromParent(); } }
/** a pintura do chão é grande: o lugar dela é reservado e a imagem vai em faixas */
function* sobePintura(r, t) {
  if (r.properties.get(t).__webglTexture) return; const c = t.image, { width: W, height: H } = c, g = c.getContext('2d'), gl = r.getContext(), st = r.state, fim = t.onUpdate; t.onUpdate = null; t.source.dataReady = false; try { r.initTexture(t); } finally { t.source.dataReady = true; } yield;
  const id = r.properties.get(t).__webglTexture; for (let y = 0; y < H; y += 96) { const f = g.getImageData(0, y, W, Math.min(96, H - y)); st.bindTexture(gl.TEXTURE_2D, id); st.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); st.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); st.pixelStorei(gl.UNPACK_ALIGNMENT, 4); st.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, W, f.height, gl.RGBA, gl.UNSIGNED_BYTE, f.data); st.unbindTexture(); yield; }
  t.onUpdate = fim; fim?.(t);
}
/** tudo que uma região pronta ainda precisa para entrar em cena sem pesar no quadro da divisa */
function* apronta(J, reg) {
  yield* relvaAosPoucos(reg); yield; yield* J.coletas.montando(reg); yield; J.amb.pintar(reg); yield; reg.grupo.updateMatrixWorld(true); yield; for (const o of [...reg.grupo.children]) if (o.geometry || o.children.length) { bolaDe(reg, o); yield; }
  if (reg.matChao) { const u = reg.matChao.userData.u; yield* sobePintura(J.r, u.uCtl.value); J.r.initTexture(u.uSo.value); yield; } if (reg.relva) { J.r.initTexture(reg.relva.u.uTe.value); yield; }
  const l = new Set(); reg.grupo.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.userData.relva) l.add(o.geometry); }); for (const g of l) { sobe(J.r, g); yield; } return reg;
}
/** a casca pronta para entrar em cena */
function* obraCasca(J, id) { const C = yield* cascaDe(id); J.amb.pintar(C); C.grupo.updateMatrixWorld(true); yield; for (const o of [...C.grupo.children, ...C.miolo]) { bolaDe(C, o); sobe(J.r, o.geometry); yield; } return C; }
function* obra(J, id) { if (id[0] === '~') return yield* obraCasca(J, id.slice(1)); let r, foi; try { r = yield* OBRA[id](); yield* apronta(J, r); foi = true; return r; } finally { if (!foi) r?.soltar(); } }
/** anda com a obra dessa região enquanto `sobra` disser que há tempo */
function trabalha(J, id, sobra) {
  let o = obras.get(id); if (!o) obras.set(id, (o = { g: obra(J, id), ms: 0, n: 0 })); const t = performance.now(); let q; do { q = o.g.next(); o.n++; } while (!q.done && sobra(performance.now() - t)); const d = performance.now() - t; o.ms += d; if (q.done) { obras.delete(id); if (id[0] !== '~') J.mundos.set(id, q.value); mede(id, o.ms); } return d;
}
let descanso = 0, noQuadro = 0, margem = 4, fez = 0, livre = 16, escura = false;
/** monta em segundo plano dentro do quadro, só o que falta para dar tempo antes da divisa. O quadro que refaz a sombra já é o mais pesado, então o trabalho fica para o outro. `livre` é quanto dura um quadro sem obra; `margem`, o que o navegador ainda gasta depois daqui: cresce quando um quadro com obra atrasa e volta aos poucos */
export function passoObra(J, dt, painel, sombra, ja) {
  if (!TERRAS[J.S?.regiao]) return; segue(J, dt); descanso *= .95; descanso += noQuadro * .05; noQuadro = 0; const f = faltam(J)[0]; J.temObra = !!f; if (!f) return;
  let ms = painel ? 9 : clamp(1.4 * resta(f.id) * Math.max(dt, .008) / f.s, .5, 8) - descanso; if (fez < 1.5) livre += (clamp(dt * 1e3, 8, 33) - livre) * .04; else margem = clamp(margem + (dt * 1e3 > livre * 1.4 ? .8 : -.03), 3, 12);
  if (!painel) { const piso = Math.max(1, ms - 3); if (J.quali.passo > 1 && !(sombra && escura)) ms = sombra ? ms * 2 - 9 : Math.min(9, ms * 2); ms = Math.min(ms, Math.max(piso, livre - margem - ja)); } escura = sombra; fez = ms > .2 ? trabalha(J, f.id, (d) => d < ms) : 0;
}
/** e aproveita o tempo que sobra entre um quadro e outro, que não atrasa nada */
export function folga(J, prazo) { if (!TERRAS[J.S?.regiao]) return; const f = faltam(J)[0]; if (f && prazo.timeRemaining() > 4) noQuadro += trabalha(J, f.id, (d) => d < 9 && prazo.timeRemaining() > 4); }
/** quem começa tão perto da próxima cidade que, voando, chegaria antes de ela ficar pronta espera atrás do véu */
export function adianta(J) { rumo.vx = rumo.vz = 0; segue(J, 0); for (const f of faltam(J)) if (f.id[0] !== '~' && resta(f.id) * 1.2 > (f.d / 13.5 + 2) * 480) trabalha(J, f.id, () => true); }
const poe = (g, x, z) => { g.position.set(x, 0, z); g.updateMatrix(); g.matrixAutoUpdate = false; g.updateMatrixWorld(true); }, F = new T.Frustum(), M4 = new T.Matrix4(), CX = new T.Box3();
/** esse pedaço de mundo está na frente da câmera? */
const naVista = (J, x, z, t) => { const c = J.cam.c; c.updateMatrixWorld(); F.setFromProjectionMatrix(M4.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); CX.min.set(x - t.l / 2, -12, z - t.p / 2); CX.max.set(x + t.l / 2, 34, z + t.p / 2); return F.intersectsBox(CX); };
/** quais cidades e quais cascas entram em cena vistas desse ponto. Quem já está em cena só sai bem depois de sumir no horizonte. calma: cidade pronta que ainda está à vista espera a câmera virar. aosPoucos: com o jogo andando, quem não está pronto espera a obra (passoObra) em vez de parar tudo para nascer agora; só não espera quem já está em cima da divisa */
function elenco(J, reg, p, calma, aosPoucos) {
  const [X, Z] = onde(J, p), far = vista(J), l = [], c = [], sub = reg.terra.sub, porta = sub && Math.hypot(X - reg.terra.porta[0], Z - reg.terra.porta[1]); for (const id of IDS) {
    if (id === reg.id) continue; const t = TERRAS[id]; if (sub && porta > (reg.vizs?.length ? 34 : 30)) continue; if (t.sub) { if (t.sub === reg.id && foraDe(t, X, Z) < (J.mundos.get(id)?.grupo.parent ? 40 : 34) && (J.mundos.has(id) || foraDe(t, X, Z) < 14)) l.push(id); continue; } const d = foraDe(t, X, Z), ja = !!J.mundos.get(id)?.grupo.parent, cj = !!cascaPronta(id)?.grupo.parent; if (d < far + (cj ? LARGO + 60 : LARGO)) { if (cj || cascaPronta(id) || d < (aosPoucos ? 40 : far + 60)) c.push(id); } if (d > far + (ja ? 45 : 10)) continue;
    if (ja || d < (aosPoucos && !J.mundos.has(id) ? 10 : JUNTO) || (J.mundos.has(id) && !(calma && d > 60 && d < far * .92 && naVista(J, t.x - reg.terra.x, t.z - reg.terra.z, t)))) l.push(id);
  } return [l, c];
}
/** põe em cena o que está perto e tira o que ficou longe. so: apenas a terra em volta, sem as outras cidades */
export function vizinhar(J, reg, p, so, calma, aosPoucos = calma) {
  if (!reg.terra) { reg.vizs = []; reg.viz = null; reg.cascas = []; for (const id of IDS) cascaPronta(id)?.grupo.removeFromParent(); return; } poe(reg.grupo, 0, 0); const [l, c] = elenco(J, reg, p, calma, aosPoucos), aqui = reg.terra;
  reg.vizs = so ? [] : l.map((id) => { const b = mundo(J, id), x = TERRAS[id].x - aqui.x, z = TERRAS[id].z - aqui.z; if (!b.grupo.parent) J.cena.add(b.grupo); poe(b.grupo, x, z); J.coletas.montar(b); J.amb.pintar(b); return { id, x, z, reg: b }; });
  reg.cascas = [...(aqui.sub ? [] : [reg.id]), ...c].map((id) => { const C = casca(J, id), x = TERRAS[id].x - aqui.x, z = TERRAS[id].z - aqui.z; if (!C.grupo.parent) J.cena.add(C.grupo); C.miolando(id !== reg.id && !reg.vizs.some((v) => v.id === id)); poe(C.grupo, x, z); J.amb.pintar(C); return { id, x, z, reg: C }; });
  for (const r of [reg, ...reg.vizs.map((v) => v.reg)]) if (r.festa) r.festa.visible = !!festaDoDia(J.S.dia);
  const [X, Z] = onde(J, p), longe = (id) => foraDe(TERRAS[id], X, Z), fica = new Set([reg, ...reg.vizs.map((v) => v.reg)]), max = guarda(), perto = maisProximas(X, Z, cabem()); if (aqui.sub) perto.add(aqui.sub); if (reg.id === 'pico') perto.add('karn'); if (reg.id === 'dunas') perto.add('nasskara'); for (const [id, r] of [...J.mundos]) { if (fica.has(r)) continue; r.grupo.removeFromParent(); if (longe(id) > max || !perto.has(id)) { J.mundos.delete(id); r.soltar(); } } for (const [id, o] of [...obras]) if (longe(id.replace('~', '')) > max + (id[0] === '~' ? 400 : 0) || (id[0] !== '~' && !perto.has(id))) { obras.delete(id); o.g.return(); }
  reg.abre?.(reg.vizs); for (const v of reg.vizs) v.reg.abre?.([{ id: reg.id }]); for (const id of IDS) { const C = cascaPronta(id); if (C && !reg.cascas.some((v) => v.reg === C)) { C.grupo.removeFromParent(); if (longe(id) > max + 400) C.soltar(); } } maisPerto(J, reg, p);
}
/** de tempos em tempos: alguma cidade chegou perto, ficou pronta ou sumiu no horizonte? Devolve se a cena mudou */
export function revisa(J) {
  const reg = J.reg; if (!reg?.terra || J.trocando) return false; const [l, c] = elenco(J, reg, undefined, true, true), chave = (a) => [...a].sort().join(); if (chave(l) === chave(reg.vizs.map((v) => v.id)) && chave(c) === chave(reg.cascas.map((v) => v.id).filter((id) => id !== reg.id))) return false; vizinhar(J, reg, undefined, false, true); J._pecas(); J._esconde(1); return true;
}
/** a vizinha que interessa agora (gente, bichos): a mais perto. Só troca de uma para a outra com folga de uns passos */
export function maisPerto(J, reg = J.reg, p = J.jog) {
  const l = reg.vizs; if (!l?.length) { reg.viz = reg.vizinha = null; return; } const X = reg.terra.x + (p.x || 0), Z = reg.terra.z + (p.z || 0), d = (v) => foraDe(TERRAS[v.id], X, Z) - (reg.viz === v.reg ? 14 : 0); let v = l[0]; for (const q of l) if (d(q) < d(v)) v = q;
  const mudou = reg.viz !== v.reg; reg.viz = v.reg; reg.vizinha = v; return mudou;
}
/** o jogador entrou no terreno de outra região: ela vira a atual e tudo muda de origem no mesmo quadro */
export function atravessar(J, id) {
  const a = J.reg, S = J.S, j = J.jog; if (!a.vizs.some((q) => q.id === id)) { mundo(J, id); vizinhar(J, a, undefined, false, false, true); } const v = a.vizs.find((q) => q.id === id); if (!v) return; const b = v.reg, x = -v.x, z = -v.z; if (j.coleta) j.pararColeta(); a.viz = b; a.vizinha = v;
  j.x += x; j.z += z; J.cam.alvo.x += x; J.cam.alvo.z += z; J.cam.c.position.x += x; J.cam.c.position.z += z; J.fx.desloca(x, z); J.luta.desloca(x, z); J.monta?.desloca?.(x, z); if (b.semVoo) J.monta?.pousaJa?.(); J.vida.chegar(b, x, z);
  S.regiao = id; J.reg = J.reg2 = b; vizinhar(J, b, undefined, false, false, true); const nova = !S.visitou[id]; S.visitou[id] = true;
  J.gente.trocar(a, b, x, z); J.coletas.chegar(b); J.amb.regiao(b, true); J.interDe(b); J._pecas(); J._esconde(1); J.inter = null; J.tm = 0; j._poe(); if (nova) J.ganhaXp(40); J.missoes.evento('chegar', id); J.mudou(); J._portao(); if (id === 'marco') J.baloes.chegouMarco(); else J.baloes.chegouElfos(id); J._anuncia();
}

/** desenha uma vez, atrás do véu, tudo que pode aparecer depois: nada fica para montar no meio da luta */
export function esquentar(J) {
  const { r, cena, reg, fx, luta } = J, volta = [], liga = (o) => { if (o.isMesh || o.isPoints || o.isLineSegments || o.isSprite) { volta.push([o, o.frustumCulled]); o.frustumCulled = false; } if (!o.visible) { volta.push([o, null]); o.visible = true; } };
  J.vida.g.traverse(liga); J.guia.g.traverse(liga); J.amb.got.traverse(liga); reg.grupo.traverse(liga); for (const v of [...(reg.vizs || []), ...(reg.cascas || [])]) v.reg.grupo.traverse(liga); for (const k of ['rArco', 'rAnel', 'rMarca', 'rZona', 'rFeixe']) fx[k].forEach(liga);
  const am = new T.Group(), tipos = new Set((reg.grupos || []).flatMap((g) => g.tipos)); if (reg.chefe) { tipos.add(reg.chefe.tipo); tipos.add(INIMIGOS[reg.chefe.tipo].chama[0]); } if (reg.id === 'estrada') { tipos.add('corvo'); tipos.add('bandido'); }
  const bichos = [...tipos].map((t) => { const M = criarInimigo(t, { detalhe: INIMIGOS[t].chefe ? 256 : 128 }); M.animar({ nome: 'parado', t: 0 }, .016, 0); am.add(M.raiz); return M; }); if (bichos[0]) { const m = bichos[0].malha, k = m.clone(); k.material = luta.branco; am.add(k); }
  for (const [g, m] of luta.amostras()) am.add(new T.Mesh(g, m)); for (const t of ['terra', 'flecha', 'lamina', 'magia']) { const m = fx.modelo(t, '#cfd6e0', '#ffffff'); am.add(m); } am.position.set(J.jog.x, J.jog.y - 60, J.jog.z); am.traverse(liga); cena.add(am);
  sobe(r, plano); try { J.mata.aquecer(true); J.mata.sombras(J.amb, true, true, J.quali.sombra < 2); r.shadowMap.needsUpdate = true; r.render(cena, J.cam.c); } finally { J.mata.aquecer(false); J.amb.vez = null; for (const [o, f] of volta.reverse()) if (f === null) o.visible = false; else o.frustumCulled = f; for (const M of bichos) M.soltar(); am.removeFromParent(); r.shadowMap.needsUpdate = true; }
}
/** a ilha entrou ou saiu do mundo: a água em volta é refeita */
export function refazMar(J) { for (const id of ['porto', 'ilha']) { const C = cascaPronta(id); if (C) C.soltar(); obras.delete('~' + id); const r = J.mundos.get('ilha'); if (r && id === 'ilha') { r.grupo.removeFromParent(); r.soltar(); J.mundos.delete('ilha'); } } }
