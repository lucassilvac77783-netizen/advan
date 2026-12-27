// O treino em cena: a pessoa vai até o aparelho, faz a série e o corpo responde.
import { h } from './ui.js';
import { ic } from './icones.js';
import { Montador, cil } from './geo.js';
import { matCena } from './toon.js';
import * as T from 'three';
import { novaSerie, passoSerie, treinou, trabalhou, aplica, series, nivelCorpo, NIVEIS, RITMO } from './musculo.js';
import { fato } from './memoria.js';
import { R, damp } from './util.js';

const TIPO = {
  halteres: { nome: 'Rosca com halteres', pose: 'rosca', dist: 1.0, lado: 0, d: 2.9 },
  saco_areia: { nome: 'Saco de pancada', pose: 'saco', dist: .98, lado: Math.PI, d: 3.2 },
  barra_porta: { nome: 'Barra fixa', pose: 'barra', dist: 0, lado: 0, d: 3.7 },
};
const GRITO = { boa: ['ISSO! Mais um!', 'Bonito! Quero ver outro!', 'É esse o braço! ESSE!', 'Respira! Sobe!'], erro: ['Cotovelo! COTOVELO!', 'Isso foi um espirro, não uma repetição!', 'De novo! Com raiva!'] };
function halter() { const m = new Montador(), c = '#3a3a46'; m.add(cil(1, 1, 8), '#c9c2b0', { x: -.12, rz: -Math.PI / 2, sx: .02, sz: .02, sy: .24 }); for (const s of [-1, 1]) m.add(cil(1, 1, 12), c, { x: s * .1 + (s < 0 ? -.07 : 0), rz: -Math.PI / 2, sx: .075, sz: .075, sy: .07 }); return m.malha(matCena); }
const V = new T.Vector3();
/** o ângulo mais livre de gente e de móveis, de preferência de frente e meio de lado */
function angulo(J, x, z, ry, K) {
  let m = 1e9, r = ry; for (const a of K.pose === 'saco' ? [1.5, -1.5, 1.2, -1.2, 1.9, -1.9, 2.3, -2.3] : [.55, -.55, .2, -.2, .95, -.95, 1.35, -1.35]) { const sx = Math.sin(ry + a), sz = Math.cos(ry + a); let n = Math.abs(a) * .02; for (let d = .7; d < K.d + .35; d += .2) { const px = x + sx * d, pz = z + sz * d; if (J.reg.enterrado(px, pz, .22) > 0) n += 1; for (const g of J.gente.l) if (Math.hypot(g.x - px, g.z - pz) < .6) n += 1.5; } if (n < m) { m = n; r = ry + a + Math.PI; } } return r;
}

export async function treinar(J, i) {
  const mv = i.movel, K = TIPO[mv?.tipo], S = J.S, j = J.jog; if (!K || J.cinema) return; if (J.luta.lutando) return;
  const ry = mv.ry * Math.PI / 2, sx = Math.sin(ry), sz = Math.cos(ry), volta = [j.x, j.z, j.ry], ra = S.ap.raca, bruna = J.gente.l.find((g) => g.id === 'bruna'); let n = 0;
  j.x = mv.x + sx * K.dist; j.z = mv.z + sz * K.dist; j.ry = ry + K.lado; J.cinema = true; J.focar(null); const cansa = series(S); for (const a of j.armas || []) a.visible = false; const cy = J.reg.pisar(j.x, j.z);
  const yaw = angulo(J, j.x, j.z, ry + K.lado, K); J.cam.foco = { x: j.x, y: K.pose === 'barra' ? cy + 1.3 : cy + .86 * (j.P.altura / 1.76), z: j.z, d: K.d, yaw, arf: .1 }; J.cam.yf = yaw; J.cam.af = .1;
  const e = novaSerie(), P = J.ui.painel(K.nome, { tam: 'p', cls: 'braco treino', fundo: false }), c = h(`<div><p class="diz">${bruna ? 'A Bruna veio contar as repetições. Em voz alta.' : cansa > 2 ? 'O corpo já está cansado. Hoje rende pouco.' : 'Aperte com o marcador na faixa dourada.'}</p><div class="pista"><u></u><i></i></div><div class="marcas"></div><button class="vai grande">Força!</button></div>`); P.corpo.append(c);
  const q = (s) => c.querySelector(s), diz = q('.diz'), faixa = q('.pista u'), ag = q('.pista i'), b = q('button'), marcas = q('.marcas'); let aperta = false, espera = .7, soco = 0, mao = 1, visto = 0; b.focus({ focusVisible: true });
  b.addEventListener('pointerdown', (v) => { v.preventDefault(); aperta = true; }); b.addEventListener('click', (v) => { if (!v.detail) aperta = true; });
  const pesos = K.pose === 'rosca' ? [j.P.maoD, j.P.maoE].map((m) => { const o = halter(); m.add(o); return o; }) : [];
  let ok; const fim = new Promise((r) => { ok = r; }); P.serie = e; j.pose = K.pose; j.poseT = K.pose === 'saco' ? J.tempo : 0; const ant = J.cenaPasso;
  J.cenaPasso = (dt) => {
    if (espera > 0) { espera -= dt; aperta = false; } else { const o = passoSerie(e, dt, aperta); aperta = false; if (o) { c.classList.remove('boa', 'erro'); void c.offsetWidth; c.classList.add(o === 'boa' ? 'boa' : 'erro'); marcas.append(h(`<b class="${o === 'boa' ? 'sim' : ''}"></b>`)); J.som.toca(o === 'boa' ? (K.pose === 'saco' ? 'pesado' : 'bigorna') : 'madeira', .35); if (bruna) diz.textContent = `Bruna: ${R.de(GRITO[o === 'boa' ? 'boa' : 'erro'])}`; else diz.textContent = o === 'boa' ? `${e.boas} de ${e.total}` : 'Essa não valeu.'; if (o === 'boa') { soco = .42; mao = -mao; J.fx.solta(j.x, cy + 1.5, j.z, ['#ffffff', '#b4e6ff'], 3, { forma: 4, sobe: 1.5, vel: 1, tam: .12, vida: .6 }); } } if (e.fim) { ok(true); } }
    faixa.style.left = `${e.faixa[0] * 100}%`; faixa.style.width = `${(e.faixa[1] - e.faixa[0]) * 100}%`; ag.style.left = `${e.k * 100}%`; visto = damp(visto, e.k, 18, dt);
    if (K.pose === 'saco') { soco = Math.max(0, soco - dt); j.pose = soco > 0 ? (mao > 0 ? 'soco1' : 'soco2') : 'saco'; j.poseT = soco > 0 ? 1 - soco / .42 : J.tempo; } else j.poseT = visto;
    if (K.pose === 'barra') { j.P.raiz.updateMatrixWorld(true); j.P.maoD.getWorldPosition(V); const d = 2.14 + J.reg.pisar(mv.x, mv.z) - V.y; n = damp(n, d, 20, dt); j.P.raiz.position.y += n; }
  };
  P.fim.then(() => ok(false)); const inteira = await fim; if (inteira) P.fechar(true);
  const feitas = e.boas / e.total; J.trocando = true; J.ui.veu('', ''); await new Promise((r) => setTimeout(r, 420)); J.cenaPasso = ant || null; for (const o of pesos) { o.removeFromParent(); o.traverse((q) => q.geometry?.dispose()); } j.pose = null; j.poseT = null; for (const a of j.armas || []) a.visible = true;
  const [lx, lz] = J.reg.livre ? J.reg.livre(volta[0], volta[1], .36) : volta; j.por(lx, lz, volta[2]); J.cinema = false; J.cam.foco = null; J.cam.por(); J.trocando = false; J.ui.semVeu(); if (!e.boas) { J.ui.dica('Nenhuma repetição valeu. O aparelho não se ofendeu.'); return; }
  const r = treinou(S, feitas, !!bruna); J.passarHoras(1 / 3); cresceu(J, r, true); const at = Math.floor(S.musc); J.ui.dica(S.musc >= 100 ? 'O corpo chegou ao máximo' : r.ganho < .3 ? 'Os músculos pedem cama. Amanhã rende de novo.' : `Músculo ${at} de 100${S.flags.nutrido === S.dia ? '. A marmita dobrou o ganho' : ''}`); J.mudou(); J.grava();
}
/** mostra a mudança: corpo novo, aviso de degrau e o boato na cidade */
export function cresceu(J, r, agora = false) {
  const S = J.S; if (r?.subiu) { J.som.toca('vitoria', .7); J.ui.titulao(r.subiu, ['', 'A roupa ficou um pouco mais justa', 'As mangas começaram a reclamar', 'As portas parecem mais estreitas', 'Os guardas pedem licença para passar'][nivelCorpo(S)]); if (nivelCorpo(S) >= 2) fato(S, 'musculo', J.reg.reg || S.regiao); } if (agora && aplica(S)) J.vestir(S.ap, true); if (r?.subiu) J.jog.refaz();
}
/** golpe de picareta, de machado e de martelo */
export function labuta(J, n) { const r = trabalhou(J.S, n); if (r?.subiu) cresceu(J, r); }

/** o quadro do corpo na aba Personagem */
export function quadroCorpo(J, P) {
  const S = J.S, m = Math.floor(S.musc || 0), nv = nivelCorpo(S), prox = NIVEIS[nv + 1], s = series(S), lento = (RITMO[S.ap.raca] || 1) < 1, d = h(`<div style="margin:14px 0"><h3 style="font-size:20px;margin-bottom:7px">Corpo</h3><div class="linha"><div><b class="nome">${ic('musculo', 24)} ${NIVEIS[nv][1]}</b><p>${m ? `Dano +${Math.round(m * .06)}% e vida +${Math.round(m * .08)}%.` : 'Treine na academia da Bruna, em Valdória, ou compre os aparelhos para casa.'} ${prox ? `Próximo degrau em ${prox[0]}.` : 'No máximo.'}${lento ? ' Sua raça ganha músculo mais devagar.' : ''}</p><div class="barra" style="height:12px;margin:6px 0 4px;border-width:2px"><i style="background:#c8602f;transform:scaleX(${m / 100})"></i></div><p class="fraco">${s ? `${s} ${s > 1 ? 'séries' : 'série'} hoje. ` : ''}Picareta, machado e forja também contam. A marmita dobra o ganho do dia.</p></div></div></div>`), l = h('<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"></div>'), bt = (t, on, f) => { const b = h(`<button aria-pressed="${!!on}" class="${on ? 'on' : ''}">${t}</button>`); b.onclick = () => { f(); J.som.toca('clique'); J.grava(); P.redesenha(); }; l.append(b); };
  bt(S.muscFixo ? 'Aparência congelada' : 'Manter a aparência de agora', S.muscFixo, () => { S.muscFixo = !S.muscFixo; if (aplica(S)) J.vestir(S.ap, true); }); bt(S.muscPerde ? 'Perde sem treino: sim' : 'Perde sem treino: não', S.muscPerde, () => { S.muscPerde = !S.muscPerde; S.muscDia = S.dia; }); d.append(l); return d;
}
