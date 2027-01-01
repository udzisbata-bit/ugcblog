/* «Отмена и камбэк»: сброс забега ради постоянной репутации */
Game.prestige = (() => {
  const { config, state } = Game;
  const gain = () => Math.floor(Math.sqrt(state.data.total / config.prestige.base));
  function apply() { if (gain()) state.comeback(gain()); }
  return { gain, apply };
})();
