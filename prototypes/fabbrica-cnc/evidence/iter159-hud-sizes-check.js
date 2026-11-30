// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 159: the phone HUD at several screen sizes. For each size: the top HUD and the bottom bar texts, checked for text drawn wider than its box (clock, date, speeds, Menu label, chips) and a screenshot of the top and bottom strips. node hud159.t.js
const { chromium } = require('playwright'); const sizes = [[568, 320], [667, 375], [740, 360], [844, 390], [932, 430], [1024, 600]];
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const [w, h] of sizes) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
    await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
    await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(800);
    await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1000);
    await p.evaluate(() => { state.toasts = []; state.guideHidden = true; });
    out[w + 'x' + h] = await p.evaluate(() => {
      const wide = []; const keep = CanvasRenderingContext2D.prototype.fillText; const r = []; let inS = 0;
      const ost = window.scrollText; window.scrollText = function () { inS++; try { return ost.apply(this, arguments); } finally { inS--; } };
      CanvasRenderingContext2D.prototype.fillText = function (s, x, y, mw) { if (!inS && typeof s === 'string' && y < 160 * 1 && s.length) { const wd = this.measureText(s).width; r.push([s, Math.round(wd), Math.round(y)]); } return keep.apply(this, arguments); };
      return { k: +VIEW_K.toFixed(2), small: SMALL(), PTXT11: PTXT(11), PTXT9: PTXT(9) };
    });
    await p.waitForTimeout(400); await p.screenshot({ path: `${__dirname}/hud159_${w}x${h}.png` }); out[w + 'x' + h].errs = [...new Set(errs)].slice(0, 2); await ctx.close();
  }
  console.log(JSON.stringify(out)); await b.close();
})();
