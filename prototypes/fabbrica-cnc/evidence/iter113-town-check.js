const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); await p.waitForTimeout(800);
  const res = await p.evaluate(() => {
    const out = [];
    for (const seed of [0, 1, 7, 42, 1234, 99991]) {
      setWorld(seed); const L = townLayout(), C = countryLayout();
      const RW = 1.1; // river half width drawn, in tiles
      const dRect = (q, x) => { const dx = Math.max(x.c - q[0], 0, q[0] - (x.c + x.w)), dy = Math.max(x.r - q[1], 0, q[1] - (x.r + x.h)); return Math.hypot(dx, dy); };
      const things = [];
      L.houses.forEach(h => things.push(['house', h])); L.sheds.forEach(h => things.push([h.kind, h])); L.big.forEach(h => things.push([h.kind, h]));
      GROWTH.forEach(g => things.push(['g:' + g.kind, g])); TIERS.forEach((T, i) => things.push(['site' + i, T.site]));
      C.farms.forEach(f => things.push(['farm', { c: f.c, r: f.r, w: 2, h: 2 }])); C.hamlets.forEach(f => things.push(['hamlet', { c: f.c, r: f.r, w: 2, h: 2 }])); C.fields.forEach(f => things.push(['field', f]));
      const wet = [], onRoad = [];
      for (const [k, x] of things) { let m = 1e9; for (const q of L.river) m = Math.min(m, dRect(q, x)); if (m < RW) wet.push(k + '@' + x.c.toFixed?.(1) + ',' + x.r.toFixed?.(1) + ' d' + m.toFixed(2)); }
      for (const [k, x] of things) { if (k === 'field') continue; let hit = 0; for (const s of L.streets) for (const q of s.pts) if (dRect(q, x) < 0.0001) hit++; if (hit) onRoad.push(k + '@' + x.c + ',' + x.r + ' n' + hit); }
      const trees = L.trees.filter(([c, r]) => L.river.some(q => Math.hypot(q[0] - c, q[1] - r) < RW)).length + C.woods.filter(([c, r]) => L.river.some(q => Math.hypot(q[0] - c, q[1] - r) < RW)).length;
      const B = townBridges(); let noBridge = 0, jumps = 0, nearFount = 9;
      const lines = L.streets.map(s => s.pts).concat(C.roads.map(rd => { const o = []; for (let k = 0; k < (rd.len ?? OUT + 2); k += 0.25) o.push([rd.from[0] + rd.dir[0] * k, rd.from[1] + rd.dir[1] * k]); return o; }));
      for (const pts of lines) for (const q of pts) if (L.river.some(p => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.5) && !B.some(b => Math.hypot(b.c - q[0], b.r - q[1]) < 1.6)) noBridge++;
      for (const si of [0, 1, 2]) { const R = carRoute(L, si); for (let i = 1; i < R.length; i++) { if (Math.hypot(R[i][0] - R[i - 1][0], R[i][1] - R[i - 1][1]) > 0.6) jumps++; nearFount = Math.min(nearFount, Math.hypot(R[i][0] - PIAZZA.c, R[i][1] - PIAZZA.r)); } }
      const deadEnds = L.streets.filter(s => { const e = [s.pts[0], s.pts[s.pts.length - 1]]; return e.every(([c, r]) => c > 0.5 && c < TOWN.c - 0.5 && r > 0.5 && r < TOWN.r - 0.5 && Math.hypot(c - PIAZZA.c, r - PIAZZA.r) > 4 && !L.streets.some(o => o !== s && o.pts.some(q => Math.hypot(q[0] - c, q[1] - r) < 1.2))); }).length;
      out.push({ seed, wet, onRoad, treesWet: trees, bridges: B.length, noBridge, jumps, nearFount: +nearFount.toFixed(2), deadEnds });
    }
    return out;
  });
  for (const r of res) console.log(JSON.stringify(r));
  console.log('ERR', errs); await b.close();
})();
