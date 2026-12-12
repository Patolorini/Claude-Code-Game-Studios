# PROTOTYPE - NOT FOR PRODUCTION
# Writes index.html of the tutorial video: python3 build_index.py   (then: npx hyperframes check, render)
# The picture is a real recording of a new player's first minutes (assets/gameplay.mp4, made by tests/r115/gameplay139.t.js and cut with ffmpeg); this adds a caption bar.
import json
TOTAL = 34.5
# (start, end, step number or None, text), in seconds of the final video
caps = [
  (0.2, 3.0, None, "Tocca Gioca: un volo sulla città e sei in fabbrica"),
  (3.2, 5.0, None, "Zoom: rotella del mouse o pizzico"),
  (5.2, 8.3, 1, "Tocca gli scaffali: barre e pezzi finiti stanno qui"),
  (8.3, 9.65, 2, "Negozio: compra la macchina"),
  (9.7, 11.8, 3, "Piazzala dove vuoi nel capannone"),
  (11.9, 14.3, 4, "La prima volta una guida rapida spiega il minigioco"),
  (14.5, 18.6, 4, "Tocca i bulloni nell'ordine 1, 2, 3 e stringili"),
  (18.8, 21.1, 5, "Più sei veloce, più la macchina rende"),
  (21.3, 24.9, 5, "Configurazione: ferma l'ago nella zona verde"),
  (25.0, 27.9, 6, "La macchina è accesa: un operatore si siede da solo"),
  (28.0, 33.0, 6, "Tempo più veloce: i pezzi si vendono e arrivano le monete"),
  (33.1, 34.5, None, "Buon lavoro!"),
]
css = """
:root { --ground:#141a2e; --ink:#fff7e0; --gold:#f2c230; --font-display:'Montserrat', sans-serif; }
* { margin:0; padding:0; box-sizing:border-box; }
html, body { margin:0; width:1280px; height:720px; overflow:hidden; background:var(--ground); }
#root { position:absolute; left:0; top:0; width:1280px; height:720px; background:var(--ground); font-family:var(--font-display); color:var(--ink); }
#game { position:absolute; left:84px; top:0; width:1112px; height:626px; object-fit:cover; }
#band { position:absolute; left:0; top:626px; width:1280px; height:94px; background:linear-gradient(180deg, #1c2442 0%, #141a2e 100%); border-top:4px solid var(--gold); }
.cap { position:absolute; left:48px; right:48px; top:626px; height:94px; display:flex; align-items:center; justify-content:center; gap:20px; font-weight:700; font-size:35px; line-height:1.2; text-align:center; }
.cap .n { flex:none; width:56px; height:56px; border-radius:50%; background:var(--gold); color:#2b2410; font-weight:900; font-size:34px; display:flex; align-items:center; justify-content:center; }
"""
html = ['<!doctype html>\n<html lang="it">\n<head>\n<meta charset="UTF-8" />\n<meta name="viewport" content="width=1280, height=720" />\n<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>\n<style>' + css + '</style>\n</head>\n<body>\n<div id="root" data-composition-id="main" data-start="0" data-duration="%s" data-width="1280" data-height="720">' % TOTAL]
html.append('<video id="game" class="clip" data-start="0" data-duration="%s" data-track-index="0" src="assets/gameplay.mp4" muted playsinline></video>' % TOTAL)
html.append('<div id="band"></div>')
for i, (a, b, n, t) in enumerate(caps):
    badge = '<div class="n">%d</div>' % n if n else ''
    html.append('<div id="c%d" class="clip cap" data-start="%s" data-duration="%s" data-track-index="2">%s<div class="t">%s</div></div>' % (i, a, round(b - a, 2), badge, t))
html.append('</div>\n<script>\nconst tl = gsap.timeline({ paused: true });')
js = []
for i, (a, b, n, t) in enumerate(caps):
    js.append('tl.fromTo("#c%d .t", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, %s);' % (i, a))
    if n: js.append('tl.fromTo("#c%d .n", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, %s);' % (i, a))
html.append('\n'.join(js))
html.append('window.__timelines["main"] = tl;\ntl.seek(0);\n</script>\n</body>\n</html>\n')
open('index.html', 'w').write('\n'.join(html)); print('ok', len(caps), 'captions, total', TOTAL, 's')
