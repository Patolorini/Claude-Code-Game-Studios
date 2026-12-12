// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 160: how many of the visible pixels of a rack picture a tap really reaches. For each rack size and direction, at several zoom levels, every 3rd opaque pixel of the picture is mapped to the screen and sent to worldTap-like hit testing (rackAtScreen, as the game decides); prints the share that misses. node rackhit160.t.js [url]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(800);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1000);
  const res = await p.evaluate(() => {
    const out = []; for (const k of Object.keys(F.grid)) if (F.grid[k] && (F.grid[k].kind === 'rack' || F.grid[k].kind === 'pc')) delete F.grid[k];
    const free = cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r)); let at = 30;
    for (const size of [1, 2, 3]) for (const dir of [0, 1]) {
      const P = { kind: 'rack', size, cost: 0, dir }; state.placing = P; let cell = null; for (const [c, r] of free.slice(at)) { if (canPlaceAt(c, r, P)) { placeAt(c, r); cell = [c, r]; at += 40; break; } } state.placing = null; state.panel = null; state.mg = null;
      if (!cell) continue; const o = cellAt(cell[0], cell[1]); const name = 'rack' + size + (dir ? 'r' : ''), im = hdImg(name + '.png'); if (!im) { out.push({ size, dir, err: 'no image' }); continue; }
      const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); const px = x.getImageData(0, 0, cv.width, cv.height).data;
      const hw = [0, 0.22, 0.3, 0.36][size], side = 2 * hw + 0.12, c0 = o.c + 0.5 - hw - 0.06, r0 = o.r + 0.5 - hw - 0.06, dw = side * 2 * TW / 2, dh = im.naturalHeight * dw / im.naturalWidth, f = PX_FOOT[name] ?? 0.5, [bx, by] = iso(c0 + side, r0 + side);
      for (const zoom of [0.6, 1.0, 2.0]) {
        cam.zoom = zoom; cam.x = bx; cam.y = by - dh / 2; let n = 0, miss = 0, wrong = 0;
        for (let v = 0; v < im.naturalHeight; v += 3) for (let u = 0; u < im.naturalWidth; u += 3) { if (px[(v * im.naturalWidth + u) * 4 + 3] < 200) continue; const wx = bx - f * dw + u / im.naturalWidth * dw, wy = by + 1 - dh + v / im.naturalHeight * dh, s = toScreen(wx, wy); n++; const hit = rackAtScreen(s[0], s[1]); if (!hit) miss++; else if (hit !== o) wrong++; }
        out.push({ size, dir, zoom, opaque: n, missPct: +(100 * miss / n).toFixed(1), wrong });
      }
    }
    // through worldTap, with a machine built right beside each rack (their pictures can overlap)
    out.push({ pass: 'worldTap' }); state.panel = null;
    for (const k of Object.keys(F.grid)) if (F.grid[k] && F.grid[k].kind === 'rack') { const o = F.grid[k]; let done = false; for (const [dc, dr] of [[-2, 0], [0, -2], [2, 0], [0, 2], [-3, 0], [0, -3], [3, 0], [0, 3], [-2, -2], [2, 2]]) { const c = o.c + dc, r = o.r + dr; if (done || !inShed(c, r)) continue; const P = { kind: 'mach', type: 'T', mk: 1, dir: 0 }; if (canPlaceAt(c, r, P)) { const m = makeMachine('T', c, r, 0); m.mk = 1; m.phase = 2; F.machines.push(m); placeMachineCells(m); done = true; } } out.push({ machineBeside: done }); }
    for (const k of Object.keys(F.grid)) if (F.grid[k] && F.grid[k].kind === 'rack') { const o = F.grid[k]; const im = hdImg('rack' + rackSize(o) + (o.dir ? 'r' : '') + '.png'); if (!im) continue;
      const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const x = cv.getContext('2d'); x.drawImage(im, 0, 0); const px = x.getImageData(0, 0, cv.width, cv.height).data;
      const hw = [0, 0.22, 0.3, 0.36][rackSize(o)], side = 2 * hw + 0.12, c0 = o.c + 0.5 - hw - 0.06, r0 = o.r + 0.5 - hw - 0.06, dw = side * 2 * TW / 2, dh = im.naturalHeight * dw / im.naturalWidth, f = PX_FOOT['rack' + rackSize(o) + (o.dir ? 'r' : '')] ?? 0.5, [bx, by] = iso(c0 + side, r0 + side);
      cam.zoom = 1.2; cam.x = bx; cam.y = by - dh / 2; let n = 0, opened = 0, other = 0;
      for (let v = 0; v < im.naturalHeight; v += 5) for (let u = 0; u < im.naturalWidth; u += 5) { if (px[(v * im.naturalWidth + u) * 4 + 3] < 200) continue; const s = toScreen(bx - f * dw + u / im.naturalWidth * dw, by + 1 - dh + v / im.naturalHeight * dh); n++; state.panel = null; state.placing = null; state.tool = null; state.sel = null; worldTap(s[0], s[1]); if (state.panel === 'rack' && state.rackSel === K(o.c, o.r)) opened++; else { other++; if (!window.__dbg) window.__dbg = { panel: state.panel, rk: !!rackAtScreen(s[0], s[1]), m: !!machineAt(s[0], s[1]), mph: machineAt(s[0], s[1]) && machineAt(s[0], s[1]).phase, placing: state.placing, tool: state.tool, mg: !!state.mg }; } }
      state.panel = null; out.push({ dbg: window.__dbg || null }); window.__dbg = null; out.push({ size: rackSize(o), dir: o.dir || 0, taps: n, opened, other, missPct: +(100 * (n - opened) / n).toFixed(1) });
    }
    return out;
  });
  for (const r of res) console.log(JSON.stringify(r)); const worst = Math.max(...res.filter(r => r.missPct != null).map(r => r.missPct)); console.log('worst miss %', worst, 'ERR', [...new Set(errs)].slice(0, 2)); await b.close();
})();
