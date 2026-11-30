// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 134 screenshots: the title with its "Salvataggio" button, the pause menu with its button, the save box
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3500);
  await p.screenshot({ path: __dirname + '/s134_title.png' });
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1500);
  await p.evaluate(() => { scene = 'pause'; }); await p.waitForTimeout(500); await p.screenshot({ path: __dirname + '/s134_pause.png' });
  const q = await p.evaluate(() => ui.named.saveBox); await p.mouse.click(q.x + 20, q.y + 10); await p.waitForTimeout(400);
  console.log('box open after tap on the pause button:', await p.evaluate(() => !!document.getElementById('saveBox')));
  await p.screenshot({ path: __dirname + '/s134_box.png' });
  await p.setViewportSize({ width: 740, height: 360 }); await p.waitForTimeout(400); await p.screenshot({ path: __dirname + '/s134_box_phone.png' });
  console.log('ERR', errs); await b.close();
})();
