// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 145: which messages appear on screen over two minutes of a running factory (toasts, banners, floating texts), and how many at once
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1500);
  await p.evaluate(() => {
    window.__log = []; const t0 = performance.now(), T = n => +((performance.now() - t0) / 1000).toFixed(1);
    const ot = toast; toast = (m, c) => { window.__log.push([T(), 'toast', m]); return ot(m, c); };
    const ob = showBanner; showBanner = (a, s, c) => { window.__log.push([T(), 'BANNER', a + ' | ' + s]); return ob(a, s, c); };
    window.__peak = { toasts: 0, banner: 0, both: 0 }; setInterval(() => { const n = state.toasts.length; __peak.toasts = Math.max(__peak.toasts, n); if (state.banner) __peak.banner++; if (state.banner && n >= 2) __peak.both++; }, 100);
    for (const k of Object.keys(state.tools)) state.tools[k] = toolTop();
    state.speed = 3; state.skipIntro = true;
    const place = P => { state.placing = P; for (const [c, r] of cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r))) for (const dir of [0, 1]) { P.dir = dir; P.rotated = !!dir; if (canPlaceAt(c, r, P)) { placeAt(c, r); return true; } } state.placing = null; return false; };
    for (const t of ['T', 'F', 'L']) { buy(t, 1); if (state.placing && place(state.placing)) { const m = F.machines[F.machines.length - 1]; m.phase = 2; m.pct = [90, null, 90]; m.quality = buildQ(m); } state.mg = null; }
    crewSync(); startLine(F, pieceKey('TF', 'acc')); const w = whOf(F); w.orders = []; whStock(F).acc = 5;
  });
  let shots = 0; for (let i = 0; i < 1500 && shots < 4; i++) { await p.waitForTimeout(100); const n = await p.evaluate(() => state.toasts.length + (state.banner ? 2 : 0) + state.floats.length); if (n >= 2) { await p.screenshot({ path: __dirname + '/msg_' + shots + '.png' }); shots++; await p.waitForTimeout(3500); } }
  const r = await p.evaluate(() => ({ log: __log, peak: __peak })); r.ERR = [...new Set(errs)].slice(0, 3);
  console.log(r.log.map(x => x.join(' ')).join('\n')); console.log(JSON.stringify(r.peak), JSON.stringify(r.ERR)); await b.close();
})();
