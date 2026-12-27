// Cabelos e barbas. Tudo é medido sobre a própria pele da cabeça: nada flutua e a pele não fura o cabelo.
import * as T from 'three';
import { cil, ico, esf, tor, mecha, livre, lados } from './geo.js';
import { clamp, lerp, suave } from './util.js';
import { NOVOS, NOVOS_COBRE, penteado } from './penteados.js';
import { MECHADOS, mechado } from './cabelos_novos.js';
export { MECHADOS };

export const HX = .222, HY = .246, HZ = .224, CY = 1.5, G = Math.PI / 180;
/** quanto o rosto afina no queixo: muda enquanto se monta cada pessoa */
export const FORMA = { queixo: .3 };
/** ponto sobre a pele: az = volta em graus (0 nariz, 90 orelha esquerda, 180 nuca), y = altura em metros a partir do centro, d = distância da pele */
export function pele(az, y, d = 0) {
  const a = az * G, u = clamp(y / HY, -1, 1), r = Math.sqrt(1 - u * u), q = Math.max(0, -u), ux = Math.sin(a) * r, uz = Math.cos(a) * r;
  const nx = ux / HX, ny = u / HY, nz = uz / HZ, l = Math.hypot(nx, ny, nz) || 1;
  return [ux * (1 - FORMA.queixo * q ** 1.7) * HX + nx / l * d, u * HY + ny / l * d, uz * (uz > 0 ? 1 - .1 * q * q : 1) * HZ + nz / l * d];
}
/** completa a volta com o outro lado igual; pts vão de 0 a 180 */
const volta = (pts) => { const l = pts.map((p) => [...p]); for (let i = pts.length - 1; i >= 0; i--) if (pts[i][0] > 0 && pts[i][0] < 180) l.push([360 - pts[i][0], ...pts[i].slice(1)]); return l; };

/**
 * manto: casca grudada na cabeça. borda = [[az, y do fim, y do começo?], ...] em volta da cabeça.
 * Pontas (y menor que os vizinhos) viram cristas e vales viram sulcos, então cada ponta parece uma mecha.
 * yq: abaixo desta altura o fio para de seguir a pele e cai reto; cai(az, k, p) ajeita o que está caindo.
 */
function manto(m, cor, borda, { vol = .034, sulco = .5, yq = -.12, esp = .035, linhas = 9, fecha = true, cai = null, giro = null, osso = 0, teto = null, onda = null, rente = false } = {}) {
  const n0 = borda.length, col = [], passo = lados(1) < 1 || lados(20) < 16 ? 22 : 9, viz = (i) => borda[fecha ? (i + n0) % n0 : clamp(i, 0, n0 - 1)];
  const crista = borda.map((p, i) => (rente ? 1 : p[1] <= Math.min(viz(i - 1)[1], viz(i + 1)[1]) ? 1 : p[1] >= Math.max(viz(i - 1)[1], viz(i + 1)[1]) ? sulco : (1 + sulco) / 2));
  for (let i = 0; i < (fecha ? n0 : n0 - 1); i++) { const a = borda[i], b = viz(i + 1), az1 = b[0] < a[0] ? b[0] + 360 : b[0], n = Math.max(1, Math.round((az1 - a[0]) / passo)); for (let k = 0; k < n; k++) { const t = k / n; col.push({ az: lerp(a[0], az1, t), fim: lerp(a[1], b[1], t), ini: lerp(a[2] ?? HY, b[2] ?? HY, t), k: lerp(crista[i], crista[(i + 1) % n0], t) }); } }
  if (!fecha) { const a = borda[n0 - 1]; col.push({ az: a[0], fim: a[1], ini: a[2] ?? HY, k: crista[n0 - 1] }); }
  const L = Math.max(5, Math.round(linhas * (lados(20) < 16 ? .7 : 1))), N = col.length, pos = [], idx = [], coroa = borda.every((p) => p[2] == null), fq = Math.acos(yq / HY);
  const alt = (c, t) => { const f0 = Math.acos(clamp(c.ini / HY, -1, 1)); if (c.fim >= yq) return HY * Math.cos(lerp(f0, Math.acos(clamp(c.fim / HY, -1, 1)), t)); const a = (fq - f0) * HY, s = t * (a + yq - c.fim); return s < a ? HY * Math.cos(f0 + s / HY) : yq - (s - a); };
  const ponto = (c, i, dentro) => {
    const t = i / L, y = alt(c, t), pende = c.fim < yq, az = c.az + (giro ? giro(c.az, t, y) : 0); let d = (typeof vol === 'function' ? vol(c.az, y, t) : vol) * lerp(1, c.k, suave(0, .55, t)); if (teto) d = teto(c.az, y, d); if (onda) d += onda(c.az, y, t);
    if (!coroa && t < .3) d = lerp(-.01, d, suave(0, .3, t)); if (!fecha) { const b = Math.min(c.az - col[0].az, col[N - 1].az - c.az); if (b < 7) d = lerp(-.01, d, b / 7); }
    if (pende) d = lerp(d, d * .3, suave(.82, 1, t)); else if (t > .8) d = lerp(d, i === L ? -.01 : d * .8, suave(.8, 1, t));
    if (dentro) d = y >= yq ? -.012 : d - esp * (1 - suave(.8, 1, t) * .8); const p = pele(az, Math.max(y, yq), d); if (y < yq) { p[1] += y - yq; if (cai) cai(az > 180 ? az - 360 : az, (yq - y), p, dentro); } return p;
  };
  if (coroa) pos.push(...pele(0, HY, (typeof vol === 'function' ? vol(0, HY, 0) : vol) * 1)); if (coroa && teto) pos[1] = HY + teto(0, HY, pos[1] - HY); const b0 = coroa ? 1 : 0, i0 = coroa ? 1 : 0, W = L + 1 - i0, at = (c, i) => b0 + (c % N) * W + i - i0;
  for (const c of col) for (let i = i0; i <= L; i++) pos.push(...ponto(c, i, false)); const M = fecha ? N : N - 1;
  for (let c = 0; c < M; c++) { if (coroa) idx.push(0, at(c, 1), at(c + 1, 1)); for (let i = i0; i < L; i++) idx.push(at(c, i), at(c, i + 1), at(c + 1, i), at(c + 1, i), at(c, i + 1), at(c + 1, i + 1)); }
  if (col.some((c) => c.fim < yq)) { // o que pende tem lado de dentro
    const j0 = Math.floor(L * .3), B = pos.length / 3, V = L + 1 - j0, de = (c, i) => B + (c % N) * V + i - j0; for (const c of col) for (let i = j0; i <= L; i++) pos.push(...ponto(c, i, true));
    for (let c = 0; c < M; c++) { if (col[c].fim >= yq && col[(c + 1) % N].fim >= yq) continue; for (let i = j0; i < L; i++) idx.push(de(c, i), de(c + 1, i), de(c, i + 1), de(c + 1, i), de(c + 1, i + 1), de(c, i + 1)); idx.push(at(c, L), de(c, L), at(c + 1, L), at(c + 1, L), de(c, L), de(c + 1, L)); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); m.add(livre(g), cor, {}, osso);
}

export const CABELOS = {
  ...MECHADOS,
  bagunçado: 'Bagunçado', franja: 'Chanel', longo: 'Longo', rabo: 'Rabo de cavalo', coque: 'Coque', ondulado: 'Ondulado', trancas: 'Tranças', trancao: 'Trança grossa', cacheado: 'Cacheado',
  social: 'Social', espetado: 'Espetado', undercut: 'Undercut', moicano: 'Moicano', raspado: 'Raspado', careca: 'Careca',
  ...NOVOS,
};
/** até onde cada chapéu cobre: altura da linha na frente e atrás */
const LINHA = { boina: [.1, .06], coco: [.11, .11], cartola: [.12, .12], palha: [.1, .1], pluma: [.11, .11], bandana: [.12, .02] };
/** quanto o cabelo afasta da cabeça os óculos de oficina e a bandana */
export const volume = (ap) => (ap.raca === 'lagarto' ? 0 : { careca: 0, raspado: .012, moicano: .012, cacheado: .075, undercut: .03 }[ap.cabelo] ?? (MECHADOS[ap.cabelo] ? .045 : .036));

/** penteados que cobrem a orelha humana */
export const COBRE = new Set(['franja', 'longo', 'ondulado', 'cacheado', ...NOVOS_COBRE]);

export function cabelo(m, ap, chapeu, O, tom) {
  const c = ap.corCabelo, e = ap.cabelo, c2 = ap.mecha && ap.mecha !== 'nenhuma' ? ap.mecha : c; if (e === 'careca') return;
  const ln = chapeu && LINHA[ap.chapeu[0]], linha = (az) => (ln ? (ln[0] + ln[1]) / 2 + (ln[0] - ln[1]) / 2 * Math.cos(az * G) : 9), teto = ln ? (az, y, d) => lerp(d, Math.min(d, .006), suave(linha(az) - .05, linha(az) + .01, y)) : null;
  /** mecha solta: caminho em [az, y, distância]; a raiz fica dentro do cabelo */
  const fio = (pts, l, s, o = {}, cor = c, osso = O.cabeca) => { if (ln && Math.max(...pts.map((p) => p[1] - linha(p[0]))) > -.01) { pts = pts.map(([a, y, d]) => [a, Math.min(y, linha(a) - .03), Math.min(d, .03)]); if (Math.abs(pts[0][1] - pts[pts.length - 1][1]) < .03) return; } m.add(mecha(pts.map((p) => pele(...p)), l, s, { barriga: .5, ...o }), cor, {}, osso); };
  const M = (borda, o = {}, cor = c) => manto(m, cor, borda, { osso: O.cabeca, teto, ...o });
  // cabelo que cai pelas costas balança; o da frente quase não
  const solto = (X, Y, Z) => { const t = clamp((CY - .12 - Y) / .42, 0, 1); if (Z > -.02) return [O.cabelo1, O.cabeca, t * .3]; return t < .45 ? [O.cabelo1, O.cabeca, t / .45] : [O.cabelo2, O.cabelo1, (t - .45) / .55]; };
  m.dentro({ y: CY }, () => {
    if (MECHADOS[e]) return mechado(e, { m, pele, c, c2, O, HX, HY, HZ, CY, solto, laco: ap.corLaco || '#a8322d', linha: ln ? linha : null }, { lados: ap.lados, franja: ap.franja });
    if (NOVOS[e]) return penteado(e, { m, M, volta, pele, c, c2, tom, O, ln, linha, chapeu, HX, HY, HZ, CY, G, solto, laco: ap.corLaco || '#a8322d' });
    if (e === 'raspado') return M(volta([[0, .125], [22, .13], [38, .155], [50, .11], [62, .08], [72, -.03], [79, -.035], [86, .035], [97, .035], [105, -.07], [115, -.125], [140, -.15], [180, -.155]]), { vol: .014, rente: true, linhas: 8 }, tom(c, 1.12));
    if (e === 'bagunçado') {
      M([[0, .05], [8, .11], [17, .015], [27, .1], [37, .04], [46, .09], [57, -.03], [66, .03], [74, -.115], [84, .02], [96, .035], [108, -.1], [117, -.05], [129, -.185], [139, -.1], [151, -.21], [162, -.12], [174, -.225], [186, -.13], [197, -.2], [208, -.11], [221, -.195], [232, -.08], [244, -.11], [256, .03], [272, .025], [286, -.125], [295, .04], [305, -.02], [314, .095], [324, .03], [334, .105], [345, .02], [353, .105]], { vol: (a, y) => .034 + .012 * suave(.05, .2, y), giro: (a, t) => 9 * t * t });
      for (const [a, y, a1, y1, d, l] of [[150, .2, 130, .2, .11, .06], [205, .2, 232, .19, .11, .062], [186, .2, 178, .16, .1, .06], [95, .2, 80, .19, .1, .055], [280, .2, 292, .2, .11, .055], [40, .225, 62, .24, .1, .05], [330, .22, 312, .235, .1, .05], [126, .05, 130, -.05, .07, .05], [234, .05, 230, -.05, .07, .05]]) fio([[a, y, .0], [(a + a1) / 2 + (Math.abs(a - a1) > 180 ? 180 : 0), (y + y1) / 2 + .012, .05], [a1, y1, d]], l, .032, { seg: 5 });
      fio([[352, .17, .02], [350, .09, .05], [343, .0, .034]], .05, .024, {}, c2); fio([[20, .16, .02], [28, .09, .05], [38, .015, .032]], .045, .022);
    } else if (e === 'franja') {
      M(volta([[0, .012], [6, .05], [13, .008], [20, .05], [27, .006], [34, .05], [42, .0], [50, -.03], [58, -.19], [72, -.215], [86, -.2], [100, -.215], [116, -.2], [132, -.215], [148, -.2], [164, -.215], [180, -.205]]), { vol: (a, y) => .036 + .014 * suave(.05, -.15, y), sulco: .75, yq: -.1, cai: (a, k, p) => { const f = 1 - k * .5; p[0] *= f; if (p[2] < 0) p[2] *= f; } });
      fio([[352, .19, .02], [351, .1, .052], [350, .015, .034]], .045, .02, {}, c2); fio([[56, .1, .02], [60, -.06, .056], [61, -.2, .03]], .05, .022, {}, c2); fio([[304, .1, .02], [300, -.06, .056], [299, -.2, .03]], .05, .022);
    } else if (e === 'longo' || e === 'ondulado') {
      const o = e === 'ondulado', b = o ? [[0, .12], [10, .13], [22, .09], [34, .07], [45, .02], [54, -.06], [62, -.3], [70, -.24], [78, -.34], [92, -.17], [106, -.36], [118, -.42], [130, -.38], [143, -.5], [155, -.43], [168, -.53], [180, -.46]] : [[0, .03], [8, .085], [17, .02], [26, .08], [35, .015], [45, .06], [53, -.05], [62, -.36], [70, -.3], [77, -.37], [92, -.17], [106, -.42], [117, -.38], [129, -.49], [141, -.43], [154, -.53], [167, -.46], [180, -.54]];
      M(volta(b), { vol: (a, y) => .036 + (o ? .014 : .004) * suave(.1, -.1, y), sulco: o ? .6 : .72, linhas: 13, yq: -.1, osso: solto, esp: .03, onda: o ? (a, y, t) => Math.sin(y * 34 + Math.floor(a / 24) * 1.4) * .012 * suave(.35, .6, t) : null,
        cai: (a, k, p) => { const q = Math.abs(a); if (q > 96) { const t = Math.min(1, k / .2); p[0] *= 1 - .22 * t; p[2] = lerp(p[2], Math.min(p[2], -.17 - .06 * Math.cos((180 - q) * G)), t); } else { const t = Math.min(1, k / .16); p[0] *= 1 - .24 * t; p[2] += .05 * t; } } });
      for (const [a, b1, f, l, w] of [[158, 152, .44, .052, 0], [203, 209, .4, .05, 1], [181, 180, .5, .046, 0]]) { const A = pele(a, .1, .02), B = pele(b1, -.06, .046), x1 = B[0] * .82; m.add(mecha([A, B, [x1, -.12 - f * .45, -.262], [x1 * .8 + (o ? .02 : 0), -.12 - f * .75, -.268], [x1 * .8, -.12 - f, -.25]], l, .024, { seg: 10, barriga: .7 }), w ? c2 : c, {}, solto); }
      if (o) { fio([[8, .21, .01], [30, .15, .056], [50, .03, .046], [58, -.09, .036]], .06, .026, {}, c2); fio([[352, .21, .01], [330, .15, .056], [310, .03, .046], [302, -.09, .036]], .06, .026); } else { fio([[350, .19, .02], [349, .11, .05], [347, .02, .032]], .046, .02, {}, c2); fio([[59, .1, .02], [63, -.03, .056], [66, -.2, .06]], .042, .02, { ponta: .3 }, c2); fio([[301, .1, .02], [297, -.03, .056], [294, -.2, .06]], .042, .02, { ponta: .3 }); }
    } else if (e === 'rabo' || e === 'coque' || e === 'trancas' || e === 'trancao') {
      const um = e === 'trancao', t = um || e === 'trancas'; M(volta(t ? [[0, .16], [12, .1], [26, .075], [40, .065], [54, .03], [66, -.02], [76, -.06], [88, -.03], [100, -.1], [116, -.15], [150, -.17], [180, -.165]] : [[0, .125], [16, .115], [30, .1], [44, .085], [58, .05], [70, -.045], [77, -.05], [86, .035], [97, .03], [106, -.08], [118, -.135], [145, -.16], [180, -.165]]), { rente: true, vol: (a, y) => .03 + .004 * Math.sin(a * G * 14) * suave(.2, .05, y) });
      if (e === 'rabo') {
        fio([[8, .19, .01], [22, .13, .05], [34, .03, .036]], .055, .022); fio([[350, .19, .01], [334, .14, .052], [322, .045, .036]], .06, .022, {}, c2); for (const s of [70, 290]) fio([[s, .06, .02], [s - 2, -.05, .034], [s + 1, -.17, .022]], .026, .014); fio([[352, .2, .01], [0, .14, .048], [10, .07, .034]], .045, .02);
        const R = pele(180, .12, .045), cordao = (X, Y, Z) => { const q = clamp((CY + .1 - Y) / .42, 0, 1); return Z > -.26 ? [O.cabeca, O.cabelo1, 1] : q < .5 ? [O.cabelo1, O.cabeca, Math.min(1, .25 + q * 1.5)] : [O.cabelo2, O.cabelo1, (q - .5) * 2]; };
        m.add(tor(.36, 7, 12), ap.corLaco || '#a8322d', { y: R[1], z: R[2], rx: .5, s: .042 }, O.cabeca);
        for (const [x, l, w] of [[-.034, .44, .056], [.036, .47, .056], [0, .55, .082]]) m.add(mecha([[x * .2, .11, -.19], [x * .5, .16, -.31], [x, .06, -.37], [x * 1.3, -.14, -.375], [x * .9, .12 - l, -.33]], w, .046, { seg: 9, barriga: .8 }), x > 0 ? c2 : c, {}, cordao);
      } else if (e === 'coque') {
        fio([[10, .19, .01], [28, .14, .05], [44, .04, .036]], .06, .022); fio([[350, .19, .01], [332, .15, .052], [316, .05, .036]], .062, .022, {}, c2); for (const s of [69, 291]) fio([[s, .06, .02], [s - 2, -.06, .036], [s + 2, -.19, .02]], .024, .013);
        if (!chapeu) { m.add(esf(16, 12), c, { y: .25, z: -.13, sx: .1, sy: .088, sz: .1 }, O.cabeca); m.add(tor(.3, 7, 14), ap.corLaco || '#a8322d', { y: .19, z: -.105, rx: 1.15, s: .078 }, O.cabeca); for (const [a0, co] of [[.3, c], [3.4, c2]]) m.add(mecha(Array.from({ length: 9 }, (_, k) => { const a = a0 + k * .5, e = -.35 + k * .16; return [Math.sin(a) * .1 * Math.cos(e), .25 + Math.sin(e) * .088, -.13 + Math.cos(a) * .1 * Math.cos(e)]; }), .022, .016, { ponta: .2, seg: 14, barriga: .6 }), co, {}, O.cabeca); }
      } else {
        for (const [s, a0] of [[1, 6], [-1, 354]]) { fio([[a0, .2, .01], [a0 + s * 16, .13, .046], [a0 + s * 34, .055, .036]], .058, .022, {}, s > 0 ? c2 : c); fio([[a0 + s * 40, .13, .02], [a0 + s * 54, .04, .046], [a0 + s * 64, -.045, .034]], .05, .02); }
        const ini = pele(84, -.075, .03), gr = um ? 1.75 : 1; if (um) { ini[0] -= .035; ini[2] += .05; } for (const s of um ? [1] : [-1, 1]) { const cai2 = (X, Y) => [O.tronco, O.cabeca, clamp((CY - .16 - Y) / .4, 0, .62)]; for (let i = 0; i < 9; i++) { const k = i / 8; m.add(ico(1), i % 2 ? c : c2, { x: s * (ini[0] - .012 * Math.sin(k * 3)), y: ini[1] - i * .052, z: ini[2] + .03 + k * .07, sx: (.056 - k * .016) * gr, sy: .044 * (um ? 1.2 : 1), sz: (.054 - k * .014) * gr, rz: s * (i % 2 ? .5 : -.5) }, cai2); } m.add(cil(1, 1, 8), ap.corLaco || '#a8322d', { x: s * ini[0], y: ini[1] - .47, z: ini[2] + .1, sx: .036 * gr, sy: .032, sz: .036 * gr }, cai2); m.add(mecha([[s * ini[0], ini[1] - .45, ini[2] + .1], [s * ini[0], ini[1] - .53, ini[2] + .105], [s * ini[0], ini[1] - .57, ini[2] + .1]], .036 * gr, .034 * gr, { barriga: .8 }), c, {}, cai2); }
      }
    } else if (e === 'cacheado') {
      const lim = (az) => { const q = Math.abs(az > 180 ? az - 360 : az); return q < 48 ? .1 : q < 70 ? lerp(.1, -.1, (q - 48) / 22) : -.13; }; M(volta([[0, .1], [30, .1], [48, .08], [62, -.03], [74, -.11], [100, -.13], [140, -.16], [180, -.16]]), { rente: true, vol: .05 });
      const n = lados(20) < 16 ? 34 : 54; for (let i = 0; i < n; i++) { const u = 1 - (i + .5) / n * 1.62, az = (i * 137.508) % 360, y = u * HY; if (y < lim(az) + .015 || (ln && y > linha(az) - .06)) continue; const p = pele(az, y, .045 + (i % 3) * .008); m.add(ico(1), i % 6 === 2 ? c2 : i % 2 ? c : tom(c, 1.1), { x: p[0], y: p[1], z: p[2], s: .062 + (i % 3) * .008, ry: i }, O.cabeca); }
      for (let i = 0; i < 9; i++) { const az = (i - 4) * 14, y = .115 - (Math.abs(i - 4) > 3 ? .05 : 0) - (i % 2) * .012; if (ln && y > linha(az) - .03) continue; const p = pele(az, y, .03); m.add(ico(1), i === 6 ? c2 : i % 2 ? c : tom(c, 1.1), { x: p[0], y: p[1], z: p[2], s: .05, ry: i }, O.cabeca); }
    } else if (e === 'social') {
      M(volta([[0, .13], [16, .125], [30, .13], [44, .1], [58, .075], [68, -.04], [76, -.055], [85, .03], [97, .03], [106, -.1], [116, -.085], [128, -.145], [142, -.12], [156, -.165], [168, -.135], [180, -.17]]), { rente: true, vol: (a, y) => .02 + .016 * suave(.06, .18, y) });
      if (!chapeu) { for (const [a0, a1, l, h, co] of [[322, 214, .056, .082, c], [340, 205, .062, .094, c], [0, 190, .064, .1, c2], [20, 172, .062, .09, c], [38, 150, .052, .074, c]]) { const A = pele(a0, .125, .004), B = pele(a0, .17, h), C = [(A[0] + pele(a1, .2, 0)[0]) * .35 + .02, HY + h * .62, .02], D = pele(a1, .16, .026); m.add(mecha([A, B, C, D], l, .034, { ponta: .35, seg: 9, barriga: .5 }), co, {}, O.cabeca); } } else fio([[338, .1, .02], [335, .07, .045], [325, .04, .03]], .05, .02);
    } else if (e === 'espetado') {
      M(volta([[0, .045], [8, .1], [17, .03], [27, .1], [37, .045], [47, .09], [58, .0], [66, .05], [74, -.085], [84, .03], [96, .03], [108, -.09], [118, -.03], [130, -.17], [141, -.08], [154, -.19], [167, -.1], [180, -.2]]), { vol: .034, sulco: .45 });
      if (!chapeu) for (const [n, y, y1, d, w] of [[7, .13, .2, .15, .07], [6, .195, .3, .17, .068], [3, .235, .36, .13, .062]]) for (let i = 0; i < n; i++) { const a = (i + (n === 6 ? .5 : .15)) / n * 360, fr = Math.cos(a * G), A = pele(a, y, -.01), k = n === 7 ? 1 : 1.05, B = pele(a, y, d * (fr > .5 ? .8 : 1)); m.add(mecha([A, [A[0] * .4 + B[0] * .6 * k, lerp(A[1], y1, .5), A[2] * .4 + B[2] * .6 - .01], [B[0] * 1.02, y1 + (i % 2) * .03, B[2] * 1.02 - .03]], w, .052, { barriga: .35 }), i % 4 === 1 ? c2 : c, {}, O.cabeca); }
      else fio([[350, .1, .02], [346, .06, .05], [340, .0, .034]], .05, .022, {}, c2);
    } else if (e === 'undercut') {
      M(volta([[0, .125], [22, .13], [38, .14], [52, .1], [64, .07], [73, -.03], [79, -.035], [86, .035], [97, .035], [105, -.07], [115, -.125], [140, -.15], [180, -.155]]), { vol: .013, rente: true, linhas: 8 }, tom(c, .8));
      if (!chapeu) M([[0, .06], [10, .0], [20, .055], [31, -.035], [42, .02], [55, -.06], [66, .1], [90, .13], [120, .125], [150, .1], [180, .085], [210, .1], [240, .125], [270, .13], [300, .13], [320, .12], [338, .1], [350, .035]], { vol: (a, y) => .036 + .022 * suave(.1, .22, y), giro: (a, t) => (a < 80 || a > 330 ? 16 * t * t : 0), sulco: .55 });
      fio([[350, .19, .03], [12, .13, .068], [38, .0, .04]], .06, .026, {}, c2); if (!chapeu) fio([[330, .19, .03], [340, .16, .075], [15, .1, .056]], .055, .026);
    } else if (e === 'moicano') {
      M(volta([[0, .125], [22, .13], [38, .14], [52, .1], [64, .07], [73, -.03], [79, -.035], [86, .035], [97, .035], [105, -.07], [115, -.125], [140, -.15], [180, -.155]]), { vol: .013, rente: true, linhas: 8 }, tom(c, .82));
      if (!chapeu) for (let i = 0; i < 8; i++) { const f = -52 + i * 23.5, q = f * G, a = [0, Math.cos(q) * HY * .93, -Math.sin(q) * HZ * .93], g = (f + 13) * G, h = .2 - Math.abs(i - 2.6) * .017; m.add(mecha([a, [0, Math.cos(g) * (HY + h * .55), -Math.sin(g) * (HZ + h * .55)], [0, Math.cos(g + .16) * (HY + h), -Math.sin(g + .16) * (HZ + h)]], .042, .09, { barriga: .3, fora: [0, 0, 0] }), i % 2 ? c2 : c, {}, O.cabeca); }
    }
  });
}

export const BARBAS = { nenhuma: 'Nenhuma', bigode: 'Bigode', cavanhaque: 'Cavanhaque', curta: 'Curta', cheia: 'Cheia', costeletas: 'Costeletas' };
export function barba(m, ap, O) {
  const b = ap.barba, c = ap.corBarba || ap.corCabelo; if (!b || b === 'nenhuma') return; const osso = O.cabeca;
  m.dentro({ y: CY }, () => {
    const espelho = (l) => [...l.slice(1).reverse().map((p) => [-p[0], ...p.slice(1)]), ...l], grande = b === 'cheia' || b === 'anao';
    if (b === 'curta' || grande) { // linha de cima passa por baixo da boca e sobe até a costeleta
      const f = b === 'curta' ? [-.232, -.236, -.232, -.222, -.205, -.17, -.12] : b === 'cheia' ? [-.34, -.3, -.325, -.28, -.25, -.19, -.13] : [-.53, -.47, -.45, -.38, -.31, -.21, -.14], cima = [-.166, -.164, -.142, -.1, -.066, -.02, .035], az = [0, 13, 27, 42, 56, 69, 80];
      manto(m, c, espelho(az.map((a, i) => [a, f[i], cima[i]])).concat([[86, .02, .05]]).toSpliced(0, 0, [-86, .02, .05]), { fecha: false, vol: b === 'curta' ? .016 : .032, sulco: .7, yq: grande ? -.19 : -.24, linhas: 9, esp: .05, osso, cai: (a, k, p) => { p[0] *= 1 - Math.min(.42, k * 1.1); p[2] += Math.min(.02, k * .1); } });
    }
    if (b === 'bigode' || grande) for (const s of [-1, 1]) m.add(mecha([pele(s * -2, -.102, .008), pele(s * 9, -.108, .02), pele(s * 20, b === 'bigode' ? -.116 : -.126, .014), pele(s * 29, b === 'bigode' ? -.1 : -.15, .012)], .02, .014, { barriga: .7, ponta: .1 }), c, {}, osso);
    if (b === 'cavanhaque') manto(m, c, [[-24, -.2, -.172], [-16, -.255, -.168], [-7, -.29, -.163], [0, -.31, -.163], [7, -.29, -.163], [16, -.255, -.168], [24, -.2, -.172]], { fecha: false, vol: .024, rente: true, yq: -.2, linhas: 7, esp: .04, osso, cai: (a, k, p) => { p[0] *= 1 - k * 2.2; } });
    if (b === 'costeletas') for (const s of [1, -1]) { const l = [[58, -.1, -.08], [64, -.135, -.04], [70, -.15, .06], [76, -.13, .07], [84, -.06, .05]]; manto(m, c, s > 0 ? l : l.map((p) => [-p[0], ...p.slice(1)]).reverse(), { fecha: false, vol: .02, rente: true, linhas: 7, yq: -.24, osso }); }
    if (b === 'anao') for (const s of [-1, 1]) m.add(cil(1, 1, 8), '#c99a3f', { x: s * .045, y: -.4, z: .152, sx: .03, sy: .036, sz: .03 }, osso);
  });
}
