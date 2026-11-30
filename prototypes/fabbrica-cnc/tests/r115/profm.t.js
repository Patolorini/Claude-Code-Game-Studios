// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.evaluate(() => localStorage.clear()); await p.reload(); await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(1500);
  await p.evaluate(() => { CONFIG.autoRes.value = 0; startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await w(1500); await p.evaluate(() => { if (!game.state.town) toggleTown(); }); await w(2500);
  for (const z of [1.6, 0.9, 0.5]) {
    const r = await p.evaluate(async z => { const q = iso(PIAZZA.c + 6, PIAZZA.r + 4, 0); cam.x = q[0]; cam.y = q[1]; cam.zoom = z; await new Promise(r => setTimeout(r, 400));
      const T = []; const names = ['drawCountryGround', 'drawTownCars', 'countryRoadLines', 'drawFlowers', 'drawTreeFlat', 'drawTree', 'roadMarks', 'drawHouse', 'drawBld', 'drawFit', 'countryObjects', 'parkObjects', 'drawRailLine', 'townCars', 'drawTownLabels', 'fillCellsWith'];
      const acc = {}; const orig = {}; for (const n of names) if (typeof window[n] === 'function') { orig[n] = window[n]; acc[n] = [0, 0]; window[n] = function (...a) { const t0 = performance.now(); const v = orig[n].apply(this, a); acc[n][0] += performance.now() - t0; acc[n][1]++; return v; }; }
      const o0 = window.drawTown; let tt = 0; window.drawTown = function (...a) { const t0 = performance.now(); const v = o0.apply(this, a); tt += performance.now() - t0; return v; };
      let frames = 0; const t0 = performance.now(); await new Promise(res => { const f = () => { frames++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
      window.drawTown = o0; for (const n in orig) window[n] = orig[n];
      const out = { zoom: z, fps: +(frames / 3).toFixed(1), drawTownMsPerFrame: +(tt / frames).toFixed(1) }; for (const n in acc) if (acc[n][1]) out[n] = +(acc[n][0] / frames).toFixed(2) + 'ms/' + Math.round(acc[n][1] / frames); return out; }, z);
    console.log(JSON.stringify(r));
  }
  await b.close();
})();
