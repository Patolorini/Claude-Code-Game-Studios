// every house, block of flats and lorry park must have a road next to it
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3000);
  await p.evaluate(() => { CONFIG.autoRes.value = 0; startSandbox(); }); await p.waitForTimeout(1500);
  const r = await p.evaluate(N => { const out = { checked: 0, far: {}, eg: [] };
    for (let seed = 1; seed <= N; seed++) { setWorld(seed); const L = townLayout(), C = countryLayout();
      const roads = [].concat(...L.streets.map(s => s.pts), ...L.access, C.roadPts), gap = o => Math.min(...roads.map(([x, y]) => Math.hypot(Math.max(o.c - x, 0, x - o.c - o.w), Math.max(o.r - y, 0, y - o.r - o.h))));
      const list = L.houses.map(o => ['house', o]).concat(L.sheds.filter(o => o.kind === 'flats' || o.kind === 'lot').map(o => [o.kind, o]), C.hamlets.map(h => ['hamlet', { c: h.c, r: h.r, w: 2, h: 2 }]));
      for (const [k, o] of list) { out.checked++; const g = gap(o) - tune.streetW * 0.75; if (g > tune.roadReach) { out.far[k] = (out.far[k] || 0) + 1; if (out.eg.length < 12) out.eg.push(`seed ${seed} ${k}@${(+o.c).toFixed(1)},${(+o.r).toFixed(1)} road ${g.toFixed(1)} away`); } }
      // close up: every lorry park next to the lorry road
      for (const B of state.buildings) { F = B; B._sur = null; const cv = document.createElement('canvas'), k0 = ctx; ctx = cv.getContext('2d'); GROUND_LOG = []; drawGround(); const log = GROUND_LOG; GROUND_LOG = null; ctx = k0;
        const lane = log.filter(q => q[3] === 'lane' || q[3] === 'link'); for (const o of surroundings().lots.filter(o => o.k === 'lot')) { out.checked++; const g = Math.min(...lane.map(([x, y, R]) => Math.hypot(Math.max(o.c - x, 0, x - o.c - o.w), Math.max(o.r - y, 0, y - o.r - o.h)) - R)); if (!(g <= tune.roadReach)) { out.far['close-up lorries'] = (out.far['close-up lorries'] || 0) + 1; if (out.eg.length < 14) out.eg.push(`seed ${seed} ${B.name} lorries@${o.c},${o.r} lane ${g.toFixed(1)} away`); } } } }
    return out; }, +(process.env.N || 10));
  console.log(JSON.stringify(r, null, 1), 'ERR', errs); await b.close();
})();
