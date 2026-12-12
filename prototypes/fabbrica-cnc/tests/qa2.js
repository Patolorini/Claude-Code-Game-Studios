// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html');
  const w = ms => p.waitForTimeout(ms);
  await w(500); await p.evaluate(() => startSandbox()); await w(1200);
  await p.evaluate(() => { game.state.banner = null; game.state.guideHidden = true; // test only: a busy factory in the grand site
    setCell(0, 5, { kind: 'src', dir: 0, t: 0.5 }); setCell(14, 6, { kind: 'crate', last: null, bump: 0 }); setCell(0, 0, { kind: 'rack' }); setCell(1, 0, { kind: 'pc' });
    const ops = crewOf(F); [['T', 2, 1, 5], ['L', 2, 4, 4], ['F', 7, 1, 3], ['D', 7, 5, 2], ['X', 11, 1, 5]].forEach(([t, c, r, mk], i) => { if (!fitsAt(c, r, mk, 0, null, t)) return; const m = makeMachine(t, c, r, 0, null, 2, [85, null, 85]); m.mk = mk; m.op = true; ops[i].job = 'mach'; ops[i].m = m.id; F.machines.push(m); placeMachineCells(m); m.input = i ? ORDER[i - 1] === 'T' ? 'T' : '' : ''; });
    ops[5].job = 'mag'; ops[5].b = F.id; game.state.speed = 3; });
  await w(4000);
  const shot = async n => { await w(350); await p.screenshot({ path: __dirname + '/q2_' + n + '.png' }); };
  await shot('factory');
  for (const pnl of ['shop0', 'shop1', 'shop2', 'crew', 'office', 'tools', 'recipes', 'skills', 'machine', 'routes']) {
    await p.evaluate(pnl => { game.state.panel = null; if (pnl.startsWith('shop')) { openPanel('shop'); game.state.shopTab = +pnl[4]; } else if (pnl === 'machine') { game.state.sel = F.machines[4] || F.machines[0]; openPanel('machine'); } else if (pnl === 'routes') { const cw = crewOf(F).find(c => c.job === 'mag'); game.state.routeCw = cw.id; openPanel('routes'); } else openPanel(pnl); }, pnl);
    await shot('p_' + pnl);
  }
  await p.evaluate(() => { game.state.panel = null; startBuild(F.machines[0], true); }); await shot('mg_intro');
  await p.keyboard.press('Enter'); await shot('mg_play');
  await p.evaluate(() => { game.state.mg = null; startBuild(F.machines[1], false, true); }); await p.keyboard.press('Enter'); await shot('mg_net');
  await p.evaluate(() => { game.state.mg = null; }); 
  await p.evaluate(() => { scene = 'pause'; }); await shot('pause'); await p.evaluate(() => { scene = 'play'; });
  await p.evaluate(() => { scene = 'figures'; }); await shot('figures'); await p.evaluate(() => { scene = 'play'; });
  console.log('ERRORS', errs.length, [...new Set(errs)].slice(0, 10).join('\n'));
  await b.close();
})();
