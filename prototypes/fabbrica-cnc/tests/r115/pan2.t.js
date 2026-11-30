// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.evaluate(() => localStorage.clear()); await p.reload(); await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(2500);
  await p.evaluate(() => { CONFIG.autoRes.value = 0; startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await w(2000); await p.evaluate(() => toggleTown()); await w(2500);
  for (const z of [1.6]) {
    const r = await p.evaluate(async z => { setZoom(z); await new Promise(r => setTimeout(r, 600)); const ft = [], tg = []; let last = performance.now(); const od = window.drawTownGroundRaw; window.drawTownGroundRaw = function (...a) { const t0 = performance.now(); od.apply(this, a); tg.push(Math.round(performance.now() - t0)); };
      const odt = window.drawTown, ogr = window.drawTownGround; let dt = 0, cur = {}; const per = []; window.drawTownGround = function (...a) { const t0 = performance.now(); ogr.apply(this, a); cur.g = Math.round(performance.now() - t0); }; window.drawTown = function (...a) { const t0 = performance.now(); odt.apply(this, a); cur.t = Math.round(performance.now() - t0); dt += performance.now() - t0; };
      await new Promise(res => { let n = 0; const f = () => { const now = performance.now(); ft.push(now - last); per.push([Math.round(now - last), cur.t, cur.g]); cur = {}; last = now; cam.x += 9 / cam.zoom; cam.y += 4 / cam.zoom; clampCam(); if (++n < 180) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
      window.drawTownGroundRaw = od; window.drawTown = odt; window.drawTownGround = ogr; const s = ft.slice(1); return { zoom: z, avgMs: +(s.reduce((a, b) => a + b) / s.length).toFixed(1), worst: Math.round(Math.max(...s)), over33: s.filter(x => x > 33).length, groundRedraws: tg, spikes: per.filter(x => x[0] > 33), drawTownAvgMs: +(dt / 180).toFixed(1) }; }, z);
    console.log(JSON.stringify(r));
  }
  await b.close();
})();
