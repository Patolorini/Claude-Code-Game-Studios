// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html?seed=1&world=11'); await p.waitForTimeout(300);
  await p.addScriptTag({ path: __dirname + '/bot.js' });
  await p.evaluate(o => BOT.init(o), JSON.parse(require('fs').readFileSync(__dirname + '/o0.json', 'utf8')));
  for (let d = 0; d < 15; d++) await p.evaluate(() => BOT.day());
  console.log(await p.evaluate(() => game.state.buildings.map(b => ({ name: b.name, crew: crewOf(b).map(c => c.job + (c.m != null ? '@' + c.m : '')).join(','), machines: b.machines.map(m => m.id + MACH[m.type].short + 'mk' + mkOf(m) + (m.op ? '+op' : '') + (m.line != null ? ' L' + m.line : '') + ' in:' + (m.input || '-') + (m.broken ? ' BROKEN' : '')).join(' | '), lines: linesOf(b).map(l => l.seq + '/' + l.mat + ' ' + lineStatus(b, l)[0]), stock: JSON.stringify(whOf(b).stock), seen: (game.state.seenRec || []).length, found: game.state.found }))));
  console.log(await p.evaluate(() => ({ t: clockText(), shift: onShift(), present: F.machines.map(m => m.present), commute: (F.commute || []).length })));
  console.log(await p.evaluate(() => game.state.buildings.map(b => ({ cap: whCap(b), tot: whTotal(b), onOrder: onOrder(b), orders: JSON.stringify(whOf(b).orders.map(o => [o.n, o.mat, Math.round(o.at - game.state.t)])), trucks: JSON.stringify((b.trucks || []).map(k => [k.n, k.mat, k.ph, Math.round(k.r * 10) / 10, Math.round(k.t * 10) / 10])), auto: whOf(b).auto }))));
  console.log(await p.evaluate(() => ({ xp: game.state.xp, sold: game.state.sold, next: levelXp(game.state.level + 1), crew: game.state.crew.length })));
  await br.close();
})();
