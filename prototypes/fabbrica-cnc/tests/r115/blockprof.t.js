// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(2500);
  await p.evaluate(() => { startSandbox(); }); await w(2000); await p.evaluate(() => toggleTown()); await w(2500);
  console.log(await p.evaluate(() => { const names = ['fillCellsWith', 'roadMarks', 'drawCountryGround', 'drawRailLine', 'drawParkGround', 'countryRoadLines', 'drawBld', 'poly'];
    const acc = {}, orig = {}; for (const n of names) { orig[n] = window[n]; acc[n] = 0; window[n] = function (...a) { const t0 = performance.now(); const v = orig[n].apply(this, a); acc[n] += performance.now() - t0; return v; }; }
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const keep = ctx; ctx = cv.getContext('2d'); const kz = cam.zoom; let tot = 0; const N = 10;
    for (let k = 0; k < N; k++) { ctx.setTransform(0.8, 0, 0, 0.8, -k * 30, 0); cam.zoom = 1280 * 0.8 / 1024 / 1.15; const t0 = performance.now(); drawTownGroundRaw(0); tot += performance.now() - t0; }
    ctx = keep; cam.zoom = kz; for (const n of names) window[n] = orig[n]; const out = { perPassMs: +(tot / N).toFixed(1) }; for (const n of names) out[n] = +(acc[n] / N).toFixed(2); return JSON.stringify(out); }));
  await b.close();
})();
