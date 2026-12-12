# PROTOTYPE - NOT FOR PRODUCTION
# Writes index.html of the tutorial video: python3 build_index.py   (then: npx hyperframes check, render)
import json
W, H = 1920, 1080
scenes = []  # (id, image, start, dur, badge number, badge title, caption, focus origin)
cursor = [5.0]
def S(i, img, start, dur, n, title, cap, origin='50% 50%'): # start and dur are worked out from the caption: 0.5 s + 0.3 s a word to read it, plus the fades
  words = len(cap.replace('?', ' ? ').split()); d = round(max(3.6, 0.5 + 0.3 * words + 1.1), 1); st = cursor[0]; cursor[0] = round(st + d, 1)
  scenes.append(dict(id=i, img=img, start=st, dur=d, n=n, title=title, cap=cap, origin=origin))
S('s2', 'shop.jpg', 5, 7, 1, 'Compra una macchina', "Apri il Negozio (B). Si comincia con macchine manuali a cinghia: salendo di livello arrivano quelle elettriche, le CNC e le celle robotizzate.", '50% 40%')
S('s3a', 'mg_bolts.jpg', 12, 3.2, 2, 'Montala e configurala', "Montaggio: tocca i bulloni nell'ordine 1, 2, 3 e stringili.", '50% 55%')
S('s3b', 'mg_cable.jpg', 15.2, 3.2, 2, 'Montala e configurala', "Rete: trascina il cavo dal rack alla macchina, evitando gli ostacoli.", '50% 55%')
S('s3c', 'mg_dials.jpg', 18.4, 3.2, 2, 'Montala e configurala', "Configurazione: ferma l'ago nella zona verde.", '50% 55%')
S('s3d', 'lesson.jpg', 21.6, 3.2, 2, 'Montala e configurala', "Più sei veloce, più la macchina rende. Il tasto ? ti rispiega ogni minigioco.", '50% 50%')
S('s4a', 'factory.jpg', 24.8, 4.2, 3, 'Metti qualcuno al lavoro', "Gli operatori lavorano alle macchine e alzano il pezzo finito: il magazziniere lo porta via.", '50% 55%')
S('s4b', 'crew.jpg', 29, 4, 3, 'Metti qualcuno al lavoro', "Dalla Squadra (Q) scegli chi fa l'operatore e chi porta barre e pezzi in magazzino.", '50% 35%')
S('s5a', 'lines.jpg', 33, 4, 4, 'Crea le linee', "Collega più macchine in una linea: l'ordine delle macchine decide il pezzo che esce.", '30% 40%')
S('s5b', 'recipes.jpg', 37, 4, 4, 'Crea le linee', "Nel Ricettario scopri pezzi nuovi: più macchine usi, più valgono.", '50% 45%')
S('s6', 'jobs.jpg', 41, 6, 5, 'Accetta le commesse', "I clienti chiedono pezzi precisi. La commessa ha la precedenza sulle altre linee e paga di più.", '50% 40%')
S('s7a', 'skills.jpg', 47, 4, 6, 'Cresci', "A ogni livello ricevi un gettone per le Abilità: più veloce, più preciso, macchine nuove.", '45% 45%')
S('s7b', 'town.jpg', 51, 4, 6, 'Cresci', "Compra nuove sedi: dall'officina allo stabilimento industriale.", '50% 55%')
END = cursor[0]; TOTAL = round(END + 5, 1)
css = """
:root { --ground:#141a2e; --ink:#fff7e0; --gold:#f2c230; --font-display:'Montserrat', sans-serif; }
* { margin:0; padding:0; box-sizing:border-box; }
html, body { margin:0; width:1920px; height:1080px; overflow:hidden; background:var(--ground); }
#root { position:absolute; left:0; top:0; width:1920px; height:1080px; background:var(--ground); font-family:var(--font-display); color:var(--ink); }
.scene { position:absolute; left:0; top:0; width:1920px; height:1080px; overflow:hidden; }
.shot { position:absolute; left:0; top:0; width:1920px; height:1080px; object-fit:cover; }
.shade { position:absolute; left:0; top:0; width:1920px; height:1080px; background:linear-gradient(180deg, rgba(10,14,30,0.55) 0%, rgba(10,14,30,0) 22%, rgba(10,14,30,0) 58%, rgba(10,14,30,0.82) 100%); }
.badge { position:absolute; left:48px; top:30px; display:flex; align-items:center; gap:18px; padding:10px 34px 10px 12px; border-radius:60px; background:rgba(20,26,46,0.9); border:3px solid var(--gold); box-shadow:0 8px 30px rgba(0,0,0,0.5); }
.badge .n { width:64px; height:64px; border-radius:50%; background:var(--gold); color:#2b2410; font-weight:900; font-size:42px; display:flex; align-items:center; justify-content:center; box-shadow:0 6px 24px rgba(0,0,0,0.45); }
.badge .t { font-weight:800; font-size:40px; letter-spacing:-0.01em; }
.cap { position:absolute; left:96px; right:96px; bottom:84px; padding:30px 44px; border-radius:22px; background:rgba(20,26,46,0.88); border:3px solid var(--gold); font-weight:600; font-size:46px; line-height:1.28; text-align:center; box-shadow:0 10px 40px rgba(0,0,0,0.5); }
.title-card { position:absolute; left:0; top:0; width:1920px; height:1080px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; }
.title-card h1 { font-weight:900; font-size:150px; letter-spacing:-0.02em; line-height:1; text-shadow:0 8px 40px rgba(0,0,0,0.75); }
.title-card h1 span { color:var(--gold); }
.title-card p { margin-top:34px; font-weight:700; font-size:56px; text-shadow:0 4px 24px rgba(0,0,0,0.8); }
.end-card { position:absolute; left:0; top:0; width:1920px; height:1080px; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; background:radial-gradient(ellipse at 50% 45%, #26305a 0%, #141a2e 70%); }
.end-card h1 { font-weight:900; font-size:140px; color:var(--gold); }
.end-card p { margin-top:30px; font-weight:600; font-size:52px; line-height:1.3; max-width:1400px; }
"""
html = ['<!doctype html>\n<html lang="it">\n<head>\n<meta charset="UTF-8" />\n<meta name="viewport" content="width=1920, height=1080" />\n<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>\n<style>' + css + '</style>\n</head>\n<body>\n<div id="root" data-composition-id="main" data-start="0" data-duration="%s" data-width="1920" data-height="1080">' % TOTAL]
html.append('<div id="s1" class="clip scene" data-start="0" data-duration="5" data-track-index="1"><img id="s1-img" class="shot" src="assets/title.jpg" alt=""><div class="shade"></div><div id="s1-p" class="cap" style="font-size:60px;font-weight:800">Come si gioca, in un minuto</div></div>')
for s in scenes:
    html.append('<div id="%(id)s" class="clip scene" data-start="%(start)s" data-duration="%(dur)s" data-track-index="1"><img id="%(id)s-img" class="shot" src="assets/%(img)s" alt=""><div class="shade"></div><div id="%(id)s-badge" class="badge"><div class="n">%(n)d</div><div class="t">%(title)s</div></div><div id="%(id)s-cap" class="cap">%(cap)s</div></div>' % s)
html.append('<div id="s8" class="clip scene" data-start="%s" data-duration="5" data-track-index="1"><div class="end-card"><h1 id="s8-h">Buon lavoro!</h1><p id="s8-p">Rivedi questa guida quando vuoi dal menu: tasto Guida video.</p></div></div>' % END)
html.append('</div>\n<script>\nconst tl = gsap.timeline({ paused: true });')
js = []
js.append('tl.fromTo("#s1-img", { scale: 1 }, { scale: 1.08, duration: 5, ease: "none", transformOrigin: "30% 40%" }, 0);')
js.append('tl.fromTo("#s1-p", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }, 0.6);')
js.append('tl.to("#s1-p", { opacity: 0, duration: 0.4, ease: "power2.in" }, 4.5);')
for s in scenes:
    t0, d, i = s['start'], s['dur'], s['id']
    js.append('tl.fromTo("#%s-img", { scale: 1 }, { scale: 1.07, duration: %s, ease: "none", transformOrigin: "%s" }, %s);' % (i, d, s['origin'], t0))
    js.append('tl.fromTo("#%s", { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" }, %s);' % (i, t0))
    js.append('tl.fromTo("#%s-badge", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.5, ease: "power3.out" }, %s);' % (i, t0 + 0.15))
    js.append('tl.fromTo("#%s-cap", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.55, ease: "power3.out" }, %s);' % (i, t0 + 0.35))
    js.append('tl.to("#%s-badge, #%s-cap", { opacity: 0, duration: 0.3, ease: "power2.in" }, %s);' % (i, i, round(t0 + d - 0.32, 2)))
js.append('tl.fromTo("#s8-h", { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.7, ease: "back.out(1.6)" }, %s);' % round(END + 0.2, 1))
js.append('tl.fromTo("#s8-p", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, %s);' % round(END + 1.0, 1))
html.append('\n'.join(js))
html.append('window.__timelines["main"] = tl;\ntl.seek(0);\n</script>\n</body>\n</html>\n')
open('index.html', 'w').write('\n'.join(html))
print('ok', len(scenes) + 2, 'scenes, total', TOTAL, 's')
