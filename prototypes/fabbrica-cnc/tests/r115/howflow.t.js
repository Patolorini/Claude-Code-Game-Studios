// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 133: a new player's first assembly with taps only: lesson -> "Ho capito" -> "Inizia" -> playing; the lesson does not come back
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (_) {} }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2500);
  const tap = async n => { const q = await p.evaluate(n => ui.named[n], n); await p.mouse.click(q.x + q.w / 2, q.y + q.h / 2); await p.waitForTimeout(400); };
  await p.evaluate(() => { state.howSeen = []; const m = makeMachine(Object.keys(MACH)[0], 0, 0, 0, 998, 1, [80, null, null], null); m.techTried = true; startBuild(m); }); await p.waitForTimeout(500);
  const out = ['open: ' + await p.evaluate(() => state.mg.step)];
  await tap('howOk'); out.push('after Ho capito: ' + await p.evaluate(() => state.mg.step));
  out.push('one tap starts the game (no second Inizia): ' + await p.evaluate(() => state.mg.step + ' dials ' + (state.mg.dials || []).length));
  await p.evaluate(() => { state.mg = null; startBuild(makeMachine(Object.keys(MACH)[0], 0, 0, 0, 997, 1, [80, null, null], null), true); }); await p.waitForTimeout(400);
  out.push('next time: ' + await p.evaluate(() => state.mg.step) + ', saved ' + await p.evaluate(() => (wlParse(localStorage.getItem(SAVE_KEY)) || {}).howSeen));
  console.log(out.join('\n'), '\nERR', errs); await b.close();
})();
