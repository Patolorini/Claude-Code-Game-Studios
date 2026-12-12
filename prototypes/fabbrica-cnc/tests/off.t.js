// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => startSandbox()); await p.waitForTimeout(1500);
  for (let i = 0; i < 5; i++) {
    await p.evaluate(i => { const bd = state.buildings.find(x => x.stage === i); if (bd) F = bd; const O = F.officeBox; const [x, y] = iso((O.c0 + O.c1) / 2, (O.r0 + O.r1) / 2 + 1); cam.x = x; cam.y = y; cam.zoom = 1.7; state.noahOpenUntil = 0; state.speed = 3; }, i);
    await p.waitForTimeout(2500); await p.screenshot({ path: __dirname + '/tour/o' + i + '.png' });
  }
  console.log('ERR', errs); await b.close();
})();
