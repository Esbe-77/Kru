package app.kru;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import org.json.JSONException;
import org.json.JSONObject;

/** One window showing the app's own pages. Nothing is ever loaded from the internet. */
public class MainActivity extends Activity {
    private WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); Speech.get(this);
        web = new WebView(this); web.setBackgroundColor(Color.rgb(16, 21, 27)); web.setOverScrollMode(WebView.OVER_SCROLL_NEVER); web.setVerticalScrollBarEnabled(false);
        web.getSettings().setJavaScriptEnabled(true); web.getSettings().setDomStorageEnabled(true); web.getSettings().setTextZoom(100);
        web.setWebViewClient(new WebViewClient() { @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; } });
        web.addJavascriptInterface(new Phone(), "Phone");
        FrameLayout f = new FrameLayout(this); f.setBackgroundColor(Color.rgb(11, 15, 20)); f.addView(web);
        f.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) { Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()); v.setPadding(i.left, i.top, i.right, i.bottom); return WindowInsets.CONSUMED; }
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom()); return in.consumeSystemWindowInsets();
        });
        setContentView(f); web.loadUrl("file:///android_asset/index.html");
    }

    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    @Override public void onBackPressed() { web.evaluateJavascript("goBack()", r -> { if (!"true".equals(r)) moveTaskToBack(true); }); }

    private void awake(boolean on) { runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }); }

    /** What the pages can ask the phone to do. */
    public class Phone {
        @JavascriptInterface public void start(String plan, String options) {
            CoachService.plan = plan; CoachService.options = options; CoachService.state = ""; getSharedPreferences("kru", MODE_PRIVATE).edit().remove("end").apply();
            runOnUiThread(() -> {
                startForegroundService(new Intent(MainActivity.this, CoachService.class));
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
            });
            awake(true);
        }
        @JavascriptInterface public void cmd(String c) { CoachService s = CoachService.now; if (s != null) s.cmd(c); }
        @JavascriptInterface public String state() { String s = CoachService.state; return s.isEmpty() ? getSharedPreferences("kru", MODE_PRIVATE).getString("end", "") : s; }
        @JavascriptInterface public void clear() { CoachService.state = ""; getSharedPreferences("kru", MODE_PRIVATE).edit().remove("end").apply(); awake(false); }
        @JavascriptInterface public boolean mute() { return Speech.get(MainActivity.this).failed; }
        @JavascriptInterface public String voices() { return Speech.get(MainActivity.this).voices(); }
        @JavascriptInterface public void test(String s, String options) {
            try { JSONObject o = new JSONObject(options); Speech.get(MainActivity.this).setup(o.optDouble("rate", 1), o.optString("voice", "")); } catch (JSONException e) { /* keep what it had */ }
            Speech.get(MainActivity.this).say(s);
        }
    }
}
