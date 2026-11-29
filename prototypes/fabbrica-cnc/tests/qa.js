// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push('pageerror ' + e.message + ' @' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html');
  const w = ms => p.waitForTimeout(ms);
  const step = async (name, fn, wait = 300) => { try { const r = await p.evaluate(fn); await w(wait); if (r) console.log(name, '->', typeof r === 'string' ? r : JSON.stringify(r)); } catch (e) { errs.push('STEP ' + name + ': ' + e.message.split('\n')[0]); } };
  const shot = async n => p.screenshot({ path: __dirname + '/qa_' + n + '.png' });
  await w(400); await p.keyboard.press('Enter'); await w(300); await p.keyboard.press('Enter'); await w(1200); // new game via intro
  await step('intro->play', () => scene);
  // tutorial path with the real functions
  await step('store', () => { openPanel('store'); game.state.panel = null; return game.state.storeSeen; });
  await step('buy T', () => { buy('T', 1); placeAt(2, 1); return [F.machines.length, scene, !!game.state.mg]; }, 500);
  await step('finish build', () => { const m = F.machines[0]; game.state.mg = null; m.phase = 2; m.pct = [80, null, 80]; m.quality = buildQ(m); return m.phase; });
  await step('op', () => { toggleOp(F.machines[0]); return F.machines[0].op; });
  await step('run', () => { game.state.speed = 8; return game.state.speed; }, 6000);
  await step('after run', () => ({ sold: game.state.sold, coins: Math.round(game.state.coins), bars: whOf(F).bars, xp: game.state.xp, lvl: game.state.level, nan: [game.state.coins, game.state.xp, game.state.t].some(v => !isFinite(v)) }));
  await shot('run');
  // open every panel
  for (const pnl of []) { await step('panel ' + pnl, (pnl) => { if (pnl === 'machine') game.state.sel = F.machines[0]; openPanel(pnl); if (pnl === 'shop') for (const t of [0, 1, 2]) game.state.shopTab = t; return game.state.panel; }, 250); await shot('p_' + pnl); }
  await step('shop tabs', async () => { const out = []; for (const t of [0, 1, 2]) { game.state.shopTab = t; await new Promise(r => setTimeout(r, 120)); } return 'ok'; }, 300);
  await step('routes', () => { const cw = crewOf(F).find(c => c.job === 'mag'); game.state.routeCw = cw && cw.id; openPanel('routes'); return game.state.panel; }); await shot('p_routes');
  await step('close', () => { game.state.panel = null; return 'closed'; });
  // tools: move, rotate, sell, demolish
  await step('move', () => { const m = F.machines[0]; game.state.placing = { kind: 'mach', m, dir: 1, rotated: true }; placeAt(1, 3); return [m.c, m.r, m.dir, cellsOf(m).join(';')]; });
  await step('cycle input', () => { cycleInput(F.machines[0]); return F.machines[0].input; });
  await step('town', () => { toggleTown(); return game.state.town; }, 1500); await shot('town');
  await step('town back', () => { toggleTown(); return game.state.town; }, 1500);
  await step('pause scene', () => { scene = 'pause'; return scene; }, 300); await shot('pause'); await step('unpause', () => { scene = 'play'; return scene; });
  // save / load round trip
  await step('save+load', () => { save(); const a = serialize(); load(); const b2 = serialize(); return a.length + ' ' + b2.length + ' ' + (a === b2); });
  // end of shift and next day
  await step('16:00', () => { game.state.t = (dayNum() + WORK) * tune.dayLength - 0.3; return clockText(); }, 2500); await shot('night');
  await step('08:00', () => { game.state.t = (dayNum() + 1) * tune.dayLength - 0.3; return clockText(); }, 4000);
  await step('after morning', () => ({ present: F.machines.map(m => m.present), commute: (F.commute || []).length }));
  // breakdown + repair
  await step('break', () => { const m = F.machines[0]; m.broken = 'repair'; game.state.sel = m; openPanel('machine'); return m.broken; }, 300); await shot('broken');
  await step('replace', () => { game.state.coins += 5000; replaceMachine(F.machines[0]); return F.machines[0].broken; });
  // level up, rack and pc, network
  await step('level 6', () => { addXp(levelXp(6) - game.state.xp); return [game.state.level, game.state.tokens, game.state.crew.length]; });
  await step('rack pc', () => { game.state.coins += 99999; buyLogi('rack'); placeAt(0, 0); buyLogi('pc'); placeAt(1, 0); return Object.values(F.grid).filter(o => ['rack', 'pc'].includes(o.kind)).length; });
  await step('perk', () => { const n = perkNodes().find(n => n.id === 'spd1T'); buyPerk(n); return game.state.perks; });
  await step('order', () => { orderBars(F, 30); return whOf(F).orders.length; });
  await step('buy site', () => { game.state.siteStart = -999; buyStage(); return [scene, game.state.buildings.length]; }, 500);
  await step('move skip', () => { scene = 'play'; return F.name; }, 800); await shot('site2');
  await step('switch', () => { switchSite(-1); return F.name; }, 800);
  await step('final', () => ({ nan: [game.state.coins, game.state.xp].some(v => !isFinite(v)), b: game.state.buildings.map(b => b.name + ':' + b.machines.length + ':' + crewOf(b).length) }));
  // trial game
  await step('title', () => { scene = 'title'; return scene; }, 400); await shot('title');
  await step('sandbox', () => { startSandbox(); return [scene, game.state.level]; }, 1500); await shot('sandbox');
  await step('sandbox skills', () => { openPanel('skills'); return 'ok'; }, 400); await shot('sandbox_skills');
  console.log('ERRORS', errs.length); for (const e of [...new Set(errs)].slice(0, 30)) console.log(' ', e);
  await b.close();
})();
