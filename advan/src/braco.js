// Queda de braço: aperte quando a agulha passa pela faixa. Força ajuda, tempo certo ajuda mais.
import { gostar } from './estado.js';
import { fato } from './memoria.js';
import { R, clamp } from './util.js';

const h = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstChild; };
export const novaDisputa = (forca = 0, derrotas = 0, r = R) => ({ pos: 0, t: 0, ag: 0, dir: 1, faixa: .5, larg: .24, vel: 1.15, ganho: .125 + Math.min(.085, forca * .0032) + Math.min(.03, derrotas * .005), peso: .092 - Math.min(.042, forca * .0014), fim: 0, r });
/** um instante da disputa. aperta: a pessoa apertou agora. Devolve 'boa', 'erro' ou null */
export function passoDisputa(e, dt, aperta = false) {
  if (e.fim) return null; e.t += dt; e.ag += e.dir * e.vel * dt; if (e.ag > 1) { e.ag = 2 - e.ag; e.dir = -1; } if (e.ag < 0) { e.ag = -e.ag; e.dir = 1; } let o = null;
  if (aperta) { if (Math.abs(e.ag - e.faixa) <= e.larg / 2) { o = 'boa'; e.pos += e.ganho; e.vel = Math.min(1.75, e.vel + .035); e.larg = Math.max(.16, e.larg - .004); const n = .15 + e.r() * .7; e.faixa = Math.abs(n - e.faixa) < .2 ? (e.faixa > .5 ? e.faixa - .32 : e.faixa + .32) : n; } else { o = 'erro'; e.pos -= .07; } }
  e.pos = clamp(e.pos - (e.peso + e.t * .0012) * dt, -1, 1); if (e.pos >= 1) e.fim = 1; else if (e.pos <= -1) e.fim = -1; return o;
}

/** abre a disputa na tela. Resolve com true se você ganhou, false se perdeu, null se desistiu */
export function disputar(J, nome) {
  const S = J.S, P = J.ui.painel('Queda de braço', { tam: 'p', cls: 'braco' }), e = novaDisputa((S.at.forca || 0) + (S.musc || 0) / 10, S.flags.bracoPerdas || 0), c = h(`<div><p class="diz">Aperte quando a agulha passar pela faixa dourada.</p><div class="forca"><i></i><b>${nome}</b><b>Você</b></div><div class="pista"><u></u><i></i></div><div class="pes"><button class="vai grande">Empurrar!</button></div></div>`); P.corpo.append(c);
  const q = (s) => c.querySelector(s), diz = q('.diz'), marca = q('.forca i'), faixa = q('.pista u'), ag = q('.pista i'), b = q('button'); let aperta = false, u = performance.now(), espera = .9, vivo = true; b.focus({ focusVisible: true });
  b.addEventListener('pointerdown', (v) => { v.preventDefault(); aperta = true; }); b.addEventListener('click', (v) => { if (!v.detail) aperta = true; });
  const desenha = () => { marca.style.left = `${50 + e.pos * 50}%`; faixa.style.left = `${(e.faixa - e.larg / 2) * 100}%`; faixa.style.width = `${e.larg * 100}%`; ag.style.left = `${e.ag * 100}%`; }; desenha();
  const roda = (n) => { if (!vivo) return; const dt = Math.min(.05, (n - u) / 1000); u = n; if (espera > 0) { espera -= dt; aperta = false; } else { const o = passoDisputa(e, dt, aperta); aperta = false; if (o) { J.som.toca(o === 'boa' ? 'pesado' : 'madeira', .4); c.classList.remove('boa', 'erro'); void c.offsetWidth; c.classList.add(o); diz.textContent = o === 'boa' ? (e.pos > .6 ? 'Está quase! Segura!' : 'Boa! A mesa rangeu.') : 'Cedo demais. A força escapou.'; } if (e.fim) { vivo = false; P.fechar(e.fim > 0); return; } } desenha(); requestAnimationFrame(roda); }; requestAnimationFrame(roda);
  P.braco = e; J.ui.braco = { e, aperta: () => { aperta = true; } }; return P.fim.then((v) => { vivo = false; J.ui.braco = null; return typeof v === 'boolean' ? v : null; });
}

const PERDEU = ['HA! De novo! Você empurra com o ombro. Empurra com as COSTAS!', 'Quase! Mentira, nem perto! Mas eu gostei da cara que você fez!', 'Não fica triste. Eu já ganhei de um cavalo. O cavalo ficou triste.', 'Está melhorando. Agora eu precisei parar de comer para ganhar.'];
export async function quedaDeBraco(J, g, N) {
  const S = J.S, ui = J.ui, antes = S.flags.venceuBruna; await ui.fala(N, [antes ? 'Revanche? REVANCHE! Senta aí!' : S.flags.bracoPerdas ? 'Voltou! Eu sabia! Cotovelo na mesa!' : 'Ninguém me vence desde que eu tinha onze anos. Cotovelo na mesa. Sem chorar.']); ui.fecharFala(); const v = await disputar(J, 'Bruna'); if (v == null) { await ui.fala(N, ['Desistiu? Tudo bem. Braço também tem medo.']); return; }
  if (!v) { S.flags.bracoPerdas = (S.flags.bracoPerdas || 0) + 1; J.som.toca('pesado', .8); await ui.fala(N, [R.de(PERDEU)]); return; } J.som.toca('vitoria', .8); J.fx.solta(g.x, 1.2, g.z, ['#ffd98a', '#ffffff'], 20, { vel: 3, sobe: 3, forma: 1, tam: .25, vida: .8 });
  if (antes) { if (S.flags.bracoDia !== S.dia) { S.flags.bracoDia = S.dia; gostar(S, 'bruna', 3); } await ui.fala(N, ['DE NOVO?! Eu estava com a mão molhada! Não estava. Bom braço.']); return; }
  S.flags.venceuBruna = S.dia; S.flags.bracoDia = S.dia; gostar(S, 'bruna', 12); fato(S, 'braco', 'valdoria'); J.grava(); await ui.fala(N, ['...', 'Você... a minha mão está na mesa. A MINHA mão está na mesa.', 'Vinte e sete anos. Ninguém. NINGUÉM.', 'Está bem. Está bem! Não olha para mim, estou suando pelo olho. Volta amanhã. Volta todo dia.']); ui.titulao('Campeonato encerrado', 'Você venceu a Bruna na queda de braço');
}
