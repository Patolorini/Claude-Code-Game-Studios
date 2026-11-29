const { wlEncode, wlDecode, wlParse } = require('./codec.js');
let seed = 12345; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const gen = (d = 0) => { const r = rnd(); if (d > 4 || r < 0.25) { const k = rnd(); return k < 0.2 ? null : k < 0.3 ? true : k < 0.4 ? false : k < 0.6 ? Math.floor(rnd() * 1e6) - 5e5 : k < 0.7 ? rnd() * 1000 - 500 : k < 0.75 ? 4503599627370495 : k < 0.8 ? -4503599627370495 : 'tèst ✓ ' + Math.floor(rnd() * 1000) + '日本'; } if (r < 0.55) return Array.from({ length: Math.floor(rnd() * 6) }, () => gen(d + 1)); const o = {}; for (let i = 0; i < Math.floor(rnd() * 6); i++) o['k' + Math.floor(rnd() * 9)] = gen(d + 1); return o; };
let bad = 0; for (let i = 0; i < 400; i++) { const o = gen(); const j = JSON.stringify(o); const t = wlEncode(o); const back = wlDecode(t); if (JSON.stringify(back) !== j) { bad++; if (bad < 4) console.log('MISMATCH', j.slice(0, 120), JSON.stringify(back).slice(0, 120)); } }
console.log('random roundtrips bad:', bad);
// a big repetitive one (forces table resets) and a long text
const big = { rows: Array.from({ length: 3000 }, (_, i) => ({ id: i, name: 'macchina ' + (i % 17), pct: [i % 100, null, 90], ok: i % 2 === 0 })) };
const tb = wlEncode(big); console.log('big json', JSON.stringify(big).length, 'packed', tb.length, 'same', JSON.stringify(wlDecode(tb)) === JSON.stringify(big));
// damage: flip one character, truncate
const t = wlEncode(big); const flip = t.slice(0, 40) + (t[40] === 'A' ? 'B' : 'A') + t.slice(41); console.log('flipped ->', wlDecode(flip) === null ? 'rejected' : 'ACCEPTED?!', ' truncated ->', wlDecode(t.slice(0, t.length - 30)) === null ? 'rejected' : 'ACCEPTED?!', ' garbage ->', wlDecode('WLF1:????') === null ? 'rejected' : 'ACCEPTED?!', ' json parse ->', JSON.stringify(wlParse('{"a":1}')), wlParse('nope'));
