// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 149: tapping a factory in the city. For every site you own, taps are made on the roof, the walls, the ground in front and the sign; each must enter (or leave) that factory. Prints the points that miss
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1800);
  const res = await p.evaluate(() => {
    const out = { tried: 0, missed: [] };
    const spots = townSpots().filter(sp => sp.home);
    for (const sp of spots) {
      const s = sp.s, HH = 56 + Math.min(s.w, s.h) * 6, pts = {
        ground: iso(s.c + s.w / 2, s.r + s.h / 2, 0), roof: iso(s.c + s.w / 2, s.r + s.h / 2, HH * 0.8), wallFront: iso(s.c + s.w * 0.5, s.r + s.h - 0.3, HH * 0.4), wallLeft: iso(s.c + 0.3, s.r + s.h * 0.5, HH * 0.4),
        roofBack: iso(s.c + s.w * 0.5, s.r + 0.6, HH * 0.9), frontEdge: iso(s.c + s.w * 0.5, s.r + s.h + 0.3, 0),
      };
      for (const [k, w] of Object.entries(pts)) {
        const [sx, sy] = toScreen(w[0], w[1]); if (sx < 5 || sx > W - 5 || sy < 70 || sy > H - 100) continue;
        out.tried++; let hit = null; const keep = { goTo: window.goToSite, tt: window.toggleTown }; window.goToSite = b => { hit = b; }; window.toggleTown = () => { hit = F; };
        try { townTap(sx, sy); } finally { window.goToSite = keep.goTo; window.toggleTown = keep.tt; }
        if (hit !== sp.home) { const covered = hit && hit !== sp.home; /* the point sits under the picture of a nearer site: that one is what the player sees there */ if (!covered) out.missed.push([sp.home.name, k, Math.round(sx), Math.round(sy), null]); else out.overlap = (out.overlap || 0) + 1; }
      }
      // the sign
      const q = iso(s.c + s.w / 2, s.r + s.h / 2, 70 + Math.min(s.w, s.h) * 6), [lx, ly] = toScreen(q[0], q[1]);
      out.tried++; let hit = null; const keep = { goTo: window.goToSite, tt: window.toggleTown }; window.goToSite = b => { hit = b; }; window.toggleTown = () => { hit = F; };
      try { townTap(lx, ly - 15); } finally { window.goToSite = keep.goTo; window.toggleTown = keep.tt; }
      if (hit !== sp.home) out.missed.push([sp.home.name, 'sign', Math.round(lx), Math.round(ly - 15), hit ? hit.name : null]);
    }
    return out;
  });
  res.ERR = [...new Set(errs)].slice(0, 3); console.log(JSON.stringify(res)); await b.close();
})();
