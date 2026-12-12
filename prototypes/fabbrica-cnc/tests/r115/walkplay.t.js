// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 124 check in play: everyone walking in a sandbox factory for 12 s: how often they turn front/back and left/right (now, and under the old rule on the same movements), and whether the legs move while they stand still
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(3000);
  const r = await p.evaluate(async () => { const T = {}; const od = window.drawPerson;
    window.drawPerson = function (role, seed, x, y, o = {}) { const v = od.apply(this, arguments); if (!o.sit && !o.fixed) { const m = PERSON_MEM[role + ':' + seed]; const k = role + ':' + seed; const t = T[k] || (T[k] = { n: 0, back: [], right: [], oldBack: [], oldRight: [], movingStill: 0, moved: 0, lastDist: 0 });
        t.n++; t.back.push(!!m.back); t.right.push(!!m.right); const ob = m.vy < -0.02; t.oldBack.push(ob); t.oldRight.push(ob ? m.vx < 0 ? false : true : m.vx > 0);
        const dd = (m.dist || 0) - t.lastDist; t.lastDist = m.dist || 0; if (o.moving) { if (dd < 0.05) t.movingStill++; else t.moved++; } } return v; };
    await new Promise(r => setTimeout(r, 12000)); window.drawPerson = od;
    const flips = a => a.reduce((s, v, i) => s + (i && v !== a[i - 1] ? 1 : 0), 0); let people = 0, nb = 0, ob = 0, nr = 0, orr = 0, still = 0, mv = 0;
    for (const k in T) { const t = T[k]; if (t.moved < 10) continue; people++; nb += flips(t.back); ob += flips(t.oldBack); nr += flips(t.right); orr += flips(t.oldRight); still += t.movingStill; mv += t.moved; }
    return { walkersSeen: people, seconds: 12, turnsFrontBack: { oldRule: ob, now: nb }, turnsLeftRight: { oldRule: orr, now: nr }, framesMarkedWalkingButNotMoving: still, framesWalking: mv }; });
  console.log(JSON.stringify(r), 'ERR', errs); await b.close();
})();
