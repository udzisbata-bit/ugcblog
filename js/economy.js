/* Все формулы баланса */
Game.economy = (() => {
  const { config, state, artifacts } = Game;
  // Бусты лежат в сохранении: перезагрузка страницы их не съедает

  const count = id => state.data.owned[id] || 0;
  const growth = u => config.groups.find(g => g.type === u.type).growth;
  const cost = u => Math.ceil(u.base * Math.pow(growth(u), count(u.id)));
  const rank = u => config.milestones.filter(m => count(u.id) >= m).length;
  const unitPower = u => u.power * 2 ** rank(u);
  const nextMilestone = u => config.milestones.find(m => count(u.id) < m);
  const title = u => (rank(u) ? u.ranks[rank(u) - 1] : u.name);
  const power = type => config.upgrades
    .filter(u => u.type === type)
    .reduce((sum, u) => sum + unitPower(u) * count(u.id), 0);

  const trustLevel = () => config.trustLevels.find(l => l.test(state.data.trust));
  const boostMult = () => Object.values(state.data.boosts).reduce((m, b) => m * b.mult, 1);
  const multiplier = () => trustLevel().mult * boostMult();

  // Базовое значение × бонусы артефактов
  const scaled = (value, type) => value * (1 + artifacts.bonus(type)) * (1 + artifacts.bonus('income'))
    * (1 + config.prestige.bonus * state.data.reputation)
    * (state.data.cat ? 1 + config.cat.income : 1)
    * (1 + Game.cats.bonus());
  const clickValue = () => scaled(config.baseClick + power('click'), 'click') * multiplier();
  const passive = () => scaled(power('passive'), 'passive');
  const perSecond = () => passive() * multiplier();
  // Без временных бустов: пока игрока нет, они не действуют
  const offlinePerSecond = () => passive() * trustLevel().mult;

  function buy(u) {
    const price = cost(u);
    if (state.data.money < price) return false;
    state.data.money -= price;
    state.data.owned[u.id] = count(u.id) + 1;
    return true;
  }

  // Повторный буст с тем же id продлевается, разные бусты перемножаются
  function addBoost(id, seconds, mult) { state.data.boosts[id] = { left: seconds, mult }; }
  const boostLeft = id => (state.data.boosts[id] ? state.data.boosts[id].left : 0);
  const longestBoost = () => Math.max(0, ...Object.values(state.data.boosts).map(b => b.left));
  function clearBoosts() { state.data.boosts = {}; }

  function tick(dt) {
    state.earn(perSecond() * dt);
    const { boosts } = state.data;
    Object.keys(boosts).forEach(id => {
      boosts[id].left -= dt;
      if (boosts[id].left <= 0) delete boosts[id];
    });
  }

  return { rank, unitPower, nextMilestone, title, count, cost, buy, trustLevel, boostMult, clickValue, perSecond, offlinePerSecond,
           addBoost, boostLeft, longestBoost, clearBoosts, tick };
})();
