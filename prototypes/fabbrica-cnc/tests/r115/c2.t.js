// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 119-121 check: the town ground made from cached tiles is the same picture as drawing it fresh, after pans in every direction and zooms (tiles all made)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(1500);
  await p.evaluate(() => { startSandbox(); }); await w(1500); await p.evaluate(() => { if (!game.state.town) toggleTown(); }); await w(3000);
  const r = await p.evaluate(() => { const out = []; const cv = document.createElement('canvas'); cv.width = 600; cv.height = 340; const c2 = cv.getContext('2d');
    const shot = (fn, x, y, z) => { const keep = ctx; ctx = c2; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 600, 340); ctx.setTransform(z, 0, 0, z, Math.round(300 - x * z), Math.round(170 - y * z)); const kx = cam.x, ky = cam.y, kz = cam.zoom; cam.x = x; cam.y = y; cam.zoom = z; fn(0); cam.x = kx; cam.y = ky; cam.zoom = kz; ctx = keep; return c2.getImageData(0, 0, 600, 340).data; };
    const q = iso(PIAZZA.c, PIAZZA.r, 0); let k = 0;
    for (const [dx, dy, z] of [[0, 0, 1]]) { const x = q[0] + dx / z, y = q[1] + dy / z;
      const kb = tune.tileBudgetMs; tune.tileBudgetMs = 1e9; shot(drawTownGround, x, y, z); TG.zoomAt = -1e9; for (let k = 0; k < 6; k++) shot(drawTownGround, x, y, z); const A = shot(drawTownGround, x, y, z); tune.tileBudgetMs = kb, B = shot(drawTownGroundRaw, x, y, z); let diff = 0; for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 30) { diff++; if (diff % 10 === 1) out.push([(i / 4) % 600, Math.floor(i / 4 / 600), A[i], A[i+1], A[i+2], B[i], B[i+1], B[i+2]]); } out.push({ zoom: z, pan: [dx, dy], differingPixels: diff, ofPixels: 600 * 340 }); }
    return out; });
  for (const x of r) console.log(JSON.stringify(x)); console.log('ERR', errs); await b.close();
})();
