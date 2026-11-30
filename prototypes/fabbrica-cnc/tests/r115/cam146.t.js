// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 146: the city camera stays on the factories. Drag and zoom: when the box of the five sites fits the screen the view does not move; zoomed in it moves only inside the box. Screenshots: default, zoomed out, zoomed in at a corner, a country car close up
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1800);
  const out = {};
  out.start = await p.evaluate(() => ({ x: Math.round(cam.x), y: Math.round(cam.y), z: +cam.zoom.toFixed(2) }));
  await p.mouse.move(640, 300); await p.mouse.down(); await p.mouse.move(100, 100, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(300);
  out.afterDrag = await p.evaluate(() => ({ x: Math.round(cam.x), y: Math.round(cam.y), z: +cam.zoom.toFixed(2) }));
  out.fitsAtStart = await p.evaluate(() => { const bb = townCamBox(), x0 = iso(bb.c0, bb.r1)[0], x1 = iso(bb.c1, bb.r0)[0]; return (x1 - x0) <= W / cam.zoom; });
  await p.evaluate(() => { state.toasts = []; }); await p.screenshot({ path: __dirname + '/cam146_default.png' });
  await p.evaluate(() => { setZoom(tune.townZoomMin); }); await p.waitForTimeout(600); out.minZoom = await p.evaluate(() => ({ x: Math.round(cam.x), y: Math.round(cam.y), z: cam.zoom })); await p.screenshot({ path: __dirname + '/cam146_far.png' });
  await p.evaluate(() => { setZoom(2.0); cam.x -= 5000; cam.y -= 5000; clampCam(); }); await p.waitForTimeout(600); out.zoomedCorner = await p.evaluate(() => { const bb = townCamBox(), x0 = iso(bb.c0, bb.r1)[0], y0 = iso(bb.c0, bb.r0)[1]; return { insideX: cam.x - W / 2 / cam.zoom >= x0 - 1, insideY: cam.y - (H / 2 - 50) / cam.zoom >= y0 - 1 }; }); await p.screenshot({ path: __dirname + '/cam146_zoomed.png' });
  // a country car close up: find one inside the camera's box at the game's own time and put the camera on it
  const car = await p.evaluate(() => { const bb = townCamBox(), o = []; const keep = { x: cam.x, y: cam.y, z: cam.zoom }; cam.zoom = 0.2; const m = iso((bb.c0 + bb.c1) / 2, (bb.r0 + bb.r1) / 2, 0); cam.x = m[0]; cam.y = m[1]; countryCars(state.t, o); cam.x = keep.x; cam.y = keep.y; cam.zoom = keep.z; const mc = (bb.c0 + bb.c1) / 2, mr = (bb.r0 + bb.r1) / 2, q = o.filter(x => x.car).sort((a, b) => Math.hypot(a.c - mc, a.r - mr) - Math.hypot(b.c - mc, b.r - mr))[0]; if (!q) return { dbg: o.length, car: o.filter(x => x.car).length, bb, t: state.t, roads: countryLayout().roads.length }; setZoom(2.4); const w = iso(q.c, q.r, 0); cam.x = w[0]; cam.y = w[1]; clampCam(); return { c: q.c, r: q.r, n: o.length }; });
  out.car = car; if (car && car.c) await p.screenshot({ path: __dirname + '/cam146_cars.png' });
  out.ERR = [...new Set(errs)].slice(0, 3); console.log(JSON.stringify(out)); await b.close();
})();
