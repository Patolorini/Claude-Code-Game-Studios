// PROTOTYPE - NOT FOR PRODUCTION
// Records a new player's first minutes on an Android phone held sideways: real touches (a visible fingertip), a two-finger pinch to zoom, no mouse. For the tutorial video: node gameplay141.t.js <out-dir>
// The window is 1270x572 (the 20:9 of a phone) so the game's own phone layout (a screen scale under 0.8) shows, recorded sharp.
// The steps follow the game's own first goals: shelves, buy the Troncatrice, place it, build it with the minigames, an operator, the first pieces sold.
const { chromium } = require('playwright'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'rec');
(async () => {
  const b = await chromium.launch();
  const VW = 1270, VH = 572;
  const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36', recordVideo: { dir: OUT, size: { width: VW, height: VH } } });
  const T0 = Date.now(); const log = []; const mark = tag => { log.push([+((Date.now() - T0) / 1000).toFixed(2), tag]); console.log('MARK', tag); };
  await ctx.addInitScript(() => {
    try { localStorage.setItem('workline_video_seen', '1'); } catch (_) {}
    addEventListener('DOMContentLoaded', () => { /* a fingertip under every touch: a soft white disc with a gold ring that follows the finger and fades when it lifts */
      const dots = new Map();
      const mk = (x, y) => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(255,255,255,0.38);border:4px solid rgba(242,194,48,0.95);box-shadow:0 0 14px rgba(0,0,0,0.45);z-index:99999;pointer-events:none;transition:opacity .35s ease-out,transform .35s ease-out;left:' + x + 'px;top:' + y + 'px;'; document.body.appendChild(d); return d; };
      const down = e => { if (e.pointerType !== 'touch') return; dots.set(e.pointerId, mk(e.clientX, e.clientY)); };
      const move = e => { const d = dots.get(e.pointerId); if (d) { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; } };
      const up = e => { const d = dots.get(e.pointerId); if (!d) return; dots.delete(e.pointerId); setTimeout(() => { d.style.opacity = '0'; d.style.transform = 'scale(1.5)'; setTimeout(() => d.remove(), 400); }, 110); };
      addEventListener('pointerdown', down, true); addEventListener('pointermove', move, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    });
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1800); mark('title');
  const click = async (x, y, pause = 380) => { await p.touchscreen.tap(x, y); await p.waitForTimeout(pause); };
  const cn = async (n, pause) => { const q = await p.evaluate(n => ui.named[n], n); if (!q) { mark('MISSING ' + n); return false; } await gtap(q.x + q.w / 2, q.y + q.h / 2, pause); return true; };
  const ev = f => p.evaluate(f);
  await p.evaluate(() => { window.__css = (x, y) => { const r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + x * r.width / W, r.top + y * r.height / H]; }; }); /* the game's own 1280x720 coordinates -> CSS pixels */
  const gtap = async (x, y, pause) => { const c = await p.evaluate(([x, y]) => window.__css(x, y), [x, y]); await click(c[0], c[1], pause); };
  // title -> intro flight -> play
  for (let k = 0; k < 4 && (await ev(() => scene)) === 'title'; k++) await cn('play', 400); mark('intro'); await p.waitForTimeout(1300); for (let k = 0; k < 5 && (await ev(() => scene)) !== 'play'; k++) await click(VW / 2, VH * 0.5, 500); mark('play');
  await p.waitForTimeout(500);
  { const cl = await ctx.newCDPSession(p), cx = VW / 2, cy = VH * 0.46, pts = (g) => [{ x: cx - g, y: cy, id: 1 }, { x: cx + g, y: cy, id: 2 }]; /* the two fingers go apart */
    await cl.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pts(60) });
    for (let g = 60; g <= 150; g += 10) { await cl.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pts(g) }); await p.waitForTimeout(30); }
    await cl.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(700); mark('zoomed'); }
  // 1. the shelves
  const spt = await ev(() => { const O = F.officeBox; const ok = []; for (const o of Object.values(F.grid)) { if (!o || o.kind !== 'wh') continue; const c = o.c, r = o.r; if (!inAnnex(c, r) || (O && r >= O.r0 && c >= O.c0 && c < O.c1)) continue; const w = iso(c + 0.5, r + 0.5, 0), s = toScreen(w[0], w[1]), t = toCell(s[0], s[1]); if (Math.floor(t[0]) === c && Math.floor(t[1]) === r && s[0] > 80 && s[0] < W - 80 && s[1] > 150 && s[1] < H - 170) ok.push(s); } return ok; }); /* a shelf cell that opens the store with one tap: in the annex, not the office, on screen, above the bottom bar */
  if (!spt.length) mark('NO shelf'); const sp = spt[Math.floor(spt.length / 2)] || [640, 300]; await gtap(sp[0], sp[1], 1000); if (!(await ev(() => state.panel === 'store'))) mark('SHELF MISSED');
  mark('store'); await p.waitForTimeout(2600); await p.keyboard.press('Escape'); await p.waitForTimeout(500); mark('store done');
  // 2. the shop: buy the Troncatrice
  await cn('shop', 900); mark('shop'); await cn('buyT', 500); for (let k = 0; k < 4 && !(await ev(() => !!state.placing)); k++) await cn('buyT', 500); mark('buy');
  // 3. place it: the pointer goes over the free cells, then drops it
  const cell = await ev(() => { const cs = cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && canPlaceAt(c, r, state.placing)); const pick = cs[Math.floor(cs.length / 2)], other = cs[Math.floor(cs.length * 0.3)]; const sc = ([c, r]) => { const w = iso(c + 0.5, r + 0.5, 0); return toScreen(w[0], w[1]); }; return { a: sc(other), b: sc(pick) }; });
  await p.waitForTimeout(600); await gtap(cell.b[0], cell.b[1], 700); mark('placed');
  // 4. the minigames: lesson, bolts
  await p.waitForTimeout(700); await cn('howOk', 450); await cn('start', 500); mark('bolts');
  const bolts = await ev(() => state.mg.bolts.map(b => [b.x, b.y])); const need = await ev(() => state.mg.need);
  for (let i = 0; i < bolts.length; i++) for (let k = 0; k < need; k++) await gtap(bolts[i][0], bolts[i][1], k === need - 1 ? 220 : 90);
  await p.waitForTimeout(500); mark('bolts done'); await cn('next', 500);
  // 5. the gauges
  await p.waitForTimeout(500); if (await ev(() => state.mg && state.mg.step === 'how')) await cn('howOk', 400); await cn('start', 300); mark('gauges');
  for (let n = 0; n < 12; n++) {
    const s = await ev(() => { const g = state.mg; if (!g || g.step !== 'play') return null; const d = g.dials[g.cur]; return d ? { v: d.shown != null ? d.shown : d.at, z0: d.z0, z: d.z, cur: g.cur } : 'x'; });
    if (!s) break; if (s === 'x') { await p.waitForTimeout(60); continue; }
    if (s.v > s.z0 + s.z * 0.2 && s.v < s.z0 + s.z * 0.8) { await p.touchscreen.tap(VW / 2, VH * 0.6); await p.waitForTimeout(550); } else await p.waitForTimeout(25);
  }
  for (let n = 0; n < 400 && await ev(() => state.mg && state.mg.step === 'play'); n++) { const s = await ev(() => { const g = state.mg; const d = g.dials[g.cur]; return d ? { v: d.shown != null ? d.shown : d.at, z0: d.z0, z: d.z } : null; }); if (s && s.v > s.z0 + s.z * 0.2 && s.v < s.z0 + s.z * 0.8) { await p.touchscreen.tap(VW / 2, VH * 0.6); await p.waitForTimeout(500); } else await p.waitForTimeout(20); }
  mark('gauges done'); await p.waitForTimeout(500); await cn('next', 700); mark('built');
  // 6. the operator sits down and the first pieces are sold: time runs three times faster
  await p.waitForTimeout(1200); await cn('speed1', 300); mark('speed x3');
  for (let n = 0; n < 240 && !(await ev(() => state.sold >= 3)); n++) await p.waitForTimeout(50); mark('selling');
  await p.waitForTimeout(800); await cn('speed0', 300).catch(() => {});
  const named = () => ev(() => Object.keys(ui.named));
  // 7. the office: stock, then buy bars
  await cn('office', 900); mark('office'); await p.waitForTimeout(2200);
  { const ks = await named(); const sup = ks.find(k => k.startsWith('sup_')); if (sup) await cn(sup, 700); else mark('NO sup'); await p.waitForTimeout(1300);
    const ks2 = await named(); const plus = ks2.find(k => k.startsWith('cp_')); if (plus) { for (let k = 0; k < 4; k++) await cn(plus, 450); await p.waitForTimeout(1200); if (!(await cn('cartGo', 900))) mark('NO cartGo'); } else mark('NO plus'); await p.waitForTimeout(1800); }
  mark('office done'); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  // 8. the recipe book, then the lines
  await cn('recipes', 900); mark('recipes'); await p.waitForTimeout(3000); await cn('recView', 900); await p.waitForTimeout(2200); if (!(await cn('startLine0', 900))) mark('NO startLine0'); await p.waitForTimeout(2200); mark('recipes done'); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  // 9. the schema
  await cn('schema', 1000); mark('schema'); await p.waitForTimeout(5000); mark('schema done'); await p.keyboard.press('Escape'); await p.waitForTimeout(600);
  // 10. the crew
  await cn('crew', 900); mark('crew'); await p.waitForTimeout(3500); await p.keyboard.press('Escape'); await p.waitForTimeout(700); mark('end');
  require('fs').writeFileSync(OUT + '/marks.json', JSON.stringify(log)); console.log(JSON.stringify(log)); console.log(JSON.stringify(await ev(() => ({ sold: state.sold, coins: state.coins, goal: state.goal, machines: allMachines().length, op: allMachines().some(m => m.op), built: allMachines().map(m => m.phase) })))); console.log('ERR', [...new Set(errs)].slice(0, 4));
  const v = p.video(); await ctx.close(); console.log('video', await v.path()); await b.close();
})();
