// Os lugares das histórias pessoais: olhar a vista, ler os nomes, ouvir a música da fonte.
import { NPCS } from './gente_dados.js';
import { LUGARES_H } from './historias.js';
const espera = (s) => new Promise((r) => setTimeout(r, s * 1000));

const noite = (h) => h >= 20 || h < 5;
/** põe os pontos na região; cada um só existe para quem está naquele passo */
export function poeLugares(J, reg) { for (const l of LUGARES_H[reg.id] || []) reg.interage({ id: 'h_' + l.alvo, x: l.x, z: l.z, texto: l.texto, acao: 'historia', alvo: l.alvo, raio: 3, l, se: () => J.missoes.pede(l.alvo) }); }
/** um brilho calmo marca o lugar */
export function brilhoHistoria(J) { for (const i of J.reg.inter) if (i.l && Math.hypot(i.x - J.jog.x, i.z - J.jog.z) < 45 && i.se()) J.fx.solta(i.x, J.reg.pisar(i.x, i.z) + .3, i.z, ['#ffd98a', '#ffffff'], 1, { vel: .4, sobe: 1.6, grav: 0, forma: 1, tam: .24, vida: 1.7, espalha: .9 }); }

export async function cenaHistoria(J, i) {
  const { l } = i, j = J.jog, S = J.S; if (!J.missoes.pede(l.alvo) || J.trocando) return; if (l.noite && !noite(S.hora)) { J.ui.dica('Volte depois das 20h'); return; }
  if (J.monta.em) J.monta.descer(true); let g = null, meu = false, antes = null; const N = l.quem ? NPCS[l.quem] : null; J.cinema = true; J.musCena = true; const x = i.x, z = i.z;
  try {
    if (N) {
      J.trocando = true; J.ui.veu('Fonte da praça', ''); await espera(.6); g = J.gente.l.find((q) => q.id === l.quem); if (!g) { g = J.gente.poe(l.quem, x, z, 0, { fixoCena: true }); meu = true; } antes = { x: g.x, z: g.z, ry: g.ry, ry0: g.ry0, pose: g.pose, anda: g.anda, fixoCena: g.fixoCena };
      Object.assign(g, { x, z, ry: 0, ry0: 0, pose: 'violino', anda: false, fixoCena: true, falando: null }); J.gente._objeto(g, 'violino'); j.por(x + .5, z + 1.9, Math.PI); J.cam.foco = { x: x + .2, y: J.reg.pisar(x, z) + 1.1, z: z + .8, d: 4.2, yaw: Math.PI - .75, arf: .1 }; J.cam.yf = Math.PI - .75; J.cam.af = .1; J.som.musica('corda'); await espera(.3); J.trocando = false; J.ui.semVeu(); await espera(3.2); await J.ui.fala(N, l.linhas);
    } else {
      const [mx, mz] = l.mira || [0, 0], a = Math.atan2(mx - x, mz - z); j.por(x, z, a); j.pose = 'parado'; J.som.musica(l.alvo === 'nomes' ? 'mata' : 'casa'); const y = J.reg.pisar(x, z), nomes = l.alvo === 'nomes'; J.cam.foco = { x, y: y + (nomes ? .9 : 1.9), z, d: nomes ? 5.5 : 6.5, yaw: a, arf: nomes ? .32 : .2 }; await espera(1.2);
      await J.ui.fala({ nome: nomes ? 'Vinte e seis nomes' : 'Do alto' }, l.linhas.slice(0, -1)); if (nomes) { J.coletas.floresDoCampo(J.reg); J.fx.solta(x, y + .4, z, ['#8fb4ff', '#e8f0ff'], 40, { vel: 2.4, sobe: 1.6, grav: 0, forma: 1, tam: .3, vida: 2, espalha: 4 }); J.som.toca('presente', .8); await espera(.9); } await J.ui.fala({ nome: nomes ? 'Vinte e seis nomes' : 'Do alto' }, l.linhas.slice(-1));
    }
  } finally {
    J.ui.fecharFala(); J.trocando = true; J.ui.veu('', ''); await espera(.45); if (g) { if (meu) J.gente._some(g); else { Object.assign(g, antes); J.gente._arma(g); } } j.pose = null; J.cam.foco = null; J.cam.por(); J.musCena = false; J.cinema = false; J.trocando = false; J.ui.semVeu();
  }
  J.missoes.evento('historia', l.alvo); J.grava();
}
