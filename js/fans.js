/* Подписчики, очивки и энергия блогера */
Game.fans = (() => {
  const { config, state, economy } = Game;
  let resting = false;

  // Тратит силы на тап и возвращает долю дохода: 1 или config.energy.tired
  function spend() {
    const { cost, tired } = config.energy;
    resting = false;              // тап будит блогера
    const fresh = state.data.energy >= cost;
    state.data.energy = Math.max(0, state.data.energy - cost);
    state.data.subs += fresh ? 1 : tired;
    return fresh ? 1 : tired;
  }

  function recover(seconds) {
    const { max, regen, restMult } = config.energy;
    state.data.energy = Math.min(max, state.data.energy + regen * (resting ? restMult : 1) * seconds);
    if (resting && state.data.energy >= max) resting = false;
  }

  function rest() { if (state.data.energy < config.energy.max) resting = !resting; }

  // Пассивный приток растёт с доходом, но медленнее него. Возвращает новые очивки
  function tick(dt) {
    state.data.subs += Math.sqrt(economy.perSecond()) * 0.1 * dt;
    recover(dt);
    const fresh = config.achievements.filter(a =>
      !state.data.achievements.includes(a.id) && state.data.subs >= a.subs);
    fresh.forEach(a => { state.data.achievements.push(a.id); state.data.hype += a.hype; });
    return fresh;
  }

  return { spend, rest, recover, tick, isResting: () => resting };
})();
