// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 124 check: every walk strip as drawn, frame by frame: how much the feet jump up and down and the body slides sideways, and how much the person changes size and place between standing and walking; the old way of drawing against the new
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.waitForFunction(() => PX_FILES.filter(n => /^(walk|walkb)_|^(back_)?(build|clerk|it|mag|op|tech)[0-9]\.png$/.test(n)).every(n => hdImg(n)), null, { timeout: 30000 });
  const r = await p.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 200; cv.height = 200; const c2 = cv.getContext('2d');
    const measure = fn => { c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, 200, 200); c2.setTransform(2, 0, 0, 2, 100, 170); const keep = ctx; ctx = c2; fn(); ctx = keep; const d = c2.getImageData(0, 0, 200, 200).data; let y1 = -1, y0 = 999, xs = [], rows = [];
      for (let y = 0; y < 200; y++) for (let x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 40) { if (y > y1) y1 = y; if (y < y0) y0 = y; }
      for (let y = y0; y < y0 + (y1 - y0) * 0.55; y++) for (let x = 0; x < 200; x++) if (d[(y * 200 + x) * 4 + 3] > 40) xs.push(x);
      return { feet: y1, top: y0, mid: xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length) }; };
    const h = tune.hdWorkerH, out = { strips: 0, old: { feetJump: 0, slide: 0, startStopSize: 0, startStopFeet: 0 }, now: { feetJump: 0, slide: 0, startStopSize: 0, startStopFeet: 0 }, eg: [] };
    for (const n of PX_FILES.filter(n => /^(walk|walkb)_/.test(n))) { const wk = hdImg(n), still = n.replace('walkb_', 'back_').replace('walk_', ''), im = hdImg(still); if (!wk || !im) continue; out.strips++;
      const fw = wk.naturalWidth / 8, B = PERSON_BOX[n], b = PERSON_BOX[still];
      const oldF = [], newF = [];
      for (let k = 0; k < 8; k++) {
        oldF.push(measure(() => { const dw = fw * h / wk.naturalHeight; ctx.drawImage(wk, k * fw, 0, fw, wk.naturalHeight, -dw / 2, -h, dw, h); }));
        newF.push(measure(() => { if (!B.ref) { const hs = B.f.map(f => f[3] - f[1]).sort((a, b) => a - b); B.ref = (hs[3] + hs[4]) / 2; } const f = B.f[k], sc = h / B.ref; ctx.drawImage(wk, k * B.fw, 0, B.fw, wk.naturalHeight, -f[4] * sc, -f[3] * sc, B.fw * sc, wk.naturalHeight * sc); }));
      }
      const oldS = measure(() => drawHdSprite(im, 0, 0, h, false)), newS = measure(() => { const sc = h / (b[3] - b[1]); ctx.drawImage(im, -b[4] * sc, -b[3] * sc, im.naturalWidth * sc, im.naturalHeight * sc); });
      const spread = (a, k) => Math.max(...a.map(q => q[k])) - Math.min(...a.map(q => q[k]));
      const med = (a, k) => a.map(q => q[k]).sort((x, y) => x - y)[4];
      const o = { feetJump: spread(oldF, 'feet') / 2, slide: spread(oldF, 'mid') / 2, startStopSize: Math.abs((oldS.feet - oldS.top) - (med(oldF, 'feet') - med(oldF, 'top'))) / 2, startStopFeet: Math.abs(oldS.feet - med(oldF, 'feet')) / 2 };
      const w = { feetJump: spread(newF, 'feet') / 2, slide: spread(newF, 'mid') / 2, startStopSize: Math.abs((newS.feet - newS.top) - (med(newF, 'feet') - med(newF, 'top'))) / 2, startStopFeet: Math.abs(newS.feet - med(newF, 'feet')) / 2 };
      for (const k in o) { out.old[k] = Math.max(out.old[k], o[k]); out.now[k] = Math.max(out.now[k], w[k]); }
      out.eg.push(`${n}: feet jump ${o.feetJump.toFixed(1)} -> ${w.feetJump.toFixed(1)} px, body slide ${o.slide.toFixed(1)} -> ${w.slide.toFixed(1)}, size change at start/stop ${o.startStopSize.toFixed(1)} -> ${w.startStopSize.toFixed(1)}, feet change at start/stop ${o.startStopFeet.toFixed(1)} -> ${w.startStopFeet.toFixed(1)}`); }
    return out; });
  console.log(JSON.stringify({ strips: r.strips, worstBefore: r.old, worstNow: r.now }, (k, v) => typeof v === 'number' ? +v.toFixed(1) : v), '\n(in screen pixels for a person ' + 50 + ' px tall)\n' + r.eg.join('\n')); console.log('ERR', errs); await b.close();
})();
