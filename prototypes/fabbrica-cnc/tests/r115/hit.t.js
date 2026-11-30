// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 123 check: every machine kind and level, both ways round: the tap area against the machine as drawn (its visible pixels)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => startSandbox()); await p.waitForTimeout(1500);
  await p.waitForFunction(() => Object.keys(MK_FP).every(t => [1, 2, 3, 4, 5].every(k => machImg(t, k) || (MACH_IMG[t + k] && MACH_IMG[t + k].bad))), null, { timeout: 30000 }).catch(() => {});
  const r = await p.evaluate(() => { const out = { cases: 0, tapOnEmptyFloor: 0, missedMachine: 0, eg: [] };
    for (const type of Object.keys(MK_FP)) for (let mk = 1; mk <= 5; mk++) for (const dir of [0, 1]) {
      const im = machImg(type, mk); if (!im) continue; const [w, h] = fpDims(mk, dir, type), m = { type, mk, dir, c: 10, r: 10, phase: 2 };
      // where the machine's own pixels land, drawn alone on a canvas at zoom 1
      const cv = document.createElement('canvas'); cv.width = 900; cv.height = 700; const c2 = cv.getContext('2d'), keep = ctx; ctx = c2; ctx.setTransform(1, 0, 0, 1, 450 - iso(10 + w / 2, 10 + h / 2)[0], 450 - iso(10 + w / 2, 10 + h / 2)[1]);
      const dw = machDrawSize(im, w, h, mk), k = dw[0] / ((w + h) * TW / 2 * tune.machSpriteFit); const cx = (iso(10, 10 + h)[0] + iso(10 + w, 10)[0]) / 2, cy = iso(10 + w / 2, 10 + h / 2)[1], by = cy + (iso(10 + w, 10 + h)[1] - 1 - cy) * k, flip = w > h || (w === h && dir % 2 === 1);
      ctx.save(); ctx.translate(cx, by); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, -dw[0] / 2, -dw[1], dw[0], dw[1]); ctx.restore(); ctx = keep;
      const px = c2.getImageData(0, 0, 900, 700).data, T = c2.getTransform ? null : null, ox = 450 - iso(10 + w / 2, 10 + h / 2)[0], oy = 450 - iso(10 + w / 2, 10 + h / 2)[1];
      const oldHit = (x, y) => { const [fw, fh] = fpOf(m), h = machineTopM(m.type, m.mk); const [x0] = iso(m.c + 0.05, m.r + fh - 0.05), [x1] = iso(m.c + fw - 0.05, m.r + 0.05), y0 = iso(m.c, m.r, h)[1], y1 = iso(m.c + fw, m.r + fh, 0)[1]; return x >= x0 && x <= x1 && y >= y0 && y <= y1; }; // the tap area before iteration 123
      const hit = (x, y) => { const keepF = F.machines; F.machines = [m]; const kt = window.toWorld; window.toWorld = (a, b2) => [a, b2]; const kz = cam.zoom; cam.zoom = 1; const v = machineAt(x, y) === m; cam.zoom = kz; window.toWorld = kt; F.machines = keepF; return v; };
      out.cases++; let empty = 0, miss = 0, tot = 0, solid = 0, far = 0, oldFar = 0, oldMiss = 0;
      for (let y = 0; y < 700; y += 3) for (let x = 0; x < 900; x += 3) { const a = px[(y * 900 + x) * 4 + 3] > 40, wx = x - ox, wy = y - oy, hv = hit(wx, wy); if (a) solid++; if (hv) tot++; if (hv && !a) empty++; if (a && !hv) miss++; const ov = oldHit(wx, wy); if (a && !ov) oldMiss++; if (ov && !a) { let nr = false; for (let dy = -9; dy <= 9 && !nr; dy += 3) for (let dx = -9; dx <= 9; dx += 3) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < 900 && yy < 700 && px[(yy * 900 + xx) * 4 + 3] > 40) { nr = true; break; } } if (!nr) oldFar++; } if (hv && !a) { let near = false; for (let dy = -9; dy <= 9 && !near; dy += 3) for (let dx = -9; dx <= 9; dx += 3) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < 900 && yy < 700 && px[(yy * 900 + xx) * 4 + 3] > 40) { near = true; break; } } if (!near) far++; } }
      const fe = empty / Math.max(1, tot), fm = miss / Math.max(1, solid); if (fe > 0.5) out.tapOnEmptyFloor++; if (fm > 0.05) out.missedMachine++; out.worstEmpty = Math.max(out.worstEmpty || 0, Math.round(fe * 100)); out.farTaps = (out.farTaps || 0) + far; out.oldFar = (out.oldFar || 0) + oldFar; out.oldMissCases = (out.oldMissCases || 0) + (oldMiss / Math.max(1, solid) > 0.05 ? 1 : 0); out.worstMiss = Math.max(out.worstMiss || 0, Math.round(fm * 100));
      if (out.eg.length < 60) out.eg.push(`${type}${mk} dir${dir}: tap area ${tot} px, of it empty ${Math.round(fe * 100)}%; machine pixels outside the tap area ${Math.round(fm * 100)}%`); }
    return out; });
  console.log(JSON.stringify({ cases: r.cases, tapAreaMostlyEmpty: r.tapOnEmptyFloor, machineNotTappable: r.missedMachine, worstEmptyPct: r.worstEmpty, worstMissPct: r.worstMiss, tapPointsMoreThan9pxFromTheDrawing: r.farTaps, before: { tapPointsMoreThan9pxFromTheDrawing: r.oldFar, casesWithOver5pctOfTheMachineNotTappable: r.oldMissCases } }), '\n' + r.eg.join('\n')); console.log('ERR', errs); await b.close();
})();
