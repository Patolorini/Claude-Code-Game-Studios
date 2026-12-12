// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 131 check in play: a factory floor of operators with different hair; each keeps one colour at the machine and walking
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => { const ops = crewOf(F).filter(c => c.job === 'mach' || c.job === 'none'); const counts = {}; for (const c of ops) { const v = ((c.id * 7 + 3) % HAIR.length + HAIR.length) % HAIR.length; counts[['as drawn', 'blonde', 'auburn', 'grey', 'chestnut', 'black'][v]] = (counts[['as drawn', 'blonde', 'auburn', 'grey', 'chestnut', 'black'][v]] || 0) + 1; }
    const cell = Object.values(F.idlew || {})[0]; if (cell) { const q = iso(cell.c, cell.r); cam.x = q[0]; cam.y = q[1]; } setZoom(2.0); return { operators: ops.length, counts }; });
  await p.waitForTimeout(800); await p.screenshot({ path: __dirname + '/hair_play.png' });
  console.log(JSON.stringify(r), 'ERR', errs); await b.close();
})();
