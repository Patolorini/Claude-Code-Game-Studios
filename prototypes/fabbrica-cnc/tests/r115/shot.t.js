// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
const tag = process.argv[2] || 'before';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.evaluate(() => localStorage.clear()); await p.reload(); await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; goToSite(game.state.buildings[4]); }); await w(800);
  await p.evaluate(() => toggleTown()); await w(800);
  await p.waitForFunction(() => PX_FILES.every(n => { const i = hdImg(n); return i && i.complete; }), null, { timeout: 30000 }).catch(() => {});
  for (const [i, z] of [[4, 1.8], [2, 1.8], [0, 1.8]]) {
    await p.evaluate(([i, z]) => { const s = TIERS[i].site, q = iso(s.c + s.w / 2 + 4, s.r + s.h / 2, 0); cam.x = q[0]; cam.y = q[1]; cam.zoom = z; }, [i, z]); await w(700);
    await p.screenshot({ path: __dirname + '/' + tag + '_site' + i + '.png' });
  }
  await p.evaluate(() => { const q = iso(PIAZZA.c, PIAZZA.r, 0); cam.x = q[0]; cam.y = q[1]; cam.zoom = 0.9; }); await w(700); await p.screenshot({ path: __dirname + '/' + tag + '_centre.png' });
  await p.evaluate(() => { const C = countryLayout(), rd = C.roads[0], q = iso(rd.from[0] + rd.dir[0] * 4, rd.from[1] + rd.dir[1] * 4, 0); cam.x = q[0]; cam.y = q[1]; cam.zoom = 1.4; }); await w(700); await p.screenshot({ path: __dirname + '/' + tag + '_country.png' });
  console.log('ERR', errs); await b.close();
})();
