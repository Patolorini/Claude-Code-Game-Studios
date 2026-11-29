// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 117 check: every building in town (houses, flats, workshops, warehouses, the park's works, church, town hall, the town's new buildings) has a road next to it, a street, lorry road, road out of town or a driveway; driveways never run under a building, over water or the railway; in many worlds
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); await p.waitForTimeout(800);
  const N = +(process.env.N || 30), noDrives = !!process.env.NODRIVES;
  const r = await p.evaluate(([N, noDrives]) => { const tot = { worlds: N, buildings: 0, drives: 0, notReached: 0, driveUnderBuilding: 0, driveOnWater: 0, driveOnRail: 0, fieldOrFarmOnDrive: 0, treeOrFlowerOnDrive: 0, eg: [], msMax: 0 };
    for (let w = 0; w < N; w++) { const t0 = performance.now(); setWorld(w * 104729 + 3); const L = townLayout(); tot.msMax = Math.max(tot.msMax, Math.round(performance.now() - t0)); const RW = tune.streetW * 0.75;
      const lines = L.streets.map(s => s.pts).concat(L.access, countryRoadLines()), dl = noDrives ? [] : L.drives.map(d => d.pts);
      const gap = o => { let m = 1e9; for (const pts of lines) for (const q of pts) m = Math.min(m, rectDist(q, o) - RW); for (const pts of dl) for (const q of pts) m = Math.min(m, rectDist(q, o) - tune.driveW); return m; };
      const all = L.houses.concat(L.sheds, L.big, GROWTH);
      for (const o of all) { tot.buildings++; const g = gap(o); if (g > tune.driveReach + 0.05) { tot.notReached++; if (tot.eg.length < 10) tot.eg.push(`world ${w} ${o.kind || 'house'}@${(+o.c).toFixed(1)},${(+o.r).toFixed(1)} road ${g.toFixed(2)} away`); } }
      tot.drives += L.drives.length;
      const solid = all.concat(TIERS.map(T => T.site), PARKS);
      for (const d of L.drives) { if (d.pts.some(([c, r]) => solid.some(x => x !== d.of && c > x.c + 0.05 && c < x.c + x.w - 0.05 && r > x.r + 0.05 && r < x.r + x.h - 0.05))) tot.driveUnderBuilding++; if (d.pts.some(([c, r]) => L.river.some(q => Math.hypot(q[0] - c, q[1] - r) < RIVER_W))) tot.driveOnWater++; if (d.pts.some(([c, r]) => Math.abs(r - RAIL_R) < 0.4 && c > RAIL_W && c < RAIL_END_S())) tot.driveOnRail++; }
      const C = countryLayout(), dp = L.drives.flatMap(d => d.pts); for (const x of C.fields.concat(C.farms.map(f => ({ c: f.c - 1, r: f.r, w: 5.6, h: 4.2 })), C.hamlets.map(h => ({ c: h.c, r: h.r, w: 2, h: 2 })))) if (dp.some(q => rectDist(q, x) < tune.driveW)) tot.fieldOrFarmOnDrive++; for (const [c, r] of L.trees.concat(L.flowers.map(f => [f.c ?? f[0], f.r ?? f[1]]), C.woods)) if (dp.some(q => Math.hypot(q[0] - c, q[1] - r) < tune.driveW + 0.15)) tot.treeOrFlowerOnDrive++; }
    return tot; }, [N, noDrives]);
  console.log(JSON.stringify(r, null, 1), 'ERR', errs); await b.close();
})();
