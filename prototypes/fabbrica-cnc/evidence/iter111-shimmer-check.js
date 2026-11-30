const { chromium } = require('playwright'); const { PNG } = (() => { try { return require('pngjs'); } catch (e) { return {}; } })();
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3500);
  await p.evaluate(() => { CONFIG.autoRes.value = 0; startSandbox(); }); await p.waitForTimeout(1500); await p.keyboard.press('KeyE'); await p.waitForTimeout(1500);
  for (const mip of [0, 1]) for (const z of [0.3, 0.45, 0.7]) {
    // a patch of fields south-west of town, no labels: the same world spot at three sub-pixel offsets
    const shots = [];
    for (const dx of [0, 0.5, 1.0]) { await p.evaluate(([mip, z, dx]) => { CONFIG.texMip.value = mip; state.timeStop = true; state.noahOpenUntil = 0; const [x, y] = iso(4, 30); cam.zoom = z; cam.x = x + dx / z; cam.y = y; }, [mip, z, dx]); await p.waitForTimeout(400);
      shots.push(await p.screenshot({ clip: { x: 340, y: 200, width: 600, height: 300 } })); }
    require('fs').writeFileSync(`${__dirname}/sur/sh_${mip}_${z}.json`, JSON.stringify(shots.map(s => s.toString('base64'))));
  }
  await b.close();
})();
