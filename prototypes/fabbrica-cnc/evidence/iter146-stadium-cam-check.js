const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const C = countryLayout(), st = GROWTH.find(g => g.kind === 'stadium'); const CR = countryRoadLines(); let under = 0; for (const pts of CR) for (const [c, r] of pts) if (c > st.c && c < st.c + st.w && r > st.r && r < st.r + st.h) under++; const rr = C.roads.filter(rd => rd.dir[0] === 0).map(rd => rd.from[0]); const bb = townCamBox(); return { under, ringCols: rr, bb }; });
  r.cam = await p.evaluate(() => { const bb = townCamBox(); const xs = [iso(bb.c0, bb.r1)[0], iso(bb.c1, bb.r0)[0]], ys = [iso(bb.c0, bb.r0)[1], iso(bb.c1, bb.r1)[1]]; const out = []; for (const [x, y] of [[-1e6, -1e6], [1e6, 1e6], [-1e6, 1e6], [1e6, -1e6]]) { cam.x = x; cam.y = y; clampCam(); out.push(cam.x >= xs[0] - 161 && cam.x <= xs[1] + 161 && cam.y >= ys[0] - 161 && cam.y <= ys[1] + 101); } return out; }); r.carsDrawn = await p.evaluate(() => { const o = []; countryCars(1.5, o); return o.length; });
  console.log(JSON.stringify(r));
  await p.evaluate(() => { state.toasts = []; const st = GROWTH.find(g => g.kind === 'stadium'), w = iso(st.c + st.w / 2, st.r + st.h / 2, 0); cam.x = w[0]; cam.y = w[1]; cam.zoom = 0.9; clampCam(); }); await p.waitForTimeout(1500);
  await p.screenshot({ path: __dirname + '/stadium_after.png' }); console.log('ERR', [...new Set(errs)].slice(0, 3)); await b.close();
})();
