// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.evaluate(() => localStorage.clear()); await p.reload(); await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await w(1500);
  let found = null;
  for (let k = 0; k < 40 && !found; k++) { await w(500); found = await p.evaluate(() => { const F = game.state.buildings.find(b => Object.values(b.techw || {}).some(x => !x.path.length)); if (!F) return null; goToSite(F); const t = Object.values(F.techw).find(x => !x.path.length); return [t.c, t.r]; }); }
  if (found) { await w(600); await p.evaluate(([c, r]) => { const q = iso(c, r, 0); cam.x = q[0]; cam.y = q[1] - 20; cam.zoom = 2.6; }, found); await w(400); }
  await p.screenshot({ path: __dirname + '/tech.png' }); console.log('found', found, 'ERR', errs); await b.close();
})();
