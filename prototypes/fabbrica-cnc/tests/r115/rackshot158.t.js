const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); for (const [tag, w, h, mob] of [['phone', 800, 360, true], ['desk', 1280, 720, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
    await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
    await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(800);
    await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1000);
    await p.evaluate(() => { const P = { kind: 'rack', size: 2, cost: 0, dir: 0 }; state.placing = P; const free = cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r)); for (const [c, r] of free.slice(30)) if (canPlaceAt(c, r, P)) { placeAt(c, r); break; } state.placing = null; state.panel = null; state.mg = null; const o = Object.values(F.grid).find(x => x && x.kind === 'rack'); state.toasts = []; if (o) { state.rackSel = K(o.c, o.r); openPanel('rack'); } }); await p.waitForTimeout(400);
    await p.screenshot({ path: `${__dirname}/rackmenu158_${tag}.png` }); await ctx.close();
  } await b.close();
})();
