// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 152: the shop in the states a new player meets: locked machines, too few coins, no power left, no room; desktop and phone
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [tag, w, h, mob] of [['phone', 800, 360, true], ['desk', 1280, 720, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
    await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
    await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
    await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1000);
    await p.evaluate(() => { state.level = 6; state.coins = 3000; state.shopMk = {}; for (const t of ORDER) state.shopMk[t] = 2; state.toasts = []; openPanel('shop'); }); await p.waitForTimeout(500);
    await p.screenshot({ path: `${__dirname}/s152_${tag}_early.png` });
    const r = await p.evaluate(() => { const o = {}; for (const t of ORDER) { const a = ui.named['buy' + t], pv = ui.named['mkPrev' + t], nx = ui.named['mkNext' + t]; o[t] = { buy: !!a, prev: !!pv, next: !!nx }; } return o; });
    console.log(tag, JSON.stringify(r), 'ERR', [...new Set(errs)].slice(0, 3)); await ctx.close();
  }
  await b.close();
})();
