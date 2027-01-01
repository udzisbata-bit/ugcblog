/* «Отмена и камбэк»: сброс забега ради постоянной репутации */
Game.prestige = (() => {
  const { config, state } = Game;
  // сколько заработать за забег, чтобы получить следующую единицу репутации
  const next = () => config.prestige.base * (state.data.reputation + 1) ** 2;
  const gain = () => Math.max(0, Math.floor(Math.sqrt(state.data.total / config.prestige.base)) - state.data.reputation);
  function apply() { if (gain()) state.comeback(gain()); }
  return { gain, next, apply };
})();
