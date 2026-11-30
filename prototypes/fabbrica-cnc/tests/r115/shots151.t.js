// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 151: screenshots on a phone (800x360) of the HUD and the shop with the version stepper, and the shop on a desktop for comparison
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [tag, w, h, mob] of [['phone', 800, 360, true], ['desk', 1280, 720, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
    await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
    await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
    await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1200);
    await p.evaluate(() => { state.toasts = []; }); await p.screenshot({ path: `${__dirname}/s151_${tag}_play.png` });
    await p.evaluate(() => { openPanel('shop'); }); await p.waitForTimeout(500); await p.screenshot({ path: `${__dirname}/s151_${tag}_shop.png` });
    if (tag === 'phone') { await p.evaluate(() => { state.panel = null; openPanel('office'); }); await p.waitForTimeout(500); await p.screenshot({ path: `${__dirname}/s151_${tag}_office.png` }); }
    console.log(tag, 'ERR', [...new Set(errs)].slice(0, 3)); await ctx.close();
  }
  await b.close();
})();
