// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/assets/px/**', async r => { await new Promise(s => setTimeout(s, 1500)); r.continue().catch(() => {}); }); // a slow connection: every picture takes 1.5 s
  const t0 = Date.now(); await p.goto('http://127.0.0.1:8765/index.html', { waitUntil: 'commit' });
  await p.waitForTimeout(600); await p.screenshot({ path: __dirname + '/menu_loading.png' });
  await p.waitForFunction(() => hdImg('menu_town.jpg') && hdImg('menu_factory.jpg') && hdImg('noah0.png') && hdImg('noah1.png'), null, { timeout: 30000 }); const tm = Date.now() - t0; await p.waitForTimeout(300); await p.screenshot({ path: __dirname + '/menu_ready.png' });
  const order = await p.evaluate(() => { const e = performance.getEntriesByType('resource').filter(x => x.name.includes('/assets/px/')).sort((a, b) => a.startTime - b.startTime); return e.slice(0, 4).map(x => x.name.split('/').pop()); });
  console.log('menu pictures ready after', tm, 'ms on a slow line; first requests', JSON.stringify(order));
  await p.unroute('**/assets/px/**').catch(() => {}); await p.waitForTimeout(4000); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(2500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(2500);
  const enter = await p.evaluate(async () => { const had = !!TOWN_L; let last = performance.now(); toggleTown(); const ft = []; await new Promise(res => { let n = 0; const f = () => { const now = performance.now(); ft.push(Math.round(now - last)); last = now; if (++n < 30) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); return { layoutReadyBefore: had, worstFrames: ft.sort((a, b) => b - a).slice(0, 3) }; });
  console.log('enter town', JSON.stringify(enter));
  await p.evaluate(() => { const z0 = cam.zoom; let n = 0; const f = () => { setZoom(z0 * Math.pow(0.4 / z0, n / 30)); if (++n <= 15) requestAnimationFrame(f); }; f(); }); await p.waitForTimeout(150); await p.screenshot({ path: __dirname + '/midzoom.png' }); await p.waitForTimeout(1200); await p.screenshot({ path: __dirname + '/afterzoom.png' });
  console.log('ERR', errs); await b.close();
})();
