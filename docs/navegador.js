// O que só o navegador precisa, por cima do jogo publicado: tela cheia, celular deitado e não perder o jogo ao fechar a aba.
(() => {
  const R = document.documentElement, toque = matchMedia('(pointer: coarse)').matches, cheia = () => document.fullscreenElement || document.webkitFullscreenElement, pede = R.requestFullscreen || R.webkitRequestFullscreen, app = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
  const entra = async () => { try { await pede.call(R); await navigator.keyboard?.lock?.(['Escape', 'KeyW']); if (toque) await screen.orientation?.lock?.('landscape'); } catch { /* sem tela cheia ou sem travar o lado: joga assim mesmo */ } };
  const h = (t) => { const d = document.createElement('div'); d.innerHTML = t; document.body.append(d.firstChild); return document.body.lastChild; };
  // celular em pé
  const vira = h('<div id="vira"><b>Vire o celular de lado</b><p>Se a tela não virar, desligue o bloqueio de rotação.</p></div>'); if (pede && !app) { const b = document.createElement('button'); b.textContent = 'Abrir em tela cheia'; b.onclick = entra; vira.append(b); }
  // tela cheia: um botão na tela inicial
  if (pede && !app) { const b = h('<button id="cheia">Tela cheia</button>'); b.onclick = () => (cheia() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : entra()); setInterval(() => { b.hidden = !window.ADVAN?.noTitulo || !!cheia(); }, 300); b.hidden = true; }
  // a wiki, quando mora no mesmo site: só na tela inicial
  const w = document.getElementById('wiki'); if (w) setInterval(() => { w.hidden = !window.ADVAN?.noTitulo; }, 300);
  // atalhos do navegador que caem em cima das teclas do jogo
  addEventListener('keydown', (e) => { if (window.ADVAN?.jogando && (e.ctrlKey || e.metaKey) && /^(Key[ASDEFGHJKMPQRI]|Digit\d)$/.test(e.code) && !/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); }, true);
  document.getElementById('tela').addEventListener('contextmenu', (e) => e.preventDefault());
  // fechar a aba no meio do jogo pergunta antes; quando é o próprio jogo que recarrega, vem logo depois de um toque num botão dele
  let toquei = 0; addEventListener('click', (e) => { if (e.target.closest?.('button')) toquei = Date.now(); }, true); addEventListener('beforeunload', (e) => { if (window.ADVAN?.jogando && Date.now() - toquei > 1500) { e.preventDefault(); e.returnValue = ''; } });
  // pede ao navegador para não apagar o jogo salvo quando faltar espaço
  addEventListener('pointerup', () => navigator.storage?.persist?.().catch(() => {}), { once: true });
})();
