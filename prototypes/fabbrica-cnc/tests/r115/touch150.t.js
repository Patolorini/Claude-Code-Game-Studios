// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 151: touch target sizes on a phone. Opens each screen at 800x360 dp (a 20:9 phone held sideways) and lists the buttons smaller than 44 dp (the platform guideline is 44 pt iOS / 48 dp Android), as the player's finger sees them
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 800, height: 360 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); localStorage.setItem('workline_how_seen', '1'); } catch (e) {} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(900); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1500);
  const out = {}; const scan = async name => { out[name] = await p.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(), k = r.width / W; const small = []; let n = 0; for (const [nm, q] of Object.entries(ui.named)) { n++; const w = q.w * k, h = q.h * k; if (Math.min(w, h) < 44) small.push(nm + ':' + Math.round(w) + 'x' + Math.round(h)); } return { k: +k.toFixed(2), named: n, small }; }); };
  await scan('play');
  for (const id of ['shop', 'office', 'store', 'recipes', 'schema', 'crew', 'skills', 'calendar', 'ledger']) { await p.evaluate(id => { state.panel = null; openPanel(id); }, id); await p.waitForTimeout(350); await scan(id); }
  await p.evaluate(() => { state.panel = null; }); console.log(JSON.stringify(out, null, 1)); await b.close();
})();
