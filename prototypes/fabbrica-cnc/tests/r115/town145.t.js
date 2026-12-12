// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 145: screenshots of the city zoomed out and at the four limits of the camera, to see what lies beyond (woods, roads, houses, the river side)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1500);
  const tag = process.argv[3] || 'town';
  const shots = [['mid', 0, 0], ['nw', -1, -1], ['ne', 1, -1], ['sw', -1, 1], ['se', 1, 1], ['n', 0, -1], ['s', 0, 1], ['w', -1, 0], ['e', 1, 0]];
  for (const [k, ux, uy] of shots) {
    await p.evaluate(([ux, uy]) => { state.toasts = []; state.banner = null; setZoom(tune.townZoomMin); const bb = townCamBox(); const xs = [iso(bb.c0, bb.r1)[0], iso(bb.c1, bb.r0)[0]], ys = [iso(bb.c0, bb.r0)[1], iso(bb.c1, bb.r1)[1]]; cam.x = ux < 0 ? xs[0] - 1000 : ux > 0 ? xs[1] + 1000 : (xs[0] + xs[1]) / 2; cam.y = uy < 0 ? ys[0] - 1000 : uy > 0 ? ys[1] + 1000 : (ys[0] + ys[1]) / 2; clampCam(); }, [ux, uy]);
    await p.waitForTimeout(700); await p.screenshot({ path: `${__dirname}/${tag}_${k}.png` });
  }
  console.log('ERR', [...new Set(errs)].slice(0, 3)); await b.close();
})();
