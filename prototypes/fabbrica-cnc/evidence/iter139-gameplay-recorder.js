// PROTOTYPE - NOT FOR PRODUCTION
// Records a new player's first minutes with real mouse clicks (a visible cursor), for the tutorial video: node gameplay139.t.js <out-dir>
// The steps follow the game's own first goals: shelves, buy the Troncatrice, place it, build it with the minigames, an operator, the first pieces sold.
const { chromium } = require('playwright'); const path = require('path');
const OUT = process.argv[2] || path.join(__dirname, 'rec');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
  const T0 = Date.now(); const log = []; const mark = tag => { log.push([+((Date.now() - T0) / 1000).toFixed(2), tag]); };
  await ctx.addInitScript(() => {
    try { localStorage.setItem('workline_video_seen', '1'); } catch (_) {}
    addEventListener('DOMContentLoaded', () => { /* a visible arrow that follows the mouse, and a ring where it clicks */
      const c = document.createElement('div'); c.id = 'fakeCursor'; c.style.cssText = 'position:fixed;left:-50px;top:-50px;width:26px;height:26px;z-index:99999;pointer-events:none;transform:translate(-3px,-2px);';
      c.innerHTML = '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 2 L3 20 L8 15.5 L11.5 23 L15 21.5 L11.5 14 L18 14 Z" fill="#fff" stroke="#14181c" stroke-width="1.6" stroke-linejoin="round"/></svg>'; document.body.appendChild(c);
      addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
      addEventListener('mousedown', e => { const r = document.createElement('div'); r.style.cssText = `position:fixed;left:${e.clientX - 20}px;top:${e.clientY - 20}px;width:40px;height:40px;border-radius:50%;border:4px solid #f2c230;z-index:99998;pointer-events:none;opacity:0.95;transition:transform .4s ease-out,opacity .4s ease-out;`; document.body.appendChild(r); requestAnimationFrame(() => { r.style.transform = 'scale(1.8)'; r.style.opacity = '0'; }); setTimeout(() => r.remove(), 500); }, true);
    });
  });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1800); mark('title');
  const click = async (x, y, pause = 380, steps = 14) => { await p.mouse.move(x, y, { steps }); await p.waitForTimeout(90); await p.mouse.down(); await p.waitForTimeout(40); await p.mouse.up(); await p.waitForTimeout(pause); };
  const cn = async (n, pause) => { const q = await p.evaluate(n => ui.named[n], n); if (!q) { mark('MISSING ' + n); return false; } await click(q.x + q.w / 2, q.y + q.h / 2, pause); return true; };
  const ev = f => p.evaluate(f);
  // title -> intro flight -> play
  await cn('play', 400); mark('intro'); await p.waitForTimeout(1300); await click(640, 360, 500, 6); mark('play');
  await p.waitForTimeout(500); await p.mouse.move(640, 330, { steps: 6 }); for (let k = 0; k < 3; k++) { await p.mouse.wheel(0, -260); await p.waitForTimeout(220); } await p.waitForTimeout(500); mark('zoomed'); /* the pointer wheel zooms in on the factory */
  // 1. the shelves
  const whs = await ev(() => Object.values(F.grid).filter(o => o.kind === 'wh').map(o => { const w = iso(o.c + 0.5, o.r + 0.5, 20); return toScreen(w[0], w[1]); }));
  const sp = whs[Math.floor(whs.length / 2)]; await click(sp[0], sp[1], 1000); mark('store'); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  // 2. the shop: buy the Troncatrice
  await cn('shop', 900); mark('shop'); await cn('buyT', 500); if (!(await ev(() => !!state.placing))) { await cn('buyT', 500); } mark('buy');
  // 3. place it: the pointer goes over the free cells, then drops it
  const cell = await ev(() => { const cs = cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && canPlaceAt(c, r, state.placing)); const pick = cs[Math.floor(cs.length / 2)], other = cs[Math.floor(cs.length * 0.3)]; const sc = ([c, r]) => { const w = iso(c + 0.5, r + 0.5, 0); return toScreen(w[0], w[1]); }; return { a: sc(other), b: sc(pick) }; });
  await p.mouse.move(cell.a[0], cell.a[1], { steps: 18 }); await p.waitForTimeout(500); await click(cell.b[0], cell.b[1], 700); mark('placed');
  // 4. the minigames: lesson, bolts
  await p.waitForTimeout(700); await cn('howOk', 450); await cn('start', 500); mark('bolts');
  const bolts = await ev(() => state.mg.bolts.map(b => [b.x, b.y])); const need = await ev(() => state.mg.need);
  for (let i = 0; i < bolts.length; i++) for (let k = 0; k < need; k++) await click(bolts[i][0], bolts[i][1], k === need - 1 ? 220 : 90, k ? 1 : 7);
  await p.waitForTimeout(500); mark('bolts done'); await cn('next', 500);
  // 5. the gauges
  await p.waitForTimeout(500); if (await ev(() => state.mg && state.mg.step === 'how')) await cn('howOk', 400); await cn('start', 300); mark('gauges');
  for (let n = 0; n < 12; n++) {
    const s = await ev(() => { const g = state.mg; if (!g || g.step !== 'play') return null; const d = g.dials[g.cur]; return d ? { v: d.shown != null ? d.shown : d.at, z0: d.z0, z: d.z, cur: g.cur } : 'x'; });
    if (!s) break; if (s === 'x') { await p.waitForTimeout(60); continue; }
    if (s.v > s.z0 + s.z * 0.2 && s.v < s.z0 + s.z * 0.8) { await p.mouse.move(640, 420, { steps: 4 }); await p.mouse.down(); await p.waitForTimeout(30); await p.mouse.up(); await p.waitForTimeout(550); } else await p.waitForTimeout(25);
  }
  for (let n = 0; n < 400 && await ev(() => state.mg && state.mg.step === 'play'); n++) { const s = await ev(() => { const g = state.mg; const d = g.dials[g.cur]; return d ? { v: d.shown != null ? d.shown : d.at, z0: d.z0, z: d.z } : null; }); if (s && s.v > s.z0 + s.z * 0.2 && s.v < s.z0 + s.z * 0.8) { await p.mouse.down(); await p.waitForTimeout(30); await p.mouse.up(); await p.waitForTimeout(500); } else await p.waitForTimeout(20); }
  mark('gauges done'); await p.waitForTimeout(500); await cn('next', 700); mark('built');
  // 6. the operator sits down and the first pieces are sold: time runs three times faster
  await p.waitForTimeout(1200); await cn('speed1', 300); mark('speed x3');
  for (let n = 0; n < 240 && !(await ev(() => state.sold >= 5)); n++) await p.waitForTimeout(50); mark('selling');
  await p.waitForTimeout(1500); mark('end');
  console.log(JSON.stringify(log)); console.log(JSON.stringify(await ev(() => ({ sold: state.sold, coins: state.coins, goal: state.goal, machines: allMachines().length, op: allMachines().some(m => m.op), built: allMachines().map(m => m.phase) })))); console.log('ERR', [...new Set(errs)].slice(0, 4));
  const v = p.video(); await ctx.close(); console.log('video', await v.path()); await b.close();
})();
