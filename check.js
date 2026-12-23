// Перевірка цифр: node check.js. Друкує результат кожного варіанта і звіряє контрольні приклади з вікі.
// Розбіжність друкується з «!!» і дає код виходу 1.
const fs = require('fs');
globalThis.fail = msg => { console.log('!! ' + msg); process.exitCode = 1; };
globalThis.checks = 0;
// Допуск 1e-4, бо вікі округлює до чотирьох знаків.
globalThis.expect = (name, got, want) => {
  checks++;
  if (Math.abs(got - want) < 1e-4) console.log('ok', name, want);
  else fail(`${name}: want ${want}, got ${got}`);
};
const rd = n => fs.readFileSync(__dirname + '/src/' + n, 'utf8').replace(/\nif \(typeof module[^\n]*/, '');
for (const lang of ['uk', 'en']) {
  const src = rd('engine.js') + rd(`t.${lang}.js`) + rd('rooms.js') + `
  console.log('#### ' + T.lang + ' rooms=' + ROOMS.length);
  for (const r of ROOMS) {
    const v = r.options.map((_, i) => r.calc(i));
    const bad = v.filter(c => /undefined|NaN/.test(c.say + JSON.stringify(c.rows))).length;
    const vals = v.map(c => Math.round(c.value * 100) / 100), b = bestIndex(r);
    const uniqBest = vals.filter(x => x === vals[b]).length === 1;
    console.log(r.id.padEnd(10), 'best=' + b, JSON.stringify(vals));
    if (!uniqBest) fail(r.id + ': best not unique');
    if (bad) fail(r.id + ': undefined/NaN in text');
    if (process.argv.includes(r.id)) r.options.forEach((o, i) => { const c = r.calc(i); console.log('  ', c.rows.slice(-4).map(x => x.slice(0, 2).join(' = ')).join(' ; ')); console.log('  ', c.say); });
  }
  if (T.lang === 'uk') {
    const b = build({ base: 100, ips: { Puncture: 1 } }, [M.clip]);
    const x = extraHit(b, { faction: 'none' }, 0.3, 'Toxin');
    expect('wiki Extra Hit: 100 × 1.9 × 0.3', x.raw, 57);
    expect('wiki Extra Hit tick: 57 × 1.9 × 0.5', x.tick, 54.15);
    console.log('wiki Aptitude 1 status, 2 stacks: 345 ->', 100 * (1 + 1.65 + 0.8), '| order:', ROOMS.map(r => r.ch + ':' + r.id).join(' '));
    const paris = build({ base: 100, ips: { Puncture: 1 }, cc: 0.3, cm: 2 }, [M.pstrike, M.vsense]);
    expect('fandom Paris avg crit', paris.crit, 3.55);
    expect('Paris unmodded crit', build({ base: 100, ips: { Puncture: 1 }, cc: 0.3, cm: 2 }, []).crit, 1.3);
    const sl = build({ base: 100, ips: { Slash: 1 } }, [M.serration, M.bane, M.elementalist]);
    expect('wiki bleed with Elementalist', bleedTick(sl, { faction: 'grineer' }), 297.8202);
    const tx = build({ base: 100, ips: { Puncture: 1 } }, [M.serration, M.clip, M.elementalist, M.baneInf]);
    expect('wiki Toxin tick', dotTick(tx, { faction: 'none' }, 'Toxin'), 808.3692);
    expect('shots 10/s, mag 10, reload 1 s, 5 s', shotTimes(10, 10, 1, 5).length, 30);
    expect('shots 8/s, mag 60, reload 2 s, 10 s', shotTimes(8, 60, 2, 10).length, 64);
    const wd = windowDamage(build({ base: 100, ips: { Slash: 1 }, sc: 1 }, []), { faction: 'none' }, { fr: 1, mag: 100, reload: 0 }, 3);
    expect('window: 3 shots × 100 + 6 bleed ticks × 35', wd.total, 510);
    expect('window dps', wd.dps, 170);
    const wh = windowDamage(build({ base: 100, ips: { Puncture: 1 }, sc: 1 }, [M.hellfire]), { faction: 'none' }, { fr: 1, mag: 100, reload: 0 }, 8).dots.find(x => x.t === 'Heat');
    expect('heat 8 s lower: share 0.9/1.9, ticks 6+6+6+5+4+3+2+1 = 33, tick 95', wh.low, 0.9 / 1.9 * 33 * 95);
    expect('heat 8 s upper: no-expiry ticks 8+7+...+1 = 36', wh.upper, 0.9 / 1.9 * 36 * 95);
    console.log('heat 8 s estimate', wh.dmg);
    const rare = windowDamage(build({ base: 100, ips: { Puncture: 1 }, sc: 0.01 }, [M.hellfire]), { faction: 'none' }, { fr: 1, mag: 100, reload: 0 }, 30).dots[0];
    const often = windowDamage(build({ base: 100, ips: { Puncture: 1 }, sc: 1 }, [M.hellfire]), { faction: 'none' }, { fr: 10, mag: 100, reload: 0 }, 30).dots[0];
    console.log('heat estimate: rare procs stay near the lower bound ->', (rare.dmg / rare.low).toFixed(3), '| frequent procs reach the upper bound ->', (often.dmg / often.upper).toFixed(3));
    for (const [name, h] of Object.entries({ rare, often })) if (!(h.low <= h.dmg && h.dmg <= h.upper)) fail('heat estimate outside its bounds: ' + name);
    const cr = ROOMS.find(r => r.id === 'crewman'); cr.options.forEach((o, i) => { const s = setup(cr, i); if (shotsToKill(s.b, s.tg, true).shots !== shotsToKill(s.b, s.tg, false).shots) fail('shield carry matters'); });
  }`;
  (0, eval)(`(() => {${src}})()`);
}
// Якщо блок звірок перестане виконуватися, скрипт інакше мовчки лишиться зеленим.
const CHECKS = 12;
if (checks !== CHECKS) fail(`виконано звірок: ${checks}, має бути ${CHECKS}`);
