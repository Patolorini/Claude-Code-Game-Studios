// for many worlds and every site: paint the ground round the factory, record every disc, and count what lies where it must not
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(4000);
  await p.evaluate(() => { CONFIG.autoRes.value = 0; startSandbox(); }); await p.waitForTimeout(2000);
  const out = await p.evaluate(N => {
    const res = { worlds: 0, sites: 0, underHall: 0, roadOnWater: 0, laneOnWater: 0, railUnderHall: 0, deadEnds: 0, notDrawn: 0, examples: [] };
    const off = document.createElement('canvas'); off.width = 400; off.height = 300; const keep = ctx, keepF = F;
    for (let seed = 1; seed <= N; seed++) {
      setWorld(seed); res.worlds++; const L = townLayout(), br = townBridges();
      for (const B of state.buildings) {
        F = B; res.sites++; ctx = off.getContext('2d'); GROUND_LOG = []; try { drawGround(); } catch (e) { res.examples.push('draw error ' + e.message); } const log = GROUND_LOG; GROUND_LOG = null; ctx = keep;
        if (!log.length) { res.notDrawn++; continue; }
        const bb = bboxOf(shellKeys(F)), hit = (c, r, R) => Math.hypot(Math.max(bb.c0 - c, 0, c - bb.c1), Math.max(bb.r0 - r, 0, r - bb.r1)) < R * 0.9;
        const hold = surroundings().hold, wetCore = (c, r) => { if (GROUND_LAYERS && hold.some(z => c > z.c0 && c < z.c1 && r > z.r0 && r < z.r1)) return false; const [tc, tr] = toTown(c, r); return riverDist(L, tc, tr) < RIVER_W - 0.1; }, bridged = (c, r) => { const [tc, tr] = toTown(c, r); return br.some(q => Math.hypot(q.c - tc, q.r - tr) < 1.9); };
        const tag = (k, q) => { res[k]++; if (res.examples.length < 12) res.examples.push(`seed ${seed} ${F.name} ${k} at ${q[0].toFixed(1)},${q[1].toFixed(1)} (${q[3]})`); };
        const seen = {};
        for (const q of log) { const [c, r, R, ph] = q; const key = ph + ':' + (ph === 'rail' ? '' : '');
          if ((ph === 'street' || ph === 'access' || ph === 'river' || ph === 'link') && hit(c, r, R)) { if (!seen['h' + ph]) { tag('underHall', q); seen['h' + ph] = 1; } }
          if (ph === 'rail' && hit(c, r, 0.42)) { if (!seen.rail) { tag('railUnderHall', q); seen.rail = 1; } }
          if ((ph === 'street' || ph === 'access') && wetCore(c, r) && !bridged(c, r)) { if (!seen['w' + ph]) { tag('roadOnWater', q); seen['w' + ph] = 1; } }
          if ((ph === 'lane' || ph === 'link') && wetCore(c, r)) { if (!seen['l' + ph]) { tag('laneOnWater', q); seen['l' + ph] = 1; } }
        }
        { const S = surroundings(), solid = log.filter(q => ['street', 'rail', 'river', 'lane', 'link'].includes(q[3])); // the neighbours' buildings and trees never stand on a road, the railway or the water
          for (const o of S.lots) { if (o.k === 'trees') { for (let i = 0; i < o.w; i++) for (let j = 0; j < o.h; j++) { const x = o.c + i + 0.5, y = o.r + j + 0.5, q = solid.find(d => Math.hypot(d[0] - x, d[1] - y) < d[2] * 0.85); if (q) { res.treeOnRoad = (res.treeOnRoad || 0) + 1; if (res.examples.length < 16) res.examples.push(`seed ${seed} ${F.name} tree lot at ${x},${y} on ${q[3]}`); } } continue; } const x0 = o.c + 0.15, y0 = o.r + 0.15, x1 = o.c + o.w - 0.15, y1 = o.r + o.h - 0.15; const q = solid.find(d => Math.hypot(Math.max(x0 - d[0], 0, d[0] - x1), Math.max(y0 - d[1], 0, d[1] - y1)) < d[2] * 0.85); if (q) { res.lotOnRoad = (res.lotOnRoad || 0) + 1; if (res.examples.length < 16) res.examples.push(`seed ${seed} ${F.name} ${o.k} lot at ${o.c},${o.r} on ${q[3]}`); } }
          for (const [x, y] of S.trees) { const q = solid.find(d => Math.hypot(d[0] - x, d[1] - y) < d[2] * 0.85); if (q) { res.treeOnRoad = (res.treeOnRoad || 0) + 1; if (res.examples.length < 16) res.examples.push(`seed ${seed} ${F.name} tree at ${x},${y} on ${q[3]}`); } } }
        { const K = tune.backdropScale, st = log.filter(q => q[3] === 'street'); for (const B of F._bridgesDrawn || []) { const ax = B.b.alongC ? [1, 0] : [0, 1]; let lo = false, hi = false; for (const q of st) { const u = (q[0] - B.c) * ax[0] + (q[1] - B.r) * ax[1], v = Math.abs((q[0] - B.c) * ax[1] - (q[1] - B.r) * ax[0]); if (v < 0.8 * K && Math.abs(u) > 0.9 * K && Math.abs(u) < 3.4 * K) { if (u < 0) lo = true; else hi = true; } } res.bridges = (res.bridges || 0) + 1; if (!(lo && hi)) { res.bridgeToNothing = (res.bridgeToNothing || 0) + 1; if (res.examples.length < 16) res.examples.push(`seed ${seed} ${F.name} bridge at ${B.c.toFixed(1)},${B.r.toFixed(1)} not reached from ${lo ? 'one side' : hi ? 'one side' : 'either side'}`); } } }
        for (const [p, q] of F._laneSpans || []) { res.laneBridges = (res.laneBridges || 0) + 1; const lane = log.filter(z => z[3] === 'lane'), lo = Math.min(p, q), hi = Math.max(p, q), along = z => F.swap ? z[0] : z[1];
          if (!lane.some(z => Math.abs(along(z) - lo) < 0.8) || !lane.some(z => Math.abs(along(z) - hi) < 0.8)) { res.bridgeToNothing = (res.bridgeToNothing || 0) + 1; if (res.examples.length < 16) res.examples.push(`seed ${seed} ${F.name} lane bridge ${lo.toFixed(1)}..${hi.toFixed(1)} not reached from both banks`); } }
        if (F.annexBox && F._lane) { const Ln = F._lane, cb0 = F.swap ? bb.r0 : bb.c0; // each end: joined to a street, or at the yard edge
          for (const [r, open, edge, dir] of [[Ln.r0, Ln.open0, Ln.yard0, -1], [Ln.r1, Ln.open1, Ln.yard1, 1]]) if (!open && (dir < 0 ? r < edge - 0.6 : r > edge + 0.6)) { res.deadEnds++; if (res.examples.length < 14) res.examples.push(`seed ${seed} ${F.name} lane end at ${r.toFixed(1)} neither joined nor at yard ${edge.toFixed(1)}`); }
          // a link must end on a street that is really drawn there
          const streets = log.filter(q => q[3] === 'street'), inV = (c, r) => c > bb.c0 - 15 && c < bb.c1 + 15 && r > bb.r0 - 15 && r < bb.r1 + 15; for (const l of (Ln.links || []).filter(Boolean)) if (inV(l[1][0], l[1][1]) && !streets.some(t => Math.hypot(t[0] - l[1][0], t[1] - l[1][1]) < t[2] + 0.3)) { res.deadEnds++; if (res.examples.length < 14) res.examples.push(`seed ${seed} ${F.name} link ends off any street`); }
        }
        if (F.annexBox && F._lane) { const lane = log.filter(q => q[3] === 'lane'); if (lane.length) { const A = lane[0], Bq = lane[lane.length - 1], dx = Bq[0] - A[0], dy = Bq[1] - A[1], Ll = Math.hypot(dx, dy) || 1; // a street running alongside the lane, half on it (photo 1)
          let par = 0; for (const q of log.filter(q => q[3] === 'street')) { const t = ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / Ll / Ll; if (t < 0.1 || t > 0.9) continue; const off = Math.abs((q[0] - A[0]) * dy - (q[1] - A[1]) * dx) / Ll; if (off > 0.5 && off < 1.6) par++; } if (par > 12) { res.parallel = (res.parallel || 0) + 1; if (res.examples.length < 14) res.examples.push(`seed ${seed} ${F.name} a street runs along the lane, overlapping (${par})`); } } }
      }
    }
    F = keepF; setWorld(state.worldSeed || 0); return res;
  }, +(process.env.N || 20));
  console.log(JSON.stringify(out, null, 1)); console.log('ERR', errs); await b.close();
})();
