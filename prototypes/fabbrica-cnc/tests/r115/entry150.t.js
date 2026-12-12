// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 150: what the city looks like in the first seconds after entering it (tiles still being made): screenshots at 0.4, 1, 2, 4 s
const { chromium } = require('playwright');
(async () => {
  const seed = +process.argv[2] || 16, b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const rate = +process.argv[3] || 1; if (rate > 1) { const cd = await p.context().newCDPSession(p); await cd.send('Emulation.setCPUThrottlingRate', { rate }); }
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(`http://127.0.0.1:8765/index.html?seed=${seed}&world=${seed + 11}`); await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
  await p.evaluate(() => { toggleTown(); }); const T0 = Date.now(), out = [];
  for (const t of [300, 900, 1800, 3500, 7000, 12000]) { const w = t - (Date.now() - T0); if (w > 0) await p.waitForTimeout(w); await p.evaluate(() => { state.toasts = []; }); await p.screenshot({ path: `${__dirname}/entry_${seed}_r${rate}_${t}.png` }); out.push(await p.evaluate(() => ({ tiles: TG.tiles.size, old: !!TG.old, zoom: +cam.zoom.toFixed(2), tween: !!(typeof camTw !== 'undefined' && camTw) }))); }
  console.log(JSON.stringify(out)); await b.close();
})();
