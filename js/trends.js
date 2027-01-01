/* «Залетающий звук»: кнопка на пару секунд, награда за внимание */
Game.trends = (() => {
  const { config, state, effects, actor, ui, audio, utils } = Game;
  const button = utils.$('trend-btn');
  const label = utils.el('span');
  button.append(utils.icon('trend', '🎵'), label);
  let wait, left;

  function reset() {
    wait = utils.random(...config.trend.delay);
    left = 0;
    button.hidden = true;
  }

  function show() {
    left = config.trend.life;
    button.style.left = button.style.right = '';
    button.style[Math.random() < 0.5 ? 'left' : 'right'] = '8px';
    button.hidden = false;
    audio.play('notify');
  }

  function tick(dt) {
    if (ui.isModalOpen()) return;
    if (left > 0) {
      left -= dt;
      label.textContent = `Тренд ${Math.max(0, Math.ceil(left))}с`;
      if (left <= 0) reset();
    } else if ((wait -= dt) <= 0) show();
  }

  button.addEventListener('click', () => {
    if (left <= 0) return;
    const { seconds, clicks, hypeChance } = config.trend;
    let text = effects.apply([{ type: 'money', seconds, clicks }]).text;
    if (Math.random() < hypeChance) { state.data.hype++; text += ', +1 ✨'; }
    reset();
    audio.play('buy');
    actor.react('dance', 3);
    ui.toast(`Залетел в тренд: ${text}`);
    state.save();
    ui.render();
  });

  reset();
  return { tick, reset };
})();
