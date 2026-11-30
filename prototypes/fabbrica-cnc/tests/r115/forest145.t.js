const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1500);
  for (const [k, z] of [['a', 0.9], ['b', 0.6]]) {
    await p.evaluate(z => { state.toasts = []; const F = countryLayout().forest; const q = F.filter(([c, r]) => c > -17 && c < 60 && r > -17 && r < 40 && !(c > 0 && c < 44 && r > 0 && r < 30)); const m = q[Math.floor(q.length / 2)] || F[Math.floor(F.length / 2)]; const w = iso(m[0], m[1], 0); cam.x = w[0]; cam.y = w[1]; cam.zoom = z; clampCam(); }, z);
    await p.waitForTimeout(1200); await p.screenshot({ path: __dirname + '/forest_' + k + '.png' });
  }
  await b.close();
})();
