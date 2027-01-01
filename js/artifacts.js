/* Коллекция: покупка, выпадение и суммарные бонусы */
Game.artifacts = (() => {
  const { config, state, utils } = Game;

  const has = id => state.data.artifacts.includes(id);
  const bonus = key => config.artifacts
    .filter(a => has(a.id))
    .reduce((sum, a) => sum + (a.bonus[key] || 0), 0);

  function buy(artifact) {
    if (has(artifact.id) || state.data.hype < artifact.price) return false;
    state.data.hype -= artifact.price;
    state.data.artifacts.push(artifact.id);
    return true;
  }

  // Выпадает только то, чего ещё нет
  function tryDrop(chance = 0) {
    const missing = config.artifacts.filter(a => !has(a.id));
    if (!missing.length || Math.random() >= chance) return null;
    const found = utils.pick(missing);
    state.data.artifacts.push(found.id);
    return found;
  }

  return { has, bonus, buy, tryDrop };
})();
