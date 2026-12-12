// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 127 check in play: operators turned to their machine while it works (back to us), turned round with the finished piece overhead; the storekeeper walks to the operator, stops beside them facing them, takes the piece and carries it off
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n')[1]));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2500);
  await p.evaluate(() => { const here = crewOf(F); const spare = here.filter(cw => !F.machines.some(m => m.op === cw.id)); for (const cw of spare.slice(-2)) cw.job = 'mag'; }); // two of the crew here as storekeepers
  await p.waitForFunction(() => ['workb_op0', 'workb_op1', 'cheer_op0', 'lift_mag0', 'carry_mag0'].every(n => hdImg(n + '.png')) && Object.keys(F.haul || {}).length > 0, null, { timeout: 60000 });
  const info = await p.evaluate(() => { const kinds = Object.keys(MK_FP), placed = []; let n = 0;
    for (let r = 3; r < 60 && n < 3; r++) for (let c = 3; c < 60 && n < 3; c++) { const type = kinds[n % kinds.length]; if (fitsAt(c, r, 2, 0, null, type) && fitsAt(c - 1, r - 1, 2, 0, null, type) && fitsAt(c + 2, r, 2, 0, null, type)) { const m = makeMachine(type, c, r, 0, undefined, 2); m.mk = 2; m.phase = 2; m.input = defaultInput(m, F); F.machines.push(m); placeMachineCells(m); placed.push(m); n++; c += 4; } }
    const crew = crewOf(F).filter(x => x.job !== 'mag'); let i = 0; for (const m of placed) { const cw = crew.find(x => x.job === 'mach' && !F.machines.some(o => o.op === x.id)) || crew[i++]; m.op = cw && cw.id; m.present = true; }
    placed[0].cur = Object.assign(newItem('acc'), { ops: 'TF' }); placed[0].proc = 999; placed[1].cur = Object.assign(newItem('acc'), { ops: 'TL' }); placed[1].proc = 999;
    const m = placed[2]; m.cur = null; m.out = Object.assign(newItem('ott'), { ops: 'TFLD' }); m.outRes = true;
    const ids = Object.keys(F.haul || {}), w = F.haul[ids[0]]; const sh = nearestShelf(F, m) || { kind: 'wh', c: 1, r: 1 };
    w.task = { from: m, to: sh }; w.carry = null; w.wait = 0; routeFrom(w, m);
    const [fw, fh] = fpOf(m), q = iso(m.c + fw / 2 + 0.5, m.r + fh / 2 + 0.5); cam.x = q[0]; cam.y = q[1]; setZoom(2.4);
    return { hauler: ids[0], spot: w.spot, op: opSpot(m), path: w.path.length }; });
  console.log(JSON.stringify(info));
  await p.waitForTimeout(500); await p.screenshot({ path: __dirname + '/handoff_1.png' });
  let at = null; for (let k = 0; k < 80; k++) { await p.waitForTimeout(150); at = await p.evaluate(id => { const w = F.haul[id]; return { c: +w.c.toFixed(2), r: +w.r.toFixed(2), path: w.path.length, carry: !!w.carry, wait: +(w.wait || 0).toFixed(2), liftFace: w.liftFace }; }, info.hauler); if (at.carry) break; }
  console.log('at pickup', JSON.stringify(at), 'distance to the spot', Math.hypot(at.c - info.spot.c, at.r - info.spot.r).toFixed(2));
  await p.waitForTimeout(250); await p.screenshot({ path: __dirname + '/handoff_2.png' });
  await p.waitForTimeout(1500); await p.screenshot({ path: __dirname + '/handoff_3.png' });
  await p.evaluate(() => { const m = F.machines[F.machines.length - 3], [fw, fh] = fpOf(m), q = iso(m.c + fw / 2 + 1, m.r + fh / 2 + 0.5); cam.x = q[0]; cam.y = q[1]; setZoom(2.6); }); await p.waitForTimeout(600); await p.screenshot({ path: __dirname + '/handoff_work.png' });
  const faces = await p.evaluate(() => { const ms = F.machines.slice(-3); return ms.map(m => { const k = PERSON_MEM['mach:' + m.id]; return { working: !!m.cur, back: k && k.back, right: k && k.right }; }); });
  console.log('operators', JSON.stringify(faces), 'ERR', errs); await b.close();
})();
