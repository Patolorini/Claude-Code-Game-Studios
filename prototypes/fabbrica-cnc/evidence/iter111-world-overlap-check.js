// the whole outside world: every solid thing (buildings, fields, parks, farms, hamlets) against every other and against streets, dirt roads, railway and river
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(2500);
  const r = await p.evaluate(N => { const tally = {}, eg = [];
    const hit = (k, s) => { tally[k] = (tally[k] || 0) + 1; if (eg.length < 25 && !eg.some(e => e.startsWith(k))) eg.push(k + ': ' + s); };
    for (let seed = 1; seed <= N; seed++) { setWorld(seed); const L = townLayout(), C = countryLayout();
      const rect = (kind, o) => ({ kind, c: o.c, r: o.r, w: o.w, h: o.h });
      const solids = [].concat(L.houses.map(o => rect('house', o)), L.sheds.map(o => rect(o.kind, o)), L.big.map(o => rect(o.kind, o)), RESERVED().map(o => rect('site', o)), PARKS.map(o => rect('park', o)),
        C.fields.map(o => rect('field', o)), C.farms.map(f => ({ kind: 'farm', c: f.c - 1, r: f.r, w: 5.6, h: 4.2 })), C.hamlets.map(h => ({ kind: 'hamlet', c: h.c, r: h.r, w: 2, h: 2 })));
      const lines = [].concat(L.streets.map(s => ({ kind: 'street', pts: s.pts, R: s.w * 0.75 })), [{ kind: 'dirt road', pts: C.roadPts, R: 0.5 }], [{ kind: 'river', pts: L.river, R: RIVER_W }],
        [{ kind: 'railway', pts: (() => { const o = []; for (let q = RAIL_W - 0.4; q <= RAIL_END_S(); q += 0.3) { const a = railAt(q); o.push([a.c, a.r]); } return o; })(), R: 0.45 }], L.access.map(pts => ({ kind: 'lorry road', pts, R: 0.5 })));
      const m = 0.05;
      for (let i = 0; i < solids.length; i++) for (let j = i + 1; j < solids.length; j++) { const a = solids[i], b = solids[j];
        if (a.kind === 'site' && b.kind === 'site') continue;
        if (a.c < b.c + b.w - m && a.c + a.w > b.c + m && a.r < b.r + b.h - m && a.r + a.h > b.r + m) { const pair = [a.kind, b.kind].sort().join(' x '); hit(pair, `seed ${seed} ${a.kind}@${a.c.toFixed?.(1)},${a.r.toFixed?.(1)} ${b.kind}@${b.c.toFixed?.(1)},${b.r.toFixed?.(1)}`); } }
      for (const o of solids) for (const ln of lines) { if (o.kind === 'site' && (ln.kind === 'lorry road' || ln.kind === 'street')) continue; if (o.kind === 'park' && ln.kind === 'street') continue;
        const q = ln.pts.find(([x, y]) => Math.hypot(Math.max(o.c - x, 0, x - o.c - o.w), Math.max(o.r - y, 0, y - o.r - o.h)) < ln.R * 0.9);
        if (q) hit(o.kind + ' on ' + ln.kind, `seed ${seed} ${o.kind}@${(+o.c).toFixed(1)},${(+o.r).toFixed(1)} ${o.w}x${o.h} at ${q[0].toFixed(1)},${q[1].toFixed(1)}`); }
    }
    return { tally, eg }; }, +(process.env.N || 10));
  console.log(JSON.stringify(r.tally, null, 1)); console.log(r.eg.join('\n')); console.log('ERR', errs); await b.close();
})();
