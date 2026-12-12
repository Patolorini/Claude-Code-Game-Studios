// PROTOTYPE - NOT FOR PRODUCTION
// The city's ground must cover the whole picture on every frame while the camera zooms in (tiles of the new scale not yet made). The picture is not cleared between frames, so a gap in the ground showed ghosts, a brown build-up of the warm light and vignette, or the dark behind. Samples the alpha of the low-res picture after each drawTownGround, at full speed and with slow frames. node tilegap155.t.js [port]
const { chromium } = require('playwright');
const port = +process.argv[2] || process.env.PORT || 8765;
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const [seed, slow] of [[16, 0], [40, 0], [16, 150], [3, 60]]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
    await p.goto(`http://127.0.0.1:${port}/index.html?seed=${seed}&world=${seed + 11}`); await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
    await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
    await p.evaluate(slow => { window.GAPS = []; const o = drawTownGround; drawTownGround = function (t) { o(t); const c = ctx.canvas, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let gap = 0; for (let y = 2; y < c.height; y += 16) for (let x = 2; x < c.width; x += 16) if (d[(y * c.width + x) * 4 + 3] < 255) gap++; GAPS.push(gap); if (slow) { const e = performance.now() + slow; while (performance.now() < e); } }; toggleTown(); }, slow);
    await p.waitForTimeout(3000);
    const g = await p.evaluate(() => GAPS), withGap = g.filter(x => x > 0).length;
    console.log(`seed ${seed} slow ${slow}: ${g.length} frames, ${withGap} with a gap in the ground`); if (withGap || g.length < 5 || errs.length) { bad++; if (errs.length) console.log('ERR', errs[0]); } await p.close();
  }
  await b.close(); console.log('ERRORS', bad); process.exit(bad ? 1 : 0);
})();
