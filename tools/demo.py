#!/usr/bin/env python3
"""Baut eine spielbare Browser-Demo aus dem www-Ordner einer Capacitor-App.
Aufruf: python3 tools/demo.py <app-id> <pfad/zum/www> "<Name>" <appstore-url|-> <play-url|->
Ergebnis: spielen/<app-id>/spiel/ (Spiel ohne native.js, config.js, cordova.js: offline, ohne Werbung, ohne Server)
          spielen/<app-id>/index.html (Rahmen mit Leiste, Store-Knöpfen und Hinweis nach 5 Minuten)"""
import sys, shutil, re, pathlib, html
aid, www, name, ios, android = sys.argv[1:6]
root = pathlib.Path(__file__).resolve().parent.parent
ziel = root/"spielen"/aid; spiel = ziel/"spiel"
if spiel.exists(): shutil.rmtree(spiel)
shutil.copytree(www, spiel, ignore=shutil.ignore_patterns("native.js","config.js","cordova*.js","*.map"))
idx = spiel/"index.html"; s = idx.read_text(encoding="utf-8")
s = re.sub(r'<script[^>]*src="[./]*(config|native|cordova)\.js"[^>]*>\s*</script>\s*', "", s)
idx.write_text(s, encoding="utf-8")
def knopf(url, txt): return f'<a class="st" href="{html.escape(url)}" target="_blank" rel="noopener">{txt}</a>' if url != "-" else ""
k = knopf(ios, "App Store") + knopf(android, "Google Play")
(ziel/"index.html").write_text(f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{html.escape(name)} im Browser spielen · NOUN Studio</title>
<meta name="description" content="Probier {html.escape(name)} von NOUN Studio direkt im Browser aus. Die ganze App gibt es kostenlos im Store.">
<link rel="canonical" href="https://nounstudio.de/spielen/{aid}/">
<meta property="og:image" content="https://nounstudio.de/shots/{aid}-1.webp">
<link rel="icon" href="/favicon-32.png">
<style>
html,body{{margin:0;height:100%;background:#111;font-family:system-ui,sans-serif;color:#fff}}
.bar{{position:fixed;top:0;left:0;right:0;height:46px;display:flex;align-items:center;gap:8px;padding:0 10px;background:#161616;border-bottom:1px solid #2a2a2a;z-index:2}}
.bar a{{color:#fff;text-decoration:none;font-size:14px}}
.bar .zur{{padding:6px 8px}} .bar .t{{flex:1;font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.st{{background:#fff;color:#111!important;border-radius:999px;padding:6px 12px;font-weight:700;font-size:13px!important;white-space:nowrap}}
iframe{{position:fixed;top:46px;left:0;width:100%;height:calc(100% - 46px);border:0;background:#000}}
.hin{{position:fixed;inset:0;background:rgba(0,0,0,.82);display:none;align-items:center;justify-content:center;z-index:3;padding:20px}}
.hin div{{background:#1d1d1d;border-radius:18px;padding:24px;max-width:340px;text-align:center}}
.hin h2{{margin:0 0 8px}} .hin p{{color:#ccc;line-height:1.45}} .hin .st{{display:inline-block;margin:6px 4px}}
.hin button{{margin-top:14px;background:none;border:1px solid #555;color:#ccc;border-radius:999px;padding:8px 16px;font-size:14px}}
</style></head><body>
<div class="bar"><a class="zur" href="/#app-{aid}" onclick="if(document.referrer.indexOf(location.host)>-1){{history.back();return false}}" aria-label="Zurück">←</a><span class="t">{html.escape(name)} · Demo</span>{k}</div>
<iframe src="spiel/index.html" title="{html.escape(name)}" allow="autoplay; fullscreen"></iframe>
<div class="hin" id="hin"><div><h2>Gefällt's dir?</h2><p>Das hier ist nur die Browser-Demo. Die ganze App mit allen Modi, Fortschritt und Ranglisten gibt es kostenlos im Store.</p>{k}<br><button onclick="document.getElementById('hin').style.display='none'">Weiterspielen</button></div></div>
<script>setTimeout(function(){{document.getElementById("hin").style.display="flex"}},300000);</script>
</body></html>''', encoding="utf-8")
print("fertig:", ziel)
