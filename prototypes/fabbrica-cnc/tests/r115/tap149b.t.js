// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 149: real clicks on the back of the roof of a factory in the city enter it
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  const out = [];
  for (const i of [0, 1, 3]) {
    await p.evaluate(() => { if (!state.town) toggleTown(); }); await p.waitForTimeout(2200);
    const pt = await p.evaluate(i => { const s = TIERS[i].site, w = iso(s.c + s.w / 2, s.r + 0.7, (66 + Math.min(s.w, s.h) * 6) * 0.9), q = toScreen(w[0], w[1]); return { x: q[0], y: q[1], name: state.buildings.find(b => b.stage === i).name }; }, i);
    await p.mouse.click(pt.x, pt.y); await p.waitForTimeout(2200);
    out.push({ site: pt.name, entered: await p.evaluate(i => !state.town && F && F.stage === i, i) });
  }
  console.log(JSON.stringify({ out, ERR: [...new Set(errs)].slice(0, 3) })); await b.close();
})();
