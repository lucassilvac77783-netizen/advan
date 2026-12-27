// Diferenças entre navegador, Android e Windows: abrir e guardar arquivos.
const A = window.AdvanAndroid, W = window.AdvanPC;
export const plataforma = {
  tipo: A ? 'android' : W ? 'windows' : 'web',
  async guardar(nome, txt) { try { if (A) { A.salvarArquivo(nome, txt); return true; } if (W) return await W.salvar(nome, txt); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true; } catch { return false; } },
  abrir() { return new Promise((ok) => { if (A) { window.__advanArquivo = (t) => { window.__advanArquivo = null; ok(t || null); }; A.abrirArquivo(); return; } const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json,text/plain'; i.onchange = async () => ok(i.files[0] ? await i.files[0].text() : null); i.oncancel = () => ok(null); i.click(); }); },
  sair() { if (A) A.sair(); else if (W) W.sair(); },
  /* atualização: tipo = disponivel | progresso | permissao | confirme | erro */
  nova: null, estado: '', ouvintes: new Set(),
  _chega(tipo, valor) { if (tipo === 'disponivel') { if (!/^[0-9.]{1,16}$/.test(valor) || this.estado === 'baixando') return; this.nova = valor; this.estado = ''; } else if (tipo === 'progresso') { this.estado = 'baixando'; this.pc = +valor || 0; } else if (tipo === 'permissao') this.estado = 'permissao'; else if (tipo === 'confirme') this.estado = 'instalando'; else if (tipo === 'erro') { this.estado = 'erro'; this.erro = valor; } for (const f of this.ouvintes) f(tipo); },
  vigiar() { window.__advanAtualiza = (t, v) => this._chega(t, String(v ?? '')); if (W) W.aoAvisar(window.__advanAtualiza); if (!A && !W) return; const f = () => (A || W).procurarAtualizacao(); setTimeout(f, 1500); setInterval(f, 30 * 60e3); },
  atualizar() { if (!this.nova || ['baixando', 'instalando'].includes(this.estado)) return; this.pc = 0; this._chega('progresso', '0'); (A || W).atualizar(); },
  textoAtual() { const e = this.estado; return e === 'baixando' ? `Baixando, ${this.pc}%` : e === 'instalando' ? 'Instalando' : e === 'permissao' ? 'Libere a instalação e volte ao jogo' : e === 'erro' ? 'Tentar atualizar de novo' : `Atualizar para a versão ${this.nova}`; },
};
