const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (_) {} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(2500);
  const names = async tag => console.log(tag, await p.evaluate(() => Object.entries(ui.named).map(([k, v]) => k + '@' + Math.round(v.x + v.w / 2) + ',' + Math.round(v.y + v.h / 2)).join(' ')));
  const click = async (x, y) => { await p.mouse.move(x, y, { steps: 8 }); await p.waitForTimeout(80); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(500); };
  const cn = async n => { const q = await p.evaluate(n => ui.named[n], n); if (!q) { console.log('NO', n); return; } await click(q.x + q.w / 2, q.y + q.h / 2); };
  await cn('play'); await p.waitForTimeout(2000); await p.mouse.click(640, 360); await p.waitForTimeout(800);
  await cn('shop'); await p.waitForTimeout(500); await names('shop');
  await p.evaluate(() => { state.coins = 900; }); const nm = await p.evaluate(() => Object.keys(ui.named).filter(k => /buy|comp/i.test(k))); console.log(nm);
  await cn(nm[0] || 'buyT'); await p.waitForTimeout(500); console.log(await p.evaluate(() => ({ placing: !!state.placing, panel: state.panel })));
  const cell = await p.evaluate(() => { const cs = cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && canPlaceAt(c, r, state.placing)); const mid = cs[Math.floor(cs.length / 2)]; const w = iso(mid[0] + 0.5, mid[1] + 0.5, 0), s = toScreen(w[0], w[1]); return { n: cs.length, c: mid, s }; }); console.log(cell);
  await click(cell.s[0], cell.s[1]); await p.waitForTimeout(600); console.log(await p.evaluate(() => ({ mg: state.mg && state.mg.step, machines: allMachines().length })));
  await names('lesson'); await cn('howOk'); await p.waitForTimeout(300); await names('intro'); await cn('start'); await p.waitForTimeout(500); await names('bolts');
  console.log(await p.evaluate(() => ({ bolts: state.mg.bolts.map(b => [Math.round(b.x), Math.round(b.y)]), need: state.mg.need, next: state.mg.next })));
  console.log('ERR', errs); await b.close();
})();
