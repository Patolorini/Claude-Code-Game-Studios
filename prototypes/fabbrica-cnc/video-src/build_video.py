# PROTOTYPE - NOT FOR PRODUCTION
# The tutorial video, from a recording of a new player on an Android phone (tests/r115/gameplay141.t.js writes the .webm and marks.json):
#   python3 build_video.py <recording.webm> <marks.json>      cuts assets/gameplay.mp4 with ffmpeg and writes index.html (a phone frame and a caption bar)
#   then: npx hyperframes check; npx hyperframes render -o out.mp4; compress to ../assets/tutorial.mp4
import json, subprocess, sys
V, M = sys.argv[1], sys.argv[2]
m = {k: t for t, k in json.load(open(M))}
# (from mark, to mark, offset a, offset b, speed, hold): the recording's seconds that make each part of the video, slowed down, each key moment held as a still frame for 'hold' seconds (about 100 s: the basics, explained step by step)
parts = [('title', 'play', -1.6, 0, 0.9, 1.0), ('play', 'store', 0, 0, 0.9, 2.5), ('store', 'store done', 0, 0, 0.45, 1.5), ('store done', 'placed', 0, 0, 0.6, 2.5), ('placed', 'placed', 0, 1.6, 0.6, 1.5), ('built', 'selling', -0.2, 0, 1.1, 1.0),
         ('selling', 'office done', 0, 0, 0.75, 1.5), ('office done', 'recipes', 0, 0, 0.8, 0), ('recipes', 'recipes done', 0, 0, 0.75, 1.5), ('recipes done', 'schema', 0, 0, 0.8, 0), ('schema', 'schema done', 0, 0, 0.7, 1.5), ('schema done', 'end', 0, 0, 0.75, 3.0)]
segs, t = [], 0.0
for i, (a, b, oa, ob, sp, hold) in enumerate(parts):
    s0, s1 = m[a] + oa, m[b] + ob; d = (s1 - s0) / sp + hold; segs.append((round(t, 3), round(t + d, 3), s0, s1, sp, hold)); t += d
TOTAL = round(t, 1)
fc = ';'.join(f"[0:v]trim=start={s0}:end={s1},setpts=(PTS-STARTPTS)/{sp}" + (f",tpad=stop_mode=clone:stop_duration={hold}" if hold else '') + f"[v{i}]" for i, (_, _, s0, s1, sp, hold) in enumerate(segs)) + ';' + ''.join(f'[v{i}]' for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=0,fps=30,format=yuv420p[out]"
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', V, '-filter_complex', fc, '-map', '[out]', '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-movflags', '+faststart', 'assets/gameplay.mp4'], check=True)
def fx(s, end=False): # a time of the recording -> a time of the video; the end of a caption that stops where a part stops also covers that part's still frame
    for st, en, a, b, sp, hold in segs:
        if a - 1e-6 <= s <= b + 1e-6: return round(st + (s - a) / sp + (hold if end and s >= b - 0.15 else 0), 2)
    return None
# captions: (from mark, offset, to mark, offset, step number or None, text); the words are for a child
caps = [
  ('title', -1.5, 'play', -0.1, None, "Benvenuto! Tocca GIOCA per entrare nella tua fabbrica"),
  ('play', 0.1, 'store', -0.1, None, "Pizzica lo schermo con due dita per avvicinarti. Questo è il tuo capannone: qui si lavora"),
  ('store', 0.1, 'store done', 0.0, 1, "Il MAGAZZINO è lo scaffale: qui stanno le barre di ferro e i pezzi finiti"),
  ('store done', 0.1, 'buy', 0.5, 2, "Apri il NEGOZIO: qui compri le macchine con le monete"),
  ('buy', 0.55, 'placed', -0.05, 2, "Scegli una macchina e appoggiala dove vuoi nel capannone"),
  ('placed', 0.1, 'placed', 1.6, None, "Poi si monta con un piccolo gioco: la guida ti spiega come si fa"),
  ('built', 0.1, 'selling', 0.0, None, "Un operaio si siede alla macchina e lavora da solo: i pezzi venduti portano monete!"),
  ('selling', 0.2, 'office', 3.3, 3, "L'UFFICIO ACQUISTI: qui compri il ferro (le barre) che serve per lavorare"),
  ('office', 3.4, 'office done', -0.2, 3, "Scegli il fornitore, premi + per le barre che vuoi, poi premi Ordina: arriva un camion"),
  ('office done', 0.1, 'recipes', 4.7, 4, "Il RICETTARIO dice quali macchine usare, e in che ordine, per fare un pezzo"),
  ('recipes', 4.8, 'recipes done', -0.2, 4, "Premi Avvia: nasce una LINEA e la fabbrica comincia a fare il pezzo"),
  ('recipes done', 0.1, 'schema done', -0.1, 5, "Lo SCHEMA è la mappa della fabbrica: magazzino, macchine e linea che sta lavorando"),
  ('schema done', 0.1, 'end', -2.5, 6, "La SQUADRA: l'operatore usa la macchina, il magazziniere porta barre e pezzi"),
  ('end', -2.4, 'end', 0.0, None, "Ora tocca a te: costruisci, produci e fai crescere la fabbrica. Buon lavoro!"),
]
C = []
for a, oa, b, ob, n, t_ in caps:
    x0, x1 = fx(m[a] + oa), fx(m[b] + ob, True)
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
print('ok total', TOTAL, 's, captions', len(C))
