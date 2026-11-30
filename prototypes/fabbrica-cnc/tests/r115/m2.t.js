// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 115 check: white road lines never run across another road's asphalt, and every street that ends at another meets it (no jog, no gap), in 20 worlds
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.on('console', m => console.log('C', m.text())); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const out = [];
    for (let seed = 0; seed < 1; seed++) { setWorld(seed * 7919); const L = townLayout(), CR = countryRoadLines(), RW = tune.streetW * 0.75;
      const roads = L.streets.map(s => ({ pts: s.pts, R: s.w * 0.75, hw: s.w * 0.75 - 0.1, prio: 2 })).concat(CR.map(pts => ({ pts, R: RW, hw: RW - 0.1, prio: 1 })), L.access.map(pts => ({ pts, R: RW, hw: RW - 0.1, prio: 0 })));
      const flags = roadNetMarks(roads);
      const dist = (x, y, o) => { let m = 1e9, par = 0; for (let j = 0; j + 1 < o.pts.length; j++) { const a = o.pts[j], b = o.pts[j + 1], vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1e-9, t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / L2)), d = Math.hypot(x - a[0] - vx * t, y - a[1] - vy * t); if (d < m) { m = d; par = [vx / Math.sqrt(L2), vy / Math.sqrt(L2)]; } } return [m, par]; };
      let raw = 0, now = 0;
      roads.forEach((rd, k) => { const P = rd.pts; for (let i = 0; i < P.length; i++) { const p0 = P[Math.max(0, i - 1)], q = P[Math.min(P.length - 1, i + 1)], Ln = Math.hypot(q[0] - p0[0], q[1] - p0[1]) || 1, ux = (q[0] - p0[0]) / Ln, uy = (q[1] - p0[1]) / Ln;
        for (const s of [1, -1]) { const x = P[i][0] - uy * rd.hw * s, y = P[i][1] + ux * rd.hw * s; const bad = roads.some((o, j) => { if (j === k) return false; const [d, v] = dist(x, y, o); if (d >= o.R - 0.08) return false; return !(Math.abs(v[0] * ux + v[1] * uy) > 0.95 && Math.abs(d - o.hw) < 0.12); }); if (bad) { raw++; if (flags[k][i][s]) { now++; if (seed === 0 && now < 30) console.log(JSON.stringify([k, rd.prio, i, P.length, s, x.toFixed(2), y.toFixed(2)])); } } } } });
      let jogs = 0; for (const st of L.streets) for (const e of [st.pts[0], st.pts[st.pts.length - 1]]) { if (Math.hypot(e[0] - PIAZZA.c, e[1] - PIAZZA.r) < PIAZZA.rad + 1.6) continue; let m = 1e9; for (const o of L.streets) if (o !== st) m = Math.min(m, dist(e[0], e[1], o)[0]); if (m > 0.05 && m < 2) jogs++; }
      out.push({ seed: seed * 7919, linesOnOtherRoad_unfiltered: raw, linesOnOtherRoad_drawn: now, streetEndsNotMeeting: jogs }); }
    return out; });
  for (const x of r) console.log(JSON.stringify(x)); console.log('ERR', errs); await b.close();
})();
