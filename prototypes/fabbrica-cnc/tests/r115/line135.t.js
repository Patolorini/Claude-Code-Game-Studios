// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 136 check: changing a line's recipe while its machines hold pieces must not block the line; and a piece that goes to a job earns no sale money
// node line135.t.js [url]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2000);
  const out = {};
  out.setup = await p.evaluate(() => {
    const place = P => { state.placing = P; for (const [c, r] of cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r))) for (const dir of [0, 1]) { P.dir = dir; P.rotated = !!dir; if (canPlaceAt(c, r, P)) { placeAt(c, r); return true; } } state.placing = null; return false; };
    const made = [];
    for (const t of ['T', 'L', 'F', 'D']) { buy(t, 1); if (state.placing && place(state.placing)) { const m = F.machines[F.machines.length - 1]; m.phase = 2; m.pct = [90, null, 90]; m.quality = buildQ(m); made.push(t); } state.mg = null; }
    return { made, crew: crewIn(F, 'mag').length, mach: F.machines.length };
  });
  await p.evaluate(() => { state.t = state.t; });
  out.start = await p.evaluate(() => { for (const m of F.machines) { const cw = crewIn(F, 'none')[0]; } crewSync(); for (let i = 0; i < 400; i++) game.step(1, false); return { ops: F.machines.map(m => m.type + (m.op ? '+' : '-')).join(' ') }; });
  out.line1 = await p.evaluate(() => { startLine(F, pieceKey('TF', 'acc')); for (let i = 0; i < 60 * 25; i++) game.step(1, false); return { lines: linesOf(F).map(l => l.key), held: F.machines.map(m => m.type + ':' + (m.cur ? 'c' : '') + (m.inbox ? 'i' : '') + (m.out ? 'o' + m.out.ops : '')).join(' '), sold: state.sold }; });
  // change the recipe while pieces sit in the machines
  out.change = await p.evaluate(() => {
    const first = F.machines.find(m => m.out); const lines = linesOf(F).slice(); for (const l of lines) stopLine(F, l.id);
    const soldBefore = state.sold; startLine(F, pieceKey('FT', 'acc'));
    const stuckAt = []; for (let s = 0; s < 6; s++) { for (let i = 0; i < 60 * 20; i++) game.step(1, false); stuckAt.push(F.machines.map(m => m.type + ':' + (m.cur ? 'c' : '') + (m.inbox ? 'i' : '') + (m.out ? 'o' + m.out.ops : '')).join(' ') + ' | sold ' + (state.sold - soldBefore)); }
    return { hadOutBefore: !!first, soldAfter2min: state.sold - soldBefore, snapshots: stuckAt, lines: linesOf(F).map(l => l.key) };
  });
  // a job: pieces that go to the job are not also sold
  out.job = await p.evaluate(() => { try {
    const J = jobsOf(); const key = pieceKey('T', 'acc'); const j = { id: 9001, client: 'Prova', name: 'Barre tagliate', seq: 'T', mat: 'acc', qty: 3, done: 0, coins: 500, xp: 10, locked: false }; J.active.push(j);
    const crate = Object.values(F.grid).find(o => o.kind === 'crate' || o.kind === 'wh') || { c: 0, r: 0 }; const before = { coins: state.coins, sold: state.sold, earned: state.earned };
    const it = newItem('acc'); it.ops = 'T'; it.qs = [0.5]; sell(it, crate);
    const after = { coins: state.coins - before.coins, sold: state.sold - before.sold, jobDone: j.done };
    J.active = J.active.filter(x => x !== j); return after; } catch (e) { return 'threw ' + e.message; } });
  console.log(JSON.stringify(out, null, 1)); console.log('ERR', [...new Set(errs)].slice(0, 5)); await b.close();
})();
