// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 128 check: every factory close up with the neighbourhood in the dark: only the building, its wing and power plots in view; frame time against the old backdrop
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1500);
  const n = await p.evaluate(() => game.state.buildings.length);
  for (let i = 0; i < n; i++) { await p.evaluate(i => goToSite(game.state.buildings[i]), i); await p.waitForTimeout(1800); await p.screenshot({ path: __dirname + '/dark_' + i + '.png' }); }
  const fr = await p.evaluate(async () => { const run = async () => { const ft = []; let last = performance.now(); await new Promise(r => { let k = 0; const f = () => { const now = performance.now(); ft.push(now - last); last = now; cam.x += 3; if (++k < 120) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); const s = ft.slice(1); return +(s.reduce((a, b) => a + b) / s.length).toFixed(1); };
    const a = await run(); tune.darkOutside = 0; const b = await run(); tune.darkOutside = 1; return { darkMs: a, withNeighbourhoodMs: b }; });
  console.log(JSON.stringify(fr), 'ERR', errs); await b.close();
})();
