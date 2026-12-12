// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.evaluate(() => localStorage.clear()); await p.reload(); await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; goToSite(game.state.buildings[4]); }); await w(800); await p.evaluate(() => toggleTown()); await w(1500);
  const D = await p.evaluate(() => townLayout().drives.map(d => [d.pts[0][0], d.pts[0][1], d.of.kind || 'house']));
  console.log(D.length, JSON.stringify(D));
  const pick = [0, 3, 6, 9, 12, 15].filter(i => i < D.length);
  let n = 0; for (const i of pick) { await p.evaluate(j => { const q = iso(j[0], j[1], 0); cam.x = q[0]; cam.y = q[1]; cam.zoom = 1.6; }, D[i]); await w(600); await p.screenshot({ path: __dirname + '/d' + (n++) + '.png', clip: { x: 240, y: 110, width: 800, height: 500 } }); }
  console.log('ERR', errs); await b.close();
})();
