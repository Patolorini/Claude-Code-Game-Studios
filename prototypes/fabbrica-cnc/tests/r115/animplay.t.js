// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 126 check in play: a factory with machines at work (operators working), a finished piece waiting (operator cheering, the piece overhead), a storekeeper lifting it and one carrying it overhead
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' @ ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2500);
  await p.waitForFunction(() => ['work_op0', 'cheer_op0', 'lift_mag0', 'carry_mag0'].every(n => hdImg(n + '.png')), null, { timeout: 30000 });
  const info = await p.evaluate(() => { const kinds = Object.keys(MK_FP), placed = []; let n = 0;
    for (let r = 2; r < 60 && n < 3; r++) for (let c = 2; c < 60 && n < 3; c++) { const type = kinds[n % kinds.length]; if (fitsAt(c, r, 2, 0, null, type)) { const m = makeMachine(type, c, r, 0, undefined, 2); m.mk = 2; m.phase = 2; m.input = defaultInput(m, F); F.machines.push(m); placeMachineCells(m); placed.push(m); n++; } }
    const crew = game.state.crew; let i = 0; for (const m of placed) { const cw = crew.find(x => x.job === 'mach' && !F.machines.some(o => o.op === x.id)) || crew[i++]; m.op = cw && cw.id; m.present = true; }
    placed[0].cur = Object.assign(newItem('acc'), { ops: 'TF' }); placed[0].proc = 999; placed[1].cur = Object.assign(newItem('acc'), { ops: 'TL' }); placed[1].proc = 999; placed[2].cur = null; placed[2].out = Object.assign(newItem('ott'), { ops: 'TFLD' }); placed[2].outRes = false; placed[2]._cheerAt = null;
    game.state.timeStop = true; const m = placed[2], [fw, fh] = fpOf(m), q = iso(m.c + fw / 2, m.r + fh / 2); cam.x = q[0]; cam.y = q[1]; setZoom(2.4);
    return { machines: placed.map(m => m.type + (m.op != null ? ' op' : ' no op')), atWork: typeof onShift === 'function' ? onShift() : null }; });
  console.log(JSON.stringify(info));
  await p.waitForTimeout(1600); await p.screenshot({ path: __dirname + '/animplay_cheer.png' });
  console.log('mach calls', JSON.stringify(await p.evaluate(async () => { const out = []; const od = window.drawPerson; window.drawPerson = function (role, seed, x, y, o) { if (role === 'mach') out.push([seed, o && o.strip, o && o.stripK]); return od.apply(this, arguments); }; await new Promise(r => setTimeout(r, 200)); window.drawPerson = od; return out.slice(0, 8).concat([F.machines.map(m => m.id)]); })));
  console.log('cheer state', JSON.stringify(await p.evaluate(() => { const m = F.machines[F.machines.length - 1]; return { out: !!m.out, cur: !!m.cur, outRes: m.outRes, op: m.op, present: m.present, cheerAt: m._cheerAt, now: clock.now(), atWork: onShift() }; })));
  // storekeepers: one lifting the piece by the machine, one carrying a piece overhead
  await p.evaluate(() => { const ids = Object.keys(F.haul || {}); const m = F.machines[F.machines.length - 1], [fw, fh] = fpOf(m);
    const w0 = F.haul[ids[0]], w1 = F.haul[ids[1]] || null; if (w0) { w0.c = m.c + fw + 0.4; w0.r = m.r + fh / 2; w0.path = []; w0.carry = Object.assign(newItem('ott'), { ops: 'TFLD' }); w0.task = null; w0.wait = 0.45; w0.liftDur = 0.9; }
    if (w1) { w1.c = m.c + fw + 1.6; w1.r = m.r + fh + 1; w1.carry = Object.assign(newItem('acc'), { ops: 'TLX' }); w1.task = null; w1.path = [[w1.c - 3, w1.r]]; w1.wait = 0; }
    m.out = null; game.state.timeStop = true; return ids.length; });
  await p.waitForTimeout(300); await p.screenshot({ path: __dirname + '/animplay_lift.png' });
  await p.evaluate(() => { game.state.timeStop = false; }); await p.waitForTimeout(700); await p.screenshot({ path: __dirname + '/animplay_carry.png' });
  console.log('haulers', JSON.stringify(await p.evaluate(() => Object.entries(F.haul).map(([id, w]) => ({ id, carry: !!w.carry, path: w.path.length, wait: +(w.wait || 0).toFixed(2), liftDur: w.liftDur, mem: (() => { const m = PERSON_MEM['mag:' + id]; return m ? { moved: Math.round(performance.now() - (m.movedAt || 0)) } : null; })() })))));
  console.log('ERR', errs); await b.close();
})();
