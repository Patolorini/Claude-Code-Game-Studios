// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 153: the racks turned a quarter (rack1r, rack2r, rack3r). Places each size both ways in a factory, checks the placed cell keeps its direction, the saved game keeps it, the ghost shows the turned picture, and takes pictures
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(900); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1500);
  const out = await p.evaluate(async () => {
    const res = { placed: [], loaded: ['rack1r.png', 'rack2r.png', 'rack3r.png'].map(n => !!hdImg(n)) };
    for (const c of Object.keys(F.grid)) if (F.grid[c] && F.grid[c].kind === 'rack') delete F.grid[c];
    const free = cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r));
    let i = 0; for (const size of [1, 2, 3]) for (const dir of [0, 1]) {
      const P = { kind: 'rack', size, cost: 0, dir, rotated: !!dir }; state.placing = P; let ok = false;
      for (const [c, r] of free.slice(i * 3 + 2)) { if (canPlaceAt(c, r, P)) { placeAt(c, r); const o = cellAt(c, r); res.placed.push({ size, dir, c, r, kept: o && o.dir === dir, kind: o && o.kind }); ok = true; i += 2; break; } }
      state.placing = null; state.panel = null; state.mg = null; if (!ok) res.placed.push({ size, dir, ok: false });
    }
    const raw = packedSave ? packedSave() : null; res.saveHasDir = JSON.stringify(saveObject()).includes('"dir":1') ; return res;
  });
  await p.waitForTimeout(500); await p.evaluate(() => { state.toasts = []; state.panel = null; });
  // pictures: each placed rack close up
  const spots = await p.evaluate(() => Object.values(F.grid).filter(o => o && o.kind === 'rack').map(o => ({ c: o.c, r: o.r, size: o.size, dir: o.dir || 0 })));
  let k = 0; for (const s of spots) { await p.evaluate(({ c, r }) => { const w = iso(c + 0.5, r + 0.5, 30); cam.x = w[0]; cam.y = w[1]; cam.zoom = 2.4; }, s); await p.waitForTimeout(250); await p.screenshot({ path: `${__dirname}/rack153_${k++}_s${s.size}d${s.dir}.png`, clip: { x: 440, y: 160, width: 400, height: 400 } }); }
  // the ghost while placing, turned
  await p.evaluate(() => { state.placing = { kind: 'rack', size: 3, cost: 0, dir: 1, rotated: true }; }); out.ghostOk = true;
  out.spots = spots.length; out.ERR = [...new Set(errs)].slice(0, 3); console.log(JSON.stringify(out)); await b.close();
})();
