// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html?seed=3&world=5'); await p.waitForTimeout(300);
  await p.addScriptTag({ path: __dirname + '/sim/bot.js' });
  await p.evaluate(() => BOT.init({ seed: 3, skill: 0.8, speed: 8, react: 0.8, jobs: 0.6, mk: true, reserve: 1.5, shuffle: false, multiMat: true, drawEvery: 99, skipEvery: 0 }));
  await p.evaluate(() => { // watch every walker after each world step
    window.__bad = {}; const orig = updateWorld;
    window.updateWorld = function (dt) { orig(dt); for (const b of game.state.buildings) { const keep = F; F = b;
      const chk = (who, x, y) => { const c = Math.floor(x), r = Math.floor(y), o = cellAt(c, r); let why = null;
        if (inShed(c, r)) { if (o && o.kind !== 'entry') why = 'inside ' + o.kind; }
        else if (inAnnex(c, r)) { if (!(o && o.kind === 'entry')) why = 'in annex ' + (o ? o.kind : 'floor'); }
        else why = 'outside'; if (why) { const k = who + ': ' + why; __bad[k] = (__bad[k] || 0) + 1; if (!__bad['eg ' + k]) { const w = who === 'mag' ? Object.values(b.haul).find(h => h.c === x && h.r === y) : null; __bad['eg ' + k] = `cellkind ${(cellAt(Math.floor(x), Math.floor(y)) || {}).kind} inShed ${inShed(Math.floor(x), Math.floor(y))} walk ${walkable(Math.floor(x), Math.floor(y))} hidden ${w && w.hidden} ${b.name} d${dayNum()} ${clockText()} @${x.toFixed(2)},${y.toFixed(2)}` + (w ? ' path ' + JSON.stringify(w.path) + ' task ' + (w.task ? (w.task.from.kind || 'm') + '>' + (w.task.to.kind || 'm') : '-') + ' wait ' + w.wait.toFixed(2) : ''); } } };
      for (const w of Object.values(b.haul || {})) if (!w.hidden) chk('mag', w.c, w.r);
      for (const w of Object.values(b.techw || {})) chk('tech', w.c, w.r);
      for (const w of Object.values(b.itw || {})) if (!w.hidden) chk('it', w.c, w.r);
      if (game.state.noahW && game.state.noahW.b === b.id) chk('noah', game.state.noahW.c, game.state.noahW.r);
      for (const k of b.commute || []) if (k.wait <= 0 && !k.leaving && k.path.length && k.path.length < 999) { const room = Object.values(b.grid).find(o => o.kind === 'entry'); const inRoomOrHall = inShed(Math.floor(k.x), Math.floor(k.y)) || (cellAt(Math.floor(k.x), Math.floor(k.y)) || {}).kind === 'entry'; if (inRoomOrHall) chk('commute', k.x, k.y); }
      F = keep; } };
  });
  for (let d = 0; d < 150; d++) await p.evaluate(() => BOT.day());
  console.log(JSON.stringify(await p.evaluate(() => __bad), null, 1));
  console.log('ERR', errs); await br.close();
})();
