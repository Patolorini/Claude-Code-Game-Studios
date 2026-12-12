// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 164: difficulties - choice screen, locked automations, monthly costs and failure, ranking
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (_) {} }); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(900);
  const out = [];
  await p.keyboard.press('Enter'); await p.waitForTimeout(500); out.push('scene after Enter: ' + await p.evaluate(() => scene));
  await p.screenshot({ path: 'evidence/diffpick.png' });
  for (const id of ['difficile', 'estrema']) {
    await p.evaluate(id => { scene = 'diffpick'; }, id);
    await p.waitForTimeout(200);
    const q = await p.evaluate(id => ui.named['diff_' + id], id); await p.mouse.click(q.x + q.w / 2, q.y + q.h / 2); await p.waitForTimeout(1500);
    out.push(id + ': ' + await p.evaluate(() => JSON.stringify({ diff: state.diff, coins: state.coins, autoBuy: dv('autoBuy'), autoSell: dv('autoSell'), autoCrew: dv('autoCrew'), cost: mcfg('cost', 'T'), wage: wage(), scene })));
  }
  // month end: no staff, one site, no money -> strikes
  await p.evaluate(() => { endIntro(); scene = 'play'; state.entered = true; state.guideHidden = true; state.banner = null; goToSite(state.buildings[0]); }); await p.waitForTimeout(1500);
  await p.evaluate(() => { for (let i = 0; i < 9; i++) storePut(F, 'T', 12); F.machines.length || 0; state.coins = 300; state.t = 21 * tune.dayLength; openPanel('store'); }); await p.waitForTimeout(400); await p.screenshot({ path: 'evidence/store-sellall.png' });
  await p.evaluate(() => { state.panel = null; }); await p.waitForTimeout(300); await p.screenshot({ path: 'evidence/debt-chip-warn.png' });
  out.push('monthEnd estrema x2: ' + await p.evaluate(() => { state.coins = 0; monthEnd(); monthEnd(); return JSON.stringify({ debt: state.debt, strikes: state.strikes, scene, failed: !!state.failed }); }));
  out.push('board: ' + await p.evaluate(() => JSON.stringify((boardGet().estrema || []).map(e => [e.score, e.over]))));
  await p.screenshot({ path: 'evidence/fail.png' });
  console.log(out.join('\n'), '\nERR', errs); await b.close();
})();
