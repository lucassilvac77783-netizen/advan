package com.lucas.advan;

import android.app.Activity;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

/**
 * Advan: o jogo inteiro roda num WebView. Os arquivos saem de assets/www e são servidos num endereço
 * https fixo, para o jogo salvo (localStorage) ficar no mesmo lugar entre uma atualização e outra.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String INICIO = "https://" + HOST + "/index.html";
    private static final int ABRIR = 11, SALVAR = 12, PERMISSAO = 13, LIMITE = 8 * 1024 * 1024;
    private WebView web;
    private String paraSalvar;

    /** ponte que o jogo chama: window.AdvanAndroid (veja src/plataforma.js) */
    private final class Ponte {
        /** procura versão nova no site; a resposta chega em window.__advanAtualiza(tipo, valor) */
        @JavascriptInterface
        public void procurarAtualizacao() { Atualizador.procurar(MainActivity.this); }

        /** baixa e instala; na primeira vez abre antes a tela de permissão do Android */
        @JavascriptInterface
        public void atualizar() {
            runOnUiThread(() -> {
                if (Atualizador.podeInstalar(MainActivity.this)) { Atualizador.baixarEInstalar(MainActivity.this); return; }
                avisar("permissao", "");
                try { startActivityForResult(Atualizador.telaPermissao(MainActivity.this), PERMISSAO); }
                catch (Exception e) { avisar("erro", "Libere a instalação de apps pelo Advan nas configurações do celular"); }
            });
        }

        /** Exportar: o jogador escolhe onde guardar o arquivo */
        @JavascriptInterface
        public void salvarArquivo(String nome, String texto) {
            runOnUiThread(() -> {
                paraSalvar = texto;
                pedir(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE, nome), SALVAR);
            });
        }

        /** Trazer jogo salvo: a resposta chega em window.__advanArquivo(texto ou null) */
        @JavascriptInterface
        public void abrirArquivo() {
            // nem todo gerenciador marca o .json com o tipo certo: aceita qualquer arquivo
            runOnUiThread(() -> pedir(Intent.createChooser(new Intent(Intent.ACTION_GET_CONTENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), "Escolha o jogo salvo"), ABRIR));
        }

        @JavascriptInterface
        public void sair() { runOnUiThread(MainActivity.this::finish); }
    }

    @SuppressWarnings("deprecation")
    private void pedir(Intent i, int codigo) {
        try { startActivityForResult(i, codigo); }
        catch (Exception e) { if (codigo == ABRIR) entregar(null); dica("Este celular não abriu o seletor de arquivos"); }
    }

    private void js(String codigo) { runOnUiThread(() -> { if (web != null) web.evaluateJavascript(codigo, null); }); }
    private void avisar(String tipo, String valor) { js("window.__advanAtualiza&&__advanAtualiza(" + JSONObject.quote(tipo) + "," + JSONObject.quote(valor) + ")"); }
    private void entregar(String texto) { js("window.__advanArquivo&&__advanArquivo(" + (texto == null ? "null" : JSONObject.quote(texto)) + ")"); }
    private void dica(String t) { js("window.ADVAN&&ADVAN.ui.dica(" + JSONObject.quote(t) + ")"); }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int codigo, int resultado, Intent dados) {
        super.onActivityResult(codigo, resultado, dados);
        if (codigo == PERMISSAO) {
            if (Atualizador.podeInstalar(this)) Atualizador.baixarEInstalar(this);
            else avisar("erro", "Sem a permissão o jogo não consegue se atualizar");
            return;
        }
        if (codigo != ABRIR && codigo != SALVAR) return;
        final String texto = paraSalvar;
        paraSalvar = null;
        final Uri u = resultado == RESULT_OK && dados != null ? dados.getData() : null;
        if (u == null) { if (codigo == ABRIR) entregar(null); return; }
        // fora da linha principal: o arquivo pode estar na nuvem
        new Thread(() -> {
            try {
                if (codigo == SALVAR) {
                    if (texto == null) throw new IOException("sem texto");
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(texto.getBytes(StandardCharsets.UTF_8)); }
                    dica("Arquivo guardado");
                } else {
                    ByteArrayOutputStream b = new ByteArrayOutputStream();
                    try (InputStream in = getContentResolver().openInputStream(u)) {
                        byte[] p = new byte[16384];
                        for (int n; (n = in.read(p)) > 0; ) {
                            b.write(p, 0, n);
                            if (b.size() > LIMITE) throw new IOException("grande demais");
                        }
                    }
                    entregar(new String(b.toByteArray(), StandardCharsets.UTF_8));
                }
            } catch (Exception e) {
                if (codigo == ABRIR) entregar(null);
                dica(codigo == SALVAR ? "Não deu para guardar o arquivo" : "Não deu para ler esse arquivo");
            }
        }).start();
    }

    @Override
    protected void onCreate(Bundle salvo) {
        super.onCreate(salvo);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        Atualizador.ouvir(this::avisar);
        abrirJogo();
    }

    private void abrirJogo() {
        web = new WebView(this);
        web.addJavascriptInterface(new Ponte(), "AdvanAndroid");
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
        web.setBackgroundColor(Color.rgb(13, 30, 32));
        WebSettings cfg = web.getSettings();
        cfg.setJavaScriptEnabled(true);
        cfg.setDomStorageEnabled(true);
        cfg.setMediaPlaybackRequiresUserGesture(false);
        cfg.setAllowFileAccess(false);
        cfg.setAllowContentAccess(false);
        cfg.setSupportZoom(false);
        cfg.setBuiltInZoomControls(false);
        cfg.setTextZoom(100);
        // sem o modo escuro forçado do Android, que inverteria as cores
        if (Build.VERSION.SDK_INT >= 33) cfg.setAlgorithmicDarkeningAllowed(false);
        else if (Build.VERSION.SDK_INT >= 29) cfg.setForceDark(WebSettings.FORCE_DARK_OFF);
        if (Build.VERSION.SDK_INT >= 29) web.setForceDarkAllowed(false);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        web.setWebViewClient(new Cliente(getAssets()));
        setContentView(web);
        web.requestFocus();
        telaCheia();
        web.loadUrl(INICIO);
    }

    private void telaCheia() {
        Window janela = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            janela.setDecorFitsSystemWindows(false);
            WindowInsetsController c = janela.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            janela.getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean foco) {
        super.onWindowFocusChanged(foco);
        if (foco) telaCheia();
    }

    @Override
    protected void onPause() {
        // o jogo salva quando a página some; avisa antes de parar a página
        if (web != null) { web.evaluateJavascript("window.ADVAN&&ADVAN.grava&&ADVAN.grava()", null); web.onPause(); }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
        telaCheia();
    }

    @Override
    protected void onDestroy() {
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        // o jogo decide: fecha a janela aberta, abre o menu ou deixa sair (na tela de título)
        web.evaluateJavascript("!!(window.ADVAN&&ADVAN.voltar&&ADVAN.voltar())", r -> { if (!"true".equals(r)) finish(); });
    }

    /** Serve os arquivos de assets/www no endereço https fixo; links de fora abrem no navegador. */
    private final class Cliente extends WebViewClient {
        private final AssetManager assets;
        private final Map<String, String> tipos = new HashMap<>();

        Cliente(AssetManager assets) {
            this.assets = assets;
            tipos.put("html", "text/html");
            tipos.put("js", "text/javascript");
            tipos.put("css", "text/css");
            tipos.put("woff2", "font/woff2");
            tipos.put("jpg", "image/jpeg");
            tipos.put("png", "image/png");
            tipos.put("webp", "image/webp");
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String caminho = u.getPath();
            if (caminho == null || caminho.isEmpty() || caminho.equals("/")) caminho = "/index.html";
            if (caminho.contains("..")) return naoAchou();
            try {
                InputStream in = assets.open("www" + caminho);
                String ext = caminho.substring(caminho.lastIndexOf('.') + 1).toLowerCase();
                String tipo = tipos.containsKey(ext) ? tipos.get(ext) : "application/octet-stream";
                WebResourceResponse r = new WebResourceResponse(tipo, tipo.startsWith("text/") ? "utf-8" : null, in);
                Map<String, String> cab = new HashMap<>();
                cab.put("Cache-Control", "no-cache");
                r.setResponseHeaders(cab);
                return r;
            } catch (IOException e) {
                return naoAchou();
            }
        }

        private WebResourceResponse naoAchou() {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), null);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (HOST.equals(u.getHost())) return false;
            try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* sem navegador */ }
            return true;
        }

        /** o Android fechou a página por falta de memória: abre de novo, do último jogo salvo */
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail d) {
            if (view != web) return true;
            web = null;
            view.destroy();
            if (!isFinishing()) abrirJogo();
            return true;
        }
    }
}
