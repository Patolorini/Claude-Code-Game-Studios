// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 133 check: the minigame lessons (first time, then from the "?"), each at three moments
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200); await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(3000); await p.evaluate(() => { state.howSeen = []; console.log(F.machines.length); });
  const out = [];
  for (const ph of [0, 1, 2, 3]) {
    await p.evaluate(ph => { const m = allMachines()[0] || makeMachine(Object.keys(MACH)[0], 0, 0, 0, 999, 0, [0, 0, 0], null); if (ph === 3) state.mg = { bug: true, b: F, phase: 3, step: 'intro' }; else state.mg = { m, phase: ph, step: 'intro' }; }, ph);
    for (const ms of [700, 2300, 4600]) { await p.waitForTimeout(ms === 700 ? 700 : ms === 2300 ? 1600 : 2300); await p.screenshot({ path: `${__dirname}/how_${ph}_${ms}.png` }); }
    const st = await p.evaluate(() => state.mg.step); out.push(ph + ':' + st);
    await p.evaluate(() => { const r = ui.named && ui.named.howOk; return !!r; }).then(x => out.push('okBtn ' + x));
    await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    out.push('after ' + await p.evaluate(() => state.mg.step + ' seen ' + JSON.stringify(state.howSeen)));
    await p.screenshot({ path: `${__dirname}/how_${ph}_intro.png` });
    await p.evaluate(() => { state.mg = null; });
  }
  // again: no lesson, the "?" brings it back
  await p.evaluate(() => { state.mg = { m: allMachines()[0] || makeMachine(Object.keys(MACH)[0], 0, 0, 0, 999, 0, [0, 0, 0], null), phase: 2, step: 'intro' }; }); await p.waitForTimeout(500);
  out.push('second time ' + await p.evaluate(() => state.mg.step) + ' qbtn ' + await p.evaluate(() => JSON.stringify(ui.named && ui.named.howAgain)));
  const q = await p.evaluate(() => ui.named.howAgain); if (q) { await p.mouse.click(q.x + q.w / 2, q.y + q.h / 2); await p.waitForTimeout(400); out.push('after ? ' + await p.evaluate(() => state.mg.step)); }
  console.log(out.join('\n'), '\nERR', errs); await b.close();
})();
