// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 145: frame time in the city zoomed out and at the usual zoom, panning; node perf145.t.js <url>
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2]); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1500);
  const out = {}; await p.evaluate(() => { window.__still = false; });
  for (const [name, z] of [['usual', null], ['far', 'min']]) {
    out[name] = await p.evaluate(async z => {
      if (z) setZoom(tune.townZoomMin); const T = []; let last = performance.now(), n = 0, ph = 0;
      await new Promise(res => { function f() { const t = performance.now(); T.push(t - last); last = t; ph += 0.06; if (!window.__still) { cam.x += Math.cos(ph) * 14; cam.y += Math.sin(ph) * 8; clampCam(); } if (++n < 150) requestAnimationFrame(f); else res(); } requestAnimationFrame(f); });
      T.sort((a, b) => a - b); return { avg: +(T.reduce((a, b) => a + b, 0) / T.length).toFixed(1), p95: +T[Math.floor(T.length * 0.95)].toFixed(1) };
    }, z);
  }
  await p.evaluate(() => { window.__still = true; }); await p.waitForTimeout(3000); out.still = await p.evaluate(async () => { const T = []; let last = performance.now(), n = 0; await new Promise(res => { function f() { const t = performance.now(); T.push(t - last); last = t; if (++n < 100) requestAnimationFrame(f); else res(); } requestAnimationFrame(f); }); T.sort((a, b) => a - b); return { avg: +(T.reduce((a, b) => a + b, 0) / T.length).toFixed(1), p95: +T[95].toFixed(1) }; });
  out.ERR = [...new Set(errs)].slice(0, 3); console.log(JSON.stringify(out)); await b.close();
})();
