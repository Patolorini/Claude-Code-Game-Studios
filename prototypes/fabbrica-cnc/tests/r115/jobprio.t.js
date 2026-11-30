// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 137 check: a client's job comes before a recipe that is already running
// node jobprio.t.js [url]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2000);
  await p.evaluate(() => {
    const place = P => { state.placing = P; for (const [c, r] of cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r))) for (const dir of [0, 1]) { P.dir = dir; P.rotated = !!dir; if (canPlaceAt(c, r, P)) { placeAt(c, r); return true; } } state.placing = null; return false; };
    for (const t of ['T', 'L', 'F']) { buy(t, 1); if (state.placing && place(state.placing)) { const m = F.machines[F.machines.length - 1]; m.phase = 2; m.pct = [90, null, 90]; m.quality = buildQ(m); } state.mg = null; }
    crewSync(); for (let i = 0; i < 300; i++) game.step(1, false);
  });
  const snap = () => `lines ${linesOf(F).map(l => l.key + (l.forJob ? '*' : '')).join(',') || '-'} | paused ${(jobsOf().paused || []).map(e => e.key).join(',') || '-'} | machines ${F.machines.map(m => m.type + (m.line != null ? ':L' + m.line : '')).join(' ')}`;
  const out = {};
  const newJob = (seq, qty = 3) => ({ id: 7000 + Math.floor(Math.random() * 999), client: 'Prova', name: 'Pezzo di prova', seq, mat: 'acc', qty, done: 0, coins: 500, xp: 10, locked: false });
  out.start = await p.evaluate(snap_ => { startLine(F, pieceKey('TF', 'acc')); return `lines ${linesOf(F).map(l => l.key).join(',')}`; });
  // a job for T L: it needs T (held by the TF recipe) and L (free)
  out.accept = await p.evaluate(() => { const J = jobsOf(); const o = { id: 7001, client: 'Prova', name: 'Tornito', seq: 'TL', mat: 'acc', qty: 3, done: 0, coins: 500, xp: 10, locked: false }; J.offers.push(o); const before = linesOf(F).map(l => l.key).join(','); acceptJob(o);
    return { before, lines: linesOf(F).map(l => l.key + (l.forJob ? '*' : '')).join(','), paused: (J.paused || []).map(e => e.key).join(','), active: J.active.map(j => j.seq).join(','), tl: linesOf(F).some(l => l.key === 'TL') }; });
  out.betterForJobLine = await p.evaluate(() => linesOf(F).filter(l => l.forJob).map(l => betterLine(F, l)));
  // work goes on, then the job ends: its machines go back and the recipe returns
  out.running = await p.evaluate(() => { for (let i = 0; i < 60 * 40; i++) game.step(1, false); return { sold: state.sold, jobsLeft: jobsOf().active.length, jobsDone: state.jobsDone, lines: linesOf(F).map(l => l.key + (l.forJob ? '*' : '')).join(',') || '-', paused: (jobsOf().paused || []).map(e => e.key).join(',') || '-', coins: state.coins }; });
  out.finish = await p.evaluate(() => { const J = jobsOf(); const j = J.active[0]; if (!j) return 'no active job'; j.done = j.qty; finishJob(j); return { lines: linesOf(F).map(l => l.key + (l.forJob ? '*' : '')).join(',') || '-', paused: (J.paused || []).map(e => e.key).join(',') || '-', active: J.active.length }; });
  // hauling: with a job line and a recipe both waiting for bars, the job line is served first
  out.hauling = await p.evaluate(() => { try {
    for (const l of linesOf(F).slice()) stopLine(F, l.id); jobsOf().paused = []; for (const m of F.machines) { m.cur = null; m.inbox = null; m.out = null; m.inRes = false; m.outRes = false; }
    startLine(F, pieceKey('T', 'acc')); startLine(F, pieceKey('L', 'acc')); /* two one-machine recipes; T is first in the list */
    const J = jobsOf(); const o = { id: 7002, client: 'Prova', name: 'Tornito', seq: 'L', mat: 'acc', qty: 3, done: 0, coins: 500, xp: 10, locked: false }; J.active.push(o);
    const cw = crewIn(F, 'mag')[0]; const t = findHaul(F, cw); return t && t.to ? { to: t.to.type, line: t.to.line, jobLine: linesOf(F).find(l => l.key === 'L').id } : String(t); } catch (e) { return 'threw ' + e.message; } });
  out.noMachine = await p.evaluate(() => { try { for (const l of linesOf(F).slice()) stopLine(F, l.id); jobsOf().active = []; jobsOf().paused = []; startLine(F, pieceKey('TF', 'acc')); const o = { id: 7003, client: 'Prova', name: 'Forato', seq: 'TFDX', mat: 'acc', qty: 2, done: 0, coins: 100, xp: 5, locked: false }; jobsOf().offers.push(o); acceptJob(o); return { lines: linesOf(F).map(l => l.key).join(','), paused: (jobsOf().paused || []).length }; } catch (e) { return 'threw ' + e.message; } });
  console.log(JSON.stringify(out, null, 1)); console.log('ERR', [...new Set(errs)].slice(0, 5)); await b.close();
})();
