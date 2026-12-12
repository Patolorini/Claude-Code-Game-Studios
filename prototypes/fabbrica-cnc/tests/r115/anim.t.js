// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 126 check: the operators' and storekeepers' new animations as the game draws them: working, cheering with the piece overhead, lifting it, carrying it overhead front and back; feet on one line and the same size as when they stand
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.waitForFunction(() => ['work_op0', 'work_op1', 'cheer_op0', 'cheer_op1', 'lift_mag0', 'lift_mag1', 'carry_mag0', 'carry_mag1', 'carryb_mag0', 'carryb_mag1', 'op0', 'op1', 'mag0', 'mag1', 'part_TFLD'].every(n => hdImg(n + '.png')), null, { timeout: 30000 });
  const r = await p.evaluate(() => {
    const seeds = {}; for (const role of ['mach', 'mag']) for (let s = 0; s < 400 && Object.keys(seeds).filter(k => k.startsWith(role)).length < 2; s++) { const fem = crewFemale(role, 's' + s), pre = PEOPLE[role], face = fem != null && pre in FEMALE_FACE ? (fem ? FEMALE_FACE[pre] : 1 - FEMALE_FACE[pre]) : idSeed('s' + s) % tune.facesPerJob; if (!seeds[role + face]) seeds[role + face] = 's' + s; }
    const rows = [['mach0', 'work', 8], ['mach1', 'work', 8], ['mach0', 'cheer', 8], ['mach1', 'cheer', 8], ['mag0', 'lift', 8], ['mag1', 'lift', 8], ['mag0', 'carry', 8], ['mag1', 'carry', 8], ['mag0', 'carryb', 8], ['mag1', 'carryb', 8]];
    const cw = 80, rh = 110, cv = document.createElement('canvas'); cv.width = cw * 10; cv.height = rh * rows.length; const c = cv.getContext('2d'); c.fillStyle = '#e8e4da'; c.fillRect(0, 0, cv.width, cv.height); const keep = ctx; ctx = c; const out = { tops: {} };
    rows.forEach(([who, st], j) => { const role = who.slice(0, -1), seed = seeds[who], gy = j * rh + 95; c.strokeStyle = '#c0392b'; c.beginPath(); c.moveTo(0, gy); c.lineTo(cv.width, gy); c.stroke(); c.fillStyle = '#333'; c.font = '11px sans-serif'; c.fillText(who + ' ' + st, 4, j * rh + 12);
      for (let k = 0; k < 9; k++) { const x = (k + 0.5) * cw + 20; c.save();
        if (k === 8) drawPerson(role, seed + 'still', x, gy, {});
        else if (st === 'carry' || st === 'carryb') { const key = role + ':' + seed + st; const m = PERSON_MEM[key] || (PERSON_MEM[key] = { x, y: gy, vx: st === 'carryb' ? 1 : -1, vy: st === 'carryb' ? -1 : 1, back: st === 'carryb', right: st === 'carryb' }); m.x = x - (st === 'carryb' ? -1 : 1); m.y = gy - (st === 'carryb' ? -1 : 1); m.movedAt = performance.now(); m.dist = k * tune.walkStride * tune.hdWorkerH / 8 + 0.01; m.vx = st === 'carryb' ? 1 : -1; m.vy = st === 'carryb' ? -1 : 1; m.back = st === 'carryb'; m.right = st === 'carryb'; drawPerson(role, seed + st, x, gy, { moving: true, carry: true }); }
        else drawPerson(role, seed + st, x, gy, { strip: st, stripK: k });
        const top = PERSON_TOP; c.restore(); if (st !== 'work' && k < 8 && (st !== 'lift' || k >= 3)) { const keep2 = ctx; drawPiece('TFLD', ...cellOfScreen(x, gy + top - 4), 'ott'); } out.tops[who + st + k] = Math.round(top); } });
    ctx = keep; out.url = cv.toDataURL('image/png'); return out; });
  require('fs').writeFileSync(__dirname + '/anim_sheet.png', Buffer.from(r.url.split(',')[1], 'base64'));
  console.log('ERR', errs); await b.close();
})();
