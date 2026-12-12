// the town: no warehouse on a road, the railway, the water, a site, or another building
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const out = { worlds: 0, park: 0, bad: [] };
    for (let seed = 1; seed <= 20; seed++) { setWorld(seed); const L = townLayout(); out.worlds++;
      const rail = []; for (let q = RAIL_W - 0.4; q <= RAIL_END_S() + 0.5; q += 0.3) { const p = railAt(q); rail.push([p.c, p.r]); }
      const all = L.sheds.concat(L.houses, L.big, RESERVED()), dirt = countryLayout().roadPts;
      for (const o of L.sheds) { out.park++;
        const inR = ([x, y], m) => x > o.c - m && x < o.c + o.w + m && y > o.r - m && y < o.r + o.h + m;
        const why = L.streets.some(s => s.pts.some(q => inR(q, s.w * 0.75))) ? 'road' : rail.some(q => inR(q, 0.5)) ? 'rail' : dirt.some(q => inR(q, 0.6)) ? 'dirt road' : L.river.some(q => inR(q, RIVER_W)) ? 'water' : all.some(x => x !== o && x.c < o.c + o.w && x.c + x.w > o.c && x.r < o.r + o.h && x.r + x.h > o.r) ? 'overlap' : null;
        if (why && out.bad.length < 10) out.bad.push(`seed ${seed} ${o.kind}@${o.c},${o.r} on ${why}`); } }
    return out; });
  console.log(JSON.stringify(r), 'ERR', errs); await b.close();
})();
