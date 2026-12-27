package com.lucas.advan;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/**
 * Atualização pelo próprio jogo: lê versao.json no site do jogo, baixa o APK da versão
 * nova e entrega ao instalador do Android. O Android só aceita um APK com a MESMA assinatura do jogo.
 * Também é o receptor das respostas do instalador e do aviso "já atualizou".
 */
public class Atualizador extends BroadcastReceiver {
    private static final String SITE = "https://advan-wiki.netlify.app/jogo/";
    private static final String ACAO = "com.lucas.advan.INSTALACAO";
    private static final String CANAL = "atualizacao";
    private static final int MAXIMO = 120 * 1024 * 1024;
    private static volatile boolean ocupado = false;

    /** recebe o andamento: tipo = disponivel | progresso | permissao | confirme | erro */
    interface Aviso { void chega(String tipo, String valor); }
    private static volatile Aviso aviso;
    static void ouvir(Aviso a) { aviso = a; }
    private static void diz(String tipo, String valor) { Aviso a = aviso; if (a != null) a.chega(tipo, valor); }

    private static HttpURLConnection abrir(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        c.setRequestProperty("Accept-Encoding", "identity"); // sem isso o tamanho (e o progresso) não vem
        if (c.getResponseCode() != 200) { int r = c.getResponseCode(); c.disconnect(); throw new IOException("resposta " + r); }
        return c;
    }

    @SuppressWarnings("deprecation")
    private static long codigo(PackageInfo p) { return Build.VERSION.SDK_INT >= 28 ? p.getLongVersionCode() : p.versionCode; }

    private static long meuCodigo(Context c) throws Exception { return codigo(c.getPackageManager().getPackageInfo(c.getPackageName(), 0)); }

    /** versão nova no site, ou null */
    private static String versaoNova(Context c) throws Exception {
        HttpURLConnection h = abrir(SITE + "versao.json?t=" + System.currentTimeMillis());
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        try (InputStream in = h.getInputStream()) {
            byte[] p = new byte[1024];
            for (int n; (n = in.read(p)) > 0 && b.size() < 8192; ) b.write(p, 0, n);
        } finally { h.disconnect(); }
        JSONObject j = new JSONObject(new String(b.toByteArray(), StandardCharsets.UTF_8));
        String nome = j.getString("versionName");
        return j.getLong("versionCode") > meuCodigo(c) && nome.matches("[0-9.]{1,16}") ? nome : null;
    }

    /** procura em silêncio: sem internet, simplesmente não avisa */
    static void procurar(Context ctx) {
        final Context c = ctx.getApplicationContext();
        new Thread(() -> {
            try { String v = versaoNova(c); if (v != null && !ocupado) diz("disponivel", v); } catch (Exception e) { /* sem internet */ }
        }).start();
    }

    /** o jogador já deixou o jogo instalar atualizações? (Android 8+) */
    static boolean podeInstalar(Context c) { return Build.VERSION.SDK_INT < 26 || c.getPackageManager().canRequestPackageInstalls(); }

    static Intent telaPermissao(Context c) {
        return new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + c.getPackageName()));
    }

    static void baixarEInstalar(Context ctx) {
        final Context c = ctx.getApplicationContext();
        synchronized (Atualizador.class) { if (ocupado) return; ocupado = true; }
        new Thread(() -> {
            File apk = new File(c.getCacheDir(), "atualizacao.apk");
            try {
                String v = versaoNova(c);
                if (v == null) throw new IOException("nenhuma versão nova");
                HttpURLConnection h = abrir(SITE + "Advan_" + v + ".apk");
                try (InputStream in = h.getInputStream(); OutputStream o = new FileOutputStream(apk)) {
                    int total = h.getContentLength(), lido = 0, ult = -1;
                    byte[] p = new byte[32768];
                    for (int n; (n = in.read(p)) > 0; ) {
                        o.write(p, 0, n);
                        lido += n;
                        if (lido > MAXIMO) throw new IOException("arquivo grande demais");
                        int pc = total > 0 ? Math.min(100, (int) (lido * 100L / total)) : 0;
                        if (pc != ult) { ult = pc; diz("progresso", String.valueOf(pc)); }
                    }
                    if (total > 0 && lido != total) throw new IOException("a internet caiu no meio");
                } finally { h.disconnect(); }
                PackageInfo i = c.getPackageManager().getPackageArchiveInfo(apk.getPath(), 0);
                if (i == null || !c.getPackageName().equals(i.packageName) || codigo(i) <= meuCodigo(c)) throw new IOException("arquivo inválido");
                instalar(c, apk);
            } catch (Exception e) {
                ocupado = false;
                diz("erro", "Não deu para baixar a atualização (" + e.getMessage() + "). Tente de novo mais tarde.");
            } finally {
                apk.delete();
            }
        }).start();
    }

    private static void instalar(Context c, File apk) throws IOException {
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        sp.setAppPackageName(c.getPackageName());
        sp.setSize(apk.length());
        // Android 12+: se o sistema deixar, atualiza sem a tela de confirmação
        if (Build.VERSION.SDK_INT >= 31) sp.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(sp);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (InputStream in = new FileInputStream(apk); OutputStream o = s.openWrite("jogo", 0, apk.length())) {
                byte[] p = new byte[32768];
                for (int n; (n = in.read(p)) > 0; ) o.write(p, 0, n);
                s.fsync(o);
            }
            Intent volta = new Intent(c, Atualizador.class).setAction(ACAO);
            // o sistema preenche a resposta neste Intent, por isso ele precisa ser mutável
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            diz("confirme", "");
            s.commit(PendingIntent.getBroadcast(c, id, volta, flags).getIntentSender());
        } catch (IOException | RuntimeException e) {
            try { pi.abandonSession(id); } catch (Exception x) { /* já acabou */ }
            throw e;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onReceive(Context c, Intent i) {
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(i.getAction())) { atualizou(c); return; }
        if (!ACAO.equals(i.getAction())) return;
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent tela = i.getParcelableExtra(Intent.EXTRA_INTENT);
            try {
                if (tela == null) throw new IllegalStateException();
                c.startActivity(tela.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            } catch (Exception e) { ocupado = false; diz("erro", "O Android não abriu a tela de instalar. Tente de novo."); }
            return;
        }
        ocupado = false;
        if (st == PackageInstaller.STATUS_SUCCESS) return;
        String m = st == PackageInstaller.STATUS_FAILURE_ABORTED ? "Atualização cancelada."
            : st == PackageInstaller.STATUS_FAILURE_STORAGE ? "Falta espaço no celular para atualizar."
            : st == PackageInstaller.STATUS_FAILURE_BLOCKED ? "O celular bloqueou a instalação."
            : "O Android não instalou a atualização (código " + st + ").";
        diz("erro", m);
    }

    /** a versão nova acabou de entrar: o Android fecha o jogo, então deixa um aviso para abrir de novo */
    @SuppressWarnings("deprecation")
    private static void atualizou(Context c) {
        try {
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            Notification.Builder b;
            if (Build.VERSION.SDK_INT >= 26) {
                nm.createNotificationChannel(new NotificationChannel(CANAL, "Atualizações do jogo", NotificationManager.IMPORTANCE_HIGH));
                b = new Notification.Builder(c, CANAL);
            } else b = new Notification.Builder(c);
            String v = c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionName;
            PendingIntent abrir = PendingIntent.getActivity(c, 1, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            nm.notify(8, b.setContentTitle("Advan " + v).setContentText("Atualizado! Toque para jogar.")
                .setSmallIcon(R.mipmap.ic_launcher).setContentIntent(abrir).setAutoCancel(true).build());
        } catch (Exception e) { /* sem permissão de notificação */ }
    }
}
