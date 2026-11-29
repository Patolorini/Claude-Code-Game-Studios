# PROTOTYPE - NOT FOR PRODUCTION
# The tutorial video, from a recording of a new player on an Android phone (tests/r115/gameplay141.t.js writes the .webm and marks.json):
#   python3 build_video.py <recording.webm> <marks.json>      cuts assets/gameplay.mp4 with ffmpeg and writes index.html (a phone frame and a caption bar)
#   then: npx hyperframes check; npx hyperframes render -o out.mp4; compress to ../assets/tutorial.mp4
import json, subprocess, sys
V, M = sys.argv[1], sys.argv[2]
m = {k: t for t, k in json.load(open(M))}
# (from mark, to mark, offset a, offset b, speed): the recording's seconds that make each part of the video
parts = [('title', 'play', -1.6, 0, 1.0), ('play', 'store', 0, 0, 1.0), ('store', 'placed', 0, 0, 1.0), ('placed', 'bolts', 0, 0, 1.0), ('bolts', 'built', 0, 0, 1.0), ('built', 'end', 0, 0, 1.0)]
TARGET = 35.0
def total(sp6):
    return sum((m[b] + ob - (m[a] + oa)) / (sp6 if i == 5 else sp) for i, (a, b, oa, ob, sp) in enumerate(parts))
sp6 = 1.0
while total(sp6) > TARGET and sp6 < 1.8: sp6 += 0.05
segs, t = [], 0.0
for i, (a, b, oa, ob, sp) in enumerate(parts):
    sp = sp6 if i == 5 else sp; s0, s1 = m[a] + oa, m[b] + ob; d = (s1 - s0) / sp; segs.append((round(t, 3), round(t + d, 3), s0, s1, sp)); t += d
TOTAL = round(t, 1)
fc = ';'.join(f"[0:v]trim=start={s0}:end={s1},setpts=(PTS-STARTPTS)/{sp}[v{i}]" for i, (_, _, s0, s1, sp) in enumerate(segs)) + ';' + ''.join(f'[v{i}]' for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0,fps=30,format=yuv420p[out]"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', V, '-filter_complex', fc, '-map', '[out]', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-movflags', '+faststart', 'assets/gameplay.mp4'], check=True)
def fx(s): # a time of the recording -> a time of the video
    for st, en, a, b, sp in segs:
        if a - 1e-6 <= s <= b + 1e-6: return round(st + (s - a) / sp, 2)
    return None
# captions: (from mark, offset, to mark, offset, step number or None, text)
caps = [
  ('title', -1.5, 'play', -0.1, None, "Tocca Gioca: un volo sulla città e sei in fabbrica"),
  ('play', 0.1, 'zoomed', 0.0, None, "Zoom: pizzica con due dita"),
  ('zoomed', 0.15, 'store', -0.1, 1, "Tocca gli scaffali: barre e pezzi finiti stanno qui"),
  ('store', 0.3, 'buy', -0.05, 2, "Apri il Negozio e compra la prima macchina"),
  ('buy', 0.1, 'placed', -0.05, 3, "Piazzala dove vuoi nel capannone"),
  ('placed', 0.15, 'bolts', -0.1, 4, "La prima volta una guida rapida spiega il minigioco"),
  ('bolts', 0.1, 'bolts done', 0.0, 4, "Tocca i bulloni nell'ordine 1, 2, 3 e stringili"),
  ('bolts done', 0.1, 'gauges', -0.1, 5, "Più sei veloce, più la macchina rende"),
  ('gauges', 0.1, 'gauges done', 0.0, 5, "Configurazione: tocca quando l'ago è nel verde"),
  ('gauges done', 0.1, 'speed x3', 0.0, 6, "La macchina è accesa: un operatore si siede da solo"),
  ('speed x3', 0.1, 'selling', -0.1, 6, "Tempo più veloce: i pezzi si vendono e arrivano le monete"),
  ('selling', 0.1, 'end', 0.0, None, "Buon lavoro!"),
]
C = []
for a, oa, b, ob, n, t_ in caps:
    x0, x1 = fx(m[a] + oa), fx(m[b] + ob)
    if x0 is None or x1 is None or x1 - x0 < 0.6: print('skipped caption', t_, x0, x1); continue
    C.append((x0, x1, n, t_))
css = """
:root { --ground:#0d1222; --ink:#fff7e0; --gold:#f2c230; --font-display:'Montserrat', sans-serif; }
* { margin:0; padding:0; box-sizing:border-box; }
html, body { margin:0; width:1280px; height:720px; overflow:hidden; background:var(--ground); }
#root { position:absolute; left:0; top:0; width:1280px; height:720px; background:radial-gradient(ellipse at 50% 30%, #1d2646 0%, #0d1222 75%); font-family:var(--font-display); color:var(--ink); }
#phone { position:absolute; left:40px; top:20px; width:1200px; height:556px; border-radius:44px; background:#04060c; border:3px solid #2c3658; box-shadow:0 14px 50px rgba(0,0,0,0.6); }
#screen { position:absolute; left:12px; top:12px; width:1176px; height:530px; border-radius:30px; overflow:hidden; background:#000; }
#game { position:absolute; left:0; top:0; width:1176px; height:530px; object-fit:cover; }
.cap { position:absolute; left:60px; right:60px; top:592px; height:112px; display:flex; align-items:center; justify-content:center; gap:20px; font-weight:700; font-size:37px; line-height:1.2; text-align:center; }
.cap .n { flex:none; width:58px; height:58px; border-radius:50%; background:var(--gold); color:#2b2410; font-weight:900; font-size:35px; display:flex; align-items:center; justify-content:center; }
"""
h = ['<!doctype html>\n<html lang="it">\n<head>\n<meta charset="UTF-8" />\n<meta name="viewport" content="width=1280, height=720" />\n<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>\n<style>' + css + '</style>\n</head>\n<body>\n<div id="root" data-composition-id="main" data-start="0" data-duration="%s" data-width="1280" data-height="720">' % TOTAL]
h.append('<div id="phone"><div id="screen"><video id="game" class="clip" data-start="0" data-duration="%s" data-track-index="0" src="assets/gameplay.mp4" muted playsinline></video></div></div>' % TOTAL)
for i, (a, b, n, t_) in enumerate(C):
    badge = '<div class="n">%d</div>' % n if n else ''
    h.append('<div id="c%d" class="clip cap" data-start="%s" data-duration="%s" data-track-index="2">%s<div class="t">%s</div></div>' % (i, a, round(b - a, 2), badge, t_))
h.append('</div>\n<script>\nconst tl = gsap.timeline({ paused: true });')
h.append('\n'.join(('tl.fromTo("#c%d .t", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, %s);' % (i, a)) + (('\ntl.fromTo("#c%d .n", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: "back.out(2)" }, %s);' % (i, a)) if n else '') for i, (a, b, n, t_) in enumerate(C)))
h.append('window.__timelines["main"] = tl;\ntl.seek(0);\n</script>\n</body>\n</html>\n')
open('index.html', 'w').write('\n'.join(h)); json.dump({'segments': segs, 'total': TOTAL, 'captions': C}, open('gameplay_cut.json', 'w'))
print('ok total', TOTAL, 's, speed of the last part', round(sp6, 2), ', captions', len(C))
