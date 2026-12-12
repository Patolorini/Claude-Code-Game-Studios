// every town building sprite on plots of many shapes: the drawn base must stay inside the plot, and fill it along its fitted footprint
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3000);
  const r = await p.evaluate(async useFit => {
    const names = Object.keys(PX_RATIO); for (const n of names) hdImg(n + '.png'); await new Promise(r => setTimeout(r, 1500));
    const plots = [[6, 2], [2, 6], [5, 2], [4, 3], [3, 3], [3, 2], [2, 2], [2, 1], [1, 2]], out = { cases: 0, overhang: 0, eg: [] };
    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 900; const keep = ctx;
    for (const n of names) for (const [w, h] of plots) {
      ctx = cv.getContext('2d'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 900, 900); const [ox, oy] = iso(0, 0); ctx.translate(450 - ox, 650 - oy);
      useFit ? drawFit(n, 0, 0, w, h) : drawBld(n, 0, 0, w, h); ctx = keep;
      const d = cv.getContext('2d').getImageData(0, 0, 900, 900).data; let x0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < 900; y++) for (let x = 0; x < 900; x++) if (d[(y * 900 + x) * 4 + 3] > 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y > y1) y1 = y; }
      const L = iso(0, h), R = iso(w, 0), B = iso(w, h), sx = 450 - ox; out.cases++;
      const over = Math.max(sx + L[0] - x0, x1 - (sx + R[0]), y1 - (650 - oy + B[1])); // past the plot's left corner, right corner, or below its front corner (pixels)
      if (over > 4) { out.overhang++; if (out.eg.length < 12) out.eg.push(`${n} on ${w}x${h}: ${Math.round(over)}px out`); }
    } return out; }, !process.env.RAW);
  console.log(JSON.stringify(r), 'ERR', errs); await b.close();
})();
