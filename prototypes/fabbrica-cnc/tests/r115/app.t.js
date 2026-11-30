// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 122 check: the app's own copy of the game (apps/workline-factory/www) on 2015 phone screens, by touch: menu, play, town, zoom, no errors
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [name, opt] of [['galaxy-s6', { viewport: { width: 640, height: 360 }, deviceScaleFactor: 4, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 7.0; SM-G920F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/80.0.3987.99 Mobile Safari/537.36' }], ['iphone-6s', { viewport: { width: 667, height: 375 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148' }]]) {
    const c = await b.newContext(opt), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://127.0.0.1:8790/index.html'); await p.waitForFunction(() => typeof hdImg === 'function' && hdImg('menu_town.jpg') && hdImg('noah0.png'), null, { timeout: 30000 }); await p.waitForTimeout(500);
    await p.screenshot({ path: __dirname + '/app_' + name + '_menu.png' });
    await p.touchscreen.tap(opt.viewport.width / 2, opt.viewport.height * 0.467); await p.waitForTimeout(1500);
    const sc = await p.evaluate(() => scene); await p.screenshot({ path: __dirname + '/app_' + name + '_play.png' });
    await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(2000); await p.evaluate(() => toggleTown()); await p.waitForTimeout(2500);
    const fps = await p.evaluate(async () => { let n = 0; const t0 = performance.now(); await new Promise(r => { const f = () => { n++; cam.x += 4 / cam.zoom; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); return +(n / 2).toFixed(1); });
    await p.screenshot({ path: __dirname + '/app_' + name + '_town.png' });
    console.log(name, 'scene after tap:', sc, 'town fps while panning:', fps, 'errors:', JSON.stringify(errs)); await c.close();
  }
  await b.close();
})();
