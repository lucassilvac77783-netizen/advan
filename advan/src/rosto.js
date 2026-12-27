// Rosto desenhado em 2D (olhos, sobrancelha, boca, marcas) e colado na frente da cabeça.
import * as T from 'three';

export const EXPRESSOES = ['normal', 'pisca', 'feliz', 'dor'];
const LINHA = '#1d1420';
const mistura = (a, b, t) => { const x = new T.Color(a), y = new T.Color(b); return '#' + x.lerp(y, t).getHexString(); };

/** formato dos olhos: [largura, altura, caída do canto, peso do cílio, tamanho da íris] */
export const OLHOS = {
  vivo: [17, 21, 0, 4.2, 1], afiado: [19, 15, -4, 4.6, .92], sereno: [18, 15, 2.5, 4, .95], redondo: [17, 23, 1, 3.4, 1.12],
  felino: [20, 17, -5.5, 5, .95], cansado: [18, 13, 4, 4.4, .9], gentil: [18, 19, 3, 3.6, 1.05], firme: [18, 14, -2, 5.4, .86],
};
export const BOCAS = ['neutra', 'sorriso', 'torta', 'seria', 'gatinho', 'aberta'];
export const MARCAS = ['nenhuma', 'sardas', 'cicatriz', 'cicatriz2', 'pinta', 'corado', 'fuligem', 'pintura', 'curativo'];
export const SOBRANCELHAS = ['fina', 'grossa', 'reta', 'brava', 'triste'];

function olho(g, cxo, cyo, lado, ap, ex) {
  let [w, h, queda, peso, ir] = OLHOS[ap.olhos] || OLHOS.vivo; const m = lado, homem = ap.traco === 'h'; if (homem) { h *= .84; peso *= .84; ir *= .97; } if (ap.traco && ap.raca === 'elfo') { w *= 1.06; queda -= 2; } if (homem && ap.raca === 'anao') { h *= .92; w *= .94; }
  g.save(); g.translate(cxo, cyo); g.scale(m * 1.13, 1.13); g.lineCap = 'round'; g.lineJoin = 'round';
  const x0 = -w / 2, x1 = w / 2; // x1 = canto de fora
  if (ex === 'pisca' || ex === 'feliz' || ex === 'dor') {
    g.strokeStyle = LINHA; g.lineWidth = peso * .95; g.beginPath();
    if (ex === 'pisca') { g.moveTo(x0, 2); g.quadraticCurveTo(0, h * .42, x1 + 1, 2 + queda * .5); }
    else if (ex === 'feliz') { g.moveTo(x0, h * .22); g.quadraticCurveTo(0, -h * .46, x1 + 1, h * .22); }
    else { g.moveTo(x1, -h * .3); g.lineTo(x0 + 2, h * .06); g.lineTo(x1, h * .36); }
    g.stroke(); g.restore(); return;
  }
  const topo = () => { g.moveTo(x0, h * .1); g.bezierCurveTo(x0 + w * .12, -h * .56, x1 - w * .28, -h * .62, x1, -h * .12 + queda); };
  const forma = new Path2D(); forma.moveTo(x0, h * .1); forma.bezierCurveTo(x0 + w * .12, -h * .56, x1 - w * .28, -h * .62, x1, -h * .12 + queda); forma.bezierCurveTo(x1 - 1, h * .34, x1 - w * .3, h * .5, 0, h * .5); forma.bezierCurveTo(x0 + w * .2, h * .5, x0 + 1, h * .34, x0, h * .1);
  g.save(); g.clip(forma); g.fillStyle = ap.esclera || '#fdf8f2'; g.fillRect(-30, -30, 60, 60);
  const iw = w * .36 * ir, ih = h * .47 * ir, iy = h * .02, c = ap.corOlhos || '#5b7f4a';
  const gr = g.createLinearGradient(0, iy - ih, 0, iy + ih); gr.addColorStop(0, mistura(c, '#120a18', .72)); gr.addColorStop(.48, c); gr.addColorStop(1, mistura(c, '#ffffff', .5));
  g.fillStyle = gr; g.beginPath(); g.ellipse(-.6, iy, iw, ih, 0, 0, 7); g.fill(); g.lineWidth = 1.3; g.strokeStyle = mistura(c, '#120a18', .8); g.stroke();
  g.fillStyle = '#140c18'; g.beginPath(); if (ap.pupila === 'fenda') g.ellipse(-.6, iy, iw * .22, ih * .86, 0, 0, 7); else g.ellipse(-.6, iy - .5, iw * .42, ih * .46, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(30,16,40,.28)'; g.fillRect(-30, -h * .62, 60, h * .3); // sombra da pálpebra
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-iw * .42 * m - .4, iy - ih * .42, iw * .34, ih * .24, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(iw * .36 * m - .4, iy + ih * .46, iw * .17, ih * .12, 0, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = LINHA; g.lineWidth = peso; g.beginPath(); topo(); g.stroke();
  if (!homem || ap.cilios) { g.lineWidth = peso * .75; g.beginPath(); g.moveTo(x1 - .5, -h * .12 + queda); g.lineTo(x1 + 3.4, -h * .26 + queda); g.stroke(); } // cílio de fora
  if (ap.cilios) { g.lineWidth = 1.9; g.beginPath(); g.moveTo(x1 - 2.5, -h * .3 + queda * .6); g.lineTo(x1 + 2, -h * .5 + queda * .6); g.moveTo(x1 - 6, -h * .44); g.lineTo(x1 - 3, -h * .66); g.stroke(); }
  g.lineWidth = 1.3; g.strokeStyle = 'rgba(60,30,40,.65)'; g.beginPath(); g.moveTo(-w * .18, h * .52); g.quadraticCurveTo(w * .14, h * .56, x1 - 3, h * .36); g.stroke();
  g.strokeStyle = 'rgba(70,32,40,.45)'; g.beginPath(); g.moveTo(x0 + 3, -h * .56); g.quadraticCurveTo(w * .1, -h * .82, x1 - 1, -h * .46 + queda); g.stroke();
  g.restore();
}
function sobrancelha(g, x, y, m, ap, ex) {
  const t = ap.sobrancelha || 'fina', inc = { fina: 0, grossa: 0, reta: 1.5, brava: -5, triste: 5 }[t] ?? 0, d = ex === 'dor' ? -5 : ex === 'feliz' ? 1.5 : 0;
  g.save(); g.translate(x, y + (ex === 'feliz' ? -2.5 : 0)); g.scale(m, 1); g.strokeStyle = mistura(ap.corCabelo || '#4a2f25', '#1d1420', .35); g.lineCap = 'round'; g.lineWidth = (t === 'grossa' || t === 'brava' ? 5 : 3) + (ap.traco === 'h' ? ({ anao: 2.6, elfo: .1 }[ap.raca] ?? 1.1) : 0);
  g.beginPath(); g.moveTo(-8.5, -(inc + d) * .6 + 1.5); g.quadraticCurveTo(1, t === 'reta' ? -1.5 : -4.5, 10, (inc + d) * .5 + 1); g.stroke(); g.restore();
}
function boca(g, ap, ex) {
  const x = 50, y = 82.5; g.strokeStyle = '#5a2430'; g.lineWidth = 2.3; g.lineCap = 'round'; g.beginPath();
  if (ex === 'feliz' || (ap.boca === 'aberta' && ex !== 'dor')) { g.moveTo(x - 7, y - 2.5); g.quadraticCurveTo(x, y - .5, x + 7, y - 2.5); g.quadraticCurveTo(x + 5, y + 6.5, x, y + 6.5); g.quadraticCurveTo(x - 5, y + 6.5, x - 7, y - 2.5); g.fillStyle = '#7c2634'; g.fill(); g.save(); g.clip(); g.fillStyle = '#e88a86'; g.beginPath(); g.ellipse(x, y + 7, 4.4, 3.4, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 8, y - 4, 16, 3.6); g.restore(); g.stroke(); return; }
  if (ex === 'dor') { g.moveTo(x - 6, y + 2); g.lineTo(x - 2.5, y - 1.5); g.lineTo(x + 1, y + 1.5); g.lineTo(x + 5.5, y - 1.5); g.stroke(); return; }
  switch (ap.boca) {
    case 'sorriso': g.moveTo(x - 6.5, y - 1.5); g.quadraticCurveTo(x, y + 4.5, x + 6.5, y - 1.5); break;
    case 'torta': g.moveTo(x - 5, y + 1); g.quadraticCurveTo(x + 1, y + 2.4, x + 6.5, y - 2.6); break;
    case 'seria': g.moveTo(x - 5.5, y + 1); g.quadraticCurveTo(x, y - 1.8, x + 5.5, y + 1); break;
    case 'gatinho': g.moveTo(x - 6, y - 1.5); g.quadraticCurveTo(x - 3, y + 2.6, x, y - .6); g.quadraticCurveTo(x + 3, y + 2.6, x + 6, y - 1.5); break;
    default: g.moveTo(x - 4.5, y); g.quadraticCurveTo(x, y + 1.6, x + 4.5, y);
  }
  g.stroke();
}
function marca(g, ap) {
  const m = ap.marca; if (!m || m === 'nenhuma') return; const esc = mistura(ap.pele, '#7a2f2a', .45); g.lineCap = 'round';
  if (m === 'sardas') { g.fillStyle = mistura(ap.pele, '#8a3f20', .5); for (const [x, y] of [[24, 72], [28, 75], [33, 72], [29, 70], [67, 72], [72, 75], [76, 72], [71, 70], [48, 71], [53, 72]]) { g.beginPath(); g.arc(x, y, 1.15, 0, 7); g.fill(); } }
  if (m === 'cicatriz') { g.strokeStyle = esc; g.lineWidth = 2.4; g.beginPath(); g.moveTo(75, 32); g.quadraticCurveTo(69, 56, 72, 78); g.stroke(); }
  if (m === 'cicatriz2') { g.strokeStyle = esc; g.lineWidth = 2.2; g.beginPath(); g.moveTo(20, 73); g.lineTo(36, 79); g.moveTo(25, 78); g.lineTo(28, 71.5); g.moveTo(30.5, 80); g.lineTo(33, 73.5); g.stroke(); }
  if (m === 'pinta') { g.fillStyle = '#4a2320'; g.beginPath(); g.arc(63, 77, 1.5, 0, 7); g.fill(); }
  if (m === 'corado') { g.fillStyle = 'rgba(226,92,92,.34)'; for (const x of [25, 75]) { g.beginPath(); g.ellipse(x, 73, 8, 4.4, 0, 0, 7); g.fill(); } }
  if (m === 'fuligem') { g.fillStyle = 'rgba(40,32,40,.4)'; g.beginPath(); g.ellipse(72, 74, 8, 4, -.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(45, 69, 5, 2, .2, 0, 7); g.fill(); }
  if (m === 'pintura') { g.strokeStyle = ap.corMana || '#c8452f'; g.lineWidth = 3.2; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(50 + s * 18, 71); g.lineTo(50 + s * 31, 69); g.moveTo(50 + s * 18, 76); g.lineTo(50 + s * 29, 75); } g.stroke(); }
  if (m === 'curativo') { g.save(); g.translate(50, 69); g.rotate(-.08); g.fillStyle = '#eccfa4'; g.strokeStyle = 'rgba(90,50,40,.7)'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(-9, -3, 18, 6, 3); g.fill(); g.stroke(); g.restore(); }
}
/** desenha as 4 expressões lado a lado numa textura só */
export function texturaRosto(ap, n = 256, tex = null) {
  const c = tex ? tex.image : document.createElement('canvas'); if (!tex) { c.width = n * 4; c.height = n; }
  const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); const sx = ap.lagarto ? 26 : 20.5;
  EXPRESSOES.forEach((ex, i) => {
    g.save(); g.translate(i * c.height, 0); g.scale(c.height / 100, c.height / 100); g.beginPath(); g.rect(0, 0, 100, 100); g.clip();
    const yo = ap.lagarto ? 50 : 59;
    if (!ap.lagarto && ap.traco !== 'h') { g.fillStyle = 'rgba(214,84,84,.16)'; for (const x of [24, 76]) { g.beginPath(); g.ellipse(x, 73.5, 7, 3.6, 0, 0, 7); g.fill(); } }
    marca(g, ap);
    if (ap.especie !== 'camaleao') { olho(g, 50 - sx, yo, -1, ap, ex); olho(g, 50 + sx, yo, 1, ap, ex); }
    if (!ap.lagarto) {
      const ys = yo - (ap.traco === 'h' ? 14.6 : 17); sobrancelha(g, 50 - sx, ys, -1, ap, ex); sobrancelha(g, 50 + sx, ys, 1, ap, ex);
      if (!ap.narigao) { g.strokeStyle = mistura(ap.pele, '#6a2c30', .6); g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(50.5, 70.5); g.lineTo(48.4, 73.2); g.lineTo(50.6, 73.8); g.stroke(); }
      boca(g, ap, ex);
    }
    g.restore();
  });
  if (tex) { tex.needsUpdate = true; return tex; }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.repeat.set(.25, 1); t.anisotropy = 4; return t;
}
