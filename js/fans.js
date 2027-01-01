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

  function rest() {
    if (state.data.energy >= config.energy.max) return;
    resting = !resting;
    if (resting) Game.achievements.count('rest');
  }

  // Пассивный приток растёт с доходом, но медленнее него
  function tick(dt) {
    state.data.subs += Math.sqrt(economy.perSecond()) * 0.1 * dt;
    recover(dt);
  }

  return { spend, rest, recover, tick, isResting: () => resting };
})();
