// PROTOTYPE - NOT FOR PRODUCTION
// Screens of the real game for the tutorial video (video-src/assets/*.jpg): node tutshots.t.js
const { chromium } = require('playwright'); const path = require('path');
const OUT = path.join(__dirname, '..', '..', 'video-src', 'assets');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const shot = async n => { await p.waitForTimeout(450); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 86 }); console.log('shot', n); };
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(4200); await shot('title');
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; state.howSeen = [0, 1, 2, 3]; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2200);
  // the shop with the first generation (belt-driven) machines
  await p.evaluate(() => { state.shopMk = {}; for (const t of ORDER) state.shopMk[t] = 1; openPanel('shop'); state.shopTab = 0; }); await shot('shop'); await p.evaluate(() => { state.panel = null; });
  // machines, crew, two lines
  await p.evaluate(() => {
    const place = P => { state.placing = P; for (const [c, r] of cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r))) for (const dir of [0, 1]) { P.dir = dir; P.rotated = !!dir; if (canPlaceAt(c, r, P)) { placeAt(c, r); return true; } } state.placing = null; return false; };
    for (const [t, k] of [['T', 1], ['T', 1], ['L', 2], ['F', 2], ['D', 1]]) { buy(t, k); if (state.placing && place(state.placing)) { const m = F.machines[F.machines.length - 1]; m.phase = 2; m.pct = [92, null, 90]; m.quality = buildQ(m); m.mk = k; } state.mg = null; }
    crewSync(); for (let i = 0; i < 300; i++) game.step(1, false); startLine(F, pieceKey('TL', 'acc')); startLine(F, pieceKey('TF', 'acc'));
    for (let i = 0; i < 60 * 70; i++) game.step(1, false);
  });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const m = F.machines.find(x => x.type === 'L'); const q = iso(m.c + 1, m.r + 1, 0); cam.x = q[0]; cam.y = q[1]; setZoom(1.5); }); await p.waitForTimeout(2500); await shot('factory');
  await p.evaluate(() => { openPanel('crew'); }); await shot('crew'); await p.evaluate(() => { state.panel = null; });
  await p.evaluate(() => { state.panel = 'recipes'; state.recView = 'lines'; }); await shot('lines'); await p.evaluate(() => { state.recView = 'book'; }); await shot('recipes'); await p.evaluate(() => { state.panel = null; });
  await p.evaluate(() => { openPanel('schema'); }); await shot('schema'); await p.evaluate(() => { state.panel = null; });
  // minigames
  const mg = async (phase, prep, name) => { await p.evaluate(([ph, prep]) => { const m = F.machines.find(x => x.type === 'D'); state.mg = { m, phase: ph, step: 'intro' }; beginPhase(); for (let i = 0; i < 25; i++) game.step(1, true); if (prep) eval(prep); }, [phase, prep]); await shot(name); await p.evaluate(() => { state.mg = null; }); };
  await mg(0, "tapBolt(0); tapBolt(0); game.step(5, true);", 'mg_bolts');
  await mg(1, "const g = state.mg; const h = g.path[g.path.length - 1]; netDragTo(Math.min(g.gc - 1, h[0] + 5), Math.min(g.gr - 1, h[1] + 1)); game.step(3, true);", 'mg_cable');
  await mg(2, "game.step(40, true);", 'mg_dials');
  await p.evaluate(() => { const m = F.machines.find(x => x.type === 'D'); state.howSeen = []; state.mg = { m, phase: 0, step: 'intro' }; }); await p.waitForTimeout(2200); await shot('lesson'); await p.evaluate(() => { state.mg = null; state.howSeen = [0, 1, 2, 3]; });
  // jobs
  await p.evaluate(() => { const J = jobsOf(); J.active = []; J.offers = []; const mk = (id, c, n, seq, qty, coins, big) => ({ id, client: c, name: n, seq, mat: 'acc', qty, done: 0, coins, xp: 40, locked: false, big }); J.active.push(Object.assign(mk(8101, 'Officine Di Giacopo', 'Perno tornito', 'TL', 6, 2400, true), { done: 2 })); J.offers.push(mk(8102, 'Meccanica Rossi', 'Barra fresata', 'TF', 4, 1500), mk(8103, 'Bottega Neri', 'Barra tagliata', 'T', 8, 700)); openPanel('office'); state.officeTab = 'jobs'; }); await shot('jobs'); await p.evaluate(() => { state.panel = null; jobsOf().active = []; jobsOf().offers = []; });
  await p.evaluate(() => { openPanel('skills'); state.webView = 'map'; }); await shot('skills'); await p.evaluate(() => { state.panel = null; });
  await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(2500); await shot('town');
  console.log('ERR', [...new Set(errs)].slice(0, 5)); await b.close();
})();
