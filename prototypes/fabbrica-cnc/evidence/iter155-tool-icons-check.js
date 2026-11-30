// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 155: the redrawn tool icons where the game shows them: the Attrezzi panel, the skills tree (care node), the wrench in the bolts minigame, the pliers in the net minigame, the tester in the gauges minigame, and the three at large size
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' @' + (e.stack || '').split('\n').slice(1, 3).join('>')));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); localStorage.setItem('workline_how_seen', '1'); } catch (e) {} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(900); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1200);
  const shot = async n => { await p.evaluate(() => { state.toasts = []; }); await p.waitForTimeout(250); await p.screenshot({ path: `${__dirname}/tool155_${n}.png` }); };
  await p.evaluate(() => { openPanel('tools'); }); await p.waitForTimeout(300); await shot('panel');
  await p.evaluate(() => { openPanel('skills'); state.webView = 'map'; }); await p.waitForTimeout(300); await shot('skills');
  // a big view of the three icons on the canvas
  await p.evaluate(() => { state.panel = null; window.__big = true; const f = window.drawHUD; window.drawHUD = function () { f.apply(this, arguments); ctx.fillStyle = '#3a2416'; ctx.fillRect(300, 200, 700, 300); toolIcon('W', 420, 350, 5); toolIcon('C', 650, 350, 5); toolIcon('Te', 880, 350, 5); }; }); await p.waitForTimeout(300); await shot('big');
  await p.evaluate(() => { window.drawHUD = undefined; });
  console.log('ERR', [...new Set(errs)].slice(0, 3)); await b.close();
})();
