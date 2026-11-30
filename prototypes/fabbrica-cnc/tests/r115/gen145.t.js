const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2]); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => { townLayout(); COUNTRY = null; const t = performance.now(); const C = countryLayout(); const d = performance.now() - t; return { ms: +d.toFixed(0), hamlets: C.hamlets.length, farms: C.farms.length, fields: C.fields.length, roads: C.roads.length, woods: C.woods.length }; });
  console.log(JSON.stringify(r)); await b.close();
})();
