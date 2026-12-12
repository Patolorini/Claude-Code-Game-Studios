const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2]); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => {
    const acc = {}; const wrap = n => { const f = window[n]; window[n] = function () { const t = performance.now(); try { return f.apply(this, arguments); } finally { acc[n] = (acc[n] || 0) + performance.now() - t; acc[n + '#'] = (acc[n + '#'] || 0) + 1; } }; };
    for (const n of ['drawTownGroundRaw', 'drawCountryGround', 'countryObjects', 'drawTownGround', 'drawTown', 'drawRail', 'roadMarks', 'countryRoadLines', 'drawTreeFlat', 'drawHouse']) { try { wrap(n); } catch (e) {} }
    let ph = 0, n = 0; await new Promise(res => { function f() { ph += 0.06; cam.x += Math.cos(ph) * 14; cam.y += Math.sin(ph) * 8; clampCam(); if (++n < 120) requestAnimationFrame(f); else res(); } requestAnimationFrame(f); });
    return Object.fromEntries(Object.entries(acc).map(([k, v]) => [k, +v.toFixed(0)]));
  });
  console.log(JSON.stringify(r)); await b.close();
})();
