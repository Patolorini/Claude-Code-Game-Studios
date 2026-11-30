// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 123 check in play: real clicks on each machine of a sandbox factory at three zooms: on its drawing the machine panel opens, on the empty floor of its footprint it does not
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const B = game.state.buildings[game.state.buildings.length - 1]; goToSite(B); }); await p.waitForTimeout(1500);
  const placed = await p.evaluate(() => { const kinds = Object.keys(MK_FP), out = []; let n = 0;
    for (let r = 0; r < 60 && n < 10; r++) for (let c = 0; c < 60 && n < 10; c++) { const type = kinds[n % kinds.length], mk = 1 + (n % 5), dir = n % 2; if (fitsAt(c, r, mk, dir, null, type)) { const m = makeMachine(type, c, r, dir, undefined, 2); m.mk = mk; m.phase = 2; m.input = defaultInput(m, F); F.machines.push(m); placeMachineCells(m); out.push(type + mk); n++; } }
    return out; }); console.log('placed', JSON.stringify(placed)); await p.waitForTimeout(800);
  const res = { onDrawing: 0, onDrawingOpened: 0, onEmptyFloor: 0, onEmptyFloorOpened: 0, eg: [] };
  for (const z of [0.8, 1.2, 2.0]) {
        await p.evaluate(z => setZoom(z), z); await p.waitForTimeout(300);
    const list = await p.evaluate(() => { const out = []; for (const m of F.machines.filter(m => m.phase >= 2)) { const [fw, fh] = fpOf(m), im = machImg(m.type, m.mk || 1); if (!im) continue;
        const [dw, dh] = machDrawSize(im, fw, fh, m.mk || 1), k = dw / ((fw + fh) * TW / 2 * tune.machSpriteFit), cx = (iso(m.c, m.r + fh)[0] + iso(m.c + fw, m.r)[0]) / 2, cy = iso(m.c + fw / 2, m.r + fh / 2)[1], by = cy + (iso(m.c + fw, m.r + fh)[1] - 1 - cy) * k;
        const draw = toScreen(cx, by - dh * 0.45); cam.x = cam.x; const corners = [[m.c + 0.2, m.r + fh - 0.2], [m.c + fw - 0.2, m.r + 0.2], [m.c + fw - 0.2, m.r + fh - 0.2]].map(q => iso(q[0], q[1])); // the left, right and front corners of its footprint
        const free = corners.find(q => !F.machines.some(o => machHit(o, q[0], q[1]))); // one of them that no machine's drawing covers: bare floor of this machine's footprint
        out.push({ id: m.type + (m.mk || 1), draw, floor: free ? toScreen(free[0], free[1]) : [0, 0], floorFree: !!free, oldWouldOpen: free ? (() => { const h = machineTopM(m.type, m.mk), [x0] = iso(m.c + 0.05, m.r + fh - 0.05), [x1] = iso(m.c + fw - 0.05, m.r + 0.05), y0 = iso(m.c, m.r, h)[1], y1 = iso(m.c + fw, m.r + fh, 0)[1]; return free[0] >= x0 && free[0] <= x1 && free[1] >= y0 && free[1] <= y1; })() : false }); } return out; });
    for (const t of list) {
      if (t.draw[1] < 110 || t.draw[1] > 600 || t.draw[0] < 10 || t.draw[0] > 1270) continue;
      await p.evaluate(() => { game.state.panel = null; game.state.sel = null; }); await p.mouse.click(t.draw[0], t.draw[1]); await p.waitForTimeout(150);
      const o1 = await p.evaluate(() => game.state.panel === 'machine'); res.onDrawing++; if (o1) res.onDrawingOpened++; else if (res.eg.length < 8) res.eg.push(`zoom ${z} ${t.id}: click on its drawing at ${t.draw.map(Math.round)} did not open it; panel ${await p.evaluate(() => game.state.panel)}, noah near ${await p.evaluate(([x, y]) => { const q = noahScreen(); return q ? Math.round(Math.hypot(q[0] - x, q[1] - y)) : -1; }, t.draw)}, machine under it ${await p.evaluate(([x, y]) => { const w = toWorld(x, y); const m = F.machines.find(m => machHit(m, w[0], w[1])); return m ? m.type + (m.mk || 1) : 'none'; }, t.draw)}`);
      if (!t.floorFree || t.floor[1] < 110 || t.floor[1] > 600) continue;
      await p.evaluate(() => { game.state.panel = null; game.state.sel = null; }); await p.mouse.click(t.floor[0], t.floor[1]); await p.waitForTimeout(150);
      const o2 = await p.evaluate(() => game.state.panel === 'machine'); res.onEmptyFloor++; if (t.oldWouldOpen) res.emptyFloorTheOldTapAreaCovered = (res.emptyFloorTheOldTapAreaCovered || 0) + 1; if (o2) { res.onEmptyFloorOpened++; if (res.eg.length < 8) res.eg.push(`zoom ${z} ${t.id}: click on the empty floor opened it`); }
    }
  }
  await p.evaluate(() => { game.state.panel = null; setZoom(1.6); }); await p.waitForTimeout(600);
  const ov = await p.evaluate(() => { const boxes = [], pts = []; for (const m of F.machines) { const [fw, fh] = fpOf(m), h = machineTopM(m.type, m.mk); const [x0] = iso(m.c + 0.05, m.r + fh - 0.05), [x1] = iso(m.c + fw - 0.05, m.r + 0.05), y0 = iso(m.c, m.r, h)[1], y1 = iso(m.c + fw, m.r + fh, 0)[1]; boxes.push([...toScreen(x0, y0), ...toScreen(x1, y1)]); }
    for (let y = 110; y < 600; y += 4) for (let x = 0; x < 1280; x += 4) { const w = toWorld(x, y); if (F.machines.some(m => machHit(m, w[0], w[1]))) pts.push([x, y]); } return { boxes, pts }; });
  await p.screenshot({ path: __dirname + '/tap_factory.png' }); require('fs').writeFileSync(__dirname + '/tap_overlay.json', JSON.stringify(ov));
  console.log(JSON.stringify(res), 'ERR', errs); await b.close();
})();
