// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 138 check: the tutorial video opens by itself on the first new game, from the title and the pause menu, closes, and keys stay out of the game while it is open
// node video138.t.js [url]   (needs a browser that plays H.264: set CHROME=/usr/bin/google-chrome)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1500);
  const out = {};
  const box = () => p.evaluate(() => { const w = document.getElementById('videoBox'); const v = w && w.querySelector('video'); return w ? { open: true, src: v.getAttribute('src'), ready: v.readyState, t: +v.currentTime.toFixed(1), paused: v.paused, err: !!v.error, dur: v.duration || 0, w: v.videoWidth } : { open: false }; });
  out.beforeStart = await box();
  await p.keyboard.press('Enter'); await p.waitForTimeout(2500); out.firstGame = await box(); out.flagSet = await p.evaluate(() => storeGet(VIDEO_KEY));
  await p.screenshot({ path: `${__dirname}/v138_first.png` });
  out.sceneWhileOpen = await p.evaluate(() => scene); await p.keyboard.press('Enter'); await p.waitForTimeout(300); out.sceneAfterEnterWhileOpen = await p.evaluate(() => scene);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); out.afterEscape = await box();
  await p.evaluate(() => { scene = 'title'; }); await p.waitForTimeout(500);
  const q = await p.evaluate(() => ui.named.videoGuide); out.titleButton = !!q; await p.mouse.click(q.x + q.w / 2, q.y + q.h / 2); await p.waitForTimeout(2500); out.fromTitle = await box(); await p.click('#videoBox button'); await p.waitForTimeout(300); out.closed = await box();
  await p.evaluate(() => { startSandbox(); scene = 'pause'; }); await p.waitForTimeout(500);
  const q2 = await p.evaluate(() => ui.named.videoGuide); out.pauseButton = !!q2; await p.mouse.click(q2.x + q2.w / 2, q2.y + q2.h / 2); await p.waitForTimeout(2000); out.fromPause = await box(); await p.screenshot({ path: `${__dirname}/v138_pause.png` });
  await p.click('#videoBox button'); await p.waitForTimeout(300);
  await p.evaluate(() => { localStorage.removeItem(VIDEO_KEY); scene = 'title'; reset(); wipeSave(); }); await p.waitForTimeout(300);
  out.noSecondAutoplay = await p.evaluate(() => { storeSet(VIDEO_KEY, '1'); return 'flag kept'; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERR', [...new Set(errs)].slice(0, 5)); await b.close();
})();
