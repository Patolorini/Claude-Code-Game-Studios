// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
const tag = process.argv[2] || 'j';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.evaluate(() => localStorage.clear()); await p.reload(); await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; goToSite(game.state.buildings[4]); }); await w(800); await p.evaluate(() => toggleTown()); await w(1500);
  const J = await p.evaluate(() => { const roads = NET_MARKS.roads, out = []; roads.forEach((a, i) => roads.forEach((o, k) => { if (k <= i) return; for (const q of [a.pts[0], a.pts[a.pts.length - 1]]) if (o.pts.some(z => Math.hypot(z[0] - q[0], z[1] - q[1]) < 0.8) && !out.some(x => Math.hypot(x[0] - q[0], x[1] - q[1]) < 3)) out.push([q[0], q[1], a.prio, o.prio]); })); return out; });
  console.log(J.length, JSON.stringify(J.slice(0, 12)));
  for (let n = 0; n < Math.min(8, J.length); n++) { const j = J[n * Math.floor(J.length / 8) || n];
    await p.evaluate(j => { const q = iso(j[0], j[1], 0); cam.x = q[0]; cam.y = q[1]; cam.zoom = 2.2; }, j); await w(600);
    await p.screenshot({ path: __dirname + '/' + tag + n + '.png', clip: { x: 340, y: 160, width: 600, height: 400 } }); }
  console.log('ERR', errs); await b.close();
})();
