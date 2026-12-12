// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 151: touch targets on every phone and tablet from 2015 on (devices151.js). For each screen and each named button: the safe half-size in dp = the largest distance from the button's centre at which taps in all eight directions still mean that button (pickButton, as the game decides). Prints the buttons under the limit per device. node touch151.t.js [limitDp] [onlyPhones]
const { chromium } = require('playwright'); const DEV = require('./devices151.js');
const LIMIT = +process.argv[2] || 20, only = process.argv[3] !== 'all';
(async () => {
  const b = await chromium.launch(); const all = {};
  for (const [name, w, h] of DEV) {
    if (only && Math.min(w / 1280, h / 720) >= 0.8) continue;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); const p = await ctx.newPage();
    await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
    await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
    await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
    await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1000);
    const res = {};
    for (const id of [null, 'shop', 'office', 'store', 'recipes', 'schema', 'crew', 'skills', 'calendar', 'ledger']) {
      await p.evaluate(id => { state.panel = null; if (id) openPanel(id); }, id); await p.waitForTimeout(300);
      res[id || 'play'] = await p.evaluate(LIM => {
        const r = document.querySelector('canvas').getBoundingClientRect(), k = r.width / W, bad = [], dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]; let n = 0, minHw = 1e9;
        for (const [nm, q] of Object.entries(ui.named)) {
          const cx = q.x + q.w / 2, cy = q.y + q.h / 2, c0 = pickButton(cx, cy); if (!c0 || c0.x !== q.x || c0.y !== q.y || c0.w !== q.w || c0.h !== q.h) continue; /* under a window: not reachable */ n++; let hw = 0;
          for (let d = 1; d <= 30; d += 1) { // dp
            const L = d / k; let ok = true;
            for (const [dx, dy] of dirs) { const x = cx + dx * L, y = cy + dy * L, bt = pickButton(x, y); if (!bt || bt.x !== q.x || bt.y !== q.y || bt.w !== q.w || bt.h !== q.h) { ok = false; break; } }
            if (!ok) break; hw = d;
          }
          minHw = Math.min(minHw, hw); if (hw < LIM) bad.push(nm + ':' + hw);
        }
        return { k: +k.toFixed(2), n, minHw, bad };
      }, LIMIT);
    }
    all[name + ' ' + w + 'x' + h] = res; await ctx.close();
    const tot = Object.values(res).reduce((a, r) => a + r.bad.length, 0), nn = Object.values(res).reduce((a, r) => a + r.n, 0);
    console.log(`${name} ${w}x${h} k=${Object.values(res)[0].k}: ${tot} of ${nn} buttons under ${LIMIT} dp`);
  }
  require('fs').writeFileSync(__dirname + '/touch151_' + (process.argv[4] || 'out') + '.json', JSON.stringify(all)); await b.close();
})();
