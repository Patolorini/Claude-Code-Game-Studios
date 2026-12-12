// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 150: the city for many world seeds. Checks from the layout data (buildings on the river, on roads, on each other, trees in the way, houses off the ground) and a picture of each city at the camera's usual view. node world150.t.js <first> <count> <outDir>
const { chromium } = require('playwright'); const fs = require('fs');
const [first, count, OUT] = [+process.argv[2] || 1, +process.argv[3] || 50, process.argv[4] || __dirname + '/world'];
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const all = [];
  for (let n = first; n < first + count; n++) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
    await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
    await p.goto(`http://127.0.0.1:8765/index.html?seed=${n}&world=${n + 11}`); await p.waitForTimeout(700); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
    await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
    await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1700);
    const r = await p.evaluate(() => {
      const L = townLayout(), C = countryLayout(), iss = {}; const add = (k, v) => { (iss[k] = iss[k] || []).push(v); };
      const R = (o, k) => ({ c: o.c, r: o.r, w: o.w, h: o.h, k });
      const rects = [];
      for (const o of L.houses) rects.push(R(o, 'house')); for (const o of L.sheds) rects.push(R(o, 'shed:' + (o.kind || ''))); for (const o of L.big) rects.push(R(o, 'big')); for (const o of PARKS) rects.push(R(o, 'park'));
      for (const o of GROWTH) rects.push(R(o, 'growth:' + o.kind)); for (const T of TIERS) rects.push(R(T.site, 'site'));
      for (const f of C.farms) rects.push({ c: f.c - 1, r: f.r, w: 5.6, h: 4.2, k: 'farm' }); for (const h of C.hamlets) rects.push({ c: h.c, r: h.r, w: 2, h: 2, k: 'hamlet' });
      const ov = (a, b) => Math.min(a.c + a.w, b.c + b.w) - Math.max(a.c, b.c) > 0.35 && Math.min(a.r + a.h, b.r + b.h) - Math.max(a.r, b.r) > 0.35;
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i], b = rects[j]; if ((a.k === 'park' || b.k === 'park') && !(a.k.startsWith('shed') || b.k.startsWith('shed') || a.k === 'hamlet' || b.k === 'hamlet' || a.k === 'farm' || b.k === 'farm')) continue; if (ov(a, b)) add('overlap', a.k + ' x ' + b.k + ' @' + Math.round(a.c) + ',' + Math.round(a.r)); }
      for (const x of rects) { if (x.k === 'park') continue; if (L.river.some(q => rectDist(q, x) < RIVER_W)) add('onRiver', x.k + ' @' + Math.round(x.c) + ',' + Math.round(x.r)); }
      const CR = countryRoadLines(); const roadPts = L.streets.flatMap(s => s.pts.map(q => [q, s.w * 0.45])).concat(CR.flatMap(pts => pts.map(q => [q, 0.55])));
      for (const x of rects) { if (x.k === 'park' || x.k.startsWith('shed:lot') || x.k.startsWith('growth') && false) continue; const hit = roadPts.find(([q, d]) => rectDist(q, x) < d && q[0] > x.c + 0.2 && q[0] < x.c + x.w - 0.2 && q[1] > x.r + 0.2 && q[1] < x.r + x.h - 0.2); if (hit) add('roadUnder', x.k + ' @' + Math.round(x.c) + ',' + Math.round(x.r)); }
      const trees = L.trees.concat(C.forest, C.woods); let tr = 0, tb = 0, tw = 0;
      for (const [c, r] of trees) { const x = { c: c - 0.2, r: r - 0.2, w: 0.4, h: 0.4 }; if (L.river.some(q => rectDist(q, x) < RIVER_W - 0.1)) tw++; }
      const bigR = rects.filter(x => x.k !== 'park'); for (const [c, r] of C.forest) if (bigR.some(x => c > x.c + 0.1 && c < x.c + x.w - 0.1 && r > x.r + 0.1 && r < x.r + x.h - 0.1)) tb++;
      if (tw) add('treeInRiver', tw); if (tb) add('forestTreeInBuilding', tb);
      return { iss: Object.fromEntries(Object.entries(iss).map(([k, v]) => [k, Array.isArray(v) && typeof v[0] === 'string' ? v.slice(0, 6).concat(v.length > 6 ? ['…' + v.length] : []) : v])), nb: rects.length, trees: C.forest.length };
    });
    r.seed = n; r.errs = [...new Set(errs)].slice(0, 5); all.push(r);
    await p.evaluate(() => { state.toasts = []; }); await p.screenshot({ path: `${OUT}/w${String(n).padStart(2, '0')}.png` });
    console.log('seed', n, JSON.stringify(r.iss), r.errs.length ? 'ERR ' + JSON.stringify(r.errs) : '');
    await p.close();
  }
  fs.writeFileSync(`${OUT}/report_${first}.json`, JSON.stringify(all)); await b.close();
})();
