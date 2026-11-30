// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 134 check: save safety, crash guards, the cable penalty and the lorry. Run against the current game, or against another copy:
// node fix134.t.js [http://127.0.0.1:8765/index.html]
const { chromium } = require('playwright');
const URL_ = process.argv[2] || 'http://127.0.0.1:8765/index.html';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL_); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2500);
  const out = {}; const ok = (k, v) => { out[k] = v; };
  const hasNew = await p.evaluate(() => typeof loadRaw === 'function');
  ok('hasSaveSafety', hasNew);
  if (hasNew) {
    ok('roundTrip', await p.evaluate(() => { const norm = s => JSON.stringify(JSON.parse(s)); const s1 = serialize(); const r1 = loadRaw(s1), s2 = serialize(); const r2 = loadRaw(s2), s3 = serialize(); return { loaded: r1 && r2, firstEqualsSecond: norm(s1) === norm(s2), secondEqualsThird: norm(s2) === norm(s3), bytes: s1.length }; }));
    ok('freshGameRoundTrip', await p.evaluate(() => { reset(); const norm = s => JSON.stringify(JSON.parse(s)); const s1 = serialize(); const r = loadRaw(s1), s2 = serialize(); return { loaded: r, same: norm(s1) === norm(s2) }; }));
    const hostile = ['null', '[]', '"x"', '{}', '{"v":9}', '{"v":9,"buildings":[]}', '{"v":9,"buildings":[{}]}', '{"v":9,"buildings":[{"tiles":["0,0","1,0"],"cells":[{"k":"mach","type":"nope","c":0,"r":0,"id":1}]}]}',
      '{"v":10,"buildings":[{"tiles":["0,0"]}]}', '{"v":8,"buildings":[{"tiles":["0,0"]}]}', '{"v":"9","coins":"abc","tools":{"W":99,"C":-5,"Te":"x"},"crew":5,"buildings":[{"tiles":["0,0","1,0","0,1","1,1"],"cells":[{"k":"mach","type":"T","c":0,"r":0,"id":3,"pct":"zzz","net":"q"}],"workers":-9,"wh":{"bars":4}}]}', 'not json at all'];
    const res = [];
    for (const h of hostile) { const r = await p.evaluate(h => { try { const ok = loadRaw(h); const t = ok ? JSON.stringify(state.tools) + ' coins=' + state.coins + ' nextId=' + state.nextId : ''; return { ok, t }; } catch (e) { return { threw: e.message }; } }, h); if (r.ok) { for (let i = 0; i < 20; i++) await p.evaluate(() => game.step(3, true)); } res.push([h.slice(0, 40), JSON.stringify(r)]); }
    ok('hostile', res);
    // load() falls back to the copy from the last opening, keeps the unreadable one
    ok('fallback', await p.evaluate(() => { SAVE_KEY = TEST_KEY; reset(); const good = serialize(); localStorage.setItem(SAVE_KEY + '_prev', good); localStorage.setItem(SAVE_KEY, '{"v":9,"buildings":"oops"}'); const r = load(); return { r, mainNow: localStorage.getItem(SAVE_KEY) === good, bad: localStorage.getItem(SAVE_KEY + '_bad') }; }));
    // hiding the page: not on the title, yes while playing
    ok('hideOnTitle', await p.evaluate(() => { SAVE_KEY = TEST_KEY; localStorage.setItem(SAVE_KEY, 'REAL-SAVE-MARKER'); const keep = scene; scene = 'title'; saveOnHide(); scene = 'intro'; saveOnHide(); const same = localStorage.getItem(SAVE_KEY) === 'REAL-SAVE-MARKER'; scene = 'play'; saveOnHide(); const written = localStorage.getItem(SAVE_KEY) !== 'REAL-SAVE-MARKER'; scene = keep; return { keptOnTitleAndIntro: same, writtenWhilePlaying: written }; }));
    await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); localStorage.setItem(SAVE_KEY, 'X'); document.dispatchEvent(new Event('visibilitychange')); });
    ok('visibilitychangeSaves', await p.evaluate(() => localStorage.getItem(SAVE_KEY) !== 'X')); await p.evaluate(() => { delete document.visibilityState; });
    // the save box
    await p.evaluate(() => { SAVE_KEY = TEST_KEY; startSandbox(); scene = 'pause'; }); await p.waitForTimeout(300);
    await p.evaluate(() => openSaveBox()); await p.waitForTimeout(200);
    ok('boxOpen', await p.evaluate(() => !!document.getElementById('saveBox') && wlParse(document.querySelector('#saveBox textarea').value) !== null));
    await p.screenshot({ path: __dirname + '/fix134_savebox.png' });
    await p.focus('#saveBox textarea'); await p.keyboard.press('Control+A'); await p.keyboard.type('nnppqq garbage');
    ok('typingDoesNotReachGame', await p.evaluate(() => ({ scene, confirmNew })));
    await p.click('#saveBox button:nth-of-type(2)'); await p.waitForTimeout(200);
    ok('garbageRefused', await p.evaluate(() => ({ boxStillOpen: !!document.getElementById('saveBox'), msg: document.querySelector('#saveBox div:nth-of-type(3)') && document.querySelector('#saveBox').innerText.includes('non valido'), scene })));
    await p.evaluate(() => { document.querySelector('#saveBox textarea').value = serialize(); }); await p.click('#saveBox button:nth-of-type(2)'); await p.waitForTimeout(200);
    ok('validImport', await p.evaluate(() => ({ boxClosed: !document.getElementById('saveBox'), scene })));
    ok('afterImportRuns', await p.evaluate(() => { for (let i = 0; i < 30; i++) game.step(2, true); return true; }));
  }
  // crash guards
  ok('afterResultTwice', await p.evaluate(() => { try { SAVE_KEY = TEST_KEY; const m = allMachines()[0] || makeMachine(Object.keys(MACH)[0], 0, 0, 0, 997, 0, [], null); m.phase = 0; state.mg = { m, phase: 0, step: 'result', pct: 90, par: 5, elapsed: 3, pen: 0 }; afterResult(); const first = state.mg && state.mg.phase; afterResult(); const second = state.mg && state.mg.phase; state.mg = { m, phase: 2, step: 'result', pct: 90, par: 5, elapsed: 3, pen: 0, recal: true }; afterResult(); afterResult(); return { first, second, endsNull: state.mg === null }; } catch (e) { return 'threw ' + e.message; } }));
  ok('crimpAndBoltsWithoutGame', await p.evaluate(() => { try { state.mg = null; crimp(); tapBolt(0); stopNeedle(); return 'ok'; } catch (e) { return 'threw ' + e.message; } }));
  ok('toolMaxSix', await p.evaluate(() => { try { CONFIG.toolMax.value = 6; const top = typeof toolTop === 'function' ? toolTop() : 'n/a'; state.coins = 1e6; for (const t of TOOLS) { for (let i = 0; i < 6; i++) upgradeTool(t); } openPanel('tools'); for (let i = 0; i < 5; i++) game.step(2, true); const r = { top, tools: JSON.stringify(state.tools), coinsFinite: isFinite(state.coins) }; CONFIG.toolMax.value = 4; state.panel = null; return r; } catch (e) { CONFIG.toolMax.value = 4; return 'threw ' + e.message; } }));
  ok('tuneUnknown', await p.evaluate(() => { try { return String(tune.noSuchKey); } catch (e) { return 'threw ' + e.message; } }));
  // the cable: head beside two obstacles, a finger held diagonally
  ok('cablePenalty', await p.evaluate(() => { try {
    const m = allMachines()[0] || makeMachine(Object.keys(MACH)[0], 0, 0, 0, 998, 1, [80, null, null], null); state.mg = { m, phase: 1, step: 'intro' }; beginPhase(); const mg = state.mg;
    mg.grid = Array.from({ length: mg.gr }, () => Array(mg.gc).fill(0)); const h = mg.path[mg.path.length - 1]; mg.grid[h[1]][h[0] + 1] = 1; if (h[1] + 1 < mg.gr) mg.grid[h[1] + 1][h[0]] = 1; else mg.grid[h[1] - 1][h[0]] = 1;
    const tc = h[0] + 3, tr = Math.min(mg.gr - 1, h[1] + 3); mg.pen = 0; for (let i = 0; i < 60; i++) netDragTo(tc, tr);
    const r = { pen: mg.pen, maxExpected: 2 * 0.25 * tune.mgPenalty }; state.mg = null; return r; } catch (e) { return 'threw ' + e.message; } }));
  // the lorry: saves and restores must match
  ok('lorrySaveRestore', await p.evaluate(() => { try {
    let s = 0, r = 0; const cs = ctx.save.bind(ctx), cr = ctx.restore.bind(ctx); ctx.save = () => { s++; cs(); }; ctx.restore = () => { r++; cr(); };
    const Ln = F._lane || { r0: -3, r1: canonA(F).r1 + 3 }; const mk = r0 => ({ n: 5, mat: 'acc', sup: 0, ph: 'in', r: r0, c: 2, t: 0, face: 'r' });
    drawTruck(mk((Ln.r0 + Ln.r1) / 2), 0); const mid = { s, r }; s = 0; r = 0; drawTruck(mk(Ln.r0 - 5), 0); const gone = { s, r }; ctx.save = cs; ctx.restore = cr; return { mid, offLaneEnd: gone }; } catch (e) { return 'threw ' + e.message; } }));
  // the loop goes on after a failed frame, and the failure is still seen as a page error
  const before = errs.length;
  const g0 = await p.evaluate(() => { SAVE_KEY = TEST_KEY; scene = 'play'; state.panel = null; window.__keep = scenes.play.draw; scenes.play.draw = function () { throw new Error('boom'); }; return GRID_V; });
  await p.waitForTimeout(1500);
  const g1 = await p.evaluate(() => { scenes.play.draw = window.__keep; return GRID_V; });
  ok('loopSurvives', { stepsAfterThrow: g1 - g0, pageErrorsSeen: errs.length - before });
  await p.waitForTimeout(500); const g2 = await p.evaluate(() => GRID_V); ok('loopContinuesAfterRepair', g2 > g1);
  console.log(JSON.stringify(out, null, 1)); console.log('pageErrors (includes the forced ones):', errs.length, [...new Set(errs)].slice(0, 5)); await b.close();
})();
