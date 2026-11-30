// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 136: the storekeeper takes a finished piece from the floor: bends, takes it, stands, raises it. Screenshots of the whole move, cropped on the worker
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2000);
  await p.evaluate(() => { startBuild = () => {}; startNetGroup = () => {}; });
  await p.evaluate(() => {
    const place = P => { state.placing = P; for (const [c, r] of cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r))) for (const dir of [0, 1]) { P.dir = dir; P.rotated = !!dir; if (canPlaceAt(c, r, P)) { placeAt(c, r); return true; } } state.placing = null; return false; };
    for (const t of ['T', 'F']) { buy(t, 1); if (state.placing && place(state.placing)) { const m = F.machines[F.machines.length - 1]; m.phase = 2; m.pct = [90, null, 90]; m.quality = buildQ(m); } state.mg = null; }
    crewSync(); for (let i = 0; i < 300; i++) game.step(1, false); startLine(F, pieceKey('TF', 'acc'));
  });
  await p.evaluate(() => setInterval(() => { scene = 'play'; state.mg = null; state.panel = null; }, 5));
  const shots = []; let t0 = Date.now();
  while (Date.now() - t0 < 90000 && shots.length < 9) {
    const st = await p.evaluate(() => { scene = "play"; state.mg = null; state.panel = null; state.banner = null; for (const [id, w] of Object.entries(F.haul || {})) if (w.carry && w.wait > 0 && w.liftDur > tune.handTime && w.pickFloor) { const q = iso(w.c, w.r, 0); cam.x = q[0]; cam.y = q[1] - 30; setZoom(3.2); return { u: +(1 - w.wait / w.liftDur).toFixed(2), x: 640, y: 360 }; } return null; });
    if (st) { await p.screenshot({ path: `${__dirname}/fl_${shots.length}.png`, clip: { x: 440, y: 160, width: 400, height: 400 } }); shots.push(st.u); await p.waitForTimeout(110); } else await p.waitForTimeout(60);
  }
  console.log('u at each screenshot', JSON.stringify(shots), 'ERR', [...new Set(errs)].slice(0, 3)); await b.close();
})();
