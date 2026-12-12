// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 163: Ordine del giorno (3 steps, pays at once, saved), shorter recipe book, accessibility switches in the pause menu
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (_) {} }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2500);
  const out = [];
  const D = await p.evaluate(() => { newDaily(); const d = state.daily; return { name: d.name, key: d.key, tier: d.tier }; }); out.push('daily ' + JSON.stringify(D));
  const run = n => p.evaluate(n => { const d = state.daily, c0 = state.coins; for (let i = 0; i < n; i++) dailyDeliver({ ops: d.seq, mat: d.mat, qs: [] }); return { done: d.done, tier: d.tier, coins: state.coins - c0 }; }, n);
  out.push('6 pieces ' + JSON.stringify(await run(6))); out.push('+6 ' + JSON.stringify(await run(6))); out.push('+6 ' + JSON.stringify(await run(6)));
  out.push('saved ' + await p.evaluate(() => { save(); return JSON.stringify((wlParse(localStorage.getItem(SAVE_KEY)) || {}).daily).slice(0, 80); }));
  await p.evaluate(() => { newDaily(); state.dailyOpen = true; }); await p.waitForTimeout(300); await p.screenshot({ path: 'evidence/daily-chip.png' });
  await p.evaluate(() => { state.dailyOpen = false; openPanel('recipes'); }); await p.waitForTimeout(400); await p.screenshot({ path: 'evidence/recipes-short.png' });
  out.push('recipes hidden line ok: ' + await p.evaluate(() => state.panel));
  await p.evaluate(() => { state.panel = null; scene = 'pause'; }); await p.waitForTimeout(400);
  const tap = async n => { const q = await p.evaluate(n => ui.named[n], n); await p.mouse.click(q.x + q.w / 2, q.y + q.h / 2); await p.waitForTimeout(300); };
  await tap('accSlow'); await tap('accCalm'); out.push('acc ' + await p.evaluate(() => JSON.stringify(ACC) + ' pen ' + pen(1)));
  await p.screenshot({ path: 'evidence/pause-access.png' });
  await p.evaluate(() => { ACC.slow = false; ACC.calm = false; scene = 'play'; });
  console.log(out.join('\n'), '\nERR', errs); await b.close();
})();
