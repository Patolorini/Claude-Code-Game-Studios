// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 132 check in play: office clerks (walking and at the desk), storekeepers and the floor, each with one hair colour
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(6000);
  const info = await p.evaluate(() => { const ks = F.clerks || []; const sit = ks.find(k => k.mode === 'sit') || ks[0]; if (sit) { const q = iso(sit.desk ? sit.desk.c : sit.x, sit.desk ? sit.desk.r : sit.y); cam.x = q[0]; cam.y = q[1]; } setZoom(2.2);
    return { clerks: ks.map(k => k.mode + ':' + ['as drawn', 'blonde', 'auburn', 'grey', 'chestnut', 'black'][hairOf('clerk', k.pal)]), tinted: HAIR_TINT.size }; });
  await p.waitForTimeout(1500); await p.screenshot({ path: __dirname + '/hair_office.png' });
  await p.evaluate(() => { const c = Object.values(F.grid).find(o => o.kind === 'src') ; const all = Object.entries(F.grid).find(([k, o]) => o.kind === 'src'); if (all) { const [cc, rr] = all[0].split(',').map(Number); const q = iso(cc, rr); cam.x = q[0]; cam.y = q[1]; } setZoom(1.6); });
  await p.waitForTimeout(4000); await p.screenshot({ path: __dirname + '/hair_floor.png' });
  const t2 = await p.evaluate(() => [...HAIR_TINT.keys()].map(k => k.split('|')[0].replace('.png', '')).filter((v, i, a) => a.indexOf(v) === i).join(' '));
  console.log(JSON.stringify(info), '\ntinted:', t2, '\nERR', errs); await b.close();
})();
