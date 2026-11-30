const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2]||'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1500);
  const info = await p.evaluate(() => {  const br = townBridges(); return br.map(b => [Math.round(b.c), Math.round(b.r)]); });
  console.log(JSON.stringify(info));
  const far = info.filter(([c, r]) => c < -10 || c > 50)[0] || info[0];
  await p.evaluate(([c, r]) => { state.toasts = []; const w = iso(c, r, 0); cam.x = w[0]; cam.y = w[1]; cam.zoom = 0.9; clampCam(); }, far);
  await p.waitForTimeout(1500); await p.screenshot({ path: __dirname + '/bridge_far.png' }); await b.close();
})();
