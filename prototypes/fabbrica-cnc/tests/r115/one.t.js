// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
const pts = JSON.parse(process.argv[2]), tag = process.argv[3] || 'one', z = +(process.argv[4] || 2.4);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.evaluate(() => localStorage.clear()); await p.reload(); await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; goToSite(game.state.buildings[4]); }); await w(1500); await p.evaluate(() => { if (!game.state.town) toggleTown(); }); await w(1500);
  let n = 0; for (const j of pts) { await p.evaluate(([j, z]) => { const q = iso(j[0], j[1], 0); cam.x = q[0]; cam.y = q[1]; cam.zoom = z; }, [j, z]); await w(600); await p.screenshot({ path: __dirname + '/' + tag + (n++) + '.png' }); }
  console.log('ERR', errs); await b.close();
})();
