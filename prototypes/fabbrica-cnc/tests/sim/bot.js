// PROTOTYPE - NOT FOR PRODUCTION
// A player bot for Fabbrica CNC: plays a whole game with the game's own functions, checks invariants, reports.
// Loaded into the page; the runner calls BOT.init(opts) then BOT.day() until it says done.
window.BOT = (() => {
  const R = { issues: [], errors: [], tl: {}, daily: [], counts: {}, opts: null };
  let O, rnd;
  const S = () => game.state;
  const note = (kind, msg) => { const k = kind + '|' + msg; R.counts[k] = (R.counts[k] || 0) + 1; if (R.counts[k] === 1) R.issues.push({ day: dayNum(), kind, msg }); };
  const safe = (name, fn) => { try { return fn(); } catch (e) { const m = `${name}: ${e.message} @ ${(e.stack || '').split('\n')[1] || ''}`.trim(); const k = 'ERR|' + m; R.counts[k] = (R.counts[k] || 0) + 1; if (R.counts[k] === 1) R.errors.push({ day: dayNum(), msg: m }); } };
  const snap = () => S().buildings.map(b => `${b.name}: crew ${crewOf(b).map(c => c.job + (c.m != null ? '@' + c.m : '')).join(',')} | mach ${b.machines.map(m => m.id + m.type + (m.op ? '+' : '') + (m.present === false ? 'away' : '') + (m.broken ? '!' + m.broken : '') + (m.phase < 2 ? '(build)' : '')).join(' ')} | lines ${linesOf(b).map(l => l.seq + ':' + lineStatus(b, l)[0]).join('; ')} | stock ${JSON.stringify(whOf(b).stock)} ord ${onOrder(b)} trucks ${(b.trucks || []).map(k => k.ph).join(',')} | benches ${Object.values(b.grid).filter(o => o.kind === 'src').map(o => o.mat || 'acc').join(',')} crates ${Object.values(b.grid).filter(o => o.kind === 'crate').length}`).join(' || ') + ` || coins ${Math.round(S().coins)} shift ${onShift()} mg ${!!S().mg} panel ${S().panel} placing ${!!S().placing} scene ${scene}`;
  const freeSpots = b => cellList(b).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r));
  function place(P) { // like a player: the first free spot that fits, sometimes turned
    const b = F; S().placing = P;
    const spots = freeSpots(b); if (O.shuffle) spots.sort(() => rnd() - 0.5);
    for (const [c, r] of spots) for (const dir of [0, 1]) { P.dir = dir; P.rotated = !!dir; if (canPlaceAt(c, r, P)) { placeAt(c, r); return true; } }
    S().placing = null; return false;
  }
  function resolveMg() { // plays a minigame at the bot's skill
    for (let k = 0; k < 6 && S().mg; k++) {
      const mg = S().mg;
      if (mg.step === 'intro') { if (!mg.bug && needsRack(mg)) { S().mg = null; return; } beginPhase(); }
      const g = S().mg; if (!g || g.step !== 'play') continue;
      g.elapsed = g.par * (1 + (1 - O.skill) * 3 * (0.5 + rnd())); g.pen = rnd() < 0.3 ? tune.mgPenalty : 0;
      if (g.bug) { for (const bg of g.bugs) if (bg.alive) squash(bg); } else finishPhase();
      if (S().mg && S().mg.step === 'result') afterResult();
    }
  }
  function ensureLogistics(b) {

    if (S().level >= tune.rackLvl && b.machines.filter(m => m.phase >= 2).length >= 2) {
      if (!rackOf(b)) { buyLogi('rack'); if (S().placing) place(S().placing); S().panel = null; }
      if (!hasKind(b, 'pc')) { buyLogi('pc'); if (S().placing) place(S().placing); }
    }

  }
  function buyMachines(b) {
    const unlocked = ORDER.filter(t => S().level >= mcfg('unlock', t));
    for (let tries = 0; tries < 3; tries++) {
      const have = t => b.machines.filter(m => m.type === t).length;
      const want = unlocked.slice().sort((a, c) => have(a) - have(c) || ORDER.indexOf(a) - ORDER.indexOf(c))[0]; if (!want) return;
      const mk = O.mk ? mkAvail(want) : 1, cost = Math.round(costOf(want) * MK_COST[mk - 1]);
      if (S().coins < (b.machines.length ? cost * O.reserve : cost)) return; // the very first machine is bought as soon as it can be paid
      if (powerUsed(b) + powerOf(want, mk) > powerCap(b)) { note('limit', `power full in stage ${b.stage}`); return; }
      if (b.machines.length >= Math.max(1, Math.min(staffCap(b), crewOf(b).length) - 1)) return; // no more machines than people to run them
      buy(want, mk); if (!S().placing) return;
      if (!place(S().placing)) { note('limit', `no room for ${want} Mk${mk} in stage ${b.stage}`); return; }
      resolveMg();
    }
  }
  function runLines(b) {
    for (const l of linesOf(b).slice()) if (rnd() < 0.5 && betterLine(b, l)) upgradeLine(b, l); // like a player following Noah
    for (const j of jobsOf().active) { const k = jobKey(j); if (!linesOf(b).some(l => l.key === k) && !linePlan(b, j.seq).miss.length && matOpen(matOf(j.mat)) && rnd() < O.jobs) startLine(b, k); } // like a player: a line for the job
    const keys = S().found.concat((S().seenRec || []).filter(k => !S().found.includes(k)));
    keys.sort((a, c) => recipeVal(keyParts(c).ops, keyParts(c).mat) - recipeVal(keyParts(a).ops, keyParts(a).mat));
    for (let n = 0; n < 6; n++) {
      const k = keys.find(k => { const { ops, mat } = keyParts(k); return !linePlan(b, ops).miss.length && matOpen(matOf(mat)) && (mat === 'acc' || (whOf(b).stock[mat] || 0) + onOrder(b) > 0 || O.multiMat); });
      if (!k) return;
      const before = linesOf(b).length; startLine(b, k); if (linesOf(b).length === before) return;
    }
  }
  function stock(b) { // keep the materials the lines use on the shelves
    if (O.forget && rnd() < O.forget) return; // a player who forgets to order (hard levels have no automatic reorder)
    const wh = whOf(b); const mats = [...new Set(linesOf(b).map(l => l.mat).concat('acc'))]; wh.autoMats = Object.fromEntries(mats.map(m => [m, true]));
    wh.autoMat = mats[0];
    const cap = whCap(b), room = cap - whTotal(b) - onOrder(b); if (room <= 0) return;
    const low = mats.filter(m => (wh.stock[m] || 0) < cap * 0.15 / mats.length);
    for (const m of low.slice(0, tune['multiMat' + b.stage])) orderBars(b, Math.floor(room / low.length), true, m, cheapest(m));
  }
  function upkeep(b) {
    for (const m of b.machines) {
      if (m.phase < 2) { startBuild(m); resolveMg(); }
      else if (m.broken === 'repair' && rnd() < O.react) { startBuild(m, false, false, true); resolveMg(); }
      else if (m.broken === 'old' && S().coins > costOf(m.type) * 2) replaceMachine(m);
    }
    if (b.netFault && rnd() < O.react) { startBugs(b); resolveMg(); }
    if (rackOf(b) && hasKind(b, 'pc') && b.machines.some(m => m.phase >= 2 && m.netPct == null) && !b.netFault) { openNetPick(); startNetGroup(b.machines.filter(m => m.phase >= 2 && S().netPick.includes(m.id))); resolveMg(); S().panel = null; }
  }
  function manage() {
    if (!dv('autoSell')) for (const b of S().buildings) for (const k of Object.keys(storeOf(b))) if (!jobsOf().active.some(x => jobKey(x) === k)) storeSell(b, k); // a hard level: the bot sells the finished pieces by hand
 // once per game hour, for every site
    const view = F;
    for (const b of S().buildings) {
      F = b; S().cur = S().buildings.indexOf(b);
      safe('logistics', () => ensureLogistics(b));
      safe('upkeep', () => upkeep(b));
      safe('buy', () => buyMachines(b));
      safe('lines', () => runLines(b));
      safe('stock', () => stock(b));
      safe('crew', () => {
        if (crewWaiting().length || crewOf(b).length < staffCap(b) && state.buildings.length > 1 && rnd() < 0.2) callCrew(b);
        // like a player: a site with machines and too few people takes someone from the busiest site
        const need = Math.min(b.machines.length + 1, staffCap(b)); if (crewOf(b).length < need && b.machines.length) { const rich = S().buildings.filter(o => o !== b).sort((x, y) => crewOf(y).length - crewOf(x).length)[0]; if (rich && crewOf(rich).length > Math.max(2, crewOf(b).length + 1)) { const cw = crewOf(rich).find(c => c.job !== 'mach') || crewOf(rich)[0]; moveCrew(cw, b); } }
        organizeCrew(b);
      });
    }
    F = view; S().cur = S().buildings.indexOf(view);
    safe('jobs', () => { const J = jobsOf(); for (const o of J.offers.slice()) if (!o.locked && J.active.length < maxJobs() && rnd() < O.jobs) acceptJob(o); });
    safe('suppliers', () => { if (rnd() < 0.02) { const m = MATS[Math.floor(rnd() * MATS.length)].id; const sups = SUPPLIERS.map((x, k) => k).filter(k => SUPPLIERS[k].mats.includes(m)); S().supPick = S().supPick || {}; if (rnd() < 0.5) S().supPick[m] = sups[Math.floor(rnd() * sups.length)]; else delete S().supPick[m]; } });
    safe('power', () => { for (const b of S().buildings) { const P = pzOf(b); if (!P.building && P.built < pzSections(b) && S().level >= pzLvl(P.built) && S().coins > pzCost(b, P.built) * 2) pzBuy(b, P.built); } });
    safe('perks', () => { for (let k = 0; k < 10 && S().tokens > 0; k++) { const n = perkNodes().find(n => perkState(n) === 'open'); if (!n) break; buyPerk(n); } });
    safe('tools', () => { for (const tl of TOOLS) { const l = S().tools[tl.key]; if (l < tune.toolMax && S().level >= toolReq(tl, l) && S().coins > toolCost(l) * 3) upgradeTool(tl); } });
    safe('site', () => { const st = TIER() + 1; if (st <= 4 && S().level >= tune['shed' + st + 'Lvl'] && siteProgress() >= 1 && S().coins >= tune['shed' + st + 'Cost'] * 1.1) { buyStage(); scene = 'play'; R.tl['site' + st] = dayNum(); } });
    S().toasts = []; S().banner = null; S().panel = null; S().placing = null;
  }
  function check() { // invariants: things that must never happen
    const st = S();
    if (![st.coins, st.xp, st.t].every(Number.isFinite)) note('bug', 'coins/xp/time not a number');
    if (st.coins < 0) note('bug', `coins negative (${Math.round(st.coins)})`);
    const ms = allMachines(), ids = new Set(ms.map(m => m.id));
    for (const cw of st.crew) {
      if (!['mach', 'mag', 'it', 'tech', 'none'].includes(cw.job)) note('bug', `crew bad job ${cw.job}`);
      if (cw.m != null && !ids.has(cw.m)) note('bug', 'crew seated at a machine that no longer exists');
      if (cw.m != null && cw.job !== 'mach') note('bug', 'non-operator seated at a machine');
      const m = cw.m != null && ms.find(x => x.id === cw.m); if (m && !m.op) note('bug', 'crew seated but machine has op=false');
      if (m && crewB(cw) && !crewB(cw).machines.includes(m)) note('bug', 'crew seated at a machine in another site');
    }
    for (const m of ms) { const n = st.crew.filter(c => c.m === m.id).length; if (m.op && n === 0) note('bug', 'machine op=true with nobody seated'); if (n > 1) note('bug', 'two people on one machine'); }
    for (const b of st.buildings) {
      if (crewOf(b).length > staffCap(b)) note('bug', `site over staff cap (${crewOf(b).length}/${staffCap(b)})`);
      if (whTotal(b) > whCap(b) + 0.5) note('bug', `warehouse over cap (${whTotal(b)}/${whCap(b)})`);
      if (Object.values(whOf(b).stock).some(v => v < 0)) note('bug', 'negative stock');
      if (powerUsed(b) > powerCap(b)) note('bug', `power over cap (${powerUsed(b)}/${powerCap(b)})`);
      if (storeTotal(b) > storeCap(b)) note('bug', 'finished store over cap');
      for (const l of linesOf(b)) for (const id of l.ms || []) if (!b.machines.some(m => m.id === id)) note('bug', 'line holds a missing machine');
      for (const m of b.machines) if (m.line != null && !linesOf(b).some(l => l.id === m.line)) note('bug', 'machine points to a stopped line');
      const idle = b.machines.filter(m => m.phase >= 2 && !m.broken && !m.op).length, free = crewIn(b, 'none').length + crewIn(b, 'mach').filter(c => c.m == null).length;
      if (idle && free && onShift() && dayPhase() > 0.3) note('ux', `idle machine while free people wait in stage ${b.stage}`);
    }
    if (jobsOf().active.length > maxJobs()) note('bug', 'more active jobs than allowed');
  }
  return {
    R,
    init(opts) {
      O = opts; R.opts = opts; let s = opts.seed * 9301 + 49297; rnd = () => ((s = (s * 233280 + 49297) % 2147483647) / 2147483647);
      try { localStorage.clear(); } catch (_) { }
      beginNew(opts.diff || 'media'); endIntro(); scene = 'play';
      if (opts.gap != null) CONFIG.machGap.value = opts.gap;
      for (const [k, v] of Object.entries(opts.cfg || {})) CONFIG[k].value = v;
      S().guideHidden = true; S().speed = opts.speed;
      R.start = Date.now();
    },
    day() { // one game day: decisions every hour, the world in fixed steps
      const end = (dayNum() + 1) * tune.dayLength, hour = tune.dayLength / 24; let nextHour = S().t;
      const e0 = S().earned;
      while (S().t < end && !S().failed) {
        if (S().t >= nextHour) { nextHour += hour; safe('manage', manage); }
        if (!R.midChecked && dayPhase() > 0.4) { R.midChecked = true; safe('check', check); }
        if ((R.zero || 0) >= 3 && !R.noonSnap && dayPhase() > 0.4 && dayPhase() < 0.45) R.noonSnap = snap() + ` || sold ${S().sold} commute ${S().buildings.map(b => (b.commute || []).length).join('/')} haul ${S().buildings.map(b => Object.keys(b.haul || {}).length).join('/')}`;
        if (scene !== 'play') scene = 'play';
        S().speed = O.speed; safe('updateWorld', () => updateWorld(STEP));
        if (S().mg) safe('mg', resolveMg);
      }
      R.midChecked = false;
      // draw every panel once in a while: drawing code runs too
      if (dayNum() % O.drawEvery === 0) for (const p of [null, 'crew', 'office', 'store', 'recipes', 'skills', 'shop', 'tools', 'calendar', 'netpick', 'schema', 'machine']) safe('draw ' + p, () => { S().panel = p; if (p === 'machine') S().sel = allMachines()[0] || null; if (p === 'machine' && !S().sel) return; if (p === 'office') { S().officeTab = ['buy', 'jobs'][dayNum() % 2]; S().supMat = dayNum() % 3 ? null : 'acc'; } if (p === 'recipes') S().recView = dayNum() % 2 ? 'lines' : 'book'; scenes.play.draw(); S().panel = null; S().supMat = null; S().sel = null; });
      if (O.skipEvery && dayNum() % O.skipEvery === 0) safe('calendar', () => { startSkip(dayNum() + 3); while (S().skip) runSkip(); });
      const d = dayNum(), gain = S().earned - e0;
      R.daily.push([d, S().level, Math.round(S().coins), Math.round(gain), S().buildings.length, allMachines().length]);
      for (const L of [5, 10, 15, 20, 25, 30, 35, 40, 45, 50]) if (S().level >= L && R.tl['lvl' + L] == null) R.tl['lvl' + L] = d;
      if (gain <= 0 && allMachines().some(m => m.phase >= 2) && d > 3) { R.zero = (R.zero || 0) + 1; if (R.zero === 3 && !R.deepStall) R.deepStall = this.deep(); if (R.zero === 5) { note('stall', `5 days in a row with no income at level ${S().level}, stage ${TIER()}`); R.stallSnap = R.stallSnap || snap(); } } else R.zero = 0;
      const done = (S().level >= tune.maxLevel && S().buildings.length >= 5) || !!S().failed;
      return { d, done, lvl: S().level, sites: S().buildings.length, coins: Math.round(S().coins) };
    },
    deep() { // everything about the warehouse workers, benches, crates and machines of every site
      return S().buildings.map(b => ({ site: b.name, haul: Object.entries(b.haul || {}).map(([id, w]) => ({ id, c: +w.c.toFixed(1), r: +w.r.toFixed(1), task: w.task && (w.task.from.kind || 'm' + w.task.from.id) + '>' + (w.task.to.kind || 'm' + w.task.to.id), carry: w.carry && w.carry.ops, path: w.path.length, wait: +w.wait.toFixed(2), hidden: w.hidden, routes: (S().crew.find(c => String(c.id) === id) || {}).routes })),
        src: Object.values(b.grid).filter(o => o.kind === 'src').map(o => ({ c: o.c, r: o.r, mat: o.mat, stock: (o.stock || []).length, res: o.res, t: o.t })), crates: Object.values(b.grid).filter(o => o.kind === 'crate').map(o => [o.c, o.r]),
        ms: b.machines.map(m => ({ id: m.id, t: m.type, op: m.op, present: m.present, line: m.line, input: m.input, mat: m.mat, last: m.lineLast, cur: !!m.cur, inbox: !!m.inbox, inRes: m.inRes, out: m.out && m.out.ops, outRes: m.outRes, broken: m.broken })), lines: linesOf(b), routes: routesOf(b).map(r => r.id + ':' + r.label), shift: onShift(), clock: clockText() }));
    },
    report() {
      const st = S();
      return { diff: st.diff, failed: !!st.failed, debt: st.debt || 0, strikes: st.strikes || 0, opts: O, day: dayNum(), level: st.level, sites: st.buildings.length, coins: Math.round(st.coins), earned: Math.round(st.earned), found: st.found.length, perks: Object.keys(st.perks).length, perksAll: perkNodes().length, jobsDone: st.jobsDone || 0,
        machines: allMachines().length, crew: st.crew.length, tl: R.tl, issues: R.issues.map(i => ({ ...i, n: R.counts[i.kind + '|' + i.msg] })), errors: R.errors.map(e => ({ ...e, n: R.counts['ERR|' + e.msg] })),
        breaks: game.events.filter(e => e.type === 'incident').length, netFaults: game.events.filter(e => e.type === 'netFault').length, daily: R.daily, ms: Date.now() - R.start, stallSnap: R.stallSnap || null, noonSnap: R.noonSnap || null, deepStall: R.deepStall || null, endSnap: snap() };
    },
  };
})();
