/* Прогон баланса: node tools/balance.js
   Виртуальный игрок тапает и покупает самое выгодное. Формулы берутся из самой игры.
   События и тренды не учтены — живой игрок будет чуть быстрее. */
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const HOUR = 3600;
const players = {
  'обычный (5 тапов/с, ×1)':           { taps: 5, trust: 60, ad: false },
  'задрот (9 тапов/с, ×2, реклама)':   { taps: 9, trust: 90, ad: true }
};

function run({ taps, trust, ad }, tune) {
  const box = { localStorage: { getItem: () => null, setItem() {} }, document: {} };
  box.window = box;
  vm.createContext(box);
  ['config', 'content', 'utils', 'state', 'artifacts', 'cats', 'economy'].forEach(name =>
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', `${name}.js`), 'utf8'), box));
  const { config, state, economy } = box.Game;
  if (tune) tune(config);
  state.data.trust = trust;

  const goals = [...config.stages.filter(s => s.from), { from: 'камбэк' }];
  const reached = {};
  let adLeft = 0, adWait = 0;
  for (let t = 1; t <= 40 * HOUR; t++) {
    if (ad && adWait <= 0) {
      adLeft = config.adBoost.seconds;
      adWait = config.adBoost.seconds + (config.adBoost.cooldown || 0);
    }
    adWait--;
    const mult = adLeft-- > 0 ? config.adBoost.mult : 1;
    state.earn((economy.perSecond() + taps * economy.clickValue()) * mult);

    for (;;) {
      // выгоднее то, что быстрее окупится
      const income = () => economy.perSecond() + taps * economy.clickValue();
      let best = null, bestPayback = Infinity;
      for (const u of config.upgrades) {
        const price = economy.cost(u), before = income();
        state.data.owned[u.id] = economy.count(u.id) + 1;
        const gain = income() - before;
        state.data.owned[u.id]--;
        const payback = price / gain + Math.max(0, price - state.data.money) / before;
        if (payback < bestPayback) { best = u; bestPayback = payback; }
      }
      if (!economy.buy(best)) break;
    }
    for (const g of goals) {
      const value = g.from === 'камбэк' ? config.prestige.base : g.from;
      if (!reached[g.from] && state.data.total >= value) reached[g.from] = t;
    }
  }
  return goals.map(g => {
    const t = reached[g.from];
    const time = !t ? '> 40 ч' : t < 120 ? `${t} с` : t < 2 * HOUR ? `${Math.round(t / 60)} мин` : `${(t / HOUR).toFixed(1)} ч`;
    return `${g.from}: ${time}`;
  }).join(' | ');
}

if (require.main === module)
for (const [name, player] of Object.entries(players)) console.log(name.padEnd(34), run(player));
module.exports = { run, players };
