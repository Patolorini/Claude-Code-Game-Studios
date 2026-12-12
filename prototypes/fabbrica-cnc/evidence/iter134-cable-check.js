// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 134: the cable penalty, before and after: head beside obstacles on both forward neighbours, a finger held down
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); }); await p.waitForTimeout(800); await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const m = allMachines()[0] || makeMachine(Object.keys(MACH)[0], 0, 0, 0, 998, 1, [80, null, null], null); state.mg = { m, phase: 1, step: 'intro' }; beginPhase(); const mg = state.mg;
    mg.grid = Array.from({ length: mg.gr }, () => Array(mg.gc).fill(0)); const h = mg.path[mg.path.length - 1]; const o1 = [h[0] + 1, h[1]], o2 = h[1] + 1 < mg.gr ? [h[0], h[1] + 1] : [h[0], h[1] - 1]; mg.grid[o1[1]][o1[0]] = 1; mg.grid[o2[1]][o2[0]] = 1;
    const tc = h[0] + 4, tr = o2[1] > h[1] ? Math.min(mg.gr - 1, h[1] + 4) : Math.max(0, h[1] - 4); const steps = [];
    for (let i = 0; i < 60; i++) { netDragTo(tc, tr); if (i === 0 || i === 1 || i === 59) steps.push(+mg.pen.toFixed(2)); }
    const res = { gridRows: mg.gr, head: h, obstacles: [o1, o2], penAfterCall1_2_60: steps, floorPercent: mgPct({ ...mg, elapsed: 0, pen: mg.pen, par: mg.par }) }; state.mg = null; return res; });
  console.log(JSON.stringify(r)); console.log('ERR', errs); await b.close();
})();
