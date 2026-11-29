// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 130 check in play: a finished piece is held up for cheerTime, then put down on the floor in front of the operator, who goes back to the machine's work if it has more; the storekeeper picks it up from there
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n')[1]));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2000);
  await p.evaluate(() => { for (const cw of crewIn(F, 'mag')) cw.job = 'mach'; }); // no storekeepers yet: nobody comes for the piece
  await p.waitForFunction(() => ['workb_op0', 'cheer_op0', 'lift_mag0'].every(n => hdImg(n + '.png')), null, { timeout: 60000 });
  const info = await p.evaluate(() => { const kinds = Object.keys(MK_FP); let m = null;
    for (let r = 3; r < 60 && !m; r++) for (let c = 3; c < 60 && !m; c++) if (fitsAt(c, r, 2, 0, null, 'F') && fitsAt(c + 2, r, 2, 0, null, 'F')) { m = makeMachine('F', c, r, 0, undefined, 2); m.mk = 2; m.phase = 2; m.input = defaultInput(m, F); F.machines.push(m); placeMachineCells(m); }
    const cw = crewOf(F).find(x => x.job !== 'mag' && !F.machines.some(o => o.op === x.id)); m.op = cw.id; m.present = true;
    m.out = Object.assign(newItem('ott'), { ops: 'TFLD' }); m.cur = Object.assign(newItem('acc'), { ops: 'TF' }); m.proc = 999; m._cheerAt = null; // a finished piece, and the next one already on the machine
    const [fw, fh] = fpOf(m), q = iso(m.c + fw / 2 + 0.6, m.r + fh / 2 + 0.6); cam.x = q[0]; cam.y = q[1]; setZoom(2.8); window.__m = m; CONFIG.cheerTime.value = 0.6; /* (only in this check: the piece goes down before the storekeeper the game sends arrives) */ let v = m.out; window.__log = []; Object.defineProperty(m, 'out', { get() { return v; }, set(x) { if (!x && v) window.__log.push((performance.now() / 1000).toFixed(1) + ' ' + new Error().stack.split('\n').slice(1, 4).join(' <- ')); v = x; }, configurable: true }); window.__t0 = performance.now() / 1000; return true; });
  await p.waitForTimeout(350); await p.screenshot({ path: __dirname + '/floor_1.png' });
  await p.waitForTimeout(700); await p.screenshot({ path: __dirname + '/floor_2.png' });
  console.log('out cleared', JSON.stringify(await p.evaluate(() => [window.__t0.toFixed(1), ...window.__log])));
  const st = await p.evaluate(() => { const m = window.__m; return { out: !!m.out, cur: !!m.cur, since: +(performance.now() / 1000 - m._cheerAt).toFixed(1) }; });
  await p.evaluate(() => { const here = crewOf(F); const spare = here.filter(cw => !F.machines.some(m => m.op === cw.id)); for (const cw of spare.slice(-1)) cw.job = 'mag'; });
  await p.waitForFunction(() => Object.keys(F.haul || {}).length > 0, null, { timeout: 30000 });
  await p.evaluate(() => { const m = window.__m, ids = Object.keys(F.haul), w = F.haul[ids[0]]; w.task = { from: m, to: nearestShelf(F, m) || { kind: 'wh', c: 1, r: 1 } }; w.carry = null; w.wait = 0; m.outRes = true; routeFrom(w, m); window.__w = ids[0]; });
  let at = null; for (let k = 0; k < 120; k++) { await p.waitForTimeout(100); at = await p.evaluate(() => { const w = F.haul[window.__w]; return { carry: !!w.carry, path: w.path.length }; }); if (at.carry) break; }
  await p.waitForTimeout(300); await p.screenshot({ path: __dirname + '/floor_3.png' });
  console.log(JSON.stringify(st), JSON.stringify(at), 'ERR', errs); await b.close();
})();
