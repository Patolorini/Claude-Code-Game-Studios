// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); await p.waitForTimeout(800);
  console.log(await p.evaluate(() => { setWorld(0); const L = townLayout(), CR = countryRoadLines(), out = [];
    const all = L.streets.map((s, i) => ['S' + i, s.pts]).concat(CR.map((q, i) => ['C' + i, q]), L.access.map((q, i) => ['A' + i, q]));
    for (const [n, P] of all) { const near = P.filter(q => Math.abs(q[0] - 58) < 1 && q[1] > 15 && q[1] < 21.6); if (near.length) { let mx = 0; for (let i = 1; i < P.length; i++) mx = Math.max(mx, Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); out.push(n + ' n' + near.length + ' first ' + near[0].map(v => v.toFixed(2)) + ' maxSeg ' + mx.toFixed(2)); } }
    return out.join('\n'); }));
  await b.close();
})();
