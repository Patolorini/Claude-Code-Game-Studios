const { chromium } = require('playwright');
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3000);
  await p.evaluate(() => { CONFIG.autoRes.value = 0; startSandbox(); }); await p.waitForTimeout(1000);
  const r = await p.evaluate(() => { // every office, many hours of walking, sampled every step: how close anyone comes to the glass or a pot
    const out = { samples: 0, nearGlass: 0, inPot: 0, worst: 9, eg: [] };
    for (const b of state.buildings) { const O = b.officeBox; if (!O) continue; b.clerks = [];
      for (let i = 0; i < 6000; i++) { updateClerks(b, 1 / 20); for (const k of b.clerks) { if (k.mode === 'sit') continue; out.samples++;
        const x1 = O.c1 + (O.aisle === 'c' ? 1 : 0), y1 = O.r1 + (O.aisle === 'c' ? 0 : 1), g = Math.min(k.x - O.c0, k.y - O.r0, x1 - k.x, y1 - k.y); out.worst = Math.min(out.worst, g);
        if (g < 0.22) { out.nearGlass++; if (out.eg.length < 5) out.eg.push(`${b.name} ${k.x.toFixed(2)},${k.y.toFixed(2)} gap ${g.toFixed(2)} ${k.mode}`); }
        if (officePlants(O, b).some(([pc, pr]) => Math.hypot(k.x - pc, k.y - pr) < 0.3)) { out.inPot++; if (out.eg.length < 6) out.eg.push('pot ' + b.name + ' ' + k.x.toFixed(2) + ',' + k.y.toFixed(2) + ' ' + k.mode + ' desk ' + (k.desk ? k.desk.x.toFixed(2) + ',' + k.desk.y.toFixed(2) : '-')); } } } }
    return out; });
  console.log(JSON.stringify(r), 'ERR', errs); await br.close();
})();
