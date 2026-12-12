// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 145: short messages come one at a time. Same words renew the one waiting, at most three wait, only the first decays and is drawn, a big banner holds them
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  const r = await p.evaluate(async () => {
    const o = {}; state.toasts = []; state.banner = null; state.speed = 0;
    toast('uno'); toast('uno'); toast('due'); toast('tre'); toast('quattro'); o.queue = state.toasts.map(t => t.msg).join(','); // uno,due,tre,quattro -> the oldest waiting one (due) goes: uno,tre,quattro
    const l0 = state.toasts.map(t => t.life.toFixed(2)); await new Promise(r => setTimeout(r, 600)); o.onlyFirstDecays = state.toasts[0].life < +l0[0] && state.toasts[1].life === +l0[1];
    state.banner = { title: 'x', sub: 'y', col: '#fff', life: 3.2 }; const lf = state.toasts[0].life; await new Promise(r => setTimeout(r, 400)); o.heldByBanner = state.toasts[0].life === lf; state.banner = null;
    return o;
  });
  r.ERR = [...new Set(errs)].slice(0, 3); console.log(JSON.stringify(r)); await b.close();
})();
