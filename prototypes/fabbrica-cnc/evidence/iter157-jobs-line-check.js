// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 157: the Ufficio > Commesse page on a phone: the explaining line must sit below the tabs, never over them. Reports the tab bottom and the line's top; screenshot
const { chromium } = require('playwright');
(async () => {
  const out = {}; const b = await chromium.launch();
  for (const [tag, w, h, mob] of [['phone', 800, 360, true], ['se', 568, 320, true], ['desk', 1280, 720, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
    await p.goto((process.argv[2] || 'http://127.0.0.1:8765/index.html') + ''); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
    await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(800);
    await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(900);
    await p.evaluate(() => { state.toasts = []; openPanel('office'); state.officeTab = 'jobs'; window.__ft = []; const o = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, x, y) { if (typeof s === 'string' && s.startsWith('I pezzi finiti arrivano')) window.__ft.push(y); return o.apply(this, arguments); }; }); await p.waitForTimeout(600);
    out[tag] = await p.evaluate(() => { const t = ui.named.otab_jobs; return { tabBottom: Math.round(t.y + t.h), tabHitBottom: Math.round(t.y + t.h), lineY: Math.round(window.__ft[window.__ft.length - 1]) }; });
    out[tag].ok = out[tag].lineY - 8 >= out[tag].tabBottom - 2; out[tag].errs = [...new Set(errs)].slice(0, 2);
    await p.screenshot({ path: `${__dirname}/jobs157_${tag}.png` }); await ctx.close();
  }
  console.log(JSON.stringify(out)); await b.close();
})();
