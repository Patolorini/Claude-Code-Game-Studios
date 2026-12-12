// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.evaluate(() => localStorage.clear()); await p.reload(); await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(2500);
  await p.evaluate(() => { CONFIG.autoRes.value = 0; startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await w(1500);
  const enter = await p.evaluate(async () => { const t0 = performance.now(); TOWN_L = null; COUNTRY = null; NET_MARKS = null; toggleTown(); const ft = []; let last = performance.now(); await new Promise(res => { let n = 0; const f = () => { const now = performance.now(); ft.push(Math.round(now - last)); last = now; if (++n < 30) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); return { toggleMs: Math.round(ft[0]), worstFrames: ft.slice().sort((a, b) => b - a).slice(0, 4) }; });
  console.log('enter town', JSON.stringify(enter));
  await w(1500);
  const r = await p.evaluate(async () => { const ft = []; let last = performance.now(); const z0 = cam.zoom; await new Promise(res => { let n = 0; const f = () => { const now = performance.now(); ft.push(now - last); last = now; setZoom(z0 * Math.pow(tune.townZoomMin / z0, Math.min(1, n / 60))); if (++n < 120) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
    const zoomPart = ft.slice(1, 61), still = ft.slice(70); const avg = a => +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1); return { zoomingAvgMs: avg(zoomPart), zoomingWorst: Math.round(Math.max(...zoomPart)), atMinZoomAvgMs: avg(still), atMinWorst: Math.round(Math.max(...still)) }; });
  console.log('zoom out', JSON.stringify(r));
  await b.close();
})();
