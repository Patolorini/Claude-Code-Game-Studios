// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 121 check: while panning fast at every zoom, how many frames show the town with a tile not yet made (a patch of plain grass)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/index.html'); const w = ms => p.waitForTimeout(ms);
  await w(500); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(2500);
  await p.evaluate(() => { startSandbox(); }); await w(2000); await p.evaluate(() => toggleTown()); await w(2500);
  for (const [z, sp] of [[1.6, 9], [1.6, 25], [1.0, 25], [0.6, 25], [0.35, 25]]) {
    const r = await p.evaluate(async ([z, sp]) => { setZoom(z); await new Promise(r => setTimeout(r, 500)); let gaps = 0, frames = 0; const og = window.drawTownGround;
      window.drawTownGround = function (...a) { og.apply(this, a); const m = ctx.getTransform(), TS = TG.TS, ex = Math.floor(m.e), ey = Math.floor(m.f); let miss = false; for (let j = Math.floor(-ey / TS); j <= Math.floor((ctx.canvas.height - ey) / TS); j++) for (let i = Math.floor(-ex / TS); i <= Math.floor((ctx.canvas.width - ex) / TS); i++) if (!TG.tiles.has(i + ',' + j)) miss = true; frames++; if (miss) gaps++; };
      await new Promise(res => { let n = 0; const f = () => { cam.x += sp / cam.zoom; cam.y += sp * 0.45 / cam.zoom; clampCam(); if (++n < 150) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
      window.drawTownGround = og; return { zoom: z, pxPerFrame: sp, frames, framesWithAGap: gaps }; }, [z, sp]);
    console.log(JSON.stringify(r));
  }
  await b.close();
})();
