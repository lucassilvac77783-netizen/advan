"""Monta a wiki com poucos arquivos, para a página particular (limite de 512 arquivos). Uso: python3 ferramentas/wiki/pagina.py PASTA
As imagens vão como data: URI em imagens-N.json, umas 50 por arquivo; index.html carrega todas antes de abrir a wiki."""
import base64, json, pathlib, shutil, sys
W = pathlib.Path(__file__).resolve().parents[2] / 'wiki'; O = pathlib.Path(sys.argv[1]); (O / 'img').mkdir(parents=True, exist_ok=True)
fs = sorted(p for p in (W / 'img').rglob('*') if p.is_file()); N = -(-len(fs) // 50)
for i in range(N):
    l = [[str(p.relative_to(W)), f"data:image/{'jpeg' if p.suffix == '.jpg' else p.suffix[1:]};base64," + base64.b64encode(p.read_bytes()).decode()] for p in fs[i::N]]
    (O / f'imagens-{i + 1}.json').write_text('[\n' + ',\n'.join(map(json.dumps, l)) + '\n]')
for n in ('dados.js', 'wiki.js', 'wiki.css', 'img/capa.webp'): shutil.copy(W / n, O / n)
s = (W / 'index.html').read_text(encoding='utf8'); a = '<script src="wiki.js"></script>'; assert s.count(a) == 1
s = s.replace(a, '''<p id="carga" style="padding:40px;text-align:center" role="status">Abrindo a wiki…</p>
<script>{
// As imagens vêm em imagens-N.json. Aqui viram endereços locais, e todo HTML posto na página passa pela troca.
const N = %d, aviso = document.getElementById('carga'), url = {}; let prontos = 0;
const troca = (t) => String(t).replace(/img\\/[\\w.-]+\\.(?:webp|jpg|png)/g, (n) => url[n] || n);
const d = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML'); Object.defineProperty(Element.prototype, 'innerHTML', { ...d, set(v) { d.set.call(this, troca(v)); } });
const pega = async (i) => { for (let k = 0; k < 3; k++) try { const r = await fetch(`imagens-${i}.json`); if (!r.ok) throw new Error(r.status);
  for (const [n, u] of await r.json()) { const c = u.indexOf(','), b = atob(u.slice(c + 1)), m = new Uint8Array(b.length); for (let j = 0; j < b.length; j++) m[j] = b.charCodeAt(j); url[n] = URL.createObjectURL(new Blob([m], { type: u.slice(5, u.indexOf(';')) })); }
  aviso.textContent = `Abrindo a wiki: ${Math.round(++prontos / N * 100)}%%`; return; } catch { /* tenta de novo */ } };
Promise.all(Array.from({ length: N }, (_, i) => pega(i + 1))).then(() => { aviso.remove(); const s = document.createElement('script'); s.src = 'wiki.js'; document.body.append(s); });
}</script>''' % N)
(O / 'index.html').write_text(s, encoding='utf8'); print(len(fs), 'imagens em', N, 'arquivos')
