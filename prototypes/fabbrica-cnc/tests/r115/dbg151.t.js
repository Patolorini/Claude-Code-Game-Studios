const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 800, height: 360 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1000);
  await p.evaluate(() => { openPanel('office'); }); await p.waitForTimeout(400);
  console.log(JSON.stringify(await p.evaluate(() => { const k = document.querySelector('canvas').getBoundingClientRect().width / W, q = ui.named.close, cx = q.x + q.w / 2, cy = q.y + q.h / 2, out = { k, q, VIEW_K, phone: SMALL(), want: tune.phoneTouch / VIEW_K, res: [] }; for (const d of [8, 12, 15, 18, 22]) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1]]) { const L = d / k, bt = pickButton(cx + dx * L, cy + dy * L); out.res.push([d, dx, dy, bt ? [bt.x, bt.y, bt.w, bt.h].map(Math.round).join(',') : null]); } return out; })));
  await b.close();
})();
