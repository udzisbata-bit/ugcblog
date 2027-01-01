/* Проверка очивок. Награда начисляется сразу при открытии */
Game.achievements = (() => {
  const { config, state } = Game;

  function check() {
    const d = state.data;
    if (new Date().getHours() < 5) d.stats.night = 1;
    if (d.trust <= 30) d.stats.cancel = 1;
    const fresh = config.achievements.filter(a => !d.achievements.includes(a.id) && a.value(d) >= a.goal);
    fresh.forEach(a => { d.achievements.push(a.id); d.hype += a.hype; });
    return fresh;
  }

  const count = key => { state.data.stats[key] = (state.data.stats[key] || 0) + 1; };

  return { check, count };
})();
